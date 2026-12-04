// Feature area: interiors. Owner: the interiors agent (docs/PLAN.md section 8).
// Doors in the city (named places + random gali houses) lead into small furnished rooms
// built far outside the map (x >= 5000), each with its own lights and colliders.
// API for missions: G.interiors = { enter(name, opts), exit(), current, list, doors, room(name), unlock(name), lock(name) }.
import * as THREE from 'three';
import { register } from '../core/systems.js';
import { G } from '../state.js';
import { PLACES, pavementPoint } from '../map/nav.js';
import * as NAV from '../map/nav.js';
import * as CITY from '../city/index.js';
import { BOUNDS } from '../map/layout.js';
import { colH } from '../world.js';
import { Ped } from '../actors.js';
import { removePickup } from '../game.js';
import { preloadKit, Room, skyMat, wood, paint, glow, boxGeo, sphGeo, picMat, hash } from './kit.js';
import { BUILD, buildGaliHome } from './rooms.js';

// ---- Named interiors ------------------------------------------------------
// lock: { mission: n } opens once G.save.mission >= n (or G.interiors.unlock(id)); a lockpick
// (G.items.has('lockpick')) always works. hours: [open, close] in-game hours.
const DEFS = [
  { id: 'home', place: 'home', name: "Arjun's kholi", build: 'home', blip: '⌂', color: '#7fd67f' },
  { id: 'garage', place: 'garage', name: "Imran's garage", build: 'garage' },
  { id: 'bhola_godown', place: 'bhola_godown', name: "Bhola Da's godown", build: 'bhola_godown' },
  { id: 'college_st_press', place: 'college_st_press', name: "Mira's press", build: 'college_st_press' },
  { id: 'tiretta_den', place: 'tiretta_den', name: "Lin Mei's gambling den", build: 'tiretta_den' },
  { id: 'seth_gaddi', place: 'seth_gaddi', name: "Seth Bhatia's gaddi", build: 'seth_gaddi', hours: [8, 21] },
  { id: 'seth_mansion', place: 'seth_mansion', name: "the Seth's mansion", build: 'seth_mansion', lock: { mission: 31 } },
  { id: 'chai_irani', place: 'nukkad_chai', name: 'Irani Chai & Dhaba', build: 'chai', v: { name: 'Irani Chai & Dhaba', sign: 'IRANI CHAI & DHABA' }, blip: '☕', color: '#ffd9a0' },
  { id: 'chai_millgate', place: 'nukkad_chai_2', name: 'Mill Gate Dhaba', build: 'chai', v: { name: 'Mill Gate Dhaba', sign: 'MILL GATE DHABA' }, blip: '☕', color: '#ffd9a0' },
  { id: 'chai_bunder', place: 'nukkad_chai_3', name: 'Bunder Dhaba', build: 'chai', v: { name: 'Bunder Dhaba', sign: 'BUNDER DHABA' }, blip: '☕', color: '#ffd9a0' },
  { id: 'coffee_house', place: 'coffee_house', name: 'the Coffee House', build: 'chai', v: { coffee: true, name: 'Coffee House', sign: 'COFFEE HOUSE' } },
  { id: 'cinema', place: 'cinema', name: 'Bharat Talkies', build: 'cinema', hours: [10, 24] },
  { id: 'pawn_shop', place: 'pawn_shop', name: "Gupta's pawn shop", build: 'pawn_shop', hours: [9, 21] },
  { id: 'tailor', place: 'tailor', name: 'Empire Tailors', build: 'tailor', v: { name: 'Empire Tailors' }, blip: '✂', color: '#c9a0ff' },
  { id: 'tailor_civil', shop: 'Civil Lines Outfitters', name: 'Civil Lines Outfitters', build: 'tailor', v: { name: 'Civil Lines Outfitters' }, blip: '✂', color: '#c9a0ff' },
  { id: 'arms_dealer', place: 'arms_dealer', name: "Lala's back room", build: 'arms_dealer', blip: '⚔', color: '#ff9a5a' },
  { id: 'dawakhana', place: 'dawakhana', name: "Hakim Saheb's dawakhana", build: 'dawakhana' },
  { id: 'barber', place: 'barber', name: "Nandu's barber shop", build: 'barber' },
  { id: 'kalighat_temple', place: 'kalighat_temple', name: 'the Kalighat temple courtyard', build: 'kalighat_temple' },
  { id: 'park_st_jazz', place: 'park_st_jazz', name: 'The Blue Room (jazz club)', build: 'park_st_jazz', hours: [18, 28] },
  { id: 'police_thana', place: 'police_thana', name: 'the police thana', build: 'police_thana', v: { mission: 15 } },
  { id: 'lalbazar', place: 'lalbazar', name: 'Lalbazar police headquarters', build: 'police_thana', v: { hq: true, mission: 15 } },
  { id: 'writers_building', place: 'writers_building', name: "Writers' Building", build: 'writers_building', hours: [9, 18] },
  { id: 'dock_warehouse', place: 'kidderpore_dock', name: 'a dock warehouse', build: 'warehouse' },
  { id: 'opium_godown', place: 'opium_godown', name: 'the opium godown', build: 'warehouse', v: { opium: true }, lock: { mission: 99 } },
  { id: 'railway_carriage', place: 'howrah_station', name: 'a third-class carriage', build: 'carriage' },
  { id: 'zamindar_house', place: 'village_zamindar_house', name: "the zamindar's house", build: 'zamindar', lock: { mission: 26 } },
  { id: 'village_hut', place: 'village_square', name: 'a village hut', build: 'hut' },
];
const BYID = Object.fromEntries(DEFS.map((d) => [d.id, d]));
const ORIGIN = { x: 5000, z: -3000, step: 80, cols: 28 };
const slotPos = (k) => ({ x: ORIGIN.x + (k % ORIGIN.cols) * ORIGIN.step, z: ORIGIN.z + Math.floor(k / ORIGIN.cols) * ORIGIN.step });

const doors = []; // { id, def?, name, x, z, nx, nz, seed, gali, locked, ext, mesh? }
const rooms = new Map(); // key -> Room
const state = { looted: {}, fled: {} };
let slots = DEFS.length + 4, doorsReady = false, cur = null, trans = null, outLights = [], saved = null, testCam = null, clock = 0, galiSlots = new Map();

// ---- Door placement -------------------------------------------------------
const BUILDING_H = 4.5;
/** Find the nearest building face from a pavement point: { x, z, nx, nz } or null. */
function findFace(px, pz, maxD = 9) {
  let best = null;
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2, dx = Math.sin(a), dz = Math.cos(a);
    for (let t = 0.25; t < maxD; t += 0.25) {
      if (colH(px + dx * t, pz + dz * t) >= BUILDING_H) { if (!best || t < best.t) best = { t, dx, dz }; break; }
    }
  }
  if (!best) return null;
  const fx = px + best.dx * best.t, fz = pz + best.dz * best.t;
  // the outward normal: of the four axis directions, the free one closest to the way we came
  let n = null, nd = -2;
  for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (colH(fx + ax * 0.4, fz + az * 0.4) >= BUILDING_H) continue;
    const d = -(ax * best.dx + az * best.dz);
    if (d > nd) { nd = d; n = [ax, az]; }
  }
  if (!n) n = [-best.dx, -best.dz];
  let bx = fx, bz = fz;
  for (let i = 0; i < 30 && colH(bx, bz) >= BUILDING_H; i++) { bx += n[0] * 0.05; bz += n[1] * 0.05; }
  return { x: bx, z: bz, nx: n[0], nz: n[1] };
}
function tooClose(x, z, r) { for (const d of doors) if (Math.hypot(d.fx - x, d.fz - z) < r) return true; return false; }
function addDoor(o) {
  const d = { ...o, ax: o.fx + o.nx * 0.95, az: o.fz + o.nz * 0.95 };
  doors.push(d);
  return d;
}
function placeNamed(def) {
  let p = def.place && PLACES[def.place];
  if (!p && def.shop && G.SHOPS) p = G.SHOPS.find((s) => s.name === def.shop);
  if (!p) return;
  let f = findFace(p.x, p.z, 14);
  if (f && tooClose(f.x, f.z, 2.6)) { // two places share one building: slide along the wall
    const tx = -f.nz, tz = f.nx;
    let moved = false;
    for (const s of [3.2, -3.2, 6.4, -6.4]) { const g = findFace(f.x + f.nx * 1.5 + tx * s, f.z + f.nz * 1.5 + tz * s, 4); if (g && !tooClose(g.x, g.z, 2.6)) { f = g; moved = true; break; } }
    if (!moved) f = { ...f, x: f.x + tx * 3.2, z: f.z + tz * 3.2 };
  }
  const d = f ? addDoor({ id: def.id, def, name: def.name, fx: f.x, fz: f.z, nx: f.nx, nz: f.nz, wall: true })
    : addDoor({ id: def.id, def, name: def.name, fx: p.x, fz: p.z, nx: Math.sin(p.heading || 0), nz: Math.cos(p.heading || 0), wall: false });
  if (def.blip) G.blips.push({ x: d.ax, z: d.az, ch: def.blip, color: def.color || '#ffd9a0', small: true, name: def.name });
}
function placeGali() {
  const K = 'DOORS', ext = CITY[K] || NAV[K] || G.DOORS; // the city agent's door list, when it exists
  if (Array.isArray(ext) && ext.length) {
    ext.forEach((e, i) => {
      if (hash('gali' + i + Math.round(e.x)) % 5) return; // about 1 in 5 doors opens
      const h = e.heading || 0, nx = e.nx !== undefined ? e.nx : Math.sin(h), nz = e.nz !== undefined ? e.nz : Math.cos(h);
      if (tooClose(e.x, e.z, 3)) return;
      addDoor({ id: 'gali' + i, name: 'the house', fx: e.x, fz: e.z, nx, nz, gali: true, ext: true, seed: hash('gali' + i), locked: hash('lock' + i) % 4 === 0 });
    });
    return;
  }
  // fallback: probe pavements across the map; every door found gets a wooden door, 1 in 5 opens
  let n = 0;
  for (let x = BOUNDS.x0; x <= BOUNDS.x1; x += 34) for (let z = BOUNDS.z0; z <= BOUNDS.z1; z += 34) {
    const p = pavementPoint(x, z, 0, 24); if (!p) continue;
    const f = findFace(p.x, p.z, 7); if (!f || tooClose(f.x, f.z, 9)) continue;
    const seed = hash(`g${Math.round(f.x)}|${Math.round(f.z)}`), open = seed % 5 === 0;
    addDoor({ id: 'gali' + n++, name: 'the house', fx: f.x, fz: f.z, nx: f.nx, nz: f.nz, gali: true, wall: true, seed, deco: !open, locked: open && (seed >> 3) % 4 === 0 });
  }
}
// Door meshes: instanced leaves and frames for gali doors, a signboard for named ones.
function buildDoorMeshes() {
  const list = doors.filter((d) => d.wall && !d.ext);
  const leafG = boxGeo(1.1, 2.25, 0.08, 1), frameG = boxGeo(1.42, 2.5, 0.1), stepG = boxGeo(1.6, 0.16, 0.45);
  const leaf = new THREE.InstancedMesh(leafG, wood('#ffffff'), list.length), frame = new THREE.InstancedMesh(frameG, wood('#4a3626'), list.length), step = new THREE.InstancedMesh(stepG, paint('#8a8478', 0.9), list.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  const tints = ['#7a9a6a', '#6a8aa0', '#9a7048', '#8a4a38', '#5a7a68', '#a8946a'];
  if (list.length) list.forEach((d, i) => {
    q.setFromAxisAngle(up, Math.atan2(d.nx, d.nz));
    m.compose(v.set(d.fx + d.nx * 0.03, 1.25, d.fz + d.nz * 0.03), q, s); frame.setMatrixAt(i, m);
    m.compose(v.set(d.fx + d.nx * 0.07, 1.14, d.fz + d.nz * 0.07), q, s); leaf.setMatrixAt(i, m);
    leaf.setColorAt(i, col.set(d.def ? '#9a6a40' : tints[(d.seed || i) % tints.length]));
    m.compose(v.set(d.fx + d.nx * 0.25, 0.08, d.fz + d.nz * 0.25), q, s); step.setMatrixAt(i, m);
  });
  if (list.length) for (const im of [leaf, frame, step]) { im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); G.scene.add(im); }
  for (const d of doors) if (d.def) { // signboard and a lamp above named doors (on a post when no wall was found)
    const sg = new THREE.Group(); sg.position.set(d.fx + d.nx * 0.12, 0, d.fz + d.nz * 0.12); sg.rotation.y = Math.atan2(d.nx, d.nz); G.scene.add(sg);
    if (!d.wall) {
      const post = new THREE.Mesh(boxGeo(0.12, 3.1, 0.12), wood('#4a3626')); post.position.set(-0.9, 1.55, 0); post.castShadow = true; sg.add(post);
      G.addMarker({ x: d.ax, z: d.az, r: 0.9, h: 0.5, color: '#ffd890' });
    }
    const text = d.def.name.replace(/^the /, '').toUpperCase(), w = Math.min(3.2, 0.9 + text.length * 0.09);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.42), picMat('door|' + text, 512, Math.round((512 * 0.42) / w), (c, W, H) => {
      c.fillStyle = '#1e3326'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d8b860'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12);
      c.fillStyle = '#f0dc98'; c.font = `bold ${Math.min(52, Math.floor((W * 1.5) / text.length))}px Georgia`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 2);
    }));
    sign.position.set(0, 2.85, 0.02); sg.add(sign);
    const bulb = new THREE.Mesh(sphGeo(0.07), glow('#ffd890', 2.5)); bulb.position.set(0, 2.55, 0.18); sg.add(bulb);
  }
}
function ensureDoors() {
  if (doorsReady) return;
  doorsReady = true;
  try { for (const def of DEFS) placeNamed(def); placeGali(); buildDoorMeshes(); } catch (e) { console.error('[interiors] doors', e); }
}

// ---- Locks and hours ------------------------------------------------------
const flags = () => (G.save.flags || (G.save.flags = {}));
const hasPick = () => !!(G.items && G.items.has && G.items.has('lockpick'));
function doorStatus(d) {
  const def = d.def, f = flags();
  if (d.gali) return d.locked && !f['open_' + d.id] ? 'locked' : 'open';
  if (f['locked_' + def.id]) return 'locked';
  if (def.lock && !f['open_' + def.id] && !(G.save.mission >= def.lock.mission)) return 'locked';
  if (def.hours) { const h = G.time / 60, [a, b] = def.hours; const open = b > 24 ? h >= a || h < b - 24 : h >= a && h < b; if (!open) return 'closed'; }
  return 'open';
}

// ---- Rooms ----------------------------------------------------------------
function roomFor(d) {
  const key = d.def ? d.def.id : d.id;
  let R = rooms.get(key);
  if (R) return R;
  let slot;
  if (d.def) slot = DEFS.indexOf(d.def);
  else { slot = galiSlots.get(key); if (slot === undefined) galiSlots.set(key, (slot = slots++)); }
  const o = slotPos(slot);
  R = new Room(key, o.x, o.z); R.state = state; R.def = d.def; R.name = d.name;
  if (d.def) BUILD[d.def.build](R, d.def.v || {});
  else buildGaliHome(R, d.seed || hash(key));
  R.g.updateMatrixWorld(true);
  rooms.set(key, R);
  if (rooms.size > 40) { // drop the oldest cached gali rooms (colliders stay, they are far away)
    for (const [k, r] of rooms) if (!r.def && r !== R && (!cur || cur.R !== r)) { dispose(r); rooms.delete(k); break; }
  }
  return R;
}
function dispose(R) { R.g.traverse((o) => { if (o.isLight && o.shadow && o.shadow.map) o.shadow.map.dispose(); }); }
const WHO = { civ_f: 'Woman', civ_m: 'Man', worker: 'Man' };
function spawnPeople(R) {
  R.peds = [];
  for (const n of R.npcs || []) {
    if (n.resident && state.fled[R.id]) continue;
    const w = R.at(n.x, n.z), p = new Ped(n.kind, w.x, w.z, { mode: 'stand', name: n.name || null });
    p.indoor = true; p.home = R.id; p.noDrop = !n.resident; p.face = n.face ? R.at(n.face.x, n.face.z) : null;
    if (p.face) p.heading = Math.atan2(p.face.x - w.x, p.face.z - w.z);
    if (n.guard) { p.guard = true; p.alertR = 9; }
    if (n.y) p.stageY = n.y;
    p.prisoner = !!n.prisoner; p.cop = !!n.cop; p.resident = !!n.resident;
    R.peds.push(p);
  }
  // residents of gali homes react to a stranger walking in
  const res = R.peds.filter((p) => p.resident);
  if (res.length) {
    const roll = Math.random(), who = WHO[res[0].kind] || 'Man';
    if (roll < 0.45) { R.state.react = { t: 0.6, kind: 'flee' }; G.ui.dialog([[who, 'Chor! Chor! Thief! Somebody help!']], true); }
    else if (roll < 0.72) { R.state.react = { t: 2.2, kind: 'fight' }; G.ui.dialog([[who, 'Who are you? Get out of my house!']], true); }
    else { R.state.react = null; G.ui.dialog([[who, 'Arre, a guest? Sit, sit. There is water in the matka.']], true); }
  }
  R.onCrime = () => scare(R);
}
function scare(R) {
  for (const p of R.peds) if (p.resident && !p.dead && p.mode !== 'hostile') { p.mode = 'goto'; p.dest = R.at(R.anchors.door.x, R.anchors.door.z); p.destSpeed = 4.6; p.leaving = true; }
  if (R.peds.some((p) => p.resident)) { state.fled[R.id] = true; G.crime(1); }
}
function spawnLoot(R) {
  R.pk = [];
  R.loot.forEach((l, i) => {
    const key = R.id + '#' + i; if (state.looted[key]) return;
    const w = R.at(l.x, l.z);
    const spec = { type: l.type, n: l.n, weapon: l.weapon, x: w.x, z: w.z, keep: true, onPick: () => { state.looted[key] = true; if (l.food && G.items && G.items.add) G.items.add('food'); if (R.peds.some((p) => p.resident && !p.dead)) scare(R); } };
    R.pk.push(G.addPickup(spec));
  });
}

// ---- Enter / exit -----------------------------------------------------------
function collectOutLights() {
  outLights = [];
  G.scene.traverse((o) => { if (o.isLight && !String(o.parent && o.parent.name).startsWith('interior:') && !isInRoom(o)) outLights.push(o); });
}
function isInRoom(o) { for (let p = o.parent; p; p = p.parent) if (p.name && p.name.startsWith('interior:')) return true; return false; }
function goInside(d, R) {
  const p = G.player;
  G.scene.add(R.g);
  cur = { R, door: d, back: { x: p.pos.x, z: p.pos.z } };
  G.indoor = true;
  const s = R.at(R.anchors.spawn.x, R.anchors.spawn.z);
  p.pos.set(s.x, 0.02, s.z); p.vy = 0; p.heading = Math.PI; G.cam.yaw = Math.PI; G.cam.pitch = -0.12; G.cam.dist = 2.5;
  saved = { fog: G.scene.fog ? { near: G.scene.fog.near, far: G.scene.fog.far, density: G.scene.fog.density } : null, env: G.scene.environmentIntensity };
  collectOutLights();
  spawnPeople(R); spawnLoot(R);
  if (G.renderer && G.renderer.shadowMap) G.renderer.shadowMap.needsUpdate = true;
  cur.label = 2;
  if (G.sfx.door) G.sfx.door();
  G.interiors.current = { id: R.id, name: d.name, room: handle(R) };
  for (const f of listeners.enter) try { f(R.id, G.interiors.current); } catch (e) { console.error(e); }
}
function leaveInside(teleport = true) {
  if (!cur) return;
  const { R, door } = cur, p = G.player;
  G.scene.remove(R.g);
  for (const q of R.peds) if (G.peds.includes(q)) q.remove();
  R.peds = [];
  for (const k of R.pk || []) if (G.pickups.includes(k)) removePickup(k);
  for (const L of outLights) if (L.userData._ii !== undefined) { L.intensity = L.userData._ii; delete L.userData._ii; }
  if (saved) { const f = G.scene.fog; if (f && saved.fog) { f.near = saved.fog.near; f.far = saved.fog.far; if (saved.fog.density !== undefined) f.density = saved.fog.density; } if (saved.env !== undefined) G.scene.environmentIntensity = saved.env; }
  if (teleport) {
    const x = door && door.ax !== undefined ? door.ax : cur.back.x, z = door && door.az !== undefined ? door.az : cur.back.z;
    p.pos.set(x + (door ? door.nx * 0.3 : 0), 0, z + (door ? door.nz * 0.3 : 0)); p.vy = 0;
    if (door && door.nx !== undefined) { p.heading = Math.atan2(door.nx, door.nz); G.cam.yaw = p.heading; }
    if (G.sfx.door) G.sfx.door();
  }
  const id = R.id;
  cur = null; G.indoor = false; G.interiors.current = null; testCam = null;
  for (const f of listeners.exit) try { f(id); } catch (e) { console.error(e); }
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function fadeThen(fn) {
  if (trans) return;
  trans = { t: 0, fn, swapped: false };
  G.ui.fade(1);
}
function useDoor(d) {
  const st = doorStatus(d);
  if (st === 'closed') { G.ui.toast(`${cap(d.name)} is closed now. Opens at ${d.def.hours[0]}:00.`); return; }
  if (st === 'locked') {
    if (!hasPick()) { G.ui.toast('Locked. You need a key or a lockpick.'); return; }
    flags()['open_' + d.id] = true; G.crime(1); G.ui.toast('You work the lock open.');
  }
  fadeThen(() => goInside(d, roomFor(d)));
}

// ---- Per-frame -------------------------------------------------------------
const cNight = new THREE.Color('#141c2c'), cDay = new THREE.Color('#e8eef0'), cDusk = new THREE.Color('#e8a070');
function tick(dt) {
  clock += dt;
  if (trans) {
    const now = performance.now(); trans.t += Math.min(0.25, (now - (trans.last || now)) / 1000); trans.last = now; // real time: quick even on slow frames
    if (!trans.swapped && trans.t >= 0.5) { trans.swapped = true; try { trans.fn(); } catch (e) { console.error('[interiors]', e); } G.ui.fade(0); }
    if (trans.t > 1.1) trans = null;
  }
  const p = G.player;
  if (!p) return;
  if (!cur) { doorPrompt(); return; }
  const R = cur.R;
  if (cur.label && --cur.label === 0 && G.ui.district) G.ui.district(cap(cur.door.name)); // after the map's own district label
  // the player died, was arrested or teleported by a mission: forget the room
  if (Math.hypot(p.pos.x - R.ox, p.pos.z - R.oz) > 120) { leaveInside(false); return; }
  const day = Math.max(0, 1 - (G.night || 0)), dusk = 4 * day * (1 - day);
  skyMat.color.copy(cNight).lerp(cDay, day).lerp(cDusk, dusk * 0.5);
  for (const L of R.lights) {
    const u = L.userData; let k = u.k;
    if (u.flicker) k *= 0.86 + 0.14 * Math.sin(clock * 13 + u.ph) * Math.sin(clock * 7.3 + u.ph * 2);
    L.intensity = k;
  }
  if (R.sun) R.sun.intensity = R.sunK * day * (G.rain ? 0.35 : 1);
  if (R.amb) R.amb.intensity = R.amb.userData.amb * (R.amb.userData.sky ? 0.2 + 0.8 * day : 0.65 + 0.35 * day);
  for (const o of R.spin) {
    const u = o.userData;
    if (u.spin) o.rotation.y += u.spin * dt;
    if (u.spinZ) o.rotation.z += u.spinZ * dt;
    if (u.swing) o.rotation.x = Math.sin(clock * 1.4) * u.swing;
    if (u.swingZ !== undefined) { const b = R.state.bellT || 0; o.rotation.z = Math.sin(clock * 9) * 0.35 * Math.min(1, b); }
  }
  if (R.state.bellT > 0) R.state.bellT -= dt;
  if (R.sway) { R.g.rotation.z = Math.sin(clock * 1.9) * 0.004; R.g.position.y = Math.sin(clock * 3.7) * 0.004; }
  // people
  const react = R.state.react;
  if (react) { react.t -= dt; if (react.t <= 0) { R.state.react = null; if (react.kind === 'flee') scare(R); else { const m = R.peds.find((q) => q.resident && q.kind !== 'civ_f' && !q.dead) || R.peds.find((q) => q.resident && !q.dead); if (m) { m.weapon = Math.random() < 0.5 ? 'lathi' : null; m.mode = 'hostile'; for (const q of R.peds) if (q !== m && q.resident && !q.dead) { q.mode = 'goto'; q.dest = R.at(R.anchors.door.x, R.anchors.door.z); q.destSpeed = 4.4; q.leaving = true; } } } } }
  const dw = R.at(R.anchors.door.x, R.anchors.door.z);
  for (let i = R.peds.length - 1; i >= 0; i--) {
    const q = R.peds[i];
    if (!G.peds.includes(q)) { R.peds.splice(i, 1); continue; }
    if (q.mode === 'wander') { q.mode = 'stand'; q.face = { x: p.pos.x, z: p.pos.z }; }
    if (q.leaving && Math.hypot(q.pos.x - dw.x, q.pos.z - dw.z) < 1.1) { q.remove(); R.peds.splice(i, 1); continue; }
    if (q.cop && G.wanted > 0 && q.mode === 'stand') q.mode = 'hostile';
  }
  // movable colliders (the lock-up gate)
  if (R.dyn) for (const c of R.dyn) if (c.on) pushOut(p.pos, 0.4, R.ox + c.x0, R.oz + c.z0, R.ox + c.x1, R.oz + c.z1);
  // interaction spots
  if (trans || p.dead || G.cutscene || G.menuOpen) return;
  let best = null, bd = 1e9;
  for (const s of R.spots) { const w = R.at(s.x, s.z), d = Math.hypot(p.pos.x - w.x, p.pos.z - w.z); if (d < s.r && d < bd) { bd = d; best = s; } }
  if (best) {
    G.ui.prompt(`E — ${best.label}`);
    if (G.pressed.KeyE) { if (best.exit) fadeThen(() => leaveInside(true)); else best.act(); }
  }
}
function pushOut(pos, r, x0, z0, x1, z1) {
  const px = Math.max(x0, Math.min(pos.x, x1)), pz = Math.max(z0, Math.min(pos.z, z1)), dx = pos.x - px, dz = pos.z - pz, d2 = dx * dx + dz * dz;
  if (d2 >= r * r) return;
  if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (r - d) / d; pos.x += dx * k; pos.z += dz * k; } else pos.z = z1 + r;
}
function doorPrompt() {
  const p = G.player;
  if (p.vehicle || p.dead || G.cutscene || G.menuOpen || trans) return;
  let best = null, bd = 1.7;
  for (const d of doors) {
    if (d.deco) continue;
    const dist = Math.hypot(p.pos.x - d.ax, p.pos.z - d.az);
    if (dist < bd) { bd = dist; best = d; }
  }
  if (!best) return;
  const st = doorStatus(best), nm = best.gali ? 'the house' : best.name;
  if (st === 'open') G.ui.prompt(`E — enter ${nm}`);
  else if (st === 'closed') G.ui.prompt(`${cap(nm)} — closed (opens ${best.def.hours[0]}:00)`);
  else G.ui.prompt(hasPick() ? `E — pick the lock: ${nm}` : `${cap(nm)} — locked (needs a key or lockpick)`);
  if (G.pressed.KeyE) useDoor(best);
}
function late() {
  if (!cur) return;
  const R = cur.R;
  // outdoor lights off while inside (restored on exit); fog pushed away
  for (const L of outLights) { if (L.intensity !== 0) { L.userData._ii = L.intensity; L.intensity = 0; } }
  const f = G.scene.fog; if (f) { if (f.isFogExp2) f.density = 0; else { f.near = 1e4; f.far = 2e4; } }
  if (G.scene.environment) G.scene.environmentIntensity = 0.15;
  for (const q of R.peds) if (q.stageY && !q.dead) q.pos.y = q.stageY;
  const cam = G.camera;
  if (testCam) { const a = R.at(testCam.p[0], testCam.p[2]), b = R.at(testCam.t[0], testCam.t[2]); cam.position.set(a.x, testCam.p[1], a.z); cam.lookAt(b.x, testCam.t[1], b.z); if (testCam.fov && cam.fov !== testCam.fov) { cam.fov = testCam.fov; cam.updateProjectionMatrix(); } return; }
  if (!R.open && cam.position.y > R.h - 0.25) cam.position.y = R.h - 0.25;
}

// ---- Public API -------------------------------------------------------------
const listeners = { enter: [], exit: [] };
function handle(R) { return { id: R.id, name: R.name, at: (x, z) => R.at(x, z), anchors: R.anchors, w: R.w, d: R.d, h: R.h, group: R.g, peds: R.peds }; }
function defFor(name) { return BYID[name] || DEFS.find((d) => d.place === name) || null; }
G.interiors = {
  current: null,
  list: DEFS.map((d) => ({ id: d.id, name: d.name, place: d.place || null })),
  doors,
  /** Enter a named interior (id, PLACES name, or a door object from doors). opts.instant skips the fade. Resolves to the room handle. */
  enter(name, opts = {}) {
    ensureDoors();
    let d = name && typeof name === 'object' && doors.includes(name) ? name : null; // a door from G.interiors.doors
    if (!d) {
      const def = defFor(name); if (!def) { console.warn('[interiors] unknown interior', name); return Promise.resolve(null); }
      d = doors.find((x) => x.def === def) || { id: def.id, def, name: def.name };
    }
    if (cur) leaveInside(false);
    const R = roomFor(d);
    if (opts.instant) { goInside(d, R); return Promise.resolve(handle(R)); }
    return new Promise((res) => fadeThen(() => { goInside(d, R); res(handle(R)); }));
  },
  /** Leave the current interior through its door. */
  exit(opts = {}) { if (!cur) return; if (opts.instant) leaveInside(true); else fadeThen(() => leaveInside(true)); },
  /** Build (or get) a room without entering: for placing mission actors in advance. */
  room(name) { ensureDoors(); const def = defFor(name); if (!def) return null; const d = doors.find((x) => x.def === def) || { id: def.id, def, name: def.name }; return handle(roomFor(d)); },
  unlock(name) { const def = defFor(name); if (def) { flags()['open_' + def.id] = true; delete flags()['locked_' + def.id]; } },
  lock(name) { const def = defFor(name); if (def) { flags()['locked_' + def.id] = true; delete flags()['open_' + def.id]; } },
  /** Door anchor in the street for a named interior: { x, z, nx, nz } (the spot in front of the door). */
  door(name) { ensureDoors(); const def = defFor(name); const d = def && doors.find((x) => x.def === def); return d ? { x: d.ax, z: d.az, nx: d.nx, nz: d.nz } : null; },
  onEnter(fn) { listeners.enter.push(fn); },
  onExit(fn) { listeners.exit.push(fn); },
  /** Debug / screenshots: fix the camera at room-local { p: [x,y,z], t: [x,y,z], fov } (null = off). */
  setCamera(v) { testCam = v; },
};

// ---- Test scene: ?test=interiors&room=home|den|jazz|<id>|door ----------------
const SHOTS = {
  home: { id: 'home', time: 8.6 * 60, p: [2.2, 1.75, 2.1], t: [-1.0, 0.8, -1.2], player: [-0.3, -0.9], fov: 72 },
  den: { id: 'tiretta_den', time: 21 * 60, p: [-5.2, 2.3, 4.4], t: [1.8, 0.6, -2.2], player: [-3.2, 3.0], fov: 66 },
  jazz: { id: 'park_st_jazz', time: 22 * 60, p: [5.2, 2.4, 5.4], t: [-0.8, 0.9, -3.0], player: [2.6, 3.4], fov: 66 },
};
register({
  name: 'interiors',
  order: 60,
  preload(assets) { preloadKit(assets); },
  init() { G.indoor = false; },
  onStart() { if (cur) leaveInside(false); ensureDoors(); },
  update(dt) { ensureDoors(); tick(dt); },
  lateUpdate() { late(); },
  async test() {
    ensureDoors();
    const ld = document.getElementById('loading'); if (ld) ld.style.display = 'none';
    const which = G.params.get('room') || 'home', s = SHOTS[which];
    if (which === 'door') { // look at a named street door
      const d = doors.find((x) => x.id === (G.params.get('id') || 'tiretta_den')) || doors.find((x) => x.def);
      G.time = 17.5 * 60; G.player.pos.set(d.ax + d.nx * 2.5 - d.nz * 2.2, 0, d.az + d.nz * 2.5 + d.nx * 2.2); G.cam.yaw = Math.atan2(-d.nx, -d.nz) - 0.6; G.cam.pitch = -0.1;
      return;
    }
    const id = s ? s.id : which;
    G.time = s ? s.time : 20 * 60;
    await G.interiors.enter(id, { instant: true });
    if (cur && s) { const w = cur.R.at(s.player[0], s.player[1]); G.player.pos.set(w.x, 0.02, w.z); G.player.heading = 2.4; testCam = s; }
  },
});
