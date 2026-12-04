// Feature area: items. Owner: the items agent (docs/PLAN.md section 8).
// Weapons and tools, physics props (pick up, carry, throw, break), inventory with a weapon
// wheel, disguises, stashes and shops. Public API: G.items (see below and docs/MANUAL.md).
import * as THREE from 'three';
import { register } from '../core/systems.js';
import { G } from '../state.js';
import { WEAPONS, ITEMS, AMMO, describe } from './defs.js';
import { GLTF, GLTF_FILES, mats, weaponModel, propModel } from './models.js';
import { stepBodies, clearBodies, BODIES } from './physics.js';
import { sfx, initFx, updateFx, clearFx, inSmoke } from './fx.js';
import { zoneAt } from '../map/layout.js';
import { giveWeapon, switchWeapon, usable, wrapAmmo, ammoOf, updateHeld, updateWeapons, clearThrown, hold } from './weapons.js';
import { PK, PROPS, SETS, carry, spawnProp, spawnSet, pickUp, dropCarry, nearestProp, updateProps, updateScatter, resetProps, blastProps, knock, throwProp } from './props.js';
import { DROPS, drop, removeDrop, updateDrops, placeFinds, nearestTrunk, openTrunk, scatterWeapons, clearGroup, lootAt, shopItems, resetShopCat, initShops, nearShop } from './loot.js';
import { initWheel, updateWheel, updateHud } from './wheel.js';

const SAVE_KEY = 'raj1940.items.v1';
const state = { inv: {}, disguise: null, stash: {}, taken: [], opened: [] };
const listeners = {};
let regen = 0, lastOwned = null, promptSeen = false, light = null, outfit = null;

// ---- Inventory --------------------------------------------------------------------------
function count(id) {
  const p = G.player;
  if (WEAPONS[id]) return !p || !p.owned[id] ? 0 : WEAPONS[id].thrown || WEAPONS[id].stack ? ammoOf(id) : 1;
  if (AMMO[id]) return p ? p.ammo[id] || 0 : 0;
  if (id === 'money') return G.money;
  return state.inv[id] || 0;
}
function give(id, n = 1, quiet = false) {
  const p = G.player;
  if (id === 'money') { G.money += n; return true; }
  if (WEAPONS[id]) { const w = WEAPONS[id]; giveWeapon(id, w.thrown || w.stack ? n : n > 1 ? n : 0); return true; }
  if (AMMO[id]) { p.ammo = wrapAmmo(p.ammo); p.ammo[id] += n; if (!quiet) G.ui.toast?.(`${AMMO[id].name} + ${n}`); return true; }
  state.inv[id] = (state.inv[id] || 0) + n;
  if (!quiet) G.ui.toast?.(`Got: ${describe(id).name}${n > 1 ? ` × ${n}` : ''}`);
  emit('give', { id, n });
  return true;
}
function take(id, n = 1) {
  const p = G.player;
  if (count(id) < n) return false;
  if (id === 'money') { G.money -= n; return true; }
  if (WEAPONS[id]) {
    const w = WEAPONS[id];
    if (w.thrown || w.stack) { p.ammo[id] = ammoOf(id) - n; if (ammoOf(id) <= 0 && p.cur === id) switchWeapon('fist'); }
    else { delete p.owned[id]; if (p.cur === id) { p.cur = 'fist'; } }
    return true;
  }
  if (AMMO[id]) { p.ammo[id] -= n; return true; }
  state.inv[id] -= n; if (state.inv[id] <= 0) delete state.inv[id];
  if (state.disguise === id && !state.inv[id]) undress();
  return true;
}
function use(id) {
  const it = ITEMS[id], p = G.player;
  if (!it || it.kind !== 'food' || !count(id)) return false;
  if (p.hp >= p.maxHp && !it.regen) { G.ui.toast?.('You are not hurt.'); return false; }
  take(id, 1); p.hp = Math.min(p.maxHp, p.hp + it.heal); if (it.regen) regen = 10;
  sfx('drink', [], 'pickup', []);
  G.ui.toast?.(`${it.name}: + ${it.heal} health`);
  emit('use', { id });
  return true;
}
/** Drink or eat the smallest thing that fills the gap (C key). */
function quickHeal() {
  const p = G.player, gap = p.maxHp - p.hp;
  const foods = Object.keys(ITEMS).filter((k) => ITEMS[k].kind === 'food' && count(k) > 0).sort((a, b) => ITEMS[a].heal - ITEMS[b].heal);
  if (!foods.length) { G.ui.toast?.('Nothing to eat or drink. Buy chai at a dhaba.'); return; }
  use(foods.find((k) => ITEMS[k].heal >= gap) || foods[foods.length - 1]);
}

// ---- Disguises --------------------------------------------------------------------------
const OUTFIT = {
  coolie: { top: '#b3261e', bottom: '#e8e2d2', hat: '#b3261e', badge: '#d9b65a' },
  constable: { top: '#27375e', bottom: '#27375e', hat: '#e0b23a' },
  waiter: { top: '#f4f1e6', bottom: '#f4f1e6', hat: '#f4f1e6', badge: '#b3261e' },
  officer: { top: '#b9ad7a', bottom: '#b9ad7a', hat: '#8f855a', cap: true },
  sadhu: { top: '#e0791f', bottom: '#e0791f', beard: true },
};
const DISGUISE_LOOK = { coolie: 'coolie', constable: 'police', waiter: 'babu', officer: 'officer', sadhu: 'lungiwala' };
function wear(id) {
  if (!ITEMS[id] || ITEMS[id].kind !== 'disguise' || !count(id)) return false;
  undress(true);
  state.disguise = id;
  const ch = G.player.ch;
  if (ch.c && G.chars && G.chars.look) { const lk = G.chars.look(DISGUISE_LOOK[id] || 'worker'); if (lk) { ch.c.restyle(lk); outfit = { chars: true }; } } // [lead] skinned player
  else if (ch.setOutfit) ch.setOutfit(id);
  else if (G.chars && G.chars.setOutfit) G.chars.setOutfit(ch, id);
  else if (ch.P) {
    const o = OUTFIT[id], P = ch.P, m = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
    outfit = { mats: ['body', 'armL', 'armR', 'legL', 'legR'].map((k) => [k, P[k] && P[k].material]), extra: [] };
    P.body.material = m(o.top); P.armL.material = P.armR.material = m(o.top); P.legL.material = P.legR.material = m(o.bottom);
    const box = (c, w, h, d, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m(c)); b.position.set(x, y, z); b.castShadow = true; ch.g.add(b); outfit.extra.push(b); };
    if (o.hat && !o.cap) box(o.hat, 0.33, 0.17, 0.33, 0, 1.87, 0);
    if (o.cap) { box(o.hat, 0.28, 0.08, 0.3, 0, 1.85, 0); box('#2a2416', 0.24, 0.02, 0.12, 0, 1.82, 0.18); }
    if (o.badge) box(o.badge, 0.1, 0.1, 0.02, 0.12, 1.35, 0.145);
    if (o.beard) box('#e8e2d2', 0.22, 0.18, 0.07, 0, 1.55, 0.12);
  }
  if (G.wanted > 0 && G.wanted <= 2 && G.unseen > 1.5) { G.setHeat?.(0); G.ui.toast?.('In these clothes the police look straight past you.'); }
  else G.ui.toast?.(`Disguise: ${ITEMS[id].name}`);
  emit('disguise', { id });
  return true;
}
function undress(silent) {
  if (!state.disguise) return;
  const ch = G.player.ch;
  if (ch.setOutfit) ch.setOutfit(null);
  else if (G.chars && G.chars.setOutfit) G.chars.setOutfit(ch, null);
  if (outfit && outfit.chars) { if (ch.c && G.chars) ch.c.restyle(G.chars.look('arjun')); outfit = null; } // [lead]
  if (outfit) { for (const [k, mt] of outfit.mats) if (ch.P[k] && mt) ch.P[k].material = mt; for (const b of outfit.extra) ch.g.remove(b); outfit = null; }
  state.disguise = null;
  if (!silent) { G.ui.toast?.('Back in your own clothes.'); emit('disguise', { id: null }); }
}
/** How suspicious the player looks at (x, z): 1 = normal, lower in a fitting disguise. */
function suspicion(x, z) {
  const d = state.disguise && ITEMS[state.disguise]; if (!d) return 1;
  let zone = null;
  try { zone = zoneAt(x, z); } catch (e) { zone = null; }
  return zone && d.places.includes(zone) ? 0.25 : 0.6;
}

// ---- Events -----------------------------------------------------------------------------
function on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); return () => off(ev, fn); }
function off(ev, fn) { const l = listeners[ev]; if (l) { const i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); } }
function emit(ev, data) { for (const fn of [...(listeners[ev] || [])]) { try { fn(data); } catch (e) { console.error('[items.' + ev + ']', e); } } }

function list() {
  const p = G.player, out = [];
  if (p) {
    for (const id of Object.keys(p.owned)) if (WEAPONS[id] && usable(id)) out.push({ id, kind: WEAPONS[id].tool ? 'tool' : 'weapon', name: WEAPONS[id].name, n: count(id) });
    for (const id of Object.keys(AMMO)) if (count(id) > 0) out.push({ id, kind: 'ammo', name: AMMO[id].name, n: count(id) });
  }
  for (const id of Object.keys(state.inv)) out.push({ ...describe(id), n: state.inv[id], worn: state.disguise === id });
  return out;
}
function pockets() {
  const l = list(), it = [];
  for (const e of l) {
    if (e.kind === 'food') it.push({ label: `${e.name} × ${e.n} — eat / drink`, act: () => use(e.id) });
    else if (e.kind === 'disguise') it.push({ label: `${e.name}${e.worn ? ' (wearing) — take off' : ' — wear'}`, act: () => (e.worn ? undress() : wear(e.id)) });
  }
  const other = l.filter((e) => !['food', 'disguise', 'weapon', 'tool'].includes(e.kind)).map((e) => `${e.name}${e.n > 1 ? ' × ' + e.n : ''}`);
  const tools = l.filter((e) => e.kind === 'tool').map((e) => e.name);
  if (tools.length) it.push({ label: `Tools: ${tools.join(', ')}`, act: () => {} });
  if (other.length) it.push({ label: other.join(' · '), act: () => {} });
  it.push({ label: `Banned pamphlets: ${(G.save.pamphlets || []).length}`, act: () => {} });
  return it.slice(0, 9);
}

/** Public API for missions, interiors and other areas. */
G.items = {
  state, WEAPONS, ITEMS, wheelOpen: false,
  has: (id) => count(id) > 0, count, give, take, use, list, suspicion, on, off, emit,
  equip(id) {
    if (WEAPONS[id]) { if (!G.player.owned[id]) return false; return switchWeapon(id); }
    if (ITEMS[id] && ITEMS[id].kind === 'disguise') return wear(id);
    if (ITEMS[id] && ITEMS[id].kind === 'food') return use(id);
    return false;
  },
  wear, undress,
  get disguise() { return state.disguise; },
  set disguise(id) { if (id) wear(id); else undress(); },
  /** World pickups and props for missions / interiors. */
  drop: (id, x, z, n = 0, o = {}) => drop({ id, x, z, n, keep: true, ...o }),
  spawnProp, spawnSet, knock, lootAt, scatterWeapons, clearGroup,
  carrying: () => (carry ? carry.kind : null),
  shopItems, inSmoke,
  weaponModel, propModel,
};

// ---- Save / load ------------------------------------------------------------------------
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, dur: G.player.dur || {} })); } catch (e) { /* storage unavailable */ }
}
function load(cont) {
  let s = null;
  if (cont) { try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { s = null; } }
  state.inv = (s && s.inv) || {}; state.stash = (s && s.stash) || {}; state.taken = (s && s.taken) || []; state.opened = (s && s.opened) || [];
  const dis = s && s.disguise; state.disguise = null; outfit = null;
  const p = G.player; p.dur = (s && s.dur) || {}; p.ammo = wrapAmmo(p.ammo);
  if (dis && state.inv[dis]) wear(dis);
}

// ---- Prompts, keys, light ------------------------------------------------------------------
function interact() {
  const p = G.player;
  if (G.menuOpen || G.cutscene || p.dead || p.vehicle || G.ui.dialogActive?.()) return;
  if (carry) {
    if (!promptSeen) G.ui.prompt(`Carrying a ${PK[carry.kind].name} — click to throw · E to put down`);
    if (G.pressed.KeyE) dropCarry();
    return;
  }
  if (promptSeen) return;
  const s = nearShop(p.pos.x, p.pos.z);
  if (s) { G.ui.prompt(`E — ${s.name}`); if (G.pressed.KeyE) G.ui.menu(s.name, () => shopItems(s, [])); return; }
  const t = nearestTrunk(p.pos.x, p.pos.z);
  if (t) { G.ui.prompt(t.lock ? 'E — force the padlocked trunk' : 'E — open the trunk'); if (G.pressed.KeyE) openTrunk(t); return; }
  const pr = nearestProp(p.pos.x, p.pos.z);
  if (pr) { G.ui.prompt(`E — ${PK[pr.kind].weapon ? 'take' : 'pick up'} the ${PK[pr.kind].name}`); if (G.pressed.KeyE) pickUp(pr); }
}
function hudText() {
  const p = G.player, w = WEAPONS[p.cur], out = [];
  if (carry) out.push(`Carrying: <i>${PK[carry.kind].name}</i>`);
  else if (w && (w.thrown || w.stack)) out.push(`<i>× ${ammoOf(p.cur)}</i>${w.throwable ? ' · right click + click to throw' : ''}`);
  if (w && w.dur && !carry) out.push(`${'▮'.repeat(Math.max(0, (p.dur && p.dur[p.cur]) || w.dur))} until it breaks`);
  if (state.disguise) out.push(`Disguise: <i>${ITEMS[state.disguise].name}</i>`);
  if (regen > 0) out.push('Medicine working…');
  return out.join('<br>');
}

register({
  name: 'items',
  order: 60,
  preload(assets) {
    for (const f of GLTF_FILES) assets.preload(() => assets.gltf(`assets/items/${f}.glb`).then((g) => { GLTF[f] = g; }));
  },
  init() {
    mats(); initFx(); initWheel(); initShops();
    G.player.ammo = wrapAmmo(G.player.ammo); lastOwned = G.player.owned;
    const op = G.ui.prompt; G.ui.prompt = (t) => { if (t) promptSeen = true; op(t); };
    const om = G.ui.menu; G.ui.menu = (t, fn) => { resetShopCat(); om(t, fn); };
    const os = G.saveGame; if (os) G.saveGame = () => { os(); save(); };
    const ox = G.explode;
    if (ox) G.explode = (pos, r, dmg, by) => {
      ox(pos, r, dmg, by); blastProps(pos, r, dmg);
      for (const q of G.peds) { if (q.dead) continue; const dx = q.pos.x - pos.x, dz = q.pos.z - pos.z, d = Math.hypot(dx, dz); if (d < r * 1.5) knock(q, dx, dz, 3); }
    };
    const oc = G.crime; if (oc) G.crime = (n) => oc(state.disguise ? n * 0.5 : n);
    light = new THREE.PointLight(0xffb060, 0, 14, 1.6); G.scene.add(light);
  },
  onStart(cont) {
    resetProps(); clearBodies(); clearThrown(); clearFx();
    for (const d of [...DROPS]) removeDrop(d);
    undress(true);
    load(cont);
    lastOwned = G.player.owned;
    placeFinds();
  },
  update(dt) {
    if (!G.started) return;
    const p = G.player;
    // police kept your guns on arrest: tools stay with you
    if (p.owned !== lastOwned) { if (lastOwned) for (const k of Object.keys(lastOwned)) if (WEAPONS[k] && WEAPONS[k].tool && !WEAPONS[k].melee) p.owned[k] = true; lastOwned = p.owned; p.ammo = wrapAmmo(p.ammo); }
    stepBodies(dt); updateProps(dt); updateScatter(dt); updateDrops(dt); updateWeapons(dt); updateFx(dt);
    updateWheel(dt);
    if (!G.cutscene && !p.dead) {
      interact();
      if (G.pressed.KeyB) quickHeal();
      if (G.pressed.KeyI && !G.menuOpen) G.ui.menu('POCKETS', pockets);
    }
    if (regen > 0) { regen -= dt; p.hp = Math.min(p.maxHp, p.hp + 2 * dt); }
    if (G.items._shutter > 0) G.items._shutter -= dt;
    promptSeen = false;
  },
  lateUpdate() {
    if (!G.started) return;
    const p = G.player, w = WEAPONS[p.cur];
    updateHeld();
    // lantern light from the hand or from a carried lantern
    const lit = !p.vehicle && ((p.cur === 'lantern' && !carry) || (carry && carry.kind === 'lantern'));
    if (lit) { const src = carry ? carry.mesh : p.ch._heldObj; if (src) src.getWorldPosition(light.position); light.intensity = 3 + G.night * 14; } else light.intensity = 0;
    // scopes, binoculars and the camera viewfinder
    let sk = null;
    if (w && w.scope && p.aiming && !p.vehicle && !carry) {
      sk = p.cur === 'binoculars' ? 'bino' : p.cur === 'camera' ? 'cam' : 'scope';
      G.camera.fov = w.scope; G.camera.updateProjectionMatrix();
    }
    updateHud(hudText(), sk, G.items._shutter > 0);
    if (G.items._test) G.items._test.late();
  },
  test,
});

// ---- Test scene: ?test=items (armoury table and a firing range) --------------------------
async function test({ G: g }) {
  const { pv } = await import('../world.js');
  const p = g.player, o = pv(5, 1), z0 = o.z + 8.2; // stand on the road in front of the start
  const ld = document.getElementById('loading'); if (ld) ld.style.display = 'none';
  g.noCrime = true; g.time = 11 * 60; g.save = { mission: 36, pamphlets: [], done: false };
  for (const q of [...g.peds]) q.remove();
  p.pos.set(o.x, 0, z0);
  resetProps(); placeFinds();
  // the armoury table
  const ids = Object.keys(WEAPONS).filter((k) => k !== 'fist');
  const tx = o.x - 3.2, tz = z0 + 2.6, table = new THREE.Group(), m = mats();
  const top = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.08, 1.6), m.plank); top.position.y = 0.86; top.castShadow = top.receiveShadow = true; table.add(top);
  for (const [x, zz] of [[-3.1, -0.7], [3.1, -0.7], [-3.1, 0.7], [3.1, 0.7]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), m.wood); l.position.set(x, 0.43, zz); table.add(l); }
  ids.forEach((id, i) => {
    const row = Math.floor(i / 10), col = i % 10, mdl = weaponModel(id);
    mdl.rotation.set(0, Math.PI / 2, Math.PI / 2); mdl.position.set(-2.9 + col * 0.64, 0.95, -0.55 + row * 0.55);
    table.add(mdl);
    const c = document.createElement('canvas'); c.width = 256; c.height = 48; const x2 = c.getContext('2d');
    x2.fillStyle = 'rgba(20,12,6,.8)'; x2.fillRect(0, 0, 256, 48); x2.fillStyle = '#f1e3b5'; x2.font = 'bold 26px Georgia'; x2.textAlign = 'center'; x2.fillText(WEAPONS[id].name, 128, 33);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false })); sp.scale.set(0.6, 0.11, 1); sp.position.set(-2.9 + col * 0.64, 1.0, -0.78 + row * 0.55); table.add(sp);
  });
  table.position.set(tx, 0, tz); g.scene.add(table);
  // the range: straw dummies down the road, a stall and some bottles on a crate
  const dummies = [];
  for (let i = 0; i < 3; i++) {
    const x = o.x + 11 + i * 4, z = z0 + (i - 1) * 2.2, d = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.2, 10), m.straw); body.position.y = 1.1; d.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), m.jute); head.position.y = 1.85; d.add(head);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 6), m.wood); post.position.y = 0.3; d.add(post);
    d.position.set(x, 0, z); d.traverse((q) => { q.castShadow = true; }); g.scene.add(d);
    const t = { pos: d.position, r: 0.45, y: 1.3, hp: 1e9, model: d, damage(n) { this.model.rotation.z = Math.min(0.5, this.model.rotation.z + n * 0.004); G.fx.blood?.({ x: this.pos.x, z: this.pos.z }); } };
    g.targets.push(t); dummies.push(t);
  }
  spawnSet('stall', o.x + 8, z0 - 4.2, 0, 'test');
  spawnProp('crate', o.x + 7, z0 + 3.2, { group: 'test' });
  for (let i = 0; i < 3; i++) spawnProp('bottle', o.x + 6.85 + i * 0.13, z0 + 3.2, { group: 'test', y: groundY0() + 0.52 + 0.15 });
  for (const k of ['brick', 'kulhar', 'mango', 'chair', 'lantern', 'sack', 'pot', 'bat']) spawnProp(k, o.x + 2 + Math.random() * 3, z0 - 1.6 - Math.random() * 1.5, { group: 'test' });
  function groundY0() { return 0.02; }
  for (const id of ['coolie', 'constable', 'waiter', 'officer', 'sadhu', 'chai', 'bandage', 'medicine']) give(id, 2, true);
  // script: throw a bottle, then fire every gun at the dummies, then a grenade into the stall
  const guns = ['revolver', 'colt', 'mauser', 'shotgun', 'rifle', 'hunting', 'tommy', 'bren'];
  const steps = [];
  const click = (down) => setTimeout(() => dispatchEvent(new MouseEvent(down ? 'mousedown' : 'mouseup', { button: 0 })), 0); // after the frame, like a real click
  const aimAt = (t) => { g.cam.yaw = Math.atan2(t.pos.x - p.pos.x, t.pos.z - p.pos.z); g.cam.pitch = -0.04; };
  steps.push([0.3, () => { give('bottle', 2); switchWeapon('bottle'); aimAt(dummies[0]); g.mouse.r = true; }]);
  steps.push([0.9, () => click(true)], [1.0, () => click(false)]);
  let t0 = 1.6;
  guns.forEach((id, i) => {
    steps.push([t0, () => { giveWeapon(id, 60); switchWeapon(id); aimAt(dummies[i % 3]); g.mouse.r = true; }]);
    steps.push([t0 + 0.3, () => click(true)], [t0 + (WEAPONS[id].slot === 'auto' ? 0.9 : 0.75), () => click(false)]);
    t0 += 1.1;
  });
  steps.push([t0, () => { give('grenade', 2); switchWeapon('grenade'); g.cam.yaw = Math.atan2(8, -4.2); g.cam.pitch = 0.15; g.mouse.r = false; }], [t0 + 0.2, () => click(true)], [t0 + 0.3, () => click(false)]);
  steps.push([t0 + 1.0, () => { switchWeapon('tommy'); aimAt(dummies[1]); g.mouse.r = true; }]);
  const only = g.params.get('gun');
  if (only) { // jump straight to one weapon (slow machines): bottle, grenade, molotov or a gun id
    steps.length = 0;
    const aim0 = WEAPONS[only].thrown ? () => { g.cam.yaw = Math.atan2(8, -4.2); g.cam.pitch = -0.12; } : () => aimAt(dummies[0]);
    steps.push([0.1, () => { giveWeapon(only, 60); give(only, 2); switchWeapon(only); aim0(); g.mouse.r = !WEAPONS[only].thrown; }], [0.4, () => click(true)], [WEAPONS[only].slot === 'auto' ? 1.4 : 0.5, () => click(false)]);
  }
  const view = g.params.get('cam'), fast = +g.params.get('fast') || 1;
  g.debugSteps = fast;
  let clock = 0;
  G.items._test = {
    late() {
      clock += g.dt * fast;
      while (steps.length && steps[0][0] <= clock) { steps.shift()[1](); }
      for (const v of [...g.vehicles]) if (Math.hypot(v.pos.x - p.pos.x, v.pos.z - p.pos.z) < 70) v.remove();
      for (const q of [...g.peds]) if (!q.mission && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 25) q.remove();
      if (view === 'table') { g.camera.position.set(tx + 0.2, 3.1, tz - 2.6); g.camera.lookAt(tx, 0.9, tz); g.camera.fov = 55; g.camera.updateProjectionMatrix(); }
      else if (view === 'side') { g.camera.position.set(p.pos.x + 1.2, 1.6, p.pos.z - 2.6); g.camera.lookAt(p.pos.x + 0.9, 1.3, p.pos.z); g.camera.fov = 50; g.camera.updateProjectionMatrix(); }
      else if (view === 'range') { g.camera.position.set(o.x + 4, 5.5, z0 - 9); g.camera.lookAt(o.x + 9, 0.8, z0); g.camera.fov = 60; g.camera.updateProjectionMatrix(); }
    },
  };
}
export { BODIES, PROPS, SETS, hold, throwProp };
