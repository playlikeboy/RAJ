// Fixed-line vehicles: Calcutta trams (two-car sets under an overhead wire) and the steam
// train on the Howrah line. A Line is a polyline with arc-length lookup; a Consist moves a
// set of Vehicle cars along it, stops at stops, rings its bell, and lets the player drive.
import * as THREE from 'three';
import { G } from '../state.js';
import * as L from '../map/layout.js';
import * as W from '../world.js';
import { puff } from './fx.js';

export class Line {
  /** pts: [[x, z], ...]; o: { name, loop } */
  constructor(pts, o = {}) {
    this.name = o.name || 'line'; this.loop = !!o.loop; this.pts = pts.map(([x, z]) => ({ x, z }));
    if (this.loop) this.pts.push({ ...this.pts[0] });
    this.cum = [0];
    for (let i = 1; i < this.pts.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(this.pts[i].x - this.pts[i - 1].x, this.pts[i].z - this.pts[i - 1].z));
    this.len = this.cum[this.cum.length - 1];
  }
  /** Point and heading at arc length s (clamped, or wrapped on loops). out: { x, z, h } */
  at(s, out = {}) {
    if (this.loop) s = ((s % this.len) + this.len) % this.len; else s = Math.max(0, Math.min(this.len, s));
    let i = 1; while (i < this.cum.length - 1 && this.cum[i] < s) i++;
    const a = this.pts[i - 1], b = this.pts[i], seg = this.cum[i] - this.cum[i - 1] || 1, t = (s - this.cum[i - 1]) / seg;
    out.x = a.x + (b.x - a.x) * t; out.z = a.z + (b.z - a.z) * t;
    // smooth the heading across corners over 6 m
    const h0 = Math.atan2(b.x - a.x, b.z - a.z);
    let h = h0;
    const dEnd = this.cum[i] - s, dStart = s - this.cum[i - 1];
    if (dEnd < 6 && i + 1 < this.pts.length) { const c = this.pts[i + 1]; h = mixAng(h0, Math.atan2(c.x - b.x, c.z - b.z), 0.5 - dEnd / 12); }
    else if (dStart < 6 && i > 1) { const z = this.pts[i - 2]; h = mixAng(Math.atan2(a.x - z.x, a.z - z.z), h0, 0.5 + dStart / 12); }
    out.h = h; return out;
  }
  /** Arc length of the point on the line nearest to (x, z). */
  nearest(x, z) {
    let best = 0, bd = Infinity;
    for (let i = 1; i < this.pts.length; i++) {
      const a = this.pts[i - 1], b = this.pts[i], dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2)), px = a.x + dx * t, pz = a.z + dz * t, d = Math.hypot(x - px, z - pz);
      if (d < bd) { bd = d; best = this.cum[i - 1] + Math.sqrt(l2) * t; }
    }
    return { s: best, d: bd };
  }
}
function mixAng(a, b, t) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * Math.max(0, Math.min(1, t)); }

// Temporary lines on today's road grid until layout.js provides TRAM_LINES / RAIL_LINES
// (city agent). Same format: { name, pts: [[x, z], ...], loop? }.
const g = (i) => -432 + i * 72; // [city] the grid helpers are gone; layout.js has TRAM_LINES
const TEMP_TRAM = [
  { name: 'Esplanade - Shyambazar', pts: [[g(1), g(6)], [g(11), g(6)]] },
  { name: 'Howrah - Kalighat', pts: [[g(6), g(1)], [g(6), g(11)]] },
];
const TEMP_RAIL = [{ name: 'Howrah line', pts: [[-278, -412], [278, -412]] }]; // today's railway yard track
const asLines = (a) => (a || []).map((l) => new Line(l.pts || l, { name: l.name, loop: l.loop }));
/** Optional export of another module (read by key so the build does not warn before it exists). */
export const opt = (m, k) => m[k];
export const tramLines = () => asLines(opt(L, 'TRAM_LINES') || TEMP_TRAM);
export const railLines = () => asLines(opt(L, 'RAIL_LINES') || TEMP_RAIL);

// ---- track and overhead wire -------------------------------------------------
const steel = new THREE.MeshStandardMaterial({ color: '#8a8884', roughness: 0.35, metalness: 0.9 });
const groove = new THREE.MeshStandardMaterial({ color: '#2a2826', roughness: 0.8 });
const sleeperM = new THREE.MeshStandardMaterial({ color: '#4a3a2c', roughness: 0.9 });
const ballastM = new THREE.MeshStandardMaterial({ color: '#6a645c', roughness: 1 });
const poleM = new THREE.MeshStandardMaterial({ color: '#3a4a3c', roughness: 0.6, metalness: 0.5 });
const wireM = new THREE.LineBasicMaterial({ color: '#1a1a1a' });

/** Lays rails (and, for trams, poles and an overhead wire; for trains, sleepers and ballast). */
export function buildTrack(scene, line, kind) {
  const grp = new THREE.Group(); grp.name = 'track:' + line.name;
  const tram = kind === 'tram', gauge = tram ? 1.44 : 1.68;
  const railGeo = [], grooveGeo = [], ballast = [], wire = [];
  const p = {}, q = {};
  const step = 4;
  for (let s = 0; s < line.len; s += step) {
    line.at(s, p); line.at(Math.min(line.len, s + step), q);
    const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz); if (l < 0.01) continue;
    const h = Math.atan2(dx, dz), lx = Math.cos(h), lz = -Math.sin(h), cx = (p.x + q.x) / 2, cz = (p.z + q.z) / 2;
    for (const sx of [-1, 1]) {
      const b = new THREE.BoxGeometry(0.07, tram ? 0.02 : 0.14, l + 0.02); b.rotateY(h); b.translate(cx + lx * sx * gauge / 2, tram ? 0.035 : 0.32, cz + lz * sx * gauge / 2); railGeo.push(b);
      if (tram) { const gg = new THREE.BoxGeometry(0.16, 0.012, l + 0.02); gg.rotateY(h); gg.translate(cx + lx * sx * gauge / 2, 0.026, cz + lz * sx * gauge / 2); grooveGeo.push(gg); }
    }
    if (!tram) { const bb = new THREE.BoxGeometry(3.4, 0.22, l + 0.02); bb.rotateY(h); bb.translate(cx, 0.1, cz); ballast.push(bb); }
    if (tram) wire.push(new THREE.Vector3(p.x, 4.98, p.z), new THREE.Vector3(q.x, 4.98, q.z));
  }
  const merge = (arr, m) => { if (!arr.length) return; const geo = mergeBoxes(arr); const mesh = new THREE.Mesh(geo, m); mesh.receiveShadow = true; grp.add(mesh); };
  merge(railGeo, steel); merge(grooveGeo, groove); merge(ballast, ballastM);
  if (!tram) { // sleepers, instanced
    const n = Math.floor(line.len / 0.75), im = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 0.1, 0.24), sleeperM, n), m = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) { line.at(i * 0.75, p); m.compose(new THREE.Vector3(p.x, 0.24, p.z), qq.setFromEuler(e.set(0, p.h, 0)), new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, m); }
    im.receiveShadow = true; grp.add(im);
  } else {
    const ls = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wire), wireM); grp.add(ls);
    const n = Math.floor(line.len / 30) + 1, poles = [];
    for (let i = 0; i < n; i++) {
      line.at(i * 30, p); const lx = Math.cos(p.h), lz = -Math.sin(p.h), side = i % 2 ? 1 : -1, px = p.x + lx * side * 5.2, pz = p.z + lz * side * 5.2;
      if (W.blocked && W.blocked(px, pz)) continue;
      const c = new THREE.CylinderGeometry(0.09, 0.13, 6, 8); c.translate(px, 3, pz); poles.push(c);
      const arm = new THREE.BoxGeometry(0.06, 0.06, 5.3); arm.rotateY(p.h + Math.PI / 2); arm.translate((px + p.x) / 2, 5.4, (pz + p.z) / 2); poles.push(arm);
      const hang = new THREE.BoxGeometry(0.03, 0.42, 0.03); hang.translate(p.x, 5.2, p.z); poles.push(hang);
    }
    if (poles.length) { const pm = new THREE.Mesh(mergeBoxes(poles), poleM); pm.castShadow = true; grp.add(pm); }
  }
  scene.add(grp);
  return grp;
}
function mergeBoxes(arr) {
  let n = 0; for (const g of arr) n += g.index ? g.index.count : g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  for (const gg of arr) {
    const g2 = gg.index ? gg.toNonIndexed() : gg, P = g2.attributes.position.array, N = g2.attributes.normal.array;
    pos.set(P, o * 3); nor.set(N, o * 3); o += g2.attributes.position.count;
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.computeBoundingSphere(); return out;
}

// ---- consists ------------------------------------------------------------------
const _a = {}, _b = {};
export const CONSISTS = [];
/**
 * A set of cars on a line. cars: Vehicle instances (front first). o: { s, dir, max, kind:
 * 'tram'|'train', stopEvery, dwell, endMode: 'reverse'|'remove'|'loop' }.
 */
export class Consist {
  constructor(line, cars, o = {}) {
    this.line = line; this.cars = cars; this.kind = o.kind || 'tram';
    this.gaps = []; let acc = 0;
    cars.forEach((c, i) => { if (i) acc += (cars[i - 1].spec.len + c.spec.len) / 2 + (o.gap ?? 0.6); this.gaps.push(acc); c.consist = this; c.rail = true; });
    this.span = acc;
    this.s = o.s ?? this.span + 5; this.dir = o.dir || 1; this.speed = o.speed || 0; this.max = o.max || 8;
    this.stopEvery = o.stopEvery ?? (this.kind === 'tram' ? 150 : 0); this.dwell = o.dwell ?? 6; this.endMode = o.endMode || (line.loop ? 'loop' : this.kind === 'tram' ? 'reverse' : 'remove');
    this.wait = 0; this.nextStop = this.s + this.dir * (this.stopEvery || 1e9) * (0.4 + Math.random() * 0.6); this.bellT = 0; this.puffT = 0; this.blockT = 0;
    this.dead = false; this.mission = !!o.mission;
    CONSISTS.push(this);
    this.place(0);
  }
  get lead() { return this.cars[0]; }
  /** Front point of the consist in its direction of travel. */
  frontS() { return this.dir > 0 ? this.s + this.cars[0].spec.len / 2 : this.s - this.span - this.cars[this.cars.length - 1].spec.len / 2; }
  blocked(look) {
    const f = this.frontS(), p = this.line.at(f + this.dir * 1, _a), q = this.line.at(f + this.dir * look, _b);
    const dx = q.x - p.x, dz = q.z - p.z, l2 = dx * dx + dz * dz || 1;
    const hit = (x, z, r) => { const t = Math.max(0, Math.min(1, ((x - p.x) * dx + (z - p.z) * dz) / l2)); return Math.hypot(x - p.x - dx * t, z - p.z - dz * t) < r; };
    for (const v of G.vehicles) if (!v.dead && v.consist !== this && hit(v.pos.x, v.pos.z, 1.3 + v.spec.r * 0.6)) return v;
    for (const pe of G.peds) if (!pe.dead && !pe.riding && hit(pe.pos.x, pe.pos.z, 1.5)) return pe;
    const pl = G.player; if (pl && !pl.vehicle && !pl.dead && hit(pl.pos.x, pl.pos.z, 1.5)) return pl;
    return null;
  }
  ring() { if (this.bellT > 0) return; this.bellT = 2.2; const p = this.lead.pos; if (this.kind === 'train') (G.sfx.whistle || G.sfx.horn).call(G.sfx, p, false); else (G.sfx.tramBell || G.sfx.horn).call(G.sfx, p, true); }
  update(dt) {
    if (this.dead) return;
    if (this.cars.some((c) => c.dead || !c.model.parent)) return this.kill();
    this.bellT -= dt;
    const pl = G.player, driving = pl && pl.vehicle && pl.vehicle.consist === this;
    const S = this.lead.spec;
    let want;
    if (driving !== !!this.driven) { // switch between signed (driven) and directional (AI) speed
      this.driven = driving;
      if (driving) this.speed *= this.dir; else { this.dir = this.speed < 0 ? -1 : this.speed > 0 ? 1 : this.dir; this.speed = Math.abs(this.speed); this.wait = 0; this.nextStop = this.s + this.dir * (this.stopEvery || 1e9); }
    }
    if (driving) {
      const k = G.keys, thr = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + (Math.abs(G.axis.y) > 0.25 ? Math.sign(G.axis.y) : 0);
      if (thr > 0) this.speed = Math.min(S.max, this.speed + S.acc * dt);
      else if (thr < 0) this.speed = Math.max(-S.max * 0.4, this.speed - S.acc * 1.6 * dt);
      else this.speed *= Math.exp(-0.15 * dt);
      if (k.Space) this.speed *= Math.exp(-2.5 * dt);
      if (G.pressed.KeyH) this.ring();
      this.vel = this.speed; this.move(this.speed * dt);
      if (!this.line.loop) { const lo = this.span + 2, hi = this.line.len - 2; if (this.s < lo || this.s > hi) { this.s = Math.max(lo, Math.min(hi, this.s)); this.speed = 0; } }
      this.place(dt); return;
    }
    want = this.max;
    if (this.wait > 0) { this.wait -= dt; want = 0; if (this.wait <= 0) { this.ring(); this.nextStop = this.s + this.dir * this.stopEvery; } }
    else if (this.stopEvery && (this.nextStop - this.s) * this.dir < 25) {
      const d = (this.nextStop - this.s) * this.dir;
      want = Math.min(want, Math.max(0.8, d * 0.35));
      if (d < 0.5) { this.wait = this.dwell; want = 0; }
    }
    const look = 5 + this.speed * this.speed / (2 * S.acc * 1.5) + 3, ob = this.blocked(look);
    if (ob) { want = 0; this.blockT += dt; if (this.blockT > 0.6) this.ring(); } else this.blockT = 0;
    const a = want > this.speed ? S.acc : -S.acc * 2.2;
    this.speed = want > this.speed ? Math.min(want, this.speed + a * dt) : Math.max(want, this.speed + a * dt);
    this.vel = this.dir * this.speed; this.move(this.vel * dt);
    // line ends
    if (!this.line.loop) {
      const lo = this.span + 3, hi = this.line.len - 3;
      if (this.s > hi || this.s < lo) {
        if (this.endMode === 'remove') return this.kill();
        this.s = Math.max(lo, Math.min(hi, this.s)); this.dir = -this.dir; this.speed = 0; this.wait = this.dwell * 1.5; this.nextStop = this.s + this.dir * this.stopEvery;
      }
    }
    this.place(dt);
  }
  move(ds) { this.s += ds; }
  place(dt) {
    const sp = this.vel || 0;
    for (let i = 0; i < this.cars.length; i++) {
      const c = this.cars[i], p = this.line.at(this.s - this.gaps[i], _a);
      c.pos.x = p.x; c.pos.z = p.z; c.heading = p.h; c.model.rotation.y = p.h;
      c.fs = sp; c.vx = Math.sin(p.h) * sp; c.vz = Math.cos(p.h) * sp; c.yaw = 0;
    }
    if (this.kind === 'train' && dt > 0) { // chimney smoke and cylinder steam
      const lo = this.cars[0], ch = lo.inst.t.extra.chimney;
      this.puffT -= dt * (0.6 + Math.abs(this.speed) * 0.25);
      if (ch && this.puffT <= 0 && lo.camD < 260) {
        this.puffT = 0.12; const h = lo.heading, fx = Math.sin(h), fz = Math.cos(h);
        puff('coal', lo.pos.x + fx * ch[2], ch[1] + 0.3, lo.pos.z + fz * ch[2], 1.1, -fx * sp * 0.5, 1.5, -fz * sp * 0.5);
        if (Math.random() < 0.35 && Math.abs(this.speed) > 0.3) for (const sx of [-1, 1]) puff('steam', lo.pos.x + fx * 4 + Math.cos(h) * sx * 1.3, 0.8, lo.pos.z + fz * 4 - Math.sin(h) * sx * 1.3, 0.6, Math.cos(h) * sx * 1.5, 0.2, -Math.sin(h) * sx * 1.5);
      }
    }
  }
  kill() {
    if (this.dead) return; this.dead = true;
    for (const c of this.cars) if (c.model.parent) c.remove();
    const i = CONSISTS.indexOf(this); if (i >= 0) CONSISTS.splice(i, 1);
  }
}
