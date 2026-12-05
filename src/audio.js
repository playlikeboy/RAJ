// RAJ audio: public API. Recorded CC0 sound bank (assets/audio/), positional voices,
// zone ambience, vehicle engines, a generated period score and a four-station radio.
// The engine lives in src/audio/; this file keeps the G.sfx names the game already calls.
//
//   import { play, footstep, setVolume, music } from './audio.js'
//   G.sfx.shot('rifle', pos)  G.sfx.footstep(pos, 'stone')  G.sfx.setVolume('music', 0.5)
import { G } from './state.js';
import { A, ensureContext, resume, play, setVolume, getVolume, setMuted, preloadKeys, loadMeta, has, BUSES } from './audio/engine.js';
import { music, sting, radioNext, radioOff, radioOn, updateMusic } from './audio/music.js';
import { bellRing, vehState, skid } from './audio/vehicles.js';
import { playAlt } from './audio/ambience.js';
import { zoneAt } from './map/layout.js';

export { play, setVolume, getVolume, music, has, BUSES };
G.streamerSafe = G.streamerSafe ?? false;

const SURFACES = ['stone', 'dirt', 'grass', 'wood', 'water', 'metal'];
const SURF_ALIAS = { metal: 'stone', concrete: 'stone', road: 'stone', brick: 'stone', tile: 'stone', sand: 'dirt', mud: 'dirt', earth: 'dirt', gravel: 'dirt', carpet: 'wood', plank: 'wood', boat: 'wood', puddle: 'water', iron: 'metal' };
/** Best guess of the ground under (x, z): G.surfaceAt (city/nature may provide it) wins, else the zone. */
export function surfaceAt(x, z) {
  if (G.surfaceAt) { const s = G.surfaceAt(x, z); if (s) return SURF_ALIAS[s] || s; }
  const zn = zoneAt(x, z);
  if (zn === 'village' || zn === 'sundarbans') return G.rain ? 'water' : 'dirt';
  if (zn === 'maidan' || zn === 'outskirts') return 'grass';
  if (zn === 'river') return 'wood';
  return G.rain && Math.random() < 0.35 ? 'water' : 'stone';
}
/**
 * One footstep at pos on a surface (stone | dirt | grass | wood | water | metal, aliases
 * like 'concrete' or 'sand' work; 'auto' or omitted guesses). opts: { vol, run, heavy }.
 */
export function footstep(pos, surface, opts = {}) {
  let s = !surface || surface === 'auto' ? surfaceAt(pos.x, pos.z) : SURF_ALIAS[surface] || surface;
  if (!SURFACES.includes(s) || !has('step_' + s)) s = 'stone';
  const v = (opts.vol ?? 1) * (opts.run ? 1.25 : 1) * (opts.heavy ? 1.2 : 1);
  return play('step_' + s, { pos: { x: pos.x, y: 0.05, z: pos.z }, vol: 0.42 * v, rate: opts.heavy ? 0.85 : opts.run ? 1.05 : 1 });
}

const near = (pos) => (pos ? { x: pos.x, y: pos.y ?? 1.3, z: pos.z } : null);
const SHOT = { revolver: 'shot_revolver', pistol: 'shot_pistol', colt: 'shot_pistol', mauser: 'shot_pistol', rifle: 'shot_rifle', enfield: 'shot_rifle', tommy: 'shot_tommy', bren: 'shot_tommy', shotgun: 'shot_shotgun' };

Object.assign(G.sfx, {
  /** Call from a user gesture (it starts the AudioContext). Safe to call often. */
  init() { resume(); loadMeta().then(() => preloadKeys()).catch((e) => console.warn('[audio]', e.message)); },
  /** Toggle master mute; returns true when muted. */
  mute() { return setMuted(!A.muted); },
  setVolume, getVolume, play, footstep, surfaceAt, music,

  shot(kind, pos) {
    const k = SHOT[kind] || 'shot_revolver';
    const p = near(pos);
    play(k, { pos: p });
    // far listeners hear the crack roll off the buildings
    if (p && G.player && Math.hypot(p.x - G.player.pos.x, p.z - G.player.pos.z) > 60) play('shot_far', { pos: p, vol: 0.5 });
  },
  punch(pos, hard) { play(hard ? 'punch_hard' : 'punch', { pos: near(pos) }); if (Math.random() < 0.35) play('hurt', { pos: near(pos), delay: 0.05 }); },
  swing(pos) { play('swing', { pos: near(pos) || (G.player && near(G.player.pos)) }); },
  whoosh(pos) { play('whoosh', { pos: near(pos) || (G.player && near(G.player.pos)) }); },
  boom(pos) { play('boom', { pos: near(pos) }); if (G.cam) G.cam.shake = Math.max(G.cam.shake || 0, 0.3); },
  crash(pos, sp = 10) { play('crash', { pos: near(pos), vol: Math.min(1, 0.35 + sp / 20) }); if (sp > 12) play('glass', { pos: near(pos), vol: 0.5, delay: 0.05 }); },
  bodyfall(pos) { play('bodyfall', { pos: near(pos) }); },
  glass(pos) { play('glass', { pos: near(pos) }); },
  woodbreak(pos) { play('wood', { pos: near(pos) }); },
  wood(pos) { play('wood', { pos: near(pos) }); },
  metal(pos) { play('metal', { pos: near(pos) }); },
  splash(pos) { play('splash', { pos: near(pos) }); },
  hurt(pos) { play('hurt', { pos: near(pos) }); },
  cloth(pos) { play('cloth', { pos: near(pos) || (G.player && near(G.player.pos)) }); },
  pickup() { play('ui_pickup'); },
  cash() { play('coin'); },
  click() { play('ui_click'); },
  reload() { play('reload', { pos: G.player && near(G.player.pos) }); },
  dryfire() { play('dryfire', { pos: G.player && near(G.player.pos) }); },
  door(pos) { play('door', { pos: near(pos) || (G.player && near(G.player.pos)) }); },
  horn(pos, tonga) { if (tonga) bellRing('bike_bell', near(pos)); else play('horn', { pos: near(pos) }); },
  /** Police car / alarm bell (called repeatedly during a chase). Rings at the nearest chasing police car. */
  bell(pos) {
    let p = near(pos);
    if (!p && G.player) { let best = 1e9; for (const v of G.vehicles || []) if (v.cop && !v.dead) { const d = Math.hypot(v.pos.x - G.player.pos.x, v.pos.z - G.player.pos.z); if (d < best) { best = d; p = near(v.pos); } } }
    play('tram_bell', { pos: p, rate: 1.25, vol: 0.45, cool: 0 });
  },
  tramBell(pos) { bellRing('tram_bell', near(pos), 2); },
  bikeBell(pos) { bellRing('bike_bell', near(pos)); },
  whistle(pos) { play('whistle', { pos: near(pos) }); },
  shipHorn(pos) { play('ship_horn', { pos: near(pos) }); },
  steamWhistle(pos) { play('steam_whistle', { pos: near(pos) }); },
  thunder(far = 0.5) { playAlt('thunder', { delay: 0.3 + far * 3, vol: 0.5 + 0.5 * (1 - far), lp: 1500 + (1 - far) * 8000 }); },
  chai(pos) { const p = near(pos) || (G.player && near(G.player.pos)); play('pour', { pos: p }); play('cup_clink', { pos: p, delay: 1.6 + Math.random() * 0.6 }); },
  pour(pos) { play('pour', { pos: near(pos) || (G.player && near(G.player.pos)) }); },
  shout(pos) { play('shout', { pos: near(pos) }); },
  crowdShout(pos, n = 3) { for (let i = 0; i < n; i++) play('shout', { pos: near(pos), delay: i * (0.1 + Math.random() * 0.3), cool: 0 }); },
  vendor(pos) { playAlt('vendor', { pos: near(pos) }); },
  crow(pos) { play('crow', { pos: near(pos) }); },
  dog(pos) { play('dog', { pos: near(pos) }); },
  tiger(pos) { play('tiger', { pos: near(pos) }); },
  templeBell(pos, n = 3) { for (let i = 0; i < n; i++) play('temple_bell', { pos: near(pos), delay: i * 0.45, cool: 0 }); },
  conch(pos) { play('conch', { pos: near(pos) }); },
  dhaak(pos) { playAlt('dhaak', { pos: near(pos) }); },
  // ---- hooks other areas call with ?. (real recordings, src/audio/build/real.py) ----
  /** Tyre squeal while the player's car skids: call each frame with amount 0..1. */
  skid(amount) { skid(amount); },
  roar(pos) { play('tiger', { pos: near(pos) }); },
  moo(pos) { play('cow', { pos: near(pos) }); },
  bark(pos) { play('dog', { pos: near(pos) }); },
  caw(pos) { play('crow', { pos: near(pos) }); },
  bleat(pos) { play('goat', { pos: near(pos) }); },
  flutter(pos) { play('flutter', { pos: near(pos) }); },
  koel(pos) { play('koel', { pos: near(pos) }); },
  /** A fire catching (it crackles on for a few seconds). */
  fire(pos) { play('fire', { pos: near(pos) }); },
  fuse(pos) { play('fuse', { pos: near(pos) }); },
  /** A clay chai cup (bhar) smashed on the ground. */
  smash(pos) { play('clay_smash', { pos: near(pos) }); },
  clink(pos) { play('cup_clink', { pos: near(pos) || (G.player && near(G.player.pos)) }); },
  /** Something solid hitting the ground at speed sp (m/s). */
  thud(pos, sp = 6) { play('bodyfall', { pos: near(pos), vol: Math.min(0.8, 0.2 + sp / 25), rate: 1.15 + Math.random() * 0.2 }); },
  bat(pos) { play('bat', { pos: near(pos) }); },
  ballBounce(pos) { play('ball', { pos: near(pos) }); },
  /** Carrom striker on the coins. */
  carrom(pos) { play('carrom', { pos: near(pos) }); },
  train(pos) { play('train', { pos: near(pos) }); },
  azaan(pos) { play('azaan', { pos: near(pos), cool: 0 }); },
  alarm() { play('ui_alarm'); },
  pass() { sting('victory'); },
  fail() { sting('fail'); },
  /** Player vehicle engine (called every frame by game.js); the loops run in src/audio/vehicles.js. */
  engine(speed, on) {
    vehState.player.speed = speed; vehState.player.on = on;
    if (!on && radioOn()) radioOff();
  },
  /** Car radio: cycles off -> 4 stations -> off. */
  radio() { resume(); radioNext(); staticBurst(); },
  radioOff,
  isRadioOn: radioOn,
});
// Object.assign would freeze a getter's value, so define it on G.sfx directly
Object.defineProperty(G.sfx, 'radioOn', { get: radioOn, configurable: true });
G.audio = { A, play, footstep, setVolume, getVolume, music, sting, BUSES };

/** A short burst of tuning static (a filtered noise buffer, made once). */
let staticBuf = null;
function staticBurst() {
  const c = A.ctx; if (!c) return;
  if (!staticBuf) {
    staticBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.4), c.sampleRate);
    const d = staticBuf.getChannelData(0); let w = 0;
    for (let i = 0; i < d.length; i++) { const t = i / d.length; w = 0.6 * w + 0.4 * (Math.random() * 2 - 1); d[i] = w * (0.25 + 0.2 * Math.sin(t * 60 + Math.sin(t * 13) * 4)) * (1 - t); }
  }
  const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.8; g.gain.value = 0.35;
  s.buffer = staticBuf; s.connect(f).connect(g).connect(A.buses.music); s.start();
}

ensureContext();
export { updateMusic };
