// Offline synthesis toolkit for RAJ's generated score (Node only, never bundled).
// Everything here is our own code, so the rendered music is CC0 like the rest of the bank.
import { writeFileSync } from 'node:fs';

export const SR = 44100;

/** Seeded PRNG (mulberry32), so a track renders the same every time. */
export function rng(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (a0, b0) => a0 + f() * (b0 - a0);
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.chance = (p) => f() < p;
  return f;
}

/** A stereo float buffer of `sec` seconds. */
export function track(sec) {
  const n = Math.ceil(sec * SR);
  return { L: new Float32Array(n), R: new Float32Array(n), n, sec };
}
/** Mix a mono signal into a stereo track at time t (s) with gain and pan (-1..1). */
export function mix(tr, sig, t, gain = 1, pan = 0) {
  const o = Math.round(t * SR), gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < sig.length; i++) { const j = o + i; if (j < 0) continue; if (j >= tr.n) break; tr.L[j] += sig[i] * gl; tr.R[j] += sig[i] * gr; }
}
/** Add the overrun past `len` seconds back onto the start, so the track loops seamlessly. */
export function wrapLoop(tr, len) {
  const n = Math.round(len * SR);
  for (let j = n; j < tr.n; j++) { tr.L[j - n] += tr.L[j]; tr.R[j - n] += tr.R[j]; }
  tr.L = tr.L.slice(0, n); tr.R = tr.R.slice(0, n); tr.n = n; tr.sec = len;
  return tr;
}

// ---- envelopes and filters ---------------------------------------------------
export function adsr(n, a, d, s, r, sustainEnd) {
  const e = new Float32Array(n), A = a * SR, D = d * SR, se = (sustainEnd ?? n / SR - r) * SR, R = r * SR;
  for (let i = 0; i < n; i++) {
    let v;
    if (i < A) v = i / A; else if (i < A + D) v = 1 - (1 - s) * (i - A) / D; else if (i < se) v = s; else v = s * Math.max(0, 1 - (i - se) / R);
    e[i] = v;
  }
  return e;
}
export function onePoleLP(x, fc) { const a = Math.exp(-2 * Math.PI * fc / SR); let y = 0; for (let i = 0; i < x.length; i++) { y = (1 - a) * x[i] + a * y; x[i] = y; } return x; }
export function onePoleHP(x, fc) { const a = Math.exp(-2 * Math.PI * fc / SR); let y = 0, px = 0; for (let i = 0; i < x.length; i++) { y = a * (y + x[i] - px); px = x[i]; x[i] = y; } return x; }
/** RBJ biquad, in place. type: lp | hp | bp | peak. */
export function biquad(x, type, f, q = 0.707, gainDb = 0) {
  const w = 2 * Math.PI * f / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = Math.pow(10, gainDb / 40);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const x0 = x[i], y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x0; y2 = y1; y1 = y0; x[i] = y0; }
  return x;
}
export function noise(n, r) { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = r() * 2 - 1; return x; }

// ---- instruments ---------------------------------------------------------------
/**
 * Karplus-Strong string with a time-varying pitch curve (meend) and a jawari-style
 * buzzing bridge. f: Hz or (t)=>Hz. opts: { decay (s to -60 dB), bright 0..1, jawari 0..1, pick 0..1 }
 */
export function pluck(f, dur, r, { decay = 2.5, bright = 0.6, jawari = 0, pick = 0.3, body = 0 } = {}) {
  const n = Math.ceil(dur * SR), out = new Float32Array(n);
  const fAt = typeof f === 'function' ? f : () => f;
  const maxLen = Math.ceil(SR / 40) + 4, buf = new Float32Array(maxLen);
  const f0 = fAt(0), L0 = SR / f0;
  // excitation: filtered noise burst with a pick-position comb
  for (let i = 0; i < maxLen; i++) buf[i] = 0;
  const exLen = Math.floor(L0);
  let lp = 0;
  for (let i = 0; i < exLen; i++) { const w = r() * 2 - 1; lp = lp + (0.25 + 0.7 * bright) * (w - lp); buf[i] = lp; }
  const pp = Math.max(1, Math.floor(exLen * pick)); for (let i = exLen - 1; i >= pp; i--) buf[i] -= buf[i - pp] * 0.8;
  let w = exLen % maxLen; // write index: the excitation sits just behind it
  const damp = 0.15 + 0.5 * (1 - bright), wf = 2 * Math.PI * f0 / SR;
  // the damping filter already loses |H(f0)| per pass; compensate so `decay` holds at the fundamental
  const hMag = Math.hypot(1 - damp + damp * Math.cos(wf), damp * Math.sin(wf));
  const loopGain = Math.min(0.99995, Math.pow(0.001, 1 / (f0 * decay)) / hMag);
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const L = SR / fAt(i / SR);
    let rp = w - L; while (rp < 0) rp += maxLen;
    const i0 = Math.floor(rp), fr = rp - i0, i1 = (i0 + 1) % maxLen;
    const s = buf[i0] * (1 - fr) + buf[i1] * fr;
    let y = (1 - damp) * s + damp * prev; prev = s;
    y *= loopGain;
    if (jawari > 0) { // the flat bridge clips the string's swing: grazing nonlinearity inside the loop
      const th = 0.25; if (y > th) y = th + (y - th) * (1 - jawari * 0.7);
    }
    buf[w] = y; w = (w + 1) % maxLen;
    out[i] = s;
  }
  if (jawari > 0) { // add the bright rasp that makes sitar/tanpura sound like themselves
    const rasp = new Float32Array(n); for (let i = 0; i < n; i++) rasp[i] = Math.abs(out[i]);
    onePoleHP(rasp, 900); biquad(rasp, 'peak', 2600, 1.2, 6);
    for (let i = 0; i < n; i++) out[i] += rasp[i] * jawari * 0.9;
  }
  if (body) biquad(out, 'peak', body, 1.5, 5);
  const fade = Math.min(n, Math.floor(0.03 * SR)); for (let i = 0; i < fade; i++) out[n - 1 - i] *= i / fade;
  return out;
}

/** Additive tone with a pitch function, harmonic amplitudes and vibrato. */
export function additive(f, dur, harm, { env, vib = 0, vibRate = 5.5, breath = 0, r, detune = 0, formant } = {}) {
  const n = Math.ceil(dur * SR), out = new Float32Array(n);
  const fAt = typeof f === 'function' ? f : () => f;
  const ph = new Float64Array(harm.length), ph2 = new Float64Array(harm.length);
  for (let i = 0; i < n; i++) {
    const t = i / SR, v = 1 + vib * Math.sin(2 * Math.PI * vibRate * t) * Math.min(1, t / 0.4), fb = fAt(t) * v;
    let s = 0;
    for (let k = 0; k < harm.length; k++) {
      const fk = fb * (k + 1); if (fk > SR * 0.45) break;
      ph[k] += 2 * Math.PI * fk / SR; s += harm[k] * Math.sin(ph[k]);
      if (detune) { ph2[k] += 2 * Math.PI * fk * (1 + detune) / SR; s += harm[k] * Math.sin(ph2[k]); }
    }
    out[i] = s;
  }
  if (formant) for (const [ff, q, g] of formant) biquad(out, 'peak', ff, q, g);
  if (breath && r) { const nz = noise(n, r); biquad(nz, 'bp', fAt(0) * 2, 2); for (let i = 0; i < n; i++) out[i] += nz[i] * breath; }
  if (env) for (let i = 0; i < n; i++) out[i] *= env[i];
  return out;
}

export const HARM = {
  harmonium: [1, 0.85, 0.7, 0.55, 0.5, 0.38, 0.3, 0.25, 0.2, 0.16, 0.12, 0.1, 0.08, 0.06],
  shehnai: [0.6, 1, 0.9, 0.7, 0.55, 0.5, 0.42, 0.3, 0.22, 0.16, 0.12, 0.08],
  bansuri: [1, 0.18, 0.08, 0.03],
  clarinet: [1, 0.05, 0.6, 0.04, 0.35, 0.03, 0.2, 0.02, 0.1],
  brass: [1, 0.9, 0.75, 0.6, 0.48, 0.38, 0.3, 0.22, 0.16, 0.12, 0.08],
  tuba: [1, 0.7, 0.4, 0.22, 0.12, 0.06],
};

/** Brass note whose brightness opens with the attack. */
export function brass(f, dur, r, { harm = HARM.brass, vib = 0.004, amp = 1 } = {}) {
  const env = adsr(Math.ceil(dur * SR), 0.035, 0.12, 0.8, 0.08);
  const x = additive(f, dur, harm, { env, vib, vibRate: 5, r, breath: 0.02 });
  const n = x.length; const y = new Float32Array(n);
  // brightness envelope: a moving low-pass
  let lp = 0; for (let i = 0; i < n; i++) { const fc = 600 + 4000 * env[i]; const a = Math.exp(-2 * Math.PI * fc / SR); lp = (1 - a) * x[i] + a * lp; y[i] = lp * amp; }
  return y;
}

/** Piano-ish: slightly stretched, decaying partials plus a hammer knock. */
export function piano(f, dur, r, vel = 0.8) {
  const n = Math.ceil(dur * SR), out = new Float32Array(n);
  const B = 0.0004;
  for (let k = 1; k <= 14; k++) {
    const fk = f * k * Math.sqrt(1 + B * k * k); if (fk > SR * 0.45) break;
    const a = vel / Math.pow(k, 1.1 + (1 - vel)), tau = 2.2 / (1 + k * 0.45) * (220 / Math.max(110, f)) ** 0.5;
    const det = 1 + (r() - 0.5) * 0.0008;
    for (let i = 0; i < n; i++) { const t = i / SR; out[i] += a * Math.sin(2 * Math.PI * fk * det * t) * Math.exp(-t / tau); }
  }
  const nz = noise(Math.floor(0.02 * SR), r); biquad(nz, 'bp', 2500, 1);
  for (let i = 0; i < nz.length; i++) out[i] += nz[i] * 0.05 * vel * (1 - i / nz.length);
  const rel = Math.floor(0.05 * SR); for (let i = 0; i < rel; i++) out[n - 1 - i] *= i / rel;
  return out;
}

// ---- percussion ----------------------------------------------------------------
/** Tabla dayan stroke: harmonic membrane (the syahi tunes the overtones). kind: na | tin | ta | tun | ti */
export function dayan(f, kind, r, vel = 1) {
  const dur = kind === 'ti' || kind === 'ta' ? 0.18 : kind === 'tun' ? 0.9 : 0.55, n = Math.ceil(dur * SR), out = new Float32Array(n);
  const modes = kind === 'tun' ? [[1, 1, 0.6]] : [[1, 0.9, 0.35], [2, 0.5, 0.25], [3, 0.35, 0.18], [4, 0.25, 0.12], [5, 0.15, 0.08], [2.9, 0.12, 0.03]];
  const dScale = kind === 'tin' ? 0.6 : kind === 'ta' || kind === 'ti' ? 0.18 : 1;
  for (const [m, a, d] of modes) {
    const fm = f * m * (1 + (r() - 0.5) * 0.004), dd = d * dScale;
    for (let i = 0; i < n; i++) { const t = i / SR; out[i] += a * Math.sin(2 * Math.PI * fm * t) * Math.exp(-t / dd); }
  }
  const nz = noise(Math.floor(0.012 * SR), r); biquad(nz, 'hp', 1800);
  for (let i = 0; i < nz.length; i++) out[i] += nz[i] * (kind === 'ta' ? 0.9 : 0.4) * (1 - i / nz.length);
  for (let i = 0; i < n; i++) out[i] *= vel * 0.6;
  return out;
}
/** Tabla bayan: the bass drum whose pitch the heel of the hand bends. kind: ge | ka */
export function bayan(r, kind = 'ge', vel = 1, bend = 0) {
  if (kind === 'ka') { const n = Math.floor(0.09 * SR), x = noise(n, r); biquad(x, 'bp', 400, 1.2); for (let i = 0; i < n; i++) x[i] *= vel * 0.9 * Math.exp(-i / SR / 0.02); return x; }
  const dur = 0.9, n = Math.ceil(dur * SR), out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; const f = 82 + 30 * Math.exp(-t / 0.04) + bend * Math.min(1, t / 0.25) * 40; ph += 2 * Math.PI * f / SR; out[i] = (Math.sin(ph) + 0.3 * Math.sin(2 * ph)) * Math.exp(-t / 0.35) * vel; }
  return out;
}
/** Generic drums for the band and the jazz kit. */
export function drum(kind, r, vel = 1) {
  if (kind === 'kick') { const n = Math.floor(0.45 * SR), o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 2 * Math.PI * (55 + 70 * Math.exp(-t / 0.03)) / SR; o[i] = Math.sin(ph) * Math.exp(-t / 0.18) * vel; } return o; }
  if (kind === 'snare') { const n = Math.floor(0.3 * SR), o = noise(n, r); biquad(o, 'bp', 2200, 0.7); for (let i = 0; i < n; i++) { const t = i / SR; o[i] = (o[i] * 1.2 + 0.5 * Math.sin(2 * Math.PI * 190 * t)) * Math.exp(-t / 0.09) * vel; } return o; }
  if (kind === 'brush') { const n = Math.floor(0.22 * SR), o = noise(n, r); biquad(o, 'bp', 4500, 0.6); for (let i = 0; i < n; i++) { const t = i / SR; o[i] *= Math.min(1, t / 0.03) * Math.exp(-t / 0.08) * vel * 0.6; } return o; }
  if (kind === 'ride' || kind === 'crash') {
    const n = Math.floor((kind === 'crash' ? 2.2 : 0.9) * SR), o = new Float32Array(n), fr = [296, 437, 568, 893, 1205, 1561];
    for (const f of fr) for (let i = 0; i < n; i++) o[i] += Math.sign(Math.sin(2 * Math.PI * f * 2.7 * i / SR));
    onePoleHP(o, 5000); const nz = noise(n, r); onePoleHP(nz, 6000);
    for (let i = 0; i < n; i++) { const t = i / SR; o[i] = (o[i] * 0.08 + nz[i] * 0.4) * Math.exp(-t / (kind === 'crash' ? 0.7 : 0.25)) * vel * 0.5; }
    return o;
  }
  if (kind === 'dholak') { const n = Math.floor(0.4 * SR), o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 2 * Math.PI * (120 + 60 * Math.exp(-t / 0.02)) / SR; o[i] = (Math.sin(ph) + 0.2 * Math.sin(3.1 * ph)) * Math.exp(-t / 0.12) * vel; } return o; }
  if (kind === 'ghungroo' || kind === 'manjira') {
    const n = Math.floor((kind === 'manjira' ? 1.2 : 0.25) * SR), o = new Float32Array(n), fr = kind === 'manjira' ? [2350, 3420, 5100, 6800] : [4200, 5600, 7300];
    for (const f of fr) { const p = r() * 6; for (let i = 0; i < n; i++) o[i] += Math.sin(2 * Math.PI * f * i / SR + p) / fr.length; }
    const nz = noise(n, r); onePoleHP(nz, 5000);
    for (let i = 0; i < n; i++) { const t = i / SR; o[i] = (o[i] + nz[i] * 0.3) * Math.exp(-t / (kind === 'manjira' ? 0.4 : 0.05)) * vel * 0.4; }
    return o;
  }
  throw new Error('drum ' + kind);
}

// ---- space ---------------------------------------------------------------------
/** Freeverb-style stereo reverb, mixed in place. */
export function reverb(tr, { room = 0.82, damp = 0.35, wet = 0.25, pre = 0.015 } = {}) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], aps = [556, 441, 341, 225];
  const proc = (x, spread) => {
    const n = x.length, out = new Float32Array(n), pd = Math.floor(pre * SR);
    for (const cl of combs) {
      const L = cl + spread, b = new Float32Array(L); let idx = 0, filt = 0;
      for (let i = 0; i < n; i++) { const inp = i >= pd ? x[i - pd] : 0; const y = b[idx]; filt = y * (1 - damp) + filt * damp; b[idx] = inp * 0.015 + filt * room; idx = (idx + 1) % L; out[i] += y; }
    }
    for (const al of aps) {
      const L = al + spread, b = new Float32Array(L); let idx = 0;
      for (let i = 0; i < n; i++) { const bo = b[idx], y = -out[i] + bo; b[idx] = out[i] + bo * 0.5; idx = (idx + 1) % L; out[i] = y; }
    }
    return out;
  };
  const mono = new Float32Array(tr.n); for (let i = 0; i < tr.n; i++) mono[i] = (tr.L[i] + tr.R[i]) * 0.5;
  const wl = proc(mono, 0), wr = proc(mono, 23);
  for (let i = 0; i < tr.n; i++) { tr.L[i] += wl[i] * wet; tr.R[i] += wr[i] * wet; }
}
/** Make it sound like a 1940 valve radio / shellac record: band-limited, a touch of crackle. */
export function oldRecord(tr, r, { lo = 180, hi = 4200, crackle = 0.012 } = {}) {
  for (const ch of [tr.L, tr.R]) { biquad(ch, 'hp', lo, 0.7); biquad(ch, 'lp', hi, 0.7); biquad(ch, 'peak', 1500, 0.8, 2.5); }
  for (let i = 0; i < tr.n; i++) {
    let c = 0; if (r() < 0.00025) c = (r() - 0.5) * 0.7; const h = (r() - 0.5) * 0.004;
    tr.L[i] += (c + h) * crackle * 30; tr.R[i] += (c + h) * crackle * 30;
  }
}
/** Peak-normalise to -1 dBFS with a soft clip so nothing harsh escapes. */
export function normalize(tr, peakDb = -1) {
  let p = 0; for (let i = 0; i < tr.n; i++) p = Math.max(p, Math.abs(tr.L[i]), Math.abs(tr.R[i]));
  const g = Math.pow(10, peakDb / 20) / (p || 1);
  for (let i = 0; i < tr.n; i++) { tr.L[i] = Math.tanh(tr.L[i] * g * 1.1) / Math.tanh(1.1); tr.R[i] = Math.tanh(tr.R[i] * g * 1.1) / Math.tanh(1.1); }
}
/** 16-bit PCM WAV. mono: true downmixes. */
export function writeWav(path, tr, mono = false) {
  const ch = mono ? 1 : 2, n = tr.n, b = Buffer.alloc(44 + n * ch * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * ch * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(ch, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * ch * 2, 28); b.writeUInt16LE(ch * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * ch * 2, 40);
  let o = 44; const cl = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
  for (let i = 0; i < n; i++) { if (mono) { b.writeInt16LE(cl((tr.L[i] + tr.R[i]) * 0.5), o); o += 2; } else { b.writeInt16LE(cl(tr.L[i]), o); b.writeInt16LE(cl(tr.R[i]), o + 2); o += 4; } }
  writeFileSync(path, b);
}

// ---- tuning --------------------------------------------------------------------
/** Just-intonation ratios of the twelve swaras from Sa. */
export const SWARA = { S: 1, r: 16 / 15, R: 9 / 8, g: 6 / 5, G: 5 / 4, m: 4 / 3, M: 45 / 32, P: 3 / 2, d: 8 / 5, D: 5 / 3, n: 9 / 5, N: 15 / 8 };
/** Raag scales as swara letters (aroha order). */
export const RAAG = {
  yaman: ['S', 'R', 'G', 'M', 'P', 'D', 'N'],
  kafi: ['S', 'R', 'g', 'm', 'P', 'D', 'n'],
  bhairav: ['S', 'r', 'G', 'm', 'P', 'd', 'N'],
  malkauns: ['S', 'g', 'm', 'd', 'n'],
  bhupali: ['S', 'R', 'G', 'P', 'D'],
  pilu: ['S', 'R', 'g', 'm', 'P', 'd', 'N'],
};
/** Frequency of scale step k (can be negative or past the octave) for a raag on Sa. */
export function step(sa, raag, k) {
  const sc = RAAG[raag], L = sc.length, o = Math.floor(k / L), i = ((k % L) + L) % L;
  return sa * SWARA[sc[i]] * Math.pow(2, o);
}
export const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
