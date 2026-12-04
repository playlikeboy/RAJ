import * as THREE from 'three';
import { G } from './state.js';
import './audio.js';
import { buildWorld, updateWorld } from './world.js';
import { PLACES } from './map/nav.js'; // [city]
import { updatePeds } from './actors.js';
import { updateVehicles } from './vehicles.js';
import { initGame, initSky, updateGame, updateCamera, adaptQuality, placePamphlets, clearHeat, SAFEHOUSE } from './game.js';
import { showWeapon } from './actors.js';
import { initUI, beginUI, updateUI } from './ui.js';
import { updateMissions, startMission, resetMissions, MISSIONS, _M } from './missions.js';
import { SYSTEMS, each, eachAsync, renderOverride } from './core/systems.js';
import * as assets from './core/assets.js';
import './systems.js';

const SAVE_KEY = 'raj1940.save.v1';
const $ = (id) => document.getElementById(id);
let locked = false, everLocked = false, last = 0;

async function init() {
  const renderer = (G.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }));
  const phone = matchMedia('(pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, phone ? 1.25 : 1.5));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  $('game').appendChild(renderer.domElement);
  G.scene = new THREE.Scene();
  G.camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.25, 1500);
  G.camera.position.set(-36, 30, -330);

  initUI();
  // title buttons work from the first frame; a click during loading starts the game once ready
  $('new').onclick = () => { if (!localStorage.getItem(SAVE_KEY) || confirm('Start a new game? Your saved game will be replaced when you next save.')) startGame(false); };
  $('continue').onclick = () => startGame(true);
  // feature areas queue their files, then everything loads behind one progress bar
  G.assets = assets; G.params = new URLSearchParams(location.search);
  for (const sys of SYSTEMS) if (sys.preload) { try { sys.preload(assets); } catch (e) { console.error(`[${sys.name}.preload]`, e); } }
  const bar = document.getElementById('loading');
  await assets.loadQueued((d, t) => { if (bar && t) bar.textContent = `Building Calcutta… ${Math.round((d / t) * 100)}%`; });
  buildWorld(G.scene);
  initSky();
  initGame();
  await eachAsync('init', { THREE, G, assets });
  bindInput(); bindTouch();
  G.player.pos.set(PLACES.howrah_station.x, 0, PLACES.howrah_station.z);
  G.cam.yaw = Math.PI; G.time = 8 * 60;
  const test = G.params.get('test');
  const tsys = test && SYSTEMS.find((x) => x.name === test);
  if (tsys && tsys.test) { if (bar) bar.style.display = 'none'; G.ui.hideTitle(); G.started = true; G.paused = false; await tsys.test({ THREE, G, assets }); }
  else G.ui.showTitle(!!localStorage.getItem(SAVE_KEY));
  G.ready = true;
  requestAnimationFrame(loop);
  if (pendingStart !== null && !tsys) startGame(pendingStart);
}

// ---- Save / load -----------------------------------------------------------
G.saveGame = () => {
  const p = G.player;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...G.save, money: G.money, owned: p.owned, ammo: p.ammo, clip: p.clip, cur: p.cur, time: G.time })); } catch (e) { /* storage unavailable */ }
};
function clearWorld() {
  resetMissions();
  for (const p of [...G.peds]) p.remove();
  for (const v of [...G.vehicles]) v.remove();
  const p = G.player;
  p.vehicle = null; p.lastVehicle = null; p.dead = false; p.hp = p.maxHp; p.model.visible = true; p.model.rotation.set(0, 0, 0);
  clearHeat(); G.cutscene = false; G.rain = false;
}
let pendingStart = null;
function startGame(cont) {
  // the title is up while Calcutta still loads: remember the click, start when ready
  if (!G.ready) { pendingStart = cont; const b = document.getElementById('loading'); if (b) b.style.display = ''; return; }
  G.sfx.init();
  if (G.touch) { try { const r = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (r && r.catch) r.catch(() => {}); if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* not allowed */ } }
  clearWorld();
  const p = G.player;
  let s = null;
  if (cont) { try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { s = null; } }
  if (s) {
    G.save = { mission: s.mission || 0, pamphlets: s.pamphlets || [], done: !!s.done };
    G.money = s.money || 0; p.owned = s.owned || { fist: true }; p.ammo = { revolver: 0, rifle: 0, tommy: 0, bomb: 0, ...s.ammo }; p.clip = { revolver: 0, rifle: 0, tommy: 0, ...s.clip };
    p.cur = p.owned[s.cur] ? s.cur : 'fist'; G.time = s.time || 480;
    p.pos.set(SAFEHOUSE.x, 0, SAFEHOUSE.z + 2.5); G.cam.yaw = 0;
  } else {
    G.save = { mission: 0, pamphlets: [], done: false };
    G.money = 0; p.owned = { fist: true }; p.ammo = { revolver: 0, rifle: 0, tommy: 0, bomb: 0 }; p.clip = { revolver: 0, rifle: 0, tommy: 0 }; p.cur = 'fist';
    p.pos.set(PLACES.howrah_station.x, 0, PLACES.howrah_station.z); G.cam.yaw = Math.PI * 0.75; G.time = 480;
  }
  showWeapon(p.ch, p.cur);
  placePamphlets();
  G.started = true; G.paused = false;
  G.ui.hideTitle(); G.ui.pause(false); G.ui.fade(0);
  lock();
  each('onStart', !!s);
  if (!s || G.save.mission === 0) startMission(0);
  else if (G.save.mission >= MISSIONS.length) G.ui.toast('The story is told. Calcutta is yours to roam.');
}
function lock() { if (G.touch) return; const c = G.renderer.domElement; if (c.requestPointerLock) { try { const r = c.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* ignore */ } } }
function setPause(on) {
  if (!G.started) return;
  G.paused = on; G.ui.pause(on);
  if (on) { G.keys = {}; G.mouse.l = G.mouse.r = false; if (document.pointerLockElement) document.exitPointerLock(); } else lock();
}

// ---- Input -----------------------------------------------------------------
function bindInput() {
  addEventListener('keydown', (e) => {
    if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (!e.repeat) G.pressed[e.code] = true;
    G.keys[e.code] = true;
    if (e.code === 'KeyP' && G.started) setPause(!G.paused);
  });
  addEventListener('keyup', (e) => { G.keys[e.code] = false; });
  addEventListener('blur', () => { G.keys = {}; G.mouse.l = G.mouse.r = false; });
  addEventListener('mousemove', (e) => { if (locked && !G.paused) { G.mouse.dx += e.movementX; G.mouse.dy += e.movementY; } });
  addEventListener('mousedown', (e) => {
    if (!G.started || G.paused) return;
    if (!locked && !G.menuOpen) lock();
    if (e.button === 0) { G.mouse.l = true; G.mouse.lp = true; } else if (e.button === 2) G.mouse.r = true;
  });
  addEventListener('mouseup', (e) => { if (e.button === 0) G.mouse.l = false; else if (e.button === 2) G.mouse.r = false; });
  addEventListener('wheel', (e) => { G.mouse.wheel = e.deltaY; }, { passive: true });
  addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('pointerlockchange', () => {
    locked = !!document.pointerLockElement;
    if (locked) everLocked = true;
    else if (everLocked && G.started && !G.paused && !G.menuOpen && !G.ui.mapOpen()) setPause(true); // Esc pressed
  });
  addEventListener('resize', () => { G.renderer.setSize(innerWidth, innerHeight); G.camera.aspect = innerWidth / innerHeight; G.camera.updateProjectionMatrix(); });
  $('mclose').onclick = () => G.ui.closeMenu();
  $('resume').onclick = () => setPause(false);
  $('mute').onclick = (e) => { e.target.textContent = 'SOUND: ' + (G.sfx.mute() ? 'OFF' : 'ON'); };
  $('quit').onclick = () => { if (!G.missionActive()) G.saveGame(); G.started = false; G.paused = true; G.ui.pause(false); clearWorld(); G.ui.showTitle(!!localStorage.getItem(SAVE_KEY)); };
}

function bindTouch() {
  G.touch = matchMedia('(pointer: coarse)').matches;
  if (!G.touch) return;
  document.body.classList.add('touch');
  const layer = $('touch'), stick = $('stick'), knob = stick.firstElementChild;
  let sid = null, sx = 0, sy = 0, lid = null, lx = 0, ly = 0;
  const btn = (t) => (t.target.closest ? t.target.closest('.tb') : null);
  layer.addEventListener('touchstart', (e) => {
    e.preventDefault(); G.sfx.init();
    for (const t of e.changedTouches) {
      const b = btn(t);
      if (b) {
        const d = b.dataset;
        if (d.k) { G.pressed[d.k] = true; G.keys[d.k] = true; if (d.k === 'KeyP') setPause(!G.paused); }
        if (d.m) { G.mouse.l = true; }
        if (d.t) { G.mouse.r = !G.mouse.r; b.classList.toggle('on', G.mouse.r); }
        if (d.w) G.mouse.wheel = 1;
        b.classList.add('on'); continue;
      }
      G.mouse.lp = true;
      if (t.clientX < innerWidth * 0.42 && sid === null) { sid = t.identifier; sx = t.clientX; sy = t.clientY; stick.style.display = 'block'; stick.style.left = sx + 'px'; stick.style.top = sy + 'px'; knob.style.transform = ''; }
      else if (lid === null) { lid = t.identifier; lx = t.clientX; ly = t.clientY; }
    }
  }, { passive: false });
  layer.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === sid) {
        let dx = t.clientX - sx, dy = t.clientY - sy; const d = Math.hypot(dx, dy), m = 52;
        if (d > m) { dx *= m / d; dy *= m / d; }
        knob.style.transform = `translate(${dx}px,${dy}px)`; G.axis.x = dx / m; G.axis.y = -dy / m;
      } else if (t.identifier === lid) { G.mouse.dx += (t.clientX - lx) * 2.4; G.mouse.dy += (t.clientY - ly) * 2.4; lx = t.clientX; ly = t.clientY; }
    }
  }, { passive: false });
  const end = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === sid) { sid = null; G.axis.x = G.axis.y = 0; stick.style.display = 'none'; }
      else if (t.identifier === lid) lid = null;
      else { const b = btn(t); if (b) { const d = b.dataset; if (d.k) G.keys[d.k] = false; if (d.m) G.mouse.l = false; if (!d.t) b.classList.remove('on'); } }
    }
  };
  layer.addEventListener('touchend', end); layer.addEventListener('touchcancel', end);
  for (const id of ['card']) $(id).addEventListener('touchstart', () => { G.mouse.lp = true; });
}

// ---- Loop ------------------------------------------------------------------
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
  const run = G.started && !G.paused && !G.menuOpen && !G.ui.mapOpen() && !G.ui.cardActive();
  beginUI();
  G.dt = run ? dt : 0;
  if (run) {
    for (let k = G.debugSteps || 1; k > 0; k--) { // debugSteps > 1 fast-forwards the simulation (tests)
      G.clock += dt;
      updateGame(dt);
      updateVehicles(dt);
      updatePeds(dt);
      each('update', dt);
      if (k > 1) { updateMissions(dt); G.pressed = {}; }
    }
    updateCamera(dt);
    updateWorld(dt);
    adaptQuality(dt);
    each('lateUpdate', dt);
  } else if (!G.started) { // slow orbit behind the title screen
    const a = now * 0.00004;
    G.camera.position.set(Math.sin(a) * 260, 90, 200 + Math.cos(a) * 260); G.camera.lookAt(0, 0, 150);
    updateWorld(dt);
  }
  // mission scripts keep ticking through cards so that their dismissal resolves
  if (G.started && !G.paused && !G.menuOpen && !G.ui.mapOpen()) updateMissions(G.dt);
  updateUI(dt, G.dt);
  const ro = renderOverride();
  if (ro) ro.render(dt); else G.renderer.render(G.scene, G.camera);
  G.pressed = {}; G.mouse.dx = G.mouse.dy = 0; G.mouse.lp = false; G.mouse.wheel = 0;
}

window.G = G;
window.RAJ = { startMission, startGame, M: _M, SYSTEMS };
init();
