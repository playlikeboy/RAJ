// Physics props: pick up (E), carry, throw (left click), break. Breakable stalls, carts and
// pot stands. Knock-downs for people hit by thrown things. Owner: items agent.
import * as THREE from 'three';
import { G } from '../state.js';
import { PLACES, pavementPoint } from '../map/nav.js';
import { groundY, collide } from '../world.js';
import { propModel, setPiece, shardsFor } from './models.js';
import { BODIES, addBody, removeBody, wake, wakeNear, impulse } from './physics.js';
import { sfx, shatter, addFire } from './fx.js';

// mass kg-ish, hp (hits before breaking, 0 = never), weapon: E gives this weapon instead of carrying,
// dmg / knock when thrown, head: carried on the head (coolie style), glass: shards are glass.
export const PK = {
  bottle: { name: 'bottle', mass: 0.5, hp: 1, weapon: 'bottle', dmg: 22, knock: 0.45 },
  brick: { name: 'brick', mass: 2.5, hp: 4, weapon: 'brick', dmg: 30, knock: 0.7 },
  kulhar: { name: 'kulhar', mass: 0.2, hp: 1, dmg: 5, knock: 0.05 },
  mango: { name: 'mango', mass: 0.3, hp: 0, dmg: 4, knock: 0.05 },
  orange: { name: 'orange', mass: 0.3, hp: 0, dmg: 4, knock: 0.05 },
  crate: { name: 'crate', mass: 6, hp: 3, dmg: 34, knock: 0.95, head: true, loot: true },
  chair: { name: 'chair', mass: 5, hp: 2, weapon: 'chair', dmg: 40, knock: 0.9 },
  lantern: { name: 'lantern', mass: 1, hp: 1, dmg: 10, knock: 0.2, fire: true },
  bat: { name: 'cricket bat', mass: 1.2, hp: 0, weapon: 'bat', dmg: 20, knock: 0.5 },
  sack: { name: 'sack of rice', mass: 9, hp: 0, dmg: 26, knock: 0.95, head: true },
  pot: { name: 'matka', mass: 3, hp: 1, dmg: 22, knock: 0.7, head: true },
  basket: { name: 'basket', mass: 0.8, hp: 0, dmg: 5, knock: 0.1, head: true },
};
export const PROPS = [];
export const SETS = [];
export let carry = null;

/** Spawn a loose prop. o: { sleep, y, group, vel } */
export function spawnProp(kind, x, z, o = {}) {
  const def = PK[kind] || PK.crate, mesh = propModel(kind), ext = mesh.userData.ext;
  mesh.position.set(x, o.y ?? groundY(x, z) + ext[1], z);
  if (!o.y) mesh.rotation.y = Math.random() * 6.28;
  G.scene.add(mesh);
  const pr = { kind, def, mesh, hp: def.hp, group: o.group || 'ambient' };
  pr.body = addBody({ mesh, ext, mass: def.mass, bounce: kind === 'mango' || kind === 'orange' ? 0.45 : 0.25, sleep: o.sleep !== false, vel: o.vel, data: { prop: pr },
    onImpact: (b, sp, what, other) => propImpact(pr, sp, what, other) });
  PROPS.push(pr);
  return pr;
}
export function removeProp(pr) {
  const i = PROPS.indexOf(pr); if (i >= 0) PROPS.splice(i, 1);
  if (pr.body) removeBody(pr.body);
  if (carry === pr) carry = null;
  pr.removed = true;
}
function propImpact(pr, sp, what, other) {
  if (pr.removed) return;
  if (pr.body.data.thrown && what !== 'body') pr.body.data.thrown = sp > 6 && what === 'wall';
  if (what === 'body' && other && other.data.prop && sp > 5) damageProp(other.data.prop, 1, pr.body.vel);
  const hard = pr.def.hp === 1 ? 4 : 9;
  if (pr.def.hp && sp > hard) damageProp(pr, sp > 14 ? 3 : 1, pr.body.vel);
  else if (sp > 3) G.sfx.thud?.(pr.mesh.position, sp);
}
/** Damage a prop; it breaks at 0 hp. dir: push direction (Vector3-ish). */
export function damageProp(pr, n, dir) {
  if (pr.removed) return;
  if (dir) impulse(pr.body, dir.x * 0.4, Math.abs(dir.y || 0) * 0.2 + 1.2, dir.z * 0.4, 5);
  if (!pr.def.hp) return;
  pr.hp -= n;
  if (pr.hp <= 0) breakProp(pr);
}
export function breakProp(pr) {
  const p = pr.mesh.position.clone();
  removeProp(pr);
  const glass = pr.kind === 'bottle' || pr.kind === 'lantern';
  shatter(p, shardsFor(pr.kind), glass ? 2.5 : 3, glass ? 3 : 7);
  if (glass) sfx('glass', [p], 'crash', [p, 10]); else sfx('wood', [p], 'crash', [p, 12]);
  if (pr.def.fire) addFire(p.x, p.z, 1.8, 6);
  wakeNear(p.x, p.y, p.z, 0.8);
  if (pr.def.loot && Math.random() < 0.35) G.items?.lootAt?.(p.x, p.z);
  G.items?.emit?.('break', { kind: pr.kind, x: p.x, z: p.z });
}

// ---- Set pieces ---------------------------------------------------------------------
export function spawnSet(kind, x, z, heading = 0, group = 'ambient') {
  const s = setPiece(kind);
  s.group.position.set(x, groundY(x, z), z); s.group.rotation.y = heading; G.scene.add(s.group);
  const set = { kind, mesh: s.group, x, z, r: s.r, hp: s.hp, def: s, group, tops: [] };
  if (s.top) s.top.forEach((k, i) => {
    const ox = (i - 1) * 0.42, px = x + Math.cos(heading) * ox, pz = z - Math.sin(heading) * ox;
    const pr = spawnProp(k, px, pz, { y: groundY(x, z) + 0.45 + 0.2, group }); set.tops.push(pr);
  });
  SETS.push(set);
  return set;
}
export function removeSet(s) { const i = SETS.indexOf(s); if (i >= 0) SETS.splice(i, 1); if (s.mesh.parent) s.mesh.parent.remove(s.mesh); s.removed = true; }
export function damageSet(s, n, dir) {
  if (s.removed) return;
  s.hp -= n;
  if (s.hp <= 0) breakSet(s, dir);
  else { s.mesh.rotation.z = (Math.random() - 0.5) * 0.06; G.sfx.thud?.(s, 8); }
}
export function breakSet(s, dir) {
  removeSet(s);
  const y = groundY(s.x, s.z) + 0.8, p = new THREE.Vector3(s.x, y, s.z);
  shatter(p, s.def.pieces, 4, 9, 2);
  sfx('wood', [p], 'crash', [p, 16]);
  for (const t of s.tops) if (!t.removed) wake(t.body);
  for (const k of s.def.spill) {
    const pr = spawnProp(k, s.x + (Math.random() - 0.5) * 1.2, s.z + (Math.random() - 0.5) * 1.2, { sleep: false, y, group: s.group });
    pr.body.vel.set((Math.random() - 0.5) * 5 + (dir ? dir.x * 0.3 : 0), 2 + Math.random() * 3, (Math.random() - 0.5) * 5 + (dir ? dir.z * 0.3 : 0));
  }
  G.cam.shake = Math.max(G.cam.shake, 0.06);
  G.items?.emit?.('break', { kind: s.kind, x: s.x, z: s.z });
}

// ---- Ray / area queries used by weapons ------------------------------------------
/** Nearest prop or set piece hit by a ray (o, d unit) before maxT: { t, prop | set }. */
export function rayProps(o, d, maxT) {
  let best = maxT, hit = null;
  const test = (cx, cy, cz, r, obj) => {
    const ox = cx - o.x, oy = cy - o.y, oz = cz - o.z, t = ox * d.x + oy * d.y + oz * d.z;
    if (t < 0.3 || t > best) return;
    if (ox * ox + oy * oy + oz * oz - t * t < r * r) { best = t; hit = obj; }
  };
  for (const pr of PROPS) if (!pr.body.held) { const p = pr.mesh.position; test(p.x, p.y, p.z, Math.max(0.12, pr.body.r), { prop: pr }); }
  for (const s of SETS) test(s.x, groundY(s.x, s.z) + 0.8, s.z, s.r * 0.8, { set: s });
  return hit ? { t: best, ...hit } : null;
}
/** Melee: hit the nearest prop or set in front of (x, z) facing yaw. */
export function meleeProps(x, z, yaw, range, dmg) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  let best = null, bd = range + 0.6;
  for (const pr of PROPS) { if (pr.body.held) continue; const dx = pr.mesh.position.x - x, dz = pr.mesh.position.z - z, d = Math.hypot(dx, dz); if (d < bd && (dx * fx + dz * fz) / (d || 1) > 0.3) { bd = d; best = { prop: pr }; } }
  for (const s of SETS) { const dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz) - s.r * 0.7; if (d < bd && (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1) > 0.2) { bd = d; best = { set: s }; } }
  if (!best) return false;
  const dir = { x: fx * 6, y: 2, z: fz * 6 };
  if (best.prop) { impulse(best.prop.body, fx * 4 * Math.min(4, best.prop.def.mass), 2, fz * 4 * Math.min(4, best.prop.def.mass), 6); damageProp(best.prop, dmg > 30 ? 2 : 1, dir); }
  else damageSet(best.set, dmg * 0.6, dir);
  return true;
}
/** Explosion: fling and break everything nearby. */
export function blastProps(pos, r, dmg) {
  for (const pr of [...PROPS]) {
    const p = pr.mesh.position, dx = p.x - pos.x, dz = p.z - pos.z, d = Math.hypot(dx, dz);
    if (d > r * 1.3) continue;
    const k = (1 - d / (r * 1.3)) * 14;
    impulse(pr.body, (dx / (d || 1)) * k * pr.def.mass, (k * 0.8 + 3) * pr.def.mass, (dz / (d || 1)) * k * pr.def.mass, 14);
    if (d < r * 0.7) damageProp(pr, 3);
  }
  for (const s of [...SETS]) if (Math.hypot(s.x - pos.x, s.z - pos.z) < r + s.r) breakSet(s, { x: s.x - pos.x, z: s.z - pos.z });
}

// ---- Knock-downs ----------------------------------------------------------------
const KNOCK = new Map();
/** Knock a person over for t seconds, pushed along (dx, dz). Uses the chars API when present. */
export function knock(q, dx, dz, t = 2.4) {
  if (!q || q.dead || q.riding) return;
  if (q.knockDown) { q.knockDown(dx, dz, t); return; }
  const l = Math.hypot(dx, dz) || 1;
  KNOCK.set(q, { t, max: t, x: q.pos.x, z: q.pos.z, vx: (dx / l) * 3.2, vz: (dz / l) * 3.2 });
}
export const isKnocked = (q) => KNOCK.has(q);
function updateKnock(dt) {
  for (const [q, k] of KNOCK) {
    if (q.dead || !G.peds.includes(q)) { KNOCK.delete(q); if (!q.dead) q.model.rotation.x = 0; continue; }
    k.t -= dt;
    k.x += k.vx * dt; k.z += k.vz * dt; k.vx *= Math.max(0, 1 - 6 * dt); k.vz *= Math.max(0, 1 - 6 * dt);
    const p = { x: k.x, z: k.z }; collide(p, 0.35); k.x = p.x; k.z = p.z;
    q.pos.x = k.x; q.pos.z = k.z; q.speed = 0; q.aiming = false; q.attackT = Math.max(q.attackT || 0, 0.6);
    const up = k.t < 0.6 ? k.t / 0.6 : Math.min(1, (k.max - k.t) * 6);
    q.model.rotation.x = -1.45 * up;
    q.pos.y = groundY(k.x, k.z) + 0.12 * up;
    if (k.t <= 0) { KNOCK.delete(q); q.model.rotation.x = 0; }
  }
}

// ---- Carry and throw ------------------------------------------------------------------
const _d = new THREE.Vector3();
export function pickUp(pr) {
  const p = G.player;
  if (pr.def.weapon) {
    G.items.give(pr.def.weapon, 1); G.items.equip(pr.def.weapon);
    removeProp(pr); G.sfx.pickup?.(); return;
  }
  wake(pr.body); pr.body.held = true; carry = pr;
  wakeNear(pr.mesh.position.x, pr.mesh.position.y, pr.mesh.position.z, 0.6);
  G.sfx.pickup?.(); p.faceT = 0.2;
}
export function dropCarry() {
  if (!carry) return;
  const pr = carry; carry = null; pr.body.held = false; pr.body.vel.set(0, 0, 0); wake(pr.body);
  const p = G.player; pr.mesh.position.set(p.pos.x + Math.sin(p.heading) * 0.7, p.pos.y + 0.8, p.pos.z + Math.cos(p.heading) * 0.7);
}
/** Throw what the player carries (or a fresh prop for thrown weapons) along the camera. */
export function throwProp(pr, power = 1) {
  const p = G.player;
  _d.set(Math.sin(G.cam.yaw) * Math.cos(G.cam.pitch), Math.sin(G.cam.pitch), Math.cos(G.cam.yaw) * Math.cos(G.cam.pitch)); // aim along the camera's yaw / pitch
  const heavy = pr.def.mass > 3, sp = (heavy ? 10 : 17) * power;
  pr.body.held = false; wake(pr.body);
  pr.mesh.position.set(p.pos.x + Math.sin(G.cam.yaw) * 0.6, p.pos.y + (heavy ? 1.9 : 1.6), p.pos.z + Math.cos(G.cam.yaw) * 0.6);
  pr.body.vel.set(_d.x * sp, _d.y * sp + (heavy ? 4 : 4.5), _d.z * sp);
  pr.body.spin.set(Math.random() * 8 - 4, Math.random() * 4, Math.random() * 8 - 4);
  pr.body.data.thrown = true; pr.body.data.by = p; pr.body.noHit = 0.08;
  if (carry === pr) carry = null;
  p.punch = 1; p.faceT = 0.5; p.heading = G.cam.yaw;
  sfx('throw', [], 'swing', []);
}

/** Thrown props hit people, set pieces; vehicles smash set pieces and kick props. */
function updateContacts(dt) {
  for (const b of BODIES) {
    const pr = b.data.prop; if (!pr || !b.data.thrown || b.asleep || b.held || b.noHit > 0) continue;
    const sp = b.vel.length(); if (sp < 4) { b.data.thrown = false; continue; }
    for (const q of G.peds) {
      if (q.dead || q.riding) continue;
      const dx = q.pos.x - b.pos.x, dz = q.pos.z - b.pos.z;
      if (dx * dx + dz * dz > (0.45 + b.r) ** 2 || b.pos.y > q.pos.y + 1.95 || b.pos.y < q.pos.y) continue;
      const dmg = pr.def.dmg * Math.min(1.5, sp / 12);
      q.damage(dmg, b.data.by || null);
      if (!q.dead && Math.random() < pr.def.knock * Math.min(1.2, sp / 10)) knock(q, b.vel.x, b.vel.z, 2 + pr.def.mass * 0.15);
      G.sfx.punch?.(q.pos, true);
      b.vel.multiplyScalar(-0.25); b.data.thrown = false;
      if (pr.def.hp) damageProp(pr, pr.def.hp <= 1 ? 1 : 1);
      break;
    }
    if (pr.removed || !b.data.thrown) continue;
    for (const t of G.targets) {
      if (!(t.hp > 0) || Math.hypot(t.pos.x - b.pos.x, t.pos.z - b.pos.z) > t.r + b.r || b.pos.y > 2.4) continue;
      t.damage(pr.def.dmg * Math.min(1.5, sp / 12)); b.vel.multiplyScalar(-0.25); b.data.thrown = false;
      if (pr.def.hp) damageProp(pr, 1);
      break;
    }
    if (pr.removed || !b.data.thrown) continue;
    for (const s of SETS) if (Math.hypot(s.x - b.pos.x, s.z - b.pos.z) < s.r && b.pos.y < 2.2) { damageSet(s, pr.def.mass * sp * 0.6, b.vel); b.vel.multiplyScalar(-0.3); b.data.thrown = false; break; }
  }
  // vehicles
  for (const v of G.vehicles) {
    const sp = Math.abs(v.fs || 0); if (v.dead && sp < 1) continue;
    for (const s of [...SETS]) { const d = Math.hypot(s.x - v.pos.x, s.z - v.pos.z); if (d < s.r + v.spec.r) { if (sp > 3) { breakSet(s, { x: v.vx * 0.5, z: v.vz * 0.5 }); v.fs *= 0.82; G.sfx.crash?.(v.pos, sp); } else { const k = (s.r + v.spec.r - d) / (d || 1); v.pos.x -= (s.x - v.pos.x) * k; v.pos.z -= (s.z - v.pos.z) * k; } } }
    if (sp < 1) continue;
    for (const pr of PROPS) {
      if (pr.body.held) continue;
      const p = pr.mesh.position, dx = p.x - v.pos.x, dz = p.z - v.pos.z, d = Math.hypot(dx, dz);
      if (d > v.spec.r + pr.body.r + 0.2 || p.y > 2.5) continue;
      wake(pr.body);
      pr.body.vel.set((v.vx || 0) * 1.15 + (dx / (d || 1)) * 2, 2 + sp * 0.25, (v.vz || 0) * 1.15 + (dz / (d || 1)) * 2);
      pr.body.spin.set(Math.random() * 12, Math.random() * 6, Math.random() * 12);
      if (pr.def.hp && sp > 5) damageProp(pr, 2);
    }
  }
  // the player on foot bumps loose props and cannot walk through set pieces
  const p = G.player;
  if (!p.vehicle && !p.dead) {
    for (const s of SETS) { const dx = p.pos.x - s.x, dz = p.pos.z - s.z, d = Math.hypot(dx, dz), rr = s.r + 0.35; if (d < rr && d > 0.01) { p.pos.x = s.x + (dx / d) * rr; p.pos.z = s.z + (dz / d) * rr; } }
    if (p.speed > 0.5) for (const pr of PROPS) {
      if (pr === carry || pr.def.mass > 4) continue;
      const q = pr.mesh.position, dx = q.x - p.pos.x, dz = q.z - p.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.45 + pr.body.r && q.y < p.pos.y + 0.6) { wake(pr.body); pr.body.vel.x = (dx / (d || 1)) * p.speed * 0.9; pr.body.vel.z = (dz / (d || 1)) * p.speed * 0.9; pr.body.vel.y = 1.2; }
    }
  }
}
function updateCarry() {
  if (!carry) return;
  const p = G.player;
  if (p.vehicle || p.dead) { dropCarry(); return; }
  const h = p.heading, head = carry.def.head;
  const x = p.pos.x + Math.sin(h) * (head ? 0 : 0.42), z = p.pos.z + Math.cos(h) * (head ? 0 : 0.42);
  carry.mesh.position.set(x, p.pos.y + (head ? 1.92 + carry.body.ext[1] : 1.15), z);
  carry.mesh.rotation.set(0, h, 0);
}

// ---- Scatter: clusters at markets and galis, plus loose props around the player -----------
const ANCHORS = ['burrabazar_chowk', 'nukkad_chai', 'nukkad_chai_2', 'nukkad_chai_3', 'tiretta_den', 'kalighat_temple', 'sealdah_station', 'howrah_station', 'college_st_press', 'coffee_house', 'kidderpore_dock', 'pawn_shop', 'cinema', 'barber', 'bhola_godown', 'dawakhana', 'tailor', 'seth_gaddi', 'village_square', 'kumartuli_ghat'];
const live = new Map();
const SMALL = ['bottle', 'bottle', 'brick', 'brick', 'kulhar', 'kulhar', 'mango', 'orange', 'crate', 'chair', 'lantern', 'bat', 'sack', 'pot', 'basket'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function populate(name) {
  const a = PLACES[name]; if (!a) return;
  const g = 'a:' + name;
  const at = (r0, r1) => pavementPoint(a.x, a.z, r0, r1);
  let q;
  if ((q = at(3, 16))) spawnSet('stall', q.x, q.z, Math.random() * 6.28, g);
  if ((q = at(6, 24))) spawnSet(Math.random() < 0.5 ? 'cart' : 'pots', q.x, q.z, Math.random() * 6.28, g);
  if ((q = at(4, 20))) { spawnProp('crate', q.x, q.z, { group: g }); spawnProp('crate', q.x + 0.55, q.z, { group: g }); spawnProp('crate', q.x + 0.27, q.z, { group: g, y: groundY(q.x, q.z) + 0.78 }); }
  for (let i = 0; i < 8; i++) if ((q = at(2, 24))) spawnProp(pick(SMALL), q.x, q.z, { group: g });
  G.items?.scatterWeapons?.(a.x, a.z, g);
}
function depopulate(g) {
  for (const pr of [...PROPS]) if (pr.group === g && pr !== carry) removeProp(pr);
  for (const s of [...SETS]) if (s.group === g) removeSet(s);
  G.items?.clearGroup?.(g);
}
let scatterT = 0;
export function updateScatter(dt) {
  scatterT -= dt; if (scatterT > 0) return; scatterT = 1.5;
  const pp = G.playerPos();
  for (const name of ANCHORS) {
    const a = PLACES[name]; if (!a) continue;
    const d = Math.hypot(a.x - pp.x, a.z - pp.z);
    if (d < 150 && !live.has(name)) { live.set(name, true); populate(name); }
    else if (d > 230 && live.has(name)) { live.delete(name); depopulate('a:' + name); }
  }
  // loose ambient props in every street
  let near = 0;
  for (const pr of [...PROPS]) {
    if (pr.group !== 'ambient' || pr === carry) continue;
    const d = Math.hypot(pr.mesh.position.x - pp.x, pr.mesh.position.z - pp.z);
    if (d > 140) removeProp(pr); else if (d < 70) near++;
  }
  for (const s of [...SETS]) if (s.group === 'ambient' && Math.hypot(s.x - pp.x, s.z - pp.z) > 160) removeSet(s);
  if (G.player.vehicle && Math.abs(G.player.vehicle.fs) > 12) return;
  for (let k = 0; k < 3 && near < 16; k++) { const q = pavementPoint(pp.x, pp.z, 30, 70); if (q) { spawnProp(pick(SMALL), q.x, q.z); near++; } }
  if (SETS.filter((s) => s.group === 'ambient').length < 3 && Math.random() < 0.3) { const q = pavementPoint(pp.x, pp.z, 40, 80); if (q) spawnSet(pick(['stall', 'cart', 'pots']), q.x, q.z, Math.random() * 6.28); }
}
export function resetProps() {
  for (const pr of [...PROPS]) removeProp(pr);
  for (const s of [...SETS]) removeSet(s);
  live.clear(); carry = null; KNOCK.clear();
}
/** Nearest loose prop the player can pick up. */
export function nearestProp(x, z, r = 1.5) {
  let best = null, bd = r;
  for (const pr of PROPS) { if (pr.body.held) continue; const p = pr.mesh.position, d = Math.hypot(p.x - x, p.z - z); if (d < bd && p.y < G.player.pos.y + 1.6) { bd = d; best = pr; } }
  return best;
}
export function updateProps(dt) {
  updateCarry(); updateContacts(dt); updateKnock(dt);
}
