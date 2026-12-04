// Renders RAJ's period score and the four radio stations to assets/audio/music/*.ogg.
// Usage: node src/audio/build/music.mjs [trackName ...]   (needs ffmpeg with libvorbis)
// All of it is synthesised here from our own code (Karplus-Strong sitar/sarod/tanpura,
// modal tabla, additive harmonium/shehnai/bansuri/brass, piano, drums), so it is CC0.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  SR, rng, track, mix, wrapLoop, adsr, biquad, pluck, additive, HARM, brass, piano, dayan, bayan, drum,
  reverb, oldRecord, normalize, writeWav, step, midi,
} from './dsp.mjs';

const OUT = 'assets/audio/music';

// ---- shared Hindustani building blocks ----------------------------------------
/** Tanpura: Pa Sa Sa Sa(low) cycle, long jawari buzz, under the whole track. */
function tanpura(tr, sa, from, to, r, gain = 0.22, fifth = 'P') {
  const notes = [sa * (fifth === 'M' ? 4 / 3 : 3 / 2) / 2, sa, sa, sa / 2];
  let t = from, k = 0;
  while (t < to) {
    const f = notes[k % 4];
    mix(tr, pluck(f, 4.5, r, { decay: 6, bright: 0.45, jawari: 0.8, pick: 0.13 }), t, gain * (k % 4 === 3 ? 1.2 : 1), (k % 4) / 3 - 0.5);
    t += 0.62 + r() * 0.06; k++;
  }
}
/** Sitar note with optional meend (glide) from a previous pitch. */
function sitar(f, dur, r, from = null, glide = 0.12) {
  const fn = from ? (t) => (t < glide ? from * Math.pow(f / from, (1 - Math.cos(Math.PI * t / glide)) / 2) : f) : f;
  return pluck(fn, Math.max(0.4, dur + 0.6), r, { decay: 3.5, bright: 0.8, jawari: 0.55, pick: 0.11, body: 520 });
}
function sarod(f, dur, r, from = null, glide = 0.2) {
  const fn = from ? (t) => (t < glide ? from * Math.pow(f / from, t / glide) : f) : f;
  return pluck(fn, Math.max(0.4, dur + 0.5), r, { decay: 2.4, bright: 0.85, jawari: 0.15, pick: 0.2, body: 300 });
}
const THEKA = {
  // teentaal (16 beats) and keherwa (8), as [dayan stroke, bayan stroke] per beat
  teen: ['dha', 'dhin', 'dhin', 'dha', 'dha', 'dhin', 'dhin', 'dha', 'dha', 'tin', 'tin', 'ta', 'ta', 'dhin', 'dhin', 'dha'],
  keherwa: ['dha', 'ge', 'na', 'ti', 'na', 'ka', 'dhin', 'na'],
  dadra: ['dha', 'dhin', 'na', 'dha', 'tin', 'na'],
};
function bol(tr, t, b, r, saT, g = 1, pan = 0.25) {
  const D = (k, v = 1) => mix(tr, dayan(saT, k, r, v), t, g * 0.9, pan);
  const B = (k, v = 1, bend = 0) => mix(tr, bayan(r, k, v, bend), t, g * 0.55, -pan);
  switch (b) {
    case 'dha': D('na'); B('ge'); break;
    case 'dhin': D('tin'); B('ge', 0.9, 0.3); break;
    case 'tin': D('tin', 0.8); break;
    case 'na': D('na', 0.85); break;
    case 'ta': D('ta'); break;
    case 'ti': D('ti', 0.6); break;
    case 'ge': B('ge', 1, 0.5); break;
    case 'ka': B('ka', 0.8); break;
    case 'tirakita': for (let i = 0; i < 4; i++) mix(tr, dayan(saT, i % 2 ? 'ti' : 'ta', r, 0.55), t + i * 0.06, g * 0.8, pan); break;
    default: break;
  }
}
/** Lay a theka from t0 for `cycles` cycles at `bpm`, with light variation and a tihai at the end if asked. */
function tabla(tr, r, saT, theka, bpm, t0, t1, { g = 1, fills = 0.15 } = {}) {
  const beat = 60 / bpm, T = THEKA[theka]; let t = t0, i = 0;
  while (t < t1 - 0.01) {
    const b = T[i % T.length];
    const swing = (r() - 0.5) * 0.008;
    bol(tr, t + swing, b, r, saT, g * (i % T.length === 0 ? 1.1 : 0.85 + r() * 0.15));
    if (r() < fills) bol(tr, t + beat / 2, r() < 0.5 ? 'ti' : 'na', r, saT, g * 0.5);
    if (r() < fills * 0.4) bol(tr, t + beat / 2, 'tirakita', r, saT, g * 0.6);
    t += beat; i++;
  }
}
/** A raag melody: phrases of scale steps that move by small steps and resolve to Sa or Pa. */
function raagPhrases(r, raag, len, { lo = -2, hi = 9, rest = 0.25 } = {}) {
  const sc = { yaman: 7, kafi: 7, bhairav: 7, malkauns: 5, bhupali: 5, pilu: 7 }[raag];
  const out = []; let k = 0;
  while (out.length < len) {
    const pl = 4 + Math.floor(r() * 6);
    for (let i = 0; i < pl && out.length < len; i++) {
      k += r.pick([-2, -1, -1, 1, 1, 1, 2, 0, -3, 3]); k = Math.max(lo, Math.min(hi, k));
      out.push(k);
    }
    const home = r.chance(0.6) ? 0 : (sc === 5 ? 3 : 4); // Sa or Pa
    out.push(home + (r.chance(0.3) ? sc : 0)); k = out[out.length - 1];
    if (r.chance(rest)) out.push(null);
  }
  return out;
}

// ---- the score ---------------------------------------------------------------------
const TRACKS = {
  /** Title and menus: Raag Yaman, alap then a medium gat on sitar with tabla. */
  menu() {
    const r = rng(1940), L = 64, tr = track(L + 6), sa = 138.59; // C#3, the sitar's Sa
    tanpura(tr, sa, 0, L, r, 0.2);
    // alap: slow, free, with long meends (0-24 s)
    let t = 1.0, prev = null;
    for (const k of raagPhrases(r, 'yaman', 22, { lo: -3, hi: 7, rest: 0.4 })) {
      if (t > 23) break;
      if (k === null) { t += 1.2; prev = null; continue; }
      const f = step(sa * 2, 'yaman', k), d = r.range(0.7, 1.6);
      mix(tr, sitar(f, d, r, prev && r.chance(0.6) ? prev : null, 0.18), t, 0.55, -0.1);
      prev = f; t += d;
    }
    // gat with tabla at 84 bpm (24-64 s)
    const bpm = 84, beat = 60 / bpm, g0 = 24.0;
    tabla(tr, r, sa * 2, 'teen', bpm, g0, L, { g: 0.9, fills: 0.12 });
    const rhythm = [1, 0.5, 0.5, 1, 1, 0.5, 0.5, 0.5, 0.5, 1, 2]; // in beats
    t = g0; prev = null; let ri = 0;
    const mel = raagPhrases(r, 'yaman', 200, { lo: -2, hi: 9, rest: 0.15 });
    for (const k of mel) {
      if (t > L - 0.5) break;
      const d = rhythm[ri++ % rhythm.length] * beat;
      if (k === null) { t += d; continue; }
      const f = step(sa * 2, 'yaman', k);
      mix(tr, sitar(f, d, r, prev && r.chance(0.25) ? prev : null, 0.08), t, 0.5, -0.1);
      if (r.chance(0.3)) mix(tr, pluck(sa * 4, 0.5, r, { decay: 0.6, bright: 0.9, jawari: 0.4 }), t + d / 2, 0.15, 0.3); // chikari
      prev = f; t += d;
    }
    // bansuri answers in the gat, now and then
    for (let tt = g0 + 8; tt < L - 4; tt += 16) {
      let p = null;
      for (let i = 0; i < 4; i++) {
        const f = step(sa * 4, 'yaman', r.pick([0, 1, 2, 4, 5])), d = beat * r.pick([1, 1.5, 2]);
        const env = adsr(Math.ceil(d * SR), 0.06, 0.1, 0.8, 0.15);
        const pf = p; mix(tr, additive(pf ? (x) => (x < 0.1 ? pf + (f - pf) * x / 0.1 : f) : f, d, HARM.bansuri, { env, vib: 0.006, r, breath: 0.08 }), tt + i * d, 0.12, 0.35);
        p = f;
      }
    }
    return { tr, L, verb: { wet: 0.3, room: 0.84 } };
  },
  /** Stealth and tension: Raag Malkauns, low sarod, heartbeat bayan. */
  tension() {
    const r = rng(77), L = 40, tr = track(L + 6), sa = 123.47; // B2
    tanpura(tr, sa, 0, L, r, 0.18, 'M');
    const beat = 60 / 66;
    for (let t = 0, i = 0; t < L; t += beat, i++) {
      mix(tr, bayan(r, 'ge', 0.9, 0), t, 0.55, 0);
      if (i % 2 === 0) mix(tr, bayan(r, 'ge', 0.55, -0.2), t + beat * 0.28, 0.45, 0);
      if (i % 8 === 6) mix(tr, drum('manjira', r, 0.4), t + beat * 0.5, 0.25, 0.6);
    }
    let t = 2, prev = null;
    for (const k of raagPhrases(r, 'malkauns', 60, { lo: -4, hi: 4, rest: 0.5 })) {
      if (t > L - 2) break;
      if (k === null) { t += beat * 3; prev = null; continue; }
      const f = step(sa, 'malkauns', k) * (r.chance(0.2) ? 2 : 1), d = beat * r.pick([1, 2, 2, 3]);
      mix(tr, sarod(f, d, r, prev && r.chance(0.7) ? prev : null, 0.35), t, 0.45, 0.15);
      prev = f; t += d;
    }
    // a low harmonium drone swelling every 8 beats
    for (let t2 = 0; t2 < L; t2 += beat * 8) {
      const d = beat * 8, env = adsr(Math.ceil(d * SR), d * 0.45, 0.1, 0.9, d * 0.4);
      mix(tr, additive(sa / 2, d, HARM.harmonium, { env, detune: 0.0015 }), t2, 0.06, -0.3);
      mix(tr, additive(sa / 2 * 4 / 3, d, HARM.harmonium, { env, detune: 0.0015 }), t2, 0.04, 0.3);
    }
    return { tr, L, verb: { wet: 0.38, room: 0.88, damp: 0.5 } };
  },
  /** Chase: drut teentaal, sitar jhala, dholak drive. */
  chase() {
    const r = rng(1857), bpm = 152, beat = 60 / bpm, L = beat * 16 * 5, tr = track(L + 5), sa = 146.83; // D3
    tanpura(tr, sa, 0, L, r, 0.12);
    tabla(tr, r, sa * 2, 'teen', bpm, 0, L, { g: 1.05, fills: 0.4 });
    for (let t = 0, i = 0; t < L; t += beat / 2, i++) {
      if (i % 4 === 0 || i % 8 === 3) mix(tr, drum('dholak', r, 1), t, 0.5, -0.4);
      if (i % 2 === 1) mix(tr, drum('dholak', r, 0.5), t, 0.25, 0.4);
    }
    // jhala: melody note then three chikari strokes per beat
    const mel = raagPhrases(r, 'kafi', 400, { lo: 0, hi: 10, rest: 0 }).filter((k) => k !== null);
    let mi = 0, prev = null;
    for (let t = 0; t < L - 0.1; t += beat) {
      const f = step(sa * 2, 'kafi', mel[mi++]);
      mix(tr, sitar(f, beat * 0.8, r, prev && r.chance(0.2) ? prev : null, 0.05), t, 0.5, -0.15);
      for (let c = 1; c < 4; c++) mix(tr, pluck(sa * 4, 0.3, r, { decay: 0.4, bright: 0.95, jawari: 0.5 }), t + c * beat / 4, 0.16, 0.25);
      prev = f;
    }
    // shehnai stabs on every 4th cycle start
    for (let t = 0; t < L; t += beat * 16) {
      const f = step(sa * 2, 'kafi', 7), d = beat * 3, env = adsr(Math.ceil(d * SR), 0.02, 0.2, 0.7, 0.2);
      mix(tr, additive((x) => f * (x < 0.08 ? 0.94 + 0.06 * x / 0.08 : 1), d, HARM.shehnai, { env, vib: 0.01, vibRate: 6.5, r, breath: 0.03, formant: [[1300, 1.5, 6]] }), t, 0.08, 0.1);
    }
    return { tr, L, verb: { wet: 0.2 } };
  },
  /** Mission passed: shehnai fanfare over harmonium, tabla tihai, manjira. */
  victory() {
    const r = rng(15), tr = track(7.5), sa = 146.83, beat = 0.3;
    const chordEnv = adsr(Math.ceil(5 * SR), 0.08, 0.4, 0.75, 1.2);
    for (const k of [0, 2, 4]) mix(tr, additive(step(sa, 'bhupali', k), 5, HARM.harmonium, { env: chordEnv, detune: 0.0016 }), 0.6, 0.12, (k - 2) * 0.2);
    const tune = [[0, 1], [1, 1], [2, 1], [3, 2], [2, 1], [3, 1], [5, 4]];
    let t = 0.6, p = null;
    for (const [k, b] of tune) {
      const f = step(sa * 2, 'bhupali', k), d = b * beat, env = adsr(Math.ceil((d + 0.1) * SR), 0.02, 0.12, 0.8, 0.08);
      const pf = p; mix(tr, additive(pf ? (x) => (x < 0.05 ? pf + (f - pf) * x / 0.05 : f) : f, d + 0.1, HARM.shehnai, { env, vib: 0.012, vibRate: 6.5, r, breath: 0.04, formant: [[1300, 1.5, 6]] }), t, 0.2, 0.15);
      p = f; t += d;
    }
    for (let i = 0; i < 9; i++) bol(tr, 0.0 + i * beat * (i % 3 === 2 ? 1.5 : 0.75), 'dha', r, sa * 2, 1);
    mix(tr, drum('manjira', r, 1), t - beat * 4, 0.4, 0.5); mix(tr, drum('manjira', r, 1), t - beat * 2, 0.4, -0.5);
    mix(tr, bayan(r, 'ge', 1, 0.6), t - beat * 4, 0.6, 0);
    return { tr, L: 0, verb: { wet: 0.3 } };
  },
  /** Mission failed: a falling sarod meend in Bhairav over a dying drone. */
  fail() {
    const r = rng(9), tr = track(6.5), sa = 130.81;
    tanpura(tr, sa, 0, 2.2, r, 0.18);
    const seq = [7, 5, 4, 1, 0]; let t = 0.3, p = null;
    for (const k of seq) { const f = step(sa * 2, 'bhairav', k), d = 0.55; mix(tr, sarod(f, d + 0.4, r, p, 0.3), t, 0.55, 0); p = f; t += d; }
    mix(tr, bayan(r, 'ge', 1.2, -0.5), t - 0.2, 0.9, 0); mix(tr, bayan(r, 'ge', 0.8, -0.6), t + 0.35, 0.7, 0);
    return { tr, L: 0, verb: { wet: 0.4, room: 0.88 } };
  },

  // ---- radio stations (mono, period band-limited) ----------------------------------
  /** Station 1 — classical hour: Raag Bhupali, sitar and tabla. */
  radio_classical() {
    const r = rng(311), bpm = 96, beat = 60 / bpm, L = beat * 16 * 7, tr = track(L + 5), sa = 155.56; // D#3
    tanpura(tr, sa, 0, L, r, 0.16);
    tabla(tr, r, sa * 2, 'teen', bpm, beat * 8, L, { g: 0.85, fills: 0.2 });
    let t = 0.2, prev = null, ri = 0; const rhy = [1, 1, 0.5, 0.5, 1, 1, 2, 0.5, 0.5, 0.5, 0.5];
    for (const k of raagPhrases(r, 'bhupali', 400, { lo: -2, hi: 8, rest: 0.2 })) {
      if (t > L - 0.4) break;
      const d = rhy[ri++ % rhy.length] * beat;
      if (k === null) { t += d; continue; }
      const f = step(sa * 2, 'bhupali', k);
      mix(tr, sitar(f, d, r, prev && r.chance(0.3) ? prev : null, 0.1), t, 0.5, 0); prev = f; t += d;
    }
    return { tr, L, verb: { wet: 0.22 }, radio: true };
  },
  /** Station 2 — folk and film: ektara, dholak, harmonium and bansuri in Pilu, dadra taal. */
  radio_folk() {
    const r = rng(1205), bpm = 110, beat = 60 / bpm, L = beat * 6 * 18, tr = track(L + 5), sa = 196; // G3
    for (let t = 0, i = 0; t < L; t += beat, i++) {
      const b = THEKA.dadra[i % 6]; bol(tr, t, b, r, sa * 2, 0.9);
      if (i % 3 === 0) mix(tr, pluck(sa, 0.8, r, { decay: 0.9, bright: 0.7, jawari: 0.9, pick: 0.2 }), t, 0.35, 0); // ektara
      if (i % 6 === 4) mix(tr, drum('ghungroo', r, 0.8), t, 0.3, 0);
    }
    // harmonium chords (Sa and Pa based), one per bar
    for (let t = 0, i = 0; t < L; t += beat * 6, i++) {
      const root = i % 4 === 3 ? 4 : i % 4 === 2 ? 3 : 0, d = beat * 6, env = adsr(Math.ceil(d * SR), 0.05, 0.2, 0.8, 0.2);
      for (const k of [root, root + 2, root + 4]) mix(tr, additive(step(sa, 'pilu', k), d, HARM.harmonium, { env, detune: 0.0018 }), t, 0.06, 0);
    }
    // bansuri song line
    let t = beat * 6, p = null; const rhy = [2, 1, 1, 1, 1, 3, 1, 1, 1, 2, 1, 3];
    let ri = 0;
    for (const k of raagPhrases(r, 'pilu', 400, { lo: 0, hi: 9, rest: 0.3 })) {
      if (t > L - 1) break;
      const d = rhy[ri++ % rhy.length] * beat;
      if (k === null) { t += d; p = null; continue; }
      const f = step(sa * 2, 'pilu', k), env = adsr(Math.ceil(d * SR), 0.05, 0.1, 0.85, Math.min(0.2, d * 0.3)), pf = p;
      mix(tr, additive(pf ? (x) => (x < 0.07 ? pf + (f - pf) * x / 0.07 : f) : f, d, HARM.bansuri, { env, vib: 0.008, r, breath: 0.1 }), t, 0.2, 0);
      p = f; t += d;
    }
    return { tr, L, verb: { wet: 0.2 }, radio: true };
  },
  /** Station 3 — Park Street swing: clarinet over piano, walking bass, brushes and ride. */
  radio_jazz() {
    const r = rng(1938), bpm = 132, beat = 60 / bpm, bars = 24, L = beat * 4 * bars, tr = track(L + 5);
    const key = 58; // Bb
    const blues = [0, 0, 0, 0, 5, 5, 0, 0, 7, 5, 0, 7];
    const sw = (t, i) => t + (i % 2 ? beat * 0.16 : 0); // swung eighths
    for (let bar = 0; bar < bars; bar++) {
      const root = key + blues[bar % 12], tb = bar * 4 * beat;
      const chord = [root, root + 4, root + 7, root + 10];
      // walking bass
      const walk = [root, root + 4, root + 7, root + r.pick([9, 10, 6])];
      for (let b = 0; b < 4; b++) mix(tr, pluck(midi(walk[b] - 24), beat * 1.1, r, { decay: 0.9, bright: 0.25, pick: 0.3 }), tb + b * beat, 0.7, -0.2);
      // Charleston comp on piano
      for (const [o, d] of [[0, 1.2], [1.5 + 0.16, 0.8]]) for (const m of chord) mix(tr, piano(midi(m), d * beat + 0.3, r, 0.5), tb + o * beat, 0.1, 0.2);
      // ride swing pattern and brushes on 2 and 4
      for (let b = 0; b < 4; b++) {
        mix(tr, drum('ride', r, 0.6), tb + b * beat, 0.25, 0.4);
        if (b % 2 === 1) { mix(tr, drum('ride', r, 0.4), sw(tb + b * beat + beat / 2, 1), 0.2, 0.4); mix(tr, drum('brush', r, 0.9), tb + b * beat, 0.5, -0.3); }
        if (b === 0 || (b === 2 && r.chance(0.5))) mix(tr, drum('kick', r, 0.35), tb + b * beat, 0.3, 0);
      }
      // clarinet: blues scale line in swung eighths with rests
      const scale = [0, 3, 5, 6, 7, 10, 12, 15, 17];
      let idx = 2 + Math.floor(r() * 4);
      for (let e = 0; e < 8; e++) {
        if (r.chance(bar % 4 === 3 ? 0.55 : 0.25)) continue;
        idx = Math.max(0, Math.min(scale.length - 1, idx + r.pick([-2, -1, -1, 1, 1, 2])));
        const len = r.chance(0.25) ? 2 : 1, d = len * beat / 2 + 0.05;
        const f = midi(key + 12 + scale[idx]), env = adsr(Math.ceil(d * SR), 0.025, 0.05, 0.85, 0.04);
        mix(tr, additive(f, d, HARM.clarinet, { env, vib: e % 4 === 3 ? 0.008 : 0.002, vibRate: 5.5, r, breath: 0.05 }), sw(tb + e * beat / 2, e), 0.22, 0);
        e += len - 1;
      }
    }
    return { tr, L, verb: { wet: 0.25, room: 0.8 }, radio: true };
  },
  /** Station 4 — the police band: a brass march in 2/4. */
  radio_band() {
    const r = rng(1911), bpm = 116, beat = 60 / bpm, bars = 32, L = beat * 2 * bars, tr = track(L + 5);
    const key = 53; // F
    const prog = [0, 0, 7, 7, 7, 7, 0, 0, 0, 0, 5, 5, 0, 7, 0, 0];
    // a fixed 8-bar tune in scale degrees (major), each [degree, beats]
    const maj = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
    const tuneA = [[4, 1], [4, 0.5], [5, 0.5], [6, 1], [4, 1], [7, 1.5], [6, 0.5], [5, 2], [3, 1], [3, 0.5], [4, 0.5], [5, 1], [3, 1], [6, 1.5], [5, 0.5], [4, 2]];
    const tuneB = [[7, 1], [6, 0.5], [5, 0.5], [4, 1], [2, 1], [3, 1], [4, 0.5], [5, 0.5], [4, 2], [4, 1], [5, 0.5], [6, 0.5], [7, 1], [9, 1], [7, 2], [7, 2]];
    for (let bar = 0; bar < bars; bar++) {
      const tb = bar * 2 * beat, root = key + prog[bar % 16];
      mix(tr, brass(midi(root - 24), beat * 0.8, r, { harm: HARM.tuba }), tb, 0.45, -0.2);
      mix(tr, brass(midi(root - 24 + 7), beat * 0.8, r, { harm: HARM.tuba }), tb + beat, 0.4, -0.2);
      for (const o of [0.5, 1.5]) for (const m of [root + 4, root + 7, root + 12]) mix(tr, brass(midi(m - 12), beat * 0.35, r, { harm: HARM.brass.slice(0, 6) }), tb + o * beat, 0.07, 0.2);
      mix(tr, drum('kick', r, 0.8), tb, 0.45, 0);
      mix(tr, drum('snare', r, 0.7), tb + beat, 0.35, 0.1);
      if (bar % 4 === 3) for (let i = 0; i < 6; i++) mix(tr, drum('snare', r, 0.3 + i * 0.08), tb + beat + i * beat / 6, 0.25, 0.1);
      if (bar % 8 === 0) mix(tr, drum('crash', r, 0.6), tb, 0.3, 0.3);
    }
    let t = 0;
    for (const sect of [tuneA, tuneA, tuneB, tuneA]) for (const [deg, b] of sect) {
      const d = b * beat;
      mix(tr, brass(midi(key + maj[deg]), d * 0.95, r, { vib: 0.003 }), t, 0.32, 0.05);
      mix(tr, brass(midi(key + maj[deg] - 12), d * 0.95, r, { harm: HARM.brass.slice(0, 8) }), t, 0.12, -0.1);
      t += d;
    }
    return { tr, L, verb: { wet: 0.2, room: 0.78 }, radio: true };
  },
};

const only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const tmp = join(tmpdir(), 'raj-music-' + process.pid); mkdirSync(tmp, { recursive: true });
for (const [name, fn] of Object.entries(TRACKS)) {
  if (only.length && !only.includes(name)) continue;
  const t0 = Date.now();
  const { tr, L, verb, radio } = fn();
  reverb(tr, verb);
  if (L) wrapLoop(tr, L);
  if (radio) oldRecord(tr, rng(5));
  normalize(tr, -1);
  const wav = join(tmp, name + '.wav');
  writeWav(wav, tr, !!radio);
  const out = `${OUT}/${name}.ogg`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, ...(radio ? ['-ar', '32000'] : []), '-c:a', 'libvorbis', '-q:a', radio ? '0' : '1', out]);
  console.log(`${name.padEnd(16)} ${tr.sec.toFixed(1)} s  ${((Date.now() - t0) / 1000).toFixed(1)} s render`);
}
rmSync(tmp, { recursive: true, force: true });
