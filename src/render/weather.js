// Monsoon rain: GPU-animated streaks and splashes around the camera, lightning with
// bolts and flashes, wetness that lags the rain. Owner: render agent.
import * as THREE from 'three';
import { R } from './shared.js';
import { hidden } from './mirror.js';

export const RAIN_COUNT = [1500, 3500, 6000, 9000];
const BOX = 36, HEIGHT = 22;
let streaks, splashes, bolt, boltMat, G;
let flashT = 0, nextStrike = 6, boltT = 0, thunderQueue = [];

const STREAK_VS = /* glsl */`
attribute vec4 seed;   // x, z in 0..1, phase, speed jitter
attribute vec2 corner; // x -1..1 across, y 0..1 along
uniform float time, box, height, len, width;
uniform vec3 wind;
varying float vA;
varying float vY;
void main() {
	vec3 cam = cameraPosition;
	vec3 p;
	p.xz = cam.xz + ( fract( seed.xy - cam.xz / box ) - 0.5 ) * box;
	float speed = 9.0 + seed.w * 3.0;
	p.y = cam.y - height * 0.35 + mod( seed.z * height - time * speed, height );
	vec3 vel = normalize( vec3( wind.x, - speed, wind.z ) );
	vec3 viewDir = normalize( p - cam );
	vec3 side = normalize( cross( vel, viewDir ) );
	vec3 pos = p - vel * len * corner.y * ( 0.6 + seed.w * 0.6 ) + side * width * corner.x;
	vY = pos.y;
	float d = length( p - cam );
	vA = smoothstep( 0.6, 2.0, d ) * smoothstep( box * 0.5, box * 0.25, d ) * ( 1.0 - corner.y * 0.6 );
	gl_Position = projectionMatrix * viewMatrix * vec4( pos, 1.0 );
}`;
const STREAK_FS = /* glsl */`
uniform vec3 color;
uniform float opacity;
varying float vA;
varying float vY;
void main() {
	if ( vY < 0.0 ) discard;
	gl_FragColor = vec4( color, vA * opacity );
}`;
const SPLASH_VS = /* glsl */`
attribute vec4 seed;
attribute vec2 corner;
uniform float time, box;
varying vec2 vUv;
varying float vPh;
float h1( float n ) { return fract( sin( n ) * 43758.5453 ); }
void main() {
	vec3 cam = cameraPosition;
	float t = time * ( 2.2 + seed.w ) + seed.z;
	float cyc = floor( t );
	vPh = fract( t );
	vec2 r = vec2( h1( cyc * 12.9 + seed.x * 78.2 ), h1( cyc * 39.3 + seed.y * 11.7 ) );
	vec3 p = vec3( cam.x + ( r.x - 0.5 ) * box, 0.03, cam.z + ( r.y - 0.5 ) * box );
	float s = 0.08 + vPh * 0.22;
	vec3 right = vec3( viewMatrix[ 0 ][ 0 ], viewMatrix[ 1 ][ 0 ], viewMatrix[ 2 ][ 0 ] );
	vec3 pos = p + right * corner.x * s + vec3( 0.0, 1.0, 0.0 ) * corner.y * s * 0.7;
	vUv = corner;
	gl_Position = projectionMatrix * viewMatrix * vec4( pos, 1.0 );
}`;
const SPLASH_FS = /* glsl */`
uniform vec3 color;
uniform float opacity;
varying vec2 vUv;
varying float vPh;
void main() {
	// a small crown: bright rim at the expanding radius
	vec2 q = vec2( vUv.x, vUv.y * 1.4 );
	float r = length( q );
	float crown = smoothstep( 0.25, 0.0, abs( r - 0.75 * vPh - 0.2 ) ) * step( 0.0, vUv.y );
	float a = crown * ( 1.0 - vPh ) * opacity;
	if ( a < 0.01 ) discard;
	gl_FragColor = vec4( color, a );
}`;

function quads(n, perQuad) {
  const g = new THREE.BufferGeometry();
  const seed = new Float32Array(n * 4 * 4), corner = new Float32Array(n * 4 * 2), idx = new Uint32Array(n * 6);
  for (let i = 0; i < n; i++) {
    const s = [Math.random(), Math.random(), Math.random(), Math.random()];
    for (let v = 0; v < 4; v++) {
      seed.set(s, (i * 4 + v) * 4);
      corner.set(perQuad[v], (i * 4 + v) * 2);
    }
    idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 4 * 3), 3));
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  g.setAttribute('corner', new THREE.BufferAttribute(corner, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

export function initWeather(scene, g) {
  G = g;
  const su = { time: { value: 0 }, box: { value: BOX }, height: { value: HEIGHT }, len: { value: 0.55 }, width: { value: 0.006 }, wind: { value: new THREE.Vector3(1.2, 0, 0.6) }, color: { value: new THREE.Color() }, opacity: { value: 0 } };
  streaks = new THREE.Mesh(quads(RAIN_COUNT[3], [[-1, 0], [1, 0], [1, 1], [-1, 1]]), new THREE.ShaderMaterial({ vertexShader: STREAK_VS, fragmentShader: STREAK_FS, uniforms: su, transparent: true, depthWrite: false, blending: THREE.NormalBlending }));
  streaks.frustumCulled = false; streaks.renderOrder = 10; streaks.name = 'RAJRain'; streaks.visible = false;
  const pu = { time: su.time, box: { value: 24 }, color: su.color, opacity: { value: 0 } };
  splashes = new THREE.Mesh(quads(1400, [[-1, 0], [1, 0], [1, 1], [-1, 1]]), new THREE.ShaderMaterial({ vertexShader: SPLASH_VS, fragmentShader: SPLASH_FS, uniforms: pu, transparent: true, depthWrite: false }));
  splashes.frustumCulled = false; splashes.renderOrder = 10; splashes.name = 'RAJSplash'; splashes.visible = false;
  // lightning bolt: a jagged ribbon far away, rebuilt per strike
  boltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6.5, 9), transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide });
  bolt = new THREE.Mesh(new THREE.BufferGeometry(), boltMat); bolt.frustumCulled = false; bolt.visible = false; bolt.name = 'RAJBolt';
  scene.add(streaks, splashes, bolt);
  hidden.add(streaks); hidden.add(splashes);
  R.flashDir = new THREE.Vector3(0, 1, 0);
}

export function weatherQuality(q) {
  streaks.geometry.setDrawRange(0, RAIN_COUNT[q] * 6);
  splashes.geometry.setDrawRange(0, [300, 600, 1000, 1400][q] * 6);
}

function buildBolt(cx, cz) {
  const a = Math.random() * Math.PI * 2, d = 350 + Math.random() * 350;
  const x0 = cx + Math.cos(a) * d, z0 = cz + Math.sin(a) * d;
  const pts = []; let x = x0, y = 320, z = z0;
  while (y > 0) { pts.push(new THREE.Vector3(x, y, z)); y -= 12 + Math.random() * 22; x += (Math.random() - 0.5) * 26; z += (Math.random() - 0.5) * 26; }
  pts.push(new THREE.Vector3(x, 0, z));
  const pos = [], idx = []; const w = 1.6;
  const side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
  pts.forEach((p, i) => { pos.push(p.x - side.x * w, p.y, p.z - side.z * w, p.x + side.x * w, p.y, p.z + side.z * w); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k + 1, k - 2, k + 1, k); } });
  bolt.geometry.dispose();
  bolt.geometry = new THREE.BufferGeometry();
  bolt.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bolt.geometry.setIndex(idx);
  R.flashDir.set(x0 - cx, 300, z0 - cz).normalize().multiplyScalar(100);
  return { dist: d, dir: a };
}

/** Trigger a lightning strike now (missions and cutscenes may call it). */
export function strike(camera) {
  const b = buildBolt(camera.position.x, camera.position.z);
  flashT = 0.6; boltT = 0.22;
  R.flashPos = [Math.cos(b.dir) * 1.8, Math.sin(b.dir) * 1.8];
  // thunder arrives later: sound travels ~340 m/s; the audio area may implement G.sfx.thunder(volume)
  thunderQueue.push({ t: b.dist / 340, v: Math.min(1, 300 / b.dist) });
}

export function updateWeather(dt, camera) {
  const target = R.weather.rain ?? (G.rain ? 1 : 0);
  R.rain += (target - R.rain) * Math.min(1, dt * (target > R.rain ? 0.25 : 0.12));
  if (R.rain < 0.002 && target === 0) R.rain = 0;
  // the streets get wet in ~20 s of rain and dry in ~2 minutes
  if (R.rain > 0.3) R.wet = Math.min(1, R.wet + dt / 20 * R.rain);
  else R.wet = Math.max(0, R.wet - dt / 120);
  const su = streaks.material.uniforms;
  su.time.value = R.time;
  streaks.visible = splashes.visible = R.rain > 0.02;
  if (streaks.visible) {
    // rain picks up the light around it
    su.color.value.copy(R.fogColor).multiplyScalar(1.6).addScalar(0.02 + R.flash * 0.8);
    su.opacity.value = 0.35 * R.rain;
    splashes.material.uniforms.opacity.value = 0.6 * R.rain * R.wet;
    splashes.geometry.setDrawRange(0, Math.floor([300, 600, 1000, 1400][R.quality] * Math.min(1, R.wet * 1.5)) * 6);
  }
  // lightning only in heavy rain, when the camera is outdoors
  if (R.rain > 0.7 && !G.paused) {
    nextStrike -= dt;
    if (nextStrike <= 0) { strike(camera); nextStrike = 7 + Math.random() * 20; }
  }
  if (flashT > 0) {
    flashT -= dt;
    // two or three quick pulses
    const t = 0.6 - flashT;
    R.flash = Math.max(0, Math.exp(-t * 14) + 0.7 * Math.exp(-Math.abs(t - 0.18) * 30) + 0.5 * Math.exp(-Math.abs(t - 0.33) * 25));
  } else R.flash = 0;
  boltT -= dt;
  bolt.visible = boltT > 0;
  boltMat.opacity = Math.max(0, Math.min(1, boltT / 0.1)) * (0.6 + 0.4 * Math.random());
  for (let i = thunderQueue.length - 1; i >= 0; i--) {
    const q = thunderQueue[i]; q.t -= dt;
    if (q.t <= 0) { thunderQueue.splice(i, 1); if (G.sfx && G.sfx.thunder) G.sfx.thunder(q.v); }
  }
}
