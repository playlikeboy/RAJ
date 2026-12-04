// Weapon wheel (hold Tab, or long-press WPN on touch), the items HUD line, scope and camera
// overlays. Owner: items agent. Builds its own DOM; does not touch index.html.
import { G } from '../state.js';
import { WEAPONS, ITEMS, SLOTS } from './defs.js';
import { inSlot, switchWeapon, ammoOf } from './weapons.js';

const SECT = [...SLOTS.map((s) => s.id), 'food', 'disguise'];
const SNAME = { melee: 'Melee', pistol: 'Pistols', long: 'Long guns', auto: 'Automatic', thrown: 'Thrown', tool: 'Tools', food: 'Healing', disguise: 'Disguise' };
let root, secs = [], centre, list, hud, scope, shutter, open = false, sel = 0, sub = 0, vx = 0, vy = 0, touchT = null, touchOrigin = null;

const CSS = `
#iwheel{position:fixed;left:50%;top:50%;width:440px;height:440px;margin:-220px;border-radius:50%;display:none;z-index:4;pointer-events:none;
 background:radial-gradient(circle,rgba(18,12,8,.88) 0 30%,rgba(18,12,8,.62) 31% 100%);box-shadow:0 0 0 2px #b79a5a,0 10px 40px rgba(0,0,0,.6);font-family:Georgia,serif;color:#f1e3b5}
#iwheel .s{position:absolute;width:104px;margin-left:-52px;text-align:center;font-size:13px;letter-spacing:1px;opacity:.55;transition:opacity .1s,transform .1s}
#iwheel .s b{display:block;font-size:15px;color:#ffcf3f;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#iwheel .s.on{opacity:1;transform:scale(1.14)}
#iwheel .s.no{opacity:.22}
#iwheel .c{position:absolute;left:50%;top:50%;width:150px;margin:-46px 0 0 -75px;text-align:center}
#iwheel .c h4{font:bold 17px Georgia;color:#fff;margin-bottom:4px}
#iwheel .c p{font-size:12px;opacity:.75;line-height:1.35}
#iwheel ul{position:absolute;left:100%;top:50%;transform:translateY(-50%);margin-left:18px;list-style:none;min-width:200px;font-size:15px;line-height:1.7;text-shadow:0 1px 0 #000,0 0 6px #000}
#iwheel li.on{color:#ffcf3f}#iwheel li.on:before{content:'▸ '}
#ihud{position:absolute;right:22px;top:118px;text-align:right;font-size:14px;line-height:1.45;color:#f1e3b5;text-shadow:0 1px 0 #000,0 0 6px rgba(0,0,0,.9);pointer-events:none}
#ihud i{color:#ffcf3f;font-style:normal}
#iscope{position:fixed;inset:0;display:none;pointer-events:none;z-index:3;background:radial-gradient(circle at 50% 50%,rgba(0,0,0,0) 0 31vh,#000 31.4vh)}
#iscope:before,#iscope:after{content:'';position:absolute;left:50%;top:50%;background:rgba(0,0,0,.85)}
#iscope:before{width:1px;height:62vh;margin:-31vh 0 0 0}#iscope:after{width:62vh;height:1px;margin:0 0 0 -31vh}
#iscope.bino{background:radial-gradient(ellipse 62vh 36vh at 50% 50%,rgba(0,0,0,0) 0 96%,#000 100%)}
#iscope.bino:before,#iscope.bino:after,#iscope.cam:before,#iscope.cam:after{display:none}
#iscope.cam{background:none;border:2px solid rgba(255,255,255,.75);inset:14vh 18vw;border-radius:4px;box-shadow:0 0 0 100vmax rgba(0,0,0,.35)}
#ishut{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:6;transition:opacity .25s}
body.touch #ihud{right:12px;top:96px;font-size:12px}
body.touch #iwheel{transform:scale(.72)}
`;

export function initWheel() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  root = document.createElement('div'); root.id = 'iwheel';
  SECT.forEach((id, i) => {
    const a = (i / SECT.length) * Math.PI * 2, d = document.createElement('div'); d.className = 's';
    d.style.left = 220 + Math.sin(a) * 158 + 'px'; d.style.top = 220 - Math.cos(a) * 158 - 18 + 'px';
    d.innerHTML = `${SNAME[id]}<b></b>`; root.appendChild(d); secs.push(d);
  });
  centre = document.createElement('div'); centre.className = 'c'; centre.innerHTML = '<h4></h4><p></p>'; root.appendChild(centre);
  list = document.createElement('ul'); root.appendChild(list);
  document.body.appendChild(root);
  hud = document.createElement('div'); hud.id = 'ihud';
  (document.getElementById('hud') || document.body).appendChild(hud);
  scope = document.createElement('div'); scope.id = 'iscope'; document.body.appendChild(scope);
  shutter = document.createElement('div'); shutter.id = 'ishut'; document.body.appendChild(shutter);
  // touch: long press on the weapon button opens the wheel, drag to choose, lift to pick
  const wb = document.getElementById('tWpn');
  if (wb) {
    wb.addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; touchOrigin = { x: t.clientX, y: t.clientY, id: t.identifier }; touchT = setTimeout(() => { setOpen(true); }, 380); });
    addEventListener('touchmove', (e) => { if (!open || !touchOrigin) return; for (const t of e.changedTouches) if (t.identifier === touchOrigin.id) { vx = t.clientX - innerWidth / 2; vy = t.clientY - innerHeight / 2; pickSector(); } }, { passive: true });
    addEventListener('touchend', (e) => { clearTimeout(touchT); if (open && touchOrigin && [...e.changedTouches].some((t) => t.identifier === touchOrigin.id)) { setOpen(false, true); } touchOrigin = null; });
  }
}

/** Entries of a sector: [{ id, label, ok }] */
function entries(sec) {
  const p = G.player, inv = G.items.state.inv;
  if (sec === 'food') return Object.keys(ITEMS).filter((k) => ITEMS[k].kind === 'food' && inv[k] > 0).map((k) => ({ id: k, label: `${ITEMS[k].name} × ${inv[k]}` }));
  if (sec === 'disguise') {
    const l = Object.keys(ITEMS).filter((k) => ITEMS[k].kind === 'disguise' && inv[k] > 0).map((k) => ({ id: k, label: (G.items.disguise === k ? '✓ ' : '') + ITEMS[k].name }));
    if (G.items.disguise) l.unshift({ id: '-', label: 'Your own clothes' });
    return l;
  }
  return inSlot(sec).map((k) => {
    const w = WEAPONS[k];
    const n = w.clip ? `  ${p.clip[k] ?? 0}/${ammoOf(k)}` : w.thrown || w.stack ? `  × ${ammoOf(k)}` : '';
    return { id: k, label: w.name + n };
  });
}
function pickSector() {
  if (Math.hypot(vx, vy) < 40) return;
  const a = (Math.atan2(vx, -vy) + Math.PI * 2) % (Math.PI * 2), i = Math.round(a / (Math.PI * 2 / SECT.length)) % SECT.length;
  if (i !== sel) { sel = i; sub = 0; const e = entries(SECT[i]), j = e.findIndex((q) => q.id === G.player.cur); if (j >= 0) sub = j; G.sfx.click?.(); }
}
function setOpen(on, commit) {
  if (on === open) return;
  open = on; G.items.wheelOpen = on; root.style.display = on ? 'block' : 'none';
  if (on) {
    vx = vy = 0;
    const cur = WEAPONS[G.player.cur]; sel = Math.max(0, SECT.indexOf(cur ? cur.slot : 'melee'));
    const e = entries(SECT[sel]); sub = Math.max(0, e.findIndex((q) => q.id === G.player.cur));
  } else if (commit !== false) {
    const e = entries(SECT[sel])[sub]; if (!e) return;
    if (e.id === '-') G.items.undress(); else if (ITEMS[e.id]) G.items.equip(e.id); else switchWeapon(e.id);
  }
}
function render() {
  secs.forEach((d, i) => {
    const e = entries(SECT[i]);
    d.className = 's' + (i === sel ? ' on' : '') + (e.length ? '' : ' no');
    d.lastElementChild.textContent = i === sel && e[sub] ? e[sub].label.split('  ')[0] : e.length ? `${e.length}` : '—';
  });
  const e = entries(SECT[sel]);
  centre.firstElementChild.textContent = SNAME[SECT[sel]];
  centre.lastElementChild.textContent = G.touch ? 'Drag to choose · lift to take' : 'Mouse to choose · wheel to cycle · release Tab';
  list.innerHTML = e.map((q, i) => `<li class="${i === sub ? 'on' : ''}">${q.label}</li>`).join('') || '<li>— nothing —</li>';
}

/** Per-frame: wheel input (before the camera reads the mouse), HUD line, overlays. */
export function updateWheel(dt) {
  const k = G.keys;
  if (!G.touch) {
    if (k.Tab && !open && !G.menuOpen && !G.cutscene && !G.player.dead) setOpen(true);
    else if (!k.Tab && open) setOpen(false);
  }
  if (open) {
    if (G.cutscene || G.player.dead || G.menuOpen) { setOpen(false, false); return; }
    vx = Math.max(-200, Math.min(200, vx + G.mouse.dx)); vy = Math.max(-200, Math.min(200, vy + G.mouse.dy));
    pickSector();
    const n = entries(SECT[sel]).length;
    if (G.mouse.wheel && n) { sub = (sub + Math.sign(G.mouse.wheel) + n) % n; G.mouse.wheel = 0; }
    for (let i = 0; i < 8; i++) if (G.pressed['Digit' + (i + 1)]) { sel = i; sub = 0; }
    G.mouse.dx = G.mouse.dy = 0; G.mouse.l = false;
    render();
  }
}
export function updateHud(text, scopeKind, shutterOn) {
  if (hud) { if (hud._t !== text) { hud._t = text; hud.innerHTML = text; } }
  if (scope) { scope.style.display = scopeKind ? 'block' : 'none'; scope.className = scopeKind === 'bino' ? 'bino' : scopeKind === 'cam' ? 'cam' : ''; }
  if (shutter) shutter.style.opacity = shutterOn ? 0.9 : 0;
}
export const wheelIsOpen = () => open;
