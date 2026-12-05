// Vehicle sound: looping engines for the nearest vehicles (pitch follows speed per type),
// hooves for tongas, bells for rickshaws and trams, chug for boats.
import { G } from '../state.js';
import { A, play, has, hearDist } from './engine.js';

// type -> profile. key: engine loop; rate = r0 + speed * rk (capped at r1); g0 idle gain, g1 at speed.
export const PROFILES = {
  car: { key: 'eng_car', r0: 0.7, rk: 0.05, r1: 2.0, g0: 0.45, g1: 1 },
  lorry: { key: 'eng_lorry', r0: 0.7, rk: 0.06, r1: 1.7, g0: 0.55, g1: 1 },
  tram: { key: 'eng_tram', r0: 0.75, rk: 0.06, r1: 1.5, g0: 0.25, g1: 0.9, bell: 'tram_bell', bellEvery: 14 },
  boat: { key: 'eng_boat', r0: 0.75, rk: 0.05, r1: 1.6, g0: 0.5, g1: 1 },
  tonga: { hooves: true, whinny: 'whinny', harness: 'harness_bells' },
  rickshaw: { bell: 'rickshaw_bell', bellEvery: 9 }, // the puller's brass bell (falls back to a bicycle bell)
  bicycle: { bell: 'bike_bell', bellEvery: 12 },
};
const TYPE = {
  sedan: 'car', roadster: 'car', police: 'car', taxi: 'car', car: 'car', saloon: 'car',
  lorry: 'lorry', armylorry: 'lorry', blackmaria: 'lorry', van: 'lorry', bus: 'lorry',
  tram: 'tram', boat: 'boat', launch: 'boat', steamer: 'boat', ferry: 'boat',
  tonga: 'tonga', rickshaw: 'rickshaw', bicycle: 'bicycle', cycle: 'bicycle',
};
export const profileOf = (type) => PROFILES[TYPE[type] || type] || PROFILES.car;

const MAX_ENGINES = 6, HEAR = 110;
const slots = new Map(); // vehicle -> { v (voice), hoofT, bellT, foot }
export const vehState = { slots, player: { speed: 0, on: false }, skid: { amt: 0, t: 0, v: null } };
/** Extra sound-only vehicles (tests, scripted scenes): objects with { pos, type, fs, driver }. */
export const extraVehicles = [];

const speedOf = (v) => Math.abs(v.fs ?? v.speed ?? (v.vel ? Math.hypot(v.vel.x, v.vel.z) : 0));

/** Per-frame: pick the nearest vehicles and drive their loops. */
export function updateVehicles(dt) {
  if (!A.ctx || A.ctx.state !== 'running') return;
  updateSkid(dt);
  const list = [];
  const pv = G.player && G.player.vehicle;
  for (const v of (G.vehicles || []).concat(extraVehicles)) {
    if (!v || v.dead || !v.pos) continue;
    const d = hearDist(v.pos);
    if (v === pv) list.push([v, -1]); else if (d < HEAR) list.push([v, d]);
  }
  list.sort((a, b) => a[1] - b[1]);
  const keep = new Set(list.slice(0, MAX_ENGINES).map((x) => x[0]));
  for (const [v, s] of slots) if (!keep.has(v)) { if (s.v) s.v.stop(0.3); slots.delete(v); }
  for (const v of keep) {
    const pr = profileOf(v.type), mine = v === pv;
    let s = slots.get(v); if (!s) { s = { v: null, hoofT: 0, bellT: Math.random() * 6, foot: 0 }; slots.set(v, s); }
    const sp = mine && vehState.player.on ? Math.max(speedOf(v), vehState.player.speed) : speedOf(v);
    const running = mine ? vehState.player.on : !!(v.driver || v.engineOn || sp > 0.5);
    const pos = { x: v.pos.x, y: 0.9, z: v.pos.z };
    if (pr.key) {
      if (!s.v && running) s.v = play(pr.key, { pos, loop: true, vol: 0.0001, prio: mine ? 8 : 5 });
      if (s.v) {
        const max = v.spec && v.spec.max ? v.spec.max : 25, x = Math.min(1, sp / max);
        // a touch of throttle: louder and higher while accelerating
        const acc = (sp - (s.prevSp ?? sp)) / Math.max(dt, 1e-3); s.prevSp = sp;
        const thr = Math.max(0, Math.min(1, acc / 6));
        const rate = Math.min(pr.r1, pr.r0 + sp * pr.rk + thr * 0.08);
        const g = running ? (pr.g0 + (pr.g1 - pr.g0) * x) * (0.85 + 0.25 * thr) * (mine ? 0.8 : 1) : 0;
        s.v.set({ pos, rate, vol: g * (s.v.o.vol || 1) });
        if (!running && g === 0 && s.v) { s.v.stop(0.4); s.v = null; }
      }
    }
    if (pr.hooves && sp > 0.4) { // trot: two beats per stride, quicker with speed
      s.hoofT -= dt;
      if (s.hoofT <= 0) { s.hoofT = Math.max(0.13, 0.55 - sp * 0.05) * (0.9 + Math.random() * 0.2); play('hoof', { pos: { x: v.pos.x, y: 0.1, z: v.pos.z }, rate: 0.95 + Math.random() * 0.1 }); }
      // the harness bells jingle with the trot
      if (pr.harness && Math.random() < dt * Math.min(1.5, sp / 4)) play(pr.harness, { pos });
    }
    if (pr.whinny && Math.random() < dt / 60) play(pr.whinny, { pos });
    if (pr.bell && sp > 1 && !mine) {
      s.bellT -= dt;
      if (s.bellT <= 0) { s.bellT = pr.bellEvery * (0.6 + Math.random() * 0.8); bellRing(pr.bell, pos); }
    }
  }
}
/** Two or three strikes, like a thumb on a bell. */
export function bellRing(key, pos, n = 2 + Math.floor(Math.random() * 2)) {
  // CC-BY rickshaw bell is muted in streamer mode: ring the CC0 bicycle bell instead
  if (key === 'rickshaw_bell' && (!has(key) || !play(key, { pos, cool: 0 }))) key = 'bike_bell';
  else if (key === 'rickshaw_bell') return; // one recorded ring already has its own strikes
  for (let i = 0; i < n; i++) play(key, { pos, delay: i * 0.16, vol: undefined, cool: 0 });
}
/** Tyre squeal for the player's car: call every frame while skidding with amount 0..1. */
export function skid(amount) {
  const k = vehState.skid; k.amt = Math.max(k.amt, Math.min(1, amount || 0)); k.t = 0.12;
}
function updateSkid(dt) {
  const k = vehState.skid, pv = G.player && G.player.vehicle;
  k.t -= dt; if (k.t <= 0) k.amt = Math.max(0, k.amt - dt * 4);
  if (k.amt > 0.05 && pv && pv.pos && !k.v && has('skid')) k.v = play('skid', { pos: { x: pv.pos.x, y: 0.3, z: pv.pos.z }, loop: true, vol: 0.0001 });
  if (k.v) {
    if (k.amt <= 0.02 || !pv) { k.v.stop(0.15); k.v = null; return; }
    k.v.set({ pos: { x: pv.pos.x, y: 0.3, z: pv.pos.z }, vol: (0.25 + 0.75 * k.amt) * (k.v.o.vol || 1), rate: 0.9 + 0.2 * k.amt, tau: 0.04 });
  }
}
export function stopVehicles() { for (const [, s] of slots) if (s.v) s.v.stop(0.2); slots.clear(); }
