// Post-processing chain (pmndrs postprocessing + N8AO). Owner: render agent.
//   RenderPass -> N8AO (Medium+) -> wet-street reflections (High+, when wet)
//   -> camera motion blur (Ultra) -> [depth of field] + bloom + film (exposure, ACES
//   filmic tone mapping, per-time-of-day colour grade) -> SMAA (FXAA at Low)
//   + vignette + film grain.
import * as THREE from 'three';
import {
  EffectComposer, RenderPass, EffectPass, Effect, EffectAttribute, BlendFunction,
  BloomEffect, SMAAEffect, SMAAPreset, FXAAEffect, DepthOfFieldEffect,
} from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { R } from './shared.js';

// ---- effects -------------------------------------------------------------------
const NOISE_GLSL = /* glsl */`
float pHash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float pNoise( vec2 p ) {
	vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( pHash( i ), pHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( pHash( i + vec2( 0.0, 1.0 ) ), pHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}`;

/** Wet-street reflections: puddles and wet ground near the mirror plane reflect the planar mirror. */
class PuddleEffect extends Effect {
  constructor() {
    super('PuddleEffect', NOISE_GLSL + /* glsl */`
uniform sampler2D mirror;
uniform mat4 mirrorMatrix, projInv, camWorld;
uniform vec4 wet; // wetness, puddles, time, rain
uniform float mirrorY;
uniform vec3 cameraPos;
void mainImage( const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor ) {
	vec4 vp = projInv * vec4( uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0 );
	vp /= vp.w;
	vec3 wp = ( camWorld * vec4( vp.xyz, 1.0 ) ).xyz;
	vec3 n = normalize( cross( dFdx( wp ), dFdy( wp ) ) );
	outputColor = inputColor;
	if ( depth >= 0.99999 || wet.x < 0.01 ) return;
	float up = smoothstep( 0.92, 0.985, abs( n.y ) );
	float onPlane = smoothstep( 0.35, 0.08, abs( wp.y - mirrorY ) );
	float m = up * onPlane;
	if ( m < 0.01 ) return;
	float nz = pNoise( wp.xz * 0.09 ) * 0.6 + pNoise( wp.xz * 0.41 ) * 0.4;
	float th = 0.66 - wet.y * 0.22;
	float pud = smoothstep( th, th + 0.06, nz ) * wet.x;
	vec3 V = normalize( cameraPos - wp );
	float F = 0.02 + 0.98 * pow( 1.0 - clamp( V.y, 0.0, 1.0 ), 5.0 );
	vec4 mp = mirrorMatrix * vec4( wp, 1.0 );
	vec2 muv = mp.xy / mp.w;
	// raindrop wobble on puddles
	muv += ( vec2( pNoise( wp.xz * 6.0 + wet.z * 3.0 ), pNoise( wp.zx * 6.0 - wet.z * 3.0 ) ) - 0.5 ) * 0.012 * wet.w * pud;
	vec3 sharp = texture2D( mirror, muv ).rgb;
	// wet asphalt: reflections smeared toward the viewer
	vec3 streak = vec3( 0.0 );
	for ( int i = -3; i <= 3; i ++ ) streak += texture2D( mirror, muv + vec2( 0.0, float( i ) * 0.012 ) ).rgb;
	streak /= 7.0;
	vec3 refl = mix( streak, sharp, pud );
	float k = m * mix( 0.35 * wet.x * F, mix( F, 1.0, 0.2 ), pud );
	outputColor = vec4( mix( inputColor.rgb, inputColor.rgb * 0.6 + refl, clamp( k, 0.0, 1.0 ) ), inputColor.a );
}`, {
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map([
        ['mirror', new THREE.Uniform(null)], ['mirrorMatrix', new THREE.Uniform(new THREE.Matrix4())],
        ['projInv', new THREE.Uniform(new THREE.Matrix4())], ['camWorld', new THREE.Uniform(new THREE.Matrix4())],
        ['cameraPos', new THREE.Uniform(new THREE.Vector3())],
        ['wet', new THREE.Uniform(new THREE.Vector4())], ['mirrorY', new THREE.Uniform(0)],
      ]),
    });
  }
}

/** Camera motion blur from depth reprojection. Near objects (the player, the car you drive) stay sharp. */
class MotionBlurEffect extends Effect {
  constructor() {
    super('MotionBlurEffect', /* glsl */`
uniform mat4 prevViewProj, projInv, camWorld;
uniform float strength;
void mainImage( const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor ) {
	vec4 vp = projInv * vec4( uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0 );
	vp /= vp.w;
	vec4 wp = camWorld * vec4( vp.xyz, 1.0 );
	vec4 pp = prevViewProj * wp;
	vec2 puv = pp.xy / pp.w * 0.5 + 0.5;
	vec2 vel = ( uv - puv ) * strength * smoothstep( 6.0, 14.0, - vp.z );
	float l = length( vel );
	if ( l > 0.04 ) vel *= 0.04 / l;
	vec3 c = inputColor.rgb;
	for ( int i = 1; i < 8; i ++ ) c += texture2D( inputBuffer, uv - vel * ( float( i ) / 7.0 - 0.5 ) ).rgb;
	outputColor = vec4( c / 8.0, inputColor.a );
}`, {
      attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION,
      uniforms: new Map([
        ['prevViewProj', new THREE.Uniform(new THREE.Matrix4())], ['projInv', new THREE.Uniform(new THREE.Matrix4())],
        ['camWorld', new THREE.Uniform(new THREE.Matrix4())], ['strength', new THREE.Uniform(0.5)],
      ]),
    });
  }
}

/** Exposure, ACES filmic tone mapping, colour grade. */
class FilmEffect extends Effect {
  constructor() {
    super('FilmEffect', /* glsl */`
uniform float exposure, saturation, contrast;
uniform vec3 lift, gain, shadowTint, highTint;
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 aces( vec3 color ) {
	const mat3 ACESInputMat = mat3( vec3( 0.59719, 0.07600, 0.02840 ), vec3( 0.35458, 0.90834, 0.13383 ), vec3( 0.04823, 0.01566, 0.83777 ) );
	const mat3 ACESOutputMat = mat3( vec3( 1.60475, -0.10208, -0.00327 ), vec3( -0.53108, 1.10813, -0.07276 ), vec3( -0.07367, -0.00605, 1.07602 ) );
	color *= exposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return clamp( color, 0.0, 1.0 );
}
void mainImage( const in vec4 inputColor, const in vec2 uv, out vec4 outputColor ) {
	vec3 c = aces( max( inputColor.rgb, 0.0 ) );
	float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
	// split toning: tint shadows and highlights differently
	c *= mix( shadowTint, highTint, smoothstep( 0.0, 0.6, l ) );
	c = c * gain + lift * ( 1.0 - c );
	c = 0.18 * pow( max( c, 0.0 ) / 0.18, vec3( contrast ) );
	l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
	c = mix( vec3( l ), c, saturation );
	outputColor = vec4( clamp( c, 0.0, 1.0 ), inputColor.a );
}`, {
      uniforms: new Map([
        ['exposure', new THREE.Uniform(1)], ['saturation', new THREE.Uniform(1.05)], ['contrast', new THREE.Uniform(1.05)],
        ['lift', new THREE.Uniform(new THREE.Vector3())], ['gain', new THREE.Uniform(new THREE.Vector3(1, 1, 1))],
        ['shadowTint', new THREE.Uniform(new THREE.Vector3(1, 1, 1))], ['highTint', new THREE.Uniform(new THREE.Vector3(1, 1, 1))],
      ]),
    });
  }
}

/** Vignette and light film grain, after anti-aliasing. */
class FinishEffect extends Effect {
  constructor() {
    super('FinishEffect', /* glsl */`
uniform float vignette, grain, seed;
void mainImage( const in vec4 inputColor, const in vec2 uv, out vec4 outputColor ) {
	vec2 d = ( uv - 0.5 ) * vec2( aspect, 1.0 );
	float v = 1.0 - vignette * smoothstep( 0.35, 1.05, length( d ) * 1.25 );
	vec2 p = uv * resolution + seed * vec2( 113.0, 71.0 );
	float n = fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - 0.5;
	vec3 c = inputColor.rgb * v;
	c *= 1.0 + n * grain;
	outputColor = vec4( c, inputColor.a );
}`, {
      uniforms: new Map([['vignette', new THREE.Uniform(0.32)], ['grain', new THREE.Uniform(0.05)], ['seed', new THREE.Uniform(0)]]),
    });
  }
}

// ---- grade presets (linear display space, after tone mapping) --------------------
const GRADES = {
  day: { sat: 1.08, con: 1.06, lift: [0.004, 0.003, 0.0], gain: [1.03, 1.0, 0.95], sh: [0.97, 1.0, 1.04], hi: [1.04, 1.0, 0.94] },
  golden: { sat: 1.16, con: 1.08, lift: [0.01, 0.003, 0.0], gain: [1.08, 0.98, 0.86], sh: [0.92, 0.97, 1.08], hi: [1.1, 0.99, 0.84] },
  night: { sat: 0.82, con: 1.1, lift: [0.0, 0.004, 0.012], gain: [0.94, 0.98, 1.06], sh: [0.85, 1.0, 1.15], hi: [1.12, 1.0, 0.85] },
  rain: { sat: 0.78, con: 1.04, lift: [0.0, 0.004, 0.006], gain: [0.96, 1.0, 1.02], sh: [0.94, 1.0, 1.06], hi: [1.0, 1.0, 1.0] },
};
const G0 = { sat: 0, con: 0, lift: [0, 0, 0], gain: [0, 0, 0], sh: [0, 0, 0], hi: [0, 0, 0] };
function blendGrade(ws) {
  const o = G0; o.sat = o.con = 0; for (const k of ['lift', 'gain', 'sh', 'hi']) o[k].fill(0);
  let tot = 0;
  for (const [name, w] of ws) {
    if (w <= 0) continue; const g = GRADES[name]; tot += w;
    o.sat += g.sat * w; o.con += g.con * w;
    for (const k of ['lift', 'gain', 'sh', 'hi']) for (let i = 0; i < 3; i++) o[k][i] += g[k][i] * w;
  }
  o.sat /= tot; o.con /= tot; for (const k of ['lift', 'gain', 'sh', 'hi']) for (let i = 0; i < 3; i++) o[k][i] /= tot;
  return o;
}

// ---- chain ---------------------------------------------------------------------
let composer, renderer, scene, camera;
let ao, puddle, puddlePass, blur, blurPass, bloom, film, finish, dof, aa, mainPass, finishPass;
const prevVP = new THREE.Matrix4();
const gw = [['day', 0], ['golden', 0], ['night', 0], ['rain', 0]];

export function initPost(r, s, c) {
  renderer = r; scene = s; camera = c;
  composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, depthBuffer: true });
  film = new FilmEffect(); finish = new FinishEffect();
  puddle = new PuddleEffect(); blur = new MotionBlurEffect();
  bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.0, luminanceSmoothing: 0.35, intensity: 0.7, radius: 0.72, levels: 7 });
  return composer;
}

/** (Re)build the pass list for a quality level and the current DOF state. */
export function buildChain(q) {
  composer.removeAllPasses();
  if (ao) { ao.dispose && ao.dispose(); ao = null; }
  if (aa) { aa.dispose(); aa = null; }
  composer.addPass(new RenderPass(scene, camera));
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  if (q >= 1) {
    ao = new N8AOPostPass(scene, camera, size.x, size.y);
    const c = ao.configuration;
    c.aoRadius = 2.2; c.distanceFalloff = 1.0; c.intensity = q >= 2 ? 2.4 : 2.0; c.halfRes = q < 3;
    c.gammaCorrection = false;
    ao.setQualityMode(q >= 3 ? 'High' : q >= 2 ? 'Medium' : 'Performance');
    composer.addPass(ao);
  }
  puddlePass = null; blurPass = null;
  if (q >= 2) { puddlePass = new EffectPass(camera, puddle); composer.addPass(puddlePass); }
  if (q >= 3) { blurPass = new EffectPass(camera, blur); composer.addPass(blurPass); }
  const fx = [];
  if (R.dof && q >= 1) {
    if (!dof) dof = new DepthOfFieldEffect(camera, { focusDistance: 10, focusRange: 4, bokehScale: 3, resolutionScale: q >= 3 ? 0.75 : 0.5 });
    fx.push(dof);
  }
  bloom.intensity = q >= 1 ? 0.7 : 0.45;
  fx.push(bloom, film);
  mainPass = new EffectPass(camera, ...fx);
  composer.addPass(mainPass);
  aa = q >= 1 ? new SMAAEffect({ preset: q >= 3 ? SMAAPreset.HIGH : q >= 2 ? SMAAPreset.MEDIUM : SMAAPreset.LOW }) : new FXAAEffect();
  finishPass = new EffectPass(camera, aa, finish);
  composer.addPass(finishPass);
  composer.setSize(innerWidth, innerHeight);
}

export function resizePost() { if (composer) composer.setSize(innerWidth, innerHeight); }

/** Per-frame uniforms. */
export function updatePost(dt) {
  film.uniforms.get('exposure').value = R.exposure;
  // grade weights
  const night = 1 - R.day;
  gw[0][1] = R.day * (1 - R.golden); gw[1][1] = R.golden * R.day; gw[2][1] = night; gw[3][1] = 0;
  for (const g of gw) g[1] *= 1 - R.rain * 0.85;
  gw[3][1] = R.rain * 0.85;
  const g = blendGrade(gw), u = film.uniforms;
  u.get('saturation').value = g.sat; u.get('contrast').value = g.con;
  u.get('lift').value.fromArray(g.lift); u.get('gain').value.fromArray(g.gain);
  u.get('shadowTint').value.fromArray(g.sh); u.get('highTint').value.fromArray(g.hi);
  finish.uniforms.get('seed').value = Math.random();
  finish.uniforms.get('grain').value = R.quality >= 1 ? 0.045 + night * 0.03 : 0;
  // bloom threshold in scene units: what reads as "bright" after exposure
  bloom.luminanceMaterial.threshold = 1.0 / Math.max(0.3, R.exposure);
  camera.updateMatrixWorld();
  if (puddlePass) {
    const on = R.wet > 0.01 && R.mirror && R.mirror.active;
    puddlePass.enabled = on;
    if (on) {
      const pu = puddle.uniforms;
      pu.get('mirror').value = R.mirror.texture; pu.get('mirrorMatrix').value.copy(R.mirror.matrix); pu.get('mirrorY').value = R.mirror.y;
      pu.get('projInv').value.copy(camera.projectionMatrixInverse); pu.get('camWorld').value.copy(camera.matrixWorld);
      pu.get('cameraPos').value.setFromMatrixPosition(camera.matrixWorld);
      pu.get('wet').value.set(R.wet, R.wet, R.time, R.rain);
    }
  }
  if (blurPass) {
    const bu = blur.uniforms;
    bu.get('prevViewProj').value.copy(prevVP); bu.get('projInv').value.copy(camera.projectionMatrixInverse); bu.get('camWorld').value.copy(camera.matrixWorld);
    bu.get('strength').value = dt > 0 ? Math.min(1, (1 / 60) / dt) * 0.5 : 0;
  }
  prevVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  if (dof && R.dof) {
    dof.cocMaterial.focusDistance = R.dof.focus; dof.cocMaterial.focusRange = R.dof.range ?? Math.max(1.5, R.dof.focus * 0.25);
    dof.bokehScale = R.dof.aperture;
  }
}

export function renderPost(dt) { composer.render(dt); }
export const postComposer = () => composer;
