// Room builders for every enterable place. Each builder gets a fresh Room (kit.js) and
// furnishes it in room-local metres: x east, z south, the exit door on the south wall.
// Owner: interiors agent.
import * as THREE from 'three';
import { G } from '../state.js';
import {
  Room, surf, paint, glow, glass, wood, metal, cloth, picMat, rng, hash, boxGeo, cylGeo, sphGeo,
  charpai, almirah, trunk, shrine, kitchen, rug, shelf, sacks, tableSet, table, poster, textSign, counter, safe,
  gaddi, ledgers, boxDesk, centreLight, cellBars, spinY,
} from './kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ---- Interactions shared by rooms -------------------------------------------
const money = (n) => { G.money += n; G.ui.toast(`+ ₹${n}`); G.sfx.cash && G.sfx.cash(); };
const flags = () => (G.save.flags || (G.save.flags = {}));
function pay(price, fn) { if (G.money < price) { G.ui.toast('Not enough rupees.'); return false; } G.money -= price; G.sfx.cash && G.sfx.cash(); fn(); return true; }
function heal(n) { const p = G.player; p.hp = Math.min(p.maxHp, p.hp + n); }
/** Old shop menus (src/game.js SHOPS) opened from inside the shop. */
function shopSpot(R, x, z, type, name, label) {
  R.spot(x, z, label || name, () => { if (G.shopMenu) G.shopMenu({ type, name }); else G.ui.toast('The shopkeeper is busy.'); });
}
const hasPick = () => !!(G.items && G.items.has && G.items.has('lockpick'));
/** A once-per-session loot container that needs a lockpick (or not). */
function crackSpot(R, x, z, label, reward, o = {}) {
  const key = R.id + '|' + label;
  R.spot(x, z, label, () => {
    if (R.state.looted[key]) { G.ui.toast('Empty.'); return; }
    if (o.pick && !hasPick()) { G.ui.toast('Locked. You need a lockpick.'); return; }
    R.state.looted[key] = true; if (o.crime) { G.crime(o.crime); if (R.onCrime) R.onCrime(); }
    reward();
  });
}
const OUTFITS = [
  ['Cotton kurta and dhoti', '#efe8d6', '#f1ede2'], ['Dock worker\'s vest', '#5a4a3a', '#5a5648'], ['Khaddar kurta', '#d9c49a', '#efe8d6'],
  ['Dark Bengali shirt', '#2f3a4a', '#e8e2d2'], ['Striped shirt and trousers', '#8aa0b0', '#3a3a3a'], ['Black sherwani', '#1f1f24', '#ece5d3'],
];
function wardrobe() {
  G.ui.menu('Almirah — clothes', () => OUTFITS.map(([label, top, bottom]) => ({ label, act: () => {
    if (G.chars && G.chars.setOutfit) G.chars.setOutfit(label);
    else if (G.player.ch && G.player.ch.c && G.chars) { G.player.ch.c.restyle(G.chars.look(['bengali', 'babu', 'muslim', 'lungiwala', 'marwari'][Math.floor(Math.random() * 5)])); } // [lead]
    else { const P = G.player.ch && G.player.ch.P; if (P && P.body) { P.body.material = paint(top, 0.9); if (P.legL) P.legL.material = P.legR.material = paint(bottom, 0.9); } }
    flags().outfit = label; G.ui.toast(`You change into: ${label}.`); G.ui.closeMenu();
  } })));
}
function stash() {
  if (G.items && G.items.openStash) { G.items.openStash('home'); return; }
  const s = G.save;
  G.ui.menu('Tin trunk — stash', () => [
    { label: `Put ₹10 away (stash: ₹${s.stash || 0})`, act: () => { if (G.money >= 10) { G.money -= 10; s.stash = (s.stash || 0) + 10; G.sfx.cash && G.sfx.cash(); } } },
    { label: 'Put all your money away', act: () => { s.stash = (s.stash || 0) + G.money; G.money = 0; G.sfx.cash && G.sfx.cash(); } },
    { label: 'Take everything out', act: () => { G.money += s.stash || 0; s.stash = 0; G.sfx.cash && G.sfx.cash(); } },
  ]);
}

// ---- Shared decor ---------------------------------------------------------
function calendar(R, side, u, y = 1.75, title = '1940') {
  poster(R, side, u, y, 0.42, 0.6, 'cal' + title, (c, w, h) => {
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
    const gr = c.createLinearGradient(0, 0, 0, h * 0.6); gr.addColorStop(0, '#d0583a'); gr.addColorStop(1, '#e8b048'); c.fillStyle = gr; c.fillRect(12, 12, w - 24, h * 0.58);
    c.fillStyle = '#2a4a8a'; c.beginPath(); c.ellipse(w / 2, h * 0.38, 40, 70, 0, 0, 7); c.fill();
    c.fillStyle = '#f0c040'; c.beginPath(); c.arc(w / 2, h * 0.2, 30, 0, 7); c.fill();
    c.fillStyle = '#7a1a1a'; c.font = 'bold 34px Georgia'; c.textAlign = 'center'; c.fillText(title, w / 2, h * 0.7);
    c.fillStyle = '#333'; c.font = '16px Georgia';
    for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) c.fillText(String(1 + r * 7 + k).slice(0, 2), 30 + k * 32, h * 0.77 + r * 20);
  });
}
function clothesLine(R, x0, x1, z, y = 2.55) {
  R.box((x0 + x1) / 2, y, z, Math.abs(x1 - x0), 0.008, 0.008, paint('#d8d0c0'), { cast: false });
  const r = rng(hash(R.id + 'line'));
  for (let x = Math.min(x0, x1) + 0.3; x < Math.max(x0, x1) - 0.3; x += r.range(0.45, 0.8)) {
    const w = r.range(0.3, 0.5), h = r.range(0.35, 0.6);
    R.box(x, y - h, z, w, h, 0.02, cloth(r.pick(['#c03a3a', '#e8e0c8', '#3a6a9a', '#d8a040', '#6a8a5a', '#e8d8e8'])), { cast: true });
  }
}
function matka(R, x, z) { R.sph(x, 0.28, z, 0.24, surf('clay_floor_001', '#b0603a', 0.8)); R.cyl(x, 0.48, z, 0.08, 0.1, 0.08, surf('clay_floor_001', '#a0502a', 0.8)); R.col(x - 0.24, z - 0.24, x + 0.24, z + 0.24, 0.5); }
function bench(R, x, z, w, ry = 0, color = '#6b4a30') { R.box(x, 0.42, z, w, 0.05, 0.36, wood(color), { ry, col: 0.47 }); for (const s of [-1, 1]) R.box(x + Math.cos(ry) * s * (w / 2 - 0.1), 0, z - Math.sin(ry) * s * (w / 2 - 0.1), 0.06, 0.42, 0.32, wood(color), { ry }); }
function stool(R, x, z, h = 0.45) { R.cyl(x, h - 0.04, z, 0.17, 0.17, 0.04, wood('#6b4a30')); for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; R.cyl(x + Math.sin(a) * 0.12, 0, z + Math.cos(a) * 0.12, 0.02, 0.02, h - 0.04, wood('#5a3a20')); } }
function roundTable(R, x, z, r = 0.45, top = '#3a2a1a', h = 0.74, felt = null) {
  R.cyl(x, h - 0.04, z, r, r, 0.04, felt ? paint(felt, 0.95) : wood(top), { seg: 24, col: h });
  if (felt) R.cyl(x, h - 0.045, z, r + 0.04, r + 0.04, 0.05, wood(top), { seg: 24 });
  R.cyl(x, 0, z, 0.05, 0.05, h - 0.04, wood(top)); R.cyl(x, 0, z, 0.22, 0.25, 0.04, wood(top));
}
function crateStack(R, x, z, n, ry = 0) {
  for (let i = 0; i < n; i++) R.model('crate', x + (i % 2) * 0.85 * Math.cos(ry), z - (i % 2) * 0.85 * Math.sin(ry), { y: Math.floor(i / 2) * 0.35, ry, col: i < 2 ? (Math.ceil(n / 2) * 0.35) : false });
}
function bigCrate(R, x, z, s = 1.2, ry = 0, label = '') {
  const m = picMat('crate|' + label, 128, 128, (c, w, h) => {
    c.fillStyle = '#9a7a50'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a5034'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, (i * h) / 4); c.lineTo(w, (i * h) / 4); c.lineWidth = 2; c.stroke(); }
    if (label) { c.fillStyle = '#2a2018'; c.font = 'bold 18px monospace'; c.textAlign = 'center'; c.fillText(label, w / 2, h / 2 + 6); }
  });
  R.box(x, 0, z, s, s * 0.8, s, m, { ry, col: true });
}
function tyres(R, x, z, n = 4) { for (let i = 0; i < n; i++) { const t = R.mesh(new THREE.TorusGeometry(0.33, 0.11, 8, 20), paint('#1a1a1a', 0.9), x, 0.11 + i * 0.22, z); t.rotation.x = Math.PI / 2; } R.col(x - 0.44, z - 0.44, x + 0.44, z + 0.44, n * 0.22); }
function pillar(R, x, z, h, color = '#efe8d8', r = 0.25) { R.cyl(x, 0, z, r, r, h, paint(color, 0.5), { seg: 18, col: h }); R.box(x, 0, z, r * 2.6, 0.25, r * 2.6, paint(color, 0.5)); R.box(x, h - 0.2, z, r * 2.6, 0.2, r * 2.6, paint(color, 0.5)); }
function chandelier(R, x, z, y, k = 14, rr = 0.6) {
  R.cyl(x, y - 0.3, z, 0.01, 0.01, 0.3, metal('#b08a3a', 0.3));
  const parts = [];
  for (const [r, yy] of [[rr, y - 0.55], [rr * 0.6, y - 0.4]]) { const t = new THREE.TorusGeometry(r, 0.015, 6, 28); t.rotateX(Math.PI / 2); t.translate(x, yy, z); parts.push(t); }
  R.add(new THREE.Mesh(mergeGeometries(parts), metal('#c8a040', 0.25)));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; R.sph(x + Math.sin(a) * rr, y - 0.5, z + Math.cos(a) * rr, 0.035, glow('#fff0c0', 3)); R.sph(x + Math.sin(a) * rr, y - 0.62, z + Math.cos(a) * rr, 0.03, glass('#e0f0ff', 0.6)); }
  return R.lamp(x, y - 0.45, z, { kind: 'none', k, color: '#ffe2b0' });
}
function piano(R, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; R.add(g);
  const add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const blk = paint('#0e0c0c', 0.15, 0.1);
  add(boxGeo(1.5, 1.25, 0.6), blk, 0, 0.75, 0);
  add(boxGeo(1.5, 0.06, 0.32), blk, 0, 0.72, 0.42);
  add(boxGeo(1.3, 0.02, 0.15), paint('#f4f0e0', 0.3), 0, 0.76, 0.48);
  for (let i = 0; i < 18; i++) add(boxGeo(0.025, 0.02, 0.09), blk, -0.6 + i * 0.07, 0.775, 0.45);
  for (const sx of [-0.68, 0.68]) add(boxGeo(0.07, 0.7, 0.07), blk, sx, 0.35, 0.5);
  add(boxGeo(0.7, 0.05, 0.35), blk, 0, 0.48, 1.0);
  R.colBox(x, z + 0.3, 1.5, 1.2, ry, 1.3);
}
function drums(R, x, z) {
  R.cyl(x, 0.1, z, 0.28, 0.28, 0.38, paint('#8a1a1a', 0.3), { rz: Math.PI / 2, col: 0.5 });
  R.cyl(x + 0.45, 0.5, z + 0.2, 0.18, 0.18, 0.16, paint('#e8e0d0', 0.5));
  R.cyl(x - 0.4, 0, z + 0.25, 0.02, 0.02, 0.95, metal('#888'));
  R.cyl(x - 0.4, 0.95, z + 0.25, 0.25, 0.25, 0.01, metal('#c8a040', 0.2));
}
function bass(R, x, z) {
  const b = R.sph(x, 0.6, z, 0.36, wood('#7a3a1a'), 0.8, 1.6, 0.4); b.rotation.z = 0.2;
  R.box(x + 0.1, 1.1, z, 0.06, 0.9, 0.04, paint('#111'), { rz: 0.2 });
}
function micStand(R, x, z) { R.cyl(x, 0, z, 0.12, 0.14, 0.03, metal('#222')); R.cyl(x, 0.03, z, 0.012, 0.012, 1.45, metal('#aaa', 0.2)); R.sph(x, 1.52, z, 0.05, metal('#bbb', 0.2), 1, 1.3, 1); }
function hookah(R, x, z) { R.sph(x, 0.18, z, 0.16, metal('#b08a3a', 0.25)); R.cyl(x, 0.3, z, 0.02, 0.03, 0.45, metal('#b08a3a', 0.25)); R.cyl(x, 0.75, z, 0.06, 0.04, 0.08, surf('clay_floor_001', '#7a3a2a')); const p = R.mesh(new THREE.TorusGeometry(0.3, 0.012, 6, 16, 2.4), paint('#5a2a1a'), x + 0.2, 0.4, z); p.rotation.y = 0.5; }
function punkah(R, x, z, w) { const g = new THREE.Group(); g.position.set(x, R.h - 0.05, z); R.add(g); const b = new THREE.Mesh(boxGeo(w, 0.08, 0.08), wood('#5a3a20')); b.position.y = -0.7; g.add(b); const c = new THREE.Mesh(boxGeo(w, 0.5, 0.01), cloth('#e8dcc0')); c.position.y = -0.98; g.add(c); for (const s of [-1, 1]) { const r = new THREE.Mesh(cylGeo(0.004, 0.004, 0.7, 4), paint('#444')); r.position.set(s * w * 0.4, -0.35, 0); g.add(r); } g.userData.swing = 0.35; R.spin.push(g); }
function sewingMachine(R, x, z, ry = 0) {
  table(R, x, z, 0.9, 0.5, ry, '#4a3020');
  const g = new THREE.Group(); g.position.set(x, 0.76, z); g.rotation.y = ry; R.add(g);
  const blk = paint('#0e0e0e', 0.25, 0.3), gold = paint('#c8a040', 0.3, 0.6);
  const add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = true; g.add(m); return m; };
  add(boxGeo(0.4, 0.04, 0.18), blk, 0, 0.02, 0); add(boxGeo(0.07, 0.22, 0.1), blk, 0.15, 0.13, 0); add(boxGeo(0.36, 0.07, 0.09), blk, 0.0, 0.25, 0); add(boxGeo(0.05, 0.14, 0.05), blk, -0.16, 0.17, 0);
  const wh = add(cylGeo(0.07, 0.07, 0.02, 16), gold, 0.2, 0.18, 0); wh.rotation.z = Math.PI / 2;
  add(boxGeo(0.2, 0.003, 0.1), gold, 0, 0.27, 0.046);
}
function mannequin(R, x, z, color) { R.cyl(x, 0, z, 0.15, 0.18, 0.04, wood('#3a2418')); R.cyl(x, 0.04, z, 0.02, 0.02, 0.9, wood('#3a2418')); const t = R.sph(x, 1.2, z, 0.2, cloth(color), 1, 1.6, 0.7); t.castShadow = true; R.sph(x, 1.58, z, 0.06, wood('#3a2418')); R.col(x - 0.25, z - 0.25, x + 0.25, z + 0.25, 1.6); }
function mirror(R, side, u, y, w, h) { const g = R.wallGroup(side, u); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paint('#b8c4c8', 0.04, 1)); m.position.set(0, y, 0.025); g.add(m); const f = new THREE.Mesh(boxGeo(w + 0.08, h + 0.08, 0.03), paint('#c8a040', 0.35, 0.6)); f.position.set(0, y, 0.01); g.add(f); }
function scale(R, x, y, z) { R.cyl(x, y, z, 0.01, 0.01, 0.4, metal('#b08a3a', 0.3)); R.box(x, y + 0.4, z, 0.5, 0.015, 0.015, metal('#b08a3a', 0.3)); for (const s of [-1, 1]) R.cyl(x + s * 0.24, y + 0.18, z, 0.09, 0.07, 0.02, metal('#b08a3a', 0.3)); }
function idol(R, x, z, y = 0.8) { // a dark stone goddess with garlands under a red canopy
  R.box(x, y, z, 0.5, 0.95, 0.3, paint('#141414', 0.35));
  R.sph(x, y + 1.1, z, 0.16, paint('#141414', 0.3));
  R.box(x, y + 1.27, z, 0.34, 0.14, 0.2, paint('#d4a030', 0.3, 0.6));
  for (let i = 0; i < 14; i++) { const a = (i / 13) * Math.PI; R.sph(x + Math.cos(a) * 0.24, y + 0.95 - Math.sin(a) * 0.35, z + 0.17, 0.035, paint(i % 2 ? '#f09020' : '#e85a10', 0.9)); }
  R.box(x, y + 0.2, z + 0.16, 0.5, 0.3, 0.02, cloth('#c8202a'));
}
function filmPoster(R, side, u, title, sub, c1, c2) {
  poster(R, side, u, 1.8, 0.9, 1.3, 'film|' + title, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(w * 0.35, h * 0.45, 48, 70, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(w * 0.66, h * 0.42, 44, 66, 0, 0, 7); c.fill();
    c.fillStyle = '#ffe9b0'; c.font = 'bold 38px Georgia'; c.textAlign = 'center'; c.fillText(title, w / 2, h * 0.78);
    c.font = '16px Georgia'; c.fillText(sub, w / 2, h * 0.86); c.fillText('NOW SHOWING', w / 2, h * 0.08);
  }, '#c8a040');
}
function scroll(R, side, u, seed) {
  poster(R, side, u, 1.7, 0.42, 1.1, 'scroll' + seed, (c, w, h) => {
    c.fillStyle = '#ece2c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a1a1a'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14);
    const r = rng(seed); c.strokeStyle = '#141414'; c.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const cy = 70 + k * ((h - 120) / 3.5); for (let s = 0; s < 6; s++) { c.lineWidth = r.range(5, 12); c.beginPath(); const x0 = w / 2 + r.range(-40, 40), y0 = cy + r.range(-25, 25); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + r.range(-30, 30), y0 + r.range(-30, 30), x0 + r.range(-40, 40), y0 + r.range(-20, 30)); c.stroke(); } }
    c.fillStyle = '#c0281a'; c.fillRect(w * 0.62, h - 70, 30, 30);
  }, '#3a1a10');
}
function wantedBoard(R, side, u) {
  poster(R, side, u, 1.6, 1.2, 0.8, 'wanted', (c, w, h) => {
    c.fillStyle = '#7a5a3a'; c.fillRect(0, 0, w, h);
    const r = rng(7);
    for (let i = 0; i < 5; i++) { const x = 15 + i * 48, y = 20 + (i % 2) * 40; c.fillStyle = '#e8dfc8'; c.fillRect(x, y, 42, 58); c.fillStyle = '#333'; c.beginPath(); c.arc(x + 21, y + 24, 11, 0, 7); c.fill(); c.fillRect(x + 8, y + 36, 26, 14); c.font = 'bold 8px Georgia'; c.fillText('WANTED', x + 6, y + 10); }
    c.fillStyle = '#efe6cf'; c.fillRect(20, h - 52, 210, 40); c.fillStyle = '#222'; c.font = 'bold 12px Georgia'; c.fillText('NOTICE: CURFEW AFTER 10 P.M.', 26, h - 28);
    void r;
  }, '#3a2618');
}

// ---- Builders -------------------------------------------------------------
export const BUILD = {
  // Arjun's kholi: the safehouse.
  home(R) {
    R.shell({ w: 6, d: 5, h: 3.1, floor: ['terracotta_floor_tiles', '#c89080', 1.2], wall: ['worn_plaster_wall', '#a9c8bd', 2.5], dado: '#4c6c62', beams: true, ceil: '#b8ae9a', doorX: 1.0 });
    R.window('n', 1.4, { w: 1.0, h: 1.3, y: 1.0 }); R.window('w', 1.2, { w: 0.9, h: 1.2, y: 1.1, light: false });
    R.ambient('#d8d0c0', '#5a4030', 0.45);
    charpai(R, -2.45, -0.6, 0, '#b8a4c8');
    almirah(R, -0.4, -2.22, 0);
    kitchen(R, 2.7, -0.9, -Math.PI / 2);
    shrine(R, 'e', -1.0, 1.25);
    trunk(R, -2.4, 1.75, Math.PI / 2, '#2f4a3a');
    rug(R, 0.2, 0.1, 1.6, 1.0, ['#7a2a22', '#d8b050', '#2a4a5a']);
    matka(R, 2.65, 2.1);
    stool(R, 0.9, -0.6);
    clothesLine(R, -2.6, 0.6, 1.2);
    calendar(R, 'n', -1.9, 1.8, '1940');
    poster(R, 'w', -1.0, 1.85, 0.32, 0.42, 'photo-ma', (c, w, h) => { c.fillStyle = '#d8cfb8'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a5a48'; c.beginPath(); c.arc(w / 2, h * 0.38, 46, 0, 7); c.fill(); c.fillRect(w * 0.25, h * 0.55, w * 0.5, h * 0.4); }, '#2a1a10');
    R.lamp(-1.2, 1.95, -2.38, { kind: 'lantern', k: 5, shadow: true });
    R.box(-1.2, 2.1, -2.45, 0.03, 0.03, 0.12, metal('#1a1a1a')); R.box(2.95, 1.86, -0.3, 0.12, 0.03, 0.03, metal('#1a1a1a'));
    R.lamp(2.82, 1.7, -0.3, { kind: 'lantern', k: 2.5 });
    R.spot(-2.45, -0.4, 'sleep / save', () => { if (G.shopMenu) G.shopMenu({ type: 'safe', name: "Arjun's kholi" }); }, { r: 1.5 });
    R.spot(-0.4, -1.6, 'almirah (change clothes)', wardrobe, { r: 1.1 });
    R.spot(-2.0, 1.75, 'tin trunk (stash)', stash, { r: 1.1 });
    R.spot(2.3, -0.9, 'kitchen (eat dal-bhat)', () => { heal(40); G.ui.toast('Ma\'s dal-bhat. You feel better.'); }, { r: 1.1 });
  },
  // Imran's garage.
  garage(R) {
    R.shell({ w: 12, d: 9, h: 4.6, floor: ['clay_floor_001', '#8a8680', 2.5], wall: ['rusty_corrugated_iron', '#a8a098', 2], ceilTex: 'rusty_corrugated_iron', ceil: '#8a8078', beams: 1.6, doorX: -3.5, doorColor: '#5a6a5a' });
    R.window('e', 0, { w: 1.6, h: 1.0, y: 2.2, shutters: false });
    R.ambient('#c8c4b8', '#3a3430', 0.5);
    table(R, 0, -4.05, 3.2, 0.8, 0, '#4a3624', 0.9);
    for (let i = 0; i < 7; i++) R.box(-1.3 + i * 0.4, 0.9, -4.1, 0.12, 0.08 + (i % 3) * 0.04, 0.3, metal(['#7a7a7a', '#5a3a2a', '#9a8a5a'][i % 3], 0.4));
    R.box(1.3, 0.9, -4.0, 0.2, 0.22, 0.15, metal('#3a4a5a', 0.5));
    // Imran's taxi with its bonnet up
    const car = new THREE.Group(); car.position.set(1.0, 0, 0.2); car.rotation.y = 0.15; R.add(car);
    const blk = paint('#151617', 0.25, 0.4), add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; car.add(m); return m; };
    add(boxGeo(1.7, 0.55, 4.1), blk, 0, 0.62, 0); add(boxGeo(1.5, 0.6, 2.0), blk, 0, 1.18, 0.35);
    add(boxGeo(1.4, 0.45, 0.04), glass('#a0b8c0', 0.5), 0, 1.2, -0.66); add(boxGeo(0.02, 0.4, 1.6), glass('#a0b8c0', 0.5), 0.76, 1.2, 0.35); add(boxGeo(0.02, 0.4, 1.6), glass('#a0b8c0', 0.5), -0.76, 1.2, 0.35);
    add(boxGeo(1.2, 0.03, 1.2), blk, 0, 1.25, -1.5).rotation.x = -0.9;
    add(boxGeo(1.0, 0.35, 0.9), metal('#5a5048', 0.6), 0, 0.85, -1.35);
    add(boxGeo(1.7, 0.12, 0.3), metal('#c8c8c0', 0.2), 0, 0.42, -2.1); add(boxGeo(0.5, 0.18, 0.25), paint('#e8c040', 0.4), 0, 1.53, 0.35);
    for (const sx of [-0.85, 0.85]) for (const sz of [-1.3, 1.3]) { const w = add(cylGeo(0.33, 0.33, 0.2, 16), paint('#111', 0.9), sx, 0.33, sz); w.rotation.z = Math.PI / 2; }
    for (const sx of [-0.55, 0.55]) add(sphGeo(0.11), glow('#fff4d0', 0.4), sx, 0.8, -2.08);
    R.colBox(1.0, 0.2, 1.9, 4.2, 0.15, 1.5);
    R.model('barrel', 5.3, -3.7, { col: true }); R.model('barrel', 4.7, -3.9, { col: true }); R.model('barrel', 5.2, -3.1, { col: true, ry: 1 });
    tyres(R, -5.2, -3.6, 4); tyres(R, -4.3, -3.8, 2);
    crateStack(R, 4.6, 3.2, 4, Math.PI / 2);
    shelf(R, 'w', 1.0, { w: 2.4, h: 2.2, items: 'boxes' });
    textSign(R, 'n', 3.6, 2.6, 1.6, 0.6, 'MOTOR SPIRIT\nOILS & GREASE', '#8a1a1a', '#f0e0b0', 'bold 46px Georgia');
    calendar(R, 'e', 2.6, 1.8, 'GARAGE');
    R.lamp(0, 4.5, -2.6, { kind: 'bulb', cord: 1.2, k: 16, shadow: true, shade: '#3a4a3a' });
    R.lamp(-3.5, 4.5, 2.0, { kind: 'bulb', cord: 1.2, k: 10 });
    R.lootAt(0.8, -3.6, { type: 'money', n: 12 });
    R.lootAt(-5.0, -2.6, { type: 'health', n: 30 });
    R.npcs = [{ kind: 'imran', x: 0.3, z: -2.6, face: { x: 1, z: -1 } }];
  },
  // Bhola Da's godown office by the river.
  bhola_godown(R) {
    R.shell({ w: 11, d: 8, h: 4.2, floor: ['clay_floor_001', '#9a8a70', 2.5], wall: ['red_brick', '#c8b0a0', 2.2], beams: true, doorX: 3.5, doorColor: '#3a3020' });
    R.window('w', -1, { w: 1.2, h: 1.0, y: 2.2 });
    R.ambient('#d0c0a0', '#3a2a1a', 0.4);
    sacks(R, -3.6, -3.2, 9); sacks(R, -3.6, -1.9, 6); sacks(R, 3.5, -3.3, 9, 0, '#c8aa78');
    crateStack(R, 4.6, 1.2, 4, Math.PI / 2);
    table(R, 0.2, -1.0, 1.6, 0.8, 0, '#4a3020');
    R.model('chair', 0.2, -1.75, { col: 0.5 });
    ledgers(R, -0.3, 0.76, -1.0, 4); ledgers(R, 0.5, 0.76, -0.9, 2, 0.4);
    R.lamp(0.6, 0.95, -1.1, { kind: 'lantern', k: 4, shadow: true });
    safe(R, -1.3, -3.6, 0);
    charpai(R, -4.8, 2.2, 0, '#8a7a6a');
    calendar(R, 'n', 1.4, 1.9, 'BHOLA & CO.');
    textSign(R, 'e', 0.8, 2.2, 1.8, 0.5, 'NO CREDIT TODAY', '#e8dcc0', '#7a1a1a', 'bold 56px Georgia');
    R.lamp(-1.8, 4.1, 1.0, { kind: 'bulb', cord: 1.0, k: 9 });
    crackSpot(R, -1.3, -2.9, "Bhola Da's safe", () => money(60), { pick: true, crime: 1 });
    R.npcs = [{ kind: 'bala', x: 0.2, z: -1.95, face: { x: 0.2, z: 2 } }, { kind: 'worker', x: -2.2, z: -2.4, face: { x: 0, z: 0 } }, { kind: 'worker', x: 2.8, z: 1.6, face: { x: 0, z: 0 } }];
  },
  // Mira's press in a College Street basement.
  college_st_press(R) {
    R.shell({ w: 9, d: 7, h: 2.7, floor: ['clay_floor_001', '#7a7060', 2], wall: ['red_brick', '#a89080', 2], beams: 0.6, ceil: '#6a5a4a', doorX: -3.2, doorLabel: 'climb up to the street' });
    R.window('n', 2.6, { w: 0.9, h: 0.35, y: 2.15, shutters: false, sunK: 25 });
    R.ambient('#c0b0a0', '#2a2018', 0.35);
    // steps up to the street door
    for (let i = 0; i < 4; i++) R.box(-1.9, 0, 2.2 + i * 0.3 - 0.9, 0.9, 0.18 * (4 - i), 0.3, wood('#5a4030'));
    // the printing press: iron frame, platen, ink disc and a big flywheel
    const px = -0.6, pz = -1.4, iron = metal('#1e2220', 0.45);
    R.box(px, 0, pz, 1.4, 0.2, 1.0, iron, { col: 1.6 });
    for (const s of [-0.55, 0.55]) R.box(px + s, 0.2, pz, 0.14, 1.4, 0.3, iron);
    R.box(px, 1.6, pz, 1.25, 0.18, 0.4, iron); R.box(px, 0.95, pz + 0.25, 0.9, 0.7, 0.12, iron, { rx: 0.25 });
    R.box(px, 0.75, pz - 0.2, 0.8, 0.05, 0.6, metal('#3a3a3a', 0.3));
    const disc = R.cyl(px, 1.45, pz - 0.55, 0.3, 0.3, 0.03, metal('#151515', 0.2), { seg: 24 }); disc.rotation.x = 0.6;
    const wheel = R.mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 28), iron, px + 0.85, 0.9, pz); wheel.rotation.y = Math.PI / 2;
    const hub = R.cyl(px + 0.85, 0.9, pz, 0.06, 0.06, 0.2, iron); hub.rotation.z = Math.PI / 2; hub.position.y = 0.9;
    wheel.userData.spinZ = 2.5; R.spin.push(wheel);
    // type cases, paper stacks, the drying line of bulletins
    shelf(R, 'e', -0.5, { w: 2.4, h: 1.8, items: 'boxes', levels: 6 });
    for (let i = 0; i < 4; i++) R.box(2.2 + (i % 2) * 0.55, 0, -2.9 + Math.floor(i / 2) * 0.6, 0.5, 0.3 + i * 0.12, 0.38, paint('#e8e2d0', 0.95), { col: true });
    const bull = picMat('bulletin', 128, 180, (c, w, h) => { c.fillStyle = '#ece6d4'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1a'; c.font = 'bold 18px Georgia'; c.textAlign = 'center'; c.fillText('SWARAJ', w / 2, 26); c.fillText('BULLETIN', w / 2, 46); c.fillRect(10, 54, w - 20, 3); for (let i = 0; i < 14; i++) c.fillRect(12, 66 + i * 8, w - 24 - (i % 3) * 14, 4); });
    R.box(0.5, 2.15, 1.0, 6.8, 0.008, 0.008, paint('#c8c0b0'), { cast: false });
    for (let i = 0; i < 12; i++) { const m = R.mesh(new THREE.PlaneGeometry(0.28, 0.4), bull, -2.6 + i * 0.5, 1.92, 1.0, 0); m.material.side = THREE.DoubleSide; }
    table(R, 2.2, 1.6, 1.4, 0.7, 0, '#5a4030');
    R.lamp(2.0, 0.95, 1.6, { kind: 'lantern', k: 3 });
    R.lamp(-0.6, 2.65, -0.4, { kind: 'bulb', cord: 0.3, k: 7, shadow: true });
    R.spot(2.2, 1.0, 'take a bundle of bulletins', () => { if (flags().bulletins) { G.ui.toast('Mira: "One bundle at a time, Arjun."'); return; } flags().bulletins = true; G.ui.toast('You take a bundle of banned bulletins. Deliver them before the patrols see you.'); });
    R.npcs = [{ kind: 'meera', x: 1.0, z: -2.6, face: { x: 2, z: -3 } }, { kind: 'civ_m', x: 0.4, z: -1.4, face: { x: -0.6, z: -1.4 } }];
  },
  // Lin Mei's gambling den in Tiretta Bazaar.
  tiretta_den(R) {
    R.shell({ w: 12, d: 10, h: 3.4, floor: ['old_wood_floor', '#7a5848', 2], wall: ['worn_plaster_wall', '#9a3426', 2.5], dado: '#2a1612', beams: 0.9, doorX: 4.0, doorColor: '#5a1a12' });
    R.ambient('#ffc8a8', '#3a1a14', 0.6);
    const tables = [[-2.6, -1.2], [2.0, -1.6], [-1.0, 2.2]];
    tables.forEach(([x, z], i) => {
      roundTable(R, x, z, 0.75, '#3a1a10', 0.78, '#2f7a48');
      const r = rng(i + 3);
      for (let k = 0; k < 14; k++) R.box(x + r.range(-0.5, 0.5), 0.78, z + r.range(-0.5, 0.5), 0.05, 0.03, 0.035, paint('#efe8d8', 0.4), { ry: r.range(0, 3), cast: false });
      for (let k = 0; k < 6; k++) R.cyl(x + r.range(-0.4, 0.4), 0.78, z + r.range(-0.4, 0.4), 0.025, 0.025, 0.012 * r.int(1, 5), paint(r.pick(['#c8a040', '#c02a2a', '#e8e0d0']), 0.4), { cast: false });
      for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.4; R.model('carm', x + Math.sin(a) * 1.15, z + Math.cos(a) * 1.15, { ry: a + Math.PI, col: 0.6, shrink: 0.15 }); }
      R.lamp(x, 3.35, z, { kind: 'bulb', cord: 1.1, k: 14, shade: '#1f4a2a', shadow: i === 0 });
    });
    // Lin Mei's corner: tea table, armchairs, screens
    R.model('ctable', 4.2, -3.6, { col: true }); R.model('carm', 4.2, -4.3, { col: 0.6 }); R.model('carm', 3.3, -3.4, { ry: Math.PI / 2, col: 0.6 });
    R.model('screen', 2.6, -4.2, { ry: 0.3 }); R.model('screen', 5.3, -2.3, { ry: -Math.PI / 2 });
    R.model('diya', 4.2, -3.6, { y: 0.5 });
    // bar
    counter(R, -4.6, -3.2, 2.4, Math.PI / 2, '#3a1a10', '#4a2418');
    shelf(R, 'w', 3.2, { w: 2.2, h: 2.0, items: 'bottles' });
    for (const [s, u, seed] of [['n', -3.0, 11], ['n', -0.6, 12], ['e', 1.0, 13], ['e', 3.0, 14]]) scroll(R, s, u, seed);
    textSign(R, 'n', 1.6, 2.5, 1.4, 0.5, 'FAN-TAN  ·  MAHJONG', '#1a0a08', '#e8b848', 'bold 44px Georgia', '#c8a040');
    for (const [x, z] of [[-4.5, 3.5], [4.8, 1.2], [0.3, -4.2], [-4.6, -0.6], [2.2, 2.8]]) R.lamp(x, 3.35, z, { kind: 'paper', cord: 0.5, k: 4, color: '#ff6a3a' });
    R.lamp(-4.6, 2.2, -3.2, { kind: 'bulb', cord: 0.4, k: 3, shade: '#5a1a12' });
    R.spot(-2.6, -0.2, 'play fan-tan (₹5)', () => pay(5, () => { if (Math.random() < 0.45) { money(12); G.ui.toast('The beans fall your way. Lin Mei smiles.'); } else G.ui.toast('The croupier sweeps your coins away.'); }), { r: 1.2 });
    R.spot(-4.0, -3.2, 'drink at the bar (₹2)', () => pay(2, () => { heal(15); G.ui.toast('Rice wine. It burns.'); }), { r: 1.2 });
    R.npcs = [
      { kind: 'civ_f', x: 4.2, z: -4.3, face: { x: 4.2, z: 0 }, name: 'Lin Mei' },
      ...tables.flatMap(([x, z], i) => [0, 1].map((k) => { const a = (k / 2) * Math.PI * 2 + 1.2 + i; return { kind: i === 2 && k ? 'sahib' : 'civ_m', x: x + Math.sin(a) * 1.0, z: z + Math.cos(a) * 1.0, face: { x, z } }; })),
      { kind: 'guard', x: 3.2, z: 3.8, face: { x: 0, z: 0 } }, { kind: 'civ_m', x: -4.0, z: -3.2, face: { x: -3, z: -3.2 } },
    ];
    R.lootAt(5.0, 3.6, { type: 'money', n: 8 });
  },
  // The Seth's gaddi in Burrabazar.
  seth_gaddi(R) {
    R.shell({ w: 9, d: 7, h: 3.6, floor: ['marble_tiles', '#e8e0d0', 1.2], wall: ['worn_plaster_wall', '#e8dcc0', 3], dado: '#7a1c2a', beams: true, doorX: 3.0 });
    R.window('w', -1.0, { w: 1.1, h: 1.6, y: 0.8 }); R.window('n', 3.0, { w: 1.0, h: 1.4, y: 1.0, light: false });
    R.ambient('#e8e0c8', '#5a4030', 0.45);
    gaddi(R, -1.0, -2.2, 5.6, 2.4);
    boxDesk(R, -2.2, -1.6); boxDesk(R, 0.2, -1.6);
    ledgers(R, -2.2, 0.5, -1.62, 3); ledgers(R, 0.2, 0.5, -1.62, 5);
    ledgers(R, -3.6, 0.14, -3.0, 6); ledgers(R, -3.2, 0.14, -3.1, 4);
    safe(R, 3.6, -2.9, -0.3);
    scale(R, 1.6, 0.14, -2.0);
    sacks(R, 3.2, 1.8, 3, Math.PI / 2, '#d0b080');
    calendar(R, 'n', -1.0, 2.2, 'SHUBH LABH');
    poster(R, 'n', 1.0, 2.2, 0.5, 0.36, 'swastik', (c, w, h) => { c.fillStyle = '#f0e0b0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c02a1a'; c.font = 'bold 56px Georgia'; c.textAlign = 'center'; c.fillText('शुभ लाभ', w / 2, h * 0.62); }, '#c8a040');
    R.model('diya', -4.0, -3.1, { y: 0.14 });
    R.fan(-0.5, -0.5);
    R.lamp(-1.0, 3.55, 0.6, { kind: 'bulb', cord: 0.9, k: 12, shadow: true, shade: '#e8e0c8' });
    crackSpot(R, 3.4, -2.2, "the Seth's iron safe", () => { money(200); flags().seth_safe = true; G.ui.toast('Bundles of notes and a loan book with half of Burrabazar in it.'); }, { pick: true, crime: 2 });
    R.spot(-0.9, -1.0, 'take the Seth\'s ledger', () => { if (flags().seth_ledger) { G.ui.toast('You already have it.'); return; } flags().seth_ledger = true; if (G.items && G.items.add) G.items.add('ledger'); G.ui.toast('You slip the red ledger under your kurta.'); }, { r: 1.2 });
    R.npcs = [{ kind: 'munim', x: -2.2, z: -2.6, face: { x: -2.2, z: 0 } }, { kind: 'guard', x: 2.0, z: 2.4, face: { x: 0, z: 0 } }];
  },
  // The Seth's mansion hall.
  seth_mansion(R) {
    R.shell({ w: 16, d: 12, h: 5.2, floor: ['marble_tiles', '#f0ece4', 1.6], wall: ['worn_plaster_wall', '#efe4cc', 3.5], dado: '#8a6a4a', dadoH: 0.9, ceil: '#f4efe4', doorX: 0, doorColor: '#3a2418' });
    for (const u of [-3, 3]) R.window('w', u, { w: 1.4, h: 2.6, y: 0.9, light: u === -3, shutter: '#4a6a4a' });
    for (const u of [-3, 3]) R.window('e', u, { w: 1.4, h: 2.6, y: 0.9, light: false, shutter: '#4a6a4a' });
    R.ambient('#f0e8d8', '#6a5040', 0.55);
    for (const x of [-4, 4]) for (const z of [-2.5, 2.5]) pillar(R, x, z, 5.2);
    rug(R, 0, 0, 6, 4, ['#6a1a22', '#c8a040', '#1a2a4a', '#e8d8b0']);
    R.model('sofa', 0, -1.6, { col: true }); R.model('sofa', 0, 1.6, { ry: Math.PI, col: true });
    R.model('armchair', -2.2, 0, { ry: Math.PI / 2, col: true }); R.model('armchair', 2.2, 0, { ry: -Math.PI / 2, col: true });
    roundTable(R, 0, 0, 0.5, '#3a2014', 0.5);
    R.model('cabinet', -6.5, -5.4, { col: true }); R.model('cabinet', 6.5, -5.4, { col: true });
    // staircase up to a landing on the north wall
    for (let i = 0; i < 10; i++) R.box(0, 0, -3.6 - i * 0.24, 2.6, 0.18 * (i + 1), 0.24, surf('marble_tiles', '#e8e0d4', 0.4), { col: i < 3 ? 0.18 * (i + 1) : 2.5 });
    R.box(0, 1.8, -5.6, 4.4, 0.12, 0.8, wood('#3a2014'));
    for (const s of [-1.35, 1.35]) R.box(s, 0, -4.7, 0.06, 2.6, 2.4, wood('#3a2014'), { rx: 0.62 });
    for (const [s, u, k] of [['n', -5, 'p1'], ['n', 5, 'p2']]) poster(R, s, u, 3.0, 1.1, 1.4, 'portrait' + k, (c, w, h) => { c.fillStyle = '#3a2a1a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c89a70'; c.beginPath(); c.arc(w / 2, h * 0.38, 46, 0, 7); c.fill(); c.fillStyle = '#e8e0d0'; c.fillRect(w * 0.22, h * 0.55, w * 0.56, h * 0.45); c.fillStyle = '#8a1c2a'; c.fillRect(w * 0.32, h * 0.18, w * 0.36, 30); }, '#c8a040');
    for (const [x, z] of [[-7.2, 5.2], [7.2, 5.2], [-7.2, -1], [7.2, -1]]) { R.cyl(x, 0, z, 0.25, 0.2, 0.5, surf('terracotta_floor_tiles', '#a05030')); R.sph(x, 0.95, z, 0.45, paint('#3a5a2a', 0.8), 1, 1.1, 1); R.col(x - 0.3, z - 0.3, x + 0.3, z + 0.3, 1); }
    const c = chandelier(R, 0, 0, 5.2, 30, 0.8); c.castShadow = true; c.shadow.mapSize.set(512, 512); c.shadow.bias = -0.003; c.shadow.camera.far = 14;
    for (const [x, z] of [[-6, 3], [6, 3]]) R.lamp(x, 2.4, z, { kind: 'none', k: 4, color: '#ffd8a0' });
    R.fan(-4, 0); R.fan(4, 0);
    safe(R, 7.3, -4.5, -Math.PI / 2);
    crackSpot(R, 6.7, -4.5, 'the mansion strongbox', () => { money(350); G.ui.toast('Gold sovereigns and a bundle of army requisition forms.'); flags().mansion_safe = true; }, { pick: true, crime: 3 });
    R.lootAt(-2.2, 0.9, { type: 'money', n: 25 });
    R.npcs = [{ kind: 'guard', x: -3, z: 4, face: { x: 0, z: 0 }, guard: true }, { kind: 'guard', x: 3, z: -3.4, face: { x: 0, z: 0 }, guard: true }];
  },
  // Chai shop / dhaba (also the Coffee House).
  chai(R, v = {}) {
    const big = !!v.coffee, w = big ? 12 : 8, d = big ? 9 : 6;
    R.shell({ w, d, h: big ? 4.4 : 3.2, floor: ['terracotta_floor_tiles', big ? '#c8b8a0' : '#b88070', 1.2], wall: ['worn_plaster_wall', big ? '#e0d8c0' : '#d8c8a0', 2.5], dado: big ? '#3a5a4a' : '#6a4a2a', beams: !big, doorX: big ? 3.5 : 2.4 });
    R.window('n', big ? -3 : -2.2, { w: 1.3, h: 1.5, y: 0.9 }); R.window('w', 0, { w: 1.1, h: 1.4, y: 0.9, light: false });
    R.ambient('#e8d8c0', '#4a3020', 0.5);
    counter(R, w / 2 - 1.2, -d / 2 + 1.6, 2.2, Math.PI / 2);
    const cx = w / 2 - 0.5, cz = -d / 2 + 1.0;
    R.box(cx, 0, cz, 0.6, 0.8, 0.6, surf('clay_floor_001', '#a06a48', 1), { col: true }); R.cyl(cx, 0.8, cz, 0.18, 0.18, 0.02, glow('#ff5a1a', 1.2));
    R.model('pot', cx, cz, { y: 0.82 });
    for (let i = 0; i < 12; i++) R.cyl(w / 2 - 1.2 + ((i % 4) - 1.5) * 0.09, 1.0 + Math.floor(i / 4) * 0.075, -d / 2 + 2.3, 0.04, 0.03, 0.07, surf('clay_floor_001', '#b05a3a', 0.9));
    for (let i = 0; i < 3; i++) R.cyl(w / 2 - 1.2, 1.0, -d / 2 + 0.9 + i * 0.25, 0.08, 0.08, 0.24, glass('#d8e0d0', 0.5));
    shelf(R, 'e', 1.0, { w: 1.6, h: 2.0, items: 'mixed' });
    const r = rng(hash(R.id));
    const spots = big ? [[-4, -2.5], [-1, -2.5], [-4, 0.5], [-1, 0.5], [2, 1.5], [-4, 3], [-1, 3]] : [[-2.4, -1.3], [-0.2, -1.3], [-2.4, 1.0], [-0.2, 1.3]];
    for (const [x, z] of spots) tableSet(R, x, z, r() < 0.5 ? 0 : Math.PI / 2, 2, '#5a3a24');
    bench(R, -w / 2 + 0.3, 0, 2.4, Math.PI / 2);
    const paper = picMat('newspaper', 256, 180, (c, W, H) => { c.fillStyle = '#e8e2d0'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; c.font = 'bold 22px Georgia'; c.fillText('THE CALCUTTA DAILY', 12, 28); c.font = 'bold 15px Georgia'; c.fillText('WAR IN EUROPE: RICE PRICES CLIMB', 12, 56); for (let i = 0; i < 12; i++) c.fillRect(12 + (i % 2) * 120, 70 + Math.floor(i / 2) * 16, 108, 5); });
    const np = R.mesh(new THREE.PlaneGeometry(0.42, 0.3), paper, spots[0][0] + 0.15, 0.765, spots[0][1], 0, false); np.rotation.x = -Math.PI / 2;
    textSign(R, 'n', big ? 2.5 : 0.8, 2.3, 1.6, 0.55, v.sign || 'CHAI  ·  ¼ ANNA', '#1a3a2a', '#f0e0a0', 'bold 50px Georgia');
    calendar(R, 'e', -1.6, 1.9, 'CHAI');
    if (big) { R.fan(-2.5, -1); R.fan(1.5, 1.5); } else R.fan(-1.2, 0);
    R.lamp(-1.2, R.h - 0.05, -0.2, { kind: 'bulb', cord: 0.8, k: big ? 14 : 9, shadow: true });
    R.lamp(w / 2 - 1.2, R.h - 0.05, -d / 2 + 1.6, { kind: 'bulb', cord: 0.6, k: 6 });
    shopSpot(R, w / 2 - 2.0, -d / 2 + 1.6, 'dhaba', v.name || 'Chai shop', `order at the counter — ${v.name || 'chai'}`);
    R.npcs = [{ kind: 'civ_m', x: w / 2 - 0.6, z: -d / 2 + 1.7, face: { x: 0, z: -d / 2 + 1.6 } },
      ...spots.slice(0, big ? 5 : 3).map(([x, z], i) => ({ kind: big ? (i % 3 === 2 ? 'civ_f' : 'civ_m') : i === 1 ? 'worker' : 'civ_m', x: x + 0.75, z, face: { x, z } }))];
  },
  // Cinema hall lobby.
  cinema(R) {
    R.shell({ w: 12, d: 9, h: 4.6, floor: ['marble_tiles', '#d8c8b8', 1.4], wall: ['worn_plaster_wall', '#8a2a2a', 3], dado: '#2a1210', ceil: '#e8d8b8', doorX: 0 });
    R.ambient('#ffd8b0', '#3a1a10', 0.45);
    rug(R, 0, 0.5, 2.2, 7.5, ['#8a1a1a', '#c8a040']);
    // ticket booth
    R.box(-4.2, 0, -2.4, 2.2, 1.1, 1.4, wood('#4a2418'), { col: true });
    R.box(-4.2, 1.1, -2.4, 2.2, 1.4, 0.05, glass('#c8d8d0', 0.3)); R.box(-4.2, 2.5, -2.4, 2.4, 0.5, 1.5, wood('#3a1a10'));
    textSign(R, 'n', -4.2, 3.4, 2.4, 0.5, 'TICKETS  ·  4 ANNAS', '#1a0a08', '#f0c860', 'bold 46px Georgia', '#c8a040');
    R.model('register', -4.5, -2.3, { y: 1.1, ry: Math.PI });
    for (const [s, u, t, sub, c1, c2] of [['w', -2, 'TUFAN MAIL', 'A thrilling social drama', '#2a3a6a', '#d06030'], ['w', 1.5, 'MOTI MAHAL', 'Songs! Dances! Romance!', '#6a1a3a', '#e8a040'], ['e', -2, 'BANDHAN KI RAAT', 'In Hindi and Bengali', '#1a4a3a', '#c8c040'], ['e', 1.5, 'CALCUTTA EXPRESS', 'Now with full sound', '#3a1a1a', '#e05a2a']]) filmPoster(R, s, u, t, sub, c1, c2);
    // hall doors
    for (const sx of [-0.7, 0.7]) R.box(sx + 2.5, 0, -4.45, 1.3, 2.6, 0.08, wood('#5a1a12'));
    textSign(R, 'n', 2.5, 3.1, 1.6, 0.4, 'HALL', '#1a0a08', '#f0c860', 'bold 60px Georgia');
    for (const x of [-1.4, 1.4]) for (const z of [-2, 1, 3.5]) { R.cyl(x, 0, z, 0.15, 0.18, 0.05, metal('#c8a040', 0.25)); R.cyl(x, 0.05, z, 0.025, 0.025, 0.9, metal('#c8a040', 0.25)); R.col(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 1); }
    R.model('sofa', 4.6, 2.8, { ry: -Math.PI / 2, col: true });
    chandelier(R, 0, 0, 4.6, 22);
    R.lamp(-4.2, 2.4, -1.8, { kind: 'bulb', cord: 0.2, k: 4 });
    R.spot(-4.2, -1.3, 'buy a ticket and watch the film (₹1)', () => pay(1, () => { G.ui.fade(1); setTimeout(() => { G.time = (G.time + 150) % 1440; heal(30); G.ui.fade(0); G.ui.toast('Three hours of songs and a train wreck. Worth every anna.'); }, 900); }), { r: 1.4 });
    R.npcs = [{ kind: 'civ_m', x: -4.2, z: -2.9, face: { x: -4.2, z: 0 } }, { kind: 'sahib', x: 1.0, z: 0, face: { x: 2, z: -4 } }, { kind: 'memsahib', x: 1.6, z: 0.4, face: { x: 1, z: 0 } }, { kind: 'civ_f', x: -2.4, z: 2.4, face: { x: -4, z: 1 } }];
  },
  // Pawn shop.
  pawn_shop(R) {
    R.shell({ w: 7, d: 6, h: 3.2, floor: ['old_wood_floor', '#8a7058', 2], wall: ['worn_plaster_wall', '#c8b890', 2.5], dado: '#3a3020', beams: true, doorX: 1.8 });
    R.window('w', 0.5, { w: 1.0, h: 1.2, y: 1.0 });
    R.ambient('#e0d0b0', '#3a2a1a', 0.45);
    counter(R, 0, -0.6, 4.4, 0, '#3a2418', '#4a3020');
    cellBars(R, -2.2, 0.6, -0.6 + 0.0, 2.6);
    R.model('register', 1.3, -0.6, { y: 1.0 });
    shelf(R, 'n', -1.5, { w: 2.6, h: 2.2, items: 'mixed' }); shelf(R, 'n', 1.6, { w: 2.2, h: 2.2, items: 'boxes' });
    for (let i = 0; i < 4; i++) { const g = R.wallGroup('e', -1.5 + i * 0.8); const c = new THREE.Mesh(cylGeo(0.16, 0.16, 0.05, 20), wood('#5a3a1a')); c.rotation.x = Math.PI / 2; c.position.set(0, 1.9 + (i % 2) * 0.3, 0.04); g.add(c); const f = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), paint('#efe8d8', 0.4)); f.position.set(0, 1.9 + (i % 2) * 0.3, 0.07); g.add(f); }
    R.model('pot', -0.6, -0.6, { y: 1.0 }); R.model('diya', -1.4, -0.7, { y: 1.0 });
    safe(R, 2.8, -2.4, -Math.PI / 4);
    R.lamp(0, 3.1, -0.4, { kind: 'bulb', cord: 0.7, k: 8, shadow: true });
    R.spot(0.2, 0.3, 'sell trinkets to the pawnbroker', () => {
      const n = G.save.trinkets || 0;
      if (!n) { G.ui.toast('"Bring me something worth weighing, babu."'); return; }
      const v = n * (5 + Math.floor(Math.random() * 6)); G.save.trinkets = 0; money(v); G.ui.toast(`He weighs ${n} trinket${n > 1 ? 's' : ''} and pays ₹${v}. No questions.`);
    }, { r: 1.3 });
    R.npcs = [{ kind: 'munim', x: 0.2, z: -1.4, face: { x: 0.2, z: 1 } }];
  },
  // Tailor.
  tailor(R, v = {}) {
    R.shell({ w: 7, d: 6, h: 3.3, floor: ['old_wood_floor', '#9a8068', 2], wall: ['worn_plaster_wall', '#d8c8e0', 2.5], dado: '#4a3a5a', beams: true, doorX: 1.8 });
    R.window('w', -0.5, { w: 1.1, h: 1.4, y: 0.9 });
    R.ambient('#e8e0e8', '#3a2a2a', 0.5);
    shelf(R, 'n', -1.2, { w: 3.0, h: 2.4, items: 'cloth', levels: 5 }); shelf(R, 'e', 0.5, { w: 2.0, h: 2.0, items: 'cloth', levels: 4 });
    counter(R, 0.3, -1.2, 2.6, 0, '#4a3020', '#5a3a24');
    for (let i = 0; i < 4; i++) R.box(-0.5 + i * 0.5, 1.0, -1.2, 0.38, 0.06, 0.5, cloth(['#c03a3a', '#e8e0c8', '#3a5a8a', '#d0a040'][i]), { ry: 0.1 * i });
    sewingMachine(R, -2.4, 1.0, Math.PI / 2);
    R.model('chair', -1.8, 1.0, { ry: -Math.PI / 2, col: 0.5 });
    mannequin(R, 2.6, 1.6, '#e8dcc0'); mannequin(R, 1.6, 2.2, '#2a3a5a');
    mirror(R, 'e', 1.7, 1.5, 0.6, 1.5);
    textSign(R, 'n', 1.9, 2.7, 1.8, 0.45, v.name ? v.name.toUpperCase() : 'EMPIRE TAILORS', '#2a1a3a', '#f0d890', 'bold 40px Georgia');
    R.fan(0, 0.3);
    R.lamp(0.3, 3.2, -0.8, { kind: 'bulb', cord: 0.7, k: 9, shadow: true });
    shopSpot(R, 0.3, -0.5, 'tailor', v.name || 'Empire Tailors', 'talk to the tailor (new clothes)');
    R.spot(2.3, 0.6, 'try on clothes', wardrobe, { r: 1.0 });
    R.npcs = [{ kind: 'civ_m', x: 0.3, z: -1.9, face: { x: 0.3, z: 1 } }];
  },
  // Lala's back room: the arms dealer.
  arms_dealer(R) {
    R.shell({ w: 7, d: 6, h: 3.0, floor: ['clay_floor_001', '#6a6050', 2], wall: ['red_brick', '#8a7060', 2], beams: 0.7, ceil: '#4a3a2a', doorX: -2.0, doorColor: '#2a2018' });
    R.ambient('#c0a080', '#1a1410', 0.3);
    crateStack(R, 2.4, -2.5, 6, 0); crateStack(R, -2.6, -2.5, 4, 0);
    bigCrate(R, 2.6, 1.5, 1.1, 0.2, 'ORDNANCE'); bigCrate(R, 2.6, 0.2, 0.9, -0.1, 'TEA');
    R.model('barrel', -2.9, 1.0, { col: true }); R.model('barrel', -2.9, 1.6, { col: true });
    table(R, 0, -0.6, 1.8, 0.9, 0, '#3a2a1a');
    for (let i = 0; i < 3; i++) { R.box(-0.5 + i * 0.4, 0.76, -0.7, 0.26, 0.03, 0.08, metal('#1a1a1a', 0.35), { ry: 0.3 * i }); R.box(-0.6 + i * 0.4, 0.76, -0.55, 0.06, 0.08, 0.05, wood('#5a3a1a'), { ry: 0.3 * i }); }
    for (let i = 0; i < 3; i++) R.box(0.6, 0.76 + i * 0.1, -0.5, 0.22, 0.1, 0.14, paint('#4a5a3a', 0.7));
    // rifle rack on the north wall
    { const g = R.wallGroup('n', 0); for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(boxGeo(0.07, 1.25, 0.05), wood('#5a3a1a')); r.position.set(-0.8 + i * 0.4, 1.4, 0.08); r.rotation.z = 0.05; r.castShadow = true; g.add(r); const b = new THREE.Mesh(cylGeo(0.012, 0.012, 0.5, 6), metal('#1a1a1a', 0.4)); b.position.set(-0.8 + i * 0.4, 2.15, 0.08); g.add(b); } const rail = new THREE.Mesh(boxGeo(2.2, 0.06, 0.12), wood('#3a2418')); rail.position.set(0, 1.0, 0.07); g.add(rail); }
    R.lamp(0, 2.3, -0.6, { kind: 'lantern', k: 5, shadow: true, hang: 0.6 });
    shopSpot(R, 0, 0.2, 'gun', "Lala's Godown — arms", 'deal with Lala (arms)');
    R.lootAt(-2.6, -1.4, { type: 'ammo', weapon: 'revolver', n: 6 });
    R.npcs = [{ kind: 'thug', x: 0.1, z: -1.5, face: { x: 0, z: 2 } }, { kind: 'guard', x: -1.4, z: 2.0, face: { x: 0, z: 0 } }];
  },
  // Dawakhana: Unani pharmacy.
  dawakhana(R) {
    R.shell({ w: 7, d: 6, h: 3.3, floor: ['terracotta_floor_tiles', '#d0c0a8', 1.2], wall: ['worn_plaster_wall', '#d8e4d0', 2.5], dado: '#2a5a4a', beams: true, doorX: 1.8 });
    R.window('w', 0, { w: 1.0, h: 1.3, y: 1.0 });
    R.ambient('#e8f0e0', '#3a3a2a', 0.5);
    shelf(R, 'n', -0.8, { w: 3.6, h: 2.4, items: 'bottles', levels: 6 }); shelf(R, 'e', 0.6, { w: 2.2, h: 2.2, items: 'bottles', levels: 5 });
    counter(R, -0.3, -1.1, 3.2, 0, '#3a2a1a', '#5a3a24');
    scale(R, -1.2, 1.0, -1.1);
    R.cyl(0.4, 1.0, -1.1, 0.08, 0.06, 0.12, surf('marble_tiles', '#c8c0b0', 0.5));
    for (let i = 0; i < 5; i++) R.cyl(-0.4 + i * 0.12, 1.0, -1.25, 0.04, 0.04, 0.16, glass(['#7a3a2a', '#3a6a3a', '#c8a040'][i % 3], 0.75));
    textSign(R, 'n', -0.8, 2.85, 2.6, 0.4, 'HAKIM SAHEB — UNANI DAWAKHANA', '#1a3a2a', '#f0e8c0', 'bold 30px Georgia');
    poster(R, 'w', 2.0, 1.8, 0.5, 0.7, 'unani', (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a3a2a'; c.font = 'bold 24px Georgia'; c.textAlign = 'center'; c.fillText('JOSHANDA', w / 2, 40); c.font = '15px Georgia'; c.fillText('for cough, fever', w / 2, 70); c.fillText('and the Calcutta chill', w / 2, 92); c.fillStyle = '#7a3a2a'; c.beginPath(); c.arc(w / 2, h * 0.6, 50, 0, 7); c.fill(); });
    stool(R, 2.2, 1.6); stool(R, 1.5, 1.8);
    R.fan(0, 0.8);
    R.lamp(-0.3, 3.2, -0.6, { kind: 'bulb', cord: 0.7, k: 9, shadow: true });
    R.spot(-0.3, -0.3, 'buy medicine (₹4, heals fully)', () => pay(4, () => { heal(999); if (G.items && G.items.add) G.items.add('medicine'); G.ui.toast('A bitter brown syrup. Your wounds stop aching.'); }), { r: 1.3 });
    R.spot(0.9, -0.3, 'buy bandages (₹2)', () => pay(2, () => { if (G.items && G.items.add) G.items.add('bandage', 2); else heal(40); G.ui.toast('Two rolls of clean bandage.'); }), { r: 0.9 });
    R.npcs = [{ kind: 'munim', x: -0.3, z: -1.9, face: { x: -0.3, z: 1 } }];
  },
  // Barber.
  barber(R) {
    R.shell({ w: 6, d: 5, h: 3.1, floor: ['marble_tiles', '#d8d0c8', 0.9], wall: ['worn_plaster_wall', '#e8e0c8', 2.5], dado: '#5a7a8a', beams: true, doorX: 1.6 });
    R.window('w', 0.5, { w: 0.9, h: 1.3, y: 1.0 });
    R.ambient('#f0e8d8', '#3a3a3a', 0.5);
    for (const x of [-1.6, 0.4]) { R.model('barber', x, -1.3, { ry: 0, col: 0.9 }); mirror(R, 'n', x, 1.55, 0.8, 1.0); }
    R.box(-0.6, 0.85, -2.3, 3.6, 0.04, 0.36, surf('marble_tiles', '#e8e4dc', 0.3));
    for (let i = 0; i < 8; i++) R.cyl(-2.1 + i * 0.4, 0.89, -2.3, 0.03, 0.035, 0.12 + (i % 3) * 0.04, glass(['#3a7a5a', '#c8a040', '#7a2a3a', '#d8e0e8'][i % 4], 0.8));
    bench(R, 1.8, 1.4, 1.6, Math.PI / 2);
    calendar(R, 'e', 0.0, 1.8, 'SALOON');
    textSign(R, 'e', -1.4, 2.5, 1.2, 0.4, 'SHAVE 1 ANNA', '#e8e0c8', '#1a3a5a', 'bold 48px Georgia');
    R.fan(-0.6, 0.4);
    R.lamp(-0.6, 3.0, -1.2, { kind: 'bulb', cord: 0.5, k: 9, shadow: true });
    R.spot(-1.6, -0.5, 'shave and haircut (₹2)', () => pay(2, () => { if (G.wanted <= 2) { G.wanted = 0; G.crimePts = 0; } G.ui.toast('A close shave and a new parting. Your own mother would look twice.'); }), { r: 1.2 });
    R.npcs = [{ kind: 'civ_m', x: 0.9, z: -0.9, face: { x: 0.4, z: -1.3 } }, { kind: 'worker', x: 0.4, z: -1.25, face: { x: 0.4, z: -3 } }];
  },
  // Kalighat temple courtyard (open sky).
  kalighat_temple(R) {
    R.shell({ w: 14, d: 12, h: 5.0, floor: ['marble_tiles', '#d8d4cc', 1.4], wall: ['worn_plaster_wall', '#c0603a', 3], dado: '#7a2a1a', ceil: null, doorX: 0, doorColor: '#6a3018' });
    R.ambient('#e8eef8', '#6a4a3a', 0.8).userData.sky = true;
    // sanctum: plinth, pillars, a curved roof (bangla style) and the goddess
    R.box(0, 0, -4.4, 6, 0.6, 3.2, surf('marble_tiles', '#e8e4dc', 0.5), { col: 0.6 });
    for (let i = 0; i < 3; i++) R.box(0, 0, -2.6 + i * 0.3, 2.4, 0.2 * (3 - i), 0.3, surf('marble_tiles', '#e0dcd4', 0.5));
    for (const x of [-2.6, -0.9, 0.9, 2.6]) pillar(R, x, -3.1, 3.4, '#e8d8c0', 0.16);
    R.box(0, 3.4, -4.4, 6.4, 0.3, 3.6, paint('#c8502a', 0.8)); const roof = R.sph(0, 3.7, -4.4, 1, paint('#b04a2a', 0.8), 3.3, 0.9, 1.9); roof.castShadow = true;
    R.cyl(0, 4.5, -4.4, 0.03, 0.08, 0.7, paint('#d4a030', 0.3, 0.6));
    idol(R, 0, -5.2, 0.6);
    for (let i = 0; i < 9; i++) { const x = -2 + i * 0.5; R.cyl(x, 0.6, -2.95, 0.035, 0.025, 0.03, surf('clay_floor_001', '#b0602a')); R.sph(x, 0.65, -2.95, 0.012, glow('#ffb040', 5)); }
    R.lamp(0, 1.8, -3.2, { kind: 'none', k: 4, color: '#ffa050', flicker: true });
    // the temple bell
    R.box(-4.5, 0, -2.0, 0.16, 2.8, 0.16, wood('#4a3020'), { col: true }); R.box(-3.6, 2.8, -2.0, 2.0, 0.14, 0.14, wood('#4a3020'));
    const bell = R.cyl(-3.0, 2.3, -2.0, 0.1, 0.22, 0.35, metal('#c8a040', 0.25)); bell.userData.swingZ = 0; R.spin.push(bell);
    // tulsi mancha
    R.box(3.5, 0, 1.5, 0.8, 0.9, 0.8, paint('#e8d8c0', 0.8), { col: true }); R.sph(3.5, 1.2, 1.5, 0.35, paint('#3a6a2a', 0.9), 1, 0.9, 1);
    // flower stall by the gate
    table(R, -4.8, 3.8, 1.6, 0.7, 0, '#5a3a20');
    for (let i = 0; i < 18; i++) R.sph(-5.4 + (i % 6) * 0.24, 0.8, 3.6 + Math.floor(i / 6) * 0.2, 0.06, paint(i % 3 ? '#f08a10' : '#e04020', 0.9));
    rug(R, 0, 0.5, 2.0, 5.0, ['#a03020', '#e8c040']);
    for (const [x, z] of [[-6, -5], [6, -5], [-6, 0], [6, 0]]) R.lamp(x, 2.2, z, { kind: 'lantern', k: 3 });
    R.spot(0, -1.8, 'offer flowers and pray (₹1)', () => pay(1, () => { heal(999); G.ui.toast('The priest marks your forehead with red. You feel steadier.'); }), { r: 1.6 });
    R.spot(-3.0, -1.4, 'ring the bell', () => { R.state.bellT = 2.5; if (G.sfx.bell) { G.sfx.bell(); setTimeout(() => G.sfx.bell(), 350); } }, { r: 1.2 });
    R.npcs = [{ kind: 'civ_m', x: 0.8, z: -3.6, face: { x: 0, z: 0 }, name: 'Purohit' }, { kind: 'civ_f', x: -1.0, z: -1.6, face: { x: 0, z: -5 } }, { kind: 'civ_f', x: 1.2, z: -1.2, face: { x: 0, z: -5 } }, { kind: 'civ_f', x: -4.8, z: 4.4, face: { x: -4.8, z: 3 } }];
  },
  // The Park Street jazz club.
  park_st_jazz(R) {
    R.shell({ w: 16, d: 12, h: 4.4, floor: ['old_wood_floor', '#6a4a34', 2], wall: ['worn_plaster_wall', '#2e2230', 2.5], dado: '#4a1418', dadoH: 1.2, ceil: '#1a1418', doorX: 5.5, doorColor: '#2a1a14' });
    R.ambient('#e0b8c0', '#2a1414', 0.5);
    // dance floor and stage
    const df = R.mesh(new THREE.PlaneGeometry(6, 4), surf('marble_tiles', '#404040', 0.25), 0, 0.008, -1.2, 0, false); df.rotation.x = -Math.PI / 2;
    R.box(0, 0, -4.8, 8, 0.45, 2.4, wood('#3a2014'), { col: 0.45 });
    const curtain = picMat('curtain', 256, 256, (c, w, h) => { for (let x = 0; x < w; x++) { const v = 0.55 + 0.45 * Math.sin(x / 7); c.fillStyle = `rgb(${Math.round(120 * v)},${Math.round(14 * v)},${Math.round(20 * v)})`; c.fillRect(x, 0, 1, h); } });
    R.wallPic('n', 0, 2.4, 8, 3.6, curtain, null, 0.0);
    const n0 = R.g.children.length;
    piano(R, -2.6, -4.9, 0.5); drums(R, 1.6, -5.2); bass(R, 0.4, -5.0); micStand(R, 0, -4.0);
    for (const o of R.g.children.slice(n0)) o.position.y += 0.45; // up onto the stage
    textSign(R, 'n', 0, 3.85, 3.6, 0.55, 'THE BLUE ROOM', '#0a0a18', '#7ab8ff', 'italic bold 64px Georgia', '#c8a040');
    // tables with little lamps
    const tbls = [[-5.6, -1.5], [-5.6, 1.5], [-3.4, 2.8], [3.4, 2.8], [5.6, -1.5], [5.6, 1.5], [-0.2, 3.6]];
    tbls.forEach(([x, z], i) => {
      roundTable(R, x, z, 0.45, '#1a1010', 0.74);
      R.model('chair', x + 0.62, z, { ry: -Math.PI / 2, col: 0.5, shrink: 0.12 }); R.model('chair', x - 0.62, z, { ry: Math.PI / 2, col: 0.5, shrink: 0.12 });
      R.cyl(x, 0.74, z, 0.04, 0.05, 0.18, metal('#c8a040', 0.3)); R.cyl(x, 0.9, z, 0.05, 0.11, 0.1, glow('#ff8a50', 0.9));
      R.lamp(x, 1.05, z, { kind: 'none', k: 2.5, color: '#ff9a60' });
      R.cyl(x + 0.15, 0.74, z + 0.1, 0.03, 0.025, 0.1, glass('#e8d0a0', 0.6));
    });
    R.model('sofa', -7.4, 4.0, { ry: Math.PI / 2, col: true }); R.model('sofa', -5.8, 5.4, { ry: Math.PI, col: true });
    // bar along the east wall
    counter(R, 7.0, 0, 4.4, Math.PI / 2, '#1a0e0a', '#3a1a10');
    shelf(R, 'e', 0, { w: 4.0, h: 2.2, items: 'bottles' });
    for (const z of [-1.4, -0.5, 0.4, 1.3]) { R.cyl(6.2, 0, z, 0.03, 0.03, 0.75, metal('#c8a040', 0.3)); R.cyl(6.2, 0.75, z, 0.17, 0.17, 0.06, cloth('#6a1418')); R.col(6.05, z - 0.15, 6.35, z + 0.15, 0.8); }
    for (const x of [-4, 4]) R.fan(x, 0);
    // stage lights: two warm spots on the band
    for (const x of [-3, 3]) { const sp = new THREE.SpotLight(0xffc890, 40, 14, 0.45, 0.6, 1.3); sp.position.set(x, 4.3, -1.0); sp.target.position.set(x * 0.2, 0.6, -4.8); if (x < 0) { sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0004; } R.add(sp); R.add(sp.target); sp.userData = { k: 40 }; R.lights.push(sp); R.box(x, 4.2, -1.0, 0.25, 0.2, 0.3, metal('#1a1a1a', 0.4)); }
    for (const [x, z] of [[-6, -4], [6, -4], [-6, 4.5], [6, 4.5]]) { R.lamp(x, 2.4, z, { kind: 'none', k: 6, color: '#ffb070' }); const g = R.wallGroup(x < 0 ? 'w' : 'e', x < 0 ? z : -z); const sc = new THREE.Mesh(cylGeo(0.12, 0.05, 0.22, 12), glow('#ffc080', 1.5)); sc.position.set(0, 2.4, 0.12); g.add(sc); }
    R.lamp(7.0, 4.3, -1, { kind: 'bulb', cord: 1.2, k: 9, shade: '#6a1418' }); R.lamp(7.0, 4.3, 1, { kind: 'bulb', cord: 1.2, k: 9, shade: '#6a1418' });
    R.spot(6.3, 0, 'order a whisky (₹3)', () => pay(3, () => { heal(20); G.ui.toast('A peg of Scotch. The trumpet sounds better now.'); }), { r: 1.3 });
    R.spot(0, -3.2, 'request a song (₹2)', () => pay(2, () => { R.state.encore = 12; G.ui.toast('The band swings into "Calcutta Blues". Couples take the floor.'); }), { r: 1.4 });
    R.npcs = [
      { kind: 'sahib', x: -2.0, z: -4.3, y: 0.45, face: { x: 0, z: 0 }, name: 'Pianist' }, { kind: 'civ_m', x: 0.4, z: -4.6, face: { x: 0, z: 0 } }, { kind: 'civ_f', x: 0.0, z: -3.9, face: { x: 0, z: 0 }, name: 'Singer' },
      { kind: 'sahib', x: -0.6, z: -0.8, face: { x: 0, z: -1.2 } }, { kind: 'memsahib', x: -0.2, z: -1.0, face: { x: -0.6, z: -0.8 } }, { kind: 'sahib', x: 1.6, z: -1.6, face: { x: 2, z: -1.2 } }, { kind: 'memsahib', x: 2.0, z: -1.2, face: { x: 1.6, z: -1.6 } },
      { kind: 'sahib', x: -5.0, z: 1.5, face: { x: -5.6, z: 1.5 } }, { kind: 'civ_m', x: 7.6, z: 0.4, face: { x: 6, z: 0 }, name: 'Barman' }, { kind: 'memsahib', x: 3.0, z: 2.8, face: { x: 3.4, z: 2.8 } },
    ];
  },
  // Police thana with a lock-up (also Lalbazar).
  police_thana(R, v = {}) {
    const big = !!v.hq;
    R.shell({ w: big ? 14 : 11, d: 9, h: 3.8, floor: ['terracotta_floor_tiles', '#b89080', 1.2], wall: ['worn_plaster_wall', '#e0d8b8', 2.5], dado: '#3a4a3a', beams: true, doorX: big ? -4.5 : -3.5 });
    R.window('w', -1.5, { w: 1.1, h: 1.6, y: 0.9 }); R.window('w', 1.5, { w: 1.1, h: 1.6, y: 0.9, light: false });
    R.ambient('#e8e4d8', '#3a3a2a', 0.5);
    const hw = R.w / 2;
    // desks
    for (const [x, z] of [[-2.8, -1.4], [-0.2, 1.5]]) { table(R, x, z, 1.5, 0.8, 0, '#4a3624'); R.model('chair', x, z - 0.7, { col: 0.5 }); ledgers(R, x - 0.3, 0.76, z, 3); R.box(x + 0.4, 0.76, z + 0.1, 0.3, 0.02, 0.22, paint('#efe8d8')); }
    shelf(R, 'n', -2.0, { w: 2.6, h: 2.2, items: 'boxes', levels: 5 });
    // lathi rack
    { const g = R.wallGroup('w', 3.2); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(cylGeo(0.022, 0.022, 1.5, 6), wood('#8a6a3c')); l.position.set(-0.5 + i * 0.2, 1.0, 0.08); l.rotation.z = 0.08; g.add(l); } }
    wantedBoard(R, 'n', 0.6);
    poster(R, 'n', -4.0, 2.4, 0.5, 0.65, 'crown', (c, w, h) => { c.fillStyle = '#2a2a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8a040'; c.font = 'bold 60px Georgia'; c.textAlign = 'center'; c.fillText('♔', w / 2, h * 0.5); c.font = 'bold 20px Georgia'; c.fillText('BENGAL POLICE', w / 2, h * 0.8); }, '#c8a040');
    // lock-up: bars along z = -1.2 from x = 1.4 to the east wall, a gate that opens
    const x0 = big ? 1.0 : 1.4, gz = -1.2, gx0 = x0 + 0.2, gx1 = gx0 + 1.0;
    cellBars(R, gx1, hw, gz); R.box(x0, 0, gz, 0.4, 2.6, 0.12, paint('#d8d0b0'), { col: 3 }); R.col(x0 - 0.2, -R.d / 2, x0 + 0.2, gz, 3);
    const gate = new THREE.Group(); gate.position.set(gx0, 0, gz); R.add(gate);
    { const parts = []; for (let x = 0; x <= 1.0; x += 0.14) { const b = cylGeo(0.016, 0.016, 2.6, 6).clone(); b.translate(x, 1.3, 0); parts.push(b); } for (const y of [0.1, 1.1, 2.5]) { const b = boxGeo(1.04, 0.05, 0.05).clone(); b.translate(0.5, y, 0); parts.push(b); } const m = new THREE.Mesh(mergeGeometries(parts), metal('#2a2c2a', 0.5)); m.castShadow = true; gate.add(m); }
    R.dyn = R.dyn || []; const gc = { x0: gx0, z0: gz - 0.08, x1: gx1, z1: gz + 0.08, on: true, obj: gate }; R.dyn.push(gc);
    charpai(R, hw - 0.6, -3.0, 0, '#7a7a6a'); R.box(hw - 1.6, 0, -R.d / 2 + 0.4, 0.4, 0.35, 0.4, metal('#5a5a52', 0.6));
    R.spot((gx0 + gx1) / 2, gz + 0.7, 'open the lock-up', () => {
      if (!gc.on) { G.ui.toast('The gate is already open.'); return; }
      const ok = (G.save.mission >= (v.mission || 99)) || flags()[R.id + '_key'] || hasPick();
      if (!ok) { G.ui.toast('The lock-up is padlocked. You need the key or a lockpick.'); return; }
      gc.on = false; gate.rotation.y = 1.9; G.sfx.door && G.sfx.door(); G.crime(2);
      for (const p of R.peds) if (p.prisoner && !p.dead) { p.mode = 'goto'; p.dest = R.at(R.anchors.door.x, R.anchors.door.z); p.destSpeed = 3.2; p.leaving = true; }
      G.ui.toast('The gate swings open. "Run!"');
    }, { r: 1.2 });
    R.fan(-2, 0); R.fan(big ? 2.5 : 1.5, 2.5);
    R.lamp(-1.5, 3.75, 0.6, { kind: 'bulb', cord: 0.7, k: 10, shadow: true });
    R.lamp(hw - 2, 3.75, -3.0, { kind: 'bulb', cord: 0.4, k: 3, shade: false });
    R.npcs = [{ kind: 'police', x: -2.8, z: -2.1, face: { x: -2.8, z: 2 }, cop: true }, { kind: 'police', x: -4.0, z: 2.6, face: { x: 0, z: 0 }, cop: true }, { kind: 'civ_m', x: hw - 1.2, z: -2.4, face: { x: hw - 1.2, z: 0 }, prisoner: true, name: 'Prisoner' }];
    if (big) R.npcs.push({ kind: 'police', x: 0.2, z: 0.8, face: { x: 0, z: 3 }, cop: true });
  },
  // Writers' Building corridor.
  writers_building(R) {
    R.shell({ w: 36, d: 4.6, h: 5.0, floor: ['marble_tiles', '#d8d0c4', 1.0], wall: ['worn_plaster_wall', '#e6dcc4', 3], dado: '#5a6a4a', dadoH: 1.3, ceil: '#ece6d8', doorX: -16.5 });
    R.ambient('#f0ece0', '#4a4030', 0.55);
    for (let i = 0; i < 4; i++) R.window('s', -10 + i * 8, { w: 1.3, h: 2.6, y: 1.0, light: i === 1, shutter: '#4a6a4a' });
    const names = ['DEPUTY SECRETARY — REVENUE', 'ASST. COMMISSIONER — SUPPLY', 'RECORDS — CONFIDENTIAL', 'CIVIL SUPPLIES (GRAIN)', 'UNDER SECRETARY — HOME (POLITICAL)', 'ACCOUNTS', 'DESPATCH'];
    for (let i = 0; i < 7; i++) {
      const u = -15 + i * 5;
      const g = R.wallGroup('n', u); const d = new THREE.Mesh(boxGeo(1.2, 2.5, 0.06, 1), surf('dark_wooden_planks', '#3f5f4a', 0.6, 0, 0.6)); d.position.set(0, 1.25, 0.04); d.castShadow = true; g.add(d);
      const f = new THREE.Mesh(boxGeo(1.45, 2.7, 0.1), wood('#3a2a1e')); f.position.set(0, 1.35, 0.02); g.add(f);
      textSign(R, 'n', u, 2.95, 1.3, 0.28, names[i], '#1a1a1a', '#e8e0c8', 'bold 22px Georgia');
      R.box(u + 1.7, 0, -1.95, 0.5, 4.95, 0.5, paint('#e6dcc4', 0.85), { col: true }); // pilaster
    }
    for (let i = 0; i < 9; i++) R.box(-16 + i * 4, 4.6, 0, 0.4, 0.4, 4.6, paint('#e0d6be', 0.8));
    for (const x of [-12.5, -2.5, 7.5]) { bench(R, x, 1.9, 1.8, 0, '#4a3624'); for (let k = 0; k < 3; k++) R.box(x - 0.5 + k * 0.4, 0.47, 1.9, 0.3, 0.1 + k * 0.05, 0.25, paint('#d8c8a0', 0.9)); }
    for (let i = 0; i < 6; i++) R.box(-14 + i * 5.3, 0, -1.9, 0.4, 0.3 + (i % 3) * 0.25, 0.3, paint('#c8b890', 0.9), { col: true });
    for (let i = 0; i < 5; i++) R.fan(-14 + i * 7, 0);
    for (let i = 0; i < 4; i++) R.lamp(-12 + i * 8, 4.95, 0, { kind: 'bulb', cord: 1.0, k: 10, shadow: i === 1 });
    crackSpot(R, -5, -1.4, 'search the Civil Supplies files', () => { flags().writers_files = true; G.ui.toast('Grain permits signed over to "D. Bhatia & Sons". The Seth\'s name, in triplicate.'); }, {});
    R.npcs = [{ kind: 'sahib', x: 4, z: 0.3, face: { x: 4, z: -2 } }, { kind: 'civ_m', x: -12.5, z: 1.5, face: { x: -12.5, z: 0 }, name: 'Peon' }, { kind: 'civ_m', x: 9, z: -0.8, face: { x: 0, z: 0 } }, { kind: 'police', x: -8, z: 1.3, face: { x: 0, z: 0 }, cop: true }];
  },
  // Kidderpore dock warehouse (and the opium godown).
  warehouse(R, v = {}) {
    const opium = !!v.opium;
    R.shell({ w: 24, d: 16, h: 7.0, floor: ['clay_floor_001', '#8a8070', 3], wall: ['red_brick', '#b89888', 2.5], ceilTex: 'rusty_corrugated_iron', ceil: '#7a7068', beams: 3.0, doorX: -8, doorColor: '#4a4a3a' });
    for (const u of [-6, 0, 6]) R.window('n', u, { w: 1.6, h: 0.9, y: 5.0, shutters: false, light: u === 0, sunK: 120 });
    R.ambient('#c8c0b0', '#2a2420', opium ? 0.25 : 0.4);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x = -6 + c * 6, z = -4.5 + r * 4.5;
      if ((r + c) % 2) sacks(R, x, z, 12, 0, opium ? '#8a6a48' : '#b89a68');
      else if (opium) { for (let k = 0; k < 6; k++) bigCrate(R, x - 1.2 + (k % 3) * 1.2, z + (k < 3 ? -0.6 : 0.6), 1.0, 0, 'BENARES'); }
      else crateStack(R, x - 0.4, z, 8, 0);
    }
    for (let i = 0; i < 5; i++) R.model('barrel', 10.5, -6.5 + i * 0.62, { col: true });
    bigCrate(R, 9.5, 4.5, 1.6, 0.1, 'KIDDERPORE'); bigCrate(R, 9.6, 6.3, 1.4, -0.1, 'RANGOON');
    // crane hook and chain
    R.cyl(2, 3.5, 2, 0.02, 0.02, 3.5, metal('#2a2a2a', 0.6)); R.mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16, 4.5), metal('#3a3a3a', 0.5), 2, 3.3, 2);
    for (let i = 0; i < 4; i++) R.lamp(-7.5 + i * 5, 6.9, i % 2 ? 2 : -2, { kind: 'bulb', cord: 1.6, k: opium ? 9 : 26, shadow: i === 1, shade: '#2a3a2a' });
    if (opium) { R.lamp(-8, 1.0, 6.5, { kind: 'lantern', k: 4 }); R.lootAt(9.0, 5.5, { type: 'ammo', weapon: 'revolver', n: 8 }); }
    R.lootAt(-2.6, 6.8, { type: 'money', n: 15 });
    R.npcs = opium
      ? [{ kind: 'guard', x: -2, z: 6, face: { x: -8, z: 7 }, guard: true }, { kind: 'thug', x: 6, z: -1, face: { x: 0, z: 0 }, guard: true }, { kind: 'thug', x: 2, z: 4, face: { x: -8, z: 7 }, guard: true }]
      : [{ kind: 'worker', x: -3, z: 2.2, face: { x: -6, z: 2 } }, { kind: 'worker', x: 3.2, z: -2.3, face: { x: 6, z: -2 } }, { kind: 'worker', x: 7.5, z: 4.5, face: { x: 9.5, z: 4.5 } }];
  },
  // A third-class railway carriage at Howrah.
  carriage(R) {
    R.shell({ w: 2.9, d: 18, h: 2.8, floor: ['old_wood_floor', '#6a5040', 1.5], wall: ['dark_wooden_planks', '#9a6a44', 1.5], ceil: '#e8e0c8', doorX: 0, doorLabel: 'step down to the platform' });
    R.ambient('#f0e8d8', '#3a2a1a', 0.55);
    for (let i = 0; i < 7; i++) { const z = -7.8 + i * 2.1; R.window('w', z, { w: 0.8, h: 0.7, y: 1.0, shutters: false, light: i === 3, sunK: 50 }); R.window('e', -z, { w: 0.8, h: 0.7, y: 1.0, shutters: false, light: false }); }
    for (let i = 0; i < 8; i++) {
      const z = -8 + i * 2.1;
      for (const s of [-1, 1]) {
        const x = s * 0.95;
        R.box(x, 0.42, z, 0.85, 0.06, 0.45, wood('#7a5030'), { col: 0.48 });
        R.box(x, 0.48, z - 0.24 * (i % 2 ? 1 : -1), 0.85, 0.5, 0.05, wood('#6a4428'));
        R.box(x, 0, z, 0.06, 0.42, 0.06, metal('#2a2a2a', 0.5));
        R.box(x, 2.1, z, 0.75, 0.03, 0.9, metal('#3a3a3a', 0.5));
      }
      if (i % 2) R.lamp(0, 2.75, z, { kind: 'bulb', cord: 0.15, k: 3, shade: false });
    }
    for (let i = 0; i < 6; i++) { const z = -7 + i * 2.6, s = i % 2 ? 1 : -1; R.box(s * 0.95, 2.13, z, 0.4, 0.25, 0.3, i % 3 ? paint('#5a3a2a', 0.6) : cloth('#b03a3a')); }
    trunk(R, -0.95, 7.6, 0, '#3a3a2a');
    R.lootAt(0.95, 3.2, { type: 'money', n: 6 }); R.lootAt(-0.95, -5.0, { type: 'health', n: 30 });
    R.npcs = [{ kind: 'civ_f', x: -0.95, z: -3.6, face: { x: 0.95, z: -3.6 } }, { kind: 'worker', x: 0.95, z: -1.5, face: { x: -0.95, z: -1.5 } }, { kind: 'civ_m', x: 0.1, z: 4.5, face: { x: 0, z: -8 } }];
    R.sway = true;
  },
  // The zamindar's house in Gopalpur.
  zamindar(R) {
    R.shell({ w: 14, d: 10, h: 4.6, floor: ['marble_tiles', '#d8c8a8', 1.4], wall: ['worn_plaster_wall', '#e8d8b0', 3], dado: '#6a3a2a', beams: true, doorX: 0, doorColor: '#3a2414' });
    for (const u of [-2.5, 2.5]) { R.window('w', u, { w: 1.2, h: 2.2, y: 0.8, light: u < 0 }); R.window('e', u, { w: 1.2, h: 2.2, y: 0.8, light: false }); }
    R.ambient('#f0e0c0', '#4a3020', 0.5);
    // takht with mattress and bolsters
    R.box(0, 0, -3.3, 4.2, 0.45, 2.2, wood('#4a2a18'), { col: 0.55 });
    gaddi(R, 0, -3.3, 4.0, 2.0); R.g.children[R.g.children.length - 1].position.y = 0.45;
    hookah(R, 1.4, -1.8);
    R.model('armchair', -3.5, -1.0, { ry: Math.PI / 4, col: true }); R.model('armchair', 3.5, -1.0, { ry: -Math.PI / 4, col: true });
    R.model('cabinet', -5.6, -4.3, { col: true });
    rug(R, 0, 0, 5, 3.2, ['#5a1a22', '#c8a040', '#2a3a2a']);
    punkah(R, 0, -1.0, 4.0);
    for (const [u, k] of [[-3.5, 'z1'], [3.5, 'z2']]) poster(R, 'n', u, 2.7, 0.9, 1.2, 'portrait' + k, (c, w, h) => { c.fillStyle = '#2a2014'; c.fillRect(0, 0, w, h); c.fillStyle = '#b08060'; c.beginPath(); c.arc(w / 2, h * 0.36, 44, 0, 7); c.fill(); c.fillStyle = '#efe8d8'; c.fillRect(w * 0.2, h * 0.55, w * 0.6, h * 0.45); c.fillStyle = '#1a1a1a'; c.fillRect(w * 0.38, h * 0.42, w * 0.24, 8); }, '#c8a040');
    safe(R, 6.4, -4.2, -Math.PI / 2);
    table(R, 5.0, 2.5, 1.6, 0.8, 0, '#3a2014'); ledgers(R, 4.8, 0.76, 2.5, 4);
    chandelier(R, 0, 0, 4.6, 16, 0.6);
    for (const [x, z] of [[-6, 3.5], [6, -1]]) R.lamp(x, 1.9, z, { kind: 'lantern', k: 4 });
    R.spot(5.0, 1.8, 'take the grain deeds', () => { if (flags().zamindar_deeds) return G.ui.toast('Already taken.'); flags().zamindar_deeds = true; if (G.items && G.items.add) G.items.add('letter'); G.ui.toast('Title deeds to six villages\' grain, and the Seth\'s seal on every page.'); }, { r: 1.2 });
    crackSpot(R, 5.8, -4.2, "the zamindar's chest", () => money(150), { pick: true, crime: 2 });
    R.npcs = [{ kind: 'seth', x: 0.8, z: -3.4, face: { x: 0, z: 2 }, name: 'Zamindar' }, { kind: 'guard', x: -4.5, z: 3.0, face: { x: 0, z: 0 }, guard: true }, { kind: 'worker', x: -0.4, z: -1.6, face: { x: 0, z: -3 } }];
  },
  // A village hut.
  hut(R) {
    R.shell({ w: 5, d: 4.5, h: 2.6, floor: ['clay_floor_001', '#a08060', 1.5], wall: ['worn_plaster_wall', '#a08060', 2], ceil: '#8a7848', doorX: 1.2, doorColor: '#6a5a3a' });
    R.window('w', 0, { w: 0.6, h: 0.6, y: 1.2, shutters: false, bars: true, sunK: 40 });
    R.ambient('#e0c8a0', '#3a2a18', 0.45);
    { const parts = []; for (let i = 0; i < 9; i++) { const b = cylGeo(0.04, 0.04, 4.6, 6).clone(); b.rotateX(Math.PI / 2); b.translate(-2.3 + i * 0.58, 2.52, 0); parts.push(b); } const m = new THREE.Mesh(mergeGeometries(parts), paint('#8a7040', 0.9)); R.add(m); }
    charpai(R, -1.6, -0.9, 0, '#c8a888');
    kitchen(R, 1.9, -1.4, -Math.PI / 2);
    for (const [x, z] of [[2.0, 0.6], [2.1, 1.1], [1.6, 1.3]]) matka(R, x, z);
    R.cyl(-0.2, 0, -1.9, 0.32, 0.25, 0.45, paint('#b8984a', 0.95), { col: true });
    R.box(-2.2, 0, 1.5, 0.06, 1.8, 0.06, wood('#5a4020'), { rz: 0.3 });
    R.lamp(0.2, 2.4, 0.2, { kind: 'lantern', k: 4, shadow: true, hang: 0.1 });
    R.spot(1.4, -1.4, 'eat with the family', () => { heal(50); G.ui.toast('Rice, a little fish, and too many questions about the city.'); }, { r: 1.2 });
    R.npcs = [{ kind: 'worker', x: -0.6, z: 0.6, face: { x: 1, z: 1.5 } }, { kind: 'civ_f', x: 1.3, z: -0.7, face: { x: 1.9, z: -1.4 } }];
  },
};

// ---- Generic gali homes: 3 layouts, random furniture, residents -------------
const WASH = [['#a9c8bd', '#4c6c62'], ['#e0b8b0', '#7a3a32'], ['#e0cc90', '#6a5a2a'], ['#b8c8e0', '#3a4a6a'], ['#c8d8a8', '#4a6a3a']];
export function buildGaliHome(R, seed) {
  const r = rng(seed), layout = seed % 3, [wc, dc] = r.pick(WASH);
  const floor = r() < 0.5 ? ['terracotta_floor_tiles', r.pick(['#c89080', '#b87060', '#a8a090']), 1.2] : ['clay_floor_001', '#9a8068', 1.5];
  const dims = [[5, 4.2], [7, 5], [6, 6]][layout];
  R.shell({ w: dims[0], d: dims[1], h: 3.0, floor, wall: ['worn_plaster_wall', wc, 2.5], dado: dc, beams: true, doorX: dims[0] / 2 - 1.0 });
  R.window('n', r.range(-1, 1), { w: 0.9, h: 1.2, y: 1.0, shutter: r.pick(['#5f8a5a', '#4a6a8a', '#8a5a3a']) });
  R.ambient('#d8d0c0', '#4a3a2a', 0.45);
  const hw = dims[0] / 2, hd = dims[1] / 2;
  R.lamp(r.range(-1, 1), 2.0, -hd + 0.15, { kind: 'lantern', k: 4.5, shadow: true });
  if (layout === 0) { // single kholi
    charpai(R, -hw + 0.55, -0.4, 0, r.pick(['#b8a4c8', '#c8b088', '#a8c0c8']));
    if (r() < 0.7) kitchen(R, hw - 0.3, -hd + 1.0, -Math.PI / 2); else almirah(R, hw - 0.3, -hd + 0.9, -Math.PI / 2, r.pick(['#5c6b5e', '#6a5a4a', '#4a5a6a']));
    trunk(R, -hw + 0.5, hd - 0.6, Math.PI / 2, r.pick(['#3d4a5a', '#5a3a2a', '#2f4a3a']));
    shrine(R, 'e', 0.6, 1.3);
    if (r() < 0.6) clothesLine(R, -hw + 0.3, 0.5, 0.8);
    matka(R, hw - 0.4, hd - 1.4);
  } else if (layout === 1) { // two rooms split by a partition with a curtain
    R.box(0.6, 0, -hd + 1.4, 0.12, 2.6, 2.8, surf('worn_plaster_wall', wc, 0.95), { col: 3 });
    R.box(0.6, 0, hd - 0.5, 0.12, 2.6, 1.0, surf('worn_plaster_wall', wc, 0.95), { col: 3 });
    R.box(0.6, 1.9, 0.9, 0.03, 0.7, 1.0, cloth(r.pick(['#c03a3a', '#3a6a9a', '#d8a040'])));
    charpai(R, -hw + 0.55, -hd + 1.3, 0); almirah(R, -0.3, -hd + 0.3, 0); shrine(R, 'n', -1.6, 1.4);
    kitchen(R, hw - 0.3, -hd + 1.0, -Math.PI / 2); trunk(R, hw - 0.6, hd - 0.9, -Math.PI / 2);
    rug(R, -1.4, 0.8, 1.6, 1.0, [r.pick(['#7a2a22', '#2a4a5a']), '#d8b050', '#2a3a2a']);
  } else { // front room with a stair up
    for (let i = 0; i < 9; i++) R.box(-hw + 0.5, 0, hd - 0.7 - i * 0.3, 0.9, 0.3 * (i + 1), 0.3, wood('#5a4030'), { col: i < 2 ? 0.3 * (i + 1) : 3 });
    table(R, 0.4, -0.6, 1.2, 0.7, 0, '#6b4a30'); R.model('chair', 0.4, 0.1, { ry: Math.PI, col: 0.5 }); R.model('chair', 0.4, -1.3, { col: 0.5 });
    charpai(R, hw - 0.55, -hd + 1.2, 0); shelf(R, 'n', -0.8, { w: 1.4, h: 1.8, items: 'mixed' });
    trunk(R, hw - 0.6, hd - 1.3, -Math.PI / 2); shrine(R, 'w', -1.8, 1.4);
    calendar(R, 'e', 0.6, 1.8, 'BANGLA ' + (1346 + (seed % 3)));
  }
  calendar(R, 'n', hw - 1.2, 1.9, '1940');
  // loot: a trinket in the trunk or almirah, money, food, sometimes a revolver's rounds
  const lootSpot = layout === 0 ? [-hw + 0.9, hd - 0.6] : [hw - 1.1, hd - 0.9];
  crackSpot(R, lootSpot[0], lootSpot[1], 'search the trunk', () => { const n = r.int(2, 12); money(n); if (r() < 0.6) { G.save.trinkets = (G.save.trinkets || 0) + 1; G.ui.toast('A silver toe-ring and a brass box. The pawnbroker might want them.'); } }, { crime: 1 });
  if (r() < 0.5) R.lootAt(r.range(-1, 1), r.range(-0.5, 0.8), { type: 'money', n: r.int(2, 8) });
  if (r() < 0.4) R.lootAt(r.range(-1, 1), r.range(-0.5, 0.8), { type: 'health', n: 25, food: true });
  if (r() < 0.12) R.lootAt(r.range(-1, 1), r.range(-0.5, 0.8), { type: 'ammo', weapon: 'revolver', n: 6 });
  const n = r() < 0.2 ? 0 : r.int(1, 3);
  R.npcs = [];
  for (let i = 0; i < n; i++) R.npcs.push({ kind: r.pick(['civ_m', 'civ_f', 'civ_f', 'worker']), x: r.range(-hw + 1, hw - 1.2), z: r.range(-hd + 1.2, hd - 1.8), face: { x: R.anchors.door.x, z: R.anchors.door.z }, resident: true });
}

export { Room };
