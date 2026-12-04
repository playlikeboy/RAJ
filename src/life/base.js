// Scenario base: a little scene of street life anchored at a point. It builds its props
// once, spawns its people when the player comes near (wake) and removes them when the
// player leaves (sleep). Owner: life agent.
import * as THREE from 'three';
import { G } from '../state.js';
import { zoneAt } from '../map/layout.js';
import { mulberry } from '../util.js';
import { spawnPed, alive, release, despawn, applyPose, between, frameAt } from './kit.js';

let seed = 7;
export class Scenario {
  constructor(type, x, z, o = {}) {
    this.type = type; this.x = x; this.z = z; this.o = o;
    this.fr = o.frame || frameAt(x, z); this.hd = this.fr.heading;
    this.zone = zoneAt(x, z);
    this.rng = mulberry(seed++ * 7919);
    this.awake = false; this.peds = []; this.root = null; this.built = false; this.disrupted = 0; this.acc = 0; this.priority = o.priority || 0;
    this.hours = o.hours || [0, 24];
  }
  /** World point for a local offset (+z toward the street, +x along it). */
  toW(lx, lz) { const c = Math.cos(this.hd), s = Math.sin(this.hd); return { x: this.x + lx * c + lz * s, z: this.z - lx * s + lz * c }; }
  hW(lh) { return lh + this.hd; }
  isOpen() {
    const [a, b] = this.hours;
    if (a === 0 && b === 24) return true;
    if (this.zone === 'park_st' && this.o.lateInParkSt !== false) return between(a, Math.max(b, 26) % 24); // Park Street keeps going into the night
    return between(a, b) && !(this.o.dry && G.rain);
  }
  /** Ensure props exist. Subclasses fill this.root (positioned at x,z with heading). */
  build() {}
  ensureBuilt() {
    if (this.built) return;
    this.built = true;
    this.root = new THREE.Group(); this.root.position.set(this.x, 0, this.z); this.root.rotation.y = this.hd;
    this.build();
    G.scene.add(this.root);
  }
  wake() { this.ensureBuilt(); this.root.visible = true; this.awake = true; if (this.isOpen() && this.disrupted <= 0) this.spawn(); this.openNow = this.isOpen(); }
  sleep() {
    this.awake = false;
    for (const p of this.peds) if (p.life) despawn(p);
    this.peds = [];
    this.despawnExtra();
    if (this.root) this.root.visible = !!this.o.keepVisible;
  }
  spawn() {}
  despawnExtra() {}
  ped(kind, lx, lz, lh = 0, opt) {
    const w = this.toW(lx, lz), p = spawnPed(kind, w.x, w.z, this.hW(lh), opt);
    this.peds.push(p); return p;
  }
  /** Drop dead / released / removed peds from the list. */
  prune() {
    for (let i = this.peds.length - 1; i >= 0; i--) {
      const p = this.peds[i];
      const hurt = alive(p) && p.hp < p._hp0;
      if (hurt || !alive(p) || !p.life || (p.mode !== 'stand' && p.mode !== 'goto')) { if (p.life) release(p, hurt ? G.playerPos() : null); this.peds.splice(i, 1); this.lost && this.lost(p); }
    }
  }
  tick(dt) {
    this.disrupted -= dt;
    const open = this.isOpen();
    if (open !== this.openNow) { this.openNow = open; if (open) { if (this.disrupted <= 0 && !this.peds.length) this.spawn(); } else this.close(); }
    else if (this.scared && this.disrupted <= 0) { this.scared = false; if (open && !this.peds.length) this.spawn(); } // back after a scare
    this.prune();
    this.update(dt);
  }
  /** Every frame, after Ped.update: hold poses and raised floors (balconies, roofs). */
  poseAll(dt) { for (const p of this.peds) applyPose(p, dt, p._y0); }
  update() {}
  /** Shops shut, people go home. */
  close() { for (const p of this.peds) release(p); this.peds = []; this.despawnExtra(); }
  /** Gunfire, an explosion or a riot nearby. */
  alarm(pos) { for (const p of this.peds) release(p, pos); this.peds = []; this.disrupted = 40 + Math.random() * 30; this.scared = true; }
  /** Fight nearby (punches, no guns). Default: look and shout. */
  fight() {}
  /** Return { label, act } when the player can use E here, else null. */
  interact() { return null; }
  dist2(pp) { return (pp.x - this.x) ** 2 + (pp.z - this.z) ** 2; }
}
