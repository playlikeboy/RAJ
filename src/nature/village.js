// Gopalpur, a Bengal village: mud-and-thatch huts with curved roofs, a pond with a brick
// ghat, the banyan on its platform in the square, haystacks, cattle and goats, the
// zamindar's two-storey house round a courtyard, paddy all around.
import * as THREE from 'three';
import { GeoB } from './geo.js';
import { pbr, paddyTexture, paddyRough, ATLAS, CELL, cellUV } from './tex.js';
import { heightAt } from './terrain.js';
import { VZ, SQ, PONDS, ZAMINDAR, FIELDS, LANES, VTRACK, TRACK_X, WATER_V, PADDY_Y, polyDist, inRect, nearRoad } from './plan.js';
import { Quadruped } from './fauna.js';
import { windify } from './wind.js';
import { addCol } from '../world.js';
import { mulberry } from '../util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const VILLAGE_PLACES = {};
export const villageAnimals = [];

export function buildVillage(scene, forest) {
  const r = mulberry(1940), rr = (a, b) => a + r() * (b - a);
  const G = { mud: new GeoB(), thatch: new GeoB(), brick: new GeoB(), plaster: new GeoB(), wood: new GeoB(), dark: new GeoB(), white: new GeoB(), hay: new GeoB() };
  const huts = [];
  const blocked = (x, z, m) => {
    if (nearRoad(x, z, m)) return true;
    for (const L of LANES) if (polyDist(L, x, z).d < 3 + m) return true;
    for (const p of PONDS) if (Math.hypot((x - p.x) / (p.rx + m + 4), (z - p.z) / (p.rz + m + 4)) < 1) return true;
    if (inRect([ZAMINDAR.x - ZAMINDAR.w / 2, ZAMINDAR.z - ZAMINDAR.d / 2, ZAMINDAR.x + ZAMINDAR.w / 2, ZAMINDAR.z + ZAMINDAR.d / 2], x, z, m + 8)) return true;
    if (Math.hypot(x - SQ.x, z - SQ.z) < 22 + m) return true;
    for (const f of FIELDS) if (inRect(f, x, z, m)) return true;
    for (const h of huts) if (Math.hypot(h.x - x, h.z - z) < h.rad + m + 3) return true;
    return !inRect(VZ, x, z, -20);
  };

  // ---- huts ----
  const hut = (x, z, ry, w, d, kind) => {
    const y0 = heightAt(x, z), plinth = 0.45, wh = 2.3;
    const c = Math.cos(ry), s = Math.sin(ry), P = (lx, ly, lz) => V(x + lx * c + lz * s, y0 + ly, z - lx * s + lz * c);
    // plinth and walls (mud plaster, darker skirting)
    G.mud.box(x, y0 - 0.3, z, w + 1.6, plinth + 0.3, d + 1.6, ry, 2, [0.85, 0.75, 0.65]);
    G.mud.box(x, y0 + plinth, z, w, wh, d, ry, 2, [1.0, 0.95, 0.88]);
    G.mud.box(x, y0 + plinth, z, w + 0.04, 0.35, d + 0.04, ry, 2, [0.55, 0.42, 0.32], 15);
    // door and a small window on the front (+z local)
    G.dark.quad(P(-0.45, plinth, d / 2 + 0.03), P(0.45, plinth, d / 2 + 0.03), P(0.45, plinth + 1.75, d / 2 + 0.03), P(-0.45, plinth + 1.75, d / 2 + 0.03));
    { const p = P(-0.75, 0, d / 2 + 0.3); G.wood.box(p.x, y0 + plinth, p.z, 0.5, 1.75, 0.05, ry + 1.1, 1); }
    G.dark.quad(P(w / 2 - 1.3, plinth + 1.0, d / 2 + 0.03), P(w / 2 - 0.6, plinth + 1.0, d / 2 + 0.03), P(w / 2 - 0.6, plinth + 1.55, d / 2 + 0.03), P(w / 2 - 1.3, plinth + 1.55, d / 2 + 0.03));
    // veranda posts (bamboo) under the front eave
    for (const lx of [-w / 2 - 0.2, 0, w / 2 + 0.2]) { const p = P(lx === 0 ? 1.1 : lx, 0, d / 2 + 1.2); G.wood.box(p.x, y0 + plinth, p.z, 0.12, wh - 0.2, 0.12, ry, 1, [0.8, 0.7, 0.5]); }
    // curved thatch roof: do-chala (two slopes) or char-chala (four)
    const top = y0 + plinth + wh, ridgeH = kind ? 1.9 : 2.2, ow = w / 2 + 1.0, od = d / 2 + 1.5, nU = 10, nV = 5;
    const roofPt = (u, v, side) => { // u -1..1 along the ridge, v 0 ridge .. 1 eave; Bengal roofs curve down at the ends
      const y = ridgeH * (1 - v) + ridgeH * 0.14 * Math.sin(Math.PI * v) - 0.32 * u * u * v - 0.4 * u * u * (1 - v);
      return P(u * ow, plinth + wh + y, side * (od * v + 0.05));
    };
    for (const side of [-1, 1]) {
      const base = G.thatch.count;
      for (let j = 0; j <= nV; j++) for (let i = 0; i <= nU; i++) {
        const u = -1 + (2 * i) / nU, v = j / nV, p = roofPt(u, v, side);
        G.thatch.vert(p, V(0, 1, 0), (u * ow) / 1.5, (v * od) / 1.5, undefined, [1, 1, 1]);
      }
      for (let j = 0; j < nV; j++) for (let i = 0; i < nU; i++) {
        const a = base + j * (nU + 1) + i, b = a + nU + 1;
        if (side > 0) G.thatch.quadIdx(a, b, b + 1, a + 1); else G.thatch.quadIdx(a, a + 1, b + 1, b);
      }
      // eave thickness
      const e0 = G.thatch.count;
      for (let i = 0; i <= nU; i++) { const u = -1 + (2 * i) / nU, p = roofPt(u, 1, side); G.thatch.vert(p, V(0, 0, side), u * ow / 1.5, 0, undefined, [0.8, 0.75, 0.7]); G.thatch.vert(V(p.x, p.y - 0.28, p.z), V(0, 0, side), u * ow / 1.5, 0.2, undefined, [0.8, 0.75, 0.7]); }
      for (let i = 0; i < nU; i++) { const a = e0 + i * 2; if (side > 0) G.thatch.quadIdx(a, a + 2, a + 3, a + 1); else G.thatch.quadIdx(a, a + 1, a + 3, a + 2); }
    }
    // gable ends (do-chala) filled with mud, char-chala ends with thatch
    for (const end of [-1, 1]) {
      const a = roofPt(end, 1, -1), b = roofPt(end, 1, 1), t = roofPt(end, 0, 1);
      const q = G.mud.count; G.mud.vert(a, V(end, 0, 0), 0, 0, undefined, [0.85, 0.75, 0.62]); G.mud.vert(b, V(end, 0, 0), 1, 0, undefined, [0.85, 0.75, 0.62]); G.mud.vert(t, V(end, 0, 0), 0.5, 1, undefined, [0.85, 0.75, 0.62]);
      if (end > 0) G.mud.tri(q, q + 2, q + 1); else G.mud.tri(q, q + 1, q + 2);
    }
    addCol(x - (Math.abs(c) * w + Math.abs(s) * d) / 2, z - (Math.abs(s) * w + Math.abs(c) * d) / 2, x + (Math.abs(c) * w + Math.abs(s) * d) / 2, z + (Math.abs(s) * w + Math.abs(c) * d) / 2, 4.5);
    huts.push({ x, z, rad: Math.max(w, d) / 2 + 1.5, ry });
  };

  const haystack = (x, z) => {
    const y0 = heightAt(x, z), R = rr(1.4, 2.0), H = rr(2.6, 3.6);
    G.hay.lathe(x, y0, z, [[R * 0.8, 0], [R, H * 0.15], [R * 1.05, H * 0.45], [R * 0.8, H * 0.75], [R * 0.35, H * 0.93], [0.05, H]], 12, [1, 0.95, 0.75], 1.2);
    G.wood.box(x, y0 + H - 0.1, z, 0.07, 0.6, 0.07, 0, 1);
    addCol(x - R * 0.9, z - R * 0.9, x + R * 0.9, z + R * 0.9, H);
  };

  // huts round the square, along lanes and west of the track
  let tries = 0;
  const want = 34;
  while (huts.length < want && tries++ < 3000) {
    const a = r() * 6.283, d = rr(28, 210), x = SQ.x + Math.sin(a) * d * 0.9, z = SQ.z + Math.cos(a) * d * 1.3;
    if (blocked(x, z, 4)) continue;
    // face the nearest lane or the square
    let best = null, bd = 1e9; for (const L of LANES) { const q = polyDist(L, x, z); if (q.d < bd) { bd = q.d; best = L; } }
    const fy = bd < 40 ? 0 : 1, face = Math.atan2(SQ.x - x, SQ.z - z);
    hut(x, z, face + (fy ? 0 : rr(-0.3, 0.3)), rr(4.6, 6.4), rr(3.6, 4.4), r() < 0.35 ? 1 : 0);
    const hx = huts[huts.length - 1];
    // a haystack, banana plants and a coconut palm in the yard
    for (let k = 0; k < 3; k++) {
      const a2 = r() * 6.283, d2 = rr(6, 11), px = x + Math.sin(a2) * d2, pz = z + Math.cos(a2) * d2;
      if (blocked(px, pz, 0) && !inRect(VZ, px, pz, -20)) continue;
      if (k === 0 && r() < 0.6) { if (!huts.some((h) => h !== hx && Math.hypot(h.x - px, h.z - pz) < h.rad + 2.5) && !nearRoad(px, pz, 3)) haystack(px, pz); }
      else if (!nearRoad(px, pz, 2) && !huts.some((h) => Math.hypot(h.x - px, h.z - pz) < h.rad)) forest.add(k === 1 ? 'banana' : r() < 0.6 ? 'coconut' : 'bamboo', px, pz, { y: heightAt(px, pz) - 0.05 });
    }
  }

  // ---- the square: banyan on a brick platform, a tulsi mancha, a well ----
  {
    const y0 = heightAt(SQ.x, SQ.z);
    G.brick.lathe(SQ.x, y0 - 0.3, SQ.z, [[6.2, 0], [6.2, 0.95], [5.9, 0.95], [0.1, 0.95]], 28, [1, 0.92, 0.85], 1.5);
    forest.add('banyan', SQ.x, SQ.z, { y: y0 + 0.6, s: 1.15, col: false });
    addCol(SQ.x - 4.6, SQ.z - 4.6, SQ.x + 4.6, SQ.z + 4.6, 0.9);
    const wx = SQ.x - 14, wz = SQ.z + 10, wy = heightAt(wx, wz); // well
    G.brick.lathe(wx, wy - 0.2, wz, [[1.2, 0], [1.2, 1.0], [0.95, 1.0], [0.95, 0.3]], 16, [0.95, 0.85, 0.8], 1.2);
    G.dark.lathe(wx, wy + 0.4, wz, [[0.94, 0], [0.01, 0]], 12);
    for (const s of [-1, 1]) G.wood.box(wx + s * 1.05, wy + 0.8, wz, 0.12, 1.5, 0.12, 0, 1);
    G.wood.box(wx, wy + 2.25, wz, 2.3, 0.1, 0.1, 0, 1);
    addCol(wx - 1.2, wz - 1.2, wx + 1.2, wz + 1.2, 1);
    const tx = SQ.x + 12, tz = SQ.z - 8, ty = heightAt(tx, tz); // tulsi mancha
    G.plaster.box(tx, ty, tz, 0.9, 1.1, 0.9, 0.3, 1, [1, 0.95, 0.9]);
    forest.add('bush', tx, tz, { y: ty + 1.1, s: 0.35, col: false });
    VILLAGE_PLACES.village_square = { x: SQ.x - 9, z: SQ.z, heading: Math.PI / 2 };
  }

  // ---- ponds: ghat, lotus, hyacinth, reeds ----
  const pads = new GeoB(), reeds = new GeoB();
  for (const p of PONDS) {
    if (p.ghat) {
      const gx = p.x - p.rx - 1, gz = p.z, top = heightAt(gx - 6, gz) + 0.1, n = 9, sd = 0.75;
      for (let k = 0; k < n; k++) { // steps going east into the water
        const y = top - (k + 1) * ((top - WATER_V + 1.1) / n), x = gx - 5 + k * sd;
        G.brick.box(x + sd / 2, y - 0.6, gz, sd, 0.6 + 0.02, 9, 0, 1.2, [1, 0.95, 0.9]);
      }
      G.brick.box(gx - 6.2, top - 1.2, gz, 2.4, 1.2, 12, 0, 1.2, [0.95, 0.88, 0.82]);
      for (const s of [-1, 1]) {
        G.brick.box(gx - 1.5, WATER_V - 1.5, gz + s * 5.2, 9.5, top - WATER_V + 1.9, 1.2, 0, 1.2, [0.92, 0.85, 0.8]);
        G.plaster.box(gx - 6.2, top, gz + s * 5.2, 1.2, 1.6, 1.2, 0, 1, [1, 0.97, 0.92]);
        G.plaster.lathe(gx - 6.2, top + 1.6, gz + s * 5.2, [[0.6, 0], [0.4, 0.3], [0.05, 0.6]], 8, [1, 0.97, 0.92], 1);
      }
      VILLAGE_PLACES.village_pond = { x: gx - 7.5, z: gz, heading: Math.PI / 2 };
    }
    // lotus pads and flowers, or water hyacinth mats
    const n = p.lotus ? 90 : 70, uvP = cellUV(CELL.lotus_pad), uvF = cellUV(CELL.lotus_fl), uvH = cellUV(CELL.hyacinth);
    for (let k = 0; k < n; k++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 0.85, x = p.x + Math.cos(a) * d * p.rx, z = p.z + Math.sin(a) * d * p.rz;
      if (p.ghat && x < p.x - p.rx * 0.5 && Math.abs(z - p.z) < 6) continue;
      if (p.lotus) {
        const q = Math.floor(r() * 4), s = rr(0.35, 0.7), u0 = uvP[0] + (q % 2) * (uvP[2] - uvP[0]) / 2, v0 = uvP[1] + (1 - Math.floor(q / 2)) * (uvP[3] - uvP[1]) / 2;
        const uv = [u0, v0, u0 + (uvP[2] - uvP[0]) / 2, v0 + (uvP[3] - uvP[1]) / 2], ry = r() * 6.283;
        pads.card(V(x - Math.cos(ry) * s, WATER_V + 0.07, z - Math.sin(ry) * s), V(Math.cos(ry), 0, Math.sin(ry)), V(-Math.sin(ry), 0, Math.cos(ry)), s * 2, s * 2, uv, V(0, 1, 0), [0, 0.05, 0.05]);
        if (r() < 0.22) { // a flower on a stalk
          const fy = WATER_V + rr(0.15, 0.5), fs = rr(0.35, 0.5);
          for (let j = 0; j < 2; j++) { const a2 = j * 1.5708; pads.card(V(x - Math.cos(a2) * 0, fy, z), V(0, 1, 0), V(Math.cos(a2), 0, Math.sin(a2)), fs, fs, uvF, V(0, 1, 0), [0, 0.2, 0.3]); }
        }
      } else {
        const s = rr(0.6, 1.1), ry = r() * 6.283;
        pads.card(V(x - Math.cos(ry) * s, WATER_V + 0.12, z - Math.sin(ry) * s), V(Math.cos(ry), 0.05, Math.sin(ry)), V(-Math.sin(ry), 0, Math.cos(ry)), s * 2, s * 2, uvH, V(0, 1, 0), [0, 0.05, 0.1]);
      }
    }
    // reeds round the far bank
    for (let k = 0; k < 26; k++) {
      const a = r() * 6.283; if (p.ghat && Math.cos(a) < -0.6) continue;
      const x = p.x + Math.cos(a) * p.rx * rr(0.95, 1.1), z = p.z + Math.sin(a) * p.rz * rr(0.95, 1.1), s = rr(1.2, 2.0), uv = cellUV(CELL.reed);
      for (let j = 0; j < 2; j++) { const a2 = r() * 3.14; reeds.card(V(x, WATER_V - 0.1, z), V(0, 1, 0), V(Math.cos(a2), 0, Math.sin(a2)), s, s, uv, V(0, 1, 0), [0, 0.6, 0.4]); }
    }
    // palms and bananas lean over the water
    for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283 + rr(-0.3, 0.3), x = p.x + Math.cos(a) * (p.rx + rr(4, 7)), z = p.z + Math.sin(a) * (p.rz + rr(4, 7)); if (!blocked(x, z, -2) || inRect(VZ, x, z, -20)) if (!nearRoad(x, z, 2) && !(p.ghat && Math.cos(a) < -0.7)) forest.add(k % 3 ? 'coconut' : 'banana', x, z, { y: heightAt(x, z) - 0.05 }); }
  }

  // ---- the zamindar's house ----
  zamindarHouse(G, rr);

  // ---- paddy fields (far look: textured water and rows; the grass system adds near plants) ----
  {
    const g = new GeoB();
    for (const f of FIELDS) {
      const [x0, z0, x1, z1] = f;
      g.quad(V(x0, PADDY_Y, z1), V(x1, PADDY_Y, z1), V(x1, PADDY_Y, z0), V(x0, PADDY_Y, z0), 1, [1, 1, 1], [x0 / 4.8, z1 / 4.8, x1 / 4.8, z0 / 4.8]);
    }
    const m = new THREE.MeshStandardMaterial({ map: paddyTexture(), roughnessMap: paddyRough(), roughness: 1, metalness: 0, color: 0xc8e0a0 });
    const mesh = new THREE.Mesh(g.build(), m); mesh.receiveShadow = true; mesh.name = 'nature:paddy-fields'; scene.add(mesh);
    // date palms and the odd coconut on the bunds
    for (let k = 0; k < 70; k++) {
      const f = FIELDS[Math.floor(r() * FIELDS.length)], side = Math.floor(r() * 4), t = r();
      const x = side < 2 ? f[0] + (f[2] - f[0]) * t : side === 2 ? f[0] - 0.8 : f[2] + 0.8, z = side >= 2 ? f[1] + (f[3] - f[1]) * t : side === 0 ? f[1] - 0.8 : f[3] + 0.8;
      if (nearRoad(x, z, 3)) continue;
      forest.add(r() < 0.65 ? 'date' : 'coconut', x, z, { y: 0.25, col: true });
    }
  }

  // ---- groves, bamboo, mango orchard, neem and peepal near the square, gulmohar at the gate ----
  const plantIf = (sp, x, z, m = 0) => { if (!blocked(x, z, m) || (sp === 'bamboo' && !nearRoad(x, z, 3) && !FIELDS.some((f) => inRect(f, x, z, 3)))) { forest.add(sp, x, z, { y: heightAt(x, z) - 0.05 }); return true; } return false; };
  for (let k = 0; k < 260; k++) {
    const x = rr(VZ[0] + 20, VZ[2] - 10), z = rr(VZ[1] + 20, VZ[3] - 20);
    const dq = Math.hypot(x - SQ.x, z - SQ.z);
    const sp = dq < 70 ? (r() < 0.5 ? 'neem' : r() < 0.5 ? 'mango' : 'peepal') : r() < 0.3 ? 'mango' : r() < 0.4 ? 'coconut' : r() < 0.5 ? 'bamboo' : r() < 0.5 ? 'banana' : r() < 0.5 ? 'neem' : 'bush';
    plantIf(sp, x, z, sp === 'bush' ? 0 : 3);
  }
  forest.add('peepal', SQ.x + 26, SQ.z + 24, { y: heightAt(SQ.x + 26, SQ.z + 24) });
  for (const s of [-1, 1]) { const x = ZAMINDAR.x - ZAMINDAR.w / 2 - 6, z = ZAMINDAR.z + s * 9; forest.add('gulmohar', x, z, { y: heightAt(x, z), s: 1.1 }); }
  // trees lining the village track
  plantAlong(forest, VTRACK.pts, 26, ['neem', 'coconut', 'mango', 'date'], 6, (x, z) => !FIELDS.some((f) => inRect(f, x, z, 0.5)) && !blocked(x, z, -6), heightAt);

  // ---- cows and goats ----
  for (let k = 0; k < 7; k++) {
    const h = huts[Math.floor(r() * huts.length)]; if (!h) break;
    const a = r() * 6.283, x = h.x + Math.sin(a) * (h.rad + 4), z = h.z + Math.cos(a) * (h.rad + 4);
    if (nearRoad(x, z, 2)) continue;
    const cow = new Quadruped('cow', x, z, { heightAt, roam: 10, heading: r() * 6.28, colour: r() < 0.3 ? [0.6, 0.45, 0.32] : r() < 0.5 ? [0.72, 0.72, 0.7] : [0.92, 0.9, 0.85], colour2: [0.6, 0.58, 0.55] });
    villageAnimals.push(cow); scene.add(cow.obj);
  }
  for (let k = 0; k < 9; k++) {
    const h = huts[Math.floor(r() * huts.length)]; if (!h) break;
    const a = r() * 6.283, x = h.x + Math.sin(a) * (h.rad + 3), z = h.z + Math.cos(a) * (h.rad + 3);
    const goat = new Quadruped('goat', x, z, { heightAt, roam: 8, heading: r() * 6.28, colour: r() < 0.5 ? [0.12, 0.1, 0.09] : [0.45, 0.3, 0.2], colour2: [0.92, 0.9, 0.86] });
    villageAnimals.push(goat); scene.add(goat.obj);
  }

  // ---- assemble ----
  const M = {
    mud: pbr('clay_plaster', { color: 0xffe6c8, vertexColors: true }),
    thatch: pbr('thatch_roof_angled', { color: 0xf5d38a, vertexColors: true, side: THREE.DoubleSide }),
    brick: pbr('red_brick_03', { vertexColors: true }),
    plaster: pbr('yellow_plaster', { color: 0xf0d49a, vertexColors: true }),
    white: pbr('yellow_plaster', { color: 0xfaf3e6, vertexColors: true }),
    wood: pbr('weathered_planks', { color: 0xb59a7a, vertexColors: true }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1b1510, roughness: 1, side: THREE.DoubleSide }),
    hay: pbr('thatch_roof_angled', { color: 0xffe9a0, vertexColors: true, roughness: 1 }),
  };
  M.green = new THREE.MeshStandardMaterial({ color: 0x2f6b4a, roughness: 0.7 });
  for (const k in G) {
    if (!G[k].count) continue;
    const geo = G[k].build(); if (k === 'thatch') geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, M[k] || M.mud); mesh.castShadow = k !== 'dark'; mesh.receiveShadow = true; mesh.name = 'nature:village-' + k; scene.add(mesh);
  }
  const wm = windify(new THREE.MeshStandardMaterial({ map: ATLAS, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.55, vertexColors: true }), 'pads');
  for (const g of [pads, reeds]) { const mesh = new THREE.Mesh(g.build(), wm); mesh.name = 'nature:pond-plants'; mesh.receiveShadow = true; scene.add(mesh); }
  return { huts };
}

function zamindarHouse(G, rr) {
  const { x, z, w, d } = ZAMINDAR, y0 = Math.max(0.1, heightAt(x, z)), t = 0.6, f1 = 4.2, f2 = 3.8, ct = 15, cd = 12;
  const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
  // plinth and floors
  G.brick.box(x, y0 - 0.5, z, w + 2, 1.3, d + 2, 0, 1.2);
  G.wood.box(x - w / 2 - 2.2, y0 - 0.5, z, 2.6, 1.0, 6, 0, 1); // steps up to the gate
  G.brick.box(x - w / 2 - 1.6, y0 - 0.5, z, 1.3, 0.55, 6, 0, 1.2);
  const Y = y0 + 0.8;
  const wall = (ax, az, bx, bz, h, yb, gaps = [], g = G.plaster) => { // wall from a to b with door gaps [s0, s1] (metres along)
    const len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len, ry = Math.atan2(dz, dx) * -1;
    let s = 0; const segs = [];
    for (const [g0, g1] of [...gaps, [len, len]]) { if (g0 > s) segs.push([s, g0]); s = g1; }
    for (const [s0, s1] of segs) { const m = (s0 + s1) / 2; g.box(ax + dx * m, yb, az + dz * m, s1 - s0, h, t, ry, 2); addCol(Math.min(ax + dx * s0, ax + dx * s1) - t / 2, Math.min(az + dz * s0, az + dz * s1) - t / 2, Math.max(ax + dx * s0, ax + dx * s1) + t / 2, Math.max(az + dz * s0, az + dz * s1) + t / 2, yb + h); }
    for (const [g0, g1] of gaps) { const m = (g0 + g1) / 2; g.box(ax + dx * m, yb + h - 1.0, az + dz * m, g1 - g0, 1.0, t, ry, 2); }
    return { len, dx, dz, ry };
  };
  const winRow = (ax, az, bx, bz, yb, nrm, n, skip = -1) => { // windows with green shutters on a wall face
    const len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len;
    for (let i = 0; i < n; i++) {
      if (i === skip) continue;
      const s = ((i + 0.5) / n) * len, cx = ax + dx * s + nrm[0] * (t / 2 + 0.02), cz = az + dz * s + nrm[1] * (t / 2 + 0.02);
      const P = (u, v) => V(cx + dx * u, yb + v, cz + dz * u);
      G.dark.quad(P(-0.55, 1.0), P(0.55, 1.0), P(0.55, 2.8), P(-0.55, 2.8));
      G.white.box(cx + nrm[0] * 0.04, yb + 2.8, cz + nrm[1] * 0.04, Math.abs(dx) * 1.5 + 0.14, 0.18, Math.abs(dz) * 1.5 + 0.14, 0, 1); // lintel
      G.white.box(cx + nrm[0] * 0.04, yb + 0.92, cz + nrm[1] * 0.04, Math.abs(dx) * 1.4 + 0.14, 0.1, Math.abs(dz) * 1.4 + 0.14, 0, 1);
      for (const side of [-1, 1]) { // open shutters
        const sx = cx + dx * side * 0.85 + nrm[0] * 0.08, sz = cz + dz * side * 0.85 + nrm[1] * 0.08;
        G.wood.box(sx, yb + 1.0, sz, Math.abs(dx) * 0.55 + 0.05, 1.8, Math.abs(dz) * 0.55 + 0.05, 0, 0.5, [0.35, 0.75, 0.5]);
      }
    }
  };
  // outer walls, two storeys; a gate in the west wall
  const gate = [d / 2 - 1.8, d / 2 + 1.8];
  for (const [yb, h] of [[Y, f1], [Y + f1, f2]]) {
    wall(x0, z1, x0, z0, h, yb, yb === Y ? [gate] : []);
    wall(x1, z0, x1, z1, h, yb); wall(x0, z0, x1, z0, h, yb); wall(x1, z1, x0, z1, h, yb);
    winRow(x0, z1, x0, z0, yb, [-1, 0], 6, yb === Y ? -1 : -1);
    winRow(x1, z0, x1, z1, yb, [1, 0], 6); winRow(x0, z0, x1, z0, yb, [0, -1], 7); winRow(x1, z1, x0, z1, yb, [0, 1], 7);
  }
  // inner courtyard walls with door gaps; colonnade round the courtyard
  const cx0 = x - ct / 2, cx1 = x + ct / 2, cz0 = z - cd / 2, cz1 = z + cd / 2;
  for (const [yb, h] of [[Y, f1], [Y + f1, f2]]) {
    wall(cx0 - 2.5, cz0 - 2.5, cx1 + 2.5, cz0 - 2.5, h, yb, [[4, 5.6], [ct - 0.6, ct + 1]]);
    wall(cx1 + 2.5, cz1 + 2.5, cx0 - 2.5, cz1 + 2.5, h, yb, [[4, 5.6], [ct - 0.6, ct + 1]]);
    wall(cx1 + 2.5, cz0 - 2.5, cx1 + 2.5, cz1 + 2.5, h, yb, [[cd / 2 + 1, cd / 2 + 4]]);
    wall(cx0 - 2.5, cz1 + 2.5, cx0 - 2.5, cz0 - 2.5, h, yb, [[cd / 2 + 1, cd / 2 + 4]]);
  }
  for (let i = 0; i <= 5; i++) for (const zz of [cz0, cz1]) col(G, cx0 + (i / 5) * ct, Y, zz, f1 - 0.35);
  for (let i = 1; i < 4; i++) for (const xx of [cx0, cx1]) col(G, xx, Y, cz0 + (i / 4) * cd, f1 - 0.35);
  // floors and roof slabs (hole over the courtyard)
  for (const yb of [Y + f1 - 0.3, Y + f1 + f2 - 0.3]) {
    G.white.box(x, yb, (z0 + cz0 - 2.5) / 2, w, 0.35, cz0 - 2.5 - z0 + 0.3, 0, 2);
    G.white.box(x, yb, (z1 + cz1 + 2.5) / 2, w, 0.35, z1 - cz1 - 2.5 + 0.3, 0, 2);
    G.white.box((x0 + cx0 - 2.5) / 2, yb, z, cx0 - 2.5 - x0, 0.35, cd + 5, 0, 2);
    G.white.box((x1 + cx1 + 2.5) / 2, yb, z, x1 - cx1 - 2.5, 0.35, cd + 5, 0, 2);
    G.white.box(x, yb - 0.02, cz0 - 1.25, ct + 5, 0.3, 2.5, 0, 2); G.white.box(x, yb - 0.02, cz1 + 1.25, ct + 5, 0.3, 2.5, 0, 2);
  }
  G.brick.box(x, Y - 0.02, z, ct + 5, 0.06, cd + 5, 0, 1.5, [0.85, 0.8, 0.75]); // courtyard floor
  // cornice band, parapet with a balustrade look
  const top = Y + f1 + f2;
  G.white.box(x, Y + f1 - 0.45, z, w + 0.5, 0.3, d + 0.5, 0, 2, [1, 1, 1], 15);
  G.white.box(x, top - 0.2, z, w + 0.6, 0.35, d + 0.6, 0, 2, [1, 1, 1], 15);
  for (const [ax, az, bx, bz] of [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]]) {
    const len = Math.hypot(bx - ax, bz - az), n = Math.floor(len / 0.5);
    G.plaster.box((ax + bx) / 2, top + 0.15, (az + bz) / 2, Math.abs(bx - ax) + 0.5, 0.15, Math.abs(bz - az) + 0.5, 0, 2);
    G.plaster.box((ax + bx) / 2, top + 0.95, (az + bz) / 2, Math.abs(bx - ax) + 0.5, 0.18, Math.abs(bz - az) + 0.5, 0, 2);
    for (let i = 0; i <= n; i++) { const tt = i / n; G.white.lathe(ax + (bx - ax) * tt, top + 0.3, az + (bz - az) * tt, [[0.07, 0], [0.11, 0.2], [0.06, 0.45], [0.09, 0.65]], 6, [1, 1, 1], 1); }
  }
  // the gate: arched frame, heavy doors ajar, a balcony above
  const gx = x0 - t / 2 - 0.1;
  G.white.box(gx, Y, z - 2.2, 0.5, 4.4, 0.7, 0, 1); G.white.box(gx, Y, z + 2.2, 0.5, 4.4, 0.7, 0, 1); G.white.box(gx, Y + 3.6, z, 0.5, 0.8, 5.1, 0, 1);
  G.wood.box(gx - 0.6, Y, z - 1.35, 0.12, 3.4, 1.7, 0.9, 0.6, [0.55, 0.4, 0.3]); G.wood.box(gx - 0.6, Y, z + 1.35, 0.12, 3.4, 1.7, -0.9, 0.6, [0.55, 0.4, 0.3]);
  G.white.box(gx - 1.0, Y + f1 - 0.2, z, 2.0, 0.2, 7, 0, 1);
  for (let i = 0; i <= 12; i++) G.white.box(gx - 1.9, Y + f1, z - 3.4 + i * (6.8 / 12), 0.1, 1.0, 0.1, 0, 1);
  G.white.box(gx - 1.9, Y + f1 + 1.0, z, 0.16, 0.1, 7, 0, 1);
  for (const s of [-1, 1]) col(G, gx - 1.8, Y, z + s * 3.3, f1 - 0.2);
  VILLAGE_PLACES.village_zamindar_house = { x: x0 - 5, z, heading: Math.PI / 2 };
  VILLAGE_PLACES.village_zamindar_courtyard = { x, z, heading: -Math.PI / 2 };
}
function col(G, x, y, z, h) {
  G.white.lathe(x, y, z, [[0.3, 0], [0.3, 0.35], [0.2, 0.45], [0.17, h - 0.45], [0.26, h - 0.25], [0.3, h]], 10, [1, 1, 1], 1);
  addCol(x - 0.25, z - 0.25, x + 0.25, z + 0.25, h);
}

/** Plant trees along a polyline every `spacing` metres, `offset` metres either side of it. */
export function plantAlong(forest, pts, spacing = 18, species = ['neem'], offset = 8, ok = null, hFn = null) {
  const r = mulberry(Math.floor(pts[0][0] * 7 + pts[0][1] * 13));
  const list = Array.isArray(species) ? species : [species];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len;
    for (let s = spacing * 0.5; s < len; s += spacing * (0.85 + r() * 0.3)) {
      for (const side of [-1, 1]) {
        const x = ax + dx * s - dz * side * offset + (r() - 0.5) * 2, z = az + dz * s + dx * side * offset + (r() - 0.5) * 2;
        if (ok && !ok(x, z)) continue;
        forest.add(list[Math.floor(r() * list.length)], x, z, { y: hFn ? hFn(x, z) : 0 });
      }
    }
  }
}
