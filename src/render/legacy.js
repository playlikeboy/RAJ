// Compatibility shim: the first version of the game used MeshLambertMaterial, which
// ignores image-based lighting and has no roughness (so no wet streets). Until every
// area ships PBR materials, swap Lambert for an equivalent MeshStandardMaterial at
// runtime. Objects can opt out with userData.keepMaterial = true. Owner: render agent.
import * as THREE from 'three';

const map = new Map(); // lambert -> standard
const pairs = [];

function convert(m) {
  let s = map.get(m);
  if (s) return s;
  s = new THREE.MeshStandardMaterial({
    name: (m.name || '') + '+pbr', color: m.color, map: m.map, vertexColors: m.vertexColors,
    emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity,
    transparent: m.transparent, opacity: m.opacity, side: m.side, alphaTest: m.alphaTest, alphaMap: m.alphaMap,
    polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits,
    depthWrite: m.depthWrite, depthTest: m.depthTest, fog: m.fog, flatShading: m.flatShading,
    roughness: 0.88, metalness: 0, envMapIntensity: 1,
  });
  // colours are shared objects, so game code that tweaks m.color / m.emissive still works
  s.color = m.color; s.emissive = m.emissive;
  map.set(m, s); pairs.push([m, s]);
  return s;
}

/** Walk the scene and replace Lambert materials. Cheap enough to run every second. */
export function upgradeScene(root) {
  root.traverse((o) => {
    if (!o.isMesh || o.userData.keepMaterial) return;
    const mt = o.material;
    if (Array.isArray(mt)) { for (let i = 0; i < mt.length; i++) if (mt[i] && mt[i].isMeshLambertMaterial) mt[i] = convert(mt[i]); }
    else if (mt && mt.isMeshLambertMaterial) o.material = convert(mt);
  });
}

/** Copy the scalar properties game code animates on the old materials. */
export function syncLegacy() {
  for (const [m, s] of pairs) {
    s.emissiveIntensity = m.emissiveIntensity; s.opacity = m.opacity; s.visible = m.visible;
    if (s.map !== m.map) { s.map = m.map; s.needsUpdate = true; }
  }
}
