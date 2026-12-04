// Wind for every plant: one set of uniforms, one vertex-shader patch.
// Geometry carries an `aWind` attribute: x = trunk sway amplitude (metres at this vertex),
// y = branch sway weight, z = leaf flutter weight. Works on plain and instanced meshes.
import * as THREE from 'three';

export const WIND = {
  uTime: { value: 0 },
  uWind: { value: new THREE.Vector4(0.86, 0, 0.5, 1) }, // xyz direction (y = 0), w strength (0 calm .. 2 storm)
  uPlayer: { value: new THREE.Vector4(0, 0, 0, 1.2) }, // xyz player position, w push radius
};

const GLSL = /* glsl */`
uniform float uTime; uniform vec4 uWind; uniform vec4 uPlayer;
attribute vec3 aWind;
vec3 windWorld(vec3 p, vec3 io) {
  float ph = dot(io.xz, vec2(0.071, 0.053));
  float t = uTime;
  float gust = 0.55 + 0.45 * sin(t * 0.31 + io.x * 0.011) * sin(t * 0.17 + io.z * 0.013 + 1.3);
  float s = uWind.w * gust;
  vec3 d = vec3(0.0);
  float sw = 0.45 + sin(t * 0.83 + ph) * 0.6 + sin(t * 1.71 + ph * 1.37) * 0.22;
  d.xz += uWind.xz * sw * s * aWind.x;
  float bp = ph + dot(p, vec3(0.31, 0.17, 0.23));
  d += vec3(sin(t * 1.9 + bp), sin(t * 1.6 + bp * 1.7) * 0.5, cos(t * 1.75 + bp)) * aWind.y * s * 0.18;
  float fp = dot(p, vec3(3.1, 2.7, 2.3)) + ph * 5.0;
  d += vec3(sin(t * 8.7 + fp), cos(t * 10.3 + fp * 1.3), sin(t * 9.4 + fp * 0.7)) * aWind.z * (0.25 + s) * 0.045;
  return d;
}
`;

/** Patches a material so vertices with aWind move in the wind. kind keys the shader cache. */
export function windify(mat, kind = 'w') {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.uTime = WIND.uTime; sh.uniforms.uWind = WIND.uWind; sh.uniforms.uPlayer = WIND.uPlayer;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <begin_vertex>', `#include <begin_vertex>
      {
      #ifdef USE_INSTANCING
        vec3 io = instanceMatrix[3].xyz; mat3 im = mat3(instanceMatrix);
        vec3 wd = windWorld(transformed, io);
        transformed += transpose(im) * wd / max(1e-4, dot(im[0], im[0]));
      #else
        vec3 io = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        transformed += windWorld(transformed, io);
      #endif
      }`);
  };
  const key = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '';
  mat.customProgramCacheKey = () => key() + '|wind:' + kind;
  return mat;
}

/** Depth material (for shadows) that follows the same wind and alpha test. */
export function windDepth(map, alphaTest = 0.5, kind = 'wd') {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: map || null, alphaTest: map ? alphaTest : 0 });
  return windify(m, kind);
}
