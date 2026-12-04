// The Sundarbans: dense mangrove on mud banks, tidal creeks, pneumatophores, a smugglers'
// camp with a jetty, a tiger on the bank, egrets and kingfishers, fireflies at night.
import * as THREE from 'three';
import { GeoB } from './geo.js';
import { pbr } from './tex.js';
import { heightAt } from './terrain.js';
import { SZ, CAMP, JETTY, WATER_S, creekAt, nearRoad } from './plan.js';
import { Quadruped } from './fauna.js';
import { addCol } from '../world.js';
import { mulberry } from '../util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SUNDARBANS_PLACES = {};
export const wild = { tiger: null, campLight: null };

export function buildSundarbans(scene, forest, quality = 2) {
  const r = mulberry(1757), rr = (a, b) => a + r() * (b - a);
  const G = { wood: new GeoB(), canvas: new GeoB(), dark: new GeoB(), stone: new GeoB(), rope: new GeoB() };
  const jet = (x, z) => x > JETTY.x0 - 6 && x < JETTY.x1 + 4 && Math.abs(z - JETTY.z) < 7;

  // ---- mangrove forest ----
  const step = [7, 6, 5.2, 4.6][quality] ?? 5.2;
  for (let x = SZ[0] + 4; x < SZ[2]; x += step) for (let z = SZ[1] + 4; z < SZ[3]; z += step) {
    const px = x + rr(-0.45, 0.45) * step, pz = z + rr(-0.45, 0.45) * step;
    const h = heightAt(px, pz);
    if (h < WATER_S - 0.55) continue; // open water
    const dc = Math.hypot(px - CAMP.x, pz - CAMP.z);
    if (dc < CAMP.r + 2 || jet(px, pz) || nearRoad(px, pz, 3)) continue;
    if (dc < CAMP.r + 14 && r() < 0.6) continue;
    const edge = Math.min(px - SZ[0], pz - SZ[1]); // thin out toward the city edge
    if (edge < 60 && r() > edge / 60) continue;
    const k = r();
    const sp = h < WATER_S + 0.4 ? (k < 0.9 ? 'mangrove' : 'bush') : k < 0.72 ? 'mangrove' : k < 0.8 ? 'date' : k < 0.93 ? 'bush' : 'neem';
    forest.add(sp, px, pz, { y: Math.max(h, WATER_S - 0.5) - (sp === 'mangrove' ? 0.1 : 0.05), s: sp === 'bush' ? rr(0.8, 1.6) : undefined, tint: sp === 'neem' ? [0.8, 0.9, 0.75] : undefined, col: sp !== 'bush' });
  }

  // ---- pneumatophores: breathing roots poking out of the mud ----
  {
    const n = [2500, 5000, 9000, 14000][quality] ?? 9000;
    const g = new THREE.ConeGeometry(0.025, 0.35, 4, 1); g.translate(0, 0.17, 0);
    const m = new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.95 });
    const im = new THREE.InstancedMesh(g, m, n); im.name = 'nature:pneumatophores'; im.receiveShadow = true;
    const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = V(1, 1, 1), p = V(0, 0, 0);
    let k = 0;
    for (let t = 0; t < n * 6 && k < n; t++) {
      const x = rr(SZ[0] + 40, SZ[2]), z = rr(SZ[1] + 40, SZ[3]), h = heightAt(x, z);
      if (h < WATER_S - 0.45 || h > WATER_S + 0.9) continue;
      const cl = rr(2, 6);
      for (let j = 0; j < 6 && k < n; j++) {
        const x2 = x + rr(-cl, cl), z2 = z + rr(-cl, cl), h2 = heightAt(x2, z2);
        if (h2 < WATER_S - 0.45) continue;
        q.setFromEuler(e.set(rr(-0.15, 0.15), 0, rr(-0.15, 0.15))); s.setScalar(rr(0.6, 1.5)); p.set(x2, h2 - 0.03, z2);
        im.setMatrixAt(k++, mat.compose(p, q, s));
      }
    }
    im.count = k; im.computeBoundingSphere(); scene.add(im);
  }

  // ---- the camp ----
  const tent = (x, z, ry, w, l, h) => {
    const y = heightAt(x, z), c = Math.cos(ry), s = Math.sin(ry), P = (a, b, d) => V(x + a * c + d * s, y + b, z - a * s + d * c);
    for (const side of [-1, 1]) G.canvas.quad(P(side * w / 2, 0, -l / 2), P(side * w / 2, 0, l / 2), P(0, h, l / 2), P(0, h, -l / 2), 1.5, [1, 1, 1]);
    G.canvas.tri(G.canvas.vert(P(-w / 2, 0, -l / 2), V(-s, 0, -c), 0, 0), G.canvas.vert(P(0, h, -l / 2), V(-s, 0, -c), 0.5, 1), G.canvas.vert(P(w / 2, 0, -l / 2), V(-s, 0, -c), 1, 0));
    G.dark.tri(G.dark.vert(P(-w * 0.3, 0, l / 2 + 0.01), V(s, 0, c), 0, 0), G.dark.vert(P(w * 0.3, 0, l / 2 + 0.01), V(s, 0, c), 1, 0), G.dark.vert(P(0, h * 0.85, l / 2 + 0.01), V(s, 0, c), 0.5, 1));
    G.canvas.tri(G.canvas.vert(P(-w / 2, 0, l / 2), V(s, 0, c), 0, 0), G.canvas.vert(P(-w * 0.3, 0, l / 2), V(s, 0, c), 0.2, 0), G.canvas.vert(P(0, h, l / 2), V(s, 0, c), 0.5, 1));
    G.canvas.tri(G.canvas.vert(P(w * 0.3, 0, l / 2), V(s, 0, c), 0.8, 0), G.canvas.vert(P(w / 2, 0, l / 2), V(s, 0, c), 1, 0), G.canvas.vert(P(0, h, l / 2), V(s, 0, c), 0.5, 1));
    G.wood.box(P(0, 0, l / 2 + 0.05).x, y, P(0, 0, l / 2 + 0.05).z, 0.08, h + 0.25, 0.08, ry, 1); G.wood.box(P(0, 0, -l / 2 - 0.05).x, y, P(0, 0, -l / 2 - 0.05).z, 0.08, h + 0.25, 0.08, ry, 1);
    G.rope.tube([{ p: P(0, h + 0.2, l / 2 + 0.05), r: 0.012, w: [0, 0, 0] }, { p: P(0, 0, l / 2 + 1.6), r: 0.012, w: [0, 0, 0] }], 3, 1, 1);
    const hw = Math.abs(c) * w + Math.abs(s) * l, hd = Math.abs(s) * w + Math.abs(c) * l;
    addCol(x - hw / 2, z - hd / 2, x + hw / 2, z + hd / 2, h);
  };
  tent(CAMP.x - 12, CAMP.z - 8, 0.4, 3.2, 4.2, 2.3);
  tent(CAMP.x - 4, CAMP.z - 16, -0.2, 3.0, 4.0, 2.2);
  tent(CAMP.x + 6, CAMP.z - 14, -0.9, 2.6, 3.4, 2.0);
  // tarpaulin lean-to over crates
  {
    const x = CAMP.x - 14, z = CAMP.z + 8, y = heightAt(x, z);
    G.canvas.quad(V(x - 3, y + 2.6, z - 2.5), V(x + 3, y + 2.6, z - 2.5), V(x + 3, y + 1.6, z + 2.5), V(x - 3, y + 1.6, z + 2.5), 2, [0.8, 0.85, 0.7]);
    for (const [ax, az, h] of [[-3, -2.5, 2.6], [3, -2.5, 2.6], [-3, 2.5, 1.6], [3, 2.5, 1.6]]) G.wood.box(x + ax, y, z + az, 0.1, h, 0.1, 0, 1);
  }
  const crate = (x, z, y, s = 1, ry = 0) => { G.wood.box(x, y, z, 0.9 * s, 0.7 * s, 0.7 * s, ry, 0.6, [0.85, 0.75, 0.6]); G.dark.box(x, y + 0.7 * s, z, 0.92 * s, 0.02, 0.72 * s, ry, 1); };
  for (let i = 0; i < 9; i++) { const x = CAMP.x - 16 + (i % 3) * 1.0, z = CAMP.z + 6 + Math.floor(i / 3) * 0.9; crate(x, z, heightAt(x, z) + (i % 4 === 3 ? 0.7 : 0), 1, rr(-0.1, 0.1)); }
  addCol(CAMP.x - 17, CAMP.z + 5.4, CAMP.x - 13.2, CAMP.z + 8.6, 1.4);
  for (let i = 0; i < 6; i++) { const x = CAMP.x + 14 + (i % 2) * 1.0, z = CAMP.z + 2 + Math.floor(i / 2) * 0.9; crate(x, z, heightAt(x, z), 0.9, 0.3); }
  addCol(CAMP.x + 13.4, CAMP.z + 1.4, CAMP.x + 15.6, CAMP.z + 4.6, 0.7);
  for (let i = 0; i < 4; i++) { const x = CAMP.x + 10 + i * 0.75, z = CAMP.z - 4, y = heightAt(x, z); G.wood.lathe(x, y, z, [[0.28, 0], [0.32, 0.45], [0.28, 0.9], [0.01, 0.9]], 10, [0.5, 0.35, 0.25], 0.6); }
  addCol(CAMP.x + 9.6, CAMP.z - 4.4, CAMP.x + 12.6, CAMP.z - 3.6, 0.9);
  // fire pit with stones, logs and a pot on a tripod
  const fx = CAMP.x - 2, fz = CAMP.z - 2, fy = heightAt(fx, fz);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; G.stone.lathe(fx + Math.cos(a) * 0.8, fy - 0.05, fz + Math.sin(a) * 0.8, [[0.01, 0], [0.16, 0.04], [0.14, 0.14], [0.01, 0.18]], 6, [0.6, 0.58, 0.55], 0.5); }
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.3; G.wood.tube([{ p: V(fx + Math.cos(a) * 0.55, fy + 0.05, fz + Math.sin(a) * 0.55), r: 0.06, w: [0, 0, 0], c: [0.35, 0.25, 0.2] }, { p: V(fx - Math.cos(a) * 0.1, fy + 0.25, fz - Math.sin(a) * 0.1), r: 0.05, w: [0, 0, 0], c: [0.15, 0.12, 0.1] }], 5, 1, 1); }
  for (let i = 0; i < 3; i++) { const a = i * 2.09; G.wood.tube([{ p: V(fx + Math.cos(a) * 0.9, fy, fz + Math.sin(a) * 0.9), r: 0.03, w: [0, 0, 0] }, { p: V(fx, fy + 1.6, fz), r: 0.03, w: [0, 0, 0] }], 4, 1, 1); }
  G.dark.lathe(fx, fy + 0.6, fz, [[0.05, 0], [0.25, 0.08], [0.28, 0.25], [0.22, 0.4], [0.24, 0.42]], 10);
  // logs to sit on
  for (const [a, l] of [[0.5, 2.2], [2.2, 2.0], [4.0, 1.8]]) { const x = fx + Math.cos(a) * 2.4, z = fz + Math.sin(a) * 2.4, y = heightAt(x, z) + 0.18; G.wood.tube([{ p: V(x - Math.sin(a) * l / 2, y, z + Math.cos(a) * l / 2), r: 0.2, w: [0, 0, 0], c: [0.55, 0.42, 0.32] }, { p: V(x + Math.sin(a) * l / 2, y, z - Math.cos(a) * l / 2), r: 0.18, w: [0, 0, 0], c: [0.55, 0.42, 0.32] }], 8, 2, 1); }
  // fish drying rack and a lantern post
  { const x = CAMP.x + 4, z = CAMP.z + 12, y = heightAt(x, z);
    for (const s of [-1, 1]) G.wood.box(x + s * 1.5, y, z, 0.08, 1.8, 0.08, 0, 1);
    G.wood.box(x, y + 1.75, z, 3.2, 0.06, 0.06, 0, 1);
    for (let i = 0; i < 9; i++) G.stone.lathe(x - 1.3 + i * 0.32, y + 1.25, z, [[0.005, 0], [0.04, 0.12], [0.035, 0.38], [0.005, 0.48]], 5, [0.7, 0.65, 0.5], 0.3, 1, 0.4); }
  { const x = CAMP.x + 12, z = CAMP.z + 8, y = heightAt(x, z); G.wood.box(x, y, z, 0.12, 2.4, 0.12, 0, 1); G.wood.box(x + 0.3, y + 2.3, z, 0.6, 0.06, 0.06, 0, 1);
    const light = new THREE.PointLight(0xffa040, 0, 26, 1.6); light.position.set(fx, fy + 1.0, fz); scene.add(light); wild.campLight = light; }

  // ---- jetty and boat ----
  {
    const { x0, x1, z, w } = JETTY, top = WATER_S + 0.9;
    const n = Math.round((x1 - x0) / 0.32);
    for (let i = 0; i < n; i++) G.wood.box(x0 + i * 0.32 + 0.16, top, z, 0.28, 0.06, w, rr(-0.02, 0.02), 1, [rr(0.8, 1), rr(0.75, 0.9), rr(0.7, 0.85)]);
    for (let i = 0; i <= Math.floor((x1 - x0) / 2.5); i++) for (const s of [-1, 1]) G.wood.box(x0 + i * 2.5 + 0.2, WATER_S - 1.6, z + s * (w / 2 - 0.1), 0.16, top - WATER_S + 1.6 + (i % 2 ? 0.9 : 0), 0.16, 0, 1, [0.6, 0.5, 0.42]);
    for (const s of [-1, 1]) G.wood.box((x0 + x1) / 2, top - 0.15, z + s * (w / 2 - 0.1), x1 - x0, 0.12, 0.12, 0, 1, [0.6, 0.5, 0.4]);
    SUNDARBANS_PLACES.sundarbans_jetty = { x: x1 - 1.5, z, heading: Math.PI / 2 };
    // a country boat moored alongside
    const bx = (x0 + x1) / 2 + 4, bz = z + w / 2 + 1.4, by = WATER_S - 0.15;
    boat(G, bx, by, bz, 0.05);
    addCol(bx - 4.5, bz - 0.9, bx + 4.5, bz + 0.9, 1);
  }
  SUNDARBANS_PLACES.sundarbans_camp = { x: CAMP.x + 2, z: CAMP.z + 4, heading: 0 };
  SUNDARBANS_PLACES.sundarbans_tiger_bank = null;

  // ---- tiger: patrols the far bank opposite the jetty ----
  {
    // pick points on the far bank (east side of the main creek near the camp)
    const path = [];
    for (let k = 0; k < 6; k++) {
      let best = null;
      for (let t = 0; t < 60; t++) {
        const x = JETTY.x1 + 22 + rr(-10, 26), z = JETTY.z + rr(-40, 50), c = creekAt(x, z), h = heightAt(x, z);
        if (x < JETTY.x1 + 8 || c.d - c.w < 2 || c.d - c.w > 9 || h < WATER_S + 0.15) continue;
        best = [x, z]; break;
      }
      if (best) path.push(best);
    }
    const start = path[0] || [JETTY.x1 + 30, JETTY.z];
    const tiger = new Quadruped('tiger', start[0], start[1], { heightAt: (x, z) => Math.max(heightAt(x, z), WATER_S - 0.25), heading: -Math.PI / 2 });
    tiger.path = path.length > 1 ? path : null; tiger.pathI = 0;
    scene.add(tiger.obj); wild.tiger = tiger;
    SUNDARBANS_PLACES.sundarbans_tiger_bank = { x: start[0], z: start[1] };
  }

  // ---- assemble ----
  const M = {
    wood: pbr('weathered_planks', { color: 0xb8a088, vertexColors: true }),
    canvas: pbr('clay_plaster', { color: 0xcbbf98, vertexColors: true, side: THREE.DoubleSide }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1d1813, roughness: 0.9, side: THREE.DoubleSide }),
    stone: pbr('brown_mud_02', { color: 0x9a948a, vertexColors: true }),
    rope: new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 1 }),
  };
  for (const k in G) {
    if (!G[k].count) continue;
    const mesh = new THREE.Mesh(G[k].build(), M[k]); mesh.castShadow = true; mesh.receiveShadow = true; mesh.name = 'nature:camp-' + k; scene.add(mesh);
  }
}

/** A Bengal country boat (dinghi) with a curved hull and a bamboo hood. */
function boat(G, x, y, z, ry) {
  const L = 8, W = 1.5, nU = 12, nV = 4;
  const P = (u, v) => { // u -1..1 along, v 0 keel .. 1 gunwale (both sides via sign of side)
    return (side) => {
      const t = Math.abs(u), wd = W / 2 * (1 - t ** 2.2) * Math.sin((v * Math.PI) / 2), up = 0.9 * v + 0.6 * t ** 3;
      return V(x + u * L / 2, y - 0.35 + up + (1 - v) * 0.0, z + side * wd);
    };
  };
  for (const side of [-1, 1]) {
    const base = G.wood.count;
    for (let j = 0; j <= nV; j++) for (let i = 0; i <= nU; i++) { const u = -1 + (2 * i) / nU, v = j / nV; G.wood.vert(P(u, v)(side), V(0, -0.3, side).normalize(), u * 4, v, undefined, [0.5, 0.36, 0.26]); }
    for (let j = 0; j < nV; j++) for (let i = 0; i < nU; i++) { const a = base + j * (nU + 1) + i, b = a + nU + 1; if (side > 0) G.wood.quadIdx(a, a + 1, b + 1, b); else G.wood.quadIdx(a, b, b + 1, a + 1); }
  }
  // thwarts and a curved hood (chhoi)
  for (let i = -2; i <= 2; i++) G.wood.box(x + i * 1.1, y + 0.35, z, 0.18, 0.05, W * 0.85 * (1 - (i / 3.5) ** 2), ry, 1, [0.55, 0.42, 0.32]);
  const hb = G.canvas.count, n = 8;
  for (let i = 0; i <= n; i++) for (const s of [0, 1]) { const a = (i / n) * Math.PI; G.canvas.vert(V(x - 1.2 + s * 2.4, y + 0.4 + Math.sin(a) * 1.0, z - Math.cos(a) * 0.72), V(0, Math.sin(a), -Math.cos(a)), s * 2, i / n * 2, undefined, [0.75, 0.62, 0.42]); }
  for (let i = 0; i < n; i++) { const a = hb + i * 2; G.canvas.quadIdx(a, a + 1, a + 3, a + 2); }
}
