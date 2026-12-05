// Spoken dialogue: recorded voice clips in Hindi, Bengali or English, played through the
// voice bus, with the browser's speech engine as a fallback and silent subtitles after that.
//
// Files (made by the voice content tools, scripts/voice):
//   assets/voice/index.json         { v:1, langs, lines: { id: { s, en, hi, bn, d:{hi,bn,en}, pool? } } }
//   assets/voice/<lang>/<id>.ogg     one story line (Opus, mono, 24 kHz)
//   assets/voice/<lang>/<id>.<v>.ogg street pool line, v = m1 | m2 | f1 | f2
// id = voiceId(speaker, englishText); pool lines use voiceId('*', text).
//
// API (G.tts, also G.voice):
//   line(speaker, text, passive, onEnd, onHold) -> estimated seconds (0 = silent)
//       story / dialogue line, non-positional; cuts the previous story line and street talk.
//       onEnd(): the voice finished (ui moves on soon after). onHold(sec): the voice starts
//       later than estimated (clip still loading) and will last sec more from now.
//   bubble(who, text)   street talk over a ped (positional); never over story dialogue
//   text(speaker, text) the subtitle to show for a line in the chosen language
//   prefetch(lines)     [[speaker, text], ...] decode the next lines of a dialogue
//   stop()              silence everything (pause, clearDialog)
//   lang()              'hi' | 'bn' | 'en' (setting voiceLang, default Hindi)
//   ready               Promise of the manifest (null when there is none)
// Speech ducks the music, ambience and effects buses: -12 dB under story lines, up to
// -6 dB under nearby street talk (engine.js duckFor / DUCK).
import { G } from '../state.js';
import { A, ensureContext, resume, duckFor, DUCK, hearDist, occlusion } from './engine.js';
import { voiceId } from './voiceid.js';
import { synthSpeak, synthStop, synthBusy, BRITISH, FEMALE, clean, cast, voiceList } from './tts.js';

export const VROOT = 'assets/voice/';
const LANGS = ['hi', 'bn', 'en'];
const NARRATOR = /^(rescue|talk|stealth|kidnap|heist|boat|chase)$/i;
const CACHE_MAX = 48; // decoded clips kept (a line is ~3 s of 24 kHz mono: ~0.3 MB as float)
const STREET_MAX = 2, STREET_RANGE = 22;

const V = {
  man: null, manP: null,
  cache: new Map(), // file -> AudioBuffer | Promise (Map order = LRU order)
  story: null, // { gen, src, g, kind:'clip'|'synth', owner }
  street: [], // [{ who, src, g, panner, filter, owner }]
  gen: 0,
  stats: { clips: 0, synth: 0, silent: 0, hits: 0, misses: 0 },
};
export const voiceState = V;

const S = () => G.settings || {};
export const lang = () => (LANGS.includes(S().voiceLang) ? S().voiceLang : 'hi');
const enabled = () => S().tts !== false && !A.muted && (A.vol.master ?? 0.9) * (A.vol.voice ?? 1) > 0.01;

/** Load the manifest once. Resolves the manifest or null (missing: everything falls back). */
export function manifest() {
  if (!V.manP) {
    V.manP = fetch(VROOT + 'index.json')
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((m) => { V.man = m && m.lines ? m : { v: 0, langs: [], lines: {} }; loadFonts(); return m && m.lines ? V.man : null; });
  }
  return V.manP;
}

// Subtitle faces for Devanagari / Bengali load on first use (CSS unicode-range); speech
// bubbles draw on a canvas, which does not trigger that, so ask for them up front.
function loadFonts() {
  const L = lang();
  if (L === 'en' || !document.fonts?.load) return;
  const sample = L === 'hi' ? 'अआक' : 'অআক';
  for (const w of ['400', '600', 'bold']) document.fonts.load(`${w} 30px Hind`, sample).catch(() => {});
}
addEventListener('raj-settings', (e) => { if (e.detail && V.man) loadFonts(); });

// ---- line lookup ----------------------------------------------------------------------
const pedSeed = new WeakMap();
function seedOf(who) {
  if (who && typeof who === 'object') {
    let s = pedSeed.get(who);
    if (s === undefined) { s = who.id != null || who.name ? voiceHash(String(who.id ?? who.name)) : (Math.random() * 2 ** 32) >>> 0; pedSeed.set(who, s); }
    return s;
  }
  return voiceHash(String(who || '?'));
}
const voiceHash = (s) => parseInt(voiceId('', s), 16);
const lookOf = (who) => who && (who.look || who.ch?.look || who.ch?.c?.look);
const durOf = (e, L, v) => { const d = e.d && e.d[L]; return typeof d === 'number' ? d : d && typeof d === 'object' ? (d[v] ?? Object.values(d)[0]) : null; };
const hasClip = (e, L) => !!(e && e.d && e.d[L] != null);

/**
 * Resolve what to play and show for a line.
 * Returns { id, e, L (spoken language), file|null, dur, shown, pool }.
 */
export function resolve(speaker, text, who) {
  const want = lang();
  const lines = V.man ? V.man.lines : null;
  let id = voiceId(speaker, text), e = lines && lines[id], pool = false;
  if (!e && lines) { const pid = voiceId('*', text); if (lines[pid]) { id = pid; e = lines[pid]; pool = true; } }
  if (e && e.pool) pool = true;
  // British characters speak English in every mode; a line without a recording in the
  // wanted language but with an English one plays the English (the subtitle still follows
  // the chosen language where there is a translation).
  const british = BRITISH.test(speaker || '') || BRITISH.test((e && e.s) || '');
  let L = british ? 'en' : want;
  if (e && !hasClip(e, L) && hasClip(e, 'en') && (british || !e[L])) L = 'en';
  let file = null, dur = null, variant = null;
  if (e && hasClip(e, L)) {
    if (pool) {
      const list = Array.isArray(e.pool) ? e.pool : ['m1', 'm2', 'f1', 'f2'];
      const look = lookOf(who);
      const fem = look ? look.body === 'female' : FEMALE.test(speaker || '');
      const mine = list.filter((v) => v[0] === (fem ? 'f' : 'm'));
      const from = mine.length ? mine : list;
      variant = from[seedOf(who || speaker) % from.length];
      file = `${L}/${id}.${variant}.ogg`;
    } else file = `${L}/${id}.ogg`;
    dur = durOf(e, L, variant);
  }
  const subEn = !!S().subEn;
  const shown = (!subEn && e && e[want]) || (e && e.en) || text;
  return { id, e, L, file, dur, shown, pool, variant };
}
/** The subtitle text for a line in the chosen language (English with "Subtitles in English"). */
export const text = (speaker, t) => resolve(speaker, t).shown;

// ---- clip cache (LRU) ---------------------------------------------------------------------
function touch(file, v) { V.cache.delete(file); V.cache.set(file, v); }
function evict() {
  if (V.cache.size <= CACHE_MAX) return;
  for (const [f, v] of V.cache) { if (V.cache.size <= CACHE_MAX) break; if (!(v instanceof Promise)) V.cache.delete(f); }
}
/** Fetch and decode one clip (cached). Resolves an AudioBuffer or null. */
export function loadClip(file) {
  const have = V.cache.get(file);
  if (have) { touch(file, have); V.stats.hits++; return have instanceof Promise ? have : Promise.resolve(have); }
  const c = ensureContext(); if (!c) return Promise.resolve(null);
  V.stats.misses++;
  const p = fetch(VROOT + file)
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then((ab) => new Promise((res, rej) => c.decodeAudioData(ab, res, rej)))
    .then((buf) => { touch(file, buf); evict(); return buf; })
    .catch((err) => { console.warn('[voice] could not load', file, err && err.message); V.cache.delete(file); return null; });
  touch(file, p);
  return p;
}
const ready = (file) => { const b = V.cache.get(file); return b && !(b instanceof Promise) ? b : null; };

/** Decode the next lines of a dialogue ahead of time. */
export function prefetch(lines) {
  if (!enabled() || !lines || !lines.length) return;
  manifest().then(() => { for (const l of lines.slice(0, 3)) { if (!l) continue; const r = resolve(l[0], l[1]); if (r.file) loadClip(r.file); } });
}

// ---- playback ----------------------------------------------------------------------------------
const running = () => { const c = ensureContext(); if (c && c.state !== 'running') resume(); return !!c && c.state === 'running'; };

function startClip(buf, { gain = 1, pos = null }) {
  const c = A.ctx;
  const src = c.createBufferSource(); src.buffer = buf;
  const g = c.createGain(); g.gain.value = gain;
  let node = src, panner = null, filter = null;
  if (pos) {
    filter = c.createBiquadFilter(); filter.type = 'lowpass'; filter.Q.value = 0.5;
    const d = hearDist(pos), oc = occlusion(pos, d);
    filter.frequency.value = oc.lp; g.gain.value = gain * oc.g;
    panner = c.createPanner();
    panner.panningModel = 'equalpower'; panner.distanceModel = 'inverse';
    panner.refDistance = 2.5; panner.rolloffFactor = 1.2; panner.maxDistance = 1000;
    setPos(panner, pos);
    node.connect(filter); node = filter;
  }
  node.connect(g); node = g;
  if (panner) { node.connect(panner); node = panner; }
  node.connect(A.buses.voice);
  src.start();
  V.stats.clips++;
  return { src, g, panner, filter, gain, t0: c.currentTime, dur: buf.duration };
}
function setPos(p, pos) {
  const y = (pos.y || 0) + 1.6;
  if (p.positionX) { const t = A.ctx.currentTime; p.positionX.setTargetAtTime(pos.x, t, 0.03); p.positionY.setTargetAtTime(y, t, 0.03); p.positionZ.setTargetAtTime(pos.z, t, 0.03); } else p.setPosition(pos.x, y, pos.z);
}
function fadeOut(h, f = 0.08) {
  if (!h || h.dead) return; h.dead = true;
  try { const t = A.ctx.currentTime; h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(0, t, f / 3); h.src.stop(t + f + 0.03); } catch (e) { /* already stopped */ }
}

function stopStory() {
  const s = V.story; V.story = null; V.gen++;
  if (!s) return;
  if (s.kind === 'clip') fadeOut(s.h, 0.06); else if (s.kind === 'synth') synthStop();
  duckFor(s, null);
}
function stopStreet() {
  for (const s of V.street) { fadeOut(s.h, 0.15); duckFor(s, null); }
  V.street.length = 0;
}
/** Silence all speech (pause, end of a dialogue, tab hidden). */
export function stop() { stopStory(); stopStreet(); if (synthBusy()) synthStop(); }

/** Fallback: the browser's voice for this line, ducking the mix while it speaks. */
function speakSynth(owner, speaker, r, { gain, female, depth, onEnd }) {
  const L = r.e && r.e[r.L] ? r.L : 'en';
  const words = L === 'en' ? ((r.e && r.e.en) || r.text) : r.e[L];
  owner.kind = 'synth';
  const est = synthSpeak({
    name: speaker, text: words, lang: L, female, gain,
    onStart: () => duckFor(owner, depth),
    onDone: () => duckFor(owner, null),
    onEnd,
  });
  if (est) V.stats.synth++; else V.stats.silent++;
  return est;
}

/** A dialogue line (story or passive). See the header for the contract. */
export function line(speaker, t, passive = false, onEnd, onHold) {
  stopStory();
  if (!enabled() || NARRATOR.test(speaker || '') || !clean(t)) { V.stats.silent++; return 0; }
  stopStreet(); // street talk never runs under (or over) a story line
  if (synthBusy()) synthStop();
  const gen = V.gen;
  const owner = { gen, kind: null };
  V.story = owner;
  const gain = passive ? 0.9 : 1;
  const finish = () => { if (V.story === owner) { V.story = null; duckFor(owner, null); onEnd?.(); } };
  const go = (late) => {
    if (V.story !== owner) return 0;
    const r = resolve(speaker, t); r.text = t;
    if (r.file) {
      const buf = ready(r.file);
      const play = (b) => {
        if (V.story !== owner) return;
        if (!b) { const est = speakSynth(owner, speaker, r, { gain, depth: DUCK.story, onEnd: finish }); if (est) onHold?.(est); else V.story = null; return; }
        if (!running()) { V.stats.silent++; V.story = null; return; } // no sound allowed yet: subtitles carry it
        owner.kind = 'clip';
        const h = startClip(b, { gain });
        owner.h = h;
        duckFor(owner, DUCK.story);
        h.src.onended = () => { if (owner.h === h && !h.dead) { h.dead = true; finish(); } };
        if (late) onHold?.(b.duration);
      };
      if (buf) { play(buf); return buf.duration; }
      loadClip(r.file).then((b) => play(b));
      return (r.dur || clean(t).length / 14) + 0.25;
    }
    return speakSynth(owner, speaker, r, { gain, depth: DUCK.story, onEnd: finish }) || ((V.story = null), 0);
  };
  if (V.man) return go(false);
  // the manifest is still on its way: estimate from the text and start when it lands
  manifest().then(() => { const s = go(true); if (s) onHold?.(s); });
  return clean(t).length / 14 + 0.3;
}

/** Street talk over a ped: positional, quieter with distance, never over story dialogue. */
export function bubble(who, t) {
  if (!enabled() || V.story || !who) return 0;
  const pos = who.pos || who;
  if (!pos || pos.x === undefined) return 0;
  const d = hearDist(pos);
  if (d > STREET_RANGE) return 0;
  if (!V.man) { manifest(); return 0; }
  const look = lookOf(who);
  const female = look ? look.body === 'female' : undefined;
  const r = resolve('*', t, who); r.text = t;
  // the closer the talk, the more it ducks: -6 dB within 6 m, nothing past 20 m
  const depth = 1 - (1 - DUCK.street) * Math.max(0, Math.min(1, (20 - d) / 14));
  if (r.file) {
    for (const s of V.street) if (s.who === who) { fadeOut(s.h, 0.1); s.gone = true; duckFor(s, null); }
    V.street = V.street.filter((s) => !s.gone);
    if (V.street.length >= STREET_MAX) return 0;
    const owner = { who, h: null };
    V.street.push(owner);
    const asked = performance.now();
    const play = (b) => {
      const i = V.street.indexOf(owner);
      if (i < 0) return;
      // gone stale (slow load) or a story line began: drop it
      if (!b || V.story || performance.now() - asked > 1500 || !running()) { V.street.splice(i, 1); return; }
      owner.h = startClip(b, { gain: 0.95, pos });
      duckFor(owner, depth);
      owner.h.src.onended = () => { const k = V.street.indexOf(owner); if (k >= 0) V.street.splice(k, 1); duckFor(owner, null); };
    };
    const buf = ready(r.file);
    if (buf) { play(buf); return buf.duration; }
    loadClip(r.file).then(play);
    return r.dur || 0;
  }
  // no recording: the browser's voice, only when it is free
  if (synthBusy()) return 0;
  const seed = who.name || who.id || `ped${seedOf(who)}`;
  const owner = { who, kind: 'synth' };
  return speakSynth(owner, String(seed), r, { gain: Math.max(0.15, 1 - d / STREET_RANGE), female, depth });
}

/** Follow talking peds with their voices; drop the ones that walked out of range. */
export function updateVoices() {
  if (!A.ctx) return;
  for (const s of V.street) {
    if (!s.h || s.h.dead || !s.h.panner) continue;
    const pos = s.who.pos || s.who;
    setPos(s.h.panner, pos);
    const d = hearDist(pos), oc = occlusion(pos, d), t = A.ctx.currentTime;
    s.h.filter.frequency.setTargetAtTime(oc.lp, t, 0.1);
    s.h.g.gain.setTargetAtTime(s.h.gain * oc.g, t, 0.1);
  }
}

export const tts = {
  line, bubble, text, prefetch, stop, lang, manifest, resolve, loadClip,
  get ready() { return manifest(); },
  get speaking() { return !!V.story || V.street.length > 0 || synthBusy(); },
  get voices() { return voiceList(); },
  cast, state: V,
};
G.tts = tts;
G.voice = tts;

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
}
