// Audio core: context, mix buses, the decoded sound bank, positional voices with a
// voice limit and priorities, distance falloff and occlusion-lite.
import { G } from '../state.js';
import * as world from '../world.js';
import { SOUNDS, DEF, SAFE_LICENCES } from './bank.js';

export const ROOT = 'assets/audio/';
const PREFS = 'raj1940.audio.v1';
export const BUSES = ['master', 'music', 'sfx', 'ambience', 'voice', 'ui'];
const DEFAULT_VOL = { master: 0.9, music: 0.6, sfx: 0.9, ambience: 0.75, voice: 1, ui: 0.8 };
const VOICE_LIMIT = 40;

export const A = {
  ctx: null, out: null, buses: {}, vol: { ...DEFAULT_VOL }, muted: false,
  meta: null, // bank.json
  buffers: new Map(), // file -> AudioBuffer | Promise
  voices: [], last: new Map(), lastVar: new Map(),
  listener: { x: 0, y: 0, z: 0 },
  stats: { started: 0, stolen: 0, rejected: 0, culled: 0 },
};
try { Object.assign(A.vol, JSON.parse(localStorage.getItem(PREFS) || '{}')); } catch (e) { /* no storage */ }

/** Create the context and mix graph (suspended until a user gesture calls resume()). */
export function ensureContext() {
  if (A.ctx) return A.ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { A.ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { return null; }
  const c = A.ctx;
  // master: buses -> master gain -> glue compressor -> limiter -> out
  const master = c.createGain();
  const glue = c.createDynamicsCompressor();
  glue.threshold.value = -20; glue.knee.value = 12; glue.ratio.value = 3; glue.attack.value = 0.01; glue.release.value = 0.25;
  const limit = c.createDynamicsCompressor();
  limit.threshold.value = -3; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.002; limit.release.value = 0.1;
  master.connect(glue).connect(limit).connect(c.destination);
  A.buses.master = master; A.out = master;
  // music / sfx / ambience: bus gain -> duck gain (side-chained by speech) -> master.
  // voice: bus gain -> presence EQ + compressor -> master (see voiceChain).
  A.duck = {};
  for (const b of BUSES) if (b !== 'master') {
    const g = c.createGain(); A.buses[b] = g;
    if (DUCKED.includes(b)) { const d = c.createGain(); g.connect(d).connect(master); A.duck[b] = d; }
    else if (b === 'voice') g.connect(voiceChain(c, master));
    else g.connect(master);
  }
  // ambience gets its own low-pass so interiors can muffle the street
  A.ambLP = c.createBiquadFilter(); A.ambLP.type = 'lowpass'; A.ambLP.frequency.value = 20000;
  A.ambIn = c.createGain(); A.ambIn.connect(A.ambLP).connect(A.buses.ambience);
  applyVolumes();
  return c;
}
/** The buses that duck under speech. */
export const DUCKED = ['music', 'sfx', 'ambience'];
/**
 * Speech chain on the voice bus: rumble cut, a gentle presence lift where consonants live
 * (2.5-4 kHz is where traffic and crowd beds are thinnest), a slow-ish compressor that
 * evens out loud and soft lines, and +4 dB make-up so speech sits above the beds.
 * Returns the chain's input node. Also used by the offline mix measurement.
 */
export function voiceChain(c, out) {
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 95; hp.Q.value = 0.7;
  const mud = c.createBiquadFilter(); mud.type = 'peaking'; mud.frequency.value = 300; mud.Q.value = 1; mud.gain.value = -2;
  const pres = c.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3200; pres.Q.value = 0.9; pres.gain.value = 4;
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -24; comp.knee.value = 8; comp.ratio.value = 3; comp.attack.value = 0.006; comp.release.value = 0.18;
  const make = c.createGain(); make.gain.value = 1.6; // about +4 dB
  hp.connect(mud).connect(pres).connect(comp).connect(make).connect(out);
  return hp;
}
/** Duck depths (linear) and timing. Story lines -12 dB, street talk -6 dB. */
export const DUCK = { story: 0.25, street: 0.5, attack: 0.12, release: 0.6 };
/** Move the duck gains toward `to` (1 = no duck) with the attack or release time. Works on any context. */
export function duckTo(nodes, to, c = A.ctx, at) {
  if (!c) return;
  const t = at ?? c.currentTime;
  for (const k in nodes) {
    const p = nodes[k].gain;
    const from = p.value;
    if (Math.abs(from - to) < 1e-3 && at === undefined) continue;
    const len = to < from ? DUCK.attack : DUCK.release;
    if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { p.cancelScheduledValues(t); p.setValueAtTime(from, t); }
    p.linearRampToValueAtTime(to, t + len);
  }
}
const duckers = new Map(); // owner -> depth
/** Speech started (or ended, depth = null) for an owner: the deepest live duck wins. */
export function duckFor(owner, depth) {
  if (depth == null) duckers.delete(owner); else duckers.set(owner, depth);
  let to = 1; for (const v of duckers.values()) to = Math.min(to, v);
  if (A.ctx && A.duck) { if (to !== A.duckLevel) { A.duckLevel = to; duckTo(A.duck, to); } }
  return to;
}
export function resume() { const c = ensureContext(); if (c && c.state !== 'running') c.resume().catch(() => {}); return c; }

export function applyVolumes() {
  if (!A.ctx) return;
  const t = A.ctx.currentTime;
  for (const b of BUSES) {
    const v = b === 'master' ? (A.muted ? 0 : A.vol.master) : A.vol[b];
    A.buses[b].gain.setTargetAtTime(v * v, t, 0.05); // squared: sliders feel linear in loudness
  }
}
/** Set a bus volume 0..1. bus: master | music | sfx | ambience | voice | ui. Saved between sessions. */
export function setVolume(bus, v) {
  if (!(bus in DEFAULT_VOL)) throw new Error('setVolume: unknown bus ' + bus);
  A.vol[bus] = Math.max(0, Math.min(1, +v || 0));
  try { localStorage.setItem(PREFS, JSON.stringify(A.vol)); } catch (e) { /* no storage */ }
  applyVolumes();
}
export const getVolume = (bus) => A.vol[bus];
export function setMuted(m) { A.muted = !!m; applyVolumes(); return A.muted; }

// ---- the bank ------------------------------------------------------------------
export async function loadMeta() {
  if (A.meta) return A.meta;
  const r = await fetch(ROOT + 'bank.json');
  if (!r.ok) throw new Error('bank.json ' + r.status);
  A.meta = await r.json();
  return A.meta;
}
/** Decode one file (cached). */
export function loadFile(file) {
  let b = A.buffers.get(file);
  if (b) return b instanceof Promise ? b : Promise.resolve(b);
  const c = ensureContext(); if (!c) return Promise.resolve(null);
  b = fetch(ROOT + file).then((r) => { if (!r.ok) throw new Error(`${r.status} ${file}`); return r.arrayBuffer(); })
    .then((ab) => new Promise((res, rej) => c.decodeAudioData(ab, res, rej)))
    .then((buf) => { A.buffers.set(file, buf); return buf; })
    .catch((e) => { console.warn('[audio] could not load', file, e && e.message); A.buffers.delete(file); return null; });
  A.buffers.set(file, b);
  return b;
}
/** Decode every variant of the given keys (all one-shots and beds if omitted). */
export async function preloadKeys(keys) {
  const meta = await loadMeta();
  const list = keys || Object.keys(meta.sounds);
  await Promise.all(list.flatMap((k) => (meta.sounds[k] ? meta.sounds[k].files : []).map(loadFile)));
}
const licOk = (k) => !G.streamerSafe || SAFE_LICENCES.has((A.meta && A.meta.sounds[k] && A.meta.sounds[k].lic) || 'CC0');
/** A decoded variant for key (never the same one twice in a row), or null if not ready yet. */
function variant(key) {
  const m = A.meta && A.meta.sounds[key]; if (!m || !m.files.length) return null;
  let i = Math.floor(Math.random() * m.files.length);
  if (m.files.length > 1 && i === A.lastVar.get(key)) i = (i + 1) % m.files.length;
  const b = A.buffers.get(m.files[i]);
  if (b && !(b instanceof Promise)) { A.lastVar.set(key, i); return b; }
  loadFile(m.files[i]);
  for (const f of m.files) { const o = A.buffers.get(f); if (o && !(o instanceof Promise)) return o; }
  return null;
}
export const has = (key) => !!(A.meta && A.meta.sounds[key]);
export const cfg = (key) => ({ ...DEF, ...(SOUNDS[key] || {}) });

// ---- listener and geometry ------------------------------------------------------
const _f = { x: 0, y: 0, z: -1 };
export function updateListener() {
  const c = A.ctx, cam = G.camera; if (!c || !cam) return;
  const L = c.listener, p = cam.position, e = cam.matrixWorld.elements;
  _f.x = -e[8]; _f.y = -e[9]; _f.z = -e[10];
  A.listener.x = p.x; A.listener.y = p.y; A.listener.z = p.z;
  const t = c.currentTime;
  if (L.positionX) {
    L.positionX.setTargetAtTime(p.x, t, 0.02); L.positionY.setTargetAtTime(p.y, t, 0.02); L.positionZ.setTargetAtTime(p.z, t, 0.02);
    L.forwardX.setTargetAtTime(_f.x, t, 0.02); L.forwardY.setTargetAtTime(_f.y, t, 0.02); L.forwardZ.setTargetAtTime(_f.z, t, 0.02);
    L.upX.value = e[4]; L.upY.value = e[5]; L.upZ.value = e[6];
  } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(_f.x, _f.y, _f.z, e[4], e[5], e[6]); }
}
/** Ground distance from the listener's focus (the player if there is one, else the camera). */
export function hearDist(pos) {
  const pp = G.player && G.player.pos && G.started ? G.player.pos : A.listener;
  return Math.hypot(pos.x - pp.x, pos.z - pp.z);
}
/**
 * Occlusion-lite: buildings between the source and the player muffle it (low-pass + a
 * little gain), and air absorbs the top end over distance. Returns { lp, g }.
 */
export function occlusion(pos, d) {
  let lp = 20000 * Math.exp(-d / 260), g = 1;
  const pp = G.player && G.player.pos;
  if (pp && d > 4 && d < 220 && world.los && !world.los(pos.x, pos.z, pp.x, pp.z)) { lp = Math.min(lp, 900 + 9000 / (1 + d / 10)); g = 0.55; }
  if (G.player && (G.player.indoor || G.indoor)) { lp = Math.min(lp, 1200); g *= 0.7; }
  return { lp: Math.max(350, lp), g };
}

// ---- voices -----------------------------------------------------------------------
function makePanner(o) {
  const p = A.ctx.createPanner();
  // HRTF only for the sounds that matter (it costs a convolution per voice)
  p.panningModel = (G.quality ?? 2) >= 2 && (o.prio ?? 0) >= 5 ? 'HRTF' : 'equalpower';
  p.distanceModel = 'inverse'; p.refDistance = Math.max(0.5, o.ref); p.rolloffFactor = o.rolloff ?? 1.1; p.maxDistance = 10000;
  return p;
}
function setPannerPos(p, pos) {
  const y = pos.y ?? 1.2, t = A.ctx.currentTime;
  if (p.positionX) { p.positionX.setTargetAtTime(pos.x, t, 0.03); p.positionY.setTargetAtTime(y, t, 0.03); p.positionZ.setTargetAtTime(pos.z, t, 0.03); }
  else p.setPosition(pos.x, y, pos.z);
}
function stopVoice(v, fade = 0.04) {
  if (v.dead) return; v.dead = true;
  try { const t = A.ctx.currentTime; v.gain.gain.cancelScheduledValues(t); v.gain.gain.setTargetAtTime(0, t, fade / 3); v.src.stop(t + fade + 0.02); } catch (e) { /* already stopped */ }
  const i = A.voices.indexOf(v); if (i >= 0) A.voices.splice(i, 1);
}
/** Estimated loudness of a voice at the player, for stealing decisions. */
const loud = (vol, ref, d) => vol * (ref > 0 ? ref / (ref + Math.max(0, d - ref)) : 1);

/**
 * Play a bank sound. opts: { pos {x,y,z} (positional when given), vol, rate, delay,
 * loop, prio, bus, lp }. Returns a voice handle { set(o), stop(fade), playing } or null.
 */
export function play(key, opts = {}) {
  const c = A.ctx; if (!c || !A.meta) return null;
  if (!licOk(key)) return null;
  const o = cfg(key);
  for (const k in opts) if (opts[k] !== undefined) o[k] = opts[k];
  const now = c.currentTime;
  if (o.cool && now - (A.last.get(key) ?? -1e9) < o.cool) return null;
  const pos = o.pos && o.ref > 0 ? o.pos : null;
  const d = pos ? hearDist(pos) : 0;
  if (pos && d > o.max) { A.stats.culled++; return null; }
  const buf = variant(key); if (!buf) return null;
  const vol = o.vol * (1 + (Math.random() * 2 - 1) * o.vv);
  const est = loud(vol, pos ? o.ref : 0, d);
  if (est < 0.004 && !o.loop) { A.stats.culled++; return null; }
  const prio = o.prio ?? 2;
  // voice limit: steal the weakest, lowest-priority voice, or give up if all matter more
  const live = A.voices;
  if (live.length >= VOICE_LIMIT) {
    let victim = null, vs = Infinity;
    for (const v of live) { const s = v.prio * 10 + v.est * 5 - (now - v.t0) * 0.5; if (!v.loop && s < vs) { vs = s; victim = v; } }
    if (!victim || victim.prio > prio) { A.stats.rejected++; return null; }
    stopVoice(victim, 0.03); A.stats.stolen++;
  }
  const src = c.createBufferSource(); src.buffer = buf; src.loop = !!o.loop;
  const rate = (o.rate ?? 1) * (1 + (Math.random() * 2 - 1) * o.pv);
  src.playbackRate.value = rate;
  const gain = c.createGain(); gain.gain.value = vol;
  let node = src, filter = null, panner = null;
  if (pos || o.lp) {
    filter = c.createBiquadFilter(); filter.type = 'lowpass'; filter.Q.value = 0.5;
    const oc = pos ? occlusion(pos, d) : { lp: 20000, g: 1 };
    filter.frequency.value = Math.min(o.lp || 20000, oc.lp); gain.gain.value = vol * oc.g;
    node.connect(filter); node = filter;
  }
  node.connect(gain); node = gain;
  if (pos) { panner = makePanner(o); setPannerPos(panner, pos); node.connect(panner); node = panner; }
  const bus = o.bus === 'ambience' ? A.ambIn : A.buses[o.bus] || A.buses.sfx;
  node.connect(bus);
  const t = now + (o.delay || 0) + (pos && o.speedOfSound !== false ? d / 343 : 0);
  if (o.loop) src.start(t, Math.random() * buf.duration); else src.start(t);
  const v = {
    key, src, gain, filter, panner, prio, est, t0: now, loop: !!o.loop, pos, vol, o, dead: false, rate,
    /** Update a playing voice: { pos, vol, rate, lp } (smoothed). */
    set(u) {
      if (this.dead) return;
      const tt = A.ctx.currentTime;
      if (u.pos && this.panner) { this.pos = u.pos; setPannerPos(this.panner, u.pos); }
      let g = u.vol ?? this.vol; this.vol = g;
      if (this.pos && this.filter) { const dd = hearDist(this.pos), oc = occlusion(this.pos, dd); g *= oc.g; this.filter.frequency.setTargetAtTime(Math.min(u.lp || o.lp || 20000, oc.lp), tt, 0.1); this.est = loud(g, o.ref, dd); }
      else if (u.lp && this.filter) this.filter.frequency.setTargetAtTime(u.lp, tt, 0.1);
      this.gain.gain.setTargetAtTime(g, tt, u.tau ?? 0.08);
      if (u.rate) this.src.playbackRate.setTargetAtTime(u.rate, tt, 0.06);
    },
    stop(f) { stopVoice(this, f); },
    get playing() { return !this.dead; },
  };
  src.onended = () => { v.dead = true; const i = A.voices.indexOf(v); if (i >= 0) A.voices.splice(i, 1); };
  A.voices.push(v); A.last.set(key, now); A.stats.started++;
  return v;
}
export function stopAll() { for (const v of [...A.voices]) stopVoice(v, 0.05); }
