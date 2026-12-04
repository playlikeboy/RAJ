// Animals made in code: a skinned quadruped (tiger, zebu cow, goat) driven by procedural
// gaits, flocking birds (egrets, kingfishers) and fireflies.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GeoB } from './geo.js';
import { WIND } from './wind.js';
import { mulberry } from '../util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- quadruped rig ---------------------------------------------------------------------
const B = { body: 0, chest: 1, neck: 2, head: 3, jaw: 4, t1: 5, t2: 6, t3: 7, lfu: 8, lfl: 9, rfu: 10, rfl: 11, lhu: 12, lhl: 13, rhu: 14, rhl: 15 };
const PARENT = [-1, 0, 1, 2, 3, 0, 5, 6, 1, 8, 1, 10, 0, 12, 0, 14];

const DEFS = {
  tiger: { L: 1.75, rx: 0.27, ry: 0.33, hip: 0.78, legU: 0.4, legL: 0.38, legR: 0.11, paw: 0.1, neck: 0.32, headL: 0.42, headR: 0.17, tail: 1.0, tailR: 0.05, ears: 'round', pattern: 1, col: [0.86, 0.42, 0.1], col2: [0.95, 0.92, 0.85] },
  cow: { L: 1.6, rx: 0.33, ry: 0.4, hip: 1.0, legU: 0.5, legL: 0.48, legR: 0.08, paw: 0.065, neck: 0.42, headL: 0.5, headR: 0.13, tail: 0.85, tailR: 0.03, ears: 'long', horns: 'zebu', hump: true, pattern: 0, col: [0.88, 0.86, 0.8], col2: [0.75, 0.72, 0.68] },
  goat: { L: 0.8, rx: 0.16, ry: 0.2, hip: 0.52, legU: 0.27, legL: 0.27, legR: 0.04, paw: 0.035, neck: 0.25, headL: 0.26, headR: 0.075, tail: 0.14, tailR: 0.025, ears: 'floppy', horns: 'goat', beard: true, pattern: 2, col: [0.2, 0.17, 0.15], col2: [0.9, 0.88, 0.82] },
};

/** Bone rest positions (relative to parent) for a def. */
function restPose(d) {
  const L = d.L, hw = d.rx * 0.65;
  const P = [];
  P[B.body] = V(0, d.hip, -L * 0.1);
  P[B.chest] = V(0, 0.02, L * 0.38);
  P[B.neck] = V(0, d.ry * 0.35, L * 0.32);
  P[B.head] = V(0, d.neck * 0.75, d.neck * 0.55);
  P[B.jaw] = V(0, -d.headR * 0.45, d.headR * 0.2);
  P[B.t1] = V(0, d.ry * 0.3, -L * 0.42);
  P[B.t2] = V(0, -d.tail * 0.2, -d.tail * 0.22);
  P[B.t3] = V(0, -d.tail * 0.25, -d.tail * 0.18);
  P[B.lfu] = V(hw, -d.ry * 0.35, L * 0.1); P[B.rfu] = V(-hw, -d.ry * 0.35, L * 0.1);
  P[B.lhu] = V(hw, -d.ry * 0.3, -L * 0.3); P[B.rhu] = V(-hw, -d.ry * 0.3, -L * 0.3);
  for (const k of [B.lfl, B.rfl, B.lhl, B.rhl]) P[k] = V(0, -d.legU, 0);
  return P;
}
function absPose(P) {
  const A = [];
  for (let i = 0; i < P.length; i++) A[i] = PARENT[i] < 0 ? P[i].clone() : A[PARENT[i]].clone().add(P[i]);
  return A;
}

/** Skinned geometry for a quadruped def (shared by all animals of that kind). */
function buildGeo(d) {
  const A = absPose(restPose(d)), parts = [];
  const part = (gb, skin, mode = 0, xf) => { // skin(pos) -> [i0, i1, w0]
    const g = gb.build(); if (xf) xf(g);
    const p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), md = new Float32Array(n);
    for (let i = 0; i < n; i++) { const [a, b, w] = skin(p.getX(i), p.getY(i), p.getZ(i)); si[i * 4] = a; si[i * 4 + 1] = b; sw[i * 4] = w; sw[i * 4 + 1] = 1 - w; md[i] = mode; }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setAttribute('aMode', new THREE.Float32BufferAttribute(md, 1));
    g.deleteAttribute('aWind');
    parts.push(g);
  };
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // torso along z
  {
    const g = new GeoB(), L = d.L, prof = [];
    for (let k = 0; k <= 12; k++) { const t = k / 12, r = Math.pow(Math.sin(Math.PI * (0.06 + t * 0.88)), 0.55) * (0.88 + 0.18 * t); prof.push([r, (t - 0.5) * L]); }
    g.lathe(0, 0, 0, prof, 16, [1, 1, 1], 0.5, d.rx, d.ry);
    if (d.hump) g.lathe(0, 0, 0, [[0.01, -0.12], [0.14, -0.05], [0.16, 0.08], [0.06, 0.18], [0.01, 0.2]], 8, [1, 1, 1], 0.5, 0.9, 1.2);
    part(g, (x, y, z) => [B.body, B.chest, 1 - ss(-0.15, 0.2, z - A[B.body].z)], 0, (geo) => {
      // lathe is around y: rotate so its axis runs along z, then move to the body centre
      const pos = geo.attributes.position, nor = geo.attributes.normal;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const isHump = d.hump && i >= 13 * 17;
        if (isHump) { pos.setXYZ(i, x, A[B.chest].y + d.ry * 0.75 + y, A[B.chest].z + 0.05 + z * 0.9); continue; }
        pos.setXYZ(i, x, A[B.body].y - z, A[B.body].z + y + d.L * 0.12);
        const nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i); nor.setXYZ(i, nx, -nz, ny);
      }
    });
  }
  // neck
  {
    const g = new GeoB(), a = A[B.neck].clone().add(V(0, -d.ry * 0.3, -d.neck * 0.3)), b = A[B.head];
    const pts = []; for (let k = 0; k <= 4; k++) { const t = k / 4; pts.push({ p: a.clone().lerp(b, t), r: (d.ry * 0.6) * (1 - t) + d.headR * 0.9 * t, w: [0, 0, 0] }); }
    g.tube(pts, 12, 1, 0.5);
    if (d.hump) { const q = []; for (let k = 0; k <= 3; k++) { const t = k / 3; q.push({ p: a.clone().lerp(b, t).add(V(0, -d.ry * 0.45 * (1 - t * 0.5), 0.02)), r: 0.05 * (1 - t * 0.6), w: [0, 0, 0] }); } g.tube(q, 6, 1, 0.5); }
    part(g, (x, y, z) => { const t = Math.min(1, Math.max(0, new THREE.Vector3(x, y, z).sub(a).dot(b.clone().sub(a).normalize()) / a.distanceTo(b))); return [B.chest, B.neck, 1 - ss(0.1, 0.5, t)]; }, 3);
  }
  // head (+ muzzle, ears, horns, beard), jaw
  {
    const g = new GeoB(), h = A[B.head], hl = d.headL, hr = d.headR;
    const prof = [[0.01, -hl * 0.25], [hr * 0.9, -hl * 0.18], [hr * 1.05, 0], [hr * 0.85, hl * 0.25], [hr * 0.62, hl * 0.5], [hr * 0.5, hl * 0.66], [0.01, hl * 0.72]];
    g.lathe(0, 0, 0, prof, 14, [1, 1, 1], 0.3, 1, 0.9);
    const head = g.build();
    head.rotateX(Math.PI / 2 + (d === DEFS.cow ? 0.75 : d === DEFS.goat ? 0.6 : 0.15)); head.translate(h.x, h.y, h.z);
    const gb = { build: () => head };
    part(gb, () => [B.head, B.head, 1], 2);
    const ex = new GeoB(), hx = new GeoB(), ey = new GeoB();
    for (const s of [-1, 1]) {
      const eyeP = h.clone().add(V(s * hr * 0.62, hr * 0.38, hl * 0.12 - (d === DEFS.cow ? 0.08 : 0)));
      ey.lathe(eyeP.x, eyeP.y - 0.022, eyeP.z, [[0.003, 0], [0.02, 0.008], [0.022, 0.022], [0.015, 0.038], [0.003, 0.044]], 8, [1, 1, 1], 0.3);
      const ep = h.clone().add(V(s * hr * 0.75, hr * 0.75, -hl * 0.12));
      if (d.ears === 'round') ex.lathe(ep.x, ep.y - 0.02, ep.z, [[0.06, 0], [0.065, 0.04], [0.04, 0.08], [0.01, 0.09]], 8, [1, 1, 1], 0.3, 1, 0.45);
      else {
        const tip = ep.clone().add(V(s * (d.ears === 'floppy' ? 0.1 : 0.2), d.ears === 'floppy' ? -0.12 : -0.05, 0.02));
        ex.tube([{ p: ep, r: d.ears === 'floppy' ? 0.035 : 0.05, w: [0, 0, 0] }, { p: ep.clone().lerp(tip, 0.6), r: d.ears === 'floppy' ? 0.04 : 0.06, w: [0, 0, 0] }, { p: tip, r: 0.01, w: [0, 0, 0] }], 6, 1, 0.3);
      }
      if (d.horns === 'zebu') hx.tube([{ p: h.clone().add(V(s * hr * 0.6, hr * 1.0, -hl * 0.2)), r: 0.04, w: [0, 0, 0] }, { p: h.clone().add(V(s * hr * 1.4, hr * 1.9, -hl * 0.25)), r: 0.03, w: [0, 0, 0] }, { p: h.clone().add(V(s * hr * 1.5, hr * 2.7, -hl * 0.1)), r: 0.008, w: [0, 0, 0] }], 6, 1, 0.3);
      if (d.horns === 'goat') hx.tube([{ p: h.clone().add(V(s * hr * 0.4, hr * 1.1, -hl * 0.05)), r: 0.022, w: [0, 0, 0] }, { p: h.clone().add(V(s * hr * 0.7, hr * 2.4, -hl * 0.4)), r: 0.016, w: [0, 0, 0] }, { p: h.clone().add(V(s * hr * 0.9, hr * 2.1, -hl * 0.85)), r: 0.005, w: [0, 0, 0] }], 6, 1, 0.3);
    }
    if (d.beard) hx.tube([{ p: h.clone().add(V(0, -hr * 0.9, hl * 0.35)), r: 0.025, w: [0, 0, 0] }, { p: h.clone().add(V(0, -hr * 2.0, hl * 0.3)), r: 0.004, w: [0, 0, 0] }], 5, 1, 0.3);
    part(ex, () => [B.head, B.head, 1], 2);
    if (hx.count) part(hx, () => [B.head, B.head, 1], 4);
    part(ey, () => [B.head, B.head, 1], 7);
    const jw = new GeoB(), jp = A[B.jaw];
    jw.lathe(0, 0, 0, [[0.01, 0], [hr * 0.5, hl * 0.1], [hr * 0.45, hl * 0.35], [hr * 0.3, hl * 0.48], [0.01, hl * 0.5]], 10, [1, 1, 1], 0.3, 1, 0.45);
    const jg = jw.build(); jg.rotateX(Math.PI / 2 + (d === DEFS.tiger ? 0.2 : 0.75)); jg.translate(jp.x, jp.y, jp.z);
    part({ build: () => jg }, () => [B.jaw, B.jaw, 1], 2);
  }
  // legs
  for (const [u, l, front] of [[B.lfu, B.lfl, 1], [B.rfu, B.rfl, 1], [B.lhu, B.lhl, 0], [B.rhu, B.rhl, 0]]) {
    const g = new GeoB(), a = A[u], k = A[l];
    const thigh = front ? 1.0 : 1.35, off = front ? 0.04 : -0.08;
    g.tube([{ p: a.clone().add(V(0, d.ry * 0.25, 0)), r: d.legR * 1.6 * thigh, w: [0, 0, 0] }, { p: a.clone().lerp(k, 0.5).add(V(0, 0, off)), r: d.legR * 1.15 * thigh, w: [0, 0, 0] }, { p: k, r: d.legR * 0.85, w: [0, 0, 0] }], 10, 1, 0.3);
    part(g, () => [u, u, 1], 1);
    const lg = new GeoB(), f = k.clone().add(V(0, -d.legL, 0));
    lg.tube([{ p: k.clone().add(V(0, 0.03, 0)), r: d.legR * 0.85, w: [0, 0, 0] }, { p: k.clone().lerp(f, 0.6).add(V(0, 0, front ? 0 : -0.03)), r: d.legR * 0.65, w: [0, 0, 0] }, { p: f.clone().add(V(0, d.paw * 0.8, 0)), r: d.legR * 0.7, w: [0, 0, 0] }], 8, 1, 0.3);
    lg.lathe(f.x, f.y, f.z + d.paw * 0.35, [[0.01, 0], [d.paw * 1.0, 0.01], [d.paw * 1.05, d.paw * 0.6], [d.paw * 0.7, d.paw * 1.1], [0.01, d.paw * 1.3]], 8, [1, 1, 1], 0.3, 1, d === DEFS.tiger ? 1.25 : 1);
    part(lg, () => [l, l, 1], d.pattern === 1 ? 1 : 5);
  }
  // tail
  {
    const g = new GeoB(), pts = [];
    const p0 = A[B.t1], p1 = A[B.t2], p2 = A[B.t3], p3 = p2.clone().add(V(0, -d.tail * 0.18, -d.tail * 0.2));
    const path = [p0, p0.clone().lerp(p1, 0.5), p1, p1.clone().lerp(p2, 0.5), p2, p2.clone().lerp(p3, 0.5), p3];
    path.forEach((p, i) => pts.push({ p, r: d.tailR * (1 - i * 0.08), w: [0, 0, 0] }));
    g.tube(pts, 8, 1, 0.2);
    if (d !== DEFS.tiger && d !== DEFS.goat) g.lathe(p3.x, p3.y - 0.15, p3.z, [[0.01, 0], [0.05, 0.05], [0.04, 0.15], [0.01, 0.2]], 6, [1, 1, 1], 0.2);
    part(g, (x, y, z) => { const dz = A[B.t1].z - z; return dz < d.tail * 0.2 ? [B.t1, B.t1, 1] : dz < d.tail * 0.4 ? [B.t2, B.t2, 1] : [B.t3, B.t3, 1]; }, 6);
  }
  const geo = mergeGeometries(parts.map((p) => { const q = p.index ? p.toNonIndexed() : p; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', 'color', 'skinIndex', 'skinWeight', 'aMode'].includes(k)) q.deleteAttribute(k); return q; }));
  geo.computeBoundingSphere();
  return { geo, P: restPose(d) };
}

const PATTERN_GLSL = /* glsl */`
varying vec3 vBody; varying float vMode;
float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hsh(i), hsh(i + vec2(1, 0)), f.x), mix(hsh(i + vec2(0, 1)), hsh(i + vec2(1, 1)), f.x), f.y); }
uniform vec3 uCol; uniform vec3 uCol2; uniform float uPattern; uniform float uSeed; uniform float uHeadY; uniform float uTailEnd;
vec3 coat() {
  vec3 p = vBody; float m = vMode;
  vec3 c = uCol;
  if (m > 6.5) return uPattern > 0.5 && uPattern < 1.5 ? vec3(0.55, 0.4, 0.08) : vec3(0.03, 0.025, 0.02); // eyes
  if (uPattern > 0.5 && uPattern < 1.5) { // tiger
    float n = vn(p.xz * 6.0 + uSeed) * 0.5 + vn(p.yz * 11.0) * 0.25;
    float white = 0.0, coord;
    if (m < 0.5) { white = smoothstep(0.6, 0.47, p.y); coord = p.z * 11.0 + abs(p.x) * 3.0 + n * 1.8 + sin(p.y * 7.0) * 0.5; }
    else if (m < 1.5) { white = smoothstep(0.2, 0.05, abs(p.x) - 0.25) * 0.0; coord = p.y * 10.0 + n * 1.2; }
    else if (m < 2.5) { white = smoothstep(uHeadY - 0.01, uHeadY - 0.09, p.y); coord = p.y * 15.0 + abs(p.x) * 11.0 + n; }
    else if (m < 3.5) { white = smoothstep(uHeadY - 0.12, uHeadY - 0.28, p.y); coord = p.z * 9.0 + p.y * 6.0 + n; }
    else coord = p.z * 10.0 + n;
    float st = smoothstep(0.62, 0.82, abs(sin(coord * 1.5708))) * smoothstep(0.2, 0.45, vn(vec2(coord * 0.7, p.y * 4.0 + p.x * 3.0)) + 0.22);
    if (m > 5.5 && p.z < uTailEnd) st = 1.0;
    c = mix(uCol, uCol2, white);
    c = mix(c, vec3(0.04, 0.03, 0.025), st * (1.0 - white * 0.8));
  } else if (uPattern > 1.5) { // patches (goats)
    float n = vn(p.xz * 3.0 + uSeed * 3.1) * 0.6 + vn(p.zy * 5.0 + uSeed) * 0.4;
    c = mix(uCol, uCol2, smoothstep(0.48, 0.55, n));
  } else { // plain, a little darker on the hump and with dust
    float n = vn(p.xz * 2.5 + uSeed) * 0.3;
    c = mix(uCol, uCol2, clamp(n + smoothstep(0.9, 1.4, p.y) * 0.3, 0.0, 1.0));
  }
  if (m > 3.5 && m < 4.5) c = vec3(0.3, 0.27, 0.22); // horns
  if (m > 4.5 && m < 5.5) c = mix(c, vec3(0.12, 0.1, 0.09), smoothstep(0.16, 0.06, p.y)); // hooves
  return c;
}
`;
function coatMaterial(d) {
  const m = new THREE.MeshStandardMaterial({ roughness: d.pattern === 1 ? 0.8 : 0.9, metalness: 0 });
  const A = absPose(restPose(DEFS[d.kind])); m.userData.u = { uCol: { value: new THREE.Color(...d.col) }, uCol2: { value: new THREE.Color(...d.col2) }, uPattern: { value: d.pattern }, uSeed: { value: Math.random() * 10 }, uHeadY: { value: A[B.head].y }, uTailEnd: { value: A[B.t3].z - d.tail * 0.12 } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aMode; varying vec3 vBody; varying float vMode;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBody = position; vMode = aMode;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + PATTERN_GLSL)
      .replace('#include <map_fragment>', 'diffuseColor.rgb = coat();');
  };
  m.customProgramCacheKey = () => 'coat';
  return m;
}

const GEO = {};
export class Quadruped {
  /** kind: 'tiger' | 'cow' | 'goat'. opts: { colour: [r,g,b], colour2, scale, heightAt(x,z) } */
  constructor(kind, x, z, opts = {}) {
    const d = DEFS[kind]; this.kind = kind; this.d = d;
    if (!GEO[kind]) GEO[kind] = buildGeo(d);
    const { geo, P } = GEO[kind];
    this.mat = coatMaterial({ ...d, kind, col: opts.colour || d.col, col2: opts.colour2 || d.col2 });
    this.bones = P.map((p) => { const b = new THREE.Bone(); b.position.copy(p); return b; });
    this.bones.forEach((b, i) => { if (PARENT[i] >= 0) this.bones[PARENT[i]].add(b); });
    const mesh = new THREE.SkinnedMesh(geo, this.mat);
    mesh.add(this.bones[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(this.bones));
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.name = 'nature:' + kind;
    this.mesh = mesh; this.obj = new THREE.Group(); this.obj.add(mesh);
    this.s = opts.scale || 1; this.obj.scale.setScalar(this.s);
    this.pos = new THREE.Vector3(x, 0, z); this.heading = opts.heading || 0; this.hAt = opts.heightAt || (() => 0);
    this.state = 'idle'; this.stateT = 2 + Math.random() * 3; this.phase = Math.random() * 10; this.t = Math.random() * 100;
    this.speed = 0; this.target = null; this.home = { x, z, r: opts.roam || 12 }; this.roarT = 0; this.look = 0; this.lookT = 0;
    this.walkSpeed = kind === 'tiger' ? 1.4 : kind === 'cow' ? 0.8 : 0.7;
    this.rest = P.map((p) => p.clone());
    this.r = mulberry(Math.floor(x * 13 + z * 7));
  }
  /** Start a roar (tigers) or a call. */
  roar() { if (this.state !== 'roar') { this.state = 'roar'; this.stateT = 2.4; this.roarT = 0; if (this.onRoar) this.onRoar(this); } }
  walkTo(x, z) { this.target = { x, z }; this.state = 'walk'; this.stateT = 30; }
  update(dt, ctx = {}) {
    this.t += dt; this.stateT -= dt;
    const d = this.d, b = this.bones, R = this.rest, r = this.r;
    // behaviour
    if (this.state === 'walk' && this.target) {
      const dx = this.target.x - this.pos.x, dz = this.target.z - this.pos.z, dist = Math.hypot(dx, dz);
      const want = Math.atan2(dx, dz); let da = want - this.heading; da = Math.atan2(Math.sin(da), Math.cos(da));
      this.heading += Math.max(-1.2 * dt, Math.min(1.2 * dt, da));
      this.speed += ((Math.abs(da) > 1 ? 0.3 : 1) * this.walkSpeed - this.speed) * Math.min(1, dt * 2);
      if (dist < 1 || this.stateT < 0) { this.target = null; this.state = r() < 0.5 && this.kind !== 'tiger' ? 'graze' : 'idle'; this.stateT = 3 + r() * 6; }
    } else this.speed *= Math.max(0, 1 - dt * 3);
    if ((this.state === 'idle' || this.state === 'graze') && this.stateT < 0) {
      if (this.path) { this.pathI = ((this.pathI || 0) + 1) % this.path.length; const p = this.path[this.pathI]; this.walkTo(p[0], p[1]); }
      else { const a = r() * 6.283, rr = r() * this.home.r; this.walkTo(this.home.x + Math.sin(a) * rr, this.home.z + Math.cos(a) * rr); }
    }
    if (this.state === 'roar' && this.stateT < 0) { this.state = 'idle'; this.stateT = 2 + r() * 2; }
    const fx = Math.sin(this.heading), fz = Math.cos(this.heading);
    this.pos.x += fx * this.speed * dt; this.pos.z += fz * this.speed * dt;
    // ground and slope
    const L = d.L * this.s * 0.5, hf = this.hAt(this.pos.x + fx * L, this.pos.z + fz * L), hb = this.hAt(this.pos.x - fx * L, this.pos.z - fz * L);
    this.pos.y = (hf + hb) / 2;
    this.obj.position.copy(this.pos); this.obj.rotation.set(0, this.heading, 0);
    this.obj.rotateX(-Math.atan2(hf - hb, 2 * L) * 0.8);
    // gait
    const sp = this.speed / this.s, stride = d.legU + d.legL;
    this.phase += dt * (sp / (stride * 1.15)) * Math.PI;
    const amp = Math.min(1, sp / 0.9) * (this.kind === 'tiger' ? 0.5 : 0.42);
    const ph = this.phase, leg = (u, l, off, front) => {
      const s = Math.sin(ph + off), c = Math.cos(ph + off);
      b[u].rotation.x = s * amp;
      b[l].rotation.x = front ? -Math.max(0, c) * amp * 1.4 : Math.max(0, c) * amp * 1.3;
    };
    leg(B.lhu, B.lhl, 0, false); leg(B.lfu, B.lfl, Math.PI * 0.5, true); leg(B.rhu, B.rhl, Math.PI, false); leg(B.rfu, B.rfl, Math.PI * 1.5, true);
    const breathe = Math.sin(this.t * (this.state === 'roar' ? 3 : 1.6)) * 0.012;
    b[B.body].position.y = R[B.body].y + Math.abs(Math.sin(ph)) * amp * 0.04 - amp * 0.015;
    b[B.body].rotation.z = Math.sin(ph) * amp * 0.06; b[B.chest].rotation.x = breathe;
    b[B.chest].scale.set(1 + breathe, 1 + breathe, 1);
    // head: look about, graze, roar
    this.lookT -= dt; if (this.lookT < 0) { this.lookT = 1.5 + r() * 3; this.look = (r() - 0.5) * 1.2; }
    let nx = 0.05 + Math.sin(ph * 2) * amp * 0.05, ny = 0, jaw = 0, hx = 0;
    if (this.state === 'idle') ny = this.look * 0.6;
    if (this.state === 'graze') { nx = 0.9 + Math.sin(this.t * 2) * 0.05; hx = 0.3; jaw = Math.max(0, Math.sin(this.t * 7)) * 0.12; }
    if (this.state === 'roar') {
      this.roarT += dt; const k = Math.min(1, this.roarT * 3) * Math.min(1, this.stateT * 2);
      nx = -0.35 * k; hx = -0.35 * k; jaw = 0.75 * k + Math.sin(this.t * 40) * 0.04 * k; ny = Math.sin(this.roarT * 2) * 0.15;
      b[B.body].position.y -= 0.06 * k; b[B.chest].rotation.x -= 0.12 * k;
    }
    const lerpR = (o, x, y) => { o.rotation.x += (x - o.rotation.x) * Math.min(1, dt * 4); o.rotation.y += (y - o.rotation.y) * Math.min(1, dt * 3); };
    lerpR(b[B.neck], nx, ny * 0.6); lerpR(b[B.head], hx, ny * 0.4);
    b[B.jaw].rotation.x += (jaw - b[B.jaw].rotation.x) * Math.min(1, dt * 12);
    // tail swish (cows and goats flick at flies)
    const tw = this.kind === 'tiger' ? 0.25 : 0.4;
    b[B.t1].rotation.x = (this.kind === 'goat' ? -0.9 : 0.2) + Math.sin(this.t * 0.9) * 0.1;
    b[B.t1].rotation.y = Math.sin(this.t * 1.3) * tw; b[B.t2].rotation.y = Math.sin(this.t * 1.3 - 0.7) * tw; b[B.t3].rotation.y = Math.sin(this.t * 1.3 - 1.4) * tw * 1.4;
    b[B.t3].rotation.x = this.kind === 'tiger' ? -0.5 + Math.sin(this.t * 0.7) * 0.2 : 0;
  }
}

// ---- birds -----------------------------------------------------------------------------
function birdGeos(kind) {
  const egret = kind === 'egret', body = new GeoB(), wing = new GeoB();
  const col = egret ? [0.96, 0.96, 0.93] : [0.1, 0.45, 0.75];
  const L = egret ? 0.55 : 0.16, R = egret ? 0.09 : 0.04;
  body.lathe(0, 0, 0, [[0.005, -L * 0.5], [R * 0.8, -L * 0.3], [R, 0], [R * 0.8, L * 0.25], [0.005, L * 0.4]], 8, col, 1, 1, 1);
  const bg = body.build(); bg.rotateX(Math.PI / 2);
  const hb = new GeoB(), neckL = egret ? 0.22 : 0.03, hr = egret ? 0.035 : 0.035;
  hb.tube([{ p: V(0, 0, L * 0.3), r: R * 0.5, w: [0, 0, 0], c: col }, { p: V(0, neckL * 0.6, L * 0.3 + neckL * 0.6), r: R * 0.35, w: [0, 0, 0], c: col }, { p: V(0, neckL * 0.5, L * 0.3 + neckL * 1.2), r: hr, w: [0, 0, 0], c: col }], 6, 1, 1);
  const tipC = egret ? [0.85, 0.65, 0.15] : [0.1, 0.08, 0.06];
  hb.tube([{ p: V(0, neckL * 0.5, L * 0.3 + neckL * 1.2 + hr * 0.8), r: hr * 0.4, w: [0, 0, 0], c: tipC }, { p: V(0, neckL * 0.45, L * 0.3 + neckL * 1.2 + (egret ? 0.13 : 0.07)), r: 0.003, w: [0, 0, 0], c: tipC }], 4, 1, 1);
  if (!egret) hb.lathe(0, -0.005, L * 0.05, [[0.005, -0.06], [R * 0.95, -0.02], [R * 0.95, 0.05], [0.005, 0.07]], 6, [0.85, 0.45, 0.12], 1); // orange breast
  if (egret) for (const s of [-1, 1]) hb.tube([{ p: V(s * 0.03, -0.03, -L * 0.2), r: 0.008, w: [0, 0, 0], c: [0.15, 0.15, 0.12] }, { p: V(s * 0.03, -0.06, -L * 0.75), r: 0.006, w: [0, 0, 0], c: [0.15, 0.15, 0.12] }], 3, 1, 1);
  const hg = hb.build(); hg.deleteAttribute('aWind'); bg.deleteAttribute('aWind');
  const bodyGeo = mergeGeometries([bg.toNonIndexed(), hg.toNonIndexed()]);
  // wing: a tapered quad pair along +x (hinged at x = 0)
  const span = egret ? 0.75 : 0.2, chord = egret ? 0.26 : 0.08, wc = egret ? [0.97, 0.97, 0.95] : [0.08, 0.38, 0.7];
  wing.quad(V(0, 0, chord * 0.5), V(span * 0.5, 0, chord * 0.45), V(span * 0.5, 0, -chord * 0.5), V(0, 0, -chord * 0.5), 1, wc);
  wing.quad(V(span * 0.5, 0, chord * 0.45), V(span, 0, chord * 0.1), V(span, 0, -chord * 0.2), V(span * 0.5, 0, -chord * 0.5), 1, wc);
  const wg = wing.build(); wg.deleteAttribute('aWind');
  return { bodyGeo, wingGeo: wg };
}

export class Birds {
  /** zones: [{ kind, n, cx, cz, r, y }] */
  constructor(scene, flocks) {
    this.flocks = []; const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide });
    const r = mulberry(99);
    for (const f of flocks) {
      const { bodyGeo, wingGeo } = birdGeos(f.kind);
      const body = new THREE.InstancedMesh(bodyGeo, mat, f.n), wl = new THREE.InstancedMesh(wingGeo, mat, f.n), wr = new THREE.InstancedMesh(wingGeo, mat, f.n);
      for (const m of [body, wl, wr]) { m.frustumCulled = false; m.castShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.name = 'nature:birds'; scene.add(m); }
      const birds = [];
      for (let i = 0; i < f.n; i++) {
        const a = r() * 6.283, d = r() * f.r;
        birds.push({ p: V(f.cx + Math.sin(a) * d, f.y + r() * 6, f.cz + Math.cos(a) * d), v: V(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(f.kind === 'egret' ? 6 : 9), ph: r() * 6.28, perch: 0, glide: 0 });
      }
      this.flocks.push({ ...f, body, wl, wr, birds });
    }
    this._m = new THREE.Matrix4(); this._w = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._s = V(1, 1, 1); this._a = V(0, 0, 0);
  }
  update(dt, t) {
    const sep = V(0, 0, 0), ali = V(0, 0, 0), coh = V(0, 0, 0), tmp = V(0, 0, 0);
    for (const f of this.flocks) {
      const egret = f.kind === 'egret', maxV = egret ? 7 : 11;
      for (let i = 0; i < f.birds.length; i++) {
        const b = f.birds[i];
        sep.set(0, 0, 0); ali.set(0, 0, 0); coh.set(0, 0, 0); let n = 0;
        if (egret) for (const o of f.birds) { if (o === b) continue; tmp.subVectors(b.p, o.p); const d = tmp.length(); if (d < 12) { n++; ali.add(o.v); coh.add(o.p); if (d < 3) sep.addScaledVector(tmp, 1 / (d * d + 0.1)); } }
        const acc = this._a.set(0, 0, 0);
        if (n) { acc.addScaledVector(ali.multiplyScalar(1 / n).sub(b.v), 0.6); acc.addScaledVector(coh.multiplyScalar(1 / n).sub(b.p), 0.12); acc.addScaledVector(sep, 6); }
        // stay over the area, at height, and circle
        tmp.set(f.cx - b.p.x, 0, f.cz - b.p.z); const dc = tmp.length();
        if (dc > f.r * 0.6) acc.addScaledVector(tmp, (dc - f.r * 0.6) * 0.02);
        acc.x += -b.v.z * 0.15; acc.z += b.v.x * 0.15;
        acc.y += (f.y + Math.sin(t * 0.3 + i) * (egret ? 4 : 1) - b.p.y) * 0.5 - b.v.y * 0.6;
        if (!egret) { acc.x += Math.sin(t * 1.3 + i * 2) * 4; acc.z += Math.cos(t * 1.1 + i) * 4; }
        b.v.addScaledVector(acc, dt);
        const sp = b.v.length(); if (sp > maxV) b.v.multiplyScalar(maxV / sp); if (sp < maxV * 0.45) b.v.multiplyScalar((maxV * 0.45) / Math.max(0.01, sp));
        b.p.addScaledVector(b.v, dt);
        // pose: heading + bank, wing beat (egrets: slow beats with glides)
        const yaw = Math.atan2(b.v.x, b.v.z), pitch = -Math.atan2(b.v.y, Math.hypot(b.v.x, b.v.z)) * 0.5, bank = Math.max(-0.6, Math.min(0.6, (acc.x * b.v.z - acc.z * b.v.x) * -0.03));
        this._q.setFromEuler(this._e.set(pitch, yaw, bank, 'YXZ'));
        this._m.compose(b.p, this._q, this._s);
        f.body.setMatrixAt(i, this._m);
        b.ph += dt * (egret ? 5.5 : 22);
        const glide = egret ? Math.max(0, Math.sin(t * 0.4 + i)) : 0;
        const flap = Math.sin(b.ph) * (egret ? 0.75 : 0.9) * (1 - glide * 0.85) + 0.1;
        this._w.makeRotationZ(flap); f.wl.setMatrixAt(i, tmp4(this._m, this._w, 0.02));
        this._w.makeRotationZ(Math.PI - flap); f.wr.setMatrixAt(i, tmp4(this._m, this._w, -0.02));
      }
      f.body.instanceMatrix.needsUpdate = f.wl.instanceMatrix.needsUpdate = f.wr.instanceMatrix.needsUpdate = true;
    }
  }
}
const _t4 = new THREE.Matrix4(), _o4 = new THREE.Matrix4();
function tmp4(m, w, x) { _o4.makeTranslation(x, 0.02, 0.02); return _t4.multiplyMatrices(m, _o4).multiply(w); }

// ---- fireflies -------------------------------------------------------------------------
export class Fireflies {
  constructor(scene, area, n, heightAt) {
    const pos = new Float32Array(n * 3), ph = new Float32Array(n), r = mulberry(4);
    for (let i = 0; i < n; i++) {
      const x = area[0] + r() * (area[2] - area[0]), z = area[1] + r() * (area[3] - area[1]);
      pos[i * 3] = x; pos[i * 3 + 1] = Math.max(heightAt(x, z), -0.2) + 0.4 + r() * 2.5; pos[i * 3 + 2] = z; ph[i] = r() * 100;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
    this.u = { uTime: WIND.uTime, uNight: { value: 0 }, uScale: { value: 300 } };
    const m = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uTime; uniform float uScale; uniform float uNight; attribute float aPh; varying float vA;
        void main(){ vec3 p = position; float t = uTime * 0.35 + aPh;
          p += vec3(sin(t * 1.3) * 1.2, sin(t * 0.9) * 0.5, cos(t * 1.1) * 1.2);
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          float blink = smoothstep(0.55, 1.0, sin(uTime * (1.7 + fract(aPh) * 1.5) + aPh * 3.0));
          vA = blink * uNight * smoothstep(90.0, 20.0, -mv.z);
          gl_PointSize = uScale * 0.06 / max(1.0, -mv.z) * (0.6 + blink); }`,
      fragmentShader: `varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vec3(0.75, 1.0, 0.3) * a * vA * 2.0, a * vA); }`,
    });
    this.pts = new THREE.Points(g, m); this.pts.frustumCulled = false; this.pts.name = 'nature:fireflies'; scene.add(this.pts);
  }
  update(night, h) { this.u.uNight.value = night; this.u.uScale.value = h; this.pts.visible = night > 0.05; }
}
