// Vehicles: the Vehicle class (cars, lorries, carts, bicycles, boats, rail cars), driving
// physics, damage, traffic on the nav graph, and spawning. Models live in src/vehicles/.
// Owner: vehicles agent. Missions rely on: new Vehicle(type, x, z, heading, o), setRoute,
// ai 'chase' with target/keep/occupants/onDismount/gunner, hp/minHp, locked, laneRoute().
import * as THREE from 'three';
import { G } from './state.js';
import { rand, pick, clamp, dist, angDiff } from './util.js';
import * as W from './world.js';
import { collide, los, clampWorld } from './world.js';
import { Ped } from './actors.js';
import { navStep, trafficSpawn, trafficNext, lanePoint, PLACES } from './map/nav.js';
import * as L from './map/layout.js';
import { template, instantiate } from './vehicles/models.js';
import { makeRider, makeHorse } from './vehicles/figure.js';
import { puff, skid, foamAt, addDebris } from './vehicles/fx.js';
import { M, BURNT } from './vehicles/mats.js';
import { CONSISTS, Consist, tramLines, railLines, opt } from './vehicles/rail.js';

/**
 * Specs. len/r: hull length and radius (the hull is a capsule). max m/s, acc m/s2, brake,
 * wb wheelbase, grip lateral grip, cam chase distance. kind: car | bike | cart | boat | rail.
 */
export const SPECS = {
  sedan: { name: 'Austin Twelve', kind: 'car', len: 4.4, r: 0.95, max: 26, acc: 8.5, brake: 20, hp: 100, wb: 2.7, grip: 7, cam: 7.5, colors: ['#1b1b1f', '#4a1c1c', '#1c2c4a', '#1f3d2c', '#d8cfb4', '#5a5448', '#6a4a2a'] },
  taxi: { name: 'Austin Taxi', kind: 'car', len: 4.4, r: 0.95, max: 25, acc: 8.5, brake: 20, hp: 110, wb: 2.7, grip: 7, cam: 7.5, colors: ['#121214'], fare: true },
  roadster: { name: 'SS Roadster', kind: 'car', len: 4.2, r: 0.92, max: 38, acc: 15, brake: 24, hp: 85, wb: 2.55, grip: 8.5, cam: 7, colors: ['#8c1c1c', '#1f3d2c', '#e3d9b8', '#1c2c4a', '#b8b0a0'] },
  police: { name: 'Wolseley Police Car', kind: 'car', len: 4.6, r: 0.95, max: 31, acc: 12, brake: 22, hp: 150, wb: 2.9, grip: 7.5, cam: 7.5, colors: ['#1c2740'] },
  van: { name: 'Black Maria', kind: 'car', len: 5.4, r: 1.05, max: 23, acc: 7, brake: 16, hp: 320, wb: 3.3, grip: 6, cam: 9.5, colors: ['#17171a'], heavy: true },
  limo: { name: 'Rolls-Royce Phantom', kind: 'car', len: 6.0, r: 1.0, max: 32, acc: 10, brake: 20, hp: 400, wb: 3.75, grip: 6.5, cam: 8.5, colors: ['#111114', '#3a0f14', '#1a2a3a', '#2e2b28'] },
  lorry: { name: 'Bedford Lorry', kind: 'car', len: 6.7, r: 1.15, max: 19, acc: 5.5, brake: 13, hp: 190, wb: 3.9, grip: 5.5, cam: 10.5, colors: ['#5a4a3a', '#2f4a5a', '#6b3a2a', '#3d5a3a', '#7a6a3a'], heavy: true },
  armylorry: { name: 'Army Lorry', kind: 'car', len: 6.7, r: 1.15, max: 21, acc: 6.5, brake: 14, hp: 260, wb: 3.9, grip: 5.5, cam: 10.5, colors: ['#5b6140'], heavy: true },
  tonga: { name: 'Tonga', kind: 'cart', len: 5.0, r: 0.85, max: 7.5, acc: 3.5, brake: 8, hp: 60, wb: 2.4, grip: 9, cam: 8, colors: ['#8c3d2e', '#2f6d8c', '#3f7a4b', '#d59a2a', '#e8e0c8'], quiet: true, fare: true },
  rickshaw: { name: 'Hand-pulled Rickshaw', kind: 'cart', len: 3.4, r: 0.7, max: 4.8, acc: 2.6, brake: 6, hp: 40, wb: 2.4, grip: 10, cam: 6, colors: ['#141210'], quiet: true, fare: true },
  bicycle: { name: 'Bicycle', kind: 'bike', len: 1.9, r: 0.45, max: 8.5, acc: 3.2, brake: 7, hp: 30, wb: 1.1, grip: 9, cam: 5, colors: ['#141414', '#1c2a1c', '#2a1414'], quiet: true },
  tram: { name: 'Calcutta Tram', kind: 'rail', len: 9.7, r: 1.2, max: 8.5, acc: 1.3, hp: 3000, cam: 13, colors: ['#2f5a3a'] },
  tramtrailer: { name: 'Tram Trailer', kind: 'rail', len: 9.7, r: 1.2, max: 8.5, acc: 1.3, hp: 3000, cam: 13, colors: ['#5a3a24'] },
  loco: { name: 'E.I.R. Steam Locomotive', kind: 'rail', len: 12.2, r: 1.45, max: 16, acc: 0.9, hp: 9000, cam: 18, colors: ['#22262a'] },
  tender: { name: 'Tender', kind: 'rail', len: 7.4, r: 1.45, max: 16, acc: 0.9, hp: 9000, cam: 14, colors: ['#151515'] },
  coach: { name: 'Carriage', kind: 'rail', len: 16.4, r: 1.5, max: 16, acc: 0.9, hp: 9000, cam: 16, colors: ['#5a1e16', '#4a2a1a'] },
  nouka: { name: 'Country Boat', kind: 'boat', len: 10, r: 1.1, max: 3.4, acc: 0.8, brake: 0.8, hp: 120, cam: 11, colors: ['#b89a5a', '#a08454', '#8a6a3a'], quiet: true, turn: 0.35 },
  launch: { name: 'Steam Launch', kind: 'boat', len: 11.4, r: 1.45, max: 9.5, acc: 1.8, brake: 1.8, hp: 300, cam: 13, colors: ['#e8e2d0', '#c8b890', '#3a5a6a'], turn: 0.45 },
};

const _v3 = new THREE.Vector3(), _w = {}, _o = {};
const segPt = (px, pz, ax, az, bx, bz, o) => { const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-9, t = clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1); o.x = ax + dx * t; o.z = az + dz * t; return o; };

/** Water surface height at (x, z), or null on land. */
export function waterAt(x, z) {
  const wa = opt(W, 'waterAt'); if (typeof wa === 'function') return wa(x, z);
  if (L.RIVER) for (let i = 1; i < L.RIVER.length; i++) {
    const a = L.RIVER[i - 1], b = L.RIVER[i]; segPt(x, z, a[0], a[1], b[0], b[1], _o);
    const t = Math.hypot(_o.x - a[0], _o.z - a[1]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1), hw = a[2] + (b[2] - a[2]) * t;
    if (Math.hypot(x - _o.x, z - _o.z) < hw - 6 && (Math.abs(x) > 470 || z > 452)) return -0.7;
  }
  if (z > 455) { // today's sea south of the docks, minus the piers
    if (W.PIERS) for (const px of W.PIERS) if (Math.abs(x - px) < 8.5 && z < 521) return null;
    return Math.abs(x) < 1700 && z < 2100 ? -0.7 : null;
  }
  return null;
}

export class Vehicle {
  constructor(type, x, z, heading = 0, o = {}) {
    const S = (this.spec = SPECS[type] || SPECS.sedan);
    this.type = SPECS[type] ? type : 'sedan'; this.kind = S.kind;
    this.color = o.color || pick(S.colors); this.variant = o.variant ?? Math.floor(Math.random() * 6);
    const inst = (this.inst = instantiate(template(this.type, this.color, this.variant)));
    this.model = inst.root; this.body = inst.body; this.pos = this.model.position; this.pos.set(x, 0, z);
    this.wheels = inst.wheels;
    this.heading = heading; this.vx = 0; this.vz = 0; this.fs = 0; this.steer = 0; this.yaw = 0;
    this.hp = o.hp || S.hp; this.maxHp = this.hp; this.minHp = o.minHp || 0;
    this.ai = o.ai || null; this.driver = !!o.ai; this.mission = !!o.mission; this.ambient = !!o.ambient; this.locked = !!o.locked;
    this.target = o.target || null; this.keep = o.keep || 0; this.occupants = o.occupants || 0; this.occKind = o.occKind || 'police'; this.gunner = !!o.gunner; this.gunT = 2;
    this.cruise = this.kind === 'car' ? rand(8, 11.5) : S.max * rand(0.7, 0.9); this.blockT = 0; this.ignoreT = 0; this.stuckT = 0; this.revT = 0; this.revS = 0;
    this.dead = false; this.burnT = -1; this.deadT = 0; this.smokeT = 0; this.hornT = 0;
    this.pitch = 0; this.pitchV = 0; this.roll = 0; this.rollV = 0; this.fsPrev = 0; this.accL = 0; this.travel = 0; this.ph = Math.random() * 6;
    this.skidL = null; this.skidR = null; this.skidding = 0; this.camD = 0; this.laneOff = 0; this.panicT = 0; this.yieldT = 0; this.overT = 0;
    this.hull = []; const n = Math.max(1, Math.ceil((S.len - 2 * S.r) / (1.3 * S.r)) + 1), half = Math.max(0, S.len / 2 - S.r);
    for (let i = 0; i < n; i++) this.hull.push(n === 1 ? 0 : -half + (2 * half * i) / (n - 1));
    this.half = half;
    // riders: live, animated figures (horse, puller, cyclist, coachman, boatmen, tram hangers)
    this.rigs = [];
    for (const r of inst.t.rigs) {
      if (r.chance !== undefined && Math.random() > r.chance) continue;
      const f = r.kind === 'horse' ? makeHorse() : makeRider({ bare: r.kind === 'puller' || r.kind === 'boatman', head: r.kind === 'puller' ? '#efe8d6' : undefined });
      f.root.position.set(r.x, r.y, r.z); f.root.rotation.y = r.ry || 0;
      if (f.pose) f.pose(r.pose, 0);
      inst.hi.add(f.root); this.rigs.push({ f, r, kind: r.kind });
    }
    this.model.rotation.y = heading;
    if (this.kind === 'boat') { const wl = waterAt(x, z); this.pos.y = wl ?? -0.7; }
    G.scene.add(this.model); G.vehicles.push(this);
  }

  // ---- AI ----------------------------------------------------------------------
  /** Follow traffic on a nav edge: (edge, dir) from trafficSpawn / trafficNext. */
  setTraffic(edge, dir = 1) { this.ai = 'traffic'; this.driver = true; this.edge = edge; this.dir = dir; this.next = null; this.stopPlan = Math.random() < 0.3; this.stopT = 0; this.stopDur = rand(0.8, 2.2); }
  /** Join traffic on the nearest lane (used when police give up a chase). */
  nearestTraffic() {
    let best = null, bd = Infinity;
    for (let k = 0; k < 10; k++) {
      const sp = trafficSpawn(this.pos.x, this.pos.z, 0, 60); if (!sp) continue;
      const d = Math.hypot(sp.x - this.pos.x, sp.z - this.pos.z) + Math.abs(angDiff(this.heading, sp.heading)) * 6;
      if (d < bd) { bd = d; best = sp; }
    }
    if (best) this.setTraffic(best.edge, best.dir); else { this.ai = null; this.driver = false; }
  }
  setRoute(pts, speed) { this.ai = 'route'; this.driver = true; this.route = pts; this.ri = 0; this.routeSpeed = speed; this.arrived = false; }

  /** Whatever blocks the lane ahead (vehicle, ped or the player), or null. */
  blockedAhead(extra = 0) {
    if (this.ignoreT > 0) return null;
    const fx = Math.sin(this.heading), fz = Math.cos(this.heading), reach = this.spec.len / 2 + 4 + Math.abs(this.fs) * 0.7 + extra;
    const test = (p, w, far) => { const rx = p.x - this.pos.x, rz = p.z - this.pos.z, f = rx * fx + rz * fz; return f > 0.5 && f < far && Math.abs(rx * fz - rz * fx) < w; };
    for (const v of G.vehicles) if (v !== this && !v.dead && test(v.pos, 1.6 + v.spec.r * 0.5, reach + v.spec.len / 2)) return v;
    for (const p of G.peds) if (!p.dead && !p.riding && test(p.pos, 1.3, reach)) return p;
    return !G.player.vehicle && !G.player.dead && test(G.player.pos, 1.4, reach) ? G.player : null;
  }
  drive(tx, tz, want) {
    const a = angDiff(this.heading, Math.atan2(tx - this.pos.x, tz - this.pos.z));
    if (Math.abs(a) > 0.55) want = Math.min(want, this.kind === 'car' ? 8 : 3);
    return { thr: want <= 0 ? 0 : this.fs < want - 0.5 ? 0.8 : this.fs > want + 1.5 ? -0.6 : 0, steer: clamp(a * 2.4, -1, 1), hb: want <= 0, a };
  }
  think(dt) {
    this.ignoreT -= dt;
    if (this.ai === 'traffic') return this.thinkTraffic(dt);
    if (this.ai === 'boat') return this.thinkBoat(dt);
    if (this.ai === 'route') {
      const p = this.route[this.ri];
      if (!p) { this.ai = null; this.driver = false; this.arrived = true; return { thr: 0, steer: 0, hb: true }; }
      if (Math.hypot(p.x - this.pos.x, p.z - this.pos.z) < (this.kind === 'boat' ? 10 : 7)) { this.ri++; return { thr: 0, steer: 0, hb: false }; }
      let want = this.routeSpeed;
      if (this.blockedAhead()) { want = 0; this.blockT += dt; if (this.blockT > 2.5) { this.ignoreT = 3; this.blockT = 0; this.horn(); } } else this.blockT = 0;
      return this.unstick(this.drive(p.x, p.z, want), want, dt);
    }
    // chase
    const t = this.target || G.player;
    if (t.dead) { this.ai = null; return { thr: 0, steer: 0, hb: true }; }
    const tp = t === G.player ? G.playerPos() : t.pos, d = dist(this.pos, tp);
    const aim = this.kind === 'boat' || (d < 55 && los(this.pos.x, this.pos.z, tp.x, tp.z)) ? tp : navStep(this.pos.x, this.pos.z, tp.x, tp.z);
    let want = this.spec.max;
    if (this.keep && d < this.keep) want = 0;
    if (this.occupants > 0 && t === G.player && !G.cutscene) {
      const foot = !G.player.vehicle;
      if ((foot && d < 17) || (!foot && d < 9 && G.playerSpeed() < 2)) { want = 0; if (Math.abs(this.fs) < 3) this.dismount(); }
    }
    if (this.gunner && d < 40 && !G.cutscene) {
      this.gunT -= dt;
      if (this.gunT <= 0 && los(this.pos.x, this.pos.z, tp.x, tp.z)) {
        this.gunT = rand(0.9, 1.7);
        const hit = Math.random() < 0.3;
        G.fx.tracer(new THREE.Vector3(this.pos.x, 1.4, this.pos.z), new THREE.Vector3(tp.x + (hit ? 0 : rand(-2, 2)), 1, tp.z + (hit ? 0 : rand(-2, 2))));
        G.sfx.shot('revolver', this.pos);
        if (hit) { if (t === G.player && G.player.vehicle) { G.player.vehicle.hp -= 7; if (Math.random() < 0.3) G.player.damage(5, this); } else t.damage(9, this); }
      }
    }
    if (this.type === 'police' && d < 60 && Math.random() < dt * 0.6) this.horn();
    return this.unstick(this.drive(aim.x, aim.z, want), want, dt);
  }
  thinkTraffic(dt) {
    const e = this.edge, dir = this.dir, A = lanePoint(e, dir, 0), len = A.len, hx = Math.sin(A.heading), hz = Math.cos(A.heading);
    const s = (this.pos.x - A.x) * hx + (this.pos.z - A.z) * hz;
    if (!this.next) this.next = trafficNext(e, dir);
    if (s > len - 4) { this.edge = this.next.edge; this.dir = this.next.dir; this.next = null; this.stopPlan = Math.random() < 0.3; this.stopT = 0; return { thr: 0.3, steer: this.steer, hb: false }; }
    const look = 5 + Math.abs(this.fs) * 0.55, toEnd = len - s;
    const tp = s + look <= len ? lanePoint(e, dir, s + look) : lanePoint(this.next.edge, this.next.dir, Math.min(s + look - len, 25));
    // lane offset: keep further left for slow carts, pull over to let the player pass, swing out to overtake
    let off = this.kind === 'car' ? 0 : 1.1;
    if (this.yieldT > 0) { this.yieldT -= dt; off += 1.8; }
    if (this.overT > 0) { this.overT -= dt; off -= (e.w || 12) / 2; }
    this.laneOff += (off - this.laneOff) * (1 - Math.exp(-1.5 * dt));
    const lx = Math.cos(tp.heading), lz = -Math.sin(tp.heading), tx = tp.x + lx * this.laneOff, tz = tp.z + lz * this.laneOff;
    let want = this.cruise;
    const pl = G.player, pp = G.playerPos();
    // panic: gunfire nearby -> floor it, ignore the rules
    if (pl.faceT > 0 && pl.cur && pl.cur !== 'fist' && pl.cur !== 'lathi' && Math.hypot(pp.x - this.pos.x, pp.z - this.pos.z) < 35 && this.panicT <= 0 && this.kind !== 'rail') {
      this.panicT = rand(5, 9); this.horn();
      if (Math.random() < 0.35 && this.kind === 'car' && !this.mission && Math.abs(this.fs) < 6) return this.abandon();
    }
    if (this.panicT > 0) { this.panicT -= dt; want = this.spec.max * 0.9; }
    // junctions: slow, sometimes stop, wait while another vehicle holds the crossing
    const jn = dir > 0 ? e.b : e.a, jk = Math.round(jn.x) * 4096 + Math.round(jn.z), st = dir > 0 ? e.a : e.b;
    if (toEnd < 11 || s < 9) JUNC.set(toEnd < 11 ? jk : Math.round(st.x) * 4096 + Math.round(st.z), { v: this, t: G.clock });
    if (this.panicT <= 0 && toEnd < 24) {
      want = Math.min(want, 4 + toEnd * 0.35);
      const r = JUNC.get(jk), busy = r && r.v !== this && !r.v.dead && G.clock - r.t < 0.4;
      if (toEnd > 6.5 && toEnd < 13) {
        if (busy) want = 0;
        else if (this.stopPlan && this.stopT < this.stopDur) { want = toEnd > 8 ? 2 : 0; if (Math.abs(this.fs) < 0.5) this.stopT += dt; }
      }
    }
    // obstacles: stop, honk, overtake slow carts
    const ob = this.blockedAhead();
    if (ob) {
      want = 0; this.blockT += dt;
      const slow = ob instanceof Vehicle && (ob.kind === 'cart' || ob.kind === 'bike' || (ob.fs < 1.5 && ob.ai === null));
      if (ob === pl) { if (this.blockT > 1 && this.hornT <= -1) this.horn(); }
      else if (slow && this.kind === 'car' && this.blockT > 1.2 && toEnd > 25 && this.overT <= 0 && this.oncomingClear()) { this.overT = 4.5; this.blockT = 0; }
      else if (this.blockT > 1.6 && this.hornT <= -1.5) this.horn();
      if (this.blockT > 7) { this.ignoreT = 2; this.blockT = 0; }
    } else this.blockT = 0;
    // the player coming up fast behind (or honking): pull over
    if (pl.vehicle && pl.vehicle !== this && this.yieldT <= 0) {
      const pv = pl.vehicle, rx = pv.pos.x - this.pos.x, rz = pv.pos.z - this.pos.z, f = rx * Math.sin(this.heading) + rz * Math.cos(this.heading);
      if (f < -2 && f > -16 && Math.abs(rx * Math.cos(this.heading) - rz * Math.sin(this.heading)) < 3 && (G.pressed.KeyH || pv.fs > this.fs + 5)) { this.yieldT = 3; }
    }
    if (this.yieldT > 0) want = Math.min(want, 3);
    return this.unstick(this.drive(tx, tz, Math.min(want, this.spec.max)), want, dt);
  }
  oncomingClear() {
    const fx = Math.sin(this.heading), fz = Math.cos(this.heading), rx0 = -Math.cos(this.heading), rz0 = Math.sin(this.heading);
    for (const v of G.vehicles) {
      if (v === this || v.dead) continue;
      const rx = v.pos.x - this.pos.x, rz = v.pos.z - this.pos.z, f = rx * fx + rz * fz, side = rx * rx0 + rz * rz0;
      if (f > -4 && f < 45 && side > 1.5 && side < 8) return false;
    }
    return true;
  }
  /** Driver jumps out and runs; the vehicle stays where it is. */
  abandon() {
    const lx = Math.cos(this.heading), lz = -Math.sin(this.heading);
    const d = new Ped(this.type === 'police' ? 'police' : 'civ_m', this.pos.x + lx * (this.spec.r + 1.2), this.pos.z + lz * (this.spec.r + 1.2), { mode: 'flee' });
    d.from = { x: G.player.pos.x, z: G.player.pos.z }; d.fleeT = 12;
    this.openDoor(1); this.ai = null; this.driver = false; this.ambient = true;
    return { thr: 0, steer: 0, hb: true };
  }
  thinkBoat(dt) {
    if (!this.goal || Math.hypot(this.goal.x - this.pos.x, this.goal.z - this.pos.z) < 12 || (this.goalT -= dt) < 0) {
      this.goalT = 40;
      for (let k = 0; k < 12; k++) { const a = Math.random() * 6.283, d = rand(40, 140), x = this.pos.x + Math.sin(a) * d, z = this.pos.z + Math.cos(a) * d; if (waterAt(x, z) !== null && waterAt((x + this.pos.x) / 2, (z + this.pos.z) / 2) !== null) { this.goal = { x, z }; break; } }
      if (!this.goal) this.goal = { x: this.pos.x, z: this.pos.z + 20 };
    }
    let want = this.cruise;
    if (this.blockedAhead(6)) want = 0;
    return this.unstick(this.drive(this.goal.x, this.goal.z, want), want, dt);
  }
  unstick(c, want, dt) {
    if (this.revT > 0) { this.revT -= dt; return { thr: -1, steer: this.revS, hb: false }; }
    if (want > 0 && Math.abs(this.fs) < 0.6 && c.thr > 0) { this.stuckT += dt; if (this.stuckT > 1.4) { this.stuckT = 0; this.revT = 1.2; this.revS = c.a > 0 ? -1 : 1; if (this.kind === 'boat') this.goal = null; } } else this.stuckT = 0;
    return c;
  }
  dismount() {
    const lx = Math.cos(this.heading), lz = -Math.sin(this.heading);
    for (let k = 0; k < this.occupants; k++) {
      const s = k % 2 ? -1 : 1, pos = { x: this.pos.x + lx * s * (this.spec.r + 1.2), z: this.pos.z + lz * s * (this.spec.r + 1.2) - (k > 1 ? 1.5 : 0) };
      collide(pos, 0.4);
      const cop = this.occKind === 'police' || this.occKind === 'soldier';
      const p = new Ped(this.occKind, pos.x, pos.z, { mode: 'hostile', mission: this.mission, weapon: this.occWeapon || (cop ? G.copWeapon() : undefined), faction: this.occFaction });
      if (this.onDismount) this.onDismount(p);
    }
    this.openDoor(1); this.openDoor(-1);
    this.occupants = 0; this.ai = null; this.driver = false;
  }
  horn() {
    if (this.hornT > 0) return; this.hornT = 1.5;
    if (this.kind === 'rail' && this.consist) return this.consist.ring();
    if (this.type === 'bicycle' || this.type === 'rickshaw') (G.sfx.bicycleBell || G.sfx.horn).call(G.sfx, this.pos, true);
    else if (this.type === 'launch') (G.sfx.whistle || G.sfx.horn).call(G.sfx, this.pos, false);
    else G.sfx.horn(this.pos, this.type === 'tonga');
  }

  // ---- doors, damage --------------------------------------------------------------
  /** Swing a door open for a moment. side +1 = left (+x), -1 = right (driver). */
  openDoor(side) {
    const d = this.inst.doors.find((q) => q.side === side) || this.inst.doors[0];
    if (d && !d.off) { d.want = 1; d.t = 0.9; }
  }
  /** Visible local head lamps that are still attached. */
  liveHeads() { const t = this.inst.t; if (!this._heads || this._headsDirty) { this._heads = t.head.filter((h) => !this.inst.parts.some((p) => p.off && Math.abs(p.c[0] - h[0]) < 0.05 && Math.abs(p.c[2] + 0.02 - h[2]) < 0.2)); this._headsDirty = false; } return this._heads; }
  /** Dents the panel near world point (cx, cz) and may knock parts off. sev: impact speed. */
  damageAt(cx, cz, sev) {
    if (this.kind === 'rail') return;
    const h = this.heading, c = Math.cos(h), s = Math.sin(h), rx = cx - this.pos.x, rz = cz - this.pos.z;
    const lx = rx * c - rz * s, lz = rx * s + rz * c; // world -> local (inverse yaw)
    // dent: push paint vertices near the contact inwards
    const paint = this.inst.hi.children.find((m) => m.isMesh && m.material === M.paint);
    if (paint && sev > 5) {
      if (!this.ownGeo) { paint.geometry = paint.geometry.clone(); this.ownGeo = true; }
      const P = paint.geometry.attributes.position, C = paint.geometry.attributes.color, rr = 0.45 + sev * 0.025, amt = Math.min(0.22, sev * 0.012);
      const nl = Math.hypot(lx, lz) || 1, nx = -lx / nl, nz = -lz / nl;
      for (let i = 0; i < P.count; i++) {
        const dx = P.getX(i) - lx, dz = P.getZ(i) - lz, dy = P.getY(i) - 0.85, d = Math.sqrt(dx * dx + dz * dz + dy * dy * 0.5);
        if (d > rr) continue;
        const w = (1 - d / rr) ** 2, j = 0.6 + Math.random() * 0.4;
        P.setXYZ(i, P.getX(i) + nx * amt * w * j, P.getY(i) - amt * w * 0.3 * j, P.getZ(i) + nz * amt * w * j);
        if (C) { const k = 1 - 0.35 * w; C.setXYZ(i, C.getX(i) * k, C.getY(i) * k, C.getZ(i) * k); }
      }
      P.needsUpdate = true; if (C) C.needsUpdate = true;
    }
    // parts near the hit take damage and fall off
    for (const p of this.inst.parts) {
      if (p.off) continue;
      const d = Math.hypot(p.c[0] - lx, p.c[2] - lz);
      if (d > 1.6) continue;
      p.dmg += sev * (1.6 - d);
      if (p.dmg > 22 + Math.random() * 10) this.detach(p, sev);
    }
    for (const dr of this.inst.doors) { if (dr.off) continue; const hz = dr.g.position.z, hx = dr.g.position.x; if (Math.hypot(hx - lx, hz - 0.4 - lz) < 1.2) { dr.dmg = (dr.dmg || 0) + sev; if (dr.dmg > 40) this.detach(dr, sev); else if (dr.dmg > 18) dr.hang = 0.25 + Math.random() * 0.3; } }
  }
  detach(p, sev = 8) {
    p.off = true; this._headsDirty = true;
    const o = p.g; o.updateWorldMatrix(true, false);
    const m = o.matrixWorld.clone(); G.scene.add(o); m.decompose(o.position, o.quaternion, o.scale);
    const h = this.heading, out = Math.sign(o.position.x - this.pos.x) || 1;
    addDebris(o, this.vx * 0.6 + rand(-2, 2) + Math.cos(h) * out, rand(2, 4) + sev * 0.08, this.vz * 0.6 + rand(-2, 2));
  }

  // ---- update ---------------------------------------------------------------------------
  update(dt) {
    this.hornT -= dt;
    const S = this.spec, mine = G.player.vehicle === this, I = this.inst;
    this.camD = G.camera.position.distanceTo(this.pos);
    // doors: open when someone gets in or out
    if (mine !== !!this._mine) {
      if (mine) this.openDoor(-1);
      else { const rx = G.player.pos.x - this.pos.x, rz = G.player.pos.z - this.pos.z; this.openDoor(rx * Math.cos(this.heading) - rz * Math.sin(this.heading) >= 0 ? 1 : -1); }
      this._mine = mine;
    }
    for (const d of I.doors) {
      if (d.off) continue;
      if (d.t > 0) { d.t -= dt; if (d.t <= 0) d.want = 0; }
      const tgt = Math.max(d.want, d.hang || 0);
      d.a += (tgt - d.a) * (1 - Math.exp(-(d.want ? 9 : 6) * dt));
      d.g.rotation.y = -d.side * d.a * 1.1;
    }
    if (this.dead) {
      this.deadT += dt;
      if (this.deadT < 14 && Math.random() < 0.5) puff('smoke', this.pos.x + rand(-0.6, 0.6), 1.4, this.pos.z + rand(-0.6, 0.6), 1.3, 0, 1, 0);
      if (this.deadT < 5 && Math.random() < 0.6) puff('fire', this.pos.x + rand(-0.8, 0.8), 1.0, this.pos.z + rand(-0.8, 0.8), 0.9);
      if (this.deadT > 45 && !this.mission) this.remove();
      this.lod(); return;
    }
    if (this.kind === 'rail') { this.visual(dt, { thr: 0, steer: 0, hb: false }, mine); return; }
    let c = { thr: 0, steer: 0, hb: !this.ai };
    if (mine) {
      const k = G.keys;
      c = G.cutscene ? { thr: 0, steer: 0, hb: true } : { thr: clamp((k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + (Math.abs(G.axis.y) > 0.25 ? Math.sign(G.axis.y) : 0), -1, 1), steer: clamp((k.KeyA || k.ArrowLeft ? 1 : 0) - (k.KeyD || k.ArrowRight ? 1 : 0) - G.axis.x * 1.3, -1, 1), hb: !!k.Space };
    } else if (this.ai) c = this.think(dt);
    if (this.kind === 'boat') this.boatPhysics(c, dt, mine); else this.roadPhysics(c, dt, mine);
    // damage: steam, smoke, fire, then the bang
    if (this.hp < S.hp * 0.6 && this.kind === 'car' || this.hp < S.hp * 0.4) {
      this.smokeT -= dt;
      if (this.smokeT <= 0 && this.camD < 160) {
        this.smokeT = this.hp < S.hp * 0.25 ? 0.07 : 0.14;
        const fx = Math.sin(this.heading), fz = Math.cos(this.heading), z = this.kind === 'car' ? S.len * 0.33 : 0;
        const kind = this.hp < S.hp * 0.3 ? 'smoke' : 'steam';
        puff(kind, this.pos.x + fx * z, 1.15, this.pos.z + fz * z, kind === 'smoke' ? 0.9 : 0.5, this.vx * 0.3, 0.8, this.vz * 0.3);
        if (this.hp < S.hp * 0.12 && Math.random() < 0.5) puff('fire', this.pos.x + fx * z, 1.1, this.pos.z + fz * z, 0.6);
      }
    }
    if (this.hp < this.minHp) this.hp = this.minHp;
    if (this.hp <= 0 && this.burnT < 0) { this.burnT = 3.2; this.ai = null; this.driver = false; }
    if (this.burnT >= 0) { this.burnT -= dt; G.fx.fire(this.pos, 1.2); if (this.burnT <= 0) this.destroy(); }
    this.visual(dt, c, mine);
  }
  roadPhysics(c, dt, mine) {
    const S = this.spec, dmgK = this.hp < S.hp * 0.3 ? 0.65 : 1;
    this.steer += (c.steer - this.steer) * (1 - Math.exp(-(mine ? 7 : 9) * dt));
    // yaw from a bicycle model with weight transfer and handbrake oversteer
    const maxSteer = (this.kind === 'car' ? 0.62 : 0.8) / (1 + Math.abs(this.fs) * 0.045);
    let yawT = (this.fs * Math.tan(this.steer * maxSteer)) / (S.wb || 2.6);
    const brakeT = clamp(-this.accL / 14, -0.3, 0.6); // braking loads the front: sharper turn-in
    yawT *= 1 + brakeT * 0.45;
    const hb = c.hb && mine && Math.abs(this.fs) > 4;
    if (hb) yawT *= 1.55;
    this.yaw += (yawT - this.yaw) * (1 - Math.exp(-(hb ? 4 : 11) * dt));
    this.heading += this.yaw * dt;
    const fx = Math.sin(this.heading), fz = Math.cos(this.heading);
    let fs = this.vx * fx + this.vz * fz, ls = this.vx * fz - this.vz * fx;
    if (c.thr > 0) fs += S.acc * c.thr * dt * (fs < 0 ? 2.5 : 1) * dmgK * (1 - 0.45 * clamp(fs / S.max, 0, 1));
    else if (c.thr < 0) fs += (fs > 0.5 ? -(S.brake || 18) : -S.acc * 0.6) * -c.thr * dt;
    else fs -= (fs * 0.12 + Math.sign(fs) * 0.35) * dt;
    if (c.hb) fs *= Math.exp(-(mine ? 1.8 : 4) * dt);
    fs = clamp(fs, -S.max * 0.3, S.max * dmgK);
    const grip = (hb ? 1.1 : S.grip || 7) * (c.thr < 0 && fs > 8 ? 0.75 : 1);
    ls *= Math.exp(-grip * dt);
    this.fs = fs; this.vx = fx * fs + fz * ls; this.vz = fz * fs - fx * ls;
    this.pos.x += this.vx * dt; this.pos.z += this.vz * dt;
    this.accL += ((fs - this.fsPrev) / Math.max(dt, 1e-3) - this.accL) * (1 - Math.exp(-10 * dt)); this.fsPrev = fs;
    // skids: sliding sideways, locking the brakes, or the handbrake
    const slide = Math.abs(ls), locked = c.thr < 0 && fs > 9, spin = mine && c.thr > 0.9 && fs < 5 && S.acc > 10;
    this.skidding = (this.kind === 'car' || this.kind === 'bike') && (slide > 2.4 || locked || (hb && Math.abs(fs) > 5) || spin) ? Math.min(1, slide / 6 + (locked ? 0.5 : 0) + (hb ? 0.5 : 0) + (spin ? 0.6 : 0)) : 0;
    // hull against buildings
    for (const o of this.hull) {
      const p = _w; p.x = this.pos.x + fx * o; p.z = this.pos.z + fz * o; const bx = p.x, bz = p.z;
      if (!collide(p, S.r)) continue;
      const nx = p.x - bx, nz = p.z - bz, nl = Math.hypot(nx, nz) || 1;
      this.pos.x += nx; this.pos.z += nz;
      const vn = (this.vx * nx + this.vz * nz) / nl;
      if (vn < 0) {
        this.vx -= (nx / nl) * vn * 1.3; this.vz -= (nz / nl) * vn * 1.3;
        this.impact(-vn, bx - (nx / nl) * S.r, bz - (nz / nl) * S.r);
        if (-vn > 3 && this.camD < 60) { _v3.set(bx - (nx / nl) * S.r, 0.7, bz - (nz / nl) * S.r); G.fx.spark(_v3); }
      }
    }
    if (this.kind === 'bike' || this.kind === 'cart') { const gy = W.groundY ? W.groundY(this.pos.x, this.pos.z) : 0; this.pos.y += (gy - 0.02 - this.pos.y) * Math.min(1, dt * 10); }
    clampWorld(this.pos, 1.6);
    if (waterAt(this.pos.x, this.pos.z) !== null && this.kind !== 'boat') { // drove off the quay
      this.vx *= 0.9; this.vz *= 0.9; this.pos.y = Math.max(-2.2, this.pos.y - dt * 2);
      if (this.pos.y < -1.6 && !this.dead) { this.hp = 0; this.minHp = 0; }
    }
  }
  boatPhysics(c, dt, mine) {
    const S = this.spec;
    this.steer += (c.steer - this.steer) * (1 - Math.exp(-3 * dt));
    const yawT = this.steer * (S.turn || 0.4) * clamp(0.25 + Math.abs(this.fs) * 0.18, 0, 1.2) * (this.fs < -0.2 ? -1 : 1);
    this.yaw += (yawT - this.yaw) * (1 - Math.exp(-1.6 * dt));
    this.heading += this.yaw * dt;
    const fx = Math.sin(this.heading), fz = Math.cos(this.heading);
    let fs = this.vx * fx + this.vz * fz, ls = this.vx * fz - this.vz * fx;
    if (c.thr > 0) fs += S.acc * c.thr * dt; else if (c.thr < 0) fs -= S.acc * 0.8 * -c.thr * dt;
    fs -= (fs * Math.abs(fs) * 0.012 + fs * 0.06) * dt;
    fs = clamp(fs, -S.max * 0.4, S.max);
    ls *= Math.exp(-(c.hb ? 0.5 : 1.1) * dt); // drift
    this.fs = fs; this.vx = fx * fs + fz * ls; this.vz = fz * fs - fx * ls;
    const nx = this.pos.x + this.vx * dt, nz = this.pos.z + this.vz * dt;
    let ok = waterAt(nx, nz) !== null;
    for (const o of [this.half, -this.half]) if (ok && waterAt(nx + fx * (o + Math.sign(o) * S.r), nz + fz * (o + Math.sign(o) * S.r)) === null) ok = false;
    if (ok) { this.pos.x = nx; this.pos.z = nz; }
    else { const sp = Math.hypot(this.vx, this.vz); this.impact(sp * 1.2, this.pos.x + fx * this.half, this.pos.z + fz * this.half); this.vx *= -0.35; this.vz *= -0.35; this.fs *= -0.35; }
    const wl = waterAt(this.pos.x, this.pos.z) ?? this.pos.y, t = G.clock + this.ph;
    this.pos.y = wl + Math.sin(t * 1.3) * 0.06 + Math.sin(t * 2.1 + 1) * 0.03;
    // wake and bow wave
    this.wakeT = (this.wakeT || 0) - dt;
    const sp = Math.abs(fs);
    if (sp > 0.8 && this.wakeT <= 0 && this.camD < 220) {
      this.wakeT = 0.09;
      const bx = this.pos.x - fx * (S.len / 2), bz = this.pos.z - fz * (S.len / 2), lx = Math.cos(this.heading), lz = -Math.sin(this.heading);
      foamAt(bx, wl + 0.05, bz, 0.9 + sp * 0.12, 4 + sp * 0.3, -fx * sp * 0.3, -fz * sp * 0.3, Math.min(0.55, sp * 0.08));
      for (const sx of [-1, 1]) foamAt(this.pos.x + fx * S.len * 0.42 + lx * sx * 0.6, wl + 0.05, this.pos.z + fz * S.len * 0.42 + lz * sx * 0.6, 0.6, 2.5, lx * sx * sp * 0.35, lz * sx * sp * 0.35, Math.min(0.5, sp * 0.06));
      if (sp > 6 && Math.random() < 0.4) puff('spray', this.pos.x + fx * S.len * 0.45, wl + 0.6, this.pos.z + fz * S.len * 0.45, 0.5, lx * rand(-2, 2), 1.5, lz * rand(-2, 2));
    }
    const fn = this.inst.t.extra.funnel;
    if (fn && this.camD < 260) { this.puffT = (this.puffT || 0) - dt * (0.5 + sp * 0.2); if (this.puffT <= 0) { this.puffT = 0.18; puff('white', this.pos.x + fx * fn[2], this.pos.y + fn[1], this.pos.z + fz * fn[2], 0.8, -this.vx * 0.5, 1.2, -this.vz * 0.5); } }
  }
  /** Suspension, wheels, riders, skid marks, exhaust and LOD. */
  visual(dt, c, mine) {
    const S = this.spec, I = this.inst, near = this.camD < (mine ? 1e9 : 85);
    this.lod();
    if (this.kind !== 'rail' && near) {
      // sprung body: pitch from acceleration, roll from cornering, road shake
      const latA = this.fs * this.yaw;
      const pT = clamp(-this.accL * 0.006, -0.07, 0.07), rT = this.kind === 'bike' ? clamp(-latA * 0.05, -0.45, 0.45) : clamp(latA * 0.0055, -0.06, 0.06);
      const K = S.heavy ? 45 : 70, D = S.heavy ? 7 : 9;
      this.pitchV += (-(this.pitch - pT) * K - this.pitchV * D) * dt; this.pitch += this.pitchV * dt;
      this.rollV += (-(this.roll - rT) * K - this.rollV * D) * dt; this.roll += this.rollV * dt;
      this.travel += Math.abs(this.fs) * dt;
      const sp = Math.min(1, Math.abs(this.fs) / 12), bump = this.kind === 'boat' ? 0 : (Math.sin(this.travel * 1.7) * 0.006 + Math.sin(this.travel * 4.3 + 1) * 0.004) * sp * (S.heavy ? 1.6 : 1);
      if (this.kind === 'boat') { const t = G.clock + this.ph; this.body.rotation.set(Math.sin(t * 0.9) * 0.025 - Math.min(0.06, Math.abs(this.fs) * 0.008), 0, Math.sin(t * 1.1 + 2) * 0.035 + clamp(this.yaw * this.fs * 0.03, -0.08, 0.08)); }
      else { this.body.rotation.x = this.pitch; this.body.rotation.z = this.roll; this.body.position.y = bump - Math.abs(this.pitch) * 0.2; }
    }
    // wheels
    if (this.wheels.length && near) {
      const st = this.steer * 0.55 / (1 + Math.abs(this.fs) * 0.04);
      for (const w of this.wheels) { if (w.off) continue; w.roll.rotation.x += w.sign * (this.fs / w.r) * dt; if (w.isSteer) w.steer.rotation.y = st; }
    }
    if (this.kind === 'rail' && near && this.type === 'loco') this.rods();
    // riders
    if (this.rigs.length && this.camD < 120) {
      this.ph += dt * (this.kind === 'cart' ? Math.abs(this.fs) * (this.type === 'tonga' ? 1.9 : 2.6) : this.kind === 'bike' ? Math.abs(this.fs) / 0.34 / 2.2 : 2.2);
      const manned = this.driver || mine;
      for (const r of this.rigs) {
        const k = r.kind;
        if (k === 'horse') { r.f.step(this.ph, Math.abs(this.fs)); continue; }
        if (k === 'driver' || k === 'puller' || k === 'cyclist' || k === 'helm') r.f.root.visible = manned || !!r.r.always;
        if (r.f.root.visible && r.f.pose) r.f.pose(r.r.pose, k === 'puller' && Math.abs(this.fs) < 0.3 ? 0 : this.ph);
      }
    }
    // skid marks and tyre smoke
    if (this.skidding > 0 && this.camD < 120) {
      const h = this.heading, fx = Math.sin(h), fz = Math.cos(h), lx = Math.cos(h), lz = -Math.sin(h), rz = -(S.wb || 2.6) / 2, tw = this.kind === 'bike' ? 0 : 0.7;
      const pts = this.kind === 'bike' ? [[0, rz]] : [[tw, rz], [-tw, rz]];
      if (!this.marks) this.marks = pts.map(() => null);
      pts.forEach(([x, z], i) => {
        const wx = this.pos.x + lx * x + fx * z, wz = this.pos.z + lz * x + fz * z, prev = this.marks[i];
        if (prev) skid(prev[0], prev[1], wx, wz, this.kind === 'bike' ? 0.06 : 0.19, 0.55 - this.skidding * 0.15);
        this.marks[i] = [wx, wz];
        if (Math.random() < this.skidding * 0.5) puff('tyre', wx, 0.3, wz, 0.5 + this.skidding * 0.4, this.vx * 0.2, 0.3, this.vz * 0.2);
      });
      if (mine && G.sfx.skid) G.sfx.skid(this.skidding);
    } else this.marks = null;
    // exhaust when pulling away
    if (this.kind === 'car' && near && c.thr > 0.5 && this.fs < 8 && Math.random() < 0.25) {
      const fx = Math.sin(this.heading), fz = Math.cos(this.heading);
      puff('exhaust', this.pos.x - fx * S.len * 0.5 - Math.cos(this.heading) * 0.4, 0.32, this.pos.z - fz * S.len * 0.5 + Math.sin(this.heading) * 0.4, 0.35, -fx, 0.2, -fz);
    }
  }
  /** Coupling rods of the locomotive follow the crank pins. */
  rods() {
    const ex = this.inst.t.extra.rods; if (!ex) return;
    if (!this.rodG) {
      this.rodG = [-1, 1].map((sx) => { const g = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, ex.zs[0] - ex.zs[2] + 0.3), M.steel); g.position.x = sx * 0.88; this.inst.hi.add(g); return g; });
      this.rodA = 0;
    }
    const w = this.wheels[0]; if (!w) return;
    const a = w.roll.rotation.x;
    this.rodG.forEach((g, i) => { const o = a + (i ? Math.PI / 2 : 0); g.position.y = ex.r + Math.cos(o) * ex.crank; g.position.z = (ex.zs[0] + ex.zs[2]) / 2 + Math.sin(o) * ex.crank; });
  }
  lod() {
    const I = this.inst, far = this.camD > (G.quality >= 2 ? 110 : 80) && G.player.vehicle !== this;
    if (far === this._far) return;
    this._far = far; I.hi.visible = !far; I.lo.visible = far;
    for (const w of this.wheels) if (!w.body) w.steer.visible = !far && !w.off;
  }
  impact(v, cx, cz) {
    if (v < 4) return;
    this.hp -= (v - 4) * (this.kind === 'rail' ? 0 : 2.2);
    G.sfx.crash(this.pos, v);
    if (cx !== undefined && v > 5) this.damageAt(cx, cz, v);
    if (G.player.vehicle === this) { G.cam.shake = Math.min(0.6, v * 0.03); if (v > 15) G.player.damage((v - 15) * 1.5, null); }
    else if (this.ai === 'traffic' && v > 6) { this.horn(); if (Math.random() < 0.4) this.panicT = rand(3, 6); }
  }
  destroy() {
    if (this.dead) return;
    this.dead = true; this.ai = null; this.vx = this.vz = this.fs = 0;
    this.inst.root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.material = BURNT; });
    for (const r of this.rigs) r.f.root.visible = false;
    for (const p of this.inst.parts) if (!p.off && Math.random() < 0.5) this.detach(p, 14);
    for (const d of this.inst.doors) if (!d.off && Math.random() < 0.4) this.detach(d, 14);
    if (G.player.vehicle === this) { G.exitVehicle(true); G.player.damage(70, null); }
    G.explode(this.pos, 7, 120, false);
  }
  remove() {
    G.scene.remove(this.model);
    const i = G.vehicles.indexOf(this); if (i >= 0) G.vehicles.splice(i, 1);
    if (this.consist && !this.consist.dead) this.consist.kill();
  }
  /** Closest point of this vehicle's hull axis to (x, z) (into out). */
  axisPoint(x, z, out) { const fx = Math.sin(this.heading) * this.half, fz = Math.cos(this.heading) * this.half; return segPt(x, z, this.pos.x - fx, this.pos.z - fz, this.pos.x + fx, this.pos.z + fz, out); }
}

/**
 * Lane-following waypoints (keeps left). Accepts PLACES names, {x, z} points, or legacy
 * [i, j] grid nodes; points are joined along the road network with navStep.
 */
export function laneRoute(list) {
  const legacy = list.length && Array.isArray(list[0]) && list.every((n) => Array.isArray(n) && Number.isInteger(n[0]) && Number.isInteger(n[1]) && Math.abs(n[0]) <= 20);
  let nodes;
  if (legacy && W.X) nodes = list.map(([i, j]) => ({ x: W.X(i), z: W.Z(j) }));
  else {
    const pts = list.map((p) => (typeof p === 'string' ? PLACES[p] : Array.isArray(p) ? { x: p[0], z: p[1] } : p)).filter(Boolean);
    nodes = pts.length ? [pts[0]] : [];
    for (let k = 1; k < pts.length; k++) {
      let cur = nodes[nodes.length - 1];
      for (let n = 0; n < 60; n++) {
        const q = navStep(cur.x, cur.z, pts[k].x, pts[k].z);
        if (!q || Math.hypot(q.x - cur.x, q.z - cur.z) < 0.5) break;
        nodes.push({ x: q.x, z: q.z }); cur = q;
        if (Math.hypot(q.x - pts[k].x, q.z - pts[k].z) < 2) break;
      }
      const last = nodes[nodes.length - 1];
      if (Math.hypot(last.x - pts[k].x, last.z - pts[k].z) > 2) nodes.push({ x: pts[k].x, z: pts[k].z });
    }
  }
  const out = [];
  for (let k = 0; k < nodes.length - 1; k++) {
    const a = nodes[k], b = nodes[k + 1], len = Math.hypot(b.x - a.x, b.z - a.z);
    if (len < 1) continue;
    const dx = (b.x - a.x) / len, dz = (b.z - a.z) / len, cut = Math.min(11, len * 0.3);
    out.push({ x: a.x + dx * cut + dz * 3, z: a.z + dz * cut - dx * 3 }, { x: b.x - dx * cut + dz * 3, z: b.z - dz * cut - dx * 3 });
  }
  return out;
}

// ---- world update -----------------------------------------------------------------
const JUNC = new Map();
/** Switches: ambient false stops ambient traffic and boats (test scenes, cutscenes). */
export const vcfg = { ambient: true };
let spawnT = 0, jclean = 0, railT = 3, boatT = 2, trainT = 40;
const MIX = {
  busy: [['rickshaw', 16], ['bicycle', 14], ['tonga', 12], ['sedan', 16], ['taxi', 12], ['lorry', 12], ['police', 3], ['roadster', 2]],
  posh: [['sedan', 24], ['taxi', 16], ['roadster', 9], ['limo', 5], ['tonga', 10], ['rickshaw', 8], ['bicycle', 8], ['police', 5], ['lorry', 4]],
  docks: [['lorry', 34], ['sedan', 10], ['taxi', 8], ['rickshaw', 10], ['bicycle', 12], ['tonga', 8], ['armylorry', 4], ['police', 3]],
  army: [['armylorry', 30], ['sedan', 16], ['roadster', 8], ['taxi', 10], ['bicycle', 10], ['tonga', 8], ['police', 5]],
  rural: [['tonga', 26], ['bicycle', 28], ['lorry', 16], ['rickshaw', 8], ['sedan', 6]],
};
const ZMIX = { burrabazar: 'busy', kumartuli: 'busy', college_st: 'busy', sealdah: 'busy', kalighat: 'busy', tiretta: 'busy', howrah: 'docks', kidderpore: 'docks', river: 'docks', chowringhee: 'posh', park_st: 'posh', dalhousie: 'posh', maidan: 'army', village: 'rural', sundarbans: 'rural', outskirts: 'busy' };
function ambientType(x, z) {
  const mix = MIX[ZMIX[L.zoneAt ? L.zoneAt(x, z) : 'outskirts'] || 'busy'];
  let t = 0; for (const [, w] of mix) t += w;
  let r = Math.random() * t; for (const [ty, w] of mix) if ((r -= w) <= 0) return ty;
  return 'sedan';
}

export function updateVehicles(dt) {
  const V = G.vehicles;
  for (const c of CONSISTS.slice()) c.update(dt);
  for (let i = V.length - 1; i >= 0; i--) if (V[i]) V[i].update(dt);
  collideVehicles();
  collidePeople();
  if ((jclean += dt) > 5) { jclean = 0; for (const [k, r] of JUNC) if (G.clock - r.t > 2) JUNC.delete(k); }
  if (!G.started) return;
  maintainRail(dt);
  if (!vcfg.ambient) return;
  // ambient traffic
  spawnT -= dt; if (spawnT > 0) return; spawnT = 0.4;
  const pl = G.player, pp = G.playerPos();
  let n = 0, nb = 0;
  for (let i = V.length - 1; i >= 0; i--) {
    const v = V[i]; if (!v.ambient || pl.vehicle === v || v.kind === 'rail') continue;
    const d = dist(v.pos, pp);
    if ((d > 210 && pl.lastVehicle !== v) || d > 420) { v.remove(); continue; }
    if (!v.dead) { if (v.kind === 'boat') nb++; else n++; }
  }
  for (let k = n < 8 ? 4 : 1; k > 0 && n < 15; k--) if (spawnTraffic(pp)) n++;
  if ((boatT -= 0.4) < 0) { boatT = 3; if (nb < 4) spawnBoat(pp); }
}
function spawnTraffic(pp) {
  const sp = trafficSpawn(pp.x, pp.z, 75, 190);
  if (!sp) return false;
  for (const v of G.vehicles) if (Math.hypot(v.pos.x - sp.x, v.pos.z - sp.z) < 14) return false;
  const type = ambientType(sp.x, sp.z), car = SPECS[type].kind === 'car';
  const parked = car && Math.random() < 0.2;
  let x = sp.x, z = sp.z;
  const lx = Math.cos(sp.heading), lz = -Math.sin(sp.heading), w = (sp.edge && sp.edge.w) || 12;
  if (parked) { x += lx * (w / 4 - 1.3); z += lz * (w / 4 - 1.3); } else if (!car) { x += lx * 1.1; z += lz * 1.1; }
  if (W.blocked && W.blocked(x, z)) return false;
  const v = new Vehicle(parked && type === 'police' ? 'sedan' : type, x, z, sp.heading, { ambient: true });
  if (!parked) { v.setTraffic(sp.edge, sp.dir); const s = Math.min(v.cruise, 7); v.vx = Math.sin(sp.heading) * s; v.vz = Math.cos(sp.heading) * s; v.fs = s; }
  return true;
}
function spawnBoat(pp) {
  for (let k = 0; k < 8; k++) {
    const a = Math.random() * 6.283, d = rand(70, 200), x = pp.x + Math.sin(a) * d, z = pp.z + Math.cos(a) * d;
    if (waterAt(x, z) === null || waterAt(x + 8, z) === null || waterAt(x - 8, z) === null || waterAt(x, z + 8) === null) continue;
    if (G.vehicles.some((v) => Math.hypot(v.pos.x - x, v.pos.z - z) < 25)) continue;
    const v = new Vehicle(Math.random() < 0.72 ? 'nouka' : 'launch', x, z, Math.random() * 6.283, { ambient: true });
    v.ai = 'boat'; v.driver = true; v.cruise = v.spec.max * rand(0.45, 0.75);
    return true;
  }
  return false;
}

// trams and the train
let lines = null, rails = null;
export const railState = { tramsPerLine: 2, trainEvery: 150 };
export function tramLinesNow() { return lines || (lines = tramLines()); }
export function railLinesNow() { return rails || (rails = railLines()); }
/** Spawns a two-car tram on a line at arc length s (default: random away from the player). */
export function spawnTram(line, s, o = {}) {
  const cars = [new Vehicle('tram', 0, 0, 0, { locked: false, ...o }), new Vehicle('tramtrailer', 0, 0, 0, { locked: true, ...o })];
  return new Consist(line, cars, { kind: 'tram', s: s ?? 20 + Math.random() * Math.max(1, line.len - 40), dir: Math.random() < 0.5 ? 1 : -1, max: SPECS.tram.max * rand(0.8, 1), ...o });
}
/** The Howrah steam train: loco, tender and n coaches; endMode 'remove' runs it off the line. */
export function spawnTrain(line, o = {}) {
  const cars = [new Vehicle('loco', 0, 0, 0, { locked: o.locked ?? false }), new Vehicle('tender', 0, 0, 0, { locked: true })];
  for (let i = 0; i < (o.coaches ?? 4); i++) cars.push(new Vehicle('coach', 0, 0, 0, { locked: true, color: i % 3 === 2 ? '#4a2a1a' : '#5a1e16' }));
  const c = new Consist(line, cars, { kind: 'train', max: o.max ?? 13, stopEvery: 0, gap: 0.9, ...o });
  c.speed = o.speed ?? c.max * 0.6;
  return c;
}
function maintainRail(dt) {
  railT -= dt; if (railT > 0) return; railT = 4;
  const pp = G.playerPos();
  for (const line of tramLinesNow()) {
    const have = CONSISTS.filter((c) => c.line === line && c.kind === 'tram').length;
    if (have < railState.tramsPerLine) {
      const near = line.nearest(pp.x, pp.z);
      let s = rand(line.len * 0.1, line.len * 0.9);
      if (Math.abs(s - near.s) < 70) s = (s + line.len / 2) % line.len;
      s = clamp(s, 30, line.len - 30);
      if (!CONSISTS.some((c) => c.line === line && Math.abs(c.s - s) < 50)) spawnTram(line, s);
    }
  }
  trainT -= 4;
  if (trainT <= 0 && !CONSISTS.some((c) => c.kind === 'train')) {
    trainT = railState.trainEvery;
    const line = railLinesNow()[0];
    if (line && line.nearest(pp.x, pp.z).d < 350) spawnTrain(line, { s: 30, dir: 1, endMode: 'remove' });
  }
}

// ---- collisions ----------------------------------------------------------------
const _a = {}, _b = {};
/** Closest points between two segments (2D), returns squared distance; fills _a and _b. */
function segSeg(p1x, p1z, q1x, q1z, p2x, p2z, q2x, q2z) {
  const d1x = q1x - p1x, d1z = q1z - p1z, d2x = q2x - p2x, d2z = q2z - p2z, rx = p1x - p2x, rz = p1z - p2z;
  const a = d1x * d1x + d1z * d1z, e = d2x * d2x + d2z * d2z, f = d2x * rx + d2z * rz;
  let s, t;
  if (a < 1e-9 && e < 1e-9) { s = t = 0; }
  else if (a < 1e-9) { s = 0; t = clamp(f / e, 0, 1); }
  else {
    const c = d1x * rx + d1z * rz;
    if (e < 1e-9) { t = 0; s = clamp(-c / a, 0, 1); }
    else { const b = d1x * d2x + d1z * d2z, den = a * e - b * b; s = den > 1e-9 ? clamp((b * f - c * e) / den, 0, 1) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); } }
  }
  _a.x = p1x + d1x * s; _a.z = p1z + d1z * s; _b.x = p2x + d2x * t; _b.z = p2z + d2z * t;
  return (_a.x - _b.x) ** 2 + (_a.z - _b.z) ** 2;
}
function collideVehicles() {
  const V = G.vehicles;
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
    const a = V[i], b = V[j];
    if (a.consist && a.consist === b.consist) continue;
    if ((a.kind === 'boat') !== (b.kind === 'boat')) continue;
    const reach = a.half + b.half + a.spec.r + b.spec.r;
    if (Math.abs(b.pos.x - a.pos.x) > reach || Math.abs(b.pos.z - a.pos.z) > reach) continue;
    const ax = Math.sin(a.heading) * a.half, az = Math.cos(a.heading) * a.half, bx = Math.sin(b.heading) * b.half, bz = Math.cos(b.heading) * b.half;
    const rr = a.spec.r + b.spec.r, d2 = segSeg(a.pos.x - ax, a.pos.z - az, a.pos.x + ax, a.pos.z + az, b.pos.x - bx, b.pos.z - bz, b.pos.x + bx, b.pos.z + bz);
    if (d2 >= rr * rr) continue;
    let d = Math.sqrt(d2), nx, nz;
    if (d < 1e-4) { nx = b.pos.x - a.pos.x; nz = b.pos.z - a.pos.z; d = Math.hypot(nx, nz) || 1; nx /= d; nz /= d; d = 0; } else { nx = (_b.x - _a.x) / d; nz = (_b.z - _a.z) / d; }
    const push = rr - d, cx = (_a.x + _b.x) / 2, cz = (_a.z + _b.z) / 2;
    const mass = (v) => (v.kind === 'rail' ? 1e6 : v.dead ? 4 : v.spec.r * v.spec.r * v.spec.len * (v.spec.heavy ? 1.6 : 1));
    const ma = mass(a), mb = mass(b), ka = mb / (ma + mb), kb = ma / (ma + mb);
    if (a.kind !== 'rail') { a.pos.x -= nx * push * ka; a.pos.z -= nz * push * ka; }
    if (b.kind !== 'rail') { b.pos.x += nx * push * kb; b.pos.z += nz * push * kb; }
    const rv = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
    if (rv > 0) {
      if (a.kind !== 'rail') { a.vx -= nx * rv * ka * 1.2; a.vz -= nz * rv * ka * 1.2; }
      if (b.kind !== 'rail') { b.vx += nx * rv * kb * 1.2; b.vz += nz * rv * kb * 1.2; }
      if (!a.dead) a.impact(rv * 0.8 * (b.kind === 'rail' ? 1.5 : 1), cx, cz); if (!b.dead) b.impact(rv * 0.8 * (a.kind === 'rail' ? 1.5 : 1), cx, cz);
      if (rv > 5 && !G.cutscene) for (const [u, w] of [[a, b], [b, a]]) if (G.player.vehicle === u && w.type === 'police' && !w.mission && w.ai === 'traffic') G.crime(2);
    }
  }
}
function collidePeople() {
  const V = G.vehicles, pl = G.player;
  for (const v of V) {
    const sp = Math.hypot(v.vx, v.vz);
    if (v.dead && sp < 0.1) continue;
    const r = v.spec.r + 0.35, mine = pl.vehicle === v, reach = v.half + r;
    for (const p of G.peds) {
      if (p.dead || p.riding) continue;
      if (Math.abs(p.pos.x - v.pos.x) > reach || Math.abs(p.pos.z - v.pos.z) > reach) continue;
      if (v.kind === 'boat' && waterAt(p.pos.x, p.pos.z) === null) continue;
      v.axisPoint(p.pos.x, p.pos.z, _o);
      const dx = p.pos.x - _o.x, dz = p.pos.z - _o.z, d = Math.hypot(dx, dz);
      if (d >= r || d < 1e-4) continue;
      p.pos.x = _o.x + (dx / d) * r; p.pos.z = _o.z + (dz / d) * r;
      if (sp > 4.5 && (v.vx * dx + v.vz * dz) > 0) { p.damage(sp * 7, mine ? pl : null); G.sfx.punch(p.pos); }
    }
    if (!pl.vehicle && !pl.dead && Math.abs(pl.pos.x - v.pos.x) < reach && Math.abs(pl.pos.z - v.pos.z) < reach) {
      v.axisPoint(pl.pos.x, pl.pos.z, _o);
      const dx = pl.pos.x - _o.x, dz = pl.pos.z - _o.z, d = Math.hypot(dx, dz);
      if (d < r && d > 1e-4 && !(v.kind === 'boat' && waterAt(pl.pos.x, pl.pos.z) === null)) { pl.pos.x = _o.x + (dx / d) * r; pl.pos.z = _o.z + (dz / d) * r; if (sp > 6 && (v.vx * dx + v.vz * dz) > 0) pl.damage(sp * 2.2, v); }
    }
  }
}
/** The vehicle whose hull is within r of pos (nearest first), or null. */
export function nearestVehicle(pos, r) {
  let best = null, bd = r;
  for (const v of G.vehicles) {
    if (v.dead) continue;
    v.axisPoint(pos.x, pos.z, _o);
    const d = Math.hypot(pos.x - _o.x, pos.z - _o.z) - v.spec.r;
    if (d < bd) { bd = d; best = v; }
  }
  if (best && best.consist && best.locked) { const lead = best.consist.lead; if (!lead.locked) return lead; } // board a tram anywhere: you drive the motor car
  return best;
}
