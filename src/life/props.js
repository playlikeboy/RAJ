// Procedural props for street life (chai stalls, carts, carrom, cricket, laundry...).
// Each prop is one merged, vertex-coloured mesh: one draw call. Owner: life agent.
import * as THREE from 'three';
import { Geo, SHAPES } from '../util.js';

const { cyl, sph, cone4, cone8 } = SHAPES;
export const VC = new THREE.MeshLambertMaterial({ vertexColors: true });
const VC2 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const mesh = (geo, shadow = true, m = VC) => geo.mesh(m, shadow);
const pickc = (a, r) => a[Math.floor(r() * a.length)];

const WOOD = '#7b5a3a', WOOD2 = '#5e4229', CLAY = '#a5532d', TIN = '#b9b6ac', BAMBOO = '#b59a5a';
const SARI = ['#c2362b', '#d98a1f', '#2f7a5a', '#7a2f6b', '#2f5f9a', '#e0b23a', '#b03a5a', '#3d8a8a', '#f1ede2', '#e8e2d2'];

// ---- Chai stall -------------------------------------------------------------
// Local frame: +z faces the street, +x runs along it. Walla stands at (0, 0, -0.8).
let signTex = null;
function chaiSign() {
  if (!signTex) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#6b1f1f'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#e8c872'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116);
    g.fillStyle = '#f4e4b0'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 54px Georgia, serif'; g.fillText('চা · चाय · CHAI', 256, 52);
    g.font = 'bold 26px Georgia, serif'; g.fillText('ONE CUP 1 ANNA · KULHAR FREE', 256, 100);
    signTex = new THREE.CanvasTexture(c); signTex.colorSpace = THREE.SRGBColorSpace;
  }
  return signTex;
}
export function chaiStall(r) {
  const g = new Geo(), root = new THREE.Group();
  // counter, shelves and awning
  g.box(0, 0.45, 0, 2.0, 0.9, 0.7, WOOD); g.box(0, 0.92, 0, 2.1, 0.05, 0.78, WOOD2);
  g.box(0, 1.2, -0.38, 2.1, 0.04, 0.25, WOOD2);
  for (const sx of [-1, 1]) { g.shape(cyl, sx * 1.05, 1.2, 0.95, BAMBOO, 0, 0.04, 2.4, 0.04); g.shape(cyl, sx * 1.05, 1.35, -0.95, BAMBOO, 0, 0.04, 2.7, 0.04); }
  g.box(0, 2.55, 0, 2.5, 0.04, 2.1, pickc(['#2f6d8c', '#b33a2e', '#3f7a4b', '#7a6a4a'], r), 0, -0.12);
  // coal chulha with kettle on it
  g.shape(cyl, -0.55, 1.13, 0.05, '#7c4a2c', 0, 0.24, 0.42, 0.24); g.shape(cyl, -0.55, 1.35, 0.05, '#2a201a', 0, 0.2, 0.03, 0.2);
  g.shape(cyl, -0.55, 1.52, 0.05, TIN, 0, 0.17, 0.3, 0.17); g.shape(cone8, -0.55, 1.72, 0.05, TIN, 0, 0.12, 0.12, 0.12);
  g.box(-0.35, 1.55, 0.05, 0.22, 0.04, 0.04, TIN, 0, 0, -0.5);
  // pan of milk, glass jars of biscuits, stack of kulhars
  g.shape(cyl, -0.05, 1.0, 0.15, '#8a8a84', 0, 0.2, 0.1, 0.2);
  for (let i = 0; i < 3; i++) g.shape(cyl, 0.25 + i * 0.22, 1.33, -0.38, '#cfe0d8', 0, 0.08, 0.22, 0.08), g.shape(cyl, 0.25 + i * 0.22, 1.3, -0.38, '#d9a35a', 0, 0.06, 0.12, 0.06);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4 - i; k++) g.shape(cyl, 0.45 + (k - (3 - i) / 2) * 0.11, 1.0 + i * 0.09, 0.15, CLAY, 0, 0.045, 0.09, 0.045);
  // coal sack and a water pot
  g.shape(sph, -1.25, 0.25, -0.4, '#3a3530', 0, 0.3, 0.3, 0.28); g.shape(sph, 1.3, 0.3, -0.5, '#9a5a3a', 0, 0.28, 0.32, 0.28);
  // benches: A along the front, B at the side
  const bench = (x, z, ry, len) => {
    g.box(x, 0.45, z, len, 0.07, 0.38, WOOD2, ry);
    for (const s of [-1, 1]) { const ox = Math.cos(ry) * s * (len / 2 - 0.12), oz = -Math.sin(ry) * s * (len / 2 - 0.12); g.box(x + ox, 0.21, z + oz, 0.08, 0.42, 0.34, WOOD2, ry); }
  };
  bench(0, 1.75, 0, 2.7); bench(2.25, 0.55, Math.PI / 2, 1.8);
  const m = mesh(g); root.add(m);
  // painted sign
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshLambertMaterial({ map: chaiSign() }));
  sm.position.set(0, 2.32, 1.02); sm.rotation.x = -0.12; root.add(sm);
  // glowing coals
  const coal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 10), new THREE.MeshBasicMaterial({ color: '#ff7a2a' }));
  coal.position.set(-0.55, 1.37, 0.05); root.add(coal);
  // pouring kettle, glass and the stream (moved by the stall)
  const kg = new Geo(); kg.shape(cyl, 0, 0, 0, TIN, 0, 0.11, 0.2, 0.11); kg.box(0.13, 0.03, 0, 0.16, 0.03, 0.03, TIN, 0, 0, -0.6); kg.box(-0.12, 0.05, 0, 0.03, 0.14, 0.03, '#2a2a2a');
  const kettle = mesh(kg); root.add(kettle);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 1, 5).translate(0, -0.5, 0), new THREE.MeshLambertMaterial({ color: '#c08850', transparent: true, opacity: 0.85 }));
  stream.visible = false; root.add(stream);
  // roll-down tin shutter
  const sh = new Geo(); for (let i = 0; i < 8; i++) sh.box(0, i * 0.18, 0, 2.3, 0.17, 0.03, i % 2 ? '#7d7f78' : '#8d8f86');
  const shutter = mesh(sh, false); shutter.position.set(0, 2.45, 0.98); shutter.scale.y = 0.02; root.add(shutter);
  const seats = [
    ...[-1.05, -0.35, 0.35, 1.05].map((x) => ({ x, z: 1.75, h: Math.PI })),
    ...[0.15, 0.95].map((z) => ({ x: 2.25, z, h: -Math.PI / 2 })),
  ];
  return { root, kettle, stream, shutter, coal, seats, walla: { x: 0, z: -0.8, h: 0 }, counter: { x: 0, z: 0.75 } };
}

// ---- Small hand props ---------------------------------------------------------
let kulharGeo = null;
export function kulhar() {
  if (!kulharGeo) { const g = new Geo(); g.shape(cyl, 0, 0, 0, CLAY, 0, 0.045, 0.09, 0.037); g.shape(cyl, 0, 0.042, 0, '#7a4a2a', 0, 0.04, 0.005, 0.04); kulharGeo = g.geometry(); }
  const m = new THREE.Mesh(kulharGeo, VC); m.userData.kulhar = true; return m;
}
let paperGeo = null;
export function newspaper() {
  if (!paperGeo) { const g = new Geo(); g.box(0, 0, 0.1, 0.55, 0.38, 0.01, '#e6dfc8', 0, -0.2); g.box(0, 0.1, 0.105, 0.45, 0.06, 0.004, '#3a3a3a', 0, -0.2); paperGeo = g.geometry(); }
  return new THREE.Mesh(paperGeo, VC2);
}
export function bat() {
  const g = new Geo(); g.box(0, -0.3, 0.12, 0.09, 0.55, 0.03, '#c9a46a', 0, -0.3); g.shape(cyl, 0, 0.05, 0.02, '#3a2a1a', 0, 0.018, 0.25, 0.018, -0.3);
  return mesh(g, false);
}
export function ball() { return new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshLambertMaterial({ color: '#c8d64a' })); }
export function wicket() {
  const g = new Geo(); for (const x of [-0.1, 0, 0.1]) g.shape(cyl, x, 0.35, 0, '#d8c8a0', 0, 0.018, 0.7, 0.018);
  g.box(0, 0.71, 0, 0.24, 0.02, 0.03, '#d8c8a0');
  return mesh(g);
}
export function brickWicket() { const g = new Geo(); for (let i = 0; i < 3; i++) g.box(0, 0.06 + i * 0.12, 0, 0.23, 0.11, 0.12, i % 2 ? '#a5532d' : '#954a28', i * 0.3); return mesh(g); }
export function headLoad(kind = 'sack') {
  const g = new Geo();
  if (kind === 'basket') { g.shape(cyl, 0, 0.12, 0, '#b8955a', 0, 0.4, 0.24, 0.4); for (let i = 0; i < 6; i++) g.shape(sph, (i % 3 - 1) * 0.2, 0.3, (i > 2 ? 0.12 : -0.12), pickc(['#d98b1f', '#c33b2b', '#6f9a3a', '#e3c64a'], Math.random), 0, 0.14, 0.12, 0.14); }
  else if (kind === 'trunk') g.box(0, 0.18, 0, 0.8, 0.36, 0.5, '#3a3a52'), g.box(0, 0.37, 0, 0.82, 0.03, 0.52, '#8a7a4a');
  else g.shape(sph, 0, 0.18, 0, '#cbb88a', 0, 0.45, 0.22, 0.35);
  g.shape(cyl, 0, -0.02, 0, '#e8e2d2', 0, 0.16, 0.05, 0.16); // head pad
  return mesh(g);
}
export function bowl() { const g = new Geo(); g.shape(sph, 0, 0, 0, '#8a8a84', 0, 0.11, 0.05, 0.11); return mesh(g, false); }
export function lather() { const g = new Geo(); g.box(0, 0, 0, 0.22, 0.1, 0.06, '#f8f8f4'); return mesh(g, false); }
export function trident() { const g = new Geo(); g.shape(cyl, 0, 1.0, 0, '#3a3a3a', 0, 0.02, 2.0, 0.02); for (const x of [-0.1, 0, 0.1]) g.box(x, 2.05, 0, 0.025, x ? 0.18 : 0.26, 0.025, '#8a8a8a'); g.box(0, 1.95, 0, 0.24, 0.025, 0.025, '#8a8a8a'); return mesh(g); }
export function drum() { const g = new Geo(); g.shape(cyl, 0, 0, 0, '#9a5a3a', 0, 0.09, 0.14, 0.09, 0, 1.57); return mesh(g, false); }

// ---- Carts ------------------------------------------------------------------------
// Local: cart body centred at origin, handles toward -z (the vendor walks behind it).
export function cart(kind, r) {
  const g = new Geo();
  g.box(0, 0.85, 0, 1.0, 0.08, 1.5, WOOD); g.box(0, 0.95, 0, 1.04, 0.14, 1.54, WOOD2);
  for (const s of [-1, 1]) { g.shape(cyl, s * 0.58, 0.42, 0.1, '#4a3a2a', 0, 0.42, 0.05, 0.42, 0, 1.5708); g.box(s * 0.35, 0.85, -0.95, 0.05, 0.05, 0.6, WOOD2); }
  g.box(0, 0.42, 0.75, 0.06, 0.84, 0.06, WOOD2);
  if (kind === 'jhalmuri') {
    g.shape(cyl, 0, 1.2, 0.2, '#c9c2a8', 0, 0.2, 0.42, 0.2); g.shape(cyl, 0, 1.43, 0.2, '#b33a2e', 0, 0.21, 0.04, 0.21);
    for (let i = 0; i < 5; i++) g.shape(cyl, -0.3 + (i % 3) * 0.12, 1.08, -0.35 + (i > 2 ? 0.14 : 0), ['#c9a050', '#6f9a3a', '#c33b2b', '#e3c64a', '#d98b1f'][i], 0, 0.06, 0.1, 0.06);
    for (let i = 0; i < 6; i++) g.shape(cone8, 0.3, 1.1 + i * 0.03, -0.3, '#e6dfc8', i * 0.3, 0.06, 0.16, 0.06, 3.14);
    g.box(0, 1.9, 0, 0.9, 0.04, 1.2, '#e5dcc3'); g.shape(cyl, 0, 1.45, 0.55, BAMBOO, 0, 0.025, 1.0, 0.025);
  } else if (kind === 'fruit') {
    const C = ['#e3c64a', '#d98b1f', '#6f9a3a', '#c33b2b', '#e0b23a'];
    for (let i = 0; i < 26; i++) g.shape(sph, ((i % 5) - 2) * 0.17 + (r() - 0.5) * 0.05, 1.12 + Math.floor(i / 15) * 0.12, (Math.floor(i / 5) % 3 - 1) * 0.35, pickc(C, r), r() * 3, 0.1, 0.09, 0.1);
    for (let i = 0; i < 3; i++) g.box(-0.3 + i * 0.3, 1.12, 0.62, 0.22, 0.06, 0.12, '#e8d24a', 0.4, 0, 0.4); // bananas
  } else if (kind === 'flower') {
    const C = ['#f08a1c', '#f5c218', '#e05a1a', '#f4f0e0', '#d02a4a'];
    for (let i = 0; i < 9; i++) g.shape(cyl, 0, 1.06, (i - 4) * 0.15, pickc(C, r), 0, 0.42, 0.06, 0.06, 0, 1.5708);
    for (let i = 0; i < 6; i++) g.shape(cyl, -0.3 + (i % 3) * 0.3, 1.25, i > 2 ? 0.3 : -0.3, pickc(C, r), 0, 0.12, 0.12, 0.12, 1.5708);
    g.shape(cyl, 0, 1.9, 0, '#f08a1c', 0, 0.35, 0.04, 0.35, 1.5708); g.shape(cyl, 0, 1.45, 0.62, BAMBOO, 0, 0.025, 1.0, 0.025);
  }
  const m = mesh(g); const root = new THREE.Group(); root.add(m); return root;
}

// ---- Carrom -----------------------------------------------------------------------
export function carromSet() {
  const g = new Geo(), root = new THREE.Group();
  g.box(0, 0.28, 0, 0.55, 0.56, 0.55, WOOD2); // crate stand
  g.box(0, 0.6, 0, 0.82, 0.06, 0.82, '#5a3a22'); g.box(0, 0.635, 0, 0.72, 0.01, 0.72, '#e6c98e');
  for (const [x, z] of [[-0.33, -0.33], [0.33, -0.33], [-0.33, 0.33], [0.33, 0.33]]) g.shape(cyl, x, 0.64, z, '#111', 0, 0.03, 0.01, 0.03);
  g.shape(cyl, 0, 0.641, 0, '#b33a2e', 0, 0.08, 0.002, 0.08);
  root.add(mesh(g));
  const coins = [], cg = new THREE.CylinderGeometry(0.016, 0.016, 0.008, 10);
  const cm = { w: new THREE.MeshLambertMaterial({ color: '#efe6cf' }), b: new THREE.MeshLambertMaterial({ color: '#2a2220' }), q: new THREE.MeshLambertMaterial({ color: '#c0392b' }), s: new THREE.MeshLambertMaterial({ color: '#e8e8ff' }) };
  for (let i = 0; i < 13; i++) { const c = new THREE.Mesh(cg, i === 0 ? cm.q : i % 2 ? cm.w : cm.b); root.add(c); coins.push(c); }
  const striker = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.01, 12), cm.s); root.add(striker);
  return { root, coins, striker };
}

// ---- Barber pitch -----------------------------------------------------------------
export function barberPitch() {
  const g = new Geo();
  g.box(0, 0.45, 0, 0.5, 0.05, 0.5, WOOD); for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) g.box(x, 0.22, z, 0.05, 0.45, 0.05, WOOD2);
  g.box(0, 0.75, -0.24, 0.5, 0.55, 0.05, WOOD);
  g.box(0, 1.55, -0.7, 0.45, 0.55, 0.04, '#5e4229'); g.box(0, 1.55, -0.675, 0.37, 0.47, 0.01, '#c8d8e0'); // mirror on a post
  g.shape(cyl, 0, 0.9, -0.72, '#5e4229', 0, 0.03, 1.8, 0.03);
  g.box(0.45, 0.6, -0.5, 0.3, 0.3, 0.25, '#3a6a8a'); g.shape(cyl, 0.45, 0.82, -0.5, '#e8e8e0', 0, 0.06, 0.12, 0.06); // tin box and a lather cup
  return mesh(g);
}

// ---- Beggar mat, sadhu seat ---------------------------------------------------------
export function mat(color = '#8a7a5a') { const g = new Geo(); g.box(0, 0.015, 0, 0.9, 0.03, 0.7, color); return mesh(g, false); }
export function sadhuSeat() {
  const g = new Geo(); g.box(0, 0.02, 0, 1.2, 0.04, 1.0, '#6b4a2a');
  g.shape(cyl, 0.6, 0.08, 0.5, '#5a5a5a', 0, 0.18, 0.12, 0.18); g.shape(cone8, 0.6, 0.22, 0.5, '#ff8a2a', 0, 0.08, 0.15, 0.08);
  g.shape(sph, -0.55, 0.1, 0.4, '#d9661c', 0, 0.12, 0.1, 0.12); g.box(-0.5, 0.08, -0.4, 0.2, 0.16, 0.2, '#9a5a3a');
  return mesh(g);
}

// ---- Laundry line, kite, wires, balcony --------------------------------------------------
export function laundryLine(len, r) {
  const g = new Geo();
  g.box(0, 0, 0, len, 0.01, 0.01, '#d8d0c0');
  let x = -len / 2 + 0.3;
  while (x < len / 2 - 0.4) {
    const w = 0.35 + r() * 0.9, h = 0.5 + r() * 1.0, c = pickc(SARI, r);
    g.box(x + w / 2, -h / 2, 0, w, h, 0.015, c);
    x += w + 0.08 + r() * 0.3;
  }
  return mesh(g, true, VC2);
}
export function kite(r) {
  const g = new Geo(); const c = pickc(['#c2362b', '#e0b23a', '#2f7a5a', '#7a2f6b', '#2f5f9a', '#f08a1c'], r);
  g.shape(cone4, 0, 0, 0, c, Math.PI / 4, 0.45, 0.02, 0.45, 1.5708); g.box(0, -0.45, 0, 0.02, 0.4, 0.01, '#f4f0e0');
  return mesh(g, false, VC2);
}
export function wirePoles(len) {
  const g = new Geo();
  for (const s of [-1, 1]) { g.shape(cyl, s * len / 2, 3.5, 0, '#4a3a2a', 0, 0.09, 7, 0.09); g.box(s * len / 2, 6.6, 0, 0.05, 0.08, 1.2, '#4a3a2a'); }
  for (const z of [-0.45, 0.45]) g.box(0, 6.62, z, len, 0.02, 0.02, '#1a1a1a');
  return mesh(g);
}
export function balcony(w) {
  const g = new Geo();
  g.box(0, 0, 0, w, 0.15, 1.0, '#cfc2a6');
  g.box(0, 0.5, 0.48, w, 0.05, 0.05, '#1a1a1a');
  for (let x = -w / 2; x <= w / 2 + 0.01; x += 0.15) g.box(x, 0.27, 0.48, 0.025, 0.5, 0.025, '#1a1a1a');
  for (const s of [-1, 1]) g.box(s * w / 2, 0.27, 0, 0.025, 0.5, 1, '#1a1a1a');
  return mesh(g);
}
export function monkey() {
  const g = new Geo(); g.shape(sph, 0, 0.35, 0, '#7a5a3a', 0, 0.12, 0.17, 0.1); g.shape(sph, 0, 0.58, 0.02, '#8a6a4a', 0, 0.09, 0.09, 0.09);
  g.shape(sph, 0, 0.57, 0.09, '#d4a88a', 0, 0.05, 0.05, 0.03); g.box(0, 0.7, 0, 0.14, 0.06, 0.14, '#c2362b'); // red cap
  for (const s of [-1, 1]) g.box(s * 0.06, 0.12, 0, 0.04, 0.24, 0.04, '#7a5a3a'), g.box(s * 0.13, 0.4, 0, 0.035, 0.22, 0.035, '#7a5a3a');
  g.box(0, 0.32, -0.15, 0.025, 0.025, 0.3, '#7a5a3a', 0, 0.6);
  return mesh(g);
}
export function shards(n = 6) {
  const g = new Geo(); for (let i = 0; i < n; i++) g.box((Math.random() - 0.5) * 0.25, 0.01, (Math.random() - 0.5) * 0.25, 0.04, 0.015, 0.03, CLAY, Math.random() * 3);
  return mesh(g, false);
}
