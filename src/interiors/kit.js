// Interiors kit: shared PBR materials, CC0 models, and a Room builder that lays out
// furniture, lights, windows and colliders in room-local metres. Owner: interiors agent.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { addCol } from '../world.js';

// ---- Assets ----------------------------------------------------------------
const TEXN = ['worn_plaster_wall', 'old_wood_floor', 'marble_tiles', 'clay_floor_001', 'dark_wooden_planks', 'red_brick', 'rusty_corrugated_iron', 'terracotta_floor_tiles'];
export const MODELS = {
  fan: 'ceiling_fan', cabinet: 'GothicCabinet_01', chair: 'painted_wooden_chair_01', table: 'WoodenTable_01', sofa: 'sofa_02',
  barrel: 'Barrel_01', carm: 'chinese_armchair', ctable: 'chinese_tea_table', screen: 'chinese_screen_panels', pot: 'brass_pot_01',
  armchair: 'ArmChair_01', crate: 'wooden_crate_01', barber: 'BarberShopChair_01', register: 'CashRegister_01', diya: 'brass_diya_lantern',
};
const TEX = {}, MOD = {};
export function preloadKit(assets) {
  for (const n of TEXN) assets.preload(() => Promise.all([
    assets.texture(`assets/interiors/tex/${n}_diff.jpg`), assets.texture(`assets/interiors/tex/${n}_nor.jpg`, { srgb: false }),
  ]).then(([m, nm]) => { TEX[n] = { m, nm }; }));
  for (const [k, f] of Object.entries(MODELS)) assets.preload(() => assets.gltf(`assets/interiors/${f}.glb`).then((g) => {
    g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    MOD[k] = g.scene;
  }));
}
export const hasModel = (k) => !!MOD[k];

// ---- Materials (cached, shared) -------------------------------------------
const mats = new Map();
const cached = (key, make) => { let m = mats.get(key); if (!m) mats.set(key, (m = make())); return m; };
/** Textured PBR surface tinted by colour. */
export const surf = (name, color = '#ffffff', rough = 0.9, metal = 0, ns = 1) => cached(`s|${name}|${color}|${rough}|${metal}|${ns}`, () => {
  const t = TEX[name];
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, map: t ? t.m : null, normalMap: t ? t.nm : null });
  if (t) m.normalScale.set(ns, ns);
  return m;
});
export const paint = (color, rough = 0.75, metal = 0) => cached(`p|${color}|${rough}|${metal}`, () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
export const glow = (color, k = 1) => cached(`g|${color}|${k}`, () => new THREE.MeshStandardMaterial({ color: '#000000', emissive: color, emissiveIntensity: k, roughness: 1 }));
export const glass = (color = '#cfe0dc', op = 0.35) => cached(`gl|${color}|${op}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.05, metalness: 0, transparent: true, opacity: op, depthWrite: false }));
export const wood = (color = '#8a6a4a') => surf('dark_wooden_planks', color, 0.7, 0, 0.6);
export const metal = (color = '#3a3d3a', rough = 0.45) => paint(color, rough, 0.8);
export const cloth = (color) => paint(color, 0.95);
/** The window sky: one material, recoloured with the time of day. */
export const skyMat = new THREE.MeshBasicMaterial({ color: '#dfe9ee' });

// Canvas textures (signs, posters, rugs, ledgers). Cached by key.
const ctex = new Map();
export function canvasTex(key, w, h, draw) {
  let t = ctex.get(key);
  if (!t) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    ctex.set(key, t);
  }
  return t;
}
export const picMat = (key, w, h, draw, rough = 0.85) => cached('c|' + key, () => new THREE.MeshStandardMaterial({ map: canvasTex(key, w, h, draw), roughness: rough }));

/** A seeded random generator (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (a0, b0) => a0 + f() * (b0 - a0);
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.int = (a0, b0) => Math.floor(a0 + f() * (b0 - a0 + 1));
  return f;
}
export const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

// ---- Geometry helpers -----------------------------------------------------
const geos = new Map();
/** Box with world-scaled UVs (tile metres per texture repeat; 0 = plain 0..1). */
export function boxGeo(w, h, d, tile = 0) {
  const key = `b${w}|${h}|${d}|${tile}`;
  let g = geos.get(key);
  if (g) return g;
  g = new THREE.BoxGeometry(w, h, d);
  if (tile) {
    const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile); }
  }
  geos.set(key, g);
  return g;
}
export const cylGeo = (rt, rb, h, seg = 14) => { const key = `c${rt}|${rb}|${h}|${seg}`; let g = geos.get(key); if (!g) geos.set(key, (g = new THREE.CylinderGeometry(rt, rb, h, seg))); return g; };
export const sphGeo = (r, seg = 12) => { const key = `s${r}|${seg}`; let g = geos.get(key); if (!g) geos.set(key, (g = new THREE.SphereGeometry(r, seg, Math.max(6, seg >> 1)))); return g; };
const planeGeo = (w, h, tu, tv) => { const g = new THREE.PlaneGeometry(w, h); if (tu) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * tu, uv.getY(i) * tv); } return g; };

// ---- Room ----------------------------------------------------------------
const WALLS = { n: 0, s: Math.PI, w: Math.PI / 2, e: -Math.PI / 2 };
export class Room {
  constructor(id, ox, oz) {
    this.id = id; this.ox = ox; this.oz = oz;
    this.g = new THREE.Group(); this.g.position.set(ox, 0, oz); this.g.name = 'interior:' + id;
    this.lights = []; this.spin = []; this.spots = []; this.loot = []; this.peds = []; this.anchors = {};
    this.w = 6; this.d = 5; this.h = 3.2; this.open = false; this.merge = [];
  }
  /** Room-local to world. */
  at(x, z) { return { x: this.ox + x, z: this.oz + z }; }
  add(o) { this.g.add(o); return o; }
  col(x0, z0, x1, z1, h) { addCol(this.ox + Math.min(x0, x1), this.oz + Math.min(z0, z1), this.ox + Math.max(x0, x1), this.oz + Math.max(z0, z1), h); }
  mesh(geo, mat, x, y, z, ry = 0, cast = true) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = cast; m.receiveShadow = true;
    return this.add(m);
  }
  /** Box standing on y (its bottom), centred on x,z. col: true or a collider height. */
  box(x, y, z, w, h, d, mat, o = {}) {
    const m = this.mesh(boxGeo(w, h, d, o.tile || 0), mat, x, y + h / 2, z, o.ry || 0, o.cast !== false);
    if (o.rx) m.rotation.x = o.rx;
    if (o.rz) m.rotation.z = o.rz;
    if (o.col) this.colBox(x, z, w, d, o.ry || 0, o.col === true ? y + h : o.col);
    return m;
  }
  colBox(x, z, w, d, ry, h) {
    const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), hw = (w * c + d * s) / 2, hd = (w * s + d * c) / 2;
    this.col(x - hw, z - hd, x + hw, z + hd, h);
  }
  cyl(x, y, z, rt, rb, h, mat, o = {}) {
    const m = this.mesh(cylGeo(rt, rb, h, o.seg || 14), mat, x, y + h / 2, z, o.ry || 0, o.cast !== false);
    if (o.rx) m.rotation.x = o.rx;
    if (o.rz) m.rotation.z = o.rz;
    if (o.col) this.col(x - rb, z - rb, x + rb, z + rb, o.col === true ? y + h : o.col);
    return m;
  }
  sph(x, y, z, r, mat, sx = 1, sy = 1, sz = 1) { const m = this.mesh(sphGeo(r), mat, x, y, z); m.scale.set(sx, sy, sz); return m; }
  /** A CC0 model, or a fallback box when it failed to load. */
  model(key, x, z, o = {}) {
    const src = MOD[key];
    let m;
    if (src) m = src.clone(true);
    else { m = new THREE.Mesh(boxGeo(0.6, 0.8, 0.6), paint('#6b5a48')); m.position.y = 0.4; const g = new THREE.Group(); g.add(m); m = g; }
    m.position.set(x, o.y || 0, z); m.rotation.y = o.ry || 0; if (o.s) m.scale.setScalar(o.s);
    this.add(m);
    if (o.col) {
      m.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(m), shrink = o.shrink || 0.05;
      this.col(b.min.x - this.ox + shrink, b.min.z - this.oz + shrink, b.max.x - this.ox - shrink, b.max.z - this.oz - shrink, o.col === true ? b.max.y : o.col);
    }
    return m;
  }
  /** A flat picture on a wall: side n/s/e/w, u along the wall, y = centre height. */
  wallPic(side, u, y, w, h, mat, frame = '#3a2618', out = 0.03) {
    const g = this.wallGroup(side, u);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); p.position.set(0, y, out + (frame ? 0.014 : 0.002)); g.add(p);
    if (frame) { const f = new THREE.Mesh(boxGeo(w + 0.08, h + 0.08, 0.02), paint(frame, 0.6)); f.position.set(0, y, out); g.add(f); }
    return g;
  }
  /** Group placed on a wall, local +z pointing into the room. */
  wallGroup(side, u) {
    const g = new THREE.Group(), hw = this.w / 2, hd = this.d / 2;
    if (side === 'n') g.position.set(u, 0, -hd); else if (side === 's') g.position.set(-u, 0, hd);
    else if (side === 'w') g.position.set(-hw, 0, u); else g.position.set(hw, 0, -u);
    g.rotation.y = WALLS[side];
    return this.add(g);
  }

  // ---- Shell: floor, walls, ceiling, door ----
  shell(o) {
    const w = (this.w = o.w), d = (this.d = o.d), h = (this.h = o.h || 3.2), hw = w / 2, hd = d / 2;
    const [fn, fc, ft] = o.floor || ['old_wood_floor', '#ffffff', 2];
    const floor = new THREE.Mesh(planeGeo(w, d, w / ft, d / ft), surf(fn, fc, 0.85)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; this.add(floor);
    const [wn, wc, wt] = o.wall || ['worn_plaster_wall', '#d8d0bc', 3];
    const wm = surf(wn, wc, 0.95);
    // walls are thick boxes just outside the floor; they do not cast shadows so window light enters
    for (const [x, z, ww, dd] of [[0, -hd - 0.1, w + 0.4, 0.2], [0, hd + 0.1, w + 0.4, 0.2], [-hw - 0.1, 0, 0.2, d], [hw + 0.1, 0, 0.2, d]]) {
      this.mesh(boxGeo(ww, h, dd, wt), wm, x, h / 2, z, 0, false);
    }
    this.col(-hw - 2, -hd - 2, hw + 2, -hd, 8); this.col(-hw - 2, hd, hw + 2, hd + 2, 8);
    this.col(-hw - 2, -hd, -hw, hd, 8); this.col(hw, -hd, hw + 2, hd, 8);
    if (o.dado) { // the oil-painted lower band of old Calcutta walls
      const dm = paint(o.dado, 0.45), dh = o.dadoH || 1.05;
      for (const [x, z, ww, dd] of [[0, -hd + 0.01, w, 0.02], [0, hd - 0.01, w, 0.02], [-hw + 0.01, 0, 0.02, d], [hw - 0.01, 0, 0.02, d]]) this.mesh(boxGeo(ww, dh, dd), dm, x, dh / 2, z, 0, false);
      const tm = paint('#2a2018', 0.6);
      for (const [x, z, ww, dd] of [[0, -hd + 0.02, w, 0.03], [0, hd - 0.02, w, 0.03], [-hw + 0.02, 0, 0.03, d], [hw - 0.02, 0, 0.03, d]]) this.mesh(boxGeo(ww, 0.04, dd), tm, x, dh, z, 0, false);
    }
    if (o.ceil !== null) {
      const cm = o.ceilTex ? surf(o.ceilTex, o.ceil || '#e8e2d2', 0.95) : paint(o.ceil || '#e6e0d0', 0.95);
      const c = new THREE.Mesh(planeGeo(w + 0.4, d + 0.4, (w + 0.4) / 3, (d + 0.4) / 3), cm); c.rotation.x = Math.PI / 2; c.position.y = h; this.add(c);
      if (o.beams) { // kadi-borga: timber rafters under the roof slab
        const parts = [], step = o.beams === true ? 0.75 : o.beams, along = w > d;
        const n = Math.floor((along ? w : d) / step);
        for (let i = 1; i < n; i++) {
          const t = -((along ? w : d) / 2) + i * step, gb = boxGeo(along ? 0.09 : w, 0.12, along ? d : 0.09).clone();
          gb.translate(along ? t : 0, h - 0.06, along ? 0 : t); parts.push(gb);
        }
        const gb = boxGeo(along ? w : 0.28, 0.3, along ? 0.28 : d).clone(); gb.translate(0, h - 0.27, 0); parts.push(gb);
        if (parts.length) { const m = new THREE.Mesh(mergeGeometries(parts), wood('#5a4030')); m.receiveShadow = true; this.add(m); }
      }
    } else this.open = true;
    this.door(o.doorX || 0, o.doorColor || '#4a3424', o.doorLabel);
    return this;
  }
  /** The way out: a door on the south (+z) wall at x. */
  door(x, color, label) {
    const g = this.wallGroup('s', -x), dm = wood(color), fm = wood('#3a2a1e');
    const leaf = new THREE.Mesh(boxGeo(1.1, 2.2, 0.06, 1), dm); leaf.position.set(0, 1.1, 0.03); leaf.castShadow = true; g.add(leaf);
    for (const [px, py, w, hh] of [[-0.62, 1.15, 0.14, 2.3], [0.62, 1.15, 0.14, 2.3], [0, 2.33, 1.38, 0.14]]) { const f = new THREE.Mesh(boxGeo(w, hh, 0.12), fm); f.position.set(px, py, 0.06); g.add(f); }
    const knob = new THREE.Mesh(sphGeo(0.04), metal('#b08a3a', 0.3)); knob.position.set(0.4, 1.05, 0.09); g.add(knob);
    // a strip of daylight under the door
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.02), skyMat); strip.position.set(0, 0.012, 0.065); g.add(strip);
    this.anchors.door = { x, z: this.d / 2 - 1.0 };
    this.anchors.spawn = { x, z: this.d / 2 - 1.4 };
    this.spots.push({ x, z: this.d / 2 - 0.6, r: 1.3, exit: true, label: label || 'leave' });
  }
  /** Window with iron bars and open green shutters. Daylight comes in through it. */
  window(side, u, o = {}) {
    const w = o.w || 1.1, h = o.h || 1.5, y = o.y || 0.9, g = this.wallGroup(side, u);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), skyMat); pane.position.set(0, y + h / 2, 0.005); g.add(pane);
    const fm = wood(o.frame || '#6b5038');
    for (const [px, py, ww, hh] of [[-w / 2 - 0.05, y + h / 2, 0.1, h + 0.2], [w / 2 + 0.05, y + h / 2, 0.1, h + 0.2], [0, y + h + 0.05, w + 0.2, 0.1], [0, y - 0.05, w + 0.3, 0.1]]) {
      const f = new THREE.Mesh(boxGeo(ww, hh, 0.16), fm); f.position.set(px, py, 0.06); f.castShadow = true; g.add(f);
    }
    if (o.bars !== false) {
      const parts = [], n = Math.max(3, Math.round(w / 0.14));
      for (let i = 1; i < n; i++) { const b = cylGeo(0.011, 0.011, h, 6).clone(); b.translate(-w / 2 + (i * w) / n, y + h / 2, 0.04); parts.push(b); }
      const bar = new THREE.Mesh(mergeGeometries(parts), metal('#222322', 0.5)); bar.castShadow = true; g.add(bar);
    }
    if (o.shutters !== false) {
      const sm = surf('dark_wooden_planks', o.shutter || '#5f8a5a', 0.7, 0, 0.5);
      for (const s of [-1, 1]) {
        const hinge = new THREE.Group(); hinge.position.set(s * (w / 2 + 0.1), y + h / 2, 0.14); hinge.rotation.y = s * -1.9; g.add(hinge);
        const leaf = new THREE.Mesh(boxGeo(w / 2, h, 0.035, 1), sm); leaf.position.set(-s * w / 4, 0, 0); leaf.castShadow = true; hinge.add(leaf);
        for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(boxGeo(w / 2 - 0.08, 0.02, 0.05), sm); l.position.set(-s * w / 4, -h / 2 + 0.15 + (k * (h - 0.3)) / 5, 0.01); l.rotation.x = 0.5; hinge.add(l); }
      }
    }
    if (o.light !== false && !this.sun) {
      // daylight: a spot light outside the window shining in (the wall itself casts no shadow)
      const sp = new THREE.SpotLight(0xfff1d8, 0, 14, 0.75, 0.55, 1.2);
      g.updateMatrixWorld(true);
      const p = new THREE.Vector3(0.6, y + h + 2.2, -2.6), t = new THREE.Vector3(-0.3, 0, 2.6);
      g.localToWorld(p); g.localToWorld(t); this.g.worldToLocal(p); this.g.worldToLocal(t);
      sp.position.copy(p); sp.target.position.copy(t); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0004; sp.shadow.camera.near = 0.5;
      this.add(sp); this.add(sp.target);
      this.sun = sp; this.sunK = o.sunK || 60;
    }
    return g;
  }
  /** A light source: kind lantern | bulb | paper | tube | none. Returns the PointLight. */
  lamp(x, y, z, o = {}) {
    const kind = o.kind || 'bulb', color = o.color || (kind === 'lantern' ? '#ffb45a' : kind === 'paper' ? '#ff5a3a' : '#ffd9a0');
    const L = new THREE.PointLight(color, 0, o.dist || 0, 2); L.position.set(x, y - (kind === 'bulb' ? 0.12 : 0), z);
    this.add(L);
    if (kind === 'lantern') { // hurricane lantern
      this.cyl(x, y - 0.17, z, 0.07, 0.08, 0.05, metal('#2a2a28'));
      this.cyl(x, y - 0.12, z, 0.06, 0.06, 0.16, glow('#ffc070', 2.2), { cast: false });
      this.cyl(x, y + 0.04, z, 0.05, 0.08, 0.04, metal('#2a2a28'));
      const ring = this.mesh(new THREE.TorusGeometry(0.06, 0.006, 6, 16), metal('#2a2a28'), x, y + 0.12, z); ring.rotation.x = Math.PI / 2;
      if (o.hang) this.cyl(x, y + 0.12, z, 0.005, 0.005, (o.hang || 0), metal('#1a1a1a'));
    } else if (kind === 'bulb') {
      const len = o.cord || 0.6;
      this.cyl(x, y, z, 0.006, 0.006, len, paint('#111111'), { cast: false });
      if (o.shade !== false) this.cyl(x, y - 0.06, z, 0.04, 0.2, 0.12, paint(o.shade || '#2f4a38', 0.5, 0.3), { seg: 18 });
      this.sph(x, y - 0.1, z, 0.045, glow('#fff0c8', 3));
    } else if (kind === 'paper') {
      this.cyl(x, y, z, 0.005, 0.005, o.cord || 0.4, paint('#111111'), { cast: false });
      this.sph(x, y - 0.12, z, 0.2, glow(o.color || '#ff3a22', 1.6), 1, 1.25, 1);
      this.cyl(x, y + 0.08, z, 0.06, 0.06, 0.04, paint('#d4a030', 0.4, 0.5));
      this.cyl(x, y - 0.4, z, 0.06, 0.06, 0.04, paint('#d4a030', 0.4, 0.5));
    } else if (kind === 'tube') {
      this.box(x, y - 0.03, z, 1.2, 0.03, 0.06, glow('#f4f8ff', 2.5), { cast: false });
    }
    L.userData = { k: o.k || (kind === 'lantern' ? 5 : kind === 'paper' ? 3 : 9), flicker: kind === 'lantern' || o.flicker, night: o.night || 0, ph: Math.random() * 10 };
    if (o.shadow) { L.castShadow = true; L.shadow.mapSize.set(512, 512); L.shadow.bias = -0.003; L.shadow.camera.near = 0.2; L.shadow.camera.far = 14; }
    this.lights.push(L);
    return L;
  }
  ambient(sky = '#c8c0b0', ground = '#4a3a2a', k = 0.5) { const h = new THREE.HemisphereLight(sky, ground, k); h.userData = { amb: k }; this.add(h); this.amb = h; return h; }
  fan(x, z, y) { const f = this.model('fan', x, z, { y: y || this.h }); f.userData.spin = 7; this.spin.push(f); return f; }
  /** Interaction spot: prompt label within r metres, act() on E. */
  spot(x, z, label, act, o = {}) { const s = { x, z, r: o.r || 1.4, label, act, cond: o.cond }; this.spots.push(s); return s; }
  /** A loot point: pickup spec { type: money|health|ammo, n, weapon } placed at room x,z. */
  lootAt(x, z, spec) { this.loot.push({ x, z, ...spec }); }
}

// ---- Furniture (room-local) -----------------------------------------------
/** Rope charpai cot. */
export function charpai(R, x, z, ry = 0, sheet = '#c9b79a') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; R.add(g);
  const wm = wood('#6b4a2a'), add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  for (const sx of [-0.42, 0.42]) for (const sz of [-0.92, 0.92]) add(cylGeo(0.045, 0.035, 0.45, 8), wm, sx, 0.225, sz);
  for (const sx of [-0.42, 0.42]) add(boxGeo(0.06, 0.07, 1.95), wm, sx, 0.45, 0);
  for (const sz of [-0.95, 0.95]) add(boxGeo(0.9, 0.07, 0.06), wm, 0, 0.45, sz);
  const rope = picMat('rope', 128, 128, (c, w, h) => { c.fillStyle = '#b89a6a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a6e44'; c.lineWidth = 3; for (let i = -w; i < w * 2; i += 10) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); c.beginPath(); c.moveTo(i + h, 0); c.lineTo(i, h); c.stroke(); } });
  add(boxGeo(0.82, 0.02, 1.84), rope, 0, 0.45, 0);
  add(boxGeo(0.8, 0.05, 1.5), cloth(sheet), 0, 0.49, 0.12);
  add(boxGeo(0.5, 0.1, 0.3), cloth('#ece5d3'), 0, 0.53, -0.72);
  R.colBox(x, z, ry ? 2 : 0.95, ry ? 0.95 : 2, 0, 0.55);
  return g;
}
/** Godrej-style steel almirah. */
export function almirah(R, x, z, ry = 0, color = '#5c6b5e') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; R.add(g);
  const m = metal(color, 0.38), body = new THREE.Mesh(boxGeo(0.95, 1.9, 0.5), m); body.position.y = 0.97; body.castShadow = body.receiveShadow = true; g.add(body);
  const seam = new THREE.Mesh(boxGeo(0.008, 1.7, 0.01), paint('#1a1a1a')); seam.position.set(0, 1.0, 0.255); g.add(seam);
  const h = new THREE.Mesh(boxGeo(0.03, 0.18, 0.03), metal('#c0c0b8', 0.25)); h.position.set(0.06, 1.05, 0.27); g.add(h);
  const plate = new THREE.Mesh(boxGeo(0.12, 0.04, 0.01), metal('#c8a040', 0.3)); plate.position.set(-0.2, 1.75, 0.255); g.add(plate);
  const base = new THREE.Mesh(boxGeo(0.97, 0.06, 0.52), paint('#1e1e1e')); base.position.y = 0.03; g.add(base);
  R.colBox(x, z, 0.95, 0.5, ry, 1.95);
  return g;
}
/** Tin trunk with brass corners. */
export function trunk(R, x, z, ry = 0, color = '#3d4a5a') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; R.add(g);
  const b = new THREE.Mesh(boxGeo(0.85, 0.42, 0.5), metal(color, 0.5)); b.position.y = 0.21; b.castShadow = b.receiveShadow = true; g.add(b);
  const lid = new THREE.Mesh(boxGeo(0.87, 0.07, 0.52), metal(color, 0.45)); lid.position.y = 0.45; lid.castShadow = true; g.add(lid);
  for (const sx of [-0.25, 0.25]) { const s = new THREE.Mesh(boxGeo(0.05, 0.5, 0.53), metal('#9a7a3a', 0.35)); s.position.set(sx, 0.24, 0); g.add(s); }
  const lock = new THREE.Mesh(boxGeo(0.07, 0.08, 0.03), metal('#c8a040', 0.3)); lock.position.set(0, 0.38, 0.27); g.add(lock);
  R.colBox(x, z, 0.85, 0.5, ry, 0.5);
  return g;
}
/** Household shrine: shelf, framed deity print, diya, marigolds, incense. */
export function shrine(R, side, u, y = 1.2) {
  const g = R.wallGroup(side, u);
  const add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = true; g.add(m); return m; };
  add(boxGeo(0.8, 0.04, 0.3), wood('#7a5030'), 0, y, 0.15);
  add(boxGeo(0.8, 0.12, 0.02), paint('#c8302a'), 0, y - 0.06, 0.3);
  const print = picMat('deity', 128, 160, (c, w, h) => {
    const gr = c.createRadialGradient(w / 2, h * 0.45, 5, w / 2, h * 0.45, h * 0.6); gr.addColorStop(0, '#ffe7a0'); gr.addColorStop(1, '#c0502a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f0c040'; c.beginPath(); c.arc(w / 2, h * 0.32, 26, 0, 7); c.fill();
    c.fillStyle = '#3a5aa0'; c.beginPath(); c.ellipse(w / 2, h * 0.62, 26, 40, 0, 0, 7); c.fill();
    c.fillStyle = '#8a3a20'; c.beginPath(); c.arc(w / 2, h * 0.34, 14, 0, 7); c.fill();
    c.fillStyle = '#e0402a'; c.fillRect(w * 0.2, h * 0.86, w * 0.6, h * 0.08);
  });
  add(new THREE.PlaneGeometry(0.3, 0.38), print, 0, y + 0.3, 0.02);
  add(boxGeo(0.36, 0.44, 0.02), paint('#c09030', 0.35, 0.6), 0, y + 0.3, 0.008);
  for (let i = 0; i < 9; i++) add(sphGeo(0.03, 6), paint(i % 2 ? '#f0a020' : '#e86a10', 0.9), -0.16 + (i * 0.32) / 8, y + 0.07 + Math.sin((i / 8) * Math.PI) * -0.04 + 0.04, 0.05);
  add(cylGeo(0.03, 0.02, 0.025, 10), paint('#b0602a', 0.8), 0.22, y + 0.035, 0.18);
  const flame = add(sphGeo(0.012, 6), glow('#ffb040', 4), 0.22, y + 0.065, 0.18); flame.scale.y = 1.8;
  add(cylGeo(0.003, 0.003, 0.2, 4), paint('#5a2a1a'), -0.25, y + 0.1, 0.15);
  const L = new THREE.PointLight('#ff9a40', 0, 3, 2); L.position.set(0.22, y + 0.15, 0.25); g.add(L);
  L.userData = { k: 0.8, flicker: true, ph: 1 }; R.lights.push(L);
  return g;
}
/** Kitchen corner: clay chulha, brass pots, a shelf of jars, a kerosene stove. */
export function kitchen(R, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; R.add(g);
  const add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  add(boxGeo(0.55, 0.28, 0.4), surf('clay_floor_001', '#a8704a', 1), -0.35, 0.14, 0);
  add(cylGeo(0.12, 0.12, 0.02, 12), glow('#ff5a1a', 0.8), -0.35, 0.285, 0);
  add(cylGeo(0.13, 0.1, 0.14, 14), metal('#2a2420', 0.6), -0.35, 0.36, 0);
  add(boxGeo(0.9, 0.03, 0.25), wood('#6b4a2a'), 0, 1.25, -0.08);
  for (let i = 0; i < 5; i++) add(cylGeo(0.05, 0.05, 0.14 + (i % 2) * 0.04, 10), i % 2 ? metal('#c09040', 0.3) : glass('#a0b8a0', 0.7), -0.35 + i * 0.17, 1.34, -0.08);
  add(cylGeo(0.07, 0.07, 0.1, 12), metal('#7a2a20', 0.5), 0.3, 0.05, 0.05);
  add(cylGeo(0.09, 0.09, 0.02, 12), metal('#2a2a2a', 0.5), 0.3, 0.13, 0.05);
  if (hasModel('pot')) { const p = MOD.pot.clone(true); p.position.set(0.05, 0, 0.12); g.add(p); }
  for (let i = 0; i < 3; i++) add(cylGeo(0.09 - i * 0.012, 0.07 - i * 0.01, 0.07, 12), metal('#b08a40', 0.28), 0.05 + i * 0.01, 0.0 + i * 0.07 + 0.035, -0.12);
  R.colBox(x, z, 1.1, 0.5, ry, 0.4);
  return g;
}
/** Simple rug with a durrie stripe pattern. */
export function rug(R, x, z, w, d, colors = ['#8a2a22', '#d0a040', '#2a3a5a'], ry = 0) {
  const key = 'rug' + colors.join();
  const m = picMat(key, 256, 256, (c, W, H) => {
    c.fillStyle = colors[0]; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { c.fillStyle = colors[1 + (i % (colors.length - 1))]; c.fillRect(0, 12 + i * 27, W, i % 3 === 1 ? 10 : 4); }
    c.strokeStyle = colors[1]; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12);
    for (let i = 0; i < 2000; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`; c.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  }, 1);
  const p = R.mesh(new THREE.PlaneGeometry(w, d), m, x, 0.006, z, ry, false); p.rotation.x = -Math.PI / 2; p.rotation.z = ry; p.rotation.y = 0;
  return p;
}
/** Shelf unit with bottles/boxes/books along a wall. */
export function shelf(R, side, u, o = {}) {
  const w = o.w || 1.6, h = o.h || 2.0, levels = o.levels || 4, r = rng(hash(R.id + side + u)), g = R.wallGroup(side, u);
  const wm = wood(o.color || '#5a3a24'), add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  for (const sx of [-w / 2, w / 2]) add(boxGeo(0.04, h, 0.36), wm, sx, h / 2, 0.18);
  add(boxGeo(w, h, 0.02), wm, 0, h / 2, 0.01);
  const items = o.items || 'bottles';
  for (let l = 0; l < levels; l++) {
    const y = 0.1 + (l * (h - 0.2)) / (levels - 1 || 1);
    add(boxGeo(w, 0.03, 0.36), wm, 0, y, 0.18);
    if (l === levels - 1 && levels > 1) continue;
    let px = -w / 2 + 0.08;
    while (px < w / 2 - 0.12) {
      const kind = items === 'mixed' ? r.pick(['bottles', 'books', 'boxes', 'cloth']) : items;
      if (kind === 'bottles') { const bh = r.range(0.12, 0.26); add(cylGeo(0.035, 0.04, bh, 8), r() < 0.5 ? glass(r.pick(['#6a8a5a', '#8a5a2a', '#3a5a7a', '#c0c0b0']), 0.75) : paint(r.pick(['#e0d8c0', '#8a3a2a', '#d0b040']), 0.5), px + 0.04, y + 0.015 + bh / 2, 0.18); px += 0.1; }
      else if (kind === 'books') { const bh = r.range(0.18, 0.28), bw = r.range(0.03, 0.06); add(boxGeo(bw, bh, 0.2), paint(r.pick(['#7a2a22', '#2a4a3a', '#3a3050', '#8a6a3a', '#5a2020']), 0.8), px + bw / 2, y + 0.015 + bh / 2, 0.16); px += bw + 0.005; }
      else if (kind === 'boxes') { const bw = r.range(0.15, 0.3), bh = r.range(0.1, 0.22); add(boxGeo(bw, bh, 0.26), paint(r.pick(['#b8a27a', '#8a7050', '#c8b890', '#6a5a40']), 0.9), px + bw / 2, y + 0.015 + bh / 2, 0.18); px += bw + 0.03; }
      else { const bw = r.range(0.2, 0.35); add(boxGeo(bw, 0.14, 0.3), cloth(r.pick(['#b03a3a', '#e0c070', '#3a6a8a', '#e8e0d0', '#6a8a4a', '#d07a3a', '#7a3a6a'])), px + bw / 2, y + 0.085, 0.18); px += bw + 0.02; }
    }
  }
  const c = Math.abs(Math.sin(g.rotation.y)) > 0.5;
  const gx = g.position.x + (side === 'w' ? 0.2 : side === 'e' ? -0.2 : 0), gz = g.position.z + (side === 'n' ? 0.2 : side === 's' ? -0.2 : 0);
  R.colBox(gx, gz, c ? 0.4 : w, c ? w : 0.4, 0, h);
  return g;
}
/** Sacks of grain: soft rounded boxes in jute. */
export function sacks(R, x, z, n = 6, ry = 0, color = '#b89a68') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; R.add(g);
  const m = paint(color, 1), cols = 3, r = rng(hash(R.id + x + z));
  for (let i = 0; i < n; i++) {
    const layer = Math.floor(i / cols), c = i % cols, s = new THREE.Mesh(sphGeo(0.5, 10), m);
    s.scale.set(0.95, 0.42, 0.62); s.position.set((c - 1) * 0.92 + (layer % 2) * 0.3, 0.2 + layer * 0.4, r.range(-0.05, 0.05)); s.rotation.y = r.range(-0.15, 0.15);
    s.castShadow = s.receiveShadow = true; g.add(s);
  }
  R.colBox(x, z, ry ? 0.7 : 2.9, ry ? 2.9 : 0.7, 0, 0.4 * Math.ceil(n / cols) + 0.1);
  return g;
}
/** A table with chairs from the CC0 set; returns table top height. */
export function tableSet(R, x, z, ry = 0, chairs = 2, top = '#6b4a30') {
  table(R, x, z, 1.1, 0.7, ry, top);
  for (let i = 0; i < chairs; i++) {
    const a = ry + (i * Math.PI * 2) / chairs + Math.PI / 2, d = 0.75;
    R.model('chair', x + Math.sin(a) * d, z + Math.cos(a) * d, { ry: a + Math.PI, col: 0.5, shrink: 0.12 });
  }
}
/** Plain four-legged table (0.76 m). */
export function table(R, x, z, w, d, ry = 0, color = '#6b4a30', h = 0.76) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; R.add(g);
  const m = wood(color), top = new THREE.Mesh(boxGeo(w, 0.05, d, 1), m); top.position.y = h - 0.025; top.castShadow = top.receiveShadow = true; g.add(top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(boxGeo(0.05, h - 0.05, 0.05), m); l.position.set(sx * (w / 2 - 0.06), (h - 0.05) / 2, sz * (d / 2 - 0.06)); l.castShadow = true; g.add(l); }
  R.colBox(x, z, w, d, ry, h);
  return g;
}
/** Hanging calendar / poster / photograph with canvas art. */
export function poster(R, side, u, y, w, h, key, draw, frame = null) { return R.wallPic(side, u, y, w, h, picMat(key, 256, Math.round((256 * h) / w), draw), frame, 0.01); }
export function textSign(R, side, u, y, w, h, text, bg = '#1a2a22', fg = '#e8d090', font = 'bold 54px Georgia', frame = '#3a2618') {
  return R.wallPic(side, u, y, w, h, picMat('sign|' + text + bg + fg, 512, Math.round((512 * h) / w), (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(10, 10, W - 20, H - 20);
    c.fillStyle = fg; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
    const lines = String(text).split('\n'); lines.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * parseInt(font.match(/(\d+)px/)[1], 10) * 1.15));
  }), frame);
}
/** A counter (shop front) along x at z. */
export function counter(R, x, z, w, ry = 0, top = '#5a3a24', front = '#6b4a30') {
  R.box(x, 0, z, w, 0.95, 0.6, wood(front), { ry, col: 1.0, tile: 1.2 });
  R.box(x, 0.95, z, w + 0.1, 0.05, 0.7, wood(top), { ry });
}
/** Iron safe with a dial. */
export function safe(R, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; R.add(g);
  const add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  add(boxGeo(0.7, 0.9, 0.65), metal('#2a3a30', 0.4), 0, 0.5, 0);
  add(boxGeo(0.56, 0.72, 0.02), metal('#22302a', 0.35), 0, 0.5, 0.33);
  const d = add(cylGeo(0.07, 0.07, 0.04, 20), metal('#c8b070', 0.25), 0.1, 0.6, 0.35); d.rotation.x = Math.PI / 2;
  const hd = add(boxGeo(0.14, 0.025, 0.025), metal('#c8b070', 0.25), 0.1, 0.42, 0.355);
  hd.rotation.z = 0.4;
  add(boxGeo(0.4, 0.03, 0.01), paint('#c8a040', 0.4, 0.6), 0, 0.85, 0.335);
  for (const sx of [-0.28, 0.28]) add(cylGeo(0.04, 0.04, 0.05, 8), metal('#1a1a1a'), sx, 0.025, 0.25);
  R.colBox(x, z, 0.7, 0.65, ry, 1.0);
  return g;
}
/** Bolster cushions + white gaddi mattress (the Marwari trader's seat). */
export function gaddi(R, x, z, w, d, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; R.add(g);
  const add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  add(boxGeo(w, 0.14, d), cloth('#f2eee2'), 0, 0.07, 0);
  for (let i = 0; i < Math.floor(w / 0.9); i++) { const b = add(cylGeo(0.16, 0.16, 0.7, 14), cloth(i % 2 ? '#8a1c2a' : '#c8a040'), -w / 2 + 0.45 + i * 0.9, 0.3, -d / 2 + 0.2); b.rotation.z = Math.PI / 2; }
  R.colBox(x, z, ry ? d : w, ry ? w : d, 0, 0.2);
  return g;
}
/** Ledger books (red cloth-bound khata) in a stack. */
export function ledgers(R, x, y, z, n = 4, ry = 0) {
  for (let i = 0; i < n; i++) R.box(x + (i % 2) * 0.02, y + i * 0.05, z, 0.32, 0.045, 0.22, paint(i % 3 === 2 ? '#2a3a5a' : '#9a1a1a', 0.85), { ry: ry + (i % 2) * 0.1 });
}
/** A low wooden writing desk (the munim's box desk). */
export function boxDesk(R, x, z, ry = 0) {
  R.box(x, 0.14, z, 0.8, 0.32, 0.5, wood('#5a3a20'), { ry, col: 0.5 });
  R.box(x, 0.46, z, 0.82, 0.03, 0.52, wood('#3a2414'), { ry, rx: -0.12 });
}
/** Ceiling fan + light helper for a room centre. */
export function centreLight(R, x, z, o = {}) { return R.lamp(x, R.h - 0.05, z, { kind: 'bulb', cord: o.cord || 0.5, k: o.k || 10, shadow: o.shadow, shade: o.shade }); }
/** Bars of a lock-up cell along x from x0 to x1 at z, gate at gx. */
export function cellBars(R, x0, x1, z, h = 2.6) {
  const parts = [];
  for (let x = x0; x <= x1 + 1e-6; x += 0.14) { const b = cylGeo(0.016, 0.016, h, 6).clone(); b.translate(x, h / 2, z); parts.push(b); }
  for (const y of [0.1, 1.1, h - 0.1]) { const b = boxGeo(x1 - x0 + 0.06, 0.05, 0.05).clone(); b.translate((x0 + x1) / 2, y, z); parts.push(b); }
  const m = new THREE.Mesh(mergeGeometries(parts), metal('#2a2c2a', 0.5)); m.castShadow = true; R.add(m);
  R.col(x0, z - 0.06, x1, z + 0.06, h);
}
/** Mark one object to spin (fans, flywheels) around its y axis. */
export function spinY(R, o, speed = 6) { o.userData.spin = speed; R.spin.push(o); }
