// Story sites for the campaign (src/missions): exact spots for the STORY_PLACES names the
// chapters use, placed on this map (river waypoints on open water, a gali a taxi fits,
// the cloth-market roof with an outside stair, the level crossing, a moored steamer at
// Kidderpore). Runs once in the city's init, after the city and nature are built, so
// it can test the colliders. Entries go into PLACES; PLACES wins over STORY_PLACES.
import * as THREE from 'three';
import { PLACES, roadPoint } from '../map/nav.js';
import { plan } from './plan.js';
import { Batch } from './batch.js';
import { M, TILE } from './mats.js';
import { riverAt, BASINS, BRIDGES } from '../map/layout.js';
import { G } from '../state.js';
import { colH, isWater, waterAt, groundY, addGround, addCol, addDeck } from '../world.js';
import { JETTY, WATER_S } from '../nature/plan.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clear = (x, z) => colH(x, z) === 0 && !isWater(x, z) && groundY(x, z) > -0.5;
/** Nearest clear land spot (outside buildings, off the water) to (x, z), searching rings out to r. */
function free(x, z, r = 40) {
  if (clear(x, z)) return { x, z };
  for (let d = 1; d <= r; d += 1) for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
    if (clear(px, pz)) return { x: px, z: pz };
  }
  return { x, z };
}
/** Nearest point to (x, z) with open water `m` m round it (a boat fits); land 6 m east if `bank`. */
function wet(x, z, m = 4, bank = false) {
  const ok = (px, pz) => [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => waterAt(px + a, pz + b) !== null) && (!bank || waterAt(px + 6, pz) === null);
  if (ok(x, z)) return { x, z };
  for (let d = 1; d <= 120; d += 1) for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
    if (ok(px, pz)) return { x: px, z: pz };
  }
  return { x, z };
}
/** On the Hooghly at z, `off` metres east of mid-stream (clamped well inside the banks). */
function river(z, off = 0, heading = Math.PI) {
  const r = riverAt(z);
  return { x: r.cx + clamp(off, -r.hw + 25, r.hw - 25), z, heading };
}

export function storySites(root) {
  const P = plan(), out = {};
  const put = (name, p, heading) => { out[name] = heading === undefined ? p : { ...p, heading }; };

  // ---- Howrah: taxi rank, the Night Mail, the level crossing on Yard Road
  put('imran_taxi', free(-806, -555.5), Math.PI / 2);
  put('rail_yard', { x: -900, z: -610.5 }, -Math.PI / 2);
  put('rail_crossing', { x: -1010, z: -610.5 }, Math.PI);
  put('rail_out', { x: -1188, z: -610.5 }, -Math.PI / 2);
  const telkal = P.ghats.find((g) => g.name === 'Telkal Ghat');
  put('howrah_ghat', telkal ? { x: telkal.bank + 12, z: telkal.z } : river(-860, -80), -Math.PI / 2);

  // ---- the river: the upriver run from Kumartuli, the bridge works, the pontoon bridge
  put('river_n1', river(-1010, 45));
  put('river_n2', river(-800, 10));
  put('river_n3', river(-890, -5), Math.PI / 2);
  put('river_s1', river(-905, -35));
  put('bridge_works_water', river(-660, 0));
  const pb = BRIDGES[0];
  put('pontoon_pier', river(pb.z - pb.w / 2 - 10, 20), 0);

  // ---- Kumartuli ghat: the lane down to it, the next steps upriver (Nimtala)
  const kg = P.ghats.find((g) => g.place === 'kumartuli_ghat'), ng = P.ghats.find((g) => g.name === 'Nimtala Ghat');
  if (kg) {
    let lane = null, bd = 1e9;
    for (const s of P.roads) {
      if (s.z0 !== s.z1 || (s.kind !== 'gali' && s.kind !== 'street') || s.x0 > -500 || s.x1 < -490) continue;
      const d = Math.abs(s.z0 - kg.z); if (d < bd && d < 70) { bd = d; lane = s; }
    }
    put('ghat_lane', free(lane ? Math.max(lane.x0, -505) + 22 : -512, lane ? lane.z0 : kg.z - 20), -Math.PI / 2);
  }
  if (ng) put('ghat_steps_n', free(ng.bank + 7, ng.z), -Math.PI / 2);

  // ---- Strand Road: the cloth godown's gate (on the road edge, a lorry fits)
  {
    let best = null;
    for (let z = -770; z <= -720 && !best; z += 2) if (colH(-509, z) > 0 && clear(-518, z) && clear(-518, z - 6) && clear(-518, z + 6)) best = { x: -518, z };
    put('strand_godown', best || free(-518, -750), Math.PI / 2);
  }

  // ---- the narrow gali off Harrison Road near the Seth's gaddi: wide enough for a taxi
  {
    const sg = PLACES.seth_gaddi;
    let g = null, bd = 1e9;
    for (const s of P.roads) {
      if (s.kind !== 'gali' || s.w < 4.2 || s.w > 5 || s.x0 !== s.x1 || s.z1 - s.z0 < 35) continue;
      if (Math.abs(s.z0 - BRIDGES[0].z) > 3) continue; // opens off Harrison Road
      const d = Math.hypot(s.x0 - sg.x, (s.z0 + s.z1) / 2 - sg.z); if (d < bd) { bd = d; g = s; }
    }
    put('narrow_gali', g ? { x: g.x0, z: Math.min(g.z1 - 8, g.z0 + 30) } : { x: -303, z: -530 }, 0);
  }

  // ---- cloth market roof and the sari-seller's awning below it
  marketRoof(root, P, put);

  // ---- College Street checkpoint, Alipore jail gate (south, Bhowanipore), the docks
  { const r = roadPoint(60, -440); put('ink_check_1', { x: r.x, z: r.z }, r.heading); }
  { const r = roadPoint(120, 585); put('alipore_jail', { x: r.x, z: r.z }, r.heading); }
  const kd = PLACES.kidderpore_dock;
  put('dock_warehouse', free(kd.x + 30, kd.z - 14));
  put('hoard_kidderpore', free(kd.x - 30, kd.z - 10));
  put('hoard_howrah', free(PLACES.howrah_station.x - 4, PLACES.howrah_station.z + 30));
  put('hoard_sealdah', free(PLACES.sealdah_station.x - 6, PLACES.sealdah_station.z + 16));
  put('hoard_burrabazar', free(PLACES.burrabazar_chowk.x + 26, PLACES.burrabazar_chowk.z + 14));
  put('girls_school', free(PLACES.college_st_press.x - 40, PLACES.college_st_press.z + 22));
  put('puja_pandal', free(PLACES.kumartuli_ghat.x + 40, PLACES.kumartuli_ghat.z - 30));

  // ---- the steamer berth on the north quay of Kidderpore Dock No. 1, with a moored steamer
  steamer(root, put);

  // ---- the Sundarbans jetty is a deck (walkable, not water); creek waypoints on the water
  addDeck([JETTY.x0, JETTY.z - JETTY.w / 2, JETTY.x1, JETTY.z + JETTY.w / 2]);
  addGround([JETTY.x0, JETTY.z - JETTY.w / 2, JETTY.x1, JETTY.z + JETTY.w / 2], WATER_S + 0.93);
  const J = { x: JETTY.x1 - 1.5, z: JETTY.z };
  put('creek_1', wet(J.x + 60, J.z + 30));
  put('creek_2', wet(J.x + 130, J.z + 60));
  const tb = (G.nature && G.nature.NATURE_PLACES.sundarbans_tiger_bank) || { x: J.x + 46, z: J.z + 9 };
  put('tiger_bank', wet(tb.x - 6, tb.z, 2.5, true)); // a boat's length off the tiger's bank

  for (const k in out) PLACES[k] = out[k];
  return out;
}

/** A flat-roofed bazaar house next to the Burrabazar chowk gets an outside stair to its roof. */
function marketRoof(root, P, put) {
  const c = P.chowk, cx = (c.ix0 + c.ix1) / 2, cz = (c.iz0 + c.iz1) / 2;
  let best = null;
  const lots = P.lots.filter((l) => !l.tile).map((l) => ({ l, d: Math.hypot((l.x0 + l.x1) / 2 - cx, (l.z0 + l.z1) / 2 - cz) })).filter((o) => o.d < 110).sort((a, b) => a.d - b.d);
  for (const hMax of [9.2, 11.5]) for (const { l } of lots) {
    if (best) break;
    const mx = (l.x0 + l.x1) / 2, mz = (l.z0 + l.z1) / 2, H = colH(mx, mz);
    if (H < 6 || H > hMax) continue;
    if ([[l.x0 + 0.3, l.z0 + 0.3], [l.x1 - 0.3, l.z0 + 0.3], [l.x0 + 0.3, l.z1 - 0.3], [l.x1 - 0.3, l.z1 - 0.3]].some(([x, z]) => Math.abs(colH(x, z) - H) > 0.3)) continue;
    const Ls = H / 0.72, need = Ls + 1.4, dx = l.x1 - l.x0, dz = l.z1 - l.z0;
    // sides as [start x, start z, unit along x, z, outward normal x, z, length]; the stair
    // rises along the side and may run on past the neighbours; its landing is at this lot
    const sides = [
      [l.x0, l.z0, 0, 1, -1, 0, dz], [l.x0, l.z1, 0, -1, -1, 0, dz], [l.x1, l.z0, 0, 1, 1, 0, dz], [l.x1, l.z1, 0, -1, 1, 0, dz],
      [l.x0, l.z0, 1, 0, 0, -1, dx], [l.x1, l.z0, -1, 0, 0, -1, dx], [l.x0, l.z1, 1, 0, 0, 1, dx], [l.x1, l.z1, -1, 0, 0, 1, dx],
    ];
    for (const s0 of sides) {
      if (s0[6] < 2.5) continue;
      const t0 = s0[6] - need; // shift the origin so the stair ends at the far end of this lot
      const s = [s0[0] + s0[2] * t0, s0[1] + s0[3] * t0, s0[2], s0[3], s0[4], s0[5], need + 0];
      let ok = true;
      for (let t = -0.8; t <= need + 3.2 && ok; t += 0.5) for (const o of [0.3, 1.0, 1.6, 2.4, 3.4, 4.6]) {
        const x = s[0] + s[2] * t + s[4] * o, z = s[1] + s[3] * t + s[5] * o;
        if (colH(x, z) > 0 || isWater(x, z) || groundY(x, z) > 0.3) { ok = false; break; }
      }
      // the wall the stair climbs must be solid all the way (no gali opening under it)
      for (let t = 0; t <= Ls && ok; t += 0.5) { const x = s[0] + s[2] * t - s[4] * 0.3, z = s[1] + s[3] * t - s[5] * 0.3; if (colH(x, z) < 3) ok = false; }
      if (ok) { best = { l, s, H, Ls }; break; }
    }
  }
  if (!best) { // no house fits: the roof spot falls back to the chowk itself
    put('cloth_market_roof', { x: cx + 6, z: cz - 3 });
    put('sari_awning', { x: cx + 4, z: cz });
    return;
  }
  const { l, s, H, Ls } = best, n = Math.ceil(H / 0.19), W = 1.3;
  const at = (t, o) => [s[0] + s[2] * t + s[4] * o, s[1] + s[3] * t + s[5] * o];
  const box = (t0, t1, o0, o1) => { const a = at(t0, o0), b = at(t1, o1); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; };
  const St = new Batch(TILE.stone, true).noFac(), Ir = new Batch(3);
  St.color([0.82, 0.76, 0.66]); Ir.color([0.12, 0.12, 0.12]);
  for (let i = 0; i < n; i++) {
    const t0 = (i * Ls) / n, t1 = ((i + 1) * Ls) / n, y = ((i + 1) * H) / n, q = box(t0, t1, 0.02, W);
    St.box(q[0], Math.max(0, y - 0.9), q[1], q[2], y, q[3], 0);
    const e = box(t0, t1, W, W + 0.12); addCol(e[0], e[1], e[2], e[3], y + 0.95); // the outer rail: blocks from below and beside
  }
  { const q = box(Ls, Ls + 1.4, 0.02, W); St.box(q[0], H - 0.3, q[1], q[2], H, q[3], 0); }
  // pillars under the landing and an iron hand-rail
  for (const t of [Ls * 0.5, Ls, Ls + 1.3]) { const [x, z] = at(t, W - 0.12); St.box(x - 0.12, 0, z - 0.12, x + 0.12, (H * Math.min(t, Ls)) / Ls, z + 0.12, 0); }
  const r0 = at(0, W + 0.06), r1 = at(Ls, W + 0.06), r2 = at(Ls + 1.4, W + 0.06);
  Ir.beam(r0[0], 0.95, r0[1], r1[0], H + 0.95, r1[1], 0.05); Ir.beam(r1[0], H + 0.95, r1[1], r2[0], H + 0.95, r2[1], 0.05);
  for (let i = 0; i <= 6; i++) { const t = (i / 6) * Ls, [x, z] = at(t, W + 0.06), y = (t / Ls) * H; Ir.beam(x, y, z, x, y + 0.95, z, 0.03); }
  const g = new THREE.Group(); g.name = 'city:market-stair';
  g.add(St.mesh(M.stone, true), Ir.mesh(M.ironSolid, true)); root.add(g);
  // walkable: the stair rises along the facade, the landing and the roof are at the roof height
  const q = box(0, Ls + 1.4, 0, W);
  addGround(q, (x, z) => clamp(((x - s[0]) * s[2] + (z - s[1]) * s[3]) / Ls, 0, 1) * H);
  addGround([l.x0, l.z0, l.x1, l.z1], H);
  const mx = (l.x0 + l.x1) / 2, mz = (l.z0 + l.z1) / 2;
  put('cloth_market_roof', { x: mx - s[4] * 0.8, z: mz - s[5] * 0.8 }, Math.atan2(s[4], s[5]));
  const [ax, az] = at(s[6] + 2.2, 1.6); // just past the landing, below the roof edge
  put('sari_awning', { x: ax, z: az }, Math.atan2(s[4], s[5]));
  put('cloth_market_stair', { x: at(-0.8, 0.65)[0], z: at(-0.8, 0.65)[1] }, Math.atan2(s[2], s[3]));
}

/** A paddle steamer moored at the north quay of Kidderpore Dock No. 1: the deck is walkable. */
function steamer(root, put) {
  const B = BASINS.find((b) => b.name === 'Kidderpore Dock No. 1');
  if (!B) return;
  const [bx0, bz0, bx1] = B.r, zq = bz0; // the quay edge; water to the south (+z)
  // a clear stretch of quay for the steamer (centre x) and, 32 m west of it, the berth
  // where launches put in (open water south of the berth, clear of the steamer)
  let x = null;
  for (let t = 0; t < (bx1 - bx0) / 2 - 20 && x === null; t += 4) for (const sx of [1, -1]) {
    const cx = (bx0 + bx1) / 2 + 16 + sx * t;
    if (cx + 23 > bx1 - 2 || cx - 40 < bx0 + 2) continue;
    if ([-20, -12, -6, -3].every((d) => [-38, -32, -26, -6, 0, 6].every((o) => clear(cx + o, zq + d)))) { x = cx; break; }
  }
  if (x === null) x = (bx0 + bx1) / 2 + 16;
  const z0 = zq + 0.4, z1 = zq + 14, L = 46, deckY = 1.25;
  put('steamer_berth', { x: x - 32, z: zq - 4 }, Math.PI);
  put('steamer_deck', { x, z: zq + 1 }, 0);
  const H = new Batch(3), S = new Batch(TILE.plaster, true).noFac(), Wd = new Batch(TILE.wood);
  H.color('#23232a'); H.box(x - L / 2, -1.6, z0, x + L / 2, deckY - 0.1, z1, 0);
  H.color('#7a2a22'); H.box(x - L / 2 - 0.05, -1.0, z0 - 0.05, x + L / 2 + 0.05, -0.6, z1 + 0.05, 0);
  Wd.color([0.75, 0.62, 0.48]); Wd.box(x - L / 2, deckY - 0.1, z0, x + L / 2, deckY, z1, 0);
  // bow and stern rails, a deckhouse aft, a funnel, paddle boxes on the beam
  H.color('#d9d2c2');
  for (const zz of [z0 + 0.1, z1 - 0.1]) H.box(x - L / 2, deckY, zz - 0.05, x + L / 2, deckY + 0.9, zz + 0.05, 0);
  S.color([0.94, 0.9, 0.82]); S.box(x + 9, deckY, z0 + 3, x + 21, deckY + 2.6, z1 - 1.2, 0);
  H.color('#1a1a1a'); H.cyl(x + 5, deckY, (z0 + z1) / 2 + 1, 0.9, deckY + 7.5, 0.9, 14);
  H.color('#b8432f'); H.cyl(x + 5, deckY + 6.4, (z0 + z1) / 2 + 1, 0.93, deckY + 7.1, 0.93, 14, false);
  H.color('#2b2b30'); H.box(x - 4, -0.5, z1 - 0.2, x + 4, deckY + 1.6, z1 + 1.6, 0);
  // the gangplank from the quay
  Wd.color([0.6, 0.48, 0.36]); Wd.box(x - 1, 0.1, zq - 1.5, x + 1, 0.25, z0 + 0.3, 0);
  const g = new THREE.Group(); g.name = 'city:steamer';
  g.add(H.mesh(M.plain, true), S.mesh(M.plaster, true), Wd.mesh(M.wood, true)); root.add(g);
  addDeck([x - L / 2, z0, x + L / 2, z1]);
  addGround([x - L / 2, z0, x + L / 2, z1], deckY);
  addGround([x - 1, zq - 1.5, x + 1, z0 + 0.3], (px, pz) => clamp((pz - (zq - 1.5)) / (z0 + 0.3 - (zq - 1.5)), 0, 1) * deckY);
  addCol(x + 9, z0 + 3, x + 21, z1 - 1.2, deckY + 2.6); // the deckhouse
  addCol(x + 4.1, (z0 + z1) / 2 + 0.1, x + 5.9, (z0 + z1) / 2 + 1.9, deckY + 7.5); // the funnel
}
