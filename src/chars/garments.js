// Garments made in code, in the bind space of a base body (metres, y up, T-pose):
//  - skinned cloth (skirts, kurta tails, dhoti, lungi, sari with pallu, shawls), bound to the
//    character's own skeleton so they follow the hips, legs and shoulders;
//  - rigid head pieces (turbans, caps, topis, hats, glasses, moustaches, buns) merged into one
//    vertex-coloured mesh per look and parented to the Head bone;
//  - hand props (lathi, revolver, rifle, Tommy gun, knife, bottle, bomb).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const _c = new THREE.Color();
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Named heights on a body (bind space). */
export function heights(T) {
  const P = T.bd.pos;
  return {
    floor: T.floorY + 0.02, ankle: P.foot_l.y + 0.02, midcalf: (P.foot_l.y + P.calf_l.y) / 2, knee: P.calf_l.y - 0.02,
    thigh: (P.calf_l.y + P.thigh_l.y) / 2, crotch: P.thigh_l.y - 0.1, hip: P.thigh_l.y, waist: P.pelvis.y + 0.1,
    navel: P.spine_01.y + 0.03, chest: P.spine_03.y, shoulder: P.upperarm_l.y, neck: P.neck_01.y,
  };
}

// ---- Skinned cloth ----------------------------------------------------------------------
class Cloth {
  constructor() { this.pos = []; this.uv = []; this.kind = []; this.si = []; this.sw = []; this.idx = []; }
  vert(p, uv, kind, w) {
    // w: [[boneIndex, weight], ...] up to 4
    const ws = w.filter((x) => x[1] > 0.001).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const tot = ws.reduce((a, x) => a + x[1], 0) || 1;
    this.pos.push(p.x, p.y, p.z); this.uv.push(uv[0], uv[1]); this.kind.push(kind);
    for (let k = 0; k < 4; k++) { this.si.push(ws[k] ? ws[k][0] : 0); this.sw.push(ws[k] ? ws[k][1] / tot : 0); }
    return this.pos.length / 3 - 1;
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('aUv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('aKind', new THREE.Float32BufferAttribute(this.kind, 1));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4));
    g.setIndex(this.idx); g.computeVertexNormals();
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.3);
    return g;
  }
}

/**
 * A tube hanging from `top` to `hem` around the hips and legs: skirts, kurta tails, dhotis,
 * lungis, sari skirts, coat tails. Upper rings follow the pelvis, lower rings blend toward
 * the thigh on their side so the cloth swings with the legs.
 */
function tube(cl, T, S, o) {
  const I = T.bd.index, F = T.bd.fwd, L = T.bd.left, H = heights(T);
  const y0 = typeof o.top === 'number' ? o.top : H[o.top], y1 = typeof o.hem === 'number' ? o.hem : H[o.hem];
  const R = 12, M = 28, rows = [], lay = (o.layer || 0) * 0.02;
  let rx = 0, rz = 0;
  for (let i = 0; i <= R; i++) {
    const f = i / R, y = y0 + (y1 - y0) * f, s = S.sec.at(y);
    rx = Math.max(rx * 0.995, s.rx + (o.ease || 0.03) + lay); rz = Math.max(rz * 0.995, s.rz + (o.ease || 0.03) + 0.01 + lay);
    const fl = (o.flare || 0) * Math.pow(f, 1.3);
    rows.push({ y, f, cx: s.cx, cz: s.cz, rx: rx + fl, rz: rz + fl * (o.flareZ || 1) });
  }
  const base = cl.pos.length / 3;
  for (const r of rows) {
    for (let j = 0; j <= M; j++) {
      const a = (j / M) * Math.PI * 2; // a = 0 at the front
      const sx = Math.sin(a), cz = Math.cos(a);
      let x = r.cx + sx * r.rx, z = r.cz + cz * r.rz * F;
      // front pleats / dhoti fall: push the centre front out a little
      if (o.front) z += F * o.front * Math.max(0, cz) ** 6 * r.f;
      const p = new THREE.Vector3(x, r.y, z);
      const legW = smooth(0.0, 0.55, r.f) * (o.legFollow === undefined ? 0.95 : o.legFollow);
      const side = smooth(-0.3, 0.3, sx * L); // 1 = left side
      const w = [[I.pelvis, 1 - legW], [I.thigh_l, legW * side], [I.thigh_r, legW * (1 - side)]];
      if (r.f < 0.15 && I.spine_01 !== undefined) { w[0][1] *= 0.6; w.push([I.spine_01, (1 - legW) * 0.4]); }
      cl.vert(p, [j / M, r.f], 0, w);
    }
  }
  for (let i = 0; i < R; i++) for (let j = 0; j < M; j++) {
    const a = base + i * (M + 1) + j, b = a + M + 1;
    cl.idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
}

/** A ribbon of cloth along a path over the body (sari pallu, shawl, gamchha, sash). */
function ribbon(cl, T, S, pts, width, kind = 1, layer = 0) {
  const I = T.bd.index, H = heights(T);
  const curve = new THREE.CatmullRomCurve3(pts);
  const N = 36, base = cl.pos.length / 3;
  const tan = new THREE.Vector3(), n = new THREE.Vector3(), side = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = curve.getPointAt(u); curve.getTangentAt(u, tan);
    const s = S.sec.at(Math.min(p.y, H.shoulder - 0.05));
    n.set(p.x - s.cx, p.y > H.shoulder - 0.06 ? (p.y - (H.shoulder - 0.12)) * 3 : 0, p.z - s.cz).normalize();
    side.crossVectors(tan, n).normalize();
    const w = Array.isArray(width) ? width[0] + (width[1] - width[0]) * u : width;
    // which bones carry this point
    const y = p.y, wt = [];
    const sideL = p.x * T.bd.left > 0.09, sideR = p.x * T.bd.left < -0.09;
    if (y > H.shoulder - 0.08) { wt.push([I.spine_03, 0.5]); if (sideL) wt.push([I.clavicle_l, 0.5]); else if (sideR) wt.push([I.clavicle_r, 0.5]); else wt.push([I.neck_01, 0.2]); }
    else if (y > H.chest - 0.05) wt.push([I.spine_03, 0.8], [I.spine_02, 0.2]);
    else if (y > H.navel) wt.push([I.spine_02, 0.6], [I.spine_01, 0.4]);
    else if (y > H.hip) wt.push([I.spine_01, 0.5], [I.pelvis, 0.5]);
    else wt.push([I.pelvis, 0.6], [p.x * T.bd.left > 0 ? I.thigh_l : I.thigh_r, 0.4]);
    for (let k = 0; k <= 4; k++) {
      const v = k / 4, q = p.clone().addScaledVector(side, (v - 0.5) * w);
      // drape: the edges fall slightly away from the body
      q.addScaledVector(n, 0.02 + layer * 0.015 + Math.abs(v - 0.5) * 0.025);
      cl.vert(q, [v, u], kind, wt);
    }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) {
    const a = base + i * 5 + k, b = a + 5;
    cl.idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
}

/** Point on the torso surface at height y, angle a (0 front, +pi/2 toward the character's left). */
function surf(T, S, y, a, out = 0.03) {
  const s = S.sec.at(y), F = T.bd.fwd, L = T.bd.left;
  return new THREE.Vector3(s.cx + Math.sin(a) * L * (s.rx + out), y, s.cz + Math.cos(a) * F * (s.rz + out));
}

/** Builds the skinned cloth geometry for a list of garment specs (see looks.js). */
export function clothGeometry(T, S, specs) {
  const cl = new Cloth(), H = heights(T), P = T.bd.pos, L = T.bd.left, F = T.bd.fwd;
  for (const g of specs) {
    if (g.type === 'tube') tube(cl, T, S, g);
    else if (g.type === 'pallu') { // nivi drape: right hip, across the chest, over the left shoulder, down the back
      const sh = P.clavicle_l.clone().lerp(P.upperarm_l, 0.55);
      const pts = [
        surf(T, S, H.hip + 0.02, -1.1, 0.045), surf(T, S, H.navel + 0.02, -0.5, 0.04), surf(T, S, H.chest - 0.02, 0.25, 0.045),
        surf(T, S, H.shoulder - 0.04, 0.85, 0.045), new THREE.Vector3(sh.x, H.shoulder + 0.07, sh.z),
        surf(T, S, H.shoulder - 0.08, 2.4, 0.05), surf(T, S, H.chest - 0.1, 2.7, 0.06), surf(T, S, g.long ? H.thigh : H.hip, 2.9, 0.08),
      ];
      ribbon(cl, T, S, pts, g.width || [0.2, 0.36], 1, g.layer || 0);
    } else if (g.type === 'shawl') { // over both shoulders, ends hanging in front
      const shl = P.clavicle_l.clone().lerp(P.upperarm_l, 0.4), shr = P.clavicle_r.clone().lerp(P.upperarm_r, 0.4);
      const len = typeof g.len === 'string' ? H[g.len] : g.len === undefined ? H.navel : g.len;
      const pts = [
        surf(T, S, len, 0.45, 0.05), surf(T, S, H.chest, 0.55, 0.05), new THREE.Vector3(shl.x, H.shoulder + 0.06, shl.z),
        surf(T, S, H.shoulder - 0.08, Math.PI * 0.85, 0.05), surf(T, S, H.shoulder - 0.12, Math.PI, 0.055), surf(T, S, H.shoulder - 0.08, -Math.PI * 0.85, 0.05),
        new THREE.Vector3(shr.x, H.shoulder + 0.06, shr.z), surf(T, S, H.chest, -0.55, 0.05), surf(T, S, len, -0.45, 0.05),
      ];
      ribbon(cl, T, S, pts, g.width || 0.2, 1, g.layer || 0);
    } else if (g.type === 'gamchha') { // a towel over one shoulder
      const sh = P.clavicle_r.clone().lerp(P.upperarm_r, 0.5);
      ribbon(cl, T, S, [surf(T, S, H.chest - 0.12, -0.5, 0.05), new THREE.Vector3(sh.x, H.shoulder + 0.06, sh.z), surf(T, S, H.chest - 0.14, -2.6, 0.05)], 0.13, 1, g.layer || 0);
    } else if (g.type === 'sash') { // cummerbund / kamarband
      tube(cl, T, S, { top: H.waist + 0.03, hem: H.hip - 0.02, ease: 0.03, legFollow: 0 });
    }
  }
  return cl.geometry();
}

// ---- Rigid head pieces --------------------------------------------------------------------
function colorize(g, col, shade) {
  const n = g.attributes.position.count, a = new Float32Array(n * 3); _c.set(col);
  const p = g.attributes.position;
  for (let i = 0; i < n; i++) {
    const k = shade ? shade(p.getX(i), p.getY(i), p.getZ(i)) : 1;
    a[i * 3] = _c.r * k; a[i * 3 + 1] = _c.g * k; a[i * 3 + 2] = _c.b * k;
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (g.index) g = g.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
  return g;
}
function lathe(profile, seg = 28) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y)), seg);
}
/** Head metrics in bind space. */
function headM(T) {
  const h = T.head, n = h.nose, F = T.bd.fwd;
  const brow = n.y + 0.05;
  // the skull: centred slightly behind the face box centre
  return { cx: h.cx, cz: h.cz - F * 0.005, rx: h.rx * 0.98, rz: h.rz * 0.95, brow, top: h.top, nose: n, F, L: T.bd.left };
}
/** Place a y-up piece on the head: scale x/z to the skull, move to brow height. */
// Pieces are modelled with the face toward +z; onHead turns them to the body's front.
function onHead(g, M, { y = M.brow, sx = 1, sy = 1, sz = 1, tilt = 0, dz = 0 } = {}) {
  g.scale(M.rx * sx, sy, M.rz * sz);
  if (tilt) g.rotateX(tilt);
  if (M.F < 0) g.rotateY(Math.PI);
  g.translate(M.cx, y, M.cz + dz * M.F);
  return g;
}

const HEAD = {
  turban(M, o) { // Bengali / police pagri: wound cloth with a rounded crown
    const h = (o.h || 0.15), b = o.bulge || 1.18;
    const g = lathe([[1.0, -0.01], [b, 0.02], [b + 0.04, h * 0.35], [b, h * 0.7], [b * 0.8, h * 0.92], [0.4, h], [0, h + 0.005]]);
    const parts = [colorize(onHead(g, M, { tilt: -0.12 }), o.color, (x, y) => 0.86 + 0.14 * Math.abs(Math.sin((y - M.brow) * 95 + x * 30)))];
    if (o.band) parts.push(colorize(onHead(lathe([[b + 0.03, 0], [b + 0.07, 0.015], [b + 0.07, 0.04], [b + 0.03, 0.05]]), M, { tilt: -0.12 }), o.band));
    if (o.fan) { // turra: a starched fan on top
      const f = new THREE.CircleGeometry(0.075, 12, 0, Math.PI); f.rotateY(Math.PI / 2); f.translate(M.cx - M.L * 0.03, M.brow + h + 0.01, M.cz - M.F * 0.02);
      parts.push(colorize(f, o.fan));
    }
    if (o.tail) { // a loose end falling down the back
      const t = new THREE.BoxGeometry(0.07, 0.22, 0.012); t.translate(M.cx + M.L * 0.04, M.brow - 0.08, M.cz - M.F * (M.rz * b + 0.02));
      parts.push(colorize(t, o.color, () => 0.9));
    }
    return parts;
  },
  pagri(M, o) { // Marwari pagri: big, bright, rounded, with a peak
    const g = lathe([[1.0, -0.01], [1.3, 0.03], [1.42, 0.08], [1.4, 0.13], [1.2, 0.17], [0.7, 0.2], [0, 0.205]]);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i); pos.setY(i, y + Math.max(0, z) * 0.05 * (y / 0.2)); }
    g.computeVertexNormals();
    const c2 = o.color2 || o.color;
    const parts = [colorize(onHead(g, M, { tilt: -0.15, sz: 1.08 }), o.color, (x, y, z) => (Math.sin((y - M.brow) * 70 + (x + z) * 40) > 0.4 ? 0.8 : 1))];
    if (o.color2) parts.push(colorize(onHead(lathe([[1.3, 0.035], [1.44, 0.07], [1.44, 0.09], [1.3, 0.11]]), M, { tilt: -0.15, sz: 1.08 }), c2));
    return parts;
  },
  dastaar(M, o) { // Sikh turban: tall, layered, peaked at the front
    const g = lathe([[1.0, -0.02], [1.2, 0.02], [1.24, 0.08], [1.18, 0.15], [0.95, 0.2], [0.5, 0.215], [0, 0.22]]);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i);
      // the front rises into a ridge, the back sits lower
      const fr = z; // lathe front is +z before placement
      pos.setY(i, y + Math.max(0, fr) * 0.06 * (1 - Math.abs(x) * 0.8) * Math.min(1, y / 0.1) - Math.max(0, -fr) * 0.02);
    }
    g.computeVertexNormals();
    return [colorize(onHead(g, M, { tilt: -0.08, sz: 1.06 }), o.color, (x, y, z) => 0.82 + 0.18 * Math.abs(Math.sin((y - M.brow) * 80 - Math.abs(x - M.cx) * 25)))];
  },
  gandhi(M, o) { // boat-shaped khadi cap
    const g = new THREE.BoxGeometry(2, 1, 2.15, 4, 2, 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const top = y > 0;
      p.setXYZ(i, x * (top ? 0.25 : 1), top ? 0.075 + 0.012 * (1 - Math.abs(z)) : 0, z);
    }
    g.computeVertexNormals();
    return [colorize(onHead(g, M, { y: M.top - 0.05, sx: 0.98, sz: 1.0, tilt: -0.1 }), o.color || '#f4f1e6', (x, y) => (y > M.top - 0.0 ? 0.95 : 1))];
  },
  fez(M, o) { // Rumi topi
    const g = lathe([[1.0, 0], [0.95, 0.07], [0.82, 0.13], [0, 0.135]]);
    const parts = [colorize(onHead(g, M, { y: M.top - 0.075 }), o.color || '#8c1c22')];
    const t = new THREE.CylinderGeometry(0.004, 0.018, 0.07, 6); t.translate(M.cx - M.L * 0.03, M.top + 0.03, M.cz - M.F * 0.04);
    parts.push(colorize(t, '#111'));
    return parts;
  },
  skullcap(M, o) {
    return [colorize(onHead(lathe([[1.03, 0], [1.0, 0.03], [0.8, 0.065], [0, 0.075]]), M, { y: M.top - 0.06 }), o.color || '#f4f1e6')];
  },
  sola(M, o) { // sola topi / pith helmet
    const c = o.color || '#e6dcc0';
    const dome = lathe([[1.08, 0], [1.1, 0.04], [1.02, 0.1], [0.75, 0.16], [0.35, 0.185], [0, 0.19]]);
    const brim = lathe([[1.05, 0.0], [1.5, -0.035], [1.75, -0.065], [1.78, -0.07]]);
    const parts = [colorize(onHead(dome, M, { y: M.brow + 0.005, sz: 1.1 }), c), colorize(onHead(brim, M, { y: M.brow + 0.01, sz: 1.22 }), c, () => 0.93)];
    parts.push(colorize(onHead(lathe([[1.09, 0.0], [1.1, 0.03]]), M, { y: M.brow + 0.012, sz: 1.1 }), o.band || '#6f6650'));
    const k = new THREE.SphereGeometry(0.012, 6, 4); k.translate(M.cx, M.brow + 0.2, M.cz); parts.push(colorize(k, c));
    return parts;
  },
  fedora(M, o) {
    const c = o.color || '#4a4036';
    const crown = lathe([[1.06, 0], [1.05, 0.1], [0.95, 0.125], [0.55, 0.13], [0, 0.115]]);
    const brim = lathe([[1.04, 0.0], [1.45, 0.004], [1.62, 0.02]]);
    return [colorize(onHead(crown, M, { y: M.brow + 0.01, sz: 1.08 }), c), colorize(onHead(brim, M, { y: M.brow + 0.012, sz: 1.12 }), c, () => 0.9),
      colorize(onHead(lathe([[1.065, 0.0], [1.06, 0.03]]), M, { y: M.brow + 0.014, sz: 1.08 }), o.band || '#1c1814')];
  },
  peaked(M, o) { // officer's peaked cap
    const c = o.color || '#8a7f55';
    const crown = lathe([[1.04, 0], [1.06, 0.045], [1.3, 0.085], [1.28, 0.095], [0, 0.1]]);
    const visor = new THREE.CircleGeometry(1, 16, -Math.PI * 0.32, Math.PI * 0.64); visor.rotateX(-Math.PI / 2); visor.rotateY(-Math.PI / 2);
    const parts = [colorize(onHead(crown, M, { y: M.brow, sz: 1.05 }), c), colorize(onHead(lathe([[1.045, 0.0], [1.05, 0.035]]), M, { y: M.brow + 0.004, sz: 1.05 }), o.band || '#2a2418')];
    const v = onHead(visor, M, { y: M.brow + 0.004, sx: 0.95, sz: 1.3, tilt: 0.3 });
    parts.push(colorize(v, o.visor || '#1a1410'));
    return parts;
  },
  flatcap(M, o) {
    const g = lathe([[1.08, 0], [1.1, 0.03], [0.9, 0.07], [0, 0.08]]);
    const v = new THREE.CircleGeometry(1, 12, -Math.PI * 0.3, Math.PI * 0.6); v.rotateX(-Math.PI / 2); v.rotateY(-Math.PI / 2);
    return [colorize(onHead(g, M, { y: M.brow + 0.02, sz: 1.15, tilt: -0.12, dz: 0.01 }), o.color || '#4a4a44', (x, y) => 0.9 + 0.1 * Math.sin(y * 200)), colorize(onHead(v, M, { y: M.brow + 0.015, sz: 1.25, tilt: 0.2 }), o.color || '#4a4a44', () => 0.85)];
  },
  sailor(M, o) {
    const g = lathe([[1.03, 0], [1.08, 0.04], [1.25, 0.06], [1.25, 0.075], [0, 0.08]]);
    return [colorize(onHead(g, M, { y: M.brow + 0.02 }), o.color || '#f4f4f0'), colorize(onHead(lathe([[1.04, 0], [1.07, 0.035]]), M, { y: M.brow + 0.02 }), o.band || '#1c2440')];
  },
  cloche(M, o) {
    const g = lathe([[1.4, -0.03], [1.12, 0.0], [1.1, 0.06], [0.9, 0.13], [0.4, 0.16], [0, 0.165]]);
    const parts = [colorize(onHead(g, M, { y: M.brow + 0.0, sz: 1.06 }), o.color || '#e8dcc8')];
    parts.push(colorize(onHead(lathe([[1.11, 0.0], [1.1, 0.03]]), M, { y: M.brow + 0.005, sz: 1.06 }), o.band || '#7a2f3a'));
    return parts;
  },
  sunhat(M, o) {
    const g = lathe([[1.04, 0], [1.03, 0.09], [0.6, 0.12], [0, 0.12]]);
    const b = lathe([[1.0, 0], [1.9, -0.03], [2.3, -0.07]]);
    return [colorize(onHead(g, M, { y: M.brow + 0.02, sz: 1.06 }), o.color || '#efe6cf'), colorize(onHead(b, M, { y: M.brow + 0.025, sz: 1.1 }), o.color || '#efe6cf', () => 0.92),
      colorize(onHead(lathe([[1.05, 0.0], [1.04, 0.03]]), M, { y: M.brow + 0.025, sz: 1.06 }), o.band || '#b03a5a')];
  },
  headcloth(M, o) { // coolie's head pad (bira) and folded gamchha
    const g = new THREE.TorusGeometry(0.75, 0.22, 8, 20); g.rotateX(Math.PI / 2);
    const top = lathe([[0.9, 0], [0.8, 0.03], [0, 0.04]]);
    return [colorize(onHead(g, M, { y: M.top - 0.025, sy: M.rx * 0.6 }), o.color || '#b3261e', (x, y, z) => (Math.sin(x * 120) * Math.sin(z * 120) > 0 ? 1 : 0.75)), colorize(onHead(top, M, { y: M.top - 0.0 }), o.color || '#b3261e', () => 0.9)];
  },
  ghunghat(M, o) { // the end of the sari drawn over the head
    const g = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.62);
    const p = g.attributes.position, keep = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      // open the face: pull the front rim back; let the back fall to the shoulders
      const front = z; let ny = y, nz = z;
      if (front > 0.35 && y < 0.55) nz = 0.35 + (z - 0.35) * 0.3;
      if (front < 0 && y < 0.3) ny = y - (0.3 - y) * 1.6 * (-front);
      p.setXYZ(i, x * 1.12, ny, nz * 1.12);
    }
    g.computeVertexNormals();
    const head = onHead(g, M, { y: M.brow - 0.045, sx: 1.04, sy: (M.top - M.brow + 0.06), sz: 1.06 });
    return [colorize(head, o.color, (x, y, z) => (y < M.brow - 0.1 && o.border ? 0.8 : 1))];
  },
  bun(M, o) {
    const g = new THREE.SphereGeometry(0.05, 10, 8); g.scale(1, 0.85, 0.8);
    g.translate(M.cx, M.brow - 0.04, M.cz - M.F * (M.rz + 0.015));
    const parts = [colorize(g, o.color || '#15110e', (x, y) => 0.85 + 0.15 * Math.sin(y * 300))];
    if (o.flowers) { const f = new THREE.TorusGeometry(0.045, 0.01, 5, 14); f.translate(M.cx, M.brow - 0.04, M.cz - M.F * (M.rz + 0.012)); parts.push(colorize(f, '#f6f2e6')); }
    return parts;
  },
  glasses(M, o) {
    const parts = [], z = M.nose.z - M.F * 0.03, y = M.nose.y + 0.036;
    for (const s of [-1, 1]) {
      const r = new THREE.TorusGeometry(0.017, 0.0022, 4, 14); r.translate(M.cx + s * 0.032, y, z);
      parts.push(colorize(r, o.color || '#2a2016'));
    }
    const b = new THREE.BoxGeometry(0.03, 0.003, 0.003); b.translate(M.cx, y + 0.004, z); parts.push(colorize(b, o.color || '#2a2016'));
    for (const s of [-1, 1]) { const a = new THREE.BoxGeometry(0.003, 0.003, M.rz * 1.4); a.translate(M.cx + s * 0.05, y + 0.004, z - M.F * M.rz * 0.7); parts.push(colorize(a, o.color || '#2a2016')); }
    return parts;
  },
  tache(M, o) { // moustache: a tapered tube under the nose
    const n = M.nose, F = M.F, y = n.y - 0.03, z = n.z - F * 0.022, st = o.style || 'thick', c = o.color || '#17110d';
    const ends = { thin: [0.024, -0.007, 0.0028], thick: [0.03, -0.01, 0.0045], handlebar: [0.046, 0.01, 0.0042], walrus: [0.034, -0.022, 0.0058] }[st] || [0.03, -0.01, 0.0045];
    const parts = [];
    for (const s of [-1, 1]) {
      const pts = [new THREE.Vector3(M.cx + s * 0.002, y, z), new THREE.Vector3(M.cx + s * ends[0] * 0.55, y - 0.004, z - F * 0.006), new THREE.Vector3(M.cx + s * ends[0], y + ends[1], z - F * 0.018)];
      if (st === 'handlebar') pts.push(new THREE.Vector3(M.cx + s * (ends[0] + 0.006), y + ends[1] + 0.012, z - F * 0.024));
      const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, ends[2], 5, false);
      // taper to the ends
      const p = t.attributes.position, cnt = p.count;
      parts.push(colorize(t, c));
    }
    return parts;
  },
  bindi(M, o) {
    const g = new THREE.CircleGeometry(0.0065, 10); if (M.F < 0) g.rotateY(Math.PI);
    g.translate(M.cx, M.nose.y + 0.048, M.nose.z - M.F * 0.01 + M.F * 0.0);
    return [colorize(g, o.color || '#b3121e')];
  },
  sindoor(M, o) {
    const g = new THREE.BoxGeometry(0.006, 0.002, 0.07); g.translate(M.cx, M.top + 0.003, M.cz + M.F * 0.04);
    return [colorize(g, '#c01818')];
  },
};

/** Merged head-piece geometry in Head-bone space, or null. */
export function headGeometry(T, items) {
  const M = headM(T), parts = [];
  for (const it of items) { const f = HEAD[it.type]; if (f) parts.push(...f(M, it)); }
  if (!parts.length) return null;
  const g = mergeGeometries(parts.map((p) => { if (!p.attributes.normal) p.computeVertexNormals(); return p; }));
  g.applyMatrix4(boneSpace(T, 'Head'));
  g.computeBoundingSphere();
  return g;
}
/** Matrix from bind space to a bone's local space. */
export function boneSpace(T, name) { return T.bd.inv[name].clone(); }

// ---- Hand props ---------------------------------------------------------------------------
/**
 * The right hand's frame in its bone space: `along` the fingers, `thumb` toward the thumb,
 * `palm` out of the palm. Props are built in (along, thumb, palm) coordinates.
 */
export function handFrame(T, side = 'r') {
  const P = T.bd.pos, inv = new THREE.Quaternion().copy(T.bd.rot['hand_' + side]).invert();
  const along = new THREE.Vector3().subVectors(P['middle_01_' + side], P['hand_' + side]).applyQuaternion(inv).normalize();
  const th = new THREE.Vector3().subVectors(P['thumb_02_' + side], P['hand_' + side]).applyQuaternion(inv);
  const thumb = th.addScaledVector(along, -th.dot(along)).normalize();
  const palm = new THREE.Vector3().crossVectors(along, thumb).normalize();
  // the palm faces away from the back of the hand: check against the finger curl direction
  const tip = new THREE.Vector3().subVectors(P['middle_03_' + side], P['middle_01_' + side]).applyQuaternion(inv);
  if (tip.dot(palm) < 0 && Math.abs(tip.dot(palm)) > 0.05) palm.negate();
  const len = P['middle_01_' + side].distanceTo(P['hand_' + side]);
  return { along, thumb, palm, len };
}
const PROP_COL = { wood: '#7a5a34', dark: '#1d1d20', steel: '#5a5c60', bamboo: '#b89a5a', glass: '#3f6a3a', jute: '#6a5a3a', brass: '#a08040' };
function box(a, t, p, sa, st, sp, col) { // centre (along, thumb, palm), size
  const g = new THREE.BoxGeometry(1, 1, 1); g.scale(sa, st, sp); g.translate(a, t, p); return colorize(g, col);
}
function rod(a0, a1, r, col, axis = 'thumb', off = [0, 0, 0]) {
  const L = Math.abs(a1 - a0), g = new THREE.CylinderGeometry(r, r, L, 8);
  // cylinder is along y: map y -> chosen axis
  if (axis === 'along') g.rotateZ(-Math.PI / 2);
  else if (axis === 'palm') g.rotateX(Math.PI / 2);
  const mid = (a0 + a1) / 2;
  const t = axis === 'along' ? [mid, 0, 0] : axis === 'thumb' ? [0, mid, 0] : [0, 0, mid];
  g.translate(t[0] + off[0], t[1] + off[1], t[2] + off[2]);
  return colorize(g, col);
}
// Prop parts in (x = along the fingers, y = toward the thumb, z = out of the palm), metres.
/** A rod through the fist, tilted from the thumb axis toward the fingers' axis by `tilt` radians. */
function stick(a0, a1, r, col, tilt) {
  const g = rod(a0, a1, r, col, 'thumb');
  g.rotateZ(-tilt); // thumb (y) toward along (x)
  g.translate(0.07, 0, 0.03);
  return g;
}
const PROPS = {
  lathi: () => [stick(-0.35, 1.2, 0.016, PROP_COL.bamboo, 0.9)],
  stick: () => [stick(-0.1, 0.55, 0.009, PROP_COL.wood, 1.0)],
  knife: () => [rod(-0.05, 0.06, 0.012, PROP_COL.wood, 'thumb', [0.06, 0, 0.03]), box(0.06, 0.15, 0.03, 0.006, 0.17, 0.025, '#c8c8cc')],
  bat: () => [rod(-0.12, 0.2, 0.016, PROP_COL.bamboo, 'thumb', [0.06, 0, 0.03]), box(0.06, 0.55, 0.03, 0.03, 0.62, 0.1, '#d8c08a')],
  // guns: the grip runs through the fist (thumb axis), the barrel points along the hand
  revolver: () => [box(0.06, -0.01, 0.025, 0.035, 0.1, 0.03, PROP_COL.wood), box(0.07, 0.055, 0.025, 0.06, 0.045, 0.035, PROP_COL.dark), box(0.15, 0.065, 0.025, 0.14, 0.022, 0.022, PROP_COL.dark)],
  rifle: () => [box(0.2, 0.05, 0.025, 0.75, 0.05, 0.045, PROP_COL.wood), box(0.62, 0.062, 0.025, 0.5, 0.022, 0.022, PROP_COL.dark), box(-0.28, 0.0, 0.025, 0.32, 0.12, 0.045, PROP_COL.wood), box(0.06, -0.01, 0.025, 0.04, 0.08, 0.03, PROP_COL.wood)],
  tommy: () => [box(0.15, 0.05, 0.025, 0.4, 0.06, 0.05, PROP_COL.dark), box(0.42, 0.06, 0.025, 0.22, 0.03, 0.03, PROP_COL.steel), box(-0.2, 0.02, 0.025, 0.3, 0.1, 0.05, PROP_COL.wood), box(0.06, -0.01, 0.025, 0.04, 0.08, 0.03, PROP_COL.wood), rod(-0.06, 0.06, 0.06, PROP_COL.dark, 'palm', [0.2, -0.05, 0.025])],
  bottle: () => [rod(-0.06, 0.14, 0.03, PROP_COL.glass, 'thumb', [0.06, 0, 0.03]), rod(0.14, 0.22, 0.012, PROP_COL.glass, 'thumb', [0.06, 0, 0.03])],
  bomb: () => { const g = new THREE.SphereGeometry(0.06, 8, 6); g.translate(0.07, 0.0, 0.04); return [colorize(g, '#3a2e24')]; },
  kulhar: () => [rod(-0.04, 0.05, 0.03, '#a0522d', 'thumb', [0.07, 0, 0.05])],
  umbrella: () => [stick(-0.1, 0.8, 0.009, PROP_COL.dark, 1.2), (() => { const g = new THREE.ConeGeometry(0.06, 0.55, 8); g.translate(0, 0.45, 0); g.rotateZ(-1.2); g.translate(0.07, 0, 0.03); return colorize(g, '#1a1a1a'); })()],
  newspaper: () => [box(0.08, 0.0, 0.06, 0.22, 0.3, 0.01, '#e8e2cc')],
};
const propCache = new Map();
/** Prop mesh to parent to hand_r (or hand_l). */
export function propMesh(T, name, side = 'r') {
  const f = PROPS[name]; if (!f) return null;
  const key = T.gender + name + side;
  if (!propCache.has(key)) {
    const H = handFrame(T, side);
    const g = mergeGeometries(f().map((p) => { if (!p.attributes.normal) p.computeVertexNormals(); return p; }));
    // (along, thumb, palm) -> bone space
    const m = new THREE.Matrix4().makeBasis(H.along, H.thumb, H.palm);
    g.applyMatrix4(m); g.computeBoundingSphere();
    propCache.set(key, g);
  }
  return propCache.get(key);
}
export const PROP_NAMES = Object.keys(PROPS);
