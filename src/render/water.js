// Water for the Hooghly, the sea, tanks and ponds. Owner: render agent.
// createWater(geometry, opts) -> THREE.Mesh. The geometry lies flat (any shape) in world
// space at y = opts.level (or is positioned there by the caller). Reflections come from
// the shared planar mirror at High/Ultra, otherwise from the sky environment cube.
import * as THREE from 'three';
import { R } from './shared.js';
import { hidden } from './mirror.js';

let normalTex = null;
/** A tileable water normal map, generated once from integer-frequency waves. */
function waterNormals() {
  if (normalTex) return normalTex;
  const S = 256, data = new Uint8Array(S * S * 4), waves = [];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 28; i++) {
    const kx = Math.round((rnd() - 0.5) * 24), ky = Math.round((rnd() - 0.5) * 24);
    if (!kx && !ky) continue;
    waves.push({ kx, ky, a: 1 / Math.hypot(kx, ky) ** 1.15, p: rnd() * 6.283 });
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let dx = 0, dy = 0;
    for (const w of waves) { const ph = ((w.kx * x + w.ky * y) / S) * 6.283 + w.p; const c = Math.cos(ph) * w.a; dx += c * w.kx; dy += c * w.ky; }
    const nx = -dx * 0.08, ny = -dy * 0.08, l = Math.hypot(nx, ny, 1), o = (y * S + x) * 4;
    data[o] = (nx / l * 0.5 + 0.5) * 255; data[o + 1] = (ny / l * 0.5 + 0.5) * 255; data[o + 2] = (1 / l * 0.5 + 0.5) * 255; data[o + 3] = 255;
  }
  normalTex = new THREE.DataTexture(data, S, S);
  normalTex.wrapS = normalTex.wrapT = THREE.RepeatWrapping;
  normalTex.minFilter = THREE.LinearMipmapLinearFilter; normalTex.magFilter = THREE.LinearFilter;
  normalTex.generateMipmaps = true; normalTex.anisotropy = 4; normalTex.needsUpdate = true;
  return normalTex;
}

const VS = /* glsl */`
#include <common>
#include <fog_pars_vertex>
varying vec3 vW;
varying vec2 vUv;
varying float vShore;
#ifdef HAS_SHORE
attribute float shore;
#endif
void main() {
	vUv = uv;
	#ifdef HAS_SHORE
	vShore = shore;
	#else
	vShore = 1e4;
	#endif
	vec4 wp = modelMatrix * vec4( position, 1.0 );
	vW = wp.xyz;
	vec4 mvPosition = viewMatrix * wp;
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}`;
const FS = /* glsl */`
#include <common>
#include <fog_pars_fragment>
uniform sampler2D nmap, mirror;
uniform samplerCube envCube;
uniform mat4 mirrorMatrix;
uniform float useMirror, time, sunI, envI, scale, strength, foamWidth, uvWidth, rain, flash;
uniform vec3 sunDir, sunColor, deep, fogTint;
uniform vec2 flow;
varying vec3 vW;
varying vec2 vUv;
varying float vShore;
float wHash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float wNoise( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( wHash( i ), wHash( i + vec2( 1, 0 ) ), f.x ), mix( wHash( i + vec2( 0, 1 ) ), wHash( i + vec2( 1, 1 ) ), f.x ), f.y ); }
void main() {
	vec2 p = vW.xz * scale;
	vec3 a = texture2D( nmap, p + flow * time ).xyz * 2.0 - 1.0;
	vec3 b = texture2D( nmap, p * 1.9 - vec2( flow.y, - flow.x ) * time * 0.8 + 0.37 ).xyz * 2.0 - 1.0;
	vec3 c = texture2D( nmap, p * 0.27 + flow * time * 0.4 ).xyz * 2.0 - 1.0;
	vec2 g = ( a.xy + b.xy * 0.6 + c.xy * 0.8 ) * strength;
	#ifdef USE_FOG
	if ( rain > 0.01 ) g += rRipple( vW.xz * 1.3, time ) * rain * 0.25;
	#endif
	vec3 N = normalize( vec3( g.x, 1.0, g.y ) );
	vec3 V = normalize( cameraPosition - vW );
	float fres = 0.02 + 0.98 * pow( 1.0 - max( dot( N, V ), 0.0 ), 5.0 );
	vec3 refl;
	if ( useMirror > 0.5 ) {
		vec4 mp = mirrorMatrix * vec4( vW, 1.0 );
		refl = texture2D( mirror, mp.xy / mp.w + N.xz * 0.04 ).rgb;
	} else {
		refl = textureCube( envCube, reflect( - V, N ) ).rgb * envI;
	}
	// silty Hooghly water: light scattered back from the murk
	vec3 lit = sunColor * sunI * max( sunDir.y, 0.0 ) * 0.25 + vec3( envI * 0.35 ) * fogTint;
	vec3 body = deep * lit;
	vec3 H = normalize( sunDir + V );
	vec3 spec = sunColor * sunI * ( pow( max( dot( N, H ), 0.0 ), 600.0 ) * 30.0 + pow( max( dot( N, H ), 0.0 ), 60.0 ) * 0.4 );
	// foam along the banks
	float shore = min( vShore, uvWidth > 0.0 ? min( vUv.x, 1.0 - vUv.x ) * uvWidth : 1e4 );
	float fn = wNoise( vW.xz * 0.9 + time * 0.15 ) * 0.6 + wNoise( vW.xz * 3.1 - time * 0.3 ) * 0.4;
	float foam = smoothstep( foamWidth, 0.0, shore ) * smoothstep( 0.35, 0.7, fn + 0.25 * sin( shore * 3.0 - time * 1.5 ) );
	vec3 col = mix( body, refl, fres ) + spec * ( 1.0 - foam );
	col = mix( col, lit * 0.9, foam * 0.85 );
	col += vec3( 0.7, 0.75, 1.0 ) * flash * fres * 0.5;
	gl_FragColor = vec4( col, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`;

const MIST_FS = /* glsl */`
uniform float mist, time;
uniform vec3 color;
varying vec3 vW;
float mHash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float mNoise( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( mHash( i ), mHash( i + vec2( 1, 0 ) ), f.x ), mix( mHash( i + vec2( 0, 1 ) ), mHash( i + vec2( 1, 1 ) ), f.x ), f.y ); }
void main() {
	float n = mNoise( vW.xz * 0.018 + time * vec2( 0.006, 0.002 ) ) * 0.6 + mNoise( vW.xz * 0.07 - time * 0.01 ) * 0.4;
	float d = length( vW.xz - cameraPosition.xz );
	float a = mist * smoothstep( 0.3, 0.8, n ) * smoothstep( 4.0, 30.0, d ) * 0.55;
	gl_FragColor = vec4( color, a );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;

/**
 * Make a water surface.
 * @param {THREE.BufferGeometry} geometry flat geometry in world units (y up)
 * @param {object} [opts]
 *   level     water height in m (default 0); the mesh is placed there if the geometry sits at y = 0
 *   color     body colour, default silty river green-brown '#3a4a3a'
 *   flow      [x, z] drift of the ripples in tiles per second (default [0.012, 0.004])
 *   scale     ripple tiles per metre (default 0.045); strength: ripple slope (default 0.35)
 *   foamWidth foam band at the banks in metres (default 3). Foam uses a per-vertex
 *             attribute 'shore' (metres to the bank) when the geometry has one, else
 *             uvWidth (metres across the river when uv.x runs 0..1 bank to bank)
 *   mist      true to grow morning mist over this water (default true for big water)
 */
export function createWater(geometry, opts = {}) {
  const level = opts.level ?? 0;
  const fog = THREE.UniformsUtils.clone(THREE.UniformsLib.fog);
  // keep the shared global uniform arrays shared (clone copies their wrapper only)
  for (const k of ['rFogA', 'rFogB', 'rFogC', 'rWet']) fog[k] = THREE.UniformsLib.fog[k];
  const u = {
    ...fog,
    nmap: { value: waterNormals() }, mirror: { value: R.mirror ? R.mirror.texture : null }, envCube: { value: R.envCube },
    mirrorMatrix: { value: R.mirror ? R.mirror.matrix : new THREE.Matrix4() }, useMirror: { value: 0 },
    time: { value: 0 }, sunI: { value: 3 }, envI: { value: 1 }, scale: { value: opts.scale ?? 0.045 }, strength: { value: opts.strength ?? 0.35 },
    foamWidth: { value: opts.foamWidth ?? 3 }, uvWidth: { value: opts.uvWidth ?? 0 }, rain: { value: 0 }, flash: { value: 0 },
    sunDir: { value: R.sunDir }, sunColor: { value: R.sunColor }, deep: { value: new THREE.Color(opts.color ?? '#3a4a3a') }, fogTint: { value: new THREE.Color(1, 1, 1) },
    flow: { value: new THREE.Vector2(...(opts.flow ?? [0.012, 0.004])) },
  };
  const mat = new THREE.ShaderMaterial({ name: 'RAJWater', vertexShader: VS, fragmentShader: FS, uniforms: u, fog: true, defines: geometry.attributes.shore ? { HAS_SHORE: '' } : {} });
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.name = 'RAJWater';
  geometry.computeBoundingBox();
  if (Math.abs(geometry.boundingBox.max.y - geometry.boundingBox.min.y) < 0.01 && Math.abs(geometry.boundingBox.min.y) < 0.01) mesh.position.y = level;
  mesh.receiveShadow = false; mesh.castShadow = false;
  mesh.userData.water = { level, mat };
  hidden.add(mesh);
  // morning mist sheets over big water
  const bb = geometry.boundingBox, sx = bb.max.x - bb.min.x, sz = bb.max.z - bb.min.z;
  if (opts.mist ?? (sx * sz > 4000)) {
    const mm = new THREE.ShaderMaterial({
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: MIST_FS, uniforms: { mist: { value: 0 }, time: u.time, color: { value: R.fogColor } },
      transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    });
    for (const h of [0.7, 2.2]) {
      const pg = new THREE.PlaneGeometry(sx + 60, sz + 60); pg.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(pg, mm);
      m.position.set((bb.min.x + bb.max.x) / 2 - mesh.position.x, h, (bb.min.z + bb.max.z) / 2 - mesh.position.z);
      m.renderOrder = 5; m.name = 'RAJMist'; mesh.add(m); hidden.add(m);
    }
    mesh.userData.water.mist = mm;
  }
  R.waters.push(mesh);
  return mesh;
}

const _sph = new THREE.Sphere(), _fr = new THREE.Frustum(), _m = new THREE.Matrix4(), WHITE = new THREE.Color(1, 1, 1);
/** Per-frame: uniforms, and which water is visible (decides the mirror plane). */
export function updateWater(camera) {
  _fr.setFromProjectionMatrix(_m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  let best = null, bd = Infinity;
  for (let i = R.waters.length - 1; i >= 0; i--) {
    const w = R.waters[i];
    if (!w.parent) { R.waters.splice(i, 1); continue; }
    const d = w.userData.water, u = d.mat.uniforms;
    u.time.value = R.time; u.sunI.value = R.sunIntensity; u.envI.value = R.envIntensity; u.rain.value = R.rain; u.flash.value = R.flash;
    u.envCube.value = R.envCube; u.fogTint.value.copy(R.fogColor).multiplyScalar(1 / Math.max(0.02, R.fogColor.g)).lerp(WHITE, 0.6);
    if (R.mirror) { u.mirror.value = R.mirror.texture; u.mirrorMatrix.value = R.mirror.matrix; }
    u.useMirror.value = R.mirror && R.mirror.active && Math.abs(R.mirror.y - d.level) < 1.5 ? 1 : 0;
    if (d.mist) d.mist.uniforms.mist.value = R.mist;
    if (!w.visible) continue;
    if (!w.geometry.boundingSphere) w.geometry.computeBoundingSphere();
    _sph.copy(w.geometry.boundingSphere).applyMatrix4(w.matrixWorld);
    if (!_fr.intersectsSphere(_sph)) continue;
    const dist = Math.max(0, _sph.center.distanceTo(camera.position) - _sph.radius);
    if (dist < bd) { bd = dist; best = d; }
  }
  return best && bd < 250 ? best.level : null;
}
