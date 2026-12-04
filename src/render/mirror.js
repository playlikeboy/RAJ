// One planar reflection of the whole scene in a horizontal plane (y = R.mirror.y),
// shared by wet-street puddles (post.js) and water (water.js). High and Ultra only.
// The oblique-clip camera maths follows three.js examples/jsm/objects/Reflector.js (MIT).
import * as THREE from 'three';
import { R } from './shared.js';

const cam = new THREE.PerspectiveCamera();
const plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4();
const _p = new THREE.Vector3(), _t = new THREE.Vector3(), _look = new THREE.Vector3(), _rot = new THREE.Matrix4();
const N = new THREE.Vector3(0, 1, 0);
let rt = null, scale = 0.5;
export const hidden = new Set(); // objects hidden while drawing the reflection (water, rain)

export function initMirror() {
  rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 });
  rt.texture.generateMipmaps = false;
  R.mirror = { texture: rt.texture, matrix: new THREE.Matrix4(), y: 0, active: false, scale };
  return R.mirror;
}
export function mirrorScale(s) { scale = s; R.mirror.scale = s; }

export function renderMirror(renderer, scene, camera) {
  const m = R.mirror;
  const size = renderer.getDrawingBufferSize(_t);
  const w = Math.max(4, Math.round(size.x * scale)), h = Math.max(4, Math.round(size.y * scale));
  if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
  const y = m.y;
  camera.updateMatrixWorld();
  const cp = _p.setFromMatrixPosition(camera.matrixWorld);
  if (cp.y < y + 0.05) { m.active = false; return; }
  // reflect position and look target
  _rot.extractRotation(camera.matrixWorld);
  _look.set(0, 0, -1).applyMatrix4(_rot).add(cp);
  cam.position.set(cp.x, 2 * y - cp.y, cp.z);
  _t.set(_look.x, 2 * y - _look.y, _look.z);
  cam.up.set(0, 1, 0).applyMatrix4(_rot).reflect(N);
  cam.lookAt(_t);
  cam.far = camera.far; cam.near = camera.near;
  cam.updateMatrixWorld();
  cam.projectionMatrix.copy(camera.projectionMatrix);
  cam.projectionMatrix.elements[8] *= -1; cam.projectionMatrix.elements[12] *= -1;
  m.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  m.matrix.multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  // oblique near plane = the mirror plane
  plane.setFromNormalAndCoplanarPoint(N, _t.set(0, y, 0)).applyMatrix4(cam.matrixWorldInverse);
  clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
  const e = cam.projectionMatrix.elements;
  q.x = (Math.sign(clip.x) + e[8]) / e[0]; q.y = (Math.sign(clip.y) + e[9]) / e[5]; q.z = -1; q.w = (1 + e[10]) / e[14];
  clip.multiplyScalar(2 / clip.dot(q));
  e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1 - 0.003; e[14] = clip.w;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();

  for (const o of hidden) o.userData.rajVis = o.visible, o.visible = false;
  const prevRT = renderer.getRenderTarget(), prevAuto = renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(rt);
  renderer.state.buffers.depth.setMask(true);
  renderer.clear();
  renderer.render(scene, cam);
  renderer.setRenderTarget(prevRT);
  renderer.shadowMap.autoUpdate = prevAuto;
  for (const o of hidden) o.visible = o.userData.rajVis;
  m.active = true;
}
