// Chapter and mission select, fed from the missions module. Works with the current flat
// MISSIONS list and with the story agents' `chapter` field (number or name) once it lands;
// an optional CHAPTERS export ([{ title, sub }] or names) overrides the default names.
import { G } from '../state.js';
import * as Missions from '../missions.js';

const SAVE_KEY = 'raj1940.save.v1', PROG_KEY = 'raj1940.progress.v1';
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const NAMES = [
  ['Prologue', 'Homecoming'], ['Chapter I', 'Burrabazar'], ['Chapter II', 'The River'], ['Chapter III', 'College Street'],
  ['Chapter IV', 'Chowringhee'], ['Chapter V', 'Tiretta and the Docks'], ['Chapter VI', 'The Village and the Sundarbans'], ['Chapter VII', 'Durga Puja'],
];
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const missions = () => Missions.MISSIONS || [];

/** Highest mission index reached (played missions are below it), across replays. */
export function progress() {
  let best = 0;
  try { best = JSON.parse(localStorage.getItem(PROG_KEY) || '{}').best || 0; } catch (e) { /* ignore */ }
  if (G.started) best = Math.max(best, G.save?.mission || 0);
  else { try { best = Math.max(best, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}').mission || 0); } catch (e) { /* ignore */ } }
  return best;
}
let bestSeen = -1;
/** A new game starts the story over. */
export function resetProgress() {
  bestSeen = 0;
  try { localStorage.setItem(PROG_KEY, JSON.stringify({ best: 0 })); } catch (e) { /* ignore */ }
}
/** Called every frame: remembers progress and stops a replayed mission from rolling it back. */
export function trackProgress() {
  if (!G.started || !G.save) return;
  const m = G.save.mission || 0;
  if (bestSeen < 0) bestSeen = progress();
  if (m > bestSeen) { bestSeen = m; try { localStorage.setItem(PROG_KEY, JSON.stringify({ best: m })); } catch (e) { /* ignore */ } }
  else if (m < bestSeen && !G.missionActive?.()) G.save.mission = bestSeen; // a replay ended: back to the real story position
}

function chapterOf(def, i) {
  const c = def.chapter;
  if (c === undefined || c === null) return { key: 'all', n: -1 };
  return { key: String(c), n: typeof c === 'number' ? c : i };
}
function chapterName(key, n) {
  const list = Reflect.get(Missions, 'CHAPTERS'); // optional export, added by the story areas
  if (list) {
    const c = Array.isArray(list) ? list[+key] ?? list.find?.((x) => x?.id === key) : list[key];
    if (c) return typeof c === 'string' ? ['', c] : [c.label || '', c.title || c.name || key];
  }
  if (key === 'all') return ['The story', 'Calcutta, 1940'];
  if (n >= 0 && NAMES[n]) return NAMES[n];
  return ['', key];
}

export function renderChapters() {
  const list = missions(), best = progress(), groups = new Map();
  list.forEach((def, i) => { const c = chapterOf(def, i); if (!groups.has(c.key)) groups.set(c.key, { n: c.n, items: [] }); groups.get(c.key).items.push(i); });
  let html = '';
  for (const [key, g] of groups) {
    const [label, title] = chapterName(key, g.n);
    html += `<div class="chap"><h5><small>${esc(label)}</small>${esc(title)}</h5><div class="mis">`;
    for (const i of g.items) {
      const d = list[i], st = i < best ? 'done' : i === best ? 'cur' : 'lock';
      const tags = Array.isArray(d.type) ? d.type.join(' · ') : d.type || '';
      html += st === 'lock'
        ? `<div class="lock"><b>LOCKED</b><i>Mission ${i + 1}</i></div>`
        : `<div class="${st}" data-i="${i}"><em>${st === 'done' ? 'PLAYED' : 'NEXT'}</em><b>${esc(d.title)}</b><i>${esc(d.sub || '')}${tags ? ' · ' + esc(tags) : ''}</i></div>`;
    }
    html += '</div></div>';
  }
  if (!list.length) html = '<p class="hint">No missions found.</p>';
  $('chapters').querySelector('.body').innerHTML = html;
}

/** Start (or replay) mission i. From the title this loads the saved game first. */
export function playMission(i) {
  const list = missions(), def = list[i];
  if (!def || i > progress()) return;
  const R = window.RAJ || {};
  if (!G.started) {
    let hasSave = false; try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch (e) { /* ignore */ }
    R.startGame?.(hasSave);
  }
  Missions.resetMissions?.();
  const p = G.player;
  if (p?.vehicle) G.exitVehicle?.(true);
  if (def.at && p) { p.pos.set(def.at.x, 0, def.at.z + 1.5); p.hp = p.maxHp; }
  G.paused = false; G.ui.pause(false); G.ui.closeOverlays?.();
  (R.startMission || Missions.startMission)?.(i);
}
