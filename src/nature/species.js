// Procedural plant species. Each generator returns { bark: GeoB, palm: GeoB, leaf: GeoB, col }
// in local space (base at origin, y up). The forest instances these with wind and LOD.
import * as THREE from 'three';
import { GeoB } from './geo.js';
import { CELL, cellUV } from './tex.js';
import { mulberry } from '../util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const TAU = Math.PI * 2;

/** Random unit vector at `angle` from `axis`, azimuth az. */
function deviate(axis, angle, az) {
  const a = axis.clone().normalize();
  const ortho = Math.abs(a.y) < 0.9 ? new THREE.Vector3().crossVectors(a, UP).normalize() : V(1, 0, 0);
  ortho.applyAxisAngle(a, az);
  return a.applyAxisAngle(ortho, angle).normalize();
}

// ---- Generic broadleaf tree ---------------------------------------------------------
/*
 spec: { H, R, levels, children[], angle[], start[], len[], lift[], gnarl[], sections[], segs[], taper,
         leafCells[] (with weights), leafPer, leafSize, leafLevel, crown(t) -> length factor, flex,
         trunks (fused stems), roots (stilt roots), aerial (prop roots), barkTint }
*/
function broadleaf(spec, seed) {
  const r = mulberry(seed), rr = (a, b) => a + r() * (b - a);
  const bark = new GeoB(), leaf = new GeoB();
  const H = spec.H * rr(0.85, 1.15), totalH = H * (spec.heightMul || 2.2);
  const flex = spec.flex || 1;
  const sway = (y) => Math.pow(Math.max(0, y) / totalH, 1.6) * totalH * 0.022 * flex;
  const leafUV = spec.leafCells.map((c) => cellUV(CELL[c]));
  const leafPick = () => { const w = spec.leafWeights; if (!w) return leafUV[Math.floor(r() * leafUV.length)]; let x = r(), i = 0; while (i < w.length - 1 && x > w[i]) { x -= w[i]; i++; } return leafUV[i]; };
  const canopyC = V(0, H + (spec.canopyY || 0.6) * H, 0);
  const tint = spec.barkTint || [1, 1, 1];
  const roots = [];

  function branch(origin, dir, len, rad, level, wBase) {
    const nSec = spec.sections[level], pts = [];
    let p = origin.clone(), d = dir.clone();
    const lift = spec.lift[level] || 0, gn = spec.gnarl[level] || 0;
    for (let k = 0; k <= nSec; k++) {
      const t = k / nSec, rad_t = rad * (1 - t * (1 - (spec.taper ?? 0.35)));
      const wB = level === 0 ? 0 : wBase + (t * len) / (H * 0.9);
      pts.push({ p: p.clone(), r: Math.max(0.012, rad_t), w: [sway(p.y), Math.min(2.5, wB) * (spec.branchFlex || 1), 0], c: tint });
      if (k < nSec) {
        d = deviate(d, rr(0, gn), r() * TAU);
        d.y += lift; d.normalize();
        p = p.clone().addScaledVector(d, len / nSec);
      }
    }
    bark.tube(pts, spec.segs[level], level === 0 ? Math.max(1, Math.round(rad * 6)) : 1, spec.vScale || 2);
    if (level === 0 && spec.aerialFrom === 0) roots.push(pts);
    if (level === spec.aerialLevel) roots.push(pts);
    // children
    if (level < spec.levels) {
      const n = spec.children[level], s0 = spec.start[level];
      for (let i = 0; i < n; i++) {
        const t = s0 + (1 - s0) * ((i + rr(0.1, 0.9)) / n);
        const idx = Math.min(pts.length - 2, Math.floor(t * nSec)), f = t * nSec - idx;
        const o = pts[idx].p.clone().lerp(pts[idx + 1].p, f), pr = pts[idx].r * (1 - f) + pts[idx + 1].r * f;
        const pd = new THREE.Vector3().subVectors(pts[idx + 1].p, pts[idx].p).normalize();
        const az = (i * 2.39996) + rr(-0.4, 0.4);
        const cd = deviate(pd, spec.angle[level] * rr(0.75, 1.2), az);
        const cl = len * spec.len[level] * (spec.crown ? spec.crown(t, level) : 1) * rr(0.8, 1.15);
        branch(o, cd, cl, pr * (spec.radRatio || 0.6), level + 1, pts[idx].w[1] + 0.05);
      }
    }
    // leaves on the outer levels
    if (level >= spec.leafLevel) {
      const per = spec.leafPer, s0 = level === spec.levels ? 0.15 : 0.5;
      for (let i = 0; i < per; i++) {
        const t = s0 + (1 - s0) * (i + r()) / per;
        const idx = Math.min(pts.length - 2, Math.floor(t * nSec)), f = t * nSec - idx;
        const o = pts[idx].p.clone().lerp(pts[idx + 1].p, f);
        const pd = new THREE.Vector3().subVectors(pts[idx + 1].p, pts[idx].p).normalize();
        let ld = deviate(pd, rr(0.4, 1.1), r() * TAU); ld.y += spec.leafUp ?? 0.25; ld.normalize();
        const right = new THREE.Vector3().crossVectors(ld, deviate(UP, 0.8, r() * TAU)).normalize();
        const sz = spec.leafSize * rr(0.75, 1.2);
        const nrm = new THREE.Vector3().subVectors(o, canopyC).normalize().lerp(UP, 0.35).normalize();
        const g = rr(0.82, 1.08);
        leaf.card(o, ld, right, sz, sz, leafPick(), nrm, [sway(o.y), pts[idx].w[1] + 0.4, 1], [g, g, g]);
      }
    }
  }

  // trunk(s)
  const nT = spec.trunks || 1;
  for (let k = 0; k < nT; k++) {
    const a = (k / nT) * TAU + rr(-0.3, 0.3), off = nT > 1 ? spec.R * 0.55 : 0;
    const o = V(Math.cos(a) * off, spec.trunkY || 0, Math.sin(a) * off);
    const dir = V(Math.cos(a) * (nT > 1 ? 0.12 : 0) + rr(-0.08, 0.08) * (spec.lean || 1), 1, Math.sin(a) * (nT > 1 ? 0.12 : 0) + rr(-0.08, 0.08) * (spec.lean || 1)).normalize();
    branch(o, dir, H, spec.R * (nT > 1 ? 0.62 : 1) * rr(0.9, 1.1), 0, 0);
  }
  // root flare at the base
  if (!spec.roots && !spec.trunkY) {
    for (let k = 0; k < (spec.flare ?? 5); k++) {
      const a = (k / (spec.flare ?? 5)) * TAU + rr(-0.3, 0.3), L = spec.R * rr(1.8, 3);
      bark.tube([{ p: V(0, spec.R * 1.4, 0), r: spec.R * 0.45, w: [0, 0, 0], c: tint }, { p: V(Math.cos(a) * L * 0.5, spec.R * 0.35, Math.sin(a) * L * 0.5), r: spec.R * 0.32, w: [0, 0, 0], c: tint }, { p: V(Math.cos(a) * L, -0.15, Math.sin(a) * L), r: spec.R * 0.1, w: [0, 0, 0], c: tint }], 5, 1, 2);
    }
  }
  // mangrove stilt roots: arching from the lower trunk into the mud
  if (spec.roots) {
    const n = spec.roots;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + rr(-0.25, 0.25), h0 = rr(0.6, 1.0) * (spec.trunkY || 1.4), L = rr(1.2, 2.6);
      const p0 = V(0, h0, 0), p1 = V(Math.cos(a) * L * 0.45, h0 + rr(0.1, 0.5), Math.sin(a) * L * 0.45), p2 = V(Math.cos(a) * L, -0.3, Math.sin(a) * L);
      const pts = [];
      for (let i = 0; i <= 6; i++) { const t = i / 6, q = p0.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(p1, 2 * t * (1 - t)).addScaledVector(p2, t * t); pts.push({ p: q, r: spec.R * (0.5 - t * 0.25), w: [0, 0, 0], c: [0.75, 0.68, 0.6] }); }
      bark.tube(pts, 3, 1, 1.5);
    }
    // trunk down to the root knot
    bark.tube([{ p: V(0, -0.2, 0), r: spec.R * 0.7, w: [0, 0, 0], c: [0.8, 0.72, 0.62] }, { p: V(0, spec.trunkY + 0.05, 0), r: spec.R, w: [0, 0, 0], c: tint }], 6, 1, 2);
  }
  // banyan prop roots hanging from the main limbs; some reach the ground and thicken
  if (spec.aerial) {
    for (const pts of roots) {
      for (let i = 2; i < pts.length; i++) {
        if (r() > spec.aerial) continue;
        const top = pts[i].p.clone(); if (top.y < 2.5) continue;
        const reach = r() < 0.45, rad = reach ? rr(0.06, 0.22) : rr(0.015, 0.04);
        const bottom = reach ? -0.2 : top.y - rr(1.5, top.y * 0.7);
        const sw = top.clone(), rp = [];
        for (let k = 0; k <= 4; k++) { const t = k / 4, y = top.y + (bottom - top.y) * t; rp.push({ p: V(sw.x + rr(-0.05, 0.05), y, sw.z + rr(-0.05, 0.05)), r: rad * (reach ? 1 + t * 0.6 : 1 - t * 0.5), w: [sway(top.y) * (reach ? 0.15 : 1), reach ? 0 : 0.8 * t, reach ? 0 : 0.3 * t], c: [0.82, 0.74, 0.62] }); }
        bark.tube(rp, reach ? 6 : 3, 1, 2);
      }
    }
  }
  return { bark, leaf, H: totalH };
}

// ---- Palms ---------------------------------------------------------------------------
function palm(kind, seed) {
  const r = mulberry(seed), rr = (a, b) => a + r() * (b - a);
  const palmB = new GeoB(), leaf = new GeoB(), bark = new GeoB();
  const coco = kind === 'coconut';
  const H = coco ? rr(8, 13) : rr(4.5, 7.5), R0 = coco ? 0.24 : 0.34;
  const lean = coco ? rr(0.08, 0.3) : rr(0, 0.06), la = r() * TAU;
  const sway = (y) => Math.pow(Math.max(0, y) / H, 1.5) * H * (coco ? 0.035 : 0.02);
  const pts = []; const n = 12;
  for (let k = 0; k <= n; k++) {
    const t = k / n, bend = lean * H * (t * t * 0.6 + t * 0.4);
    const rad = coco ? R0 * (k === 0 ? 1.5 : 1 - t * 0.35) : R0 * (k === 0 ? 1.3 : 1 - t * 0.12);
    pts.push({ p: V(Math.cos(la) * bend, t * H, Math.sin(la) * bend), r: rad, w: [sway(t * H), 0, 0], c: coco ? [0.95, 0.9, 0.82] : [0.8, 0.68, 0.52] });
  }
  palmB.tube(pts, 9, coco ? 2 : 3, coco ? 1.2 : 0.7);
  const top = pts[n].p.clone();
  // crown knob
  bark.lathe(top.x, top.y - 0.6, top.z, [[R0 * 0.8, 0], [R0 * 1.3, 0.35], [R0 * 1.1, 0.8], [0.05, 1.0]], 8, coco ? [0.55, 0.5, 0.3] : [0.6, 0.48, 0.3], 1, 1, 1, [sway(H), 0, 0]);
  // fruit
  const nf = coco ? 4 + Math.floor(r() * 6) : 3 + Math.floor(r() * 3);
  for (let i = 0; i < nf; i++) {
    const a = r() * TAU, d = R0 * 1.4;
    if (coco) bark.lathe(top.x + Math.cos(a) * d, top.y - 0.9 + rr(-0.1, 0.2), top.z + Math.sin(a) * d, [[0.02, 0], [0.16, 0.08], [0.17, 0.2], [0.1, 0.3], [0.01, 0.33]], 6, r() < 0.6 ? [0.45, 0.55, 0.2] : [0.55, 0.4, 0.2], 1, 1, 1, [sway(H), 0, 0]);
    else bark.lathe(top.x + Math.cos(a) * d, top.y - 1.4, top.z + Math.sin(a) * d, [[0.05, 0], [0.3, 0.3], [0.32, 0.6], [0.05, 0.9]], 6, [0.95, 0.5, 0.15], 1, 1, 1, [sway(H), 0, 0]);
  }
  // fronds
  const nFr = coco ? 16 + Math.floor(r() * 6) : 22 + Math.floor(r() * 8);
  const uv = cellUV(coco ? CELL.coconut : CELL.date);
  for (let i = 0; i < nFr; i++) {
    const az = i * 2.39996 + rr(-0.2, 0.2), tier = i / nFr;
    const elev = coco ? rr(-0.5, 0.75) - tier * 0.3 : rr(0.1, 1.1) - tier * 0.5; // angle above horizontal at the base
    const L = (coco ? rr(4.0, 5.2) : rr(2.6, 3.6)) * (tier > 0.8 ? 0.7 : 1);
    const dirH = V(Math.cos(az), 0, Math.sin(az)), side = V(-Math.sin(az), 0, Math.cos(az));
    const spine = []; const ns = 8;
    let p = top.clone().add(V(0, -0.15 - tier * 0.2, 0)), ang = elev;
    for (let k = 0; k <= ns; k++) {
      const t = k / ns;
      const w = (coco ? 0.75 : 0.55) * Math.sin(Math.PI * Math.min(1, 0.12 + t)) * (0.85 + 0.15 * (1 - t));
      const tw = side.clone().applyAxisAngle(dirH, (coco ? 0.5 : 0.25) * t * (i % 2 ? 1 : -1));
      spine.push({ p: p.clone(), side: tw, w: Math.max(0.04, w), wind: [sway(H), 0.6 + t * 1.6, 0.35 + t * 0.8] });
      ang -= (coco ? 0.21 : 0.08) * (0.4 + t);
      p.addScaledVector(dirH, Math.cos(ang) * L / ns).add(V(0, Math.sin(ang) * L / ns, 0));
    }
    const g = rr(0.85, 1.05);
    leaf.ribbon(spine, uv, coco ? 0.35 : 0.2, [g, g, g * 0.95]);
  }
  return { bark, palm: palmB, leaf, H: H + 2 };
}

function banana(seed) {
  const r = mulberry(seed), rr = (a, b) => a + r() * (b - a);
  const bark = new GeoB(), leaf = new GeoB();
  const H = rr(1.8, 2.8), stems = 1 + Math.floor(r() * 3);
  const sway = (y) => Math.pow(Math.max(0, y) / (H + 1.5), 1.4) * 0.12;
  const uv = cellUV(CELL.banana);
  for (let s = 0; s < stems; s++) {
    const a = r() * TAU, d = s ? rr(0.4, 0.9) : 0, h = s ? H * rr(0.5, 0.85) : H;
    const bx = Math.cos(a) * d, bz = Math.sin(a) * d;
    bark.tube([{ p: V(bx, -0.1, bz), r: 0.16, w: [0, 0, 0], c: [0.55, 0.62, 0.3] }, { p: V(bx, h * 0.5, bz), r: 0.13, w: [sway(h * 0.5), 0, 0], c: [0.5, 0.62, 0.28] }, { p: V(bx, h, bz), r: 0.1, w: [sway(h), 0, 0], c: [0.48, 0.6, 0.3] }], 7, 1, 1);
    const nl = 6 + Math.floor(r() * 4);
    for (let i = 0; i < nl; i++) {
      const az = i * 2.39996 + rr(-0.3, 0.3), dirH = V(Math.cos(az), 0, Math.sin(az)), side = V(-Math.sin(az), 0, Math.cos(az));
      const L = rr(1.6, 2.4) * (h / H), spine = [];
      let p = V(bx, h - rr(0, 0.25), bz), ang = rr(0.9, 1.35) - (i / nl) * 0.5;
      const pet = 0.35; p.addScaledVector(dirH, Math.cos(ang) * pet).add(V(0, Math.sin(ang) * pet, 0));
      for (let k = 0; k <= 7; k++) {
        const t = k / 7;
        spine.push({ p: p.clone(), side, w: 0.32 * Math.sin(Math.PI * (0.06 + t * 0.9)) + 0.02, wind: [sway(p.y), 0.5 + t, 0.4 + t * 1.2] });
        ang -= 0.2 + t * 0.12; p.addScaledVector(dirH, Math.cos(ang) * L / 7).add(V(0, Math.sin(ang) * L / 7, 0));
      }
      const yel = i === nl - 1 && r() < 0.5 ? [1.1, 0.95, 0.55] : [1, 1, 1];
      leaf.ribbon(spine, uv, 0.12, yel);
    }
    if (!s && r() < 0.6) { // a hanging bunch
      bark.lathe(bx + 0.3, h - 0.9, bz, [[0.04, 0], [0.22, 0.15], [0.26, 0.45], [0.16, 0.7], [0.03, 0.8]], 7, [0.42, 0.58, 0.2], 1);
      bark.lathe(bx + 0.32, h - 1.25, bz, [[0.01, 0], [0.09, 0.1], [0.08, 0.3], [0.02, 0.35]], 6, [0.45, 0.12, 0.2], 1);
    }
  }
  return { bark, leaf, H: H + 1.5 };
}

function bamboo(seed) {
  const r = mulberry(seed), rr = (a, b) => a + r() * (b - a);
  const bark = new GeoB(), leaf = new GeoB();
  const n = 14 + Math.floor(r() * 12), Hmax = rr(9, 14);
  const uv = cellUV(CELL.bamboo);
  const sway = (y) => Math.pow(Math.max(0, y) / Hmax, 1.4) * Hmax * 0.05;
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = rr(0, 0.9), H = Hmax * rr(0.55, 1), out = rr(0.1, 0.45) * (0.4 + d);
    const dirH = V(Math.cos(a), 0, Math.sin(a)), pts = [];
    const segs = 10, rad = rr(0.035, 0.06), col = r() < 0.2 ? [0.9, 0.85, 0.45] : [0.55, 0.72, 0.32];
    for (let k = 0; k <= segs; k++) {
      const t = k / segs, bend = out * H * t * t;
      const p = V(Math.cos(a) * d, 0, Math.sin(a) * d).addScaledVector(dirH, bend).add(V(0, t * H * (1 - 0.15 * t * out), 0));
      pts.push({ p, r: rad * (1 - t * 0.6), w: [sway(p.y), t * 1.2, 0], c: col });
    }
    bark.tube(pts, 5, 1, 0.5);
    for (let k = 4; k < segs; k++) {
      for (let j = 0; j < 3; j++) {
        const o = pts[k].p, ld = deviate(V(dirH.x, 0.3, dirH.z), rr(0.3, 1.3), r() * TAU);
        const right = new THREE.Vector3().crossVectors(ld, UP).normalize(), sz = rr(0.9, 1.5);
        leaf.card(o, ld, right, sz, sz, uv, V(dirH.x, 1, dirH.z).normalize(), [sway(o.y), k / segs * 1.4, 1]);
      }
    }
  }
  return { bark, leaf, H: Hmax };
}

// ---- Species table -------------------------------------------------------------------
// col: trunk collision radius (m) or 0. variants: how many distinct shapes to generate.
const round = (t) => 0.55 + Math.sin(Math.PI * Math.min(1, t * 1.1)) * 0.6;
export const SPECIES = {
  banyan: {
    variants: 2, col: 1.6, tint: [0.8, 0.95, 0.8],
    gen: (s) => broadleaf({ H: 4.2, R: 1.5, trunks: 3, levels: 3, children: [9, 5, 4], angle: [1.3, 0.6, 0.6], start: [0.55, 0.15, 0.2], len: [2.9, 0.5, 0.45], lift: [0, 0.035, 0.12, 0.12], gnarl: [0.06, 0.1, 0.2, 0.3], sections: [4, 6, 3, 2], segs: [12, 6, 4, 3], radRatio: 0.42, taper: 0.45, leafCells: ['mangrove', 'mango'], leafWeights: [0.65, 0.35], leafPer: 9, leafSize: 2.3, leafLevel: 2, leafUp: 0.45, aerial: 0.8, aerialLevel: 1, heightMul: 2.2, canopyY: 0.6, flex: 0.4, flare: 9, crown: (t, l) => (l === 0 ? 0.75 + 0.5 * t : 1) }, s),
  },
  peepal: {
    variants: 2, col: 0.8,
    gen: (s) => broadleaf({ H: 6, R: 0.7, trunks: 1, levels: 3, children: [7, 5, 4], angle: [0.85, 0.75, 0.7], start: [0.45, 0.2, 0.2], len: [1.0, 0.6, 0.5], lift: [0, 0.07, 0.05, 0.05], gnarl: [0.12, 0.2, 0.25, 0.3], sections: [6, 4, 3, 2], segs: [9, 6, 4, 3], leafCells: ['peepal'], leafPer: 8, leafSize: 1.9, leafLevel: 2, heightMul: 2.5, branchFlex: 1.3, crown: round }, s),
  },
  mango: {
    variants: 3, col: 0.5,
    gen: (s) => broadleaf({ H: 2.6, R: 0.42, levels: 3, children: [6, 5, 4], angle: [0.9, 0.8, 0.7], start: [0.55, 0.2, 0.2], len: [1.6, 0.6, 0.55], lift: [0, 0.05, 0.02, 0.02], gnarl: [0.1, 0.2, 0.25, 0.3], sections: [4, 4, 3, 2], segs: [8, 5, 4, 3], leafCells: ['mango'], leafPer: 8, leafSize: 1.6, leafLevel: 2, heightMul: 3.2, canopyY: 1.3, crown: round, flex: 0.8 }, s),
  },
  neem: {
    variants: 3, col: 0.4,
    gen: (s) => broadleaf({ H: 4, R: 0.34, levels: 3, children: [6, 4, 4], angle: [0.7, 0.7, 0.6], start: [0.5, 0.2, 0.2], len: [1.0, 0.6, 0.55], lift: [0, 0.08, 0.04, 0.0], gnarl: [0.12, 0.25, 0.3, 0.3], sections: [5, 4, 3, 2], segs: [7, 5, 3, 3], leafCells: ['neem'], leafPer: 8, leafSize: 1.5, leafLevel: 2, heightMul: 2.3, crown: round, branchFlex: 1.2 }, s),
  },
  gulmohar: {
    variants: 2, col: 0.4,
    gen: (s) => broadleaf({ H: 3.2, R: 0.38, levels: 3, children: [6, 4, 4], angle: [1.05, 0.8, 0.6], start: [0.6, 0.2, 0.2], len: [1.5, 0.6, 0.5], lift: [0, 0.03, 0.02, 0.0], gnarl: [0.1, 0.2, 0.25, 0.3], sections: [4, 4, 3, 2], segs: [7, 5, 3, 3], leafCells: ['gulmohar_lf', 'gulmohar_fl'], leafWeights: [0.45, 0.55], leafPer: 8, leafSize: 1.5, leafLevel: 2, heightMul: 2.2, leafUp: 0.6, crown: (t) => 0.7 + t * 0.5 }, s),
  },
  mangrove: {
    variants: 4, col: 0.6, tint: [0.9, 1, 0.9],
    gen: (s) => broadleaf({ H: 3, R: 0.2, trunkY: 1.3, roots: 8, levels: 3, children: [5, 4, 3], angle: [0.75, 0.75, 0.7], start: [0.35, 0.2, 0.2], len: [1.1, 0.6, 0.55], lift: [0, 0.06, 0.04, 0.02], gnarl: [0.18, 0.25, 0.3, 0.3], sections: [4, 3, 3, 2], segs: [6, 4, 3, 3], leafCells: ['mangrove', 'oak'], leafWeights: [0.8, 0.2], leafPer: 7, leafSize: 1.5, leafLevel: 2, heightMul: 2.3, crown: round, barkTint: [0.78, 0.72, 0.66] }, s),
  },
  bush: {
    variants: 3, col: 0,
    gen: (s) => broadleaf({ H: 0.4, R: 0.07, levels: 2, children: [7, 4], angle: [0.9, 0.7], start: [0.3, 0.2], len: [3.2, 0.6], lift: [0.04, 0.02, 0.0], gnarl: [0.2, 0.3, 0.3], sections: [2, 3, 3], segs: [4, 3, 3], leafCells: ['mango', 'mangrove', 'neem', 'oak'], leafPer: 6, leafSize: 1.0, leafLevel: 1, heightMul: 3, canopyY: 1.5, flare: 0, flex: 0.3 }, s),
  },
  coconut: { variants: 4, col: 0.3, palm: true, gen: (s) => palm('coconut', s) },
  date: { variants: 3, col: 0.35, palm: true, gen: (s) => palm('date', s) },
  banana: { variants: 3, col: 0.2, gen: (s) => banana(s) },
  bamboo: { variants: 2, col: 0.9, gen: (s) => bamboo(s) },
};
export const SPECIES_NAMES = Object.keys(SPECIES);
