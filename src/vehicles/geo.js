// Geometry kit for the vehicle models: cached primitives, lofted bodies, swept mudguards,
// lathe wheels, and Kit, which merges many parts into one geometry per material.
import * as THREE from 'three';
import { LoftGeometry } from 'three/examples/jsm/geometries/LoftGeometry.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V3 = THREE.Vector3, V2 = THREE.Vector2;

/** Non-indexed geometry with exactly position, normal and uv (what Kit merges). */
export function prep(g, keepColor = false) {
  const n = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv' && !(keepColor && k === 'color')) n.deleteAttribute(k);
  if (!n.attributes.normal) n.computeVertexNormals();
  if (!n.attributes.uv) n.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2));
  n.morphAttributes = {};
  return n;
}
const C = new Map();
export const memo = (key, fn) => { let g = C.get(key); if (!g) { g = prep(fn()); C.set(key, g); } return g; };

export const BOX = () => memo('box', () => new THREE.BoxGeometry(1, 1, 1));
export const rbox = (w, h, d, r, s = 2) => memo(`rb${w},${h},${d},${r},${s}`, () => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)));
/** Unit cylinder (radius 1, height 1, axis y). */
export const CYL = (seg = 16, open = false) => memo(`cyl${seg}${open}`, () => new THREE.CylinderGeometry(1, 1, 1, seg, 1, open));
export const CONE = (rt, seg = 16) => memo(`cone${rt},${seg}`, () => new THREE.CylinderGeometry(rt, 1, 1, seg));
export const SPH = (w = 16, h = 10) => memo(`sph${w},${h}`, () => new THREE.SphereGeometry(1, w, h));
export const HEMI = (w = 16, h = 6) => memo(`hemi${w},${h}`, () => new THREE.SphereGeometry(1, w, h, 0, Math.PI * 2, 0, Math.PI / 2));
export const TORUS = (R, r, rs = 8, ts = 24, arc = Math.PI * 2) => memo(`tor${R},${r},${rs},${ts},${arc}`, () => new THREE.TorusGeometry(R, r, rs, ts, arc));
export const CAPS = (r, len, seg = 8) => memo(`cap${r},${len},${seg}`, () => new THREE.CapsuleGeometry(r, len, 3, seg));

/** Superellipse ring at depth z: centre (cx, cy), half sizes a (x) b (y); taper narrows the top. */
export function superRing(z, cx, cy, a, b, n = 4, count = 28, taper = 1, flatBottom = 0) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    const x = a * Math.sign(c) * Math.abs(c) ** (2 / n);
    let y = b * Math.sign(s) * Math.abs(s) ** (2 / n);
    if (y < 0 && flatBottom) y = Math.max(y, -b * (1 - flatBottom));
    const k = y > 0 ? 1 - (1 - taper) * (y / b) : 1;
    pts.push(new V3(cx + x * k, cy + y, z));
  }
  return pts;
}
/**
 * A body lofted through stations [z, halfWidth, yBottom, yTop, n = 4, taper = 1] (ordered
 * rear to front). Smooth normals, capped ends.
 */
export function bodyLoft(st, count = 28, caps = true) {
  return new LoftGeometry(st.map(([z, a, y0, y1, n = 4, tp = 1]) => superRing(z, 0, (y0 + y1) / 2, a, Math.max(1e-3, (y1 - y0) / 2), n, count, tp)), { capStart: caps, capEnd: caps });
}
/** Generic loft from section arrays (each an array of Vector3). */
export const loft = (sections, o = {}) => new LoftGeometry(sections, { capStart: true, capEnd: true, ...o });

/**
 * Sweep a closed 2D section [[u, v]] along a path of points in the y-z plane (x = x0).
 * u runs across (x), v along the outward normal of the path. Used for mudguards.
 */
export function sweepYZ(path, section, x0 = 0, flip = false) {
  const secs = [];
  for (let i = 0; i < path.length; i++) {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
    let tz = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tz, ty) || 1; tz /= l; ty /= l;
    const uz = ty, uy = -tz; // outward normal: tangent rotated -90 degrees
    const sec = section.map(([u, v]) => new V3(x0 + u, path[i][1] + uy * v, path[i][0] + uz * v));
    secs.push(flip ? sec.reverse() : sec);
  }
  return new LoftGeometry(secs, { capStart: true, capEnd: true });
}
/** Crowned plate section (mudguard): width w, thickness t, crown c. Closed ring. */
export function crownSection(w, t, c, n = 8) {
  const s = [[w / 2, 0]];
  for (let i = 0; i <= n; i++) { const u = w / 2 - (i / n) * w, q = (2 * u) / w; s.push([u, t + c * (1 - q * q)]); }
  s.push([-w / 2, 0]);
  return s;
}
/** Points (z, y) on an arc around (cz, cy), angles in radians measured from +z toward +y. */
export function arc(cz, cy, r, a0, a1, n = 12) {
  const p = [];
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cz + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return p;
}
/** Quadratic bezier points (z, y) excluding the start point. */
export function quad(p0, p1, p2, n = 6) {
  const p = [];
  for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; p.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); }
  return p;
}

/** Tyre: rounded lathe section, axis along x. R outer radius, w width, h sidewall height. */
export const tyre = (R, w, h, seg = 28) => memo(`ty${R},${w},${h},${seg}`, () => {
  const pts = [];
  const n = 14;
  for (let i = 0; i <= n; i++) { const t = -Math.PI / 2 + (i / n) * Math.PI, c = Math.cos(t), s = Math.sin(t); pts.push(new V2(R - h / 2 + (h / 2) * Math.sign(c) * Math.abs(c) ** 0.6, (w / 2) * Math.sign(s) * Math.abs(s) ** 0.6)); }
  pts.unshift(new V2(R - h, -w / 2 * 0.9)); pts.push(new V2(R - h, w / 2 * 0.9));
  return new THREE.LatheGeometry(pts, seg).rotateZ(Math.PI / 2);
});
/** Any lathe profile [[r, y]] with axis along x (y becomes x). */
export const latheX = (key, prof, seg = 24) => memo('lx' + key, () => new THREE.LatheGeometry(prof.map(([r, y]) => new V2(r, y)), seg).rotateZ(-Math.PI / 2));
/** Lathe profile with axis along z (y becomes z), e.g. headlamp bowls facing forward. */
export const latheZ = (key, prof, seg = 24) => memo('lz' + key, () => new THREE.LatheGeometry(prof.map(([r, y]) => new V2(r, y)), seg).rotateX(Math.PI / 2));
/** Lathe profile with axis along y. */
export const latheY = (key, prof, seg = 24) => memo('ly' + key, () => new THREE.LatheGeometry(prof.map(([r, y]) => new V2(r, y)), seg));
/** Tube through points (array of [x,y,z]), radius r. */
export const tube = (pts, r, seg = 24, rs = 6, closed = false) => prep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), closed), seg, r, rs, closed));
/** Extruded 2D outline (in x-y) with depth along z, centred. */
export function extrude(pts, depth, bevel = 0) {
  const s = new THREE.Shape(pts.map(([x, y]) => new V2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-3, depth - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 8 });
  g.translate(0, 0, -(depth - 2 * bevel) / 2);
  return prep(g);
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3(), _c = new THREE.Color();

/** Collects transformed, vertex-coloured parts per material key and merges them. */
export class Kit {
  constructor() { this.L = {}; }
  /** Add geometry g under material key mat at x,y,z with colour, rotation (XYZ) and scale. */
  add(mat, g, x = 0, y = 0, z = 0, color = '#ffffff', rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ'));
    _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
    return this.addM(mat, g, _m, color);
  }
  addM(mat, g, m, color = '#ffffff', keep = false) {
    const c = prep(new THREE.BufferGeometry().copy(g), keep); c.applyMatrix4(m);
    if (m.determinant() < 0) { // mirrored: restore winding
      const p = c.attributes.position.array, n = c.attributes.normal.array, u = c.attributes.uv.array;
      for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const a = i + 3 + k, b = i + 6 + k; [p[a], p[b]] = [p[b], p[a]]; [n[a], n[b]] = [n[b], n[a]]; }
      for (let i = 0; i < u.length; i += 6) for (let k = 0; k < 2; k++) { const a = i + 2 + k, b = i + 4 + k; [u[a], u[b]] = [u[b], u[a]]; }
    }
    if (!(keep && c.attributes.color)) {
      _c.set(color);
      const n = c.attributes.position.count, col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
      c.setAttribute('color', new THREE.BufferAttribute(col, 3));
    }
    (this.L[mat] || (this.L[mat] = [])).push(c);
    return this;
  }
  box(mat, x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0) { return this.add(mat, BOX(), x, y, z, color, rx, ry, rz, w, h, d); }
  /** Same part at +x and mirrored at -x. */
  sym(mat, g, x, y, z, color, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    this.add(mat, g, x, y, z, color, rx, ry, rz, sx, sy, sz);
    _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ'));
    _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz)).premultiply(new THREE.Matrix4().makeScale(-1, 1, 1));
    return this.addM(mat, g, _m, color);
  }
  /** Merge another kit's parts into this one with an extra transform. */
  absorb(kit, m) { for (const [k, l] of Object.entries(kit.L)) for (const g of l) { const c = new THREE.BufferGeometry().copy(g); if (m) c.applyMatrix4(m); (this.L[k] || (this.L[k] = [])).push(c); } return this; }
  /** { matKey: BufferGeometry } */
  merge() {
    const o = {};
    for (const [k, l] of Object.entries(this.L)) if (l.length) { o[k] = mergeGeometries(l, false); o[k].computeBoundingSphere(); }
    return o;
  }
  /** One geometry with colours pre-multiplied by each material's tint (for distant LOD). */
  flat(tints) {
    const all = [];
    for (const [k, l] of Object.entries(this.L)) {
      _c.set(tints[k] || '#808080');
      for (const g of l) {
        const c = new THREE.BufferGeometry().copy(g), a = c.attributes.color.array;
        for (let i = 0; i < a.length; i += 3) { a[i] *= _c.r; a[i + 1] *= _c.g; a[i + 2] *= _c.b; }
        all.push(c);
      }
    }
    const g = mergeGeometries(all, false); g.computeBoundingSphere(); return g;
  }
}
