// Builds Calcutta from the plan: terrain and water, roads, footpaths, building shells (always
// shown, merged per 240 m chunk) and street detail (balconies, railings, shutters' chhajjas,
// awnings, signs, posters, wires, washing, pumps, lamps, chai stalls) built lazily for the
// chunks near the camera and dropped again when far.
import * as THREE from 'three';
import { plan } from './plan.js';
import { Batch } from './batch.js';
import { M, TILE, setNight } from './mats.js';
import { signIndex, signsOf, SIGNS, POSTERS } from './signs.js';
import { buildLandmarks } from './landmarks.js';
import { BOUNDS, WATER_Y, GROUND_AREAS, ZONES, riverAt, zoneAt } from '../map/layout.js';

// The village and the Sundarbans: the nature agent builds their ground, water and tracks.
const NATURE = [ZONES.village, ZONES.sundarbans];
const inNature = (x, z) => NATURE.some((r) => x >= r[0] && x < r[2] && z >= r[1] && z < r[3]);
/** Rect [x0,z0,x1,z1] minus the nature zones, as a list of rects. */
function minusNature(q) {
  let out = [q];
  for (const n of NATURE) {
    const next = [];
    for (const [x0, z0, x1, z1] of out) {
      if (x1 <= n[0] || x0 >= n[2] || z1 <= n[1] || z0 >= n[3]) { next.push([x0, z0, x1, z1]); continue; }
      if (z0 < n[1]) next.push([x0, z0, x1, n[1]]);
      if (z1 > n[3]) next.push([x0, n[3], x1, z1]);
      const a = Math.max(z0, n[1]), b = Math.min(z1, n[3]);
      if (x0 < n[0]) next.push([x0, a, n[0], b]);
      if (x1 > n[2]) next.push([n[2], a, x1, b]);
    }
    out = next;
  }
  return out;
}

const CH = 240, DETAIL_IN = 300, DETAIL_OUT = 420, SHELL_FAR = 1100;
const chunks = new Map();
let scene = null, api = null, P = null;
export const cityState = { chunks, detailBuilt: 0 };

function rngS(seed) {
  let a = seed | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pickR = (r, a) => a[Math.floor(r() * a.length)];
const ck = (x, z) => Math.floor(x / CH) + ',' + Math.floor(z / CH);
function chunkOf(x, z) {
  const k = ck(x, z);
  let c = chunks.get(k);
  if (!c) { c = { k, cx: (Math.floor(x / CH) + 0.5) * CH, cz: (Math.floor(z / CH) + 0.5) * CH, lots: [], chai: [], river: [], open: [], blocks: [], roads: [], shells: null, detail: null }; chunks.set(k, c); }
  return c;
}

// ---- palettes ------------------------------------------------------------------
const WALL = {
  plaster: ['#d9b46a', '#d6a28c', '#bccaa6', '#a9c2cc', '#e8dcc0', '#ece6d6', '#c98d62', '#d8a843', '#c9b8a0', '#e0c89a', '#b7c4b8', '#d7b9b0'],
  old: ['#f1e9dc', '#e9dcc8', '#f0e4cf', '#e2dccf'],
  brick: ['#f2e9e2', '#e8ddd5', '#fff4ec'],
  stone: ['#f4ecdd', '#efe5d0', '#e6dcc8'],
};
const COLONIAL = ['#ece6d6', '#e8dcc0', '#e6d2a8', '#d9c6a3', '#f2eee6', '#d8c2b0'];
const SHUT = [[0.18, 0.36, 0.22], [0.22, 0.4, 0.3], [0.17, 0.33, 0.36], [0.3, 0.22, 0.14], [0.27, 0.4, 0.5], [0.2, 0.3, 0.2], [0.42, 0.18, 0.14]];
const AWN = ['#b33a2e', '#2f6d8c', '#d59a2a', '#3f7a4b', '#8c3d6b', '#e5dcc3', '#c46a2a', '#5a6b8c'];
const CLOTH = ['#c9402f', '#e8e2d0', '#3f6a9a', '#e0b23a', '#d86a9a', '#2f8a6a', '#f0f0e8', '#8a3a7a', '#e87a2a', '#4a4ab0', '#f2d05a'];

// ---- public ---------------------------------------------------------------------
/** Build the whole city into the scene. world: { addCol, addColSeg, addGround } */
export function buildCity(sc, world) {
  scene = sc; api = world; P = plan();
  const root = new THREE.Group(); root.name = 'city'; scene.add(root);
  cityState.root = root;
  for (const l of P.lots) chunkOf((l.x0 + l.x1) / 2, (l.z0 + l.z1) / 2).lots.push(l);
  for (const c of P.chai) chunkOf(c.x, c.z).chai.push(c);
  for (const g of P.riverside) chunkOf((g.x0 + g.x1) / 2, (g.z0 + g.z1) / 2).river.push(g);
  for (const b of P.blocks) chunkOf((b.ix0 + b.ix1) / 2, (b.iz0 + b.iz1) / 2).blocks.push(b);
  for (const s of P.roads) { const L = Math.max(s.x1 - s.x0, s.z1 - s.z0); for (let t = 0; t < L; t += CH / 2) chunkOf(s.x0 + (s.x0 === s.x1 ? 0 : t), s.z0 + (s.x0 === s.x1 ? t : 0)).roads.includes(s) || chunkOf(s.x0 + (s.x0 === s.x1 ? 0 : t), s.z0 + (s.x0 === s.x1 ? t : 0)).roads.push(s); }
  buildTerrain(root);
  buildRoads(root);
  for (const c of chunks.values()) buildShells(c, root);
  buildRiverfront(root);
  buildLandmarks(root, api, P);
  return root;
}
/** Per frame: detail LOD around the camera, shell culling, lit windows. */
export function updateCity(dt, cam, night) {
  setNight(night);
  if (M.water && M.water.normalMap) { M.water.normalMap.offset.x += dt * 0.008; M.water.normalMap.offset.y += dt * 0.004; }
  if (!cam) return;
  let built = 0;
  const list = [...chunks.values()].map((c) => ({ c, d: Math.hypot(c.cx - cam.x, c.cz - cam.z) })).sort((a, b) => a.d - b.d);
  for (const { c, d } of list) {
    if (c.shells) c.shells.visible = d < SHELL_FAR;
    if (d < DETAIL_IN && !c.detail && built < 1) { c.detail = buildDetail(c); cityState.root.add(c.detail); built++; cityState.detailBuilt++; }
    else if (d > DETAIL_OUT && c.detail) { cityState.root.remove(c.detail); c.detail.traverse((o) => o.geometry && o.geometry.dispose()); c.detail = null; }
  }
}
/** Build every detail chunk within r of (x, z) now (tests, teleports). */
export function warmDetail(x, z, r = DETAIL_IN) {
  for (const c of chunks.values()) if (!c.detail && Math.hypot(c.cx - x, c.cz - z) < r) { c.detail = buildDetail(c); cityState.root.add(c.detail); }
}

// ---- terrain and water ---------------------------------------------------------
export function terrainH(x, z) {
  if (x >= BOUNDS.x0 && x < BOUNDS.x1 && z >= BOUNDS.z0 && z < BOUNDS.z1) {
    const k = P.cellIndex(x, z); return k >= 0 && (P.mask[k] & 1) ? -2.6 : 0;
  }
  const r = riverAt(z); return Math.abs(x - r.cx) < r.hw ? -2.6 : 0;
}
function groundCol(x, z) {
  for (const [a, R] of Object.entries(GROUND_AREAS)) for (const q of R) if (x >= q[0] && x < q[2] && z >= q[1] && z < q[3]) return a === 'maidan' ? [0.36, 0.5, 0.22] : a === 'sundarbans' ? [0.3, 0.42, 0.22] : [0.42, 0.48, 0.28];
  return [0.62, 0.52, 0.4];
}
function buildTerrain(root) {
  const B = new Batch(TILE.mud), T = 48, E = 1584, F = 4;
  for (let tx = -E; tx < E; tx += T) for (let tz = -E; tz < E; tz += T) {
    let wet = false;
    for (let x = tx - 4; x <= tx + T + 4 && !wet; x += 4) for (let z = tz - 4; z <= tz + T + 4; z += 4) if (terrainH(x, z) < 0) { wet = true; break; }
    if (!wet) { B.color(groundCol(tx + T / 2, tz + T / 2)); for (const q of minusNature([tx, tz, tx + T, tz + T])) B.flat(q[0], q[1], q[2], q[3], 0); continue; }
    if (minusNature([tx, tz, tx + T, tz + T]).length === 0) continue;
    const n = T / F, H = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) H.push(terrainH(tx + i * F, tz + j * F));
    if (H.every((h) => h === H[0])) { B.color(H[0] < 0 ? [0.42, 0.37, 0.3] : groundCol(tx + T / 2, tz + T / 2)); for (const q of minusNature([tx, tz, tx + T, tz + T])) B.flat(q[0], q[1], q[2], q[3], H[0]); continue; }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x0 = tx + i * F, z0 = tz + j * F, x1 = x0 + F, z1 = z0 + F;
      if (inNature(x0 + F / 2, z0 + F / 2)) continue;
      const h00 = H[j * (n + 1) + i], h10 = H[j * (n + 1) + i + 1], h01 = H[(j + 1) * (n + 1) + i], h11 = H[(j + 1) * (n + 1) + i + 1];
      const lo = Math.min(h00, h10, h01, h11);
      B.color(lo < 0 ? [0.42, 0.37, 0.3] : groundCol(x0, z0));
      B.quad([x0, h01, z1], [x1, h11, z1], [x1, h10, z0], [x0, h00, z0], [x0, z1, x1, z1, x1, z0, x0, z0]);
    }
  }
  const m = B.mesh(M.ground, false); m.name = 'terrain'; root.add(m);
  const w = new THREE.Mesh(waterGeometry(E), M.water);
  w.position.y = WATER_Y; w.name = 'water'; w.receiveShadow = true; root.add(w);
  M.water.normalMap.repeat.set(2.2, 2.2);
  cityState.water = w;
}

/** Flat (y = 0) geometry over the river, canals and basins: runs of water cells merged into
 *  rectangles, plus the river beyond the map edge. Nature zones are left out. */
function waterGeometry(E) {
  const pos = [], idx = [], uv = [], R = P.RES, rects = [];
  const quad = (x0, z0, x1, z1) => { const b = pos.length / 3; pos.push(x0, 0, z0, x0, 0, z1, x1, 0, z1, x1, 0, z0); uv.push(x0 / 40, z0 / 40, x0 / 40, z1 / 40, x1 / 40, z1 / 40, x1 / 40, z0 / 40); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  let open = new Map();
  for (let j = 0; j <= P.MH; j++) {
    const runs = new Map();
    if (j < P.MH) for (let i = 0; i < P.MW; i++) {
      if (!(P.mask[j * P.MW + i] & 1)) continue;
      const i0 = i; while (i < P.MW && P.mask[j * P.MW + i] & 1) i++;
      runs.set(i0 + ',' + i, [i0, i]);
    }
    const next = new Map();
    for (const [k, r] of runs) next.set(k, open.has(k) ? open.get(k) : { i0: r[0], i1: r[1], j0: j });
    for (const [k, o] of open) if (!runs.has(k)) rects.push([BOUNDS.x0 + o.i0 * R, BOUNDS.z0 + o.j0 * R, BOUNDS.x0 + o.i1 * R, BOUNDS.z0 + j * R]);
    open = next;
  }
  for (const q of rects) for (const r of minusNature(q)) quad(r[0] - 0.6, r[1] - 0.6, r[2] + 0.6, r[3] + 0.6); // overlap the banks a little
  for (let z = -E; z < E; z += 8) { if (z >= BOUNDS.z0 && z < BOUNDS.z1) continue; const r = riverAt(z + 4); quad(r.cx - r.hw - 2, z, r.cx + r.hw + 2, z + 8); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setIndex(idx); g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}
/** Gas lamp positions along avenues and streets ([x, y, z] flat list, at the lantern). */
export function lampPositions() {
  const out = [];
  for (const s of P.roads) {
    if (!(s.kind === 'avenue' || s.kind === 'street') || !(s.pv > 0) || zoneAt(s.x0, s.z0) === 'river') continue;
    const isV = s.x0 === s.x1, L = isV ? s.z1 - s.z0 : s.x1 - s.x0, hw = s.w / 2;
    for (let t = 12, side = 1; t < L - 6; t += s.kind === 'avenue' ? 32 : 40, side = -side) {
      const o = (hw + 0.4) * side, x = isV ? s.x0 + o : s.x0 + t, z = isV ? s.z0 + t : s.z0 + o;
      if (api.blocked(x, z) || inNature(x, z)) continue;
      out.push(x, 3.85, z);
    }
  }
  return out;
}

// ---- roads, footpaths, rails ------------------------------------------------------
const roadY = { avenue: 0.045, street: 0.04, bridge: 0.05, gali: 0.035, track: 0.03 };
function buildRoads(root) {
  const A = new Batch(TILE.asphalt), Cb = new Batch(TILE.cobble), Md = new Batch(TILE.mud), Pv = new Batch(TILE.paving), K = new Batch(TILE.stone, true), R = new Batch(3);
  A.color([0.92, 0.9, 0.86]); Cb.color([0.85, 0.72, 0.62]); Md.color([0.7, 0.62, 0.5]); Pv.color([0.86, 0.82, 0.76]); K.color([0.8, 0.77, 0.72]); R.color([0.55, 0.55, 0.56]);
  for (const s of P.roads) {
    if (s.kind === 'bridge') continue;
    if (s.kind === 'track' && inNature((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2)) continue; // nature paints its own dirt tracks
    const hw = s.w / 2, isV = s.x0 === s.x1, y = roadY[s.kind] || 0.04;
    const B = s.kind === 'gali' ? Cb : s.kind === 'track' ? Md : A;
    const ext = s.kind === 'gali' ? 0 : hw;
    const box = isV ? [s.x0 - hw, s.z0 - ext, s.x0 + hw, s.z1 + ext] : [s.x0 - ext, s.z0 - hw, s.x1 + ext, s.z0 + hw];
    B.flat(box[0], box[1], box[2], box[3], y);
    if (s.kind === 'gali') { // open drains along both sides
      Cb.color([0.32, 0.29, 0.26]);
      if (isV) { Cb.flat(s.x0 - hw, s.z0, s.x0 - hw + 0.35, s.z1, y + 0.004); Cb.flat(s.x0 + hw - 0.35, s.z0, s.x0 + hw, s.z1, y + 0.004); }
      else { Cb.flat(s.x0, s.z0 - hw, s.x1, s.z0 - hw + 0.35, y + 0.004); Cb.flat(s.x0, s.z0 + hw - 0.35, s.x1, s.z0 + hw, y + 0.004); }
      Cb.color([0.85, 0.72, 0.62]);
    }
    // tram rails, poles and wires are laid by src/vehicles/rail.js from TRAM_LINES
    if (false) for (const tc of [-1.6, 1.6]) for (const rc of [-0.72, 0.72]) {
      const o = tc + rc;
      if (isV) R.box(s.x0 + o - 0.04, y, s.z0, s.x0 + o + 0.04, y + 0.03, s.z1, 32 | 1 | 4 | 2 | 8);
      else R.box(s.x0, y, s.z0 + o - 0.04, s.x1, y + 0.03, s.z0 + o + 0.04, 32 | 1 | 4 | 2 | 8);
    }
  }
  // footpaths: ring between the carriageway edge and the building line of every block
  const PY = 0.13;
  for (const b of P.blocks) {
    const s = b.s, E = [b.x0 + s[0].hw, b.z0 + s[1].hw, b.x1 - s[2].hw, b.z1 - s[3].hw], I = [b.ix0, b.iz0, b.ix1, b.iz1];
    const strips = [];
    if (s[1].pv > 0) strips.push([E[0], E[1], E[2], I[1]]);
    if (s[3].pv > 0) strips.push([E[0], I[3], E[2], E[3]]);
    if (s[0].pv > 0) strips.push([E[0], I[1], I[0], I[3]]);
    if (s[2].pv > 0) strips.push([I[2], I[1], E[2], I[3]]);
    for (const q of strips) { Pv.flat(q[0], q[1], q[2], q[3], PY); api.addGround(q, PY); }
    if (s[1].pv > 0) K.wall(1, E[0], E[1], E[2], E[3], 0, PY, E[0]);
    if (s[3].pv > 0) K.wall(3, E[0], E[1], E[2], E[3], 0, PY, E[0]);
    if (s[0].pv > 0) K.wall(0, E[0], E[1], E[2], E[3], 0, PY, E[1]);
    if (s[2].pv > 0) K.wall(2, E[0], E[1], E[2], E[3], 0, PY, E[1]);
    const fills = [];
    if (b.open) fills.push(I);
    for (const c of b.cuts || []) if (c !== b.dead) fills.push(c);
    for (const q of fills) { Pv.flat(q[0], q[1], q[2], q[3], PY - 0.01); api.addGround(q, PY - 0.01); }
  }
  for (const [B, mat] of [[A, M.asphalt], [Cb, M.cobble], [Md, M.mud], [Pv, M.paving], [K, M.stone], [R, M.steel]]) if (!B.empty()) { const m = B.mesh(mat, false); m.castShadow = false; root.add(m); }
}

// ---- building shells -----------------------------------------------------------
function lotStyle(l) {
  if (l.style === 'godown') return 4;
  if (l.style === 'mansion') return 6;
  if (l.style === 'colonial') return l.mat === 'brick' ? 5 : l.shop ? 7 : 2;
  if (l.style === 'house') return 3;
  return l.shop ? 1 : 3;
}
export function lotGeom(l) {
  const r = rngS(l.seed);
  let { x0, z0, x1, z1 } = l;
  if (l.style === 'mansion') { const m = 3.5; x0 += m; z0 += m; x1 -= m; z1 -= m; }
  else if (l.front === 'gali') { const s = r() * 0.5; if (l.face === 0) x0 += s; else if (l.face === 1) z0 += s; else if (l.face === 2) x1 -= s; else z1 -= s; }
  const H = l.gh + (l.fl - 1) * l.flH;
  return { x0, z0, x1, z1, H, r };
}
function shell(l, S) {
  const g = lotGeom(l), r = g.r, { x0, z0, x1, z1, H } = g;
  const key = l.mat === 'old' ? 'old' : l.mat;
  const B = S[key];
  const colonial = l.style === 'colonial' || l.style === 'mansion';
  const wall = colonial && l.mat === 'plaster' ? pickR(r, COLONIAL) : pickR(r, WALL[key]);
  const sh = pickR(r, SHUT), seed = Math.floor(r() * 255);
  const st = lotStyle(l), bayT = colonial ? 3.3 : l.style === 'godown' ? 4 : 2.5 + r() * 0.5;
  B.color(wall);
  const back = (l.face + 2) % 4;
  for (let f = 0; f < 4; f++) {
    const L = f === 0 || f === 2 ? z1 - z0 : x1 - x0;
    if (l.exp[f] || f === l.face) B.setFac(L / Math.max(1, Math.round(L / bayT)), l.flH, f === l.face ? st : st === 1 || st === 7 ? (colonial ? 2 : 3) : st, f === l.face ? l.gh : l.gh, sh[0], sh[1], sh[2], seed);
    else if (f === back && l.court) B.setFac(L / Math.max(1, Math.round(L / 2.8)), l.flH, 3, l.gh, sh[0], sh[1], sh[2], seed);
    else B.noFac();
    B.wall(f, x0, z0, x1, z1, 0, H, f === 0 || f === 2 ? z0 : x0);
  }
  B.noFac();
  api.addCol(x0, z0, x1, z1, H + 1);
  const tile = l.tile && l.fl <= 2 && x1 - x0 < 30 && z1 - z0 < 30;
  if (l.style === 'godown') {
    const along = x1 - x0 > z1 - z0, h = Math.min(x1 - x0, z1 - z0) * 0.22;
    S.tin.color('#b8b0a6').gable(x0, z0, x1, z1, H, h, along, 0.5);
    B.gableEnds(x0, z0, x1, z1, H, h, along);
    return;
  }
  if (tile) {
    S.roof.color(pickR(r, ['#d8a890', '#c99a80', '#b88a74', '#e0b8a0'])).hip(x0, z0, x1, z1, H, Math.min(x1 - x0, z1 - z0) * 0.33, 0.6);
    return;
  }
  // flat terrace roof with a parapet and a cornice on the street sides
  const pH = colonial ? 1.2 : 0.9, t = 0.25;
  B.color(wall);
  for (let f = 0; f < 4; f++) B.wall(f, x0, z0, x1, z1, H, H + pH, f === 0 || f === 2 ? z0 : x0);
  B.color([0.62, 0.6, 0.56]); B.flat(x0 + t, z0 + t, x1 - t, z1 - t, H + 0.02);
  B.color(wall);
  B.wall(2, x0, z0 + t, x0 + t, z1 - t, H, H + pH); B.wall(0, x1 - t, z0 + t, x1, z1 - t, H, H + pH);
  B.wall(3, x0, z0, x1, z0 + t, H, H + pH); B.wall(1, x0, z1 - t, x1, z1, H, H + pH);
  B.color([0.9, 0.88, 0.84]);
  B.flat(x0, z0, x1, z0 + t, H + pH); B.flat(x0, z1 - t, x1, z1, H + pH); B.flat(x0, z0 + t, x0 + t, z1 - t, H + pH); B.flat(x1 - t, z0 + t, x1, z1 - t, H + pH);
  // cornice
  const co = colonial ? 0.55 : 0.32, cy0 = H - (colonial ? 0.5 : 0.28), cy1 = H + 0.06;
  B.color(colonial ? [1, 1, 1] : wall);
  for (let f = 0; f < 4; f++) {
    if (!l.exp[f] && f !== l.face) continue;
    const bx = f === 0 ? [x0 - co, z0, x0, z1] : f === 1 ? [x0, z0 - co, x1, z0] : f === 2 ? [x1, z0, x1 + co, z1] : [x0, z1, x1, z1 + co];
    B.box(bx[0], cy0, bx[1], bx[2], cy1, bx[3], f === 0 ? 4 : f === 1 ? 8 : f === 2 ? 1 : 2);
  }
  if (colonial && l.style === 'mansion') { // compound wall and gate posts along the front
    const W = S.plaster; W.color([0.92, 0.9, 0.84]).noFac();
    const q = l, gw = 4, gcx = (q.x0 + q.x1) / 2, gcz = (q.z0 + q.z1) / 2;
    const seg = (a0, a1, isX, c) => { if (a1 - a0 < 0.2) return; if (isX) W.box(a0, 0, c - 0.15, a1, 1.6, c + 0.15); else W.box(c - 0.15, 0, a0, c + 0.15, 1.6, a1); };
    if (q.face === 1 || q.face === 3) { const c = q.face === 1 ? q.z0 + 0.2 : q.z1 - 0.2; seg(q.x0, gcx - gw / 2, true, c); seg(gcx + gw / 2, q.x1, true, c); api.addCol(q.x0, c - 0.2, gcx - gw / 2, c + 0.2, 1.6); api.addCol(gcx + gw / 2, c - 0.2, q.x1, c + 0.2, 1.6); }
    else { const c = q.face === 0 ? q.x0 + 0.2 : q.x1 - 0.2; seg(q.z0, gcz - gw / 2, false, c); seg(gcz + gw / 2, q.z1, false, c); api.addCol(c - 0.2, q.z0, c + 0.2, gcz - gw / 2, 1.6); api.addCol(c - 0.2, gcz + gw / 2, c + 0.2, q.z1, 1.6); }
  }
}
function newShellSet() {
  return { plaster: new Batch(TILE.plaster, true), old: new Batch(TILE.plaster_old, true), brick: new Batch(TILE.brick, true), stone: new Batch(TILE.stone, true), roof: new Batch(TILE.roof), tin: new Batch(TILE.tin) };
}
const SHELL_MATS = () => ({ plaster: M.plaster, old: M.old, brick: M.brick, stone: M.stone, roof: M.roof, tin: M.tin });
function flushSet(S, group) {
  const mats = SHELL_MATS();
  for (const k in S) if (!S[k].empty()) group.add(S[k].mesh(mats[k], true));
}
function buildShells(c, root) {
  if (!c.lots.length && !c.river.length) return;
  const S = newShellSet();
  for (const l of c.lots) shell(l, S);
  for (const g of c.river) {
    const l = { ...g, mat: g.west ? 'brick' : pickR(rngS(Math.floor(g.z0 * 7)), ['brick', 'old', 'plaster']), style: 'godown', fl: 2, gh: 4.2, flH: 3.4, face: g.west ? 0 : 2, exp: [true, true, true, true], seed: Math.floor(Math.abs(g.z0) * 13), shop: false };
    g.lot = l; shell(l, S);
  }
  const grp = new THREE.Group(); grp.name = 'shells ' + c.k;
  flushSet(S, grp);
  c.shells = grp; root.add(grp);
}

// ---- riverfront: quay walls, ghats, jetties ---------------------------------------
function buildRiverfront(root) {
  const St = new Batch(TILE.stone, true), Wd = new Batch(TILE.wood), Pl = new Batch(1);
  St.color([0.86, 0.8, 0.7]); Wd.color([0.75, 0.62, 0.5]);
  // quay walls along the built-up banks (stone embankment from the river bed to the bank)
  const quay = (zA, zB, east) => {
    for (let z = zA; z < zB; z += 6) {
      const z2 = Math.min(zB, z + 6), xa = east ? P_bank(z, east) : P_bank(z, east), xb = P_bank(z2, east);
      const o = east ? -0.8 : 0.8;
      if (east) St.quad([xa + o, -3, z], [xb + o, -3, z2], [xb + o, 0.25, z2], [xa + o, 0.25, z], [z, -3, z2, -3, z2, 0.25, z, 0.25]);
      else St.quad([xb + o, -3, z2], [xa + o, -3, z], [xa + o, 0.25, z], [xb + o, 0.25, z2], [z, -3, z2, -3, z2, 0.25, z, 0.25]);
      if (east) St.quad([xa + o, 0.25, z], [xb + o, 0.25, z2], [xb + 1.2, 0.25, z2], [xa + 1.2, 0.25, z], [xa, z, xb, z2, xb + 2, z2, xa + 2, z]);
      else St.quad([xb + o, 0.25, z2], [xa + o, 0.25, z], [xa - 1.2, 0.25, z], [xb - 1.2, 0.25, z2], [xb, z2, xa, z, xa - 2, z, xb - 2, z2]);
    }
  };
  quay(-1100, 700, true); quay(-1040, -160, false);
  // ghats: broad stone steps down into the water, with a pavilion at the great ones
  for (const g of P.ghats) {
    const [x0, z0, x1, z1] = g.steps, n = 14, dir = g.west ? 1 : -1, top = g.west ? x0 : x1;
    for (let i = 0; i < n; i++) {
      const y = 0.2 - i * 0.24, a = top + dir * i * 0.8, b = a + dir * 0.8;
      St.color(i % 2 ? [0.82, 0.76, 0.66] : [0.88, 0.82, 0.72]);
      St.box(Math.min(a, b), -3, z0, Math.max(a, b), y, z1, 32);
    }
    St.color([0.85, 0.79, 0.69]);
    St.box(x0 - (g.west ? 0 : 0), -3, z0 - 1.2, x1, 1.1, z0, 32); St.box(x0, -3, z1, x1, 1.1, z1 + 1.2, 32);
    api.addGround([Math.min(x0, x1), z0, Math.max(x0, x1), z1], (x, z) => { const d = g.west ? x - top : top - x; return Math.max(-3, 0.2 - Math.floor(Math.max(0, d) / 0.8) * 0.24); });
    api.addCol(x0, z0 - 1.2, x1, z0, 1.1); api.addCol(x0, z1, x1, z1 + 1.2, 1.1);
    // small chhatri (domed kiosk) at the head of each ghat
    const cx = g.west ? x0 - 5 : x1 + 5, cz = z0 + 2.5;
    if (!g.pavilion) {
      for (const [dx, dz] of [[-1.4, -1.4], [1.4, -1.4], [1.4, 1.4], [-1.4, 1.4]]) St.cyl(cx + dx, 0, cz + dz, 0.18, 2.8, 0.18, 8, false);
      St.box(cx - 1.9, 2.8, cz - 1.9, cx + 1.9, 3.15, cz + 1.9, 0); St.dome(cx, 3.15, cz, 1.6, 1.5, 10, 4); St.cyl(cx, 4.6, cz, 0.12, 5.3, 0.02, 6);
      api.addCol(cx - 1.6, cz - 1.6, cx - 1.2, cz - 1.2, 3); api.addCol(cx + 1.2, cz + 1.2, cx + 1.6, cz + 1.6, 3);
    } else {
      // Babu Ghat / Prinsep Ghat: classical colonnaded pavilion
      const px = g.west ? x0 - 9 : x1 + 9, w = 16, d = 9;
      St.color([0.95, 0.93, 0.88]);
      St.box(px - d / 2, 0, g.z - w / 2, px + d / 2, 0.8, g.z + w / 2, 32);
      for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) St.cyl(px + sx * (d / 2 - 0.8), 0.8, g.z - w / 2 + 1 + i * ((w - 2) / 5), 0.45, 7.5, 0.4, 12, false);
      St.box(px - d / 2 - 0.3, 7.5, g.z - w / 2 - 0.3, px + d / 2 + 0.3, 9, g.z + w / 2 + 0.3, 0);
      St.gable(px - d / 2 - 0.3, g.z - w / 2 - 0.3, px + d / 2 + 0.3, g.z + w / 2 + 0.3, 9, 2.4, false, 0);
      St.gableEnds(px - d / 2 - 0.3, g.z - w / 2 - 0.3, px + d / 2 + 0.3, g.z + w / 2 + 0.3, 9, 2.4, false);
      for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const zz = g.z - w / 2 + 1 + i * ((w - 2) / 5), xx = px + sx * (d / 2 - 0.8); api.addCol(xx - 0.45, zz - 0.45, xx + 0.45, zz + 0.45, 7.5); }
      api.addGround([px - d / 2, g.z - w / 2, px + d / 2, g.z + w / 2], 0.8);
    }
  }
  // jetties: plank decks on piles
  for (const j of P.jetties) {
    Wd.box(j.x0, 0.25, j.z0, j.x1, 0.45, j.z1, 0);
    for (let x = j.x0 + 1; x < j.x1; x += 4) for (const z of [j.z0 + 0.3, j.z1 - 0.3]) Wd.cyl(x, -3, z, 0.18, 0.5, 0.18, 6, false);
    api.addGround([j.x0, j.z0, j.x1, j.z1], 0.45);
  }
  // crossings of canals and dock locks: stone parapets
  for (const c of P.crossings) {
    if (c.s.kind === 'bridge' || inNature((c.box[0] + c.box[2]) / 2, (c.box[1] + c.box[3]) / 2)) continue;
    const [x0, z0, x1, z1] = c.box, isV = c.s.x0 === c.s.x1;
    St.color([0.84, 0.8, 0.72]);
    if (isV) { St.box(x0 - 0.5, 0, z0, x0, 1.1, z1, 32); St.box(x1, 0, z0, x1 + 0.5, 1.1, z1, 32); St.box(x0, -1.6, z0, x1, 0.02, z1, 16); api.addCol(x0 - 0.5, z0, x0, z1, 1.1); api.addCol(x1, z0, x1 + 0.5, z1, 1.1); }
    else { St.box(x0, 0, z0 - 0.5, x1, 1.1, z0, 32); St.box(x0, 0, z1, x1, 1.1, z1 + 0.5, 32); St.box(x0, -1.6, z0, x1, 0.02, z1, 16); api.addCol(x0, z0 - 0.5, x1, z0, 1.1); api.addCol(x0, z1, x1, z1 + 0.5, 1.1); }
    api.addGround(c.box, 0.05);
  }
  for (const [B, mat] of [[St, M.stone], [Wd, M.wood]]) if (!B.empty()) root.add(B.mesh(mat, true));
}
function P_bank(z, east) { const r = riverAt(z); return east ? r.cx + r.hw : r.cx - r.hw; }

// ---- street detail (built per chunk near the camera) -----------------------------
function signUV(i) { const c = i % 4, r = Math.floor(i / 4); return [c / 4, 1 - (r + 1) / 16, (c + 1) / 4, 1 - r / 16]; }
function posterUV(i) { const c = i % 4, r = Math.floor(i / 4); return [c / 4, 1 - (r + 1) * 352 / 1408, (c + 1) / 4, 1 - r * 352 / 1408]; }
/** A textured quad on a wall face. f: face, (u0,u1) along the wall, y0..y1, out: offset from the wall. */
function wallQuad(B, f, x0, z0, x1, z1, a, b, y0, y1, out, uv) {
  const [u0, v0, u1, v1] = uv;
  if (f === 1) { const z = z0 - out; return B.quad([x0 + b, y0, z], [x0 + a, y0, z], [x0 + a, y1, z], [x0 + b, y1, z], [u0, v0, u1, v0, u1, v1, u0, v1]); }
  if (f === 3) { const z = z1 + out; return B.quad([x0 + a, y0, z], [x0 + b, y0, z], [x0 + b, y1, z], [x0 + a, y1, z], [u0, v0, u1, v0, u1, v1, u0, v1]); }
  if (f === 0) { const x = x0 - out; return B.quad([x, y0, z0 + a], [x, y0, z0 + b], [x, y1, z0 + b], [x, y1, z0 + a], [u0, v0, u1, v0, u1, v1, u0, v1]); }
  const x = x1 + out; return B.quad([x, y0, z0 + b], [x, y0, z0 + a], [x, y1, z0 + a], [x, y1, z0 + b], [u0, v0, u1, v0, u1, v1, u0, v1]);
}
/** Box protruding from a wall face: along [a, b], heights y0..y1, depth d from the wall. */
function wallBox(B, f, x0, z0, x1, z1, a, b, y0, y1, d, skip = 0) {
  if (f === 1) return B.box(x0 + a, y0, z0 - d, x0 + b, y1, z0, skip | 8);
  if (f === 3) return B.box(x0 + a, y0, z1, x0 + b, y1, z1 + d, skip | 2);
  if (f === 0) return B.box(x0 - d, y0, z0 + a, x0, y1, z0 + b, skip | 4);
  return B.box(x1, y0, z0 + a, x1 + d, y1, z0 + b, skip | 1);
}
/** Point in front of a wall at along-distance a and offset d. */
function wallPt(f, x0, z0, x1, z1, a, d) {
  if (f === 1) return [x0 + a, z0 - d]; if (f === 3) return [x0 + a, z1 + d];
  if (f === 0) return [x0 - d, z0 + a]; return [x1 + d, z0 + a];
}
function buildDetail(c) {
  const grp = new THREE.Group(); grp.name = 'detail ' + c.k;
  const S = { plaster: new Batch(TILE.plaster, true), wood: new Batch(TILE.wood), tin: new Batch(TILE.tin), iron: new Batch(1.2), cloth: new Batch(1), signs: new Batch(1), posters: new Batch(1), metal: new Batch(1), plain: new Batch(1), glow: new Batch(1), coal: new Batch(1), roof: new Batch(TILE.roof), stone: new Batch(TILE.stone, true) };
  const wires = [];
  const r = rngS(c.k.split(',').reduce((a, v) => a * 31 + +v, 7));
  const shopSigns = signsOf('shop');
  for (const l of c.lots) lotDetail(l, S, wires);
  for (const g of c.river) if (g.lot) godownDetail(g, S);
  for (const q of c.chai) chaiStall(q, S);
  for (const b of c.blocks) blockDetail(b, S, wires, r);
  for (const s of c.roads) roadDetail(s, c, S, r);
  const mats = { plaster: M.plaster, wood: M.wood, tin: M.tin, iron: M.iron, cloth: M.cloth, signs: M.signs, posters: M.posters, metal: M.ironSolid, plain: M.plain, glow: M.glow, coal: M.coal, roof: M.roof, stone: M.stone };
  for (const k in S) if (!S[k].empty()) { const m = S[k].mesh(mats[k], k !== 'signs' && k !== 'posters' && k !== 'glow'); grp.add(m); }
  if (wires.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); const ls = new THREE.LineSegments(g, M.wire); ls.matrixAutoUpdate = false; grp.add(ls); }
  return grp;

  function lotDetail(l) {
    const g = lotGeom(l), rr = rngS(l.seed * 3 + 1), { x0, z0, x1, z1, H } = g;
    const f = l.face, L = f === 0 || f === 2 ? z1 - z0 : x1 - x0;
    const colonial = l.style === 'colonial' || l.style === 'mansion';
    const wallC = S.plaster;
    const bay = L / Math.max(1, Math.round(L / (colonial ? 3.3 : 2.75)));
    // balconies with wrought-iron railings
    for (let fl = 1; fl < l.fl; fl++) {
      const y = l.gh + (fl - 1) * l.flH;
      const pB = colonial ? 0.35 : l.style === 'house' ? 0.25 : 0.5;
      if (rr() < pB) {
        const full = colonial && rr() < 0.5 || L < 7;
        const n = Math.max(1, Math.round(L / bay)), k0 = full ? 0 : Math.floor(rr() * n), k1 = full ? n : Math.min(n, k0 + 1 + Math.floor(rr() * 2));
        const a = k0 * bay + 0.15, b = k1 * bay - 0.15, d = colonial ? 1.4 : 0.95;
        wallC.color([0.88, 0.86, 0.8]).noFac();
        wallBox(wallC, f, x0, z0, x1, z1, a, b, y - 0.12, y + 0.06, d);
        // brackets
        for (const t of [a + 0.2, b - 0.2]) wallBox(wallC, f, x0, z0, x1, z1, t - 0.08, t + 0.08, y - 0.5, y - 0.12, d * 0.6);
        // railing (alpha iron texture) on three sides
        const ry0 = y + 0.06, ry1 = y + 1.0;
        const wood = !colonial && rr() < 0.25;
        if (wood) { S.wood.color([0.55, 0.42, 0.3]); wallBox(S.wood, f, x0, z0, x1, z1, a, b, ry0, ry1, d, 0); }
        else {
          wallQuad(S.iron, f, x0, z0, x1, z1, a, b, ry0, ry1, d, [0, 0, (b - a) / 1.2, 1]);
          const [p0x, p0z] = wallPt(f, x0, z0, x1, z1, a, 0), [p1x, p1z] = wallPt(f, x0, z0, x1, z1, a, d), [q0x, q0z] = wallPt(f, x0, z0, x1, z1, b, 0), [q1x, q1z] = wallPt(f, x0, z0, x1, z1, b, d);
          S.iron.quad([p0x, ry0, p0z], [p1x, ry0, p1z], [p1x, ry1, p1z], [p0x, ry1, p0z], [0, 0, d / 1.2, 0, d / 1.2, 1, 0, 1]);
          S.iron.quad([q1x, ry0, q1z], [q0x, ry0, q0z], [q0x, ry1, q0z], [q1x, ry1, q1z], [0, 0, d / 1.2, 0, d / 1.2, 1, 0, 1]);
          if (colonial) for (let t = a + 0.3; t < b; t += 3) { const [px, pz] = wallPt(f, x0, z0, x1, z1, t, d - 0.15); S.metal.color('#2a2a2a').cyl(px, ry0, pz, 0.06, y + l.flH - 0.2, 0.06, 6, false); }
        }
        // washing on the railing
        if (!colonial && rr() < 0.45) {
          S.cloth.color(pickR(rr, CLOTH));
          const t = a + 0.2 + rr() * Math.max(0.1, b - a - 1.4), [px, pz] = wallPt(f, x0, z0, x1, z1, t, d + 0.03), [qx, qz] = wallPt(f, x0, z0, x1, z1, t + 1.1, d + 0.03);
          S.cloth.quad([px, ry1 - 1.4, pz], [qx, ry1 - 1.4, qz], [qx, ry1, qz], [px, ry1, pz], [0, 0, 1, 0, 1, 1, 0, 1]);
        }
      } else if (!colonial && rr() < 0.45) {
        // chhajja: thin sunshade over the windows of this floor
        const yy = y + l.flH * 0.86;
        wallC.color([0.84, 0.82, 0.77]).noFac();
        wallBox(wallC, f, x0, z0, x1, z1, 0.1, L - 0.1, yy, yy + 0.1, 0.6);
      }
    }
    // ground floor: awnings, tin canopies, signboards, goods
    if (l.shop && l.style !== 'mansion') {
      const gh = l.gh;
      if (rr() < 0.7) {
        const tin = rr() < 0.45, d = 1.5 + rr() * 0.5, a = 0.1, b = L - 0.1;
        const B2 = tin ? S.tin : S.cloth;
        B2.color(tin ? '#b0a89c' : pickR(rr, AWN));
        const [p0x, p0z] = wallPt(f, x0, z0, x1, z1, a, 0), [p1x, p1z] = wallPt(f, x0, z0, x1, z1, b, 0), [p2x, p2z] = wallPt(f, x0, z0, x1, z1, b, d), [p3x, p3z] = wallPt(f, x0, z0, x1, z1, a, d);
        const yA = gh - 0.35, yB = gh - 1.0;
        B2.quad([p3x, yB, p3z], [p2x, yB, p2z], [p1x, yA, p1z], [p0x, yA, p0z], [0, 0, b - a, 0, b - a, d, 0, d]);
        if (tin) B2.quad([p0x, yA, p0z], [p1x, yA, p1z], [p2x, yB, p2z], [p3x, yB, p3z], [0, 0, b - a, 0, b - a, d, 0, d]);
        if (!tin) { const [ax, az] = wallPt(f, x0, z0, x1, z1, a, d), [bx, bz] = wallPt(f, x0, z0, x1, z1, b, d); S.cloth.quad([ax, yB - 0.3, az], [bx, yB - 0.3, bz], [bx, yB, bz], [ax, yB, az], [0, 0, 1, 0, 1, 1, 0, 1]); }
        if (rr() < 0.6) for (const t of [a + 0.1, b - 0.1]) { const [px, pz] = wallPt(f, x0, z0, x1, z1, t, d - 0.1); S.wood.color('#6a5038').cyl(px, 0, pz, 0.05, yB, 0.05, 5, false); }
      }
      const tagIdx = l.tag ? signIndex(l.tag) : -1;
      const si = tagIdx >= 0 ? tagIdx : l.zone === 'tiretta' && rr() < 0.4 ? pickR(rr, signsOf('chinese')) : pickR(rr, shopSigns);
      const sw = Math.min(L - 0.4, l.tag ? 6 : 4.2 + rr() * 1.4), a = (L - sw) / 2;
      wallQuad(S.signs, f, x0, z0, x1, z1, a, a + sw, l.gh - 0.32, l.gh - 0.32 + sw / 4, 0.06, signUV(si));
      // sacks and baskets of goods
      if (l.zone === 'burrabazar' || l.zone === 'kumartuli' || l.zone === 'kalighat' || rr() < 0.3) {
        for (let i = 0, n = 1 + Math.floor(rr() * 3); i < n; i++) {
          const t = 0.6 + rr() * (L - 1.2), [px, pz] = wallPt(f, x0, z0, x1, z1, t, 0.55 + rr() * 0.4);
          S.plain.color(pickR(rr, ['#c8b48a', '#b89a6a', '#d8c8a0', '#a08060', '#c86a3a', '#e0c040']));
          if (rr() < 0.5) S.plain.cyl(px, 0.13, pz, 0.32, 0.85, 0.26, 7); else S.plain.cyl(px, 0.13, pz, 0.35, 0.5, 0.42, 8);
        }
      }
    } else if (l.tag && signIndex(l.tag) >= 0) {
      const sw = Math.min(L - 0.4, 5), a = (L - sw) / 2;
      wallQuad(S.signs, f, x0, z0, x1, z1, a, a + sw, l.gh - 0.2, l.gh - 0.2 + sw / 4, 0.06, signUV(signIndex(l.tag)));
    }
    // posters on the lower wall
    if (rr() < (l.style === 'colonial' ? 0.15 : 0.4)) {
      const sides = [f, ...[0, 1, 2, 3].filter((k) => l.exp[k] && k !== f)];
      const ff = pickR(rr, sides), LL = ff === 0 || ff === 2 ? z1 - z0 : x1 - x0;
      if (LL > 2) { const t = 0.4 + rr() * (LL - 1.4), y = 1.1 + rr() * 0.5; wallQuad(S.posters, ff, x0, z0, x1, z1, t, t + 0.75, y, y + 1.03, 0.03, posterUV(Math.floor(rr() * POSTERS.length))); }
    }
    // roof clutter: stair hut, water tank, clothes lines
    if (!(l.tile && l.fl <= 2) && l.style !== 'godown') {
      if (rr() < 0.55 && x1 - x0 > 5 && z1 - z0 > 5) { const hx = rr() < 0.5 ? x0 + 0.3 : x1 - 2.8, hz = rr() < 0.5 ? z0 + 0.3 : z1 - 2.8; wallC.color([0.8, 0.78, 0.72]).noFac(); wallC.box(hx, H, hz, hx + 2.5, H + 2.5, hz + 2.5, 32); wallC.color([0.6, 0.58, 0.55]); wallC.box(hx - 0.2, H + 2.5, hz - 0.2, hx + 2.7, H + 2.65, hz + 2.7, 0); }
      if (rr() < 0.3) { const tx = (x0 + x1) / 2 + (rr() - 0.5) * 2, tz = (z0 + z1) / 2 + (rr() - 0.5) * 2; S.metal.color('#202224').cyl(tx, H + 0.6, tz, 0.7, H + 1.9, 0.7, 10); S.metal.cyl(tx - 0.6, H, tz - 0.6, 0.05, H + 0.6, 0.05, 4, false); S.metal.cyl(tx + 0.6, H, tz + 0.6, 0.05, H + 0.6, 0.05, 4, false); }
      if (!colonial && rr() < 0.35) {
        const y = H + 1.7, xa = x0 + 0.5, xb = x1 - 0.5, zm = (z0 + z1) / 2 + (rr() - 0.5) * 2;
        wires.push(xa, y, zm, xb, y, zm);
        for (let t = xa + 0.3; t < xb - 0.8; t += 1.1 + rr() * 0.6) if (rr() < 0.7) { S.cloth.color(pickR(rr, CLOTH)); const hh = 0.6 + rr() * 0.8; S.cloth.quad([t, y - hh, zm], [t + 0.8, y - hh, zm], [t + 0.8, y, zm], [t, y, zm], [0, 0, 1, 0, 1, 1, 0, 1]); }
      }
    }
    // tag-specific additions
    if (l.tag === 'cinema') { const [px, pz] = wallPt(f, x0, z0, x1, z1, L / 2, 0.1); wallQuad(S.posters, f, x0, z0, x1, z1, L / 2 - 3, L / 2 - 1.5, 1.2, 3.2, 0.05, posterUV(0)); wallQuad(S.posters, f, x0, z0, x1, z1, L / 2 + 1.5, L / 2 + 3, 1.2, 3.2, 0.05, posterUV(9)); S.glow.color('#ffffff').box(px - 0.1, l.gh + 2, pz - 0.1, px + 0.1, l.gh + 2.2, pz + 0.1); }
  }
  function godownDetail(g) {
    const l = g.lot, f = l.face, L = g.z1 - g.z0;
    const si = g.tag ? signIndex(g.tag) : pickR(rngS(l.seed), signsOf('godown'));
    wallQuad(S.signs, f, g.x0, g.z0, g.x1, g.z1, L / 2 - 3.5, L / 2 + 3.5, 4.6, 6.35, 0.06, signUV(si));
    // big wooden doors and gunny sacks
    S.wood.color('#5a4030');
    for (let t = 3; t < L - 3; t += 8) { wallQuad(S.wood, f, g.x0, g.z0, g.x1, g.z1, t, t + 3, 0, 3.4, 0.04, [0, 0, 1.5, 1.7]); }
    const rr = rngS(l.seed + 5);
    for (let i = 0; i < 6; i++) { const t = 1 + rr() * (L - 2), [px, pz] = wallPt(f, g.x0, g.z0, g.x1, g.z1, t, 1 + rr() * 2.5); S.plain.color(pickR(rr, ['#b89a6a', '#a8905a', '#c8b48a'])); S.plain.box(px - 0.5, 0, pz - 0.35, px + 0.5, 0.5, pz + 0.35, 32); S.plain.box(px - 0.45, 0.5, pz - 0.3, px + 0.45, 0.9, pz + 0.3, 32); }
  }
  function chaiStall(q) {
    const rr = rngS(Math.floor(q.x * 13 + q.z * 7));
    const c = Math.cos(q.ry), s = Math.sin(q.ry);
    const L = (lx, lz) => [q.x + lx * c + lz * s, q.z - lx * s + lz * c];
    // counter (wooden, raised), the stall faces the corner (+z local)
    S.wood.color('#6b4a30');
    { const [x, z] = L(0, 0); S.wood.obox(x, 0.55, z, 2.4, 0.9, 1.1, q.ry); }
    { const [x, z] = L(0, -0.85); S.wood.obox(x, 1.1, z, 2.6, 2.0, 0.6, q.ry); } // back shelf
    // tin awning on bamboo poles
    S.tin.color('#a89c8c');
    { const [x, z] = L(0, 0.6); S.tin.obox(x, 2.55, z, 3.4, 0.05, 2.8, q.ry); }
    for (const [lx, lz] of [[-1.6, 1.9], [1.6, 1.9]]) { const [x, z] = L(lx, lz); S.wood.color('#8a7048').cyl(x, 0, z, 0.05, 2.55, 0.05, 5, false); }
    // clay chulha with glowing coals, the aluminium kettle on top
    { const [x, z] = L(-0.7, 0.05); S.plain.color('#8a5a3a').cyl(x, 1.0, z, 0.28, 1.4, 0.24, 10); S.coal.color('#ffffff').cyl(x, 1.4, z, 0.2, 1.43, 0.2, 8); S.metal.color('#b8bcc0').cyl(x, 1.43, z, 0.16, 1.68, 0.12, 10); S.metal.dome(x, 1.68, z, 0.12, 0.08, 8, 2); const [sx, sz] = L(-0.48, 0.1); S.metal.beam(x, 1.55, z, sx, 1.68, sz, 0.035); }
    // stacks of kulhars and glass jars of biscuits
    S.plain.color('#b5653a');
    for (let i = 0; i < 4; i++) { const [x, z] = L(0.2 + i * 0.22, 0.25); for (let k = 0; k < 3; k++) S.plain.cyl(x, 1.0 + k * 0.07, z, 0.045, 1.07 + k * 0.07, 0.06, 6); }
    S.plain.color('#c8d8d0');
    for (let i = 0; i < 3; i++) { const [x, z] = L(0.4 + i * 0.25, -0.75); S.plain.cyl(x, 2.1, z, 0.1, 2.38, 0.1, 8); }
    // the bench for the arguing regulars, and a newspaper
    S.wood.color('#5a3e28');
    { const [x, z] = L(0, 2.3); S.wood.obox(x, 0.45, z, 2.2, 0.08, 0.4, q.ry); for (const lx of [-0.95, 0.95]) { const [a, b] = L(lx, 2.3); S.wood.obox(a, 0.21, b, 0.08, 0.42, 0.35, q.ry); } }
    { const [x, z] = L(1.6, 1.2); S.wood.obox(x, 0.4, z, 0.5, 0.06, 1.6, q.ry); }
    S.plain.color('#e8e0c8'); { const [x, z] = L(0.4, 2.3); S.plain.obox(x, 0.5, z, 0.4, 0.01, 0.3, q.ry + 0.3); }
    // little sign
    { const [x, z] = L(0, 1.9), i = signsOf('chai')[Math.floor(rr() * 3)], uv = signUV(i), w = 1.4, hx = Math.cos(q.ry) * w / 2, hz = -Math.sin(q.ry) * w / 2;
      S.signs.quad([x - hx, 2.62, z - hz], [x + hx, 2.62, z + hz], [x + hx, 2.97, z + hz], [x - hx, 2.97, z - hz], [uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]]); }
    { const [x, z] = L(0, 0); api.addColOnce && api.addColOnce(x - 1.2, z - 1.2, x + 1.2, z + 0.6, 1.1); }
  }
  function blockDetail(b, S2, W, r2) {
    const rr = rngS(Math.floor(b.ix0 * 7 + b.iz0 * 13));
    // courtyard: hand pump, tulsi mancha, washing lines
    if (b.courtRect) {
      const [cx0, cz0, cx1, cz1] = b.courtRect;
      if (cx1 - cx0 > 4 && cz1 - cz0 > 4 && cx1 - cx0 < 30 && cz1 - cz0 < 30 && !b.open) { // house courtyards only
        if (rr() < 0.6) handPump((cx0 + cx1) / 2 + (rr() - 0.5) * 2, (cz0 + cz1) / 2 + (rr() - 0.5) * 2);
        if (rr() < 0.4) { const x = cx0 + 1.2, z = cz0 + 1.2; S.stone.color([0.85, 0.8, 0.7]).noFac().box(x - 0.4, 0, z - 0.4, x + 0.4, 0.9, z + 0.4, 32); }
        for (let i = 0; i < 2; i++) if (rr() < 0.7) { const y = 3 + rr() * 4, z = cz0 + 1 + rr() * (cz1 - cz0 - 2); clothesLine(cx0, z, cx1, z, y, rr); }
      }
    }
    if (b.open === 'chowk' || b.open === 'square') {
      const cx = (b.ix0 + b.ix1) / 2, cz = (b.iz0 + b.iz1) / 2;
      // raised platform round a (future) peepal tree, a tiny shrine, market stalls
      S.stone.color([0.86, 0.82, 0.74]).noFac();
      S.stone.cyl(cx, 0, cz, 4, 0.7, 4, 16); api.addColOnce && api.addColOnce(cx - 3.6, cz - 3.6, cx + 3.6, cz + 3.6, 0.7);
      S.plaster.color([0.95, 0.85, 0.75]).noFac().box(cx + 5, 0, cz - 1, cx + 7, 2.2, cz + 1, 32); S.roof.color('#c85a3a').hip(cx + 5, cz - 1, cx + 7, cz + 1, 2.2, 1.2, 0.2);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, R = Math.min(b.ix1 - b.ix0, b.iz1 - b.iz0) / 2 - 3, x = cx + Math.sin(a) * R, z = cz + Math.cos(a) * R;
        S.cloth.color(pickR(rr, AWN)).obox(x, 2.4, z, 2.6, 0.05, 2.2, a);
        for (const [lx, lz] of [[-1.2, -1], [1.2, -1], [1.2, 1], [-1.2, 1]]) { const px = x + lx * Math.cos(a) + lz * Math.sin(a), pz = z - lx * Math.sin(a) + lz * Math.cos(a); S.wood.color('#7a6040').cyl(px, 0, pz, 0.04, 2.4, 0.04, 4, false); }
        S.wood.color('#6b4a30').obox(x, 0.4, z, 2, 0.8, 1.2, a);
        for (let k = 0; k < 4; k++) S.plain.color(pickR(rr, ['#d98b1f', '#c33b2b', '#6f9a3a', '#e3c64a', '#e8e0c8'])).cyl(x + (k - 1.5) * 0.4 * Math.cos(a), 0.8, z - (k - 1.5) * 0.4 * Math.sin(a), 0.2, 0.95, 0.22, 7);
      }
    }
  }
  function roadDetail(s, ch, S2, r2) {
    const isV = s.x0 === s.x1, L = isV ? s.z1 - s.z0 : s.x1 - s.x0, hw = s.w / 2;
    const inChunk = (x, z) => ck(x, z) === ch.k;
    const rr = rngS(Math.floor(s.x0 * 3 + s.z0 * 5 + L));
    if (s.kind === 'avenue' || s.kind === 'street') {
      // gas lamps along the footpath
      if (s.pv > 0 && zoneAt(s.x0, s.z0) !== 'river') for (let t = 12, side = 1; t < L - 6; t += s.kind === 'avenue' ? 32 : 40, side = -side) {
        const o = (hw + 0.4) * side, x = isV ? s.x0 + o : s.x0 + t, z = isV ? s.z0 + t : s.z0 + o;
        if (!inChunk(x, z) || api.blocked(x, z)) continue;
        S.metal.color('#1e2422').cyl(x, 0.1, z, 0.12, 0.6, 0.08, 8).cyl(x, 0.6, z, 0.06, 3.6, 0.05, 6, false);
        S.metal.box(x - 0.22, 3.6, z - 0.22, x + 0.22, 3.65, z + 0.22, 0); S.glow.color('#ffffff').box(x - 0.16, 3.65, z - 0.16, x + 0.16, 4.05, z + 0.16, 32); S.metal.cyl(x, 4.05, z, 0.25, 4.3, 0.02, 4);
      }
    }
    if (s.kind === 'gali' || (s.kind === 'street' && s.w < 10)) {
      // overhead wires and washing lines across the lane
      for (let t = 4 + rr() * 6; t < L - 2; t += 4 + rr() * 9) {
        const x = isV ? s.x0 : s.x0 + t, z = isV ? s.z0 + t : s.z0;
        if (!inChunk(x, z)) continue;
        const y1 = 5.5 + rr() * 4, y2 = y1 + (rr() - 0.5) * 2, sag = 0.3 + rr() * 0.5, h = hw + (s.pv || 0) + 0.05, dx = (rr() - 0.5) * 3;
        const A = isV ? [x - h, y1, z] : [x, y1, z - h], B = isV ? [x + h, y2, z + dx] : [x + dx, y2, z + h];
        const Mq = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - sag, (A[2] + B[2]) / 2];
        wires.push(...A, ...Mq, ...Mq, ...B);
        if (s.kind === 'gali' && rr() < 0.4) clothesLine(A[0], A[2], B[0], B[2], Math.min(y1, y2) - 1, rr);
      }
      if (s.kind === 'gali') {
        // long wires along the lane fixed to the walls
        for (const side of [-1, 1]) if (rr() < 0.6) {
          const o = (hw - 0.1) * side, y = 6 + rr() * 2;
          for (let t = 0; t < L; t += 12) { const ta = t, tb = Math.min(L, t + 12), xa = isV ? s.x0 + o : s.x0 + ta, za = isV ? s.z0 + ta : s.z0 + o, xb = isV ? s.x0 + o : s.x0 + tb, zb = isV ? s.z0 + tb : s.z0 + o; if (inChunk(xa, za)) wires.push(xa, y, za, (xa + xb) / 2, y - 0.25, (za + zb) / 2, (xa + xb) / 2, y - 0.25, (za + zb) / 2, xb, y, zb); }
        }
        // hand pumps at some gali corners
        if (rr() < 0.25) { const t = 2 + rr() * (L - 4), x = isV ? s.x0 + (hw - 0.6) : s.x0 + t, z = isV ? s.z0 + t : s.z0 + (hw - 0.6); if (inChunk(x, z) && !api.blocked(x, z)) handPump(x, z); }
      }
    }
  }
  function handPump(x, z) {
    S.stone.color([0.7, 0.68, 0.64]).noFac().box(x - 0.6, 0, z - 0.6, x + 0.6, 0.15, z + 0.6, 32);
    S.metal.color('#2c4a3a').cyl(x, 0.15, z, 0.09, 1.1, 0.08, 8).cyl(x, 1.1, z, 0.11, 1.35, 0.09, 8);
    S.metal.beam(x, 0.85, z, x + 0.35, 0.75, z, 0.05).beam(x, 1.3, z, x - 0.7, 1.05, z, 0.04);
    api.addColOnce && api.addColOnce(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 1.3);
  }
  function clothesLine(xa, za, xb, zb, y, rr) {
    wires.push(xa, y, za, (xa + xb) / 2, y - 0.3, (za + zb) / 2, (xa + xb) / 2, y - 0.3, (za + zb) / 2, xb, y, zb);
    const L = Math.hypot(xb - xa, zb - za), ux = (xb - xa) / L, uz = (zb - za) / L;
    for (let t = 0.5; t < L - 0.8; t += 0.9 + rr() * 0.8) {
      if (rr() < 0.3) continue;
      const w = rr() < 0.4 ? 1.2 + rr() * 0.8 : 0.5 + rr() * 0.3, hh = w > 1 ? 1.6 + rr() * 0.8 : 0.6 + rr() * 0.3;
      const sag = Math.sin((t / L) * Math.PI) * 0.3, yy = y - sag;
      S.cloth.color(pickR(rr, CLOTH));
      const ax = xa + ux * t, az = za + uz * t, bx = ax + ux * w, bz = az + uz * w;
      S.cloth.quad([ax, yy - hh, az], [bx, yy - hh, bz], [bx, yy, bz], [ax, yy, az], [0, 0, 1, 0, 1, 1, 0, 1]);
    }
  }
}
