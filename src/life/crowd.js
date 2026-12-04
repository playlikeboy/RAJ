// Crowd reactions (panic waves, fight rings, shouting for the police) and the ambient
// pedestrian density / variety per zone and hour. Owner: life agent.
import { G } from '../state.js';
import { zoneAt } from '../map/layout.js';
import { rand, pick, dist } from '../util.js';
import { setPose, say, pickOf, Q, applyPose, face } from './kit.js';
import { CROWD } from './gossip.js';

// ---- Density and variety (read by actors.js updatePeds / ambientKind) -----------------
const DENSITY = { burrabazar: 1.45, howrah: 1.35, sealdah: 1.3, college_st: 1.2, kalighat: 1.25, kumartuli: 1.0, chowringhee: 1.05, park_st: 0.9, dalhousie: 1.05, tiretta: 0.95, kidderpore: 0.9, river: 0.5, maidan: 0.55, village: 0.45, sundarbans: 0.12, outskirts: 0.7 };
const KINDS = {
  chowringhee: [['sahib', 0.22], ['memsahib', 0.14], ['civ_m', 0.42], ['civ_f', 0.16], ['police', 0.06]],
  park_st: [['sahib', 0.22], ['memsahib', 0.2], ['civ_m', 0.38], ['civ_f', 0.15], ['police', 0.05]],
  dalhousie: [['sahib', 0.25], ['civ_m', 0.5], ['civ_f', 0.1], ['police', 0.15]],
  maidan: [['sahib', 0.2], ['memsahib', 0.1], ['soldier', 0.12], ['civ_m', 0.4], ['civ_f', 0.18]],
  howrah: [['worker', 0.5], ['civ_m', 0.3], ['civ_f', 0.15], ['police', 0.05]],
  sealdah: [['worker', 0.4], ['civ_m', 0.35], ['civ_f', 0.2], ['police', 0.05]],
  kidderpore: [['worker', 0.65], ['civ_m', 0.25], ['civ_f', 0.05], ['police', 0.05]],
  burrabazar: [['civ_m', 0.45], ['worker', 0.35], ['civ_f', 0.16], ['police', 0.04]],
  college_st: [['civ_m', 0.6], ['civ_f', 0.3], ['police', 0.06], ['sahib', 0.04]],
  kalighat: [['civ_f', 0.45], ['civ_m', 0.42], ['worker', 0.1], ['police', 0.03]],
  village: [['worker', 0.5], ['civ_f', 0.3], ['civ_m', 0.2]],
};
function hourFactor(zone) {
  const h = (G.time || 0) / 60;
  if (zone === 'park_st') return h >= 19 || h < 1 ? 1.45 : h < 6 ? 0.35 : 0.9; // jazz bands and restaurants
  if (h < 4.5) return 0.18;
  if (h < 6) return 0.45;
  if (h < 9) return 0.9;
  if (h < 18) return 1;
  if (h < 21) return 1.1; // the evening crowd
  if (h < 23) return 0.6;
  return 0.3;
}
/** Multiplier on the ambient pedestrian count at a point. */
export function pedDensity(x, z) {
  const zn = zoneAt(x, z);
  return (DENSITY[zn] ?? 1) * hourFactor(zn) * (G.rain ? 0.6 : 1) * [0.55, 0.8, 1, 1.15][Q()];
}
/** A ped kind suited to the zone, or undefined to keep the default mix. */
export function pedKind(x, z) {
  const t = KINDS[zoneAt(x, z)]; if (!t) return undefined;
  let r = Math.random(); for (const [k, w] of t) { r -= w; if (r <= 0) return k; }
  return t[0][0];
}
/** Shops and stalls in a zone open at this hour? (for the city area's shopfronts) */
export function shopsOpen(zone) {
  const h = (G.time || 0) / 60;
  if (zone === 'park_st') return h >= 9 || h < 2;
  return h >= 7 && h < 21;
}

// ---- Panic waves and alarms --------------------------------------------------------
const wave = []; // { p, t, from }
let lastShot = -99;
export function alarm(pos, r, kind, scenarios) {
  const now = G.clock || 0;
  if (kind === 'shot' || kind === 'boom') lastShot = now;
  // a wave: people nearest run first, the panic spreads outward at ~25 m/s
  for (const p of G.peds) {
    if (p.dead || p.isAnimal || p.mission || p.mode === 'flee' || p.faction !== 'civ' || p.riding) continue;
    const d = dist(p.pos, pos); if (d > r) continue;
    if (!wave.some((w) => w.p === p)) wave.push({ p, t: d / 25 + rand(0, 0.3), from: { x: pos.x, z: pos.z } });
  }
  for (const p of G.peds) if (p.isAnimal && !p.dead && dist(p.pos, pos) < r * 0.8) p.flee(pos, rand(5, 9));
  for (const s of scenarios) if (s.awake && Math.hypot(s.x - pos.x, s.z - pos.z) < r) s.alarm(pos);
  if (G.life && G.life.birds) G.life.birds.scatterNear(pos, r);
  // the people in a fight ring scatter too
  if (ring) endRing(true, pos);
  // shouts
  const civs = G.peds.filter((p) => !p.dead && p.faction === 'civ' && dist(p.pos, pos) < Math.min(r, 35));
  for (let i = 0; i < Math.min(2, civs.length); i++) { const p = pick(civs); setTimeout(() => !p.dead && say(p, pickOf(i ? CROWD.police : CROWD.panic), 2), 300 + i * 900); }
  try { window.dispatchEvent(new CustomEvent('raj:alarm', { detail: { x: pos.x, z: pos.z, r, kind } })); } catch (e) { /* no window */ }
}
export function updateWave(dt) {
  for (let i = wave.length - 1; i >= 0; i--) {
    const w = wave[i]; w.t -= dt; if (w.t > 0) continue;
    wave.splice(i, 1);
    if (!w.p.dead && G.peds.includes(w.p) && w.p.mode !== 'flee') { if (w.p._ring) leaveRing(w.p); w.p.flee(w.from, rand(7, 12)); }
  }
}
export const recentShot = () => (G.clock || 0) - lastShot < 6;

// ---- Fight rings: onlookers gather around a brawl -----------------------------------
let ring = null; // { x, z, ttl, peds: [], cop, shoutT }
const punches = [];
export function onPunch(pos) {
  const now = G.clock || 0;
  if (recentShot()) return;
  for (const v of G.vehicles) if (!v.dead && Math.hypot(v.vx || 0, v.vz || 0) > 3 && dist(v.pos, pos) < 5) return; // a car hit someone
  punches.push({ x: pos.x, z: pos.z, t: now });
  while (punches.length && now - punches[0].t > 4) punches.shift();
  if (punches.length < 2) return;
  let cx = 0, cz = 0; for (const p of punches) { cx += p.x; cz += p.z; } cx /= punches.length; cz /= punches.length;
  if (!ring) ring = { x: cx, z: cz, ttl: 7, peds: [], cop: null, shoutT: 1, copT: rand(4, 8) };
  else { ring.x += (cx - ring.x) * 0.3; ring.z += (cz - ring.z) * 0.3; ring.ttl = 7; }
}
function leaveRing(p) { p._ring = false; setPose(p, null); if (ring) ring.peds = ring.peds.filter((q) => q !== p); }
function endRing(flee, from) {
  if (!ring) return;
  for (const p of ring.peds) { p._ring = false; setPose(p, null); if (p.dead || !G.peds.includes(p)) continue; if (flee) p.flee(from, rand(6, 10)); else if (p.mode === 'stand' || p.mode === 'goto') { p.mode = 'wander'; p.initCorner && p.initCorner(); } }
  if (ring.cop && !ring.cop.dead && ring.cop.mode !== 'hostile') { ring.cop.mode = 'wander'; ring.cop.initCorner && ring.cop.initCorner(); }
  ring = null;
}
export function updateRing(dt, scenarios) {
  if (!ring) return;
  ring.ttl -= dt; ring.shoutT -= dt; ring.copT -= dt;
  if (ring.ttl <= 0) { endRing(false); return; }
  for (const s of scenarios) if (s.awake && Math.hypot(s.x - ring.x, s.z - ring.z) < 18 && Math.random() < dt * 0.3) s.fight(ring);
  const cap = [3, 5, 8, 11][Q()];
  if (ring.peds.length < cap && Math.random() < dt * 4) { // recruit an onlooker
    let best = null, bd = 30;
    for (const p of G.peds) { if (p.dead || p.mission || p._ring || p.faction !== 'civ' || p.mode !== 'wander' || p.riding) continue; const d = dist(p.pos, ring); if (d < bd) { bd = d; best = p; } }
    if (best) { best._ring = true; best._slot = rand(6.28); best._rr = rand(3.6, 5); ring.peds.push(best); }
  }
  for (const p of ring.peds) {
    if (p.dead || !G.peds.includes(p) || p.mode === 'flee' || p.mode === 'hostile') { leaveRing(p); break; }
    const tx = ring.x + Math.sin(p._slot) * p._rr, tz = ring.z + Math.cos(p._slot) * p._rr;
    if (Math.hypot(tx - p.pos.x, tz - p.pos.z) > 0.8) { p.mode = 'goto'; p.dest = { x: tx, z: tz }; p.destSpeed = 3.2; }
    else { p.mode = 'stand'; face(p, ring.x, ring.z); if (!p._lp) setPose(p, Math.random() < 0.5 ? 'cheer' : 'watch'); }
    applyPose(p, dt);
  }
  if (ring.shoutT <= 0 && ring.peds.length) { ring.shoutT = rand(1.2, 2.6); const p = pick(ring.peds); say(p, pickOf(CROWD.fight), 1.8); setPose(p, Math.random() < 0.6 ? 'cheer' : 'shout'); }
  // someone runs for the police: the nearest constable walks over
  if (ring.copT <= 0 && !ring.cop) {
    ring.copT = 999;
    if (ring.peds.length) say(ring.peds[0], pickOf(CROWD.police), 2.2);
    let best = null, bd = 90;
    for (const p of G.peds) if (!p.dead && p.faction === 'police' && !p.mission && p.mode === 'wander') { const d = dist(p.pos, ring); if (d < bd) { bd = d; best = p; } }
    if (best) { ring.cop = best; best.mode = 'goto'; best.dest = { x: ring.x, z: ring.z }; best.destSpeed = 4.6; }
  }
  if (ring.cop && !ring.cop.dead && ring.cop.mode === 'stand') { // arrived: the wander check turns him on a wanted player
    say(ring.cop, pickOf(['Ei! Kya ho raha hai?', 'Hatao! Hatao sab!', 'Stop that! Police!']), 2.2);
    ring.cop.mode = 'wander'; ring.cop.initCorner && ring.cop.initCorner(); ring.cop = { dead: true };
  }
}
export function resetCrowd() { wave.length = 0; punches.length = 0; ring = null; }
export const ringInfo = () => ring;
