// Camera-following instanced fields: grass, paddy (rice in rows) and wild flowers.
// One fixed set of instances tiles the plane around the camera; the world mask
// (terrain.js) decides density, height and kind at each spot. Wind and the player's
// push bend the blades in the vertex shader.
import * as THREE from 'three';
import { WIND } from './wind.js';
import { MASK, maskTexture } from './terrain.js';

function maskAt(x, z, ch) {
  const b = MASK.bounds, i = Math.floor(((x - b.x) / b.z) * MASK.w), j = Math.floor(((z - b.y) / b.w) * MASK.h);
  if (i < 0 || j < 0 || i >= MASK.w || j >= MASK.h) return 0;
  // look at a 5 x 5 texel block so thin strips are not missed
  let m = 0; for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) { const ii = Math.min(MASK.w - 1, Math.max(0, i + a)), jj = Math.min(MASK.h - 1, Math.max(0, j + c)); m = Math.max(m, MASK.data[(jj * MASK.w + ii) * 4 + ch]); }
  return m;
}
import { ATLAS, CELL, cellUV } from './tex.js';
import { mulberry } from '../util.js';

const QUALITY = {
  grass: { size: [34, 46, 60, 80], count: [6000, 13000, 24000, 45000] },
  paddy: { size: [22, 30, 38, 50] },
  flowers: { size: [40, 56, 70, 90], count: [600, 1200, 2200, 3500] },
};

function bladeGeo(kind) {
  const P = [], C = [], H = [], UV = [], I = [];
  const r = mulberry(kind === 'paddy' ? 3 : 9);
  const blades = kind === 'paddy' ? 5 : 3, segs = kind === 'paddy' ? 2 : 3;
  for (let b = 0; b < blades; b++) {
    const a = (b / blades) * 6.283 + r() * 0.8, lean = kind === 'paddy' ? 0.12 + r() * 0.18 : 0.2 + r() * 0.35;
    const ox = kind === 'paddy' ? (r() - 0.5) * 0.06 : (r() - 0.5) * 0.25, oz = kind === 'paddy' ? (r() - 0.5) * 0.06 : (r() - 0.5) * 0.25;
    const w0 = kind === 'paddy' ? 0.014 : 0.035 + r() * 0.02, hh = kind === 'paddy' ? 0.85 + r() * 0.3 : 0.7 + r() * 0.5;
    const ca = Math.cos(a), sa = Math.sin(a), base = P.length / 3;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs, w = w0 * (1 - t * 0.92), y = t * hh, f = lean * t * t * hh;
      for (const side of [-1, 1]) {
        P.push(ox + ca * f - sa * w * side, y, oz + sa * f + ca * w * side);
        H.push(t); UV.push(side < 0 ? 0 : 1, t);
        const k = kind === 'paddy' ? [0.38 + t * 0.25, 0.62 + t * 0.25, 0.16 + t * 0.06] : [0.2 + t * 0.24, 0.3 + t * 0.3, 0.09 + t * 0.08];
        C.push(...k);
      }
    }
    for (let s = 0; s < segs; s++) { const q = base + s * 2; I.push(q, q + 1, q + 3, q, q + 3, q + 2); }
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setIndex(I);
  return g;
}
function flowerGeo() {
  const [u0, v0, u1, v1] = cellUV(CELL.flowers);
  const P = [], UV = [], H = [], C = [], I = [];
  for (let k = 0; k < 2; k++) {
    const a = k * Math.PI / 2, ca = Math.cos(a) * 0.22, sa = Math.sin(a) * 0.22, b = P.length / 3;
    P.push(-ca, 0, -sa, ca, 0, sa, ca, 0.45, sa, -ca, 0.45, -sa); UV.push(u0, v0, u1, v0, u1, v1, u0, v1); H.push(0, 0, 1, 1); C.push(1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1);
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setIndex(I);
  return g;
}

const COMMON = /* glsl */`
uniform float uTime; uniform vec4 uWind; uniform vec4 uPlayer; uniform vec3 uCam; uniform float uSize; uniform sampler2D uMask; uniform vec4 uBounds; uniform float uBladeH;
attribute vec4 aOff; attribute float aH;
vec2 fieldWP() { vec2 b = aOff.xy; return b + uSize * floor((uCam.xz - b) / uSize + 0.5); }
`;

function fieldMaterial(kind) {
  const isF = kind === 'flowers';
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: kind === 'paddy' ? 0.6 : 0.85, side: THREE.DoubleSide, map: isF ? ATLAS : null, alphaTest: isF ? 0.5 : 0 });
  m.userData.uniforms = {
    uCam: { value: new THREE.Vector3() }, uSize: { value: 50 }, uMask: { value: maskTexture() }, uBounds: { value: MASK.bounds },
    uBladeH: { value: kind === 'paddy' ? 0.85 : kind === 'flowers' ? 1 : 0.42 },
  };
  const ch = kind === 'paddy' ? 'g' : kind === 'flowers' ? 'a' : 'r';
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, m.userData.uniforms, { uTime: WIND.uTime, uWind: WIND.uWind, uPlayer: WIND.uPlayer });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + COMMON)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <color_vertex>', `#include <color_vertex>
        { float rv = fract(aOff.z * 13.71);
          vColor.rgb *= ${kind === 'grass' ? 'mix(vec3(0.85, 0.95, 0.8), vec3(1.15, 1.05, 0.8), rv * rv)' : kind === 'paddy' ? 'mix(vec3(0.92), vec3(1.08, 1.06, 0.95), rv)' : 'vec3(1.0)'}; }`)
      .replace('#include <begin_vertex>', `
        vec2 wp = fieldWP();
        vec4 mk = texture2D(uMask, (wp - uBounds.xy) / uBounds.zw);
        float dens = mk.${ch};
        float hgt = mk.b * 8.0 - 3.0;
        float dcam = distance(wp, uCam.xz);
        float fade = smoothstep(uSize * 0.5, uSize * 0.3, dcam);
        float keep = ${kind === 'paddy' ? 'step(0.5, dens) * step(aOff.z * 0.6, fade)' : 'step(aOff.z, dens * fade)'};
        float hs = (0.6 + 0.6 * fract(aOff.z * 7.13)) * uBladeH * ${kind === 'grass' ? '(0.55 + 0.6 * dens)' : '1.0'};
        float cr = cos(aOff.w), sr = sin(aOff.w);
        vec3 p = position; p.y *= hs; p *= keep;
        p.xz = vec2(cr * p.x - sr * p.z, sr * p.x + cr * p.z);
        float hf = aH;
        float ph = dot(wp, vec2(0.13, 0.11));
        float gust = 0.55 + 0.45 * sin(uTime * 0.31 + wp.x * 0.011) * sin(uTime * 0.17 + wp.y * 0.013 + 1.3);
        float wv = (sin(uTime * 2.1 + ph + wp.x * 0.25) * 0.55 + sin(uTime * 3.7 + ph * 1.7 + wp.y * 0.2) * 0.2 + 0.45) * uWind.w * gust;
        vec2 bend = uWind.xz * wv * ${kind === 'paddy' ? '0.28' : '0.4'} * hf * hf * hs;
        vec2 dp = wp - uPlayer.xz; float dl = length(dp);
        float push = (1.0 - smoothstep(uPlayer.w * 0.3, uPlayer.w, dl)) * step(abs(uPlayer.y - hgt), 2.5);
        bend += (dp / max(dl, 1e-3)) * push * 0.75 * hf * hs;
        p.xz += bend * keep;
        p.y -= (push * 0.45 * hs * hf + dot(bend, bend) * 0.4) * keep;
        vec3 transformed = vec3(wp.x, hgt, wp.y) + p;`);
  };
  m.customProgramCacheKey = () => 'nature-field-' + kind;
  return m;
}

export class Fields {
  constructor(scene, quality = 2) {
    this.scene = scene; this.meshes = []; this.build(quality);
  }
  build(q) {
    for (const m of this.meshes) { this.scene.remove(m); m.geometry.dispose(); }
    this.meshes = [];
    this.q = q;
    const r = mulberry(1234);
    // grass: random scatter
    {
      const S = QUALITY.grass.size[q], n = QUALITY.grass.count[q], g = bladeGeo('grass'), off = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { off[i * 4] = (r() - 0.5) * S; off[i * 4 + 1] = (r() - 0.5) * S; off[i * 4 + 2] = r(); off[i * 4 + 3] = r() * 6.283; }
      this.add(g, off, n, S, 'grass');
    }
    // paddy: clumps on a lattice, rows along z every 0.3 m, hills every 0.22 m
    {
      const sx = 0.3, sz = 0.22, S0 = QUALITY.paddy.size[q], S = Math.max(1, Math.round(S0 / 3.3)) * 3.3, nx = Math.round(S / sx), nz = Math.round(S / sz), n = nx * nz;
      const g = bladeGeo('paddy'), off = new Float32Array(n * 4); let k = 0;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++, k++) { off[k * 4] = -S / 2 + i * sx + (r() - 0.5) * 0.03; off[k * 4 + 1] = -S / 2 + j * sz + (r() - 0.5) * 0.04; off[k * 4 + 2] = r(); off[k * 4 + 3] = r() * 6.283; }
      this.add(g, off, n, S, 'paddy');
    }
    {
      const S = QUALITY.flowers.size[q], n = QUALITY.flowers.count[q], g = flowerGeo(), off = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { off[i * 4] = (r() - 0.5) * S; off[i * 4 + 1] = (r() - 0.5) * S; off[i * 4 + 2] = r(); off[i * 4 + 3] = r() * 6.283; }
      this.add(g, off, n, S, 'flowers');
    }
  }
  add(g, off, n, S, kind) {
    g.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 4)); g.instanceCount = n;
    const mat = fieldMaterial(kind); mat.userData.uniforms.uSize.value = S;
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.receiveShadow = true; m.name = 'nature:' + kind;
    this.meshes.push(m); this.scene.add(m);
  }
  update(camera, quality) {
    if (quality !== undefined && quality !== this.q) this.build(quality);
    const cp = camera.position;
    for (const m of this.meshes) {
      m.material.userData.uniforms.uCam.value.copy(cp);
      // skip the whole field when the mask is empty around the camera (or the camera is high up)
      const S = m.material.userData.uniforms.uSize.value / 2, ch = m.name.endsWith('paddy') ? 1 : m.name.endsWith('flowers') ? 3 : 0;
      let any = false;
      if (cp.y < 60) for (let i = -2; i <= 2 && !any; i++) for (let j = -2; j <= 2 && !any; j++) if (maskAt(cp.x + (i * S) / 2, cp.z + (j * S) / 2, ch) > 0) any = true;
      m.visible = any;
    }
  }
}
