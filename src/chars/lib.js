// Shared character resources: base bodies (male/female) with body-shape variants and
// clothing-region attributes, hair meshes, animation clips split into lower/upper body.
// Everything here is built once after loading and shared by every character.
import * as THREE from 'three';

export const URL = {
  male: 'assets/chars/base_male.glb', female: 'assets/chars/base_female.glb',
  maleLod: 'assets/chars/base_male_lod1.glb', femaleLod: 'assets/chars/base_female_lod1.glb',
  hair: 'assets/chars/hair.glb', anims: 'assets/chars/anims.glb', meta: 'assets/chars/anims.json',
};

export const LIB = { ready: false, bodies: {}, hair: {}, clips: {}, speeds: {}, error: null };

const LOWER = /^(root|pelvis|thigh_|calf_|foot_|ball_)/;
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();

// ---------------------------------------------------------------------------------------------
// Body template: skeleton bind data, measurements, region attributes, shape variants.

/** Bind-space (character space, metres, y up) data of one base body. */
function bindData(body) {
  const sk = body.skeleton, B = {}, Q = {}, I = {}, INV = {};
  sk.bones.forEach((b, i) => {
    _m.copy(sk.boneInverses[i]).invert();
    _m.decompose(_v, _q, _s);
    B[b.name] = _v.clone(); Q[b.name] = _q.clone(); I[b.name] = i; INV[b.name] = sk.boneInverses[i].clone();
  });
  // our character faces +z or -z: the toes are in front of the ankles
  const fwd = Math.sign(B.ball_l.z - B.foot_l.z) || 1;
  const left = Math.sign(B.thigh_l.x) || 1; // +x or -x is the character's left
  return { pos: B, rot: Q, index: I, inv: INV, fwd, left };
}

// Part weights: x torso, y arm (incl. hand), z leg (incl. foot), w head/neck.
function partOf(name) {
  if (/^(Head|neck)/.test(name)) return 3;
  if (/^(upperarm|lowerarm|hand|index|middle|ring|pinky|thumb)/.test(name)) return 1;
  if (/^(thigh|calf|foot|ball)/.test(name)) return 2;
  return 0;
}

/** Adds aPart (vec4) and aT (vec3: torso t, arm t, leg t) to a body geometry. */
function addRegions(geo, bones, bd) {
  const P = bd.pos, pos = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, n = pos.count;
  const part = new Float32Array(n * 4), tt = new Float32Array(n * 3);
  const partIdx = bones.map((b) => partOf(b.name));
  const hipY = (P.thigh_l.y + P.pelvis.y) / 2, neckY = P.neck_01.y, ankleY = P.foot_l.y, legTop = P.thigh_l.y;
  const sh = P.upperarm_l, wr = P.hand_l, el = P.lowerarm_l;
  const armLen = sh.distanceTo(el) + el.distanceTo(wr);
  for (let i = 0; i < n; i++) {
    const w = [0, 0, 0, 0];
    for (let k = 0; k < 4; k++) w[partIdx[si.getComponent(i, k)]] += sw.getComponent(i, k);
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // hard-assign so colour borders follow bone influence, not interpolation
    let best = 0; for (let k = 1; k < 4; k++) if (w[k] > w[best]) best = k;
    part[i * 4 + best] = 1;
    tt[i * 3] = (y - hipY) / (neckY - hipY);
    // arm: distance from the shoulder along the arm, 0 shoulder, 1 wrist, >1 hand
    const side = Math.sign(x) === Math.sign(sh.x) ? 1 : -1;
    const s0 = _v.set(sh.x * side, sh.y, sh.z), dx = x - s0.x, dy = y - s0.y, dz = z - s0.z;
    const ax = (wr.x * side - s0.x), ay = wr.y - s0.y, az = wr.z - s0.z, al = Math.hypot(ax, ay, az);
    tt[i * 3 + 1] = best === 1 ? ((dx * ax + dy * ay + dz * az) / al) / (armLen * 0.97) : -1;
    tt[i * 3 + 2] = best === 2 ? (legTop - y) / (legTop - ankleY) : -1;
  }
  geo.setAttribute('aPart', new THREE.BufferAttribute(part, 4));
  geo.setAttribute('aT', new THREE.BufferAttribute(tt, 3));
}

/**
 * Body shape: each vertex is pulled toward (or pushed from) the bone segments it is skinned
 * to, per bone. s < 1 slims, s > 1 bulks. belly adds a paunch, hips widens female hips.
 */
const SHAPES = {
  male: {
    lean: { upperarm: 0.74, lowerarm: 0.82, hand: 0.92, thigh: 0.86, calf: 0.86, spine_03: 0.84, spine_02: 0.86, spine_01: 0.9, clavicle: 0.86, neck: 0.84, pelvis: 0.94, belly: 0 },
    avg: { upperarm: 0.8, lowerarm: 0.86, hand: 0.94, thigh: 0.9, calf: 0.9, spine_03: 0.88, spine_02: 0.9, spine_01: 0.94, clavicle: 0.9, neck: 0.88, pelvis: 0.97, belly: 0.03 },
    heavy: { upperarm: 0.88, lowerarm: 0.9, hand: 1, thigh: 1.0, calf: 0.94, spine_03: 0.98, spine_02: 1.04, spine_01: 1.1, clavicle: 0.94, neck: 1.0, pelvis: 1.04, belly: 0.11 },
    strong: { upperarm: 0.92, lowerarm: 0.94, hand: 1, thigh: 0.95, calf: 0.94, spine_03: 0.95, spine_02: 0.95, spine_01: 0.97, clavicle: 0.95, neck: 0.95, pelvis: 1, belly: 0.02 },
  },
  female: {
    slim: { upperarm: 0.8, lowerarm: 0.86, hand: 0.94, thigh: 0.94, calf: 0.9, spine_03: 0.93, spine_02: 0.9, spine_01: 0.93, clavicle: 0.9, neck: 0.9, pelvis: 1.0, belly: 0 },
    avg: { upperarm: 0.86, lowerarm: 0.9, hand: 0.96, thigh: 1.0, calf: 0.94, spine_03: 0.97, spine_02: 0.97, spine_01: 1.0, clavicle: 0.93, neck: 0.92, pelvis: 1.04, belly: 0.03 },
    heavy: { upperarm: 0.95, lowerarm: 0.95, hand: 1, thigh: 1.08, calf: 1.0, spine_03: 1.03, spine_02: 1.06, spine_01: 1.12, clavicle: 0.96, neck: 1.0, pelvis: 1.1, belly: 0.08 },
  },
};
function shapeKey(name) {
  for (const k of ['upperarm', 'lowerarm', 'thigh', 'calf', 'clavicle', 'neck', 'spine_01', 'spine_02', 'spine_03', 'pelvis']) if (name.startsWith(k)) return k;
  if (/^(hand|index|middle|ring|pinky|thumb)/.test(name)) return 'hand';
  return null;
}
function reshape(src, bones, bd, shape) {
  const geo = src.clone();
  const pos = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, n = pos.count;
  // bone segments: head = bone bind position, tail = first child's bind position
  const seg = bones.map((b) => {
    const k = shapeKey(b.name), h = bd.pos[b.name];
    const child = b.children.find((c) => c.isBone && bd.pos[c.name]);
    let t = child ? bd.pos[child.name] : null;
    if (b.name.startsWith('spine') || b.name === 'pelvis') t = null; // torso: slim around a vertical axis
    if (b.name.startsWith('clavicle')) t = bd.pos[b.name.replace('clavicle', 'upperarm')];
    return { k, h, t, s: k ? shape[k] : 1 };
  });
  const out = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Vector3(), ab = new THREE.Vector3();
  const spineX = bd.pos.spine_02.x, spineZ = bd.pos.spine_02.z;
  const bellyY = bd.pos.spine_01.y, chestY = bd.pos.spine_03.y, hipY = bd.pos.pelvis.y;
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(pos, i); out.set(0, 0, 0);
    let tw = 0;
    for (let k = 0; k < 4; k++) {
      const w = sw.getComponent(i, k); if (!w) continue;
      const S = seg[si.getComponent(i, k)];
      if (S.s === 1) { out.addScaledVector(p, w); tw += w; continue; }
      if (S.t) { // closest point on the bone segment
        ab.subVectors(S.t, S.h); const u = THREE.MathUtils.clamp(c.subVectors(p, S.h).dot(ab) / ab.lengthSq(), 0, 1.2);
        c.copy(S.h).addScaledVector(ab, u);
      } else c.set(spineX, p.y, spineZ);
      out.addScaledVector(c.lerp(p, S.s), w); tw += w;
    }
    if (tw > 0) out.divideScalar(tw); else out.copy(p);
    // paunch: push the front of the belly forward
    if (shape.belly) {
      const front = (out.z - spineZ) * bd.fwd;
      const yb = Math.exp(-(((out.y - (bellyY + 0.02)) / 0.13) ** 2));
      if (front > 0 && out.y < chestY && out.y > hipY - 0.1 && Math.abs(out.x - spineX) < 0.2) {
        const k = shape.belly * yb * Math.min(1, front / 0.08) * (1 - (Math.abs(out.x - spineX) / 0.2) ** 2);
        out.z += bd.fwd * k; out.x += (out.x - spineX) * k * 1.2;
      }
    }
    pos.setXYZ(i, out.x, out.y, out.z);
  }
  smooth(geo, shape.smooth === undefined ? 10 : shape.smooth);
  geo.computeBoundingBox();
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.3);
  return geo;
}

/**
 * Taubin smoothing of the torso, upper arms and thighs (the sculpted superhero muscles),
 * on a position-welded copy of the mesh so UV seams stay closed. Also writes seamless normals.
 */
function smooth(geo, iters) {
  const pos = geo.attributes.position, part = geo.attributes.aPart, tt = geo.attributes.aT, n = pos.count;
  const id = new Int32Array(n), keys = new Map(); let U = 0;
  for (let i = 0; i < n; i++) {
    const k = Math.round(pos.getX(i) * 2e4) + ',' + Math.round(pos.getY(i) * 2e4) + ',' + Math.round(pos.getZ(i) * 2e4);
    let u = keys.get(k); if (u === undefined) { u = U++; keys.set(k, u); } id[i] = u;
  }
  const P = new Float32Array(U * 3), W = new Float32Array(U), nb = Array.from({ length: U }, () => new Set());
  for (let i = 0; i < n; i++) {
    const u = id[i]; P[u * 3] = pos.getX(i); P[u * 3 + 1] = pos.getY(i); P[u * 3 + 2] = pos.getZ(i);
    // how much to smooth: torso fully, arms and legs near the body, never head, hands or feet
    const t = part.getX(i) + part.getY(i) * (1 - smoothstep(tt.getY(i), 0.55, 0.95)) + part.getZ(i) * (1 - smoothstep(tt.getZ(i), 0.6, 0.95));
    W[u] = Math.max(W[u], t);
  }
  const idx = geo.index.array;
  for (let f = 0; f < idx.length; f += 3) {
    const a = id[idx[f]], b = id[idx[f + 1]], c = id[idx[f + 2]];
    nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b);
  }
  const Q = new Float32Array(U * 3);
  for (let it = 0; it < iters * 2; it++) {
    const lam = it % 2 ? -0.53 : 0.5;
    for (let u = 0; u < U; u++) {
      const w = W[u] * lam; if (!w || !nb[u].size) { Q[u * 3] = P[u * 3]; Q[u * 3 + 1] = P[u * 3 + 1]; Q[u * 3 + 2] = P[u * 3 + 2]; continue; }
      let x = 0, y = 0, z = 0; for (const v of nb[u]) { x += P[v * 3]; y += P[v * 3 + 1]; z += P[v * 3 + 2]; }
      const m = nb[u].size;
      Q[u * 3] = P[u * 3] + w * (x / m - P[u * 3]); Q[u * 3 + 1] = P[u * 3 + 1] + w * (y / m - P[u * 3 + 1]); Q[u * 3 + 2] = P[u * 3 + 2] + w * (z / m - P[u * 3 + 2]);
    }
    P.set(Q);
  }
  // seamless normals
  const N = new Float32Array(U * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let f = 0; f < idx.length; f += 3) {
    const i0 = id[idx[f]], i1 = id[idx[f + 1]], i2 = id[idx[f + 2]];
    a.fromArray(P, i0 * 3); b.fromArray(P, i1 * 3).sub(a); c.fromArray(P, i2 * 3).sub(a); b.cross(c);
    for (const k of [i0, i1, i2]) { N[k * 3] += b.x; N[k * 3 + 1] += b.y; N[k * 3 + 2] += b.z; }
  }
  const nor = geo.attributes.normal;
  for (let i = 0; i < n; i++) {
    const u = id[i]; pos.setXYZ(i, P[u * 3], P[u * 3 + 1], P[u * 3 + 2]);
    a.fromArray(N, u * 3).normalize(); nor.setXYZ(i, a.x, a.y, a.z);
  }
  pos.needsUpdate = nor.needsUpdate = true;
}
const smoothstep = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Torso cross-section at height y: centre and half-extents from torso vertices. */
function sections(geo, bd) {
  const pos = geo.attributes.position, part = geo.attributes.aPart;
  const rows = [];
  if (!geo.boundingBox) geo.computeBoundingBox();
  const y0 = geo.boundingBox.min.y, y1 = geo.boundingBox.max.y, step = 0.02;
  for (let y = y0; y <= y1 + step; y += step) rows.push({ y, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, n: 0 });
  const row = (y) => rows[THREE.MathUtils.clamp(Math.round((y - y0) / step) || 0, 0, rows.length - 1)];
  const legs = [];
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), r = row(y);
    const torso = part.getX(i) > 0.5 || part.getW(i) > 0.5, leg = part.getZ(i) > 0.5;
    if (!torso && !leg) continue;
    const x = pos.getX(i), z = pos.getZ(i);
    r.x0 = Math.min(r.x0, x); r.x1 = Math.max(r.x1, x); r.z0 = Math.min(r.z0, z); r.z1 = Math.max(r.z1, z); r.n++;
  }
  // empty rows (gaps) copy their neighbour
  let last = null;
  for (const r of rows) { if (r.n) last = r; else if (last) Object.assign(r, { x0: last.x0, x1: last.x1, z0: last.z0, z1: last.z1 }); else { r.x0 = r.x1 = r.z0 = r.z1 = 0; } }
  return {
    rows,
    at(y) { const r = row(y); return { cx: (r.x0 + r.x1) / 2, cz: (r.z0 + r.z1) / 2, rx: (r.x1 - r.x0) / 2, rz: (r.z1 - r.z0) / 2 }; },
  };
}

function prepBody(gltf, lodGltf, gender) {
  const scene = gltf.scene;
  let body = null; const extras = [];
  scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    if (o.geometry.attributes.position.count > 3000) body = o; else extras.push(o);
  });
  const bones = body.skeleton.bones, bd = bindData(body);
  // LOD1 geometry: remap its joint indices onto the LOD0 skeleton by bone name
  let lodSrc = null;
  lodGltf.scene.traverse((o) => { if (o.isSkinnedMesh && !lodSrc) lodSrc = o; });
  let lodGeo = null;
  if (lodSrc) {
    lodGeo = lodSrc.geometry.clone();
    const map = lodSrc.skeleton.bones.map((b) => bones.findIndex((x) => x.name === b.name));
    const si = lodGeo.attributes.skinIndex;
    for (let i = 0; i < si.count; i++) for (let k = 0; k < 4; k++) si.setComponent(i, k, Math.max(0, map[si.getComponent(i, k)]));
  }
  const base = body.geometry;
  base.computeBoundingBox();
  scene.updateMatrixWorld(true);
  addRegions(base, bones, bd); if (lodGeo) addRegions(lodGeo, bones, bd);
  const shapes = {};
  for (const [k, sh] of Object.entries(SHAPES[gender])) {
    const g = reshape(base, bones, bd, sh), l = lodGeo ? reshape(lodGeo, bones, bd, sh) : g;
    shapes[k] = { geo: g, lod: l, sec: sections(g, bd) };
  }
  // head metrics from the face (head-part vertices)
  const hp = base.attributes.position, ap = base.attributes.aPart, hb = new THREE.Box3();
  let nose = null;
  for (let i = 0; i < hp.count; i++) if (ap.getW(i) > 0.5 && hp.getY(i) > bd.pos.Head.y - 0.02) {
    _v.fromBufferAttribute(hp, i); hb.expandByPoint(_v);
    if (!nose || _v.z * bd.fwd > nose.z * bd.fwd) nose = _v.clone();
  }
  const head = { box: hb, nose, top: hb.max.y, cx: (hb.min.x + hb.max.x) / 2, cz: (hb.min.z + hb.max.z) / 2, rx: (hb.max.x - hb.min.x) / 2, rz: (hb.max.z - hb.min.z) / 2 };
  // the skin texture's average colour, to retint it to any skin tone
  const mat = body.material;
  return { gender, scene, body, extras, bones, bd, shapes, head, floorY: base.boundingBox.min.y, material: mat, texAvg: textureAverage(mat.map) };
}

function textureAverage(tex) {
  const fall = new THREE.Color(0.62, 0.36, 0.24);
  try {
    const img = tex && tex.image; if (!img) return fall;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, 64, 64);
    const d = g.getImageData(0, 0, 64, 64).data; let r = 0, gg = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      const R = d[i], G = d[i + 1], B = d[i + 2];
      if (R - B < 25) continue; // skip the grey underwear and seams
      r += R; gg += G; b += B; n++;
    }
    if (!n) return fall;
    return new THREE.Color().setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace);
  } catch (e) { return fall; }
}

// ---------------------------------------------------------------------------------------------
// Animation clips: each clip becomes { full, lo, up } (lower body / upper body tracks).

function split(clip) {
  const lo = [], up = [];
  for (const t of clip.tracks) {
    const bone = t.name.split('.')[0];
    (LOWER.test(bone) ? lo : up).push(t);
  }
  return {
    name: clip.name, duration: clip.duration, full: clip,
    lo: new THREE.AnimationClip(clip.name + ':lo', clip.duration, lo),
    up: new THREE.AnimationClip(clip.name + ':up', clip.duration, up),
  };
}

/** A clip from another, played backwards (e.g. getting up -> falling down). */
function reversed(clip, name) {
  const D = clip.duration;
  const tracks = clip.tracks.map((t) => {
    const n = t.times.length, st = t.getValueSize(), times = new Float32Array(n), vals = new Float32Array(n * st);
    for (let i = 0; i < n; i++) {
      times[i] = D - t.times[n - 1 - i];
      for (let k = 0; k < st; k++) vals[i * st + k] = t.values[(n - 1 - i) * st + k];
    }
    return new t.constructor(t.name, times, vals);
  });
  return new THREE.AnimationClip(name, D, tracks);
}
/** One frame of a clip held as a static pose. */
function frame(clip, time, name) {
  const tracks = clip.tracks.map((t) => {
    const st = t.getValueSize(), out = new Float32Array(st);
    const it = t.createInterpolant(new Float32Array(st)); const r = it.evaluate(time); out.set(r);
    return new t.constructor(t.name, [0], out);
  });
  return new THREE.AnimationClip(name, 1, tracks);
}
/** Base clip with some bones replaced by keyed poses: poses = { bone: [[t, quat]...] }. */
function withPose(base, name, poses, dur = base.duration, trans = null) {
  const tracks = base.tracks.filter((t) => { const [b, p] = t.name.split('.'); return !(poses[b] && p === 'quaternion') && !(trans && b === 'pelvis' && p === 'position'); });
  for (const [b, keys] of Object.entries(poses)) {
    tracks.push(new THREE.QuaternionKeyframeTrack(b + '.quaternion', keys.map((k) => k[0]), keys.flatMap((k) => k[1].toArray())));
  }
  if (trans) tracks.push(trans);
  return new THREE.AnimationClip(name, dur, tracks);
}

/**
 * Pose solver in bind space: dirs = { bone: Vector3 world direction for that bone's axis }.
 * Returns local quaternions for those bones (parents solved first, others keep bind pose).
 */
function solvePose(T, dirs) {
  const { bd, bones } = T, out = {};
  const world = new Map();
  const visit = (b, parentWorld) => {
    const local = b.quaternion.clone(); // bind local rotation
    let w = parentWorld ? parentWorld.clone().multiply(local) : bd.rot[b.name].clone();
    if (!parentWorld) w = bd.rot[b.name].clone();
    if (dirs[b.name]) {
      const child = b.children.find((c) => c.isBone);
      const bindDir = child ? new THREE.Vector3().subVectors(bd.pos[child.name], bd.pos[b.name]).normalize() : new THREE.Vector3(0, 1, 0).applyQuaternion(bd.rot[b.name]);
      // current direction under the posed parent
      const curDir = bindDir.clone().applyQuaternion(bd.rot[b.name].clone().invert()).applyQuaternion(w);
      const r = new THREE.Quaternion().setFromUnitVectors(curDir, dirs[b.name].clone().normalize());
      w = r.multiply(w);
      const l = (parentWorld ? parentWorld.clone().invert() : new THREE.Quaternion()).multiply(w);
      out[b.name] = l;
    }
    world.set(b.name, w);
    for (const c of b.children) if (c.isBone) visit(c, w);
  };
  const root = bones.find((b) => !b.parent || !b.parent.isBone);
  visit(root, null);
  return out;
}

function proceduralClips(T, C) {
  const { bd } = T, F = bd.fwd, L = bd.left;
  const v = (x, y, z) => new THREE.Vector3(x, y, z * F);
  const add = (name, clip) => { C[name] = split(clip); };
  const hold = (q) => [[0, q], [1, q]];
  // hands up / surrender
  {
    const p = solvePose(T, {
      upperarm_l: v(L * 0.55, 0.85, 0.05), lowerarm_l: v(L * 0.05, 1, 0.08),
      upperarm_r: v(-L * 0.55, 0.85, 0.05), lowerarm_r: v(-L * 0.05, 1, 0.08),
    });
    add('hands_up', withPose(C.idle.full, 'hands_up', Object.fromEntries(Object.entries(p).map(([b, q]) => [b, hold(q)]))));
  }
  // rifle: hold the long gun two-handed at the shoulder
  {
    const p = solvePose(T, {
      upperarm_r: v(-L * 0.35, -0.15, 0.55), lowerarm_r: v(L * 0.25, 0.05, 1),
      upperarm_l: v(L * 0.1, -0.25, 1), lowerarm_l: v(-L * 0.12, 0.05, 1),
    });
    const poses = Object.fromEntries(Object.entries(p).map(([b, q]) => [b, hold(q)]));
    add('rifle_aim', withPose(C.idle.full, 'rifle_aim', poses, C.idle.duration));
    const p2 = solvePose(T, {
      upperarm_r: v(-L * 0.35, -0.05, 0.5), lowerarm_r: v(L * 0.25, 0.2, 1),
      upperarm_l: v(L * 0.1, -0.12, 1), lowerarm_l: v(-L * 0.12, 0.2, 1),
    });
    const rec = {}; for (const b of Object.keys(p)) rec[b] = [[0, p[b]], [0.06, p2[b]], [0.3, p[b]]];
    add('rifle_shoot', withPose(C.idle.full, 'rifle_shoot', rec, 0.3));
    const p3 = solvePose(T, { upperarm_r: v(-L * 0.25, -0.75, 0.3), lowerarm_r: v(L * 0.6, 0.1, 0.8), upperarm_l: v(L * 0.15, -0.8, 0.4), lowerarm_l: v(-L * 0.3, 0.5, 0.8) });
    add('rifle_idle', withPose(C.idle.full, 'rifle_idle', Object.fromEntries(Object.entries(p3).map(([b, q]) => [b, hold(q)]))));
  }
  // kick: right leg snaps forward
  {
    const a = solvePose(T, { thigh_r: v(0, -1, 0.05), calf_r: v(0, -1, 0) });
    const b = solvePose(T, { thigh_r: v(0, -0.35, 1), calf_r: v(0, -0.6, -0.35) });
    const c = solvePose(T, { thigh_r: v(0, 0.15, 1), calf_r: v(0, 0.2, 1) });
    const keys = {}; for (const k of Object.keys(a)) keys[k] = [[0, a[k]], [0.16, b[k]], [0.3, c[k]], [0.45, c[k]], [0.75, a[k]]];
    add('kick', withPose(C.punch_cross.full, 'kick', keys, 0.8));
  }
  // sit on the ground, cross-legged: from the chair sit, pelvis lowered, legs crossed
  {
    const s = C.sit_idle.full, pt = s.tracks.find((t) => t.name === 'pelvis.position');
    let trans = null;
    if (pt) {
      // pelvis is a child of the root bone; lower it along world up expressed in root space
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(bd.rot.root.clone().invert());
      const vals = pt.values.slice(); const drop = Math.max(0, bd.pos.pelvis.y - 0.16) - 0.38;
      for (let i = 0; i < vals.length; i += 3) { vals[i] -= up.x * drop; vals[i + 1] -= up.y * drop; vals[i + 2] -= up.z * drop; }
      trans = new THREE.VectorKeyframeTrack('pelvis.position', pt.times, vals);
    }
    const p = solvePose(T, {
      thigh_l: v(L * 0.75, -0.1, 0.65), calf_l: v(-L * 0.85, -0.05, 0.3),
      thigh_r: v(-L * 0.75, -0.1, 0.65), calf_r: v(L * 0.85, -0.05, 0.3),
    });
    add('sit_ground', withPose(s, 'sit_ground', Object.fromEntries(Object.entries(p).map(([b, q]) => [b, hold(q)])), s.duration, trans));
  }
  // deaths: Death01, getting-up played backwards, and a knock-back that ends lying down
  add('death_b', reversed(C.lay_to_idle.full, 'death_b'));
  add('lie', frame(C.death.full, C.death.duration, 'lie'));
  add('lie_b', frame(C.lay_to_idle.full, 0, 'lie_b'));
  add('carry_idle', frame(C.walk_carry.full, 0.1, 'carry_idle'));
}

/**
 * The animation rig stands like a body-builder (arms held off the lats, wide feet). Rotate the
 * upper arms and thighs a few degrees toward the body in every clip so people stand naturally.
 */
const ADDUCT = { upperarm_l: 9, upperarm_r: 9, thigh_l: 3.5, thigh_r: 3.5 };
function adduct(tracks, T) {
  const { bd } = T, F = bd.fwd;
  const offs = {};
  for (const [name, deg] of Object.entries(ADDUCT)) {
    const bone = T.bones.find((b) => b.name === name); if (!bone || !bone.parent) continue;
    const side = Math.sign(bd.pos[name].x) || 1;
    // the world rotation about the forward axis that swings a hanging limb toward the body
    let qW = null;
    for (const sg of [1, -1]) {
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, F), sg * THREE.MathUtils.degToRad(deg));
      if (new THREE.Vector3(side * 0.3, -1, 0).applyQuaternion(q).x * side < 0.3 * side * side) { qW = q; break; }
    }
    const Pw = bd.rot[bone.parent.name];
    offs[name + '.quaternion'] = Pw.clone().invert().multiply(qW).multiply(Pw);
  }
  return tracks.map((t) => {
    const o = offs[t.name]; if (!o) return t;
    const v = t.values.slice(), q = new THREE.Quaternion();
    for (let i = 0; i < v.length; i += 4) { q.fromArray(v, i); q.premultiply(o); q.toArray(v, i); }
    return new THREE.QuaternionKeyframeTrack(t.name, t.times, v);
  });
}

/**
 * Clips for one body. The animation rig's pelvis sits at a different height from our bodies,
 * so the pelvis translation track is rescaled to this body's rest pelvis (else knees bend).
 */
export function prepClips(gltf, T) {
  const C = {};
  let animPelvis = null;
  gltf.scene.traverse((o) => { if (o.name === 'pelvis' && !animPelvis) animPelvis = o.position.clone(); });
  const bodyPelvis = T.bones.find((b) => b.name === 'pelvis').position;
  const k = animPelvis && animPelvis.length() > 0 ? bodyPelvis.length() / animPelvis.length() : 1;
  for (const src of gltf.animations) {
    // the glTF loader keeps node names; drop the root bone's own tracks (in-place clips)
    const tracks = src.tracks.filter((t) => !/^root\./.test(t.name)).map((t) => {
      if (t.name !== 'pelvis.position' || k === 1) return t;
      return new THREE.VectorKeyframeTrack(t.name, t.times, t.values.map((v) => v * k));
    });
    C[src.name] = split(new THREE.AnimationClip(src.name, src.duration, adduct(tracks, T)));
  }
  try { proceduralClips(T, C); } catch (e) { console.error('[chars] procedural clips', e); }
  return C;
}

export function prepare({ male, female, maleLod, femaleLod, hair, anims, meta }) {
  LIB.bodies.male = prepBody(male, maleLod, 'male');
  LIB.bodies.female = prepBody(female, femaleLod, 'female');
  hair.scene.traverse((o) => { if (o.isMesh) LIB.hair[o.name] = o; });
  LIB.bodies.male.clips = prepClips(anims, LIB.bodies.male);
  LIB.bodies.female.clips = prepClips(anims, LIB.bodies.female);
  LIB.clips = LIB.bodies.male.clips;
  LIB.speeds = Object.assign({ walk: 0.975, jog: 5.36, sprint: 8.25, walk_carry: 0.65, crouch_walk: 0.75, walk_formal: 0.975 }, (meta && meta.speeds) || {});
  LIB.ready = true;
}
