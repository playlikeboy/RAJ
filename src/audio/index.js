// Feature area: audio. Owner: the audio agent (docs/PLAN.md section 8).
// Registers the per-frame audio system (listener, ambience, engines, music, footsteps)
// and the ?test=audio demo page.
import { register } from '../core/systems.js';
import { G } from '../state.js';
import { A, ensureContext, loadMeta, preloadKeys, updateListener, play, resume } from './engine.js';
import { updateAmbience } from './ambience.js';
import { updateVehicles } from './vehicles.js';
import { updateMusic } from './music.js';
import { footstep } from '../audio.js';
import { runTest } from './test.js';
import { updateVoices, manifest } from './voice.js';
import { runVoiceTest } from './voicetest.js';

// Footsteps for the player and the nearest walkers until the chars area calls
// footstep() from its animation events; it sets G.sfx.autoFootsteps = false then.
G.sfx.autoFootsteps = true;
const walkers = new Map(); // actor -> { x, z, t }
function autoSteps(dt) {
  if (!G.sfx.autoFootsteps || !G.player) return;
  const list = [G.player];
  const pp = G.player.pos;
  let n = 0;
  for (const p of G.peds || []) { if (n >= 4) break; if (!p.dead && p.pos && Math.abs(p.pos.x - pp.x) < 14 && Math.abs(p.pos.z - pp.z) < 14) { list.push(p); n++; } }
  for (const a of list) {
    if (a.dead || (a === G.player && a.vehicle) || a.inVehicle || a.vehicle) { walkers.delete(a); continue; }
    let w = walkers.get(a); if (!w) { w = { x: a.pos.x, z: a.pos.z, t: 0 }; walkers.set(a, w); }
    const sp = Math.hypot(a.pos.x - w.x, a.pos.z - w.z) / Math.max(dt, 1e-3); w.x = a.pos.x; w.z = a.pos.z;
    if (sp < 0.6 || sp > 15 || (a.pos.y || 0) > 0.6) { w.t = 0.05; continue; }
    w.t -= dt;
    if (w.t <= 0) { w.t = sp > 4.5 ? 0.3 : 0.5 * Math.min(1.3, 1.6 / sp + 0.3); footstep(a.pos, 'auto', { run: sp > 4.5, vol: a === G.player ? 1 : 0.7 }); }
  }
  if (walkers.size > 12) for (const k of walkers.keys()) if (!list.includes(k)) walkers.delete(k);
}

register({
  name: 'audio',
  order: 90,
  preload(assets) {
    ensureContext();
    // the bank index loads behind the progress bar; the sounds decode in the background
    // while the context is still suspended (failures only log)
    assets.preload(() => loadMeta().then(() => { preloadKeys().catch((e) => console.warn('[audio] bank', e.message)); }).catch((e) => console.warn('[audio] bank.json', e.message)));
  },
  init() {
    // any first gesture starts sound (browsers block autoplay until then)
    const go = () => { resume(); };
    addEventListener('pointerdown', go, { passive: true }); addEventListener('keydown', go);
    addEventListener('touchstart', go, { passive: true });
  },
  // the voice manifest loads when a game starts (or the first line asks for it)
  onStart() { manifest(); },
  update(dt) {
    autoSteps(dt);
  },
  lateUpdate(dt) {
    if (!A.ctx) return;
    updateListener();
    updateVehicles(dt);
    updateAmbience(dt);
    updateMusic();
    updateVoices();
  },
  test: runTest,
});
// ?test=voice: a dialogue in each language over a busy street, and the mix measurement
register({ name: 'voice', order: 91, test: runVoiceTest });

// The title screen also needs the listener and the menu music, but systems only
// update while the game runs, so keep a light ticker for that.
let lastT = 0;
function idle(t) {
  requestAnimationFrame(idle);
  const dt = Math.min(0.1, (t - lastT) / 1000 || 0.016); lastT = t;
  if (!A.ctx || G.started) return;
  updateListener(); updateMusic(); updateAmbience(dt);
}
requestAnimationFrame(idle);
export { play };
