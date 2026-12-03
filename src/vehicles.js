import * as THREE from 'three';
import { G } from './state.js';
import { Geo, SHAPES, mat, rand, pick, clamp, dist, angDiff } from './util.js';
import { X, Z, HALF, CELL, N, collide, los, clampWorld, roadStep, districtAt } from './world.js';
import { Ped } from './actors.js';

const { cyl, sph } = SHAPES;
const VMAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const WHEEL = new THREE.CylinderGeometry(1, 1, 1, 12).rotateZ(Math.PI / 2);
const BURNT = mat('#1b1815');

export const SPECS = {
  sedan: { name: 'Hindustan Saloon', len: 4.2, r: 1.2, max: 27, acc: 9, hp: 100, wr: 0.38, wx: 0.8, wz: [1.3, -1.3], cam: 7.5, colors: ['#1b1b1f', '#4a1c1c', '#1c2c4a', '#1f3d2c', '#d8cfb4', '#5a5448'] },
  roadster: { name: 'Bentley Roadster', len: 4.2, r: 1.2, max: 37, acc: 14, hp: 90, wr: 0.38, wx: 0.8, wz: [1.35, -1.3], cam: 7.5, colors: ['#8c1c1c', '#1f3d2c', '#e3d9b8', '#1c2c4a'] },
  lorry: { name: 'Bedford Lorry', len: 6.4, r: 1.5, max: 19, acc: 5.5, hp: 190, wr: 0.5, wx: 1.0, wz: [2.3, -1.9], cam: 10.5, colors: ['#5a4a3a', '#3a4a3a', '#6b3a2a', '#4a4a52'] },
  armylorry: { name: 'Army Lorry', len: 6.4, r: 1.5, max: 21, acc: 6.5, hp: 260, wr: 0.5, wx: 1.0, wz: [2.3, -1.9], cam: 10.5, colors: ['#5b6140'] },
  police: { name: 'Police Car', len: 4.2, r: 1.2, max: 31, acc: 12, hp: 150, wr: 0.38, wx: 0.8, wz: [1.3, -1.3], cam: 7.5, colors: ['#1c2740'] },
  van: { name: 'Black Maria', len: 5.4, r: 1.4, max: 23, acc: 7, hp: 320, wr: 0.45, wx: 0.95, wz: [1.8, -1.6], cam: 9.5, colors: ['#17171a'] },
  limo: { name: 'Rolls Limousine', len: 5.2, r: 1.25, max: 31, acc: 11, hp: 400, wr: 0.4, wx: 0.82, wz: [1.65, -1.6], cam: 8.5, colors: ['#111114'] },
  tonga: { name: 'Tonga', len: 4.6, r: 1.1, max: 7.5, acc: 4, hp: 60, wr: 0.65, wx: 0.85, wz: [-0.5], cam: 7.5, colors: ['#8c3d2e', '#2f6d8c', '#3f7a4b', '#d59a2a'] },
};

function saloon(g, c, L, top) {
  const k = '#17171a', z = (v) => v * L;
  g.box(0, 0.72, 0, 1.6, 0.5, z(3.9), c); g.box(0, 0.99, z(1.25), 1.12, 0.42, z(1.45), c);
  if (top) { g.box(0, 1.28, z(-0.45), 1.5, 0.66, z(1.9), c); g.box(0, 1.33, z(-0.45), 1.53, 0.34, z(1.55), '#20282e'); g.box(0, 1.33, z(-0.45), 1.3, 0.34, z(1.93), '#20282e'); g.box(0, 1.63, z(-0.45), 1.52, 0.07, z(1.94), top); }
  for (const sx of [-1, 1]) { for (const sz of [1.3, -1.3]) g.box(sx * 0.83, 0.66, z(sz), 0.32, 0.26, 1.05, k); g.box(sx * 0.86, 0.43, 0, 0.24, 0.06, z(1.5), k); g.shape(sph, sx * 0.52, 0.98, z(1.99), '#f3e7b8', 0, 0.13, 0.13, 0.1); }
  g.box(0, 0.95, z(1.98), 0.66, 0.5, 0.06, '#b9b9b4'); g.box(0, 0.5, z(2.04), 1.62, 0.08, 0.08, '#b9b9b4'); g.box(0, 0.5, z(-2.02), 1.62, 0.08, 0.08, '#b9b9b4');
  g.shape(cyl, 0, 0.95, z(-2.0), k, 0, 0.36, 0.2, 0.36, 1.5708);
}
function truck(g, c, tilt) {
  const wood = '#7a5c3a';
  g.box(0, 1.35, 1.55, 2.0, 1.5, 1.4, c); g.box(0, 1.6, 2.0, 1.7, 0.55, 0.55, '#20282e'); g.box(0, 1.05, 2.75, 1.4, 0.85, 1.0, c);
  g.box(0, 1.0, 3.27, 0.9, 0.7, 0.06, '#b9b9b4'); g.box(0, 0.6, 3.3, 2.0, 0.1, 0.1, '#2a2a2a');
  for (const sx of [-1, 1]) { g.shape(sph, sx * 0.62, 1.1, 3.27, '#f3e7b8', 0, 0.14, 0.14, 0.1); g.box(sx * 1.0, 0.85, 2.3, 0.36, 0.2, 1.3, '#17171a'); g.box(sx * 1.08, 1.3, -1.15, 0.07, 0.75, 4.1, wood); }
  g.box(0, 0.9, -1.15, 2.2, 0.16, 4.1, wood); g.box(0, 1.3, -3.18, 2.2, 0.75, 0.07, wood); g.box(0, 1.3, 0.88, 2.2, 0.75, 0.07, wood);
  if (tilt) g.box(0, 2.0, -1.15, 2.14, 1.2, 4.0, tilt); else { g.box(-0.4, 1.4, -0.5, 1.1, 0.85, 1.1, '#9b7a4e'); g.box(0.45, 1.3, -1.9, 1.0, 0.65, 1.2, '#8a6a42'); }
}
const BUILD = {
  sedan: (g, c) => saloon(g, c, 1, c),
  police: (g, c) => { saloon(g, c, 1, '#e8e4d8'); g.shape(sph, 0, 1.76, -0.2, '#d9a441', 0, 0.16, 0.16, 0.16); },
  limo: (g, c) => saloon(g, c, 1.25, c),
  roadster: (g, c) => { saloon(g, c, 1, null); g.box(0, 1.2, 0.5, 1.3, 0.36, 0.05, '#20282e'); g.box(0, 0.98, -0.5, 1.4, 0.16, 1.5, '#5a3a22'); g.box(0, 1.12, -1.15, 1.4, 0.3, 0.2, '#5a3a22'); g.box(0, 1.0, -1.6, 1.3, 0.22, 0.7, c); },
  lorry: (g, c) => truck(g, c, Math.random() < 0.4 ? '#8b8468' : null),
  armylorry: (g, c) => truck(g, c, '#6a6f4a'),
  van: (g, c) => { g.box(0, 1.45, -0.6, 2.0, 1.9, 3.4, c); g.box(0, 1.3, 1.75, 1.9, 1.5, 1.3, c); g.box(0, 1.55, 2.41, 1.6, 0.5, 0.05, '#20282e'); g.box(0, 1.0, 2.9, 1.3, 0.8, 1.0, c); g.box(0, 0.95, 3.42, 0.8, 0.6, 0.06, '#b9b9b4'); for (const sx of [-1, 1]) { g.shape(sph, sx * 0.55, 1.05, 3.4, '#f3e7b8', 0, 0.13, 0.13, 0.1); g.box(sx * 1.01, 1.9, -0.6, 0.03, 0.4, 0.9, '#3a3f44'); } g.shape(sph, 0, 2.5, 1.4, '#d9a441', 0, 0.17, 0.17, 0.17); },
  tonga: (g, c) => {
    const w = '#6b4a2e', h = pick(['#5a3a22', '#2a2420', '#8a6a4a', '#d8cfc0']);
    g.box(0, 1.0, -0.5, 1.4, 0.12, 1.7, w); g.box(0, 1.35, -1.3, 1.4, 0.6, 0.1, w); g.box(0, 1.2, -0.5, 1.2, 0.2, 0.8, '#8c1c1c'); g.box(0, 2.3, -0.5, 1.6, 0.08, 1.9, c);
    for (const sx of [-1, 1]) { for (const sz of [0.3, -1.3]) g.box(sx * 0.68, 1.7, sz, 0.05, 1.2, 0.05, w); g.box(sx * 0.5, 1.0, 1.4, 0.06, 0.06, 2.4, w); }
    g.box(0, 1.25, 2.3, 0.5, 0.6, 1.5, h); g.box(0, 1.75, 3.1, 0.3, 0.75, 0.35, h, 0, 0.5); g.box(0, 2.05, 3.45, 0.26, 0.3, 0.6, h);
    for (const sx of [-1, 1]) for (const sz of [1.75, 2.85]) g.box(sx * 0.17, 0.5, sz, 0.13, 1.0, 0.14, h);
    g.box(0, 1.2, 1.5, 0.08, 0.5, 0.08, '#15110e', 0, -0.5);
  },
};
const geoCache = new Map();
function bodyGeo(type, color) {
  const k = type + color + (type === 'lorry' ? Math.random() < 0.5 : '');
  let g = geoCache.get(k);
  if (!g) { const b = new Geo(); BUILD[type](b, color); g = b.geometry(); geoCache.set(k, g); }
  return g;
}

export class Vehicle {
  constructor(type, x, z, heading = 0, o = {}) {
    const S = (this.spec = SPECS[type]);
    this.type = type; this.color = o.color || pick(S.colors);
    this.model = new THREE.Group(); this.pos = this.model.position; this.pos.set(x, 0, z);
    this.body = new THREE.Mesh(bodyGeo(type, this.color), VMAT); this.body.castShadow = true; this.model.add(this.body);
    this.wheels = [];
    for (const wz of S.wz) for (const sx of [-1, 1]) {
      const w = new THREE.Mesh(WHEEL, mat('#141414')); w.scale.set(type === 'tonga' ? 0.08 : 0.22, S.wr, S.wr); w.position.set(sx * S.wx, S.wr, wz); w.castShadow = true;
      this.model.add(w); this.wheels.push(w);
    }
    this.heading = heading; this.vx = 0; this.vz = 0; this.fs = 0; this.steer = 0;
    this.hp = o.hp || S.hp; this.maxHp = this.hp; this.minHp = o.minHp || 0;
    this.ai = o.ai || null; this.driver = !!o.ai; this.mission = !!o.mission; this.ambient = !!o.ambient; this.locked = !!o.locked;
    this.target = o.target || null; this.keep = o.keep || 0; this.occupants = o.occupants || 0; this.occKind = o.occKind || 'police'; this.gunner = !!o.gunner; this.gunT = 2;
    this.cruise = rand(8, 11); this.blockT = 0; this.ignoreT = 0; this.stuckT = 0; this.revT = 0; this.revS = 0;
    this.dead = false; this.burnT = -1; this.deadT = 0; this.smokeT = 0; this.hornT = 0;
    this.model.rotation.y = heading;
    G.scene.add(this.model); G.vehicles.push(this);
  }

  setTraffic(a, b) { this.ai = 'traffic'; this.driver = true; this.na = a; this.nb = b; }
  nearestTraffic() {
    const i = clamp(Math.round((this.pos.x + HALF) / CELL), 0, N), j = clamp(Math.round((this.pos.z + HALF) / CELL), 0, N);
    this.setTraffic({ i, j }, { i, j }); this.pickNext();
  }
  pickNext() {
    const A = this.na, B = this.nb;
    const c = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([di, dj]) => ({ i: B.i + di, j: B.j + dj }))
      .filter((n) => n.i >= 0 && n.i <= N && n.j >= 0 && n.j <= N && !(n.i === A.i && n.j === A.j));
    const straight = c.find((n) => n.i - B.i === B.i - A.i && n.j - B.j === B.j - A.j);
    this.na = B; this.nb = straight && Math.random() < 0.5 ? straight : pick(c);
  }
  setRoute(pts, speed) { this.ai = 'route'; this.driver = true; this.route = pts; this.ri = 0; this.routeSpeed = speed; this.arrived = false; }

  blockedAhead() {
    if (this.ignoreT > 0) return false;
    const fx = Math.sin(this.heading), fz = Math.cos(this.heading), reach = 6.5 + Math.abs(this.fs) * 0.7;
    const test = (p, w, far) => { const rx = p.x - this.pos.x, rz = p.z - this.pos.z, f = rx * fx + rz * fz; return f > 0.5 && f < far && Math.abs(rx * fz - rz * fx) < w; };
    for (const v of G.vehicles) if (v !== this && !v.dead && test(v.pos, 2.0, reach + 2)) return true;
    for (const p of G.peds) if (!p.dead && !p.riding && test(p.pos, 1.3, reach)) return true;
    return !G.player.vehicle && test(G.player.pos, 1.4, reach);
  }
  drive(tx, tz, want) {
    const a = angDiff(this.heading, Math.atan2(tx - this.pos.x, tz - this.pos.z));
    if (Math.abs(a) > 0.55) want = Math.min(want, 8);
    return { thr: want <= 0 ? 0 : this.fs < want - 0.5 ? 0.8 : this.fs > want + 1.5 ? -0.6 : 0, steer: clamp(a * 2.4, -1, 1), hb: want <= 0, a };
  }
  think(dt) {
    this.ignoreT -= dt;
    if (this.ai === 'traffic') {
      const A = this.na, B = this.nb, ax = X(A.i), az = Z(A.j), dx = Math.sign(X(B.i) - ax), dz = Math.sign(Z(B.j) - az);
      const s = (this.pos.x - ax) * dx + (this.pos.z - az) * dz;
      if (s > CELL - 9 || (!dx && !dz)) { this.pickNext(); return { thr: 0, steer: 0, hb: false }; }
      const ts = Math.min(s + 9, CELL);
      let want = s > CELL - 22 || s < 8 ? 5.5 : this.cruise;
      if (this.blockedAhead()) { want = 0; this.blockT += dt; if (this.blockT > 5) { this.ignoreT = 2; this.blockT = 0; this.horn(); } } else this.blockT = 0;
      return this.drive(ax + dx * ts + dz * 3, az + dz * ts - dx * 3, Math.min(want, this.spec.max));
    }
    if (this.ai === 'route') {
      const p = this.route[this.ri];
      if (!p) { this.ai = null; this.driver = false; this.arrived = true; return { thr: 0, steer: 0, hb: true }; }
      if (Math.hypot(p.x - this.pos.x, p.z - this.pos.z) < 7) { this.ri++; return { thr: 0, steer: 0, hb: false }; }
      let want = this.routeSpeed;
      if (this.blockedAhead()) { want = 0; this.blockT += dt; if (this.blockT > 2.5) { this.ignoreT = 3; this.blockT = 0; this.horn(); } } else this.blockT = 0;
      return this.unstick(this.drive(p.x, p.z, want), want, dt);
    }
    // chase
    const t = this.target || G.player;
    if (t.dead) { this.ai = null; return { thr: 0, steer: 0, hb: true }; }
    const tp = t === G.player ? G.playerPos() : t.pos, d = dist(this.pos, tp);
    const aim = d < 55 && los(this.pos.x, this.pos.z, tp.x, tp.z) ? tp : roadStep(this.pos.x, this.pos.z, tp.x, tp.z);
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
    return this.unstick(this.drive(aim.x, aim.z, want), want, dt);
  }
  unstick(c, want, dt) {
    if (this.revT > 0) { this.revT -= dt; return { thr: -1, steer: this.revS, hb: false }; }
    if (want > 0 && Math.abs(this.fs) < 1) { this.stuckT += dt; if (this.stuckT > 1.2) { this.stuckT = 0; this.revT = 1.2; this.revS = c.a > 0 ? -1 : 1; } } else this.stuckT = 0;
    return c;
  }
  dismount() {
    const lx = Math.cos(this.heading), lz = -Math.sin(this.heading);
    for (let k = 0; k < this.occupants; k++) {
      const s = k % 2 ? -1 : 1, pos = { x: this.pos.x + lx * s * 2.2, z: this.pos.z + lz * s * 2.2 - (k > 1 ? 1.5 : 0) };
      collide(pos, 0.4);
      const cop = this.occKind === 'police' || this.occKind === 'soldier';
      const p = new Ped(this.occKind, pos.x, pos.z, { mode: 'hostile', mission: this.mission, weapon: this.occWeapon || (cop ? G.copWeapon() : undefined), faction: this.occFaction });
      if (this.onDismount) this.onDismount(p);
    }
    this.occupants = 0; this.ai = null; this.driver = false;
  }
  horn() { if (this.hornT <= 0) { this.hornT = 1.5; G.sfx.horn(this.pos, this.type === 'tonga'); } }

  update(dt) {
    this.hornT -= dt;
    if (this.dead) { this.deadT += dt; if (this.deadT < 6 && Math.random() < 0.3) G.fx.smoke(this.pos, 1.6, true); if (this.deadT > 45 && !this.mission) this.remove(); return; }
    const S = this.spec, mine = G.player.vehicle === this;
    let c = { thr: 0, steer: 0, hb: !this.ai };
    if (mine) { const k = G.keys; c = G.cutscene ? { thr: 0, steer: 0, hb: true } : { thr: clamp((k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + (Math.abs(G.axis.y) > 0.25 ? Math.sign(G.axis.y) : 0), -1, 1), steer: clamp((k.KeyA || k.ArrowLeft ? 1 : 0) - (k.KeyD || k.ArrowRight ? 1 : 0) - G.axis.x * 1.3, -1, 1), hb: !!k.Space }; }
    else if (this.ai) c = this.think(dt);
    this.steer += (c.steer - this.steer) * (1 - Math.exp(-9 * dt));
    this.heading += this.steer * (0.75 / (1 + Math.abs(this.fs) * 0.12)) * (this.fs / 2.6) * dt * (c.hb && mine ? 1.5 : 1);
    const fx = Math.sin(this.heading), fz = Math.cos(this.heading);
    let fs = this.vx * fx + this.vz * fz, ls = this.vx * fz - this.vz * fx;
    const dmgK = this.hp < S.hp * 0.3 ? 0.65 : 1;
    if (c.thr > 0) fs += S.acc * c.thr * dt * (fs < 0 ? 2.5 : 1) * dmgK;
    else if (c.thr < 0) fs += (fs > 0.5 ? -24 : -S.acc * 0.6) * -c.thr * dt;
    else fs *= Math.exp(-0.5 * dt);
    if (c.hb) fs *= Math.exp(-(mine ? 2.4 : 4) * dt);
    fs = clamp(fs, -S.max * 0.3, S.max * dmgK);
    ls *= Math.exp(-(c.hb && mine ? 2.2 : 8) * dt);
    this.fs = fs; this.vx = fx * fs + fz * ls; this.vz = fz * fs - fx * ls;
    this.pos.x += this.vx * dt; this.pos.z += this.vz * dt;
    // two-circle hull against buildings
    for (const o of [S.len * 0.28, -S.len * 0.28]) {
      const p = { x: this.pos.x + fx * o, z: this.pos.z + fz * o }, bx = p.x, bz = p.z;
      if (!collide(p, S.r)) continue;
      const nx = p.x - bx, nz = p.z - bz, nl = Math.hypot(nx, nz) || 1;
      this.pos.x += nx; this.pos.z += nz;
      const vn = (this.vx * nx + this.vz * nz) / nl;
      if (vn < 0) { this.vx -= (nx / nl) * vn * 1.3; this.vz -= (nz / nl) * vn * 1.3; this.impact(-vn); }
    }
    clampWorld(this.pos, 1.6);
    this.model.rotation.y = this.heading; this.body.rotation.z = -this.steer * this.fs * 0.0035;
    for (const w of this.wheels) w.rotation.x += (this.fs / S.wr) * dt;
    if (this.hp < S.hp * 0.4) { this.smokeT -= dt; if (this.smokeT <= 0) { this.smokeT = 0.12; G.fx.smoke({ x: this.pos.x + fx * S.len * 0.4, z: this.pos.z + fz * S.len * 0.4 }, 1.1, this.hp < S.hp * 0.15); } }
    if (this.hp < this.minHp) this.hp = this.minHp;
    if (this.hp <= 0 && this.burnT < 0) { this.burnT = 3.2; this.ai = null; this.driver = false; }
    if (this.burnT >= 0) { this.burnT -= dt; G.fx.fire(this.pos, 1.2); if (this.burnT <= 0) this.destroy(); }
  }
  impact(v) {
    if (v < 4) return;
    this.hp -= (v - 4) * 2.2;
    G.sfx.crash(this.pos, v);
    if (G.player.vehicle === this) { G.cam.shake = Math.min(0.6, v * 0.03); if (v > 15) G.player.damage((v - 15) * 1.5, null); }
  }
  destroy() {
    if (this.dead) return;
    this.dead = true; this.ai = null; this.vx = this.vz = this.fs = 0;
    this.body.material = BURNT; for (const w of this.wheels) w.material = BURNT;
    if (G.player.vehicle === this) { G.exitVehicle(true); G.player.damage(70, null); }
    G.explode(this.pos, 7, 120, false);
  }
  remove() {
    G.scene.remove(this.model);
    const i = G.vehicles.indexOf(this); if (i >= 0) G.vehicles.splice(i, 1);
  }
}

/** Lane-following waypoints through a list of [i,j] intersections (keeps left). */
export function laneRoute(nodes) {
  const pts = [];
  for (let k = 0; k < nodes.length - 1; k++) {
    const ax = X(nodes[k][0]), az = Z(nodes[k][1]), bx = X(nodes[k + 1][0]), bz = Z(nodes[k + 1][1]);
    const len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len;
    pts.push({ x: ax + dx * 11 + dz * 3, z: az + dz * 11 - dx * 3 }, { x: bx - dx * 11 + dz * 3, z: bz - dz * 11 - dx * 3 });
  }
  return pts;
}

let spawnT = 0;
function ambientType(x, z) {
  const d = districtAt(x, z), r = Math.random();
  if (r < 0.04) return 'police';
  if (d === 'docks' || d === 'mills' || d === 'railway') return r < 0.45 ? 'lorry' : r < 0.7 ? 'tonga' : 'sedan';
  if (d === 'civil' || d === 'parade' || d === 'fort') return r < 0.2 ? 'roadster' : r < 0.75 ? 'sedan' : r < 0.9 ? 'tonga' : 'lorry';
  if (d === 'cantt') return r < 0.4 ? 'armylorry' : 'sedan';
  return r < 0.4 ? 'tonga' : r < 0.8 ? 'sedan' : 'lorry';
}
export function updateVehicles(dt) {
  const V = G.vehicles;
  for (let i = V.length - 1; i >= 0; i--) V[i].update(dt);
  // vehicle vs vehicle
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
    const a = V[i], b = V[j], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, rr = a.spec.r + b.spec.r + 0.5, d2 = dx * dx + dz * dz;
    if (d2 >= rr * rr || d2 < 1e-6) continue;
    const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, push = (rr - d) / 2;
    const ma = a.dead ? 6 : a.spec.r * a.spec.r, mb = b.dead ? 6 : b.spec.r * b.spec.r, ka = mb / (ma + mb), kb = ma / (ma + mb);
    a.pos.x -= nx * push * 2 * ka; a.pos.z -= nz * push * 2 * ka; b.pos.x += nx * push * 2 * kb; b.pos.z += nz * push * 2 * kb;
    const rv = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
    if (rv > 0) {
      a.vx -= nx * rv * ka * 1.2; a.vz -= nz * rv * ka * 1.2; b.vx += nx * rv * kb * 1.2; b.vz += nz * rv * kb * 1.2;
      if (!a.dead) a.impact(rv * 0.8); if (!b.dead) b.impact(rv * 0.8);
      if (rv > 5 && !G.cutscene) for (const [u, w] of [[a, b], [b, a]]) if (G.player.vehicle === u && w.type === 'police' && !w.mission && w.ai === 'traffic') G.crime(2);
    }
  }
  // vehicle vs people
  const pl = G.player;
  for (const v of V) {
    const sp = Math.hypot(v.vx, v.vz);
    if (v.dead && sp < 0.1) continue;
    const r = v.spec.r + 0.35, mine = pl.vehicle === v;
    for (const p of G.peds) {
      if (p.dead || p.riding) continue;
      const dx = p.pos.x - v.pos.x, dz = p.pos.z - v.pos.z, d = Math.hypot(dx, dz);
      if (d >= r || d < 1e-4) continue;
      p.pos.x = v.pos.x + (dx / d) * r; p.pos.z = v.pos.z + (dz / d) * r;
      if (sp > 4.5 && (v.vx * dx + v.vz * dz) > 0) { p.damage(sp * 7, mine ? pl : null); G.sfx.punch(p.pos); }
    }
    if (!pl.vehicle && !pl.dead) {
      const dx = pl.pos.x - v.pos.x, dz = pl.pos.z - v.pos.z, d = Math.hypot(dx, dz);
      if (d < r && d > 1e-4) { pl.pos.x = v.pos.x + (dx / d) * r; pl.pos.z = v.pos.z + (dz / d) * r; if (sp > 6 && (v.vx * dx + v.vz * dz) > 0) pl.damage(sp * 2.2, v); }
    }
  }
  // ambient traffic
  spawnT -= dt; if (spawnT > 0) return; spawnT = 0.4;
  const pp = G.playerPos();
  let n = 0;
  for (let i = V.length - 1; i >= 0; i--) {
    const v = V[i]; if (!v.ambient || pl.vehicle === v) continue;
    const d = dist(v.pos, pp);
    if (d > 210 && pl.lastVehicle !== v) { v.remove(); continue; }
    if (d > 420) { v.remove(); continue; }
    if (!v.dead) n++;
  }
  for (let k = n < 8 ? 4 : 1; k > 0 && n < 15; k--) if (spawnTraffic(pp)) n++;
}
function spawnTraffic(pp) {
  const V = G.vehicles;
  const i = clamp(Math.round((pp.x + HALF) / CELL) + Math.floor(rand(-3, 4)), 0, N), j = clamp(Math.round((pp.z + HALF) / CELL) + Math.floor(rand(-3, 4)), 0, N);
  const nb = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), i2 = i + nb[0], j2 = j + nb[1];
  if (i2 < 0 || i2 > N || j2 < 0 || j2 > N) return false;
  const parked = Math.random() < 0.22, off = parked ? 5.1 : 3, s = rand(14, 58);
  const x = X(i) + nb[0] * s + nb[1] * off, z = Z(j) + nb[1] * s - nb[0] * off, d = Math.hypot(x - pp.x, z - pp.z);
  if (d < 75 || d > 190) return false;
  for (const v of V) if (Math.hypot(v.pos.x - x, v.pos.z - z) < 13) return false;
  const type = ambientType(x, z);
  const v = new Vehicle(parked && type === 'police' ? 'sedan' : type, x, z, Math.atan2(nb[0], nb[1]), { ambient: true });
  if (!parked) { v.setTraffic({ i, j }, { i: i2, j: j2 }); v.vx = nb[0] * 7; v.vz = nb[1] * 7; }
  return true;
}
export function nearestVehicle(pos, r) {
  let best = null, bd = r;
  for (const v of G.vehicles) { if (v.dead) continue; const d = dist(v.pos, pos) - v.spec.r; if (d < bd) { bd = d; best = v; } }
  return best;
}
