// Layout of the two rural zones, derived from layout.js so that they follow if the zones move.
import { ZONES, AVENUES } from '../map/layout.js';

export const VZ = ZONES.village; // [x0, z0, x1, z1]
export const SZ = ZONES.sundarbans;
const avenue = (n) => (AVENUES.find((a) => a.name === n) || { pts: [], w: 6 });
export const VTRACK = avenue('Village track');
export const JTRACK = avenue('Jungle track');

// ---- Village (Gopalpur) ---------------------------------------------------------------
const bend = VTRACK.pts[1] || [VZ[0] + 250, -300];
export const TRACK_X = bend[0];
export const SQ = { x: TRACK_X + 32, z: bend[1] + 150 }; // the square with the banyan
export const PONDS = [
  { x: SQ.x + 72, z: SQ.z + 78, rx: 30, rz: 21, depth: 1.8, ghat: true, lotus: true },
  { x: TRACK_X - 52, z: SQ.z + 215, rx: 18, rz: 13, depth: 1.4, hyacinth: true },
  { x: SQ.x + 170, z: SQ.z + 230, rx: 14, rz: 11, depth: 1.2, hyacinth: true },
];
export const ZAMINDAR = { x: SQ.x + 92, z: SQ.z - 98, w: 34, d: 30 }; // gate on the west side
export const WATER_V = -0.12; // pond water level

/** Paddy fields: [x0, z0, x1, z1]; built in a grid avoiding the village core. */
export const FIELDS = [];
{
  const blocks = [
    [VZ[0] + 15, VZ[1] + 20, TRACK_X - 25, bend[1] - 30],
    [VZ[0] + 15, bend[1] + 30, TRACK_X - 90, VZ[3] - 20],
    [TRACK_X + 15, VZ[1] + 20, VZ[2] - 10, SQ.z - 175],
    [SQ.x + 200, SQ.z + 120, VZ[2] - 10, VZ[3] - 20],
  ];
  for (const [x0, z0, x1, z1] of blocks) {
    if (x1 - x0 < 30 || z1 - z0 < 30) continue;
    const nx = Math.max(1, Math.round((x1 - x0) / 52)), nz = Math.max(1, Math.round((z1 - z0) / 44));
    const fw = (x1 - x0) / nx, fd = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) FIELDS.push([x0 + i * fw + 0.8, z0 + j * fd + 0.8, x0 + (i + 1) * fw - 0.8, z0 + (j + 1) * fd - 0.8]);
  }
}
export const PADDY_Y = 0.04; // paddy water level

// Village lanes: from the square out to huts, the pond, the zamindar's gate.
export const LANES = [
  [[TRACK_X, SQ.z], [SQ.x, SQ.z]],
  [[SQ.x, SQ.z], [PONDS[0].x - PONDS[0].rx - 6, PONDS[0].z]],
  [[SQ.x, SQ.z], [SQ.x + 20, SQ.z - 60], [ZAMINDAR.x - ZAMINDAR.w / 2 - 8, ZAMINDAR.z]],
  [[SQ.x, SQ.z], [SQ.x + 60, SQ.z + 10], [SQ.x + 140, SQ.z + 40], [SQ.x + 180, SQ.z + 150]],
  [[SQ.x, SQ.z], [SQ.x - 10, SQ.z + 90], [SQ.x + 20, SQ.z + 170]],
  [[TRACK_X, SQ.z + 120], [TRACK_X - 70, SQ.z + 150], [TRACK_X - 140, SQ.z + 140]],
];

// ---- Sundarbans ------------------------------------------------------------------------
const end = JTRACK.pts[JTRACK.pts.length - 1] || [SZ[0] + 500, SZ[1] + 500];
export const CAMP = { x: end[0] - 4, z: end[1] - 18, r: 30 };
// Creeks: polylines of [x, z, halfWidth]. The main channel passes the camp's jetty.
export const CREEKS = [
  [[CAMP.x + 100, SZ[3] + 40, 28], [CAMP.x + 85, CAMP.z + 60, 24], [CAMP.x + 50, CAMP.z + 14, 20], [CAMP.x + 62, CAMP.z - 60, 20], [CAMP.x + 140, CAMP.z - 120, 19],
    [CAMP.x + 180, CAMP.z - 200, 18], [CAMP.x + 120, CAMP.z - 280, 17], [CAMP.x + 30, CAMP.z - 320, 16], [CAMP.x - 80, CAMP.z - 360, 15], [CAMP.x - 200, CAMP.z - 390, 14], [CAMP.x - 300, CAMP.z - 420, 12], [CAMP.x - 420, CAMP.z - 440, 9]],
  [[CAMP.x + 140, CAMP.z - 120, 11], [CAMP.x + 210, CAMP.z - 80, 10], [CAMP.x + 270, CAMP.z - 40, 9], [CAMP.x + 330, CAMP.z + 10, 8]],
  [[CAMP.x - 80, CAMP.z - 360, 8], [CAMP.x - 120, CAMP.z - 290, 8], [CAMP.x - 170, CAMP.z - 240, 6]],
  [[CAMP.x - 300, CAMP.z - 420, 7], [CAMP.x - 330, CAMP.z - 340, 7], [CAMP.x - 370, CAMP.z - 270, 6]],
  [[CAMP.x + 85, CAMP.z + 60, 9], [CAMP.x + 170, CAMP.z + 70, 8], [CAMP.x + 250, CAMP.z + 40, 7]],
];
export const WATER_S = -0.35; // mean creek water level (the tide moves it)
export const JETTY = { x0: CAMP.x + 18, x1: CAMP.x + 44, z: CAMP.z + 10, w: 2.4 };

// ---- helpers ---------------------------------------------------------------------------
/** Distance from (x, z) to a polyline of [x, z, (w)] points; returns { d, w (interpolated half width), t }. */
export function polyDist(pts, x, z) {
  let best = 1e9, bw = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az, aw = 0] = pts[i], [bx, bz, bw2 = 0] = pts[i + 1];
    const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
    let t = ((x - ax) * dx + (z - az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = ax + dx * t - x, pz = az + dz * t - z, d = Math.sqrt(px * px + pz * pz);
    if (d < best) { best = d; bw = aw + (bw2 - aw) * t; }
  }
  return { d: best, w: bw };
}
/** Nearest creek: { d, w } where d - w < 0 means in the water. */
export function creekAt(x, z) {
  let best = { d: 1e9, w: 0 }, bs = 1e9;
  for (const c of CREEKS) { const r = polyDist(c, x, z), s = r.d - r.w; if (s < bs) { bs = s; best = r; } }
  return best;
}
export const inRect = (r, x, z, m = 0) => x >= r[0] - m && x <= r[2] + m && z >= r[1] - m && z <= r[3] + m;
export function nearRoad(x, z, extra = 0) {
  for (const a of AVENUES) { const r = polyDist(a.pts, x, z); if (r.d < a.w / 2 + extra) return true; }
  return false;
}
