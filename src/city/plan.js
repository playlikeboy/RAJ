// The street plan of Calcutta 1940, generated once from layout.js with a fixed seed.
// Pure data (no THREE, no DOM): roads, blocks, building lots, riverfront, chai corners,
// named places and the water / deck raster. Shared by nav.js (graph) and the builder.
import { BOUNDS, ZONES, AVENUES, BRIDGES, LANDMARKS, RIVER, CHANNELS, BASINS, riverAt, eastBank, westBank, zoneAt } from '../map/layout.js';

function rng(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Character of each built-up zone. st/gali: road widths; stMin/gMin: a block longer than this
// gets split by a street / a gali; depth/front: plot depth and frontage; fl: floors.
const P0 = { st: [8, 10], pv: 2, gali: [3, 4.5], stMin: 110, gMin: 34, depth: [8, 12], front: [5, 9], fl: [2, 4], mats: [['plaster', 0.5], ['old', 0.35], ['brick', 0.15]], tile: 0.05, style: 'bazaar', dead: 0.35, empty: 0.03 };
export const ZP = {
  howrah: { ...P0, fl: [2, 4], tile: 0.2, mats: [['plaster', 0.35], ['old', 0.35], ['brick', 0.3]] },
  kumartuli: { ...P0, st: [7, 8], pv: 1.5, gali: [3, 4], stMin: 120, gMin: 26, depth: [7, 10], front: [5, 8], fl: [1, 3], tile: 0.45, style: 'house', mats: [['plaster', 0.45], ['old', 0.45], ['brick', 0.1]] },
  burrabazar: { ...P0, st: [7, 9], pv: 1.8, gali: [3, 4.5], stMin: 95, gMin: 28, depth: [8, 12], front: [4.5, 8], fl: [3, 5], dead: 0.5 },
  college_st: { ...P0, st: [8, 10], gali: [3.5, 5], stMin: 100, gMin: 40, depth: [10, 14], front: [6, 10], fl: [3, 4], mats: [['plaster', 0.5], ['old', 0.3], ['brick', 0.2]] },
  sealdah: { ...P0, stMin: 110, gMin: 34, fl: [2, 4] },
  dalhousie: { ...P0, st: [10, 12], pv: 3, gali: null, stMin: 80, depth: [14, 20], front: [14, 24], fl: [4, 5], style: 'colonial', tile: 0, mats: [['stone', 0.35], ['plaster', 0.4], ['brick', 0.25]], dead: 0 },
  tiretta: { ...P0, st: [7, 8], pv: 1.5, gali: [3, 4], stMin: 100, gMin: 28, depth: [8, 11], front: [5, 8], fl: [2, 3], tile: 0.15 },
  chowringhee: { ...P0, st: [10, 12], pv: 3, gali: [4, 5], stMin: 85, gMin: 60, depth: [14, 20], front: [12, 22], fl: [4, 6], style: 'colonial', tile: 0, mats: [['plaster', 0.6], ['stone', 0.3], ['old', 0.1]], dead: 0.1 },
  park_st: { ...P0, st: [9, 10], pv: 2.5, gali: null, stMin: 90, depth: [16, 22], front: [16, 24], fl: [2, 3], style: 'mansion', tile: 0.2, mats: [['plaster', 0.8], ['stone', 0.2]], dead: 0 },
  bhowanipore: { ...P0, st: [8, 9], gali: [3.5, 4.5], stMin: 100, gMin: 40, depth: [10, 13], front: [7, 11], fl: [2, 3], style: 'house', tile: 0.1 },
  kalighat: { ...P0, st: [7, 8], pv: 1.5, gali: [3, 4], stMin: 100, gMin: 28, depth: [8, 11], front: [5, 8], fl: [1, 3], tile: 0.3, style: 'house' },
  kidderpore: { ...P0, st: [8, 10], gali: [3, 4], stMin: 100, gMin: 32, depth: [9, 12], front: [6, 10], fl: [2, 3], tile: 0.15 },
};
const URBAN = Object.keys(ZP);
// Root rectangles (road centre lines) of each built-up zone.
const ROOT = {
  howrah: [-1185, -1040, -800, -160], kumartuli: [-522, -1100, -150, -800], burrabazar: [-522, -800, -150, -330],
  college_st: [-150, -1100, 250, -330], sealdah: [250, -1100, 690, -330], dalhousie: [-522, -330, -150, -60],
  tiretta: [-150, -330, 250, -60], chowringhee: [-150, -60, 250, 400], park_st: [250, -330, 690, 400],
  bhowanipore: [-150, 400, 690, 600], kalighat: [-150, 600, 400, 980], kidderpore: [-475, 690, -150, 1185],
};
// Extra local streets (w, pave) that frame landmarks.
const LOCAL = [
  { name: 'Dalhousie Square North', w: 10, pave: 2, pts: [[-522, -272], [-150, -272]] },
  { name: 'Dalhousie Square South', w: 10, pave: 2, pts: [[-522, -170], [-150, -170]] },
  { name: 'Dalhousie Square West', w: 10, pave: 2, pts: [[-445, -272], [-445, -170]] },
  { name: 'Old Court House Street', w: 12, pave: 3, pts: [[-270, -272], [-270, -60]] },
  { name: 'Sudder Street', w: 9, pave: 2, pts: [[-150, 160], [250, 160]] },
  { name: 'Station Road', w: 10, pave: 2, pts: [[470, -660], [470, -460]] },
  { name: 'Fort approach', w: 10, pave: 1, pts: [[-290, 265], [-270, 265]] },
  { name: 'Dock Gate Road', w: 9, pave: 1, pts: [[-409, 966], [-409, 1010]] }, // Dock Road to the south quay of Kidderpore Dock
  { name: 'Yard Road', w: 8, pave: 1, pts: [[-1010, -722], [-1010, -586]] }, // level crossing over the Howrah main line
];

const seg = (a, b, w, pv, kind, name, tram) => ({ x0: Math.min(a[0], b[0]), z0: Math.min(a[1], b[1]), x1: Math.max(a[0], b[0]), z1: Math.max(a[1], b[1]), w, pv, kind, name, tram: !!tram });
const vert = (s) => s.x0 === s.x1;
const overlaps = (a, b, m = 0) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m;

export function makePlan() {
  const r = rng(1940);
  const rr = (a) => a[0] + r() * (a[1] - a[0]);
  const roads = [], blocks = [], lots = [], open = [];
  const LM = Object.values(LANDMARKS);
  const inLM = (b, m = 0) => LM.some((l) => overlaps(b, l, m));

  // ---- avenues and local streets -------------------------------------------
  const addPoly = (A, kind) => {
    for (let i = 0; i < A.pts.length - 1; i++) roads.push(seg(A.pts[i], A.pts[i + 1], A.w, A.pave || 0, A.track ? 'track' : kind, A.name, A.tram));
  };
  for (const A of AVENUES) addPoly(A, 'avenue');
  for (const A of LOCAL) addPoly(A, 'street');
  // local streets can end inside a block: keep lots off them
  const localBoxes = roads.filter((q) => LOCAL.some((A) => A.name === q.name)).map((q) => [q.x0 - q.w / 2 - q.pv, q.z0 - q.w / 2 - q.pv, q.x1 + q.w / 2 + q.pv, q.z1 + q.w / 2 + q.pv]);
  const pont = BRIDGES[0];
  roads.push(seg([pont.x0, pont.z], [pont.x1, pont.z], pont.w, 1, 'bridge', pont.name, true));

  // A road collinear with this line at coordinate c, overlapping [lo, hi]
  const roadOn = (isV, c, lo, hi) => roads.find((s) => (isV ? vert(s) && Math.abs(s.x0 - c) < 1 && s.z0 < hi - 1 && s.z1 > lo + 1 : !vert(s) && Math.abs(s.z0 - c) < 1 && s.x0 < hi - 1 && s.x1 > lo + 1));

  // ---- zone boundary streets where no avenue runs --------------------------
  const lines = new Map();
  const addLine = (isV, c, lo, hi) => { const k = (isV ? 'v' : 'h') + c; if (!lines.has(k)) lines.set(k, { isV, c, iv: [] }); lines.get(k).iv.push([lo, hi]); };
  for (const z of URBAN) {
    const [x0, z0, x1, z1] = ROOT[z];
    if (x0 > BOUNDS.x0 + 20 && x0 !== -522 && x0 !== -475) addLine(true, x0, z0, z1);
    if (x1 < BOUNDS.x1 - 20 && x1 !== -800) addLine(true, x1, z0, z1);
    if (z0 > BOUNDS.z0 + 20) addLine(false, z0, x0, x1);
    if (z1 < BOUNDS.z1 - 20) addLine(false, z1, x0, x1);
  }
  for (const L of lines.values()) {
    L.iv.sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const iv of L.iv) { const m = merged[merged.length - 1]; if (m && iv[0] <= m[1]) m[1] = Math.max(m[1], iv[1]); else merged.push([...iv]); }
    for (let [lo, hi] of merged) {
      // subtract existing collinear roads
      const cov = roads.filter((s) => (L.isV ? vert(s) && Math.abs(s.x0 - L.c) < 1 : !vert(s) && Math.abs(s.z0 - L.c) < 1)).map((s) => (L.isV ? [s.z0, s.z1] : [s.x0, s.x1])).sort((a, b) => a[0] - b[0]);
      let cur = lo;
      for (const [a, b] of cov) { if (b <= cur) continue; if (a >= hi) break; if (a - cur > 6) roads.push(L.isV ? seg([L.c, cur], [L.c, a], 8, 2, 'street', 'Lane') : seg([cur, L.c], [a, L.c], 8, 2, 'street', 'Lane')); cur = Math.max(cur, b); }
      if (hi - cur > 6) roads.push(L.isV ? seg([L.c, cur], [L.c, hi], 8, 2, 'street', 'Lane') : seg([cur, L.c], [hi, L.c], 8, 2, 'street', 'Lane'));
    }
  }

  // ---- split each zone: first along avenues, then BSP streets and galis ----
  const sideOf = (isV, c, lo, hi) => { const s = roadOn(isV, c, lo, hi); return s ? { hw: s.w / 2, pv: s.pv, kind: s.kind } : { hw: 0, pv: 0, kind: 'none' }; };
  const mkRect = (x0, z0, x1, z1, zone) => ({ x0, z0, x1, z1, zone, s: [sideOf(true, x0, z0, z1), sideOf(false, z0, x0, x1), sideOf(true, x1, z0, z1), sideOf(false, z1, x0, x1)] });

  function cutByRoads(rc) {
    // a road strictly inside, spanning (or nearly spanning) the rectangle
    for (const s of roads) {
      if (s.kind === 'bridge') continue;
      if (vert(s) && s.x0 > rc.x0 + 12 && s.x0 < rc.x1 - 12 && s.z0 <= rc.z0 + 30 && s.z1 >= rc.z1 - 30) {
        if (s.z0 > rc.z0 + 1) roads.push(seg([s.x0, rc.z0], [s.x0, s.z0], 8, 2, 'street', 'Lane'));
        if (s.z1 < rc.z1 - 1) roads.push(seg([s.x0, s.z1], [s.x0, rc.z1], 8, 2, 'street', 'Lane'));
        return [mkRect(rc.x0, rc.z0, s.x0, rc.z1, rc.zone), mkRect(s.x0, rc.z0, rc.x1, rc.z1, rc.zone)].flatMap(cutByRoads);
      }
      if (!vert(s) && s.z0 > rc.z0 + 12 && s.z0 < rc.z1 - 12 && s.x0 <= rc.x0 + 30 && s.x1 >= rc.x1 - 30) {
        if (s.x0 > rc.x0 + 1) roads.push(seg([rc.x0, s.z0], [s.x0, s.z0], 8, 2, 'street', 'Lane'));
        if (s.x1 < rc.x1 - 1) roads.push(seg([s.x1, s.z0], [rc.x1, s.z0], 8, 2, 'street', 'Lane'));
        return [mkRect(rc.x0, rc.z0, rc.x1, s.z0, rc.zone), mkRect(rc.x0, s.z0, rc.x1, rc.z1, rc.zone)].flatMap(cutByRoads);
      }
    }
    return [rc];
  }

  function bsp(rc, P) {
    const ix0 = rc.x0 + rc.s[0].hw + rc.s[0].pv, iz0 = rc.z0 + rc.s[1].hw + rc.s[1].pv;
    const ix1 = rc.x1 - rc.s[2].hw - rc.s[2].pv, iz1 = rc.z1 - rc.s[3].hw - rc.s[3].pv;
    const iw = ix1 - ix0, id = iz1 - iz0, big = Math.max(iw, id);
    let kind = null;
    if (big > P.stMin) kind = 'street';
    else if (P.gali && big > P.gMin && r() < 0.93) kind = 'gali';
    if (kind) {
      const isV = iw > id * 1.15 ? true : id > iw * 1.15 ? false : r() < 0.5;
      const w = kind === 'street' ? rr(P.st) : rr(P.gali), pv = kind === 'street' ? P.pv : 0, hw = w / 2 + pv;
      for (let k = 0; k < 14; k++) {
        const t = k < 7 ? 0.33 + r() * 0.34 : 0.15 + r() * 0.7, c = Math.round((isV ? ix0 + iw * t : iz0 + id * t) * 2) / 2;
        const box = isV ? [c - hw, rc.z0, c + hw, rc.z1] : [rc.x0, c - hw, rc.x1, c + hw];
        if (inLM(box, 2)) continue;
        const s = isV ? seg([c, rc.z0], [c, rc.z1], w, pv, kind, kind === 'gali' ? 'Gali' : 'Lane') : seg([rc.x0, c], [rc.x1, c], w, pv, kind, kind === 'gali' ? 'Gali' : 'Lane');
        roads.push(s);
        const side = { hw: w / 2, pv, kind };
        const a = { ...rc, s: [...rc.s] }, b = { ...rc, s: [...rc.s] };
        if (isV) { a.x1 = c; a.s[2] = side; b.x0 = c; b.s[0] = side; } else { a.z1 = c; a.s[3] = side; b.z0 = c; b.s[1] = side; }
        bsp(a, P); bsp(b, P);
        return;
      }
    }
    blocks.push({ ...rc, ix0, iz0, ix1, iz1 });
  }
  for (const z of URBAN) for (const rc of cutByRoads(mkRect(...ROOT[z], z))) bsp(rc, ZP[z]);

  // ---- water raster (2 m) ---------------------------------------------------
  const RES = 2, W = (BOUNDS.x1 - BOUNDS.x0) / RES, H = (BOUNDS.z1 - BOUNDS.z0) / RES;
  const mask = new Uint8Array(W * H); // bit 1 water, bit 2 deck (walkable over water)
  const cell = (x, z) => { const i = Math.floor((x - BOUNDS.x0) / RES), j = Math.floor((z - BOUNDS.z0) / RES); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; };
  for (let j = 0; j < H; j++) {
    const z = BOUNDS.z0 + (j + 0.5) * RES, { cx, hw } = riverAt(z);
    for (let i = Math.max(0, Math.floor((cx - hw - BOUNDS.x0) / RES)); i < Math.min(W, Math.ceil((cx + hw - BOUNDS.x0) / RES)); i++) mask[j * W + i] |= 1;
  }
  const fillRect = (x0, z0, x1, z1, bit) => {
    for (let z = z0 + RES / 2; z < z1; z += RES) for (let x = x0 + RES / 2; x < x1; x += RES) { const k = cell(x, z); if (k >= 0) mask[k] |= bit; }
  };
  const fillCapsule = (a, b, rad, bit) => {
    const x0 = Math.min(a[0], b[0]) - rad, x1 = Math.max(a[0], b[0]) + rad, z0 = Math.min(a[1], b[1]) - rad, z1 = Math.max(a[1], b[1]) + rad;
    const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1;
    for (let z = z0 + RES / 2; z < z1; z += RES) for (let x = x0 + RES / 2; x < x1; x += RES) {
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2)), px = a[0] + dx * t - x, pz = a[1] + dz * t - z;
      if (px * px + pz * pz < rad * rad) { const k = cell(x, z); if (k >= 0) mask[k] |= bit; }
    }
  };
  for (const C of CHANNELS) for (let i = 0; i < C.pts.length - 1; i++) fillCapsule(C.pts[i], C.pts[i + 1], C.w / 2, 1);
  for (const B of BASINS) fillRect(...B.r, 1);
  const isWater = (x, z) => { const k = cell(x, z); return k >= 0 && (mask[k] & 1) === 1; };
  const wet = (x0, z0, x1, z1) => isWater((x0 + x1) / 2, (z0 + z1) / 2) || isWater(x0 + 1, z0 + 1) || isWater(x1 - 1, z0 + 1) || isWater(x0 + 1, z1 - 1) || isWater(x1 - 1, z1 - 1);

  // bridges: roads over channels and basins become decks; the river only at the pontoon bridge
  const crossings = [];
  for (const s of roads) {
    const isV = vert(s), len = isV ? s.z1 - s.z0 : s.x1 - s.x0;
    let run = null;
    for (let t = 0; t <= len; t += 1) {
      const x = isV ? s.x0 : s.x0 + t, z = isV ? s.z0 + t : s.z0;
      const inRiver = x > westBank(z) && x < eastBank(z);
      const w = isWater(x, z) && (!inRiver || s.kind === 'bridge');
      if (w && !run) run = { s, t0: t };
      if ((!w || t + 1 > len) && run) { run.t1 = t; crossings.push(run); run = null; }
    }
  }
  for (const c of crossings) {
    const s = c.s, isV = vert(s), hw = s.w / 2 + s.pv, a = c.t0 - 3, b = c.t1 + 3;
    c.box = isV ? [s.x0 - hw, s.z0 + a, s.x0 + hw, s.z0 + b] : [s.x0 + a, s.z0 - hw, s.x0 + b, s.z0 + hw];
    fillRect(...c.box, 2);
  }

  // ---- riverfront: ghats, jetties and quays --------------------------------
  const GHATS = [
    { name: 'Nimtala Ghat', z: -1060, w: 26 }, { name: 'Kumartuli Ghat', z: -940, w: 22, place: 'kumartuli_ghat' }, { name: 'Ahiritola Ghat', z: -850, w: 24 },
    { name: 'Jagannath Ghat', z: -700, w: 30, place: 'jagannath_ghat' }, { name: 'Armenian Ghat', z: -430, w: 20 }, { name: 'Babu Ghat', z: -10, w: 32, pavilion: 'babughat', place: 'babughat' },
    { name: 'Outram Ghat', z: 80, w: 20 }, { name: 'Prinsep Ghat', z: 420, w: 26, pavilion: 'prinsep', place: 'prinsep_ghat' },
    { name: 'Telkal Ghat', z: -860, w: 22, west: true }, { name: 'Howrah Ferry Ghat', z: -500, w: 24, west: true }, { name: 'Ramkrishnapur Ghat', z: -300, w: 22, west: true },
  ];
  const ghats = GHATS.map((g) => ({ ...g, bank: g.west ? westBank(g.z) : eastBank(g.z) }));
  const JETTIES = [
    { z: -800, len: 34, w: 5 }, { z: -620 + 90, len: 30, w: 5 }, { z: -380, len: 40, w: 6 }, { z: -250, len: 34, w: 5 }, { z: 260, len: 26, w: 5 }, { z: 560, len: 34, w: 6 },
    { z: -960, len: 30, w: 5, west: true }, { z: -420, len: 30, w: 5, west: true }, { z: 900, len: 46, w: 8 }, { z: 1080, len: 46, w: 8 },
  ];
  const jetties = JETTIES.map((j) => { const bank = j.west ? westBank(j.z) : eastBank(j.z), x0 = j.west ? bank - 2 : bank - j.len, x1 = j.west ? bank + j.len : bank + 2; return { ...j, bank, x0, x1, z0: j.z - j.w / 2, z1: j.z + j.w / 2 }; });
  for (const j of jetties) fillRect(j.x0, j.z0, j.x1, j.z1, 2);
  for (const g of ghats) { const x0 = g.west ? g.bank - 2 : g.bank - 9, x1 = g.west ? g.bank + 9 : g.bank + 2; g.steps = [x0, g.z - g.w / 2, x1, g.z + g.w / 2]; fillRect(...g.steps, 2); }
  // pontoon bridge deck
  const pdeck = [pont.x0 - 4, pont.z - pont.w / 2 - 1, pont.x1 + 4, pont.z + pont.w / 2 + 1];
  fillRect(...pdeck, 2);
  // riverside godowns on the strip between the bank and the Strand / Garden Reach / GT road
  const riverside = [];
  const strip = (zA, zB, inner, west) => {
    for (let z = zA; z < zB;) {
      const len = rr([18, 40]), gap = rr([10, 40]);
      const z0 = z + gap, z1 = z0 + len; z = z1;
      if (z1 > zB) break;
      const bank = west ? Math.min(westBank(z0), westBank(z1)) - 5 : Math.max(eastBank(z0), eastBank(z1)) + 5;
      const x0 = west ? inner : bank, x1 = west ? bank : inner;
      const box = [Math.min(x0, x1), z0, Math.max(x0, x1), z1];
      if (box[2] - box[0] < 8) continue;
      if (inLM(box, 2) || ghats.some((g) => Math.abs(g.z - (z0 + z1) / 2) < g.w / 2 + len / 2 + 6) || jetties.some((j) => j.west === west && j.z > z0 - 8 && j.z < z1 + 8) || wet(...box)) continue;
      if (Math.abs((z0 + z1) / 2 - pont.z) < len / 2 + 14 || Math.abs((z0 + z1) / 2 + 660) < len / 2 + 20) continue;
      riverside.push({ x0: box[0], z0: box[1], x1: box[2], z1: box[3], west, zone: zoneAt((box[0] + box[2]) / 2, z0) });
    }
  };
  strip(-1095, 140, -532, false); strip(395, 685, -532, false); strip(-1035, -165, -792, true);
  strip(1000, 1175, -485, false);

  // ---- named sites for the builder: chowk, chai corners, special lots --------
  const near = (zone, x, z) => blocks.filter((b) => b.zone === zone).sort((a, b) => Math.hypot((a.ix0 + a.ix1) / 2 - x, (a.iz0 + a.iz1) / 2 - z) - Math.hypot((b.ix0 + b.ix1) / 2 - x, (b.iz0 + b.iz1) / 2 - z))[0];
  const chowk = near('burrabazar', -300, -640);
  chowk.open = 'chowk';
  const pk = near('kumartuli', -380, -1040); if (pk && pk !== chowk) pk.open = 'square';

  // chai stalls at street corners: corner of a block where both bounding roads carry a footpath
  const chai = [];
  const corners = [];
  for (const b of blocks) {
    if (b.open || !ZP[b.zone]) continue;
    const cs = [[0, 1, b.ix0, b.iz0], [2, 1, b.ix1, b.iz0], [2, 3, b.ix1, b.iz1], [0, 3, b.ix0, b.iz1]];
    for (const [sx, sz, x, z] of cs) {
      const A = b.s[sx], B = b.s[sz];
      if (A.kind === 'none' || B.kind === 'none' || A.kind === 'track' || B.kind === 'track') continue;
      if (b.ix1 - b.ix0 < 22 || b.iz1 - b.iz0 < 22) continue;
      corners.push({ b, sx, sz, x, z, zone: b.zone, w: (A.pv > 0) + (B.pv > 0) + (A.kind === 'gali' || B.kind === 'gali' ? 0.5 : 0) });
    }
  }
  const want = ['burrabazar', 'burrabazar', 'burrabazar', 'college_st', 'college_st', 'kumartuli', 'kumartuli', 'sealdah', 'sealdah', 'tiretta', 'dalhousie', 'chowringhee', 'park_st', 'bhowanipore', 'kalighat', 'kalighat', 'kidderpore', 'kidderpore', 'howrah', 'howrah'];
  for (const zn of want) {
    const c = corners.filter((c) => c.zone === zn && !chai.some((q) => Math.hypot(q.cx - c.x, q.cz - c.z) < 110) && !inLM([c.x - 12, c.z - 12, c.x + 12, c.z + 12])).sort((a, b) => b.w - a.w + (r() - 0.5) * 1.5)[0];
    if (!c) continue;
    const dx = c.sx === 0 ? 1 : -1, dz = c.sz === 1 ? 1 : -1; // into the block
    const S = 7;
    const cut = [Math.min(c.x, c.x + dx * S), Math.min(c.z, c.z + dz * S), Math.max(c.x, c.x + dx * S), Math.max(c.z, c.z + dz * S)];
    c.b.cuts = c.b.cuts || []; c.b.cuts.push(cut);
    // stall against the inner corner, customers toward the street corner
    const sxp = c.x + dx * (S - 1.6), szp = c.z + dz * (S - 1.6);
    chai.push({ x: sxp, z: szp, cx: c.x, cz: c.z, ry: Math.atan2(-dx, -dz), zone: zn, seat: { x: c.x + dx * 2.2, z: c.z + dz * 2.2 }, cut });
  }

  // ---- building lots ----------------------------------------------------------
  const pickMat = (P) => { let t = r(); for (const [m, p] of P.mats) { t -= p; if (t <= 0) return m; } return P.mats[0][0]; };
  const special = {
    home: { zone: 'burrabazar', gali: true, near: [-420, -470] }, seth_gaddi: { zone: 'burrabazar', avenue: true, near: [-250, -560] }, tailor: { zone: 'burrabazar', street: true, near: [-380, -380] },
    pawn_shop: { zone: 'burrabazar', street: true, near: [-200, -700] }, police_thana: { zone: 'burrabazar', street: true, near: [-330, -450] },
    barber: { zone: 'college_st', street: true, near: [-50, -650] }, dawakhana: { zone: 'college_st', street: true, near: [160, -620] }, college_st_press: { zone: 'college_st', gali: true, near: [0, -420] },
    cinema: { zone: 'chowringhee', avenue: true, near: [-140, 320] }, chowringhee_club: { zone: 'chowringhee', street: true, near: [0, 80] }, garage: { zone: 'chowringhee', street: true, near: [150, 300] },
    park_st_jazz: { zone: 'park_st', avenue: true, near: [120, 250] }, seth_mansion: { zone: 'park_st', street: true, near: [450, 100] },
    tiretta_den: { zone: 'tiretta', gali: true, near: [80, -150] }, arms_dealer: { zone: 'kidderpore', gali: true, near: [-250, 1080] }, opium_godown: { zone: 'kidderpore', street: true, near: [-300, 1000] },
    imran_house: { zone: 'kumartuli', gali: true, near: [-300, -900] }, whiteaway: { zone: 'chowringhee', avenue: true, near: [-140, -40] },
  };
  const specialLots = {};
  for (const b of blocks) {
    const P = ZP[b.zone];
    if (b.open) { open.push(b); continue; }
    const W = b.ix1 - b.ix0, D = b.iz1 - b.iz0;
    if (W < 5 || D < 5) continue;
    const base = { zone: b.zone, mat: pickMat(P) };
    const dN = Math.min(rr(P.depth), D / 2), dS = Math.min(rr(P.depth), D - dN), dW = rr(P.depth), dE = rr(P.depth);
    const court = D - dN - dS > 4;
    const strips = [];
    strips.push({ face: 1, x0: b.ix0, x1: b.ix1, z0: b.iz0, z1: b.iz0 + dN, ends: true });
    if (D - dN > 3) strips.push({ face: 3, x0: b.ix0, x1: b.ix1, z0: b.iz1 - dS, z1: b.iz1, ends: true });
    if (court) {
      const ww = Math.min(dW, W / 2), we = Math.min(dE, W - ww);
      strips.push({ face: 0, x0: b.ix0, x1: b.ix0 + ww, z0: b.iz0 + dN, z1: b.iz1 - dS });
      if (W - ww > 3) strips.push({ face: 2, x0: b.ix1 - we, x1: b.ix1, z0: b.iz0 + dN, z1: b.iz1 - dS });
    }
    // a dead-end gali into the courtyard from the middle of a long side
    if (court && P.gali && r() < P.dead && W > 30 && D > 30 && !inLM([b.x0, b.z0, b.x1, b.z1])) {
      const gw = rr(P.gali), ww = Math.min(dW, W / 2), we = Math.min(dE, W - ww);
      let cut;
      if (r() < 0.5) {
        const c = b.ix0 + ww + 2 + (W - ww - we - 4) * r(), fromN = r() < 0.5;
        cut = fromN ? [c - gw / 2, b.iz0 - 0.5, c + gw / 2, b.iz0 + dN + 1] : [c - gw / 2, b.iz1 - dS - 1, c + gw / 2, b.iz1 + 0.5];
        roads.push(seg([c, fromN ? b.z0 : b.z1], [c, (b.iz0 + dN + b.iz1 - dS) / 2], gw, 0, 'gali', 'Gali'));
      } else {
        const c = b.iz0 + dN + 2 + (D - dN - dS - 4) * r(), fromW = r() < 0.5;
        cut = fromW ? [b.ix0 - 0.5, c - gw / 2, b.ix0 + ww + 1, c + gw / 2] : [b.ix1 - we - 1, c - gw / 2, b.ix1 + 0.5, c + gw / 2];
        roads.push(seg([fromW ? b.x0 : b.x1, c], [(b.ix0 + ww + b.ix1 - we) / 2, c], gw, 0, 'gali', 'Gali'));
      }
      b.cuts = b.cuts || []; b.cuts.push(cut); b.dead = cut;
    }
    if (court) b.courtRect = [b.ix0 + Math.min(dW, W / 2), b.iz0 + dN, b.ix1 - Math.min(dE, W / 2), b.iz1 - dS];
    for (const s of strips) {
      const along = s.face === 1 || s.face === 3, L = along ? s.x1 - s.x0 : s.z1 - s.z0;
      if (L < 3) continue;
      const side = b.s[s.face === 0 ? 0 : s.face === 1 ? 1 : s.face === 2 ? 2 : 3];
      const n = Math.max(1, Math.round(L / rr(P.front)));
      let cur = 0;
      for (let i = 0; i < n; i++) {
        const f = i === n - 1 ? L - cur : Math.max(3, (L / n) * (0.75 + r() * 0.5));
        const a = cur, bb = Math.min(L, cur + f); cur = bb;
        if (bb - a < 2.5) continue;
        const lot = along ? { x0: s.x0 + a, x1: s.x0 + bb, z0: s.z0, z1: s.z1 } : { x0: s.x0, x1: s.x1, z0: s.z0 + a, z1: s.z0 + bb };
        const box = [lot.x0, lot.z0, lot.x1, lot.z1];
        if (inLM(box) || wet(...box) || (b.cuts && b.cuts.some((c) => overlaps(box, c, -0.3))) || localBoxes.some((c) => overlaps(box, c, -0.3))) continue;
        if (r() < P.empty) { open.push({ ...lot, zone: b.zone, kind: 'lot' }); continue; }
        // side walls exposed to a road at block ends
        const exp = [false, false, false, false];
        exp[s.face] = true;
        if (s.ends) { if (Math.abs(lot.x0 - b.ix0) < 0.1 && b.s[0].kind !== 'none') exp[0] = true; if (Math.abs(lot.x1 - b.ix1) < 0.1 && b.s[2].kind !== 'none') exp[2] = true; }
        const fl = Math.max(1, Math.round(rr([P.fl[0] - 0.49, P.fl[1] + 0.49])));
        const colonial = P.style === 'colonial' || P.style === 'mansion';
        const flH = colonial ? 4.4 + r() * 0.6 : 3.2 + r() * 0.4;
        const lotRec = { ...lot, ...base, mat: r() < 0.6 ? base.mat : pickMat(P), face: s.face, exp, fl, flH, gh: colonial ? 5 : 3.6, front: side.kind, style: P.style, tile: r() < P.tile, seed: Math.floor(r() * 1e6), shop: side.kind !== 'none' && (side.kind !== 'gali' ? r() < 0.85 : r() < 0.35) && P.style !== 'mansion', court: !!court };
        if (lotRec.style === 'bazaar' && side.kind === 'gali') lotRec.style = 'house';
        lots.push(lotRec);
      }
    }
  }
  // special lots: the best lot by distance with the right frontage
  for (const [name, sp] of Object.entries(special)) {
    let best = null, bd = 1e9;
    for (const l of lots) {
      if (l.zone !== sp.zone || l.tag) continue;
      if (sp.gali && l.front !== 'gali') continue;
      if (sp.street && l.front !== 'street' && l.front !== 'avenue') continue;
      if (sp.avenue && l.front !== 'avenue') continue;
      const d = Math.hypot((l.x0 + l.x1) / 2 - sp.near[0], (l.z0 + l.z1) / 2 - sp.near[1]);
      if (d < bd) { bd = d; best = l; }
    }
    if (best) { best.tag = name; specialLots[name] = best; if (name === 'seth_mansion' || name === 'opium_godown') best.fl = Math.max(best.fl, 2); }
  }

  return { roads, blocks, lots, open, chai, ghats, jetties, riverside, crossings, pdeck, specialLots, chowk, mask, RES, MW: W, MH: H, cellIndex: cell };
}

let PLAN = null;
/** The plan (built on first use). */
export function plan() { return PLAN || (PLAN = makePlan()); }
/** Front door point of a lot: on the footpath in front of it, facing the building. */
export function lotDoor(l, out = 1.2) {
  const cx = (l.x0 + l.x1) / 2, cz = (l.z0 + l.z1) / 2;
  switch (l.face) {
    case 0: return { x: l.x0 - out, z: cz, heading: Math.PI / 2 };
    case 1: return { x: cx, z: l.z0 - out, heading: 0 };
    case 2: return { x: l.x1 + out, z: cz, heading: -Math.PI / 2 };
    default: return { x: cx, z: l.z1 + out, heading: Math.PI };
  }
}
export { RIVER };
