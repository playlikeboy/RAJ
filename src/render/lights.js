// Key light (sun by day, moon by night) with a shadow box fitted to the view and
// snapped to shadow-map texels so edges do not shimmer; a pool of point lights that
// follows the nearest street lamps at night; a lightning fill light. Owner: render agent.
import * as THREE from 'three';
import { R } from './shared.js';

export const SHADOW = [ // per quality: map size, box size (m), PCF radius
  { size: 1024, box: 60, radius: 1 },
  { size: 2048, box: 90, radius: 2 },
  { size: 4096, box: 130, radius: 2.5 },
  { size: 4096, box: 170, radius: 3 },
];
export const LAMP_POOL = [2, 4, 8, 12];

let key, flashLight, scene;
const lamps = [];        // registered lamp positions (Vector3)
const pool = [];         // PointLights
const _c = new THREE.Vector3(), _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3();

export function initLights(s) {
  scene = s;
  key = new THREE.DirectionalLight(0xffffff, 3);
  key.name = 'RAJKeyLight';
  key.castShadow = true;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.04;
  scene.add(key, key.target);
  flashLight = new THREE.DirectionalLight(0xcfd8ff, 0);
  flashLight.name = 'RAJLightning';
  scene.add(flashLight, flashLight.target);
  return key;
}
export const keyLight = () => key;

/** Apply a quality level to shadows and the lamp pool. */
export function lightQuality(q) {
  const s = SHADOW[q];
  if (key.shadow.mapSize.x !== s.size) {
    key.shadow.mapSize.set(s.size, s.size);
    if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; }
  }
  key.shadow.radius = s.radius;
  key.shadow.blurSamples = 8;
  const cam = key.shadow.camera;
  cam.left = cam.bottom = -s.box / 2; cam.right = cam.top = s.box / 2; cam.near = 1; cam.far = 700;
  cam.updateProjectionMatrix();
  // lamp pool: fixed count per quality (changing the count recompiles shaders)
  const n = LAMP_POOL[q];
  while (pool.length > n) { const l = pool.pop(); scene.remove(l); l.dispose(); }
  while (pool.length < n) {
    const l = new THREE.PointLight(0xffb469, 0, 22, 2); l.name = 'RAJLamp'; scene.add(l); pool.push(l);
  }
}

/** Street lamps the light pool can sit at. Positions: [{x,y,z}] or a flat [x,y,z,...] array. */
export function addLamps(list) {
  if (list.length && typeof list[0] === 'number') for (let i = 0; i + 2 < list.length; i += 3) lamps.push(new THREE.Vector3(list[i], list[i + 1], list[i + 2]));
  else for (const p of list) lamps.push(new THREE.Vector3(p.x, p.y, p.z));
}
export const clearLamps = () => { lamps.length = 0; };

const slots = [];
export function updateLights(camera, dt) {
  const q = R.quality, s = SHADOW[q];
  // key light: the sun, or the moon at night
  key.color.copy(R.sunColor); key.intensity = R.sunIntensity;
  key.castShadow = R.sunIntensity > 0.02;
  // fit: a box centred a little ahead of the camera on the ground
  camera.getWorldDirection(_f); _f.y = 0; if (_f.lengthSq() < 1e-4) _f.set(0, 0, -1); _f.normalize();
  _c.copy(camera.position).addScaledVector(_f, s.box * 0.3); _c.y = 0;
  // snap to texels in light space
  const d = R.keyDir;
  _r.set(0, 1, 0).cross(d); if (_r.lengthSq() < 1e-6) _r.set(1, 0, 0); _r.normalize();
  _u.copy(d).cross(_r).normalize();
  const texel = s.box / s.size;
  const a = _c.dot(_r), b = _c.dot(_u);
  _c.addScaledVector(_r, Math.round(a / texel) * texel - a).addScaledVector(_u, Math.round(b / texel) * texel - b);
  key.target.position.copy(_c);
  key.position.copy(_c).addScaledVector(d, 350);
  key.target.updateMatrixWorld();
  // lightning
  flashLight.intensity = R.flash * 5;
  if (R.flash > 0) { flashLight.position.copy(camera.position).add(R.flashDir); flashLight.target.position.copy(camera.position); flashLight.target.updateMatrixWorld(); }
  // lamp pool at the nearest lamps
  const on = Math.min(1, Math.max(0, (1 - R.day) * 1.6 - 0.2));
  if (!pool.length) return;
  if (on <= 0 || !lamps.length) { for (const l of pool) l.intensity = 0; return; }
  const cx = camera.position.x + _f.x * 12, cz = camera.position.z + _f.z * 12;
  // keep the k nearest lamps (insertion into a small sorted list, no allocation)
  while (slots.length < pool.length) slots.push({ p: null, dd: 0 });
  let k = 0;
  for (const p of lamps) {
    const dd = (p.x - cx) ** 2 + (p.z - cz) ** 2;
    if (dd > 6400 || (k === pool.length && dd >= slots[k - 1].dd)) continue;
    let i = k < pool.length ? k++ : k - 1;
    while (i > 0 && slots[i - 1].dd > dd) { slots[i].p = slots[i - 1].p; slots[i].dd = slots[i - 1].dd; i--; }
    slots[i].p = p; slots[i].dd = dd;
  }
  for (let i = 0; i < pool.length; i++) {
    const l = pool[i], n = i < k ? slots[i] : null;
    if (!n) { l.intensity = 0; continue; }
    l.position.copy(n.p); l.position.y -= 0.3;
    // fade the farthest one so swapping lamps does not pop
    const fade = Math.min(1, Math.max(0, (80 - Math.sqrt(n.dd)) / 20));
    l.intensity = 28 * on * fade * (1 - R.flash * 0.5);
  }
}
