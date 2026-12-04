import * as THREE from 'three';
import { G } from './state.js';
import { mat, rand, pick, clamp, dist, turnTo } from './util.js';
import { X, Z, HALF, CELL, N, collide, los, clampWorld, roadStep, districtAt, groundY, blocked } from './world.js';
import { createCharacter } from './chars/index.js'; // [chars]

// ---- Character models ------------------------------------------------------
const geoCache = {};
function bg(w, h, d, ty) { const k = [w, h, d, ty].join(); return geoCache[k] || (geoCache[k] = new THREE.BoxGeometry(w, h, d).translate(0, ty, 0)); }
function m(w, h, d, color, x, y, z, ty = 0) { const o = new THREE.Mesh(bg(w, h, d, ty), mat(color)); o.position.set(x, y, z); o.castShadow = true; return o; }
const stickG = new THREE.CylinderGeometry(0.028, 0.028, 1.5, 6).rotateX(Math.PI / 2);

// [chars] makeChar(style, kind) returns a skinned character ({ g, P, c }) when the chars assets
// loaded; the box person below is the fallback.
export function makeChar(s, kind) {
  const c = createCharacter(kind || s); // [chars]
  if (c) return { g: c.root, P: {}, c }; // [chars]
  const g = new THREE.Group(), P = {};
  const lw = s.dhoti ? 0.22 : 0.18;
  P.legL = m(lw, 0.88, 0.22, s.bottom, 0.11, 0.88, 0, -0.44); P.legR = m(lw, 0.88, 0.22, s.bottom, -0.11, 0.88, 0, -0.44);
  P.body = m(0.46, 0.64, 0.27, s.top, 0, 1.2, 0);
  P.armL = m(0.13, 0.62, 0.15, s.sleeve || s.top, 0.3, 1.5, 0, -0.31); P.armR = m(0.13, 0.62, 0.15, s.sleeve || s.top, -0.3, 1.5, 0, -0.31);
  P.head = m(0.25, 0.27, 0.25, s.skin, 0, 1.67, 0);
  g.add(P.legL, P.legR, P.body, P.armL, P.armR, P.head);
  P.armL.add(m(0.12, 0.12, 0.14, s.skin, 0, -0.62, 0)); P.armR.add(m(0.12, 0.12, 0.14, s.skin, 0, -0.62, 0));
  if (s.skirt) { g.add(m(0.5, 0.9, 0.36, s.skirt, 0, 0.46, 0), m(0.5, 0.1, 0.31, s.skirt, 0, 1.47, 0)); P.legL.visible = P.legR.visible = false; if (s.veil) g.add(m(0.29, 0.2, 0.3, s.skirt, 0, 1.77, -0.03)); }
  if (s.vest) g.add(m(0.48, 0.46, 0.2, s.vest, 0, 1.24, -0.045), m(0.14, 0.46, 0.3, s.vest, 0.17, 1.24, 0), m(0.14, 0.46, 0.3, s.vest, -0.17, 1.24, 0));
  if (s.belt) g.add(m(0.48, 0.07, 0.29, s.belt, 0, 0.95, 0));
  const hc = s.hatC || '#ffffff';
  if (s.hat === 'turban') g.add(m(0.33, 0.17, 0.33, hc, 0, 1.87, 0), m(0.12, 0.1, 0.12, hc, 0.08, 1.99, 0));
  else if (s.hat === 'topi') g.add(m(0.23, 0.1, 0.31, '#f4f1e6', 0, 1.85, 0));
  else if (s.hat === 'sola') g.add(m(0.42, 0.04, 0.46, hc, 0, 1.81, 0), m(0.27, 0.14, 0.3, hc, 0, 1.89, 0));
  else if (s.hat === 'cap') g.add(m(0.27, 0.1, 0.27, hc, 0, 1.85, 0), m(0.24, 0.03, 0.12, '#1a1a1a', 0, 1.81, 0.17));
  else if (s.hat === 'band') g.add(m(0.27, 0.07, 0.27, hc, 0, 1.76, 0), m(0.26, 0.07, 0.26, '#15110e', 0, 1.83, 0));
  else g.add(m(0.26, 0.08, 0.26, s.hair || '#15110e', 0, 1.83, 0));
  if (s.skirt && !s.veil) g.add(m(0.14, 0.14, 0.14, '#15110e', 0, 1.7, -0.17));
  if (s.beard) g.add(m(0.2, 0.1, 0.06, '#1a1512', 0, 1.57, 0.12));
  if (s.tache) g.add(m(0.16, 0.035, 0.03, '#1a1512', 0, 1.62, 0.13));
  P.gun = m(0.05, 0.1, 0.36, '#1c1c1e', 0, -0.62, 0.16); P.gun.visible = false; P.armR.add(P.gun);
  P.stick = new THREE.Mesh(stickG, mat('#8a6a3c')); P.stick.position.set(0, -0.62, 0.6); P.stick.visible = false; P.armR.add(P.stick);
  return { g, P };
}
export function showWeapon(ch, w) {
  if (ch.c) return ch.c.setWeapon(w); // [chars]
  ch.P.gun.visible = w === 'revolver' || w === 'rifle' || w === 'tommy';
  ch.P.gun.scale.z = w === 'rifle' ? 2.6 : w === 'tommy' ? 1.7 : 1;
  ch.P.stick.visible = w === 'lathi';
}
export function animChar(ch, o) {
  if (ch.c) { // [chars] drive the animation state machine
    const c = ch.c;
    if (c.down) c.revive();
    c.speed = o.speed !== undefined ? o.speed : o.amp > 0.9 ? 5 : o.amp > 0 ? 1.4 : 0;
    c.aim = !!o.aim; c.airborne = !!o.air;
    if ((o.punch || 0) > (ch.lastPunch || 0) + 0.3) c.attack();
    ch.lastPunch = o.punch || 0;
    return;
  }
  const P = ch.P, s = Math.sin(o.phase) * o.amp;
  P.legL.rotation.x = s; P.legR.rotation.x = -s; P.armL.rotation.x = -s * 0.8;
  P.armR.rotation.x = o.aim ? -1.5 : o.punch > 0 ? -1.9 * Math.sin(o.punch * Math.PI) : o.carry ? -0.45 + s * 0.2 : s * 0.8;
}

const SKIN = ['#8d5a3b', '#a56b46', '#7a4a2e', '#b98058', '#6b3f28', '#9a6240'];
const KURTA = ['#ece5d3', '#f4efe2', '#c9b79a', '#9aa886', '#8aa0b0', '#b89a7a', '#d9c49a', '#a67c5b'];
const SARI = ['#c2362b', '#d98a1f', '#2f7a5a', '#7a2f6b', '#2f5f9a', '#e0b23a', '#b03a5a', '#3d8a8a'];
const KINDS = {
  civ_m: { faction: 'civ', hp: 60, style: () => ({ skin: pick(SKIN), top: pick(KURTA), bottom: pick(['#f1ede2', '#e8e2d2', '#cfc7b4', '#8a8474']), dhoti: Math.random() < 0.5, hat: pick(['topi', 'turban', '', '']), hatC: pick(['#c9402f', '#e0b23a', '#f1ede2', '#d98a1f', '#3f6a9a']), tache: Math.random() < 0.6 }) },
  civ_f: { faction: 'civ', hp: 50, style: () => { const c = pick(SARI); return { skin: pick(SKIN), top: pick(SARI), bottom: c, skirt: c, veil: Math.random() < 0.5 }; } },
  worker: { faction: 'civ', hp: 70, style: () => ({ skin: pick(SKIN), top: pick(['#e8e2d2', '#cfc7b4', '#8d5a3b']), bottom: pick(['#8a8474', '#6b6a5a', '#e8e2d2']), dhoti: true, hat: 'turban', hatC: pick(['#b3261e', '#c9402f', '#d9d2c0']) }) },
  sahib: { faction: 'civ', hp: 60, style: () => ({ skin: '#e3bb9c', top: pick(['#e9e0c8', '#b8b2a2', '#d8cfb8']), bottom: pick(['#e9e0c8', '#8f897a']), hat: 'sola', hatC: '#e6dcc0', hair: '#7a5a3a', tache: Math.random() < 0.5 }) },
  memsahib: { faction: 'civ', hp: 50, style: () => { const c = pick(['#e8d5d5', '#d5e0e8', '#f0e8c8', '#c8dcc8']); return { skin: '#ecc8ae', top: c, bottom: c, skirt: c, hat: 'sola', hatC: '#f4efe2', hair: '#8a6a3a' }; } },
  police: { faction: 'police', hp: 110, weapon: 'lathi', style: () => ({ skin: pick(SKIN), top: '#27375e', bottom: '#27375e', belt: '#3a2a1a', hat: 'turban', hatC: '#e0b23a', tache: true }) },
  soldier: { faction: 'police', hp: 140, weapon: 'rifle', style: () => ({ skin: pick(['#e3bb9c', '#8d5a3b', '#a56b46']), top: '#8a7f55', bottom: '#8a7f55', belt: '#3a2a1a', hat: 'sola', hatC: '#7c7350' }) },
  thug: { faction: 'enemy', hp: 90, style: () => ({ skin: pick(SKIN), top: pick(['#3a2226', '#2a2a30', '#4a2a1a']), bottom: pick(['#3f5f8a', '#5a5a4a', '#7a3a2a']), dhoti: true, hat: 'band', hatC: '#b3261e', tache: true }) },
  guard: { faction: 'enemy', hp: 110, weapon: 'revolver', style: () => ({ skin: pick(SKIN), top: '#1f1f24', bottom: '#ece5d3', hat: 'turban', hatC: '#6b1f2a', beard: true }) },
  imran: { faction: 'ally', hp: 500, style: () => ({ skin: '#a56b46', top: '#5f7d6a', bottom: '#ece5d3', vest: '#2a2a2a', hat: 'cap', hatC: '#2a2a2a', beard: true }) },
  bala: { faction: 'ally', hp: 400, style: () => ({ skin: '#7a4a2e', top: '#f4efe2', bottom: '#f4efe2', dhoti: true, vest: '#7a1f1f', hat: 'turban', hatC: '#d98a1f', tache: true }) },
  seth: { faction: 'ally', hp: 160, style: () => ({ skin: '#b98058', top: '#f4efe2', bottom: '#f4efe2', dhoti: true, vest: '#2f2a4a', hat: 'turban', hatC: '#8c1c3a', tache: true }) },
  meera: { faction: 'ally', hp: 320, style: () => ({ skin: '#a56b46', top: '#f1ede2', bottom: '#f1ede2', skirt: '#f1ede2', sleeve: '#2f5f9a' }) },
  pike: { faction: 'enemy', hp: 520, weapon: 'tommy', style: () => ({ skin: '#e3bb9c', top: '#b9ad7a', bottom: '#b9ad7a', belt: '#3a2a1a', hat: 'cap', hatC: '#b9ad7a', hair: '#b08a4a', tache: true }) },
  munim: { faction: 'civ', hp: 60, style: () => ({ skin: '#a56b46', top: '#f4efe2', bottom: '#f4efe2', dhoti: true, vest: '#3a3a3a', hat: 'topi' }) },
  // [story-a] story cast for the Calcutta campaign (chars agent gives them real looks)
  bhola: { faction: 'ally', hp: 420, style: () => ({ skin: '#7a4a2e', top: '#f4efe2', bottom: '#f4efe2', dhoti: true, vest: '#5a2a1a', hat: 'band', hatC: '#c9402f', tache: true }) }, // [story-a] Bhola Da
  ma: { faction: 'civ', hp: 60, style: () => ({ skin: '#9a6240', top: '#f1ede2', bottom: '#f1ede2', skirt: '#f1ede2', sleeve: '#b03a2a', veil: true }) }, // [story-a] Arjun's mother, white sari, red border
  mira: { faction: 'ally', hp: 320, style: () => ({ skin: '#a56b46', top: '#f1ede2', bottom: '#2f5f9a', skirt: '#2f5f9a', sleeve: '#f1ede2' }) }, // [story-a] Mira Chatterjee
  chaiwala: { faction: 'civ', hp: 60, style: () => ({ skin: '#7a4a2e', top: '#e8e2d2', bottom: '#cfc7b4', dhoti: true, hat: 'band', hatC: '#e0b23a', tache: true }) }, // [story-a]
  urchin: { faction: 'civ', hp: 45, style: () => ({ skin: '#8d5a3b', top: '#b89a7a', bottom: '#5a5a4a', hat: '', hair: '#15110e' }) }, // [story-a] Chhotu the pickpocket
  majhi: { faction: 'ally', hp: 200, style: () => ({ skin: '#6b3f28', top: '#d9d2c0', bottom: '#3f5f8a', dhoti: true, hat: 'band', hatC: '#d9d2c0' }) }, // [story-a] boatman
  jack: { faction: 'enemy', hp: 300, weapon: 'revolver', style: () => ({ skin: '#b98058', top: '#e9e0c8', bottom: '#2a2a30', vest: '#1f1f24', hat: 'cap', hatC: '#2a2a30', tache: true }) }, // [story-a] Rangoon Jack
  informer: { faction: 'civ', hp: 60, style: () => ({ skin: '#a56b46', top: '#d9c49a', bottom: '#f1ede2', dhoti: true, hat: 'topi' }) }, // [story-a]
  student: { faction: 'civ', hp: 60, style: () => ({ skin: '#a56b46', top: '#f4efe2', bottom: '#f4efe2', dhoti: true, hair: '#15110e' }) }, // [story-a]
  mahajan_man: { faction: 'enemy', hp: 80, style: () => ({ skin: pick(SKIN), top: '#4a2a1a', bottom: '#e8e2d2', dhoti: true, hat: 'band', hatC: '#2a2a30', tache: true }) }, // [story-a] moneylender's collectors
  sb: { faction: 'enemy', hp: 140, weapon: 'revolver', style: () => ({ skin: pick(SKIN), top: '#e9e0c8', bottom: '#e9e0c8', hat: 'sola', hatC: '#d8cfb8', tache: true }) }, // [story-a] Special Branch plain-clothes
};
export const ARJUN = { skin: '#9a6240', top: '#efe8d6', bottom: '#5a5648', vest: '#4a3324', tache: true };

const NPCW = {
  fist: { melee: true, dmg: 7, rate: 0.95 }, lathi: { melee: true, dmg: 11, rate: 1.15 },
  revolver: { dmg: 10, rate: 1.4, range: 30 }, rifle: { dmg: 17, rate: 2.3, range: 55 }, tommy: { dmg: 6, rate: 0.24, range: 30 },
};

// ---- Ped -------------------------------------------------------------------
export class Ped {
  constructor(kind, x, z, o = {}) {
    const K = KINDS[kind];
    this.kind = kind; this.faction = o.faction || K.faction; this.hp = o.hp || K.hp; this.maxHp = this.hp;
    this.weapon = o.weapon !== undefined ? o.weapon : K.weapon || null;
    this.ch = makeChar(K.style(), kind); this.model = this.ch.g; this.pos = this.model.position; // [chars] kind picks the look
    this.pos.set(x, groundY(x, z), z); this.heading = o.heading || 0;
    this.mode = o.mode || 'wander'; this.mission = !!o.mission; this.name = o.name || null;
    this.acc = o.acc || 1; this.alertR = o.alertR === undefined ? 20 : o.alertR; this.guard = !!o.guard; this.target = o.target || null;
    this.phase = rand(6); this.attackT = rand(0.4, 1.4); this.punch = 0; this.speed = 0; this.dead = false; this.deadT = 0; this.fleeT = 0;
    this.riding = false; this.stuckT = 0; this.wp = null; this.wpT = 0;
    showWeapon(this.ch, this.weapon);
    G.scene.add(this.model); G.peds.push(this);
    if (this.mode === 'wander') this.initCorner();
  }

  // Pedestrians walk block corner to block corner along the pavements.
  initCorner() {
    const i = clamp(Math.round((this.pos.x + HALF) / CELL), 0, N), j = clamp(Math.round((this.pos.z + HALF) / CELL), 0, N);
    let sx = this.pos.x >= X(i) ? 1 : -1, sz = this.pos.z >= Z(j) ? 1 : -1;
    if (i + (sx > 0 ? 0 : -1) < 0) sx = 1; if (i + (sx > 0 ? 0 : -1) > N - 1) sx = -1;
    if (j + (sz > 0 ? 0 : -1) < 0) sz = 1; if (j + (sz > 0 ? 0 : -1) > N - 1) sz = -1;
    this.c = { i, j, sx, sz }; this.prev = null;
  }
  nextCorner() {
    const { i, j, sx, sz } = this.c;
    const opts = [{ i: i + sx, j, sx: -sx, sz, w: 4 }, { i, j: j + sz, sx, sz: -sz, w: 4 }, { i, j, sx: -sx, sz, w: 1 }, { i, j, sx, sz: -sz, w: 1 }].filter((c) => {
      const bx = c.i + (c.sx > 0 ? 0 : -1), bz = c.j + (c.sz > 0 ? 0 : -1);
      if (bx < 0 || bx > N - 1 || bz < 0 || bz > N - 1) return false;
      return !(this.prev && c.i === this.prev.i && c.j === this.prev.j && c.sx === this.prev.sx && c.sz === this.prev.sz);
    });
    if (!opts.length) { this.prev = null; return; }
    let t = Math.random() * opts.reduce((a, c) => a + c.w, 0), ch = opts[0];
    for (const c of opts) { t -= c.w; if (t <= 0) { ch = c; break; } }
    this.prev = this.c; this.c = ch;
  }

  move(tx, tz, speed, dt) {
    const dx = tx - this.pos.x, dz = tz - this.pos.z;
    this.heading = turnTo(this.heading, Math.atan2(dx, dz), 9 * dt);
    const bx = this.pos.x, bz = this.pos.z;
    this.pos.x += Math.sin(this.heading) * speed * dt; this.pos.z += Math.cos(this.heading) * speed * dt;
    collide(this.pos, 0.35); if (!this.indoor) clampWorld(this.pos, 0.4); // [interiors]
    this.speed = speed;
    if (Math.hypot(this.pos.x - bx, this.pos.z - bz) < speed * dt * 0.3) this.stuckT += dt; else this.stuckT = Math.max(0, this.stuckT - dt);
  }
  /** Chase movement that falls back to the road grid when a building is in the way. */
  nav(tx, tz, speed, dt) {
    this.wpT -= dt;
    if (this.wpT <= 0) {
      this.wpT = 0.4;
      const d = Math.hypot(tx - this.pos.x, tz - this.pos.z);
      this.wp = d < 9 || los(this.pos.x, this.pos.z, tx, tz) ? null : roadStep(this.pos.x, this.pos.z, tx, tz);
    }
    if (this.wp) this.move(this.wp.x, this.wp.z, speed, dt); else this.move(tx, tz, speed, dt);
  }

  update(dt) {
    if (this.dead) {
      this.deadT += dt;
      if (!this.ch.c) { this.model.rotation.x = -Math.min(1.5708, this.deadT * 5); this.pos.y = groundY(this.pos.x, this.pos.z) + Math.min(0.14, this.deadT); } // [chars] skinned bodies play a death clip
      if (this.deadT > 28 && !this.mission) this.remove();
      return;
    }
    const pl = G.player, pp = G.playerPos();
    if (this.riding) { this.pos.copy(pp); if (!pl.vehicle) { this.riding = false; this.model.visible = true; this.pos.x += 1.2; collide(this.pos, 0.4); } return; }
    this.speed = 0;
    switch (this.mode) {
      case 'wander': {
        const tx = X(this.c.i) + this.c.sx * 7.6, tz = Z(this.c.j) + this.c.sz * 7.6;
        if (Math.hypot(tx - this.pos.x, tz - this.pos.z) < 0.9) this.nextCorner();
        else this.move(tx, tz, 1.35, dt);
        if (this.stuckT > 2.5) { this.stuckT = 0; this.nextCorner(); }
        if (this.faction === 'police' && G.wanted > 0 && !G.cutscene && dist(this.pos, pp) < 45 && los(this.pos.x, this.pos.z, pp.x, pp.z)) { this.mode = 'hostile'; this.target = null; }
        break;
      }
      case 'flee': {
        this.fleeT -= dt;
        const a = Math.atan2(this.pos.x - this.from.x, this.pos.z - this.from.z);
        this.move(this.pos.x + Math.sin(a) * 6, this.pos.z + Math.cos(a) * 6, 5.2, dt);
        if (this.stuckT > 0.6) { this.from = { x: this.pos.x + rand(-4, 4), z: this.pos.z + rand(-4, 4) }; this.stuckT = 0; }
        if (this.fleeT <= 0) { this.mode = 'wander'; this.initCorner(); }
        break;
      }
      case 'follow': {
        const d = dist(this.pos, pp);
        if (pl.vehicle) { if (d < 7) { this.riding = true; this.model.visible = false; } else this.nav(pp.x, pp.z, 6.5, dt); }
        else if (d > 3) this.nav(pp.x, pp.z, d > 9 ? 7 : 4.2, dt);
        if (d > 90) { this.pos.set(pp.x + 2, 0, pp.z + 2); collide(this.pos, 0.4); }
        break;
      }
      case 'goto': {
        if (Math.hypot(this.dest.x - this.pos.x, this.dest.z - this.pos.z) < 0.8) this.mode = 'stand';
        else this.move(this.dest.x, this.dest.z, this.destSpeed || 1.6, dt);
        break;
      }
      case 'hostile': if (!G.cutscene) this.fight(dt); break;
      default: // stand
        if (this.guard && !G.cutscene && dist(this.pos, pp) < this.alertR && los(this.pos.x, this.pos.z, pp.x, pp.z)) this.alert();
        if (this.face) this.heading = turnTo(this.heading, Math.atan2(this.face.x - this.pos.x, this.face.z - this.pos.z), 5 * dt);
    }
    this.pos.y = groundY(this.pos.x, this.pos.z);
    this.model.rotation.y = this.heading;
    if (this.punch > 0) this.punch = Math.max(0, this.punch - dt * 3.2);
    this.phase += this.speed * dt * 2.1;
    animChar(this.ch, { phase: this.phase, amp: this.speed > 3 ? 0.95 : this.speed > 0 ? 0.55 : 0, punch: this.punch, aim: this.aiming, carry: this.weapon === 'lathi', speed: this.speed }); // [chars] speed
  }

  alert() {
    if (this.dead || this.mode === 'hostile') return;
    this.mode = 'hostile';
    for (const p of G.peds) if (p !== this && !p.dead && p.guard && p.mode === 'stand' && p.faction === this.faction && dist(p.pos, this.pos) < 45) p.mode = 'hostile';
  }

  fight(dt) {
    const pl = G.player;
    let t = this.target;
    if (t && t.dead) t = this.target = null;
    if (!t) {
      if (this.faction === 'ally') { // allies pick the nearest hostile
        let best = 40; for (const p of G.peds) if (!p.dead && p.mode === 'hostile' && p.faction !== 'ally') { const d = dist(p.pos, this.pos); if (d < best) { best = d; t = p; } }
        if (!t) { this.aiming = false; const d = dist(this.pos, G.playerPos()); if (d > 4) this.nav(G.playerPos().x, G.playerPos().z, 5, dt); return; }
      } else t = pl;
    }
    if (t === pl && pl.dead) { this.aiming = false; return; }
    const tp = t === pl ? G.playerPos() : t.pos, d = dist(this.pos, tp), w = NPCW[this.weapon || 'fist'];
    const arresting = this.faction === 'police' && G.wanted <= 2 && t === pl;
    this.attackT -= dt;
    if (w.melee || arresting) {
      this.aiming = false;
      const reach = t === pl && pl.vehicle ? 3.3 : 1.75;
      if (d > reach) this.nav(tp.x, tp.z, 5.3, dt);
      else {
        this.heading = turnTo(this.heading, Math.atan2(tp.x - this.pos.x, tp.z - this.pos.z), 10 * dt);
        if (this.attackT <= 0) { this.attackT = (w.melee ? w.rate : 1.2) * rand(0.8, 1.3); this.punch = 1; G.sfx.punch(this.pos); t.damage(arresting ? 5 : w.dmg * rand(0.7, 1.2), this); }
      }
    } else {
      const see = d < 90 && los(this.pos.x, this.pos.z, tp.x, tp.z);
      if (see && d < w.range) {
        this.aiming = true;
        this.heading = turnTo(this.heading, Math.atan2(tp.x - this.pos.x, tp.z - this.pos.z), 8 * dt);
        if (d > w.range * 0.75) this.move(tp.x, tp.z, 2.2, dt);
        if (this.attackT <= 0) {
          this.attackT = w.rate * rand(0.75, 1.35);
          const sp = t === pl ? G.playerSpeed() : 0;
          const hit = Math.random() < clamp((0.72 - d / 85 - sp * 0.022) * this.acc, 0.06, 0.8);
          const a = new THREE.Vector3(this.pos.x, 1.45, this.pos.z), b = new THREE.Vector3(tp.x + (hit ? 0 : rand(-1.5, 1.5)), hit ? 1.1 : rand(0.2, 2.4), tp.z + (hit ? 0 : rand(-1.5, 1.5)));
          G.fx.tracer(a, b); G.sfx.shot(this.weapon, this.pos);
          if (this.ch.c) this.ch.c.shoot(); // [chars]
          if (hit) { if (t === pl && pl.vehicle) { pl.vehicle.hp -= w.dmg * 0.6; if (Math.random() < 0.4) t.damage(w.dmg * 0.5, this); } else t.damage(w.dmg * rand(0.8, 1.2), this); }
        }
      } else { this.aiming = false; this.nav(tp.x, tp.z, 5, dt); }
    }
  }

  damage(n, from) {
    if (this.dead || this.invulnerable || (this.faction === 'ally' && from === G.player)) return;
    this.hp -= n;
    G.fx.blood(this.pos);
    const byPlayer = from === G.player;
    if (this.hp <= 0) return this.die(byPlayer);
    if (this.ch.c) this.ch.c.hit(n > 30); // [chars]
    if (this.faction === 'civ') { if (this.mode !== 'stand' || !this.mission) this.flee(from ? from.pos || G.playerPos() : this.pos, 9); if (byPlayer) G.crime(1); }
    else if (this.faction === 'police') { if (byPlayer && !this.mission) G.crime(4); this.mode = 'hostile'; }
    else if (this.faction === 'enemy') { if (this.mode === 'stand') this.alert(); if (this.mode !== 'hostile') this.mode = 'hostile'; }
  }
  die(byPlayer) {
    this.dead = true; this.mode = 'dead'; this.aiming = false; this.model.visible = true; this.riding = false;
    if (this.ch.c) this.ch.c.die(); else animChar(this.ch, { phase: 0, amp: 0 }); // [chars]
    if (byPlayer) { if (this.faction === 'civ') G.crime(3); else if (this.faction === 'police' && !this.mission) G.crime(6); }
    if (this.faction !== 'ally' && !this.noDrop) {
      const gun = this.weapon === 'revolver' || this.weapon === 'rifle' || this.weapon === 'tommy';
      if (gun && Math.random() < 0.7) G.addPickup({ type: 'ammo', weapon: this.weapon, n: this.weapon === 'tommy' ? 30 : this.weapon === 'rifle' ? 5 : 8, x: this.pos.x + rand(-0.6, 0.6), z: this.pos.z + rand(-0.6, 0.6) });
      else if (Math.random() < 0.4) G.addPickup({ type: 'money', n: Math.ceil(rand(1, this.faction === 'enemy' ? 14 : 5)), x: this.pos.x, z: this.pos.z });
    }
  }
  flee(from, t) { if (this.dead || this.riding) return; this.mode = 'flee'; this.from = { x: from.x, z: from.z }; this.fleeT = t; }
  remove() {
    G.scene.remove(this.model);
    if (this.ch.c) this.ch.c.dispose(); // [chars]
    const i = G.peds.indexOf(this); if (i >= 0) G.peds.splice(i, 1);
  }
}

// ---- Ambient population ----------------------------------------------------
let spawnT = 0;
function ambientKind(x, z) {
  const d = districtAt(x, z), r = Math.random();
  if (r < 0.045) return 'police';
  if (d === 'civil' || d === 'parade' || d === 'fort' || d === 'cantt') return r < 0.3 ? 'sahib' : r < 0.42 ? 'memsahib' : r < 0.52 && d === 'cantt' ? 'soldier' : r < 0.75 ? 'civ_m' : 'civ_f';
  if (d === 'docks' || d === 'mills' || d === 'railway') return r < 0.6 ? 'worker' : r < 0.85 ? 'civ_m' : 'civ_f';
  return r < 0.55 ? 'civ_m' : r < 0.88 ? 'civ_f' : 'worker';
}
export function updatePeds(dt) {
  for (let i = G.peds.length - 1; i >= 0; i--) G.peds[i].update(dt);
  spawnT -= dt; if (spawnT > 0) return; spawnT = 0.25;
  const pp = G.playerPos();
  let n = 0;
  for (let i = G.peds.length - 1; i >= 0; i--) {
    const p = G.peds[i]; if (p.mission) continue;
    const d = dist(p.pos, pp);
    if (d > 150 || (p.mode === 'hostile' && G.wanted === 0 && p.faction === 'police' && d > 70)) { p.remove(); continue; }
    if (!p.dead) n++;
  }
  const dn = districtAt(pp.x, pp.z);
  let max = dn === 'bazaar' ? 42 : dn === 'farm' || dn === 'sea' ? 14 : 30;
  if (G.pedDensity) max = Math.round(30 * G.pedDensity(pp.x, pp.z)); // [life] zone and hour density
  for (let k = n < max * 0.6 ? 5 : 1; k > 0 && n < max; k--) if (spawnAmbient(pp)) n++;
}
function spawnAmbient(pp) {
  const a = rand(6.283), d = rand(45, 115), x = pp.x + Math.sin(a) * d, z = pp.z + Math.cos(a) * d;
  const i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL);
  if (i < 0 || i > N || j < 0 || j > N) return false;
  // a pavement point beside the nearest road line
  const along = Math.random() < 0.5;
  const sx = pick([-1, 1]) * 7.6, px = along ? clamp(x, -430, 430) : X(i) + sx, pz = along ? Z(j) + sx : clamp(z, -430, 430);
  if (blocked(px, pz) || pz > 436 || Math.hypot(px - pp.x, pz - pp.z) < 40) return false;
  new Ped((G.pedKind && G.pedKind(px, pz)) || ambientKind(px, pz), px, pz, { heading: rand(6.28) }); // [life] zone variety
  return true;
}
/** Send nearby civilians running. */
export function panic(pos, r) {
  for (const p of G.peds) if (!p.dead && p.faction === 'civ' && !p.mission && p.mode !== 'flee' && dist(p.pos, pos) < r) p.flee(pos, rand(6, 11));
}
