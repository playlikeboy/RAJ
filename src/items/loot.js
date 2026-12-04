// Weapons and loot in the world: pickups lying around, enemy drops, hidden stashes, and the
// shops (arms dealer, tailor, dhaba, dawakhana, pawn shop, safehouse stash). Owner: items agent.
import * as THREE from 'three';
import { G } from '../state.js';
import { PLACES, pavementPoint } from '../map/nav.js';
import { groundY, blocked } from '../world.js';
import { WEAPONS, ITEMS, AMMO } from './defs.js';
import { weaponModel, propModel, mats } from './models.js';
import { giveWeapon, usable, switchWeapon, ammoOf } from './weapons.js';

export const DROPS = [];
const ringG = new THREE.TorusGeometry(0.42, 0.025, 6, 24).rotateX(Math.PI / 2);
let ringM;
const RAND = (a) => a[Math.floor(Math.random() * a.length)];

/** Something to pick up: { id (weapon, ammo calibre or item), n, x, z, key (saved once taken), group }. */
export function drop(o) {
  ringM = ringM || new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
  const g = new THREE.Group(), y = groundY(o.x, o.z);
  let model;
  if (WEAPONS[o.id]) { model = weaponModel(o.id); model.rotation.set(0, Math.random() * 6.28, Math.PI / 2); model.position.y = 0.05; }
  else { model = propModel(AMMO[o.id] ? 'ammo' : 'medkit'); model.position.y = model.userData.ext[1]; }
  g.add(model);
  const ring = new THREE.Mesh(ringG, ringM); ring.position.y = 0.03; g.add(ring);
  g.position.set(o.x, y, o.z); G.scene.add(g);
  const d = { ...o, mesh: g, ring, t: Math.random() * 6, life: o.key || o.keep ? Infinity : 90 };
  DROPS.push(d);
  return d;
}
export function removeDrop(d) { const i = DROPS.indexOf(d); if (i >= 0) DROPS.splice(i, 1); G.scene.remove(d.mesh); }

function take(d) {
  const p = G.player, w = WEAPONS[d.id];
  if (w) {
    const had = p.owned[d.id];
    giveWeapon(d.id, d.n || 0);
    if (!had && !w.tool) switchWeapon(d.id);
    G.ui.toast(`${w.name}${d.n && w.clip ? ` + ${d.n} rounds` : d.n > 1 ? ` × ${d.n}` : ''}`);
  } else G.items.give(d.id, d.n || 1, true);
  G.sfx.pickup?.();
  if (d.key) { G.items.state.taken.push(d.key); }
  removeDrop(d);
}
export function updateDrops(dt) {
  const p = G.player, pp = G.playerPos();
  for (let i = DROPS.length - 1; i >= 0; i--) {
    const d = DROPS[i];
    d.t += dt; d.life -= dt;
    if (d.life <= 0) { removeDrop(d); continue; }
    d.ring.material.opacity = 0.25 + Math.sin(d.t * 3) * 0.2; d.ring.scale.setScalar(1 + Math.sin(d.t * 3) * 0.08);
    if (p.dead || p.vehicle || G.cutscene) continue;
    const dd = Math.hypot(d.x - pp.x, d.z - pp.z);
    if (dd < 1.1) take(d);
  }
  // enemies drop what they hold
  for (const q of G.peds) {
    if (!q.dead || q._dropped || !q.weapon || q.noDrop || q.faction === 'ally') continue;
    q._dropped = true;
    const w = WEAPONS[q.weapon]; if (!w || q.weapon === 'fist') continue;
    drop({ id: q.weapon, n: w.clip ? Math.ceil(w.clip * (0.4 + Math.random() * 0.6)) : 0, x: q.pos.x + 0.6, z: q.pos.z + 0.3 });
  }
}

// ---- Fixed finds: rare guns and blades hidden around the city (taken once, saved) --------
const FINDS = [
  { key: 'f_mauser', place: 'tiretta_den', id: 'mauser', n: 20 },
  { key: 'f_shotgun', place: 'village_zamindar_house', id: 'shotgun', n: 10 },
  { key: 'f_hunting', place: 'sundarbans_camp', id: 'hunting', n: 10 },
  { key: 'f_colt', place: 'park_st_jazz', id: 'colt', n: 14 },
  { key: 'f_talwar', place: 'kalighat_temple', id: 'talwar' },
  { key: 'f_bren', place: 'fort_william_gate', id: 'bren', n: 60 },
  { key: 'f_grenade', place: 'kidderpore_dock', id: 'grenade', n: 3 },
  { key: 'f_molotov', place: 'opium_godown', id: 'molotov', n: 3 },
  { key: 'f_knuckles', place: 'bhola_godown', id: 'knuckles' },
  { key: 'f_khukri', place: 'kumartuli_ghat', id: 'khukri' },
  { key: 'f_crowbar', place: 'garage', id: 'crowbar' },
  { key: 'f_binoculars', place: 'howrah_bridge_works', id: 'binoculars' },
];
/** A clear spot near a named place, the same every game. */
function spotNear(name, k = 0) {
  const a = PLACES[name]; if (!a) return null;
  for (let i = 0; i < 16; i++) {
    const ang = k * 1.7 + i * 2.4, r = 2.5 + i * 0.6, x = a.x + Math.sin(ang) * r, z = a.z + Math.cos(ang) * r;
    if (!blocked(x, z) && !blocked(x + 0.5, z) && !blocked(x, z + 0.5)) return { x, z };
  }
  return null;
}
export function placeFinds() {
  for (const d of [...DROPS]) if (d.key) removeDrop(d);
  FINDS.forEach((f, i) => { if (G.items.state.taken.includes(f.key)) return; const s = spotNear(f.place, i); if (s) drop({ ...f, ...s }); });
  placeStashes();
}

// ---- Hidden stashes: trunks with padlocks (lockpick or crowbar opens them) --------------
const STASHES = [
  { key: 's1', place: 'burrabazar_chowk', lock: false, loot: [['revolver', 12], ['bandage', 2], ['money', 60]] },
  { key: 's2', place: 'seth_gaddi', lock: true, loot: [['money', 300], ['ledger', 1], ['a455', 18]] },
  { key: 's3', place: 'tiretta_den', lock: true, loot: [['smoke', 2], ['knife', 0], ['money', 120]] },
  { key: 's4', place: 'kidderpore_dock', lock: true, loot: [['tommy', 50], ['a45', 50]] },
  { key: 's5', place: 'sealdah_station', lock: false, loot: [['rope', 0], ['sack', 0], ['chai', 2]] },
  { key: 's6', place: 'college_st_press', lock: false, loot: [['camera', 0], ['letter', 1], ['newspaper', 1]] },
  { key: 's7', place: 'kalighat_temple', lock: false, loot: [['sadhu', 1], ['food', 2], ['money', 40]] },
  { key: 's8', place: 'lalbazar', lock: true, loot: [['constable', 1], ['lockpick', 0], ['a455', 24]] },
  { key: 's9', place: 'village_square', lock: false, loot: [['shotgun', 6], ['lantern', 0]] },
  { key: 's10', place: 'esplanade_tram_depot', lock: true, loot: [['grenade', 2], ['cutters', 0], ['money', 150]] },
  { key: 's11', place: 'victoria_memorial', lock: true, loot: [['officer', 1], ['colt', 14]] },
  { key: 's12', place: 'cinema', lock: false, loot: [['poster', 1], ['molotov', 2], ['bottle', 2]] },
];
export const TRUNKS = [];
function trunkModel(lock) {
  const m = mats(), g = new THREE.Group();
  const add = (mat, w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); };
  add(m.olive, 0.9, 0.42, 0.5, 0, 0.21, 0); add(m.brass, 0.92, 0.04, 0.52, 0, 0.43, 0); add(m.leather, 0.06, 0.44, 0.52, -0.3, 0.22, 0); add(m.leather, 0.06, 0.44, 0.52, 0.3, 0.22, 0);
  if (lock) add(m.brass, 0.07, 0.08, 0.03, 0, 0.33, 0.27);
  const tarp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.7), m.jute); tarp.position.y = 0.47; tarp.rotation.z = 0.08; g.add(tarp);
  return g;
}
function placeStashes() {
  for (const t of TRUNKS) G.scene.remove(t.mesh); TRUNKS.length = 0;
  STASHES.forEach((s, i) => {
    if (G.items.state.opened.includes(s.key)) return;
    const p = spotNear(s.place, i + 7); if (!p) return;
    const mesh = trunkModel(s.lock); mesh.position.set(p.x, groundY(p.x, p.z), p.z); mesh.rotation.y = i * 1.3; G.scene.add(mesh);
    TRUNKS.push({ ...s, ...p, mesh });
  });
}
export function nearestTrunk(x, z, r = 1.6) { return TRUNKS.find((t) => Math.hypot(t.x - x, t.z - z) < r) || null; }
export function openTrunk(t, tool) {
  const p = G.player;
  if (t.lock && !tool) {
    if (p.owned.lockpick) tool = 'lockpick'; else if (p.owned.crowbar) tool = 'crowbar';
    else { G.ui.toast('Padlocked. A lockpick or a crowbar would open it.'); G.sfx.click?.(); return false; }
  }
  if (t.lock && tool === 'crowbar') { G.sfx.punch?.(t, true); G.items.emit('noise', { x: t.x, z: t.z }); }
  const got = [];
  for (const [id, n] of t.loot) {
    if (id === 'money') { G.money += n; got.push(`₹${n}`); continue; }
    if (WEAPONS[id]) { giveWeapon(id, n); got.push(WEAPONS[id].name); }
    else { G.items.give(id, n || 1, true); got.push((ITEMS[id] || AMMO[id] || { name: id }).name); }
  }
  G.ui.toast(`Stash: ${got.join(', ')}`); G.sfx.cash?.();
  G.items.state.opened.push(t.key);
  G.scene.remove(t.mesh); TRUNKS.splice(TRUNKS.indexOf(t), 1);
  G.items.emit('stash', { key: t.key });
  return true;
}

/** Random melee weapons (and rarely a revolver) near a market cluster. */
export function scatterWeapons(x, z, group) {
  if (Math.random() < 0.6) { const q = pavementPoint(x, z, 3, 22); if (q) drop({ id: RAND(['lathi', 'bat', 'rod', 'knife', 'lathi', 'bat', 'knuckles', 'rod']), x: q.x, z: q.z, group }); }
  if (Math.random() < 0.08) { const q = pavementPoint(x, z, 5, 22); if (q) drop({ id: RAND(['revolver', 'bomb', 'molotov']), n: 3 + Math.floor(Math.random() * 4), x: q.x, z: q.z, group }); }
}
export function clearGroup(g) { for (const d of [...DROPS]) if (d.group === g) removeDrop(d); }
/** A broken crate sometimes holds something. */
export function lootAt(x, z) {
  const p = G.player, guns = Object.keys(p.owned).filter((k) => WEAPONS[k] && WEAPONS[k].ammo), r = Math.random();
  if (r < 0.4) G.addPickup?.({ type: 'money', n: 2 + Math.floor(Math.random() * 15), x, z });
  else if (r < 0.65 && guns.length) { const w = WEAPONS[RAND(guns)]; drop({ id: w.ammo, n: w.clip, x, z }); }
  else if (r < 0.85) drop({ id: RAND(['bandage', 'chai', 'food']), n: 1, x, z });
  else drop({ id: RAND(['bottle', 'brick', 'rope', 'knife']), n: 1, x, z });
}

// ---- Shops -------------------------------------------------------------------------------
let cat = null;
function buy(price, fn) { return () => { if (G.money < price) { G.ui.toast('Not enough rupees.'); G.sfx.click?.(); return; } G.money -= price; fn(); G.sfx.cash?.(); }; }
const back = () => ({ label: '◂ Back', act: () => { cat = null; } });
function armsDealer() {
  const p = G.player, mi = G.save.mission || 0;
  const sells = (slot) => Object.values(WEAPONS).filter((w) => w.slot === slot && w.price && !w.rare && (w.mi || 0) <= mi && !w.tool);
  if (!cat) {
    const cats = [['melee', 'Blades and sticks'], ['pistol', 'Pistols'], ['long', 'Long guns'], ['auto', 'Automatic guns'], ['ammo', 'Ammunition'], ['thrown', 'Bombs and bottles'], ['tool', 'Tools of the trade']];
    const it = cats.filter(([c]) => c === 'ammo' || c === 'tool' || sells(c).length).map(([c, label]) => ({ label: `${label} ▸`, act: () => { cat = c; } }));
    if (it.length < 3) it.push({ label: '"Guns? Come back when Bhola Da vouches for you."', act: () => {} });
    return it;
  }
  const it = [back()];
  if (cat === 'ammo') {
    const seen = new Set();
    for (const w of Object.values(WEAPONS)) if (w.ammo && p.owned[w.id] && !seen.has(w.ammo)) { seen.add(w.ammo); const n = w.clip >= 30 ? 50 : w.clip * 2, price = Math.ceil(n * (w.dmg / 40) * 0.8 + 4); it.push({ label: `${AMMO[w.ammo].name} × ${n}  (have ${ammoOf(w.id)})`, price, act: buy(price, () => { p.ammo[w.id] += n; }) }); }
    if (it.length === 1) it.push({ label: 'Buy a gun first.', act: () => {} });
    return it;
  }
  if (cat === 'tool') {
    for (const w of Object.values(WEAPONS)) if (w.tool && w.price && !p.owned[w.id]) it.push({ label: w.name, price: w.price, act: buy(w.price, () => { giveWeapon(w.id); G.ui.toast(`${w.name} — in your tools (6, or Tab).`); }) });
    return it.slice(0, 9);
  }
  for (const w of sells(cat)) {
    if (w.thrown) { const n = 3; it.push({ label: `${w.name} × ${n}  (have ${ammoOf(w.id)})`, price: w.price * n, act: buy(w.price * n, () => giveWeapon(w.id, n)) }); }
    else if (!p.owned[w.id]) it.push({ label: w.name, price: w.price, act: buy(w.price, () => giveWeapon(w.id, w.clip ? w.clip * 2 : 0)) });
  }
  if (it.length === 1) it.push({ label: 'You have everything here.', act: () => {} });
  return it.slice(0, 9);
}
function stashMenu() {
  const p = G.player, st = G.items.state.stash, it = [back()];
  const w = WEAPONS[p.cur];
  if (p.cur !== 'fist' && w && !w.stack && !w.thrown) it.push({ label: `Put away: ${w.name}`, act: () => { st[p.cur] = (st[p.cur] || 0) + 1; delete p.owned[p.cur]; switchWeapon('fist'); } });
  for (const id of Object.keys(st)) if (st[id] > 0) it.push({ label: `Take: ${WEAPONS[id] ? WEAPONS[id].name : id}`, act: () => { st[id]--; if (!st[id]) delete st[id]; giveWeapon(id); } });
  if (it.length === 1) it.push({ label: 'The stash is empty. Hold a weapon to put it away.', act: () => {} });
  return it.slice(0, 9);
}
/** Called from game.js shopItems: returns the item list for a shop, extending the base list. */
export function shopItems(s, base) {
  const p = G.player, mi = G.save.mission || 0;
  if (s.type === 'gun') return armsDealer();
  if (s.type === 'safe') { if (cat === 'stash') return stashMenu(); return [...base, { label: 'Open the stash (keep guns safe from the police) ▸', act: () => { cat = 'stash'; } }]; }
  if (s.type === 'tailor') {
    const it = [...base];
    for (const id of ['coolie', 'waiter', 'sadhu', 'constable', 'officer']) {
      const d = ITEMS[id]; if (G.items.has(id) || (d.police && mi < 8)) continue;
      it.push({ label: `Disguise: ${d.name}`, price: d.price, act: buy(d.price, () => { G.items.give(id, 1); G.ui.toast(`${d.name}. Wear it from the wheel (Tab).`); }) });
    }
    return it.slice(0, 9);
  }
  if (s.type === 'dhaba') return [...base, { label: 'Chai in a kulhar, to carry (C to drink)', price: 1, act: buy(1, () => G.items.give('chai', 1)) }, { label: 'Food parcel, to carry', price: 3, act: buy(3, () => G.items.give('food', 1)) }];
  if (s.type === 'pharmacy') return ['bandage', 'medicine'].map((id) => ({ label: `${ITEMS[id].name}  (have ${G.items.count(id)})`, price: ITEMS[id].price, act: buy(ITEMS[id].price, () => G.items.give(id, 1)) }));
  if (s.type === 'pawn') {
    const it = [];
    for (const id of ['rope', 'sack', 'lockpick', 'cutters', 'crowbar', 'camera', 'binoculars', 'lantern']) if (!p.owned[id]) { const w = WEAPONS[id]; it.push({ label: w.name, price: w.price, act: buy(w.price, () => giveWeapon(id)) }); }
    const sell = ['newspaper', 'poster', 'photo'].filter((id) => G.items.count(id) > 0);
    for (const id of sell) it.push({ label: `Sell: ${ITEMS[id].name}`, act: () => { G.items.take(id, 1); G.money += 5; G.sfx.cash?.(); } });
    if (!it.length) it.push({ label: '"Nothing more for you today, bhai."', act: () => {} });
    return it.slice(0, 9);
  }
  return base;
}
export function resetShopCat() { cat = null; }

/** Extra shops this area runs itself (markers + E prompt). */
export const MY_SHOPS = [
  { place: 'dawakhana', type: 'pharmacy', name: 'Dawakhana (medicine)', ch: '✚', color: '#ff8a8a' },
  { place: 'pawn_shop', type: 'pawn', name: 'Pawn shop (tools)', ch: '¤', color: '#e0c070' },
];
export function initShops() {
  for (const s of MY_SHOPS) {
    const a = PLACES[s.place]; if (!a) continue;
    s.x = a.x; s.z = a.z;
    G.addMarker?.({ x: s.x, z: s.z, r: 1.5, h: 1.2, color: s.color });
    G.blips.push({ x: s.x, z: s.z, ch: s.ch, color: s.color, small: true, name: s.name });
  }
}
export function nearShop(x, z) { return MY_SHOPS.find((s) => s.x !== undefined && Math.hypot(s.x - x, s.z - z) < 2.1) || null; }
export { usable };
