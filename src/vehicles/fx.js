// Vehicle effects: soft particles (tyre smoke, exhaust, engine smoke, steam, funnel and
// chimney smoke), skid marks, boat wakes, falling-off debris, and night headlight beams.
// Everything is pooled; nothing allocates per frame.
import * as THREE from 'three';
import { G } from '../state.js';

const MAXP = 700;
let pts, pPos, pSize, pAlpha, pCol, pData, pN = 0, pi = 0;
let skids, skidI = 0, skidAge;
const MAXS = 900;
let foam, foamI = 0, foamData;
const MAXF = 260;
const debris = [];
let beams = [], pools = [], spots = [];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

function radialTex(size = 64, inner = 0) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, inner, size / 2, size / 2, size / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}
function beamTex() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
  return new THREE.CanvasTexture(c);
}

export function initFx(scene) {
  const g = new THREE.BufferGeometry();
  pPos = new Float32Array(MAXP * 3); pSize = new Float32Array(MAXP); pAlpha = new Float32Array(MAXP); pCol = new Float32Array(MAXP * 3);
  pData = Array.from({ length: MAXP }, () => ({ life: 0, max: 1, vx: 0, vy: 0, vz: 0, s0: 1, grow: 1, a0: 1 }));
  g.setAttribute('position', new THREE.BufferAttribute(pPos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('size', new THREE.BufferAttribute(pSize, 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('alpha', new THREE.BufferAttribute(pAlpha, 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('pcol', new THREE.BufferAttribute(pCol, 3).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({
    uniforms: { scale: { value: 400 } }, transparent: true, depthWrite: false,
    vertexShader: `attribute float size; attribute float alpha; attribute vec3 pcol; varying float vA; varying vec3 vC; uniform float scale;
      void main(){ vA = alpha; vC = pcol; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * scale / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; varying vec3 vC;
      void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float r = dot(p, p); if (r > 1.0) discard; float a = 1.0 - r; a *= a * (0.8 + 0.2 * sin(p.x * 7.0 + p.y * 5.0));
      gl_FragColor = vec4(vC, a * vA);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);

  const sq = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  skids = new THREE.InstancedMesh(sq, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, premultipliedAlpha: true, blending: THREE.MultiplyBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), MAXS);
  skidAge = new Float32Array(MAXS);
  _m.makeScale(0, 0, 0); for (let i = 0; i < MAXS; i++) { skids.setMatrixAt(i, _m); skids.setColorAt(i, _c.setRGB(1, 1, 1)); }
  skids.frustumCulled = false; skids.renderOrder = 1; scene.add(skids);

  foam = new THREE.InstancedMesh(sq, new THREE.MeshBasicMaterial({ map: radialTex(64, 4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), MAXF);
  foamData = Array.from({ length: MAXF }, () => ({ life: 0, max: 1, x: 0, y: 0, z: 0, s: 1, g: 1, vx: 0, vz: 0, a: 1 }));
  for (let i = 0; i < MAXF; i++) { foam.setMatrixAt(i, _m); foam.setColorAt(i, _c.setRGB(0, 0, 0)); }
  foam.frustumCulled = false; foam.renderOrder = 2; scene.add(foam);

  const bt = beamTex(), pt = radialTex(64, 0);
  const cone = new THREE.CylinderGeometry(0.12, 3.2, 16, 18, 1, true).translate(0, -8, 0).rotateX(-Math.PI / 2); // apex at origin, opens along +z
  for (let i = 0; i < 8; i++) {
    const b = new THREE.Mesh(cone, new THREE.MeshBasicMaterial({ map: bt, color: 0xffe6b0, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    b.visible = false; b.renderOrder = 6; scene.add(b); beams.push(b);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pt, color: 0xffd9a0, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    p.visible = false; p.renderOrder = 3; scene.add(p); pools.push(p);
  }
  for (let i = 0; i < 2; i++) { const s = new THREE.SpotLight(0xffe2a8, 0, 45, 0.5, 0.6, 1.4); scene.add(s, s.target); spots.push(s); }
}

const KIND = {
  smoke: ['#2a2622', 0.85, 2.2, 1.6, 0.6], steam: ['#e8e8e4', 0.55, 1.2, 1.8, 0.5], tyre: ['#d8d4cc', 0.5, 1.6, 2.4, 0.5], dust: ['#b0a080', 0.45, 1.4, 2, 0.4],
  exhaust: ['#8a8680', 0.3, 0.9, 1.2, 0.3], coal: ['#1e1c1a', 0.9, 4.5, 2.6, 1.2], white: ['#f4f2ec', 0.6, 3.5, 2.4, 1], fire: ['#ff8a2a', 1, 0.5, 0.8, 1.4], spray: ['#f2f6f8', 0.7, 0.8, 1.2, 0],
};
/** Spawn a soft particle: kind in KIND, size in metres, optional velocity. */
export function puff(kind, x, y, z, size = 1, vx = 0, vy = 0, vz = 0) {
  if (!pts) return;
  const [col, a0, life, grow, up] = KIND[kind] || KIND.smoke;
  const i = (pi = (pi + 1) % MAXP), d = pData[i];
  d.life = d.max = life * (0.8 + Math.random() * 0.4); d.vx = vx + (Math.random() - 0.5) * 0.4; d.vy = vy + up; d.vz = vz + (Math.random() - 0.5) * 0.4; d.s0 = size; d.grow = grow * size; d.a0 = a0;
  pPos[i * 3] = x; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = z;
  _c.set(col); pCol[i * 3] = _c.r; pCol[i * 3 + 1] = _c.g; pCol[i * 3 + 2] = _c.b;
  if (kind === 'fire') { pCol[i * 3 + 1] *= 0.6 + Math.random() * 0.6; }
}

/** One skid-mark segment between two ground points, width w. */
export function skid(x0, z0, x1, z1, w = 0.2, dark = 0.45) {
  const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz);
  if (l < 0.05 || l > 3) return;
  const i = (skidI = (skidI + 1) % MAXS);
  _q.setFromEuler(_e.set(0, Math.atan2(dx, dz), 0));
  _m.compose(_v.set((x0 + x1) / 2, 0.035, (z0 + z1) / 2), _q, _s.set(w, 1, l + 0.04));
  skids.setMatrixAt(i, _m); skids.setColorAt(i, _c.setRGB(dark, dark, dark * 0.95)); skidAge[i] = 0;
  skids.instanceMatrix.needsUpdate = true; skids.instanceColor.needsUpdate = true;
}
/** Foam patch on water at height y (wakes, bow waves). */
export function foamAt(x, y, z, size, life = 3, vx = 0, vz = 0, a = 0.5) {
  const i = (foamI = (foamI + 1) % MAXF), d = foamData[i];
  d.life = d.max = life; d.x = x; d.y = y; d.z = z; d.s = size; d.g = size * 0.9; d.vx = vx; d.vz = vz; d.a = a;
}
/** A detached part flying off: obj is already in the scene with its world transform. */
export function addDebris(obj, vx, vy, vz) {
  debris.push({ obj, vx, vy, vz, wx: (Math.random() - 0.5) * 8, wz: (Math.random() - 0.5) * 8, t: 0, rest: false });
  if (debris.length > 40) { const d = debris.shift(); d.obj.removeFromParent(); }
}
export function clearDebris() { for (const d of debris) d.obj.removeFromParent(); debris.length = 0; }

let fade = 0;
export function updateFx(dt) {
  if (!pts) return;
  const cam = G.camera;
  pts.material.uniforms.scale.value = G.renderer.domElement.height / (2 * Math.tan((cam.fov * Math.PI) / 360));
  let hi = 0;
  for (let i = 0; i < MAXP; i++) {
    const d = pData[i];
    if (d.life <= 0) { pAlpha[i] = 0; continue; }
    d.life -= dt; hi = i + 1;
    const t = 1 - d.life / d.max;
    pPos[i * 3] += d.vx * dt; pPos[i * 3 + 1] += d.vy * dt; pPos[i * 3 + 2] += d.vz * dt;
    d.vx *= 1 - dt * 0.6; d.vz *= 1 - dt * 0.6; d.vy *= 1 - dt * 0.4;
    pSize[i] = d.s0 + d.grow * t; pAlpha[i] = d.life <= 0 ? 0 : d.a0 * Math.min(1, t * 6) * (1 - t);
  }
  const gm = pts.geometry; gm.setDrawRange(0, Math.max(hi, pN)); pN = hi;
  for (const k of ['position', 'size', 'alpha', 'pcol']) gm.attributes[k].needsUpdate = true;
  // skid marks slowly fade (every half second)
  fade += dt;
  if (fade > 0.5) {
    fade = 0; let ch = false;
    for (let i = 0; i < MAXS; i++) { if (skidAge[i] < 0) continue; skidAge[i] += 0.5; if (skidAge[i] > 40) { skids.getColorAt(i, _c); const k = Math.min(1, _c.r + 0.04); skids.setColorAt(i, _c.setRGB(k, k, k)); ch = true; if (k >= 1) skidAge[i] = -1; } }
    if (ch) skids.instanceColor.needsUpdate = true;
  }
  let fch = false;
  for (let i = 0; i < MAXF; i++) {
    const d = foamData[i];
    if (d.life <= 0) continue;
    d.life -= dt; fch = true;
    const t = 1 - Math.max(0, d.life) / d.max, s = d.s + d.g * t * 2;
    d.x += d.vx * dt; d.z += d.vz * dt; d.vx *= 1 - dt; d.vz *= 1 - dt;
    _m.compose(_v.set(d.x, d.y, d.z), _q.identity(), _s.set(s, 1, s)); foam.setMatrixAt(i, _m);
    const a = d.life <= 0 ? 0 : d.a * (1 - t) * Math.min(1, t * 8); foam.setColorAt(i, _c.setRGB(a, a, a));
  }
  if (fch) { foam.instanceMatrix.needsUpdate = true; foam.instanceColor.needsUpdate = true; }
  for (let i = debris.length - 1; i >= 0; i--) {
    const d = debris[i], o = d.obj; d.t += dt;
    if (!d.rest) {
      d.vy -= 9.8 * dt; o.position.x += d.vx * dt; o.position.y += d.vy * dt; o.position.z += d.vz * dt;
      o.rotation.x += d.wx * dt; o.rotation.z += d.wz * dt;
      if (o.position.y < 0.08) { o.position.y = 0.08; d.vy *= -0.3; d.vx *= 0.6; d.vz *= 0.6; d.wx *= 0.5; d.wz *= 0.5; if (Math.abs(d.vy) < 0.6 && Math.hypot(d.vx, d.vz) < 0.4) d.rest = true; }
    }
    if (d.t > 50) { o.removeFromParent(); debris.splice(i, 1); }
  }
}

const _f = [];
/** Night beams and ground pools for the nearest lit vehicles; two real spotlights. */
export function updateBeams(vehicles, night) {
  if (!beams.length) return;
  const on = night > 0.35, cp = G.camera.position, mine = G.player && G.player.vehicle;
  _f.length = 0;
  if (on) for (const v of vehicles) if (!v.dead && v.inst.t.head.length && (v.driver || v === mine) && v.camD < 140) _f.push(v);
  _f.sort((a, b) => a.camD - b.camD);
  let bi = 0, si = 0;
  for (const v of _f) {
    const h = v.heading, fx = Math.sin(h), fz = Math.cos(h), lx = Math.cos(h), lz = -Math.sin(h);
    const heads = v.inst.t.head.length > 1 ? v.liveHeads() : v.inst.t.head;
    if (!heads.length) continue;
    // one combined beam per vehicle, from the lamps' midpoint
    let ax = 0, ay = 0, az = 0; for (const p of heads) { ax += p[0]; ay += p[1]; az += p[2]; } ax /= heads.length; ay /= heads.length; az /= heads.length;
    const wx = v.pos.x + lx * ax + fx * az, wz = v.pos.z + lz * ax + fz * az, wy = v.pos.y + ay;
    if (bi < beams.length) {
      const b = beams[bi], p = pools[bi]; bi++;
      b.visible = true; b.position.set(wx, wy, wz); b.rotation.set(0.09, h, 0, 'YXZ'); b.scale.setScalar(v.kind === 'bike' || v.kind === 'cart' ? 0.45 : heads.length > 1 ? 1 : 0.7);
      b.material.opacity = 0.08 * night;
      p.visible = true; p.position.set(wx + fx * 8, 0.05, wz + fz * 8); p.rotation.y = h; p.scale.set(6, 1, 11); p.material.opacity = 0.32 * night;
    }
    if (v !== mine && si < spots.length && v.camD < 60) { const s = spots[si++]; s.intensity = 380 * night; s.position.set(wx, wy, wz); s.target.position.set(wx + fx * 14, 0, wz + fz * 14); }
  }
  for (; bi < beams.length; bi++) { beams[bi].visible = false; pools[bi].visible = false; }
  for (; si < spots.length; si++) spots[si].intensity = 0;
}
