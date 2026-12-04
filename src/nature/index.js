// Feature area: nature. Owner: the nature agent (docs/PLAN.md section 8).
// Trees and plants with wind and LOD, grass and paddy, the village (Gopalpur) and the
// Sundarbans, animals (tiger, cattle, goats, birds), fireflies, and city greenery.
import * as THREE from 'three';
import { register } from '../core/systems.js';
import { queue, buildAtlas } from './tex.js';
import { WIND } from './wind.js';
import { Forest } from './forest.js';
import { Fields } from './grass.js';
import { buildTerrain, updateTerrain, heightAt, waterAt, WATER_SKY } from './terrain.js';
import { creekAt, WATER_S } from './plan.js';
import { buildVillage, villageAnimals, VILLAGE_PLACES, plantAlong as plantAlongF } from './village.js';
import { buildSundarbans, wild, SUNDARBANS_PLACES } from './sundarbans.js';
import { plantArea as plantAreaF, plantMaidan, addLawn } from './city.js';
import { Birds, Fireflies } from './fauna.js';
import { SQ, CAMP, JETTY, PONDS, FIELDS } from './plan.js';
import { PLACES } from '../map/nav.js';
import { zoneAt } from '../map/layout.js';

export { heightAt, waterAt, addLawn, WIND, wild };
/** Named places in the nature zones; the lead merges these into PLACES. */
export const NATURE_PLACES = {};

let forest = null, fields = null, birds = null, flies = null, G = null, testView = null;
const pending = [];
const quality = () => (G && G.params && G.params.get('nq') ? +G.params.get('nq') : G && G.quality !== undefined ? G.quality : 2);

/** Plant trees along a polyline [[x, z], ...] every `spacing` m, `offset` m either side. species: name or list. */
export function plantAlong(polyline, spacing = 18, species = ['neem', 'peepal', 'gulmohar'], offset = 8) {
  const run = () => plantAlongF(forest, polyline, spacing, species, offset, null, heightAt);
  if (forest) run(); else pending.push(run);
}
/** Scatter trees over rect [x0, z0, x1, z1] at `density` trees per m² (0.002 = one per 500 m²). */
export function plantArea(rect, density = 0.002, species = ['banyan', 'peepal', 'neem', 'mango'], opts = {}) {
  const run = () => plantAreaF(forest, rect, density, species, opts);
  if (forest) run(); else pending.push(run);
}
/** One tree. species: banyan, peepal, mango, neem, gulmohar, coconut, date, banana, bamboo, mangrove, bush. */
export function plantTree(species, x, z, opts = {}) {
  const run = () => forest.add(species, x, z, { y: heightAt(x, z), ...opts });
  if (forest) run(); else pending.push(run);
}
/** Wind: strength 0 (calm) .. 2 (storm), direction in the xz plane. */
export function setWind(strength, dx = WIND.uWind.value.x, dz = WIND.uWind.value.z) {
  const l = Math.hypot(dx, dz) || 1; WIND.uWind.value.set(dx / l, 0, dz / l, strength);
}

register({
  name: 'nature',
  order: 5,
  preload(assets) { queue(assets); },
  init(ctx) {
    G = ctx.G;
    const scene = G.scene;
    const t0 = performance.now(), lap = (s) => G.params.get('ndebug') && console.log('[n]', s, Math.round(performance.now() - t0));
    buildAtlas();
    forest = new Forest(scene);
    buildTerrain(scene); lap('terrain');
    buildVillage(scene, forest); lap('village');
    buildSundarbans(scene, forest, quality()); lap('sundarbans');
    const keep = Object.entries(PLACES).filter(([, p]) => p && zoneAt(p.x, p.z) === 'maidan').map(([, p]) => ({ x: p.x, z: p.z, r: 45 }));
    plantMaidan(forest, keep);
    for (const f of pending.splice(0)) f();
    forest.finalize(G.renderer); lap('forest');
    fields = new Fields(scene, quality());
    birds = new Birds(scene, [
      { kind: 'egret', n: 14, cx: CAMP.x + 70, cz: CAMP.z - 60, r: 110, y: 16 },
      { kind: 'kingfisher', n: 4, cx: JETTY.x1 + 10, cz: JETTY.z, r: 28, y: 2.5 },
      { kind: 'egret', n: 10, cx: (FIELDS[0] ? (FIELDS[0][0] + SQ.x) / 2 : SQ.x - 100), cz: SQ.z - 250, r: 140, y: 11 },
      { kind: 'kingfisher', n: 2, cx: PONDS[0].x, cz: PONDS[0].z, r: 18, y: 2.2 },
    ]);
    flies = new Fireflies(scene, [CAMP.x - 170, CAMP.z - 170, CAMP.x + 170, CAMP.z + 120], 500, heightAt);
    Object.assign(NATURE_PLACES, VILLAGE_PLACES, SUNDARBANS_PLACES);
    for (const k in NATURE_PLACES) if (!NATURE_PLACES[k]) delete NATURE_PLACES[k];
    if (wild.tiger) wild.tiger.onRoar = (t) => { if (G.sfx && G.sfx.roar) G.sfx.roar(t.pos); };
    G.nature = { forest, wild, heightAt, waterAt, plantAlong, plantArea, plantTree, setWind, NATURE_PLACES };
  },
  update(dt) {
    if (!forest) return;
    WIND.uTime.value += dt;
    WIND.uWind.value.w += ((G.rain ? 1.7 : 0.8) - WIND.uWind.value.w) * Math.min(1, dt * 0.3);
    const p = G.player && G.player.pos;
    if (p) WIND.uPlayer.value.set(p.x, p.y, p.z, G.player.vehicle ? 2.4 : 1.1);
    const cam = G.camera.position;
    for (const a of villageAnimals) if (Math.abs(a.pos.x - cam.x) + Math.abs(a.pos.z - cam.z) < 260) { a.obj.visible = true; a.update(dt); } else a.obj.visible = false;
    const t = wild.tiger;
    if (t) {
      const near = Math.abs(t.pos.x - cam.x) + Math.abs(t.pos.z - cam.z) < 320;
      t.obj.visible = near;
      if (near) {
        if (p && t.state !== 'roar' && Math.hypot(p.x - t.pos.x, p.z - t.pos.z) < 22 && Math.random() < dt * 0.4) t.roar();
        else if (t.state === 'idle' && Math.random() < dt * 0.03) t.roar();
        t.update(dt);
      }
    }
    birds.update(dt, WIND.uTime.value);
    updateTerrain(dt, WIND.uTime.value);
    if (G.scene.background && G.scene.background.isColor) WATER_SKY.value.copy(G.scene.background);
    const n = G.night || 0;
    flies.update(n, G.renderer.domElement.height);
    if (wild.campLight) wild.campLight.intensity = n > 0.3 ? (14 + Math.sin(WIND.uTime.value * 13) * 2 + Math.sin(WIND.uTime.value * 7.3) * 2) * n : 0;
  },
  lateUpdate(dt) {
    if (!forest) return;
    if (testView) { G.camera.position.copy(testView.pos); G.camera.lookAt(testView.look); }
    forest.update(dt, G.camera, quality());
    fields.update(G.camera, quality());
  },
  test(ctx) {
    const view = G.params.get('view') || 'sundarbans';
    G.time = view === 'village' ? 17.1 * 60 : 17.15 * 60;
    let pos, look;
    if (view === 'village') {
      // between the ghat and the square, looking at the banyan on its platform
      pos = new THREE.Vector3(SQ.x * 0.55 + (PONDS[0].x - PONDS[0].rx) * 0.45, 0, SQ.z * 0.55 + PONDS[0].z * 0.45); pos.y = heightAt(pos.x, pos.z) + 3.6;
      look = new THREE.Vector3(SQ.x, 6.5, SQ.z);
    } else {
      // in the middle of the creek, looking up-stream at the jetty; the tiger on the far bank
      let best = null, bd = 1e9;
      for (let x = JETTY.x1 + 8; x < JETTY.x1 + 70; x += 1.5) for (let z = JETTY.z - 10; z < JETTY.z + 60; z += 1.5) {
        const c = creekAt(x, z); if (c.d < 3 && c.w > 12) { const d = Math.hypot(x - (JETTY.x1 + 12), z - (JETTY.z + 17)); if (d < bd) { bd = d; best = [x, z]; } }
      }
      best ||= [JETTY.x1 + 30, JETTY.z + 42];
      pos = new THREE.Vector3(best[0], WATER_S + 1.3, best[1]);
      look = new THREE.Vector3(JETTY.x0 + 8, 1.4, JETTY.z - 2);
      if (wild.tiger) {
        let tb = null, td = 1e9;
        const dx = look.x - pos.x, dz = look.z - pos.z, dl = Math.hypot(dx, dz), fx = dx / dl, fz = dz / dl;
        for (let t = 12; t < 40; t += 1) for (let lat = -26; lat <= 26; lat += 1) {
          const x = pos.x + fx * t - fz * lat, z = pos.z + fz * t + fx * lat, c = creekAt(x, z), s = c.d - c.w;
          if (s < 0.5 || s > 12 || heightAt(x, z) < WATER_S + 0.04) continue;
          const d = Math.abs(lat / t) * 0.5 + t * 0.09;
          if (d < td) { td = d; tb = [x, z]; }
        }
        if (tb) { wild.tiger.pos.set(tb[0], 0, tb[1]); wild.tiger.heading = Math.atan2(pos.x - tb[0], pos.z - tb[1]) + 0.9; wild.tiger.path = null; wild.tiger.state = 'idle'; wild.tiger.stateT = 4; }
      }
    }
    if (G.params.get('cam')) { const c = G.params.get('cam').split(',').map(Number); pos.set(c[0], c[1], c[2]); if (c.length >= 6) look.set(c[3], c[4], c[5]); }
    testView = { pos, look };
    if (G.params.get('ndebug')) console.log('[n] test cam', pos.toArray().map(Math.round), 'tiger', wild.tiger && wild.tiger.pos.toArray().map(Math.round));
    const ld = document.getElementById('loading'); if (ld) ld.style.display = 'none';
    G.playerPos = () => look;
    if (view !== 'village' && wild.tiger && G.params.get('roar') !== '0') setTimeout(() => wild.tiger.roar(), 3500);
  },
});
