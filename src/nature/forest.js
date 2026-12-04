// Instanced trees and plants with wind, distance LOD and billboard impostors.
// Near (< nearDist): full geometry, instanced per species variant, casting shadows.
// Far: one instanced camera-facing impostor card per tree, all in one draw call,
// using an atlas rendered from the real trees at start-up.
import * as THREE from 'three';
import { SPECIES } from './species.js';
import { windify, windDepth } from './wind.js';
import { T, ATLAS } from './tex.js';
import { addCol } from '../world.js';

const TILE = 256, COLS = 8, ROWS = 4;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _y = new THREE.Vector3(0, 1, 0);

function hash(x, z) { let h = Math.imul((x * 73856093) ^ (z * 19349663), 2654435761) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; }

export class Forest {
  constructor(scene) {
    this.scene = scene;
    this.species = {}; // name -> { variants: [V] }
    this.all = []; // every variant
    this.nearDist = 110; this.farDist = 900;
    this.timer = 0; this.ready = false; this.lastCam = new THREE.Vector3(1e9, 0, 0);
    this.mats = null;
  }

  materials() {
    if (this.mats) return this.mats;
    const b = T.bark_brown_02 || {}, pb = T.palm_tree_bark || {};
    const bark = windify(new THREE.MeshStandardMaterial({ map: b.map || null, normalMap: b.normalMap || null, vertexColors: true, roughness: 0.95 }), 'bark');
    const palm = windify(new THREE.MeshStandardMaterial({ map: pb.map || null, normalMap: pb.normalMap || null, vertexColors: true, roughness: 0.9 }), 'palm');
    const leaf = windify(new THREE.MeshStandardMaterial({ map: ATLAS, alphaTest: 0.42, side: THREE.DoubleSide, vertexColors: true, roughness: 0.78, metalness: 0 }), 'leaf');
    // cheap translucency: leaves glow a little when the sun is behind them
    leaf.onBeforeCompile = ((prev) => (sh, r) => {
      prev(sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse += diffuseColor.rgb * 0.18;`);
    })(leaf.onBeforeCompile);
    const leafDepth = windDepth(ATLAS, 0.42, 'leafd'), barkDepth = windDepth(null, 0, 'barkd');
    this.mats = { bark, palm, leaf, leafDepth, barkDepth };
    return this.mats;
  }

  /** Lazily generate the variants of a species. */
  spec(name) {
    let s = this.species[name];
    if (s) return s;
    const def = SPECIES[name]; if (!def) throw new Error('unknown species ' + name);
    s = this.species[name] = { name, def, variants: [] };
    for (let k = 0; k < def.variants; k++) {
      const g = def.gen(1000 + k * 7919 + name.length * 31);
      const v = { sp: s, k, H: g.H, list: [], geo: {} };
      for (const part of ['bark', 'palm', 'leaf']) if (g[part] && g[part].count) v.geo[part] = g[part].build();
      s.variants.push(v); this.all.push(v);
    }
    return s;
  }

  /**
   * Plant one. opts: { y = 0, s (scale) = random 0.85..1.15, ry = random, tint: [r,g,b], col = true, variant }.
   * Call before finalize(); later calls go live at the next refresh.
   */
  add(name, x, z, opts = {}) {
    const s = this.spec(name), h = hash(Math.round(x * 10), Math.round(z * 10));
    const v = s.variants[opts.variant ?? Math.floor(h * s.variants.length) % s.variants.length];
    const sc = opts.s ?? (0.85 + hash(Math.round(z * 7), Math.round(x * 3)) * 0.3), ry = opts.ry ?? h * 6.283;
    const tint = opts.tint || s.def.tint || [1, 1, 1], tv = 0.88 + hash(Math.round(x * 3), Math.round(z * 11)) * 0.22;
    v.list.push({ x, y: opts.y || 0, z, s: sc, ry, c: [tint[0] * tv, tint[1] * tv, tint[2] * tv] });
    if (opts.col !== false && s.def.col) { const r = s.def.col * sc; addCol(x - r, z - r, x + r, z + r, 8); }
    this.dirty = true;
    return v;
  }

  /** Build instanced meshes and impostors. Needs the renderer for impostor capture. */
  finalize(renderer) {
    this._renderer = renderer;
    const M = this.materials();
    if (!this.impostors) this.buildImpostors(renderer);
    for (const v of this.all) {
      const n = v.list.length; if (!n) continue;
      if (v.mats && v.mats.length / 16 >= n && !this.dirty) continue;
      v.mats = new Float32Array(n * 16);
      v.list.forEach((t, i) => {
        _q.setFromAxisAngle(_y, t.ry); _p.set(t.x, t.y, t.z); _s.set(t.s, t.s, t.s);
        _m.compose(_p, _q, _s); _m.toArray(v.mats, i * 16);
      });
      for (const part in v.geo) {
        const old = v.mesh && v.mesh[part]; if (old) { this.scene.remove(old); old.dispose(); }
        const mat = part === 'leaf' ? M.leaf : part === 'palm' ? M.palm : M.bark;
        const im = new THREE.InstancedMesh(v.geo[part], mat, n);
        im.frustumCulled = false; im.count = 0; im.castShadow = true; im.receiveShadow = part !== 'leaf' || true;
        im.customDepthMaterial = part === 'leaf' ? M.leafDepth : M.barkDepth;
        im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        if (part === 'leaf' || v.sp.def.tint) { for (let i = 0; i < n; i++) im.setColorAt(i, _c.setRGB(...v.list[i].c)); }
        im.name = `nature:${v.sp.name}:${part}`;
        (v.mesh ||= {})[part] = im; this.scene.add(im);
      }
    }
    // impostor mesh with room for every tree
    const total = this.all.reduce((a, v) => a + v.list.length, 0);
    if (!this.imp || this.imp.instanceMatrix.count < total) {
      if (this.imp) { this.scene.remove(this.imp); this.imp.dispose(); }
      const g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
      g.setAttribute('aImp', new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, total) * 4), 4));
      const im = new THREE.InstancedMesh(g, this.impMat, Math.max(1, total));
      im.frustumCulled = false; im.count = 0; im.name = 'nature:impostors';
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.attributes.aImp.setUsage(THREE.DynamicDrawUsage);
      this.imp = im; this.scene.add(im);
    }
    this.dirty = false; this.ready = true; this.lastCam.set(1e9, 0, 0);
  }

  buildImpostors(renderer) {
    for (const n in SPECIES) this.spec(n);
    const rt = new THREE.WebGLRenderTarget(TILE * COLS, TILE * ROWS, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    const sc = new THREE.Scene();
    const basic = (src) => new THREE.MeshBasicMaterial({ map: src.map, vertexColors: true, alphaTest: src.alphaTest, side: src.side });
    const M = this.materials(), bm = { bark: basic(M.bark), palm: basic(M.palm), leaf: basic(M.leaf) };
    bm.bark.color.setScalar(0.62); bm.palm.color.setScalar(0.7); bm.leaf.color.setScalar(0.78);
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    const prevTarget = renderer.getRenderTarget(), prevClear = renderer.getClearColor(new THREE.Color()), prevAlpha = renderer.getClearAlpha();
    const prevAuto = renderer.autoClear, prevShadow = renderer.shadowMap.enabled;
    renderer.setRenderTarget(rt); renderer.setClearColor(0x3d5a2c, 0); renderer.autoClear = false; renderer.clear(); renderer.shadowMap.enabled = false;
    this.all.forEach((v, i) => {
      const box = new THREE.Box3();
      for (const p in v.geo) box.union(v.geo[p].boundingBox);
      const R = Math.max(-box.min.x, box.max.x, -box.min.z, box.max.z), h = box.max.y - Math.max(0, box.min.y);
      const size = Math.max(2 * R, h) * 1.02, y0 = Math.max(0, box.min.y) - (size - h) / 2;
      cam.left = -size / 2; cam.right = size / 2; cam.bottom = y0; cam.top = y0 + size;
      cam.position.set(0, 0, 100); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
      const meshes = Object.keys(v.geo).map((p) => new THREE.Mesh(v.geo[p], bm[p]));
      sc.add(...meshes);
      const cx = i % COLS, cy = Math.floor(i / COLS);
      rt.viewport.set(cx * TILE, cy * TILE, TILE, TILE); rt.scissor.set(cx * TILE, cy * TILE, TILE, TILE); rt.scissorTest = true;
      renderer.setRenderTarget(rt);
      renderer.render(sc, cam);
      sc.remove(...meshes);
      v.imp = { size, y0, uv: [cx / COLS, cy / ROWS, (cx + 1) / COLS, (cy + 1) / ROWS] };
    });
    rt.scissorTest = false; rt.viewport.set(0, 0, TILE * COLS, TILE * ROWS);
    renderer.setRenderTarget(prevTarget); renderer.setClearColor(prevClear, prevAlpha); renderer.autoClear = prevAuto; renderer.shadowMap.enabled = prevShadow;
    for (const k in bm) bm[k].dispose();
    this.impostors = rt;
    const mat = new THREE.MeshStandardMaterial({ map: rt.texture, alphaTest: 0.4, roughness: 0.9, side: THREE.DoubleSide });
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 aImp;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = mix(aImp.xy, aImp.zw, uv);')
        .replace('#include <defaultnormal_vertex>', `
          vec3 ic = instanceMatrix[3].xyz; vec3 toC = cameraPosition - ic; toC.y = 0.0; toC = normalize(toC + vec3(1e-4, 0.0, 0.0));
          vec3 transformedNormal = normalMatrix * normalize(toC + vec3(0.0, 0.7, 0.0));
          #ifdef FLIP_SIDED
          transformedNormal = - transformedNormal;
          #endif`)
        .replace('#include <project_vertex>', `
          float iw = length(instanceMatrix[0].xyz), ih = length(instanceMatrix[1].xyz);
          vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), toC));
          vec3 wp = ic + rt * position.x * iw + vec3(0.0, position.y * ih, 0.0);
          vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
          gl_Position = projectionMatrix * mvPosition;`);
    };
    mat.customProgramCacheKey = () => 'nature-impostor';
    this.impMat = mat;
  }

  /** Re-partition near / far instances; call every frame (it throttles itself). */
  update(dt, camera, quality = 2) {
    if (!this.ready) return;
    if (this.dirty) this.finalize(this._renderer);
    this.timer -= dt;
    const cp = camera.position;
    if (this.timer > 0 && cp.distanceToSquared(this.lastCam) < 4) return;
    this.timer = 0.2; this.lastCam.copy(cp);
    const near = [55, 75, 100, 140][quality] ?? 100, n2 = near * near, f2 = this.farDist * this.farDist;
    camera.getWorldDirection(_p); let fx = _p.x, fz = _p.z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
    const hfov = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect), cosLim = Math.cos(Math.min(Math.PI, hfov + 0.35));
    const steep = Math.abs(_p.y) > 0.75; // looking down: skip the horizontal cone test
    const imp = this.imp, ia = imp.instanceMatrix.array, ua = imp.geometry.attributes.aImp.array; let fi = 0;
    for (const v of this.all) {
      const L = v.list, n = L.length; if (!n) continue;
      let ni = 0; const mats = v.mats, parts = v.mesh;
      const arrs = parts ? Object.values(parts).map((m) => m.instanceMatrix.array) : [];
      const cols = parts ? Object.values(parts).map((m) => m.instanceColor && m.instanceColor.array) : [];
      const rad = v.imp.size * 0.6;
      for (let i = 0; i < n; i++) {
        const t = L[i], dx = t.x - cp.x, dz = t.z - cp.z, d2 = dx * dx + dz * dz;
        if (d2 > f2) continue;
        const d = Math.sqrt(d2);
        if (!steep && d > rad * t.s + 4 && (dx * fx + dz * fz) / d < cosLim) continue;
        if (d2 < n2) {
          for (let a = 0; a < arrs.length; a++) {
            for (let k = 0; k < 16; k++) arrs[a][ni * 16 + k] = mats[i * 16 + k];
            const c = cols[a]; if (c) { c[ni * 3] = t.c[0]; c[ni * 3 + 1] = t.c[1]; c[ni * 3 + 2] = t.c[2]; }
          }
          ni++;
        } else {
          const sz = v.imp.size * t.s, o = fi * 16;
          ia[o] = sz; ia[o + 1] = 0; ia[o + 2] = 0; ia[o + 3] = 0;
          ia[o + 4] = 0; ia[o + 5] = sz; ia[o + 6] = 0; ia[o + 7] = 0;
          ia[o + 8] = 0; ia[o + 9] = 0; ia[o + 10] = 1; ia[o + 11] = 0;
          ia[o + 12] = t.x; ia[o + 13] = t.y + v.imp.y0 * t.s; ia[o + 14] = t.z; ia[o + 15] = 1;
          ua[fi * 4] = v.imp.uv[0]; ua[fi * 4 + 1] = v.imp.uv[1]; ua[fi * 4 + 2] = v.imp.uv[2]; ua[fi * 4 + 3] = v.imp.uv[3];
          fi++;
        }
      }
      if (parts) for (const m of Object.values(parts)) { m.count = ni; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    }
    imp.count = fi; imp.instanceMatrix.needsUpdate = true; imp.geometry.attributes.aImp.needsUpdate = true;
  }

  /** Instances within r metres of (x, z): [{ species, x, z, s }]. */
  near(x, z, r) {
    const out = [];
    for (const v of this.all) for (const t of v.list) if (Math.hypot(t.x - x, t.z - z) < r) out.push({ species: v.sp.name, x: t.x, z: t.z, s: t.s });
    return out;
  }
}
