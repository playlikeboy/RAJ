// Image-based lighting from five CC0 Poly Haven HDRIs, blended by time of day and
// weather, re-filtered with PMREM when the blend changes. Owner: render agent.
// The HDRIs were pre-processed (scripts in the render report): 512x256, sun clipped
// (the sun is a real directional light), upper-hemisphere irradiance normalised to 1,
// so scene.environmentIntensity is the sky's ambient irradiance directly.
import * as THREE from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { R } from './shared.js';

// name -> azimuth of the sun in the original photo (atan2(z, x) in three's equirect mapping)
export const HDRIS = { clear: 0.595, hazy: 0.632, dusk: 0.669, monsoon: -0.202, night: 0.62 };
const NAMES = Object.keys(HDRIS);
const tex = {};

export function preloadEnv(assets) {
  const loader = new HDRLoader();
  loader.setDataType(THREE.HalfFloatType);
  for (const n of NAMES) assets.preload(() => loader.loadAsync(`assets/render/hdri/${n}.hdr`).then((t) => {
    t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace;
    t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
    tex[n] = t;
  }));
}

const MIX_FS = /* glsl */`
varying vec3 vDir;
uniform sampler2D h0, h1, h2, h3, h4;
uniform float w[5], rot[5];
uniform vec3 ground, tint;
uniform float haze;
uniform vec3 hazeCol;
vec2 eq( vec3 d, float a ) {
	float c = cos( a ), s = sin( a );
	d = vec3( c * d.x - s * d.z, d.y, s * d.x + c * d.z );
	return vec2( atan( d.z, d.x ) * 0.15915494 + 0.5, asin( clamp( d.y, -1.0, 1.0 ) ) * 0.31830989 + 0.5 );
}
vec3 samp( vec3 d ) {
	vec3 c = vec3( 0.0 );
	if ( w[0] > 0.0 ) c += w[0] * texture2D( h0, eq( d, rot[0] ) ).rgb;
	if ( w[1] > 0.0 ) c += w[1] * texture2D( h1, eq( d, rot[1] ) ).rgb;
	if ( w[2] > 0.0 ) c += w[2] * texture2D( h2, eq( d, rot[2] ) ).rgb;
	if ( w[3] > 0.0 ) c += w[3] * texture2D( h3, eq( d, rot[3] ) ).rgb;
	if ( w[4] > 0.0 ) c += w[4] * texture2D( h4, eq( d, rot[4] ) ).rgb;
	return c;
}
void main() {
	vec3 d = normalize( vDir );
	vec3 c = samp( vec3( d.x, max( d.y, 0.02 ), d.z ) ) * tint;
	c = mix( c, hazeCol, haze * pow( 1.0 - abs( d.y ), 3.0 ) );
	// the photos have no city below the horizon: use the lit ground of the game world
	c = mix( c, ground, smoothstep( 0.0, -0.12, d.y ) );
	gl_FragColor = vec4( c, 1.0 );
}`;

let pmrem, cubeRT, cubeCam, mixScene, mixMat, envRT, last = null, cool = 0;
const lastW = new Float32Array(5), lastRot = { v: 0 };

export function initEnv(renderer, scene) {
  pmrem = new THREE.PMREMGenerator(renderer);
  cubeRT = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  cubeCam = new THREE.CubeCamera(0.1, 10, cubeRT);
  mixMat = new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: MIX_FS,
    uniforms: {
      h0: { value: tex.clear }, h1: { value: tex.hazy }, h2: { value: tex.dusk }, h3: { value: tex.monsoon }, h4: { value: tex.night },
      w: { value: [1, 0, 0, 0, 0] }, rot: { value: [0, 0, 0, 0, 0] },
      ground: { value: new THREE.Color(0.2, 0.17, 0.13) }, tint: { value: new THREE.Color(1, 1, 1) },
      haze: { value: 0 }, hazeCol: { value: new THREE.Color(1, 1, 1) },
    },
    side: THREE.BackSide, depthWrite: false, depthTest: false,
  });
  mixScene = new THREE.Scene();
  mixScene.add(new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), mixMat));
  R.envCube = cubeRT.texture;
  scene.environment = null;
}

/** Weights for the five HDRIs from sun elevation (deg), haze and rain. */
export function envWeights(elDeg, haze, rain, out) {
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const night = 1 - ss(-9, -2, elDeg);
  const day = ss(5, 22, elDeg);
  const dusk = Math.max(0, 1 - night - day);
  out[0] = day * (1 - haze); out[1] = day * haze; out[2] = dusk; out[3] = 0; out[4] = night;
  // monsoon cloud replaces the clear-sky photos, the night stays night
  const dayish = 1 - night;
  for (let i = 0; i < 3; i++) out[i] *= 1 - rain;
  out[3] = rain * dayish;
  return out;
}

const W = new Float32Array(5), _c = new THREE.Color(), WHITE = new THREE.Color(1, 1, 1);
/** Re-blend and re-filter the environment if it changed enough (or force). */
export function updateEnv(renderer, scene, dt, force) {
  if (!pmrem || !tex.clear) return;
  cool -= dt;
  const elDeg = THREE.MathUtils.radToDeg(R.sunEl);
  envWeights(elDeg, R.haze, R.rain, W);
  const az = Math.atan2(R.sunDir.z, R.sunDir.x);
  let dw = 0; for (let i = 0; i < 5; i++) dw = Math.max(dw, Math.abs(W[i] - lastW[i]));
  const dr = Math.abs(az - lastRot.v);
  if (!force && (cool > 0 || (dw < 0.02 && dr < 0.05))) return;
  cool = R.quality >= 2 ? 0.25 : 0.6;
  lastW.set(W); lastRot.v = az;
  const u = mixMat.uniforms;
  for (let i = 0; i < 5; i++) { u.w.value[i] = W[i]; u.rot.value[i] = az - HDRIS[NAMES[i]]; }
  // ground below the horizon: dusty ochre lit by the sun and the sky
  const sunI = R.sunIntensity * Math.max(0, R.keyDir.y);
  u.ground.value.setRGB(0.26, 0.21, 0.15).multiplyScalar((sunI * 0.6 + 1.0 * R.envIntensityBase) / Math.PI);
  u.ground.value.multiply(_c.copy(R.sunColor).lerp(WHITE, 0.5));
  u.haze.value = R.haze * 0.5 * (1 - R.rain);
  u.hazeCol.value.copy(R.fogColor).multiplyScalar(1 / Math.max(0.05, R.envIntensityBase));
  const prevTarget = renderer.getRenderTarget();
  cubeCam.update(renderer, mixScene);
  envRT = pmrem.fromCubemap(cubeRT.texture, envRT);
  renderer.setRenderTarget(prevTarget);
  scene.environment = envRT.texture;
}
