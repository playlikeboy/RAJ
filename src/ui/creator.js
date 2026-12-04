// Creator tools for streamers and video makers:
//   photo mode (K)        free camera, filters, time of day, DOF, letterbox, save PNG
//   clip recorder (L)     records the canvas plus game audio until L again, saves a file
//   instant replay (J)    two staggered recorders keep the last 30-60 s; J saves it
//   cinematic camera (C)  cycles off / chase / drone / handheld
// The REC indicator is DOM, so it never appears in the recorded video.
import * as THREE from 'three';
import { G } from '../state.js';
import { renderOverride } from '../core/systems.js';
import { S, set as setSetting } from './settings.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`; };
function download(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const toast = (t) => G.ui.toast?.(t);

// ---- Game audio tap ------------------------------------------------------------
// Every node any area connects to an AudioContext's speakers is also connected to a
// MediaStream destination, so recordings carry the full mix without audio-area hooks.
const taps = new WeakMap();
let lastTap = null;
function tapFor(ctx) {
  let t = taps.get(ctx);
  if (!t && ctx.createMediaStreamDestination) { t = ctx.createMediaStreamDestination(); taps.set(ctx, t); }
  if (t) lastTap = t;
  return t;
}
if (typeof AudioNode !== 'undefined' && typeof AudioDestinationNode !== 'undefined' && !AudioNode.prototype.__rajTap) {
  const orig = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    const r = orig.call(this, dest, ...rest);
    if (dest instanceof AudioDestinationNode) { try { const t = tapFor(this.context); if (t) orig.call(this, t); } catch (e) { /* ignore */ } }
    return r;
  };
  AudioNode.prototype.__rajTap = true;
}
/** The recordable game audio as a MediaStream (null before any sound played). */
export const audioStream = () => G.audio?.stream?.() || lastTap?.stream || null;

// ---- Recorder ------------------------------------------------------------------
const MIMES = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
let mime = null, vstream = null;
function canRecord() { return typeof MediaRecorder !== 'undefined' && G.renderer && G.renderer.domElement.captureStream; }
function pickMime() {
  if (mime !== null) return mime;
  mime = MIMES.find((m) => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } }) || '';
  return mime;
}
const ext = () => (pickMime().includes('mp4') ? 'mp4' : 'webm');
function mediaStream() {
  if (!vstream) vstream = G.renderer.domElement.captureStream(60);
  const tracks = [...vstream.getVideoTracks()];
  const a = audioStream(); if (a) tracks.push(...a.getAudioTracks());
  return new MediaStream(tracks);
}
class Take {
  constructor(bps) {
    this.chunks = []; this.t0 = performance.now();
    const o = { videoBitsPerSecond: bps, audioBitsPerSecond: 160000 }; if (pickMime()) o.mimeType = pickMime();
    this.rec = new MediaRecorder(mediaStream(), o);
    this.rec.ondataavailable = (e) => { if (e.data && e.data.size) this.chunks.push(e.data); };
    this.rec.start(1000);
  }
  age() { return (performance.now() - this.t0) / 1000; }
  finish() {
    return new Promise((res) => {
      this.rec.onstop = () => res(new Blob(this.chunks, { type: this.rec.mimeType || pickMime() || 'video/webm' }));
      try { this.rec.stop(); } catch (e) { res(new Blob(this.chunks)); }
    });
  }
  discard() { this.rec.ondataavailable = null; try { this.rec.stop(); } catch (e) { /* ignore */ } this.chunks = []; }
}

let take = null;
export const isRecording = () => !!take;
export function toggleRecord() {
  if (take) {
    const t = take, secs = Math.round(t.age()); take = null; recUI();
    t.finish().then((b) => { const n = `RAJ-clip-${stamp()}.${ext()}`; download(b, n); toast(`Clip saved (${secs} s): ${n}`); });
    return false;
  }
  if (!canRecord()) { toast('Recording is not supported in this browser.'); return false; }
  try { take = new Take(10e6); } catch (e) { console.error('[ui] recorder', e); toast('Could not start recording.'); take = null; return false; }
  toast('Recording. Press L to stop and save the clip.');
  recUI(); return true;
}

// Instant replay: slot B starts 30 s after slot A, each restarts after 60 s, so the oldest
// slot always holds at least the last 30 s once the buffer has warmed up.
const slots = [null, null];
let replayOn = false, replayIv = null;
function replayTick() {
  const want = S.replay && G.started && canRecord();
  if (!want) { if (replayOn) { slots.forEach((s, i) => { if (s) s.discard(); slots[i] = null; }); replayOn = false; recUI(); } return; }
  replayOn = true;
  try {
    if (!slots[0]) slots[0] = new Take(4e6);
    if (!slots[1] && slots[0].age() >= 30) slots[1] = new Take(4e6);
    for (let i = 0; i < 2; i++) if (slots[i] && slots[i].age() >= 60) { slots[i].discard(); slots[i] = new Take(4e6); }
  } catch (e) { console.error('[ui] replay', e); setSetting('replay', false); toast('Instant replay is not supported here.'); }
  recUI();
}
export function saveReplay() {
  if (!canRecord()) { toast('Recording is not supported in this browser.'); return; }
  if (!S.replay) { setSetting('replay', true); replayTick(); toast('Instant replay is on. Press J any time to save the last 30 seconds.'); return; }
  const i = slots[1] && slots[1].age() > (slots[0]?.age() || 0) ? 1 : 0, s = slots[i];
  if (!s || s.age() < 3) { toast('The replay buffer is still filling.'); return; }
  const secs = Math.round(s.age());
  slots[i] = new Take(4e6);
  s.finish().then((b) => { const n = `RAJ-replay-${stamp()}.${ext()}`; download(b, n); toast(`Replay saved (last ${secs} s): ${n}`); });
}

function recUI() {
  $('rec').style.display = take || replayOn ? 'flex' : 'none';
  $('recLive').classList.toggle('on', !!take);
  $('recReplay').classList.toggle('on', replayOn && !take);
}
function recFrame() {
  if (!take) return;
  const s = Math.floor(take.age());
  $('recLive').querySelector('.t').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// ---- Cinematic camera ---------------------------------------------------------------
const CINE = ['Game', 'Chase', 'Drone', 'Handheld'];
const cine = { mode: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), init: false, t: 0, fov: 62 };
export function cycleCinematic(to) {
  cine.mode = to !== undefined ? to : (cine.mode + 1) % CINE.length; cine.init = false;
  toast(cine.mode ? `Cinematic camera: ${CINE[cine.mode]} (C to change)` : 'Cinematic camera off');
  return CINE[cine.mode];
}
function cineUpdate(dt) {
  const cam = G.camera, pp = G.playerPos(), v = G.player.vehicle, h = v ? v.heading : G.player.heading;
  const fx = Math.sin(h), fz = Math.cos(h); cine.t += dt;
  let px, py, pz, k = 3, ly = 1.3;
  if (cine.mode === 1) { const b = v ? 9.5 : 5.5; px = pp.x - fx * b; pz = pp.z - fz * b; py = pp.y + (v ? 1.6 : 1.1); cine.fov = 46; k = 2.6; }
  else if (cine.mode === 2) { const a = cine.t * 0.11, r = v ? 34 : 24; px = pp.x + Math.sin(a) * r; pz = pp.z + Math.cos(a) * r; py = pp.y + (v ? 26 : 18); cine.fov = 40; k = 1.4; ly = 0.5; }
  else { px = pp.x - fx * 3.4 + fz * 1.3; pz = pp.z - fz * 3.4 - fx * 1.3; py = pp.y + 1.7; cine.fov = 54; k = 4.5; }
  if (!cine.init) { cine.pos.set(px, py, pz); cine.look.set(pp.x, pp.y + ly, pp.z); cine.init = true; }
  const a = 1 - Math.exp(-k * dt), b = 1 - Math.exp(-7 * dt);
  cine.pos.x += (px - cine.pos.x) * a; cine.pos.y += (py - cine.pos.y) * a; cine.pos.z += (pz - cine.pos.z) * a;
  cine.look.x += (pp.x - cine.look.x) * b; cine.look.y += (pp.y + ly - cine.look.y) * b; cine.look.z += (pp.z - cine.look.z) * b;
  cam.position.copy(cine.pos);
  if (cine.mode === 3) { // handheld: layered slow sway
    const t = cine.t;
    cam.position.x += Math.sin(t * 1.3) * 0.05 + Math.sin(t * 3.1) * 0.02;
    cam.position.y += Math.sin(t * 1.7 + 1) * 0.04 + Math.sin(t * 4.3) * 0.015;
    cam.lookAt(cine.look.x + Math.sin(t * 0.9) * 0.12, cine.look.y + Math.sin(t * 1.4) * 0.07, cine.look.z);
  } else cam.lookAt(cine.look);
}

// ---- Photo mode -------------------------------------------------------------------
export const FILTERS = [
  ['none', 'Natural', ''],
  ['sepia', '1940', 'sepia(.65) contrast(1.08) brightness(1.02) saturate(.9)'],
  ['noir', 'Noir', 'grayscale(1) contrast(1.35) brightness(.95)'],
  ['techni', 'Technicolor', 'saturate(1.55) contrast(1.1)'],
  ['faded', 'Faded', 'contrast(.85) brightness(1.08) saturate(.7) sepia(.15)'],
  ['monsoon', 'Monsoon', 'saturate(.75) hue-rotate(-12deg) brightness(.92) contrast(1.05)'],
  ['dusk', 'Golden', 'sepia(.25) saturate(1.3) hue-rotate(-8deg) brightness(1.05)'],
];
const ph = { on: false, yaw: 0, pitch: 0, fov: 50, gameFov: 62, filter: 0, time0: 0, drag: false, lx: 0, ly: 0, dof: false, focus: 10, bars: false, vign: true, grain: false, panel: true };
const _e = new THREE.Euler(0, 0, 0, 'YXZ');
export const photoActive = () => ph.on;

function setTime(m) {
  G.time = ((m % 1440) + 1440) % 1440;
  if (G.render?.setTime) G.render.setTime(G.time); else G.updateSky?.(0);
  $('pTimeO').textContent = `${String(Math.floor(G.time / 60)).padStart(2, '0')}:${String(Math.floor(G.time % 60)).padStart(2, '0')}`;
}
function photoSync() {
  const f = FILTERS[ph.filter];
  G.renderer.domElement.style.filter = f[2];
  for (const c of $('pFilters').children) c.classList.toggle('on', +c.dataset.i === ph.filter);
  $('pFov').value = ph.fov; $('pFovO').textContent = Math.round(ph.fov) + '°';
  $('pFoc').value = ph.focus; $('pFocO').textContent = ph.focus.toFixed(1) + ' m';
  $('pDof').classList.toggle('on', ph.dof); $('pBars').classList.toggle('on', ph.bars);
  $('pVign').classList.toggle('on', ph.vign); $('pGrain').classList.toggle('on', ph.grain);
  const hasDof = !!G.render?.setDOF;
  $('pDofRow').style.display = hasDof ? '' : 'none'; $('pFocRow').style.display = hasDof && ph.dof ? '' : 'none';
  if (hasDof) G.render.setDOF(ph.dof, ph.focus);
  $('bars').className = ph.bars ? 'layer on' : 'layer';
  document.body.classList.toggle('vign', ph.vign); document.body.classList.toggle('grain', ph.grain);
  $('photo').classList.toggle('min', !ph.panel);
}
export function photoMode(on = !ph.on) {
  if (on === ph.on) return ph.on;
  const cam = G.camera;
  if (on) {
    if (!G.started || G.menuOpen || G.ui.cardActive?.() || G.ui.mapOpen?.()) return false;
    ph.on = true; G.menuOpen = true; // freezes the simulation; main.js will not auto-pause
    if (document.pointerLockElement) document.exitPointerLock();
    ph.gameFov = fovSaved ?? cam.fov; fovSaved = null;
    _e.setFromQuaternion(cam.quaternion, 'YXZ'); ph.yaw = _e.y; ph.pitch = _e.x; ph.fov = cam.fov;
    ph.time0 = G.time; $('pTime').value = Math.round(G.time); setTime(G.time);
    ph.panel = true;
    document.body.classList.add('photo'); $('photo').style.display = 'flex';
    photoSync();
  } else {
    ph.on = false; G.menuOpen = false;
    document.body.classList.remove('photo', 'vign', 'grain'); $('photo').style.display = 'none';
    G.renderer.domElement.style.filter = ''; $('bars').className = 'layer';
    G.render?.setDOF?.(false);
    setTime(ph.time0);
    cam.fov = ph.gameFov; cam.updateProjectionMatrix();
  }
  return ph.on;
}
const _f = new THREE.Vector3(), _r = new THREE.Vector3();
function photoUpdate(dt) {
  const cam = G.camera, k = G.keys;
  ph.yaw -= G.mouse.dx * 0.0024; ph.pitch = clamp(ph.pitch - G.mouse.dy * 0.0022, -1.5, 1.5);
  if (G.mouse.wheel) { ph.fov = clamp(ph.fov + Math.sign(G.mouse.wheel) * 3, 15, 100); photoSync(); }
  const sp = (k.ShiftLeft || k.ShiftRight ? 18 : 5) * dt;
  _f.set(-Math.sin(ph.yaw) * Math.cos(ph.pitch), Math.sin(ph.pitch), -Math.cos(ph.yaw) * Math.cos(ph.pitch));
  _r.set(Math.cos(ph.yaw), 0, -Math.sin(ph.yaw));
  const p = cam.position;
  if (k.KeyW) p.addScaledVector(_f, sp); if (k.KeyS) p.addScaledVector(_f, -sp);
  if (k.KeyD) p.addScaledVector(_r, sp); if (k.KeyA) p.addScaledVector(_r, -sp);
  if (k.KeyE) p.y += sp; if (k.KeyQ) p.y -= sp;
  const pp = G.playerPos(), dx = p.x - pp.x, dz = p.z - pp.z, d = Math.hypot(dx, dz), L = 150;
  if (d > L) { p.x = pp.x + (dx / d) * L; p.z = pp.z + (dz / d) * L; }
  p.y = clamp(p.y, 0.25, 220);
  _e.set(ph.pitch, ph.yaw, 0, 'YXZ'); cam.quaternion.setFromEuler(_e);
  if (Math.abs(cam.fov - ph.fov) > 0.01) { cam.fov = ph.fov; cam.updateProjectionMatrix(); }
}
let grainPat = null;
export function savePhoto() {
  const r = G.renderer, ro = renderOverride();
  try { if (ro) ro.render(0); else r.render(G.scene, G.camera); } catch (e) { console.error('[ui] photo render', e); }
  const src = r.domElement, W = src.width, H = src.height, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const f = FILTERS[ph.filter][2]; if (f && 'filter' in g) g.filter = f;
  g.drawImage(src, 0, 0); g.filter = 'none';
  if (ph.vign) { const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) / 2); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.7)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  if (ph.grain) {
    if (!grainPat) { const n = document.createElement('canvas'); n.width = n.height = 128; const x = n.getContext('2d'), id = x.createImageData(128, 128); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } x.putImageData(id, 0, 0); grainPat = n; }
    g.globalAlpha = 0.1; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(grainPat, 'repeat'); g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  if (ph.bars) { g.fillStyle = '#000'; const b = Math.round(H * 0.11); g.fillRect(0, 0, W, b); g.fillRect(0, H - b, W, b); }
  // a small credit so shared stills carry the game's name
  const fs = Math.round(H * 0.022); g.font = `${fs}px 'Rozha One', Georgia, serif`; g.textAlign = 'right'; g.textBaseline = 'bottom';
  g.fillStyle = 'rgba(243,230,196,.75)'; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 4; g.fillText('RAJ · Calcutta 1940', W - fs, H - fs * (ph.bars ? 5.5 : 0.8)); g.shadowBlur = 0;
  c.toBlob((b) => { if (!b) return; const n = `RAJ-photo-${stamp()}.png`; download(b, n); toast('Photo saved: ' + n); }, 'image/png');
  const fl = $('fade'); fl.style.background = '#fff'; fl.style.transition = 'none'; fl.style.opacity = 0.6;
  requestAnimationFrame(() => { fl.style.transition = 'opacity .5s'; fl.style.opacity = 0; setTimeout(() => { fl.style.background = ''; fl.style.transition = ''; }, 520); });
}

// ---- Per-frame hooks called from ui.js --------------------------------------------
let fovSaved = null;
/** Before the game moves the camera: undo our FOV changes from the last frame. */
export function camBegin() {
  if (fovSaved !== null && !ph.on) { G.camera.fov = fovSaved; fovSaved = null; }
}
/** After the game moved the camera, before render. */
export function camEnd(dt, running) {
  recFrame();
  if (ph.on) { photoUpdate(dt); return; }
  if (!G.started || !G.camera) { cine.init = false; return; }
  const cam = G.camera; fovSaved = cam.fov;
  if (cine.mode) { if (running) cineUpdate(dt); cam.fov = cine.fov; }
  else cam.fov = fovSaved + ((S.fov || 62) - 62);
  if (cam.fov !== fovSaved) cam.updateProjectionMatrix();
}

export function initCreator() {
  $('pFilters').innerHTML = FILTERS.map((f, i) => `<span data-i="${i}">${f[1]}</span>`).join('');
  $('pFilters').addEventListener('click', (e) => { const i = e.target.dataset.i; if (i !== undefined) { ph.filter = +i; photoSync(); } });
  $('pTime').addEventListener('input', (e) => setTime(+e.target.value));
  $('pFov').addEventListener('input', (e) => { ph.fov = +e.target.value; photoSync(); });
  $('pFoc').addEventListener('input', (e) => { ph.focus = +e.target.value; photoSync(); });
  for (const [id, k] of [['pDof', 'dof'], ['pBars', 'bars'], ['pVign', 'vign'], ['pGrain', 'grain']]) $(id).addEventListener('click', () => { ph[k] = !ph[k]; photoSync(); });
  $('pShot').onclick = savePhoto;
  $('pExit').onclick = () => photoMode(false);
  const cv = $('game');
  cv.addEventListener('pointerdown', (e) => { if (!ph.on) return; ph.drag = true; ph.lx = e.clientX; ph.ly = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } });
  cv.addEventListener('pointermove', (e) => { if (!ph.on || !ph.drag) return; G.mouse.dx += (e.clientX - ph.lx) * 1.4; G.mouse.dy += (e.clientY - ph.ly) * 1.4; ph.lx = e.clientX; ph.ly = e.clientY; });
  const up = () => { ph.drag = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (ph.on) {
      if (e.code === 'KeyH') { ph.panel = !ph.panel; photoSync(); }
      else if (e.code === 'Enter') savePhoto();
      else if (e.code === 'Escape' || e.code === 'KeyK') photoMode(false);
      return;
    }
    if (e.code === 'KeyK' && G.started && !G.paused) photoMode(true);
    else if (e.code === 'KeyC' && G.started && !G.paused && !G.menuOpen) cycleCinematic();
    else if (e.code === 'KeyL') toggleRecord();
    else if (e.code === 'KeyJ' && G.started) saveReplay();
  });
  addEventListener('raj-settings', () => replayTick());
  replayIv = setInterval(replayTick, 1000);
}
