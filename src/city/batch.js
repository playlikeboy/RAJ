// Growable indexed geometry batch: quads, boxes, prisms and transformed templates with
// world-space UVs (metres / tile), vertex colours and (for facades) per-face window data.
import * as THREE from 'three';

const _c = new THREE.Color();
export class Batch {
  /** tile: metres per texture repeat. facade: also write the fac/fac2 window attributes. */
  constructor(tile = 3, facade = false) {
    this.tile = tile; this.facade = facade;
    this.cap = 4096; this.n = 0; this.ni = 0;
    this.P = new Float32Array(this.cap * 3); this.N = new Int8Array(this.cap * 3); this.U = new Float32Array(this.cap * 2); this.C = new Uint8Array(this.cap * 3);
    if (facade) { this.F = new Uint8Array(this.cap * 4); this.F2 = new Uint8Array(this.cap * 4); }
    this.I = new Uint32Array(this.cap * 2);
    this.col = [255, 255, 255]; this.fac = [0, 0, 0, 0]; this.fac2 = [0, 0, 0, 0];
  }
  grow(nv, ni) {
    if (this.n + nv > this.cap) {
      let c = this.cap; while (this.n + nv > c) c *= 2;
      const g = (A, k) => { const B = new A.constructor(c * k); B.set(A); return B; };
      this.P = g(this.P, 3); this.N = g(this.N, 3); this.U = g(this.U, 2); this.C = g(this.C, 3);
      if (this.facade) { this.F = g(this.F, 4); this.F2 = g(this.F2, 4); }
      this.cap = c;
    }
    if (this.ni + ni > this.I.length) { let c = this.I.length; while (this.ni + ni > c) c *= 2; const B = new Uint32Array(c); B.set(this.I); this.I = B; }
  }
  /** Set the colour for following primitives: '#rrggbb', number or [r,g,b] 0..1. */
  color(c) {
    if (Array.isArray(c)) { this.col = [c[0] * 255, c[1] * 255, c[2] * 255]; return this; }
    _c.set(c); this.col = [_c.r * 255, _c.g * 255, _c.b * 255]; return this;
  }
  /** Window data for facade batches: bay (m), floor height (m), style, ground floor height; shutter rgb + seed. */
  setFac(bay, flh, style, gh, sr = 0, sg = 0, sb = 0, seed = 0) {
    this.fac = [Math.round(bay * 20), Math.round(flh * 40), style, Math.round(gh * 40)];
    this.fac2 = [sr * 255, sg * 255, sb * 255, seed]; return this;
  }
  noFac() { this.fac = [0, 0, 0, 0]; return this; }
  v(x, y, z, nx, ny, nz, u, w) {
    const i = this.n++;
    this.P[i * 3] = x; this.P[i * 3 + 1] = y; this.P[i * 3 + 2] = z;
    this.N[i * 3] = nx * 127; this.N[i * 3 + 1] = ny * 127; this.N[i * 3 + 2] = nz * 127;
    this.U[i * 2] = u / this.tile; this.U[i * 2 + 1] = w / this.tile;
    this.C[i * 3] = this.col[0]; this.C[i * 3 + 1] = this.col[1]; this.C[i * 3 + 2] = this.col[2];
    if (this.facade) { this.F.set(this.fac, i * 4); this.F2.set(this.fac2, i * 4); }
    return i;
  }
  /** Quad from 4 points (counter-clockwise seen from the front), with explicit uvs (metres). */
  quad(a, b, c, d, uv) {
    this.grow(4, 6);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const i = this.v(a[0], a[1], a[2], nx, ny, nz, uv[0], uv[1]); this.v(b[0], b[1], b[2], nx, ny, nz, uv[2], uv[3]);
    this.v(c[0], c[1], c[2], nx, ny, nz, uv[4], uv[5]); this.v(d[0], d[1], d[2], nx, ny, nz, uv[6], uv[7]);
    this.I[this.ni++] = i; this.I[this.ni++] = i + 1; this.I[this.ni++] = i + 2; this.I[this.ni++] = i; this.I[this.ni++] = i + 2; this.I[this.ni++] = i + 3;
    return this;
  }
  tri(a, b, c, uv) {
    this.grow(3, 3);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const i = this.v(a[0], a[1], a[2], nx, ny, nz, uv[0], uv[1]); this.v(b[0], b[1], b[2], nx, ny, nz, uv[2], uv[3]); this.v(c[0], c[1], c[2], nx, ny, nz, uv[4], uv[5]);
    this.I[this.ni++] = i; this.I[this.ni++] = i + 1; this.I[this.ni++] = i + 2;
    return this;
  }
  /** Horizontal rectangle facing up (or down) at height y. */
  flat(x0, z0, x1, z1, y, down = false) {
    if (down) return this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [x0, z0, x1, z0, x1, z1, x0, z1]);
    return this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [x0, z1, x1, z1, x1, z0, x0, z0]);
  }
  /** Vertical wall facing outward from an axis-aligned box side. face: 0 -x, 1 -z, 2 +x, 3 +z. u0 = u offset (m). */
  wall(face, x0, z0, x1, z1, y0, y1, u0 = 0) {
    switch (face) {
      case 0: return this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [u0, y0, u0 + z1 - z0, y0, u0 + z1 - z0, y1, u0, y1]);
      case 1: return this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [u0, y0, u0 + x1 - x0, y0, u0 + x1 - x0, y1, u0, y1]);
      case 2: return this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [u0, y0, u0 + z1 - z0, y0, u0 + z1 - z0, y1, u0, y1]);
      default: return this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [u0, y0, u0 + x1 - x0, y0, u0 + x1 - x0, y1, u0, y1]);
    }
  }
  /** Axis-aligned box. skip: bitmask of faces to leave out (1 -x, 2 -z, 4 +x, 8 +z, 16 top, 32 bottom). */
  box(x0, y0, z0, x1, y1, z1, skip = 32) {
    if (!(skip & 1)) this.wall(0, x0, z0, x1, z1, y0, y1, z0);
    if (!(skip & 2)) this.wall(1, x0, z0, x1, z1, y0, y1, x0);
    if (!(skip & 4)) this.wall(2, x0, z0, x1, z1, y0, y1, z0);
    if (!(skip & 8)) this.wall(3, x0, z0, x1, z1, y0, y1, x0);
    if (!(skip & 16)) this.flat(x0, z0, x1, z1, y1);
    if (!(skip & 32)) this.flat(x0, z0, x1, z1, y0, true);
    return this;
  }
  /** Box centred at (cx, cy, cz) of size w, h, d, rotated ry about Y. */
  obox(cx, cy, cz, w, h, d, ry = 0, skip = 32) {
    const c = Math.cos(ry), s = Math.sin(ry), hw = w / 2, hd = d / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    const P = (lx, lz) => [cx + lx * c + lz * s, cz - lx * s + lz * c];
    const p = [P(-hw, -hd), P(hw, -hd), P(hw, hd), P(-hw, hd)];
    const side = (a, b, L) => this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [0, y0, L, y0, L, y1, 0, y1]);
    if (!(skip & 2)) side(p[1], p[0], w);
    if (!(skip & 4)) side(p[2], p[1], d);
    if (!(skip & 8)) side(p[3], p[2], w);
    if (!(skip & 1)) side(p[0], p[3], d);
    if (!(skip & 16)) this.quad([p[3][0], y1, p[3][1]], [p[2][0], y1, p[2][1]], [p[1][0], y1, p[1][1]], [p[0][0], y1, p[0][1]], [p[3][0], p[3][1], p[2][0], p[2][1], p[1][0], p[1][1], p[0][0], p[0][1]]);
    if (!(skip & 32)) this.quad([p[0][0], y0, p[0][1]], [p[1][0], y0, p[1][1]], [p[2][0], y0, p[2][1]], [p[3][0], y0, p[3][1]], [p[0][0], p[0][1], p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]]);
    return this;
  }
  /** Box between two points in 3D (a beam / strut / chord) with square section t. */
  beam(ax, ay, az, bx, by, bz, t = 0.3, t2 = t) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz) || 1e-3;
    const f = [dx / L, dy / L, dz / L];
    let up = Math.abs(f[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
    const r = norm(cross(f, up)); up = cross(r, f);
    const hw = t / 2, hh = t2 / 2;
    const corner = (s, i, j) => [ax + dx * s + r[0] * hw * i + up[0] * hh * j, ay + dy * s + r[1] * hw * i + up[1] * hh * j, az + dz * s + r[2] * hw * i + up[2] * hh * j];
    const a = [corner(0, -1, -1), corner(0, 1, -1), corner(0, 1, 1), corner(0, -1, 1)], b = [corner(1, -1, -1), corner(1, 1, -1), corner(1, 1, 1), corner(1, -1, 1)];
    for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; this.quad(a[k2], a[k], b[k], b[k2], [0, 0, t, 0, t, L, 0, L]); }
    return this;
  }
  /** Cylinder (or cone when r1 != r0) around a vertical axis. */
  cyl(cx, y0, cz, r0, y1, r1 = r0, seg = 10, caps = true) {
    const C = 2 * Math.PI * Math.max(r0, r1);
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      const p = (a, r, y) => [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r];
      this.quad(p(a0, r0, y0), p(a1, r0, y0), p(a1, r1, y1), p(a0, r1, y1), [(i / seg) * C, y0, ((i + 1) / seg) * C, y0, ((i + 1) / seg) * C, y1, (i / seg) * C, y1]);
      if (caps && r1 > 0.01) this.tri([cx, y1, cz], p(a0, r1, y1), p(a1, r1, y1), [cx, cz, cx + Math.sin(a0) * r1, cz + Math.cos(a0) * r1, cx + Math.sin(a1) * r1, cz + Math.cos(a1) * r1]);
    }
    return this;
  }
  /** Dome / hemisphere (scaled sphere cap) on a vertical axis. */
  dome(cx, y0, cz, r, h, seg = 14, rings = 6, from = 0) {
    for (let j = from; j < rings; j++) {
      const t0 = (j / rings) * Math.PI / 2, t1 = ((j + 1) / rings) * Math.PI / 2;
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
        const p = (a, t) => [cx + Math.sin(a) * Math.cos(t) * r, y0 + Math.sin(t) * h, cz + Math.cos(a) * Math.cos(t) * r];
        const U = (a) => a * r, V = (t) => t * r;
        this.quad(p(a0, t0), p(a1, t0), p(a1, t1), p(a0, t1), [U(a0), V(t0), U(a1), V(t0), U(a1), V(t1), U(a0), V(t1)]);
      }
    }
    return this;
  }
  /** Hip roof over a rectangle (overhang o), ridge height h above y. */
  hip(x0, z0, x1, z1, y, h, o = 0.5) {
    x0 -= o; z0 -= o; x1 += o; z1 += o;
    const w = x1 - x0, d = z1 - z0, r = Math.min(w, d) / 2;
    const ra = w >= d ? [x0 + r, (z0 + z1) / 2, x1 - r, (z0 + z1) / 2] : [(x0 + x1) / 2, z0 + r, (x0 + x1) / 2, z1 - r];
    const Y = y + h, s = Math.hypot(r, h);
    const A = [ra[0], Y, ra[1]], B = [ra[2], Y, ra[3]];
    if (w >= d) {
      this.quad([x0, y, z0], A, B, [x1, y, z0], [0, 0, r, s, w - r, s, w, 0]);
      this.quad([x1, y, z1], B, A, [x0, y, z1], [0, 0, r, s, w - r, s, w, 0]);
      this.quad([x0, y, z1], A, A, [x0, y, z0], [0, 0, d / 2, s, d / 2, s, d, 0]);
      this.quad([x1, y, z0], B, B, [x1, y, z1], [0, 0, d / 2, s, d / 2, s, d, 0]);
    } else {
      this.quad([x0, y, z0], A, A, [x1, y, z0], [0, 0, w / 2, s, w / 2, s, w, 0]);
      this.quad([x1, y, z1], B, B, [x0, y, z1], [0, 0, w / 2, s, w / 2, s, w, 0]);
      this.quad([x0, y, z1], B, A, [x0, y, z0], [0, 0, r, s, d - r, s, d, 0]);
      this.quad([x1, y, z0], A, B, [x1, y, z1], [0, 0, r, s, d - r, s, d, 0]);
    }
    return this;
  }
  /** Gable roof with the ridge along x (alongX) or z. */
  gable(x0, z0, x1, z1, y, h, alongX = true, o = 0.4) {
    x0 -= o; z0 -= o; x1 += o; z1 += o;
    if (alongX) {
      const zm = (z0 + z1) / 2, s = Math.hypot(zm - z0, h), L = x1 - x0;
      this.quad([x0, y, z0], [x0, y + h, zm], [x1, y + h, zm], [x1, y, z0], [0, 0, 0, s, L, s, L, 0]);
      this.quad([x1, y, z1], [x1, y + h, zm], [x0, y + h, zm], [x0, y, z1], [0, 0, 0, s, L, s, L, 0]);
    } else {
      const xm = (x0 + x1) / 2, s = Math.hypot(xm - x0, h), L = z1 - z0;
      this.quad([x0, y, z1], [xm, y + h, z1], [xm, y + h, z0], [x0, y, z0], [0, 0, 0, s, L, s, L, 0]);
      this.quad([x1, y, z0], [xm, y + h, z0], [xm, y + h, z1], [x1, y, z1], [0, 0, 0, s, L, s, L, 0]);
    }
    return this;
  }
  /** Triangular gable ends (fill) for a gable roof on a box: call with the same args. */
  gableEnds(x0, z0, x1, z1, y, h, alongX = true) {
    if (alongX) {
      const zm = (z0 + z1) / 2;
      this.tri([x0, y, z1], [x0, y + h, zm], [x0, y, z0], [z1, y, zm, y + h, z0, y]);
      this.tri([x1, y, z0], [x1, y + h, zm], [x1, y, z1], [z0, y, zm, y + h, z1, y]);
    } else {
      const xm = (x0 + x1) / 2;
      this.tri([x0, y, z0], [xm, y + h, z0], [x1, y, z0], [x0, y, xm, y + h, x1, y]);
      this.tri([x1, y, z1], [xm, y + h, z1], [x0, y, z1], [x1, y, xm, y + h, x0, y]);
    }
    return this;
  }
  empty() { return this.ni === 0; }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.P.slice(0, this.n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, this.n * 3), 3, true));
    g.setAttribute('uv', new THREE.BufferAttribute(this.U.slice(0, this.n * 2), 2));
    g.setAttribute('color', new THREE.BufferAttribute(this.C.slice(0, this.n * 3), 3, true));
    if (this.facade) { g.setAttribute('fac', new THREE.BufferAttribute(this.F.slice(0, this.n * 4), 4)); g.setAttribute('fac2', new THREE.BufferAttribute(this.F2.slice(0, this.n * 4), 4, true)); }
    g.setIndex(new THREE.BufferAttribute(this.n > 65535 ? this.I.slice(0, this.ni) : new Uint16Array(this.I.subarray(0, this.ni)), 1));
    g.computeBoundingSphere();
    return g;
  }
  mesh(material, shadow = true) {
    const m = new THREE.Mesh(this.geometry(), material);
    m.castShadow = shadow; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix();
    return m;
  }
}
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
