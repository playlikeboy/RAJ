// Navigation API (contract in docs/PLAN.md section 7). Owner: city agent.
// A road + gali graph built from the street plan (src/city/plan.js): nodes are junctions,
// edges are road pieces between them. Edge: { id, a, b, w, pv, kind, len, drive, name, tram }
// where a, b are nodes { id, x, z, e: [edges] }. Galis (3–5 m lanes) are walkable, not drivable.
import { plan, lotDoor } from '../city/plan.js';
import { LANDMARKS, BRIDGES, TRAM_DEPOT, eastBank, westBank } from './layout.js';
import { blocked } from '../world.js';
import { SQ as NSQ, PONDS as NPONDS, ZAMINDAR as NZAM, JETTY as NJETTY, CAMP as NCAMP } from '../nature/plan.js';

const P = plan();
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ---- graph ------------------------------------------------------------------
const nodes = [], edges = [], nodeAt = new Map();
const key = (x, z) => Math.round(x * 2) + ',' + Math.round(z * 2);
function node(x, z) {
  const k = key(x, z);
  let n = nodeAt.get(k);
  if (!n) { n = { id: nodes.length, x, z, e: [] }; nodes.push(n); nodeAt.set(k, n); }
  return n;
}
(function build() {
  const R = P.roads, V = R.filter((s) => s.x0 === s.x1), H = R.filter((s) => s.x0 !== s.x1);
  const cuts = new Map(R.map((s) => [s, s.x0 === s.x1 ? [s.z0, s.z1] : [s.x0, s.x1]]));
  const T = 0.75;
  for (const v of V) for (const h of H) {
    if (v.x0 < h.x0 - T || v.x0 > h.x1 + T || h.z0 < v.z0 - T || h.z0 > v.z1 + T) continue;
    cuts.get(v).push(Math.min(v.z1, Math.max(v.z0, h.z0)));
    cuts.get(h).push(Math.min(h.x1, Math.max(h.x0, v.x0)));
  }
  // collinear touching segments (a street continuing an avenue) share their end nodes via the key
  for (const s of R) {
    const isV = s.x0 === s.x1, c = [...new Set(cuts.get(s).map((t) => Math.round(t * 2) / 2))].sort((a, b) => a - b);
    for (let i = 0; i < c.length - 1; i++) {
      if (c[i + 1] - c[i] < 0.6) continue;
      const a = isV ? node(s.x0, c[i]) : node(c[i], s.z0), b = isV ? node(s.x0, c[i + 1]) : node(c[i + 1], s.z0);
      const e = { id: edges.length, a, b, w: s.w, pv: s.pv, kind: s.kind, name: s.name, tram: s.tram, len: Math.hypot(b.x - a.x, b.z - a.z), drive: s.kind !== 'gali' };
      edges.push(e); a.e.push(e); b.e.push(e);
    }
  }
  // snap: T-junction ends that stop a little short of a road (rounding) join the nearest node
  for (const n of nodes) if (n.e.length === 1) {
    let best = null, bd = 1.6;
    for (const m of nodes) { if (m === n) continue; const d = Math.abs(m.x - n.x) + Math.abs(m.z - n.z); if (d < bd) { bd = d; best = m; } }
    if (best) { const e = { id: edges.length, a: n, b: best, w: n.e[0].w, pv: 0, kind: n.e[0].kind, len: bd, drive: n.e[0].drive }; edges.push(e); n.e.push(e); best.e.push(e); }
  }
})();

// spatial hash of edges (40 m cells)
const CS = 40, ehash = new Map();
const hk = (i, j) => i * 4096 + j;
for (const e of edges) {
  const m = e.w / 2 + e.pv + 2;
  for (let i = Math.floor((Math.min(e.a.x, e.b.x) - m) / CS); i <= Math.floor((Math.max(e.a.x, e.b.x) + m) / CS); i++)
    for (let j = Math.floor((Math.min(e.a.z, e.b.z) - m) / CS); j <= Math.floor((Math.max(e.a.z, e.b.z) + m) / CS); j++) {
      const k = hk(i, j); let l = ehash.get(k); if (!l) ehash.set(k, (l = [])); l.push(e);
    }
}
function proj(e, x, z) {
  const dx = e.b.x - e.a.x, dz = e.b.z - e.a.z, L2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((x - e.a.x) * dx + (z - e.a.z) * dz) / L2));
  const px = e.a.x + dx * t, pz = e.a.z + dz * t;
  return { t, x: px, z: pz, d: Math.hypot(x - px, z - pz) };
}
/** Nearest edge to (x, z) within maxD metres (drive: only drivable roads). */
export function nearestEdge(x, z, drive = false, maxD = 120) {
  let best = null, bd = maxD;
  const ci = Math.floor(x / CS), cj = Math.floor(z / CS);
  for (let rad = 0; rad <= Math.ceil(maxD / CS); rad++) {
    for (let i = ci - rad; i <= ci + rad; i++) for (let j = cj - rad; j <= cj + rad; j++) {
      if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== rad) continue;
      const l = ehash.get(hk(i, j)); if (!l) continue;
      for (const e of l) { if (drive && !e.drive) continue; const d = proj(e, x, z).d - e.w / 2; if (d < bd) { bd = d; best = e; } }
    }
    if (best && bd < (rad - 0.5) * CS) break;
  }
  return best;
}

// ---- shortest paths: distance tables toward a target edge, cached -------------
const tables = new Map();
function table(te, tx, tz, drive) {
  const k = te.id * 2 + (drive ? 1 : 0);
  let T = tables.get(k);
  if (T) { tables.delete(k); tables.set(k, T); return T; }
  const D = new Float64Array(nodes.length).fill(Infinity); // float64: float32 rounding makes Dijkstra re-relax forever
  const p = proj(te, tx, tz);
  // binary heap of [dist, node]
  const heap = [];
  const push = (d, n) => { heap.push([d, n]); let i = heap.length - 1; while (i > 0) { const q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  D[te.a.id] = p.t * te.len; D[te.b.id] = (1 - p.t) * te.len;
  push(D[te.a.id], te.a); push(D[te.b.id], te.b);
  while (heap.length) {
    const [d, n] = pop();
    if (d > D[n.id]) continue;
    for (const e of n.e) {
      if (drive && !e.drive) continue;
      const m = e.a === n ? e.b : e.a, nd = d + e.len;
      if (nd < D[m.id]) { D[m.id] = nd; push(nd, m); }
    }
  }
  T = { D, p };
  tables.set(k, T);
  if (tables.size > 48) tables.delete(tables.keys().next().value);
  return T;
}

/** Next waypoint toward (tx, tz) along roads and galis. drive = true keeps to roads a car fits. */
export function navStep(x, z, tx, tz, drive = false) {
  const e = nearestEdge(x, z, drive), te = nearestEdge(tx, tz, drive);
  if (!e || !te) return { x: tx, z: tz };
  const { D, p } = table(te, tx, tz, drive);
  if (e === te) return { x: tx, z: tz };
  const here = proj(e, x, z);
  if (here.d > e.w / 2 + e.pv + 3) return { x: here.x, z: here.z }; // get onto the road first
  const ca = Math.hypot(x - e.a.x, z - e.a.z) + D[e.a.id], cb = Math.hypot(x - e.b.x, z - e.b.z) + D[e.b.id];
  const n = ca <= cb ? e.a : e.b;
  if (Math.hypot(x - n.x, z - n.z) > 2.5) return { x: n.x, z: n.z };
  if (n === te.a || n === te.b) return { x: p.x, z: p.z };
  let best = null, bd = Infinity;
  for (const f of n.e) { if (drive && !f.drive) continue; const m = f.a === n ? f.b : f.a, c = f.len + D[m.id]; if (c < bd) { bd = c; best = m; } }
  return best ? { x: best.x, z: best.z } : { x: tx, z: tz };
}
/** Whole route as a list of points (for missions, AI and the map). */
export function navPath(x, z, tx, tz, drive = false, max = 400) {
  const out = [];
  let cx = x, cz = z;
  for (let i = 0; i < max; i++) {
    const s = navStep(cx, cz, tx, tz, drive);
    if (Math.hypot(s.x - cx, s.z - cz) < 0.5) break;
    out.push(s); cx = s.x; cz = s.z;
    if (s.x === tx && s.z === tz) break;
  }
  return out;
}

// ---- pedestrians ------------------------------------------------------------
function sideOff(e) { return e.pv > 0 ? e.w / 2 + e.pv * 0.5 : Math.max(0.4, e.w / 2 - 0.9); }
/** Pedestrian wandering. state: { x, z, node?, prev? } -> { x, z, node, prev }. */
export function wanderNext(s) {
  let n = s.node != null ? nodes[s.node] : null;
  if (!n) {
    const e = nearestEdge(s.x, s.z);
    if (!e) return { x: s.x, z: s.z, node: null, prev: null };
    n = Math.hypot(s.x - e.a.x, s.z - e.a.z) < Math.hypot(s.x - e.b.x, s.z - e.b.z) ? e.a : e.b;
  }
  let opts = n.e.filter((e) => (e.a === n ? e.b : e.a).id !== s.prev && e.kind !== 'bridge' || n.e.length === 1);
  if (!opts.length) opts = n.e;
  const e = pick(opts), m = e.a === n ? e.b : e.a;
  const dx = (m.x - n.x) / (e.len || 1), dz = (m.z - n.z) / (e.len || 1);
  // keep to the side of the road the walker is on
  const side = (s.x - n.x) * dz - (s.z - n.z) * dx >= 0 ? 1 : -1;
  const off = sideOff(e), back = m.e.reduce((a, f) => (f === e ? a : Math.max(a, f.w / 2 + f.pv * 0.5)), 0);
  const x = m.x + dz * off * side - dx * back, z = m.z - dx * off * side - dz * back;
  return { x, z, node: m.id, prev: n.id };
}

/** A random walkable pavement point between rMin and rMax from (cx, cz), or null. */
export function pavementPoint(cx, cz, rMin, rMax) {
  for (let k = 0; k < 10; k++) {
    const a = Math.random() * 6.283, d = rMin + Math.random() * (rMax - rMin);
    const e = nearestEdge(cx + Math.sin(a) * d, cz + Math.cos(a) * d, false, 40);
    if (!e || e.kind === 'bridge') continue;
    const t = 0.1 + Math.random() * 0.8, side = Math.random() < 0.5 ? 1 : -1, off = sideOff(e) * (e.pv > 0 ? 1 : Math.random());
    const dx = (e.b.x - e.a.x) / e.len, dz = (e.b.z - e.a.z) / e.len;
    const x = e.a.x + (e.b.x - e.a.x) * t + dz * off * side, z = e.a.z + (e.b.z - e.a.z) * t - dx * off * side;
    const dd = Math.hypot(x - cx, z - cz);
    if (dd < rMin || dd > rMax || blocked(x, z)) continue;
    return { x, z };
  }
  return null;
}

// ---- traffic ----------------------------------------------------------------
/** A spawn on a road lane: { x, z, heading, edge, dir } or null. */
export function trafficSpawn(cx, cz, rMin, rMax) {
  for (let k = 0; k < 4; k++) {
    const a = Math.random() * 6.283, d = rMin + Math.random() * (rMax - rMin);
    const e = nearestEdge(cx + Math.sin(a) * d, cz + Math.cos(a) * d, true, 60);
    if (!e || e.len < 14) continue;
    const dir = Math.random() < 0.5 ? 1 : -1, s = 5 + Math.random() * (e.len - 10), p = lanePoint(e, dir, s);
    const dd = Math.hypot(p.x - cx, p.z - cz);
    if (dd < rMin || dd > rMax) continue;
    return { ...p, edge: e, dir };
  }
  return null;
}
/** Where to go at the end of an edge: { edge, dir }. */
export function trafficNext(edge, dir) {
  const B = dir > 0 ? edge.b : edge.a;
  const c = B.e.filter((e) => e !== edge && e.drive);
  if (!c.length) return { edge, dir: -dir };
  const ux = (dir > 0 ? 1 : -1) * (edge.b.x - edge.a.x), uz = (dir > 0 ? 1 : -1) * (edge.b.z - edge.a.z);
  const straight = c.find((e) => { const o = e.a === B ? e.b : e.a; return (o.x - B.x) * ux + (o.z - B.z) * uz > 0 && Math.abs((o.x - B.x) * uz - (o.z - B.z) * ux) < 1; });
  const e = straight && Math.random() < 0.55 ? straight : pick(c);
  return { edge: e, dir: e.a === B ? 1 : -1 };
}
/** Point on the left-hand lane, s metres from the edge's start in direction dir. */
export function lanePoint(edge, dir, s) {
  const A = dir > 0 ? edge.a : edge.b, B = dir > 0 ? edge.b : edge.a;
  const len = Math.hypot(B.x - A.x, B.z - A.z) || 1, dx = (B.x - A.x) / len, dz = (B.z - A.z) / len, off = (edge.w || 12) / 4;
  return { x: A.x + dx * s + dz * off, z: A.z + dz * s - dx * off, heading: Math.atan2(dx, dz), len };
}
/** Nearest point on the left-hand lane of a road (drive: car roads only): { x, z, heading }. */
export function roadPoint(x, z, drive = true) {
  const e = nearestEdge(x, z, drive, 400);
  if (!e) return { x, z, heading: 0 };
  const p = proj(e, x, z);
  return lanePoint(e, 1, p.t * e.len);
}
/** Driving waypoints through a list of points ({x, z}) along the roads. */
export function driveRoute(pts) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) out.push(...navPath(pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z, true));
  return out;
}
/** Overwrite places with exact spots from another area (nature's NATURE_PLACES). */
export function mergePlaces(o) { for (const k in o) if (o[k]) PLACES[k] = o[k]; }
/** The graph itself, read-only: { nodes, edges }. */
export const navGraph = () => ({ nodes, edges });

// ---- named places -------------------------------------------------------------
// Missions use names only. { x, z, heading? }: heading faces the building / sight.
const mid = (r) => ({ x: (r[0] + r[2]) / 2, z: (r[1] + r[3]) / 2 });
const L = LANDMARKS;
const door = (name, fallback) => (P.specialLots[name] ? lotDoor(P.specialLots[name]) : fallback);
const ghat = (n) => { const g = P.ghats.find((q) => q.place === n || q.name === n); return { x: g.west ? g.bank - 6 : g.bank + 6, z: g.z, heading: g.west ? Math.PI / 2 : -Math.PI / 2 }; };
const pb = BRIDGES[0];
const kd = L.kidderpore_docks;
export const PLACES = {
  howrah_station: { x: -830, z: -536, heading: Math.PI / 2 }, // the forecourt, facing the river
  pontoon_bridge_e: { x: pb.x1 + 6, z: pb.z + 2.5, heading: -Math.PI / 2 },
  pontoon_bridge_w: { x: pb.x0 - 6, z: pb.z - 2.5, heading: Math.PI / 2 },
  howrah_bridge_works: { x: -512, z: -646, heading: -Math.PI / 2 },
  burrabazar_chowk: { x: (P.chowk.ix0 + P.chowk.ix1) / 2, z: (P.chowk.iz0 + P.chowk.iz1) / 2 },
  home: door('home'), imran_house: door('imran_house'),
  bhola_godown: null, seth_gaddi: door('seth_gaddi'), seth_mansion: door('seth_mansion'),
  kumartuli_ghat: ghat('kumartuli_ghat'), jagannath_ghat: ghat('jagannath_ghat'), babughat: ghat('babughat'), prinsep_ghat: ghat('prinsep_ghat'),
  kumartuli_works: { x: (L.kumartuli_works[0] + L.kumartuli_works[2]) / 2, z: L.kumartuli_works[3] + 4 },
  college_st_press: door('college_st_press'), coffee_house: { x: L.coffee_house[2] + 1.5, z: (L.coffee_house[1] + L.coffee_house[3]) / 2, heading: -Math.PI / 2 },
  presidency_college: { x: L.presidency[0] - 1.5, z: (L.presidency[1] + L.presidency[3]) / 2, heading: Math.PI / 2 },
  lalbazar: { x: (L.lalbazar[0] + L.lalbazar[2]) / 2, z: L.lalbazar[1] - 3, heading: 0 },
  writers_building: { x: (L.writers[0] + L.writers[2]) / 2, z: L.writers[3] + 3, heading: Math.PI },
  gpo: { x: L.gpo[2] + 3, z: L.gpo[3] - 6, heading: -Math.PI / 2 },
  lal_dighi: { x: -360, z: -180, heading: Math.PI },
  govt_house: { x: (L.govt_house[0] + L.govt_house[2]) / 2, z: L.govt_house[1] - 4, heading: 0 },
  great_eastern_hotel: { x: L.great_eastern[0] - 3, z: -118, heading: Math.PI / 2 },
  tiretta_den: door('tiretta_den'), chinese_temple: { x: (L.chinese_temple[0] + L.chinese_temple[2]) / 2, z: L.chinese_temple[3] + 3, heading: Math.PI },
  opium_godown: door('opium_godown'),
  chowringhee_club: door('chowringhee_club'), grand_hotel: { x: L.grand_hotel[0] - 2, z: 85, heading: Math.PI / 2 },
  indian_museum: { x: L.indian_museum[0] - 2, z: 209, heading: Math.PI / 2 },
  esplanade_tram_depot: { x: TRAM_DEPOT.x, z: TRAM_DEPOT.z - 22, heading: Math.PI },
  ochterlony_monument: { ...mid(L.ochterlony), z: L.ochterlony[3] + 4, heading: Math.PI },
  maidan_race_start: { x: -270, z: 300, heading: Math.PI },
  fort_william_gate: { x: L.fort_william[2] + 6, z: 265, heading: -Math.PI / 2 },
  victoria_memorial: { x: (L.victoria[0] + L.victoria[2]) / 2, z: L.victoria[1] + 6, heading: Math.PI },
  park_st_jazz: door('park_st_jazz'), park_st_cemetery: { x: 618, z: L.park_cemetery[1] - 2, heading: Math.PI },
  kalighat_temple: { x: (L.kalighat_temple[0] + L.kalighat_temple[2]) / 2, z: L.kalighat_temple[1] - 4, heading: Math.PI },
  kidderpore_dock: { x: -360, z: 760, heading: Math.PI },
  steamer_berth: { x: -330, z: 945, heading: 0 },
  sealdah_station: { x: 474, z: -560, heading: Math.PI / 2 },
  // village and Sundarbans: the nature agent's layout (src/nature/plan.js); exact spots are
  // merged from NATURE_PLACES when nature has built (mergePlaces in src/city/index.js)
  village_square: { x: NSQ.x - 9, z: NSQ.z, heading: Math.PI / 2 },
  village_pond: { x: NPONDS[0].x - NPONDS[0].rx - 8.5, z: NPONDS[0].z, heading: Math.PI / 2 },
  village_zamindar_house: { x: NZAM.x - NZAM.w / 2 - 5, z: NZAM.z, heading: Math.PI / 2 },
  village_zamindar_courtyard: { x: NZAM.x, z: NZAM.z, heading: -Math.PI / 2 },
  sundarbans_jetty: { x: NJETTY.x1 - 1.5, z: NJETTY.z, heading: Math.PI / 2 },
  sundarbans_camp: { x: NCAMP.x + 2, z: NCAMP.z + 4, heading: 0 },
  sundarbans_tiger_bank: { x: NJETTY.x1 + 30, z: NJETTY.z + 5 },
  hospital: { x: (L.medical_college[0] + L.medical_college[2]) / 2, z: L.medical_college[1] - 3, heading: 0 },
  police_thana: door('police_thana'), tailor: door('tailor'), arms_dealer: door('arms_dealer'), garage: door('garage'),
  pawn_shop: door('pawn_shop'), cinema: door('cinema'), dawakhana: door('dawakhana'), barber: door('barber'),
};
// Bhola Da's godown: the riverside godown nearest Jagannath Ghat
{
  const g = P.riverside.filter((q) => !q.west).sort((a, b) => Math.abs((a.z0 + a.z1) / 2 + 700) - Math.abs((b.z0 + b.z1) / 2 + 700))[0];
  g.tag = 'bhola_godown';
  PLACES.bhola_godown = { x: g.x1 + 1.5, z: (g.z0 + g.z1) / 2, heading: -Math.PI / 2 };
}
// nukkad chai corners: nukkad_chai, nukkad_chai_2, …  (point where the customers stand)
P.chai.forEach((c, i) => { PLACES[i ? `nukkad_chai_${i + 1}` : 'nukkad_chai'] = { x: c.seat.x, z: c.seat.z, heading: c.ry + Math.PI, stall: { x: c.x, z: c.z }, zone: c.zone }; });
for (const k in PLACES) if (!PLACES[k]) delete PLACES[k];
export { eastBank, westBank };
