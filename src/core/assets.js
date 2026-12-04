// Asset loader with one progress bar for everything queued before the title screen.
// Paths are relative to the site root, e.g. 'assets/chars/base_male.glb'.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const gltfLoader = new GLTFLoader();
gltfLoader.setMeshoptDecoder(MeshoptDecoder);
const texLoader = new THREE.TextureLoader();
const cache = new Map();
const queue = [];

function once(key, fn) {
  if (!cache.has(key)) cache.set(key, fn());
  return cache.get(key);
}
/** Loaded glTF ({ scene, animations, ... }). Clone scenes with SkeletonUtils.clone for skinned meshes. */
export const gltf = (url) => once('g:' + url, () => gltfLoader.loadAsync(url));
/** Texture. srgb: true for colour maps, false for normal/roughness/AO maps. */
export const texture = (url, { srgb = true, repeat = true } = {}) => once(`t:${url}:${srgb}`, () => texLoader.loadAsync(url).then((t) => {
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}));
/** Raw bytes (audio files, JSON, etc.). */
export const bytes = (url) => once('b:' + url, () => fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.arrayBuffer(); }));
export const json = (url) => once('j:' + url, () => fetch(url).then((r) => r.json()));

/** Queue a loader call to finish before the title screen: queue(() => gltf('...')). */
export function preload(fn) { queue.push(fn); }

/** Runs every queued load; onProgress(done, total). Failed loads are logged, not fatal. */
export async function loadQueued(onProgress) {
  let done = 0; const total = queue.length;
  onProgress && onProgress(0, total);
  await Promise.all(queue.splice(0).map((fn) => Promise.resolve().then(fn).catch((e) => console.error('[assets]', e)).finally(() => { done++; onProgress && onProgress(done, total); })));
}
/** A loaded value already in the cache, or undefined (use after loadQueued). */
export async function get(kind, url) { return cache.get(kind + ':' + url); }
