// One animated person: a clone of a base body with its own clothes, hair, head pieces, props,
// an animation mixer with a lower-body and an upper-body layer, and distance LOD.
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { LIB } from './lib.js';
import { outfitUniforms, bodyMaterial, garmentMaterial, accessoryMaterial, hairMaterial } from './material.js';
import { clothGeometry, headGeometry, boneSpace, propMesh } from './garments.js';

export const LIVE = new Set();

// ---- caches shared by all characters ----------------------------------------------------
const clothCache = new Map(), headCache = new Map(), hairCache = new Map();
function cachedCloth(T, shape, S, specs) {
  const key = T.gender + shape + JSON.stringify(specs.map(({ color, color2, border, ...g }) => g));
  if (!clothCache.has(key)) clothCache.set(key, clothGeometry(T, S, specs));
  return clothCache.get(key);
}
function cachedHead(T, items) {
  const key = T.gender + JSON.stringify(items);
  if (!headCache.has(key)) headCache.set(key, headGeometry(T, items));
  return headCache.get(key);
}
function cachedHair(T, name) {
  const key = T.gender + name, src = LIB.hair[name];
  if (!src) return null;
  if (!hairCache.has(key)) {
    src.updateWorldMatrix(true, false);
    // these meshes are in the template's rendered space (feet at 0): into Head-bone space
    const head = T.bones.find((b) => b.name === 'Head');
    const g = src.geometry.clone().applyMatrix4(src.matrixWorld).applyMatrix4(head.matrixWorld.clone().invert());
    g.computeBoundingSphere();
    hairCache.set(key, g);
  }
  return hairCache.get(key);
}

// Weapon ids used by the game -> hand props.
const WEAPON_PROP = { fist: null, lathi: 'lathi', revolver: 'revolver', rifle: 'rifle', tommy: 'tommy', bomb: 'bomb', knife: 'knife', bat: 'bat', bottle: 'bottle' };
const LONG_GUN = { rifle: 1, tommy: 1 };
const MELEE_CLUB = { lathi: 1, bat: 1, knife: 1, bottle: 1, stick: 1 };

/** Scripted states: lower and upper clips (upper defaults to lower). */
export const STATES = {
  idle: { lo: 'idle' }, fold: { lo: 'idle_fold' }, talk: { lo: 'idle_talk' }, yes: { lo: 'yes' }, no: { lo: 'no' },
  phone: { lo: 'idle_phone' }, rail: { lo: 'idle_rail' }, lantern: { lo: 'idle_torch' },
  sit: { lo: 'sit_idle', enter: 'sit_enter' }, sit_talk: { lo: 'sit_talk', enter: 'sit_enter' }, sit_ground: { lo: 'sit_ground' },
  kneel: { lo: 'kneel' }, crouch: { lo: 'crouch_idle' }, drink: { lo: 'idle', up: 'drink' }, dance: { lo: 'dance' },
  drive: { lo: 'drive' }, hands_up: { lo: 'idle', up: 'hands_up' }, surrender: { lo: 'kneel', up: 'hands_up' },
  carry: { lo: 'idle', up: 'carry_idle' }, push: { lo: 'push' }, farm: { lo: 'farm' }, chop: { lo: 'chop' },
  lie: { lo: 'lie' }, lie_b: { lo: 'lie_b' }, swim: { lo: 'swim' }, swim_idle: { lo: 'swim_idle' },
  aim: { lo: 'idle', up: 'pistol_aim' }, aim_rifle: { lo: 'idle', up: 'rifle_aim' }, guard: { lo: 'idle', up: 'sword_idle' },
};

class Layer {
  constructor(ch, part) { this.ch = ch; this.part = part; this.cur = null; this.name = null; }
  play(name, { fade = 0.22, once = false, ts = 1, sync = null } = {}) {
    const c = this.ch.clips[name]; if (!c) return null;
    const a = this.ch.mixer.clipAction(c[this.part]);
    if (this.cur === a && !once) { a.timeScale = ts; return a; }
    a.reset(); a.enabled = true;
    a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = once; a.timeScale = ts;
    if (sync && sync !== a) a.time = (sync.time / sync.getClip().duration) * a.getClip().duration;
    a.setEffectiveWeight(1); a.play();
    if (this.cur && this.cur !== a) { this.cur.fadeOut(fade); a.fadeIn(fade); }
    this.cur = a; this.name = name;
    return a;
  }
}

const _wp = new THREE.Vector3(), _sph = new THREE.Sphere();

export class Character {
  /** look: a look object (see looks.js). */
  constructor(look) {
    const T = LIB.bodies[look.body] || LIB.bodies.male;
    const shapeName = T.shapes[look.shape] ? look.shape : Object.keys(T.shapes)[0];
    const S = T.shapes[shapeName];
    this.T = T; this.S = S; this.look = look; this.shapeName = shapeName; this.clips = T.clips;
    this.root = new THREE.Group(); this.root.name = 'character';
    this.model = cloneSkinned(T.scene);
    this.h = look.height || 1;
    this.model.scale.setScalar(this.h);
    this.root.add(this.model);
    this.bones = {};
    this.model.traverse((o) => {
      if (o.isBone) this.bones[o.name] = o;
      if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; }
    });
    // narrower shoulders than the superhero rig: shorten the collar bones
    const sk = look.shoulders || { lean: 0.86, avg: 0.9, heavy: 0.92, strong: 0.95, slim: 0.9 }[shapeName] || 0.9;
    for (const s of ['l', 'r']) { const b = this.bones['upperarm_' + s]; if (b) b.position.multiplyScalar(sk); }
    // body
    let body = null; const extras = [];
    this.model.traverse((o) => { if (o.isSkinnedMesh) { if (o.name === T.body.name && !body) body = o; else extras.push(o); } });
    this.body = body; this.extras = extras;
    const scalp = look.scalp !== undefined ? look.scalp : look.hair ? look.hair.color : look.bald ? null : (look.beard || '#1a1410');
    this.uniforms = outfitUniforms({ skin: look.skin, scalp, ...look.outfit }, T);
    body.geometry = S.geo; body.material = bodyMaterial(T, this.uniforms);
    body.castShadow = true; body.receiveShadow = true;
    for (const e of extras) {
      e.geometry.boundingSphere = S.geo.boundingSphere;
      if (/Eye/.test(e.material.name) && !/brow/i.test(e.name)) continue;
      e.material = hairMaterial(e.material, look.brows || '#17110d'); // eyebrows
    }
    this.own = [body.material]; // per-character materials to dispose
    const head = this.bones.Head;
    // hair and beard: static meshes on the Head bone
    this.headParts = [];
    // under a hat or turban long hair would poke through: crop it
    const HATS = /^(turban|pagri|dastaar|gandhi|fez|skullcap|sola|fedora|peaked|flatcap|sailor|cloche|sunhat|headcloth|ghunghat)$/;
    const hat = (look.head || []).find((h) => HATS.test(h.type));
    if (look.hair && hat) look = { ...look, hair: hat.type === 'ghunghat' || hat.type === 'dastaar' || hat.type === 'pagri' ? null : { ...look.hair, mesh: look.body === 'female' ? 'Hair_BuzzedFemale' : 'Hair_Buzzed' } };
    if (look.hair && look.hair.mesh) this.addHeadMesh(cachedHair(T, look.hair.mesh), hairMaterial(LIB.hair[look.hair.mesh].material, look.hair.color || '#15110e'));
    if (look.beard) this.addHeadMesh(cachedHair(T, 'Hair_Beard'), hairMaterial(LIB.hair.Hair_Beard.material, look.beard));
    const hg = look.head && look.head.length ? cachedHead(T, look.head) : null;
    if (hg) this.addHeadMesh(hg, accessoryMaterial());
    // skinned cloth: one mesh per colour set
    this.cloth = [];
    const groups = new Map();
    (look.cloth || []).forEach((g, i) => { g.layer = i; }); // later garments sit outside earlier ones
    for (const g of look.cloth || []) {
      const k = [g.color, g.color2, g.border, g.pat, g.patScale, g.borderW].join();
      if (!groups.has(k)) groups.set(k, []); groups.get(k).push(g);
    }
    for (const specs of groups.values()) {
      const geo = cachedCloth(T, shapeName, S, specs), mat = garmentMaterial(specs[0]);
      const sm = new THREE.SkinnedMesh(geo, mat);
      sm.bind(body.skeleton, body.bindMatrix);
      sm.castShadow = true; sm.frustumCulled = true;
      body.parent.add(sm); this.cloth.push(sm); this.own.push(mat);
    }
    // animation
    this.mixer = new THREE.AnimationMixer(this.model);
    this.lo = new Layer(this, 'lo'); this.up = new Layer(this, 'up');
    this.speed = 0; this.aim = false; this.crouch = false; this.carry = false; this.airborne = false;
    this.weapon = null; this.state = null; this.shot = null; this.dead = false; this.down = false;
    this.combo = 0; this.t = 0; this.idleName = look.idle || 'idle'; this.idleT = 6 + Math.random() * 10;
    this.lod = -1; this.frame = (Math.random() * 8) | 0; this.acc = 0; this.visible = true;
    this.props = {}; this.slots = {};
    if (look.prop) this.setProp(look.prop);
    this.applyBase(0);
    this.mixer.update(Math.random() * 2);
    LIVE.add(this);
  }

  addHeadMesh(geo, mat) {
    if (!geo) return;
    const m = new THREE.Mesh(geo, mat); m.castShadow = false;
    this.bones.Head.add(m); this.headParts.push(m);
  }

  // ---- outfit ---------------------------------------------------------------------------
  /** Swap clothes and looks in place (keeps position, state, weapon). */
  restyle(look) {
    const keep = { weapon: this.weapon, state: this.state, parent: this.root.parent };
    const fresh = new Character(look);
    // move the new model under our root, drop the old one
    this.disposeParts();
    this.root.remove(this.model);
    Object.assign(this, { T: fresh.T, S: fresh.S, clips: fresh.clips, look, shapeName: fresh.shapeName, model: fresh.model, h: fresh.h, bones: fresh.bones, body: fresh.body, extras: fresh.extras, uniforms: fresh.uniforms, own: fresh.own, headParts: fresh.headParts, cloth: fresh.cloth, mixer: fresh.mixer, props: {}, slots: {} });
    fresh.root.remove(fresh.model); this.root.add(this.model);
    this.lo = new Layer(this, 'lo'); this.up = new Layer(this, 'up');
    LIVE.delete(fresh);
    this.lod = -1; this.shot = null;
    this.setWeapon(keep.weapon); if (look.prop && !keep.weapon) this.setProp(look.prop);
    this.applyBase(0);
  }

  // ---- props and attachments --------------------------------------------------------------
  /** Parent any object to a body slot: hand_r, hand_l, head, chest, hips, back. */
  attach(slot, obj) {
    const bone = { hand_r: 'hand_r', hand_l: 'hand_l', head: 'Head', chest: 'spine_03', hips: 'pelvis', back: 'spine_02' }[slot] || slot;
    const b = this.bones[bone]; if (!b) return null;
    this.detach(slot);
    b.add(obj); this.slots[slot] = obj;
    return obj;
  }
  detach(slot) { const o = this.slots[slot]; if (o && o.parent) o.parent.remove(o); delete this.slots[slot]; return o; }
  setProp(name, side = 'r') {
    const slot = 'hand_' + side;
    if (this.props[slot] === name) return;
    this.detach(slot); this.props[slot] = name;
    if (!name) return;
    const g = propMesh(this.T, name, side); if (!g) return;
    const m = new THREE.Mesh(g, accessoryMaterial()); m.castShadow = false;
    this.attach(slot, m);
  }
  /** Weapon in hand: fist/null, lathi, revolver, rifle, tommy, bomb, knife, bat, bottle. */
  setWeapon(w) {
    this.weapon = w && w !== 'fist' ? w : null;
    const prop = this.weapon ? (WEAPON_PROP[this.weapon] !== undefined ? WEAPON_PROP[this.weapon] : this.weapon) : (this.look.prop || null);
    this.setProp(prop);
  }

  // ---- animation control ------------------------------------------------------------------
  /** Scripted state (see STATES) or null for automatic locomotion. */
  setState(name) {
    if (name === 'auto') name = null;
    if (name && !STATES[name]) return false;
    if (this.state === name) return true;
    const st = name && STATES[name];
    this.state = name;
    if (st && st.enter && !this.dead) this.play(st.enter, { full: true, ts: 1.2 });
    return true;
  }
  /** One-shot clip by name. full: whole body (else upper body only). */
  play(name, { full = false, ts = 1, fade = 0.12, hold = 0 } = {}) {
    const c = this.clips[name]; if (!c || this.dead) return 0;
    this.up.play(name, { once: true, ts, fade });
    if (full) this.lo.play(name, { once: true, ts, fade });
    const dur = c.duration / ts;
    this.shot = { name, full, end: this.t + dur + hold - fade * 0.5 };
    return dur;
  }
  /** Melee attack with the current weapon (punch combo, kick, or a lathi swing). */
  attack() {
    if (this.dead) return;
    const w = this.weapon;
    if (w === 'bomb' || w === 'brick') return this.throw();
    if (MELEE_CLUB[w]) { const k = ['swing_a', 'swing_b', 'swing_c'][this.combo++ % 3]; this.play(k, { ts: 1.6 }); return; }
    if (LONG_GUN[w] || w === 'revolver') { this.play('punch_jab', { ts: 1.6 }); return; } // pistol-whip
    const seq = ['punch_jab', 'punch_cross', 'punch_jab', 'punch_hook', 'kick'];
    const k = seq[this.combo++ % seq.length];
    if (k === 'kick' && this.speed > 0.5) { this.play('punch_cross', { ts: 1.5 }); return; }
    this.play(k, { full: k === 'kick', ts: k === 'kick' ? 1.3 : 1.55 });
  }
  shoot() { if (!this.dead) this.play(LONG_GUN[this.weapon] ? 'rifle_shoot' : 'pistol_shoot', { ts: LONG_GUN[this.weapon] ? 1 : 1.6, fade: 0.05 }); }
  reload() { if (!this.dead) this.play('pistol_reload', { ts: 1.25 }); }
  throw() { if (!this.dead) this.play('throw', { ts: 1.4 }); }
  hit(big = false) {
    if (this.dead) return;
    if (big) this.play('hit_knock', { full: true, ts: 1.2 });
    else this.play(Math.random() < 0.5 ? 'hit_chest' : 'hit_head', { ts: 1.1, fade: 0.06 });
  }
  /** Fall dead. variant 0..2 or random. */
  die(variant) {
    if (this.dead) return;
    this.dead = true; this.down = true; this.shot = null;
    const v = variant === undefined ? (Math.random() * 3) | 0 : variant;
    const name = ['death', 'death_b', 'hit_knock'][v];
    const ts = v === 1 ? 1.5 : 1.1;
    this.up.play(name, { once: true, ts, fade: 0.12 }); this.lo.play(name, { once: true, ts, fade: 0.12 });
    // knocked back: then settle into a lying pose
    this.deathNext = v === 2 ? { at: this.t + (this.clips.hit_knock ? this.clips.hit_knock.duration / ts : 0.6) * 0.7, clip: 'lie_b' } : null;
    this.setWeapon(null);
  }
  /** Arrested: kneel with hands up until revive(). */
  surrender() { this.down = true; this.shot = null; this.state = 'surrender'; }
  revive() {
    this.dead = false; this.down = false; this.state = null; this.shot = null; this.deathNext = null;
    this.lo.cur = this.up.cur = null; this.mixer.stopAllAction();
    this.applyBase(0);
  }

  /** Picks the base lower/upper clips from state, speed, aim and weapon. */
  applyBase(fade = 0.25) {
    if (this.dead) return;
    const sp = this.speed / this.h, L = LIB.speeds;
    let lo, up = null, ts = 1;
    const st = this.state && STATES[this.state];
    if (st) { lo = st.lo; up = st.up || null; }
    else if (this.airborne) lo = 'jump_loop';
    else if (sp < 0.15) lo = this.crouch ? 'crouch_idle' : this.idleName;
    else if (this.crouch) { lo = 'crouch_walk'; ts = sp / L.crouch_walk; }
    else if (this.carry) { lo = 'walk_carry'; ts = sp / L.walk_carry; }
    else if (sp < 2.6) { lo = this.look.walk || 'walk'; ts = sp / L.walk; }
    else if (sp < 6.4) { lo = 'jog'; ts = sp / L.jog; }
    else { lo = 'sprint'; ts = sp / L.sprint; }
    ts = Math.min(2.2, Math.max(0.45, ts));
    if (!st) {
      if (this.aim) up = LONG_GUN[this.weapon] ? 'rifle_aim' : 'pistol_aim';
      else if (this.carry) up = sp < 0.15 ? 'carry_idle' : 'walk_carry';
      else if (LONG_GUN[this.weapon] && sp < 0.15) up = 'rifle_idle';
    }
    const shot = this.shot;
    if (!shot || !shot.full) this.lo.play(lo, { fade, ts });
    if (!shot) this.up.play(up || lo, { fade, ts, sync: up ? null : this.lo.cur });
  }

  // ---- per frame --------------------------------------------------------------------------
  /** cam: camera position (for LOD). frustum: optional THREE.Frustum. */
  update(dt, cam, frustum) {
    this.t += dt;
    if (!this.root.parent || !this.root.visible) return;
    // idle variety
    if (!this.state && this.speed < 0.15 && !this.aim && !this.dead) {
      this.idleT -= dt;
      if (this.idleT <= 0) {
        this.idleT = 8 + Math.random() * 12;
        const opts = this.look.body === 'male' ? ['idle', 'idle', 'idle_fold', 'idle_talk'] : ['idle', 'idle', 'idle_talk'];
        this.idleName = this.look.idle || opts[(Math.random() * opts.length) | 0];
      }
    }
    if (this.dead && this.deathNext && this.t >= this.deathNext.at) {
      const c = this.deathNext.clip; this.deathNext = null;
      this.lo.play(c, { fade: 0.35 }); this.up.play(c, { fade: 0.35 });
    }
    if (this.shot && this.t >= this.shot.end) { this.shot = null; this.applyBase(0.18); }
    else this.applyBase();
    // LOD by distance to the camera
    let lvl = 0, every = 1;
    if (cam) {
      this.root.getWorldPosition(_wp);
      const d2 = _wp.distanceToSquared(cam);
      lvl = d2 < 225 ? 0 : d2 < 2500 ? 1 : 2;
      every = lvl === 0 ? 1 : lvl === 1 ? 2 : 4;
      if (frustum) { _sph.center.copy(_wp); _sph.center.y += 0.9; _sph.radius = 1.3; if (!frustum.intersectsSphere(_sph)) every = 8; }
    }
    if (lvl !== this.lod) this.setLod(lvl);
    this.acc += dt;
    if (++this.frame % every) return;
    this.mixer.update(this.acc); this.acc = 0;
  }
  setLod(l) {
    this.lod = l;
    this.body.geometry = l === 0 ? this.S.geo : this.S.lod;
    for (const e of this.extras) e.visible = l < 2;
    for (const m of this.headParts) m.visible = true;
    this.body.castShadow = l < 2;
    for (const c of this.cloth) c.castShadow = l < 1;
  }

  disposeParts() {
    for (const m of this.own) m.dispose();
    this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.model);
  }
  dispose() {
    LIVE.delete(this);
    if (this.root.parent) this.root.parent.remove(this.root);
    this.disposeParts();
  }
}
