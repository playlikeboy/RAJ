// Greenery for the city: the Maidan's lawns and trees, and helpers other areas call
// (plantAlong for avenues, plantArea for parks, temple banyans).
import { ZONES, AVENUES } from '../map/layout.js';
import { paintMask } from './terrain.js';
import { nearRoad, inRect } from './plan.js';
import { blocked } from '../world.js';
import { mulberry } from '../util.js';

const MIX = { avenue: ['neem', 'peepal', 'gulmohar', 'mango'], park: ['banyan', 'peepal', 'neem', 'gulmohar', 'mango', 'coconut'], temple: ['banyan', 'peepal'] };
export const speciesMix = MIX;

/** Free spot for a tree: not on a road, not inside a building. */
const free = (x, z, m = 2) => !nearRoad(x, z, m) && !blocked(x, z) && !blocked(x + m, z) && !blocked(x - m, z) && !blocked(x, z + m) && !blocked(x, z - m);

export function plantArea(forest, rect, density = 0.002, species = MIX.park, opts = {}) {
  const r = mulberry(Math.floor(rect[0] * 3 + rect[1] * 7));
  const list = Array.isArray(species) ? species : [species];
  const n = Math.round((rect[2] - rect[0]) * (rect[3] - rect[1]) * density);
  let k = 0;
  for (let t = 0; t < n * 4 && k < n; t++) {
    const x = rect[0] + r() * (rect[2] - rect[0]), z = rect[1] + r() * (rect[3] - rect[1]);
    if (!free(x, z, opts.margin ?? 3) || (opts.avoid && opts.avoid(x, z))) continue;
    forest.add(list[Math.floor(r() * list.length)], x, z, { y: opts.y ?? 0 });
    k++;
  }
  return k;
}

/** Grass over a rect (mask density 0..1), skipping roads and buildings. */
export function addLawn(rect, density = 0.85, h = 0.05) {
  paintMask(rect, (x, z) => (nearRoad(x, z, 1) || blocked(x, z) ? { grass: 0 } : { grass: density, h, flowers: (Math.sin(x * 0.07) * Math.cos(z * 0.05) > 0.85 ? 0.5 : 0) }));
}

/** The Maidan: lawns everywhere, avenues of trees along its edges, big trees scattered. */
export function plantMaidan(forest, keepClear = []) {
  const Z = ZONES.maidan;
  const avoid = (x, z) => keepClear.some((p) => Math.hypot(p.x - x, p.z - z) < (p.r || 60));
  addLawn([Z[0] + 6, Z[1] + 6, Z[2] - 6, Z[3] - 6], 0.8);
  // rows of trees along the avenues that bound the Maidan
  for (const a of AVENUES) {
    const pts = a.pts.filter(([x, z]) => inRect(Z, x, z, 40));
    if (pts.length < 2 && !a.pts.some(([x, z]) => inRect(Z, x, z, 40))) continue;
    plantAlongClipped(forest, a.pts, Z, 22, MIX.avenue, a.w / 2 + 5, avoid);
  }
  plantArea(forest, Z, 0.00028, MIX.park, { avoid, margin: 4 });
}

function plantAlongClipped(forest, pts, rect, spacing, species, offset, avoid) {
  const r = mulberry(Math.floor(pts[0][0] + pts[0][1] * 3));
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len;
    for (let s = spacing / 2; s < len; s += spacing) for (const side of [-1, 1]) {
      const x = ax + dx * s - dz * side * offset, z = az + dz * s + dx * side * offset;
      if (!inRect(rect, x, z, -2) || !free(x, z, 2) || avoid(x, z)) continue;
      forest.add(species[Math.floor(r() * species.length)], x, z, { y: 0 });
    }
  }
}
