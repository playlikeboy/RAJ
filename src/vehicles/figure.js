// Placeholder riders and the tonga horse, built from capsules and animated procedurally.
// Each bone is one merged, vertex-coloured mesh (9 draw calls a rider, 10 a horse).
// When the chars area merges, setCharsFigure() can hand back their skinned figure
// instead. The rider's origin is the hip joint.
import * as THREE from 'three';
import { Kit, CAPS, SPH, BOX, CYL, CONE } from './geo.js';

export const FIGMAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
const cache = new Map();
/** One mesh from parts [geo, colour, x, y, z, sx, sy, sz, rx]; cached by key. */
function bone(key, parts) {
  let g = cache.get(key);
  if (!g) { const k = new Kit(); for (const [geo, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0] of parts) k.add('f', geo, x, y, z, c, rx, 0, 0, sx, sy, sz); g = k.merge().f; cache.set(key, g); }
  const m = new THREE.Mesh(g, FIGMAT); m.castShadow = true; return m;
}
const grp = (x = 0, y = 0, z = 0, ...ch) => { const g = new THREE.Group(); g.position.set(x, y, z); if (ch.length) g.add(...ch); return g; };

const SKINS = ['#8a5a3c', '#6e4630', '#a0704c', '#5a3a26', '#94684a'];
const TOPS = ['#efe8d6', '#d9d2bf', '#c9b79a', '#9aa886', '#8aa0b0', '#e8e0c8', '#b8a07a'];
const LOWS = ['#f1ede2', '#e6dfcf', '#cfc6b0', '#5a5448'];
const HEADS = [null, null, '#f3efe6', '#c23b22', '#e0b040', '#ffffff'];
const pickOf = (a, r) => a[Math.floor(r() * a.length)];

let charsFigure = null;
/** Hook for the chars area: fn(opts) -> { root, pose(name, phase) } or null to keep the placeholder. */
export const setCharsFigure = (fn) => { charsFigure = fn; };

/** A posable figure: { root, pose(name, phase) }. o: { skin, top, low, head, seed, bare } */
export function makeRider(o = {}) {
  if (charsFigure) { try { const f = charsFigure(o); if (f) return f; } catch (e) { /* fall back */ } }
  let s = Math.floor(o.seed || Math.random() * 1e9) % 2147483646 + 1;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const skin = o.skin || pickOf(SKINS, r), top = o.top || pickOf(TOPS, r), low = o.low || pickOf(LOWS, r), head = o.head !== undefined ? o.head : pickOf(HEADS, r);
  const tc = o.bare ? skin : top, key = [skin, top, low, head, !!o.bare].join();
  const root = grp();
  const torsoParts = [[CAPS(0.15, 0.3), tc, 0, 0.3, 0, 1.05, 1, 0.78], [CONE(0.75, 10), tc, 0, 0.02, 0, 0.2, 0.22, 0.16], [CAPS(0.035, 0.06), skin, 0, 0.64, 0], [SPH(12, 9), skin, 0, 0.75, 0.01, 0.1, 0.12, 0.11], [SPH(8, 6), '#1b1612', 0, 0.79, -0.015, 0.1, 0.08, 0.1]];
  if (head) torsoParts.push([CYL(12), head, 0, 0.83, -0.01, 0.115, 0.08, 0.12]);
  const torso = grp(0, 0, 0, bone('t' + key, torsoParts));
  const arm = (sx) => {
    const sh = grp(sx * 0.2, 0.5, 0, bone('ua' + tc, [[CAPS(0.05, 0.2), tc, 0, -0.14, 0]])), el = grp(0, -0.29, 0, bone('la' + skin, [[CAPS(0.042, 0.18), skin, 0, -0.12, 0], [SPH(8, 6), skin, 0, -0.27, 0.01, 0.05, 0.06, 0.05]]));
    sh.add(el); torso.add(sh); return { sh, el };
  };
  const leg = (sx) => {
    const lc = o.bare ? skin : low;
    const hp = grp(sx * 0.09, 0, 0, bone('ul' + low, [[CAPS(0.07, 0.3), low, 0, -0.22, 0]])), kn = grp(0, -0.44, 0, bone('ll' + lc, [[CAPS(0.055, 0.3), lc, 0, -0.21, 0], [BOX(), '#3a2a1e', 0, -0.43, 0.05, 0.09, 0.05, 0.22]]));
    hp.add(kn); root.add(hp); return { hp, kn };
  };
  root.add(torso);
  const A = { L: arm(1), R: arm(-1) }, Lg = { L: leg(1), R: leg(-1) };
  function pose(name, ph = 0) {
    let lean = 0, hy = 0;
    const set = (a, b, c, d, e, f, g2, h) => { Lg.L.hp.rotation.x = a; Lg.L.kn.rotation.x = b; Lg.R.hp.rotation.x = c; Lg.R.kn.rotation.x = d; A.L.sh.rotation.x = e; A.L.el.rotation.x = f; A.R.sh.rotation.x = g2; A.R.el.rotation.x = h; };
    A.L.sh.rotation.z = A.R.sh.rotation.z = 0;
    if (name === 'run') { // pulling a rickshaw: arms down-forward on the shafts
      const sn = Math.sin(ph), c = Math.cos(ph);
      set(-0.65 * sn, 0.25 + 0.75 * Math.max(0, c), 0.65 * sn, 0.25 + 0.75 * Math.max(0, -c), -0.35, -0.25, -0.35, -0.25);
      lean = 0.3; hy = Math.abs(Math.sin(ph)) * 0.05;
    } else if (name === 'pedal') {
      const sn = Math.sin(ph), c = Math.cos(ph);
      set(-1.15 + 0.4 * sn, 1.1 - 0.45 * sn + 0.2 * c, -1.15 - 0.4 * sn, 1.1 + 0.45 * sn - 0.2 * c, -1.0, -0.3, -1.0, -0.3);
      lean = 0.38;
    } else if (name === 'sit') set(-1.5, 1.45, -1.5, 1.45, -0.15, -0.5, -0.15, -0.5);
    else if (name === 'drive') { set(-1.45, 1.35, -1.45, 1.35, -0.9, -0.55, -0.9, -0.55); lean = 0.05 + Math.sin(ph) * 0.02; }
    else if (name === 'reins') { set(-1.3, 1.2, -1.3, 1.2, -0.7, -0.8, -0.7, -0.8); lean = 0.12 + Math.sin(ph * 2) * 0.03; hy = Math.abs(Math.sin(ph)) * 0.025; }
    else if (name === 'row') { const sn = Math.sin(ph); set(-0.2, 0.3, 0.25, 0.1, -1.3 - 0.4 * sn, -0.4, -1.1 - 0.4 * sn, -0.5); lean = 0.25 + 0.2 * sn; }
    else if (name === 'hang') { set(-0.25, 0.3, 0.1, 0.1, -2.9, 0, -0.2 + Math.sin(ph) * 0.1, -0.3); A.L.sh.rotation.z = 0.25; lean = -0.1 + Math.sin(ph * 0.7) * 0.05; }
    else set(0, 0, 0, 0, 0, 0, 0, 0);
    torso.rotation.x = lean; torso.position.y = hy;
  }
  pose('stand');
  return { root, pose };
}

const HORSE = ['#5a3a22', '#2a2420', '#8a6a4a', '#d8cfc0', '#6b4a32'];
/** Tonga horse: { root, step(phase, speed) }. Origin on the ground under its middle, facing +z. */
export function makeHorse(color) {
  const c = color || HORSE[Math.floor(Math.random() * HORSE.length)], dark = '#1b1612', leather = '#4a2c18';
  const root = grp();
  const tail = CONE(0.2, 8).clone(); tail.scale(0.1, 0.75, 0.1); tail.rotateX(-0.5); tail.translate(0, -0.33, -0.1);
  const body = grp(0, 1.32, 0, bone('hb' + c, [
    [SPH(18, 12), c, 0, 0, 0, 0.36, 0.42, 0.88], [SPH(14, 10), c, 0, 0.04, 0.55, 0.34, 0.4, 0.42], [SPH(14, 10), c, 0, 0.02, -0.6, 0.37, 0.4, 0.4],
    [tail, dark, 0, 0.12, -0.9], [BOX(), leather, 0, 0.02, 0.0, 0.74, 0.08, 0.16], [BOX(), leather, 0, 0.0, 0.62, 0.7, 0.66, 0.08], [SPH(12, 8), '#6a3a1e', 0, 0.12, 0.66, 0.36, 0.42, 0.14],
  ]));
  // neck and head as one bone (head pitched down 1.55 rad relative to the neck)
  const hk = new Kit(), hm = new THREE.Matrix4().makeTranslation(0, 0.66, 0.02).multiply(new THREE.Matrix4().makeRotationX(1.55));
  const sub = new Kit();
  sub.add('f', CAPS(0.11, 0.38), 0, 0.2, 0.02, c, 0, 0, 0, 0.9, 1, 1.05).add('f', SPH(10, 8), 0, 0.44, 0.05, dark, 0, 0, 0, 0.095, 0.08, 0.1);
  sub.add('f', CONE(0.3, 6), 0.07, -0.02, -0.12, c, 0, 0, 0, 0.03, 0.12, 0.03).add('f', CONE(0.3, 6), -0.07, -0.02, -0.12, c, 0, 0, 0, 0.03, 0.12, 0.03).add('f', BOX(), 0, 0.22, 0, '#3a2414', 0, 0, 0, 0.24, 0.05, 0.24);
  hk.absorb(sub, hm);
  hk.add('f', CAPS(0.16, 0.5), 0, 0.32, 0, c, 0, 0, 0, 0.9, 1, 1.2).add('f', BOX(), 0, 0.36, -0.13, dark, 0, 0, 0, 0.06, 0.62, 0.1);
  const ng = cache.get('hn' + c) || (cache.set('hn' + c, hk.merge().f), cache.get('hn' + c));
  const nm = new THREE.Mesh(ng, FIGMAT); nm.castShadow = true;
  const neck = grp(0, 0.18, 0.72, nm); neck.rotation.x = -0.75; body.add(neck);
  root.add(body);
  const legs = [];
  for (const [x, z, front] of [[0.18, 0.62, 1], [-0.18, 0.62, 1], [0.18, -0.62, 0], [-0.18, -0.62, 0]]) {
    const up = grp(x, -0.12, z, bone('hu' + c + front, [[CAPS(front ? 0.09 : 0.11, 0.42), c, 0, -0.26, 0]])), kn = grp(0, -0.55, 0, bone('hl' + c, [[CAPS(0.055, 0.5), c, 0, -0.3, 0], [CYL(10), dark, 0, -0.62, 0.02, 0.07, 0.1, 0.08]]));
    up.add(kn); body.add(up); legs.push({ up, kn, front, ph: (x > 0) === !!front ? 0 : Math.PI });
  }
  function step(ph, speed) {
    const a = Math.min(1, speed / 3), walk = speed < 3.2;
    for (const l of legs) {
      const p = ph + l.ph, sn = Math.sin(p);
      l.up.rotation.x = -sn * (walk ? 0.3 : 0.5) * a;
      l.kn.rotation.x = (l.front ? -1 : 1) * Math.max(0, Math.sin(p + (l.front ? 1.2 : -1.2))) * 0.9 * a;
    }
    body.position.y = 1.32 + Math.abs(Math.sin(ph)) * 0.05 * a;
    neck.rotation.x = -0.75 + Math.sin(ph * 2) * 0.05 * a;
  }
  step(0, 0);
  return { root, step };
}
