// Period vehicle models, made in code: lofted bodies, swept mudguards, lathe lamps and
// wheels, chrome, glass and clear-coated paint. Each type builds a template once per
// colour; instances share its geometry. Local frame: +z forward, +x is the vehicle's
// left (kerb side), y up, origin on the ground at the vehicle's centre.
import * as THREE from 'three';
import { Kit, BOX, rbox, CYL, CONE, SPH, HEMI, TORUS, bodyLoft, superRing, loft, sweepYZ, crownSection, arc, quad, tyre, latheZ, latheY, tube } from './geo.js';
import { M, TINT, LOMAT, decal } from './mats.js';
import { makeRider } from './figure.js';

const _bc = new THREE.Color();
/** Bakes a posed placeholder figure into a kit (seated passengers that never move). */
function bakeRider(k, r) {
  const f = makeRider({ seed: Math.floor(r.x * 977 + r.z * 131 + 7) * 7919 });
  f.pose(r.pose, 0); f.root.position.set(r.x, r.y, r.z); f.root.rotation.y = r.ry || 0; f.root.updateMatrixWorld(true);
  f.root.traverse((o) => { if (o.isMesh) k.addM('skin', o.geometry, o.matrixWorld, '#ffffff', true); });
}

const PI = Math.PI;

// ---- templates ---------------------------------------------------------------
class Tpl {
  constructor() { this.k = new Kit(); this.doors = []; this.parts = []; this.wheels = []; this.rigs = []; this.wk = {}; this.decals = []; this.head = []; this.tail = []; this.extra = {}; }
  /** Door panel hinged at [x,y,z]; side +1 (left, +x) or -1 (right). */
  door(side, hinge, fn) { const k = new Kit(); fn(k); this.doors.push({ side, hinge, k }); }
  /** A detachable part (falls off when damaged). */
  part(name, c, fn) { const k = new Kit(); fn(k); this.parts.push({ name, c, k }); }
  /** Wheel using wheel kit `key` at x,y,z. steer: front wheel. body: rides on the sprung body (bicycles). */
  wheel(key, x, y, z, o = {}) { this.wheels.push({ key, x, y, z, r: o.r || y, steer: !!o.steer, body: !!o.body, spin: o.spin ?? 1 }); }
  /** Plane with a lettering material, sized w x h, facing +x (side) or +z. */
  sign(mat, x, y, z, w, h, ry = 0) { this.decals.push({ mat, x, y, z, w, h, ry }); }
}
const T_CACHE = new Map();
/** Compiled template for type + colour. */
export function template(type, color, variant = 0) {
  const key = type + '|' + color + '|' + variant;
  let t = T_CACHE.get(key);
  if (t) return t;
  const T = new Tpl();
  BUILD[type](T, color, variant);
  for (const r of T.rigs) if (r.static) bakeRider(T.k, r);
  T.rigs = T.rigs.filter((r) => !r.static);
  const shift = (k, x, y, z) => { const m = new THREE.Matrix4().makeTranslation(-x, -y, -z); const o = new Kit(); o.absorb(k, m); return o; };
  const wheelGeo = {}; for (const [k, kit] of Object.entries(T.wk)) wheelGeo[k] = kit.merge();
  // distant LOD: everything in one geometry
  const all = new Kit(); all.absorb(T.k);
  for (const d of T.doors) all.absorb(d.k);
  for (const p of T.parts) all.absorb(p.k);
  for (const w of T.wheels) all.absorb(T.wk[w.key], new THREE.Matrix4().makeTranslation(w.x, w.y, w.z).multiply(new THREE.Matrix4().makeRotationY(w.x < 0 ? PI : 0)));
  t = {
    stat: T.k.merge(),
    doors: T.doors.map((d) => ({ side: d.side, hinge: d.hinge, geo: shift(d.k, ...d.hinge).merge() })),
    parts: T.parts.map((p) => ({ name: p.name, c: p.c, geo: shift(p.k, ...p.c).merge() })),
    wheels: T.wheels, wheelGeo, rigs: T.rigs, decals: T.decals, head: T.head, tail: T.tail, extra: T.extra,
    lo: all.flat(TINT),
  };
  T_CACHE.set(key, t);
  return t;
}
const meshes = (geos, parent, shadow = true) => {
  for (const [k, g] of Object.entries(geos)) { const m = new THREE.Mesh(g, M[k]); m.castShadow = shadow && k !== 'glass'; parent.add(m); }
};
/**
 * Builds an instance: { root, body, hi, lo, doors, parts, wheels, decals, t }.
 * root holds position and heading; body is the sprung part (pitch/roll/heave).
 */
export function instantiate(t) {
  const root = new THREE.Group(), body = new THREE.Group(), hi = new THREE.Group();
  root.add(body); body.add(hi);
  meshes(t.stat, hi);
  for (const d of t.decals) {
    const m = new THREE.Mesh(PLANE(), d.mat); m.position.set(d.x, d.y, d.z); m.rotation.y = d.ry; m.scale.set(d.w, d.h, 1); hi.add(m);
  }
  const doors = t.doors.map((d) => { const g = new THREE.Group(); g.position.set(...d.hinge); meshes(d.geo, g); hi.add(g); return { g, side: d.side, a: 0, want: 0, t: 0 }; });
  const parts = t.parts.map((p) => { const g = new THREE.Group(); g.position.set(...p.c); meshes(p.geo, g); hi.add(g); return { g, name: p.name, c: p.c, dmg: 0, off: false }; });
  const wheels = t.wheels.map((w) => {
    const steer = new THREE.Group(), side = new THREE.Group(), roll = new THREE.Group();
    steer.position.set(w.x, w.y, w.z); side.rotation.y = w.x < 0 ? PI : 0;
    steer.add(side); side.add(roll); meshes(t.wheelGeo[w.key], roll);
    (w.body ? hi : root).add(steer);
    return { steer, roll, r: w.r, isSteer: w.steer, sign: (w.x < 0 ? -1 : 1) * w.spin, y: w.y, x: w.x, z: w.z, body: w.body, off: false };
  });
  const lo = new THREE.Mesh(t.lo, LOMAT); lo.castShadow = true; lo.visible = false; root.add(lo);
  return { root, body, hi, lo, doors, parts, wheels, t };
}
let _plane = null;
const PLANE = () => _plane || (_plane = new THREE.PlaneGeometry(1, 1).rotateY(PI / 2)); // faces +x

// ---- shared pieces -------------------------------------------------------------
const BLACK = '#121212', CHROME = '#e9e9e6', DARK = '#1c1c1e', RUB = '#191919';

/** Wheel kits, axis along x, hub facing +x. */
function wheelKit(T, key, R, w, style, col = '#1a1a1a', o = {}) {
  if (T.wk[key]) return;
  const k = new Kit(), h = style === 'cycle' ? 0.035 : style === 'cart' ? 0.05 : style === 'tram' ? 0 : R * 0.34;
  if (style === 'tram' || style === 'loco') {
    k.add('steel', CYL(28), 0, 0, 0, '#3a3a3c', 0, 0, PI / 2, R, w, R);
    k.add('steel', CYL(28), -w * 0.45, 0, 0, '#2c2c2e', 0, 0, PI / 2, R * 1.08, w * 0.15, R * 1.08); // flange
    if (style === 'loco') {
      for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; k.add('steel', BOX(), w * 0.52, Math.cos(a) * R * 0.48, Math.sin(a) * R * 0.48, col, a, 0, 0, 0.05, R * 0.82, 0.07); }
      k.add('steel', CYL(20), w * 0.52, 0, 0, col, 0, 0, PI / 2, R * 0.86, 0.06, R * 0.86).add('steel', CYL(20), w * 0.55, 0, 0, '#d8d4c8', 0, 0, PI / 2, R * 0.97, 0.03, R * 0.97);
      k.add('steel', CYL(12), w * 0.56, -R * 0.45, 0, col, 0, 0, PI / 2, R * 0.38, 0.08, R * 0.25); // counterweight
      k.add('chrome', CYL(10), w * 0.6, 0, 0, '#b8b4a8', 0, 0, PI / 2, 0.12, 0.1, 0.12);
    } else k.add('chrome', CYL(10), w * 0.52, 0, 0, '#8a8a8a', 0, 0, PI / 2, R * 0.35, 0.05, R * 0.35);
    T.wk[key] = k; return;
  }
  // tyre
  k.add('rubber', tyre(R, w, h || 0.04, style === 'cycle' ? 24 : 28), 0, 0, 0, style === 'cart' ? '#3a3632' : RUB);
  if (o.whitewall) k.add('rubber', TORUS(R - h * 0.55, h * 0.16, 6, 28), w * 0.42, 0, 0, '#ece8de', 0, PI / 2, 0);
  const ri = R - h;
  if (style === 'disc') { // pressed steel disc with chrome hub cap
    k.add('paint', latheY('disc' + ri, [[ri * 0.96, -w * 0.3], [ri, -w * 0.1], [ri * 0.92, w * 0.18], [ri * 0.55, w * 0.26], [ri * 0.3, w * 0.38], [0.001, w * 0.4]]), 0, 0, 0, col, 0, 0, -PI / 2);
    k.add('chrome', SPH(14, 8), w * 0.42, 0, 0, CHROME, 0, 0, 0, 0.06, ri * 0.32, ri * 0.32);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; k.add('chrome', SPH(6, 4), w * 0.34, Math.cos(a) * ri * 0.5, Math.sin(a) * ri * 0.5, CHROME, 0, 0, 0, 0.012, 0.018, 0.018); }
  } else if (style === 'wire') {
    k.add('chrome', TORUS(ri * 0.95, 0.025, 6, 28), 0, 0, 0, col === 'chrome' ? CHROME : col, 0, PI / 2, 0);
    for (let i = 0; i < 32; i++) { const a = (i / 32) * PI * 2, o2 = (i % 2 ? 1 : -1) * w * 0.25; k.add('chrome', CYL(4), o2 * 0.5, Math.cos(a) * ri * 0.5, Math.sin(a) * ri * 0.5, '#d8d8d4', a, 0, (i % 2 ? 1 : -1) * 0.25, 0.006, ri * 0.92, 0.006); }
    k.add('chrome', latheY('wh' + ri, [[0.001, w * 0.5], [ri * 0.22, w * 0.42], [ri * 0.26, 0], [ri * 0.22, -w * 0.3]]), 0, 0, 0, CHROME, 0, 0, -PI / 2);
    k.add('chrome', BOX(), w * 0.52, 0, 0, CHROME, 0, 0, 0, 0.04, ri * 0.55, 0.05).add('chrome', BOX(), w * 0.52, 0, 0, CHROME, 0, 0, 0, 0.04, 0.05, ri * 0.55); // knock-off
  } else if (style === 'artillery' || style === 'cart' || style === 'cycle') {
    const n = style === 'cycle' ? 32 : style === 'cart' ? 12 : 10, sw = style === 'cycle' ? 0.004 : style === 'cart' ? 0.03 : 0.035, mat = style === 'cycle' ? 'chrome' : style === 'cart' ? 'wood' : 'paint';
    k.add(style === 'cycle' ? 'chrome' : mat, TORUS(ri * 0.97, style === 'cycle' ? 0.012 : 0.035, 6, 32), 0, 0, 0, style === 'cycle' ? '#c8c8c4' : col, 0, PI / 2, 0);
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; k.add(mat, CYL(5), 0, Math.cos(a) * ri * 0.5, Math.sin(a) * ri * 0.5, style === 'cycle' ? '#cfcfcb' : col, a, 0, 0, sw, ri * 0.95, sw * (style === 'cycle' ? 1 : 1.4)); }
    const hub = style === 'cycle' ? 0.03 : ri * 0.2;
    k.add(style === 'cycle' ? 'chrome' : mat === 'wood' ? 'steel' : 'chrome', CYL(12), 0, 0, 0, style === 'cart' ? '#3a3836' : CHROME, 0, 0, PI / 2, hub, w * 1.1, hub);
  }
  T.wk[key] = k;
}

/** Mudguard swept over a wheel (centre z wz, radius R) at x, optionally trailing to a running board. */
function fender(k, mat, x, wz, R, fw, col, kind) {
  const ra = R + 0.08;
  let path;
  if (kind === 'front') {
    path = arc(wz, R, ra, 0.18, 2.55, 14);
    const e = path[path.length - 1];
    path = path.concat(quad(e, [wz - R - 0.25, R + 0.18], [wz - R - 0.62, 0.5], 6));
  } else if (kind === 'rear') path = arc(wz, R, ra, 0.3, 2.95, 16);
  else if (kind === 'cycle') path = arc(wz, R, ra, 0.4, 2.4, 12);
  else path = arc(wz, R, ra, 0.15, 3.0, 16);
  k.add(mat, sweepYZ(path, crownSection(fw, 0.03, kind === 'flat' ? 0.02 : 0.07)), x, 0, 0, col);
}
/** Headlamp bowl + lens as a detachable part at x,y,z, radius r. */
function headlamp(T, name, x, y, z, r, col = CHROME) {
  T.part(name, [x, y, z], (k) => {
    k.add('chrome', latheZ('hl' + r, [[0.001, -r * 1.05], [r * 0.6, -r * 0.95], [r * 0.95, -r * 0.45], [r, 0], [r * 0.96, r * 0.18]]), x, y, z, col);
    k.add('lampH', CYL(20), x, y, z + r * 0.12, '#ffffff', PI / 2, 0, 0, r * 0.9, 0.02, r * 0.9);
    k.add('chrome', TORUS(r * 0.94, r * 0.07, 6, 20), x, y, z + r * 0.15, CHROME);
  });
  T.head.push([x, y, z + r * 0.2]);
}
function tailLamp(T, x, y, z) { T.k.add('chrome', CYL(10), x, y, z, CHROME, PI / 2, 0, 0, 0.06, 0.06, 0.06).add('lampT', SPH(10, 6), x, y, z - 0.03, '#ffffff', 0, 0, 0, 0.055, 0.055, 0.03); T.tail.push([x, y, z - 0.05]); }
function bumper(T, name, z, y, w, col = CHROME, mat = 'chrome') {
  const s = Math.sign(z);
  T.part(name, [0, y, z], (k) => {
    k.add(mat, rbox(w, 0.075, 0.05, 0.02), 0, y + 0.05, z, col).add(mat, rbox(w * 0.98, 0.075, 0.05, 0.02), 0, y - 0.05, z, col);
    for (const sx of [-1, 1]) { k.add(mat, rbox(0.06, 0.24, 0.07, 0.025), sx * w * 0.32, y, z + s * 0.02, col).add('steel', BOX(), sx * w * 0.32, y, z - s * 0.12, DARK, 0, 0, 0, 0.04, 0.04, 0.22); }
  });
}
function plate(T, text, x, y, z, ry) { T.sign(decal(text, { bg: '#101010', fg: '#e8e4d8', w: 256, h: 64, font: 'bold 40px Georgia, serif', border: '#d8d4c8' }), x, y, z, 0.42, 0.11, ry); }
const PLATES = ['CAL 4417', 'BLA 2091', 'CAL 1938', 'WBC 507', 'CAL 7266', 'BLA 1140'];
const pickV = (a, v) => a[Math.abs(v | 0) % a.length];

// ---- saloon family ---------------------------------------------------------------
/**
 * 1930s saloon. P: R, wf, wr, tw (wheel x), bw (body half width), yb, yt (beltline),
 * zr (rear), zc (scuttle), zg (radiator), hw (bonnet half width), ht (bonnet top),
 * zcr (cabin rear), zwt/zwb (windscreen top/bottom z), ry (roof), tp (tumblehome),
 * col, roof, wing, grilleH, lampR, wheel ('disc'|'wire'|'artillery'), doors4.
 */
function saloon(T, P) {
  const { R, wf, wr, tw, bw, yb, yt, zr, zc, zg, hw, ht, zcr, zwt, zwb, ry, tp = 0.86, col, roof = col, wing = BLACK } = P;
  const k = T.k;
  // body tub + scuttle + bonnet as one smooth loft
  const st = [
    [zr - 0.04, bw * 0.55, yb + 0.16, yt - 0.18, 3], [zr, bw * 0.82, yb + 0.07, yt - 0.06, 3.5], [zr + 0.18, bw * 0.97, yb + 0.01, yt - 0.01, 4.2], [zr + 0.5, bw, yb, yt, 4.6],
    [zc - 0.2, bw, yb, yt, 4.6], [zc, bw * 0.97, yb + 0.02, yt, 4.4], [zc + 0.22, hw + 0.04, yb + 0.1, ht + 0.01, 3.4], [zc + 0.35, hw, yb + 0.12, ht, 3.2],
    [zg - 0.05, hw * 0.97, yb + 0.12, ht - 0.05, 3.2], [zg, hw * 0.9, yb + 0.14, ht - 0.07, 3],
  ];
  k.add('paint', bodyLoft(st, 32), 0, 0, 0, col);
  // greenhouse: dark glass band with a raked screen and sloped back light
  const a = bw * 0.95, gy = yt - 0.03;
  k.add('glass', bodyLoft([[zcr - 0.22, a * 0.97, gy, gy + 0.03, 5, tp], [zcr, a, gy, ry, 5, tp], [zwt, a, gy, ry, 5, tp], [zwb, a * 0.99, gy, gy + 0.03, 5, tp]], 28), 0, 0, 0, '#ffffff');
  // roof
  const rw = a * tp + 0.02;
  k.add('paint', bodyLoft([[zcr - 0.3, rw * 0.8, ry - 0.06, ry + 0.02, 3], [zcr - 0.04, rw, ry - 0.05, ry + 0.08, 3.2], [zwt + 0.02, rw, ry - 0.05, ry + 0.08, 3.2], [zwt + 0.12, rw * 0.92, ry - 0.03, ry + 0.03, 3]], 28), 0, 0, 0, roof);
  // pillars
  const ph = ry - gy, lean = Math.atan((a - a * tp) / ph), xm = (a * (1 + tp)) / 2 + 0.008;
  const rakeA = Math.atan((zwb - zwt) / ph), rakeC = Math.atan((zcr - (zcr - 0.22)) / ph);
  for (const sx of [-1, 1]) {
    k.add('paint', BOX(), sx * xm, gy + ph / 2, (zwt + zwb) / 2 - 0.01, roof, -rakeA, 0, sx * lean, 0.035, ph * 1.04, 0.07);
    k.add('paint', BOX(), sx * xm, gy + ph / 2, P.zb ?? (zcr + zwt) / 2, roof, 0, 0, sx * lean, 0.03, ph, 0.08);
    k.add('paint', BOX(), sx * xm, gy + ph / 2, zcr - 0.08, roof, rakeC, 0, sx * lean, 0.03, ph, 0.2);
    k.add('chrome', BOX(), sx * (bw + 0.004), yt - 0.035, (zcr + zwb) / 2 - 0.05, CHROME, 0, 0, 0, 0.012, 0.018, zwb - zcr + 0.3); // belt moulding
  }
  // bonnet: centre hinge, side louvres
  k.add('chrome', BOX(), 0, ht + 0.004, (zc + zg) / 2 + 0.15, CHROME, 0, 0, 0, 0.025, 0.012, zg - zc - 0.35);
  for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) k.add('flat', BOX(), sx * (hw + 0.005), (yb + ht) / 2 + 0.05, zc + 0.5 + i * 0.085, '#0c0c0c', 0, 0, 0, 0.012, 0.16, 0.022);
  // radiator shell + grille + mascot
  const gh = P.grilleH || 0.55, gw = hw * 0.88, gyc = yb + 0.14 + gh / 2 - 0.02;
  k.add('chrome', rbox(gw * 2 + 0.06, gh + 0.06, 0.09, 0.035), 0, gyc, zg + 0.02, CHROME).add('grille', BOX(), 0, gyc, zg + 0.07, '#ffffff', 0, 0, 0, gw * 2 - 0.02, gh - 0.04, 0.012);
  k.add('chrome', CYL(10), 0, gyc + gh / 2 + 0.07, zg + 0.01, CHROME, 0, 0, 0, 0.03, 0.06, 0.03);
  if (P.mascot) k.add('chrome', CONE(0.15, 6), 0, gyc + gh / 2 + 0.15, zg + 0.03, CHROME, -0.6, 0, 0, 0.03, 0.12, 0.05);
  // wings, running boards, valances
  for (const sx of [-1, 1]) {
    fender(k, 'paint', sx * tw, wf, R, P.fwF || 0.3, wing, 'front');
    fender(k, 'paint', sx * (tw + 0.02), wr, R, P.fwR || 0.28, wing, 'rear');
    const b0 = wr + R + 0.12, b1 = wf - R - 0.62;
    k.add('paint', BOX(), sx * (tw + 0.02), 0.47, (b0 + b1) / 2, wing, 0, 0, 0, 0.3, 0.035, b1 - b0 + 0.02).add('rubber', BOX(), sx * (tw + 0.02), 0.49, (b0 + b1) / 2, '#2a2a2a', 0, 0, 0, 0.26, 0.01, b1 - b0 - 0.08);
    k.add('chrome', BOX(), sx * (tw + 0.17), 0.47, (b0 + b1) / 2, CHROME, 0, 0, 0, 0.01, 0.03, b1 - b0);
    k.add('paint', BOX(), sx * (bw - 0.03), (0.47 + yb) / 2 + 0.01, (b0 + b1) / 2, wing, 0, 0, 0, 0.04, yb - 0.45, b1 - b0); // valance
    k.add('paint', BOX(), sx * (hw + 0.12), yb + 0.02, zc + 0.6, wing, 0, 0, 0, 0.26, 0.03, zg - zc - 0.45); // apron under bonnet
  }
  // chassis dumb irons, axle beams, exhaust
  k.add('steel', BOX(), 0, R, wf, DARK, 0, 0, 0, tw * 2 - 0.2, 0.06, 0.06).add('steel', BOX(), 0, R, wr, DARK, 0, 0, 0, tw * 2 - 0.1, 0.09, 0.09);
  k.add('steel', CYL(8), -0.4, 0.3, zr + 0.2, '#2a2a2a', PI / 2, 0, 0, 0.03, 0.8, 0.03);
  // lamps, bumpers
  const lr = P.lampR || 0.11, lx = hw + 0.08, ly = ht - 0.08, lz = zg + 0.1;
  k.add('chrome', tube([[-lx, ly - 0.12, lz - 0.02], [0, ly - 0.15, lz + 0.02], [lx, ly - 0.12, lz - 0.02]], 0.014, 12, 5), 0, 0, 0, CHROME);
  headlamp(T, 'lampL', lx, ly, lz, lr); headlamp(T, 'lampR', -lx, ly, lz, lr);
  for (const sx of [-1, 1]) k.add('chrome', SPH(8, 6), sx * (tw + 0.05), R + 0.42, wf + 0.12, CHROME, 0, 0, 0, 0.045, 0.045, 0.06); // side lamps on wings
  tailLamp(T, -(tw - 0.1), yb + 0.18, zr - 0.02); tailLamp(T, tw - 0.1, yb + 0.18, zr - 0.02);
  bumper(T, 'bumperF', zg + 0.32, 0.47, tw * 2 + 0.22);
  bumper(T, 'bumperR', zr - 0.2, 0.47, tw * 2 + 0.18);
  // doors: front pair hinged at the scuttle (driver on the right)
  const dz0 = P.dz0 ?? (zcr + zwb) / 2 + 0.05, dz1 = zwb - 0.02;
  for (const sx of [-1, 1]) {
    T.door(sx, [sx * (bw + 0.01), (yb + yt) / 2, dz1], (d) => {
      d.add('paint', rbox(0.03, yt - yb - 0.06, dz1 - dz0, 0.012), sx * (bw + 0.012), (yb + yt) / 2, (dz0 + dz1) / 2, col);
      d.add('glass', BOX(), sx * (bw * 0.97), gy + (ry - gy) * 0.42, (dz0 + dz1) / 2 + 0.02, '#ffffff', 0, 0, sx * lean, 0.02, (ry - gy) * 0.78, dz1 - dz0 - 0.1);
      d.add('chrome', BOX(), sx * (bw + 0.035), yt - 0.13, dz0 + 0.1, CHROME, 0, 0, 0, 0.03, 0.025, 0.11);
    });
    if (P.doors4) { // rear door shut lines + handle
      k.add('flat', BOX(), sx * (bw + 0.006), (yb + yt) / 2, dz0 - 0.02, '#0a0a0a', 0, 0, 0, 0.01, yt - yb - 0.06, 0.012);
      k.add('chrome', BOX(), sx * (bw + 0.02), yt - 0.13, dz0 - 0.12, CHROME, 0, 0, 0, 0.025, 0.025, 0.1);
    }
  }
  // spare wheel on the tail with a cover
  if (P.spare !== false) T.part('spare', [0, 0.82, zr - 0.18], (p) => { p.absorb(T.wk.w, new THREE.Matrix4().makeTranslation(0, 0.82, zr - 0.2).multiply(new THREE.Matrix4().makeRotationY(-PI / 2))); p.add('paint', CYL(24), 0, 0.82, zr - 0.3, col, PI / 2, 0, 0, R * 0.82, 0.05, R * 0.82); });
  plate(T, pickV(PLATES, P.v), 0, 0.62, zr - 0.33, PI / 2);
  // front and rear wheels
  for (const sx of [-1, 1]) { T.wheel('w', sx * tw, R, wf, { steer: true }); T.wheel('w', sx * tw, R, wr); }
}
const SALOON = { R: 0.36, wf: 1.36, wr: -1.32, tw: 0.69, bw: 0.8, yb: 0.52, yt: 1.13, zr: -2.08, zc: 0.52, zg: 1.86, hw: 0.42, ht: 1.1, zcr: -1.52, zwt: 0.36, zwb: 0.5, ry: 1.7, doors4: true };

const BUILD = {
  sedan(T, col, v) {
    wheelKit(T, 'w', 0.36, 0.15, 'disc', v % 2 ? '#1a1a1a' : col);
    saloon(T, { ...SALOON, col, v, wing: v % 3 === 0 ? col : BLACK });
  },
  taxi(T, col, v) {
    wheelKit(T, 'w', 0.36, 0.15, 'disc', '#1a1a1a');
    saloon(T, { ...SALOON, col, v, ry: 1.76, roof: '#d9a62a', wing: BLACK });
    T.sign(decal('TAXI', { bg: '#e2b22c', fg: '#141414', w: 256, h: 96, font: 'bold 70px Georgia, serif', glow: true }), 0.161, 1.94, 0.22, 0.46, 0.15, 0);
    T.sign(decal('TAXI', { bg: '#e2b22c', fg: '#141414', w: 256, h: 96, font: 'bold 70px Georgia, serif', glow: true }), -0.161, 1.94, 0.22, 0.46, 0.15, PI);
    T.k.add('paint', rbox(0.32, 0.17, 0.5, 0.03), 0, 1.94, 0.22, '#e2b22c');
    T.k.add('chrome', BOX(), 0.62, 1.3, 0.7, CHROME, 0, 0, 0, 0.02, 0.22, 0.02).add('paint', BOX(), 0.62, 1.44, 0.76, '#c22a1a', 0, 0, 0, 0.015, 0.1, 0.14); // meter flag
  },
  police(T, col, v) {
    wheelKit(T, 'w', 0.37, 0.16, 'disc', '#151515');
    saloon(T, { ...SALOON, col, v, zr: -2.18, zg: 1.98, wf: 1.45, R: 0.37, roof: col, wing: '#0e0e10', grilleH: 0.6 });
    T.k.add('paint', rbox(0.62, 0.16, 0.26, 0.03), 0, 1.86, 0.1, '#e8e4d8');
    const m = decal('POLICE', { bg: '#e8e4d8', fg: '#14203a', w: 384, h: 96, font: 'bold 72px Georgia, serif', glow: true });
    T.sign(m, 0, 1.86, 0.231, 0.58, 0.13, -PI / 2); T.sign(m, 0, 1.86, -0.031, 0.58, 0.13, PI / 2);
    T.k.add('chrome', latheY('bell', [[0.001, 0.12], [0.03, 0.11], [0.06, 0.04], [0.09, -0.04], [0.1, -0.06]]), -0.28, 0.66, 2.34, '#e0c070'); // brass bell
    T.k.add('chrome', latheZ('spot', [[0.001, -0.1], [0.07, -0.06], [0.08, 0.04]]), -0.78, 1.5, 0.45, CHROME);
  },
  limo(T, col, v) {
    wheelKit(T, 'w', 0.42, 0.17, 'wire', 'chrome', { whitewall: true });
    const P = { ...SALOON, col, v, R: 0.42, wf: 1.98, wr: -1.78, tw: 0.76, bw: 0.88, yb: 0.56, yt: 1.2, zr: -2.85, zc: 0.82, zg: 2.62, hw: 0.45, ht: 1.24, zcr: -2.05, zwt: 0.62, zwb: 0.78, ry: 1.86, zb: -0.55, roof: '#0e0e10', wing: '#0e0e10', grilleH: 0.7, lampR: 0.15, mascot: true, spare: false, fwF: 0.34, fwR: 0.32 };
    saloon(T, P);
    T.k.add('flat', BOX(), 0.88, 1.0, -1.25, '#0a0a0a', 0, 0, 0, 0.01, 0.55, 0.012).add('flat', BOX(), -0.88, 1.0, -1.25, '#0a0a0a', 0, 0, 0, 0.01, 0.55, 0.012);
    T.k.add('paint', rbox(1.45, 0.62, 0.55, 0.06), 0, 0.95, -3.05, '#0e0e10').add('chrome', BOX(), 0, 1.28, -3.05, CHROME, 0, 0, 0, 1.3, 0.02, 0.5); // luggage trunk
    for (const sx of [-1, 1]) T.part(sx > 0 ? 'spareL' : 'spareR', [sx * 0.88, 0.86, 0.78], (p) => { p.absorb(T.wk.w, new THREE.Matrix4().makeTranslation(sx * 0.9, 0.86, 0.8).multiply(new THREE.Matrix4().makeRotationY(sx * 0.18))); p.add('paint', CYL(24), sx * 0.99, 0.86, 0.8, '#0e0e10', 0, sx * 0.18, PI / 2, 0.36, 0.06, 0.36); });
  },
  roadster(T, col, v) {
    wheelKit(T, 'w', 0.37, 0.14, 'wire', 'chrome');
    const k = T.k, R = 0.37, tw = 0.66, bw = 0.72, yb = 0.46, wf = 1.32, wr = -1.22, zc = 0.05, zg = 1.72, hw = 0.38, ht = 1.02;
    k.add('paint', bodyLoft([
      [-2.12, 0.12, 0.72, 0.84, 2.5], [-1.95, 0.38, 0.6, 0.92, 3], [-1.6, 0.64, 0.5, 0.97, 3.8], [-1.2, bw, yb, 0.98, 4.4], [-1.02, bw, yb, 0.8, 4.4],
      [-0.1, bw, yb, 0.8, 4.4], [zc, bw * 0.98, yb, 0.95, 4.4], [zc + 0.25, hw + 0.05, yb + 0.08, ht + 0.01, 3.4], [zc + 0.4, hw, yb + 0.1, ht, 3.2], [zg - 0.05, hw * 0.96, yb + 0.1, ht - 0.05, 3.2], [zg, hw * 0.88, yb + 0.12, ht - 0.08, 3],
    ], 32), 0, 0, 0, col);
    k.add('leather', TORUS(1, 0.035, 6, 24), 0, 0.82, -0.56, '#5a3420', PI / 2, 0, 0, bw * 0.95, 0.5, 1); // cockpit roll
    k.add('leather', rbox(1.2, 0.16, 0.5, 0.06), 0, 0.84, -0.62, '#7a4428').add('leather', rbox(1.2, 0.42, 0.14, 0.06), 0, 1.0, -0.92, '#7a4428', 0.2);
    k.add('paint', rbox(1.3, 0.12, 0.25, 0.04), 0, 0.92, -0.05, '#3a2414').add('chrome', TORUS(0.18, 0.014, 6, 20), -0.32, 1.02, -0.18, '#1a1410', -0.9, 0, 0).add('steel', CYL(6), -0.32, 0.95, -0.08, DARK, -0.9, 0, 0, 0.015, 0.25, 0.015);
    k.add('chrome', BOX(), 0, 1.18, 0.12, CHROME, -0.28, 0, 0, 1.18, 0.03, 0.03).add('glass', BOX(), 0, 1.04, 0.16, '#ffffff', -0.28, 0, 0, 1.12, 0.26, 0.012);
    for (const sx of [-1, 1]) k.add('chrome', BOX(), sx * 0.58, 1.05, 0.16, CHROME, -0.28, 0, 0, 0.03, 0.32, 0.03);
    k.add('chrome', BOX(), 0, ht + 0.004, (zc + zg) / 2 + 0.2, CHROME, 0, 0, 0, 0.025, 0.012, zg - zc - 0.4);
    for (const sx of [-1, 1]) for (let i = 0; i < 9; i++) k.add('flat', BOX(), sx * (hw + 0.005), 0.8, zc + 0.5 + i * 0.09, '#0c0c0c', 0, 0, 0, 0.012, 0.18, 0.022);
    k.add('chrome', rbox(hw * 1.8, 0.5, 0.08, 0.06), 0, 0.76, zg + 0.02, CHROME).add('grille', BOX(), 0, 0.76, zg + 0.065, '#ffffff', 0, 0, 0, hw * 1.6, 0.44, 0.012);
    for (const sx of [-1, 1]) {
      fender(k, 'paint', sx * tw, wf, R, 0.28, col, 'front');
      fender(k, 'paint', sx * (tw + 0.02), wr, R, 0.27, col, 'rear');
      k.add('paint', BOX(), sx * (tw + 0.02), 0.45, (wr + R + 0.12 + wf - R - 0.62) / 2, col, 0, 0, 0, 0.26, 0.03, wf - wr - 2 * R - 0.5);
      k.add('paint', BOX(), sx * (hw + 0.1), yb + 0.03, zc + 0.75, '#141414', 0, 0, 0, 0.22, 0.03, zg - zc - 0.7);
    }
    k.add('steel', BOX(), 0, R, wf, DARK, 0, 0, 0, tw * 2 - 0.2, 0.06, 0.06).add('steel', BOX(), 0, R, wr, DARK, 0, 0, 0, tw * 2 - 0.1, 0.09, 0.09);
    k.add('chrome', CYL(10), -0.35, 0.3, -2.0, CHROME, PI / 2, 0, 0, 0.04, 0.5, 0.04);
    headlamp(T, 'lampL', hw + 0.12, 0.95, zg + 0.05, 0.12); headlamp(T, 'lampR', -(hw + 0.12), 0.95, zg + 0.05, 0.12);
    k.add('chrome', tube([[-(hw + 0.12), 0.83, zg + 0.02], [0, 0.8, zg + 0.06], [hw + 0.12, 0.83, zg + 0.02]], 0.014, 12, 5), 0, 0, 0, CHROME);
    tailLamp(T, -0.35, 0.75, -2.0); tailLamp(T, 0.35, 0.75, -2.0);
    bumper(T, 'bumperF', zg + 0.3, 0.44, 1.5);
    T.part('spare', [0, 0.95, -1.75], (p) => p.absorb(T.wk.w, new THREE.Matrix4().makeTranslation(0, 0.95, -1.75).multiply(new THREE.Matrix4().makeRotationY(-PI / 2)).multiply(new THREE.Matrix4().makeRotationZ(-0.95))));
    for (const sx of [-1, 1]) T.door(sx, [sx * (bw + 0.01), 0.65, 0.0], (d) => { d.add('paint', rbox(0.03, 0.32, 0.78, 0.012), sx * (bw + 0.012), 0.65, -0.42, col); d.add('chrome', BOX(), sx * (bw + 0.03), 0.74, -0.7, CHROME, 0, 0, 0, 0.02, 0.02, 0.08); });
    plate(T, pickV(PLATES, v + 2), 0, 0.55, -2.13, PI / 2);
    T.rigs.push({ kind: 'driver', x: -0.32, y: 0.86, z: -0.62, pose: 'drive' });
    for (const sx of [-1, 1]) { T.wheel('w', sx * tw, R, wf, { steer: true }); T.wheel('w', sx * tw, R, wr); }
  },
  van(T, col, v) { // the Black Maria
    wheelKit(T, 'w', 0.42, 0.18, 'artillery', '#141414');
    const k = T.k, R = 0.42, tw = 0.78, wf = 1.8, wr = -1.5, zc = 1.02, zg = 2.3, hw = 0.46, ht = 1.32, yb = 0.62;
    k.add('paint', bodyLoft([[zc - 0.05, 0.98, yb, 1.5, 6], [zc + 0.22, hw + 0.05, yb + 0.06, ht + 0.01, 3.4], [zc + 0.35, hw, yb + 0.08, ht, 3.2], [zg - 0.05, hw * 0.96, yb + 0.08, ht - 0.05, 3.2], [zg, hw * 0.9, yb + 0.1, ht - 0.08, 3]], 28), 0, 0, 0, col);
    k.add('paint', rbox(2.0, 2.0, 3.55, 0.1, 3), 0, 1.66, -0.75, col); // prison box + cab
    k.add('paint', rbox(2.04, 0.12, 3.7, 0.05), 0, 2.7, -0.78, col).add('paint', rbox(0.7, 0.18, 0.6, 0.05), 0, 2.82, -1.2, col);
    k.add('glass', BOX(), 0, 2.05, zc + 0.005, '#ffffff', 0, 0, 0, 1.6, 0.55, 0.02);
    for (const sx of [-1, 1]) {
      k.add('glass', BOX(), sx * 1.005, 2.05, 0.62, '#ffffff', 0, 0, 0, 0.02, 0.5, 0.55);
      for (let i = 0; i < 2; i++) { // barred slits
        const z = -0.8 - i * 1.1; k.add('flat', BOX(), sx * 1.004, 2.2, z, '#0b0b0b', 0, 0, 0, 0.012, 0.28, 0.55);
        for (let b = 0; b < 5; b++) k.add('chrome', CYL(5), sx * 1.016, 2.2, z - 0.22 + b * 0.11, '#9a9a96', 0, 0, 0, 0.012, 0.3, 0.012);
      }
      k.add('flat', BOX(), sx * 1.004, 1.55, 0.28, '#060606', 0, 0, 0, 0.01, 1.4, 0.012);
      fender(k, 'paint', sx * tw, wf, R, 0.32, '#0e0e10', 'front');
      fender(k, 'paint', sx * 0.92, wr, R, 0.18, '#0e0e10', 'flat');
      k.add('paint', BOX(), sx * (tw + 0.03), 0.5, (wf - R - 0.62 + 0.3) / 2, '#0e0e10', 0, 0, 0, 0.3, 0.035, wf - R - 0.62 - 0.3);
      k.add('paint', BOX(), sx * (hw + 0.12), yb + 0.02, zc + 0.6, '#0e0e10', 0, 0, 0, 0.26, 0.03, zg - zc - 0.45);
    }
    const pm = decal('POLICE', { bg: '#17171a', fg: '#ece6d4', w: 512, h: 128, font: 'bold 92px Georgia, serif' });
    T.sign(pm, 1.012, 1.45, -1.25, 1.7, 0.42, 0); T.sign(pm, -1.012, 1.45, -1.25, 1.7, 0.42, PI);
    k.add('flat', BOX(), 0, 1.6, -2.54, '#060606', 0, 0, 0, 0.012, 1.7, 0.012).add('chrome', BOX(), 0.25, 1.6, -2.55, CHROME, 0, 0, 0, 0.05, 0.12, 0.03).add('steel', BOX(), 0, 0.55, -2.62, DARK, 0, 0, 0, 1.4, 0.05, 0.3);
    k.add('chrome', rbox(hw * 1.8, 0.56, 0.08, 0.035), 0, 0.98, zg + 0.02, CHROME).add('grille', BOX(), 0, 0.98, zg + 0.065, '#ffffff', 0, 0, 0, hw * 1.6, 0.5, 0.012);
    k.add('chrome', latheY('bell', [[0.001, 0.12], [0.03, 0.11], [0.06, 0.04], [0.09, -0.04], [0.1, -0.06]]), 0.3, 0.75, zg + 0.38, '#e0c070');
    headlamp(T, 'lampL', hw + 0.1, 1.2, zg + 0.08, 0.13); headlamp(T, 'lampR', -(hw + 0.1), 1.2, zg + 0.08, 0.13);
    tailLamp(T, -0.85, 0.75, -2.56); tailLamp(T, 0.85, 0.75, -2.56);
    bumper(T, 'bumperF', zg + 0.32, 0.5, 1.8);
    k.add('steel', BOX(), 0, R, wf, DARK, 0, 0, 0, tw * 2 - 0.2, 0.07, 0.07).add('steel', BOX(), 0, R, wr, DARK, 0, 0, 0, 1.7, 0.1, 0.1);
    for (const sx of [-1, 1]) T.door(sx, [sx * 1.01, 1.55, zc - 0.02], (d) => { d.add('paint', rbox(0.03, 1.4, 0.72, 0.012), sx * 1.012, 1.55, zc - 0.38, col); d.add('glass', BOX(), sx * 1.03, 2.05, zc - 0.36, '#ffffff', 0, 0, 0, 0.02, 0.45, 0.5); d.add('chrome', BOX(), sx * 1.04, 1.45, zc - 0.65, CHROME, 0, 0, 0, 0.02, 0.025, 0.1); });
    plate(T, pickV(PLATES, v + 4), 0, 0.68, -2.66, PI / 2);
    for (const sx of [-1, 1]) { T.wheel('w', sx * tw, R, wf, { steer: true }); T.wheel('w', sx * 0.85, R, wr); }
  },
  lorry(T, col, v) { lorry(T, col, v, false); },
  armylorry(T, col, v) { lorry(T, col, v, true); },
  tonga(T, col, v) {
    wheelKit(T, 'cart', 0.72, 0.06, 'cart', '#6b4a2e');
    const k = T.k, wood = '#6b4a2e', ax = -1.3;
    k.add('wood', rbox(1.25, 0.08, 1.9, 0.02), 0, 1.02, ax + 0.3, '#8a6a48').add('wood', BOX(), 0, 0.9, ax + 0.3, wood, 0, 0, 0, 1.0, 0.16, 1.6);
    k.add('leather', rbox(1.15, 0.14, 0.5, 0.05), 0, 1.18, ax + 0.65, '#8c1c1c').add('leather', rbox(1.15, 0.45, 0.08, 0.04), 0, 1.42, ax + 0.38, '#8c1c1c');
    k.add('leather', rbox(1.15, 0.14, 0.5, 0.05), 0, 1.18, ax - 0.05, '#8c1c1c').add('leather', rbox(1.15, 0.45, 0.08, 0.04), 0, 1.42, ax + 0.22, '#8c1c1c');
    k.add('wood', BOX(), 0, 0.72, ax - 0.75, wood, 0, 0, 0, 1.1, 0.04, 0.4).add('wood', BOX(), 0, 0.8, ax + 1.45, wood, 0, 0, 0, 0.8, 0.04, 0.35); // footboards
    for (const sx of [-1, 1]) {
      for (const z of [ax + 1.05, ax - 0.5]) k.add('steel', CYL(6), sx * 0.6, 1.65, z, '#2a2420', 0, 0, 0, 0.018, 1.25, 0.018);
      k.add('wood', BOX(), sx * 0.42, 1.02, ax + 2.1, wood, 0.06, 0, 0, 0.06, 0.07, 2.6); // shafts to the horse
      fender(k, 'paint', sx * 0.72, ax, 0.72, 0.16, '#2a2420', 'flat');
    }
    k.add('cloth', bodyLoft([[ax - 0.62, 0.72, 2.22, 2.3, 3], [ax - 0.55, 0.78, 2.22, 2.36, 3], [ax + 1.12, 0.78, 2.22, 2.36, 3], [ax + 1.2, 0.72, 2.22, 2.3, 3]], 20), 0, 0, 0, col);
    for (const sx of [-1, 1]) for (let i = 0; i < 9; i++) k.add('cloth', BOX(), sx * 0.785, 2.17, ax - 0.5 + i * 0.2, '#d8b040', 0, 0, 0, 0.01, 0.1, 0.09); // fringe
    k.add('lampH', SPH(8, 6), 0.66, 1.55, ax + 1.12, '#ffffff', 0, 0, 0, 0.05, 0.07, 0.05).add('chrome', CYL(8), 0.66, 1.55, ax + 1.12, '#c9a24a', 0, 0, 0, 0.06, 0.16, 0.06);
    T.head.push([0.66, 1.55, ax + 1.2]);
    T.rigs.push({ kind: 'horse', x: 0, y: 0, z: 1.05 });
    T.rigs.push({ kind: 'driver', x: -0.28, y: 1.2, z: ax + 0.65, pose: 'reins' });
    T.rigs.push({ kind: 'passenger', x: 0.3, y: 1.2, z: ax - 0.05, ry: PI, pose: 'sit', chance: 0.6 });
    for (const sx of [-1, 1]) T.wheel('cart', sx * 0.72, 0.72, ax);
  },
  rickshaw(T, col, v) {
    wheelKit(T, 'rw', 0.6, 0.05, 'cart', '#2a2420');
    const k = T.k, ax = -0.55, black = '#141210';
    k.add('wood', rbox(0.98, 0.12, 0.6, 0.03), 0, 0.98, ax + 0.05, black).add('leather', rbox(0.9, 0.12, 0.5, 0.05), 0, 1.08, ax + 0.05, '#7a1c18');
    k.add('wood', rbox(0.98, 0.55, 0.08, 0.03), 0, 1.3, ax - 0.25, black).add('leather', rbox(0.88, 0.45, 0.06, 0.04), 0, 1.33, ax - 0.2, '#7a1c18');
    k.add('wood', BOX(), 0, 0.55, ax + 0.6, black, 0.35, 0, 0, 0.8, 0.03, 0.55).add('wood', BOX(), 0, 0.8, ax + 0.32, black, 0, 0, 0, 0.85, 0.35, 0.03);
    for (const sx of [-1, 1]) {
      k.add('wood', BOX(), sx * 0.4, 0.88, ax + 1.25, '#3a2a1e', 0.05, 0, 0, 0.05, 0.06, 2.0);
      k.add('wood', BOX(), sx * 0.5, 1.15, ax - 0.05, black, 0, 0, 0, 0.04, 0.22, 0.55);
      fender(k, 'paint', sx * 0.6, ax, 0.6, 0.12, black, 'cycle');
      k.add('chrome', TORUS(0.22, 0.012, 5, 14, PI), sx * 0.5, 1.25, ax + 0.06, '#c9a24a', 0, PI / 2, 0);
    }
    k.add('wood', BOX(), 0, 0.86, ax + 2.22, '#3a2a1e', 0, 0, 0, 0.9, 0.05, 0.05);
    // folding hood
    const hood = [];
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * PI * 0.62; hood.push(superRing(ax - 0.3 + Math.sin(a) * 0.6, 0, 1.4 + Math.cos(a) * 0.62 - 0.62 + 0.6, 0.5, 0.04, 3, 12)); }
    k.add('cloth', loft(hood.map((r) => r.map((p) => new THREE.Vector3(p.x, p.y, p.z)))), 0, 0, 0, '#16140f');
    k.add('chrome', SPH(8, 6), 0.35, 0.95, ax + 0.4, '#c9a24a', 0, 0, 0, 0.04, 0.04, 0.04);
    T.rigs.push({ kind: 'puller', x: 0, y: 0.98, z: ax + 2.0, pose: 'run' });
    T.rigs.push({ kind: 'passenger', x: 0, y: 1.1, z: ax + 0.12, pose: 'sit', chance: 0.55 });
    for (const sx of [-1, 1]) T.wheel('rw', sx * 0.6, 0.6, ax);
  },
  bicycle(T, col, v) {
    wheelKit(T, 'cw', 0.34, 0.04, 'cycle');
    const k = T.k, R = 0.34, zf = 0.56, zr = -0.54, bb = [0, 0.32, -0.06], st = [0, 0.98, -0.22], ht = [0, 0.95, 0.38], hb = [0, 0.72, 0.43];
    const fr = (a, b, r = 0.016) => k.add('paint', tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], r, 4, 6), 0, 0, 0, col);
    fr(bb, st); fr(st, ht, 0.014); fr(bb, hb, 0.017); fr(ht, hb, 0.02);
    for (const sx of [-1, 1]) { fr([sx * 0.05, R, zr], [0, bb[1], bb[2]], 0.01); fr([sx * 0.05, R, zr], [0, st[1] - 0.06, st[2]], 0.009); fr([sx * 0.05, R, zf], [0, hb[1] - 0.02, hb[2]], 0.012); }
    k.add('chrome', tube([[-0.28, 1.06, 0.22], [-0.24, 1.08, 0.38], [0, 1.06, 0.42], [0.24, 1.08, 0.38], [0.28, 1.06, 0.22]], 0.011, 12, 5), 0, 0, 0, CHROME);
    k.add('chrome', CYL(6), 0, 1.0, 0.4, CHROME, 0, 0, 0, 0.014, 0.12, 0.014);
    k.add('rubber', CYL(8), 0.28, 1.06, 0.2, '#1a1a1a', PI / 2, 0, 0, 0.018, 0.1, 0.018).add('rubber', CYL(8), -0.28, 1.06, 0.2, '#1a1a1a', PI / 2, 0, 0, 0.018, 0.1, 0.018);
    k.add('leather', SPH(10, 6), 0, 1.04, -0.24, '#3a2414', 0, 0, 0, 0.09, 0.04, 0.15).add('chrome', TORUS(0.03, 0.006, 4, 8), 0, 1.0, -0.33, CHROME, 0, PI / 2, 0);
    k.add('steel', CYL(20), 0.05, bb[1], bb[2], '#2a2a2a', 0, 0, PI / 2, 0.1, 0.01, 0.1).add('steel', BOX(), 0.06, R + 0.01, (zr + bb[2]) / 2, '#222', -0.05, 0, 0, 0.01, 0.02, 0.62);
    k.add('paint', rbox(0.06, 0.04, 0.3, 0.01), 0.04, 0.5, -0.15, '#1a1a1a');
    k.add('steel', BOX(), 0, 0.78, -0.62, '#1a1a1a', 0, 0, 0, 0.18, 0.015, 0.32); // carrier
    fender(k, 'paint', 0, zf, R, 0.05, col, 'cycle'); fender(k, 'paint', 0, zr, R, 0.05, col, 'cycle');
    k.add('chrome', latheZ('clamp', [[0.001, -0.05], [0.035, -0.04], [0.04, 0.02]]), 0, 0.92, 0.47, CHROME).add('lampH', CYL(10), 0, 0.92, 0.49, '#ffffff', PI / 2, 0, 0, 0.032, 0.01, 0.032);
    T.head.push([0, 0.92, 0.5]);
    T.rigs.push({ kind: 'cyclist', x: 0, y: 1.08, z: -0.2, pose: 'pedal', always: true });
    T.wheel('cw', 0, R, zf, { steer: true, body: true }); T.wheel('cw', 0, R, zr, { body: true });
  },
  tram(T, col, v) { tram(T, col, v, true); },
  tramtrailer(T, col, v) { tram(T, col, v, false); },
  nouka(T, col, v) {
    const k = T.k, L = 4.9, hull = '#5a4230';
    const secs = [];
    for (let i = 0; i <= 24; i++) {
      const z = -L + (2 * L * i) / 24, u = z / L, au = Math.abs(u);
      const a = Math.max(0.04, 1.1 * Math.pow(Math.max(0, 1 - au ** 2.4), 0.65));
      const ys = 0.45 + (u > 0 ? 1.0 * u ** 4 : 1.6 * au ** 3.2), yk = -0.38 * Math.max(0.05, 1 - au ** 2) + (au > 0.85 ? (au - 0.85) * 3 : 0);
      secs.push(superRing(z, 0, ys, a, ys - yk, 2.3, 22).map((p) => { if (p.y > ys) p.y = ys; return p; }));
    }
    k.add('wood', loft(secs), 0, 0, 0, hull);
    k.add('wood', BOX(), 0, 0.47, 0, '#7a6048', 0, 0, 0, 1.9, 0.02, 5.8); // deck boards
    // chhai: arched bamboo-and-mat hood
    const hood = []; for (let i = 0; i <= 6; i++) hood.push(superRing(-1.7 + i * 0.5, 0, 0.5, 0.92, 0.95, 2.1, 20, 1, 1));
    k.add('cloth', loft(hood), 0, 0, 0, col);
    for (let i = 0; i <= 6; i++) k.add('wood', TORUS(0.93, 0.025, 5, 18, PI), 0, 0.5, -1.7 + i * 0.5, '#4a3826');
    k.add('wood', CYL(6), 0, 2.2, 1.6, '#6a5236', 0, 0, 0, 0.05, 3.4, 0.05).add('cloth', BOX(), 0, 2.0, 1.6, '#d8cbb0', 0, 0, 0.0, 0.08, 0.5, 0.08); // mast + furled sail
    k.add('wood', tube([[0.1, 1.9, -4.3], [0.2, 1.0, -4.9], [0.25, -0.1, -5.6]], 0.04, 10, 5), 0, 0, 0, '#6a5236'); // steering oar
    k.add('cloth', SPH(10, 6), 0.3, 0.62, 2.4, '#b89a6a', 0, 0, 0, 0.3, 0.18, 0.4).add('cloth', SPH(10, 6), -0.25, 0.62, 2.1, '#a88a5a', 0, 0.4, 0, 0.3, 0.18, 0.4);
    T.rigs.push({ kind: 'boatman', x: 0, y: 2.0, z: -3.9, pose: 'row', always: true });
    T.rigs.push({ kind: 'boatman', x: 0, y: 1.42, z: 3.0, pose: 'row', ry: PI, always: true, chance: 0.6 });
  },
  launch(T, col, v) {
    const k = T.k, L = 5.6;
    const secs = [];
    for (let i = 0; i <= 26; i++) {
      const z = -L + (2 * L * i) / 26, u = z / L;
      const a = u > 0 ? Math.max(0.03, 1.45 * Math.pow(Math.max(0, 1 - u ** 1.8), 0.75)) : 1.45 * (1 - 0.25 * u * u);
      const ys = 1.05 + (u > 0 ? 0.45 * u ** 2.5 : 0.1 * u * u), yk = -0.55 * (u > 0 ? Math.max(0.05, 1 - u ** 3) : 1 - 0.45 * u * u);
      secs.push(superRing(z, 0, ys, a, ys - yk, u < -0.92 ? 5 : 2.6, 24).map((p) => { if (p.y > ys) p.y = ys; return p; }));
    }
    k.add('paint', loft(secs), 0, 0, 0, '#ece8dc');
    k.add('paint', loft(secs.map((s) => s.map((p) => new THREE.Vector3(p.x * 1.01, Math.min(p.y, 0.15), p.z)))), 0, 0, 0, '#1a1a1a'); // boot-top
    k.add('wood', BOX(), 0, 1.06, -0.5, '#9a7a56', 0, 0, 0, 2.5, 0.02, 8.4);
    k.add('paint', rbox(2.0, 1.2, 4.2, 0.08), 0, 1.65, -1.2, col).add('glass', BOX(), 0, 1.85, -1.2, '#ffffff', 0, 0, 0, 2.02, 0.42, 3.8);
    k.add('paint', rbox(2.2, 0.08, 4.5, 0.03), 0, 2.28, -1.2, '#dcd6c6');
    k.add('paint', rbox(1.4, 1.3, 1.2, 0.08), 0, 2.0, 1.6, '#ece8dc').add('glass', BOX(), 0, 2.25, 1.6, '#ffffff', 0, 0, 0, 1.42, 0.45, 1.22).add('paint', rbox(1.6, 0.08, 1.4, 0.03), 0, 2.7, 1.6, '#3a2a1e');
    k.add('paint', CYL(20), 0, 3.0, 0.55, '#c8a050', 0, 0, 0, 0.3, 1.6, 0.3).add('paint', CYL(20), 0, 3.85, 0.55, '#111', 0, 0, 0, 0.31, 0.3, 0.31);
    k.add('chrome', CYL(8), 0.2, 3.3, 0.4, '#c9a24a', 0, 0, 0, 0.03, 0.35, 0.03); // whistle
    for (const sx of [-1, 1]) {
      k.add('chrome', tube([[sx * 1.35, 1.6, -5.2], [sx * 1.42, 1.6, -3], [sx * 1.4, 1.6, 1], [sx * 0.9, 1.7, 3.5], [0, 1.75, 5.2]], 0.02, 24, 4), 0, 0, 0, '#d8d4c8');
      for (let i = 0; i < 6; i++) k.add('chrome', CYL(4), sx * 1.38, 1.35, -5 + i * 1.2, '#d8d4c8', 0, 0, 0, 0.015, 0.5, 0.015);
    }
    k.add('cloth', bodyLoft([[-5.3, 1.3, 2.55, 2.6, 3], [-5.2, 1.35, 2.55, 2.65, 3], [-3.4, 1.35, 2.55, 2.65, 3], [-3.3, 1.3, 2.55, 2.6, 3]], 16), 0, 0, 0, '#ece4d0');
    for (const sx of [-1, 1]) for (const z of [-5.1, -3.5]) k.add('chrome', CYL(4), sx * 1.25, 1.85, z, '#d8d4c8', 0, 0, 0, 0.02, 1.5, 0.02);
    k.add('lampH', SPH(8, 6), 0, 2.85, 1.95, '#ffffff', 0, 0, 0, 0.08, 0.08, 0.08); T.head.push([0, 2.85, 2.05]);
    k.add('lampT', SPH(8, 6), 0, 2.4, -5.2, '#ffffff', 0, 0, 0, 0.06, 0.06, 0.06); T.tail.push([0, 2.4, -5.3]);
    T.extra.funnel = [0, 4.1, 0.55];
    T.rigs.push({ kind: 'helm', x: -0.3, y: 1.95, z: 1.5, pose: 'drive', always: true });
    T.rigs.push({ kind: 'passenger', x: 0.6, y: 1.55, z: -4.3, pose: 'sit', chance: 0.7 });
  },
  loco(T, col, v) { loco(T, col, v); },
  tender(T, col, v) { tender(T, col, v); },
  coach(T, col, v) { coach(T, col, v); },
};

function lorry(T, col, v, army) {
  const tyreKey = 'w', R = 0.48;
  wheelKit(T, tyreKey, R, 0.2, 'artillery', army ? '#3d4230' : '#1a1a1a');
  if (!T.wk.dual) { const d = new Kit(); d.absorb(T.wk.w, new THREE.Matrix4().makeTranslation(0.13, 0, 0)); d.absorb(T.wk.w, new THREE.Matrix4().makeTranslation(-0.11, 0, 0)); T.wk.dual = d; }
  const k = T.k, paint = army ? 'flat' : 'paint', tw = 0.86, wf = 2.25, wr = -1.65, zc = 1.32, zg = 2.88, hw = 0.47, ht = 1.5, yb = 0.82;
  k.add(paint, bodyLoft([[zc - 0.02, hw + 0.02, yb, ht + 0.02, 6], [zc + 0.1, hw, yb + 0.02, ht, 5], [zg - 0.05, hw * 0.98, yb + 0.02, ht - 0.03, 5], [zg, hw * 0.93, yb + 0.05, ht - 0.06, 4.5]], 24), 0, 0, 0, col);
  for (const sx of [-1, 1]) for (let i = 0; i < 8; i++) k.add('flat', BOX(), sx * (hw + 0.004), 1.2, zc + 0.35 + i * 0.12, '#0c0c0c', 0, 0, 0, 0.01, 0.2, 0.03);
  k.add('chrome', rbox(hw * 2 + 0.08, 0.66, 0.1, 0.04), 0, 1.15, zg + 0.03, army ? '#4a5038' : '#c8c8c4').add('grille', BOX(), 0, 1.15, zg + 0.085, '#ffffff', 0, 0, 0, hw * 2 - 0.06, 0.56, 0.012);
  // cab
  k.add(paint, rbox(2.06, 1.25, 1.35, 0.08, 3), 0, 1.92, 0.66, col).add(paint, rbox(2.12, 0.08, 1.48, 0.03), 0, 2.56, 0.68, col);
  k.add('glass', BOX(), -0.48, 2.18, 1.34, '#ffffff', 0, 0, 0, 0.82, 0.48, 0.02).add('glass', BOX(), 0.48, 2.18, 1.34, '#ffffff', 0, 0, 0, 0.82, 0.48, 0.02).add('glass', BOX(), 0, 2.15, -0.01, '#ffffff', 0, 0, 0, 1.2, 0.36, 0.02);
  for (const sx of [-1, 1]) {
    fender(k, paint, sx * tw, wf, R, 0.36, army ? col : '#141414', 'flat');
    k.add(paint, BOX(), sx * (tw + 0.02), 0.66, (wf - R - 0.1 + 0.05) / 2 + 0.05, army ? col : '#141414', 0, 0, 0, 0.36, 0.04, wf - R - 0.15);
    k.add('steel', BOX(), sx * 0.45, 0.72, -0.6, '#1a1a1a', 0, 0, 0, 0.1, 0.18, 6.2); // chassis rails
    fender(k, 'steel', sx * 1.02, wr, R, 0.4, '#1a1a1a', 'flat');
    k.add('steel', CYL(10), sx * 0.5, 0.85, -0.2, '#2a2a2a', PI / 2, 0, 0, 0.18, 0.7, 0.18); // tanks
  }
  // load bed
  const bz0 = -3.25, bz1 = -0.12, bl = bz1 - bz0, bm = (bz0 + bz1) / 2, wood = army ? '#5d5a40' : '#7a5c3a';
  k.add('wood', BOX(), 0, 1.12, bm, wood, 0, 0, 0, 2.24, 0.1, bl);
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) k.add('wood', BOX(), sx * 1.1, 1.3 + i * 0.22, bm, wood, 0, 0, 0, 0.05, 0.16, bl);
  for (let i = 0; i < 3; i++) k.add('wood', BOX(), 0, 1.3 + i * 0.22, bz0, wood, 0, 0, 0, 2.24, 0.16, 0.05).add('wood', BOX(), 0, 1.3 + i * 0.22, bz1, wood, 0, 0, 0, 2.24, 0.16, 0.05);
  for (const sx of [-1, 1]) for (let i = 0; i <= 4; i++) k.add('steel', BOX(), sx * 1.13, 1.5, bz0 + (i * bl) / 4, '#2a2a2a', 0, 0, 0, 0.04, 0.72, 0.06);
  if (army || v % 3 === 1) {
    k.add('cloth', bodyLoft([[bz0 - 0.02, 1.08, 1.2, 2.95, 5.5, 0.92], [bz0 + 0.1, 1.15, 1.18, 3.0, 5.5, 0.92], [bz1 - 0.1, 1.15, 1.18, 3.0, 5.5, 0.92], [bz1 + 0.02, 1.1, 1.2, 2.95, 5.5, 0.92]], 24), 0, 0, 0, army ? '#5f6446' : '#8b8468');
    for (let i = 1; i < 4; i++) k.add('cloth', BOX(), 0, 2.9, bz0 + (i * bl) / 4, army ? '#4f5438' : '#7a745a', 0, 0, 0, 2.1, 0.04, 0.05);
  } else {
    for (let i = 0; i < 6; i++) k.add('cloth', SPH(10, 6), -0.5 + (i % 2) * 0.9, 1.45 + Math.floor(i / 4) * 0.3, bz0 + 0.5 + (i % 3) * 0.95, '#b8a070', i, 0, 0, 0.42, 0.22, 0.32);
    k.add('wood', BOX(), 0.3, 1.6, bz1 - 0.55, '#8a6a42', 0, 0.2, 0, 0.8, 0.55, 0.6).add('wood', BOX(), -0.5, 1.55, bz0 + 0.5, '#9b7a4e', 0, -0.1, 0, 0.7, 0.45, 0.7);
  }
  headlamp(T, 'lampL', hw + 0.22, 1.45, zg - 0.05, 0.15, army ? '#4a5038' : CHROME); headlamp(T, 'lampR', -(hw + 0.22), 1.45, zg - 0.05, 0.15, army ? '#4a5038' : CHROME);
  k.add('steel', BOX(), 0, 1.3, zg - 0.05, '#222', 0, 0, 0, 1.3, 0.04, 0.04);
  tailLamp(T, -1.0, 0.95, bz0 - 0.05); tailLamp(T, 1.0, 0.95, bz0 - 0.05);
  bumper(T, 'bumperF', zg + 0.28, 0.6, 2.0, army ? '#3a3e2c' : '#1a1a1a', 'steel');
  for (const sx of [-1, 1]) T.door(sx, [sx * 1.04, 1.75, 1.3], (d) => { d.add(paint, rbox(0.03, 0.95, 0.85, 0.012), sx * 1.045, 1.75, 0.88, col); d.add('glass', BOX(), sx * 1.06, 2.2, 0.9, '#ffffff', 0, 0, 0, 0.02, 0.36, 0.6); d.add('chrome', BOX(), sx * 1.07, 1.7, 0.55, CHROME, 0, 0, 0, 0.02, 0.025, 0.1); });
  if (army) {
    T.sign(decal('W  D', { bg: '#4f5438', fg: '#ece6d4', w: 256, h: 64, font: 'bold 46px Georgia, serif' }), 0, 0.6, zg + 0.36, 0.5, 0.12, -PI / 2);
    T.sign(decal('L 4106832', { bg: '#5f6446', fg: '#ece6d4', w: 512, h: 96, font: 'bold 64px Georgia, serif' }), 1.04, 1.95, 0.6, 0.9, 0.17, 0);
    k.add('steel', BOX(), 1.0, 1.1, 1.2, '#4a5038', 0, 0, 0, 0.1, 0.45, 0.32); // jerrican
  } else plate(T, pickV(PLATES, v + 1), 0, 0.85, bz0 - 0.08, PI / 2);
  for (const sx of [-1, 1]) { T.wheel('w', sx * tw, R, wf, { steer: true }); T.wheel('dual', sx * 0.88, R, wr); }
}

function tram(T, col, v, motor) {
  wheelKit(T, 'tw', 0.38, 0.1, 'tram');
  const k = T.k, L = 4.75, W = 1.13, green = col, cream = '#e8dcb8', roof = '#6a6058', brown = '#4a3a2c';
  k.add('paint', bodyLoft([[-L, W * 0.6, 0.62, 1.38, 3], [-L + 0.2, W * 0.92, 0.6, 1.4, 4], [-L + 0.55, W, 0.58, 1.4, 6], [L - 0.55, W, 0.58, 1.4, 6], [L - 0.2, W * 0.92, 0.6, 1.4, 4], [L, W * 0.6, 0.62, 1.38, 3]], 28), 0, 0, 0, green);
  const s0 = -3.85, s1 = 3.85;
  k.add('flat', BOX(), 0, 1.85, 0, '#2a2520', 0, 0, 0, W * 2 - 0.16, 0.9, s1 - s0); // dark saloon interior
  for (let i = 0; i <= 8; i++) { const z = s0 + (i * (s1 - s0)) / 8; k.add('paint', BOX(), 0, 1.85, z, cream, 0, 0, 0, W * 2, 0.9, 0.12); }
  k.add('paint', BOX(), 0, 1.36, 0, cream, 0, 0, 0, W * 2 + 0.02, 0.08, s1 - s0 + 0.1).add('paint', BOX(), 0, 2.4, 0, cream, 0, 0, 0, W * 2, 0.2, s1 - s0);
  k.add('paint', bodyLoft([[-L - 0.1, W * 0.75, 2.42, 2.55, 3], [-L, W + 0.05, 2.45, 2.62, 3], [L, W + 0.05, 2.45, 2.62, 3], [L + 0.1, W * 0.75, 2.42, 2.55, 3]], 20), 0, 0, 0, roof);
  k.add('paint', rbox(1.2, 0.24, s1 - s0 - 1, 0.06), 0, 2.72, 0, roof);
  for (const sz of [-1, 1]) {
    const ze = sz * (L - 0.3);
    for (const sx of [-1, 1]) k.add('chrome', CYL(6), sx * (W - 0.12), 1.95, ze, '#c9a24a', 0, 0, 0, 0.022, 1.15, 0.022).add('wood', BOX(), sx * (W + 0.1), 0.42, sz * (L - 0.65), brown, 0, 0, 0, 0.25, 0.05, 0.7);
    k.add('paint', rbox(0.9, 0.24, 0.12, 0.04), 0, 2.72, sz * (L - 0.05), '#1a1a1a');
    T.sign(decal(motor ? (sz > 0 ? 'ESPLANADE' : 'SHYAMBAZAR') : (sz > 0 ? 'HOWRAH' : 'KALIGHAT'), { bg: '#141414', fg: '#f2e8c8', w: 512, h: 96, font: 'bold 64px Georgia, serif', glow: true }), 0, 2.72, sz * (L + 0.015), 0.84, 0.18, sz > 0 ? -PI / 2 : PI / 2);
    k.add('lampH', CYL(12), 0, 1.15, sz * (L + 0.005), '#ffffff', PI / 2, 0, 0, 0.11, 0.02, 0.11).add('chrome', TORUS(0.11, 0.02, 5, 14), 0, 1.15, sz * (L + 0.01), CHROME);
    if (sz > 0) T.head.push([0, 1.15, L + 0.05]); else T.tail.push([0, 1.15, -L - 0.05]);
    k.add('steel', BOX(), 0, 0.34, sz * (L - 0.1), '#222', 0, 0, 0, 1.6, 0.06, 0.4); // lifeguard
  }
  const lm = decal(motor ? 'CALCUTTA TRAMWAYS   1st CLASS' : 'CALCUTTA TRAMWAYS   2nd CLASS', { bg: green, fg: '#e8c870', w: 1024, h: 96, font: 'bold 58px Georgia, serif' });
  T.sign(lm, W + 0.006, 1.0, 0, 6.2, 0.3, 0); T.sign(lm, -(W + 0.006), 1.0, 0, 6.2, 0.3, PI);
  k.add('steel', BOX(), 0, 0.5, 0, '#1a1a1a', 0, 0, 0, 1.7, 0.3, 4.2);
  for (const sx of [-1, 1]) for (const z of [-1.3, 1.3]) T.wheel('tw', sx * 0.72, 0.38, z);
  // seated passengers in the windows
  for (let i = 0; i < 8; i++) for (const sx of [-1, 1]) if ((i * 7 + sx * 3 + v) % 3) T.rigs.push({ kind: 'seated', x: sx * 0.7, y: 1.2, z: s0 + 0.48 + i * 0.96, ry: sx * PI / 2 * 0 + (i % 2 ? PI : 0), pose: 'sit', static: true });
  // passengers hanging off the footboards
  const hang = motor ? [[1, 1], [-1, 1], [1, -1]] : [[1, -1], [-1, -1], [1, 1], [-1, 1]];
  hang.forEach(([sx, sz], i) => T.rigs.push({ kind: 'hanger', x: sx * (W + 0.32), y: 1.38, z: sz * (L - 0.6 - (i % 2) * 0.3), ry: sx > 0 ? 0.3 : -0.3, pose: 'hang', static: true }));
  if (motor) { // bow collector / pantograph
    T.extra.panto = true;
    k.add('steel', BOX(), 0, 2.86, 0, '#222', 0, 0, 0, 0.8, 0.06, 0.8);
    for (const sx of [-1, 1]) k.add('steel', tube([[sx * 0.35, 2.9, -0.35], [sx * 0.2, 3.9, 0.15], [sx * 0.05, 4.92, -0.05]], 0.02, 8, 4), 0, 0, 0, '#2a2a2a').add('steel', tube([[sx * 0.35, 2.9, 0.35], [sx * 0.2, 3.9, 0.15], [sx * 0.05, 4.92, -0.05]], 0.02, 8, 4), 0, 0, 0, '#2a2a2a');
    k.add('chrome', BOX(), 0, 4.95, -0.05, '#8a8a86', 0, 0, 0, 1.2, 0.04, 0.08);
  }
}

function loco(T, col, v) {
  wheelKit(T, 'drv', 0.86, 0.14, 'loco', '#1a1a1a'); wheelKit(T, 'pony', 0.46, 0.12, 'loco', '#1a1a1a');
  const k = T.k, black = '#141414', red = '#8c1c14', brass = '#c9a24a';
  k.add('steel', BOX(), 0, 1.42, 0.2, black, 0, 0, 0, 2.7, 0.1, 11.2);
  k.add('paint', CYL(28), 0, 2.45, 0.9, col, PI / 2, 0, 0, 0.86, 6.2, 0.86);
  for (let i = 0; i < 5; i++) k.add('chrome', CYL(28), 0, 2.45, -2 + i * 1.4, brass, PI / 2, 0, 0, 0.875, 0.06, 0.875);
  k.add('steel', CYL(28), 0, 2.45, 4.55, '#222', PI / 2, 0, 0, 0.92, 1.1, 0.92).add('steel', CYL(28), 0, 2.45, 5.12, '#2a2a2a', PI / 2, 0, 0, 0.8, 0.06, 0.8);
  k.add('chrome', CYL(10), 0, 2.45, 5.16, CHROME, PI / 2, 0, 0, 0.1, 0.04, 0.1);
  k.add('steel', latheY('chim', [[0.001, 0], [0.26, 0], [0.24, 0.55], [0.32, 0.8], [0.34, 0.85], [0.001, 0.85]]), 0, 3.2, 4.6, '#1a1a1a');
  k.add('chrome', latheY('dome', [[0.001, 0.55], [0.2, 0.52], [0.34, 0.35], [0.38, 0.0]]), 0, 3.22, 2.3, brass).add('paint', latheY('sand', [[0.001, 0.4], [0.18, 0.38], [0.3, 0.2], [0.33, 0]]), 0, 3.22, 0.9, col);
  k.add('chrome', CYL(8), 0.15, 3.3, -1.7, brass, 0, 0, 0, 0.04, 0.4, 0.04);
  k.add('paint', rbox(2.8, 2.3, 2.1, 0.08), 0, 2.6, -3.7, col).add('paint', rbox(3.0, 0.1, 2.5, 0.04), 0, 3.8, -3.6, col);
  k.add('flat', BOX(), 0, 2.85, -3.7, '#0a0a0a', 0, 0, 0, 2.82, 0.75, 1.2).add('glass', BOX(), 0, 3.1, -2.63, '#ffffff', 0, 0, 0, 1.6, 0.4, 0.04);
  k.add('steel', BOX(), 0, 1.7, -2.4, black, 0, 0, 0, 1.6, 0.8, 1.2);
  for (const sx of [-1, 1]) {
    k.add('steel', CYL(16), sx * 1.18, 1.2, 3.75, '#2a2a2a', PI / 2, 0, 0, 0.32, 1.2, 0.32).add('steel', BOX(), sx * 1.22, 1.2, 2.7, '#3a3a3a', 0, 0, 0, 0.08, 0.08, 1.3);
    k.add('steel', BOX(), sx * 1.25, 1.52, 0.5, black, 0, 0, 0, 0.3, 0.06, 7.2);
    k.add('chrome', CYL(8), sx * 0.75, 1.05, 5.7, CHROME, PI / 2, 0, 0, 0.16, 0.25, 0.16);
    k.add('chrome', tube([[sx * 0.6, 3.2, 4.0], [sx * 0.75, 3.05, 1], [sx * 0.75, 3.05, -2.5]], 0.03, 12, 4), 0, 0, 0, brass);
  }
  k.add('paint', BOX(), 0, 1.05, 5.6, red, 0, 0, 0, 2.7, 0.45, 0.15);
  for (let i = -4; i <= 4; i++) k.add('steel', BOX(), i * 0.28, 0.45, 6.05 - Math.abs(i) * 0.08, '#2a2a2a', -0.6, i * 0.08, 0, 0.06, 0.9, 0.06); // cowcatcher
  k.add('chrome', latheZ('lhl', [[0.001, -0.3], [0.25, -0.25], [0.28, 0.05]]), 0, 3.25, 5.0, '#e8e4d8').add('lampH', CYL(16), 0, 3.25, 5.06, '#ffffff', PI / 2, 0, 0, 0.24, 0.02, 0.24);
  T.head.push([0, 3.25, 5.1]);
  T.sign(decal('E.I.R.', { bg: '#141414', fg: '#d8b850', w: 256, h: 96, font: 'bold 66px Georgia, serif' }), 1.41, 2.6, -3.7, 0.7, 0.26, 0);
  T.sign(decal('E.I.R.', { bg: '#141414', fg: '#d8b850', w: 256, h: 96, font: 'bold 66px Georgia, serif' }), -1.41, 2.6, -3.7, 0.7, 0.26, PI);
  T.extra.chimney = [0, 4.1, 4.6]; T.extra.rods = { zs: [1.6, -0.15, -1.9], r: 0.86, crank: 0.38 };
  for (const sx of [-1, 1]) { for (const z of [1.6, -0.15, -1.9]) T.wheel('drv', sx * 0.72, 0.86, z); for (const z of [3.9, 4.9]) T.wheel('pony', sx * 0.72, 0.46, z); }
}
function tender(T, col, v) {
  wheelKit(T, 'tdr', 0.52, 0.12, 'loco', '#1a1a1a');
  const k = T.k;
  k.add('steel', BOX(), 0, 1.35, 0, '#141414', 0, 0, 0, 2.7, 0.1, 7.2);
  k.add('paint', rbox(2.8, 1.9, 6.6, 0.08), 0, 2.35, -0.2, col);
  k.add('flat', bodyLoft([[-2.9, 1.1, 3.0, 3.35, 3], [-2.6, 1.25, 3.0, 3.55, 3], [2.4, 1.25, 3.0, 3.6, 3], [2.9, 1.0, 3.0, 3.3, 3]], 18), 0, 0, 0, '#121212');
  for (const sx of [-1, 1]) for (const z of [-2.6, -1.2, 1.2, 2.6]) T.wheel('tdr', sx * 0.72, 0.52, z);
  T.sign(decal('E.I.R.', { bg: '#141414', fg: '#d8b850', w: 256, h: 96, font: 'bold 66px Georgia, serif' }), 1.41, 2.4, 0, 1.0, 0.36, 0);
}
function coach(T, col, v) {
  wheelKit(T, 'cw2', 0.46, 0.12, 'loco', '#1a1a1a');
  const k = T.k, L = 8, W = 1.45, cream = '#d8c8a0';
  k.add('paint', rbox(W * 2, 2.3, L * 2, 0.1, 3), 0, 2.45, 0, col);
  k.add('flat', BOX(), 0, 2.75, 0, '#221c16', 0, 0, 0, W * 2 + 0.01, 0.62, L * 2 - 1.2);
  for (let i = 0; i <= 14; i++) k.add('paint', BOX(), 0, 2.75, -L + 0.6 + i * ((L * 2 - 1.2) / 14), col, 0, 0, 0, W * 2 + 0.02, 0.64, 0.16);
  k.add('paint', BOX(), 0, 3.12, 0, cream, 0, 0, 0, W * 2 + 0.02, 0.1, L * 2 - 0.2);
  k.add('paint', bodyLoft([[-L - 0.1, W * 0.9, 3.5, 3.7, 3], [-L, W + 0.06, 3.55, 3.95, 3], [L, W + 0.06, 3.55, 3.95, 3], [L + 0.1, W * 0.9, 3.5, 3.7, 3]], 20), 0, 0, 0, '#5a5650');
  for (let i = 0; i < 6; i++) k.add('steel', CYL(8), 0, 4.0, -L + 1.4 + i * 2.6, '#3a3a3a', 0, 0, 0, 0.12, 0.12, 0.12);
  for (const sz of [-1, 1]) { k.add('steel', BOX(), 0, 1.25, sz * (L + 0.1), '#1a1a1a', 0, 0, 0, 2.6, 0.3, 0.2); for (const sx of [-1, 1]) k.add('chrome', CYL(8), sx * 0.75, 1.25, sz * (L + 0.3), CHROME, PI / 2, 0, 0, 0.15, 0.3, 0.15); k.add('flat', rbox(1.1, 2.0, 0.4, 0.08), 0, 2.4, sz * (L + 0.15), '#1a1a1a'); }
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -L + 1.2 + i * 2.75; k.add('flat', BOX(), sx * (W + 0.008), 2.2, z, '#120e0a', 0, 0, 0, 0.012, 1.6, 0.02); k.add('chrome', BOX(), sx * (W + 0.02), 2.3, z + 0.12, brassC(), 0, 0, 0, 0.02, 0.05, 0.08); }
  T.sign(decal('EAST INDIAN RAILWAY', { bg: col, fg: '#d8b850', w: 1024, h: 80, font: 'bold 52px Georgia, serif' }), W + 0.02, 1.65, 0, 6, 0.24, 0);
  T.sign(decal('EAST INDIAN RAILWAY', { bg: col, fg: '#d8b850', w: 1024, h: 80, font: 'bold 52px Georgia, serif' }), -(W + 0.02), 1.65, 0, 6, 0.24, PI);
  k.add('steel', BOX(), 0, 1.0, 0, '#141414', 0, 0, 0, 2.2, 0.25, L * 2 - 1);
  for (const sx of [-1, 1]) for (const z of [-L + 1.6, -L + 3.4, L - 3.4, L - 1.6]) T.wheel('cw2', sx * 0.72, 0.46, z);
  for (let i = 0; i < 14; i++) for (const sx of [-1, 1]) if ((i * 5 + sx + v) % 3 === 0) T.rigs.push({ kind: 'seated', x: sx * 1.05, y: 2.1, z: -L + 1.0 + i * 1.1, ry: i % 2 ? PI : 0, pose: 'sit', static: true });
}
const brassC = () => '#c9a24a';

export const BUILD_TYPES = Object.keys(BUILD);
