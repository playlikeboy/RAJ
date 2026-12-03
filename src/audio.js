// All sound is synthesised with WebAudio: no audio files to download.
import { G } from './state.js';

let ac = null, master, nbuf, eng, engG, engF, radioOn = false, radioT = null, radioG, muted = false;

function init() {
  if (ac) return;
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination);
  nbuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  eng = ac.createOscillator(); eng.type = 'sawtooth'; engF = ac.createBiquadFilter(); engF.type = 'lowpass'; engF.frequency.value = 400;
  engG = ac.createGain(); engG.gain.value = 0; eng.connect(engF).connect(engG).connect(master); eng.start();
  radioG = ac.createGain(); radioG.gain.value = 0; radioG.connect(master);
}
function att(pos) {
  if (!pos || !G.playerPos) return 1;
  const p = G.playerPos(), d = Math.hypot(pos.x - p.x, pos.z - p.z);
  return 1 / (1 + (d / 22) * (d / 22));
}
function noise(dur, vol, type, f0, f1, delay = 0) {
  if (!ac || vol < 0.004) return;
  const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = nbuf; s.loop = true; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}
function tone(type, f0, f1, dur, vol, delay = 0, out = master) {
  if (!ac || vol < 0.004) return;
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}

// A small generative "radio": tanpura drone, plucked melody in Raag Yaman, tabla ticks.
const SA = 146.83, YAMAN = [1, 9 / 8, 5 / 4, 45 / 32, 3 / 2, 27 / 16, 15 / 8, 2, 9 / 4, 5 / 2];
let deg = 4, beat = 0;
function radioTick() {
  if (!ac || !radioOn) return;
  if (beat % 8 === 0) { tone('sawtooth', SA / 2, SA / 2, 2.4, 0.05, 0, radioG); tone('sawtooth', SA * 0.75, SA * 0.75, 2.2, 0.035, 0.3, radioG); tone('sawtooth', SA, SA, 2.0, 0.03, 0.6, radioG); }
  if (Math.random() < 0.72) { deg = Math.max(0, Math.min(YAMAN.length - 1, deg + Math.round(Math.random() * 4 - 2))); const f = SA * 2 * YAMAN[deg]; tone('triangle', f * 1.03, f, 0.7, 0.16, 0, radioG); tone('sine', f * 2, f * 2, 0.25, 0.04, 0, radioG); }
  const b = beat % 8;
  if (b === 0 || b === 3 || b === 6) tone('sine', 150, 70, 0.22, 0.2, 0, radioG);
  if (b % 2 === 1 || b === 4) tone('sine', 420, 380, 0.07, 0.1, 0, radioG);
  beat++;
}

Object.assign(G.sfx, {
  init,
  mute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.55; return muted; },
  shot(kind, pos) {
    const v = att(pos);
    if (kind === 'rifle') { noise(0.4, 0.75 * v, 'lowpass', 2600, 200); tone('square', 120, 40, 0.18, 0.4 * v); }
    else if (kind === 'tommy') { noise(0.1, 0.5 * v, 'lowpass', 3400, 600); tone('square', 190, 70, 0.06, 0.25 * v); }
    else { noise(0.2, 0.6 * v, 'lowpass', 3000, 350); tone('square', 160, 50, 0.1, 0.32 * v); }
  },
  punch(pos, hard) { const v = att(pos); noise(0.08, (hard ? 0.5 : 0.35) * v, 'lowpass', 900, 160); tone('sine', 130, 60, 0.08, 0.3 * v); },
  swing() { noise(0.12, 0.12, 'bandpass', 500, 1600); },
  boom(pos) { const v = Math.max(0.15, att(pos)); noise(1.3, 0.95 * v, 'lowpass', 1100, 40); tone('sine', 95, 24, 1.0, 0.9 * v); },
  crash(pos, sp) { const v = att(pos) * Math.min(1, sp / 16); noise(0.3, 0.7 * v, 'bandpass', 1400, 260); tone('square', 90, 50, 0.12, 0.3 * v); },
  pickup() { tone('sine', 660, 660, 0.09, 0.2); tone('sine', 990, 990, 0.14, 0.2, 0.08); },
  cash() { tone('triangle', 1320, 1320, 0.06, 0.2); tone('triangle', 1760, 1760, 0.12, 0.2, 0.06); },
  click() { noise(0.03, 0.25, 'highpass', 2500, 2500); },
  reload() { noise(0.04, 0.3, 'highpass', 1800, 1800); noise(0.05, 0.3, 'highpass', 2400, 2400, 0.5); },
  door() { noise(0.09, 0.3, 'lowpass', 500, 120); },
  horn(pos, tonga) { const v = att(pos) * 0.3; if (tonga) { tone('sine', 1500, 1500, 0.12, v); tone('sine', 1500, 1500, 0.12, v, 0.18); } else { tone('sawtooth', 330, 330, 0.4, v); tone('sawtooth', 415, 415, 0.4, v * 0.8); } },
  bell() { tone('sine', 1560, 1560, 0.3, 0.07); tone('sine', 2340, 2340, 0.2, 0.03); },
  alarm() { tone('square', 620, 620, 0.12, 0.1); tone('square', 830, 830, 0.16, 0.1, 0.14); },
  pass() { [1, 5 / 4, 3 / 2, 2].forEach((r, i) => { tone('triangle', 294 * r, 294 * r, 0.5, 0.22, i * 0.16); tone('sine', 588 * r, 588 * r, 0.3, 0.07, i * 0.16); }); },
  fail() { [1, 0.89, 0.75, 0.667].forEach((r, i) => tone('sawtooth', 220 * r, 220 * r, 0.42, 0.09, i * 0.2)); },
  engine(speed, on, tonga) {
    if (!ac) return;
    const t = ac.currentTime;
    engG.gain.setTargetAtTime(on && !tonga ? 0.035 + Math.min(0.05, speed * 0.003) : 0, t, 0.1);
    eng.frequency.setTargetAtTime(42 + speed * 4.6, t, 0.08); engF.frequency.setTargetAtTime(260 + speed * 26, t, 0.1);
    if (on && tonga && speed > 1 && Math.random() < speed * 0.012) noise(0.04, 0.16, 'bandpass', 900, 700);
    if (!on && radioOn) G.sfx.radio();
  },
  radio() {
    init(); if (!ac) return;
    radioOn = !radioOn;
    radioG.gain.setTargetAtTime(radioOn ? 0.8 : 0, ac.currentTime, 0.2);
    clearInterval(radioT); if (radioOn) { radioT = setInterval(radioTick, 260); G.ui.toast('♪ All India Radio — Raag Yaman'); }
  },
});
