// Spoken dialogue through the browser's own speech engine (Web Speech API): free, offline
// where the OS has voices, no downloads. Every speaker gets a stable voice, pitch and pace;
// Indian English voices are preferred, British voices for the Raj officers.
//   G.tts.line(speaker, text, passive) -> estimated seconds (0 when silent)
//   G.tts.bubble(who, text)             a street line over a ped, quieter with distance
//   G.tts.stop()
// Volume follows master x voice; sound off or the "Spoken dialogue" setting off mutes it.
import { G } from '../state.js';
import { A } from './engine.js';

const synth = typeof window !== 'undefined' && window.speechSynthesis;
const BRITISH = /pike|ashcroft|hollis|dunmore|colonel|captain|major|sergeant|sahib|governor|special branch|sentry|tommy|mrs\.?\s|lady|memsahib/i;
const FEMALE = /mira|lin mei|\bma\b|mother|washerwoman|woman|wife|girl|didi|mashi|maa|lady|mrs|memsahib|aunt|sister|widow|nurse/i;
const FEMALE_VOICE = /female|woman|neerja|heera|swara|kalpana|zira|susan|hazel|samantha|libby|sonia|karen|moira|tessa|veena|lekha|aditi|raveena|kajal|serena|kate|fiona|victoria|google uk english female|google हिन्दी/i;
const MALE_VOICE = /male|prabhat|ravi|hemant|george|ryan|thomas|daniel|arthur|oliver|rishi|madhur|google uk english male/i;

let voices = [];
let pools = null;
function loadVoices() {
  if (!synth) return;
  voices = synth.getVoices() || [];
  const by = (re) => voices.filter((v) => re.test(v.lang.replace('_', '-')));
  const indian = by(/^en-IN/i), british = by(/^en-GB/i), english = by(/^en/i);
  const split = (list) => {
    const f = list.filter((v) => FEMALE_VOICE.test(v.name) && !/\bmale\b/i.test(v.name));
    const m = list.filter((v) => !f.includes(v));
    return { f: f.length ? f : list, m: m.length ? m : list };
  };
  pools = {
    indian: split(indian.length ? indian : english),
    british: split(british.length ? british : english),
  };
}
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }

const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const NARRATOR = /^(rescue|talk|stealth|kidnap|heist|boat|chase)$/i;

/** A stable voice for a speaker name (or ped seed): voice, pitch, rate. */
function cast(name, female) {
  if (!pools) loadVoices();
  if (!pools) return null;
  const h = hash(name || '?');
  const brit = BRITISH.test(name || '');
  const fem = female ?? FEMALE.test(name || '');
  const pool = (brit ? pools.british : pools.indian)[fem ? 'f' : 'm'];
  if (!pool.length) return null;
  const voice = pool[h % pool.length];
  // the same OS voice spread over many speakers: pitch and pace tell them apart
  let pitch = 0.82 + ((h >>> 8) % 37) / 100; // 0.82..1.18
  if (fem) pitch += 0.12;
  if (/old|haren|babu|zamindar|seth|ma$|pensioner/i.test(name)) pitch -= 0.1;
  if (/chhotu|laltu|boy|student/i.test(name)) pitch += 0.15;
  const rate = 0.94 + ((h >>> 16) % 13) / 100; // 0.94..1.06
  return { voice, pitch: Math.max(0.5, Math.min(1.6, pitch)), rate };
}

const vol = () => (A.muted ? 0 : (A.vol.master ?? 0.9) * (A.vol.voice ?? 1));
const enabled = () => !!synth && G.settings?.tts !== false && vol() > 0.01;
// Lines in Bengali/Hindi transliteration read better a touch slower; strip stage marks.
const clean = (t) => String(t).replace(/<[^>]+>/g, '').replace(/[*_~#]/g, '').replace(/\s+/g, ' ').trim();

let current = null; // { u, passive, onEnd }
function speak(name, text, { passive = false, gain = 1, female, onEnd } = {}) {
  if (!enabled()) return 0;
  const t = clean(text);
  if (!t || NARRATOR.test(name || '')) return 0;
  const c = cast(name, female);
  const u = new SpeechSynthesisUtterance(t);
  if (c) { u.voice = c.voice; u.lang = c.voice.lang; u.pitch = c.pitch; u.rate = c.rate; } else { u.lang = 'en-IN'; }
  u.volume = Math.max(0, Math.min(1, vol() * gain));
  const me = { u, passive, onEnd };
  u.onend = u.onerror = () => { if (current === me) { current = null; onEnd?.(); } };
  synth.cancel();
  current = me;
  synth.speak(u);
  // ~14 characters a second at rate 1
  return t.length / (14 * (c ? c.rate : 1)) + 0.3;
}

export const tts = {
  /** A dialogue / subtitle line. Returns the estimated speaking time in seconds. */
  line(speaker, text, passive = false, onEnd) { return speak(speaker, text, { passive, gain: passive ? 0.75 : 1, onEnd }); },
  /** A speech bubble over a ped: never cuts story dialogue, fades with distance. */
  bubble(who, text) {
    if (!enabled() || (current && !current.passive) || synth.speaking) return 0;
    const pos = who?.pos || who; const cam = G.camera?.position;
    const d = pos && cam ? Math.hypot(pos.x - cam.x, pos.z - cam.z) : 0;
    if (d > 20) return 0;
    const look = who?.look || who?.ch?.look || who?.ch?.c?.look;
    const seed = who?.name || who?.id || who?.seed || (pos ? `${Math.round(pos.x)}:${Math.round(pos.z)}` : 'ped');
    return speak(String(seed), text, { passive: true, gain: Math.max(0.15, 1 - d / 22), female: look ? look.body === 'female' : undefined });
  },
  stop() { if (synth) { current = null; synth.cancel(); } },
  get voices() { return voices.map((v) => `${v.name} (${v.lang})`); },
  cast,
};
G.tts = tts;

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.hidden) tts.stop(); });
  // Chrome stalls long utterances after ~15 s; a pause/resume nudge keeps it going.
  setInterval(() => { if (synth && synth.speaking && !synth.paused) { synth.pause(); synth.resume(); } }, 10000);
}
