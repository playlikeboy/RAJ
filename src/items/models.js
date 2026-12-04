// 3D models for weapons, tools and props. Owner: items agent.
// Every model is built in code with PBR materials (merged to one mesh per material), and
// replaced by a CC0 glTF from assets/items/ when that file loaded (see GLTF below).
// Convention for held items: origin at the hand, barrel / blade along +z, grip down -y.
// Props are centred on their bounding box (physics uses the half extents in userData.ext).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ---- Materials ---------------------------------------------------------------
function grainTex(base, dark, w = 256, h = 256, rings = 26) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < rings; i++) {
    g.strokeStyle = dark; g.globalAlpha = 0.12 + Math.random() * 0.25; g.lineWidth = 0.6 + Math.random() * 2.2;
    g.beginPath(); let x = Math.random() * w; g.moveTo(x, 0);
    for (let y = 0; y <= h; y += 16) { x += (Math.random() - 0.5) * 5; g.lineTo(x, y); }
    g.stroke();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function noiseTex(base, spots, n = 900, s = 128) {
  const c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, s, s);
  for (let i = 0; i < n; i++) { g.fillStyle = spots[i % spots.length]; g.globalAlpha = 0.25 + Math.random() * 0.4; g.fillRect(Math.random() * s, Math.random() * s, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let M = null;
/** Shared materials (created on first use, after the DOM exists). */
export function mats() {
  if (M) return M;
  const S = (o) => new THREE.MeshStandardMaterial(o);
  const wood = grainTex('#7a4a28', '#2e1a0c'), plank = grainTex('#a07a4c', '#4a3018', 256, 256, 40), willow = grainTex('#e3c891', '#a08050', 256, 256, 30);
  const jute = noiseTex('#a88a5a', ['#6e5634', '#c9ad78', '#8a6e44'], 2400);
  M = {
    steel: S({ color: '#3a3c40', metalness: 0.9, roughness: 0.36 }),
    blued: S({ color: '#1d2129', metalness: 0.85, roughness: 0.3 }),
    rust: S({ color: '#5a3a26', metalness: 0.6, roughness: 0.8 }),
    bright: S({ color: '#c8ccd0', metalness: 1, roughness: 0.22 }),
    brass: S({ color: '#b58d3a', metalness: 1, roughness: 0.32 }),
    wood: S({ color: '#ffffff', map: wood, roughness: 0.55, metalness: 0 }),
    plank: S({ color: '#ffffff', map: plank, roughness: 0.85 }),
    willow: S({ color: '#ffffff', map: willow, roughness: 0.6 }),
    bamboo: S({ color: '#b08a4a', roughness: 0.5 }),
    leather: S({ color: '#3a2416', roughness: 0.7 }),
    black: S({ color: '#141414', roughness: 0.5, metalness: 0.2 }),
    olive: S({ color: '#4b5232', roughness: 0.6, metalness: 0.3 }),
    jute: S({ color: '#ffffff', map: jute, roughness: 1 }),
    cloth: S({ color: '#c9402f', roughness: 0.95 }),
    rag: S({ color: '#d9cfb0', roughness: 1 }),
    clay: S({ color: '#b5603a', roughness: 0.9 }),
    clayDark: S({ color: '#8a4428', roughness: 0.9 }),
    brick: S({ color: '#9a4a32', roughness: 0.95 }),
    glass: S({ color: '#3f7a3a', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.72 }),
    glassBrown: S({ color: '#6b3a12', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.78 }),
    globe: S({ color: '#fff1c8', emissive: '#ffb84a', emissiveIntensity: 0.9, roughness: 0.1, transparent: true, opacity: 0.8 }),
    mango: S({ color: '#e7a62a', roughness: 0.55 }),
    orange: S({ color: '#e7782a', roughness: 0.65 }),
    green: S({ color: '#4f8a2f', roughness: 0.6 }),
    banana: S({ color: '#e5cc3a', roughness: 0.6 }),
    paper: S({ color: '#e9e2cc', roughness: 0.9 }),
    awning: S({ color: '#c9a02f', roughness: 0.95, side: THREE.DoubleSide }),
    awning2: S({ color: '#2f6a8a', roughness: 0.95, side: THREE.DoubleSide }),
    straw: S({ color: '#d9b65a', roughness: 1 }),
    flash: new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
  };
  M.plank.map.repeat.set(1, 1);
  return M;
}

// ---- A tiny builder: primitives grouped by material, merged on build() --------
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
class Kit {
  constructor() { this.parts = new Map(); this.extra = []; }
  put(mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    _m4.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
    const g = geo.clone().applyMatrix4(_m4);
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    let l = this.parts.get(mat); if (!l) this.parts.set(mat, (l = [])); l.push(g);
    return this;
  }
  box(m, w, h, d, x, y, z, rx, ry, rz) { return this.put(m, BOX, x, y, z, rx, ry, rz, w, h, d); }
  /** Cylinder along z (axis 'z'), y or x. */
  cyl(m, r, len, x, y, z, axis = 'z', r2 = r, seg = 10) {
    const g = cylG(r2 / r, seg);
    const rx = axis === 'z' ? Math.PI / 2 : 0, rz = axis === 'x' ? Math.PI / 2 : 0;
    return this.put(m, g, x, y, z, rx, 0, rz, r, len, r);
  }
  sph(m, r, x, y, z, sx = 1, sy = 1, sz = 1) { return this.put(m, SPH, x, y, z, 0, 0, 0, r * sx, r * sy, r * sz); }
  lathe(m, pts, x = 0, y = 0, z = 0, rx = 0, seg = 14) {
    const g = new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg);
    return this.put(m, g, x, y, z, rx);
  }
  torus(m, r, t, x, y, z, rx = 0, ry = 0, arc = Math.PI * 2) { return this.put(m, new THREE.TorusGeometry(r, t, 6, 14, arc), x, y, z, rx, ry); }
  build(shadow = true) {
    const g = new THREE.Group();
    for (const [mat, list] of this.parts) {
      const geo = mergeGeometries(list.map((q) => { for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
      geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = shadow; mesh.receiveShadow = true; g.add(mesh);
    }
    for (const o of this.extra) g.add(o);
    return g;
  }
}
const BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 12, 8);
const cylCache = {};
const cylG = (k, seg) => cylCache[k + ':' + seg] || (cylCache[k + ':' + seg] = new THREE.CylinderGeometry(k, 1, 1, seg));

function muzzle(g, z, y = 0) { const o = new THREE.Object3D(); o.position.set(0, y, z); o.name = 'muzzle'; g.add(o); g.userData.muzzle = o; return g; }

// ---- Weapons -----------------------------------------------------------------
const W = {
  fist: () => new THREE.Group(),
  knuckles: (m) => { const k = new Kit(); for (let i = 0; i < 4; i++) k.torus(m.brass, 0.018, 0.007, (i - 1.5) * 0.026, 0.0, 0.02, 0, Math.PI / 2); k.box(m.brass, 0.11, 0.02, 0.016, 0, -0.025, 0.02); return k.build(); },
  knife: (m) => new Kit().box(m.wood, 0.024, 0.03, 0.12, 0, 0, 0.0).box(m.brass, 0.03, 0.036, 0.01, 0, 0, 0.065).put(m.bright, BOX, 0, 0.004, 0.14, 0, 0, 0, 0.005, 0.026, 0.15).box(m.bright, 0.005, 0.012, 0.04, 0, 0.012, 0.225, 0.5).build(),
  khukri: (m) => {
    const k = new Kit().box(m.wood, 0.03, 0.034, 0.12, 0, 0, 0).box(m.brass, 0.036, 0.04, 0.012, 0, 0, 0.066);
    const segs = [[0.1, 0.0, 0.1], [0.17, -0.012, 0.25], [0.24, -0.04, 0.5], [0.3, -0.08, 0.75]];
    for (const [z, y, a] of segs) k.box(m.bright, 0.007, 0.05 + a * 0.02, 0.08, 0, y, z, a);
    return k.build();
  },
  lathi: (m) => new Kit().cyl(m.bamboo, 0.016, 1.62, 0, 0, 0.45).cyl(m.brass, 0.018, 0.05, 0, 0, 1.24).torus(m.leather, 0.017, 0.004, 0, 0, 0.06, 0).torus(m.leather, 0.017, 0.004, 0, 0, 0.5, 0).build(),
  bat: (m) => new Kit().cyl(m.rag, 0.017, 0.26, 0, 0, 0.02).cyl(m.willow, 0.012, 0.08, 0, 0, 0.18, 'z', 0.02).box(m.willow, 0.105, 0.04, 0.56, 0, -0.012, 0.47).box(m.willow, 0.05, 0.03, 0.5, 0, 0.02, 0.45).build(),
  rod: (m) => new Kit().cyl(m.rust, 0.013, 1.0, 0, 0, 0.36, 'z', 0.013, 6).build(),
  bottle: (m) => bottleKit(m, m.glass, 0, -0.04, 0.12, true).build(),
  chair: (m) => { const k = chairKit(m); const g = k.build(); g.children.forEach((c) => { c.rotation.x = Math.PI * 0.95; c.position.set(0, 0.05, 0.55); }); return g; },
  talwar: (m) => {
    const k = new Kit().box(m.leather, 0.026, 0.03, 0.1, 0, 0, 0).cyl(m.brass, 0.03, 0.01, 0, 0, -0.06, 'z').box(m.brass, 0.012, 0.02, 0.16, 0, 0, 0.06, 0, Math.PI / 2).box(m.brass, 0.01, 0.07, 0.012, 0.0, -0.03, 0.06);
    for (let i = 0; i < 6; i++) { const t = i / 5, z = 0.12 + t * 0.66, y = -t * t * 0.09; k.box(m.bright, 0.006, 0.04 - t * 0.01, 0.13, 0, y, z, 0.05 + t * 0.25); }
    return k.build();
  },
  revolver: (m) => {
    const k = new Kit().cyl(m.blued, 0.011, 0.15, 0, 0.055, 0.13).box(m.blued, 0.03, 0.035, 0.07, 0, 0.05, 0.02).cyl(m.blued, 0.024, 0.05, 0, 0.05, 0.03, 'z', 0.024, 8)
      .box(m.blued, 0.012, 0.012, 0.12, 0, 0.077, 0.07).box(m.blued, 0.012, 0.03, 0.02, 0, 0.08, -0.02, -0.5)
      .box(m.wood, 0.028, 0.1, 0.035, 0, -0.02, -0.02, 0.35).torus(m.blued, 0.016, 0.003, 0, 0.012, 0.02, 0, Math.PI / 2);
    return muzzle(k.build(), 0.21, 0.055);
  },
  colt: (m) => {
    const k = new Kit().box(m.blued, 0.026, 0.03, 0.2, 0, 0.055, 0.07).box(m.blued, 0.024, 0.02, 0.12, 0, 0.03, 0.04).box(m.wood, 0.028, 0.1, 0.04, 0, -0.025, -0.01, 0.22)
      .torus(m.blued, 0.014, 0.003, 0, 0.012, 0.035, 0, Math.PI / 2).box(m.blued, 0.008, 0.008, 0.01, 0, 0.074, 0.16);
    return muzzle(k.build(), 0.175, 0.055);
  },
  mauser: (m) => {
    const k = new Kit().cyl(m.blued, 0.009, 0.14, 0, 0.06, 0.19).box(m.blued, 0.028, 0.04, 0.14, 0, 0.055, 0.06).box(m.blued, 0.024, 0.06, 0.04, 0, 0.012, 0.09)
      .cyl(m.wood, 0.017, 0.11, 0, -0.03, -0.01, 'y').torus(m.blued, 0.014, 0.003, 0, 0.012, 0.035, 0, Math.PI / 2).box(m.blued, 0.01, 0.02, 0.02, 0, 0.085, 0.1);
    return muzzle(k.build(), 0.265, 0.06);
  },
  shotgun: (m) => {
    const k = new Kit().cyl(m.blued, 0.012, 0.7, -0.012, 0.05, 0.4).cyl(m.blued, 0.012, 0.7, 0.012, 0.05, 0.4).box(m.wood, 0.045, 0.03, 0.22, 0, 0.025, 0.25)
      .box(m.steel, 0.045, 0.05, 0.1, 0, 0.04, 0.03).box(m.wood, 0.035, 0.05, 0.14, 0, 0.01, -0.07, -0.25).box(m.wood, 0.04, 0.1, 0.24, 0, -0.02, -0.24, -0.12)
      .torus(m.steel, 0.016, 0.003, 0, 0.0, 0.04, 0, Math.PI / 2);
    return muzzle(k.build(), 0.76, 0.05);
  },
  rifle: (m) => enfield(m, false),
  hunting: (m) => enfield(m, true),
  tommy: (m) => {
    const k = new Kit().box(m.blued, 0.04, 0.06, 0.24, 0, 0.05, 0.08).cyl(m.blued, 0.013, 0.24, 0, 0.055, 0.32);
    for (let i = 0; i < 8; i++) k.cyl(m.blued, 0.02, 0.008, 0, 0.055, 0.22 + i * 0.016);
    k.cyl(m.blued, 0.085, 0.04, 0, -0.04, 0.13, 'x').box(m.wood, 0.03, 0.1, 0.035, 0, -0.03, 0.27, 0.15).box(m.wood, 0.032, 0.1, 0.04, 0, -0.03, -0.01, 0.3)
      .box(m.wood, 0.04, 0.07, 0.26, 0, 0.02, -0.17, -0.1).box(m.blued, 0.012, 0.012, 0.03, 0, 0.09, 0.1);
    return muzzle(k.build(), 0.45, 0.055);
  },
  bren: (m) => {
    const k = new Kit().box(m.olive, 0.05, 0.07, 0.34, 0, 0.05, 0.05).cyl(m.blued, 0.014, 0.55, 0, 0.055, 0.48).cyl(m.blued, 0.024, 0.08, 0, 0.055, 0.76, 'z', 0.03)
      .box(m.olive, 0.03, 0.17, 0.07, 0, 0.16, 0.06, -0.35).box(m.olive, 0.03, 0.02, 0.16, 0, 0.11, 0.2).box(m.wood, 0.03, 0.09, 0.04, 0, -0.03, -0.03, 0.3)
      .box(m.olive, 0.045, 0.09, 0.26, 0, 0.02, -0.25, -0.05).box(m.blued, 0.01, 0.2, 0.01, 0.03, -0.05, 0.62, 0.5).box(m.blued, 0.01, 0.2, 0.01, -0.03, -0.05, 0.62, 0.5);
    return muzzle(k.build(), 0.82, 0.055);
  },
  bomb: (m) => new Kit().sph(m.jute, 0.055, 0, 0, 0.05).torus(m.rag, 0.05, 0.004, 0, 0, 0.05, 0.6).torus(m.rag, 0.05, 0.004, 0, 0, 0.05, -0.6, 1).cyl(m.rag, 0.004, 0.05, 0, 0.07, 0.05, 'y').build(),
  grenade: (m) => {
    const k = new Kit().lathe(m.olive, [[0.001, -0.05], [0.028, -0.045], [0.034, -0.01], [0.031, 0.03], [0.012, 0.05], [0.001, 0.052]], 0, 0, 0.04);
    for (let i = -1; i <= 1; i++) k.torus(m.olive, 0.032, 0.004, 0, i * 0.022, 0.04, Math.PI / 2);
    return k.box(m.steel, 0.012, 0.09, 0.006, 0.03, 0.01, 0.04).torus(m.steel, 0.012, 0.002, -0.02, 0.055, 0.04, 0, Math.PI / 2).build();
  },
  molotov: (m) => bottleKit(m, m.glassBrown, 0, -0.04, 0.12, true).cyl(m.rag, 0.012, 0.06, 0, 0, 0.0).build(),
  smoke: (m) => new Kit().cyl(m.olive, 0.03, 0.12, 0, 0, 0.05, 'y').cyl(m.steel, 0.02, 0.02, 0, 0.07, 0.05, 'y').box(m.paper, 0.061, 0.04, 0.061, 0, 0, 0.05).build(),
  brick: (m) => new Kit().box(m.brick, 0.1, 0.07, 0.21, 0, 0, 0.06).build(),
  rope: (m) => { const k = new Kit(); for (let i = 0; i < 4; i++) k.torus(m.jute, 0.09 - i * 0.004, 0.012, i * 0.012 - 0.018, 0, 0.08, 0, Math.PI / 2); return k.build(); },
  sack: (m) => new Kit().box(m.jute, 0.18, 0.04, 0.28, 0, -0.05, 0.12).box(m.jute, 0.16, 0.03, 0.08, 0, -0.03, 0.0, 0.3).build(),
  lockpick: (m) => new Kit().torus(m.steel, 0.02, 0.003, 0, 0, 0.0, 0, Math.PI / 2).box(m.bright, 0.003, 0.004, 0.09, 0.004, 0, 0.06).box(m.bright, 0.003, 0.004, 0.08, -0.004, 0.003, 0.05, 0.05).build(),
  cutters: (m) => new Kit().box(m.cloth, 0.016, 0.016, 0.16, -0.012, 0, 0.0, 0, 0.12).box(m.cloth, 0.016, 0.016, 0.16, 0.012, 0, 0.0, 0, -0.12).box(m.steel, 0.03, 0.016, 0.05, 0, 0, 0.1).box(m.steel, 0.012, 0.014, 0.05, 0.008, 0, 0.145, 0, -0.15).box(m.steel, 0.012, 0.014, 0.05, -0.008, 0, 0.145, 0, 0.15).build(),
  crowbar: (m) => new Kit().cyl(m.cloth, 0.013, 0.6, 0, 0, 0.22, 'z', 0.013, 6).box(m.cloth, 0.022, 0.022, 0.09, 0, 0.03, 0.54, -1.0).box(m.steel, 0.02, 0.008, 0.05, 0, 0.07, 0.56, -1.6).build(),
  camera: (m) => new Kit().box(m.black, 0.14, 0.09, 0.07, 0, 0.03, 0.06).cyl(m.black, 0.03, 0.06, 0, 0.03, 0.12).cyl(m.bright, 0.022, 0.012, 0, 0.03, 0.155).box(m.bright, 0.03, 0.02, 0.02, 0.04, 0.085, 0.05).build(),
  binoculars: (m) => new Kit().cyl(m.black, 0.026, 0.12, -0.035, 0.04, 0.06).cyl(m.black, 0.026, 0.12, 0.035, 0.04, 0.06).box(m.brass, 0.05, 0.016, 0.03, 0, 0.04, 0.06).cyl(m.brass, 0.028, 0.012, -0.035, 0.04, 0.125).cyl(m.brass, 0.028, 0.012, 0.035, 0.04, 0.125).build(),
  lantern: (m) => lanternKit(m, 0, -0.17, 0.06).build(),
};
function enfield(m, scope) {
  const k = new Kit();
  if (!scope) k.box(m.wood, 0.045, 0.05, 0.72, 0, 0.03, 0.3).cyl(m.blued, 0.011, 0.14, 0, 0.055, 0.73).box(m.wood, 0.036, 0.022, 0.6, 0, 0.07, 0.36).box(m.blued, 0.014, 0.03, 0.03, 0, 0.065, 0.8);
  else k.box(m.wood, 0.04, 0.045, 0.42, 0, 0.03, 0.17).cyl(m.blued, 0.012, 0.5, 0, 0.055, 0.55).cyl(m.black, 0.016, 0.3, 0, 0.12, 0.1).cyl(m.black, 0.024, 0.05, 0, 0.12, 0.26, 'z', 0.018).cyl(m.black, 0.022, 0.04, 0, 0.12, -0.06, 'z', 0.016).box(m.black, 0.01, 0.04, 0.02, 0, 0.09, 0.02).box(m.black, 0.01, 0.04, 0.02, 0, 0.09, 0.18);
  k.box(m.steel, 0.04, 0.045, 0.16, 0, 0.055, 0.0).cyl(m.bright, 0.007, 0.05, 0.03, 0.07, -0.03, 'x').sph(m.bright, 0.01, 0.055, 0.07, -0.03)
    .box(m.blued, 0.03, 0.06, 0.07, 0, 0.0, 0.07).box(m.wood, 0.036, 0.06, 0.12, 0, 0.0, -0.07, -0.35).box(m.wood, 0.042, 0.12, 0.3, 0, -0.025, -0.27, -0.1)
    .box(m.brass, 0.044, 0.124, 0.012, 0, -0.04, -0.42, -0.1).torus(m.blued, 0.018, 0.003, 0, -0.01, 0.0, 0, Math.PI / 2);
  return muzzle(k.build(), scope ? 0.8 : 0.82, 0.055);
}
function bottleKit(m, glass, x, y, z, held) {
  // held: the neck is at the hand and the body points along +z
  const k = new Kit();
  const pts = [[0.001, 0], [0.034, 0.002], [0.036, 0.16], [0.03, 0.19], [0.013, 0.22], [0.012, 0.29], [0.015, 0.295], [0.001, 0.3]];
  if (held) k.lathe(glass, pts, x, y, z + 0.17, -Math.PI / 2);
  else k.lathe(glass, pts, x, y - 0.15, z);
  return k;
}
function chairKit(m) {
  const k = new Kit();
  k.box(m.wood, 0.44, 0.04, 0.42, 0, 0.45, 0);
  for (const [x, z] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) k.box(m.wood, 0.035, 0.45, 0.035, x, 0.225, z);
  k.box(m.wood, 0.035, 0.5, 0.035, -0.19, 0.7, -0.18).box(m.wood, 0.035, 0.5, 0.035, 0.19, 0.7, -0.18).box(m.wood, 0.42, 0.09, 0.025, 0, 0.88, -0.18).box(m.wood, 0.42, 0.05, 0.025, 0, 0.68, -0.18);
  k.box(m.jute, 0.38, 0.012, 0.36, 0, 0.475, 0);
  return k;
}
function lanternKit(m, x, y, z) {
  const k = new Kit().cyl(m.steel, 0.07, 0.07, x, y + 0.035, z, 'y').cyl(m.steel, 0.04, 0.04, x, y + 0.27, z, 'y', 0.06);
  k.lathe(m.globe, [[0.001, 0], [0.05, 0.01], [0.065, 0.08], [0.05, 0.15], [0.03, 0.17], [0.001, 0.17]], x, y + 0.075, z);
  for (const a of [0, 1.57, 3.14, 4.71]) k.box(m.steel, 0.006, 0.18, 0.006, x + Math.sin(a) * 0.068, y + 0.16, z + Math.cos(a) * 0.068);
  k.torus(m.steel, 0.07, 0.004, x, y + 0.34, z, 0, 0, Math.PI);
  return k;
}

// ---- Props ---------------------------------------------------------------------
// Each returns a Group centred on its box; userData.ext = half extents [x, y, z].
const P = {
  bottle: (m) => bottleKit(m, Math.random() < 0.5 ? m.glass : m.glassBrown, 0, 0, 0, false).build(),
  brick: (m) => new Kit().box(m.brick, 0.21, 0.07, 0.1, 0, 0, 0).build(),
  kulhar: (m) => new Kit().lathe(m.clay, [[0.001, -0.045], [0.03, -0.045], [0.042, 0.04], [0.044, 0.045], [0.036, 0.045], [0.026, -0.035], [0.001, -0.035]]).build(),
  mango: (m) => new Kit().sph(m.mango, 0.05, 0, 0, 0, 0.85, 0.85, 1.15).sph(m.green, 0.012, 0, 0, 0.055).build(),
  orange: (m) => new Kit().sph(m.orange, 0.045, 0, 0, 0).build(),
  crate: (m) => {
    const k = new Kit(), s = 0.5;
    k.box(m.plank, s * 0.94, s * 0.94, s * 0.94, 0, 0, 0);
    for (const y of [-1, 1]) for (const z of [-1, 1]) k.box(m.plank, s, 0.05, 0.05, 0, (y * s) / 2.1, (z * s) / 2.1);
    for (const y of [-1, 1]) for (const x of [-1, 1]) k.box(m.plank, 0.05, 0.05, s, (x * s) / 2.1, (y * s) / 2.1, 0);
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(m.plank, 0.05, s, 0.05, (x * s) / 2.1, 0, (z * s) / 2.1);
    return k.build();
  },
  chair: (m) => { const g = chairKit(m).build(); g.children.forEach((c) => (c.position.y = -0.46)); return g; },
  lantern: (m) => lanternKit(m, 0, -0.17, 0).build(),
  bat: (m) => { const g = W.bat(m); g.children.forEach((c) => { c.rotation.y = Math.PI / 2; c.position.x = -0.38; }); return g; },
  sack: (m) => new Kit().sph(m.jute, 0.3, 0, 0, 0, 1, 0.62, 0.72).cyl(m.jute, 0.06, 0.12, 0.3, 0.02, 0, 'x', 0.1).build(),
  pot: (m) => new Kit().lathe(m.clay, [[0.001, -0.2], [0.12, -0.19], [0.2, -0.08], [0.21, 0.02], [0.15, 0.13], [0.09, 0.17], [0.1, 0.2], [0.07, 0.2], [0.001, 0.15]]).torus(m.clayDark, 0.205, 0.008, 0, 0.0, 0, Math.PI / 2).build(),
  ammo: (m) => new Kit().box(m.olive, 0.26, 0.17, 0.09, 0, 0, 0).box(m.steel, 0.1, 0.02, 0.03, 0, 0.1, 0).build(),
  medkit: (m) => new Kit().box(m.paper, 0.3, 0.12, 0.2, 0, 0, 0).box(m.cloth, 0.12, 0.122, 0.04, 0, 0, 0).box(m.cloth, 0.04, 0.122, 0.12, 0, 0, 0).build(),
  basket: (m) => new Kit().lathe(m.straw, [[0.001, -0.09], [0.16, -0.09], [0.22, 0.08], [0.2, 0.09], [0.14, -0.07], [0.001, -0.07]], 0, 0, 0, 0, 12).build(),
};
const EXT = { bottle: [0.036, 0.15, 0.036], brick: [0.105, 0.035, 0.05], kulhar: [0.044, 0.045, 0.044], mango: [0.043, 0.043, 0.06], orange: [0.045, 0.045, 0.045], crate: [0.26, 0.26, 0.26], chair: [0.22, 0.46, 0.21], lantern: [0.07, 0.17, 0.07], bat: [0.42, 0.03, 0.055], sack: [0.3, 0.19, 0.22], pot: [0.21, 0.2, 0.21], basket: [0.22, 0.09, 0.22], ammo: [0.13, 0.085, 0.045], medkit: [0.15, 0.06, 0.1] };

// ---- glTF overrides (CC0 models in assets/items/, filled by the preload) ---------
// cfg: file, len = target length of the longest side in metres, rot = Euler to bring the
// model into the convention, at = offset after scaling (hand point), prop = centre it instead.
export const GLTF = {};
export const GLTF_CFG = {
  hunting: { file: 'rifle', len: 1.15, rot: [0, -Math.PI / 2, 0], at: [0, -0.01, 0.25], muzzle: [0, 0.03, 0.82] },
  colt: { file: 'pistol', len: 0.21, rot: [0, -Math.PI / 2, 0], at: [0, 0.012, 0.075], muzzle: [0, 0.055, 0.19] },
  talwar: { file: 'saber', len: 0.92, rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.33] },
  crowbar: { file: 'crowbar', len: 0.6, rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.24] },
  cutters: { file: 'cutters', len: 0.42, rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.12] },
  binoculars: { file: 'binoculars', len: 0.18, at: [0, 0.04, 0.06] },
  lantern: { file: 'lantern', len: 0.34, at: [0, -0.2, 0.06] },
  prop_lantern: { file: 'lantern', len: 0.34 },
  prop_chair: { file: 'chair', len: 0.95 },
  prop_crate: { file: 'crate', len: 0.75 },
  prop_pot: { file: 'pot', len: 0.42 },
  prop_ammo: { file: 'ammo', len: 0.26 },
  prop_medkit: { file: 'medkit', len: 0.32 },
};
/** glTF files in assets/items/ (name -> file). */
export const GLTF_FILES = ['rifle', 'pistol', 'saber', 'crowbar', 'cutters', 'binoculars', 'lantern', 'chair', 'crate', 'pot', 'ammo', 'medkit'];
const _box = new THREE.Box3(), _v = new THREE.Vector3();
function fromGltf(id, cfg) {
  const src = GLTF[cfg.file]; if (!src) return null;
  const inner = src.scene.clone(true);
  inner.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  inner.rotation.set(...(cfg.rot || [0, 0, 0])); inner.updateMatrixWorld(true);
  _box.setFromObject(inner); _box.getSize(_v);
  const k = cfg.len / Math.max(_v.x, _v.y, _v.z); inner.scale.multiplyScalar(k);
  inner.updateMatrixWorld(true); _box.setFromObject(inner);
  const c = _box.getCenter(new THREE.Vector3());
  inner.position.sub(c);
  if (cfg.at) inner.position.add(new THREE.Vector3(...cfg.at));
  const g = new THREE.Group(); g.add(inner);
  if (cfg.muzzle) muzzle(g, cfg.muzzle[2], cfg.muzzle[1]);
  _box.getSize(_v); g.userData.ext = [_v.x / 2, _v.y / 2, _v.z / 2];
  return g;
}

const cache = new Map();
/** A new instance of a held model (weapon / tool). Shares geometry and materials. */
export function weaponModel(id) {
  const key = 'w:' + id;
  if (!cache.has(key)) {
    const m = mats(), cfg = GLTF_CFG[id];
    let g = cfg && fromGltf(id, cfg);
    if (!g) g = (W[id] || W.fist)(m);
    if (cfg && cfg.addScope) { const s = new Kit().cyl(m.black, 0.016, 0.3, 0, 0.12, 0.1).cyl(m.black, 0.024, 0.05, 0, 0.12, 0.26, 'z', 0.018).build(); g.add(s); }
    cache.set(key, g);
  }
  return cloneModel(cache.get(key));
}
/** A new instance of a prop model, centred, with userData.ext half extents. */
export function propModel(kind) {
  const key = 'p:' + kind;
  if (!cache.has(key)) {
    const cfg = GLTF_CFG['prop_' + kind];
    let g = cfg && fromGltf(kind, cfg);
    if (!g) { g = (P[kind] || P.crate)(mats()); g.userData.ext = EXT[kind] || [0.2, 0.2, 0.2]; }
    cache.set(key, g);
  }
  return cloneModel(cache.get(key));
}
function cloneModel(src) {
  const g = src.clone(true);
  g.userData = { ...src.userData };
  if (src.userData.muzzle) g.userData.muzzle = g.getObjectByName('muzzle');
  return g;
}

// ---- Breakable set pieces (stalls, carts, pot stands) -----------------------------
// Return { group, ext, pieces: [{ mat, w, h, d }], spill: [prop kinds] }.
export function setPiece(kind) {
  const m = mats(), k = new Kit();
  if (kind === 'stall') {
    k.box(m.plank, 1.7, 0.06, 0.85, 0, 0.82, 0);
    for (const [x, z] of [[-0.8, -0.38], [0.8, -0.38], [-0.8, 0.38], [0.8, 0.38]]) k.box(m.wood, 0.06, 0.82, 0.06, x, 0.41, z);
    for (const x of [-0.8, 0.8]) k.box(m.wood, 0.05, 2.1, 0.05, x, 1.05, -0.4);
    k.box(Math.random() < 0.5 ? m.awning : m.awning2, 1.9, 0.02, 1.2, 0, 2.05, 0.1, 0.22);
    for (const x of [-0.5, 0, 0.5]) { k.lathe(m.straw, [[0.001, 0], [0.2, 0], [0.25, 0.12], [0.001, 0.12]], x, 0.85, 0); for (let i = 0; i < 6; i++) k.sph(i % 2 ? m.mango : m.orange, 0.05, x + Math.sin(i) * 0.12, 0.97 + (i % 2) * 0.05, Math.cos(i) * 0.1); }
    return { group: k.build(), ext: [0.9, 1.05, 0.45], r: 1.0, hp: 60, pieces: [[m.plank, 0.6, 0.05, 0.4], [m.wood, 0.06, 0.8, 0.06], [m.wood, 0.06, 0.8, 0.06], [m.awning, 0.8, 0.02, 0.6], [m.plank, 0.5, 0.05, 0.35], [m.straw, 0.3, 0.1, 0.3]], spill: ['mango', 'orange', 'mango', 'orange', 'mango', 'orange', 'mango', 'basket'] };
  }
  if (kind === 'cart') {
    k.box(m.plank, 1.8, 0.06, 0.9, 0, 0.72, 0).box(m.wood, 0.06, 0.12, 0.9, -0.9, 0.78, 0).box(m.wood, 0.06, 0.12, 0.9, 0.9, 0.78, 0);
    k.box(m.wood, 0.9, 0.05, 0.05, 1.3, 0.72, -0.38).box(m.wood, 0.9, 0.05, 0.05, 1.3, 0.72, 0.38);
    for (const z of [-0.5, 0.5]) { k.torus(m.wood, 0.36, 0.035, 0.1, 0.38, z, 0); for (let i = 0; i < 4; i++) k.box(m.wood, 0.04, 0.68, 0.03, 0.1, 0.38, z, 0, 0, (i * Math.PI) / 4); }
    k.cyl(m.steel, 0.025, 1.1, 0.1, 0.38, 0, 'z');
    k.sph(m.jute, 0.3, -0.4, 0.95, 0, 1, 0.55, 0.8).sph(m.jute, 0.3, 0.25, 0.95, 0.1, 1, 0.55, 0.8);
    return { group: k.build(), ext: [1.3, 0.6, 0.5], r: 1.2, hp: 80, pieces: [[m.plank, 0.7, 0.05, 0.4], [m.plank, 0.6, 0.05, 0.45], [m.wood, 0.9, 0.05, 0.05], [m.wood, 0.06, 0.12, 0.6], [m.wood, 0.5, 0.5, 0.05]], spill: ['sack', 'sack', 'brick', 'brick'] };
  }
  // pot stand: a low wooden bench of matkas
  k.box(m.plank, 1.3, 0.05, 0.5, 0, 0.42, 0);
  for (const x of [-0.6, 0.6]) k.box(m.wood, 0.05, 0.42, 0.45, x, 0.21, 0);
  return { group: k.build(), ext: [0.65, 0.45, 0.25], r: 0.75, hp: 30, pieces: [[m.plank, 0.6, 0.05, 0.4], [m.wood, 0.05, 0.4, 0.4]], spill: ['pot', 'pot', 'kulhar', 'kulhar', 'kulhar'], top: ['pot', 'pot', 'pot'] };
}

/** Shards for a broken prop: [material, w, h, d] list. */
export function shardsFor(kind) {
  const m = mats();
  if (kind === 'bottle') return [[m.glass, 0.04, 0.05, 0.005], [m.glass, 0.03, 0.04, 0.005], [m.glass, 0.05, 0.03, 0.005], [m.glass, 0.02, 0.06, 0.005]];
  if (kind === 'pot' || kind === 'kulhar') { const s = kind === 'pot' ? 1 : 0.3; return [[m.clay, 0.12 * s, 0.1 * s, 0.015], [m.clay, 0.1 * s, 0.14 * s, 0.015], [m.clayDark, 0.08 * s, 0.08 * s, 0.015], [m.clay, 0.14 * s, 0.07 * s, 0.015], [m.clay, 0.09 * s, 0.1 * s, 0.015]]; }
  if (kind === 'brick') return [[m.brick, 0.1, 0.07, 0.1], [m.brick, 0.1, 0.07, 0.1]];
  if (kind === 'chair') return [[m.wood, 0.035, 0.45, 0.035], [m.wood, 0.035, 0.45, 0.035], [m.wood, 0.44, 0.04, 0.2], [m.wood, 0.42, 0.09, 0.025], [m.wood, 0.035, 0.5, 0.035]];
  if (kind === 'lantern') return [[m.globe, 0.05, 0.05, 0.005], [m.steel, 0.07, 0.03, 0.07], [m.globe, 0.04, 0.06, 0.005]];
  return [[m.plank, 0.5, 0.05, 0.12], [m.plank, 0.5, 0.05, 0.1], [m.plank, 0.45, 0.05, 0.12], [m.plank, 0.05, 0.5, 0.05], [m.plank, 0.3, 0.05, 0.1]];
}
