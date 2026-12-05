// Settings: persisted in localStorage, applied through optional hooks so the menu works
// before (and after) the render and audio areas merge.
//   G.settings                 current values (read-only for other areas)
//   G.ui.setting(key, value)   change one value, apply and save
//   window 'raj-settings'      CustomEvent fired after any change, detail = G.settings
import { G } from '../state.js';

const KEY = 'raj1940.settings.v1';
export const DEFAULTS = {
  quality: -1, // -1 auto, 0 low .. 3 ultra
  fov: 62,
  sens: 1, invertY: false,
  master: 0.9, music: 0.8, sfx: 1, ambience: 0.8, voice: 1,
  subtitles: true, subSize: 1,
  tts: true, // spoken dialogue (recorded voices, browser speech where a line has none)
  voiceLang: 'hi', // spoken language: 'hi' Hindi | 'bn' Bengali | 'en' English
  subEn: false, // subtitles in English whatever the voice language
  streamerSafe: false,
  replay: false, // instant replay buffer (keeps the last 30+ s ready to save)
};
const QNAMES = ['Low', 'Medium', 'High', 'Ultra'];

export const S = (G.settings = { ...DEFAULTS });
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage unavailable */ }

function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } }

let baseRatio = null;
/** Apply every setting (or one key) to the game. Safe to call at any time. */
export function apply(key) {
  const all = !key;
  G.streamerSafe = !!S.streamerSafe;
  if (all || key === 'streamerSafe') G.audio?.setStreamerSafe?.(G.streamerSafe);
  if (all || ['master', 'music', 'sfx', 'ambience', 'voice'].includes(key)) {
    for (const bus of ['master', 'music', 'sfx', 'ambience', 'voice']) if (all || bus === key) G.audio?.setVolume?.(bus, S[bus]);
  }
  if ((all || key === 'quality') && G.renderer) {
    if (S.quality >= 0) {
      G.quality = S.quality;
      if (G.render?.setQuality) G.render.setQuality(S.quality);
      else { // fallback until the render area lands: pixel ratio and shadows
        if (baseRatio === null) baseRatio = G.renderer.getPixelRatio();
        const dpr = window.devicePixelRatio || 1;
        G.renderer.setPixelRatio([0.75, 1, Math.min(dpr, 1.5), Math.min(dpr, 2)][S.quality]);
        G.renderer.shadowMap.enabled = S.quality > 0;
      }
    } else G.render?.setQuality?.(-1);
  }
  document.documentElement.style.setProperty('--subScale', S.subSize);
  if (!all) dispatchEvent(new CustomEvent('raj-settings', { detail: S }));
}
export function set(key, v) { S[key] = v; save(); apply(key); }

// ---- The settings screen -----------------------------------------------------
const $ = (id) => document.getElementById(id);
const range = (key, label, min, max, step, fmt = (v) => Math.round(v * 100)) =>
  `<div class="opt">${label}<span class="ctl"><input type="range" data-k="${key}" min="${min}" max="${max}" step="${step}" value="${S[key]}"><output>${fmt(S[key])}</output></span></div>`;
const tog = (key, label, hint = '') => `<div class="opt"><span>${label}${hint ? `<br><span class="hint">${hint}</span>` : ''}</span><span class="tog${S[key] ? ' on' : ''}" data-k="${key}"></span></div>`;
const seg = (key, label, opts) => `<div class="opt">${label}<span class="seg" data-k="${key}">${opts.map(([v, t]) => `<span data-v="${v}" class="${S[key] === v ? 'on' : ''}">${t}</span>`).join('')}</span></div>`;
const FMT = { fov: (v) => Math.round(v) + '°', sens: (v) => (+v).toFixed(2) + '×' };

export const CONTROLS = [
  ['W A S D', 'Move / drive'], ['Mouse', 'Look'], ['Shift', 'Sprint'], ['Space', 'Jump / handbrake'],
  ['Left click', 'Attack / shoot'], ['Right click', 'Aim'], ['1–6 / wheel', 'Weapons'], ['R', 'Reload'],
  ['F', 'Enter / leave vehicle'], ['E', 'Use'], ['H', 'Horn'], ['Q', 'Radio'], ['T', 'Fare job'],
  ['M', 'Map'], ['Y', 'Retry mission'], ['Enter', 'Skip talk'], ['P / Esc', 'Pause'],
  ['O', 'Fullscreen'], ['K', 'Photo mode'], ['C', 'Cinematic camera'], ['L', 'Record clip on / off'], ['J', 'Save instant replay'],
];

export function renderSettings() {
  const box = $('settings').querySelector('.set');
  box.innerHTML = [
    '<h4>Picture</h4>',
    seg('quality', 'Graphics quality', [[-1, 'Auto'], ...QNAMES.map((n, i) => [i, n])]),
    range('fov', 'Field of view', 50, 90, 1, FMT.fov),
    '<h4>Sound</h4>',
    range('master', 'Master volume', 0, 1, 0.05), range('music', 'Music', 0, 1, 0.05),
    range('sfx', 'Effects', 0, 1, 0.05), range('ambience', 'Ambience', 0, 1, 0.05), range('voice', 'Voices', 0, 1, 0.05),
    tog('streamerSafe', 'Streamer-safe music', 'Only music that is safe for streams and videos'),
    '<h4>Controls</h4>',
    range('sens', 'Mouse sensitivity', 0.25, 3, 0.05, FMT.sens),
    tog('invertY', 'Invert look up / down'),
    '<h4>Subtitles and voices</h4>',
    tog('tts', 'Spoken dialogue', 'Characters speak their lines aloud. Lines without a recording use your browser\'s voices'),
    seg('voiceLang', 'Voice language', [['hi', 'हिन्दी Hindi'], ['bn', 'বাংলা Bengali'], ['en', 'English']]),
    tog('subEn', 'Subtitles in English', 'Otherwise subtitles follow the voice language. British officers always speak English'),
    tog('subtitles', 'Street-talk subtitles', 'Lines overheard during play. Story scenes always show text'),
    seg('subSize', 'Subtitle size', [[0.85, 'S'], [1, 'M'], [1.25, 'L'], [1.5, 'XL']]),
    '<h4>Creator</h4>',
    tog('replay', 'Instant replay buffer', 'Keeps the last 30–60 s ready: J saves it as a video'),
    '<h4>Keys</h4>',
    `<div class="ctrl">${CONTROLS.map(([k, a]) => `<div><span>${a}</span><b>${k}</b></div>`).join('')}</div>`,
  ].join('');
}

export function initSettings() {
  const box = $('settings').querySelector('.set');
  box.addEventListener('input', (e) => {
    const t = e.target; if (!t.dataset.k) return;
    const k = t.dataset.k, v = +t.value; set(k, v);
    t.nextElementSibling.textContent = (FMT[k] || ((x) => Math.round(x * 100)))(v);
  });
  box.addEventListener('click', (e) => {
    const t = e.target;
    if (t.classList.contains('tog')) { const k = t.dataset.k; set(k, !S[k]); t.classList.toggle('on', S[k]); return; }
    const sg = t.closest('.seg');
    const seg = t.closest('[data-v]');
    if (sg && seg) { const raw = seg.dataset.v, v = raw === '' || isNaN(+raw) ? raw : +raw; set(sg.dataset.k, v); for (const s of sg.children) s.classList.toggle('on', s === seg); }
  });
  apply();
}
