// Mission engine. Owner: story-a. story-b and other areas use the API object `A`
// that every mission's run(A) receives; the full list is in the comment block below.
//
// Missions are async scripts. Every wait goes through until(), which the game loop
// polls; failing the mission rejects whatever the script is waiting on. Each wait can
// carry a cheat() so the automated playthrough (_M.cheat()) can push past it.
//
// Mission definition:
//   { id, chapter, title, sub, type: ['DRIVE', ...], giver: '<PLACES name>', reward, ch?, unlock?, run(A) }
//
// API summary (all positions accept a PLACES / STORY place name, an entity with .pos,
// or { x, z }):
//   until(pred, cheat?)  wait(s)  talk(lines, { with })  chat(lines)  card(title, text)
//   obj(text)  tip(html)  blip(target, ch, color)  unblip(b)  goto(at, r, { veh, anyVeh, foot, stop, ch })
//   race(points, r)  ped(kind, at, o)  veh(type|[types], at, heading, o)  dead(list)  enter(v)
//   collect(points, ch, msg)  timer(s) stopTimer()  failIf(pred, reason) unwatch(w)  fail(reason)
//   setTime(h)  rain(b)  give(weapon, ammo)  heat(n)  target(at, o)  interact(at, label, r)
//   place(name)  near(at, rMin, rMax)  offset(at, dx, dz)  route(from, to)  teleport(at, heading)
//   stage(id, fn, { at, restore })  checkpoint(id)          -- quick retry resumes at the last stage
//   cutscene(shots)  orbit(target, ang, d, h)  twoShot(a, b)  -- letterboxed camera shots, SPACE skips
//   choice(title, options) -> index
//   kidnap(ped, { into, to, r, lines, name, willing, march })  unboot(ped, at)  release(ped)  stow(ped, v)
//   beatable(ped, frac) -> ped.beaten instead of death   toss(from, to, { size, color, onLand }) -> Promise
//   escort(ped, to, { r })  follow(target, near, far, { done, grace, spot })  walk(ped, pts, speed, { loop, pauses })
//   stealth({ guards, hides, range, fov, failOnAlert, disguise }) -> S
//   vtype(...prefs)  train(at, route, { cars, speed })  boat(at, heading, o)  ride(ent, v, offset) unpin(ent)
//   leap(to, { dur, height, then })  chase(target, { catchR, far, grace, events, done, escapeMsg })
//   cartSpill(at)  tramCross(at, heading)  stall(at, heading)  washing(at, heading)  fling(ped, to, o)
//   paperBurst(at)  defend({ waves, protect, onWave })  disguise(kind)  fade(v)  tick(fn) untick(fn)
import * as THREE from 'three';
import { G } from '../state.js';
import { dist, clamp, mat, rand, pick, angDiff, lerp } from '../util.js';
import { Ped, animChar } from '../actors.js';
import { Vehicle, SPECS } from '../vehicles.js';
import { giveWeapon, removePickup, clearHeat, WEAPONS } from '../game.js';
import { PLACES, navStep, pavementPoint } from '../map/nav.js';
import { los, collide } from '../world.js';
import { register } from '../core/systems.js';

export class Fail extends Error {}
export const M = {
  def: null, idx: -1, failing: null, waiters: [], watchers: [], ticks: [], ents: [], blips: [], markers: [], pickups: [], targets: [], props: [], pins: [],
  timer: null, cam: null, talkCam: null, cp: null, resume: null, log: [], disguise: null, stealth: [],
};
let MISSIONS = [], giver = null, giverT = 0, retry = null;
/** The campaign list (missions.js sets it once). */
export function setMissions(list) { MISSIONS = list; }

// ---- Places ----------------------------------------------------------------
// Story places missing from PLACES: { name: { near: 'PLACE', dx, dz } | { x, z } }. The
// city agent can add the same name to PLACES and the engine will use that instead.
const EXTRA = {};
export function addPlaces(obj) { Object.assign(EXTRA, obj); }
export function place(at) {
  if (!at) throw new Error('place(): nothing given');
  if (typeof at === 'string') {
    if (PLACES[at]) return PLACES[at];
    const e = EXTRA[at];
    if (!e) throw new Error(`place(): unknown place ${at}`);
    if (e.near) { const b = place(e.near); return { x: b.x + (e.dx || 0), z: b.z + (e.dz || 0), heading: e.heading }; }
    return e;
  }
  if (at.pos) return at.pos;
  return at;
}
const xz = (at) => { const p = place(at); return { x: p.x, z: p.z }; };

// ---- Core waiting ----------------------------------------------------------
G.missionActive = () => !!M.def;
/** Wait until pred() is true. cheat() lets the test bot force it. */
export const until = (pred, cheat) => new Promise((res, rej) => M.waiters.push({ pred, res, rej, cheat, t: G.clock }));
function failMission(reason) {
  if (!M.def || M.failing) return;
  M.failing = reason;
  const w = M.waiters; M.waiters = [];
  for (const x of w) x.rej(new Fail(reason));
}
G.onPlayerDown = (kind) => failMission(kind === 'busted' ? 'You were arrested.' : 'You died.');
const pp = () => G.playerPos();
const isGun = (w) => !!(WEAPONS[w] && WEAPONS[w].clip);
const remember = (arr, x) => { arr.push(x); return x; };

// A thin wrapper so every scripted prop is removed at cleanup.
function addProp(obj, extra = {}) { G.scene.add(obj); const p = { obj, ...extra }; M.props.push(p); return p; }

// ---- Camera shots ----------------------------------------------------------
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function v3(s, out, dy = 1.6) {
  if (typeof s === 'function') s = s();
  if (typeof s === 'string') { const p = place(s); return out.set(p.x, dy, p.z); }
  if (Array.isArray(s)) return out.set(s[0], s[1], s[2]);
  if (s.pos) return out.set(s.pos.x, (s.pos.y || 0) + dy, s.pos.z);
  return out.set(s.x, s.y === undefined ? dy : s.y, s.z);
}
const ease = (t) => t * t * (3 - 2 * t);
function applyCam(dt) {
  const c = M.cam || M.talkCam; if (!c) return;
  const sh = c.shots ? c.shots[c.i] : c;
  if (!sh) return;
  if (c.shots) {
    c.t += dt;
    if (G.pressed.Space || G.pressed.Escape) c.skip = true;
    if (G.pressed.Enter && c.t > 0.3) c.t = sh.dur;
    if (c.skip) { for (let k = c.i; k < c.shots.length; k++) if (c.shots[k].end) c.shots[k].end(); c.done = true; return; }
    if (c.t >= sh.dur) {
      if (sh.end) sh.end();
      c.i++; c.t = 0;
      if (c.i >= c.shots.length) { c.done = true; return; }
      startShot(c.shots[c.i]); return;
    }
  }
  const k = c.shots ? ease(clamp(c.t / sh.dur, 0, 1)) : 0;
  v3(sh.cam, _a, 3); if (sh.cam2) _a.lerp(v3(sh.cam2, _b, 3), k);
  const cam = G.camera; cam.position.copy(_a);
  if (sh.shake) cam.position.x += rand(-sh.shake, sh.shake), cam.position.y += rand(-sh.shake, sh.shake);
  v3(sh.look, _b, 1.4); if (sh.look2) { const l2 = v3(sh.look2, new THREE.Vector3(), 1.4); _b.lerp(l2, k); }
  cam.lookAt(_b);
  const fov = sh.fov || 50; if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = fov; cam.updateProjectionMatrix(); }
}
function startShot(sh) { if (sh.at) sh.at(); if (sh.say) G.ui.dialog(sh.say, true); }

// ---- Pins (things riding on vehicles) and per-frame ticks ------------------
function runPins() {
  for (const pin of M.pins) {
    const v = pin.v, h = v.heading, c = Math.cos(h), s = Math.sin(h), o = pin.off;
    const x = v.pos.x + o.x * c + o.z * s, z = v.pos.z - o.x * s + o.z * c;
    pin.ent.pos.set(x, (v.pos.y || 0) + o.y, z);
    if (pin.ent === G.player) { G.player.vy = 0; if (pin.face) G.player.heading = h; }
    else if (pin.ent.model) { pin.ent.model.position.copy(pin.ent.pos); if (pin.face !== false) pin.ent.heading = h + (pin.yaw || 0); }
  }
}
function runTicks(dt) {
  for (const t of [...M.ticks]) {
    try { t(dt); } catch (e) { console.error('[missions tick]', e); untick(t); }
    if (M.failing || !M.def) return;
  }
}
export function tick(fn) { M.ticks.push(fn); return fn; }
export function untick(fn) { const i = M.ticks.indexOf(fn); if (i >= 0) M.ticks.splice(i, 1); }
function unpin(ent) {
  for (let i = M.pins.length - 1; i >= 0; i--) if (M.pins[i].ent === ent) {
    const pin = M.pins.splice(i, 1)[0];
    if (pin.undo) pin.undo();
  }
}

// ---- The API ---------------------------------------------------------------
export const A = {
  until,
  place: xz,
  wait(s) { let t = G.clock + s; return until(() => G.clock >= t, () => { t = G.clock; }); },
  fail: (reason) => failMission(reason),
  tick, untick,
  /** A walkable point rMin..rMax metres from a place (falls back to a ring offset). */
  near(at, rMin = 2, rMax = 6) {
    const c = xz(at), p = pavementPoint(c.x, c.z, rMin, rMax);
    if (p) return p;
    const a = rand(6.283), d = rand(rMin, rMax); return { x: c.x + Math.sin(a) * d, z: c.z + Math.cos(a) * d };
  },
  offset(at, dx = 0, dz = 0) { const c = xz(at); return { x: c.x + dx, z: c.z + dz }; },
  /** Road waypoints from one place to another (navigation API). */
  route(from, to, max = 90) {
    const a = xz(from), b = xz(to), pts = [];
    let p = a;
    for (let k = 0; k < max; k++) {
      const n = navStep(p.x, p.z, b.x, b.z); if (!n) break;
      if (dist(n, p) < 0.5) break;
      pts.push({ x: n.x, z: n.z }); p = n;
      if (dist(n, b) < 2) break;
    }
    if (!pts.length || dist(pts[pts.length - 1], b) > 2) pts.push(b);
    return pts;
  },
  teleport(at, heading) {
    const p = G.player, q = xz(at);
    if (p.vehicle) G.exitVehicle(true);
    unpin(p); p.pos.set(q.x, 0, q.z); collide(p.pos, 0.45);
    if (heading !== undefined) { p.heading = heading; G.cam.yaw = heading; }
  },
  fade(v) { G.ui.fade(v); return A.wait(0.45); },
  async talk(lines, o = {}) {
    G.cutscene = true;
    if (o.with) M.talkCam = A.twoShot(G.player, o.with);
    G.ui.dialog(lines);
    await until(() => !G.ui.dialogActive(), () => G.ui.clearDialog());
    M.talkCam = null; if (!M.cam) G.cutscene = false;
  },
  chat: (lines) => G.ui.dialog(lines, true),
  async card(t, x) { G.cutscene = true; M.closeCard = false; G.ui.card(t, x); await until(() => !G.ui.cardActive(), () => { G.pressed.Enter = true; }); if (!M.cam) G.cutscene = false; },
  obj: (t) => G.ui.objective(t),
  tip: (t) => G.ui.tip(t),
  blip(target, ch = '●', color = '#ffd23f') {
    const b = target.pos ? { ent: target, ch, color } : { ...xz(target), ch, color };
    G.blips.push(b); M.blips.push(b); return b;
  },
  unblip(b) { if (!b) return; let i = G.blips.indexOf(b); if (i >= 0) G.blips.splice(i, 1); i = M.blips.indexOf(b); if (i >= 0) M.blips.splice(i, 1); },
  /** Wait for the player to reach a place. o: veh (that vehicle), anyVeh, foot, stop, ch, color, silent. */
  async goto(at, r = 5, o = {}) {
    const pos = xz(at);
    const mk = remember(M.markers, G.addMarker({ x: pos.x, z: pos.z, r, h: 1.8, color: o.color }));
    const b = A.blip(pos, o.ch || '●', o.color);
    await until(() => {
      const p = G.player;
      if (p.dead || dist(pp(), pos) > r) return false;
      if ((o.veh && p.vehicle !== o.veh) || (o.anyVeh && !p.vehicle) || (o.foot && p.vehicle)) return false;
      return !(o.stop && G.playerSpeed() > 3);
    }, () => {
      const p = G.player;
      if (o.veh && p.vehicle !== o.veh) { if (p.vehicle) G.exitVehicle(true); o.veh.locked = false; G.enterVehicle(o.veh); }
      if (o.foot && p.vehicle) G.exitVehicle(true);
      const v = p.vehicle; if (v) { v.pos.set(pos.x, 0, pos.z); v.vx = v.vz = v.fs = 0; } else p.pos.set(pos.x, 0, pos.z);
    });
    mk.remove(); A.unblip(b); if (!o.silent) G.sfx.pickup();
  },
  async race(points, r = 12, label = 'Checkpoint') { for (let i = 0; i < points.length; i++) { A.obj(`${label} ${i + 1} of ${points.length}`); await A.goto(points[i], r, { ch: '◎' }); } },
  ped(kind, at, o = {}) {
    const q = xz(at); let p;
    try { p = new Ped(kind, q.x, q.z, { mission: true, mode: 'stand', ...o }); } catch (e) { p = new Ped('civ_m', q.x, q.z, { mission: true, mode: 'stand', ...o }); }
    if (o.invulnerable) p.invulnerable = true;
    M.ents.push(p); return p;
  },
  /** First vehicle type that the vehicles area provides, else the last one given. */
  vtype(...prefs) { return prefs.find((t) => SPECS[t]) || (SPECS[prefs[prefs.length - 1]] ? prefs[prefs.length - 1] : 'sedan'); },
  veh(type, at, h = 0, o = {}) {
    const q = xz(at), t = Array.isArray(type) ? A.vtype(...type) : A.vtype(type, 'sedan');
    const v = new Vehicle(t, q.x, q.z, h, { mission: true, ...o }); M.ents.push(v); return v;
  },
  boat(at, h = 0, o = {}) { return A.veh(o.type || ['launch', 'boat', 'country_boat', 'sedan'], at, h, o); },
  async dead(list, ch = '✖') {
    const bs = list.map((e) => A.blip(e, ch, '#ff5a4a'));
    await until(() => { for (let i = 0; i < list.length; i++) if (list[i].dead && bs[i]) { A.unblip(bs[i]); bs[i] = null; } return list.every((e) => e.dead); },
      () => { for (const e of list) if (!e.dead) { if (e.die) e.die(false); else if (e.damage) e.damage(1e6); else e.dead = true; } });
  },
  async enter(v) { const b = A.blip(v, '▣', '#7fd6ff'); await until(() => G.player.vehicle === v, () => { if (G.player.vehicle) G.exitVehicle(true); v.locked = false; G.enterVehicle(v); }); A.unblip(b); },
  timer(s) { M.timer = s; },
  stopTimer() { M.timer = null; G.ui.timer(null); },
  failIf(pred, reason) { const w = { pred, reason }; M.watchers.push(w); return w; },
  unwatch(w) { const i = M.watchers.indexOf(w); if (i >= 0) M.watchers.splice(i, 1); },
  setTime(h) { G.time = h * 60; },
  rain(b) { G.rain = b; },
  give: giveWeapon,
  heat: (n) => G.setHeat(n),
  async collect(points, ch = '◆', msg) {
    let left = points.length; const pks = [];
    for (const at of points) {
      const p = xz(at), b = A.blip(p, ch, '#ffd23f');
      const pk = G.addPickup({ type: 'item', x: p.x, z: p.z, keep: true, onPick: () => { left--; A.unblip(b); if (msg) G.ui.toast(`${msg} ${points.length - left}/${points.length}`); } });
      M.pickups.push(pk); pks.push(pk);
    }
    await until(() => left === 0, () => { for (const k of pks) if (G.pickups.includes(k)) { k.onPick(); removePickup(k); } });
  },
  /** A destructible stockpile (crates). o.hp, o.color, o.onDestroy. */
  target(at, o = {}) {
    const q = xz(at), g = new THREE.Group();
    for (const [dx, dy, dz, s] of [[-1.1, 0.7, -0.8, 1.4], [0.5, 0.7, -0.9, 1.4], [-0.4, 0.7, 0.8, 1.4], [1.2, 0.6, 0.7, 1.2], [-0.3, 2.0, -0.4, 1.3], [0.7, 1.9, 0.3, 1.1]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(o.color || (dy > 1 ? '#9b7a4e' : '#8a6a42'))); b.position.set(dx, dy, dz); b.rotation.y = rand(0.5); b.castShadow = true; g.add(b);
    }
    g.position.set(q.x, 0, q.z); G.scene.add(g);
    const t = { pos: { x: q.x, z: q.z }, r: 2.6, hp: o.hp || 200, maxHp: o.hp || 200, dead: false, mesh: g, name: o.name,
      damage(n) { this.hp -= n; if (this.hp <= 0 && !this.dead) { this.dead = true; G.fx.boom(this.pos, 5); G.sfx.boom(this.pos); g.scale.y = 0.35; g.traverse((m) => { if (m.material) m.material = mat('#1b1815'); }); if (o.onDestroy) o.onDestroy(); } } };
    G.targets.push(t); M.targets.push(t); return t;
  },
  /** Wait for E near a spot. */
  async interact(at, label, r = 2) {
    let done = false;
    const fn = tick(() => { if (G.player.vehicle || G.player.dead) return; if (dist(G.player.pos, xz(at)) < r) { G.ui.prompt(`${G.touch ? 'USE' : 'E'} — ${label}`); if (G.pressed.KeyE) done = true; } });
    const b = A.blip(at.pos ? at : xz(at), '!', '#ffd23f');
    await until(() => done, () => { done = true; });
    untick(fn); A.unblip(b);
  },

  // ---- Checkpoints -------------------------------------------------------
  /** A checkpointed part of a mission. On a quick retry, earlier stages are skipped
   *  (their o.skip runs instead) and the player starts at o.at; o.restore rebuilds state. */
  async stage(id, fn, o = {}) {
    if (M.resume) {
      if (M.resume !== id) { if (o.skip) await o.skip(); return; }
      M.resume = null;
      if (o.at) A.teleport(o.at);
      if (o.restore) await o.restore();
      G.ui.toast('Checkpoint');
    }
    M.cp = id;
    await fn();
  },
  checkpoint(id) { M.cp = id; },

  // ---- Cinema ------------------------------------------------------------
  /** shots: [{ cam, cam2?, look, look2?, dur, say?: [[who, text]], fov?, shake?, at?: fn, end?: fn }]
   *  cam/look take a place, entity, {x,y,z}, [x,y,z] or a function (tracking). */
  async cutscene(shots) {
    G.cutscene = true; G.ui.clearDialog();
    M.cam = { shots, i: 0, t: 0, skip: false, done: false };
    startShot(shots[0]);
    G.ui.tip(G.touch ? '' : '<b>SPACE</b> — skip scene &nbsp; <b>ENTER</b> — next shot');
    await until(() => !M.cam || M.cam.done, () => { if (M.cam) M.cam.skip = true; });
    M.cam = null; G.cutscene = !!M.talkCam; G.ui.clearDialog(); G.ui.tip('');
  },
  /** A camera position circling a (moving) target: ang relative to its heading. */
  orbit(target, ang = 0, d = 6, h = 2.2) {
    return () => { const p = target.pos ? target.pos : xz(target), hd = (target.heading || 0) + ang; return { x: p.x + Math.sin(hd) * d, y: (p.y || 0) + h, z: p.z + Math.cos(hd) * d }; };
  },
  /** A static over-the-shoulder two-shot for dialogue. */
  twoShot(a, b) {
    const pa = a.pos, pb = b.pos ? b.pos : xz(b), mx = (pa.x + pb.x) / 2, mz = (pa.z + pb.z) / 2;
    let dx = pb.x - pa.x, dz = pb.z - pa.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const d = Math.max(3.2, l * 1.4);
    return { cam: { x: mx - dz * d + dx * 0.6, y: 1.9, z: mz + dx * d + dz * 0.6 }, look: { x: mx, y: 1.45, z: mz } };
  },
  /** A dialogue choice. options: strings. Returns the index picked. */
  async choice(title, options, cheatPick = 0) {
    let picked = null;
    const open = () => G.ui.menu(title, () => options.map((label, i) => ({ label, act: () => { picked = i; G.ui.closeMenu(); } })));
    open();
    await until(() => { if (picked === null && !G.menuOpen) open(); return picked !== null; }, () => { picked = cheatPick; G.ui.closeMenu(); });
    return picked;
  },

  // ---- Kidnapping ----------------------------------------------------------
  /** Grab a ped (E from behind, or after knocking him down), carry him (fists) or march
   *  him at gunpoint (gun out), keep your grip when he struggles, and put him in a
   *  vehicle's boot (o.into: vehicle | 'any') and/or bring him to o.to.
   *  o.lines: { grab, struggle, plead, boot, escape } arrays of [who, text]. Returns K. */
  async kidnap(t, o = {}) {
    const name = o.name || t.name || 'him', L = o.lines || {};
    const K = t.kidnap || (t.kidnap = { t, state: 'free', grip: 1, down: 0, v: null, lineT: 5, strT: rand(4, 7), str: 0 });
    t.guard = false; t.face = null;
    if (!t._kdmg) {
      const dmg = t.damage.bind(t); t._kdmg = dmg;
      t.damage = (n, from) => {
        if (K.state === 'boot') return;
        if (K.state === 'held' && from !== G.player) return;
        if (t.hp - n <= t.maxHp * 0.25 && !o.allowDead) { t.hp = t.maxHp * 0.25; G.fx.blood(t.pos); G.sfx.punch(t.pos, true); if (K.state === 'free') { K.down = 5; t.mode = 'down'; } return; }
        dmg(n, from);
      };
    }
    let b = A.blip(t, o.willing ? '☺' : '☗', '#ff9a3a');
    const say = (arr) => { if (arr && arr.length) A.chat([pick(arr)]); };
    const grab = () => { K.state = 'held'; K.grip = 1; t.mode = 'held'; t.model.rotation.x = 0; say(L.grab); G.sfx.punch(t.pos); A.obj(o.to ? `Take ${name} to the ●` : o.into ? `Put ${name} in the vehicle` : `Hold on to ${name}`); };
    const intoVeh = (v) => { K.state = 'boot'; K.v = v; t.model.visible = false; t.invulnerable = true; say(L.boot); G.sfx.door(); A.obj(o.to ? `Drive ${name} to the ●` : ''); };
    const fn = tick((dt) => {
      const pl = G.player;
      if (t.dead) return;
      if (K.state === 'free') {
        if (K.down > 0) { K.down -= dt; t.model.rotation.x = -1.45; t.pos.y = 0.15; if (K.down <= 0) { t.model.rotation.x = 0; t.flee(pl.pos, 10); } }
        if (pl.vehicle || pl.dead) return;
        const d = dist(t.pos, pl.pos);
        if (d < 1.9) {
          const fx = Math.sin(t.heading), fz = Math.cos(t.heading), bx = (pl.pos.x - t.pos.x) / (d || 1), bz = (pl.pos.z - t.pos.z) / (d || 1);
          const behind = fx * bx + fz * bz < -0.25;
          if (K.down > 0 || behind || t.mode === 'flee' && d < 1.4) { G.ui.prompt(`${G.touch ? 'USE' : 'E'} — grab ${name}`); if (G.pressed.KeyE) grab(); }
          else G.ui.prompt(`Get behind ${name}, or knock him down`);
        }
        return;
      }
      if (K.state === 'held') {
        if (pl.vehicle) { // he goes in with you
          intoVeh(pl.vehicle); return;
        }
        const march = o.march || o.willing || isGun(pl.cur), h = pl.heading, fx = Math.sin(h), fz = Math.cos(h);
        if (march) { t.pos.set(pl.pos.x + fx * 1.15, 0, pl.pos.z + fz * 1.15); t.heading = h; t.model.rotation.set(0, h, 0); collide(t.pos, 0.3); }
        else { t.pos.set(pl.pos.x - fz * 0.15, 1.15, pl.pos.z + fx * 0.15); t.heading = h + Math.PI / 2; t.model.rotation.set(-1.5708, h + Math.PI / 2, 0, 'YXZ'); }
        t.phase += pl.speed * dt * 2; animChar(t.ch, { phase: t.phase, amp: march && pl.speed > 0 ? 0.55 : 0.25, punch: 0 });
        // struggle
        K.strT -= dt;
        if (K.strT <= 0 && K.str <= 0 && !o.willing) { K.str = 1.6; say(L.struggle); }
        if (K.str > 0) {
          K.str -= dt; K.grip -= dt * (march && G.mouse.r ? 0.25 : 0.55);
          G.ui.prompt(`${G.touch ? 'USE' : 'E'} — tighten your grip!`);
          if (G.pressed.KeyE) K.grip = Math.min(1, K.grip + 0.22);
          if (K.str <= 0) K.strT = rand(4, 8);
        } else K.grip = Math.min(1, K.grip + dt * 0.2);
        if (!o.willing) G.ui.meter('Grip', K.grip);
        if (K.grip <= 0) { // he breaks free
          K.state = 'free'; K.str = 0; K.strT = rand(4, 7); G.ui.meter(null); t.model.rotation.set(0, t.heading, 0); t.pos.y = 0;
          say(L.escape || [[name, 'Chhod! Let me go!']]); t.flee(pl.pos, 12); A.obj(`${name} broke free — catch him!`); return;
        }
        K.lineT -= dt; if (K.lineT <= 0) { K.lineT = rand(7, 12); say(L.plead); }
        if (o.into && pl.speed < 0.5) {
          const v = o.into === 'any' ? G.vehicles.filter((q) => !q.dead).sort((p, q) => dist(p.pos, pl.pos) - dist(q.pos, pl.pos))[0] : o.into;
          if (v && !v.dead && dist(v.pos, pl.pos) < v.spec.r + 2.6) { G.ui.prompt(`${G.touch ? 'USE' : 'E'} — put ${name} in the boot`); if (G.pressed.KeyE) { intoVeh(v); G.ui.meter(null); } }
        }
        return;
      }
      if (K.state === 'boot') {
        const v = K.v; t.pos.set(v.pos.x, 0, v.pos.z);
        if (v.dead) { t.invulnerable = false; t.model.visible = true; t._kdmg(1e6, null); return; }
        K.lineT -= dt; if (K.lineT <= 0 && pl.vehicle === v) { K.lineT = rand(9, 15); say(L.boot && L.boot.length > 1 ? L.boot.slice(1) : L.plead); }
      }
    });
    const w = A.failIf(() => t.dead, `${name} is dead.`);
    const toPos = o.to ? xz(o.to) : null;
    let mk = null, tb = null;
    if (o.willing && K.state === 'free') grab(); else A.obj(`Grab ${name}`);
    await until(() => {
      if (K.state === 'free') return false;
      if (toPos && !mk) { mk = remember(M.markers, G.addMarker({ x: toPos.x, z: toPos.z, r: o.r || 6, h: 1.8 })); tb = A.blip(toPos); }
      if (o.into && K.state !== 'boot') return false;
      if (toPos) return dist(pp(), toPos) < (o.r || 6) && G.playerSpeed() < 3;
      return true;
    }, () => {
      if (K.state === 'free') grab();
      if (o.into && K.state !== 'boot') { const v = o.into === 'any' ? G.player.vehicle || G.vehicles.find((q) => !q.dead) : o.into; if (v) intoVeh(v); }
      if (toPos) { const v = G.player.vehicle; if (v) { v.pos.set(toPos.x, 0, toPos.z); v.vx = v.vz = v.fs = 0; } else G.player.pos.set(toPos.x, 0, toPos.z); }
    });
    A.unwatch(w); untick(fn); A.unblip(b); if (mk) mk.remove(); A.unblip(tb); G.ui.meter(null);
    K.tick = fn;
    // keep him in the boot / in your grip until released
    K.keep = tick(fn);
    return K;
  },
  /** Take a kidnapped ped out of the boot and stand him at `at`. */
  unboot(t, at) {
    const K = t.kidnap; if (K && K.keep) untick(K.keep);
    if (K) K.state = 'done';
    t.model.visible = true; t.invulnerable = false; t.model.rotation.set(0, t.heading, 0);
    const q = at ? xz(at) : { x: pp().x + 2.5, z: pp().z }; t.pos.set(q.x, 0, q.z); collide(t.pos, 0.4); t.mode = 'stand';
    G.ui.meter(null);
  },
  release(t) { A.unboot(t, t.pos); },
  /** Put a ped straight into a vehicle's boot (used when a checkpoint restores a kidnap). */
  stow(t, v) {
    const K = t.kidnap = { t, state: 'boot', v };
    t.model.visible = false; t.invulnerable = true; t.mode = 'held';
    K.keep = tick(() => { t.pos.set(v.pos.x, 0, v.pos.z); if (v.dead && !t.dead) { t.invulnerable = false; t.model.visible = true; t.die(false); } });
    A.failIf(() => t.dead, `${t.name || 'The hostage'} is dead.`);
    return K;
  },
  /** The ped cannot be killed; below frac of its health it is 'beaten' (stops fighting). */
  beatable(ped, frac = 0.3) {
    if (ped._kdmg) return ped;
    const dmg = ped.damage.bind(ped); ped._kdmg = dmg;
    ped.damage = (n, from) => {
      if (ped.beaten) return;
      if (ped.hp - n <= ped.maxHp * frac) { ped.hp = ped.maxHp * frac; ped.beaten = true; ped.mode = 'stand'; ped.aiming = false; G.fx.blood(ped.pos); G.sfx.punch(ped.pos, true); return; }
      dmg(n, from);
    };
    return ped;
  },
  /** Throw a box (newspaper bundle, type case, bomb...) along an arc. Resolves on landing. */
  toss(from, to, o = {}) {
    const a = from.pos ? { x: from.pos.x, z: from.pos.z } : xz(from), b = to.pos ? to.pos : xz(to);
    const m = new THREE.Mesh(new THREE.BoxGeometry(...(o.size || [0.5, 0.3, 0.4])), mat(o.color || '#e8e2d2')); m.castShadow = true;
    const P = addProp(m); const dur = o.dur || 0.9, h = o.height || 3, y0 = o.fromY === undefined ? 1.5 : o.fromY;
    let t = 0;
    return new Promise((res) => {
      P.fn = tick((dt) => {
        t += dt; const k = clamp(t / dur, 0, 1), bb = to.pos ? to.pos : b;
        m.position.set(lerp(a.x, bb.x, k), lerp(y0, o.toY || 0.3, k) + Math.sin(k * Math.PI) * h, lerp(a.z, bb.z, k)); m.rotation.x += dt * 7;
        if (k >= 1) { untick(P.fn); if (o.onLand) o.onLand(bb); if (o.vanish !== false) m.visible = false; res(); }
      });
    });
  },

  // ---- Escort, follow, walk ----------------------------------------------------
  /** A ped follows you (and rides in your vehicle) to `to`. */
  async escort(ped, to, o = {}) {
    const q = xz(to), r = o.r || 6, name = ped.name || 'them';
    ped.mode = 'follow'; ped.face = null;
    const w = A.failIf(() => ped.dead, `${name} is dead.`);
    const b = A.blip(ped, '☺', '#7fd67f');
    const fn = tick(() => { if (!ped.riding && dist(ped.pos, G.player.pos) > 35 && !G.player.vehicle) G.ui.prompt(`Wait for ${name}`); });
    await A.goto(q, r, { ...o, cheatPed: ped });
    await until(() => ped.riding || dist(ped.pos, q) < r + 4, () => { ped.pos.set(q.x + 1.5, 0, q.z); });
    if (ped.riding) { ped.riding = false; ped.model.visible = true; ped.pos.set(pp().x + 2, 0, pp().z); collide(ped.pos, 0.4); }
    ped.mode = 'stand'; untick(fn); A.unwatch(w); A.unblip(b);
  },
  /** Walk a ped along points. Returns { done, paused, finish() }. o.pauses: { index: seconds }. */
  walk(ped, pts, speed = 1.6, o = {}) {
    const H = { done: false, paused: false, i: 0, wait: 0, ped, pts: pts.map(xz) };
    const go = () => { const p = H.pts[H.i]; ped.mode = 'goto'; ped.dest = p; ped.destSpeed = speed; };
    H.finish = () => { const p = H.pts[H.pts.length - 1]; ped.pos.set(p.x, 0, p.z); H.done = true; ped.arrived = true; ped.mode = 'stand'; untick(H.fn); };
    ped.walkH = H; ped.arrived = false;
    H.fn = tick((dt) => {
      if (H.done || ped.dead) return;
      if (H.paused) { if (ped.mode === 'goto') ped.mode = 'stand'; return; }
      if (H.wait > 0) { H.wait -= dt; if (H.wait <= 0) go(); return; }
      if (ped.mode !== 'goto' || dist(ped.pos, H.pts[H.i]) < 0.9) {
        if (ped.mode === 'goto' && dist(ped.pos, H.pts[H.i]) >= 0.9) return;
        if (o.pauses && o.pauses[H.i] && !H['p' + H.i]) { H['p' + H.i] = true; H.wait = o.pauses[H.i]; ped.mode = 'stand'; return; }
        H.i++;
        if (H.i >= H.pts.length) { if (o.loop) H.i = 0; else { H.done = true; ped.arrived = true; ped.mode = 'stand'; untick(H.fn); return; } }
        go();
      }
      if (ped.stuckT > 3) { ped.stuckT = 0; ped.pos.x += rand(-1, 1); ped.pos.z += rand(-1, 1); }
    });
    go();
    return H;
  },
  /** Tail a target: fail if it gets more than `far` away for o.grace seconds, or (o.spot)
   *  if you stay closer than `near` for 2.5 s. Resolves on o.done() or when the target arrives. */
  async follow(t, near = 8, far = 60, o = {}) {
    const name = o.name || t.name || 'him';
    let lostT = 0, closeT = 0;
    const b = A.blip(t, '◉', '#ffb03a');
    const fn = tick((dt) => {
      const d = dist(t.pos, pp());
      if (d > far) { lostT += dt; G.ui.prompt(`You are losing ${name}!`); if (lostT > (o.grace || 6)) failMission(o.lostMsg || `You lost ${name}.`); } else lostT = Math.max(0, lostT - dt);
      if (o.spot && d < near) { closeT += dt; G.ui.prompt('Too close — drop back'); if (closeT > 2.5) failMission(o.spotMsg || `${name} spotted you.`); } else closeT = Math.max(0, closeT - dt * 0.5);
      G.ui.meter('Distance', clamp(1 - (d - near) / (far - near), 0, 1));
    });
    await until(() => (o.done ? o.done() : t.arrived || (t.walkH && t.walkH.done)), () => {
      if (o.cheat) o.cheat();
      else if (t.walkH) t.walkH.finish(); else if (t.route) { const p = t.route[t.route.length - 1]; t.pos.set(p.x, 0, p.z); t.ri = t.route.length; t.arrived = true; } else t.arrived = true;
    });
    untick(fn); A.unblip(b); G.ui.meter(null);
  },

  // ---- Stealth -------------------------------------------------------------
  /** Vision cones on guards (peds or vehicles with .pos/.heading). Suspicion fills while
   *  you are seen; stage 1 = suspicious (guard stops and looks), stage 2 = alert.
   *  Hide spots make you invisible while you stand still in them.
   *  o: { guards, hides, range = 15, fov = 0.6 (half-angle), failOnAlert, disguise, night, onAlert, cones = true } */
  stealth(o) {
    const S = { guards: [], hides: (o.hides || []).map(xz), level: 0, alerted: false, sus: 0, hidden: false, o };
    const range = o.range || 15, fov = o.fov || 0.6;
    const geo = new THREE.CircleGeometry(1, 18, -Math.PI / 2 - fov, fov * 2).rotateX(-Math.PI / 2);
    S.add = (g) => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#7fd67f', transparent: true, opacity: 0.18, depthWrite: false }));
      m.scale.setScalar(g.coneRange || range); m.position.y = 0.06; m.renderOrder = 2;
      if (o.cones !== false) addProp(m);
      g.guard = false; g.sus = 0; g.stage = 0;
      S.guards.push({ g, m });
    };
    for (const g of o.guards || []) S.add(g);
    for (const h of S.hides) { const mk = remember(M.markers, G.addMarker({ x: h.x, z: h.z, r: 1.3, h: 0.25, color: '#8fb8ff' })); mk.hide = true; }
    S.alert = () => {
      if (S.alerted) return; S.alerted = true; S.level = 2; G.sfx.alarm();
      for (const { g } of S.guards) if (g.alert && !g.dead) { if (g.walkH) g.walkH.paused = true; g.alert(); }
      if (o.onAlert) o.onAlert();
      if (o.failOnAlert) failMission(o.failOnAlert);
    };
    S.stop = () => { untick(S.fn); G.ui.meter(null); for (const { m } of S.guards) m.visible = false; };
    S.fn = tick((dt) => {
      const pl = G.player, p = pp();
      S.hidden = !pl.vehicle && G.playerSpeed() < 0.5 && S.hides.some((h) => dist(h, p) < 1.5);
      const dis = o.disguise && M.disguise === o.disguise;
      let max = 0;
      for (const G2 of S.guards) {
        const { g, m } = G2;
        if (g.dead || (g.mode === 'hostile' && !S.alerted && g.faction !== 'ally')) { m.visible = false; if (!g.dead && !S.alerted && g.mode === 'hostile') S.alert(); continue; }
        if (g.blind) { m.visible = false; continue; }
        m.visible = o.cones !== false; m.position.x = g.pos.x; m.position.z = g.pos.z; m.rotation.y = g.heading;
        if (S.alerted) { m.material.color.set('#ff4a3a'); continue; }
        const R = g.coneRange || range, d = dist(g.pos, p), a = Math.abs(angDiff(g.heading, Math.atan2(p.x - g.pos.x, p.z - g.pos.z)));
        const inCone = d < R && a < fov && los(g.pos.x, g.pos.z, p.x, p.z);
        let gain = -0.3;
        if (!S.hidden && (inCone || d < 2.2)) {
          gain = (1.7 * (1 - d / R) + 0.3) * (G.playerSpeed() > 5 ? 1.8 : 1) * (dis ? 0.2 : 1) * (o.night || G.night > 0.5 ? 0.65 : 1) * (pl.vehicle ? 0.7 : 1);
          if (d < 2.2) gain += dis ? 0.2 : 1.4;
          g.lastSeen = { x: p.x, z: p.z };
        }
        g.sus = clamp(g.sus + gain * dt, 0, 1);
        if (g.sus >= 1) { S.alert(); continue; }
        if (g.sus > 0.35 && g.stage === 0) { g.stage = 1; if (g.walkH) g.walkH.paused = true; if (o.onSuspicious) o.onSuspicious(g); else A.chat([[g.name || 'Guard', pick(['Eh? Who is there?', 'Kaun hai? Show yourself.', 'Did something move...?'])]]); }
        if (g.stage === 1 && g.lastSeen) { g.face = g.lastSeen; if (g.mode === 'goto' && !g.walkH) g.mode = 'stand'; }
        if (g.stage === 1 && g.sus < 0.1) { g.stage = 0; g.face = null; if (g.walkH) g.walkH.paused = false; }
        m.material.color.setRGB(0.5 + g.sus * 0.5, 0.84 - g.sus * 0.6, 0.5 - g.sus * 0.3); m.material.opacity = 0.14 + g.sus * 0.25;
        max = Math.max(max, g.sus);
      }
      S.sus = max; S.level = S.alerted ? 2 : max > 0.35 ? 1 : 0;
      if (!S.alerted) G.ui.meter(S.hidden ? 'Hidden' : 'Suspicion', max);
    });
    return S;
  },
  /** Disguise: the player looks like `kind` (stealth with o.disguise === kind sees through less). */
  disguise(kind, colors = {}) {
    const P = G.player.ch.P, keep = M.disguiseUndo;
    if (keep) keep();
    M.disguise = kind;
    if (!kind) { M.disguiseUndo = null; return; }
    const c = G.player.ch.c; // [lead] skinned player: swap the whole look
    if (c && G.chars) { const lk = G.chars.look(kind) || G.chars.look(colors.look || 'police'); if (lk) c.restyle(lk); M.disguiseUndo = () => c.restyle(G.chars.look('arjun')); return; }
    const old = { body: P.body.material, armL: P.armL.material, armR: P.armR.material, legL: P.legL.material, legR: P.legR.material };
    const top = mat(colors.top || '#27375e'), bottom = mat(colors.bottom || colors.top || '#27375e');
    P.body.material = top; P.armL.material = top; P.armR.material = top; P.legL.material = bottom; P.legR.material = bottom;
    let hat = null;
    if (colors.hat) { hat = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.17, 0.33), mat(colors.hat)); hat.position.set(0, 1.87, 0); G.player.model.add(hat); }
    M.disguiseUndo = () => { Object.assign(P.body, { material: old.body }); P.armL.material = old.armL; P.armR.material = old.armR; P.legL.material = old.legL; P.legR.material = old.legR; if (hat) G.player.model.remove(hat); M.disguise = null; };
    G.player.disguise = kind;
  },

  // ---- Vehicles: trains, boats, riding ---------------------------------------
  /** Pin an entity (the player or a ped) onto a vehicle at a local offset {x right, y up, z forward}. */
  ride(ent, v, off = { x: 0, y: 2.6, z: 0 }, o = {}) {
    unpin(ent);
    const pin = { ent, v, off: { x: 0, y: 0, z: 0, ...off }, face: o.face, yaw: o.yaw };
    if (ent === G.player) {
      if (G.player.vehicle) G.exitVehicle(true);
      const orig = G.player.damage; // the vehicle under you does not run you over
      G.player.damage = function (n, from) { if (from instanceof Vehicle) return; return orig.call(this, n, from); };
      pin.undo = () => { G.player.damage = orig; G.player.pos.y = 0; };
    } else if (ent.damage) {
      const orig = ent.damage; ent.damage = function (n, from) { if (!from) return; return orig.call(this, n, from); }; // ignore the carriage
      ent.riding = false; pin.undo = () => { ent.damage = orig; };
    }
    M.pins.push(pin); return pin;
  },
  unpin,
  /** A train: a locomotive plus carriages following it. route: points. */
  train(at, route, o = {}) {
    const q = xz(at), pts = route.map(xz), h0 = Math.atan2(pts[0].x - q.x, pts[0].z - q.z);
    const lead = A.veh(o.type || ['locomotive', 'train', 'van'], q, h0, { locked: true, hp: 5000, minHp: 4000 });
    lead.ignoreT = 1e9;
    const cars = [], gap = o.gap || 8.5, trail = [{ x: q.x, z: q.z, s: 0 }];
    for (let k = 1; k <= (o.cars || 3); k++) {
      const c = A.veh(o.carType || ['carriage', 'railcar', 'van'], { x: q.x - Math.sin(h0) * gap * k, z: q.z - Math.cos(h0) * gap * k }, h0, { locked: true, hp: 5000, minHp: 4000 });
      cars.push(c);
    }
    for (let k = cars.length; k > 0; k--) trail.unshift({ x: q.x - Math.sin(h0) * gap * (k + 1), z: q.z - Math.cos(h0) * gap * (k + 1), s: -gap * (k + 1) });
    let s = 0;
    const T = { lead, cars, speed: o.speed || 12, gap, all: [lead, ...cars] };
    T.go = (sp) => { T.speed = sp || T.speed; lead.setRoute(pts, T.speed); lead.ignoreT = 1e9; };
    T.fn = tick(() => {
      const last = trail[trail.length - 1], d = dist(lead.pos, last);
      if (d > 0.5) { s += d; trail.push({ x: lead.pos.x, z: lead.pos.z, s }); if (trail.length > 600) trail.shift(); }
      cars.forEach((c, k) => {
        const want = s - gap * (k + 1);
        let i = trail.length - 1; while (i > 0 && trail[i].s > want) i--;
        const a = trail[i], b = trail[Math.min(i + 1, trail.length - 1)], f = b.s > a.s ? clamp((want - a.s) / (b.s - a.s), 0, 1) : 0;
        c.pos.set(lerp(a.x, b.x, f), 0, lerp(a.z, b.z, f)); c.vx = c.vz = c.fs = 0;
        if (b !== a) c.heading = Math.atan2(b.x - a.x, b.z - a.z);
        c.model.rotation.y = c.heading;
      });
    });
    if (o.go !== false) T.go();
    return T;
  },
  /** Jump the player through the air onto a vehicle (or a point). o.then(v) runs on landing. */
  leap(to, o = {}) {
    const p = G.player, a = { x: p.pos.x, z: p.pos.z }, dur = o.dur || 0.8, h = o.height || 3;
    unpin(p);
    let t = 0;
    return new Promise((res) => {
      const fn = tick((dt) => {
        t += dt; const k = clamp(t / dur, 0, 1), b = to.pos ? to.pos : xz(to);
        p.pos.set(lerp(a.x, b.x, k), (o.y || 0) + Math.sin(k * Math.PI) * h + (o.endY || 0) * k, lerp(a.z, b.z, k)); p.vy = 0;
        if (k >= 1) { untick(fn); G.cam.shake = 0.35; G.sfx.crash(p.pos, 10); if (o.then) o.then(to); res(); }
      });
    });
  },

  // ---- Chases and scripted props ----------------------------------------------
  /** Chase a target. Resolves when you get within catchR (or o.done()). Fails if it gets
   *  more than `far` away for `grace` s, or (vehicles on a route) reaches the end uncaught.
   *  o.events: [{ at, r = 10, by: 'target' | 'player', fn }] fire once when passed. */
  async chase(t, o = {}) {
    const catchR = o.catchR || 6, far = o.far || 140, name = o.name || t.name || 'the target';
    let lostT = 0;
    const evs = (o.events || []).map((e) => ({ ...e, p: xz(e.at), fired: false }));
    const b = A.blip(t, '◉', '#ff5a4a');
    const fn = tick((dt) => {
      const d = dist(t.pos, pp());
      if (d > far) { lostT += dt; G.ui.prompt(`${name} is getting away!`); if (lostT > (o.grace || 8)) failMission(o.escapeMsg || `${name} got away.`); } else lostT = 0;
      for (const e of evs) if (!e.fired && dist(e.by === 'player' ? pp() : t.pos, e.p) < (e.r || 10)) { e.fired = true; e.fn(e.p); }
      if (t.arrived && !o.arriveOk && dist(t.pos, pp()) > catchR * 2) failMission(o.escapeMsg || `${name} got away.`);
    });
    await until(() => (o.done ? o.done() : dist(t.pos, pp()) < catchR || t.dead), () => {
      if (o.cheat) return o.cheat();
      for (const e of evs) if (!e.fired) { e.fired = true; e.fn(e.p); }
      const v = G.player.vehicle; const k = Math.min(2, catchR * 0.4); const q = { x: t.pos.x + k, z: t.pos.z + k };
      if (v) { v.pos.set(q.x, 0, q.z); } else G.player.pos.set(q.x, 0, q.z);
    });
    untick(fn); A.unblip(b);
  },
  /** A fruit / sack hand-cart that spills across the road when anything fast passes. */
  cartSpill(at, heading = 0) {
    const q = xz(at), g = new THREE.Group(), wood = mat('#7a5c3a');
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.15, 2.4), wood); bed.position.y = 0.8; g.add(bed);
    for (const sx of [-0.75, 0.75]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 12).rotateZ(Math.PI / 2), mat('#4a3424')); w.position.set(sx, 0.55, 0); g.add(w); }
    const items = [];
    for (let k = 0; k < 14; k++) {
      const fruit = k % 3 !== 0, m = new THREE.Mesh(fruit ? new THREE.SphereGeometry(0.16, 7, 5) : new THREE.BoxGeometry(0.5, 0.35, 0.4), mat(fruit ? pick(['#e0a020', '#d9451f', '#7fa83a', '#f0c040']) : '#b89a6a'));
      m.position.set(rand(-0.5, 0.5), 1 + rand(0.4), rand(-0.9, 0.9)); g.add(m); items.push({ m, vx: 0, vy: 0, vz: 0 });
    }
    g.position.set(q.x, 0, q.z); g.rotation.y = heading;
    const P = addProp(g, { spilled: false });
    P.spill = () => {
      if (P.spilled) return; P.spilled = true; G.sfx.crash(q, 12); G.cam.shake = Math.max(G.cam.shake, 0.15);
      g.rotation.z = 0.5;
      for (const it of items) { it.vx = rand(-5, 5); it.vy = rand(2, 6); it.vz = rand(-5, 5); }
    };
    P.fn = tick((dt) => {
      if (!P.spilled) {
        for (const v of G.vehicles) if (!v.dead && Math.abs(v.fs) > 4 && dist(v.pos, q) < 3.2) P.spill();
        for (const p of G.peds) if (!p.dead && p.speed > 4 && dist(p.pos, q) < 1.6) P.spill();
        if (G.playerSpeed() > 4 && dist(pp(), q) < 2.6) P.spill();
        return;
      }
      for (const it of items) { if (it.m.position.y <= 0.15 && it.vy <= 0) continue; it.vy -= 15 * dt; it.m.position.x += it.vx * dt; it.m.position.y = Math.max(0.15, it.m.position.y + it.vy * dt); it.m.position.z += it.vz * dt; it.m.rotation.x += it.vx * dt; }
      for (const v of G.vehicles) if (!v.dead && dist(v.pos, q) < 5) { v.vx *= 0.92; v.vz *= 0.92; }
    });
    return P;
  },
  /** A tram (or the nearest thing the vehicles area has) rumbles across at `at`. */
  tramCross(at, heading = Math.PI / 2, o = {}) {
    const q = xz(at), sx = Math.sin(heading), sz = Math.cos(heading), L = o.len || 45;
    const v = A.veh(o.type || ['tram', 'van'], { x: q.x - sx * L, z: q.z - sz * L }, heading, { locked: true, hp: 3000, minHp: 2500, color: '#6b1f1f' });
    v.setRoute([{ x: q.x, z: q.z }, { x: q.x + sx * L, z: q.z + sz * L }], o.speed || 9); v.ignoreT = 1e9;
    G.sfx.bell(); setTimeout(() => G.sfx.bell && G.sfx.bell(), 700);
    return v;
  },
  /** A chai stall (kettle, kulhars, bench, awning) that breaks apart when hit. */
  stall(at, heading = 0) {
    const q = xz(at), g = new THREE.Group(), parts = [];
    const add = (geo, color, x, y, z) => { const m = new THREE.Mesh(geo, mat(color)); m.position.set(x, y, z); m.castShadow = true; g.add(m); parts.push({ m, vx: 0, vy: 0, vz: 0, r: 0 }); return m; };
    add(new THREE.BoxGeometry(1.8, 0.1, 0.8), '#7a5c3a', 0, 0.9, 0);
    for (const [x, z] of [[-0.8, -0.3], [0.8, -0.3], [-0.8, 0.3], [0.8, 0.3]]) add(new THREE.BoxGeometry(0.08, 0.9, 0.08), '#5a4028', x, 0.45, z);
    add(new THREE.BoxGeometry(2.2, 0.06, 1.4), '#c9402f', 0, 2.1, -0.1);
    add(new THREE.CylinderGeometry(0.18, 0.22, 0.3, 10), '#8a8a88', -0.4, 1.12, 0);
    for (let k = 0; k < 6; k++) add(new THREE.CylinderGeometry(0.06, 0.045, 0.1, 7), '#b5653a', 0.1 + k * 0.12, 1.0, 0.1);
    add(new THREE.BoxGeometry(1.6, 0.08, 0.4), '#6b4a2e', 0, 0.45, 0.9);
    g.position.set(q.x, 0, q.z); g.rotation.y = heading;
    const P = addProp(g, { broken: false, pos: q });
    P.break = (dir = { x: 0, z: 1 }) => {
      if (P.broken) return; P.broken = true; G.sfx.crash(q, 14); G.cam.shake = Math.max(G.cam.shake, 0.3); G.fx.smoke(q, 1.3);
      for (const it of parts) { it.vx = dir.x * rand(2, 6) + rand(-2, 2); it.vy = rand(2, 6); it.vz = dir.z * rand(2, 6) + rand(-2, 2); it.r = rand(-6, 6); }
    };
    P.fn = tick((dt) => {
      if (!P.broken) { for (const v of G.vehicles) if (!v.dead && Math.abs(v.fs) > 5 && dist(v.pos, q) < 2.4) P.break({ x: Math.sin(v.heading), z: Math.cos(v.heading) }); return; }
      for (const it of parts) { if (it.m.position.y <= 0.06 && it.vy <= 0) continue; it.vy -= 15 * dt; it.m.position.x += it.vx * dt; it.m.position.y = Math.max(0.06, it.m.position.y + it.vy * dt); it.m.position.z += it.vz * dt; it.m.rotation.z += it.r * dt; }
    });
    return P;
  },
  /** A washing line strung across a lane, cloths flapping (harder when you run through). */
  washing(at, heading = 0, w = 6) {
    const q = xz(at), g = new THREE.Group(), cloths = [];
    for (const s of [-1, 1]) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 6), mat('#5a4028')); pole.position.set((s * w) / 2, 1.6, 0); g.add(pole); }
    const rope = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, 0.02), mat('#d9d2c0')); rope.position.y = 3; g.add(rope);
    for (let k = 0; k < 6; k++) {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.1).translate(0, -0.55, 0), new THREE.MeshLambertMaterial({ color: pick(['#c2362b', '#e0b23a', '#2f7a5a', '#f1ede2', '#2f5f9a', '#d98a1f']), side: THREE.DoubleSide }));
      c.position.set(-w / 2 + 0.6 + k * ((w - 1.2) / 5), 3, 0); g.add(c); cloths.push(c);
    }
    g.position.set(q.x, 0, q.z); g.rotation.y = heading;
    const P = addProp(g); let gust = 0;
    P.fn = tick((dt) => {
      if (dist(pp(), q) < w / 2 + 1 && G.playerSpeed() > 3) gust = 1;
      gust = Math.max(0, gust - dt * 0.8);
      cloths.forEach((c, k) => { c.rotation.x = Math.sin(G.clock * (2 + gust * 9) + k) * (0.15 + gust * 0.9); });
    });
    return P;
  },
  /** Throw a ped along an arc to `to` (e.g. through a stall). o: { height, dur, kill, stall, onLand } */
  fling(ped, to, o = {}) {
    const a = { x: ped.pos.x, y: o.fromY || 0, z: ped.pos.z }, b = xz(to), dur = o.dur || 0.75, h = o.height || 1.6;
    ped.mode = 'held'; ped.invulnerable = true;
    let t = 0;
    return new Promise((res) => {
      const fn = tick((dt) => {
        t += dt; const k = clamp(t / dur, 0, 1);
        ped.pos.set(lerp(a.x, b.x, k), lerp(a.y, 0, k) + Math.sin(k * Math.PI) * h + 0.2, lerp(a.z, b.z, k));
        ped.model.rotation.set(-k * 1.6 - Math.sin(k * Math.PI) * 2, Math.atan2(b.x - a.x, b.z - a.z), 0, 'YXZ');
        if (k < 1) return;
        untick(fn);
        G.sfx.punch(b, true); G.cam.shake = Math.max(G.cam.shake, 0.35);
        if (o.stall) o.stall.break({ x: (b.x - a.x) / (dist(a, b) || 1), z: (b.z - a.z) / (dist(a, b) || 1) });
        ped.invulnerable = false; ped.pos.y = 0;
        if (o.kill !== false) { ped.die(false); ped.deadT = 1; } else { ped.mode = 'stand'; ped.model.rotation.set(-1.45, ped.heading, 0); }
        if (o.onLand) o.onLand();
        res();
      });
    });
  },
  /** Leaflets / bulletins burst into the air like a flock of birds. */
  paperBurst(at, n = 60) {
    const q = at.pos ? at.pos : xz(at), g = new THREE.Group(), geo = new THREE.PlaneGeometry(0.28, 0.2), m = new THREE.MeshLambertMaterial({ color: '#f4efe2', side: THREE.DoubleSide });
    const bits = [];
    for (let k = 0; k < n; k++) { const s = new THREE.Mesh(geo, m); s.position.set(rand(-0.5, 0.5), 1.4, rand(-0.5, 0.5)); g.add(s); bits.push({ s, vx: rand(-4, 4), vy: rand(3, 9), vz: rand(-4, 4), r: rand(-8, 8) }); }
    g.position.set(q.x, 0, q.z);
    const P = addProp(g); let t = 0;
    P.fn = tick((dt) => {
      t += dt; if (t > 9) { g.visible = false; untick(P.fn); return; }
      for (const b of bits) { if (b.s.position.y <= 0.03) continue; b.vy = Math.max(b.vy - 6 * dt, -1.2); b.vx *= 0.99; b.vz *= 0.99; b.s.position.x += b.vx * dt; b.s.position.y = Math.max(0.03, b.s.position.y + b.vy * dt); b.s.position.z += b.vz * dt; b.s.rotation.x += b.r * dt; b.s.rotation.z += b.r * 0.6 * dt; }
    });
    return P;
  },
  /** Waves of attackers. waves: [{ n, kind, weapon | [weapons], from (place), delay, saboteurs, say }]
   *  protect: targets / peds that must survive (saboteurs walk to them and wreck them). */
  async defend(o) {
    const protect = o.protect || [];
    const ws = protect.map((p) => A.failIf(() => p.dead, o.failMsg || `${p.name || 'They'} ${p.name ? 'was' : 'were'} destroyed.`));
    for (let i = 0; i < o.waves.length; i++) {
      const W = o.waves[i];
      if (W.delay) await A.wait(W.delay);
      A.obj(W.obj || `Hold them off — wave ${i + 1} of ${o.waves.length}`);
      if (W.say) A.chat(W.say);
      const foes = [];
      for (let k = 0; k < W.n; k++) {
        const from = Array.isArray(W.from) ? W.from[k % W.from.length] : W.from;
        const weapon = Array.isArray(W.weapon) ? W.weapon[k % W.weapon.length] : W.weapon;
        const sab = protect.length && k < (W.saboteurs || 0);
        const p = A.ped(W.kind || 'thug', A.near(from, 1, 7), { mode: sab ? 'goto' : 'hostile', weapon, faction: W.faction || 'enemy', acc: W.acc || 0.8 });
        if (sab) { const tg = protect[k % protect.length]; p.dest = { x: tg.pos.x + rand(-1.5, 1.5), z: tg.pos.z + rand(-1.5, 1.5) }; p.destSpeed = 4.2; p.sabotage = tg; }
        foes.push(p);
      }
      if (o.onWave) await o.onWave(i, foes);
      const sabT = tick((dt) => {
        for (const p of foes) if (p.sabotage && !p.dead && p.mode !== 'hostile' && dist(p.pos, p.sabotage.pos) < 3.2) {
          p.mode = 'stand'; p.face = p.sabotage.pos; p.punch = 1; p.sabT = (p.sabT || 0) - dt;
          if (p.sabT <= 0) { p.sabT = 1; p.sabotage.damage(o.sabDmg || 14, p); G.sfx.punch(p.pos); if (Math.random() < 0.3) G.fx.smoke(p.sabotage.pos, 0.8); }
        }
      });
      await A.dead(foes);
      untick(sabT);
    }
    for (const w of ws) A.unwatch(w);
  },
};

// ---- Runner ----------------------------------------------------------------
function cleanup() {
  G.cutscene = false; G.noCrime = false; G.rain = false; M.cam = null; M.talkCam = null;
  if (G.menuOpen) G.ui.closeMenu();
  M.closeCard = G.ui.cardActive(); // a story card left open by an abandoned mission
  G.ui.clearDialog(); A.stopTimer(); G.ui.meter(null); G.ui.objective(''); G.ui.tip('');
  for (const pin of [...M.pins]) unpin(pin.ent);
  if (M.disguiseUndo) { M.disguiseUndo(); M.disguiseUndo = null; } G.player.disguise = null;
  for (const b of [...M.blips]) A.unblip(b);
  for (const m of M.markers) m.remove();
  for (const k of M.pickups) if (G.pickups.includes(k)) removePickup(k);
  for (const t of M.targets) { G.scene.remove(t.mesh); const i = G.targets.indexOf(t); if (i >= 0) G.targets.splice(i, 1); }
  for (const p of M.props) G.scene.remove(p.obj);
  for (const e of M.ents) {
    e.mission = false;
    if (e instanceof Ped) {
      e.guard = false; e.invulnerable = false; e.face = null;
      if (e._kdmg) { e.damage = e._kdmg; e._kdmg = null; e.kidnap = null; e.beaten = false; }
      if (!e.dead && e.mode !== 'hostile') { e.riding = false; e.model.visible = true; e.model.rotation.set(0, e.heading, 0); e.mode = 'wander'; e.initCorner(); }
    } else { e.ambient = true; e.locked = false; e.minHp = 0; e.ignoreT = 0; if (e.ai === 'route') { e.ai = null; e.driver = false; } }
  }
  M.def = null; M.waiters = []; M.watchers = []; M.ticks = []; M.ents = []; M.markers = []; M.pickups = []; M.targets = []; M.blips = []; M.props = []; M.pins = [];
  giverT = 4;
}
let runId = 0;
async function start(idx, resume = null) {
  const def = MISSIONS[idx]; if (!def) return;
  const me = ++runId;
  M.def = def; M.idx = idx; M.failing = null; M.resume = resume; M.cp = null;
  removeGiver();
  G.ui.banner(def.title, def.sub, '#ffcf3f', 3.6);
  try {
    await def.run(A);
    if (me !== runId) return;
    G.money += def.reward || 0; G.save.mission = Math.max(G.save.mission, idx + 1);
    G.ui.banner('MISSION PASSED', def.reward ? `+ ₹${def.reward}` : def.title, '#9be08a', 5); G.sfx.pass();
    M.log.push({ id: def.id, ok: true });
    cleanup(); G.saveGame();
    if (def.unlock) G.ui.toast(def.unlock);
    const next = MISSIONS[idx + 1];
    if (next && next.chapter !== def.chapter && CHAPTER_CARD) CHAPTER_CARD(def.chapter, next.chapter);
  } catch (e) {
    if (!(e instanceof Fail)) console.error(e);
    if (me !== runId) return; // replaced by another mission (already cleaned up)
    M.log.push({ id: def.id, ok: false, reason: e.message });
    if (e.message === 'Left.') { cleanup(); return; }
    if (!G.player.dead) { G.ui.banner('MISSION FAILED', e.message, '#c9402f', 5); G.sfx.fail(); } else G.ui.toast('Mission failed: ' + e.message);
    const cp = M.cp;
    cleanup();
    retry = { idx, t: 25, cp };
  }
}
let CHAPTER_CARD = null;
/** missions.js sets a function (endedChapter, nextChapter) shown between chapters. */
export function onChapterEnd(fn) { CHAPTER_CARD = fn; }
const giverAt = (def) => xz(def.giver || def.at);
function removeGiver() { if (!giver) return; giver.mk.remove(); const i = G.blips.indexOf(giver.blip); if (i >= 0) G.blips.splice(i, 1); giver = null; }
function placeGiver() {
  removeGiver();
  const def = MISSIONS[G.save.mission]; if (!def) return;
  const at = giverAt(def);
  giver = { def, at, mk: G.addMarker({ x: at.x, z: at.z, r: 1.7, h: 2.2, color: '#ffcf3f' }), blip: { x: at.x, z: at.z, ch: def.ch || '★', color: '#ffcf3f', name: def.title } };
  G.blips.push(giver.blip);
}
export function resetMissions() { retry = null; if (M.def) { failMission('Left.'); runId++; cleanup(); } removeGiver(); giverT = 0.1; }
/** Start mission i (index into MISSIONS); resume = a stage id to start from. */
export async function startMission(i, resume = null) {
  if (M.def) { const d = M.def; failMission('Left.'); M.log.push({ id: d.id, ok: false, reason: 'Left.' }); runId++; cleanup(); }
  retry = null; G.save.mission = i;
  return start(i, resume);
}

export function updateMissions(dt) {
  if (M.closeCard) { if (G.ui.cardActive()) G.pressed.Enter = true; else M.closeCard = false; }
  if (!M.def) {
    if (retry && !G.player.dead && !G.menuOpen) { // quick retry: no long walk back, resumes at the checkpoint
      retry.t -= dt;
      G.ui.prompt(G.touch ? 'USE — retry the mission' : `Y — retry the mission${retry.cp ? ' from the checkpoint' : ''}`);
      if (G.pressed.KeyY || (G.touch && G.pressed.KeyE)) {
        const def = MISSIONS[retry.idx], p = G.player, cp = retry.cp; retry = null;
        if (p.vehicle) G.exitVehicle(true);
        const at = giverAt(def);
        clearHeat(); p.hp = p.maxHp; p.pos.set(at.x, 0, at.z + 1.5);
        start(G.save.mission = retry ? retry.idx : MISSIONS.indexOf(def), cp);
        return;
      }
      if (retry.t <= 0) retry = null;
    }
    if (giverT > 0) { giverT -= dt; if (giverT <= 0) placeGiver(); return; }
    if (!giver || G.player.dead || G.player.vehicle || G.menuOpen) return;
    if (dist(G.player.pos, giver.at) < 2.1) { if (G.wanted > 0) G.ui.prompt('Lose the police first'); else start(G.save.mission); }
    return;
  }
  if (M.timer !== null) { M.timer -= dt; G.ui.timer(M.timer); if (M.timer <= 0) return failMission('Out of time.'); }
  for (const w of M.watchers) if (w.pred()) return failMission(w.reason);
  for (let i = M.waiters.length - 1; i >= 0; i--) {
    const w = M.waiters[i]; if (!w) continue;
    if (w.pred()) { M.waiters.splice(M.waiters.indexOf(w), 1); w.res(); }
    if (M.failing) return;
  }
  applyCam(dt);
}

/** Test hook: push every current wait toward done (automated playthrough). */
export function cheat() {
  for (const w of [...M.waiters]) if (w.cheat) { try { w.cheat(); } catch (e) { console.error('[missions cheat]', e); } }
}

// Pins and ticks run in the system update: after peds and vehicles move, before the camera.
register({
  name: 'missions', order: 80,
  update(dt) { if (!M.def) return; runTicks(dt); runPins(); },
  test() { // ?test=missions — a stealth yard with vision cones and a hostage to grab
    const at = G.playerPos();
    G.save = { mission: 0, pamphlets: [], done: false };
    const fake = { id: 'test', chapter: 0, title: 'ENGINE TEST', sub: 'stealth and kidnap', giver: { x: at.x, z: at.z },
      async run(A) {
        const g1 = A.ped('guard', A.offset(at, 6, 4)), g2 = A.ped('police', A.offset(at, -6, 6));
        g1.heading = Math.PI; g2.heading = Math.PI * 0.8;
        A.stealth({ guards: [g1, g2], hides: [A.offset(at, 2, 2)] });
        const h = A.ped('munim', A.offset(at, 0, 3), { name: 'Munim' });
        A.stall(A.offset(at, 3, -3)); A.washing(A.offset(at, 0, 8), 0);
        await A.kidnap(h, { name: 'the Munim' });
      } };
    MISSIONS.push(fake); start(MISSIONS.length - 1);
    G.cam.yaw = Math.PI; G.cam.pitch = -0.45;
  },
});
