// The great buildings and works of 1940 Calcutta, built in code at their real relative
// places: Howrah Station, the pontoon bridge, the Howrah Bridge under construction, Writers'
// Building, Lal Dighi, the GPO dome, Lalbazar, Government House, the Great Eastern, the
// Esplanade tram depot, the Ochterlony Monument, Fort William, Victoria Memorial, the
// Chowringhee hotels, Sealdah, College Street, Tiretta's Chinese temple, the Park Street
// cemetery, Kalighat temple, Kidderpore docks with steamers and cranes, Kumartuli.
import * as THREE from 'three';
import { Batch } from './batch.js';
import { M, TILE } from './mats.js';
import { signIndex } from './signs.js';
import { LANDMARKS as L, BRIDGES, BASINS, TRAM_DEPOT, riverAt, WATER_Y } from '../map/layout.js';

function rngS(seed) { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function buildLandmarks(root, api, P) {
  const B = {
    plaster: new Batch(TILE.plaster, true), brick: new Batch(TILE.brick, true), stone: new Batch(TILE.stone, true), marble: new Batch(TILE.stone, true), old: new Batch(TILE.plaster_old, true),
    roof: new Batch(TILE.roof), tin: new Batch(TILE.tin), wood: new Batch(TILE.wood), steel: new Batch(3), rust: new Batch(3), paving: new Batch(TILE.paving),
    iron: new Batch(1.2), signs: new Batch(1), metal: new Batch(1), plain: new Batch(1), cloth: new Batch(1), glow: new Batch(1),
  };
  const { plaster, brick, stone, marble, roof, tin, wood, steel, paving, iron, metal, plain, cloth } = B;
  const col = (x0, z0, x1, z1, h) => api.addCol(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), h);
  const sh = [0.18, 0.36, 0.22];
  /** Box building with painted windows on the faces in `faces` (bitmask 1 W, 2 N, 4 E, 8 S). */
  function bld(Bt, x0, z0, x1, z1, fl, { gh = 5, flh = 4.4, style = 2, faces = 15, color = '#ece6d6', shut = sh, bay = 3.4, parapet = 1.2, cornice = 0.6, flat = true, colH = true, y0 = 0 } = {}) {
    const H = y0 + gh + (fl - 1) * flh;
    Bt.color(color);
    for (let f = 0; f < 4; f++) {
      const Lw = f === 0 || f === 2 ? z1 - z0 : x1 - x0;
      if (faces & (1 << f)) Bt.setFac(Lw / Math.max(1, Math.round(Lw / bay)), flh, style, gh, shut[0], shut[1], shut[2], 77); else Bt.noFac();
      Bt.wall(f, x0, z0, x1, z1, y0, H, f === 0 || f === 2 ? z0 : x0);
    }
    Bt.noFac();
    if (flat) {
      for (let f = 0; f < 4; f++) Bt.wall(f, x0, z0, x1, z1, H, H + parapet, f === 0 || f === 2 ? z0 : x0);
      Bt.color([0.62, 0.6, 0.56]).flat(x0, z0, x1, z1, H + 0.02);
      Bt.color([1, 1, 1]);
      Bt.box(x0 - cornice, H - 0.5, z0 - cornice, x1 + cornice, H + 0.05, z1 + cornice, 0);
      Bt.box(x0 - 0.15, H + parapet, z0 - 0.15, x1 + 0.15, H + parapet + 0.2, z1 + 0.15, 0);
    }
    if (colH) col(x0, z0, x1, z1, H + 1);
    return H;
  }
  function colonnade(Bt, x0, z0, x1, z1, h, r = 0.5, step = 3.2) {
    const along = x1 - x0 > z1 - z0, L = along ? x1 - x0 : z1 - z0, n = Math.max(2, Math.round(L / step));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = along ? x0 + (x1 - x0) * t : (x0 + x1) / 2, z = along ? (z0 + z1) / 2 : z0 + (z1 - z0) * t;
      Bt.cyl(x, 0, z, r * 1.25, 0.6, r * 1.25, 8).cyl(x, 0.6, z, r, h - 0.6, r * 0.88, 12, false).cyl(x, h - 0.6, z, r * 1.2, h, r * 1.35, 8);
      col(x - r, z - r, x + r, z + r, h);
    }
    Bt.box(Math.min(x0, x1) - r * 1.4, h, Math.min(z0, z1) - r * 1.4, Math.max(x0, x1) + r * 1.4, h + 1.2, Math.max(z0, z1) + r * 1.4, 0);
  }
  /** Pediment (triangular gable) facing a direction over a portico. */
  function pediment(Bt, x0, z0, x1, z1, y, h, alongX) { Bt.gable(x0, z0, x1, z1, y, h, !alongX, 0); Bt.gableEnds(x0, z0, x1, z1, y, h, !alongX); }
  function sign(id, x, y, z, ry, w) {
    const i = signIndex(id); if (i < 0) return;
    const c = i % 4, r = Math.floor(i / 4), u0 = c / 4, v0 = 1 - (r + 1) / 16, u1 = (c + 1) / 4, v1 = 1 - r / 16;
    const hx = Math.cos(ry) * w / 2, hz = -Math.sin(ry) * w / 2, h = w / 4;
    B.signs.quad([x - hx, y, z - hz], [x + hx, y, z + hz], [x + hx, y + h, z + hz], [x - hx, y + h, z - hz], [u0, v0, u1, v0, u1, v1, u0, v1]);
  }
  const RY = { E: Math.PI / 2, W: -Math.PI / 2, N: Math.PI, S: 0 }; // sign facing
  function rails(x0, z, x1) { metal.color('#5a5a5c'); for (const o of [-0.72, 0.72]) metal.box(Math.min(x0, x1), 0.04, z + o - 0.04, Math.max(x0, x1), 0.18, z + o + 0.04, 33); wood.color('#4a3a2e'); for (let x = Math.min(x0, x1); x < Math.max(x0, x1); x += 2.2) wood.box(x, 0.02, z - 1.2, x + 0.3, 0.08, z + 1.2, 32 | 1 | 4); }
  function shed(x0, z0, x1, z1, h, alongX = true) {
    tin.color('#9a948c').gable(x0, z0, x1, z1, h, (alongX ? z1 - z0 : x1 - x0) * 0.18, alongX, 0.6);
    metal.color('#2e3532');
    const L = alongX ? x1 - x0 : z1 - z0;
    for (let t = 0; t <= L; t += 10) for (const s of [0, 1]) { const x = alongX ? x0 + t : s ? x1 : x0, z = alongX ? (s ? z1 : z0) : z0 + t; metal.cyl(x, 0, z, 0.18, h, 0.18, 6, false); col(x - 0.2, z - 0.2, x + 0.2, z + 0.2, h); }
  }

  // ---- Howrah Station: red brick, towers with tiled roofs, train sheds --------------
  {
    const [X0, Z0, X1, Z1] = L.howrah_station, fx = X1 - 15; // the front faces east to the river
    const H = bld(brick, fx - 26, Z0 + 12, fx, Z1 - 12, 3, { gh: 6, flh: 4.4, style: 5, faces: 15, color: '#f0d8cc', bay: 4 });
    for (let i = 0; i < 6; i++) {
      const z = Z0 + 16 + i * ((Z1 - Z0 - 32) / 5), w = 9;
      const th = bld(brick, fx - 20, z - w / 2, fx + 1.5, z + w / 2, 5, { gh: 6, flh: 4.6, style: 5, faces: 4, color: '#f4dcd0', bay: 3, parapet: 0.6 });
      roof.color('#c86a4a').hip(fx - 20, z - w / 2, fx + 1.5, z + w / 2, th + 0.6, 5, 0.8);
    }
    sign('howrah_station', fx + 1.6, H - 3, (Z0 + Z1) / 2, RY.E, 14);
    // forecourt
    paving.color([0.82, 0.78, 0.72]).flat(fx, Z0 + 10, X1 + 12, Z1 - 10, 0.12); api.addGround([fx, Z0 + 10, X1 + 12, Z1 - 10], 0.12);
    // platforms and train sheds
    const px0 = X0 + 30, px1 = fx - 26;
    for (let z = Z0 + 14, k = 0; z < Z1 - 20; z += 18, k++) {
      stone.color([0.8, 0.77, 0.7]).noFac().box(px0, 0, z, px1, 0.9, z + 8, 32); api.addGround([px0, z, px1, z + 8], 0.9);
      if (Math.abs(z + 10.5 + 610.5) > 0.1) rails(X0, z + 10.5, px1); if (Math.abs(z + 15.5 + 610.5) > 0.1) rails(X0, z + 15.5, px1); // RAIL_LINES track is laid by vehicles
      if (k % 2 === 0) shed(px0, z - 2, px1, z + 34, 11, true);
    }
    // a waiting rake of carriages
    for (let i = 0; i < 6; i++) { const x = px0 + 20 + i * 21; plain.color(i ? '#6b2a24' : '#1c1c1e').box(x, 0.9, Z0 + 14 + 8.6, x + 19.5, 4.2, Z0 + 14 + 12.4, 32); plain.color('#2a2624').box(x, 4.2, Z0 + 14 + 8.8, x + 19.5, 4.6, Z0 + 14 + 12.2, 0); col(x, Z0 + 22.6, x + 19.5, Z0 + 26.4, 4.6); }
  }

  // ---- the pontoon bridge -------------------------------------------------------
  {
    const b = BRIDGES[0], z0 = b.z - b.w / 2, z1 = b.z + b.w / 2, x0 = b.x0 - 4, x1 = b.x1 + 4;
    wood.color([0.72, 0.6, 0.48]).box(x0, -0.2, z0 - 1.2, x1, 0.3, z1 + 1.2, 0);
    api.addGround([x0, z0 - 1.2, x1, z1 + 1.2], 0.3);
    for (let x = x0 + 4; x < x1 - 4; x += 9) { plain.color('#2a2622'); plain.box(x - 3, WATER_Y - 1, z0 - 1.6, x + 3, -0.2, z1 + 1.6, 32); }
    for (const z of [z0 - 1.1, z1 + 1.1]) {
      wood.color('#5a4634');
      for (let x = x0; x < x1; x += 3) wood.box(x - 0.1, 0.3, z - 0.1, x + 0.1, 1.3, z + 0.1, 32);
      wood.box(x0, 1.15, z - 0.08, x1, 1.3, z + 0.08, 0); wood.box(x0, 0.7, z - 0.06, x1, 0.8, z + 0.06, 0);
      col(x0 + 2, z - 0.2, x1 - 2, z + 0.2, 1.3);
      for (let x = x0 + 15; x < x1; x += 40) { metal.color('#1e2422').cyl(x, 0.3, z, 0.08, 4.5, 0.06, 6, false); B.glow.color('#ffffff').box(x - 0.15, 4.5, z - 0.15, x + 0.15, 4.9, z + 0.15, 32); }
    }
  }

  // ---- Howrah Bridge under construction: towers, anchor and cantilever arms, cranes -
  {
    const b = BRIDGES[1], zc = b.z, hw = 11, TOP = 80;
    const tower = (x, dir) => {
      steel.color([0.62, 0.64, 0.66]);
      for (const sz of [-1, 1]) for (const sx of [-1, 1]) { steel.beam(x + sx * 4, -2, zc + sz * hw, x + sx * 2.2, TOP, zc + sz * hw, 2.2, 2.2); col(x + sx * 4 - 1.5, zc + sz * hw - 1.5, x + sx * 4 + 1.5, zc + sz * hw + 1.5, TOP); }
      for (let y = 8; y < TOP; y += 12) {
        for (const sz of [-1, 1]) { steel.beam(x - 4 + 1.8 * y / TOP, y, zc + sz * hw, x + 4 - 1.8 * y / TOP, y, zc + sz * hw, 0.9); steel.beam(x - 4, y, zc + sz * hw, x + 4, Math.min(TOP, y + 12), zc + sz * hw, 0.5); }
        for (const sx of [-1, 1]) { steel.beam(x + sx * 3, y, zc - hw, x + sx * 3, y, zc + hw, 0.9); steel.beam(x + sx * 3, y, zc - hw, x + sx * 3, Math.min(TOP, y + 12), zc + hw, 0.45); steel.beam(x + sx * 3, y, zc + hw, x + sx * 3, Math.min(TOP, y + 12), zc - hw, 0.45); }
      }
      steel.beam(x, TOP, zc - hw - 1, x, TOP, zc + hw + 1, 2.4, 2.4);
      // concrete caisson
      stone.color([0.75, 0.73, 0.7]).noFac().box(x - 7, -3, zc - hw - 4, x + 7, 2.5, zc + hw + 4, 32); col(x - 7, zc - hw - 4, x + 7, zc + hw + 4, 2.5); api.addGround([x - 7, zc - hw - 4, x + 7, zc + hw + 4], 2.5);
    };
    const truss = (xa, xb, ya, yb, done) => { // top chord from (xa, ya) to (xb, yb), bottom chord at 8
      const n = Math.max(2, Math.round(Math.abs(xb - xa) / 14));
      for (const sz of [-1, 1]) {
        const z = zc + sz * hw;
        for (let i = 0; i < n; i++) {
          const t0 = i / n, t1 = (i + 1) / n;
          if (t1 > done + 1e-6) break;
          const xA = xa + (xb - xa) * t0, xB = xa + (xb - xa) * t1, yA = ya + (yb - ya) * t0, yB = ya + (yb - ya) * t1;
          steel.beam(xA, yA, z, xB, yB, z, 1.4, 1.6); steel.beam(xA, 8, z, xB, 8, z, 1.4, 2);
          steel.beam(xB, 8, z, xB, yB, z, 0.9); steel.beam(xA, yA, z, xB, 8, z, 0.7);
          if (sz > 0) { steel.beam(xB, yB, zc - hw, xB, yB, zc + hw, 0.8); steel.beam(xB, 8, zc - hw, xB, 8, zc + hw, 0.8); steel.beam(xA, 8, zc - hw, xB, 8, zc + hw, 0.35); }
        }
      }
    };
    const crane = (x, y, dir) => {
      steel.color([0.3, 0.3, 0.32]);
      steel.box(x - 3, y, zc - 4, x + 3, y + 3, zc + 4, 32);
      plain.color('#c9a43a').box(x - 1.5, y + 3, zc - 1.5, x + 1.5, y + 6, zc + 1.5, 32);
      steel.beam(x, y + 5, zc, x + dir * 30, y + 16, zc, 0.8); steel.beam(x, y + 5, zc, x - dir * 8, y + 7, zc, 0.8); steel.beam(x, y + 6, zc, x, y + 14, zc, 0.6);
      plain.color('#555').box(x - dir * 9, y + 4, zc - 1.2, x - dir * 7, y + 7, zc + 1.2, 32);
      api.wire && api.wire([x + dir * 30, y + 16, zc, x + dir * 30, y - 14, zc]);
    };
    const xw = -778, xe = -540;
    tower(xw, 1); tower(xe, -1);
    steel.color([0.62, 0.64, 0.66]);
    truss(xw, xw - 80, TOP, 24, 1); truss(xe, xe + 80, TOP, 24, 1);     // anchor arms (complete)
    truss(xw, xw + 120, TOP, 30, 0.42); truss(xe, xe - 120, TOP, 30, 0.42); // cantilever arms, still reaching out
    stone.color([0.72, 0.7, 0.66]).box(xw - 86, -1, zc - hw - 3, xw - 74, 8, zc + hw + 3, 32); col(xw - 86, zc - hw - 3, xw - 74, zc + hw + 3, 8);
    stone.box(xe + 74, -1, zc - hw - 3, xe + 86, 8, zc + hw + 3, 32); col(xe + 74, zc - hw - 3, xe + 86, zc + hw + 3, 8);
    const tipW = xw + 120 * 0.42, tipE = xe - 120 * 0.42, yW = TOP + (30 - TOP) * 0.42;
    crane(tipW - 6, yW, 1); crane(tipE + 6, yW, -1);
    // timber staging and a floating barge crane under the gap
    wood.color('#6a5440');
    for (let x = xe - 12; x > xe - 40; x -= 6) for (const sz of [-1, 1]) wood.beam(x, -3, zc + sz * (hw + 2), x, 8, zc + sz * (hw + 2), 0.35);
    plain.color('#2c2a28').box(-662, WATER_Y - 1, zc - 8, -636, 0.6, zc + 8, 32);
    steel.color([0.35, 0.35, 0.36]).beam(-650, 0.6, zc, -642, 34, zc, 0.9).beam(-650, 0.6, zc - 4, -646, 20, zc, 0.5).beam(-650, 0.6, zc + 4, -646, 20, zc, 0.5);
  }

  // ---- Dalhousie Square --------------------------------------------------------
  {
    // Writers' Building: long red facade facing the tank
    const [x0, z0, x1, z1] = L.writers, H = bld(brick, x0 + 4, z0 + 2, x1 - 4, z1 - 4, 4, { gh: 5.5, flh: 4.4, style: 5, color: '#f6dccf', faces: 15, bay: 3.6 });
    const xm = (x0 + x1) / 2;
    plaster.color([0.96, 0.94, 0.9]).noFac();
    colonnade(plaster, xm - 14, z1 - 3, xm + 14, z1 - 3, H - 1.2, 0.7, 4);
    pediment(plaster, xm - 15, z1 - 6, xm + 15, z1 - 1, H, 5, true);
    for (const x of [x0 + 20, x0 + 60, x1 - 60, x1 - 20]) { brick.color('#f6dccf').noFac(); bld(brick, x - 7, z1 - 6, x + 7, z1 - 3.5, 4, { gh: 5.5, flh: 4.4, style: 5, color: '#f6dccf', faces: 8, bay: 3.5, colH: false }); }
    for (let x = x0 + 8; x < x1 - 8; x += 12) { plaster.color([0.92, 0.9, 0.86]).cyl(x, H + 1.4, z1 - 4.3, 0.4, H + 3.2, 0.3, 6).dome(x, H + 3.2, z1 - 4.3, 0.35, 0.4, 6, 2); }
    // Lal Dighi: the tank, its stone edge, railings and the walk round it
    const t = BASINS.find((q) => q.name === 'Lal Dighi').r, lg = L.lal_dighi;
    paving.color([0.84, 0.8, 0.74]);
    paving.flat(lg[0], lg[1], lg[2], t[1] - 1, 0.13); paving.flat(lg[0], t[3] + 1, lg[2], lg[3], 0.13); paving.flat(lg[0], t[1] - 1, t[0] - 1, t[3] + 1, 0.13); paving.flat(t[2] + 1, t[1] - 1, lg[2], t[3] + 1, 0.13);
    for (const q of [[lg[0], lg[1], lg[2], t[1] - 1], [lg[0], t[3] + 1, lg[2], lg[3]], [lg[0], t[1] - 1, t[0] - 1, t[3] + 1], [t[2] + 1, t[1] - 1, lg[2], t[3] + 1]]) api.addGround(q, 0.13);
    basinWall(t, 0.4, true);
    ironFence(t[0] - 1.6, t[1] - 1.6, t[2] + 1.6, t[3] + 1.6, 1.2, [[(t[0] + t[2]) / 2 - 3, (t[0] + t[2]) / 2 + 3]]);
    // GPO: white colonnade and the great dome at the corner on the square
    const g = L.gpo, gH = bld(plaster, g[0] + 2, g[1] + 2, g[2] - 8, g[3] - 2, 3, { gh: 5.5, flh: 4.6, style: 2, color: '#f2eee6', faces: 15 });
    plaster.color([0.98, 0.97, 0.94]); colonnade(plaster, g[2] - 5, g[1] + 6, g[2] - 5, g[3] - 6, gH - 1.2, 0.75, 4.2);
    const dx = g[2] - 18, dz = g[3] - 18;
    plaster.cyl(dx, gH, dz, 11, gH + 8, 11, 24).dome(dx, gH + 8, dz, 11.3, 13, 24, 8);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; plaster.cyl(dx + Math.sin(a) * 11.6, gH, dz + Math.cos(a) * 11.6, 0.45, gH + 8, 0.42, 8, false); }
    plaster.cyl(dx, gH + 20.5, dz, 2.2, gH + 24, 2.2, 12).dome(dx, gH + 24, dz, 2.4, 2.5, 12, 4);
    // Lalbazar: red brick police headquarters
    const lb = L.lalbazar, lH = bld(brick, lb[0] + 3, lb[1] + 3, lb[2] - 3, lb[3] - 3, 4, { gh: 5, flh: 4.2, style: 5, color: '#ffd8c8', faces: 15 });
    sign('lalbazar', (lb[0] + lb[2]) / 2, 5.2, lb[1] + 2.9, RY.N, 9);
    // Government House: palace with a dome and the lion gates
    const gv = L.govt_house, cx = (gv[0] + gv[2]) / 2;
    const vH = bld(plaster, cx - 34, gv[1] + 22, cx + 34, gv[1] + 52, 4, { gh: 6, flh: 4.8, style: 2, color: '#f4f0e8', faces: 15 });
    bld(plaster, gv[0] + 8, gv[1] + 30, cx - 34, gv[1] + 50, 3, { gh: 6, flh: 4.8, style: 2, color: '#f4f0e8', faces: 15 });
    bld(plaster, cx + 34, gv[1] + 30, gv[2] - 8, gv[1] + 50, 3, { gh: 6, flh: 4.8, style: 2, color: '#f4f0e8', faces: 15 });
    plaster.color([0.98, 0.97, 0.94]); colonnade(plaster, cx - 16, gv[1] + 19, cx + 16, gv[1] + 19, 11, 0.8, 4); pediment(plaster, cx - 17, gv[1] + 16, cx + 17, gv[1] + 22.5, 12.2, 4.5, true);
    plaster.cyl(cx, vH, gv[1] + 37, 7, vH + 5, 7, 20).dome(cx, vH + 5, gv[1] + 37, 7.3, 8, 20, 7).cyl(cx, vH + 13, gv[1] + 37, 0.8, vH + 16, 0.3, 8);
    ironFence(gv[0] + 1, gv[1] + 1, gv[2] - 1, gv[3] - 1, 2.2, [[cx - 5, cx + 5]]);
    for (const x of [cx - 6.5, cx + 6.5]) { plaster.color([0.95, 0.93, 0.88]).box(x - 1.2, 0, gv[1] - 0.2, x + 1.2, 7, gv[1] + 2.2, 32); plaster.box(x - 1.5, 7, gv[1] - 0.5, x + 1.5, 7.6, gv[1] + 2.5, 0); plain.color('#d8d0c0').box(x - 0.6, 7.6, gv[1] + 0.2, x + 0.6, 9, gv[1] + 1.8, 32); col(x - 1.2, gv[1] - 0.2, x + 1.2, gv[1] + 2.2, 7); }
    // Great Eastern Hotel
    const ge = L.great_eastern;
    bld(plaster, ge[0] + 2, ge[1] + 3, ge[2] - 3, ge[3] - 3, 5, { gh: 5, flh: 4.2, style: 7, color: '#efe2c6', faces: 15 });
    sign('great_eastern', ge[0] + 1.9, 5.4, (ge[1] + ge[3]) / 2, RY.W, 12);
  }

  // ---- Esplanade: tram depot and the Ochterlony Monument ------------------------
  {
    const d = L.tram_depot;
    for (let i = 0; i < 3; i++) shed(d[0] + 4, d[1] + 2 + i * 12, d[2] - 2, d[1] + 14 + i * 12, 7, true);
    for (let i = 0; i < 3; i++) rails(d[0] + 4, d[1] + 8 + i * 12, d[2] + 10);
    bld(brick, d[0], d[1] + 2, d[0] + 6, d[3] - 2, 2, { gh: 4, flh: 3.6, style: 5, color: '#f2dccf', faces: 15, bay: 3 });
    sign('tram_depot', d[2] - 1, 7.6, TRAM_DEPOT.z, RY.E, 8);
    const o = L.ochterlony, ox = (o[0] + o[2]) / 2, oz = (o[1] + o[3]) / 2;
    stone.color([0.92, 0.88, 0.8]).noFac().box(ox - 4, 0, oz - 4, ox + 4, 5, oz + 4, 32).box(ox - 4.5, 5, oz - 4.5, ox + 4.5, 5.6, oz + 4.5, 0);
    stone.cyl(ox, 5.6, oz, 2.6, 8, 2.3, 16).cyl(ox, 8, oz, 2.1, 38, 1.6, 16).cyl(ox, 38, oz, 2.6, 39, 2.6, 16, true);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; stone.cyl(ox + Math.sin(a) * 1.4, 39, oz + Math.cos(a) * 1.4, 0.18, 42, 0.18, 6, false); }
    stone.cyl(ox, 42, oz, 1.9, 42.5, 1.9, 12).dome(ox, 42.5, oz, 1.8, 2.6, 12, 4).cyl(ox, 45, oz, 0.15, 47, 0.02, 6);
    col(ox - 4, oz - 4, ox + 4, oz + 4, 48);
  }

  // ---- Fort William: a star fort by the river ------------------------------------
  {
    const f = L.fort_william, cx = (f[0] + f[2]) / 2, cz = (f[1] + f[3]) / 2, R1 = 106, R0 = 74, n = 8;
    const pts = [];
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 8, R = i % 2 ? R0 : R1; pts.push([cx + Math.sin(a) * R * 1.0, cz + Math.cos(a) * R * 1.03]); }
    stone.color([0.8, 0.74, 0.64]).noFac();
    for (let i = 0; i < pts.length; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length];
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, len = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az);
      // gate in the east curtain (toward Kingsway)
      const gate = Math.abs(mz - 265) < 30 && mx > cx + 50;
      if (gate) {
        const half = len / 2 - 5;
        for (const s of [-1, 1]) { const px = mx + Math.sin(ry) * s * (5 + half / 2), pz = mz + Math.cos(ry) * s * (5 + half / 2); stone.obox(px, 4.5, pz, 6, 9, half, ry); api.addColSeg(px - Math.sin(ry) * half / 2, pz - Math.cos(ry) * half / 2, px + Math.sin(ry) * half / 2, pz + Math.cos(ry) * half / 2, 3, 9); }
        stone.obox(mx, 11, mz, 9, 4, 12, ry); stone.obox(mx, 7, mz, 9, 4, 3, ry + Math.PI / 2);
        for (const s of [-1, 1]) { const px = mx + Math.sin(ry) * s * 5.5, pz = mz + Math.cos(ry) * s * 5.5; stone.obox(px, 6.5, pz, 7, 13, 2.2, ry); }
        PLACE_GATE = { x: mx + 8, z: mz };
        continue;
      }
      stone.obox(mx, 4.5, mz, 6, 9, len + 0.5, ry);
      stone.obox(mx, 9.4, mz, 6.6, 0.8, len + 0.6, ry);
      api.addColSeg(ax, az, bx, bz, 3, 9);
    }
    // barracks, the magazine and St Peter's church inside
    for (let i = 0; i < 4; i++) bld(plaster, cx - 55 + (i % 2) * 70, cz - 50 + Math.floor(i / 2) * 75, cx - 15 + (i % 2) * 70, cz - 36 + Math.floor(i / 2) * 75, 3, { gh: 4.6, flh: 4.2, style: 2, color: '#e9dcc0', faces: 15 });
    const ch = [cx - 10, cz + 12, cx + 10, cz + 40];
    bld(stone, ch[0], ch[1], ch[2], ch[3], 1, { gh: 11, flh: 4, style: 5, color: '#e6dcc8', faces: 15, flat: false, bay: 4 });
    roof.color('#8a8078').gable(ch[0], ch[1], ch[2], ch[3], 11, 6, false, 0.6); stone.gableEnds(ch[0], ch[1], ch[2], ch[3], 11, 6, false);
    stone.box(cx - 4, 0, ch[1] - 8, cx + 4, 20, ch[1], 32).cyl(cx, 20, ch[1] - 4, 4.2, 34, 0.2, 4); col(cx - 4, ch[1] - 8, cx + 4, ch[1], 20);
    plain.color('#7a6a50').box(cx + 20, 0, cz - 8, cx + 36, 4, cz + 6, 32); col(cx + 20, cz - 8, cx + 36, cz + 6, 4);
    // flagstaff
    metal.color('#ddd').cyl(cx, 0, cz - 10, 0.15, 24, 0.08, 6); cloth.color('#c8202a').quad([cx, 20.5, cz - 10], [cx + 4, 20.5, cz - 10], [cx + 4, 23, cz - 10], [cx, 23, cz - 10], [0, 0, 1, 0, 1, 1, 0, 1]);
  }

  // ---- Victoria Memorial: white marble, the great dome, corner domes, gardens -------
  {
    const v = L.victoria, cx = (v[0] + v[2]) / 2, cz = (v[1] + v[3]) / 2 + 12;
    marble.color('#ffffff').noFac().box(cx - 52, 0, cz - 38, cx + 52, 2.2, cz + 38, 32);
    api.addGround([cx - 52, cz - 38, cx + 52, cz + 38], 2.2);
    for (let i = 0; i < 8; i++) marble.box(cx - 14, 0, cz - 38 - (i + 1) * 0.5, cx + 14, 2.2 - (i + 1) * 0.27, cz - 38 - i * 0.5, 32);
    api.addGround([cx - 14, cz - 42, cx + 14, cz - 38], (x, z) => Math.max(0, 2.2 - Math.ceil((cz - 38 - z) / 0.5) * 0.27));
    const H = bld(marble, cx - 44, cz - 30, cx + 44, cz + 30, 2, { gh: 9, flh: 8, style: 2, color: '#ffffff', faces: 15, bay: 5.5, y0: 2.2, shut: [0.3, 0.3, 0.3] });
    marble.color('#ffffff');
    colonnade(marble, cx - 12, cz - 31.5, cx + 12, cz - 31.5, 2.2 + 15, 0.75, 4); // porch
    marble.cyl(cx, H, cz, 15, H + 9, 15, 28);
    for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; marble.cyl(cx + Math.sin(a) * 15.6, H, cz + Math.cos(a) * 15.6, 0.5, H + 9, 0.45, 8, false); }
    marble.dome(cx, H + 9, cz, 15.8, 19, 28, 9).cyl(cx, H + 27.5, cz, 2.5, H + 31, 2.5, 12).dome(cx, H + 31, cz, 2.6, 2.2, 12, 4);
    plain.color('#2a2a2a').cyl(cx, H + 33, cz, 0.5, H + 37, 0.3, 8).box(cx - 1.6, H + 35.5, cz - 0.15, cx + 1.6, H + 36.2, cz + 0.15, 0); // the Angel of Victory
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const tx = cx + sx * 38, tz = cz + sz * 24;
      const th = bld(marble, tx - 6, tz - 6, tx + 6, tz + 6, 3, { gh: 9, flh: 6, style: 2, color: '#ffffff', faces: 15, bay: 4, y0: 2.2, colH: false });
      marble.color('#ffffff').cyl(tx, th + 1.2, tz, 4, th + 4, 4, 16).dome(tx, th + 4, tz, 4.2, 4.5, 16, 5);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; marble.cyl(tx + Math.sin(a) * 4.5, th + 1.2, tz + Math.cos(a) * 4.5, 0.3, th + 4.2, 0.28, 6, false); }
    }
    col(cx - 44, cz - 30, cx + 44, cz + 30, H + 30);
    // garden paths and the north gate
    paving.color([0.85, 0.8, 0.72]).flat(cx - 4, v[1], cx + 4, cz - 42, 0.12); api.addGround([cx - 4, v[1], cx + 4, cz - 42], 0.12);
    paving.flat(v[0] + 6, cz - 50, v[2] - 6, cz - 44, 0.12); api.addGround([v[0] + 6, cz - 50, v[2] - 6, cz - 44], 0.12);
    const t = BASINS.find((q) => q.name === 'Victoria Memorial tank').r; basinWall(t, 0.5, false);
    ironFence(v[0] + 1, v[1] + 1, v[2] - 1, v[3] - 1, 1.8, [[cx - 6, cx + 6]]);
  }

  // ---- Chowringhee: Grand Hotel, Indian Museum, Whiteaway's sign ------------------
  {
    const g = L.grand_hotel;
    const H = bld(plaster, g[0] + 4, g[1] + 2, g[2] - 2, g[3] - 2, 5, { gh: 6, flh: 4.4, style: 7, color: '#f1e8d4', faces: 15 });
    plaster.color([0.97, 0.95, 0.9]); colonnade(plaster, g[0] + 1, g[1] + 6, g[0] + 1, g[3] - 6, 6, 0.45, 3.6);
    sign('grand_hotel', g[0] + 3.9, H - 4.4, (g[1] + g[3]) / 2, RY.W, 16);
    const m = L.indian_museum, mH = bld(stone, m[0] + 4, m[1] + 2, m[2] - 2, m[3] - 2, 3, { gh: 6, flh: 5, style: 2, color: '#f4ecdc', faces: 15 });
    stone.color('#fbf5e8').noFac(); colonnade(stone, m[0] + 1.5, (m[1] + m[3]) / 2 - 12, m[0] + 1.5, (m[1] + m[3]) / 2 + 12, mH - 1.2, 0.7, 4);
    pediment(stone, m[0] + 0.5, (m[1] + m[3]) / 2 - 13, m[0] + 5, (m[1] + m[3]) / 2 + 13, mH, 4, false);
    sign('museum', m[0] + 0.4, 6.5, (m[1] + m[3]) / 2, RY.W, 9);
    const w = P.specialLots.whiteaway;
    if (w) { const H2 = w.gh + (w.fl - 1) * w.flH; const cxw = (w.x0 + w.x1) / 2, czw = (w.z0 + w.z1) / 2; if (w.face === 0) sign('whiteaway', w.x0 - 0.08, H2 - 2.2, czw, RY.W, Math.min(10, w.z1 - w.z0)); else if (w.face === 1) sign('whiteaway', cxw, H2 - 2.2, w.z0 - 0.08, RY.N, Math.min(10, w.x1 - w.x0)); }
  }

  // ---- Sealdah station -----------------------------------------------------------
  {
    const s = L.sealdah_station, fx = s[0] + 2;
    const H = bld(brick, fx, s[1] + 40, fx + 22, s[3] - 40, 2, { gh: 6, flh: 4.6, style: 5, color: '#f2d4c4', faces: 15, bay: 4 });
    const tz = (s[1] + s[3]) / 2;
    const th = bld(brick, fx - 1, tz - 5, fx + 9, tz + 5, 5, { gh: 6, flh: 4.6, style: 5, color: '#f6dccc', faces: 15, bay: 3.3, parapet: 0.6 });
    roof.color('#b85a40').hip(fx - 1, tz - 5, fx + 9, tz + 5, th + 0.6, 5, 0.6);
    B.glow.color('#ffffff').box(fx - 1.15, th - 4, tz - 1.4, fx - 1.05, th - 1.2, tz + 1.4, 0);
    sign('sealdah_station', fx - 1.2, H - 3.5, tz + 14, RY.W, 10);
    const px0 = fx + 26, px1 = s[2] - 4;
    for (let z = s[1] + 30; z < s[3] - 30; z += 18) { stone.color([0.8, 0.77, 0.7]).noFac().box(px0, 0, z, px1, 0.9, z + 8, 32); api.addGround([px0, z, px1, z + 8], 0.9); if (Math.abs(z + 10.5 + 619.5) > 0.1) rails(px0, z + 10.5, 900); rails(px0, z + 15.5, 900); }
    shed(px0, s[1] + 28, px1, s[3] - 28, 10, true);
  }

  // ---- College Street: Presidency, Medical College, Coffee House -------------------
  {
    const p = L.presidency, H = bld(plaster, p[0] + 10, p[1] + 14, p[2] - 4, p[3] - 8, 3, { gh: 5.5, flh: 4.6, style: 2, color: '#e8d8b8', faces: 15 });
    plaster.color([0.97, 0.95, 0.9]); colonnade(plaster, p[0] + 7.5, (p[1] + p[3]) / 2 - 9, p[0] + 7.5, (p[1] + p[3]) / 2 + 9, H - 1.2, 0.6, 3.6);
    pediment(plaster, p[0] + 6.5, (p[1] + p[3]) / 2 - 10, p[0] + 10, (p[1] + p[3]) / 2 + 10, H, 3.6, false);
    ironFence(p[0] + 1, p[1] + 1, p[2] - 1, p[3] - 1, 1.6, [[(p[1] + p[3]) / 2 - 4, (p[1] + p[3]) / 2 + 4]], true);
    sign('presidency', p[0] + 1.1, 2.2, (p[1] + p[3]) / 2 - 7, RY.W, 6);
    const m = L.medical_college, mH = bld(plaster, m[0] + 3, m[1] + 6, m[2] - 3, m[3] - 6, 3, { gh: 5.5, flh: 4.6, style: 2, color: '#efe6d2', faces: 15 });
    plaster.color([0.97, 0.95, 0.9]); colonnade(plaster, (m[0] + m[2]) / 2 - 10, m[1] + 3.5, (m[0] + m[2]) / 2 + 10, m[1] + 3.5, mH - 1.2, 0.6, 3.4);
    sign('medical', (m[0] + m[2]) / 2, 6, m[1] + 2.6, RY.N, 10);
    const c = L.coffee_house, cH = bld(old(), c[0], c[1], c[2], c[3], 3, { gh: 4.5, flh: 3.8, style: 7, color: '#efe4d0', faces: 15, bay: 3 });
    sign('coffee_house', c[2] + 0.08, 4.6, (c[1] + c[3]) / 2, RY.E, 7);
    // bookstalls lining College Street
    const r = rngS(42);
    for (let z = -790; z < -380; z += 3.2) for (const sx of [-1, 1]) {
      const x = 60 + sx * 7.8;
      if (r() < 0.25 || Math.abs(z + 560) < 14 || (z > c[1] - 2 && z < c[3] + 2 && sx < 0)) continue;
      wood.color('#5a4030').box(x - 0.8, 0.13, z, x + 0.8, 1.0, z + 2.9, 32);
      for (let k = 0; k < 5; k++) plain.color(['#7a2a20', '#20406a', '#c8b070', '#2a5a3a', '#e8e0c8', '#6a3a6a'][Math.floor(r() * 6)]).box(x - 0.7, 1.0, z + 0.1 + k * 0.56, x + 0.7, 1.08 + r() * 0.12, z + 0.6 + k * 0.56, 32);
      tin.color('#8a8478').box(x - 1.1, 2.3, z - 0.1, x + 1.1, 2.36, z + 3.0, 0);
      for (const zz of [z + 0.1, z + 2.8]) wood.cyl(x + sx * 0.75, 0.13, zz, 0.04, 2.3, 0.04, 4, false);
      col(x - 0.8, z, x + 0.8, z + 2.9, 1.0);
    }
  }

  // ---- Tiretta Bazaar: Chinese temple ------------------------------------------
  {
    const t = L.chinese_temple, cx = (t[0] + t[2]) / 2, cz = (t[1] + t[3]) / 2;
    const H = bld(plaster, cx - 10, cz - 7, cx + 10, cz + 7, 1, { gh: 6.5, flh: 4, style: 3, color: '#b8342a', faces: 15, flat: false, shut: [0.15, 0.3, 0.2] });
    roof.color('#5a9a6a').hip(cx - 10, cz - 7, cx + 10, cz + 7, H, 3.6, 1.6).hip(cx - 6, cz - 4, cx + 6, cz + 4, H + 3.4, 2, 1.2);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) roof.beam(cx + sx * 11.4, H - 0.2, cz + sz * 8.4, cx + sx * 12, H + 0.8, cz + sz * 9, 0.4);
    plaster.color('#c8a040').noFac().box(cx - 2.5, 0, t[3] - 1, cx + 2.5, 5.5, t[3], 32);
    for (let i = 0; i < 4; i++) cloth.color('#d82a20').cyl(cx - 6 + i * 4, 4.4, t[3] + 0.6, 0.35, 5.1, 0.35, 8);
  }

  // ---- South Park Street cemetery ---------------------------------------------
  {
    const c = L.park_cemetery, r = rngS(1767);
    const ow = B.old;
    ow.color('#e8dcc8').noFac();
    const gx = (c[0] + c[2]) / 2;
    ow.box(c[0], 0, c[1], gx - 3, 2.6, c[1] + 0.6, 32); ow.box(gx + 3, 0, c[1], c[2], 2.6, c[1] + 0.6, 32); ow.box(c[0], 0, c[3] - 0.6, c[2], 2.6, c[3], 32); ow.box(c[0], 0, c[1], c[0] + 0.6, 2.6, c[3], 32); ow.box(c[2] - 0.6, 0, c[1], c[2], 2.6, c[3], 32);
    col(c[0], c[1], gx - 3, c[1] + 0.6, 2.6); col(gx + 3, c[1], c[2], c[1] + 0.6, 2.6); col(c[0], c[3] - 0.6, c[2], c[3], 2.6); col(c[0], c[1], c[0] + 0.6, c[3], 2.6); col(c[2] - 0.6, c[1], c[2], c[3], 2.6);
    for (let i = 0; i < 46; i++) {
      const x = c[0] + 6 + r() * (c[2] - c[0] - 12), z = c[1] + 10 + r() * (c[3] - c[1] - 16);
      if (Math.abs(x - gx) < 4) continue;
      const k = r(), g = 0.7 + r() * 0.2;
      stone.color([g, g * 0.97, g * 0.9]).noFac();
      if (k < 0.35) { const h = 5 + r() * 9; stone.box(x - 1.6, 0, z - 1.6, x + 1.6, 1.6, z + 1.6, 32).cyl(x, 1.6, z, 1.0, h, 0.35, 4).cyl(x, h, z, 0.35, h + 1, 0.01, 4); }
      else if (k < 0.55) { const s = 2 + r() * 2.5; stone.box(x - s, 0, z - s, x + s, 1, z + s, 32).cyl(x, 1, z, s * 1.2, 1 + s * 1.8, 0.05, 4); }
      else if (k < 0.75) { stone.box(x - 2.4, 0, z - 2.4, x + 2.4, 4, z + 2.4, 32).cyl(x, 4, z, 2.6, 4.6, 2.6, 12).dome(x, 4.6, z, 2.4, 2.4, 12, 4); }
      else { stone.box(x - 1, 0, z - 1.6, x + 1, 1.2, z + 1.6, 32); stone.cyl(x, 1.2, z, 0.5, 2.2, 0.3, 8); }
      col(x - 2, z - 2, x + 2, z + 2, 3);
    }
  }

  // ---- Kalighat temple: Bengal aat-chala roofs, the nat-mandir, a ghat on the nullah ----
  {
    const k = L.kalighat_temple, cx = (k[0] + k[2]) / 2, cz = (k[1] + k[3]) / 2 + 6;
    stone.color([0.9, 0.88, 0.84]).noFac().box(cx - 9, 0, cz - 9, cx + 9, 1.2, cz + 9, 32); api.addGround([cx - 9, cz - 9, cx + 9, cz + 9], 1.2);
    bld(plaster, cx - 6, cz - 6, cx + 6, cz + 6, 1, { gh: 7, flh: 4, style: 3, color: '#f4efe6', faces: 15, flat: false, y0: 1.2, bay: 4 });
    chala(B.plaster, cx, cz, 8.4, 8.2, 6, '#f0ebe2', '#b02a20');
    chala(B.plaster, cx, cz, 4.4, 13.6, 5, '#f0ebe2', '#b02a20');
    plaster.color('#d8a020').cyl(cx, 18.6, cz, 0.5, 19.4, 0.8, 8).dome(cx, 19.4, cz, 0.8, 0.8, 8, 3).cyl(cx, 20.1, cz, 0.06, 21.5, 0.06, 4);
    sign('kalighat', cx, 4.5, cz - 9.1, RY.N, 6);
    // nat-mandir: open pillared hall in front
    const nz = cz - 20;
    for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) plaster.color('#f2ede4').cyl(cx + sx * 6, 0, nz - 6 + i * 3, 0.3, 5, 0.3, 8, false);
    plaster.box(cx - 7, 5, nz - 7, cx + 7, 5.6, nz + 7, 0); col(cx - 6.4, nz - 6.4, cx - 5.6, nz + 6.4, 5); col(cx + 5.6, nz - 6.4, cx + 6.4, nz + 6.4, 5);
    // compound wall
    const ow = B.old; ow.color('#ece4d4').noFac();
    ow.box(k[0], 0, k[1], cx - 4, 2.4, k[1] + 0.5, 32); ow.box(cx + 4, 0, k[1], k[2], 2.4, k[1] + 0.5, 32); ow.box(k[0], 0, k[3] - 0.5, k[2], 2.4, k[3], 32); ow.box(k[2] - 0.5, 0, k[1], k[2], 2.4, k[3], 32);
    col(k[0], k[1], cx - 4, k[1] + 0.5, 2.4); col(cx + 4, k[1], k[2], k[1] + 0.5, 2.4); col(k[0], k[3] - 0.5, k[2], k[3], 2.4); col(k[2] - 0.5, k[1], k[2], k[3], 2.4);
    // steps down to Tolly's Nullah on the west
    for (let i = 0; i < 10; i++) stone.color(i % 2 ? [0.82, 0.78, 0.7] : [0.88, 0.84, 0.76]).box(k[0] - 4 - (i + 1) * 0.9, -3, k[1] + 12, k[0] - 4 - i * 0.9, 0.2 - i * 0.3, k[1] + 30, 32);
    api.addGround([k[0] - 13, k[1] + 12, k[0] - 4, k[1] + 30], (x) => Math.max(-3, 0.2 - Math.floor((k[0] - 4 - x) / 0.9) * 0.3));
    api.addDeck && api.addDeck([k[0] - 13, k[1] + 12, k[0] - 4, k[1] + 30]);
  }

  // ---- Kidderpore docks: basin, quays, godowns, cranes, steamers -------------------
  {
    const d = L.kidderpore_docks, bs = BASINS[0].r, lock = BASINS[1].r;
    paving.color([0.74, 0.72, 0.68]);
    const quays = [[d[0], d[1], d[2], bs[1]], [d[0], bs[3], d[2], d[3]], [d[0], bs[1], bs[0], bs[3]], [bs[2], bs[1], d[2], bs[3]]];
    for (const q of quays) { if (q[2] - q[0] < 1 || q[3] - q[1] < 1) continue; paving.flat(q[0], q[1], q[2], q[3], 0.1); }
    basinWall(bs, 0.4, false); basinWall(lock, 0.4, false, true);
    // lock gates
    wood.color('#4a3a2c').box(lock[0] + 20, -3, lock[1], lock[0] + 21.5, 0.6, lock[3], 32).box(lock[2] - 8, -3, lock[1], lock[2] - 6.5, 0.6, lock[3], 32);
    // godowns along the north and south quays
    for (let i = 0; i < 4; i++) {
      const x0 = d[0] + 8 + i * 50;
      for (const [z0, z1, face] of [[d[1] + 3, bs[1] - 14, 8], [bs[3] + 14, d[3] - 3, 2]]) {
        const H = bld(brick, x0, z0, x0 + 40, z1, 2, { gh: 5, flh: 4, style: 4, color: '#f0d8c8', faces: face, bay: 5, flat: false });
        tin.color('#a09a90').gable(x0, z0, x0 + 40, z1, H, (z1 - z0) * 0.2, true, 0.6); brick.gableEnds(x0, z0, x0 + 40, z1, H, (z1 - z0) * 0.2, true);
        sign(i === 2 && face === 2 ? 'opium_godown' : 'kidderpore', x0 + 20, 5.2, face === 8 ? z1 + 0.08 : z0 - 0.08, face === 8 ? RY.S : RY.N, 9);
      }
    }
    for (let x = d[0] + 10; x < d[2] - 10; x += 50) { rails(x, bs[1] - 9, x + 46); rails(x, bs[3] + 9, x + 46); }
    // portal cranes on the quay edges
    const crane = (x, z, dir) => {
      B.rust.color([0.55, 0.36, 0.24]);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { B.rust.beam(x + sx * 3, 0, z + sz * 3, x + sx * 2, 14, z + sz * 2, 0.6); }
      for (const sz of [-1, 1]) B.rust.beam(x - 3, 3, z + sz * 3, x + 3, 3, z + sz * 3, 0.4);
      B.rust.box(x - 2.4, 14, z - 2.4, x + 2.4, 15, z + 2.4, 0);
      plain.color('#3a4a5a').box(x - 1.6, 15, z - 1.6, x + 1.6, 18, z + 1.6, 32); roof.color('#6a5a50').hip(x - 1.6, z - 1.6, x + 1.6, z + 1.6, 18, 0.8, 0.2);
      B.rust.beam(x, 16, z, x, 26, z + dir * 22, 0.7); B.rust.beam(x, 18, z, x, 19, z - dir * 5, 0.6);
      api.wire && api.wire([x, 26, z + dir * 22, x, 4, z + dir * 22]);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) col(x + sx * 3 - 0.4, z + sz * 3 - 0.4, x + sx * 3 + 0.4, z + sz * 3 + 0.4, 14);
    };
    for (let x = bs[0] + 18; x < bs[2] - 10; x += 38) { crane(x, bs[1] - 5, 1); crane(x + 15, bs[3] + 5, -1); }
    // bollards
    metal.color('#1a1a1a');
    for (let x = bs[0] + 4; x < bs[2]; x += 12) { metal.cyl(x, 0, bs[1] - 1, 0.3, 0.8, 0.35, 8); metal.cyl(x, 0, bs[3] + 1, 0.3, 0.8, 0.35, 8); }
    steamer(-355, bs[1] + 12, 0, 72, 11, '#1e2226', 'red');
    steamer(-345, bs[3] - 13, Math.PI, 64, 10, '#2b2a33', 'black');
    steamer(-575, 1085, Math.PI / 2 + 0.03, 80, 12, '#22262b', 'yellow');
    steamer(-600, 230, -Math.PI / 2 + 0.05, 46, 8, '#30322b', 'white');
    sign('kidderpore', -468, 6, 760, RY.W, 10);
    metal.color('#2a2a2a').box(-470, 0, 756, -469, 7.4, 757, 32).box(-470, 0, 778, -469, 7.4, 779, 32);
  }

  // ---- Kumartuli: idol-makers' sheds and clay Durgas -------------------------------
  {
    const k = L.kumartuli_works, r = rngS(1757);
    for (let i = 0; i < 3; i++) {
      const z0 = k[1] + 4 + i * 28, z1 = z0 + 20, x0 = k[0] + 6, x1 = k[2] - 6;
      (i % 2 ? tin.color('#8a8070') : roof.color('#a89060')).gable(x0, z0, x1, z1, 5.5, 2.6, true, 0.8);
      wood.color('#7a6448');
      for (let x = x0; x <= x1 + 0.1; x += (x1 - x0) / 4) for (const z of [z0, z1]) { wood.cyl(x, 0, z, 0.12, 5.6, 0.12, 6, false); col(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 5.5); }
      for (let j = 0; j < 4; j++) durga(x0 + 5 + j * ((x1 - x0 - 10) / 3), (z0 + z1) / 2 + (r() - 0.5) * 4, r);
    }
    sign('kumartuli', k[2] + 0.1, 3.4, k[1] + 30, RY.E, 6);
  }

  function durga(x, z, r) {
    const painted = r() < 0.4, skin = painted ? '#e8b048' : '#8a7458', sari = painted ? '#c02a20' : '#8a7458';
    wood.color('#6a5038').box(x - 1.6, 0, z - 1.2, x + 1.6, 0.6, z + 1.2, 32);
    if (r() < 0.25) { wood.color('#b8a070'); wood.beam(x, 0.6, z, x, 3.8, z, 0.15).beam(x - 1, 2.6, z, x + 1, 2.6, z, 0.12).beam(x, 3.4, z, x - 0.8, 2.2, z + 0.3, 0.1); col(x - 1.6, z - 1.2, x + 1.6, z + 1.2, 1); return; }
    plain.color(sari).cyl(x, 0.6, z, 0.75, 2.6, 0.35, 10);
    plain.color(skin).cyl(x, 2.6, z, 0.35, 3.2, 0.3, 8).dome(x, 3.2, z, 0.32, 0.45, 8, 3);
    plain.color(painted ? '#1a1410' : skin).cyl(x, 3.3, z + 0.08, 0.36, 3.9, 0.2, 8);
    for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; for (const s of [-1, 1]) plain.color(skin).beam(x + s * 0.3, 2.9, z, x + s * (0.7 + Math.cos(a) * 0.6), 2.9 + Math.sin(a) * 0.7, z + 0.2, 0.1); }
    if (painted) plain.color('#e8c020').cyl(x, 3.5, z - 0.3, 1.6, 3.6, 1.6, 16, true);
    plain.color(painted ? '#d8a030' : skin).box(x + 0.6, 0.6, z + 0.3, x + 1.5, 1.4, z + 1.0, 32); // the lion
    col(x - 1.6, z - 1.2, x + 1.6, z + 1.2, 3.9);
  }
  function chala(Bt, cx, cz, half, y, h, c1, c2) {
    // curved Bengal roof: eaves droop to the corners, ridges curve up to the apex
    const N = 6;
    for (let side = 0; side < 4; side++) {
      const a = (side * Math.PI) / 2, dx = Math.sin(a), dz = Math.cos(a), tx = Math.cos(a), tz = -Math.sin(a);
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const P = (si, tj) => {
          const s = -1 + (2 * si) / N, t = tj / N, w = half * (1 - t);
          const yy = y + h * (1 - Math.pow(1 - t, 1.7)) + 0.9 * (1 - s * s) * (1 - t);
          return [cx + dx * w + tx * s * w, yy, cz + dz * w + tz * s * w];
        };
        Bt.color((i + j) % 3 === 0 ? c2 : c1);
        Bt.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), [i, j, i + 1, j, i + 1, j + 1, i, j + 1]);
      }
    }
  }
  function steamer(x, z, ry, len, beam, hull, band) {
    const c = Math.cos(ry), s = Math.sin(ry), T = (lx, lz) => [x + lx * s + lz * c, z + lx * c - lz * s];
    const outline = [[-len / 2, -beam / 2], [len / 2 - 14, -beam / 2], [len / 2, 0], [len / 2 - 14, beam / 2], [-len / 2, beam / 2], [-len / 2 - 2, 0]];
    const pts = outline.map(([a, b]) => T(a, b));
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      plain.color('#7a2a22').quad([p[0], -3, p[1]], [q[0], -3, q[1]], [q[0], 0.2, q[1]], [p[0], 0.2, p[1]], [0, 0, 1, 0, 1, 1, 0, 1]);
      plain.color(hull).quad([p[0], 0.2, p[1]], [q[0], 0.2, q[1]], [q[0], 4.5, q[1]], [p[0], 4.5, p[1]], [0, 0, 1, 0, 1, 1, 0, 1]);
    }
    wood.color('#9a8060');
    for (let i = 1; i < pts.length - 1; i++) wood.tri([pts[0][0], 4.4, pts[0][1]], [pts[i + 1][0], 4.4, pts[i + 1][1]], [pts[i][0], 4.4, pts[i][1]], [0, 0, 1, 0, 1, 1]);
    const [sx, sz] = T(-6, 0);
    plain.color('#ece6d8').obox(sx, 7, sz, beam - 2, 5, 22, ry).obox(T(-2, 0)[0], 10.4, T(-2, 0)[1], beam - 4, 1.8, 10, ry);
    const [fx, fz] = T(-3, 0);
    plain.color(band === 'red' ? '#b83020' : band === 'yellow' ? '#d8a030' : band === 'white' ? '#e8e8e0' : '#1a1a1a').cyl(fx, 11, fz, 1.6, 15.5, 1.6, 12);
    plain.color('#141414').cyl(fx, 15.5, fz, 1.65, 17, 1.65, 12);
    for (const lx of [-len / 2 + 8, len / 2 - 16]) { const [mx, mz] = T(lx, 0); wood.color('#5a4634').cyl(mx, 4.4, mz, 0.25, 20, 0.15, 6); const [bx2, bz2] = T(lx + (lx > 0 ? -8 : 8), 0); wood.beam(mx, 6, mz, bx2, 12, bz2, 0.25); }
    for (const lz of [-beam / 2 + 1, beam / 2 - 1]) { const [lx2, lz2] = T(-8, lz); plain.color('#f0f0e8').obox(lx2, 10.2, lz2, 1.4, 1, 5, ry); }
    const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
    api.addColSeg(T(-len / 2, 0)[0], T(-len / 2, 0)[1], T(len / 2 - 6, 0)[0], T(len / 2 - 6, 0)[1], beam * 0.9, 9);
    void xs; void zs;
  }
  function basinWall(r, top, rail, open) {
    stone.color([0.8, 0.76, 0.68]).noFac();
    const [x0, z0, x1, z1] = r;
    if (!open) { stone.box(x0 - 0.8, -3, z0 - 0.8, x1 + 0.8, top, z0, 32); stone.box(x0 - 0.8, -3, z1, x1 + 0.8, top, z1 + 0.8, 32); }
    stone.box(x0 - 0.8, -3, z0, x0, top, z1, 32); stone.box(x1, -3, z0, x1 + 0.8, top, z1, 32);
    if (open) { stone.box(x0, -3, z0 - 0.8, x1, top, z0, 32); stone.box(x0, -3, z1, x1, top, z1 + 0.8, 32); }
  }
  function ironFence(x0, z0, x1, z1, h, gaps = [], vertGap = false) {
    const runX = (z, a, b) => { iron.quad([a, 0.1, z], [b, 0.1, z], [b, h, z], [a, h, z], [0, 0, (b - a) / 1.2 * 1, 0, (b - a) / 1.2, h, 0, h]); col(a, z - 0.1, b, z + 0.1, h); };
    const runZ = (x, a, b) => { iron.quad([x, 0.1, a], [x, 0.1, b], [x, h, b], [x, h, a], [0, 0, (b - a) / 1.2, 0, (b - a) / 1.2, h, 0, h]); col(x - 0.1, a, x + 0.1, b, h); };
    const split = (a, b, gs, fn) => { let cur = a; for (const [g0, g1] of gs.sort((p, q) => p[0] - q[0])) { if (g0 > cur) fn(cur, g0); cur = Math.max(cur, g1); } if (b > cur) fn(cur, b); };
    if (vertGap) { split(z0, z1, gaps, (a, b) => runZ(x0, a, b)); runZ(x1, z0, z1); runX(z0, x0, x1); runX(z1, x0, x1); }
    else { split(x0, x1, gaps, (a, b) => runX(z0, a, b)); runX(z1, x0, x1); runZ(x0, z0, z1); runZ(x1, z0, z1); }
    metal.color('#1c1c1c');
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) metal.box(x - 0.25, 0, z - 0.25, x + 0.25, h + 0.3, z + 0.25, 32);
  }
  function old() { return B.old; }

  const mats = { plaster: M.plaster, brick: M.brick, stone: M.stone, marble: M.marble, old: M.old, roof: M.roof, tin: M.tin, wood: M.wood, steel: M.steel, rust: M.rust, paving: M.paving, iron: M.iron, signs: M.signs, metal: M.ironSolid, plain: M.plain, cloth: M.cloth, glow: M.glow };
  const grp = new THREE.Group(); grp.name = 'landmarks';
  for (const k in B) if (!B[k].empty()) grp.add(B[k].mesh(mats[k], k !== 'signs' && k !== 'glow' && k !== 'paving'));
  root.add(grp);
  void riverAt;
  return grp;
}
let PLACE_GATE = null;
export const fortGate = () => PLACE_GATE;
