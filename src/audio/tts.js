// Fallback speech through the browser's own engine (Web Speech API), used by the voice
// player (voice.js) when a line has no recorded clip. Every speaker gets a stable voice,
// pitch and pace in the wanted language: hi-IN / bn-IN for translated lines, en-IN for
// Indian English, en-GB for the Raj officers. No voice installed for the language: silent.
//   synthSpeak({ name, text, lang, female, gain, onStart, onEnd, onDone }) -> estimated seconds (0 = silent)
//     onEnd: spoken to the end; onDone: finished or cut off (always, once)
//   synthStop(), synthBusy(), cast(name, female, lang), voiceList()
import { A } from './engine.js';

export const synth = typeof window !== 'undefined' && window.speechSynthesis;
export const BRITISH = /pike|ashcroft|hollis|dunmore|colonel|captain|major|sergeant|sahib|governor|special branch|sentry|tommy|mrs\.?\s|lady|memsahib/i;
export const FEMALE = /mira|lin mei|\bma\b|mother|washerwoman|woman|wife|girl|didi|mashi|maa|lady|mrs|memsahib|aunt|sister|widow|nurse/i;
const FEMALE_VOICE = /female|woman|neerja|heera|swara|kalpana|zira|susan|hazel|samantha|libby|sonia|karen|moira|tessa|veena|lekha|aditi|raveena|kajal|serena|kate|fiona|victoria|tanishaa|google uk english female|google हिन्दी/i;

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
    hi: split(by(/^hi/i)),
    bn: split(by(/^bn/i)),
  };
}
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }

const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

/** A stable voice for a speaker name (or ped seed) in a language (hi | bn | en): voice, pitch, rate. */
export function cast(name, female, lang = 'en') {
  if (!pools) loadVoices();
  if (!pools) return null;
  const h = hash(name || '?');
  const brit = BRITISH.test(name || '');
  const fem = female ?? FEMALE.test(name || '');
  const group = lang === 'hi' || lang === 'bn' ? pools[lang] : brit ? pools.british : pools.indian;
  const pool = group[fem ? 'f' : 'm'];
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
// strip stage marks
export const clean = (t) => String(t).replace(/<[^>]+>/g, '').replace(/[*_~#]/g, '').replace(/\s+/g, ' ').trim();

let current = null;
/** Speak one line. Returns the estimated seconds, or 0 when nothing will be heard. */
export function synthSpeak({ name, text, lang = 'en', female, gain = 1, onStart, onEnd, onDone }) {
  if (!synth || vol() < 0.01) return 0;
  const t = clean(text);
  if (!t) return 0;
  const c = cast(name, female, lang);
  if (!c && lang !== 'en') return 0; // no Hindi / Bengali voice installed: subtitles only
  const u = new SpeechSynthesisUtterance(t);
  if (c) { u.voice = c.voice; u.lang = c.voice.lang; u.pitch = c.pitch; u.rate = c.rate; } else u.lang = 'en-IN';
  u.volume = Math.max(0, Math.min(1, vol() * gain));
  const me = { u, done: false };
  me.finish = () => { if (me.done) return; me.done = true; onDone?.(me); };
  u.onstart = () => { if (current === me) onStart?.(me); };
  u.onend = u.onerror = () => { if (current === me) { current = null; me.finish(); onEnd?.(me); } };
  synthStop();
  current = me;
  synth.speak(u);
  // ~14 characters a second at rate 1 (Indic scripts pack more sound per character)
  const cps = lang === 'en' ? 14 : 11;
  return t.length / (cps * (c ? c.rate : 1)) + 0.3;
}
export function synthStop() {
  if (!synth) return;
  const c = current; current = null;
  synth.cancel();
  if (c) c.finish(); // cut off: onDone, not onEnd
}
export const synthBusy = () => !!(synth && (current || synth.speaking));
export const voiceList = () => voices.map((v) => `${v.name} (${v.lang})`);

if (typeof document !== 'undefined') {
  // Chrome stalls long utterances after ~15 s; a pause/resume nudge keeps it going.
  setInterval(() => { if (synth && synth.speaking && !synth.paused) { synth.pause(); synth.resume(); } }, 10000);
}
