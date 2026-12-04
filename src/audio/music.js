// Score and radio. Long tracks stream through <audio> elements (no huge decoded buffers);
// two score decks crossfade, stings duck the score, and the radio runs through a
// band-limited "valve set" filter on the music bus.
import { G } from '../state.js';
import { A, ROOT } from './engine.js';
import { MUSIC, STATIONS, SAFE_LICENCES } from './bank.js';

const M = { decks: [], cur: null, want: null, override: null, sting: null, duck: 1, radio: -1, radioEl: null, radioG: null, tuneT: 0 };
export const musicState = M;

function deck() {
  const el = new Audio(); el.preload = 'auto'; el.crossOrigin = 'anonymous';
  const src = A.ctx.createMediaElementSource(el), g = A.ctx.createGain(); g.gain.value = 0;
  src.connect(g).connect(A.buses.music);
  return { el, g, name: null };
}
function ensure() {
  if (!A.ctx || M.decks.length) return !!A.ctx;
  M.decks = [deck(), deck(), deck()]; // two for crossfades, one for stings
  // radio chain: element -> high-pass -> low-pass -> soft drive -> gain -> music bus
  const el = new Audio(); el.preload = 'none'; el.loop = true; el.crossOrigin = 'anonymous';
  const src = A.ctx.createMediaElementSource(el);
  const hp = A.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 220;
  const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800;
  const sh = A.ctx.createWaveShaper(); const curve = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 127.5 - 1; curve[i] = Math.tanh(1.6 * x) / Math.tanh(1.6); } sh.curve = curve;
  const g = A.ctx.createGain(); g.gain.value = 0;
  src.connect(hp).connect(lp).connect(sh).connect(g).connect(A.buses.music);
  M.radioEl = el; M.radioG = g;
  return true;
}
const licOk = () => !G.streamerSafe || SAFE_LICENCES.has((A.meta && A.meta.musicLic) || 'CC0');
const fadeTo = (g, v, tau) => { const t = A.ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, tau); };

/** Ask for a score track by name (menu | tension | chase | null). Crossfades over ~2 s. */
function setTrack(name) {
  if (!ensure() || M.cur === name) return;
  M.cur = name;
  const [a, b] = M.decks;
  const old = a.name ? a : null;
  if (old) { fadeTo(old.g, 0, 0.7); const el = old.el; setTimeout(() => { if (M.decks[1] !== old) return; el.pause(); }, 3500); }
  M.decks[0] = b; M.decks[1] = a; // b becomes the live deck
  if (!name || !licOk()) { b.name = null; return; }
  const m = MUSIC[name];
  b.name = name; b.el.loop = m.loop; b.el.src = ROOT + 'music/' + name + '.ogg';
  b.el.currentTime = 0; b.el.play().catch(() => {});
  fadeTo(b.g, m.vol * (M.radio >= 0 ? 0.15 : 1), 0.6);
}
/** One-shot sting (victory | fail): ducks the score and the radio while it plays. */
export function sting(name) {
  if (!ensure() || !licOk()) return;
  const s = M.decks[2], m = MUSIC[name];
  s.el.loop = false; s.el.src = ROOT + 'music/' + name + '.ogg'; s.el.currentTime = 0; s.el.play().catch(() => {});
  fadeTo(s.g, m.vol, 0.01);
  M.sting = A.ctx.currentTime;
  for (const d of M.decks.slice(0, 2)) if (d.name) fadeTo(d.g, 0.08, 0.15);
  if (M.radio >= 0) fadeTo(M.radioG, 0.1, 0.15);
  s.el.onended = () => { M.sting = null; restore(); };
}
function restore() {
  if (!A.ctx) return;
  const live = M.decks[0]; if (live.name) fadeTo(live.g, MUSIC[live.name].vol * (M.radio >= 0 ? 0.15 : 1), 1.0);
  if (M.radio >= 0) fadeTo(M.radioG, 0.9, 0.5);
}

/** Force a score track (null clears the override and returns to automatic choice). */
export function music(name) { M.override = name === undefined ? null : name; }

/** Automatic choice each frame: menu on the title, chase when the police are hot, else the override. */
export function updateMusic() {
  if (!A.ctx || A.ctx.state !== 'running') return;
  let want = M.override;
  if (!G.started) want = 'menu';
  else if (!want && G.wanted >= 3) want = 'chase';
  setTrack(want || null);
}

// ---- radio -----------------------------------------------------------------------------
/** Cycle the car radio: off -> station 1 -> ... -> off. Returns the station index or -1. */
export function radioNext() {
  if (!ensure()) return -1;
  M.radio = M.radio + 1 >= STATIONS.length ? -1 : M.radio + 1;
  tuneRadio();
  return M.radio;
}
export function radioOff() { if (M.radio >= 0) { M.radio = -1; tuneRadio(); } }
export const radioOn = () => M.radio >= 0;
function tuneRadio() {
  const el = M.radioEl;
  if (M.radio < 0 || !licOk()) {
    fadeTo(M.radioG, 0, 0.15); setTimeout(() => { if (M.radio < 0) el.pause(); }, 600);
    restore();
    return;
  }
  const st = STATIONS[M.radio];
  el.src = ROOT + 'music/' + st.file + '.ogg';
  // stations are "live": join the broadcast where the wall clock says it is
  el.onloadedmetadata = () => { if (isFinite(el.duration)) el.currentTime = (Date.now() / 1000) % el.duration; };
  el.play().catch(() => {});
  fadeTo(M.radioG, 0, 0.01); M.radioG.gain.setTargetAtTime(0.9, A.ctx.currentTime + 0.35, 0.2);
  const live = M.decks[0]; if (live.name) fadeTo(live.g, MUSIC[live.name].vol * 0.15, 0.4);
  M.tuneT = A.ctx.currentTime;
  if (G.ui && G.ui.toast) G.ui.toast('♪ ' + st.name);
}
