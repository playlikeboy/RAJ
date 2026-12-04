// Weapon effects: muzzle flashes, shell casings, impact puffs, bullet marks, shards,
// molotov fires and smoke clouds. Owner: items agent. Uses G.fx (sprites, tracers, light)
// from game.js when present and adds its own pooled meshes.
import * as THREE from 'three';
import { G } from '../state.js';
import { mats } from './models.js';
import { addBody } from './physics.js';
import { groundY } from '../world.js';

let flashes = [], marks = [], markI = 0, casingG, casingM, shardG;
export const FIRES = [], SMOKES = [];

function flashGeo() {
  // two crossed star quads facing +z plus a cone along +z
  const g = new THREE.BufferGeometry(), p = [], N = 7;
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2, a1 = ((i + 0.5) / N) * Math.PI * 2, a2 = ((i + 1) / N) * Math.PI * 2;
    p.push(0, 0, 0, Math.cos(a0) * 0.35, Math.sin(a0) * 0.35, 0, Math.cos(a1) * 1, Math.sin(a1) * 1, 0);
    p.push(0, 0, 0, Math.cos(a1) * 1, Math.sin(a1) * 1, 0, Math.cos(a2) * 0.35, Math.sin(a2) * 0.35, 0);
  }
  for (const s of [-1, 1]) p.push(0, 0, 0, s * 0.3, 0, 0.4, 0, 0, 2.4, 0, 0, 0, 0, s * 0.3, 0.4, 0, 0, 2.4);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return g;
}
export function initFx() {
  const m = mats(), fg = flashGeo();
  const fm = m.flash.clone(); fm.side = THREE.DoubleSide;
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(fg, fm); f.visible = false; f.frustumCulled = false; G.scene.add(f); flashes.push({ m: f, t: 0 }); }
  const mg = new THREE.CircleGeometry(0.06, 8).rotateX(-Math.PI / 2), mm = new THREE.MeshBasicMaterial({ color: '#1a1512', transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let i = 0; i < 48; i++) { const k = new THREE.Mesh(mg, mm); k.visible = false; G.scene.add(k); marks.push(k); }
  casingG = new THREE.CylinderGeometry(0.006, 0.006, 0.03, 6).rotateX(Math.PI / 2); casingM = m.brass;
  shardG = new THREE.BoxGeometry(1, 1, 1);
}

/** Muzzle flash at a world point, pointing along dir. size ~ 0.12 pistol, 0.2 rifle. */
export function muzzleFlash(pos, dir, size) {
  const f = flashes.find((q) => q.t <= 0) || flashes[0];
  f.m.position.copy(pos); f.m.lookAt(pos.x + dir.x, pos.y + dir.y, pos.z + dir.z);
  f.m.scale.setScalar(size * (0.8 + Math.random() * 0.5)); f.m.rotation.z += Math.random() * 3; f.m.visible = true; f.t = 0.05;
  G.fx.flash?.(pos.x, pos.y, pos.z, 50 + size * 200);
}
/** A spent case flicked out to the right of the gun. */
export function ejectCasing(pos, yaw) {
  const mesh = new THREE.Mesh(casingG, casingM); mesh.position.copy(pos); G.scene.add(mesh);
  const rx = Math.cos(yaw), rz = -Math.sin(yaw);
  addBody({ mesh, ext: [0.006, 0.006, 0.015], r: 0.01, mass: 0.02, bounce: 0.45, friction: 3, life: 2.5, data: { debris: true },
    vel: new THREE.Vector3(-rx * (1.6 + Math.random()), 2.2 + Math.random(), -rz * (1.6 + Math.random())), spin: new THREE.Vector3(Math.random() * 20, Math.random() * 20, 0) });
}
/** Dust, sparks and a mark where a bullet met the world. surface: 'ground' | 'wall' | 'metal'. */
export function impact(p, surface) {
  if (surface === 'metal') G.fx.spark?.(p);
  else { G.fx.spark?.(p); G.fx.smoke?.({ x: p.x, z: p.z }, 0.35); }
  if (surface === 'ground' && p.y < groundY(p.x, p.z) + 0.3) {
    const k = marks[markI = (markI + 1) % marks.length]; k.position.set(p.x, groundY(p.x, p.z) + 0.012, p.z); k.visible = true;
  }
}
/** Pieces that fly apart: list of [material, w, h, d]. */
export function shatter(p, list, power = 3, life = 6, n = 1) {
  for (let r = 0; r < n; r++) for (const [mat, w, h, d] of list) {
    const mesh = new THREE.Mesh(shardG, mat); mesh.scale.set(w, h, d); mesh.position.set(p.x + (Math.random() - 0.5) * 0.3, p.y + Math.random() * 0.3, p.z + (Math.random() - 0.5) * 0.3);
    mesh.castShadow = true; G.scene.add(mesh);
    mesh.quaternion.setFromEuler(new THREE.Euler(Math.random() * 3, Math.random() * 3, Math.random() * 3));
    addBody({ mesh, ext: [w / 2, h / 2, d / 2], r: Math.max(0.03, Math.min(w, h, d, 0.2)), mass: 0.2, bounce: 0.25, friction: 5, life: life + Math.random() * 2, fade: true, data: { debris: true },
      vel: new THREE.Vector3((Math.random() - 0.5) * power * 2, Math.random() * power + 1, (Math.random() - 0.5) * power * 2), spin: new THREE.Vector3(Math.random() * 12, Math.random() * 12, Math.random() * 12) });
  }
}
/** Burning kerosene on the ground: hurts whoever stands in it. */
export function addFire(x, z, r = 3.2, t = 9, byPlayer = true) { FIRES.push({ x, z, r, t, by: byPlayer, tick: 0 }); G.sfx.fire?.({ x, z }); }
/** A grey cloud that hides the player from police. */
export function addSmoke(x, z, r = 6, t = 14) { SMOKES.push({ x, z, r, t, tick: 0 }); G.sfx.fuse?.({ x, z }); }

export function updateFx(dt) {
  for (const f of flashes) if (f.t > 0) { f.t -= dt; if (f.t <= 0) f.m.visible = false; }
  for (let i = FIRES.length - 1; i >= 0; i--) {
    const f = FIRES[i]; f.t -= dt; f.tick -= dt;
    if (f.t <= 0) { FIRES.splice(i, 1); continue; }
    if (f.tick <= 0) {
      f.tick = 0.08;
      for (let k = 0; k < 2; k++) { const a = Math.random() * 6.28, d = Math.random() * f.r; G.fx.fire?.({ x: f.x + Math.sin(a) * d, z: f.z + Math.cos(a) * d }, 0.9 + Math.random()); }
      if (Math.random() < 0.3) G.fx.smoke?.({ x: f.x, z: f.z }, 1.4, true);
      G.fx.flash?.(f.x, 1.2, f.z, 40);
    }
    for (const q of G.peds) if (!q.dead && Math.hypot(q.pos.x - f.x, q.pos.z - f.z) < f.r) q.damage(22 * dt, f.by ? G.player : null);
    const p = G.player, pp = G.playerPos();
    if (!p.vehicle && Math.hypot(pp.x - f.x, pp.z - f.z) < f.r) p.damage(12 * dt, null);
    for (const v of G.vehicles) if (!v.dead && Math.hypot(v.pos.x - f.x, v.pos.z - f.z) < f.r + 1) v.hp -= 8 * dt;
  }
  for (let i = SMOKES.length - 1; i >= 0; i--) {
    const s = SMOKES[i]; s.t -= dt; s.tick -= dt;
    if (s.t <= 0) { SMOKES.splice(i, 1); continue; }
    if (s.tick <= 0) { s.tick = 0.05; const a = Math.random() * 6.28, d = Math.random() * s.r * 0.8; G.fx.smoke?.({ x: s.x + Math.sin(a) * d, z: s.z + Math.cos(a) * d }, 3 + Math.random() * 2.5); }
  }
}
/** True when (x, z) is inside a smoke cloud. */
export const inSmoke = (x, z) => SMOKES.some((s) => s.t > 1 && Math.hypot(x - s.x, z - s.z) < s.r);
export function clearFx() { FIRES.length = 0; SMOKES.length = 0; for (const k of marks) k.visible = false; }
/** Play G.sfx[name](...args) if the audio area has it, else the fallback sound. */
export function sfx(name, args, alt, altArgs) {
  const s = G.sfx || {};
  if (s[name]) s[name](...args); else if (alt && s[alt]) s[alt](...(altArgs || []));
}
