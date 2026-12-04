// Street animals: cows, pariah dogs, goats (Ped-shaped so traffic stops for them and
// bullets hit them) and flocks of crows and pigeons (instanced). Owner: life agent.
import * as THREE from 'three';
import { G } from '../state.js';
import { Ped } from '../actors.js';
import { mat, rand, pick, dist, turnTo } from '../util.js';
import { groundY, collide, clampWorld, blocked } from '../world.js';
import { say } from './kit.js';

// ---- Models (a few boxes with legs that move) -----------------------------------
function bx(w, h, d, c, x, y, z, ty = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(0, ty, 0), mat(c)); m.position.set(x, y, z); m.castShadow = true; return m; }
function build(kind) {
  const g = new THREE.Group(), body = new THREE.Group(), legs = [];
  g.add(body);
  if (kind === 'cow') {
    const c = pick(['#e8e2d6', '#d8d0c0', '#b8a890', '#f2ede4', '#6a5a4a']);
    body.add(bx(0.55, 0.62, 1.55, c, 0, 1.0, 0), bx(0.3, 0.32, 0.36, c, 0, 1.38, 0.38)); // body + hump
    const head = new THREE.Group(); head.position.set(0, 1.15, 0.85); body.add(head);
    head.add(bx(0.28, 0.3, 0.5, c, 0, 0, 0.2), bx(0.2, 0.16, 0.12, '#3a2e28', 0, -0.1, 0.45));
    head.add(bx(0.05, 0.22, 0.05, '#d8c8a0', 0.12, 0.2, 0.05), bx(0.05, 0.22, 0.05, '#d8c8a0', -0.12, 0.2, 0.05), bx(0.16, 0.05, 0.12, c, 0.2, 0.05, 0.05), bx(0.16, 0.05, 0.12, c, -0.2, 0.05, 0.05));
    body.add(bx(0.4, 0.3, 0.12, c, 0, 0.6, 0.55)); // dewlap
    const tail = bx(0.04, 0.75, 0.04, '#3a2e28', 0, 1.25, -0.78, -0.37); body.add(tail); g.userData.tail = tail;
    for (const [x, z] of [[0.18, 0.55], [-0.18, 0.55], [0.18, -0.55], [-0.18, -0.55]]) { const l = bx(0.12, 0.72, 0.12, c, x, 0.72, z, -0.36); body.add(l); legs.push(l); }
    g.userData.head = head; g.userData.h = 1;
  } else if (kind === 'dog') {
    const c = pick(['#b08850', '#c9a06a', '#7a5a3a', '#d8c09a', '#3a3028']);
    body.add(bx(0.24, 0.26, 0.62, c, 0, 0.45, 0));
    const head = new THREE.Group(); head.position.set(0, 0.6, 0.34); body.add(head);
    head.add(bx(0.2, 0.2, 0.22, c, 0, 0, 0.02), bx(0.11, 0.1, 0.14, c, 0, -0.04, 0.17), bx(0.05, 0.1, 0.03, c, 0.07, 0.13, -0.02), bx(0.05, 0.1, 0.03, c, -0.07, 0.13, -0.02));
    const tail = bx(0.04, 0.04, 0.28, c, 0, 0.55, -0.4); tail.rotation.x = -0.7; body.add(tail); g.userData.tail = tail;
    for (const [x, z] of [[0.08, 0.22], [-0.08, 0.22], [0.08, -0.22], [-0.08, -0.22]]) { const l = bx(0.06, 0.34, 0.06, c, x, 0.34, z, -0.17); body.add(l); legs.push(l); }
    g.userData.head = head;
  } else { // goat
    const c = pick(['#2a2420', '#6a4a32', '#e8e0d0', '#8a6a4a']);
    body.add(bx(0.3, 0.34, 0.75, c, 0, 0.62, 0));
    const head = new THREE.Group(); head.position.set(0, 0.85, 0.42); body.add(head);
    head.add(bx(0.16, 0.18, 0.28, c, 0, 0, 0.06), bx(0.04, 0.14, 0.04, '#3a3028', 0.05, 0.13, -0.04), bx(0.04, 0.14, 0.04, '#3a3028', -0.05, 0.13, -0.04), bx(0.04, 0.1, 0.04, '#d8d0c0', 0, -0.13, 0.15));
    const tail = bx(0.05, 0.12, 0.05, c, 0, 0.8, -0.38); body.add(tail); g.userData.tail = tail;
    for (const [x, z] of [[0.1, 0.28], [-0.1, 0.28], [0.1, -0.28], [-0.1, -0.28]]) { const l = bx(0.06, 0.45, 0.06, c, x, 0.45, z, -0.225); body.add(l); legs.push(l); }
    g.userData.head = head;
  }
  g.userData.body = body; g.userData.legs = legs;
  return g;
}

const SPEC = {
  cow: { hp: 220, walk: 0.7, run: 3.2, r: 0.7 },
  dog: { hp: 40, walk: 1.4, run: 6.5, r: 0.3 },
  goat: { hp: 45, walk: 0.9, run: 4.5, r: 0.35 },
};
const BARK = ['Bhow! Bhow!', 'Grrr…', 'Woof! Woof!', 'Bhow!'];

/** An animal that lives in G.peds. instanceof Ped is true (shots hit it, traffic waits
 *  for it), but it never runs Ped code paths that assume a human body. */
export class Animal {
  constructor(kind, x, z, home) {
    const s = SPEC[kind];
    this.kind = kind; this.isAnimal = true; this.faction = 'animal'; this.hp = this.maxHp = s.hp; this.spec = s;
    this.model = build(kind); this.pos = this.model.position; this.pos.set(x, groundY(x, z), z);
    this.heading = rand(6.28); this.mode = 'wander'; this.mission = true; this.life = true; this.noDrop = true;
    this.dead = false; this.deadT = 0; this.riding = false; this.speed = 0; this.stuckT = 0; this.phase = rand(6); this.weapon = null;
    this.home = home || { x, z }; this.t = rand(2, 6); this.lie = 0; this.dest = null; this.fleeT = 0; this.followT = 0; this.barkT = rand(3, 8); this.blockT = 0;
    G.scene.add(this.model); G.peds.push(this);
  }
  setState() {} attach() { return false; } initCorner() {} alert() {} fight() {}
  update(dt) {
    const u = this.model.userData;
    if (this.dead) {
      this.deadT += dt; this.model.rotation.z = Math.min(1.5708, this.deadT * 3);
      this.pos.y = groundY(this.pos.x, this.pos.z) + (this.kind === 'cow' ? Math.min(0.3, this.deadT * 0.3) : 0.1);
      if (this.deadT > 40) this.remove();
      return;
    }
    this.speed = 0; this.t -= dt; this.barkT -= dt;
    const pp = G.playerPos(), dp = dist(this.pos, pp), s = this.spec;
    switch (this.mode) {
      case 'flee': {
        this.fleeT -= dt; this.lie = 0;
        const a = Math.atan2(this.pos.x - this.from.x, this.pos.z - this.from.z);
        this.move(this.pos.x + Math.sin(a) * 5, this.pos.z + Math.cos(a) * 5, s.run, dt);
        if (this.stuckT > 0.5) { this.from = { x: this.pos.x + rand(-4, 4), z: this.pos.z + rand(-4, 4) }; this.stuckT = 0; }
        if (this.kind === 'dog' && this.barkT < 0) { this.barkT = rand(1, 2); say(this, 'Kai! Kai!', 1); }
        if (this.fleeT <= 0) { this.mode = 'wander'; this.t = 2; }
        break;
      }
      case 'follow': { // pariah dog trailing the player
        this.followT -= dt;
        const pv = G.player.vehicle;
        if (dp > 2.6) this.move(pp.x, pp.z, pv ? s.run : dp > 6 ? 4.5 : 2.2, dt); else this.heading = turnTo(this.heading, Math.atan2(pp.x - this.pos.x, pp.z - this.pos.z), 4 * dt);
        if (this.barkT < 0) { this.barkT = rand(1.2, 3.5); say(this, pick(BARK), 1.4); G.sfx.bark?.(this.pos); }
        if (this.followT <= 0 || dp > 40) { this.mode = 'wander'; this.t = 3; }
        break;
      }
      default: { // wander near home, sometimes lie down
        if (this.lie > 0) {
          this.lie -= dt;
          // a cow lying in the road gets up if traffic has been stuck behind it for a while
          if (this.kind === 'cow') { if (this.stuckTraffic()) this.blockT += dt; else this.blockT = Math.max(0, this.blockT - dt); if (this.blockT > 9) { this.lie = 0; this.blockT = 0; this.dest = this.nearPavement(); say(this, 'Mooo…', 2); G.sfx.moo?.(this.pos); } }
          break;
        }
        if (this.dest) {
          if (Math.hypot(this.dest.x - this.pos.x, this.dest.z - this.pos.z) < 0.8 || this.stuckT > 2.5) { this.dest = null; this.stuckT = 0; this.t = rand(2, 9); }
          else this.move(this.dest.x, this.dest.z, s.walk, dt);
        } else if (this.t <= 0) {
          const r = Math.random();
          if (r < (this.kind === 'cow' ? 0.35 : this.kind === 'dog' ? 0.25 : 0.12)) this.lie = rand(15, this.kind === 'cow' ? 80 : 40);
          else { const a = rand(6.28), d = rand(2, 9); let x = this.home.x + Math.sin(a) * d, z = this.home.z + Math.cos(a) * d; if (blocked(x, z)) { x = this.home.x; z = this.home.z; } this.dest = { x, z }; }
          if (this.kind === 'cow' && Math.random() < 0.2) { say(this, 'Mooo…', 2); G.sfx.moo?.(this.pos); }
          if (this.kind === 'goat' && Math.random() < 0.3) { say(this, 'Meh-eh-eh!', 1.6); G.sfx.bleat?.(this.pos); }
        }
        if (this.kind === 'dog' && !G.player.dead) {
          const pv = G.player.vehicle;
          if (pv && Math.abs(pv.fs || 0) > 5 && dp < 14 && Math.random() < 0.01) { this.mode = 'follow'; this.followT = rand(5, 9); this.lie = 0; } // chase cars
          else if (!pv && dp < 7 && Math.random() < 0.004) { this.mode = 'follow'; this.followT = rand(12, 25); this.lie = 0; say(this, pick(BARK), 1.4); }
        }
      }
    }
    // pose
    this.pos.y = groundY(this.pos.x, this.pos.z);
    this.model.rotation.y = this.heading;
    this.phase += this.speed * dt * (this.kind === 'cow' ? 3.2 : 5);
    const lying = this.lie > 0 && this.mode === 'wander', A = this.speed > 0 ? Math.min(0.7, 0.25 + this.speed * 0.08) : 0;
    u.legs.forEach((l, i) => { l.rotation.x = lying ? -1.45 * (i < 2 ? 1 : -1) : Math.sin(this.phase + (i === 0 || i === 3 ? 0 : Math.PI)) * A; });
    const sink = lying ? (this.kind === 'cow' ? -0.55 : this.kind === 'dog' ? -0.25 : -0.3) : 0;
    u.body.position.y += (sink - u.body.position.y) * Math.min(1, dt * 3);
    const tt = G.clock || 0;
    if (u.tail) u.tail.rotation.z = Math.sin(tt * (this.kind === 'dog' ? 9 : 2.5) + this.phase) * (this.kind === 'dog' && this.mode === 'follow' ? 0.6 : 0.25);
    if (u.head) u.head.rotation.x = lying ? 0.1 : this.speed ? 0.1 : 0.25 + Math.sin(tt * 0.7 + this.phase) * 0.15; // grazing
  }
  move(tx, tz, speed, dt) {
    const dx = tx - this.pos.x, dz = tz - this.pos.z;
    this.heading = turnTo(this.heading, Math.atan2(dx, dz), (this.kind === 'cow' ? 2 : 6) * dt);
    const bx0 = this.pos.x, bz0 = this.pos.z;
    this.pos.x += Math.sin(this.heading) * speed * dt; this.pos.z += Math.cos(this.heading) * speed * dt;
    collide(this.pos, this.spec.r); clampWorld(this.pos, 0.5);
    this.speed = speed;
    if (Math.hypot(this.pos.x - bx0, this.pos.z - bz0) < speed * dt * 0.3) this.stuckT += dt; else this.stuckT = Math.max(0, this.stuckT - dt);
  }
  stuckTraffic() {
    for (const v of G.vehicles) if (!v.dead && v.ai && Math.abs(v.fs || 0) < 0.5 && dist(v.pos, this.pos) < 10) return true;
    return false;
  }
  nearPavement() { // walk out of the carriageway toward the nearest wall
    let best = null;
    for (let k = 0; k < 8; k++) { const a = k * 0.785, dx = Math.sin(a), dz = Math.cos(a); for (let d = 1; d < 12; d += 0.5) if (blocked(this.pos.x + dx * d, this.pos.z + dz * d)) { if (!best || d < best.d) best = { d, x: this.pos.x + dx * (d - 1.2), z: this.pos.z + dz * (d - 1.2) }; break; } }
    return best ? { x: best.x, z: best.z } : { x: this.home.x, z: this.home.z };
  }
  damage(n, from) {
    if (this.dead) return;
    // traffic nudging a cow at walking pace does not hurt it
    if (!from && n < 40) { this.flee(this.pos, 3); return; }
    this.hp -= n; G.fx.blood && G.fx.blood(this.pos);
    if (this.hp <= 0) { this.dead = true; this.mode = 'dead'; if (from === G.player && this.kind === 'cow') { G.crime && G.crime(3); G.life && G.life.alarm(this.pos, 30, 'cow'); } return; }
    this.flee(from ? from.pos || G.playerPos() : this.pos, rand(5, 9));
    if (this.kind === 'dog') say(this, 'Kaaii! Kai!', 1.2);
    if (this.kind === 'cow') { say(this, 'MOOO!', 1.5); }
  }
  die() { this.dead = true; this.mode = 'dead'; }
  flee(from, t) { if (this.dead) return; this.mode = 'flee'; this.from = { x: from.x, z: from.z }; this.fleeT = t; this.lie = 0; }
  remove() { this.removed = true; G.scene.remove(this.model); const i = G.peds.indexOf(this); if (i >= 0) G.peds.splice(i, 1); }
}
Object.setPrototypeOf(Animal.prototype, Ped.prototype);

// ---- Birds ----------------------------------------------------------------------
// One instanced body mesh and two instanced wing meshes for every bird in the city.
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color();
export class Birds {
  constructor(max) {
    this.max = max; this.list = [];
    const bodyG = new THREE.BoxGeometry(0.1, 0.1, 0.28); bodyG.translate(0, 0, 0);
    const head = new THREE.BoxGeometry(0.08, 0.08, 0.09).translate(0, 0.06, 0.16);
    const merged = mergeBoxes([bodyG, head]);
    const wing = (s) => new THREE.BoxGeometry(0.28, 0.015, 0.16).translate(s * 0.14, 0, 0);
    const m = new THREE.MeshLambertMaterial({ color: '#ffffff' });
    this.body = new THREE.InstancedMesh(merged, m, max); this.wl = new THREE.InstancedMesh(wing(1), m, max); this.wr = new THREE.InstancedMesh(wing(-1), m, max);
    for (const im of [this.body, this.wl, this.wr]) { im.count = 0; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
    this.added = false;
  }
  /** Add a flock that perches on points [{x,y,z}] and scatters when disturbed. kind: crow | pigeon. */
  flock(kind, perches, n) {
    const f = { kind, perches, birds: [], scared: 0, cool: 0 };
    for (let i = 0; i < n && this.list.length < this.max; i++) {
      const p = perches[i % perches.length];
      const b = { f, home: { x: p.x + rand(-0.3, 0.3), y: p.y, z: p.z + rand(-0.3, 0.3) }, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, h: rand(6.28), fly: 0, ph: rand(6), peck: rand(3),
        col: kind === 'crow' ? (Math.random() < 0.6 ? '#1c1c20' : '#4a4a50') : pick(['#8a8f9a', '#9aa0a8', '#6a707a', '#c8c8c8', '#7a6a5a']) };
      b.x = b.home.x; b.y = b.home.y; b.z = b.home.z;
      this.list.push(b); f.birds.push(b);
    }
    return f;
  }
  removeFlock(f) { this.list = this.list.filter((b) => b.f !== f); }
  scatter(f, from) {
    if (f.scared > 0) return;
    f.scared = rand(9, 16);
    for (const b of f.birds) {
      const a = Math.atan2(b.x - from.x, b.z - from.z) + rand(-0.8, 0.8);
      b.fly = 1; b.vx = Math.sin(a) * rand(4, 7); b.vz = Math.cos(a) * rand(4, 7); b.vy = rand(4, 7); b.circle = rand(6.28); b.cr = rand(8, 16);
    }
    if (f.kind === 'crow') { say(f.birds[0], 'Kaa! Kaa!', 1.4); G.sfx.caw?.(f.birds[0]); }
    else G.sfx.flutter?.(f.birds[0]);
  }
  scatterNear(pos, r) { const seen = new Set(); for (const b of this.list) if (!seen.has(b.f) && Math.hypot(b.x - pos.x, b.z - pos.z) < r) { seen.add(b.f); this.scatter(b.f, pos); } }
  update(dt) {
    if (!this.added && G.scene) { G.scene.add(this.body, this.wl, this.wr); this.added = true; }
    const pp = G.playerPos(), pl = G.player, t = G.clock || 0;
    const fl = new Set(this.list.map((b) => b.f));
    for (const f of fl) {
      f.scared -= dt;
      if (f.scared <= 0 && f.birds.length) { // disturbed by the player walking or driving through
        const b0 = f.birds[0], d = Math.hypot(b0.home.x - pp.x, b0.home.z - pp.z);
        const sp = G.playerSpeed ? G.playerSpeed() : 0;
        if (d < (f.kind === 'pigeon' ? 3 + sp * 0.6 : 5 + sp * 0.4) && (sp > 2.5 || f.kind === 'crow' && d < 3.5)) this.scatter(f, pp);
      }
    }
    let n = 0;
    for (const b of this.list) {
      const f = b.f;
      if (b.fly) {
        if (f.scared > 2) { // wheel above the street
          b.circle += dt * 0.9;
          const cx = b.home.x + Math.sin(b.circle) * b.cr, cz = b.home.z + Math.cos(b.circle) * b.cr, cy = b.home.y + 8 + Math.sin(b.circle * 2) * 2;
          b.vx += ((cx - b.x) * 1.2 - b.vx) * dt * 1.5; b.vz += ((cz - b.z) * 1.2 - b.vz) * dt * 1.5; b.vy += ((cy - b.y) * 1.2 - b.vy) * dt * 1.5;
        } else { // come home
          b.vx += ((b.home.x - b.x) * 1.5 - b.vx) * dt * 2.5; b.vz += ((b.home.z - b.z) * 1.5 - b.vz) * dt * 2.5; b.vy += ((b.home.y - b.y) * 1.5 - b.vy) * dt * 2.5;
          if (Math.hypot(b.home.x - b.x, b.home.y - b.y, b.home.z - b.z) < 0.25 && f.scared < 0) { b.fly = 0; b.x = b.home.x; b.y = b.home.y; b.z = b.home.z; }
        }
        b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
        if (Math.abs(b.vx) + Math.abs(b.vz) > 0.3) b.h = Math.atan2(b.vx, b.vz);
      } else if (f.kind === 'pigeon') { // peck about on the ground
        b.peck -= dt;
        if (b.peck < 0) { b.peck = rand(1, 4); b.h += rand(-1.5, 1.5); }
        if (b.peck > 2.5) { b.x += Math.sin(b.h) * 0.25 * dt; b.z += Math.cos(b.h) * 0.25 * dt; if (Math.hypot(b.x - b.home.x, b.z - b.home.z) > 1.8) b.h = Math.atan2(b.home.x - b.x, b.home.z - b.z); }
      }
      if (n >= this.max) break;
      const flap = b.fly ? Math.sin(t * 22 + b.ph) * 0.9 : 0.15, sc = f.kind === 'crow' ? 1.05 : 0.95;
      const pitch = !b.fly && f.kind === 'pigeon' && b.peck < 0.6 ? 0.6 : 0;
      _s.setScalar(sc); _p.set(b.x, b.y + (b.fly ? 0 : 0.07), b.z);
      _q.setFromEuler(_e.set(pitch, b.h, 0, 'YXZ')); _m.compose(_p, _q, _s);
      this.body.setMatrixAt(n, _m); _c.set(b.col); this.body.setColorAt(n, _c);
      _q.setFromEuler(_e.set(pitch, b.h, flap, 'YXZ')); _m.compose(_p, _q, _s); this.wl.setMatrixAt(n, _m); this.wl.setColorAt(n, _c);
      _q.setFromEuler(_e.set(pitch, b.h, -flap, 'YXZ')); _m.compose(_p, _q, _s); this.wr.setMatrixAt(n, _m); this.wr.setColorAt(n, _c);
      n++;
    }
    for (const im of [this.body, this.wl, this.wr]) { im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  }
}
function mergeBoxes(list) {
  const pos = [], nor = [];
  for (const g of list) { const n = g.toNonIndexed(); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
