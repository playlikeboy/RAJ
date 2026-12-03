import * as THREE from 'three';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function angDiff(a, b) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}
export const turnTo = (cur, target, max) => cur + clamp(angDiff(cur, target), -max, max);

const matCache = new Map();
/** Cached flat-colour Lambert material. */
export function mat(color) {
  let m = matCache.get(color);
  if (!m) { m = new THREE.MeshLambertMaterial({ color }); matCache.set(color, m); }
  return m;
}

const _v = new THREE.Vector3(), _c = new THREE.Color(), _c2 = new THREE.Color();
const _m = new THREE.Matrix4(), _n = new THREE.Matrix3();
const _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
const UNIT = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();

export const SHAPES = {
  cyl: new THREE.CylinderGeometry(1, 1, 1, 10).toNonIndexed(),
  sph: new THREE.SphereGeometry(1, 10, 7).toNonIndexed(),
  cone4: new THREE.ConeGeometry(1, 1, 4).toNonIndexed(),
  cone8: new THREE.ConeGeometry(1, 1, 8).toNonIndexed(),
};

/** Accumulates many coloured primitives into one BufferGeometry (one draw call). */
export class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }

  add(g, m, color) {
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    _n.getNormalMatrix(m); _c.set(color);
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z);
      this.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
      this.c.push(_c.r, _c.g, _c.b);
    }
    return this;
  }

  /** Any unit shape, centred at x,y,z, scaled, rotated about Y (and optionally X/Z). */
  shape(g, x, y, z, color, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) {
    _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ'));
    _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
    return this.add(g, _m, color);
  }

  /** Box centred at x,y,z. */
  box(x, y, z, w, h, d, color, ry = 0, rx = 0, rz = 0) {
    return this.shape(UNIT, x, y, z, color, ry, w, h, d, rx, rz);
  }

  /** Flat ground quad facing up; UVs in world units * uv. */
  quad(x0, z0, x1, z1, y, color, uv = 0.1) {
    _c.set(color);
    const pts = [x0, z0, x0, z1, x1, z1, x0, z0, x1, z1, x1, z0];
    for (let i = 0; i < 12; i += 2) {
      this.p.push(pts[i], y, pts[i + 1]); this.n.push(0, 1, 0);
      this.u.push(pts[i] * uv, pts[i + 1] * uv); this.c.push(_c.r, _c.g, _c.b);
    }
    return this;
  }

  /** Textured building box. Facade tile = 2 bays x 2 floors; roof samples a plain texel. */
  building(x, z, w, d, h, y0, wall, roof, bay = 3.2, fl = 3.4) {
    const P = UNIT.attributes.position, N = UNIT.attributes.normal, U = UNIT.attributes.uv;
    _c.set(wall); _c2.set(roof);
    const nx = Math.max(1, Math.round(w / bay)) / 2, nz = Math.max(1, Math.round(d / bay)) / 2;
    const ny = Math.max(1, Math.round(h / fl)) / 2;
    for (let i = 0; i < 36; i++) {
      const f = (i / 6) | 0;
      this.p.push(x + P.getX(i) * w, y0 + (P.getY(i) + 0.5) * h, z + P.getZ(i) * d);
      this.n.push(N.getX(i), N.getY(i), N.getZ(i));
      if (f === 2 || f === 3) { this.u.push(0.2656, 0.953); this.c.push(_c2.r, _c2.g, _c2.b); }
      else { this.u.push(U.getX(i) * (f < 2 ? nz : nx), U.getY(i) * ny); this.c.push(_c.r, _c.g, _c.b); }
    }
    return this;
  }

  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    return g;
  }

  mesh(material, shadow = true) {
    const m = new THREE.Mesh(this.geometry(), material);
    m.castShadow = shadow; m.receiveShadow = true;
    return m;
  }
}
