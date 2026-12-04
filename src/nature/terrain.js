// Ground for the village and the Sundarbans: heightAt(), splatted terrain meshes, water,
// and the world mask texture that the grass and paddy shaders read (2 m per texel).
import * as THREE from 'three';
import { BOUNDS, ZONES } from '../map/layout.js';
import { VZ, SZ, PONDS, FIELDS, LANES, VTRACK, JTRACK, CAMP, WATER_V, WATER_S, PADDY_Y, ZAMINDAR, SQ, polyDist, creekAt, inRect } from './plan.js';
import { T } from './tex.js';
import { WIND } from './wind.js';

// ---- noise ---------------------------------------------------------------------------
function h2(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = h2(xi, zi), b = h2(xi + 1, zi), c = h2(xi, zi + 1), d = h2(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x, z) => vnoise(x, z) * 0.5 + vnoise(x * 2.03, z * 2.03) * 0.25 + vnoise(x * 4.1, z * 4.1) * 0.125;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// edge blend: 0 at the zone border (meets the city ground at y = 0), 1 at `m` metres inside
function edgeW(r, x, z, m, open) {
  const d = Math.min(open.w ? 1e9 : x - r[0], open.e ? 1e9 : r[2] - x, open.n ? 1e9 : z - r[1], open.s ? 1e9 : r[3] - z);
  return sstep(0, m, d);
}
const VOPEN = { e: VZ[2] >= BOUNDS.x1 }, SOPEN = { e: SZ[2] >= BOUNDS.x1, s: SZ[3] >= BOUNDS.z1 };

function villageH(x, z) {
  let h = 0.14 + (fbm(x * 0.02, z * 0.02) - 0.45) * 0.5;
  for (const p of PONDS) {
    const e = Math.hypot((x - p.x) / p.rx, (z - p.z) / p.rz);
    if (e < 1.35) h = h + (-p.depth - h) * sstep(1.35, 0.75, e);
  }
  for (const f of FIELDS) {
    if (!inRect(f, x, z, 1.4)) continue;
    const inner = Math.min(x - f[0], f[2] - x, z - f[1], f[3] - z);
    h = inner > 0.4 ? PADDY_Y - 0.12 : 0.32; // bund ridge around each field
  }
  return h;
}
function sundarH(x, z) {
  let h = 0.55 + (fbm(x * 0.015, z * 0.015) - 0.45) * 1.1 + (vnoise(x * 0.2, z * 0.2) - 0.5) * 0.12;
  const c = creekAt(x, z), s = c.d - c.w;
  if (s < 0) h = Math.min(h, WATER_S - 0.3 - 1.9 * sstep(0, -c.w * 0.7, s));
  else if (s < 14) h = WATER_S - 0.3 + (h - WATER_S + 0.3) * sstep(0, 14, s) ** 0.8;
  const dc = Math.hypot(x - CAMP.x, z - CAMP.z);
  if (dc < CAMP.r + 10) h = h + (0.75 - h) * sstep(CAMP.r + 10, CAMP.r - 5, dc);
  return h;
}

/** Ground height in the nature zones (0 elsewhere). The lead can fold this into groundY. */
export function heightAt(x, z) {
  if (inRect(VZ, x, z)) return villageH(x, z) * edgeW(VZ, x, z, 30, VOPEN);
  if (inRect(SZ, x, z)) return sundarH(x, z) * edgeW(SZ, x, z, 40, SOPEN);
  return 0;
}
/** Water surface height at (x, z) if there is water there, else null. */
export function waterAt(x, z) {
  if (inRect(SZ, x, z)) { const c = creekAt(x, z); if (c.d < c.w + 2 && heightAt(x, z) < WATER_S + tide) return WATER_S + tide; }
  if (inRect(VZ, x, z)) for (const p of PONDS) if (Math.hypot((x - p.x) / p.rx, (z - p.z) / p.rz) < 1.0) return WATER_V;
  return null;
}
let tide = 0;

// ---- world mask (grass density, paddy, height, flowers) --------------------------------
const MPX = 2; // metres per texel
const MW = Math.round((BOUNDS.x1 - BOUNDS.x0) / MPX), MH = Math.round((BOUNDS.z1 - BOUNDS.z0) / MPX);
export const MASK = { data: new Uint8Array(MW * MH * 4), w: MW, h: MH, tex: null, bounds: new THREE.Vector4(BOUNDS.x0, BOUNDS.z0, BOUNDS.x1 - BOUNDS.x0, BOUNDS.z1 - BOUNDS.z0) };
const HENC = (h) => Math.max(0, Math.min(255, Math.round(((h + 3) / 8) * 255)));
MASK.data.fill(0); for (let i = 0; i < MW * MH; i++) MASK.data[i * 4 + 2] = HENC(0);

/** Paint grass (r: 0..1), paddy, flowers over a rect, with fn(x, z) -> {grass, paddy, flowers} optional. */
export function paintMask(rect, fn) {
  const i0 = Math.max(0, Math.floor((rect[0] - BOUNDS.x0) / MPX)), i1 = Math.min(MW - 1, Math.ceil((rect[2] - BOUNDS.x0) / MPX));
  const j0 = Math.max(0, Math.floor((rect[1] - BOUNDS.z0) / MPX)), j1 = Math.min(MH - 1, Math.ceil((rect[3] - BOUNDS.z0) / MPX));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = BOUNDS.x0 + (i + 0.5) * MPX, z = BOUNDS.z0 + (j + 0.5) * MPX, o = (j * MW + i) * 4;
    const v = fn(x, z); if (!v) continue;
    if (v.grass !== undefined) MASK.data[o] = Math.round(Math.max(0, Math.min(1, v.grass)) * 255);
    if (v.paddy !== undefined) MASK.data[o + 1] = v.paddy ? 255 : 0;
    if (v.h !== undefined) MASK.data[o + 2] = HENC(v.h);
    if (v.flowers !== undefined) MASK.data[o + 3] = Math.round(Math.max(0, Math.min(1, v.flowers)) * 255);
  }
  if (MASK.tex) MASK.tex.needsUpdate = true;
}
export function maskTexture() {
  if (!MASK.tex) {
    MASK.tex = new THREE.DataTexture(MASK.data, MW, MH, THREE.RGBAFormat);
    MASK.tex.magFilter = THREE.LinearFilter; MASK.tex.minFilter = THREE.LinearFilter; MASK.tex.needsUpdate = true;
  }
  return MASK.tex;
}

// ---- splat material ------------------------------------------------------------------
/** Terrain material blending three PBR sets by vertex colour (r, g, b); b also wets (glossy). */
function splatMat(names, scale, wetK = 1, tintB = [1, 1, 1]) {
  const S = names.map((n) => T[n] || {});
  const m = new THREE.MeshStandardMaterial({ map: S[0].map || null, normalMap: S[0].normalMap || null, vertexColors: true, roughness: 1 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.tB = { value: S[1].map }; sh.uniforms.tC = { value: S[2].map }; sh.uniforms.uScale = { value: scale }; sh.uniforms.uTintB = { value: new THREE.Vector3(...tintB) };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tB; uniform sampler2D tC; uniform float uScale; uniform vec3 uTintB;')
      .replace('#include <map_fragment>', `
        vec2 suv = vMapUv * uScale;
        vec3 ca = texture2D(map, suv).rgb, cb = mix(vec3(dot(texture2D(tB, suv * 0.9).rgb, vec3(0.3, 0.55, 0.15))), texture2D(tB, suv * 0.9).rgb, 0.45) * uTintB, cc = texture2D(tC, suv * 1.1).rgb;
        float macro = texture2D(map, suv * 0.061).g * 0.6 + texture2D(tB, suv * 0.023).g * 0.6;
        vec3 wsum = vColor.rgb / max(1e-3, vColor.r + vColor.g + vColor.b);
        vec3 sc = ca * wsum.r + cb * wsum.g + cc * wsum.b;
        diffuseColor.rgb *= sc * (0.75 + macro * 0.45);`)
      .replace('#include <color_fragment>', '')
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = mix(0.97, 0.38, clamp(wsum.b * ${wetK.toFixed(2)}, 0.0, 1.0));`)
      .replace('#include <normal_fragment_maps>', `
        vec3 mapN = texture2D( normalMap, suv ).xyz * 2.0 - 1.0; mapN.xy *= normalScale;
        normal = normalize( tbn * mapN );`);
  };
  m.customProgramCacheKey = () => 'splat' + names.join();
  return m;
}

/** Build a heightfield over rect with step metres; weights(x, z, h) -> [r, g, b]. */
function heightfield(rect, step, weights) {
  const nx = Math.ceil((rect[2] - rect[0]) / step), nz = Math.ceil((rect[3] - rect[1]) / step);
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3), col = new Float32Array(pos.length), uv = new Float32Array((nx + 1) * (nz + 1) * 2);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = rect[0] + (i / nx) * (rect[2] - rect[0]), z = rect[1] + (j / nz) * (rect[3] - rect[1]), k = j * (nx + 1) + i;
    const h = heightAt(x, z), w = weights(x, z, h);
    pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z;
    col[k * 3] = w[0]; col[k * 3 + 1] = w[1]; col[k * 3 + 2] = w[2];
    uv[k * 2] = x / 4; uv[k * 2 + 1] = z / 4;
  }
  const idx = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ---- water -----------------------------------------------------------------------------
const WAVES = (() => { const w = [], r = (k) => { const x = Math.sin(k * 91.7) * 43758.5; return x - Math.floor(x); }; for (let k = 0; k < 24; k++) { const f = 3 + Math.floor(r(k) * 14), a = r(k + 50) * 6.283; w.push([Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), 1 / f, r(k + 99) * 6.283]); } return w; })();
function waveNormals() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const img = g.createImageData(S, S); const hgt = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    let v = 0; // isotropic: many wave trains in different directions (integer frequencies keep it tileable)
    for (const [kx, kz, a, ph] of WAVES) v += Math.sin(((i * kx + j * kz) / S) * 6.283 + ph) * a;
    hgt[j * S + i] = v;
  }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const dx = hgt[j * S + ((i + 1) % S)] - hgt[j * S + ((i + S - 1) % S)], dz = hgt[((j + 1) % S) * S + i] - hgt[((j + S - 1) % S) * S + i];
    const n = [-dx * 4, -dz * 4, 1], l = Math.hypot(...n), o = (j * S + i) * 4;
    img.data[o] = (n[0] / l * 0.5 + 0.5) * 255; img.data[o + 1] = (n[1] / l * 0.5 + 0.5) * 255; img.data[o + 2] = (n[2] / l * 0.5 + 0.5) * 255; img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
let waveTex = null;
/** Sky colour reflected by the water at grazing angles; index.js copies the scene background into it. */
export const WATER_SKY = { value: new THREE.Color(0.7, 0.75, 0.8) };
export const WATERS = [];
/** A water surface material (murky, glossy, two scrolling wave normal layers). */
export function waterMaterial(color = 0x3b4a36, opacity = 0.9) {
  waveTex ||= waveNormals();
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.07, metalness: 0.0, transparent: true, opacity, normalMap: waveTex, normalScale: new THREE.Vector2(0.22, 0.22), depthWrite: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = WIND.uTime; sh.uniforms.uSky = WATER_SKY;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform vec3 uSky;')
      .replace('#include <normal_fragment_maps>', `
        vec2 wuv = vNormalMapUv;
        vec3 n1 = texture2D(normalMap, wuv + vec2(uTime * 0.012, uTime * 0.007)).xyz * 2.0 - 1.0;
        vec3 n2 = texture2D(normalMap, wuv * 1.7 + vec2(-uTime * 0.009, uTime * 0.013)).xyz * 2.0 - 1.0;
        vec3 mapN = normalize(vec3((n1.xy + n2.xy) * normalScale, 1.0));
        normal = normalize(tbn * mapN);`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float fres = pow(1.0 - clamp(dot(normalize(vViewPosition), -normal) * -1.0, 0.0, 1.0), 3.0);
        float el = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);
        vec3 refl = mix(vec3(0.05, 0.08, 0.04), mix(uSky, vec3(0.5, 0.58, 0.62), 0.35) * 0.85, smoothstep(0.004, 0.045, el));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, refl, fres * 0.7);
        gl_FragColor.a = clamp(opacity + fres * 0.3, 0.0, 1.0);`);
  };
  m.customProgramCacheKey = () => 'nature-water';
  return m;
}
function waterPlane(rect, y, mat) {
  const g = new THREE.PlaneGeometry(rect[2] - rect[0], rect[3] - rect[1], 1, 1); g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (rect[2] - rect[0]) / 7, uv.getY(i) * (rect[3] - rect[1]) / 7);
  const m = new THREE.Mesh(g, mat); m.position.set((rect[0] + rect[2]) / 2, y, (rect[1] + rect[3]) / 2); m.receiveShadow = true; m.renderOrder = 2;
  return m;
}

// ---- build -----------------------------------------------------------------------------
export const TERRAIN = { village: null, sundarbans: null, creekWater: null };

export function buildTerrain(scene) {
  // village: r = grass, g = dirt lanes and yards, b = wet mud (pond banks, paddy bunds)
  const lanes = [VTRACK.pts, ...LANES];
  const vw = (x, z, h) => {
    let g = 0, b = 0;
    for (const L of lanes) { const r = polyDist(L, x, z); g = Math.max(g, sstep(5, 1.5, r.d)); }
    if (Math.hypot(x - SQ.x, z - SQ.z) < 34) g = Math.max(g, 0.9);
    if (inRect([ZAMINDAR.x - ZAMINDAR.w / 2 - 10, ZAMINDAR.z - ZAMINDAR.d / 2 - 6, ZAMINDAR.x + ZAMINDAR.w / 2 + 4, ZAMINDAR.z + ZAMINDAR.d / 2 + 6], x, z)) g = Math.max(g, 0.8);
    for (const p of PONDS) { const e = Math.hypot((x - p.x) / p.rx, (z - p.z) / p.rz); b = Math.max(b, sstep(1.45, 1.0, e)); }
    for (const f of FIELDS) if (inRect(f, x, z, 1.6)) b = Math.max(b, 0.75);
    const r = Math.max(0.05, 1 - g - b) * (0.7 + fbm(x * 0.05, z * 0.05) * 0.6);
    return [r, g * (0.8 + vnoise(x * 0.3, z * 0.3) * 0.4), b];
  };
  const vm = splatMat(['sparse_grass', 'muddy_tracks', 'brown_mud_02'], 1, 0.7, [2.1, 1.9, 1.7]);
  const vg = heightfield([VZ[0], VZ[1], VZ[2], VZ[3]], 3, vw);
  TERRAIN.village = new THREE.Mesh(vg, vm); TERRAIN.village.receiveShadow = true; TERRAIN.village.name = 'nature:village-ground';
  scene.add(TERRAIN.village);

  // Sundarbans: r = leaf-litter forest floor, g = grass, b = wet creek mud
  const sw = (x, z, h) => {
    const b = sstep(WATER_S + 1.0, WATER_S + 0.1, h);
    const dc = Math.hypot(x - CAMP.x, z - CAMP.z), tr = polyDist(JTRACK.pts, x, z).d;
    const g = Math.max(sstep(CAMP.r, CAMP.r - 12, dc) * 0.6, sstep(4, 1.5, tr) * 0.3) * (1 - b);
    return [Math.max(0.02, 1 - b - g), g, b];
  };
  const sm = splatMat(['brown_mud_leaves_01', 'leafy_grass', 'brown_mud_02'], 1, 1);
  const sg = heightfield([SZ[0], SZ[1], SZ[2], SZ[3]], 3, sw);
  TERRAIN.sundarbans = new THREE.Mesh(sg, sm); TERRAIN.sundarbans.receiveShadow = true; TERRAIN.sundarbans.name = 'nature:sundarbans-ground';
  scene.add(TERRAIN.sundarbans);

  // creek water: one big plane over the zone (the banks hide it), ponds: one plane each
  const cw = waterPlane([SZ[0] + 2, SZ[1] + 2, SZ[2], SZ[3] + 60], WATER_S, waterMaterial(0x2c3326, 0.94));
  cw.name = 'nature:creek-water'; TERRAIN.creekWater = cw; scene.add(cw); WATERS.push(cw);
  const pm = waterMaterial(0x2f4a3a, 0.9);
  for (const p of PONDS) { const w = waterPlane([p.x - p.rx * 1.3, p.z - p.rz * 1.3, p.x + p.rx * 1.3, p.z + p.rz * 1.3], WATER_V, pm); w.name = 'nature:pond'; scene.add(w); WATERS.push(w); }

  // grass + paddy mask over the two zones
  paintMask(VZ, (x, z) => {
    const h = heightAt(x, z);
    for (const f of FIELDS) if (inRect(f, x, z, -0.6)) return { grass: 0, paddy: 1, h: PADDY_Y };
    const w = vw(x, z, h), wet = h < WATER_V + 0.15;
    return { grass: wet ? 0 : Math.max(0, w[0] * 1.3 - 0.15), paddy: 0, h, flowers: w[0] > 0.6 && fbm(x * 0.08, z * 0.08) > 0.55 ? 0.6 : 0 };
  });
  paintMask(SZ, (x, z) => {
    const h = heightAt(x, z), w = sw(x, z, h);
    return { grass: h < WATER_S + 0.5 ? 0 : w[1] * 1.2 + w[0] * 0.25, paddy: 0, h, flowers: 0 };
  });
}

/** Tide and water animation. */
export function updateTerrain(dt, t) {
  tide = Math.sin(t * 0.02) * 0.18;
  if (TERRAIN.creekWater) TERRAIN.creekWater.position.y = WATER_S + tide;
}
export { ZONES };
