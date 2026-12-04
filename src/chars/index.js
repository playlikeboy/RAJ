// Feature area: chars. Owner: the chars agent (docs/PLAN.md section 8).
// Skinned, animated, clothed people for RAJ.
//
// API (also on G.chars):
//   createCharacter(kindOrLook) -> Character | null
//     kindOrLook: an actors.js kind ('civ_m', 'police', ...), a look family ('bengali', 'sikh',
//     'coolie', ...), a story character ('arjun', 'imran', 'bhola', 'seth', 'mira', 'pike',
//     'ashcroft', 'linmei', 'zamindar', 'jack', 'munim'), a look object, or an old box style.
//   Character: { root, setState(name|null), update(dt), attach(slot, obj), detach(slot),
//     setWeapon(w), setProp(name), attack(), shoot(), reload(), throw(), hit(big), die(v),
//     surrender(), revive(), play(clip, {full, ts}), restyle(look), dispose(),
//     speed, aim, crouch, carry, airborne }   (see character.js)
//   look(kind) -> look object; STATES; LOOK_NAMES; ready()
import * as THREE from 'three';
import { register } from '../core/systems.js';
import { LIB, URL, prepare } from './lib.js';
import { Character, LIVE, STATES } from './character.js';
import { look, fromBoxStyle, LOOK_NAMES, STORY, KIND_LOOKS } from './looks.js';
import { PROP_NAMES } from './garments.js';

export { Character, STATES, look, LOOK_NAMES, LIVE };
export const ready = () => LIB.ready;

/** A new character for a kind, look family, story name, look object or old box style. */
export function createCharacter(k) {
  if (!LIB.ready) return null;
  let lk = null;
  if (typeof k === 'string') lk = look(k) || look('civ_m');
  else if (k && (k.outfit || k.body)) lk = k;
  else if (k) lk = fromBoxStyle(k);
  if (!lk) return null;
  try { return new Character(lk); } catch (e) { console.error('[chars] createCharacter', e); return null; }
}

const loaded = {};
const frustum = new THREE.Frustum(), pv = new THREE.Matrix4(), camPos = new THREE.Vector3();
let G = null, testCam = null, testT = 0;
const testChars = [];

register({
  name: 'chars',
  order: 5,
  // Loads and prepares everything before the title screen, so the player and every Ped
  // made afterwards get real bodies. If anything fails, actors.js keeps its box people.
  preload(assets) {
    if (/[?&]nochars\b/.test(location.search)) return; // box people, for comparisons
    const keys = ['male', 'female', 'maleLod', 'femaleLod', 'hair', 'anims'];
    assets.preload(async () => {
      const got = await Promise.all(keys.map((k) => assets.gltf(URL[k])));
      keys.forEach((k, i) => { loaded[k] = got[i]; });
      loaded.meta = await assets.json(URL.meta).catch(() => null);
      try { prepare(loaded); } catch (e) { console.error('[chars] prepare failed', e); LIB.ready = false; }
      // warm the garment and head-piece caches so street spawns do not hitch
      if (LIB.ready) for (const k of [...Object.keys(KIND_LOOKS), ...Object.keys(STORY)]) { const c = createCharacter(k); if (c) c.dispose(); }
    });
  },
  init(ctx) {
    G = ctx.G;
    G.chars = { createCharacter, look, STATES, LOOK_NAMES, PROPS: PROP_NAMES, ready, LIVE, LIB };
  },
  update(dt) {
    if (!LIB.ready || !G || !G.camera) return;
    const cam = G.camera;
    cam.updateMatrixWorld();
    pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); frustum.setFromProjectionMatrix(pv);
    camPos.setFromMatrixPosition(cam.matrixWorld);
    for (const c of LIVE) c.update(dt, camPos, frustum);
  },
  lateUpdate(dt) {
    // test line-up: repeat the one-shot actions
    if (testChars.length && (testT -= dt) <= 0) {
      testT = 2.2;
      for (const c of testChars) {
        if (c.testAct === 'punch') c.attack();
        else if (c.testAct === 'kick') { c.combo = 4; c.attack(); }
        else if (c.testAct === 'death') { if (c.dead) c.revive(); else c.die(c.combo++ % 3); }
      }
    }
    if (testCam && G) { G.camera.position.copy(testCam.pos); G.camera.lookAt(testCam.at); if (G.camera.fov !== 40) { G.camera.fov = 40; G.camera.updateProjectionMatrix(); } }
  },
  async test({ G: g }) {
    G = g;
    if (!LIB.ready) { console.error('[chars] not ready'); return; }
    // daylight; the loading overlay is only hidden by the title screen
    g.time = 9.5 * 60;
    const ld = document.getElementById('loading'); if (ld) ld.style.display = 'none';
    const p = g.player, base = p.pos.clone();
    const ang = Math.PI; // line-up along x, facing -z toward the camera
    const who = ['arjun', 'imran', 'bhola', 'seth', 'mira', 'pike', 'ashcroft', 'linmei', 'zamindar', 'jack', 'police', 'bengali_f'];
    const act = { arjun: 'walk', imran: 'talk', bhola: 'fold', seth: 'idle', mira: 'idle', pike: 'aim', ashcroft: 'idle', linmei: 'idle', zamindar: 'idle', jack: 'yes', police: 'idle', bengali_f: 'idle' };
    const q = (g.params && g.params.get('who')) || '';
    // ?test=chars&states=1: one look per state, to check the animations
    const STATE_SET = ['walk', 'jog', 'sprint', 'punch', 'kick', 'aim_rifle', 'hands_up', 'sit_ground', 'drink', 'dance', 'crouch_walk', 'death'];
    const states = g.params && g.params.get('states');
    const list = states ? STATE_SET.map((_, i) => who[i % who.length]) : q ? q.split(',') : who;
    const span = 1.05, x0 = base.x - ((list.length - 1) * span) / 2, z0 = base.z + 6;
    list.forEach((k, i) => {
      const c = createCharacter(k); if (!c) return;
      c.root.position.set(x0 + i * span, base.y, z0); c.root.rotation.y = ang;
      g.scene.add(c.root);
      const a = states ? STATE_SET[i] : act[k] || 'idle';
      c.testAct = a;
      if (a === 'walk') c.speed = 1.3; else if (a === 'jog') c.speed = 4.7; else if (a === 'sprint') c.speed = 7.4;
      else if (a === 'crouch_walk') { c.crouch = true; c.speed = 0.8; }
      else if (a === 'aim') { c.setWeapon('revolver'); c.setState('aim'); }
      else if (a === 'aim_rifle') { c.setWeapon('rifle'); c.aim = true; }
      else if (a === 'drink') { c.setProp('kulhar'); c.setState('drink'); }
      else if (!['punch', 'kick', 'death'].includes(a)) c.setState(a);
      testChars.push(c);
      if (k === 'police') c.setWeapon('lathi');
      if (k === 'ashcroft') c.setProp('stick');
    });
    p.model.visible = false;
    const view = (g.params && g.params.get('view')) || 'front';
    if (view === 'close') testCam = { pos: new THREE.Vector3(x0 + span * 1.5, base.y + 1.55, z0 - 2.6), at: new THREE.Vector3(x0 + span * 1.5, base.y + 1.3, z0) };
    else testCam = { pos: new THREE.Vector3(base.x, base.y + 1.6, z0 - 9.5), at: new THREE.Vector3(base.x, base.y + 0.95, z0) };
    // close-ups for screenshots: G.chars.view(i, dist, height, side)
    g.chars.view = (i, d = 2.8, y = 1.0, sd = 0, back = 0) => { const x = x0 + i * span; testCam = { pos: new THREE.Vector3(x + sd, base.y + y + 0.2, back ? z0 + d : z0 - d), at: new THREE.Vector3(x, base.y + y, z0) }; };
    g.chars.freeCam = () => { testCam = null; g.player.model.visible = true; g.cutscene = false; testChars.length = 0; };
    g.chars.viewAll = () => { testCam = { pos: new THREE.Vector3(base.x, base.y + 1.6, z0 - 9.5), at: new THREE.Vector3(base.x, base.y + 0.95, z0) }; };
    const cx = g.params && g.params.get('cx');
    if (cx) { const i = +cx; testCam = { pos: new THREE.Vector3(x0 + i * span, base.y + 1.5, z0 - 1.6), at: new THREE.Vector3(x0 + i * span, base.y + 1.35, z0) }; }
    const side = g.params && g.params.get('side');
    if (side) { const i = +side; testCam = { pos: new THREE.Vector3(x0 + i * span + 2.2, base.y + 1.2, z0), at: new THREE.Vector3(x0 + i * span, base.y + 1.0, z0) }; }
    g.cutscene = true; // keep the peds and police calm
  },
});
