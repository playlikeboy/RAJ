// Global shader patches for every built-in three.js material. Owner: render agent.
// Runs at import time, before any material compiles.
//  - fog: exponential height fog + a thin ground mist layer + sun in-scattering
//    (the fog is brighter and warmer toward the sun), instead of plain FogExp2.
//  - wetness (MeshStandard / MeshPhysical only): rain darkens and smooths surfaces,
//    up-facing surfaces collect puddles with raindrop ripples.
// The extra uniforms are shared Float32Arrays from shared.js (see the note there).
import * as THREE from 'three';
import { U } from './shared.js';

const C = THREE.ShaderChunk;

C.fog_pars_vertex = /* glsl */`
#ifdef USE_FOG
	varying float vFogDepth;
	varying vec3 vRWorld;
#endif
`;
C.fog_vertex = /* glsl */`
#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
	vRWorld = ( mvPosition.xyz - viewMatrix[ 3 ].xyz ) * mat3( viewMatrix );
#endif
`;
C.fog_pars_fragment = /* glsl */`
#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	varying vec3 vRWorld;
	uniform vec4 rFogA;
	uniform vec4 rFogB;
	uniform vec4 rFogC;
	uniform vec4 rWet;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
	float rHash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
	float rNoise( vec2 p ) {
		vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
		return mix( mix( rHash( i ), rHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( rHash( i + vec2( 0.0, 1.0 ) ), rHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
	}
	vec2 rRipple( vec2 p, float t ) {
		vec2 g = vec2( 0.0 );
		for ( int i = 0; i < 2; i ++ ) {
			vec2 c = floor( p ), f = fract( p ) - 0.5;
			float h = rHash( c + float( i ) * 7.13 );
			float ph = fract( t * 1.1 + h );
			vec2 d = f - ( vec2( rHash( c + 3.7 ), rHash( c + 9.2 ) ) - 0.5 ) * 0.5;
			float r = length( d ), rr = ph * 0.45;
			float w = sin( ( r - rr ) * 45.0 ) * smoothstep( 0.07, 0.0, abs( r - rr ) ) * ( 1.0 - ph );
			g += d / max( r, 1e-3 ) * w;
			p = p * 1.37 + 3.1;
		}
		return g;
	}
#endif
`;
C.fog_fragment = /* glsl */`
#ifdef USE_FOG
	#ifdef FOG_EXP2
		vec3 rRay = vRWorld - cameraPosition;
		float rLen = length( rRay );
		float rFh = max( rFogA.y, 1e-4 );
		float rDy = rRay.y * rFh;
		float rOd = fogDensity * exp( - rFh * ( cameraPosition.y - rFogA.z ) ) * rLen * ( abs( rDy ) > 1e-3 ? ( 1.0 - exp( - rDy ) ) / rDy : 1.0 );
		float rFm = max( rFogB.w, 1e-3 );
		float rDm = rRay.y * rFm;
		rOd += rFogA.w * exp( - rFm * max( cameraPosition.y - rFogA.z, 0.0 ) ) * rLen * ( abs( rDm ) > 1e-3 ? ( 1.0 - exp( - rDm ) ) / rDm : 1.0 );
		float fogFactor = 1.0 - exp( - rOd );
		vec3 rFogCol = fogColor + rFogC.rgb * pow( max( dot( rRay / max( rLen, 1e-4 ), rFogB.xyz ), 0.0 ), 6.0 );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
		vec3 rFogCol = fogColor;
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, rFogCol, fogFactor );
#endif
`;

const WET_ROUGH = /* glsl */`
#if defined( USE_FOG ) && defined( STANDARD )
	float rPud = 0.0;
	if ( rWet.x > 0.001 ) {
		vec3 rGN = normalize( cross( dFdx( vRWorld ), dFdy( vRWorld ) ) );
		float rUp = smoothstep( 0.75, 0.95, abs( rGN.y ) );
		float rN = rNoise( vRWorld.xz * 0.09 ) * 0.6 + rNoise( vRWorld.xz * 0.41 ) * 0.4;
		float rT = 0.66 - rWet.y * 0.22;
		rPud = smoothstep( rT, rT + 0.06, rN ) * rUp * rWet.x;
		float rW = rWet.x * mix( 0.5, 1.0, rUp );
		diffuseColor.rgb *= mix( 1.0, 0.6, rW ) * mix( 1.0, 0.75, rPud );
		roughnessFactor = mix( roughnessFactor, min( roughnessFactor, 0.3 ), rW );
		roughnessFactor = mix( roughnessFactor, 0.03, rPud );
	}
#endif
`;
const WET_NORMAL = /* glsl */`
#if defined( USE_FOG ) && defined( STANDARD )
	if ( rWet.w > 0.01 && rPud > 0.01 ) {
		vec2 rG = rRipple( vRWorld.xz * 3.2, rWet.z ) * rWet.w * 0.09;
		normal = normalize( mix( normal, ( viewMatrix * vec4( normalize( vec3( - rG.x, 1.0, - rG.y ) ), 0.0 ) ).xyz, rPud ) );
	}
#endif
`;
C.roughnessmap_fragment = C.roughnessmap_fragment + WET_ROUGH;
C.normal_fragment_maps = C.normal_fragment_maps + WET_NORMAL;

// add the shared uniforms to every built-in shader that has fog, and to UniformsLib.fog
// so ShaderMaterials made later with UniformsUtils.merge([UniformsLib.fog, ...]) get them
const extra = { rFogA: { value: U.fogA }, rFogB: { value: U.fogB }, rFogC: { value: U.fogC }, rWet: { value: U.wet } };
Object.assign(THREE.UniformsLib.fog, extra);
for (const k in THREE.ShaderLib) {
  const u = THREE.ShaderLib[k].uniforms;
  if (u && 'fogDensity' in u) Object.assign(u, extra);
}
