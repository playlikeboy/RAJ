// City materials: CC0 Poly Haven PBR textures (assets/city/tex) and the facade shader that
// paints windows, shutters, shop openings, floor bands, damp and streaks on plain walls.
import * as THREE from 'three';
import { SIGNS, POSTERS, FONTS, FONT_STACK } from './signs.js';

export const TEX_NAMES = ['plaster', 'plaster_old', 'brick', 'stone', 'wood', 'roof', 'cobble', 'asphalt', 'paving', 'mud', 'rust', 'tin'];
export const TILE = { plaster: 3, plaster_old: 3, brick: 2.4, stone: 3, wood: 2, roof: 2.5, cobble: 3, asphalt: 6, paving: 2.5, mud: 8, rust: 3, tin: 2.5 };
const TEX = {};
const uniforms = { uNight: { value: 0 } };

/** Queue texture and font loads before the title screen. */
export function preloadCity(assets) {
  for (const n of TEX_NAMES) for (const k of ['diff', 'nor', 'arm']) {
    assets.preload(() => assets.texture(`assets/city/tex/${n}_${k}.webp`, { srgb: k === 'diff' }).then((t) => { (TEX[n] = TEX[n] || {})[k] = t; }));
  }
  for (const f of FONTS) assets.preload(() => {
    if (typeof FontFace === 'undefined') return null;
    const ff = new FontFace(f.family, `url(${f.url})`, f.desc || {});
    return ff.load().then((x) => document.fonts.add(x));
  });
}

function std(n, o = {}) {
  const t = TEX[n] || {};
  const m = new THREE.MeshStandardMaterial({
    map: t.diff || null, normalMap: t.nor || null, roughnessMap: t.arm || null, metalnessMap: o.metal ? t.arm || null : null,
    color: o.color || 0xffffff, roughness: o.rough ?? 1, metalness: o.metal || 0, vertexColors: o.vc !== false,
    side: o.side || THREE.FrontSide,
  });
  if (t.nor) m.normalScale.set(o.ns || 1, o.ns || 1);
  if (o.polyOff) { m.polygonOffset = true; m.polygonOffsetFactor = o.polyOff; m.polygonOffsetUnits = o.polyOff; }
  m.name = 'city_' + n;
  return m;
}

// ---- facade shader -----------------------------------------------------------
// fac  = (bay*20, floorH*40, style, groundH*40)   fac2 = (shutter rgb, seed)
// styles: 1 bazaar shophouse, 2 colonial, 3 plain house, 4 godown, 5 brick civic, 6 mansion, 7 colonial with shops
const FACADE_V = /* glsl */`
attribute vec4 fac; attribute vec4 fac2; varying vec4 vFac; varying vec4 vFac2;`;
const FACADE_F_HEAD = /* glsl */`
uniform float uNight; uniform float uTile; uniform vec3 uTexMean; uniform float uTexK; varying vec4 vFac; varying vec4 vFac2;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float boxm(vec2 p, vec2 a, vec2 b) { vec2 s = step(a, p) * step(p, b); return s.x * s.y; }
`;
const FACADE_F_BODY = /* glsl */`
float winMask = 0.0; vec3 winLight = vec3(0.0);
#ifdef USE_MAP
{
  vec2 m = vMapUv * uTile;
  float bay = vFac.x / 20.0, flh = vFac.y / 40.0, st = vFac.z, gh = vFac.w / 40.0;
  float seed = vFac2.w;
  // the photo texture only adds variation: divide out its mean so walls keep their paint colour
  vec3 tx = max(texture2D(map, vMapUv).rgb, vec3(0.01));
  diffuseColor.rgb = diffuseColor.rgb / tx * mix(vec3(1.0), tx / uTexMean, uTexK);
  // weathering: rising damp, rain streaks under ledges, grime
  float streak = texture2D(map, vec2(m.x * 0.045, m.y * 0.006 + seed * 0.37)).g;
  float damp = (1.0 - smoothstep(0.0, 1.3, m.y)) * 0.32;
  diffuseColor.rgb *= (1.0 - damp) * mix(0.82, 1.06, streak);
  if (bay > 0.0) {
    float u = m.x / bay, cx = floor(u), lx = fract(u);
    float hv = h21(vec2(cx, seed));
    vec3 shut = vFac2.rgb;
    if (m.y < gh) {
      // ground floor: shop openings / doors
      if (st == 1.0 || st == 4.0 || st == 7.0) {
        float op = boxm(vec2(lx, m.y), vec2(0.07, 0.0), vec2(0.93, gh - 0.55));
        if (op > 0.5) {
          winMask = 1.0;
          float closed = step(0.62, hv);
          vec3 inside = vec3(0.05, 0.04, 0.035) + vec3(0.06, 0.045, 0.02) * smoothstep(0.0, 1.6, m.y);
          vec3 shutter = mix(vec3(0.33, 0.3, 0.27), shut * 0.8, 0.5) * (0.72 + 0.28 * step(0.5, fract(m.y * 6.0)));
          diffuseColor.rgb = mix(inside, shutter, closed);
          winLight = inside * 6.0 * (1.0 - closed) * step(hv, 0.5);
        }
        float lint = boxm(vec2(lx, m.y), vec2(0.0, gh - 0.55), vec2(1.0, gh - 0.42));
        diffuseColor.rgb *= 1.0 - lint * 0.35;
      } else {
        float door = step(0.7, hv) * boxm(vec2(lx, m.y), vec2(0.32, 0.0), vec2(0.68, 2.3));
        float win = (1.0 - step(0.7, hv)) * boxm(vec2(lx, m.y), vec2(0.32, 0.95), vec2(0.68, 2.25));
        if (door > 0.5) { winMask = 1.0; diffuseColor.rgb = shut * 0.55 * (0.8 + 0.2 * step(0.5, fract(lx * 9.0))); }
        if (win > 0.5) { winMask = 1.0; float bars = step(0.85, fract(lx * 14.0)); diffuseColor.rgb = mix(vec3(0.04), vec3(0.1), bars); winLight = vec3(1.0, 0.62, 0.3) * 0.6 * step(hv, 0.3); }
      }
    } else {
      float fy = (m.y - gh) / flh, cy = floor(fy), ly = fract(fy);
      float hw = h21(vec2(cx * 7.0 + cy, seed + cy));
      // floor bands (cornice lines)
      float band = (st == 3.0 || st == 4.0) ? 0.0 : 1.0;
      float bandL = band * (step(ly, 0.06) + step(0.985, ly) * 0.5);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.16 + 0.05, bandL);
      diffuseColor.rgb *= 1.0 - band * 0.28 * (1.0 - smoothstep(0.06, 0.1, ly)) * step(0.06, ly);
      // window geometry by style
      vec2 a = vec2(0.3, 0.2), b = vec2(0.7, 0.8); float arch = 0.0;
      if (st == 2.0 || st == 6.0 || st == 7.0) { a = vec2(0.3, 0.16); b = vec2(0.7, 0.84); arch = 1.0; }
      if (st == 3.0) { a = vec2(0.33, 0.25); b = vec2(0.67, 0.75); }
      if (st == 4.0) { a = vec2(0.38, 0.58); b = vec2(0.62, 0.8); }
      if (st == 5.0) { a = vec2(0.34, 0.2); b = vec2(0.66, 0.8); arch = 1.0; }
      vec2 q = vec2(lx, ly);
      float wy1 = b.y;
      float inR = boxm(q, a, vec2(b.x, wy1));
      if (arch > 0.5) {
        float r = (b.x - a.x) * 0.5, cy2 = b.y - r * bay / flh;
        inR = boxm(q, a, vec2(b.x, cy2));
        vec2 d = vec2((lx - 0.5) * bay, (ly - cy2) * flh);
        inR = max(inR, step(length(d), r * bay) * step(cy2, ly));
      }
      // surround / sill
      vec2 a2 = a - vec2(0.045, 0.035), b2 = b + vec2(0.045, 0.04);
      float sur = boxm(q, a2, b2) * (1.0 - inR);
      float sill = boxm(q, vec2(a.x - 0.07, a.y - 0.06), vec2(b.x + 0.07, a.y - 0.02));
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.2 + 0.06, sur * (st == 3.0 ? 0.3 : 0.8));
      diffuseColor.rgb *= 1.0 - sill * 0.35;
      // shadow under the lintel / chhajja
      diffuseColor.rgb *= 1.0 - 0.3 * boxm(q, vec2(a.x - 0.05, b.y + 0.04), vec2(b.x + 0.05, b.y + 0.12));
      if (inR > 0.5) {
        winMask = 1.0;
        float open = step(hw, 0.38);
        float lv = 0.72 + 0.28 * step(0.45, fract(ly * flh * 9.0));
        vec3 louvre = shut * lv * (0.85 + 0.15 * step(0.5, fract(lx * 2.0)));
        float mid = step(abs(lx - 0.5), 0.012);
        vec3 dark = vec3(0.035, 0.03, 0.028) + vec3(0.05, 0.035, 0.02) * (1.0 - (ly - a.y) / (b.y - a.y));
        vec3 c = mix(louvre * (1.0 - mid * 0.6), dark, open);
        // iron bars on ground-near and godown windows
        if (st == 4.0) c = mix(c, vec3(0.08), step(0.8, fract(lx * 12.0)));
        diffuseColor.rgb = c;
        float lit = step(h21(vec2(cx + 3.1, cy + seed)), 0.42);
        winLight = mix(vec3(1.0, 0.62, 0.28) * 0.35 * lv, vec3(1.0, 0.66, 0.32) * 1.2, open) * lit;
      }
      // open shutter leaves beside open windows
      float leaf = step(hw, 0.38) * (boxm(q, vec2(a.x - 0.16, a.y), vec2(a.x - 0.045, b.y)) + boxm(q, vec2(b.x + 0.045, a.y), vec2(b.x + 0.16, b.y)));
      if (leaf > 0.5 && st != 4.0) diffuseColor.rgb = shut * (0.72 + 0.28 * step(0.45, fract(ly * flh * 9.0)));
      // pilasters on colonial fronts
      if (st == 2.0 || st == 6.0 || st == 5.0 || st == 7.0) { float pil = step(lx, 0.05) + step(0.95, lx); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.12 + 0.03, pil * (1.0 - winMask)); }
    }
  }
}
#endif
`;
// linear mean colour of each wall texture (measured from the diffuse maps)
const TEX_K = { plaster: 0.55, plaster_old: 0.6, brick: 1, stone: 0.8 }; // how much of the photo's light and dark shows
const TEX_MEAN = { plaster: [0.2, 0.19, 0.1], plaster_old: [0.23, 0.17, 0.1], brick: [0.8, 0.8, 0.8], stone: [0.3, 0.28, 0.24] };
function facade(n, o = {}) {
  const m = std(n, o);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = uniforms.uNight; sh.uniforms.uTile = { value: TILE[n] }; sh.uniforms.uTexMean = { value: new THREE.Vector3(...(TEX_MEAN[n] || [1, 1, 1])) }; sh.uniforms.uTexK = { value: TEX_K[n] ?? 1 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + FACADE_V).replace('#include <begin_vertex>', '#include <begin_vertex>\nvFac = fac; vFac2 = fac2;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FACADE_F_HEAD)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + FACADE_F_BODY)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.45, winMask);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, winMask));')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += winLight * uNight;');
  };
  m.customProgramCacheKey = () => 'facade_' + n;
  return m;
}

// ---- canvas textures -----------------------------------------------------------
function canvasTex(w, h, fn, srgb = true, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8;
  return t;
}
/** Wrought-iron balcony railing (alpha). One repeat = 1.2 m wide x 1 m tall. */
function railingTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineCap = 'round';
    g.lineWidth = 9; g.beginPath(); g.moveTo(0, 8); g.lineTo(w, 8); g.moveTo(0, h - 10); g.lineTo(w, h - 10); g.moveTo(0, h - 56); g.lineTo(w, h - 56); g.stroke();
    g.lineWidth = 5;
    for (let x = 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x, h - 10); g.stroke(); }
    // scrolls
    g.lineWidth = 4;
    for (let x = 0; x < w; x += 64) {
      for (const s of [-1, 1]) { g.beginPath(); g.arc(x + 32 + s * 10, 60, 14, 0, Math.PI * 2); g.stroke(); }
      g.beginPath(); g.moveTo(x + 32, 30); g.bezierCurveTo(x + 10, 60, x + 54, 100, x + 32, 130); g.stroke();
      g.beginPath(); g.arc(x + 32, h - 33, 12, 0, Math.PI * 2); g.stroke();
    }
  }, true);
}
/** Signboards atlas: 4 x 16 boards of 512 x 128. */
function signAtlas() {
  return canvasTex(2048, 2048, (g) => {
    SIGNS.forEach((s, i) => {
      const x = (i % 4) * 512, y = Math.floor(i / 4) * 128;
      g.save(); g.translate(x, y);
      g.fillStyle = s.bg; g.fillRect(0, 0, 512, 128);
      // weathering
      for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,240'},${Math.random() * 0.08})`; g.fillRect(Math.random() * 512, Math.random() * 128, 2 + Math.random() * 14, 1 + Math.random() * 3); }
      g.strokeStyle = s.fg; g.lineWidth = 4; g.strokeRect(8, 8, 496, 112);
      g.fillStyle = s.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      const lines = s.t.split('\n');
      lines.forEach((ln, j) => {
        const ny = lines.length;
        let sz = ny === 1 ? 70 : 46;
        do { g.font = `${sz}px ${FONT_STACK}`; sz -= 2; } while (g.measureText(ln).width > 470 && sz > 12);
        g.fillText(ln, 256, ny === 1 ? 68 : 36 + j * 54);
      });
      g.restore();
    });
  }, true, false);
}
/** Posters atlas: 4 x 4 posters of 256 x 352. */
function posterAtlas() {
  return canvasTex(1024, 1408, (g) => {
    POSTERS.forEach((p, i) => {
      const x = (i % 4) * 256, y = Math.floor(i / 4) * 352;
      g.save(); g.translate(x, y);
      g.fillStyle = p.bg; g.fillRect(0, 0, 256, 352);
      g.fillStyle = p.c2; g.beginPath(); g.arc(128, 150, 74, 0, Math.PI * 2); g.fill();
      if (p.fig) { g.fillStyle = p.fg; g.beginPath(); g.ellipse(128, 120, 26, 32, 0, 0, Math.PI * 2); g.fill(); g.fillRect(90, 150, 76, 90); }
      g.fillStyle = p.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      p.t.split('\n').forEach((ln, j) => {
        let sz = j === 0 ? 44 : 26;
        do { g.font = `${sz}px ${FONT_STACK}`; sz -= 2; } while (g.measureText(ln).width > 236 && sz > 10);
        g.fillText(ln, 128, (j === 0 ? 40 : 260) + (j > 0 ? (j - 1) * 34 : 0));
      });
      for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(${Math.random() < 0.6 ? '60,40,20' : '255,250,230'},${Math.random() * 0.1})`; g.fillRect(Math.random() * 256, Math.random() * 352, 2 + Math.random() * 10, 1 + Math.random() * 4); }
      g.restore();
    });
  }, true, false);
}
/** Water ripples normal map (tileable value noise). */
function waterNormal() {
  const N = 256, hgt = new Float32Array(N * N);
  for (let o = 0; o < 5; o++) {
    const f = 4 << o, amp = 1 / (o + 1.4), G = new Float32Array((f + 1) * (f + 1)).map(() => Math.random());
    for (let j = 0; j < f; j++) G[f * (f + 1) + j] = G[j];
    for (let i = 0; i <= f; i++) G[i * (f + 1) + f] = G[i * (f + 1)];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const gx = (x / N) * f, gy = (y / N) * f, ix = Math.floor(gx), iy = Math.floor(gy), tx = gx - ix, ty = gy - iy;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = G[iy * (f + 1) + ix], b = G[iy * (f + 1) + ix + 1], c = G[(iy + 1) * (f + 1) + ix], d = G[(iy + 1) * (f + 1) + ix + 1];
      hgt[y * N + x] += amp * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy);
    }
  }
  return canvasTex(N, N, (g) => {
    const im = g.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = hgt[y * N + ((x + 1) % N)] - hgt[y * N + ((x + N - 1) % N)], dy = hgt[((y + 1) % N) * N + x] - hgt[((y + N - 1) % N) * N + x];
      let nx = -dx * 3, ny = -dy * 3, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const k = (y * N + x) * 4; im.data[k] = (nx * 0.5 + 0.5) * 255; im.data[k + 1] = (ny * 0.5 + 0.5) * 255; im.data[k + 2] = (nz * 0.5 + 0.5) * 255; im.data[k + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }, false);
}

export const M = {};
/** Create every material (after the textures loaded). */
export function initMats() {
  if (M.plaster) return M;
  M.plaster = facade('plaster'); M.old = facade('plaster_old'); M.brick = facade('brick', { ns: 1.2 }); M.stone = facade('stone');
  M.roof = std('roof'); M.wood = std('wood'); M.rust = std('rust', { metal: 1 }); M.tin = std('tin', { metal: 1, ns: 1.2 });
  M.steel = std('rust', { metal: 1, color: 0x9aa0a4 });
  M.asphalt = std('asphalt', { polyOff: -1 }); M.cobble = std('cobble', { polyOff: -1 }); M.paving = std('paving', { polyOff: -2 }); M.mud = std('mud');
  M.ground = std('mud'); M.ground.color.setScalar(4); M.ground.normalScale.set(0.6, 0.6); // the mud photo is dark: lift it so vertex colours read as grass and earth
  M.plain = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  M.cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide });
  M.iron = new THREE.MeshStandardMaterial({ color: 0x1b1c1d, roughness: 0.55, metalness: 0.7, map: railingTex(), alphaTest: 0.5, side: THREE.DoubleSide });
  M.iron.map.colorSpace = THREE.SRGBColorSpace;
  M.ironSolid = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.75 });
  M.signs = new THREE.MeshStandardMaterial({ map: signAtlas(), roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  M.posters = new THREE.MeshStandardMaterial({ map: posterAtlas(), roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  M.glow = new THREE.MeshStandardMaterial({ color: 0x222018, emissive: 0xffb050, emissiveIntensity: 0, roughness: 0.4 });
  M.coal = new THREE.MeshStandardMaterial({ color: 0x3a1a0a, emissive: 0xff5a10, emissiveIntensity: 1.6, roughness: 0.9 });
  M.marble = facade('stone', { color: 0xfffcf6, ns: 0.4 });
  const wn = waterNormal();
  M.water = new THREE.MeshStandardMaterial({ color: 0x6a644b, roughness: 0.12, metalness: 0.05, normalMap: wn, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.2 });
  M.water.name = 'city_water';
  M.wire = new THREE.LineBasicMaterial({ color: 0x141414 });
  return M;
}
/** Night factor 0..1 for lit windows and lamps. */
export function setNight(n) {
  uniforms.uNight.value = n;
  if (M.glow) M.glow.emissiveIntensity = n * 2.2;
}
export function texReady() { return !!(TEX.plaster && TEX.plaster.diff); }
