// Small geometry builder for plants and village buildings: tubes, cards, ribbons, boxes.
// Every vertex carries position, normal, uv, colour and aWind (see wind.js).
import * as THREE from 'three';

const _v = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _n = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

export class GeoB {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.w = []; this.i = []; }
  get count() { return this.p.length / 3; }
  vert(p, n, u, v, w = [0, 0, 0], c = [1, 1, 1]) {
    this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.uv.push(u, v); this.w.push(w[0], w[1], w[2]); this.c.push(c[0], c[1], c[2]);
    return this.p.length / 3 - 1;
  }
  tri(a, b, c) { this.i.push(a, b, c); }
  quadIdx(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  append(o) {
    const base = this.count;
    this.p.push(...o.p); this.n.push(...o.n); this.uv.push(...o.uv); this.c.push(...o.c); this.w.push(...o.w);
    for (const k of o.i) this.i.push(k + base);
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aWind', new THREE.Float32BufferAttribute(this.w, 3));
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    g.computeBoundingBox(); g.computeBoundingSphere();
    return g;
  }

  /**
   * A tube through points pts[k] = { p: Vector3, r, w: [sway, branch, flutter], c?: [r,g,b] }.
   * segs radial segments; uScale/vScale texture tiling (v runs along the tube in metres / vScale).
   */
  tube(pts, segs = 6, uScale = 1, vScale = 2, cap = false) {
    const n = pts.length; if (n < 2) return;
    let t = new THREE.Vector3().subVectors(pts[1].p, pts[0].p).normalize();
    let nrm = Math.abs(t.y) < 0.95 ? new THREE.Vector3().crossVectors(t, UP).normalize() : new THREE.Vector3(1, 0, 0);
    let bin = new THREE.Vector3().crossVectors(t, nrm).normalize();
    let vacc = 0; const base = this.count;
    for (let k = 0; k < n; k++) {
      const P = pts[k];
      if (k > 0) {
        const nt = new THREE.Vector3().subVectors(P.p, pts[k - 1].p); vacc += nt.length(); nt.normalize();
        if (k < n - 1) nt.add(_a.subVectors(pts[k + 1].p, P.p).normalize()).normalize();
        const ax = _b.crossVectors(t, nt); const s = ax.length();
        if (s > 1e-5) { const ang = Math.asin(Math.min(1, s)); ax.normalize(); nrm.applyAxisAngle(ax, ang); bin.applyAxisAngle(ax, ang); }
        t = nt;
      }
      for (let s = 0; s <= segs; s++) {
        const a = (s / segs) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        _n.copy(nrm).multiplyScalar(ca).addScaledVector(bin, sa);
        _v.copy(P.p).addScaledVector(_n, P.r);
        this.vert(_v, _n, (s / segs) * uScale, vacc / vScale, P.w, P.c);
      }
    }
    for (let k = 0; k < n - 1; k++) for (let s = 0; s < segs; s++) {
      const a = base + k * (segs + 1) + s, b = a + segs + 1;
      this.quadIdx(a, a + 1, b + 1, b);
    }
    if (cap) { const P = pts[n - 1]; const c = this.vert(P.p, t, 0.5, vacc / vScale, P.w, P.c); const r0 = base + (n - 1) * (segs + 1); for (let s = 0; s < segs; s++) this.tri(r0 + s, c, r0 + s + 1); }
  }

  /** A leaf card: stem at `at`, growing along dir, `right` across, uv rect [u0,v0,u1,v1]. */
  card(at, dir, right, w, h, uvr, nrm, wind, col = [1, 1, 1], fold = 0) {
    const [u0, v0, u1, v1] = uvr;
    const hw = w / 2, wb = [wind[0], wind[1], wind[2] * 0.35], wt = wind;
    if (!fold) {
      const a = this.vert(_v.copy(at).addScaledVector(right, -hw), nrm, u0, v0, wb, col);
      this.vert(_v.copy(at).addScaledVector(right, hw), nrm, u1, v0, wb, col);
      this.vert(_v.copy(at).addScaledVector(right, hw).addScaledVector(dir, h), nrm, u1, v1, wt, col);
      this.vert(_v.copy(at).addScaledVector(right, -hw).addScaledVector(dir, h), nrm, u0, v1, wt, col);
      this.quadIdx(a, a + 1, a + 2, a + 3);
      return;
    }
    // folded along the midrib for some depth (fold = lift of the midrib, metres)
    const up = _n.crossVectors(right, dir).normalize().multiplyScalar(fold), um = (u0 + u1) / 2;
    const a = this.vert(_v.copy(at).addScaledVector(right, -hw), nrm, u0, v0, wb, col);
    this.vert(_v.copy(at).add(up), nrm, um, v0, wb, col);
    this.vert(_v.copy(at).addScaledVector(right, hw), nrm, u1, v0, wb, col);
    this.vert(_v.copy(at).addScaledVector(right, -hw).addScaledVector(dir, h), nrm, u0, v1, wt, col);
    this.vert(_v.copy(at).add(up).addScaledVector(dir, h), nrm, um, v1, wt, col);
    this.vert(_v.copy(at).addScaledVector(right, hw).addScaledVector(dir, h), nrm, u1, v1, wt, col);
    this.quadIdx(a, a + 1, a + 4, a + 3); this.quadIdx(a + 1, a + 2, a + 5, a + 4);
  }

  /**
   * A ribbon along a curve (palm fronds, banana leaves): spine[k] = { p, side (unit across), w (half width), wind },
   * uv across = u0..u1, along = v0..v1. fold lifts the midrib by fold * width.
   */
  ribbon(spine, uvr, fold = 0.25, col = [1, 1, 1], nrmUp = null) {
    const [u0, v0, u1, v1] = uvr, n = spine.length, base = this.count, um = (u0 + u1) / 2;
    for (let k = 0; k < n; k++) {
      const S = spine[k], v = v0 + (k / (n - 1)) * (v1 - v0);
      const along = k < n - 1 ? _a.subVectors(spine[k + 1].p, S.p) : _a.subVectors(S.p, spine[k - 1].p);
      _n.crossVectors(S.side, along).normalize(); if (_n.y < 0) _n.negate();
      const nn = nrmUp ? _b.copy(_n).lerp(nrmUp, 0.5).normalize() : _n;
      this.vert(_v.copy(S.p).addScaledVector(S.side, -S.w).addScaledVector(_n, -fold * S.w), nn, u0, v, S.wind, col);
      this.vert(_v.copy(S.p).addScaledVector(_n, fold * S.w * 0.4), nn, um, v, S.wind, col);
      this.vert(_v.copy(S.p).addScaledVector(S.side, S.w).addScaledVector(_n, -fold * S.w), nn, u1, v, S.wind, col);
    }
    for (let k = 0; k < n - 1; k++) { const a = base + k * 3, b = a + 3; this.quadIdx(a, b, b + 1, a + 1); this.quadIdx(a + 1, b + 1, b + 2, a + 2); }
  }

  /** Axis-aligned-ish box (rotated by ry about its centre-bottom), uv in metres / uvs. */
  box(cx, y0, cz, w, h, d, ry = 0, uvs = 2, col = [1, 1, 1], faces = 63) {
    const c = Math.cos(ry), s = Math.sin(ry);
    const P = (x, y, z) => new THREE.Vector3(cx + x * c + z * s, y0 + y, cz - x * s + z * c);
    const N = (x, y, z) => new THREE.Vector3(x * c + z * s, y, -x * s + z * c);
    const hw = w / 2, hd = d / 2;
    const F = [
      [[-hw, 0, hd], [hw, 0, hd], [hw, h, hd], [-hw, h, hd], [0, 0, 1], w, h],
      [[hw, 0, -hd], [-hw, 0, -hd], [-hw, h, -hd], [hw, h, -hd], [0, 0, -1], w, h],
      [[hw, 0, hd], [hw, 0, -hd], [hw, h, -hd], [hw, h, hd], [1, 0, 0], d, h],
      [[-hw, 0, -hd], [-hw, 0, hd], [-hw, h, hd], [-hw, h, -hd], [-1, 0, 0], d, h],
      [[-hw, h, hd], [hw, h, hd], [hw, h, -hd], [-hw, h, -hd], [0, 1, 0], w, d],
      [[-hw, 0, -hd], [hw, 0, -hd], [hw, 0, hd], [-hw, 0, hd], [0, -1, 0], w, d],
    ];
    F.forEach((f, i) => {
      if (!(faces & (1 << i))) return;
      const nn = N(...f[4]), U = f[5] / uvs, V = f[6] / uvs;
      const a = this.vert(P(...f[0]), nn, 0, 0, undefined, col);
      this.vert(P(...f[1]), nn, U, 0, undefined, col); this.vert(P(...f[2]), nn, U, V, undefined, col); this.vert(P(...f[3]), nn, 0, V, undefined, col);
      this.quadIdx(a, a + 1, a + 2, a + 3);
    });
  }

  /** Any quad from four corner points (counter-clockwise seen from the front). */
  quad(a, b, c, d, uvs = 2, col = [1, 1, 1], uv = null) {
    const nn = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
    const U = a.distanceTo(b) / uvs, V = a.distanceTo(d) / uvs, q = uv || [0, 0, U, V];
    const i = this.vert(a, nn, q[0], q[1], undefined, col);
    this.vert(b, nn, q[2], q[1], undefined, col); this.vert(c, nn, q[2], q[3], undefined, col); this.vert(d, nn, q[0], q[3], undefined, col);
    this.quadIdx(i, i + 1, i + 2, i + 3);
  }

  /** Ellipsoid-ish blob (lathe of a profile); profile: [[radius, y], ...] bottom to top. */
  lathe(cx, cy, cz, profile, segs = 10, col = [1, 1, 1], uvs = 2, sx = 1, sz = 1, wind = undefined) {
    const base = this.count, n = profile.length;
    for (let k = 0; k < n; k++) {
      const [r, y] = profile[k];
      const dr = (profile[Math.min(n - 1, k + 1)][0] - profile[Math.max(0, k - 1)][0]), dy = (profile[Math.min(n - 1, k + 1)][1] - profile[Math.max(0, k - 1)][1]) || 1e-3;
      for (let s = 0; s <= segs; s++) {
        const a = (s / segs) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        _n.set(ca * dy, -dr, sa * dy).normalize();
        this.vert(_v.set(cx + ca * r * sx, cy + y, cz + sa * r * sz), _n, (s / segs) * r * 6.283 / uvs, y / uvs, wind, col);
      }
    }
    for (let k = 0; k < n - 1; k++) for (let s = 0; s < segs; s++) { const a = base + k * (segs + 1) + s, b = a + segs + 1; this.quadIdx(a, b, b + 1, a + 1); }
  }
}
