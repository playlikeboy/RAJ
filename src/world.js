import * as THREE from 'three';
import { G } from './state.js';
import { Geo, SHAPES, mulberry, clamp } from './util.js';

// ---- City grid -------------------------------------------------------------
// 13 x 13 roads, 12 x 12 blocks. x = east, z = south. Sea lies to the south.
export const N = 12, CELL = 72, HALF = 432;
export const X = (i) => -HALF + i * CELL;
export const Z = X;
export const PIERS = [X(4), X(6), X(8)];
/** Pavement point mid-block beside horizontal road j (s=-1 north side, +1 south side). */
export const pv = (i, j, s = -1) => ({ x: X(i) + 36, z: Z(j) + 8.2 * s });
/** Middle of horizontal road j between roads i and i+1. */
export const rm = (i, j) => ({ x: X(i) + 36, z: Z(j) });
export const nd = (i, j) => ({ x: X(i), z: Z(j) });

export const DNAMES = {
  docks: 'Bunder Docks', village: 'Machhimar Wada', parade: "Queen's Parade", railway: 'Suryapur Junction',
  cantt: 'Cantonment', farm: 'Khet Outskirts', mills: 'Mill Lands', fort: 'Fort', civil: 'Civil Lines',
  bazaar: 'Purana Bazaar', chawl: 'Girangaon', sea: 'Arabian Sea',
};
const DCOL = {
  docks: '#a9a08f', village: '#bfae84', parade: '#d9c7b8', railway: '#9c9486', cantt: '#b3b38c', farm: '#a8b878',
  mills: '#b08a78', fort: '#c9b78f', civil: '#b7c79a', bazaar: '#d6b98a', chawl: '#c4a98c',
};

export function district(bx, bz) {
  if (bz >= 10) return bx <= 1 ? 'village' : bx >= 10 ? 'parade' : 'docks';
  if (bz <= 1) return bx >= 3 && bx <= 8 ? 'railway' : bx >= 9 ? 'cantt' : 'farm';
  if (bx <= 2) return bz <= 3 ? 'farm' : 'mills';
  if (bx >= 8) return bz >= 8 ? 'fort' : 'civil';
  return bz >= 6 ? 'bazaar' : 'chawl';
}
export function districtAt(x, z) {
  if (z > 452) return 'sea';
  return district(clamp(Math.floor((x + HALF) / CELL), 0, N - 1), clamp(Math.floor((z + HALF) / CELL), 0, N - 1));
}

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
/** Push a circle out of all buildings. Mutates pos; returns true on contact. */
export function collide(pos, r) {
  let hit = false;
  const cx0 = Math.floor((pos.x - r) / CG), cx1 = Math.floor((pos.x + r) / CG);
  const cz0 = Math.floor((pos.z - r) / CG), cz1 = Math.floor((pos.z + r) / CG);
  for (let cx = cx0; cx <= cx1; cx++) for (let cz = cz0; cz <= cz1; cz++) {
    const l = grid.get(key(cx, cz)); if (!l) continue;
    for (const c of l) {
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
    const y = o.y + d.y * t;
    if (y < 0) return t;
    if (colH(o.x + d.x * t, o.z + d.z * t) > y) return t;
  }
  return max;
}
export function clampWorld(p, r = 0.5) {
  p.x = clamp(p.x, -468, 468);
  if (p.z < -468) p.z = -468;
  if (p.z > 451 - r) {
    let pier = null;
    for (const px of PIERS) if (Math.abs(p.x - px) < 7) pier = px;
    if (pier === null) p.z = 451 - r;
    else { p.z = Math.min(p.z, 519 - r); if (p.z > 452) p.x = clamp(p.x, pier - 7 + r, pier + 7 - r); }
  }
}
export function groundY(x, z) {
  if (z > 438 || Math.abs(x) > 438 || z < -438) return 0.02;
  const dx = Math.abs(x - X(Math.round((x + HALF) / CELL))), dz = Math.abs(z - Z(Math.round((z + HALF) / CELL)));
  return dx < 6 || dz < 6 ? 0.02 : 0.1;
}

/** Next waypoint when travelling the road grid from (x,z) toward (tx,tz). */
export function roadStep(x, z, tx, tz) {
  const ni = clamp(Math.round((x + HALF) / CELL), 0, N), nj = clamp(Math.round((z + HALF) / CELL), 0, N);
  const ti = clamp(Math.round((tx + HALF) / CELL), 0, N), tj = clamp(Math.round((tz + HALF) / CELL), 0, N);
  const nx = X(ni), nz = Z(nj);
  if (Math.hypot(x - nx, z - nz) < 9) {
    const di = ti - ni, dj = tj - nj;
    if (!di && !dj) return { x: tx, z: tz };
    return Math.abs(di) >= Math.abs(dj) ? { x: X(ni + Math.sign(di)), z: nz } : { x: nx, z: Z(nj + Math.sign(dj)) };
  }
  const ox = Math.abs(x - nx), oz = Math.abs(z - nz);
  if (ox > 7 && oz > 7) return ox < oz ? { x: nx, z } : { x, z: nz };
  if (ox <= oz) {
    const j2 = clamp(nj + Math.sign(z - nz), 0, N);
    return { x: nx, z: Z(Math.abs(tj - nj) <= Math.abs(tj - j2) ? nj : j2) };
  }
  const i2 = clamp(ni + Math.sign(x - nx), 0, N);
  return { x: X(Math.abs(ti - ni) <= Math.abs(ti - i2) ? ni : i2), z: nz };
}

// ---- Textures --------------------------------------------------------------
function tex(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function speckle(g, w, h, n, a, r) {
  for (let i = 0; i < n; i++) {
    const v = r() < 0.5 ? 0 : 255;
    g.fillStyle = `rgba(${v},${v},${v},${a * r()})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
  }
}
const CELLS = {
  bazaar(g, ox, oy, em, lit) {
    const wx = ox + 42, wy = oy + 30, ww = 44, wh = 64;
    if (em) { if (lit) { g.fillStyle = '#ffc56a'; g.fillRect(wx + 3, wy + 3, ww - 6, wh - 6); } return; }
    g.fillStyle = '#5b3d24'; g.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
    g.fillStyle = '#3d6657'; g.fillRect(wx, wy, ww / 2 - 1, wh); g.fillRect(wx + ww / 2 + 1, wy, ww / 2 - 1, wh);
    g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = wy + 5; y < wy + wh; y += 7) g.fillRect(wx, y, ww, 2);
    g.fillStyle = '#d8d0c0'; g.fillRect(wx - 10, wy + wh + 4, ww + 20, 6);
    g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(ox, oy, 128, 3);
  },
  colonial(g, ox, oy, em, lit) {
    const cx = ox + 64, wy = oy + 52, ww = 46, wh = 56;
    const shape = (p) => { g.beginPath(); g.arc(cx, wy, ww / 2 - p, Math.PI, 0); g.rect(cx - ww / 2 + p, wy, ww - p * 2, wh - p); g.fill(); };
    if (em) { if (lit) { g.fillStyle = '#ffd590'; shape(5); } return; }
    g.fillStyle = '#ffffff'; shape(-5); g.fillStyle = '#2b3a45'; shape(0);
    g.fillStyle = '#ffffff'; g.fillRect(cx - 1.5, wy - ww / 2, 3, wh + ww / 2); g.fillRect(cx - ww / 2, wy + 20, ww, 3);
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(ox, oy, 128, 5);
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(ox, oy + 5, 128, 2);
  },
  brick(g, ox, oy, em, lit) {
    const cx = ox + 64, wy = oy + 56, ww = 34, wh = 46;
    const shape = () => { g.beginPath(); g.arc(cx, wy, ww / 2, Math.PI, 0); g.rect(cx - ww / 2, wy, ww, wh); g.fill(); };
    if (em) { if (lit) { g.fillStyle = '#ffb04a'; shape(); } return; }
    g.fillStyle = '#1e2226'; shape();
    g.fillStyle = '#c9c4ba'; for (let x = cx - ww / 2 + 10; x < cx + ww / 2; x += 11) g.fillRect(x, wy - 8, 2, wh + 8);
    g.fillRect(cx - ww / 2, wy + 18, ww, 2);
  },
  godown(g, ox, oy, em, lit) {
    if (em) { if (lit && oy === 0) { g.fillStyle = '#ffb04a'; g.fillRect(ox + 48, oy + 40, 32, 22); } return; }
    if (oy === 0) { g.fillStyle = '#23262a'; g.fillRect(ox + 46, oy + 38, 36, 26); g.fillStyle = '#8b8478'; g.fillRect(ox + 63, oy + 38, 2, 26); }
  },
  deco(g, ox, oy, em, lit) {
    const wx = ox + 20, wy = oy + 36, ww = 88, wh = 46;
    if (em) { if (lit) { g.fillStyle = '#ffdc9a'; g.fillRect(wx + 3, wy + 3, ww - 6, wh - 6); } return; }
    g.fillStyle = '#28343c'; g.beginPath(); g.roundRect(wx, wy, ww, wh, 10); g.fill();
    g.fillStyle = '#e8e2d4'; for (let x = wx + 22; x < wx + ww - 4; x += 22) g.fillRect(x, wy, 3, wh);
    g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(ox, oy + 96, 128, 4); g.fillRect(ox, oy + 104, 128, 4); g.fillRect(ox, oy + 112, 128, 4);
  },
  chawl(g, ox, oy, em, lit) {
    if (em) { if (lit) { g.fillStyle = '#ffbf66'; g.fillRect(ox + 74, oy + 38, 26, 30); } return; }
    g.fillStyle = '#4a3220'; g.fillRect(ox + 22, oy + 34, 28, 66);
    g.fillStyle = '#2d3b40'; g.fillRect(ox + 72, oy + 36, 30, 34);
    g.fillStyle = '#6a4a30'; g.fillRect(ox + 86, oy + 36, 2, 34);
    g.fillStyle = '#5a4634'; g.fillRect(ox, oy + 98, 128, 4); g.fillRect(ox, oy + 124, 128, 4);
    for (let x = ox + 4; x < ox + 128; x += 10) g.fillRect(x, oy + 100, 3, 26);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(ox, oy, 128, 4);
  },
};
function facade(style, seed) {
  const draw = (g, em) => {
    const r = mulberry(seed);
    g.fillStyle = em ? '#000' : '#f1ede4'; g.fillRect(0, 0, 256, 256);
    if (!em) {
      speckle(g, 256, 256, 700, 0.07, r);
      if (style === 'brick') {
        g.fillStyle = 'rgba(0,0,0,.20)';
        for (let y = 0; y < 256; y += 8) { g.fillRect(0, y, 256, 1); for (let x = (y / 8) % 2 ? 8 : 0; x < 256; x += 16) g.fillRect(x, y, 1, 8); }
      }
      if (style === 'godown') { g.fillStyle = 'rgba(0,0,0,.10)'; for (let x = 0; x < 256; x += 8) g.fillRect(x, 0, 3, 256); }
    }
    for (let cy = 0; cy < 2; cy++) for (let cx = 0; cx < 2; cx++) CELLS[style](g, cx * 128, cy * 128, em, r() < 0.42);
  };
  return new THREE.MeshLambertMaterial({
    map: tex(256, 256, (g) => draw(g, false)), emissiveMap: tex(256, 256, (g) => draw(g, true)),
    emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true,
  });
}
function groundMat(base, n, a, off, extra) {
  const r = mulberry(n);
  return new THREE.MeshLambertMaterial({
    map: tex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); speckle(g, w, h, 2600, a, r); if (extra) extra(g, r); }),
    vertexColors: true, polygonOffset: off !== 0, polygonOffsetFactor: off, polygonOffsetUnits: off * 2,
  });
}
function signTex(text, bg, fg) {
  return tex(512, 96, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 512, 96);
    g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(7, 7, 498, 82);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let s = 46; do { g.font = `bold ${s}px Georgia, "Noto Serif Devanagari", serif`; s -= 2; } while (g.measureText(text).width > 470 && s > 14);
    g.fillText(text, 256, 50);
  });
}

// ---- World build -----------------------------------------------------------
export let mapCanvas = null;
const dyn = { fac: [], bulbs: null, water: null };

export function buildWorld(scene) {
  const r = mulberry(1940);
  const rr = (a, b) => a + r() * (b - a), rp = (a) => a[Math.floor(r() * a.length)];
  const F = {}, FM = {};
  for (const [i, t] of ['bazaar', 'colonial', 'brick', 'godown', 'deco', 'chawl'].entries()) { F[t] = new Geo(); FM[t] = facade(t, 11 + i); dyn.fac.push(FM[t]); }
  const props = new Geo(), bulbs = new Geo();
  const gRoad = new Geo(), gPave = new Geo(), gDirt = new Geo(), gGrass = new Geo();
  const { cyl, sph, cone4, cone8 } = SHAPES;

  const bld = (type, x, z, w, d, h, wall, roof, y0 = 0) => {
    F[type].building(x, z, w, d, h, y0, wall, roof);
    addCol(x - w / 2, z - d / 2, x + w / 2, z + d / 2, y0 + h);
  };
  const GREENS = ['#4f7a3a', '#5d8a42', '#46703a', '#6a8f45'];
  const tree = (x, z, s = 1, col = false) => {
    props.shape(cyl, x, 1.6 * s, z, '#5b4636', 0, 0.28 * s, 3.2 * s, 0.28 * s);
    props.shape(sph, x, 4.5 * s, z, rp(GREENS), r() * 6, 2.5 * s, 2.0 * s, 2.5 * s);
    props.shape(sph, x + 1.1 * s, 3.9 * s, z + 0.6 * s, rp(GREENS), 0, 1.6 * s, 1.3 * s, 1.6 * s);
    if (col) addCol(x - 0.4, z - 0.4, x + 0.4, z + 0.4, 4);
  };
  const palm = (x, z) => {
    const h = rr(6.5, 9);
    props.shape(cyl, x, h / 2, z, '#7a6548', 0, 0.2, h, 0.2);
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + r(); props.box(x + Math.sin(a) * 1.5, h - 0.25, z + Math.cos(a) * 1.5, 0.7, 0.08, 3.2, '#4c7d3c', a, 0.35); }
  };
  const hut = (x, z, s = 1) => {
    props.box(x, 1.3 * s, z, 5 * s, 2.6 * s, 4 * s, '#b99a72', 0);
    props.shape(cone4, x, 3.5 * s, z, '#8a744a', Math.PI / 4, 4.4 * s, 1.9 * s, 3.8 * s);
    addCol(x - 2.5 * s, z - 2 * s, x + 2.5 * s, z + 2 * s, 3);
  };
  const crates = (x, z, n = 3, col = true) => {
    for (let i = 0; i < n; i++) props.box(x + rr(-1.2, 1.2), 0.6 + (i > 1 ? 1.2 : 0), z + rr(-1.2, 1.2), 1.2, 1.2, 1.2, rp(['#8a6a42', '#9b7a4e', '#7a5c38']), r());
    if (col) addCol(x - 1.9, z - 1.9, x + 1.9, z + 1.9, 2.4);
  };
  const AWN = ['#b33a2e', '#2f6d8c', '#d59a2a', '#3f7a4b', '#8c3d6b', '#e5dcc3'];
  const stall = (x, z, ry) => {
    props.box(x, 2.7, z, 4.2, 0.1, 1.7, rp(AWN), ry, 0, 0);
    props.box(x, 0.55, z, 3.6, 1.1, 0.9, '#7b5a3a', ry);
    for (let i = -1; i <= 1; i++) props.shape(sph, x + (ry ? 0 : i * 1.1), 1.25, z + (ry ? i * 1.1 : 0), rp(['#d98b1f', '#c33b2b', '#6f9a3a', '#e3c64a']), 0, 0.32, 0.22, 0.32);
  };
  const signs = [];
  const sign = (text, x, y, z, ry, w = 9, bg = '#1f3b57', fg = '#f1e3b5') => signs.push({ text, x, y, z, ry, w, bg, fg });

  const BAZ = ['#e3c08a', '#d9a377', '#e8d7b4', '#c9d3c0', '#e2b5a0', '#d6c7e0', '#f0e2c8', '#bcd0d6', '#e6cf7a'];
  const SHOPS = ['RAMLAL & SONS · रामलाल एंड संस', 'IRANI CHAI · ईरानी चाय', 'REGAL TALKIES', 'KHADI BHANDAR · खादी भंडार', 'EMPIRE TAILORS', 'HAKIM DAWAKHANA · दवाखाना',
    'LAHORI PAAN BHANDAR', 'SWADESHI STORES · स्वदेशी', 'DILKHUSH SWEETS · मिठाई', 'ROYAL HAIR CUTTING SALOON', 'SURYA CLOTH STORES', 'GRAMOPHONE HOUSE', 'KITAB GHAR · किताब घर', 'BHARAT WATCH Co.'];
  const SIGNBG = ['#1f3b57', '#6b1f1f', '#1f4d3a', '#3a2a55', '#5a3a1a', '#f1e3b5'];
  let shopI = 0;

  function genBlock(bx, bz) {
    const x0 = X(bx) + 8, z0 = Z(bz) + 8, S = 56, cx = x0 + 28, cz = z0 + 28, d = district(bx, bz);
    gPave.quad(x0 - 2, z0 - 2, x0 + S + 2, z0 + S + 2, 0.07, '#ffffff', 0.25);
    const inner = (geo, col) => geo.quad(x0 + 1, z0 + 1, x0 + S - 1, z0 + S - 1, 0.11, col, 0.12);

    if (d === 'bazaar') {
      if (bx === 5 && bz === 7) { // the open chowk
        inner(gDirt, '#e2cfa6');
        props.shape(cyl, cx, 0.4, cz, '#b9b2a2', 0, 4, 0.8, 4); props.shape(cyl, cx, 1.6, cz, '#a9a292', 0, 0.6, 2.4, 0.6);
        props.shape(sph, cx, 2.9, cz, '#c9c2b2', 0, 1.3, 0.5, 1.3); addCol(cx - 3.5, cz - 3.5, cx + 3.5, cz + 3.5, 1);
        for (let i = 0; i < 10; i++) { const a = i * 0.628; stall(cx + Math.sin(a) * 20, cz + Math.cos(a) * 20, i % 2 ? 0 : 1.57); }
        tree(x0 + 6, z0 + 6, 1.2, true); tree(x0 + 50, z0 + 50, 1.2, true);
        return;
      }
      const w = 52 / 3;
      for (let gx = 0; gx < 3; gx++) for (let gz = 0; gz < 3; gz++) {
        if (gx === 1 && gz === 1) continue;
        bld('bazaar', x0 + 2 + w * (gx + 0.5), z0 + 2 + w * (gz + 0.5), w, w, (2 + Math.floor(r() * 3)) * 3.4, rp(BAZ), rp(['#8a6f5a', '#9a8672', '#7d6a5c']));
      }
      for (let i = 0; i < 3; i++) {
        const o = 10 + i * 18;
        if (r() < 0.8) stall(x0 + o, z0 + 1.1, 0); if (r() < 0.8) stall(x0 + o, z0 + S - 1.1, 0);
        if (r() < 0.8) stall(x0 + 1.1, z0 + o, 1.5708); if (r() < 0.8) stall(x0 + S - 1.1, z0 + o, 1.5708);
      }
      const press = bx === 6 && bz === 8;
      sign(press ? 'NAVJEEVAN PRESS · नवजीवन प्रेस' : SHOPS[shopI++ % SHOPS.length], cx, 4.1, z0 + 54.1, 0, 11, press ? '#f1e3b5' : SIGNBG[shopI % 6], press ? '#6b1f1f' : (shopI % 6 === 5 ? '#6b1f1f' : '#f1e3b5'));
      sign(SHOPS[shopI++ % SHOPS.length], cx, 4.1, z0 + 1.9, Math.PI, 11, SIGNBG[shopI % 6], shopI % 6 === 5 ? '#1f3b57' : '#f1e3b5');
    } else if (d === 'chawl') {
      const c = rp(['#d8c3a0', '#cdb18f', '#d9cdb5', '#c7b7a0']);
      bld('chawl', cx, z0 + 12, 52, 20, (3 + Math.floor(r() * 2)) * 3.4, c, '#7c5e4a');
      bld('chawl', cx, z0 + 44, 52, 20, (3 + Math.floor(r() * 2)) * 3.4, c, '#7c5e4a');
      inner(gDirt, '#d9c8a6');
      for (let i = 0; i < 4; i++) props.box(x0 + 8 + i * 13, 2.2, cz, 0.06, 0.9, 9, rp(['#c9402f', '#e8e2d0', '#3f6a9a', '#e0b23a']));
    } else if (d === 'mills') {
      inner(gDirt, '#c2ab8c');
      bld('brick', cx, cz + 6, 50, 36, 12, '#b0624a', '#5c4c46');
      for (let i = 0; i < 5; i++) props.box(x0 + 8 + i * 10, 12.9, cz + 6, 8, 1.8, 36, '#6b5a52', 0, 0, 0.5);
      props.shape(cyl, x0 + 8, 18, z0 + 7, '#8f4f3c', 0, 1.8, 36, 1.8); props.shape(cyl, x0 + 8, 36.4, z0 + 7, '#3a302c', 0, 2.0, 0.8, 2.0);
      addCol(x0 + 6.2, z0 + 5.2, x0 + 9.8, z0 + 8.8, 36);
      bld('brick', x0 + 40, z0 + 8, 22, 10, 7, '#b86d52', '#5c4c46');
      if (bx === 1 && bz === 6) sign('BHATIA COTTON MILLS No. 3', cx, 5, z0 + 52.1, 0, 14, '#2a2420', '#e8d9a8');
    } else if (d === 'docks') {
      inner(gDirt, '#b9ad98');
      bld('godown', cx, z0 + 14, 52, 22, 9, rp(['#b9b2a5', '#a9a091', '#c2b8a2']), '#6d5a4b');
      bld('godown', cx, z0 + 42, 52, 22, 9, rp(['#b9b2a5', '#a9a091', '#c2b8a2']), '#6d5a4b');
      props.box(cx, 9.7, z0 + 14, 53, 1.4, 12, '#75604f'); props.box(cx, 9.7, z0 + 42, 53, 1.4, 12, '#75604f');
      sign(`GODOWN No. ${bx + (bz - 10) * 8}`, cx, 5.5, z0 + 53.1, 0, 9, '#2a2420', '#d8cfb8');
    } else if (d === 'civil') {
      inner(gGrass, '#ffffff');
      const roofed = (w, dd, h, wall) => {
        bld('colonial', cx, cz, w, dd, h, wall, '#b5523a');
        props.shape(cone4, cx, h + 2, cz, '#a84f38', Math.PI / 4, (w + 2.5) / 1.414, 4, (dd + 2.5) / 1.414);
        for (let i = -1; i <= 1; i += 2) props.shape(cyl, cx + i * 3, 1.8, cz + dd / 2 + 2.2, '#f4f0e6', 0, 0.3, 3.6, 0.3);
        props.box(cx, 3.75, cz + dd / 2 + 1.4, 9, 0.3, 3.2, '#f4f0e6');
      };
      if (bx === 9 && bz === 4) { // gymkhana maidan
        gGrass.quad(cx - 2, cz - 11, cx + 2, cz + 11, 0.13, '#d9c79a', 0.12);
        bld('colonial', x0 + 10, z0 + 8, 16, 9, 5, '#f2ede0', '#b5523a');
        for (let i = 0; i < 5; i++) tree(x0 + 5 + i * 11.5, z0 + 52, 1.1, true);
      } else if (bx === 10 && bz === 6) { roofed(36, 24, 11, '#f0d9a0'); for (const [a, b] of [[5, 5], [51, 5], [5, 51], [51, 51]]) palm(x0 + a, z0 + b); }
      else if (bx === 8 && bz === 3) { roofed(44, 24, 11, '#f4f1ea'); sign('KING EDWARD HOSPITAL', cx, 6, cz + 12.1, 0, 14, '#f4f1ea', '#8c1c1c'); }
      else { roofed(rr(22, 28), rr(16, 20), 7.5, rp(['#f2ede0', '#efe2c6', '#e9e4d6'])); for (const [a, b] of [[6, 6], [50, 6], [6, 50], [50, 50]]) tree(x0 + a, z0 + b, rr(0.9, 1.3), true); }
    } else if (d === 'fort') {
      const stone = rp(['#e0cfa8', '#d8c8a8', '#cfc0a0']);
      if (bx === 9 && bz === 8) {
        bld('colonial', cx, cz + 6, 42, 30, 14, stone, '#8a7a66');
        bld('colonial', cx, z0 + 9, 9, 9, 40, stone, '#8a7a66');
        props.shape(cone4, cx, 43.5, z0 + 9, '#6a5a4a', Math.PI / 4, 7.2, 7, 7.2);
        for (const [dx, dz, ry] of [[0, 4.6, 0], [0, -4.6, 0], [4.6, 0, 1.57], [-4.6, 0, 1.57]]) props.shape(cyl, cx + dx, 34, z0 + 9 + dz, '#f6f2e4', ry, 2.6, 0.2, 2.6, 1.5708);
      } else {
        const h = rr(15, 20);
        bld('colonial', cx, cz, 46, 46, h, bx === 8 && bz === 8 ? '#bcc3c8' : stone, '#8a7a66');
        for (const [a, b] of [[5, 5], [51, 5], [5, 51], [51, 51]]) { props.shape(cyl, x0 + a, h + 1.5, z0 + b, stone, 0, 3, 3, 3); props.shape(sph, x0 + a, h + 3, z0 + b, '#7d8c8a', 0, 3, 2.6, 3); }
        if (bx === 8 && bz === 8) sign('SURYAPUR POLICE HEADQUARTERS', cx, 6, z0 + 51.1, 0, 16, '#1c2740', '#f1e3b5');
        if (bx === 11 && bz === 9) sign('H.M. CENTRAL JAIL', cx, 6, z0 + 51.1, 0, 12, '#2a2420', '#d8cfb8');
      }
    } else if (d === 'railway') {
      inner(gDirt, '#a79c8a');
      if (bz === 0) {
        if (bx >= 4 && bx <= 7) {
          bld('colonial', cx, z0 + 44, 52, 16, 10, '#dccba4', '#8b3f2f');
          props.box(cx, 5.2, z0 + 31, 54, 0.3, 9, '#7c4a36'); for (let i = 0; i < 6; i++) props.shape(cyl, x0 + 4 + i * 9.6, 2.6, z0 + 27.5, '#3c4a44', 0, 0.16, 5.2, 0.16);
          props.box(cx, 0.35, z0 + 30, 56, 0.7, 10, '#b3aa98');
          if (bx === 5) sign('SURYAPUR JUNCTION · सूर्यपुर जं.', cx, 7.5, z0 + 52.1, 0, 18, '#f1e3b5', '#2a2420');
          if (bx < 7) for (const tz of [z0 + 19]) { /* [vehicles] main line z0+12 now carries live trains */ props.box(cx, 2.3, tz, 46, 3.0, 3.1, tz < z0 + 15 ? '#6b2a24' : '#3d4f3a'); props.box(cx, 3.95, tz, 46, 0.3, 2.7, '#2a2624'); addCol(cx - 23, tz - 1.6, cx + 23, tz + 1.6, 4); }
          else if (false) { // [vehicles] static engine removed: live trains run here
            props.shape(cyl, cx - 4, 2.6, z0 + 12, '#1c1c1e', 0, 1.5, 14, 1.5, 0, 1.5708); props.box(cx + 7, 2.8, z0 + 12, 6, 4, 3.2, '#1c1c1e'); props.shape(cyl, cx - 9, 5, z0 + 12, '#1c1c1e', 0, 0.5, 2.4, 0.5); addCol(cx - 12, z0 + 10.3, cx + 10.5, z0 + 13.7, 4.5); }
        } else { bld('godown', cx, z0 + 44, 40, 14, 7, '#a9a091', '#6d5a4b'); props.shape(cyl, x0 + 10, 5, z0 + 30, '#5a5148', 0, 0.3, 10, 0.3); props.shape(cyl, x0 + 10, 9, z0 + 30, '#4a3a32', 0, 2.6, 3.4, 2.6); addCol(x0 + 8, z0 + 28, x0 + 12, z0 + 32, 10); }
      } else {
        bld('godown', x0 + 14, cz, 22, 48, 8, '#a9a091', '#6d5a4b');
        crates(x0 + 34, z0 + 12, 4); crates(x0 + 48, z0 + 46, 4);
      }
    } else if (d === 'cantt') {
      inner(gDirt, '#c9bd98');
      for (let k = 0; k < 3; k++) { bld('colonial', cx, z0 + 9 + k * 19, 50, 9, 5, '#d8d0b8', '#7b5a45'); }
      props.shape(cyl, x0 + 4, 5, z0 + 52, '#e8e8e0', 0, 0.08, 10, 0.08);
    } else if (d === 'farm') {
      const FC = ['#8fae5a', '#b7b25a', '#a3c06a', '#c9b56a', '#7fa050'];
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) gGrass.quad(x0 + 2 + a * 27, z0 + 2 + b * 27, x0 + 27 + a * 27, z0 + 27 + b * 27, 0.11, rp(FC), 0.12);
      if (r() < 0.7) hut(x0 + rr(10, 46), z0 + rr(10, 46));
      for (let i = 0; i < 3; i++) tree(x0 + rr(4, 52), z0 + rr(4, 52), rr(0.9, 1.5), true);
    } else if (d === 'village') {
      inner(gDirt, '#d6c49c');
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (r() < 0.6) hut(x0 + 10 + a * 18, z0 + 10 + b * 18, 0.9);
      palm(x0 + 3, z0 + 3); palm(x0 + 53, z0 + 30);
    } else if (d === 'parade') {
      inner(gDirt, '#d9cdb5');
      const P = ['#f2d9c0', '#cfe0d8', '#f0e3b0', '#e6c8c8', '#d4dcec'];
      bld('deco', x0 + 15, cz, 24, 48, rr(16, 24), rp(P), '#d8d4c8');
      bld('deco', x0 + 42, cz, 22, 44, rr(14, 22), rp(P), '#d8d4c8');
      for (let i = 0; i < 4; i++) { palm(x0 + 4 + i * 16, z0 + S + 0.8); }
    }
  }
  for (let bx = 0; bx < N; bx++) for (let bz = 0; bz < N; bz++) genBlock(bx, bz);

  // roads, quay, piers, rails
  for (let i = 0; i <= N; i++) { gRoad.quad(X(i) - 6, -438, X(i) + 6, 438, 0.02, '#ffffff', 0.08); gRoad.quad(-438, Z(i) - 6, 438, Z(i) + 6, 0.02, '#ffffff', 0.08); }
  gPave.quad(-470, 438, 470, 452, 0.05, '#d9d2c2', 0.25);
  props.box(0, -0.35, 452.3, 940, 0.9, 0.6, '#8f8676');
  for (const px of PIERS) {
    props.box(px, -0.2, 486, 14, 0.6, 68, '#8a6f4e');
    for (let z = 458; z < 520; z += 10) for (const s of [-1, 1]) props.shape(cyl, px + s * 6.6, -0.6, z, '#4a3a2a', 0, 0.3, 2.6, 0.3);
    for (let z = 456; z < 520; z += 21) crates(px - 4.5, z, 3, false);
  }
  for (const tz of [Z(0) + 20, Z(0) + 27]) for (const o of [-0.75, 0.75]) props.box(X(6), 0.08, tz + o, 560, 0.12, 0.14, '#3a3530');
  for (let x = X(2) + 10; x < X(10); x += 2.4) { props.box(x, 0.04, Z(0) + 20, 0.5, 0.06, 2.6, '#5a4634'); props.box(x, 0.04, Z(0) + 27, 0.5, 0.06, 2.6, '#5a4634'); }

  // steamers and fishing boats
  const ship = (x, z, hull) => {
    props.box(x, 2.2, z, 12, 6.5, 62, hull); props.box(x, 0.2, z, 12.2, 1.6, 62.2, '#7a2a22');
    props.box(x, 7.6, z - 4, 9, 4.4, 22, '#efe9da'); props.box(x, 10.4, z + 2, 7, 1.4, 8, '#efe9da');
    props.shape(cyl, x, 12.5, z - 6, '#d9a441', 0, 1.6, 6.5, 1.6); props.shape(cyl, x, 16.2, z - 6, '#1c1c1e', 0, 1.65, 1.2, 1.65);
    for (const dz of [-24, 22]) props.shape(cyl, x, 12, z + dz, '#5a4634', 0, 0.18, 14, 0.18);
  };
  ship(X(6) + 14, 492, '#22262b'); ship(X(8) - 14, 496, '#2b2a33'); ship(X(4) + 14, 500, '#30322b');
  for (let i = 0; i < 7; i++) {
    const x = -440 + i * 21, z = 462 + (i % 3) * 9;
    props.box(x, -0.1, z, 2, 1, 7, rp(['#6b4a2e', '#2f6d8c', '#8c3d2e']), 0.3 * i);
    props.shape(cyl, x, 2.6, z, '#5a4634', 0, 0.08, 5, 0.08); props.shape(cone4, x + 0.1, 3, z + 0.6, '#e8e0cc', 0.3 * i, 0.1, 4, 2.2);
  }
  // Sagar Darwaza, the sea gate
  { const x = X(10), z = 445; for (const s of [-1, 1]) { props.box(x + s * 7, 8, z, 5, 16, 5, '#d9c28f'); addCol(x + s * 7 - 2.5, z - 2.5, x + s * 7 + 2.5, z + 2.5, 16); props.shape(sph, x + s * 7, 22, z, '#c9b27f', 0, 2, 1.6, 2); }
    props.box(x, 18.5, z, 19, 5, 5, '#d9c28f'); props.shape(sph, x, 21.6, z, '#c9b27f', 0, 4, 3.2, 3); }

  // street lamps and roadside trees
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    const x = X(i) + 6.5, z = Z(j) + 6.5;
    props.shape(cyl, x, 2.6, z, '#2f3a36', 0, 0.09, 5.2, 0.09); props.box(x - 0.5, 5.15, z, 1.1, 0.08, 0.08, '#2f3a36');
    bulbs.shape(sph, x - 1.0, 5.0, z, '#ffffff', 0, 0.27, 0.27, 0.27);
  }
  for (let bx = 0; bx < N; bx++) for (let bz = 0; bz < N; bz++) {
    const d = district(bx, bz);
    if (d !== 'civil' && d !== 'chawl' && d !== 'fort' && d !== 'cantt') continue;
    const x0 = X(bx) + 8, z0 = Z(bz) + 8;
    for (const o of [16, 54 - 14]) { if (r() < 0.75) tree(x0 + o, z0 - 0.8, rr(0.8, 1.1)); if (r() < 0.75) tree(x0 - 0.8, z0 + o, rr(0.8, 1.1)); }
  }
  for (let i = 0; i < 60; i++) { const a = r() * 6.283, d = rr(480, 640); const x = Math.sin(a) * d, z = Math.cos(a) * d; if (z < 430 && (Math.abs(x) > 474 || z < -474)) tree(x, z, rr(1.2, 2.2)); }
  for (let i = 0; i < 26; i++) { const a = -1.9 + i * 0.146 + Math.PI, d = rr(820, 1100), s = rr(120, 260); props.shape(cone8, Math.sin(a) * d, s * 0.2, Math.cos(a) * d, rp(['#7d8f6a', '#8a9a78', '#6f8463']), r(), s, s * 0.45, s); }

  // assemble meshes
  for (const t in F) scene.add(F[t].mesh(FM[t]));
  scene.add(props.mesh(new THREE.MeshLambertMaterial({ vertexColors: true })));
  dyn.bulbs = new THREE.MeshBasicMaterial({ color: 0x555555 });
  scene.add(bulbs.mesh(dyn.bulbs, false));
  const mk = (geo, material) => { const m = geo.mesh(material, false); scene.add(m); return m; };
  mk(gRoad, groundMat('#8f8779', 3, 0.10, -1, (g, rn) => { g.strokeStyle = 'rgba(60,50,40,.12)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, rn() * 256); g.lineTo(256, rn() * 256); g.stroke(); } }));
  mk(gPave, groundMat('#cbc0aa', 4, 0.07, -2, (g) => { g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 2; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }));
  mk(gDirt, groundMat('#e6dccb', 5, 0.09, -3));
  mk(gGrass, groundMat('#7f9a4d', 6, 0.12, -3));
  const base = new Geo().quad(-1600, -1600, 1600, 452, -0.03, '#c2aa7e', 0.05);
  mk(base, groundMat('#ffffff', 7, 0.08, 0));
  dyn.water = groundMat('#2c6f80', 8, 0.10, 0, (g, rn) => { g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = rn() * 256, y = rn() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 12, y - 5, x + 26, y); g.stroke(); } });
  mk(new Geo().quad(-1800, 452, 1800, 2200, -0.7, '#ffffff', 0.03), dyn.water);

  const sg = new THREE.PlaneGeometry(1, 1);
  for (const s of signs) {
    const m = new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ map: signTex(s.text, s.bg, s.fg) }));
    m.position.set(s.x, s.y, s.z); m.rotation.y = s.ry; m.scale.set(s.w, s.w * 0.1875, 1); scene.add(m);
  }

  // 2D map (1 px = 1 m, origin at -550,-550)
  mapCanvas = document.createElement('canvas'); mapCanvas.width = mapCanvas.height = 1100;
  const g = mapCanvas.getContext('2d'); g.translate(550, 550);
  g.fillStyle = '#b9a67c'; g.fillRect(-550, -550, 1100, 1100);
  g.fillStyle = '#3d7f90'; g.fillRect(-550, 452, 1100, 100);
  g.fillStyle = '#e9e0c9'; g.fillRect(-440, -440, 880, 892);
  for (let bx = 0; bx < N; bx++) for (let bz = 0; bz < N; bz++) { g.fillStyle = DCOL[district(bx, bz)]; g.fillRect(X(bx) + 8, Z(bz) + 8, 56, 56); }
  g.fillStyle = '#8a6f4e'; for (const px of PIERS) g.fillRect(px - 7, 452, 14, 68);
  g.fillStyle = '#3a3530'; g.fillRect(X(2), Z(0) + 19, 580, 2); g.fillRect(X(2), Z(0) + 26, 580, 2);
}

export function updateWorld(dt) {
  const n = G.night;
  for (const m of dyn.fac) m.emissiveIntensity = n * 0.85;
  dyn.bulbs.color.setRGB(0.25 + n * 1.0, 0.25 + n * 0.72, 0.25 + n * 0.25);
  dyn.water.map.offset.x += dt * 0.004; dyn.water.map.offset.y += dt * 0.007;
}
