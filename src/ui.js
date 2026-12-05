import { G } from './state.js';
import { mapCanvas, MAP } from './world.js';
import { WEAPONS } from './game.js';
import { S, initSettings, renderSettings, set as setSetting } from './ui/settings.js';
import { initFullscreen, toggleFullscreen, isFullscreen } from './ui/fullscreen.js';
import { initCreator, camBegin, camEnd, photoMode, photoActive, toggleRecord, saveReplay, cycleCinematic, savePhoto, isRecording } from './ui/creator.js';
import { renderChapters, playMission, trackProgress, missions } from './ui/chapters.js';

const $ = (id) => document.getElementById(id);
const KEYS = `<b>W A S D</b> move / drive &nbsp; <b>Mouse</b> look &nbsp; <b>Shift</b> sprint &nbsp; <b>Space</b> jump / handbrake<br>
<b>Left click</b> attack / shoot &nbsp; <b>Right click</b> aim &nbsp; <b>1–6</b> or wheel: weapons &nbsp; <b>R</b> reload<br>
<b>F</b> enter / leave vehicle &nbsp; <b>E</b> use &nbsp; <b>H</b> horn &nbsp; <b>Q</b> radio &nbsp; <b>T</b> sawari (fare) job<br>
<b>M</b> map &nbsp; <b>Y</b> retry mission &nbsp; <b>Enter</b> skip talk &nbsp; <b>P</b> / <b>Esc</b> pause<br>
<b>O</b> fullscreen &nbsp; <b>K</b> photo mode &nbsp; <b>C</b> cinematic camera &nbsp; <b>L</b> record clip &nbsp; <b>J</b> save instant replay`;
// wanted level: brass police badges (8-point star with a boss)
const BADGE = '<svg viewBox="0 0 28 30"><path class="b" d="M14 1.5l3.2 4.6 5.4-1.4-.4 5.6 4.6 3.2-4 3.9 1.9 5.3-5.6.5L17 28.4 14 23.6l-3 4.8-2.1-5.2-5.6-.5 1.9-5.3-4-3.9 4.6-3.2-.4-5.6 5.4 1.4z"/><circle class="c" cx="14" cy="14.6" r="5.2"/></svg>';
const SPEAKER_COLORS = ['#e8a83a', '#9cc3de', '#b6e59a', '#f08a6c', '#d7a6f0', '#f3d36b', '#7fd6c0'];
const speakerColor = (name) => { let h = 0; for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) | 0; return SPEAKER_COLORS[Math.abs(h) % SPEAKER_COLORS.length]; };
const esc = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

let el = {}, mctx, dlg = null, card = false, menu = null, menuJust = false, promptText = '', toasts = [], bannerT = 0, tipT = 0, distT = 0, hurtT = 0, timerV = null, mapOpen = false, lastVeh = null, overlay = null;
let hudCache = {};

export function initUI() {
  for (const id of ['hud', 'obj', 'timer', 'meter', 'tip', 'clock', 'money', 'heat', 'weapon', 'mini', 'hp', 'arm', 'vhp', 'toasts', 'veh', 'district', 'prompt', 'sub', 'banner', 'cross', 'bars', 'hurt', 'fade', 'card', 'menu', 'map', 'pause', 'title', 'loading', 'settings', 'chapters']) el[id] = $(id);
  mctx = el.mini.getContext('2d');
  document.querySelectorAll('.keys').forEach((k) => (k.innerHTML = KEYS));
  el.heat.innerHTML = BADGE.repeat(5);
  el.menu.querySelector('ol').addEventListener('click', (e) => { const li = e.target.closest('li'); if (li && menu) pickItem(+li.dataset.i); });
  // shared buttons: data-ui="settings|chapters|fullscreen|photo|back"
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ui]'); if (!b) return;
    const a = b.dataset.ui;
    if (a === 'settings') openOverlay('settings');
    else if (a === 'chapters') openOverlay('chapters');
    else if (a === 'back') closeOverlays();
    else if (a === 'fullscreen') toggleFullscreen();
    else if (a === 'photo') { G.paused = false; G.ui.pause(false); photoMode(true); }
  });
  el.chapters.addEventListener('click', (e) => { const d = e.target.closest('[data-i]'); if (d) playMission(+d.dataset.i); });
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyO' && !e.repeat) toggleFullscreen();
    if (e.code === 'Escape' && overlay) closeOverlays();
  });
  initSettings(); initFullscreen(); initCreator();
}
function openOverlay(id) {
  closeOverlays();
  if (id === 'settings') renderSettings(); else renderChapters();
  overlay = id; el[id].style.display = 'flex';
}
function closeOverlays() { if (overlay) el[overlay].style.display = 'none'; overlay = null; }

function pickItem(i) {
  const it = menu.items[i]; if (!it) return;
  it.act(); if (menu) renderMenu();
}
function renderMenu() {
  menu.items = menu.fn();
  el.menu.querySelector('h2').textContent = menu.title;
  el.menu.querySelector('ol').innerHTML = menu.items.map((it, i) => `<li data-i="${i}"><b>${i + 1}</b><span>${it.label}</span><i>${it.price ? '₹' + it.price : ''}</i></li>`).join('');
  el.menu.querySelector('.cash').textContent = `You have ₹ ${G.money.toLocaleString('en-IN')}`;
}
/** "CHAPTER II · MISSION 4" above a mission's title card, when the title is a mission. */
function kicker(title) {
  const list = missions(), i = list.findIndex((d) => d.title === title);
  if (i < 0) return '';
  const c = list[i].chapter;
  const ch = typeof c === 'number' ? (c === 0 ? 'Prologue' : `Chapter ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][c] || c}`) : c ? String(c) : '';
  return `${ch ? ch + ' · ' : ''}Mission ${i + 1}`;
}

Object.assign(G.ui, {
  hurt() { hurtT = 0.5; },
  toast(text) { const d = document.createElement('div'); d.textContent = text; el.toasts.appendChild(d); toasts.push({ d, t: 4.5 }); if (toasts.length > 5) { toasts.shift().d.remove(); } },
  /** Film title card. title, sub, colour of the title, seconds on screen. */
  banner(title, sub, color = '#ffcf3f', dur = 4) {
    const b = el.banner; b.style.display = 'block';
    b.querySelector('h1').textContent = title; b.querySelector('h1').style.color = color;
    b.querySelector('p').textContent = sub || '';
    const k = kicker(title); b.querySelector('.kick').textContent = k; b.querySelector('.kick').style.display = k ? '' : 'none';
    b.querySelector('.rule').style.display = sub || k ? '' : 'none';
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    bannerT = dur;
  },
  fade(v) { el.fade.style.opacity = v; },
  prompt(t) { promptText = t; },
  objective(t) { el.obj.textContent = t || ''; },
  district(name) { el.district.innerHTML = `<span class="kick">District</span><b>${esc(name)}</b>`; el.district.style.opacity = 1; distT = 3.5; },
  tip(t) { el.tip.innerHTML = t; el.tip.style.display = t ? 'block' : 'none'; tipT = 11; },
  timer(v) { timerV = v; if (v === null) el.timer.textContent = ''; },
  meter(label, v) { el.meter.style.display = label ? 'block' : 'none'; if (label) { el.meter.querySelector('b').textContent = label; el.meter.querySelector('u').style.width = Math.round(Math.max(0, Math.min(1, v)) * 100) + '%'; } },
  /** lines: [[speaker, text], ...]. passive = plays over gameplay. */
  dialog(lines, passive = false) { dlg = { lines, i: 0, t: 0, passive }; G.tts?.prefetch?.(lines); showLine(); }, // [audio] prefetch voices
  dialogActive: () => !!dlg && !dlg.passive,
  clearDialog() { dlg = null; el.sub.style.display = 'none'; G.tts?.stop(); },
  card(title, text) { card = true; el.card.style.display = 'flex'; el.card.querySelector('h2').textContent = title; el.card.querySelector('p').textContent = text; },
  cardActive: () => card,
  menu(title, fn) { menu = { title, fn }; menuJust = true; G.menuOpen = true; el.menu.style.display = 'flex'; renderMenu(); },
  closeMenu() { menu = null; G.menuOpen = false; el.menu.style.display = 'none'; },
  showTitle(hasSave) { photoMode(false); closeOverlays(); el.title.style.display = 'flex'; el.hud.style.display = 'none'; $('continue').style.display = hasSave ? '' : 'none'; el.loading.style.display = 'none'; },
  hideTitle() { closeOverlays(); el.title.style.display = 'none'; el.hud.style.display = 'block'; el.loading.style.display = 'none'; },
  pause(on) { if (on) { photoMode(false); G.tts?.stop(); } else closeOverlays(); el.pause.style.display = on ? 'flex' : 'none'; },
  mapOpen: () => mapOpen,
  // ---- added by the ui area ----
  openSettings: () => openOverlay('settings'),
  openChapters: () => openOverlay('chapters'),
  closeOverlays,
  fullscreen: toggleFullscreen, isFullscreen,
  photoMode, savePhoto, photoActive,
  record: toggleRecord, isRecording, saveReplay,
  cinematic: cycleCinematic,
  setting: setSetting,
  /** Hide or show the whole HUD (clean feed for videos). */
  cleanHud(on) { document.body.classList.toggle('cleanhud', on); },
  playMission,
});
function showLine() {
  const l = dlg.lines[dlg.i];
  const hide = dlg.passive && !S.subtitles;
  el.sub.style.display = hide ? 'none' : 'block';
  // [audio] the subtitle in the chosen voice language (G.tts.text), English until the manifest is in
  const subLine = () => `<span class="ln"><b style="color:${speakerColor(l[0])}">${esc(l[0])}</b>${esc(G.tts?.text ? G.tts.text(l[0], l[1]) : l[1])}${dlg.passive ? '' : '<small>ENTER ▸</small>'}</span>`;
  el.sub.innerHTML = subLine();
  dlg.t = Math.max(2.4, l[1].length * 0.062);
  // spoken line: hold it while it is spoken, move on soon after the voice ends
  const d = dlg, i = d.i;
  const same = () => dlg === d && d.i === i;
  const said = G.tts?.line(l[0], l[1], d.passive, () => { if (same()) d.t = Math.min(d.t, d.passive ? 0.5 : 0.9); },
    (sec) => { if (same()) { d.t = Math.max(d.t, sec + 0.6); el.sub.innerHTML = subLine(); } }); // [audio] a late clip holds the line
  if (said) d.t = Math.max(d.t, said + 0.6);
  G.tts?.prefetch?.(d.lines.slice(i + 1, i + 3)); // [audio]
}

// ---- Minimap: a brass-ringed survey map --------------------------------------------
const bpos = (b) => (b.ent ? b.ent.pos : b);
const MS = 200, MC = 100, MR = 86;
function drawMini() {
  const g = mctx, pp = G.playerPos(), S = 0.82, R = MR, yaw = G.cam.yaw;
  g.save(); g.clearRect(0, 0, MS, MS);
  g.beginPath(); g.arc(MC, MC, R, 0, 6.283); g.clip();
  g.fillStyle = '#b9a67c'; g.fillRect(0, 0, MS, MS);
  g.translate(MC, MC); g.rotate(Math.PI + yaw); g.scale(S, S); g.translate(-pp.x, -pp.z);
  g.drawImage(mapCanvas, MAP.x0, MAP.z0, MAP.size, MAP.size); // [city] 2 m per map pixel
  g.restore();
  // sepia wash and inner shadow, like an old survey sheet
  g.save(); g.beginPath(); g.arc(MC, MC, R, 0, 6.283); g.clip();
  const sh = g.createRadialGradient(MC, MC, R * 0.6, MC, MC, R); sh.addColorStop(0, 'rgba(60,35,10,0)'); sh.addColorStop(1, 'rgba(60,35,10,.45)');
  g.fillStyle = sh; g.fillRect(0, 0, MS, MS); g.restore();
  const ca = Math.cos(Math.PI + yaw), sa = Math.sin(Math.PI + yaw);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const b of G.blips) {
    const p = bpos(b); let x = (p.x - pp.x) * S, y = (p.z - pp.z) * S;
    let sx = x * ca - y * sa, sy = x * sa + y * ca; const d = Math.hypot(sx, sy);
    if (d > R - 9) { if (b.small) continue; sx *= (R - 9) / d; sy *= (R - 9) / d; }
    g.font = `${b.small ? 15 : 20}px Teko, sans-serif`; g.lineWidth = 3; g.strokeStyle = '#000'; g.strokeText(b.ch, MC + sx, MC + sy + 1); g.fillStyle = b.color; g.fillText(b.ch, MC + sx, MC + sy + 1);
  }
  // brass ring with compass ticks; N rides the ring
  g.lineWidth = 12; g.strokeStyle = '#2a1b0e'; g.beginPath(); g.arc(MC, MC, R + 6, 0, 6.283); g.stroke();
  g.lineWidth = 1.5; g.strokeStyle = '#c9a24a'; g.beginPath(); g.arc(MC, MC, R + 0.5, 0, 6.283); g.stroke(); g.beginPath(); g.arc(MC, MC, R + 12, 0, 6.283); g.stroke();
  const base = Math.PI + yaw;
  g.strokeStyle = 'rgba(232,200,120,.8)';
  for (let i = 0; i < 24; i++) {
    const a = base + (i / 24) * 6.283, c = Math.cos(a - Math.PI / 2), s = Math.sin(a - Math.PI / 2), l = i % 6 === 0 ? 8 : 4;
    g.lineWidth = i % 6 === 0 ? 2 : 1; g.beginPath(); g.moveTo(MC + c * (R + 2), MC + s * (R + 2)); g.lineTo(MC + c * (R + 2 + l), MC + s * (R + 2 + l)); g.stroke();
  }
  const nx = MC + (0 * ca - -(R + 6) * sa), ny = MC + (0 * sa + -(R + 6) * ca);
  g.fillStyle = '#c8361f'; g.beginPath(); g.arc(nx, ny, 8, 0, 6.283); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#f3e6c4'; g.stroke();
  g.fillStyle = '#f3e6c4'; g.font = '13px "Rozha One", Georgia, serif'; g.fillText('N', nx, ny + 1);
  // player arrow: heading relative to the camera
  const h = (G.player.vehicle ? G.player.vehicle.heading : G.player.heading) - yaw;
  g.save(); g.translate(MC, MC); g.rotate(-h);
  g.beginPath(); g.moveTo(0, -9); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.fillStyle = '#fff3cf'; g.strokeStyle = '#1a0f08'; g.lineWidth = 2; g.stroke(); g.fill(); g.restore();
}
function drawMap() {
  const c = el.map.querySelector('canvas'), g = c.getContext('2d'), k = 900 / MAP.size, pp = G.playerPos();
  g.drawImage(mapCanvas, 0, 0, 900, 900);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const b of G.blips) {
    const p = bpos(b), x = (p.x - MAP.x0) * k, y = (p.z - MAP.z0) * k;
    g.font = `${b.small ? 20 : 28}px Teko, sans-serif`; g.lineWidth = 4; g.strokeStyle = '#000'; g.strokeText(b.ch, x, y + 1); g.fillStyle = b.color; g.fillText(b.ch, x, y + 1);
  }
  const h = G.player.vehicle ? G.player.vehicle.heading : G.player.heading;
  g.save(); g.translate((pp.x - MAP.x0) * k, (pp.z - MAP.z0) * k); g.rotate(Math.PI - h);
  g.beginPath(); g.moveTo(0, -12); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 3; g.stroke(); g.fill(); g.restore();
}

/** Called once per frame before the game update. */
export function beginUI() {
  promptText = '';
  const m = G.mouse; m.dx *= S.sens || 1; m.dy *= (S.sens || 1) * (S.invertY ? -1 : 1);
  camBegin();
}
const setText = (k, node, v) => { if (hudCache[k] !== v) { hudCache[k] = v; node.textContent = v; } };
const setHTML = (k, node, v) => { if (hudCache[k] !== v) { hudCache[k] = v; node.innerHTML = v; } };

export function updateUI(dt, gameDt) {
  const p = G.player, pr = G.pressed;
  trackProgress();
  camEnd(dt, gameDt > 0);
  // modal layers
  if (card && (pr.Enter || pr.Space || G.mouse.lp)) { card = false; el.card.style.display = 'none'; }
  if (menu) {
    if (!menuJust && (pr.KeyE || pr.Escape)) G.ui.closeMenu();
    else for (let i = 0; i < 9; i++) if (pr['Digit' + (i + 1)]) pickItem(i);
    menuJust = false;
  }
  if (pr.KeyM && G.started && !menu && !card && !photoActive()) { mapOpen = !mapOpen; el.map.style.display = mapOpen ? 'flex' : 'none'; if (mapOpen) drawMap(); }
  if (dlg) {
    dlg.t -= gameDt;
    if (dlg.t <= 0 || (!dlg.passive && gameDt > 0 && (pr.Enter || G.mouse.lp))) { dlg.i++; if (dlg.i >= dlg.lines.length) G.ui.clearDialog(); else showLine(); }
  }
  if (!G.started) return;
  // HUD
  setHTML('money', el.money, '<span>₹</span>' + G.money.toLocaleString('en-IN'));
  const hh = Math.floor(G.time / 60), mm = Math.floor(G.time % 60);
  setHTML('clock', el.clock, `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}<small>HRS</small>`);
  if (hudCache.wanted !== G.wanted) { hudCache.wanted = G.wanted; [...el.heat.children].forEach((s, i) => s.classList.toggle('on', i < G.wanted)); }
  el.heat.className = G.wanted && G.unseen > 2 ? 'flash' : '';
  const w = WEAPONS[p.cur] || { name: p.cur };
  const ammo = w.clip ? `${p.reload > 0 ? '··' : p.clip?.[p.cur] ?? 0}<small> / ${p.ammo?.[p.cur] ?? 0}</small>` : w.thrown ? `${p.ammo?.bomb ?? 0}` : '';
  setHTML('weapon', el.weapon, `<span class="wn">${esc(w.name)}</span>${ammo ? `<span class="wa">${ammo}</span>` : ''}`);
  el.hp.firstElementChild.style.width = Math.max(0, (p.hp / p.maxHp) * 100) + '%';
  const arm = p.armour ?? p.armor ?? 0, armMax = p.maxArmour ?? p.maxArmor ?? 100;
  el.arm.style.display = arm > 0 ? 'block' : 'none';
  if (arm > 0) el.arm.firstElementChild.style.width = Math.min(100, (arm / armMax) * 100) + '%';
  const v = p.vehicle;
  el.vhp.style.display = v ? 'block' : 'none';
  if (v) el.vhp.firstElementChild.style.width = Math.max(0, (v.hp / v.maxHp) * 100) + '%';
  if (v !== lastVeh) { lastVeh = v; if (v) { el.veh.textContent = v.spec.name; el.veh.style.opacity = 1; setTimeout(() => (el.veh.style.opacity = 0), 3000); } }
  el.cross.style.display = w.clip && !G.cutscene ? 'block' : 'none';
  if (!photoActive()) el.bars.className = G.cutscene ? 'layer on' : 'layer';
  el.prompt.style.display = promptText ? 'block' : 'none'; if (promptText) setText('prompt', el.prompt, promptText);
  if (timerV !== null) { const t = Math.max(0, timerV); el.timer.textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`; el.timer.style.color = t < 20 ? '#ff6a5a' : '#fff'; }
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) el.banner.style.display = 'none'; }
  if (tipT > 0) { tipT -= dt; if (tipT <= 0) el.tip.style.display = 'none'; }
  if (distT > 0) { distT -= dt; if (distT <= 0) el.district.style.opacity = 0; }
  hurtT = Math.max(0, hurtT - dt); el.hurt.style.opacity = Math.min(1, hurtT * 2 + (p.hp < 30 ? 0.5 : 0));
  for (let i = toasts.length - 1; i >= 0; i--) { const t = toasts[i]; t.t -= dt; if (t.t < 0.6) t.d.style.opacity = 0; if (t.t <= 0) { t.d.remove(); toasts.splice(i, 1); } }
  drawMini();
}
