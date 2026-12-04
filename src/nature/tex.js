// Textures for the nature area: Poly Haven PBR sets (CC0), ez-tree leaf photos (MIT),
// and a leaf atlas painted on a canvas at load (fronds, banana leaves, flowers, lotus).
import * as THREE from 'three';
import { mulberry } from '../util.js';

export const DIR = 'assets/nature/';
export const PBR = ['bark_brown_02', 'palm_tree_bark', 'brown_mud_leaves_01', 'brown_mud_02', 'muddy_tracks', 'sparse_grass',
  'thatch_roof_angled', 'clay_plaster', 'red_brick_03', 'yellow_plaster', 'weathered_planks', 'leafy_grass'];
export const LEAF_PHOTOS = ['ash', 'aspen', 'oak'];

export const T = {}; // name -> { map, normalMap }
export let ATLAS = null; // leaf atlas texture

/** Queue every file; call from the system's preload(). */
export function queue(assets) {
  for (const n of PBR) {
    assets.preload(() => assets.texture(DIR + n + '_diff.webp').then((t) => { (T[n] ||= {}).map = t; }));
    assets.preload(() => assets.texture(DIR + n + '_nor.webp', { srgb: false }).then((t) => { (T[n] ||= {}).normalMap = t; }));
  }
  for (const n of LEAF_PHOTOS) assets.preload(() => assets.texture(DIR + 'leaf_' + n + '.webp', { repeat: false }).then((t) => { T['leaf_' + n] = t; }));
}

/** A PBR material from a loaded set; falls back to a flat colour if the files are missing. */
export function pbr(name, { color = 0xffffff, repeat = 1, roughness = 0.95, normalScale = 1, ...rest } = {}) {
  const s = T[name] || {};
  const clone = (t) => { if (!t) return null; const c = t.clone(); c.repeat.set(repeat, repeat); c.needsUpdate = true; return c; };
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, map: clone(s.map), normalMap: clone(s.normalMap), ...rest });
  if (m.normalMap) m.normalScale.set(normalScale, normalScale);
  return m;
}

// ---- Leaf atlas ------------------------------------------------------------
// 4 x 4 cells of 512 px. Cell index -> [u0, v0, u1, v1] via cellUV().
export const CELL = {
  neem: 0, peepal: 1, oak: 2, mango: 3, mangrove: 4, gulmohar_fl: 5, bamboo: 6, coconut: 7,
  date: 8, banana: 9, lotus_pad: 10, lotus_fl: 11, hyacinth: 12, reed: 13, gulmohar_lf: 14, flowers: 15,
};
export function cellUV(i) {
  const cx = i % 4, cy = Math.floor(i / 4), p = 6 / 2048;
  return [cx / 4 + p, 1 - (cy + 1) / 4 + p, (cx + 1) / 4 - p, 1 - cy / 4 - p];
}

export function buildAtlas() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S * 4;
  const g = c.getContext('2d');
  const r = mulberry(77);
  const at = (i, fn) => { g.save(); g.translate((i % 4) * S, Math.floor(i / 4) * S); g.beginPath(); g.rect(0, 0, S, S); g.clip(); fn(g, r); g.restore(); };
  const photo = (i, name, filter) => at(i, (g) => { const t = T['leaf_' + name]; if (!t || !t.image) return; if (filter) g.filter = filter; g.drawImage(t.image, 6, 6, S - 12, S - 12); g.filter = 'none'; });
  photo(CELL.neem, 'ash', 'saturate(1.15) brightness(0.9)');
  photo(CELL.peepal, 'aspen', 'hue-rotate(58deg) saturate(1.2) brightness(0.78)');
  photo(CELL.oak, 'oak', 'saturate(1.1) brightness(0.8)');
  photo(CELL.gulmohar_lf, 'ash', 'hue-rotate(-8deg) saturate(1.4) brightness(1.05)');
  at(CELL.mango, (g) => twig(g, r, { n: 22, len: [110, 170], w: [0.17, 0.22], cols: ['#2f5a24', '#264d1f', '#3b6a2a', '#5f7f2a'], tip: 0.9 }));
  at(CELL.mangrove, (g) => twig(g, r, { n: 26, len: [70, 105], w: [0.36, 0.44], cols: ['#3a5f2b', '#46703a', '#2e5225', '#56783a'], tip: 0.6 }));
  at(CELL.bamboo, (g) => twig(g, r, { n: 30, len: [90, 140], w: [0.11, 0.14], cols: ['#6b8f3a', '#7c9c42', '#5a7f33', '#8aa64e'], tip: 1, droop: 0.5 }));
  at(CELL.gulmohar_fl, (g) => flowers(g, r, ['#e8381f', '#d42a17', '#f2552a', '#c51f14'], 34, 26));
  at(CELL.flowers, (g) => flowers(g, r, ['#f2a81d', '#f6c42a', '#e46f1b', '#f7f0e0', '#c2185b'], 26, 14));
  at(CELL.coconut, (g) => frond(g, r, { cols: ['#4f7a2a', '#5d8a30', '#6f9636', '#3f6a24'], n: 46, len: 0.42, w: 9, droop: 0.35, rachis: '#a39a5a' }));
  at(CELL.date, (g) => frond(g, r, { cols: ['#5f7f5a', '#6c8b62', '#7c9468', '#55734f'], n: 52, len: 0.3, w: 6, droop: 0.05, rachis: '#b8a76a', spiky: true }));
  at(CELL.banana, (g) => banana(g, r));
  at(CELL.lotus_pad, (g) => lotusPad(g, r));
  at(CELL.lotus_fl, (g) => lotusFlower(g, r));
  at(CELL.hyacinth, (g) => hyacinth(g, r));
  at(CELL.reed, (g) => reeds(g, r));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  ATLAS = t;
  return t;
}

function leafShape(g, L, W) { // a leaf from (0,0) along +y to (0,-L)
  g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(W * 0.9, -L * 0.25, W * 0.7, -L * 0.75, 0, -L);
  g.bezierCurveTo(-W * 0.7, -L * 0.75, -W * 0.9, -L * 0.25, 0, 0); g.closePath();
}
function shadeLeaf(g, L, W, col, r) {
  const gr = g.createLinearGradient(-W, 0, W, 0);
  gr.addColorStop(0, shade(col, -18)); gr.addColorStop(0.5, shade(col, 10)); gr.addColorStop(1, shade(col, -10));
  g.fillStyle = gr; g.fill();
  g.strokeStyle = shade(col, 32); g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.96); g.stroke();
  g.lineWidth = 0.6; g.strokeStyle = shade(col, 18);
  for (let k = 0.12; k < 0.9; k += 0.11) { const y = -L * k; g.beginPath(); g.moveTo(0, y); g.lineTo(W * 0.55, y - L * 0.08); g.moveTo(0, y); g.lineTo(-W * 0.55, y - L * 0.08); g.stroke(); }
  if (r() < 0.25) { g.fillStyle = 'rgba(90,70,20,.25)'; g.beginPath(); g.arc((r() - 0.5) * W * 0.6, -L * r(), 2 + r() * 4, 0, 6.3); g.fill(); }
}
function shade(hex, d) {
  const n = parseInt(hex.slice(1), 16), c = (v) => Math.max(0, Math.min(255, v + d));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}
/** A twig with leaves fanned along it, stem from bottom-centre up. */
function twig(g, r, { n, len, w, cols, tip = 1, droop = 0 }) {
  const S = 512;
  g.strokeStyle = '#4a3a22'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(S / 2, S - 6); g.quadraticCurveTo(S / 2 + 20, S * 0.5, S / 2 - 6, 40); g.stroke();
  for (let i = 0; i < n; i++) {
    const t = 0.12 + (i / n) * 0.86, y = S - 6 - t * (S - 50), x = S / 2 + Math.sin(t * 3) * 10;
    const side = i % 2 ? 1 : -1, L = len[0] + r() * (len[1] - len[0]), W = L * (w[0] + r() * (w[1] - w[0]));
    g.save(); g.translate(x, y); g.rotate(side * (0.5 + r() * 0.6 + droop * t) - (t > 0.9 ? side * 0.4 : 0));
    leafShape(g, L * (t > 0.85 ? tip : 1), W); shadeLeaf(g, L, W, cols[Math.floor(r() * cols.length)], r); g.restore();
  }
}
function flowers(g, r, cols, n, size) {
  const S = 512;
  g.strokeStyle = '#4c5a22'; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(S / 2, S - 10); g.quadraticCurveTo(S / 2 + (r() - 0.5) * 200, S * 0.6, S / 2 + (r() - 0.5) * 380, 60 + r() * 260); g.stroke(); }
  for (let i = 0; i < n; i++) {
    const x = 50 + r() * (S - 100), y = 40 + r() * (S * 0.72), s = size * (0.6 + r() * 0.6), col = cols[Math.floor(r() * cols.length)];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * 6.283 + r() * 0.4;
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = p === 0 ? shade(col, 50) : col;
      g.beginPath(); g.ellipse(0, -s * 0.55, s * 0.38, s * 0.6, 0, 0, 6.283); g.fill(); g.restore();
    }
    g.fillStyle = '#f5d36a'; g.beginPath(); g.arc(x, y, s * 0.16, 0, 6.283); g.fill();
  }
}
/** A palm frond seen from above: rachis vertical through the cell, leaflets both sides. */
function frond(g, r, { cols, n, len, w, droop, rachis, spiky }) {
  const S = 512;
  for (let i = 0; i < n; i++) {
    const t = i / n, y = S - 8 - t * (S - 16), L = S * len * Math.sin(Math.PI * (0.15 + t * 0.85)) * (0.85 + r() * 0.3);
    for (const side of [-1, 1]) {
      const col = cols[Math.floor(r() * cols.length)];
      g.save(); g.translate(S / 2, y); g.rotate(side * (spiky ? 1.0 : 1.15) + (r() - 0.5) * 0.15);
      g.beginPath(); g.moveTo(-w * 0.3, 0); g.quadraticCurveTo(-w * 0.6, -L * 0.5, 0, -L); g.quadraticCurveTo(w * 0.6, -L * 0.5, w * 0.3, 0); g.closePath();
      g.fillStyle = col; g.fill(); g.strokeStyle = shade(col, 25); g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L); g.stroke();
      g.restore();
    }
  }
  g.strokeStyle = rachis; g.lineWidth = 7; g.beginPath(); g.moveTo(S / 2, S); g.lineTo(S / 2, 4); g.stroke();
}
function banana(g, r) {
  const S = 512, W = 190;
  g.save(); g.translate(S / 2, S - 4);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(W * 1.05, -S * 0.15, W * 0.95, -S * 0.85, 0, -S + 12); g.bezierCurveTo(-W * 0.95, -S * 0.85, -W * 1.05, -S * 0.15, 0, 0); g.closePath();
  const gr = g.createLinearGradient(-W, 0, W, 0); gr.addColorStop(0, '#4d7f2a'); gr.addColorStop(0.48, '#78a83a'); gr.addColorStop(0.52, '#6c9c34'); gr.addColorStop(1, '#3f6f24');
  g.fillStyle = gr; g.fill();
  g.strokeStyle = 'rgba(40,70,20,.35)'; g.lineWidth = 1;
  for (let y = -20; y > -S + 30; y -= 7) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y - 60); g.moveTo(0, y); g.lineTo(-W, y - 60); g.stroke(); }
  g.globalCompositeOperation = 'destination-out'; // wind tears
  for (let i = 0; i < 9; i++) { const y = -60 - r() * (S - 120), s = r() < 0.5 ? -1 : 1; g.beginPath(); g.moveTo(s * W * 1.1, y - 40); g.lineTo(s * 14, y - 24); g.lineTo(s * 14, y - 20); g.lineTo(s * W * 1.1, y - 34); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = 'rgba(150,120,40,.55)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 5; i++) { const y = -r() * S, s = r() < 0.5 ? -1 : 1; g.moveTo(s * W * 0.9, y); g.lineTo(s * W * 0.6, y + 20); } g.stroke(); // brown edges
  g.fillStyle = '#b9c66a'; g.fillRect(-6, -S, 12, S);
  g.restore();
}
function lotusPad(g, r) {
  const S = 512;
  for (let k = 0; k < 4; k++) {
    const cx = (k % 2) * 256 + 128, cy = Math.floor(k / 2) * 256 + 128, R = 112;
    const gr = g.createRadialGradient(cx, cy, 4, cx, cy, R); gr.addColorStop(0, '#7aa142'); gr.addColorStop(0.7, '#4f7f2c'); gr.addColorStop(1, '#3d6a24');
    g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, 0.15 + k, 6.13 + k); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(160,200,90,.45)'; g.lineWidth = 1.4;
    for (let a = 0; a < 6.28; a += 0.39) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a + k) * R * 0.95, cy + Math.sin(a + k) * R * 0.95); g.stroke(); }
  }
}
function lotusFlower(g, r) {
  const S = 512;
  g.translate(S / 2, S * 0.62);
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 7; i++) {
    const a = (i / 7 - 0.5) * (2.4 - layer * 0.6), L = 200 - layer * 40, W = 62 - layer * 8;
    g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(W, -L * 0.3, W * 0.5, -L * 0.85, 0, -L); g.bezierCurveTo(-W * 0.5, -L * 0.85, -W, -L * 0.3, 0, 0);
    const gr = g.createLinearGradient(0, 0, 0, -L); gr.addColorStop(0, '#f7e8ea'); gr.addColorStop(0.6, '#f4a7bb'); gr.addColorStop(1, '#e05683');
    g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(200,70,110,.4)'; g.stroke(); g.restore();
  }
  g.fillStyle = '#f2cf3a'; g.beginPath(); g.ellipse(0, -30, 26, 16, 0, 0, 6.283); g.fill();
}
function hyacinth(g, r) {
  const S = 512;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.283 + r() * 0.3, d = 60 + r() * 90, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d;
    g.save(); g.translate(x, y); g.rotate(a + 1.57);
    g.beginPath(); g.ellipse(0, 0, 44, 52, 0, 0, 6.283);
    const gr = g.createRadialGradient(-10, -10, 4, 0, 0, 56); gr.addColorStop(0, '#8fc15a'); gr.addColorStop(1, '#3f7a2a'); g.fillStyle = gr; g.fill(); g.restore();
  }
  for (let i = 0; i < 30; i++) { // lilac flower spike in the middle
    const x = S / 2 + (r() - 0.5) * 70, y = S / 2 + (r() - 0.5) * 70;
    g.fillStyle = r() < 0.5 ? '#b79be0' : '#9c7fd4'; g.beginPath(); g.arc(x, y, 9 + r() * 6, 0, 6.283); g.fill();
    g.fillStyle = '#f3d84a'; g.beginPath(); g.arc(x, y, 2.5, 0, 6.283); g.fill();
  }
}
function reeds(g, r) {
  const S = 512;
  for (let i = 0; i < 40; i++) {
    const x = 30 + r() * (S - 60), h = S * (0.55 + r() * 0.42), lean = (r() - 0.5) * 120;
    g.strokeStyle = r() < 0.3 ? '#9a9a4a' : r() < 0.5 ? '#6f8a3a' : '#5c7a30'; g.lineWidth = 3 + r() * 4;
    g.beginPath(); g.moveTo(x, S); g.quadraticCurveTo(x + lean * 0.3, S - h * 0.6, x + lean, S - h); g.stroke();
    if (r() < 0.25) { g.fillStyle = '#c9b48a'; g.beginPath(); g.ellipse(x + lean, S - h + 14, 5, 22, lean / 400, 0, 6.283); g.fill(); }
  }
}

/** A canvas texture of rice rows over muddy water for distant paddy (rows along v). */
export function paddyTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = mulberry(5);
  g.fillStyle = '#5e6a3a'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    for (let y = 0; y < 256; y += 3) { g.fillStyle = `rgb(${90 + r() * 40 | 0},${170 + r() * 50 | 0},${40 + r() * 30 | 0})`; g.fillRect(x + 3 + r() * 3, y, 8 + r() * 3, 3); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
/** Roughness for paddy: rows rough, the water between them glossy (sun glints). */
export function paddyRough() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#f0f0f0'; for (let x = 0; x < 64; x += 4) g.fillRect(x + 1, 0, 2.4, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
