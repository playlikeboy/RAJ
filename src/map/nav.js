// Navigation API (contract in docs/PLAN.md section 7). Owner: city agent.
// This first version runs on the old square road grid in world.js so other areas can
// code against the API today; the city agent replaces the internals with a road and
// gali graph built from layout.js. Keep every exported signature.
import { X, Z, N, CELL, HALF, roadStep, blocked, pv, rm } from '../world.js';
import { clamp, pick } from '../util.js';

/** Next waypoint toward (tx, tz) along roads. */
export const navStep = (x, z, tx, tz) => roadStep(x, z, tx, tz);

/** Pedestrian wandering. state: { x, z, node?, prev? } -> { x, z, node, prev }. */
export function wanderNext(s) {
  const i = clamp(Math.round((s.x + HALF) / CELL), 0, N), j = clamp(Math.round((s.z + HALF) / CELL), 0, N);
  const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ i: i + a, j: j + b })).filter((n) => n.i >= 0 && n.i <= N && n.j >= 0 && n.j <= N && !(s.prev && n.i === s.prev.i && n.j === s.prev.j));
  const n = pick(opts);
  const sx = s.x >= X(i) ? 1 : -1, sz = s.z >= Z(j) ? 1 : -1;
  return { x: X(n.i) + sx * 7.6, z: Z(n.j) + sz * 7.6, node: n, prev: { i, j } };
}

/** A random walkable pavement point between rMin and rMax from (cx, cz), or null. */
export function pavementPoint(cx, cz, rMin, rMax) {
  for (let k = 0; k < 8; k++) {
    const a = Math.random() * 6.283, d = rMin + Math.random() * (rMax - rMin);
    const i = Math.round((cx + Math.sin(a) * d + HALF) / CELL), j = Math.round((cz + Math.cos(a) * d + HALF) / CELL);
    if (i < 0 || i > N || j < 0 || j > N) continue;
    const o = pick([-1, 1]) * 7.6, along = Math.random() < 0.5;
    const x = along ? clamp(cx + Math.sin(a) * d, -430, 430) : X(i) + o, z = along ? Z(j) + o : clamp(cz + Math.cos(a) * d, -430, 430);
    if (!blocked(x, z) && z < 436 && Math.hypot(x - cx, z - cz) >= rMin) return { x, z };
  }
  return null;
}

// Road graph on the grid: an edge is { a: {i,j}, b: {i,j} }, dir 1 = a to b.
const node = (i, j) => ({ i, j, x: X(i), z: Z(j) });
/** A spawn on a road lane: { x, z, heading, edge, dir } or null. */
export function trafficSpawn(cx, cz, rMin, rMax) {
  const i = clamp(Math.round((cx + HALF) / CELL) + Math.floor(Math.random() * 7) - 3, 0, N), j = clamp(Math.round((cz + HALF) / CELL) + Math.floor(Math.random() * 7) - 3, 0, N);
  const [di, dj] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), i2 = i + di, j2 = j + dj;
  if (i2 < 0 || i2 > N || j2 < 0 || j2 > N) return null;
  const edge = { a: node(i, j), b: node(i2, j2), w: 12 }, s = 14 + Math.random() * 44, p = lanePoint(edge, 1, s);
  const d = Math.hypot(p.x - cx, p.z - cz);
  return d < rMin || d > rMax ? null : { ...p, edge, dir: 1 };
}
/** Where to go at the end of an edge. */
export function trafficNext(edge, dir) {
  const A = dir > 0 ? edge.a : edge.b, B = dir > 0 ? edge.b : edge.a;
  const c = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ i: B.i + a, j: B.j + b })).filter((n) => n.i >= 0 && n.i <= N && n.j >= 0 && n.j <= N && !(n.i === A.i && n.j === A.j));
  const n = pick(c);
  return { edge: { a: node(B.i, B.j), b: node(n.i, n.j), w: 12 }, dir: 1 };
}
/** Point on the left-hand lane, s metres from the edge's start in direction dir. */
export function lanePoint(edge, dir, s) {
  const A = dir > 0 ? edge.a : edge.b, B = dir > 0 ? edge.b : edge.a;
  const len = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / len, dz = (B.z - A.z) / len, off = (edge.w || 12) / 4;
  return { x: A.x + dx * s + dz * off, z: A.z + dz * s - dx * off, heading: Math.atan2(dx, dz), len };
}

// Named places. Missions use names only; the city agent moves them onto the new map.
export const PLACES = {
  howrah_station: pv(5, 1, -1), pontoon_bridge_e: rm(3, 1), howrah_bridge_works: rm(2, 1),
  burrabazar_chowk: { x: X(5) + 36, z: Z(7) + 36 }, home: pv(4, 4, -1), nukkad_chai: pv(6, 6, 1), nukkad_chai_2: pv(1, 5, 1), nukkad_chai_3: pv(7, 11, 1),
  bhola_godown: pv(5, 11, 1), seth_gaddi: pv(1, 7, -1), seth_mansion: pv(10, 7, -1), kumartuli_ghat: { x: X(4), z: 512 },
  college_st_press: { x: X(6) + 46, z: Z(9) - 8.2 }, coffee_house: pv(6, 8, 1), lalbazar: pv(8, 9, -1), writers_building: pv(9, 9, -1), gpo: pv(9, 8, 1),
  tiretta_den: pv(3, 8, 1), opium_godown: rm(8, 11), chowringhee_club: pv(9, 6, 1), esplanade_tram_depot: rm(7, 6), maidan_race_start: rm(10, 7),
  fort_william_gate: pv(10, 3, 1), victoria_memorial: pv(9, 4, 1), park_st_jazz: pv(11, 5, 1), kalighat_temple: pv(2, 9, 1),
  kidderpore_dock: { x: X(6), z: 446 }, steamer_berth: { x: X(6), z: 510 }, sealdah_station: pv(7, 1, -1),
  village_square: pv(0, 2, 1), village_zamindar_house: pv(1, 2, -1), sundarbans_jetty: { x: X(8), z: 512 }, sundarbans_camp: pv(11, 11, -1),
  hospital: pv(8, 4, -1), police_thana: pv(8, 9, -1), tailor: pv(4, 7, -1), arms_dealer: pv(3, 11, -1), garage: rm(2, 8), pawn_shop: pv(5, 5, 1),
  cinema: pv(7, 6, -1), dawakhana: pv(5, 8, -1), barber: pv(3, 6, 1),
};
