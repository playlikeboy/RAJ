// The world: Calcutta 1940 built from src/map/layout.js (city agent). Collision, ground
// height, water, the minimap canvas and the per-frame city update live here; the city
// itself is built by src/city/*. Positions and routes come from src/map/nav.js (PLACES).
import * as THREE from 'three';
import { G } from './state.js';
import { clamp } from './util.js';
import { BOUNDS, WATER_Y, ZONE_NAMES, zoneAt, ZONES, GROUND_AREAS, LANDMARKS } from './map/layout.js';
import { plan } from './city/plan.js';
import { initMats } from './city/mats.js';
import { buildCity, updateCity, warmDetail } from './city/build.js';

export const DNAMES = ZONE_NAMES;
/** Zone id at a point (see layout.js ZONES; 'river' on the water). */
export const districtAt = zoneAt;

// ---- Collision -------------------------------------------------------------
const CG = 16, grid = new Map();
const key = (cx, cz) => (cx + 512) * 1024 + (cz + 512);
export function addCol(x0, z0, x1, z1, h = 10) {
  const c = { x0, z0, x1, z1, h };
  for (let cx = Math.floor(x0 / CG); cx <= Math.floor(x1 / CG); cx++)
    for (let cz = Math.floor(z0 / CG); cz <= Math.floor(z1 / CG); cz++) {
      const k = key(cx, cz);
      let l = grid.get(k); if (!l) grid.set(k, (l = []));
      l.push(c);
    }
}
const once = new Set();
/** addCol that ignores a rectangle already added (lazy detail chunks call it again). */
export function addColOnce(x0, z0, x1, z1, h) { const k = `${x0.toFixed(1)},${z0.toFixed(1)},${x1.toFixed(1)},${z1.toFixed(1)}`; if (once.has(k)) return; once.add(k); addCol(x0, z0, x1, z1, h); }
/** A wall between two points of thickness t, as a run of small boxes (for walls at an angle). */
export function addColSeg(ax, az, bx, bz, t = 1, h = 10) {
  const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / Math.max(0.8, t)));
  for (let i = 0; i <= n; i++) { const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n; addCol(x - t / 2, z - t / 2, x + t / 2, z + t / 2, h); }
}
/** Push a circle out of all buildings. Mutates pos; returns true on contact. */
export function collide(pos, r) {
  let hit = false;
  const cx0 = Math.floor((pos.x - r) / CG), cx1 = Math.floor((pos.x + r) / CG);
  const cz0 = Math.floor((pos.z - r) / CG), cz1 = Math.floor((pos.z + r) / CG);
  const y = pos.y || 0;
  for (let cx = cx0; cx <= cx1; cx++) for (let cz = cz0; cz <= cz1; cz++) {
    const l = grid.get(key(cx, cz)); if (!l) continue;
    for (const c of l) {
      if (c.h < y + 0.5) continue; // low things you are standing on
      const px = clamp(pos.x, c.x0, c.x1), pz = clamp(pos.z, c.z0, c.z1);
      const dx = pos.x - px, dz = pos.z - pz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      hit = true;
      if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (r - d) / d; pos.x += dx * k; pos.z += dz * k; }
      else {
        const l0 = pos.x - c.x0, r0 = c.x1 - pos.x, t0 = pos.z - c.z0, b0 = c.z1 - pos.z, m = Math.min(l0, r0, t0, b0);
        if (m === l0) pos.x = c.x0 - r; else if (m === r0) pos.x = c.x1 + r; else if (m === t0) pos.z = c.z0 - r; else pos.z = c.z1 + r;
      }
    }
  }
  return hit;
}
/** Height of the building covering this point, or 0. */
export function colH(x, z) {
  const l = grid.get(key(Math.floor(x / CG), Math.floor(z / CG)));
  if (!l) return 0;
  let h = 0;
  for (const c of l) if (x >= c.x0 && x <= c.x1 && z >= c.z0 && z <= c.z1 && c.h > h) h = c.h;
  return h;
}
export const blocked = (x, z) => colH(x, z) > 0;
/** Line of sight on the ground plane. */
export function los(ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 2);
  for (let s = 1; s < n; s++) { const t = s / n; if (colH(ax + (bx - ax) * t, az + (bz - az) * t) > 1.6) return false; }
  return true;
}
/** March a 3D ray; distance to first building or ground, else max. */
export function rayHitWorld(o, d, max) {
  for (let t = 0.5; t < max; t += 0.75) {
    const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
    if (y < 0 && y < groundY(x, z)) return t;
    if (colH(x, z) > y) return t;
  }
  return max;
}

// ---- Water -------------------------------------------------------------------
const NZ = [ZONES.village, ZONES.sundarbans];
/** Inside the village or Sundarbans, whose ground and water the nature agent builds. */
export const inNature = (x, z) => NZ.some((r) => x >= r[0] && x < r[2] && z >= r[1] && z < r[3]);
/** Water surface height at (x, z), or null on land (boats, splashes). */
export function waterAt(x, z) {
  if (inNature(x, z)) return deck(x, z) || !G.nature ? null : G.nature.waterAt(x, z);
  return isWater(x, z) ? WATER_Y : null;
}
let P = null;
const deck = (x, z) => { const k = (P || (P = plan())).cellIndex(x, z); return k >= 0 && (P.mask[k] & 2) !== 0; };
/** True over open water (river, canals, creeks, dock basins), false on land, bridges, ghats and jetties. */
export function isWater(x, z) {
  if (inNature(x, z)) return !deck(x, z) && !!(G.nature && G.nature.waterAt(x, z) !== null); // ponds and creeks are the nature agent's
  const k = (P || (P = plan())).cellIndex(x, z);
  return k >= 0 && (P.mask[k] & 3) === 1;
}
export const walkable = (x, z) => !isWater(x, z) && !blocked(x, z);
/** Mark a rectangle walkable over water (a deck). */
export function addDeck(r) {
  const p = P || (P = plan());
  for (let z = r[1] + 0.25; z < r[3]; z += 1) for (let x = r[0] + 0.25; x < r[2]; x += 1) { const k = p.cellIndex(x, z); if (k >= 0) p.mask[k] |= 2; }
}
const DIRS = Array.from({ length: 16 }, (_, i) => [Math.sin((i / 16) * Math.PI * 2), Math.cos((i / 16) * Math.PI * 2)]);
/** Keep p inside the map and out of the water (unless boat: then keep it on the water). */
export function clampWorld(p, r = 0.5, boat = false) {
  p.x = clamp(p.x, BOUNDS.x0 + 4, BOUNDS.x1 - 4);
  p.z = clamp(p.z, BOUNDS.z0 + 4, BOUNDS.z1 - 4);
  if (boat) {
    if (isWater(p.x, p.z)) return;
    for (let d = 1; d <= 30; d += 1) for (const [sx, sz] of DIRS) if (isWater(p.x + sx * d, p.z + sz * d)) { p.x += sx * (d + r); p.z += sz * (d + r); return; }
    return;
  }
  if (!isWater(p.x, p.z)) return;
  for (let d = 0.5; d <= 60; d += 0.5) for (const [sx, sz] of DIRS) {
    const x = p.x + sx * d, z = p.z + sz * d;
    if (!isWater(x, z)) { p.x = x + sx * r; p.z = z + sz * r; return; }
  }
}

// ---- Ground height -------------------------------------------------------------
const GG = 16, ground = new Map();
/** Register a raised surface: box [x0,z0,x1,z1] with a height or a function (x, z) -> y. */
export function addGround(box, h) {
  const e = { box, h };
  for (let i = Math.floor(box[0] / GG); i <= Math.floor(box[2] / GG); i++) for (let j = Math.floor(box[1] / GG); j <= Math.floor(box[3] / GG); j++) {
    const k = key(i, j); let l = ground.get(k); if (!l) ground.set(k, (l = [])); l.push(e);
  }
}
/** Height of the walkable surface (roads 0, footpaths 0.13, ghat steps, decks, platforms). */
export function groundY(x, z) {
  const l = ground.get(key(Math.floor(x / GG), Math.floor(z / GG)));
  let y = null;
  if (l) for (const e of l) {
    const b = e.box;
    if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
    const h = typeof e.h === 'function' ? e.h(x, z) : e.h;
    if (y === null || h > y) y = h;
  }
  if (inNature(x, z) && G.nature) { const h = G.nature.heightAt(x, z); return y !== null ? Math.max(y, h) : h; }
  if (y !== null) return y;
  return isWater(x, z) ? WATER_Y - 1.2 : 0.02;
}

// ---- Minimap -------------------------------------------------------------------
/** The map canvas: 1 px = 2 m, covering BOUNDS. Use MAP to place it. */
export let mapCanvas = null;
export const MAP = { x0: BOUNDS.x0, z0: BOUNDS.z0, size: BOUNDS.x1 - BOUNDS.x0, scale: 0.5 };
function drawMap() {
  const p = P || (P = plan()), S = MAP.scale, W = MAP.size * S;
  mapCanvas = document.createElement('canvas'); mapCanvas.width = mapCanvas.height = W;
  const g = mapCanvas.getContext('2d');
  g.save(); g.scale(S, S); g.translate(-MAP.x0, -MAP.z0);
  g.fillStyle = '#c9b993'; g.fillRect(MAP.x0, MAP.z0, MAP.size, MAP.size);
  const area = { maidan: '#8fa86a', village: '#9fb072', sundarbans: '#6f8a55', outskirts: '#b3b083' };
  for (const [a, R] of Object.entries(GROUND_AREAS)) { g.fillStyle = area[a]; for (const q of R) g.fillRect(q[0], q[1], q[2] - q[0], q[3] - q[1]); }
  g.fillStyle = '#d8ccb0';
  for (const z of ['howrah', 'kumartuli', 'burrabazar', 'college_st', 'sealdah', 'dalhousie', 'tiretta', 'chowringhee', 'park_st', 'bhowanipore', 'kalighat', 'kidderpore']) { const q = ZONES[z]; g.fillRect(q[0], q[1], q[2] - q[0], q[3] - q[1]); }
  g.restore();
  // water from the raster
  const img = g.getImageData(0, 0, W, W), d = img.data, RES = p.RES;
  for (let j = 0; j < p.MH; j++) for (let i = 0; i < p.MW; i++) {
    const m = p.mask[j * p.MW + i]; if (!(m & 1)) continue;
    const px = Math.floor((i * RES) * S), pz = Math.floor((j * RES) * S), k = (pz * W + px) * 4;
    if (m & 2) { d[k] = 150; d[k + 1] = 120; d[k + 2] = 90; } else { d[k] = 74; d[k + 1] = 124; d[k + 2] = 146; }
  }
  g.putImageData(img, 0, 0);
  g.save(); g.scale(S, S); g.translate(-MAP.x0, -MAP.z0);
  // roads
  for (const kind of ['gali', 'track', 'street', 'avenue', 'bridge']) for (const s of p.roads) {
    if (s.kind !== kind) continue;
    const hw = s.w / 2 + (kind === 'gali' ? 0 : s.pv);
    g.fillStyle = kind === 'avenue' ? '#fbf6ea' : kind === 'gali' ? '#e9ddc4' : kind === 'track' ? '#cdb98a' : kind === 'bridge' ? '#a08060' : '#f2ead8';
    g.fillRect(s.x0 - hw, s.z0 - hw, s.x1 - s.x0 + 2 * hw, s.z1 - s.z0 + 2 * hw);
  }
  // buildings
  g.fillStyle = '#9e8a72';
  for (const l of p.lots) g.fillRect(l.x0, l.z0, l.x1 - l.x0, l.z1 - l.z0);
  g.fillStyle = '#8c7a66';
  for (const q of p.riverside) g.fillRect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0);
  g.fillStyle = '#b88f7a';
  for (const k of ['howrah_station', 'writers', 'gpo', 'lalbazar', 'govt_house', 'great_eastern', 'grand_hotel', 'indian_museum', 'sealdah_station', 'presidency', 'medical_college', 'coffee_house', 'kalighat_temple', 'victoria', 'fort_william']) {
    const q = LANDMARKS[k]; g.fillStyle = k === 'victoria' ? '#f2efe6' : k === 'fort_william' ? '#b9a885' : '#b88f7a';
    if (k === 'victoria') g.fillRect((q[0] + q[2]) / 2 - 50, (q[1] + q[3]) / 2 - 24, 100, 72); else if (k === 'fort_william') { g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + Math.PI / 8, R = i % 2 ? 74 : 106; g.lineTo((q[0] + q[2]) / 2 + Math.sin(a) * R, (q[1] + q[3]) / 2 + Math.cos(a) * R); } g.fill(); }
    else g.fillRect(q[0] + 3, q[1] + 3, q[2] - q[0] - 6, q[3] - q[1] - 6);
  }
  // chai corners
  g.fillStyle = '#c0392b';
  for (const c of p.chai) { g.beginPath(); g.arc(c.x, c.z, 4, 0, Math.PI * 2); g.fill(); }
  // labels
  g.fillStyle = 'rgba(40,30,20,.55)'; g.textAlign = 'center'; g.font = 'bold 26px Georgia';
  for (const [z, q] of Object.entries(ZONES)) if (z !== 'river') g.fillText(ZONE_NAMES[z].toUpperCase(), (q[0] + q[2]) / 2, (q[1] + q[3]) / 2);
  g.save(); g.translate(-650, 300); g.rotate(-Math.PI / 2); g.fillStyle = 'rgba(230,240,250,.8)'; g.fillText('HOOGHLY', 0, 0); g.restore();
  g.restore();
}

// ---- Build / update ---------------------------------------------------------------
const wires = [];
/** Build time and counts, for tests. */
export const cityStats = { buildMs: 0 };
export function buildWorld(scene) {
  const t0 = performance.now(); initMats();
  buildCity(scene, { addCol, addColOnce, addColSeg, addGround, addDeck, blocked, wire: (pts) => wires.push(...pts) });
  if (wires.length) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3));
    scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x222222 })));
  }
  drawMap(); cityStats.buildMs = Math.round(performance.now() - t0);
}
const _cam = { x: 0, z: 0 };
export function updateWorld(dt) {
  const c = G.camera;
  if (c) { _cam.x = c.position.x; _cam.z = c.position.z; }
  updateCity(dt, c ? _cam : null, G.night || 0);
}
/** Build street detail near (x, z) at once (after a teleport or for a test shot). */
export const warmCity = (x, z, r) => warmDetail(x, z, r);
