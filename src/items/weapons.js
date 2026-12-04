// Player weapons: switching, melee, guns (hitscan, spread, recoil, reload), thrown weapons,
// tools, and the models held in hands (player and armed NPCs). Owner: items agent.
// Moved here from src/game.js; game.js re-exports WEAPONS, WORDER and giveWeapon.
import * as THREE from 'three';
import { G } from '../state.js';
import { WEAPONS, WORDER, SLOTS } from './defs.js';
import { rayHitWorld, los } from '../world.js';
import { panic } from '../actors.js';
import { weaponModel } from './models.js';
import { sfx, muzzleFlash, ejectCasing, impact, shatter, addFire, addSmoke } from './fx.js';
import { addBody, removeBody } from './physics.js';
import { carry, throwProp, spawnProp, rayProps, meleeProps, damageProp, damageSet, knock, PK } from './props.js';
import { shardsFor } from './models.js';

export { WEAPONS, WORDER };
const rand = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const turnTo = (c, t, m) => { let d = (t - c) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; return c + Math.max(-m, Math.min(m, d)); };

// ---- Ammo: pooled by calibre, readable by weapon key (p.ammo.revolver still works) ------
const IS = Symbol('ammo');
const akey = (k) => (typeof k === 'string' && WEAPONS[k] && WEAPONS[k].ammo) || k;
export function wrapAmmo(o) {
  if (o && o[IS]) return o;
  const t = {};
  for (const k of Object.keys(o || {})) { const kk = akey(k); t[kk] = (t[kk] || 0) + (+o[k] || 0); }
  return new Proxy(t, {
    get(tt, k) { if (k === IS) return true; if (typeof k === 'symbol') return tt[k]; return tt[akey(k)] || 0; },
    set(tt, k, v) { tt[akey(k)] = v; return true; },
  });
}
/** Rounds or count left for a weapon (thrown weapons and bottles count themselves). */
export const ammoOf = (id) => G.player.ammo[id] || 0;

// ---- Give / switch ---------------------------------------------------------------------
export function giveWeapon(w, n = 0) {
  const p = G.player, d = WEAPONS[w]; if (!d) return;
  p.ammo = wrapAmmo(p.ammo);
  const fresh = !p.owned[w];
  p.owned[w] = true;
  if (d.clip && fresh) p.clip[w] = d.clip;
  if (d.thrown || d.stack) p.ammo[w] += n || 1;
  else if (n) p.ammo[w] += n;
  if (d.dur && !p.dur) p.dur = {};
  if (d.dur && !(p.dur[w] > 0)) p.dur[w] = d.dur;
  if (fresh && !d.tool && !G.cutscene) switchWeapon(w);
}
export function usable(w) {
  const p = G.player, d = WEAPONS[w];
  if (!d || !p.owned[w]) return false;
  if (d.thrown || d.stack) return ammoOf(w) > 0;
  return true;
}
export function switchWeapon(w) {
  const p = G.player;
  if (!usable(w)) return false;
  if (p.cur !== w) { p.cur = w; p.reload = 0; G.sfx.click?.(); }
  return true;
}
/** Usable weapons in a slot, in table order. */
export const inSlot = (slot) => Object.keys(WEAPONS).filter((k) => WEAPONS[k].slot === slot && usable(k));
function slotKey(i) {
  const p = G.player, list = inSlot(SLOTS[i].id); if (!list.length) return;
  const j = list.indexOf(p.cur);
  switchWeapon(list[(j + 1) % list.length]);
}
function cycle(dir) {
  const p = G.player, all = SLOTS.flatMap((s) => inSlot(s.id)).filter((k) => !WEAPONS[k].tool || WEAPONS[k].melee);
  if (!all.length) return;
  const j = all.indexOf(p.cur);
  switchWeapon(all[(j + dir + all.length) % all.length]);
}

// ---- Hitscan ---------------------------------------------------------------------------
const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _t = new THREE.Vector3(), _m = new THREE.Vector3(), _dir = new THREE.Vector3();
function hitscan(o, d, range, minT) {
  let best = rayHitWorld(o, d, range), hit = null, head = false, surf = best < range ? (o.y + d.y * best < 0.25 ? 'ground' : 'wall') : null;
  const sphere = (cx, cy, cz, r) => {
    const ox = cx - o.x, oy = cy - o.y, oz = cz - o.z, t = ox * d.x + oy * d.y + oz * d.z;
    if (t < minT || t > best) return false;
    return ox * ox + oy * oy + oz * oz - t * t < r * r ? ((best = t), true) : false;
  };
  for (const p of G.peds) {
    if (p.dead || p.riding) continue;
    const y = p.pos.y || 0, down = p.model && Math.abs(p.model.rotation.x) > 0.8;
    if (down) { if (sphere(p.pos.x, y + 0.25, p.pos.z, 0.5)) { hit = p; head = false; } continue; }
    if (sphere(p.pos.x, y + 1.68, p.pos.z, 0.15)) { hit = p; head = true; }
    if (sphere(p.pos.x, y + 1.25, p.pos.z, 0.36) | sphere(p.pos.x, y + 0.6, p.pos.z, 0.36)) { hit = p; head = false; }
  }
  for (const v of G.vehicles) { if (v === G.player.vehicle || v.dead) continue; if (sphere(v.pos.x, 1.0, v.pos.z, v.spec.r + 0.45)) { hit = v; surf = 'metal'; } }
  for (const t of G.targets) { if (t.hp > 0 && sphere(t.pos.x, t.y ?? 1.5, t.pos.z, t.r)) hit = t; }
  const pr = rayProps(o, d, best);
  if (pr) { best = pr.t; hit = pr; }
  return { t: best, hit, head, surf };
}
const isPed = (h) => h && G.peds.includes(h);
const isVeh = (h) => h && G.vehicles.includes(h);

// ---- Attacks ---------------------------------------------------------------------------
function muzzleWorld(out) {
  const m = G.player.ch && G.player.ch._heldObj && G.player.ch._heldObj.userData.muzzle;
  if (m && !G.player.vehicle) { m.getWorldPosition(out); return out; }
  const pp = G.playerPos(), y = G.cam.yaw;
  return out.set(pp.x + Math.sin(y) * 0.7 - Math.cos(y) * 0.2, (pp.y || 0) + 1.45, pp.z + Math.cos(y) * 0.7 + Math.sin(y) * 0.2);
}
function noiseAfterShot(pp) {
  panic(pp, 45);
  for (const q of G.peds) if (!q.dead && q.faction === 'police' && !q.mission && dist(q.pos, pp) < 55) { if (Math.random() < 0.25) G.crime(1); break; }
  for (const q of G.peds) if (!q.dead && q.guard && q.mode === 'stand' && dist(q.pos, pp) < 60) q.alert();
}
function fireGun(w) {
  const p = G.player, id = p.cur;
  if (p.clip[id] <= 0) { if (ammoOf(id) > 0) startReload(); else { sfx('dryfire', [], 'click', []); p.cool = 0.3; } return; }
  if (p.ch.c && !p.vehicle) p.ch.c.shoot(); // [chars]
  p.clip[id]--; p.cool = w.rate; p.faceT = 0.7; if (!p.vehicle) p.heading = G.cam.yaw;
  const pp = G.playerPos();
  _o.copy(G.camera.position); G.camera.getWorldDirection(_dir);
  if (G.touch) { // aim assist: snap toward the nearest threat near the centre of the screen
    let best = 0.9, tgt = null;
    for (const q of G.peds) {
      if (q.dead || q.riding || (q.mode !== 'hostile' && q.faction !== 'enemy')) continue;
      _t.set(q.pos.x - _o.x, 1.2 - _o.y, q.pos.z - _o.z); const dq = _t.length(); if (dq > w.range) continue;
      const c = _t.dot(_dir) / dq; if (c > best && los(_o.x, _o.z, q.pos.x, q.pos.z)) { best = c; tgt = q; }
    }
    if (tgt) { _dir.set(tgt.pos.x - _o.x, 1.2 - _o.y, tgt.pos.z - _o.z).normalize(); G.cam.yaw = turnTo(G.cam.yaw, Math.atan2(_dir.x, _dir.z), 0.25); }
  }
  const moving = p.speed > 0.5 || p.vehicle;
  const spread = w.spread * (p.aiming ? w.aimK : 1) * (moving ? 1.5 : 1) + (p.bloom || 0);
  const minT = Math.hypot(_o.x - pp.x, _o.z - pp.z) * 0.8 + (p.vehicle ? 2 : 0.4);
  muzzleWorld(_m);
  for (let k = 0; k < (w.pellets || 1); k++) {
    _d.copy(_dir); _d.x += rand(-1, 1) * spread; _d.y += rand(-1, 1) * spread; _d.z += rand(-1, 1) * spread; _d.normalize();
    const r = hitscan(_o, _d, w.range, minT);
    _t.copy(_o).addScaledVector(_d, r.t);
    if (k < 3) G.fx.tracer?.(_m.clone(), _t.clone());
    const fall = w.pellets ? Math.max(0.25, 1 - r.t / w.range) : 1, dmg = w.dmg * fall * rand(0.9, 1.15);
    if (isPed(r.hit)) {
      r.hit.damage(dmg * (r.head ? 2.2 : 1), p);
      if (!r.hit.dead && w.knock && Math.random() < w.knock * fall) knock(r.hit, _d.x, _d.z, 1.8);
    } else if (isVeh(r.hit)) { r.hit.hp -= dmg * 0.45; impact(_t, 'metal'); if (r.hit.driver && r.hit.ai === 'traffic' && Math.random() < 0.3) G.crime(1); }
    else if (r.hit && r.hit.prop) { damageProp(r.hit.prop, w.dmg > 60 ? 3 : 1, { x: _d.x * 8, y: 1, z: _d.z * 8 }); impact(_t, 'wall'); }
    else if (r.hit && r.hit.set) { damageSet(r.hit.set, dmg * 0.4, { x: _d.x, z: _d.z }); impact(_t, 'wall'); }
    else if (r.hit) { r.hit.damage(dmg * 0.5); impact(_t, 'metal'); }
    else if (r.t < w.range) impact(_t, r.surf || 'wall');
  }
  muzzleFlash(_m, _dir, w.slot === 'pistol' ? 0.13 : w.pellets ? 0.3 : 0.22);
  if (id !== 'revolver' && id !== 'shotgun') ejectCasing(_m, G.cam.yaw);
  sfx('gunshot', [id, pp], 'shot', [w.sound || 'revolver', pp]);
  const ak = p.aiming ? 0.6 : 1;
  G.cam.pitch += w.recoil * ak; G.cam.yaw += rand(-1, 1) * w.recoil * 0.35 * ak;
  G.cam.shake = Math.max(G.cam.shake, w.slot === 'long' ? 0.1 : w.slot === 'auto' ? 0.04 : 0.05);
  p.bloom = Math.min(0.09, (p.bloom || 0) + w.bloom);
  p.kick = 1;
  noiseAfterShot(pp);
  G.items?.emit?.('shot', { weapon: id });
  if (p.clip[id] <= 0 && ammoOf(id) > 0) startReload();
}
function meleeSwing(w) {
  const p = G.player, id = p.cur, yaw = G.cam.yaw;
  p.cool = w.rate; p.punch = 1; p.faceT = 0.5; p.heading = yaw;
  let best = null, bd = w.range;
  for (const q of G.peds) {
    if (q.dead || q.riding) continue;
    const dx = q.pos.x - p.pos.x, dz = q.pos.z - p.pos.z, d = Math.hypot(dx, dz);
    if (d < bd && (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / (d || 1) > 0.25) { bd = d; best = q; }
  }
  let hitSomething = false;
  if (best) {
    best.damage(w.dmg * rand(0.85, 1.2), p); hitSomething = true;
    if (w.blade) G.fx.blood?.(best.pos);
    if (!best.dead && w.knock && Math.random() < w.knock) knock(best, Math.sin(yaw), Math.cos(yaw), 1.6 + (w.heavy ? 1 : 0));
    sfx('hitMelee', [id, p.pos], 'punch', [p.pos, true]);
    if (w.long || w.heavy) G.cam.shake = Math.max(G.cam.shake, 0.08);
  } else if (meleeProps(p.pos.x, p.pos.z, yaw, w.range, w.dmg)) { hitSomething = true; G.sfx.punch?.(p.pos, true); }
  else G.sfx.swing?.(id);
  if (hitSomething && w.dur) wear(id);
}
/** Breakable melee (bottle, chair) loses durability on each hit. */
function wear(id) {
  const p = G.player; p.dur = p.dur || {};
  p.dur[id] = (p.dur[id] || WEAPONS[id].dur) - 1;
  if (p.dur[id] > 0) return;
  muzzleWorld(_m);
  shatter(_m, shardsFor(id), 2.5, 3);
  if (id === 'bottle') sfx('glass', [_m], 'crash', [_m, 10]); else sfx('wood', [_m], 'crash', [_m, 12]);
  p.ammo[id] = Math.max(0, ammoOf(id) - 1); p.dur[id] = WEAPONS[id].dur;
  if (ammoOf(id) <= 0) { delete p.owned[id]; switchWeapon('fist'); }
}
/** Throw a bottle or chair you hold as a melee weapon. */
function throwHeld(id) {
  const p = G.player;
  const pr = spawnProp(id, p.pos.x, p.pos.z, { sleep: false, y: p.pos.y + 1.6, group: 'ambient' });
  throwProp(pr, 1);
  p.ammo[id] = Math.max(0, ammoOf(id) - 1); p.cool = 0.6;
  if (ammoOf(id) <= 0) { delete p.owned[id]; switchWeapon('fist'); }
}
// Thrown weapons: a body with the weapon model; fuse 0 = goes off on impact.
const THROWN = [];
function throwWeapon(w) {
  const p = G.player, id = p.cur;
  if (ammoOf(id) <= 0) return;
  p.cool = w.rate; p.punch = 1; p.faceT = 0.5; p.heading = G.cam.yaw;
  p.ammo[id] = ammoOf(id) - 1;
  if (w.prop) { const pr = spawnProp(w.prop, p.pos.x, p.pos.z, { sleep: false, y: p.pos.y + 1.6 }); throwProp(pr, 1); }
  else {
    _d.set(Math.sin(G.cam.yaw) * Math.cos(G.cam.pitch), Math.sin(G.cam.pitch), Math.cos(G.cam.yaw) * Math.cos(G.cam.pitch)); // aim along the camera's yaw / pitch
    const mesh = weaponModel(id); mesh.position.set(p.pos.x + Math.sin(G.cam.yaw) * 0.5, p.pos.y + 1.6, p.pos.z + Math.cos(G.cam.yaw) * 0.5); G.scene.add(mesh);
    const t = { id, w, fuse: w.fuse || 0, armed: true };
    t.body = addBody({ mesh, ext: [0.05, 0.05, 0.05], r: 0.08, mass: 0.6, bounce: w.bounce ? 0.4 : 0.1, friction: 2.5, vel: new THREE.Vector3(_d.x * 17, _d.y * 17 + 5.5, _d.z * 17), spin: new THREE.Vector3(rand(-9, 9), rand(-4, 4), rand(-9, 9)), data: { debris: true },
      onImpact: (b, sp) => { if (!t.fuse && t.armed) detonate(t); else if (sp > 3) G.sfx.thud?.(b.pos, sp); } });
    THROWN.push(t);
    if (w.fuse) G.sfx.fuse?.(mesh.position);
  }
  sfx('throw', [], 'swing', []);
  if (ammoOf(id) <= 0) switchWeapon('fist');
}
function detonate(t) {
  if (!t.armed) return; t.armed = false;
  const p = t.body.pos.clone(), w = t.w;
  removeBody(t.body); THROWN.splice(THROWN.indexOf(t), 1);
  if (w.blast) G.explode({ x: p.x, z: p.z }, w.blast, w.blastDmg, true);
  else if (w.fire) { shatter(p, shardsFor('bottle'), 2.5, 3); sfx('glass', [p], 'crash', [p, 10]); addFire(p.x, p.z, 3.4, 10, true); panic(p, 40); G.crime(1); }
  else if (w.smoke) addSmoke(p.x, p.z, 6.5, 15);
}
function updateThrown(dt) {
  for (let i = THROWN.length - 1; i >= 0; i--) {
    const t = THROWN[i];
    if (t.body.removed) { THROWN.splice(i, 1); continue; }
    if (t.fuse) { t.fuse -= dt; if (t.fuse <= 0) detonate(t); }
    else if (t.body.vel.lengthSq() > 4) for (const q of G.peds) if (!q.dead && dist(q.pos, t.body.pos) < 0.5 && t.body.pos.y < (q.pos.y || 0) + 1.9) { detonate(t); break; }
  }
}
// Tools
function useTool(w) {
  const p = G.player, yaw = G.cam.yaw;
  p.cool = w.rate;
  if (w.melee && !G.mouse.r) { meleeSwing(w); return; }
  if (w.use === 'photo') {
    if (!p.aiming) { G.ui.toast?.('Hold right click to frame the photograph.'); return; }
    G.items._shutter = 0.25; sfx('shutter', [], 'click', []);
    const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(G.camera.projectionMatrix, G.camera.matrixWorldInverse));
    const seen = G.peds.filter((q) => !q.dead && dist(q.pos, G.camera.position) < 70 && fr.containsPoint(_t.set(q.pos.x, (q.pos.y || 0) + 1.4, q.pos.z)) && los(G.camera.position.x, G.camera.position.z, q.pos.x, q.pos.z));
    G.items.give('photo', 1);
    G.items.emit('photo', { peds: seen, names: seen.filter((q) => q.name).map((q) => q.name), x: G.camera.position.x, z: G.camera.position.z });
    G.ui.toast?.(seen.some((q) => q.name) ? `Photographed: ${seen.filter((q) => q.name).map((q) => q.name).join(', ')}` : 'Click. A photograph for the album.');
    return;
  }
  if (w.use === 'tie' || w.use === 'bag') {
    let best = null, bd = 1.9;
    for (const q of G.peds) { if (q.dead || q.riding || q.faction === 'ally') continue; const d = dist(q.pos, p.pos); if (d < bd) { bd = d; best = q; } }
    if (!best) { G.ui.toast?.(w.use === 'tie' ? 'Get close to someone to tie them up.' : 'Get close to someone to bag them.'); return; }
    if (w.use === 'tie') { best.tied = true; knock(best, Math.sin(yaw), Math.cos(yaw), 40); G.ui.toast?.('Tied up.'); }
    else { best.bagged = true; best.flee?.(p.pos, 0.1); G.ui.toast?.('Sack over the head.'); }
    if (best.faction === 'civ' && !best.mission) G.crime(2);
    G.items.emit(w.use, { ped: best }); return;
  }
  G.items.emit('use', { tool: w.id, x: p.pos.x, z: p.pos.z, yaw });
  if (!G.items._toolHandled) G.items.tryStash?.(w.id);
}

function startReload() {
  const p = G.player, w = WEAPONS[p.cur];
  if (!w.clip || p.reload > 0 || p.clip[p.cur] >= w.clip || ammoOf(p.cur) <= 0) return;
  p.reload = w.reload || 1.4; p.reloadFor = p.cur; if (p.ch.c) p.ch.c.reload(); // [chars]
  G.sfx.reload?.(p.cur);
}
function finishReload() {
  const p = G.player, id = p.reloadFor; if (!id || id !== p.cur) return;
  const w = WEAPONS[id], n = Math.min(w.clip - p.clip[id], ammoOf(id));
  p.clip[id] += n; p.ammo[id] = ammoOf(id) - n;
  if (id === 'shotgun') { muzzleWorld(_m); ejectCasing(_m, G.cam.yaw); ejectCasing(_m, G.cam.yaw); }
}

/** Called from game.js updatePlayer (outside cutscenes): weapon keys, reload, attack. */
export function updateWeaponInput(dt) {
  const p = G.player;
  p.ammo = wrapAmmo(p.ammo);
  if (!WEAPONS[p.cur] || !p.owned[p.cur]) p.cur = 'fist';
  p.bloom = Math.max(0, (p.bloom || 0) - dt * 0.12);
  p.kick = Math.max(0, (p.kick || 0) - dt * 8);
  if (p.reload > 0) { p.reload -= dt; if (p.reload <= 0) finishReload(); }
  if (G.items.wheelOpen) return;
  for (let i = 0; i < 6; i++) if (G.pressed['Digit' + (i + 1)]) slotKey(i);
  if (G.mouse.wheel) cycle(Math.sign(G.mouse.wheel));
  if (G.pressed.KeyR) startReload();
  if (carry) { if (G.mouse.lp && !p.vehicle) throwProp(carry, 1); return; }
  const w = WEAPONS[p.cur];
  if (!G.mouse.l || p.cool > 0 || p.reload > 0) return;
  if (p.vehicle && !w.oneHand) return;
  if (w.thrown) { if (!p.vehicle) throwWeapon(w); return; }
  if (w.tool) { if (!p.vehicle && G.mouse.lp) useTool(w); return; }
  if (w.melee) {
    if (p.vehicle) return;
    if (w.throwable && G.mouse.r) { if (G.mouse.lp) throwHeld(p.cur); return; }
    meleeSwing(w); return;
  }
  fireGun(w);
}
export function updateWeapons(dt) { updateThrown(dt); }
export function clearThrown() { for (const t of [...THROWN]) removeBody(t.body); THROWN.length = 0; }

// ---- Held models ----------------------------------------------------------------------
const ANCH = Symbol('anchor');
function anchorOf(ch) {
  if (ch[ANCH]) return ch[ANCH];
  const arm = ch.P && ch.P.armR; if (!arm) return null;
  const a = new THREE.Group(); a.position.set(0, -0.62, 0.02); arm.add(a);
  return (ch[ANCH] = a);
}
// items weapon id -> nearest chars prop (src/chars/character.js WEAPON_PROP)
const CHAR_PROP = { fist: null, knuckles: null, knife: 'knife', khukri: 'knife', lathi: 'lathi', bat: 'bat', rod: 'lathi', bottle: 'bottle', chair: null, talwar: 'lathi',
  revolver: 'revolver', colt: 'revolver', mauser: 'revolver', shotgun: 'rifle', rifle: 'rifle', hunting: 'rifle', tommy: 'tommy', bren: 'tommy',
  bomb: 'bomb', grenade: 'bomb', molotov: 'bottle', smoke: 'bomb', brick: null, rope: null, sack: null, lockpick: null, cutters: null, crowbar: 'lathi', camera: null, binoculars: null, lantern: 'lantern' };
/** Put the model for weapon id in this character's right hand (null = empty hand). */
export function hold(ch, id) {
  if (!ch || ch._held === id) return;
  ch._held = id;
  if (ch._heldObj) { ch._heldObj.parent?.remove(ch._heldObj); ch._heldObj = null; }
  if (ch.c) { ch.c.setWeapon(id && WEAPONS[id] ? (CHAR_PROP[id] !== undefined ? CHAR_PROP[id] : null) : null); return; } // [lead] skinned character draws its own prop
  if (ch.P) { if (ch.P.gun) ch.P.gun.visible = false; if (ch.P.stick) ch.P.stick.visible = false; }
  if (!id || id === 'fist' || !WEAPONS[id]) return;
  const obj = weaponModel(id);
  if (ch.attach) { ch.attach('hand_r', obj); ch._heldObj = obj; return; }
  const a = anchorOf(ch); if (!a) return;
  a.add(obj); ch._heldObj = obj;
}
function pose(ch, id, aiming, reloading) {
  const a = ch[ANCH]; if (!a || !id || !WEAPONS[id]) return;
  const w = WEAPONS[id];
  let rx = 0;
  if (w.clip) rx = aiming || w.slot === 'pistol' ? Math.PI / 2 : -0.55;
  else if (w.aimable) rx = aiming ? Math.PI / 2 : 0.2;
  else if (w.melee) rx = -0.35;
  if (reloading) rx += 0.7;
  a.rotation.x += (rx - a.rotation.x) * 0.35;
  a.position.z = 0.02 - (G.player.ch === ch ? (G.player.kick || 0) * 0.04 : 0);
}
export function updateHeld() {
  const p = G.player; if (!p || !p.ch) return;
  hold(p.ch, carry ? null : p.cur);
  pose(p.ch, p.cur, p.aiming || (p.faceT > 0 && !!WEAPONS[p.cur].clip), p.reload > 0);
  for (const q of G.peds) {
    if (q.dead) { if (q.ch && q.ch._held) hold(q.ch, null); continue; }
    if (q.ch && q.ch._held !== (q.weapon || null)) hold(q.ch, q.weapon || null);
    if (q.ch && q.ch[ANCH]) pose(q.ch, q.weapon, q.aiming, false);
  }
}
export { startReload };
