// Feature area: render. Owner: the render agent (docs/PLAN.md section 8).
// Sky, sun and moon, HDRI image lighting, shadows, fog and haze, rain and wet streets,
// lightning, water, post-processing and quality presets. Draws the frame via render(dt).
//
// Public API (also on G.render):
//   setQuality(n)            0 Low, 1 Medium, 2 High, 3 Ultra; null = automatic again
//   getQuality()             current level (G.quality mirrors it)
//   setDOF({ focus, aperture, range? } | null)   depth of field for cutscenes/photo mode
//   createWater(geometry, opts) -> Mesh   see water.js
//   addLamps(positions)      street lamps that real point lights may sit at, at night
//   setWeather({ haze, rain })  override the automatic haze (0..1) or rain (0..1); null = auto
//   strike()                 a lightning strike now
//   R                        read-only render state (sun direction, wetness, fog colour, ...)
import './chunks.js';
import * as THREE from 'three';
import { register } from '../core/systems.js';
import { R, U } from './shared.js';
import { makeSky, transmittance, skyRadiance } from './sky.js';
import { preloadEnv, initEnv, updateEnv } from './env.js';
import { initLights, lightQuality, updateLights, addLamps, clearLamps } from './lights.js';
import { initPost, buildChain, updatePost, renderPost, resizePost } from './post.js';
import { initMirror, renderMirror, mirrorScale } from './mirror.js';
import { initWeather, updateWeather, weatherQuality, strike as strikeNow } from './weather.js';
import { createWater, updateWater } from './water.js';
import { upgradeScene, syncLegacy } from './legacy.js';
import * as World from '../world.js';
import { runTest } from './test.js';

export { createWater, addLamps, clearLamps, R };

let G, sky, renderer, scene, camera, ready = false;
const QNAMES = ['Low', 'Medium', 'High', 'Ultra'];
const PIXEL_RATIO = [1, 1, 1.25, 1.5];
const QKEY = 'raj1940.quality';

// ---- sun and moon ------------------------------------------------------------------
const LAT = THREE.MathUtils.degToRad(22.57); // Calcutta
const DEC = THREE.MathUtils.degToRad(12);    // the sun's declination: late monsoon
function celestial(hourAngle, dec, out) {
  const east = -Math.cos(dec) * Math.sin(hourAngle);
  const north = Math.sin(dec) * Math.cos(LAT) - Math.cos(dec) * Math.sin(LAT) * Math.cos(hourAngle);
  const up = Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(hourAngle);
  return out.set(east, up, -north).normalize(); // x east, z south
}
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const _t = new THREE.Color(), _a = new THREE.Color(), _b = new THREE.Color(), _moon = new THREE.Color(0.6, 0.7, 1.0);
const skyP = { rayleigh: 1.5, turbidity: 4, mieCoef: 0.006, mieG: 0.8, skyScale: 0.5 };

function atmosphere(dt) {
  if (R.lockTime != null) G.time = R.lockTime;
  const h = G.time / 60;
  celestial(((h - 12) / 24) * Math.PI * 2, DEC, R.sunDir);
  celestial(((h - 12) / 24) * Math.PI * 2 + THREE.MathUtils.degToRad(150), THREE.MathUtils.degToRad(-4), R.moonDir);
  const sy = R.sunDir.y;
  R.sunEl = Math.asin(sy);
  const elDeg = THREE.MathUtils.radToDeg(R.sunEl);
  const df = Math.min(1, Math.max(0, (sy + 0.12) / 0.4));
  R.day = df; G.night = 1 - df;
  R.golden = ss(26, 3, elDeg) * ss(-7, 0, elDeg);
  // weather: humid haze varies from day to day and is thickest in the morning
  const dayN = Math.floor((G.clock || 0) / 1440);
  const autoHaze = Math.min(1, 0.35 + 0.3 * Math.sin(dayN * 2.1 + 1) + 0.25 * ss(9, 6, h) * ss(4, 6, h));
  R.haze += ((R.weather.haze ?? autoHaze) - R.haze) * Math.min(1, dt * 0.5);
  updateWeather(dt, camera);
  const rain = R.rain;
  R.mist = ss(4.5, 6, h) * ss(9.5, 7, h) * (0.5 + 0.5 * R.haze) * (1 - rain * 0.5);
  // scattering parameters
  skyP.turbidity = 2.6 + R.haze * 5 + rain * 4;
  skyP.mieCoef = 0.005 + R.haze * 0.006 + rain * 0.004;
  skyP.rayleigh = 1.7 - R.haze * 0.6;
  // sun through the atmosphere
  transmittance(Math.max(sy, 0.0), skyP.turbidity, skyP.mieCoef, skyP.rayleigh, _t);
  const tl = 0.2126 * _t.r + 0.7152 * _t.g + 0.0722 * _t.b, tm = Math.max(_t.r, _t.g, _t.b, 1e-4);
  const sunUp = ss(-0.035, 0.03, sy);
  let sunI = 4.4 * tl * sunUp * (1 - 0.88 * rain) * (1 - 0.2 * R.haze);
  const moonI = 0.2 * ss(-0.05, 0.2, R.moonDir.y) * (1 - 0.85 * rain) * (1 - sunUp);
  if (sunUp > 0.15 || moonI < 0.01) { R.keyDir.copy(R.sunDir); R.sunColor.setRGB(_t.r / tm, _t.g / tm, _t.b / tm); R.sunIntensity = sunI; }
  else { R.keyDir.copy(R.moonDir); R.sunColor.copy(_moon); R.sunIntensity = moonI; }
  if (R.keyDir.y < 0.06) { R.keyDir.y = 0.06; R.keyDir.normalize(); } // never shadow from below the street
  // image lighting level (the HDRIs are normalised to irradiance 1)
  // clear noon: sun ~4, sky irradiance ~1.1 (env 0.35): about 3.5 : 1 like real daylight
  R.envIntensityBase = 0.03 + Math.pow(df, 1.5) * (0.33 + 0.14 * R.haze * (1 - rain) + 0.05 * rain);
  R.envIntensity = R.envIntensityBase * (1 + R.flash * 4);
  scene.environmentIntensity = R.envIntensity;
  // a camera operator's exposure: open up as the light falls
  R.exposure = 1.1 * (1 + 1.9 * Math.pow(1 - df, 1.2)) * (1 + 0.12 * rain * df);
  // fog colour from the sky model near the horizon, away from and toward the sun
  const az = Math.atan2(R.sunDir.z, R.sunDir.x), hy = 0.05, hc = Math.cos(Math.asin(hy));
  skyP.skyScale = 1;
  skyRadiance(Math.cos(az + 1.9) * hc, hy, Math.sin(az + 1.9) * hc, R.sunDir, skyP, _a);
  skyRadiance(Math.cos(az - 1.9) * hc, hy, Math.sin(az - 1.9) * hc, R.sunDir, skyP, _b);
  _a.add(_b).multiplyScalar(0.5);
  skyRadiance(Math.cos(az) * hc, hy, Math.sin(az) * hc, R.sunDir, skyP, _b);
  // Preetham's brightness does not track our light levels: scale the sky so the horizon
  // sits at about a quarter of the light falling on the ground (real daylight ratio)
  const target = 0.22 * (sunI * Math.max(sy, 0) + Math.PI * R.envIntensityBase) * (1 - 0.35 * rain);
  const l1 = Math.max(1e-5, 0.2126 * _a.r + 0.7152 * _a.g + 0.0722 * _a.b);
  skyP.skyScale = Math.min(1, Math.max(0.02, target / l1));
  _a.multiplyScalar(skyP.skyScale); _b.multiplyScalar(skyP.skyScale);
  const night = 1 - df;
  _a.r += night * 0.006; _a.g += night * 0.008; _a.b += night * 0.015;
  _b.sub(_a); _b.r = Math.max(0, _b.r); _b.g = Math.max(0, _b.g); _b.b = Math.max(0, _b.b);
  // the Mie lobe right at the sun is far brighter than the haze around it: keep the glow soft
  const bm = Math.max(_b.r, _b.g, _b.b), am = Math.max(_a.r, _a.g, _a.b, 1e-4) * 1.8;
  if (bm > am) _b.multiplyScalar(am / bm);
  R.fogSun = _b;
  // overcast greys it like the sky shader does
  const lum = 0.2126 * _a.r + 0.7152 * _a.g + 0.0722 * _a.b, k = rain * 0.85;
  _a.lerp(_t.setRGB(lum * 0.92, lum * 0.97, lum * 1.02), k);
  _b.multiplyScalar(1 - rain * 0.9);
  // humid haze: the horizon is a warm white, not blue
  _a.lerp(_t.setRGB(lum * 1.06, lum * 1.0, lum * 0.9), (0.3 + 0.4 * R.haze) * (1 - rain) * df);
  R.fogColor.copy(_a);
  scene.fog.color.copy(_a);
  scene.fog.density = 0.0018 + R.haze * 0.0028 * (1 - rain) + rain * 0.005 + night * 0.0008;
  U.fogA[0] = scene.fog.density; U.fogA[1] = 0.012; U.fogA[2] = 0; U.fogA[3] = R.mist * 0.035;
  U.fogB[0] = R.sunDir.x; U.fogB[1] = R.sunDir.y; U.fogB[2] = R.sunDir.z; U.fogB[3] = 0.35;
  U.fogC[0] = _b.r; U.fogC[1] = _b.g; U.fogC[2] = _b.b;
  U.wet[0] = R.wet; U.wet[1] = R.wet; U.wet[2] = R.time; U.wet[3] = rain;
  // sky dome
  const su = sky.material.uniforms;
  su.rayleigh.value = skyP.rayleigh; su.turbidity.value = skyP.turbidity; su.mieCoef.value = skyP.mieCoef; su.skyScale.value = skyP.skyScale;
  su.fogSun.value.copy(_b);
  su.night.value = night; su.overcast.value = rain;
  su.cover.value = THREE.MathUtils.lerp((0.32 + 0.1 * R.haze) * (1 - 0.4 * night), 0.97, rain); su.density.value = 0.3 + rain * 0.9;
  su.sunLight.value.setRGB(_t.r, _t.g, _t.b);
  transmittance(Math.max(sy, 0.0), skyP.turbidity, skyP.mieCoef, skyP.rayleigh, su.sunLight.value);
  su.sunLight.value.multiplyScalar(1.2 * ss(-0.08, 0.02, sy) * (1 - 0.8 * rain));
  su.sunLight.value.r += _moon.r * moonI * 0.3; su.sunLight.value.g += _moon.g * moonI * 0.3; su.sunLight.value.b += _moon.b * moonI * 0.3;
  su.ambLight.value.copy(R.fogColor).multiplyScalar(1.1);
  su.stars.value = ss(0.5, 0.95, night) * (1 - rain);
  su.time.value = R.time; su.flash.value = R.flash;
  if (R.flashPos) su.flashPos.value.fromArray(R.flashPos);
  su.horizon.value = 9 - R.haze * 4 - rain * 3;
}

// ---- quality --------------------------------------------------------------------------
let manual = null, ema = 16, slowT = 0, fastT = 0, ceiling = 4, settle = 3;
function applyQuality(q) {
  q = Math.max(0, Math.min(3, q | 0));
  R.quality = G.quality = q;
  const phone = matchMedia('(pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? Math.min(1, PIXEL_RATIO[q]) : PIXEL_RATIO[q]));
  lightQuality(q);
  weatherQuality(q);
  mirrorScale([0.33, 0.33, 0.5, 0.75][q]);
  sky.material.uniforms.cloudOctaves.value = [3, 4, 5, 5][q];
  buildChain(q);
  updateEnv(renderer, scene, 0, true);
  ema = 16; slowT = fastT = 0; settle = 3;
}
/** Set the quality level 0..3 (Low, Medium, High, Ultra). null hands control back to the automatic picker. */
export function setQuality(n) {
  if (n === null || n === undefined) { manual = null; try { localStorage.removeItem(QKEY); } catch (e) { /* no storage */ } return; }
  manual = Math.max(0, Math.min(3, n | 0));
  try { localStorage.setItem(QKEY, String(manual)); } catch (e) { /* no storage */ }
  if (ready) applyQuality(manual);
}
export const getQuality = () => R.quality;
function autoQuality(dt) {
  if (manual !== null || !G.started || G.paused || dt <= 0) return;
  settle -= dt; if (settle > 0) return;
  ema += (dt * 1000 - ema) * 0.05;
  if (ema > 22) { slowT += dt; fastT = 0; } else if (ema < 12.5) { fastT += dt; slowT = 0; } else { slowT = fastT = 0; }
  if (slowT > 3 && R.quality > 0) { ceiling = R.quality; applyQuality(R.quality - 1); }
  else if (fastT > 10 && R.quality < Math.min(2, ceiling - 1)) applyQuality(R.quality + 1);
}

// ---- depth of field -----------------------------------------------------------------
/** Depth of field: setDOF({ focus: metres, aperture: 0..10 bokeh size, range?: metres in focus }) or setDOF(null). */
export function setDOF(o) {
  const had = !!R.dof;
  R.dof = o && o.aperture > 0 ? { focus: o.focus ?? 10, aperture: o.aperture, range: o.range } : null;
  if (ready && had !== !!R.dof) buildChain(R.quality);
}

/** Override weather: { haze: 0..1|null, rain: 0..1|null }. Rain also follows G.rain when not overridden. */
export function setWeather(o = {}) {
  if ('haze' in o) R.weather.haze = o.haze;
  if ('rain' in o) R.weather.rain = o.rain;
}
export function strike() { if (camera) strikeNow(camera); }

// ---- system ---------------------------------------------------------------------------
let legacyT = 0;
register({
  name: 'render',
  order: -100,
  preload(assets) { preloadEnv(assets); },
  init(ctx) {
    G = ctx.G; renderer = G.renderer; scene = G.scene; camera = G.camera;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    scene.background = new THREE.Color(0, 0, 0);
    scene.fog = new THREE.FogExp2(0xb4cddb, 0.003);
    sky = makeSky(); scene.add(sky);
    initLights(scene);
    initMirror();
    initEnv(renderer, scene);
    initWeather(scene, G);
    initPost(renderer, scene, camera);
    // the first world has its lamps on a grid; the city area replaces this with addLamps()
    if (World.X && World.N !== undefined) {
      const l = [];
      for (let i = 0; i <= World.N; i++) for (let j = 0; j <= World.N; j++) l.push(World.X(i) + 5.5, 5.0, World.X(j) + 6.5);
      addLamps(l);
    }
    adoptLegacySea();
    upgradeScene(scene);
    let q = manual;
    if (q === null) { try { const s = localStorage.getItem(QKEY); if (s !== null) q = manual = +s; } catch (e) { /* no storage */ } }
    const pq = G.params && G.params.get('q');
    if (pq !== null && pq !== undefined && pq !== '') q = manual = +pq;
    if (q === null) q = matchMedia('(pointer: coarse)').matches ? 0 : 1;
    ready = true;
    applyQuality(q);
    addEventListener('resize', resizePost);
    G.render = { setQuality, getQuality, setDOF, setWeather, createWater, addLamps, clearLamps, strike, R, QNAMES };
  },
  render(dt) {
    if (!ready) { renderer.render(scene, camera); return; }
    R.time += dt;
    autoQuality(dt);
    legacyT -= dt;
    if (legacyT <= 0) { legacyT = 1; upgradeScene(scene); }
    syncLegacy();
    atmosphere(dt);
    updateLights(camera, dt);
    updateEnv(renderer, scene, dt, false);
    camera.updateMatrixWorld();
    const waterY = updateWater(camera);
    if (R.quality >= 2 && (R.wet > 0.02 || waterY !== null)) {
      R.mirror.y = R.wet > 0.3 || waterY === null ? 0 : waterY;
      renderMirror(renderer, scene, camera);
    } else R.mirror.active = false;
    updatePost(dt);
    renderPost(dt);
  },
  test: (ctx) => runTest(ctx, { setQuality, setWeather, setDOF }),
});

/** The first world's sea is a flat Lambert quad below the quay; give it real water. */
function adoptLegacySea() {
  const found = [];
  scene.traverse((o) => {
    if (!o.isMesh || !o.geometry || o === sky) return;
    const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox;
    if (b.min.z >= 440 && b.max.y < -0.5 && b.max.y - b.min.y < 0.01 && b.max.x - b.min.x > 1000) found.push(o);
  });
  for (const o of found) {
    const w = createWater(o.geometry, { level: o.geometry.boundingBox.max.y, color: '#33463f', mist: true });
    w.position.copy(o.position); o.visible = false; o.userData.keepMaterial = true;
    scene.add(w);
  }
}
