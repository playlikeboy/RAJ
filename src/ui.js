import { G } from './state.js';
import { mapCanvas, MAP } from './world.js';
import { WEAPONS } from './game.js';

const $ = (id) => document.getElementById(id);
const KEYS = `<b>W A S D</b> move / drive &nbsp; <b>Mouse</b> look &nbsp; <b>Shift</b> sprint &nbsp; <b>Space</b> jump / handbrake<br>
<b>Left click</b> attack / shoot &nbsp; <b>Right click</b> aim &nbsp; <b>1–6</b> or wheel: weapons &nbsp; <b>R</b> reload<br>
<b>F</b> enter / leave vehicle &nbsp; <b>E</b> use &nbsp; <b>H</b> horn &nbsp; <b>Q</b> radio &nbsp; <b>T</b> sawari (fare) job<br>
<b>M</b> map &nbsp; <b>Y</b> retry mission &nbsp; <b>Enter</b> skip talk &nbsp; <b>P</b> / <b>Esc</b> pause`;

let el = {}, mctx, dlg = null, card = false, menu = null, menuJust = false, promptText = '', toasts = [], bannerT = 0, tipT = 0, distT = 0, hurtT = 0, timerV = null, mapOpen = false, lastVeh = null;

export function initUI() {
  for (const id of ['hud', 'obj', 'timer', 'meter', 'tip', 'clock', 'money', 'heat', 'weapon', 'mini', 'hp', 'vhp', 'toasts', 'veh', 'district', 'prompt', 'sub', 'banner', 'cross', 'bars', 'hurt', 'fade', 'card', 'menu', 'map', 'pause', 'title', 'loading']) el[id] = $(id);
  mctx = el.mini.getContext('2d');
  document.querySelectorAll('.keys').forEach((k) => (k.innerHTML = KEYS));
  el.menu.querySelector('ol').addEventListener('click', (e) => { const li = e.target.closest('li'); if (li && menu) pickItem(+li.dataset.i); });
}
function pickItem(i) {
  const it = menu.items[i]; if (!it) return;
  it.act(); if (menu) renderMenu();
}
function renderMenu() {
  menu.items = menu.fn();
  el.menu.querySelector('h2').textContent = menu.title;
  el.menu.querySelector('ol').innerHTML = menu.items.map((it, i) => `<li data-i="${i}"><b>${i + 1}</b><span>${it.label}</span><i>${it.price ? '₹' + it.price : ''}</i></li>`).join('');
  el.menu.querySelector('.cash').textContent = `You have ₹${G.money}`;
}

Object.assign(G.ui, {
  hurt() { hurtT = 0.5; },
  toast(text) { const d = document.createElement('div'); d.textContent = text; el.toasts.appendChild(d); toasts.push({ d, t: 4.5 }); if (toasts.length > 5) { toasts.shift().d.remove(); } },
  banner(title, sub, color = '#ffcf3f', dur = 4) { el.banner.style.display = 'block'; const h = el.banner.firstElementChild; h.textContent = title; h.style.color = color; el.banner.lastElementChild.textContent = sub || ''; bannerT = dur; },
  fade(v) { el.fade.style.opacity = v; },
  prompt(t) { promptText = t; },
  objective(t) { el.obj.textContent = t || ''; },
  district(name) { el.district.textContent = name; el.district.style.opacity = 1; distT = 3.5; },
  tip(t) { el.tip.innerHTML = t; el.tip.style.display = t ? 'block' : 'none'; tipT = 11; },
  timer(v) { timerV = v; if (v === null) el.timer.textContent = ''; },
  meter(label, v) { el.meter.style.display = label ? 'block' : 'none'; if (label) { el.meter.querySelector('b').textContent = label; el.meter.querySelector('u').style.width = Math.round(Math.max(0, Math.min(1, v)) * 100) + '%'; } },
  /** lines: [[speaker, text], ...]. passive = plays over gameplay. */
  dialog(lines, passive = false) { dlg = { lines, i: 0, t: 0, passive }; showLine(); },
  dialogActive: () => !!dlg && !dlg.passive,
  clearDialog() { dlg = null; el.sub.style.display = 'none'; },
  card(title, text) { card = true; el.card.style.display = 'flex'; el.card.querySelector('h2').textContent = title; el.card.querySelector('p').textContent = text; },
  cardActive: () => card,
  menu(title, fn) { menu = { title, fn }; menuJust = true; G.menuOpen = true; el.menu.style.display = 'flex'; renderMenu(); },
  closeMenu() { menu = null; G.menuOpen = false; el.menu.style.display = 'none'; },
  showTitle(hasSave) { el.title.style.display = 'flex'; el.hud.style.display = 'none'; $('continue').style.display = hasSave ? '' : 'none'; el.loading.style.display = 'none'; },
  hideTitle() { el.title.style.display = 'none'; el.hud.style.display = 'block'; },
  pause(on) { el.pause.style.display = on ? 'flex' : 'none'; },
  mapOpen: () => mapOpen,
});
function showLine() {
  const l = dlg.lines[dlg.i];
  el.sub.style.display = 'block';
  el.sub.innerHTML = `<b>${l[0]}</b>${l[1]}${dlg.passive ? '' : '<small>ENTER ▸</small>'}`;
  dlg.t = Math.max(2.4, l[1].length * 0.062);
}

const bpos = (b) => (b.ent ? b.ent.pos : b);
function drawMini() {
  const g = mctx, pp = G.playerPos(), S = 0.82, R = 95, yaw = G.cam.yaw;
  g.save(); g.clearRect(0, 0, 190, 190);
  g.beginPath(); g.arc(R, R, R, 0, 6.283); g.clip();
  g.translate(R, R); g.rotate(Math.PI + yaw); g.scale(S, S); g.translate(-pp.x, -pp.z);
  g.drawImage(mapCanvas, MAP.x0, MAP.z0, MAP.size, MAP.size); // [city] 2 m per map pixel
  g.restore();
  const ca = Math.cos(Math.PI + yaw), sa = Math.sin(Math.PI + yaw);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const b of G.blips) {
    const p = bpos(b); let x = (p.x - pp.x) * S, y = (p.z - pp.z) * S;
    let sx = x * ca - y * sa, sy = x * sa + y * ca; const d = Math.hypot(sx, sy);
    if (d > R - 9) { if (b.small) continue; sx *= (R - 9) / d; sy *= (R - 9) / d; }
    g.font = `bold ${b.small ? 13 : 17}px Georgia`; g.lineWidth = 3; g.strokeStyle = '#000'; g.strokeText(b.ch, R + sx, R + sy); g.fillStyle = b.color; g.fillText(b.ch, R + sx, R + sy);
  }
  // player arrow: heading relative to the camera
  const h = (G.player.vehicle ? G.player.vehicle.heading : G.player.heading) - yaw;
  g.save(); g.translate(R, R); g.rotate(-h);
  g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 7); g.lineTo(0, 3); g.lineTo(-6, 7); g.closePath(); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke(); g.fill(); g.restore();
  g.fillStyle = '#fff'; g.font = 'bold 11px Georgia'; const nx = R + (0 * ca - -86 * sa), ny = R + (0 * sa + -86 * ca); g.strokeText('N', nx, ny); g.fillText('N', nx, ny);
}
function drawMap() {
  const c = el.map.querySelector('canvas'), g = c.getContext('2d'), k = 900 / MAP.size, pp = G.playerPos();
  g.drawImage(mapCanvas, 0, 0, 900, 900);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const b of G.blips) {
    const p = bpos(b), x = (p.x - MAP.x0) * k, y = (p.z - MAP.z0) * k;
    g.font = `bold ${b.small ? 17 : 24}px Georgia`; g.lineWidth = 4; g.strokeStyle = '#000'; g.strokeText(b.ch, x, y); g.fillStyle = b.color; g.fillText(b.ch, x, y);
  }
  const h = G.player.vehicle ? G.player.vehicle.heading : G.player.heading;
  g.save(); g.translate((pp.x - MAP.x0) * k, (pp.z - MAP.z0) * k); g.rotate(Math.PI - h);
  g.beginPath(); g.moveTo(0, -12); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 3; g.stroke(); g.fill(); g.restore();
}

/** Called once per frame before the game update. */
export function beginUI() { promptText = ''; }

export function updateUI(dt, gameDt) {
  const p = G.player, pr = G.pressed;
  // modal layers
  if (card && (pr.Enter || pr.Space || G.mouse.lp)) { card = false; el.card.style.display = 'none'; }
  if (menu) {
    if (!menuJust && (pr.KeyE || pr.Escape)) G.ui.closeMenu();
    else for (let i = 0; i < 9; i++) if (pr['Digit' + (i + 1)]) pickItem(i);
    menuJust = false;
  }
  if (pr.KeyM && G.started && !menu && !card) { mapOpen = !mapOpen; el.map.style.display = mapOpen ? 'flex' : 'none'; if (mapOpen) drawMap(); }
  if (dlg) {
    dlg.t -= gameDt;
    if (dlg.t <= 0 || (!dlg.passive && gameDt > 0 && (pr.Enter || G.mouse.lp))) { dlg.i++; if (dlg.i >= dlg.lines.length) G.ui.clearDialog(); else showLine(); }
  }
  if (!G.started) return;
  // HUD
  el.money.textContent = '₹ ' + G.money.toLocaleString('en-IN');
  const hh = Math.floor(G.time / 60), mm = Math.floor(G.time % 60);
  el.clock.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  el.heat.innerHTML = '<b>' + '★'.repeat(G.wanted) + '</b>' + '★'.repeat(5 - G.wanted);
  el.heat.className = G.wanted && G.unseen > 2 ? 'flash' : '';
  const w = WEAPONS[p.cur];
  el.weapon.innerHTML = `${w.name}${w.clip ? ` &nbsp;<b>${p.reload > 0 ? '··' : p.clip[p.cur]}</b> / ${p.ammo[p.cur]}` : w.thrown ? ` &nbsp;<b>${p.ammo.bomb}</b>` : ''}`;
  el.hp.firstElementChild.style.width = Math.max(0, (p.hp / p.maxHp) * 100) + '%';
  const v = p.vehicle;
  el.vhp.style.display = v ? 'block' : 'none';
  if (v) el.vhp.firstElementChild.style.width = Math.max(0, (v.hp / v.maxHp) * 100) + '%';
  if (v !== lastVeh) { lastVeh = v; if (v) { el.veh.textContent = v.spec.name; el.veh.style.opacity = 1; setTimeout(() => (el.veh.style.opacity = 0), 3000); } }
  el.cross.style.display = WEAPONS[p.cur].clip && !G.cutscene ? 'block' : 'none';
  el.bars.className = G.cutscene ? 'on' : '';
  el.prompt.style.display = promptText ? 'block' : 'none'; if (promptText) el.prompt.textContent = promptText;
  if (timerV !== null) { const t = Math.max(0, timerV); el.timer.textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`; el.timer.style.color = t < 20 ? '#ff6a5a' : '#fff'; }
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) el.banner.style.display = 'none'; }
  if (tipT > 0) { tipT -= dt; if (tipT <= 0) el.tip.style.display = 'none'; }
  if (distT > 0) { distT -= dt; if (distT <= 0) el.district.style.opacity = 0; }
  hurtT = Math.max(0, hurtT - dt); el.hurt.style.opacity = Math.min(1, hurtT * 2 + (p.hp < 30 ? 0.5 : 0));
  for (let i = toasts.length - 1; i >= 0; i--) { const t = toasts[i]; t.t -= dt; if (t.t < 0.6) t.d.style.opacity = 0; if (t.t <= 0) { t.d.remove(); toasts.splice(i, 1); } }
  drawMini();
}
