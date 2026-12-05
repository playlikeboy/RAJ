// Shared helpers for the life area: poses, held props, speech bubbles, local frames.
// Owner: life agent.
import * as THREE from 'three';
import { G } from '../state.js';
import { blocked, colH } from '../world.js';
import { Ped } from '../actors.js';

export const Q = () => (G.quality === undefined || G.quality === null ? 2 : G.quality);
export const hour = () => (G.time || 0) / 60;
/** True between a and b o'clock (wraps past midnight when a > b). */
export const between = (a, b) => { const h = hour(); return a <= b ? h >= a && h < b : h >= a || h < b; };

// ---- Poses -----------------------------------------------------------------
// Life peds ask the character system for a state through ped.setState?.(state, opt).
// Until the chars area provides it, a fallback poses the box limbs of makeChar().
// life state -> chars STATES name (src/chars/character.js); unknown states fall back to idle locomotion
const CHAR_STATE = { sit: 'sit', drink: 'drink', read: 'sit', talk: 'talk', laugh: 'sit_talk', squat: 'crouch', sweep: 'farm',
  carry_head: 'carry', cheer: 'dance', watch: 'fold', play_cricket_bat: 'idle', bowl: 'idle', pour_chai: 'drink', beg: 'sit_ground',
  pray: 'kneel', serve: 'talk', push_cart: 'push', shave: 'idle', carrom: 'sit_ground', perform: 'dance', hang_laundry: 'idle',
  fly_kite: 'hands_up', cower: 'crouch', lean: 'rail', shout: 'talk', catch: 'idle', idle: 'idle' };
/** Ask for an animation state. state null = back to normal locomotion. */
export function setPose(ped, state, opt) {
  if (!ped || ped._lp === state) return;
  ped._lp = state; ped._lpT = 0; ped._lpO = opt || null;
  if (ped.setState) { try { ped.setState(state, opt); } catch (e) { /* chars API mismatch */ } }
  const c = ped.ch && ped.ch.c; // [lead] skinned character from the chars area
  if (c) { const seated = opt && opt.seated; c.setState(state ? (CHAR_STATE[state] || (seated ? 'sit' : null)) : null); return; }
  if (!state) resetLimbs(ped);
}
function resetLimbs(ped) {
  const P = ped.ch && ped.ch.P; if (!P) return;
  P.armL.rotation.z = P.armR.rotation.z = 0; P.body.rotation.x = 0; P.head.rotation.x = 0;
  if (ped.model) ped.model.rotation.x = 0;
}
/** Per-frame fallback limb posing. Call after Ped.update has run. y0 = floor height. */
export function applyPose(ped, dt, y0) {
  const st = ped._lp;
  if (y0 !== undefined) ped.pos.y = y0;
  if (!st) return;
  ped._lpT += dt;
  const P = ped.ch && ped.ch.P;
  if (ped.setState || !P || !P.armL || (ped.ch && ped.ch.c) || ped.dead) return; // the chars area animates it
  const t = ped._lpT, o = ped._lpO || {}, s = Math.sin;
  P.armL.rotation.z = P.armR.rotation.z = 0; P.body.rotation.x = 0; P.head.rotation.x = 0;
  const sit = () => { P.legL.rotation.x = P.legR.rotation.x = -1.45; ped.pos.y += (o.seatY === undefined ? 0.45 : o.seatY) - 0.86; P.armL.rotation.x = P.armR.rotation.x = -0.35; };
  const squat = () => { P.legL.rotation.x = -1.25; P.legR.rotation.x = -1.6; ped.pos.y -= 0.5; P.armL.rotation.x = P.armR.rotation.x = -0.5; };
  const seated = o.seated ? sit : o.squat ? squat : null;
  switch (st) {
    case 'sit': sit(); break;
    case 'drink': (seated || sit)(); P.armR.rotation.x = -0.6 - 1.7 * Math.max(0, s(t * 1.4)) ** 2; P.head.rotation.x = -0.15 * Math.max(0, s(t * 1.4)); break;
    case 'read': (seated || sit)(); P.armL.rotation.x = P.armR.rotation.x = -1.15; P.armL.rotation.z = -0.25; P.armR.rotation.z = 0.25; P.head.rotation.x = 0.25; break;
    case 'talk': if (seated) seated(); P.armR.rotation.x = -0.7 - 0.45 * s(t * 4.1); P.armR.rotation.z = 0.2 + 0.2 * s(t * 2.3); P.armL.rotation.x = -0.25 + 0.2 * s(t * 3.1); break;
    case 'laugh': if (seated) seated(); P.body.rotation.x = -0.18 + 0.08 * s(t * 14); P.head.rotation.x = -0.35; P.armL.rotation.x = -0.4; break;
    case 'squat': squat(); break;
    case 'sweep': P.body.rotation.x = 0.35; P.armL.rotation.x = P.armR.rotation.x = -0.6; P.armL.rotation.z = P.armR.rotation.z = 0.45 * s(t * 3); break;
    case 'carry_head': P.armL.rotation.x = P.armR.rotation.x = -2.95; P.armL.rotation.z = -0.25; P.armR.rotation.z = 0.25; break;
    case 'cheer': P.armL.rotation.x = -2.6 - 0.35 * s(t * 9); P.armR.rotation.x = -2.6 - 0.35 * s(t * 9 + 2); ped.pos.y += Math.abs(s(t * 6)) * 0.08; break;
    case 'watch': P.armL.rotation.x = P.armR.rotation.x = -0.15; P.armL.rotation.z = -0.35; P.armR.rotation.z = 0.35; break; // hands on hips
    case 'play_cricket_bat': {
      const sw = ped._swing || 0; P.body.rotation.x = 0.2;
      P.armR.rotation.x = P.armL.rotation.x = -0.6 - (sw > 0 ? 1.4 * Math.sin((1 - sw) * Math.PI) : 0); P.armL.rotation.z = -0.3; break;
    }
    case 'bowl': { const b = ped._bowl || 0; P.armR.rotation.x = b > 0 ? -((1 - b) * 6.28) : -0.2; break; }
    case 'catch': P.armL.rotation.x = P.armR.rotation.x = -1.4; break;
    case 'pour_chai': P.armR.rotation.x = -2.7; P.armL.rotation.x = -0.9; break;
    case 'serve': P.armR.rotation.x = -1.3; break;
    case 'push_cart': P.armL.rotation.x = P.armR.rotation.x = -1.15; P.body.rotation.x = 0.15; break;
    case 'beg': squat(); P.armR.rotation.x = -1.3 - 0.15 * s(t * 2); break;
    case 'pray': squat(); P.armL.rotation.x = P.armR.rotation.x = -1.35; P.armL.rotation.z = 0.35; P.armR.rotation.z = -0.35; P.head.rotation.x = 0.2; break;
    case 'shave': P.armR.rotation.x = -1.6 + 0.12 * s(t * 7); P.armL.rotation.x = -1.3; P.body.rotation.x = 0.2; break;
    case 'carrom': squat(); P.body.rotation.x = 0.35; P.armR.rotation.x = -1.1 - (ped._flick > 0 ? 0.4 * ped._flick : 0); break;
    case 'perform': P.armR.rotation.x = -1.2 + 0.5 * s(t * 18); P.armL.rotation.x = -1.4; break;
    case 'hang_laundry': P.armL.rotation.x = -2.7 + 0.2 * s(t * 1.5); P.armR.rotation.x = -2.5 + 0.2 * s(t * 1.5 + 1); break;
    case 'fly_kite': P.armR.rotation.x = -2.1 + 0.25 * s(t * 3); P.armL.rotation.x = -1.4 + 0.2 * s(t * 3 + 1); P.head.rotation.x = -0.5; break;
    case 'cower': squat(); P.armL.rotation.x = P.armR.rotation.x = -2.8; P.armL.rotation.z = 0.5; P.armR.rotation.z = -0.5; break;
    case 'lean': P.body.rotation.x = 0.25; P.armL.rotation.x = P.armR.rotation.x = -1.1; break;
    case 'shout': P.armR.rotation.x = -2.4 - 0.3 * s(t * 10); P.head.rotation.x = -0.2; break;
    default: break;
  }
}

// ---- Held and attached props ------------------------------------------------
/** Put a mesh in a ped's hand ('R' or 'L') or on 'head'. Uses ped.attach?.(slot, mesh) when the chars area has it. */
export function hold(ped, mesh, slot = 'R') {
  if (!ped || !mesh) return mesh;
  if (ped.attach) { try { if (ped.attach(slot === 'head' || slot === 'face' ? slot : 'hand' + slot, mesh) !== false) { mesh.userData.lifeHeld = ped; return mesh; } } catch (e) { /* fall through */ } }
  const P = ped.ch && ped.ch.P;
  if (slot === 'head') { mesh.position.set(0, 1.97, 0); ped.model.add(mesh); }
  else if (slot === 'face') { mesh.position.set(0, 1.56, 0.14); ped.model.add(mesh); }
  else if (P && P.armL) { mesh.position.set(0, -0.66, 0.05); (slot === 'L' ? P.armL : P.armR).add(mesh); } // [city] box-limb fallback only
  else { mesh.position.set(slot === 'L' ? 0.3 : -0.3, 1.05, 0.25); ped.model.add(mesh); }
  mesh.userData.lifeHeld = ped;
  return mesh;
}
export function drop(mesh) {
  if (!mesh) return;
  const ped = mesh.userData.lifeHeld;
  if (ped && ped.detach) { try { ped.detach(mesh); } catch (e) { /* ignore */ } }
  if (mesh.parent) mesh.parent.remove(mesh);
  mesh.userData.lifeHeld = null;
}

// ---- Peds owned by life -------------------------------------------------------
/** Spawn a Ped for a scenario. It is flagged mission so the ambient spawner leaves it alone. */
export function spawnPed(kind, x, z, heading = 0, o = {}) {
  const p = new Ped(kind, x, z, { mode: 'stand', heading, mission: true, ...o });
  p.life = true; p.noDrop = true; p._hp0 = p.hp;
  if (o.outfit) { if (p.setOutfit) { try { p.setOutfit(o.outfit); } catch (e) { /* ignore */ } } else recolor(p, o.outfit); }
  if (o.scale) p.model.scale.setScalar(o.scale);
  return p;
}
const OUTFITS = {
  sadhu: { top: '#d9661c', bottom: '#d9661c', skin: '#8a6a58', hair: '#3b2e26' },
  chaiwalla: { top: '#e8e0cc', bottom: '#5a5244' },
  barber: { top: '#f1ede2', bottom: '#3a3a42' },
  beggar: { top: '#8a7d66', bottom: '#6b604e' },
  child: { top: '#c9b79a', bottom: '#5a5648' },
  coolie: { top: '#b3261e', bottom: '#e8e2d2' },
  madari: { top: '#2f6d8c', bottom: '#e8e2d2' },
};
const _mats = new Map();
function lm(c) { let m = _mats.get(c); if (!m) { m = new THREE.MeshLambertMaterial({ color: c }); _mats.set(c, m); } return m; }
function recolor(p, name) {
  const P = p.ch && p.ch.P, o = OUTFITS[name]; if (!P || !P.body || !o) return; // [city] skinned characters have no box limbs (P = {})
  if (o.top) { P.body.material = lm(o.top); P.armL.material = P.armR.material = lm(o.top); }
  if (o.bottom) P.legL.material = P.legR.material = lm(o.bottom);
  if (o.skin) P.head.material = lm(o.skin);
}
/** Is this life ped still in the world and under our control? */
export const alive = (p) => !!p && !p.dead && !p.removed && G.peds.indexOf(p) >= 0;
/** Hand a scenario ped back to the ambient system (it walks off and despawns normally). */
export function release(p, fleeFrom) {
  if (!p || p.removed) return;
  for (const m of p._lifeProps || []) drop(m);
  p._lifeProps = null;
  setPose(p, null);
  p.mission = false; p.life = false;
  if (p.dead || G.peds.indexOf(p) < 0) return;
  if (fleeFrom) p.flee(fleeFrom, 6 + Math.random() * 6);
  else if (p.mode !== 'flee' && p.mode !== 'hostile') { p.mode = 'wander'; if (p.initCorner) p.initCorner(); }
}
export function despawn(p) {
  if (!p) return;
  for (const m of p._lifeProps || []) drop(m);
  p._lifeProps = null;
  if (G.peds.indexOf(p) >= 0) p.remove();
  p.removed = true;
}
export function giveProp(p, mesh, slot) { hold(p, mesh, slot); (p._lifeProps || (p._lifeProps = [])).push(mesh); return mesh; }

/** Walk to (x, z). Returns true once there. */
export function walkTo(p, x, z, speed = 1.4) {
  if (Math.hypot(x - p.pos.x, z - p.pos.z) < 0.7) { if (p.mode === 'goto') p.mode = 'stand'; return true; }
  if (p.mode !== 'goto' || !p.dest || p.dest.x !== x || p.dest.z !== z) { p.mode = 'goto'; p.dest = { x, z }; p.destSpeed = speed; }
  if (p.stuckT > 3) { p.pos.x = x; p.pos.z = z; p.stuckT = 0; }
  return false;
}
export function face(p, x, z) { p.heading = Math.atan2(x - p.pos.x, z - p.pos.z); p.face = null; }

// ---- Local frames ---------------------------------------------------------------
/** At a pavement point: f = unit vector toward the open street, r = along the street,
 *  back = metres of free space behind (toward the building). */
export function frameAt(x, z) {
  const free = (a) => { let d = 0; for (; d < 14; d += 0.5) if (blocked(x + Math.sin(a) * d, z + Math.cos(a) * d)) break; return d; };
  // the nearest wall is behind us; the street is the other way
  let best = 1e9, ba = 0;
  for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.2832, d = free(a) + (k % 4 ? 0.3 : 0); if (d < best) { best = d; ba = a; } }
  const h = ba + Math.PI, f = { x: Math.sin(h), z: Math.cos(h) };
  return { f, r: { x: f.z, z: -f.x }, back: best, heading: h };
}
/** The first building edge from (x,z) going along (dx,dz), up to max metres; null if none. */
export function wallAlong(x, z, dx, dz, max = 14) {
  for (let d = 0; d < max; d += 0.25) if (blocked(x + dx * d, z + dz * d)) return { d, x: x + dx * d, z: z + dz * d, h: colH(x + dx * (d + 0.5), z + dz * (d + 0.5)) };
  return null;
}

// ---- Speech bubbles ---------------------------------------------------------------
const BW = 640, BH = 150;
function wrap(g, text, max) {
  const words = text.split(' '), lines = [''];
  for (const w of words) { const t = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w; if (g.measureText(t).width > max && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = t; }
  if (lines.length > 2) { lines[1] = lines.slice(1).join(' '); lines.length = 2; }
  return lines;
}
class Bubbles {
  constructor(n) {
    this.pool = [];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('canvas'); c.width = BW; c.height = BH;
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
      sp.visible = false; sp.renderOrder = 10; sp.center.set(0.5, 0);
      this.pool.push({ c, tex, sp, t: 0, who: null });
    }
    this.added = false;
  }
  /** Show a line over a ped (or any object with .pos / a Vector3). */
  say(who, text, dur = 3, color = '#fff3d6') {
    if (!G.scene || !who) return;
    if (!this.added) { for (const b of this.pool) G.scene.add(b.sp); this.added = true; }
    const pos = who.pos || who;
    if (G.camera && Math.hypot(pos.x - G.camera.position.x, pos.z - G.camera.position.z) > 42) return;
    const b = this.pool.find((x) => x.who === who) || this.pool.find((x) => x.t <= 0) || this.pool.reduce((a, x) => (x.t < a.t ? x : a));
    const g = b.c.getContext('2d');
    g.clearRect(0, 0, BW, BH);
    g.font = 'bold 30px Georgia, Hind, serif'; // [audio] Hind carries Devanagari / Bengali
    const lines = wrap(g, G.tts?.text ? G.tts.text('*', text) : text, BW - 60); // [audio] in the voice language
    const tw = Math.min(BW - 8, Math.max(...lines.map((l) => g.measureText(l).width)) + 36), th = 22 + lines.length * 36;
    const x0 = (BW - tw) / 2, y0 = BH - 22 - th;
    g.fillStyle = 'rgba(24,16,10,0.82)'; g.strokeStyle = 'rgba(214,180,110,0.9)'; g.lineWidth = 3;
    g.beginPath(); if (g.roundRect) g.roundRect(x0, y0, tw, th, 14); else g.rect(x0, y0, tw, th); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(BW / 2 - 10, y0 + th); g.lineTo(BW / 2, BH - 4); g.lineTo(BW / 2 + 10, y0 + th); g.fill();
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, BW / 2, y0 + 29 + i * 36, BW - 44));
    b.tex.needsUpdate = true;
    G.tts?.bubble(who, text);
    b.t = dur; b.who = who;
    b.sp.scale.set(2.8, 2.8 * (BH / BW), 1); b.sp.visible = true; b.sp.material.opacity = 1;
  }
  update(dt) {
    for (const b of this.pool) {
      if (b.t <= 0) continue;
      b.t -= dt;
      const pos = b.who.pos || b.who;
      const hgt = (b.who.model && b.who.model.scale ? b.who.model.scale.y : 1) * 2.05;
      b.sp.position.set(pos.x, (pos.y || 0) + hgt, pos.z);
      b.sp.material.opacity = Math.min(1, b.t * 3);
      if (b.t <= 0 || (b.who.removed)) { b.t = 0; b.sp.visible = false; b.who = null; }
    }
  }
  clear() { for (const b of this.pool) { b.t = 0; b.sp.visible = false; b.who = null; } }
}
export const bubbles = new Bubbles(12);
export const say = (who, text, dur, color) => bubbles.say(who, text, dur, color);
export const pickOf = (a) => a[Math.floor(Math.random() * a.length)];
