// Shared render state. Owner: render agent.
// U.* are Float32Array(4) "global uniforms": three.js clones material uniforms per
// material, but typed arrays are copied by reference, so every built-in material
// that we patched (see chunks.js) sees the same values without per-material work.
import * as THREE from 'three';

export const U = {
  fogA: new Float32Array([0.003, 0.02, 0, 0]),   // density (1/m), height falloff (1/m), base height (m), mist density
  fogB: new Float32Array([0, 1, 0, 0.08]),        // sun dir xyz, mist falloff (1/m)
  fogC: new Float32Array([0, 0, 0, 0]),           // in-scattered sun colour (rgb), unused
  wet: new Float32Array([0, 0, 0, 0]),            // wetness 0..1, puddle amount 0..1, time (s), rain 0..1
};

// Everything the render systems compute each frame. Read-only for other areas.
export const R = {
  quality: 1,
  sunDir: new THREE.Vector3(0, 1, 0),   // unit vector toward the sun
  moonDir: new THREE.Vector3(0, -1, 0),
  keyDir: new THREE.Vector3(0, 1, 0),   // the shadow-casting light: sun by day, moon by night
  sunEl: 0,          // sun elevation, radians
  day: 1,            // 0 night .. 1 full day (the old G.night = 1 - day)
  golden: 0,         // 0..1 how much golden-hour colour
  rain: 0,           // smoothed G.rain, 0..1
  wet: 0,            // street wetness, 0..1 (lags the rain)
  haze: 0.4,         // humid haze, 0..1
  mist: 0,           // morning river mist, 0..1
  flash: 0,          // lightning flash, 0..1+
  exposure: 1,
  envIntensity: 1,
  sunColor: new THREE.Color(1, 1, 1), sunIntensity: 3,
  fogColor: new THREE.Color(0.7, 0.75, 0.8),
  time: 0,           // seconds since start (animation clock, runs while paused too)
  dof: null,         // { focus, aperture } or null
  lockTime: null,    // minutes; test scenes pin the time of day
  weather: { haze: null, rain: null },  // manual overrides from setWeather()
  waters: [],        // meshes from createWater()
  mirror: null,      // planar reflection { texture, matrix, y, active }
  envCube: null,     // un-blurred environment cube (for cheap water reflections)
};
