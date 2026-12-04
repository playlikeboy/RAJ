// Sky dome: Preetham daylight scattering (after three.js examples/jsm/objects/Sky.js, MIT),
// a cloud layer, stars, a moon with phase, lightning, and a horizon that fades into the
// fog colour so distant buildings and sky meet without a seam. Owner: render agent.
import * as THREE from 'three';
import { R } from './shared.js';

const SKY_VS = /* glsl */`
varying vec3 vDir;
void main() {
	vDir = normalize( ( modelMatrix * vec4( position, 0.0 ) ).xyz );
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
	gl_Position.z = gl_Position.w;
}`;

const SKY_FS = /* glsl */`
varying vec3 vDir;
uniform vec3 sunDir, moonDir, fogCol, fogSun, sunLight, ambLight, cityGlow;
uniform float rayleigh, turbidity, mieCoef, mieG, skyScale, night, overcast, cover, density, time, flash, horizon, stars, cloudOctaves;
uniform vec2 flashPos;

const float pi = 3.141592653589793;
const vec3 totalRayleigh = vec3( 5.804542996261093E-6, 1.3562911419845635E-5, 3.0265902468824876E-5 );
const vec3 MieConst = vec3( 1.8399918514433978E14, 2.7798023919660528E14, 4.0790479543861094E14 );

vec2 grad( vec2 i ) { vec3 p = fract( i.xyx * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yzx + 33.33 ); return fract( ( p.xx + p.yz ) * p.zy ) * 2.0 - 1.0; }
float noise( vec2 p ) {
	vec2 i = floor( p ), f = fract( p ), u = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 );
	return mix( mix( dot( grad( i ), f ), dot( grad( i + vec2( 1, 0 ) ), f - vec2( 1, 0 ) ), u.x ),
		mix( dot( grad( i + vec2( 0, 1 ) ), f - vec2( 0, 1 ) ), dot( grad( i + vec2( 1, 1 ) ), f - vec2( 1, 1 ) ), u.x ), u.y ) * 1.6;
}
float fbm( vec2 p, float drift ) {
	float r = 0.0, a = 1.0;
	for ( int i = 0; i < 5; i ++ ) { if ( float( i ) >= cloudOctaves ) break; r += a * noise( p ); a *= 0.5; p = p * 2.03 + drift; }
	return r;
}
float hash3( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }

vec3 preetham( vec3 dir, out vec3 Fex ) {
	float sunfade = 1.0 - clamp( 1.0 - exp( sunDir.y * 1.0 ), 0.0, 1.0 );
	vec3 betaR = totalRayleigh * ( rayleigh - ( 1.0 - sunfade ) );
	vec3 betaM = 0.434 * ( 0.2 * turbidity ) * 10E-18 * MieConst * mieCoef;
	float sunE = 1000.0 * max( 0.0, 1.0 - exp( - ( ( 1.6110731556870734 - acos( clamp( sunDir.y, -1.0, 1.0 ) ) ) / 1.5 ) ) );
	float zen = acos( max( 0.0, dir.y ) );
	float inv = 1.0 / ( cos( zen ) + 0.15 * pow( 93.885 - zen * 180.0 / pi, -1.253 ) );
	Fex = exp( - ( betaR * 8.4E3 * inv + betaM * 1.25E3 * inv ) );
	float c = dot( dir, sunDir );
	float rPhase = 0.05968310365946075 * ( 1.0 + pow( c * 0.5 + 0.5, 2.0 ) );
	float g2 = mieG * mieG;
	float mPhase = 0.07957747154594767 * ( 1.0 - g2 ) / pow( 1.0 - 2.0 * mieG * c + g2, 1.5 );
	vec3 bt = ( betaR * rPhase + betaM * mPhase ) / ( betaR + betaM );
	vec3 Lin = pow( sunE * bt * ( 1.0 - Fex ), vec3( 1.5 ) );
	Lin *= mix( vec3( 1.0 ), pow( sunE * bt * Fex, vec3( 0.5 ) ), clamp( pow( 1.0 - sunDir.y, 5.0 ), 0.0, 1.0 ) );
	return ( Lin + vec3( 0.1 ) * Fex ) * 0.04;
}

void main() {
	vec3 dir = normalize( vDir );
	vec3 d = vec3( dir.x, max( dir.y, 0.0 ), dir.z );
	vec3 Fex;
	vec3 sky = preetham( normalize( d + vec3( 0.0, 0.001, 0.0 ) ), Fex ) * skyScale;
	// night sky: deep blue, a little warm city glow low down
	sky += night * ( vec3( 0.0035, 0.006, 0.014 ) * ( 1.0 - 0.6 * d.y ) + cityGlow * exp( - d.y * 9.0 ) );
	// overcast: flatten and grey the sky
	sky = mix( sky, fogCol * vec3( 0.96, 0.98, 1.03 ) * ( 1.0 - 0.3 * d.y ), overcast * 0.9 );

	float cs = dot( dir, sunDir );
	// sun disc (behind clouds below)
	float disc = smoothstep( 0.99996, 0.99999, cs ) * ( 1.0 - overcast );
	vec3 sunDisc = disc * Fex * 60.0 * smoothstep( -0.02, 0.02, sunDir.y );

	// stars
	vec3 starCol = vec3( 0.0 );
	if ( stars > 0.001 && dir.y > 0.0 ) {
		vec3 sp = dir * 260.0, cell = floor( sp );
		float h = hash3( cell );
		if ( h > 0.982 ) {
			vec3 o = vec3( hash3( cell + 11.0 ), hash3( cell + 23.0 ), hash3( cell + 37.0 ) ) - 0.5;
			float r = length( fract( sp ) - 0.5 - o * 0.6 );
			float tw = 0.65 + 0.35 * sin( time * ( 2.0 + h * 9.0 ) + h * 80.0 );
			starCol = vec3( 0.9 + o.x * 0.3, 0.92, 1.0 - o.x * 0.25 ) * smoothstep( 0.16, 0.0, r ) * pow( ( h - 0.982 ) / 0.018, 3.0 ) * 1.6 * tw;
		}
		starCol *= stars * smoothstep( 0.0, 0.25, dir.y );
	}
	// moon: lit by the sun, with a little earthshine and dark maria
	vec3 moon = vec3( 0.0 );
	float mc = dot( dir, moonDir );
	float mr = 0.0115;
	if ( mc > cos( mr ) ) {
		vec3 t1 = normalize( cross( moonDir, vec3( 0.0, 1.0, 0.0 ) ) ), t2 = cross( t1, moonDir );
		vec2 q = vec2( dot( dir, t1 ), dot( dir, t2 ) ) / sin( mr );
		float z = sqrt( max( 0.0, 1.0 - dot( q, q ) ) );
		vec3 n = q.x * t1 + q.y * t2 - z * moonDir;
		float maria = 0.75 + 0.25 * smoothstep( -0.3, 0.4, noise( q * 2.3 + 4.0 ) + 0.5 * noise( q * 6.0 ) );
		float lit = max( dot( n, sunDir ), 0.0 ) + 0.015;
		moon = vec3( 1.0, 0.96, 0.9 ) * lit * maria * 3.2 * smoothstep( 1.0, 0.92, length( q ) );
	}
	float mAng = acos( clamp( mc, -1.0, 1.0 ) );
	vec3 moonGlow = vec3( 0.55, 0.65, 0.9 ) * ( exp( - mAng * 30.0 ) * 0.12 + exp( - mAng * 5.0 ) * 0.02 ) * night * smoothstep( -0.05, 0.1, moonDir.y );

	vec3 col = sky + starCol + moonGlow + ( moon + sunDisc ) * smoothstep( -0.01, 0.01, dir.y );

	// clouds on a curved plane
	if ( dir.y > 0.0 && cover > 0.0 ) {
		vec2 uv = dir.xz / ( dir.y + 0.08 ) * 0.9 + vec2( time * 0.004, time * 0.0015 );
		float n = clamp( fbm( uv * 1.6, time * 0.002 ) * 0.7 + 0.5, 0.0, 1.0 );
		float region = noise( uv * 0.35 + 7.0 ) * 0.37 + 0.5;
		float cov = clamp( cover + ( region - 0.5 ) * 0.5 * ( 1.0 - overcast ), 0.0, 1.0 );
		float th = 1.0 - cov;
		float m = smoothstep( th, th + 0.28, n );
		float depth = max( 0.0, n - th );
		// self-shadowing: density a little toward the sun
		float n2 = clamp( fbm( ( uv + sunDir.xz * 0.06 ) * 1.6, time * 0.002 ) * 0.7 + 0.5, 0.0, 1.0 );
		float shade = exp( - max( 0.0, n2 - th ) * 5.0 * ( 0.6 + density ) );
		float silver = clamp( 0.51 / pow( 1.49 - cs * 1.4, 1.5 ), 0.0, 3.0 ) * m * ( 1.0 - m ) * 4.0;
		vec3 cc = ambLight * ( 0.75 - 0.35 * overcast ) + sunLight * ( shade * 0.85 + silver * 0.3 ) * ( 1.0 - overcast * 0.8 );
		cc = mix( cc, ambLight * 0.75, overcast * 0.8 ); // monsoon cloud is an even dark grey underneath
		cc += cityGlow * night * 2.0 * ( 1.0 - dir.y );
		// lightning lights the clouds from inside
		float fl = flash * ( 0.4 + 1.6 * exp( - length( dir.xz / ( dir.y + 0.1 ) - flashPos ) * 0.8 ) );
		cc += vec3( 0.8, 0.85, 1.0 ) * fl * 2.5;
		float alpha = ( 1.0 - exp( - depth * ( 4.0 + density * 14.0 ) ) ) * smoothstep( 0.0, 0.08, dir.y );
		alpha = max( alpha, overcast * 0.85 ); // a monsoon sky has no gaps
		vec3 aerial = mix( col, cc, mix( 1.0, Fex.g, 0.6 ) );
		col = mix( col, aerial, clamp( alpha * 1.4, 0.0, 1.0 ) );
	}
	col += vec3( 0.6, 0.65, 0.8 ) * flash * 0.15;

	// horizon: fade into the fog colour (warmer and brighter toward the sun)
	vec3 fc = fogCol + fogSun * pow( max( cs, 0.0 ), 6.0 );
	float hz = exp( - max( dir.y, 0.0 ) * horizon );
	col = mix( col, fc, clamp( hz, 0.0, 1.0 ) );
	if ( dir.y < 0.0 ) col = fc;

	gl_FragColor = vec4( col, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;

export function makeSky() {
  const mat = new THREE.ShaderMaterial({
    name: 'RAJSky',
    vertexShader: SKY_VS, fragmentShader: SKY_FS,
    uniforms: {
      sunDir: { value: R.sunDir }, moonDir: { value: R.moonDir },
      fogCol: { value: R.fogColor }, fogSun: { value: new THREE.Color() },
      sunLight: { value: new THREE.Color() }, ambLight: { value: new THREE.Color() }, cityGlow: { value: new THREE.Color(0.006, 0.0035, 0.0015) },
      rayleigh: { value: 1.5 }, turbidity: { value: 4 }, mieCoef: { value: 0.006 }, mieG: { value: 0.8 },
      skyScale: { value: 0.5 }, night: { value: 0 }, overcast: { value: 0 }, cover: { value: 0.35 }, density: { value: 0.3 },
      time: { value: 0 }, flash: { value: 0 }, flashPos: { value: new THREE.Vector2() }, horizon: { value: 9 }, stars: { value: 0 }, cloudOctaves: { value: 5 },
    },
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), mat);
  mesh.name = 'RAJSky'; mesh.frustumCulled = false; mesh.renderOrder = -1e6;
  mesh.onBeforeRender = (r, s, cam) => mesh.position.copy(cam.position);
  return mesh;
}

// ---- CPU twin of the scattering model, for light and fog colours ----------------
const TR = [5.804542996261093e-6, 1.3562911419845635e-5, 3.0265902468824876e-5];
const MC = [1.8399918514433978e14, 2.7798023919660528e14, 4.0790479543861094e14];
/** Sun transmittance through the atmosphere (rgb, 0..1) for a sun elevation sin `sy`. */
export function transmittance(sy, turbidity, mieCoef, rayleigh, out) {
  const sunfade = 1 - Math.min(1, Math.max(0, 1 - Math.exp(sy)));
  const zen = Math.acos(Math.max(0, sy));
  const inv = 1 / (Math.cos(zen) + 0.15 * Math.pow(93.885 - (zen * 180) / Math.PI, -1.253));
  const c = [];
  for (let i = 0; i < 3; i++) {
    const bR = TR[i] * (rayleigh - (1 - sunfade)), bM = 0.434 * 0.2 * turbidity * 10e-18 * MC[i] * mieCoef;
    c.push(Math.exp(-(bR * 8.4e3 * inv + bM * 1.25e3 * inv)));
  }
  return out.setRGB(c[0], c[1], c[2]);
}
/** Preetham sky radiance for direction (dx, dy, dz), matching the shader's skyScale. */
export function skyRadiance(dx, dy, dz, sun, p, out) {
  const sunfade = 1 - Math.min(1, Math.max(0, 1 - Math.exp(sun.y)));
  const sunE = 1000 * Math.max(0, 1 - Math.exp(-((1.6110731556870734 - Math.acos(Math.min(1, Math.max(-1, sun.y)))) / 1.5)));
  dy = Math.max(dy, 0.001);
  const zen = Math.acos(dy);
  const inv = 1 / (Math.cos(zen) + 0.15 * Math.pow(93.885 - (zen * 180) / Math.PI, -1.253));
  const c = dx * sun.x + dy * sun.y + dz * sun.z;
  const rPhase = 0.05968310365946075 * (1 + Math.pow(c * 0.5 + 0.5, 2));
  const g2 = p.mieG * p.mieG, mPhase = 0.07957747154594767 * (1 - g2) / Math.pow(1 - 2 * p.mieG * c + g2, 1.5);
  const k = Math.min(1, Math.max(0, Math.pow(1 - sun.y, 5))), v = [];
  for (let i = 0; i < 3; i++) {
    const bR = TR[i] * (p.rayleigh - (1 - sunfade)), bM = 0.434 * 0.2 * p.turbidity * 10e-18 * MC[i] * p.mieCoef;
    const fex = Math.exp(-(bR * 8.4e3 * inv + bM * 1.25e3 * inv));
    const bt = (bR * rPhase + bM * mPhase) / (bR + bM);
    let lin = Math.pow(sunE * bt * (1 - fex), 1.5);
    lin *= 1 + (Math.pow(sunE * bt * fex, 0.5) - 1) * k;
    v.push((lin + 0.1 * fex) * 0.04 * p.skyScale);
  }
  return out.setRGB(v[0], v[1], v[2]);
}
