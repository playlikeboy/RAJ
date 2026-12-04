// A minimal rigid-body solver for props, debris and thrown things. Owner: items agent.
// Bodies are boxes for resting (half extents ext) and spheres for collisions (radius r).
// Gravity, ground and building contacts, a little spin, settling onto the nearest flat face,
// sleeping. No heavy physics engine: a few dozen awake bodies at most.
import * as THREE from 'three';
import { collide, colH, groundY } from '../world.js';

export const BODIES = [];
const UP = new THREE.Vector3(0, 1, 0);
const _u = new THREE.Vector3(), _a = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _inv = new THREE.Quaternion(), _p = { x: 0, z: 0 };
const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)];

/**
 * Add a body. o: { mesh, ext:[x,y,z], mass, bounce, friction, sleep, life, onImpact(body, speed, what, other) }.
 * mesh.position / quaternion are the state; vel and spin are THREE.Vector3.
 */
export function addBody(o) {
  const e = o.ext || [0.2, 0.2, 0.2];
  const b = {
    mesh: o.mesh, pos: o.mesh.position, vel: o.vel || new THREE.Vector3(), spin: o.spin || new THREE.Vector3(), ext: e,
    r: o.r || Math.max(e[0], e[1], e[2]) * 0.9, mass: o.mass || 1, bounce: o.bounce ?? 0.3, friction: o.friction ?? 4,
    asleep: !!o.sleep, life: o.life ?? Infinity, fade: o.fade || 0, onImpact: o.onImpact || null, data: o.data || {}, grounded: false, restT: 0, noHit: o.noHit || 0,
  };
  BODIES.push(b);
  return b;
}
export function removeBody(b, keepMesh) {
  const i = BODIES.indexOf(b); if (i >= 0) BODIES.splice(i, 1);
  if (!keepMesh && b.mesh.parent) b.mesh.parent.remove(b.mesh);
  b.removed = true;
}
export function wake(b) { b.asleep = false; b.restT = 0; }
/** Wake bodies that rest on or near this point (stacks). */
export function wakeNear(x, y, z, r) {
  for (const b of BODIES) if (b.asleep && Math.hypot(b.pos.x - x, b.pos.z - z) < r && b.pos.y >= y - 0.3) wake(b);
}
export function impulse(b, ix, iy, iz, spin = 4) {
  wake(b); const k = 1 / b.mass;
  b.vel.x += ix * k; b.vel.y += iy * k; b.vel.z += iz * k;
  b.spin.x += (Math.random() - 0.5) * spin; b.spin.y += (Math.random() - 0.5) * spin; b.spin.z += (Math.random() - 0.5) * spin;
}

/** Support height of the box above its centre for the current orientation. */
function halfHeight(b) {
  _inv.copy(b.mesh.quaternion).invert(); _u.copy(UP).applyQuaternion(_inv);
  return Math.abs(_u.x) * b.ext[0] + Math.abs(_u.y) * b.ext[1] + Math.abs(_u.z) * b.ext[2];
}
/** Rotate toward the orientation where the nearest local axis points straight up. */
function settle(b, k) {
  _inv.copy(b.mesh.quaternion).invert(); _u.copy(UP).applyQuaternion(_inv);
  let best = AXES[0], bd = -2;
  for (const a of AXES) { const d = a.dot(_u); if (d > bd) { bd = d; best = a; } }
  _a.copy(best).applyQuaternion(b.mesh.quaternion);
  _q.setFromUnitVectors(_a, UP); _q2.copy(_q).multiply(b.mesh.quaternion);
  b.mesh.quaternion.slerp(_q2, k);
}

export function stepBodies(dt) {
  for (let i = BODIES.length - 1; i >= 0; i--) {
    const b = BODIES[i];
    if (b.life !== Infinity) {
      b.life -= dt;
      if (b.life <= 0) { removeBody(b); continue; }
      if (b.fade && b.life < 1) b.mesh.scale.setScalar(Math.max(0.01, b.life));
    }
    if (b.asleep || b.held) continue;
    b.noHit -= dt;
    const p = b.pos, v = b.vel;
    v.y -= 16 * dt;
    const px = p.x, pz = p.z, sp0 = v.length();
    p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt;
    // buildings: push out sideways if below the roof, bounce off the wall
    const h = colH(p.x, p.z);
    if (h > p.y) {
      _p.x = p.x; _p.z = p.z; collide(_p, b.r);
      const nx = _p.x - p.x, nz = _p.z - p.z, nl = Math.hypot(nx, nz);
      if (nl > 1e-5) {
        const dx = nx / nl, dz = nz / nl, vn = v.x * dx + v.z * dz;
        if (vn < 0) { v.x -= (1 + b.bounce) * vn * dx; v.z -= (1 + b.bounce) * vn * dz; }
        p.x = _p.x; p.z = _p.z;
      } else { p.x = px; p.z = pz; v.x *= -b.bounce; v.z *= -b.bounce; }
      if (b.onImpact && sp0 > 2) b.onImpact(b, sp0, 'wall');
    }
    // ground
    const gy = groundY(p.x, p.z), hh = halfHeight(b);
    if (p.y - hh <= gy) {
      p.y = gy + hh;
      if (v.y < 0) {
        const vy = -v.y;
        if (b.onImpact && vy > 2.5 && !b.grounded) b.onImpact(b, Math.max(vy, sp0 * 0.8), 'ground');
        if (b.removed) continue;
        v.y = vy > 1.2 ? vy * b.bounce : 0;
        if (vy > 1.5) { b.spin.x += v.z * 1.5; b.spin.z -= v.x * 1.5; }
      }
      const f = Math.max(0, 1 - b.friction * dt);
      v.x *= f; v.z *= f; b.spin.multiplyScalar(Math.max(0, 1 - 6 * dt));
      b.grounded = true;
      settle(b, Math.min(1, 6 * dt));
    } else b.grounded = false;
    // spin
    const s = b.spin.length();
    if (s > 0.01) { _a.copy(b.spin).divideScalar(s); _q.setFromAxisAngle(_a, s * dt); b.mesh.quaternion.premultiply(_q); }
    // sleep
    if (b.grounded && v.lengthSq() < 0.04 && s < 0.4) { b.restT += dt; if (b.restT > 0.6) { b.asleep = true; v.set(0, 0, 0); b.spin.set(0, 0, 0); settle(b, 1); p.y = gy + halfHeight(b); } } else b.restT = 0;
  }
  // body vs body: push awake bodies out of each other (sphere approximation)
  for (let i = 0; i < BODIES.length; i++) {
    const a = BODIES[i]; if (a.asleep || a.held || a.data.debris) continue;
    for (let j = 0; j < BODIES.length; j++) {
      if (i === j) continue;
      const b = BODIES[j]; if (b.held || b.data.debris) continue;
      const dx = b.pos.x - a.pos.x, dy = b.pos.y - a.pos.y, dz = b.pos.z - a.pos.z, rr = a.r + b.r, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= rr * rr || d2 < 1e-8) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, pen = rr - d;
      const rv = (a.vel.x - b.vel.x) * nx + (a.vel.y - b.vel.y) * ny + (a.vel.z - b.vel.z) * nz;
      const ka = b.asleep && rv < 1.5 ? 1 : b.mass / (a.mass + b.mass), kb = 1 - ka;
      a.pos.x -= nx * pen * ka; a.pos.y -= ny * pen * ka; a.pos.z -= nz * pen * ka;
      if (rv > 0) {
        if (b.asleep && rv > 1.5) wake(b);
        const jn = rv * (1 + Math.min(a.bounce, b.bounce)) / (1 / a.mass + 1 / b.mass);
        a.vel.x -= (jn / a.mass) * nx; a.vel.y -= (jn / a.mass) * ny; a.vel.z -= (jn / a.mass) * nz;
        if (!b.asleep) { b.vel.x += (jn / b.mass) * nx; b.vel.y += (jn / b.mass) * ny; b.vel.z += (jn / b.mass) * nz; b.pos.x += nx * pen * kb; b.pos.y += ny * pen * kb; b.pos.z += nz * pen * kb; }
        if (rv > 3) { if (a.onImpact) a.onImpact(a, rv, 'body', b); if (b.onImpact && !b.removed) b.onImpact(b, rv, 'body', a); }
      }
    }
  }
}
export function clearBodies(filter) {
  for (let i = BODIES.length - 1; i >= 0; i--) if (!filter || filter(BODIES[i])) removeBody(BODIES[i]);
}
