// Skin + clothing material for the base body. Clothes are painted by body region
// (torso / arm / leg, with a 0..1 coordinate along each) and pushed out a little along the
// normal so they read as cloth over the body, with the muscle detail of the normal map
// flattened under them. One material per character (its own uniforms), one shared program.
import * as THREE from 'three';

const C = (c) => new THREE.Color(c);
/** Clothing description -> uniform values. See looks.js for the fields. */
export function outfitUniforms(o, T) {
  const col = (c, a = 1) => { const x = C(c || '#000'); return new THREE.Vector4(x.r, x.g, x.b, c ? a : 0); };
  return {
    uSkin: { value: C(o.skin || '#8d5a3b') },
    uTexAvg: { value: T.texAvg.clone() },
    uTop: { value: col(o.top) }, uTopPat: { value: new THREE.Vector4(...C(o.top2 || o.top || '#000').toArray(), o.topPat || 0) },
    uSleeve: { value: o.sleeve === undefined ? 1.0 : o.sleeve },
    uNeck: { value: new THREE.Vector2(o.neck === undefined ? 0.085 : o.neck, o.vneck || 0) }, // collar radius, v-neck depth
    uNeckP: { value: T.bd.pos.neck_01.clone() },
    uVestNeck: { value: new THREE.Vector2(o.vestNeck === undefined ? 0.1 : o.vestNeck, o.vestV === undefined ? 0.12 : o.vestV) },
    uMid: { value: new THREE.Vector2(o.midriff ? o.midriff[0] : 9, o.midriff ? o.midriff[1] : 9) },
    uBot: { value: col(o.bottom) }, uBotPat: { value: new THREE.Vector4(...C(o.bottom2 || o.bottom || '#000').toArray(), o.botPat || 0) },
    uLeg: { value: o.leg === undefined ? 1.0 : o.leg }, uWaist: { value: o.waist === undefined ? 0.12 : o.waist },
    uVest: { value: col(o.vest) }, uVestArm: { value: o.vestSleeve || 0 }, uVestOpen: { value: o.vestOpen === undefined ? 0.03 : o.vestOpen },
    uVestLen: { value: o.vestLen === undefined ? 0.0 : o.vestLen },
    uBelt: { value: col(o.belt) }, uCross: { value: col(o.crossbelt) }, uTie: { value: col(o.tie) },
    uSock: { value: col(o.sock) }, uSockFrom: { value: o.sockFrom === undefined ? 0.62 : o.sockFrom },
    uShoe: { value: col(o.shoe) }, uShoeTop: { value: o.shoeTop === undefined ? 0.98 : o.shoeTop },
    uLoose: { value: new THREE.Vector3(o.looseTop === undefined ? 0.012 : o.looseTop, o.looseBot === undefined ? 0.014 : o.looseBot, o.looseVest === undefined ? 0.02 : o.looseVest) },
    uFwd: { value: T.bd.fwd }, uLeft: { value: T.bd.left },
    uShirtCol: { value: col(o.shirt) },
    // painted hair on the scalp (under hair meshes, hats and turbans): colour, hairline heights
    uHair: { value: col(o.scalp) },
    uHairLine: { value: new THREE.Vector3(T.head.nose.y + 0.075, T.head.nose.y + 0.03, T.head.nose.y - 0.045) },
    uHeadC: { value: new THREE.Vector4(T.head.cx, T.head.box.min.y, T.head.cz, T.head.rz) },
  };
}

const COMMON = /* glsl */`
uniform vec4 uTop, uTopPat, uBot, uBotPat, uVest, uBelt, uCross, uTie, uSock, uShoe, uShirtCol;
uniform float uSleeve, uLeg, uWaist, uVestArm, uVestOpen, uVestLen, uSockFrom, uShoeTop, uFwd, uLeft;
uniform vec2 uNeck, uMid, uVestNeck;
uniform vec3 uNeckP;
uniform vec3 uLoose;
// coverage: x top, y bottom, z vest, w feet (sock/shoe)
vec4 cover(vec4 part, vec3 t, vec3 p) {
  float front = p.z * uFwd;
  // neck opening: a round collar around the base of the neck, plus a V at the front
  vec3 d = p - uNeckP;
  float nr = length(vec3(d.x, d.y * 1.5, d.z)), vf = step(0.0, front) * step(d.y, 0.0);
  float hole = max(step(nr, uNeck.x), vf * step(abs(d.x), (d.y + uNeck.x * 0.6 + uNeck.y) * 0.5));
  float vhole = max(step(nr, uVestNeck.x), vf * step(abs(d.x), (d.y + uVestNeck.x * 0.6 + uVestNeck.y) * 0.45));
  float mid = step(uMid.x, t.x) * step(t.x, uMid.y);
  // the base of the neck counts as torso, so the collar edge follows the round/V opening
  float torso = min(1.0, part.x + part.w * step(p.y, uNeckP.y + 0.035));
  float top = torso * step(uWaist, t.x) * (1.0 - hole) * (1.0 - mid) + part.y * step(t.y, uSleeve);
  float bot = part.z * step(t.z, uLeg) + part.x * step(t.x, uWaist);
  float vOpen = uVestOpen + max(0.0, t.x - 0.55) * 0.35;
  float vest = (torso * step(uVestLen, t.x) * (1.0 - vhole) * (1.0 - step(0.0, front) * step(abs(p.x), vOpen) * step(d.y, -0.02)) + part.y * step(t.y, uVestArm)) * uVest.a;
  float feet = part.z * max(step(uShoeTop, t.z) * uShoe.a, step(uSockFrom, t.z) * uSock.a);
  return vec4(top * uTop.a, bot * uBot.a, vest, feet);
}
`;

export function bodyMaterial(T, uniforms) {
  const src = T.material;
  const m = new THREE.MeshStandardMaterial({ map: src.map, normalMap: src.normalMap, roughness: 0.62, metalness: 0 });
  m.normalScale = new THREE.Vector2(1, 1);
  m.userData.u = uniforms;
  m.onBeforeCompile = bodyCompile;
  m.customProgramCacheKey = () => 'raj-body';
  return m;
}

function bodyCompile(shader) {
  Object.assign(shader.uniforms, this.userData.u);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>
attribute vec4 aPart; attribute vec3 aT;
varying vec4 vPart; varying vec3 vT; varying vec3 vBind;
${COMMON}`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
vPart = aPart; vT = aT; vBind = position;
{ vec4 cv = cover(aPart, aT, position);
  float loose = max(cv.x * uLoose.x, cv.y * uLoose.y);
  loose = max(loose, cv.z * uLoose.z);
  transformed += objectNormal * loose; }`);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
uniform vec3 uSkin, uTexAvg, uHairLine;
uniform vec4 uHair, uHeadC;
varying vec4 vPart; varying vec3 vT; varying vec3 vBind;
float clothAmt = 0.0;
${COMMON}
float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
vec3 pattern(vec3 c, vec4 pat, vec3 p) {
  float k = pat.w;
  if (k > 0.5 && k < 1.5) return mix(c, pat.rgb, step(0.75, fract(p.x * 28.0 + p.z * 4.0)));              // stripes
  if (k > 1.5 && k < 2.5) { vec2 g = step(0.62, fract(vec2(p.x + p.z, p.y) * 11.0)); return mix(c, pat.rgb, max(g.x, g.y) * 0.85); } // checks
  if (k > 2.5 && k < 3.5) return mix(c, pat.rgb, step(0.9, fract(p.y * 30.0)) * 0.6);                      // pin stripe
  return c;
}`)
    .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec3 tint = uSkin / max(uTexAvg, vec3(0.02));
  diffuseColor.rgb *= tint;
  vec4 cv = cover(vPart, vT, vBind);
  float n = hash3(floor(vBind * 600.0)) * 0.06 + 0.97;
  vec3 c = diffuseColor.rgb;
  float front = vBind.z * uFwd;
  if (uHair.a > 0.5 && vPart.w > 0.5) {
    float f = (vBind.z - uHeadC.z) * uFwd / uHeadC.w;
    float line = f > 0.0 ? mix(uHairLine.y, uHairLine.x, smoothstep(0.25, 0.75, f)) : mix(uHairLine.y, uHairLine.z, smoothstep(-0.1, -0.7, f));
    if (vBind.y > line) { c = uHair.rgb * (0.85 + 0.3 * hash3(floor(vBind * 900.0))); clothAmt = 0.6; }
  }
  if (cv.y > 0.5) { c = pattern(uBot.rgb, uBotPat, vBind) * n; clothAmt = 1.0; }
  if (cv.x > 0.5) {
    c = pattern(uTop.rgb, uTopPat, vBind) * n; clothAmt = 1.0;
    // a placket and buttons down the front of a shirt or kurta
    if (front > 0.0 && abs(vBind.x) < 0.006 && vT.x > 0.45 && vPart.x > 0.5) c *= 0.75;
  }
  if (cv.z > 0.5) { c = uVest.rgb * n; clothAmt = 1.0; }
  if (cv.x > 0.5 || cv.z > 0.5) {
    // a shirt showing in the open front of a vest or jacket
    if (uShirtCol.a > 0.5 && vPart.x > 0.5 && cv.z < 0.5 && front > 0.0 && vT.x > 0.5) c = uShirtCol.rgb * n;
    // tie
    if (uTie.a > 0.5 && vPart.x > 0.5 && front > 0.0 && abs(vBind.x) < 0.022 - (0.9 - vT.x) * 0.012 && vT.x > 0.42 && vT.x < 0.92) c = uTie.rgb;
  }
  if (uBelt.a > 0.5 && vPart.x > 0.5 && abs(vT.x - uWaist - 0.02) < 0.035) { c = uBelt.rgb; clothAmt = 1.0; }
  if (uCross.a > 0.5 && vPart.x > 0.5 && vT.x > 0.15 && vT.x < 0.95) {
    float d = abs(vBind.x * uLeft - (vT.x - 0.55) * 0.42);
    if (d < 0.022) { c = uCross.rgb; clothAmt = 1.0; }
  }
  if (cv.w > 0.5) {
    bool shoe = uShoe.a > 0.5 && vT.z >= uShoeTop;
    c = (shoe ? uShoe.rgb : uSock.rgb) * n; clothAmt = shoe ? 0.5 : 1.0;
  }
  diffuseColor.rgb = c;
}`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.92, clothAmt);`)
    .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps
      .replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * (1.0 - clothAmt * 0.88);'));
}

// ---- Garments (skinned skirts, pallu) -----------------------------------------------------
// Uniform-driven colours: base, second colour for pattern, border colour.
export function garmentMaterial(g) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
  m.userData.u = {
    uC1: { value: C(g.color || '#eee') }, uC2: { value: C(g.color2 || g.color || '#eee') }, uC3: { value: C(g.border || g.color || '#eee') },
    uPat: { value: new THREE.Vector4(g.pat || 0, g.patScale || 10, g.border ? (g.borderW || 0.08) : 0, 0) },
  };
  m.onBeforeCompile = garmentCompile;
  m.customProgramCacheKey = () => 'raj-garment';
  return m;
}
function garmentCompile(shader) {
  Object.assign(shader.uniforms, this.userData.u);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec2 aUv; attribute float aKind; varying vec2 vGUv; varying float vKind;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGUv = aUv; vKind = aKind;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
uniform vec3 uC1, uC2, uC3; uniform vec4 uPat; varying vec2 vGUv; varying float vKind;
float ghash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec2 uv = vGUv; vec3 c = uC1;
  float k = uPat.x, s = uPat.y;
  if (k > 0.5 && k < 1.5) c = mix(c, uC2, step(0.72, fract(uv.x * s)));
  else if (k > 1.5 && k < 2.5) { vec2 g = step(0.6, fract(uv * vec2(s, s * 0.8))); c = mix(c, uC2, max(g.x, g.y) * 0.9); }
  else if (k > 2.5 && k < 3.5) c = mix(c, uC2, step(0.5, fract(uv.x * s * 2.0)) * 0.35);  // pleats shading
  else if (k > 3.5) { vec2 q = fract(uv * vec2(s, s * 0.7)) - 0.5; c = mix(c, uC2, step(length(q), 0.16)); } // dots / buti
  // border: along the hem (v near 1) and, on a pallu, along both long edges
  float bw = uPat.z;
  float b = step(1.0 - bw, uv.y);
  if (vKind > 0.5) b = max(b, max(step(1.0 - bw * 1.4, uv.x), step(uv.x, bw * 1.4)));
  if (bw > 0.0) c = mix(c, uC3, b);
  // vertical folds
  float fold = 0.95 + 0.05 * sin(uv.x * 6.2831 * (vKind > 0.5 ? 3.0 : 9.0));
  diffuseColor.rgb = c * fold * (0.97 + 0.06 * ghash(floor(uv * 300.0)));
}`);
}

// Rigid accessories (hats, turbans, glasses, moustaches) carry vertex colours.
let accMat = null;
export function accessoryMaterial() {
  if (!accMat) accMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
  return accMat;
}
const hairMats = new Map();
export function hairMaterial(src, color) {
  const k = src.uuid + color;
  if (!hairMats.has(k)) {
    const m = src.clone(); m.color = C(color).multiplyScalar(2.2); m.roughness = 0.75; m.metalness = 0;
    hairMats.set(k, m);
  }
  return hairMats.get(k);
}
