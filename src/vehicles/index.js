// Feature area: vehicles. Owner: the vehicles agent (docs/PLAN.md section 8).
// Registers materials and textures, effects, tram tracks, the cinematic chase camera (C),
// and the ?test=vehicles showroom (&view=night | train | drive).
import * as THREE from 'three';
import { register } from '../core/systems.js';
import { G } from '../state.js';
import * as W from '../world.js';
import * as L from '../map/layout.js';
import { roadPoint } from '../map/nav.js'; // [city]
import { Vehicle, SPECS, spawnTram, spawnTrain, tramLinesNow, railLinesNow, railState, vcfg, waterAt } from '../vehicles.js';
import { loadTextures, makeEnv, updateMats } from './mats.js';
import { initFx, updateFx, updateBeams, clearDebris } from './fx.js';
import { Line, buildTrack, opt } from './rail.js';

const cc = { mode: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), init: false, roll: 0 };
let testCam = null;
const MODES = ['Camera: normal', 'Camera: cinematic chase', 'Camera: high chase'];

function chaseCam(dt) {
  const v = G.player && G.player.vehicle, cam = G.camera;
  if (G.pressed.KeyV && v && !G.cutscene) { cc.mode = (cc.mode + 1) % 3; cc.init = false; G.ui.toast && G.ui.toast(MODES[cc.mode]); }
  if (!v || cc.mode === 0 || G.cutscene || G.player.dead) { cc.init = false; return; }
  const h = v.heading, sp = Math.abs(v.fs), S = v.spec;
  const velH = sp > 3 ? Math.atan2(v.vx, v.vz) : h;
  let d = velH - h; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const ch = h + (v.fs < -1 ? 0 : d * 0.55), fx = Math.sin(ch), fz = Math.cos(ch), lx = Math.cos(ch), lz = -Math.sin(ch);
  const D = S.cam * (cc.mode === 1 ? 1.05 : 1.7) + sp * 0.08, H = cc.mode === 1 ? 1.1 + S.cam * 0.1 : S.cam * 0.95, side = Math.max(-2.2, Math.min(2.2, -v.yaw * 1.4));
  // smooth the offset in the vehicle's frame, so the camera never falls behind at speed
  const ox = -fx * D + lx * side, oz = -fz * D + lz * side;
  if (!cc.init) { cc.pos.set(ox, H, oz); cc.look.set(0, 1, 0); cc.init = true; }
  const k = 1 - Math.exp(-(cc.mode === 1 ? 3.4 : 2.4) * dt);
  cc.pos.x += (ox - cc.pos.x) * k; cc.pos.y += (H - cc.pos.y) * k; cc.pos.z += (oz - cc.pos.z) * k;
  let px = v.pos.x + cc.pos.x, pz = v.pos.z + cc.pos.z;
  const py = v.pos.y + cc.pos.y;
  // keep the camera out of buildings: slide it toward the vehicle
  for (let i = 0; i < 8 && W.colH && W.colH(px, pz) > py - 0.4; i++) { px += (v.pos.x - px) * 0.25; pz += (v.pos.z - pz) * 0.25; }
  const ahead = 3 + sp * 0.35, kl = 1 - Math.exp(-5 * dt);
  cc.look.x += (Math.sin(h) * ahead - cc.look.x) * kl; cc.look.z += (Math.cos(h) * ahead - cc.look.z) * kl; cc.look.y = cc.mode === 1 ? 1.1 : 0.6;
  const sh = G.cam.shake || 0;
  cam.position.set(px + (Math.random() - 0.5) * sh, Math.max(0.5, py + (Math.random() - 0.5) * sh), pz + (Math.random() - 0.5) * sh);
  cam.lookAt(v.pos.x + cc.look.x, v.pos.y + cc.look.y, v.pos.z + cc.look.z);
  cc.roll += (Math.max(-0.07, Math.min(0.07, -v.yaw * v.fs * 0.004)) - cc.roll) * (1 - Math.exp(-3 * dt));
  cam.rotateZ(cc.roll);
  const fov = (cc.mode === 1 ? 52 : 58) + Math.min(16, sp * 0.45);
  if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = fov; cam.updateProjectionMatrix(); }
}

register({
  name: 'vehicles',
  order: 40,
  preload(assets) { assets.preload(() => loadTextures(assets)); },
  init() {
    makeEnv(G.renderer);
    initFx(G.scene);
    for (const line of tramLinesNow()) buildTrack(G.scene, line, 'tram');
    if (opt(L, 'RAIL_LINES')) for (const line of railLinesNow()) buildTrack(G.scene, line, 'rail');
    G.vehiclesAPI = { Vehicle, SPECS, spawnTram, spawnTrain, tramLines: tramLinesNow, railLines: railLinesNow, waterAt, chaseCam: cc };
  },
  onStart() { clearDebris(); },
  update(dt) {
    updateMats(G);
    updateFx(dt);
    updateBeams(G.vehicles, G.night || 0);
  },
  lateUpdate(dt) {
    if (testCam) { testCam(dt); return; }
    chaseCam(dt);
  },
  test: showroom,
});

// ---- test scenes ------------------------------------------------------------------
async function showroom() {
  const view = G.params.get('view') || 'showroom';
  const ld = document.getElementById('loading'); if (ld) ld.style.display = 'none';
  vcfg.ambient = false; railState.tramsPerLine = 0; railState.trainEvery = 1e9;
  const p = G.player; p.model.visible = false;
  G.time = view === 'night' ? 21 * 60 : 10 * 60 + 30;
  const cam = G.camera;
  if (view === 'train') {
    const line = railLinesNow()[0];
    const tr = spawnTrain(line, { s: 150, dir: 1, max: 5, coaches: 3, endMode: 'reverse' });
    tr.speed = 4;
    p.pos.set(line.pts[0].x + 160, 0, line.pts[0].z + 12);
    testCam = () => { const lo = tr.cars[0]; cam.position.set(lo.pos.x + 9, 3.2, lo.pos.z - 8.5); cam.lookAt(lo.pos.x - 3, 2.2, lo.pos.z); setFov(55); };
    return;
  }
  if (view === 'drive') {
    const rp = roadPoint(-150, 300), x = rp.x, z = rp.z; // [city] Chowringhee Road, heading south
    const car = new Vehicle('roadster', x, z, rp.heading, { color: '#8c1c1c' });
    car.hp = 45;
    G.enterVehicle(car); cc.mode = 1; cc.init = false;
    G.debugSteps = 6; // fast-forward: software rendering in tests is slow
    let t = 0;
    testCam = (dt) => { t += dt; G.keys.KeyW = true; G.keys.KeyA = t > 2.2 && t < 3.4; G.keys.Space = t > 2.4 && t < 3.0; chaseCam(dt); };
    return;
  }
  // showroom on the quay, boats in front, a tram passing behind
  const cx = -72, zq = 446;
  const front = ['bicycle', 'rickshaw', 'tonga', 'roadster', 'sedan', 'taxi', 'police', 'limo'];
  const back = ['van', 'lorry', 'armylorry'];
  const fx0 = cx - 12.5, row = [];
  front.forEach((t, i) => { const v = new Vehicle(t, fx0 + i * 3.6, zq - (t === 'tonga' ? 0.6 : 0), -0.42, { variant: i }); row.push(v); });
  back.forEach((t, i) => { const v = new Vehicle(t, cx - 6 + i * 5, 435.5, -0.5, { variant: i }); row.push(v); });
  const tl = new Line([[cx - 160, 429], [cx + 160, 429]], { name: 'showroom' });
  buildTrack(G.scene, tl, 'tram');
  const tram = spawnTram(tl, 120, { max: 4.5, stopEvery: 0 }); tram.dir = 1; tram.speed = 3;
  const boat = new Vehicle('nouka', cx - 9, 458.6, Math.PI / 2, {}); boat.setRoute([{ x: cx + 80, z: 458.6 }], 1.3); boat.fs = 1; boat.vx = 1;
  const launch = new Vehicle('launch', cx + 30, 468, -Math.PI / 2, {}); launch.setRoute([{ x: cx - 90, z: 468 }], 3.5); launch.vx = -2; launch.fs = 2;
  for (const v of row) v.driver = true; // show the riders (and, at night, the lamps)
  p.pos.set(cx + 45, 0, 440);
  const views = {
    showroom: [[cx, 3.4, 471], [cx, 1.0, 442], 56],
    night: [[cx, 3.4, 471], [cx, 1.0, 442], 56],
    close: [[cx - 1.5, 2.3, 454.5], [cx + 2.5, 0.9, 445], 50],
    carts: [[fx0 + 2, 2.2, 454], [fx0 + 3.5, 1.0, 445], 52],
    trucks: [[cx + 4, 2.6, 446.5], [cx, 1.4, 436], 55],
    water: [[cx + 2, 4.5, 484], [cx - 4, 0.8, 462], 55],
  };
  const [cp, lp, fv] = views[view] || views.showroom;
  testCam = () => { cam.position.set(...cp); cam.lookAt(...lp); setFov(fv); };
}
function setFov(f) { if (Math.abs(G.camera.fov - f) > 0.01) { G.camera.fov = f; G.camera.updateProjectionMatrix(); } }
