// Nukkad chai: a walla who pours from a height, customers who sit, sip, read, argue,
// laugh and leave, and a bench the player can sit on (E) to drink and hear gossip.
// Owner: life agent.
import * as THREE from 'three';
import { G } from '../state.js';
import { addCol } from '../world.js';
import { rand } from '../util.js';
import { Scenario } from './base.js';
import { chaiStall, kulhar, newspaper, shards } from './props.js';
import { setPose, applyPose, giveProp, drop, hold, release, walkTo, face, alive, say, pickOf, wallAlong, Q, between } from './kit.js';
import { GOSSIP_LINES, SPEAKERS, REPLIES, CHAI_CALLS, CROWD } from './gossip.js';

const extraGossip = [];
let extGossip = null; // GOSSIP from the missions module, when it exports one
export function setExternalGossip(list) { extGossip = Array.isArray(list) && list.length ? list : null; }
export function addGossip(line) { if (line) extraGossip.push(line); }
function gossipLine() {
  if (extraGossip.length && Math.random() < 0.5) return pickOf(extraGossip);
  if (extGossip && Math.random() < 0.5) { const g = pickOf(extGossip); return typeof g === 'string' ? g : g[1] || String(g); }
  return pickOf(GOSSIP_LINES);
}

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, -1, 0), _d = new THREE.Vector3();

export class ChaiStall extends Scenario {
  constructor(name, x, z, o = {}) {
    super('chai', x, z, { hours: [5, 23], priority: 10, keepVisible: true, ...o });
    this.name = name;
    // stand the stall against the building with its benches toward the street
    const f = this.fr.f, w = wallAlong(x, z, -f.x, -f.z, 9);
    if (w) { this.x = w.x + f.x * 1.25; this.z = w.z + f.z * 1.25; }
    this.pour = 0; this.pourFor = null; this.callT = rand(4, 10); this.idlePourT = rand(3, 7); this.spawnT = 1; this.shut = 0;
    this.sit = null; this.gossipT = 0; this.gossipN = 0;
    this.blip = { x: this.x, z: this.z, ch: '☕', color: '#ffd9a0', small: true, name: 'Nukkad chai' };
    G.blips.push(this.blip);
  }
  build() {
    const s = (this.s = chaiStall(this.rng));
    this.root.add(s.root);
    // the counter is solid
    const a = this.toW(-1.05, -1.15), b = this.toW(1.05, 0.45);
    addCol(Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z), 1.0);
    this.seats = s.seats.map((q) => ({ ...q, w: this.toW(q.x, q.z), occ: null }));
  }
  wake() { super.wake(); }
  spawn() {
    const w = this.s.walla;
    this.walla = this.ped('civ_m', w.x, w.z, w.h, { outfit: 'chaiwalla' });
    giveProp(this.walla, kulhar(), 'L');
    if (this.o.instant) { for (let i = 0; i < (this.o.instant | 0); i++) this.addCustomer(true); this.o.instant = 0; }
  }
  maxCustomers() {
    const h = G.time / 60, base = h < 7 ? 2 : h > 20 ? 2 : 5;
    return Math.max(1, Math.min(this.seats.length, Math.round(base * [0.5, 0.8, 1, 1.2][Q()] + 0.01)));
  }
  customers() { return this.peds.filter((p) => p !== this.walla); }
  addCustomer(seated) {
    const seat = this.seats.find((q) => !q.occ);
    let p;
    if (seated && seat) {
      p = this.ped(Math.random() < 0.75 ? 'civ_m' : 'worker', seat.x, seat.z, seat.h);
      p.pos.x = seat.w.x; p.pos.z = seat.w.z;
      seat.occ = p; p._c = { st: 'sit', seat, t: rand(25, 70), act: rand(0, 2) };
      giveProp(p, kulhar(), 'R');
      if (Math.random() < 0.45) { p._paper = giveProp(p, newspaper(), 'L'); }
      setPose(p, 'sit', { seatY: 0.45 });
    } else {
      const sx = (Math.random() < 0.5 ? -1 : 1) * rand(14, 22);
      p = this.ped(Math.random() < 0.75 ? 'civ_m' : 'worker', sx, rand(1.5, 3), 0);
      p._c = { st: 'arrive', t: 0 };
      if (Math.random() < 0.3) p._paper = giveProp(p, newspaper(), 'L');
    }
    return p;
  }
  lost(p) { for (const q of this.seats) if (q.occ === p) q.occ = null; if (p === this.walla) this.walla = null; }
  close() { this.standPlayer(); for (const q of this.seats) q.occ = null; super.close(); this.walla = null; }
  alarm(pos) { this.standPlayer(); for (const q of this.seats) q.occ = null; super.alarm(pos); this.walla = null; this.shut = 1; }
  sleep() { this.standPlayer(); for (const q of this.seats) q.occ = null; super.sleep(); this.walla = null; }

  update(dt) {
    const s = this.s, open = this.isOpen() && this.disrupted <= 0;
    // shutter rolls down when shut or scared
    const want = open ? 0.02 : 1;
    s.shutter.scale.y += (want - s.shutter.scale.y) * Math.min(1, dt * 2.5);
    s.shutter.position.y = 2.45 - s.shutter.scale.y * 1.45;
    s.coal.visible = open;
    if (!open) { s.kettle.visible = s.stream.visible = false; return; }
    const W = this.walla;
    // walla: pours for whoever ordered, else pours for show and calls out
    this.pour -= dt; this.callT -= dt; this.idlePourT -= dt;
    if (W && alive(W)) {
      if (this.pour <= 0 && this.pourFor) { this.pourFor._c.served = true; this.pourFor = null; }
      if (this.pour <= 0 && this.idlePourT <= 0) { this.pour = 2.2; this.idlePourT = rand(6, 12); }
      setPose(W, this.pour > 0 ? 'pour_chai' : this.pourFor ? 'serve' : 'idle');
      if (this.pour <= 0) W.heading = this.hW(Math.sin(G.clock * 0.3) * 0.4);
      if (this.callT <= 0) { this.callT = rand(14, 28); say(W, pickOf(CHAI_CALLS), 2.4); }
    }
    this.pourFx(W && this.pour > 0);
    // customers
    this.spawnT -= dt;
    const cs = this.customers();
    if (this.spawnT <= 0) { this.spawnT = rand(7, 16); if (cs.length < this.maxCustomers()) this.addCustomer(false); }
    for (const p of cs) this.customer(p, dt);
  }
  pourFx(on) {
    const s = this.s;
    s.kettle.visible = s.stream.visible = !!on;
    if (!on) return;
    // kettle in the raised right hand, glass in the low left hand (walla at local (0, -0.8))
    const wob = Math.sin(G.clock * 3) * 0.05;
    _a.set(-0.3, 2.0 + wob, -0.55); _b.set(0.28, 1.12, -0.32);
    s.kettle.position.copy(_a); s.kettle.rotation.z = -0.9;
    _d.subVectors(_b, _a); const len = _d.length(); _d.normalize();
    s.stream.position.set(_a.x + 0.12, _a.y - 0.02, _a.z); s.stream.quaternion.setFromUnitVectors(_up, _d); s.stream.scale.set(1, len, 1);
  }
  customer(p, dt) {
    const c = p._c;
    if (c.off === undefined) c.off = rand(-0.7, 0.7);
    const cw = this.toW(this.s.counter.x + c.off, this.s.counter.z + 0.2);
    c.t -= dt;
    switch (c.st) {
      case 'arrive':
        if (walkTo(p, cw.x, cw.z, 1.3)) { c.st = 'order'; c.t = 6; face(p, this.x, this.z); if (!this.pourFor) { this.pourFor = p; this.pour = 2.6; } }
        break;
      case 'order':
        if (!this.pourFor && !c.served) { this.pourFor = p; this.pour = 2.6; }
        if (c.served || c.t <= 0) {
          giveProp(p, kulhar(), 'R'); c.served = false;
          const seat = this.seats.find((q) => !q.occ);
          if (seat) { seat.occ = p; c.seat = seat; c.st = 'toSeat'; } else { c.st = 'standDrink'; c.t = rand(15, 30); }
        }
        break;
      case 'toSeat': {
        const a = this.hW(c.seat.h);
        if (walkTo(p, c.seat.w.x + Math.sin(a) * 0.6, c.seat.w.z + Math.cos(a) * 0.6, 1.2)) {
          p.pos.x = c.seat.w.x; p.pos.z = c.seat.w.z; p.mode = 'stand'; p.heading = this.hW(c.seat.h);
          c.st = 'sit'; c.t = rand(30, 75); c.act = 0; setPose(p, 'sit', { seatY: 0.45 });
        }
        break;
      }
      case 'standDrink':
        c.act -= dt; if (c.act <= 0) { c.act = rand(3, 6); setPose(p, Math.random() < 0.6 ? 'drink' : 'talk'); }
        if (c.t <= 0) this.leave(p);
        break;
      case 'sit': {
        p.pos.x = c.seat.w.x; p.pos.z = c.seat.w.z; p.heading = this.hW(c.seat.h);
        c.act -= dt;
        if (c.act <= 0) {
          c.act = rand(3, 7);
          const r = Math.random(), o = { seated: true, seatY: 0.45 };
          if (r < 0.35) setPose(p, 'drink', o);
          else if (r < 0.5 && p._paper) { setPose(p, 'read', o); if (Math.random() < 0.3) say(p, pickOf(['Arre, look at this headline!', 'Listen, listen: “Prices to rise again.”', 'Hm. The war again.']), 2.5); }
          else if (r < 0.75) this.argue(p);
          else if (r < 0.85) { setPose(p, 'laugh', o); say(p, pickOf(CROWD.laugh), 1.8); }
          else setPose(p, 'sit', o);
        }
        if (c.t <= 0) this.leave(p);
        break;
      }
      case 'leave': {
        if (walkTo(p, c.exit.x, c.exit.z, 1.4) || Math.hypot(p.pos.x - this.x, p.pos.z - this.z) > 12) { this.peds.splice(this.peds.indexOf(p), 1); release(p); }
        break;
      }
    }
  }
  argue(p) {
    const o = { seated: true, seatY: 0.45 };
    setPose(p, 'talk', o); say(p, gossipLine(), 3.6);
    const other = this.customers().find((q) => q !== p && q._c && q._c.st === 'sit');
    if (other) { other._c.act = 4.5; setTimeout(() => { if (alive(other) && other._c && other._c.st === 'sit') { setPose(other, Math.random() < 0.3 ? 'laugh' : 'talk', o); say(other, pickOf(REPLIES), 2.8); } }, 2600); }
  }
  leave(p) {
    const c = p._c;
    if (c.seat) { c.seat.occ = null; c.seat = null; }
    setPose(p, null);
    // done with the kulhar: smash it on the ground, as one does
    for (const m of p._lifeProps || []) if (m.userData.kulhar) { drop(m); this.smash(p.pos); }
    p._lifeProps = (p._lifeProps || []).filter((m) => m.parent);
    const sx = Math.random() < 0.5 ? -1 : 1; c.exit = this.toW(sx * 16, 2.5); c.st = 'leave';
  }
  smash(pos) {
    const m = shards(); m.position.set(pos.x + rand(-0.4, 0.4), 0.1, pos.z + rand(-0.4, 0.4)); G.scene.add(m);
    G.sfx.smash?.(pos);
    setTimeout(() => G.scene.remove(m), 30000);
  }

  // ---- The player at the stall ---------------------------------------------------
  interact(pp) {
    if (this.sit) return { label: 'E — Get up', act: () => this.standPlayer() };
    if (!this.awake || !this.isOpen() || this.disrupted > 0 || !this.walla || G.player.vehicle) return null;
    if (Math.hypot(pp.x - this.x, pp.z - this.z) > 3.0) return null;
    return { label: 'E — Buy chai (₹1) and sit', act: () => this.buy() };
  }
  buy() {
    const p = G.player;
    if (G.money < 1) { G.ui.toast('Not even one rupee? The chai walla shakes his head.'); say(this.walla, 'Udhaar nahi, babu!', 2); return; }
    const seat = this.seats.find((q) => !q.occ);
    if (!seat) { G.ui.toast('The benches are full. You drink standing.'); }
    G.money -= 1; G.sfx.cash && G.sfx.cash();
    p.hp = Math.min(p.maxHp, p.hp + 25);
    this.pourFor = null; this.pour = 2.6;
    say(this.walla, pickOf(['Garam chai, babu!', 'Ek kadak cutting!', 'Lijiye, ekdum taaza!']), 2.2);
    this.sit = { seat, kul: hold(p, kulhar(), 'R'), t: 0 };
    if (seat) seat.occ = p;
    this.gossipT = 1.5; this.gossipN = 0;
    G.ui.toast('Chai: +25 health. Sit and listen. Press E or move to get up.');
  }
  standPlayer() {
    const st = this.sit; if (!st) return;
    this.sit = null;
    const p = G.player;
    if (st.seat) st.seat.occ = null;
    drop(st.kul); this.smash(p.pos);
    setPose(p, null); p.model.rotation.x = 0;
    if (st.seat) { const a = this.hW(st.seat.h); p.pos.x += Math.sin(a) * 0.6; p.pos.z += Math.cos(a) * 0.6; }
    G.ui.clearDialog && !G.missionActive?.() && G.ui.clearDialog();
  }
  /** Every frame (after the player update) while the player sits here. */
  playerFrame(dt) {
    const st = this.sit; if (!st) return;
    const p = G.player, k = G.keys;
    if (p.dead || p.vehicle || G.cutscene && !st.cut) { this.standPlayer(); return; }
    st.t += dt;
    const moving = k.KeyW || k.KeyA || k.KeyS || k.KeyD || k.ArrowUp || k.ArrowDown || k.ArrowLeft || k.ArrowRight || Math.hypot(G.axis.x, G.axis.y) > 0.3;
    if (moving && st.t > 0.6) { this.standPlayer(); return; }
    if (st.seat) { p.pos.x = st.seat.w.x; p.pos.z = st.seat.w.z; p.heading = this.hW(st.seat.h); p.model.rotation.y = p.heading; }
    p.hp = Math.min(p.maxHp, p.hp + dt * 1.5); // resting
    setPose(p, (st.t % 6) < 1.6 ? 'drink' : 'sit', { seated: !!st.seat, seatY: 0.45 });
    applyPose(p, dt);
    // gossip around the bench
    this.gossipT -= dt;
    if (this.gossipT <= 0 && !G.missionActive?.()) {
      this.gossipT = 11 + rand(0, 4); this.gossipN++;
      const sp = SPEAKERS.slice().sort(() => Math.random() - 0.5);
      const lines = [[sp[0], gossipLine()]];
      if (Math.random() < 0.75) lines.push([sp[1], pickOf(REPLIES)]);
      G.ui.dialog(lines, true);
      const cs = this.customers().filter((q) => q._c && q._c.st === 'sit');
      if (cs[0]) { setPose(cs[0], 'talk', { seated: true, seatY: 0.45 }); cs[0]._c.act = 4; }
      if (cs[1] && lines[1]) { setPose(cs[1], 'laugh', { seated: true, seatY: 0.45 }); cs[1]._c.act = 5; }
    }
  }
  fight(pos) {
    for (const p of this.customers()) if (p._c && p._c.st === 'sit' && Math.random() < 0.5) { p._c.act = 4; setPose(p, 'talk', { seated: true, seatY: 0.45 }); say(p, pickOf(CROWD.fight), 2); }
  }
}
export { between };
