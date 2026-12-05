// Street scenarios: vendors, barber, carrom, gali cricket, sadhu, beggars, porters,
// a street performer with a crowd, balconies and rooftops, kites, laundry, wires with
// crows, pigeons and street animals. Owner: life agent.
import * as THREE from 'three';
import { G } from '../state.js';
import { blocked, colH, groundY } from '../world.js';
import { rand, pick, dist } from '../util.js';
import { Scenario } from './base.js';
import * as P from './props.js';
import { setPose, giveProp, drop, hold, release, despawn, walkTo, face, alive, say, pickOf, wallAlong, Q } from './kit.js';
import { Animal } from './animals.js';
import { VENDOR_CALLS, CROWD, CRICKET, BEGGAR, BLESS, SADHU, BARBER, CARROM, PERFORMER, PORTER } from './gossip.js';

const near = (pp, o, r) => Math.hypot(pp.x - o.x, pp.z - o.z) < r;
const pay = (n) => { if (G.money < n) { G.ui.toast('Not enough rupees.'); return false; } G.money -= n; G.sfx.cash && G.sfx.cash(); return true; };

// ---- Vendor with a cart ----------------------------------------------------------
export class Vendor extends Scenario {
  constructor(kind, x, z, o) {
    super('vendor_' + kind, x, z, { hours: [7, 21], ...o });
    this.kind = kind; this.len = 0;
    for (let L = 26; L >= 8; L -= 3) { let ok = true; for (let s = 0; s <= L; s += 1.5) { const w = this.toW(s, 0.2); if (blocked(w.x, w.z)) { ok = false; break; } } if (ok) { this.len = L; break; } }
  }
  build() { this.cart = P.cart(this.kind, this.rng); this.cart.rotation.y = 0; this.root.add(this.cart); this.cart.position.set(0, 0, 0.2); this.cpos = this.toW(0, 0.2); this.ch = 0; }
  spawn() {
    const c = this.cpos, h = this.chW || this.hW(Math.PI / 2);
    const v = this.ped('civ_m', 0, 0, 0); v.pos.x = c.x - Math.sin(h) * 1.15; v.pos.z = c.z - Math.cos(h) * 1.15; v.heading = h;
    this.v = v; this.leg = 1; this.stop = rand(4, 10); this.callT = 1;
  }
  lost(p) { if (p === this.v) this.v = null; }
  update(dt) {
    const v = this.v; if (!v) return;
    this.callT -= dt;
    if (this.callT <= 0) { this.callT = rand(7, 14); say(v, pickOf(VENDOR_CALLS[this.kind]), 2.6); setPose(v, 'shout'); setTimeout(() => v._lp === 'shout' && setPose(v, v.mode === 'goto' ? 'push_cart' : 'idle'), 1500); }
    if (this.stop > 0) { this.stop -= dt; if (v._lp !== 'shout') setPose(v, 'idle'); return; }
    if (this.len < 4) return;
    const tgt = this.toW(this.leg > 0 ? this.len : 0, -0.9);
    if (v._lp !== 'shout') setPose(v, 'push_cart');
    if (walkTo(v, tgt.x, tgt.z, 0.75)) { this.leg = -this.leg; this.stop = rand(10, 22); }
    else if (Math.random() < dt * 0.04) this.stop = rand(6, 12);
    // the cart rolls in front of the vendor
    const h = v.heading, cx = v.pos.x + Math.sin(h) * 1.15, cz = v.pos.z + Math.cos(h) * 1.15;
    this.cpos = { x: cx, z: cz }; this.chW = h;
    const lx = cx - this.x, lz = cz - this.z, c = Math.cos(-this.hd), s = Math.sin(-this.hd);
    this.cart.position.set(lx * c + lz * s, 0, -lx * s + lz * c); this.cart.rotation.y = h - this.hd;
  }
  interact(pp) {
    const v = this.v; if (!v || !near(pp, v.pos, 2.4) || G.player.vehicle) return null;
    const item = { jhalmuri: ['a paper cone of jhalmuri', 10], fruit: ['a ripe mango', 10], flower: ['a marigold garland', 0] }[this.kind];
    return { label: `E — Buy ${item[0]} (₹1)`, act: () => {
      if (!pay(1)) return;
      if (item[1]) G.player.hp = Math.min(G.player.maxHp, G.player.hp + item[1]);
      G.ui.toast(item[1] ? `You eat ${item[0]}. +${item[1]} health.` : 'A marigold garland. It smells of the temple.');
      say(v, pickOf(['Lijiye, babu!', 'Aur kuch?', 'Bhalo, bhalo!']), 2);
    } };
  }
}

// ---- Barber on the pavement ------------------------------------------------------
export class Barber extends Scenario {
  constructor(x, z, o) {
    super('barber', x, z, { hours: [7, 19], ...o });
    const f = this.fr.f, w = wallAlong(x, z, -f.x, -f.z, 9); if (w) { this.x = w.x + f.x * 1.1; this.z = w.z + f.z * 1.1; }
  }
  build() { const m = P.barberPitch(); m.rotation.y = Math.PI; this.root.add(m); }
  spawn() { this.b = this.ped('civ_m', -0.55, -0.1, Math.PI / 2 + 0.5, { outfit: 'barber' }); this.newCustomer(true); this.talkT = 3; }
  newCustomer(now) {
    const c = now ? this.ped(Math.random() < 0.8 ? 'civ_m' : 'worker', 0, 0, 0) : this.ped('civ_m', rand(-16, 16), 2.5, 0);
    c._st = now ? 'seat' : 'come'; c._t = rand(35, 70); this.c = c;
    if (now) this.seat(c);
  }
  seat(c) { const w = this.toW(0, 0); c.pos.x = w.x; c.pos.z = w.z; c.heading = this.hW(0); c._st = 'shave'; setPose(c, 'sit', { seatY: 0.5 }); giveProp(c, P.lather(), 'face'); }
  lost(p) { if (p === this.c) this.c = null; if (p === this.b) this.b = null; }
  update(dt) {
    const b = this.b, c = this.c; if (!b) return;
    this.talkT -= dt;
    if (!c) { setPose(b, 'idle'); if (Math.random() < dt * 0.08) this.newCustomer(false); return; }
    if (c._st === 'come') { const w = this.toW(0, 0.7); if (walkTo(c, w.x, w.z, 1.3)) this.seat(c); setPose(b, 'idle'); return; }
    if (c._st === 'shave') {
      const w = this.toW(0, 0); c.pos.x = w.x; c.pos.z = w.z; c.heading = this.hW(0);
      setPose(b, 'shave'); face(b, c.pos.x, c.pos.z);
      c._t -= dt;
      if (this.talkT <= 0) { this.talkT = rand(6, 12); const who = Math.random() < 0.6 ? b : c; say(who, pickOf(BARBER), 2.4); }
      if (c._t <= 0) { // done: pay and go
        setPose(c, null); for (const m of c._lifeProps || []) drop(m); c._lifeProps = null;
        say(c, pickOf(['Kitna hua, Ustad?', 'Wah, ekdum chikna!']), 2);
        this.peds.splice(this.peds.indexOf(c), 1); release(c); this.c = null;
      }
    }
  }
  interact(pp) {
    if (!this.b || !near(pp, this.b.pos, 2.4) || this.c && this.c._st === 'shave' || G.player.vehicle) return null;
    return { label: 'E — A shave (₹2)', act: () => { if (!pay(2)) return; G.player.hp = Math.min(G.player.maxHp, G.player.hp + 15); say(this.b, 'Baithiye! Ekdum Angrez jaisa chikna.', 2.6); G.ui.toast('A close shave. You feel a new man. +15 health.'); } };
  }
}

// ---- Carrom ------------------------------------------------------------------------
export class Carrom extends Scenario {
  constructor(x, z, o) { super('carrom', x, z, { hours: [9, 23], ...o }); }
  build() { const s = (this.set = P.carromSet()); s.root.position.set(0, 0, 0.6); this.root.add(s.root); this.rack(); }
  rack() {
    const cs = this.set.coins; this.coins = cs.map((m, i) => { const a = i === 0 ? 0 : ((i - 1) % 6) * 1.047 + (i > 6 ? 0.52 : 0), r = i === 0 ? 0 : i <= 6 ? 0.035 : 0.07; const o = { m, x: Math.sin(a) * r, z: Math.cos(a) * r, vx: 0, vz: 0, in: false }; m.visible = true; return o; });
    this.str = { x: 0, z: 0.27, vx: 0, vz: 0 };
  }
  spawn() {
    this.pl = [];
    for (let i = 0; i < 4; i++) { const a = i * 1.5708, p = this.ped('civ_m', Math.sin(a) * 0.62, 0.6 + Math.cos(a) * 0.62, a + Math.PI, {}); setPose(p, 'carrom'); this.pl.push(p); }
    this.sp = this.ped('civ_m', 1.1, 1.6, -2.4); setPose(this.sp, 'watch');
    this.turn = 0; this.flickT = 2;
  }
  update(dt) {
    if (!this.pl || !this.coins) return; // not spawned / built yet (scene paused for a mission)
    this.flickT -= dt;
    const pl = this.pl.filter((p) => this.peds.includes(p));
    for (const p of pl) { if (p._flick > 0) p._flick -= dt * 2; setPose(p, 'carrom', {}); }
    if (this.flickT <= 0 && pl.length) {
      this.flickT = rand(3.5, 6); const p = pl[this.turn++ % pl.length]; p._flick = 1;
      // striker from the player's side toward a coin
      const live = this.coins.filter((c) => !c.in); if (live.length < 4) this.rack();
      const tgt = pick(this.coins.filter((c) => !c.in)), a = Math.atan2(p.pos.x - this.toW(0, 0.6).x, p.pos.z - this.toW(0, 0.6).z) - this.hd;
      this.str.x = Math.sin(a) * 0.27; this.str.z = Math.cos(a) * 0.27;
      const dx = tgt.x - this.str.x, dz = tgt.z - this.str.z, d = Math.hypot(dx, dz) || 1;
      this.str.vx = (dx / d) * 1.1; this.str.vz = (dz / d) * 1.1; this.hit = tgt;
      { const w = this.toW(0, 0.6); G.sfx.carrom?.(w); setTimeout(() => this.awake && G.sfx.carrom?.(w), 220 + Math.random() * 120); } // [audio] striker flick, then the coin
      if (Math.random() < 0.35) setTimeout(() => this.awake && say(pick(pl), pickOf(CARROM), 2), 900);
    }
    // tiny board physics
    const bodies = [this.str, ...this.coins.filter((c) => !c.in)];
    for (const c of bodies) {
      c.x += c.vx * dt; c.z += c.vz * dt; c.vx *= 1 - dt * 2.2; c.vz *= 1 - dt * 2.2;
      if (Math.abs(c.x) > 0.34) { c.x = Math.sign(c.x) * 0.34; c.vx *= -0.7; } if (Math.abs(c.z) > 0.34) { c.z = Math.sign(c.z) * 0.34; c.vz *= -0.7; }
      if (c !== this.str && Math.abs(c.x) > 0.3 && Math.abs(c.z) > 0.3) { c.in = true; c.m.visible = false; say(this.sp || this.pl[0], pickOf(CARROM), 1.6); }
    }
    if (this.hit && Math.hypot(this.str.x - this.hit.x, this.str.z - this.hit.z) < 0.04) {
      const h = this.hit; h.vx = this.str.vx * 0.9 + rand(-0.2, 0.2); h.vz = this.str.vz * 0.9 + rand(-0.2, 0.2); this.str.vx *= 0.2; this.str.vz *= 0.2; this.hit = null;
    }
    for (const c of this.coins) c.m.position.set(c.x, 0.645, c.z);
    this.set.striker.position.set(this.str.x, 0.645, this.str.z);
  }
}

// ---- Gali cricket --------------------------------------------------------------------
const GRAV = 9.8;
export class Cricket extends Scenario {
  constructor(x, z, o) {
    super('cricket', x, z, { hours: [7, 18], dry: true, lateInParkSt: false, ...o });
    // pitch along the street; stand it a little into the lane
    this.L = 11;
  }
  build() {
    this.wk = P.brickWicket(); this.wk.position.set(-this.L / 2, 0.08, 1); this.root.add(this.wk);
    this.wk2 = P.wicket(); this.wk2.position.set(this.L / 2 + 0.8, 0.08, 1); this.root.add(this.wk2);
    this.ball = P.ball(); this.ball.castShadow = true; G.scene.add(this.ball); this.ball.visible = false;
    this.b = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, live: false, held: null, stolen: false };
  }
  local(x, z) { return this.toW(x, z); }
  spawn() {
    const kid = (lx, lz, lh) => { const p = this.ped(Math.random() < 0.85 ? 'civ_m' : 'civ_f', lx, lz, lh, { scale: 0.66, outfit: Math.random() < 0.5 ? 'child' : undefined }); return p; };
    this.bat = kid(-this.L / 2 + 0.5, 1.2, Math.PI / 2); giveProp(this.bat, P.bat(), 'R');
    this.bowler = kid(this.L / 2 + 2.5, 1, -Math.PI / 2);
    this.keeper = kid(-this.L / 2 - 1.6, 1, Math.PI / 2);
    this.field = [kid(1, 3.2, -1.2), kid(-1.5, -0.6, 2)];
    this.kids = [this.bat, this.bowler, this.keeper, ...this.field];
    this.st = 'ready'; this.t = 2; this.ball.visible = true; this.holdBy(this.bowler); this.b.stolen = false; this.sulk = 0;
  }
  despawnExtra() { if (this.ball) { this.ball.visible = false; if (this.b.held === G.player) G.ui.toast('The children have given up on their ball.'); this.b.held = null; } }
  lost(p) { if (this.kids) this.kids = this.kids.filter((k) => k !== p); }
  holdBy(p) { this.b.held = p; this.b.live = false; }
  release() { this.b.held = null; this.b.live = true; }
  handPos(p) { const h = p.heading, sc = p.model.scale.y || 1; return { x: p.pos.x + Math.sin(h) * 0.3 - Math.cos(h) * 0.25 * sc, y: (p.pos.y || 0) + 1.0 * sc, z: p.pos.z + Math.cos(h) * 0.3 + Math.sin(h) * 0.25 * sc }; }
  throwTo(from, x, z, speed = 9) {
    const b = this.b, hp = this.handPos(from); this.release();
    b.x = hp.x; b.y = hp.y; b.z = hp.z;
    const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz) || 1, t = d / speed;
    b.vx = dx / t; b.vz = dz / t; b.vy = (GRAV * t) / 2 - (b.y - 0.9) / t;
  }
  update(dt) {
    const b = this.b, kids = this.kids || [], have = (k) => k && kids.includes(k);
    if (!have(this.bat) || !have(this.bowler)) { // game broken up
      if (!this.sulk && kids.length) { this.sulk = 1; say(kids[0], pickOf(CRICKET.sulk), 2.5); }
      if (b.held === G.player) this.stolenFrame(dt);
      this.physics(dt); return;
    }
    if (b.held === G.player) { this.stolenFrame(dt); this.physics(dt); return; }
    this.t -= dt;
    const bat = this.bat, bow = this.bowler, pitchW = (lx, lz) => this.toW(lx, lz);
    setPose(bat, 'play_cricket_bat'); if (bat._swing > 0) bat._swing -= dt * 3;
    if (bow._bowl > 0) bow._bowl -= dt * 1.6;
    const fieldIdle = () => { for (const f of [this.keeper, ...this.field]) if (have(f) && f.mode !== 'goto') { setPose(f, f === this.keeper ? 'squat' : 'watch'); face(f, bat.pos.x, bat.pos.z); } };
    switch (this.st) {
      case 'ready': {
        const home = pitchW(this.L / 2 + 2.5, 1);
        if (walkTo(bow, home.x, home.z, 2.5)) { face(bow, bat.pos.x, bat.pos.z); setPose(bow, 'idle'); if (this.t <= 0) { this.st = 'runup'; this.t = 1.3; } }
        else this.t = Math.max(this.t, 0.6);
        const bh = pitchW(-this.L / 2 + 0.5, 1.2); if (walkTo(bat, bh.x, bh.z, 2)) face(bat, home.x, home.z);
        for (const [f, lx, lz] of [[this.keeper, -this.L / 2 - 1.6, 1], [this.field[0], 1, 3.2], [this.field[1], -1.5, -0.4]]) if (have(f)) { const w = pitchW(lx, lz); if (walkTo(f, w.x, w.z, 2.5)) { setPose(f, f === this.keeper ? 'squat' : 'watch'); face(f, bat.pos.x, bat.pos.z); } }
        break;
      }
      case 'runup': {
        const r = pitchW(this.L / 2, 1);
        setPose(bow, 'bowl');
        if (walkTo(bow, r.x, r.z, 3.6) || this.t <= 0) {
          bow._bowl = 1; const tgt = pitchW(-this.L / 2 + 0.2 + rand(-0.1, 0.4), 1 + rand(-0.25, 0.25));
          this.throwTo(bow, tgt.x, tgt.z, 10); this.b.vy -= 1.8; // pitch it short so it bounces
          this.st = 'bowled'; this.t = 3;
        }
        fieldIdle();
        break;
      }
      case 'bowled': {
        fieldIdle();
        const d = Math.hypot(b.x - bat.pos.x, b.z - bat.pos.z);
        if (d < 1.1 && !this.swung) {
          this.swung = true; bat._swing = 1;
          if (Math.random() < 0.72) { // hit!
            const fwd = this.hW(Math.PI / 2), a = fwd + rand(-1.3, 1.3), sp = rand(6, 15), up = rand(2, 7);
            b.vx = Math.sin(a) * sp; b.vz = Math.cos(a) * sp; b.vy = up;
            G.sfx.bat?.(b);
            const big = sp > 12 && up > 5;
            say(bat, pickOf(big ? CRICKET.six : sp > 10 ? CRICKET.four : CRICKET.run), 2);
            this.st = 'chase'; this.t = 14;
          }
        }
        if (this.t <= 0 || (!b.live && !b.held) || Math.hypot(b.vx, b.vz) < 0.3 && b.y < 0.1) { this.st = 'collect'; this.t = 8; }
        // bowled: the ball reaches the stumps
        const wk = this.toW(-this.L / 2, 1);
        if (Math.hypot(b.x - wk.x, b.z - wk.z) < 0.25 && b.y < 0.5) { this.wk.rotation.z = 0.8; say(bow, pickOf(CRICKET.out), 2.4); for (const k of kids) if (k !== bat) setPose(k, 'cheer'); this.out = 3; this.st = 'collect'; this.t = 8; }
        break;
      }
      case 'chase': case 'collect': {
        this.swung = false;
        if (this.out > 0) { this.out -= dt; if (this.out <= 0) { this.wk.rotation.z = 0; this.rotate(); } }
        if (!b.held) {
          let best = null, bd = 1e9; // nearest fielder runs for the ball
          for (const f of [this.keeper, ...this.field, bow]) if (have(f)) { const d = Math.hypot(f.pos.x - b.x, f.pos.z - b.z); if (d < bd) { bd = d; best = f; } }
          if (best) { setPose(best, null); walkTo(best, b.x, b.z, 4.2); if (bd < 0.7 && b.y < 1.2) { this.holdBy(best); best.mode = 'stand'; setPose(best, 'catch'); } }
          for (const f of kids) if (f !== best && f !== bat) { setPose(f, 'watch'); face(f, b.x, b.z); }
        } else if (b.held !== bow) {
          const f = b.held; setPose(f, 'catch'); face(f, bow.pos.x, bow.pos.z);
          if (!this.tossT) this.tossT = 0.8; this.tossT -= dt;
          if (this.tossT <= 0) { this.tossT = 0; this.throwTo(f, bow.pos.x, bow.pos.z, 9); }
        } else { this.st = 'ready'; this.t = rand(1.5, 3); setPose(bow, 'idle'); }
        if (b.live && Math.hypot(b.x - bow.pos.x, b.z - bow.pos.z) < 0.8 && b.y < 1.8 && this.st !== 'ready') { this.holdBy(bow); }
        if (this.t <= 0 && !b.held) { // lost in a drain: a new ball from someone's pocket
          this.holdBy(bow); this.st = 'ready'; this.t = 2; say(bow, 'Doosri ball hai!', 2);
        }
        break;
      }
    }
    this.physics(dt);
  }
  rotate() { // the batter is out: swap with a fielder
    if (!this.field.length) return;
    const f = this.field.shift(); const oldBat = this.bat;
    for (const m of oldBat._lifeProps || []) drop(m); oldBat._lifeProps = [];
    setPose(oldBat, null); this.field.push(oldBat); this.bat = f; giveProp(f, P.bat(), 'R');
  }
  physics(dt) {
    const b = this.b, m = this.ball;
    if (b.held) {
      const h = b.held === G.player ? G.player : b.held;
      if (h === G.player) { const pp = G.playerPos(); b.x = pp.x + Math.sin(G.player.heading) * 0.3; b.y = 1.05; b.z = pp.z + Math.cos(G.player.heading) * 0.3; }
      else { const hp = this.handPos(h); b.x = hp.x; b.y = hp.y; b.z = hp.z; }
    } else if (b.live) {
      b.vy -= GRAV * dt;
      const nx = b.x + b.vx * dt, nz = b.z + b.vz * dt, ny = b.y + b.vy * dt;
      const wall = colH(nx, nz);
      if (wall > ny) { // bounce off a wall
        if (colH(nx, b.z) > ny) b.vx *= -0.5; else b.vz *= -0.5;
        if (Math.random() < 0.3 && this.bat) say(this.bat, pickOf(['Arre! Ghosh Babu ki khidki!', 'Wall pe laga!', 'Deewar ko mat maaro!']), 2);
      } else { b.x = nx; b.z = nz; }
      b.y = ny;
      const gy = groundY(b.x, b.z) + 0.05;
      if (b.y < gy) { b.y = gy; if (b.vy < -1) { b.vy = -b.vy * 0.55; G.sfx.ballBounce?.(b); } else b.vy = 0; b.vx *= 0.82; b.vz *= 0.82; }
      if (b.y <= gy + 0.01) { b.vx *= 1 - dt * 1.5; b.vz *= 1 - dt * 1.5; }
      if (Math.hypot(b.x - this.x, b.z - this.z) > 60) { b.live = false; }
    }
    m.position.set(b.x, b.y, b.z);
  }
  // ---- the player steals the ball ---------------------------------------------
  interact(pp) {
    const b = this.b; if (!this.awake || !this.ball || !this.ball.visible || G.player.vehicle) return null;
    if (b.held === G.player) return { label: 'E — Throw the ball back', act: () => this.giveBack() };
    if (Math.hypot(pp.x - b.x, pp.z - b.z) < 1.8 && b.y < 1.9 && (!b.held || b.held !== this.bat)) return { label: 'E — Steal the ball', act: () => this.steal() };
    return null;
  }
  steal() {
    this.b.held = G.player; this.b.live = false; this.stolenT = 0; this.cryT = 1; this.b.stolen = true;
    for (const k of this.kids || []) { setPose(k, 'shout'); }
    G.ui.toast('You pinched the kids’ ball. Press E to throw it back.');
  }
  stolenFrame(dt) {
    this.stolenT += dt; this.cryT -= dt;
    const pp = G.playerPos(), kids = this.kids || [];
    kids.forEach((k, i) => {
      const a = (i / Math.max(1, kids.length)) * 6.28 + this.stolenT * 0.2, tx = pp.x + Math.sin(a) * 2.2, tz = pp.z + Math.cos(a) * 2.2;
      if (Math.hypot(k.pos.x - this.x, k.pos.z - this.z) < 45) { walkTo(k, tx, tz, Math.hypot(k.pos.x - pp.x, k.pos.z - pp.z) > 5 ? 4.6 : 2); if (k.mode !== 'goto') { face(k, pp.x, pp.z); setPose(k, this.stolenT > 18 ? 'squat' : 'shout'); } }
    });
    if (this.cryT <= 0 && kids.length) { this.cryT = rand(1.6, 3.2); const k = pick(kids); say(k, pickOf(this.stolenT > 18 ? CRICKET.sulk : CRICKET.stolen), 2.2); }
    if (Math.hypot(pp.x - this.x, pp.z - this.z) > 55) { // gone: the kids give up and go home
      this.b.held = null; this.ball.visible = false; G.ui.toast('The children go home in tears. Shame on you.');
      for (const k of kids) { this.peds.splice(this.peds.indexOf(k), 1); release(k); }
      this.kids = []; this.disrupted = 90; this.scared = true;
    }
  }
  giveBack() {
    const bow = this.bowler && this.kids.includes(this.bowler) ? this.bowler : this.kids[0];
    if (!bow) { this.b.held = null; return; }
    this.throwTo(G.player, bow.pos.x, bow.pos.z, 8); this.b.stolen = false;
    for (const k of this.kids) setPose(k, 'cheer');
    say(bow, pickOf(CRICKET.thanks), 2.2);
    this.st = 'collect'; this.t = 8;
  }
}

// ---- Sadhu and beggars ------------------------------------------------------------------
export class Sadhu extends Scenario {
  constructor(x, z, o) { super('sadhu', x, z, { hours: [5, 22], ...o }); const f = this.fr.f, w = wallAlong(x, z, -f.x, -f.z, 9); if (w) { this.x = w.x + f.x * 0.9; this.z = w.z + f.z * 0.9; } }
  build() { this.root.add(P.sadhuSeat()); const t = P.trident(); t.position.set(-0.7, 0, -0.2); this.root.add(t); }
  spawn() { this.s = this.ped('civ_m', 0, 0, 0, { outfit: 'sadhu' }); setPose(this.s, 'pray'); this.t = 3; }
  update(dt) { if (!this.s || !this.peds.includes(this.s)) return; this.t -= dt; if (this.t <= 0) { this.t = rand(12, 25); say(this.s, pickOf(SADHU), 2.6); } }
  interact(pp) {
    if (!this.s || !this.peds.includes(this.s) || !near(pp, this.s.pos, 2.4) || G.player.vehicle) return null;
    return { label: 'E — Give the sadhu ₹1', act: () => { if (!pay(1)) return; say(this.s, pickOf(BLESS), 2.6); G.player.hp = Math.min(G.player.maxHp, G.player.hp + 5); G.ui.toast('The sadhu blesses you.'); } };
  }
}
export class Beggar extends Scenario {
  constructor(x, z, o) { super('beggar', x, z, o); const f = this.fr.f, w = wallAlong(x, z, -f.x, -f.z, 9); if (w) { this.x = w.x + f.x * 0.7; this.z = w.z + f.z * 0.7; } }
  build() { this.root.add(P.mat()); const b = P.bowl(); b.position.set(0.1, 0.05, 0.5); this.root.add(b); }
  spawn() { this.b = this.ped(Math.random() < 0.6 ? 'civ_m' : 'civ_f', 0, 0, 0, { outfit: 'beggar' }); setPose(this.b, 'beg'); this.t = 0; }
  update(dt) {
    const b = this.b; if (!b || !this.peds.includes(b)) return;
    this.t -= dt;
    const pp = G.playerPos();
    if (this.t <= 0 && near(pp, b.pos, 6) && !G.player.vehicle) { this.t = rand(7, 12); say(b, pickOf(BEGGAR), 2.8); }
  }
  interact(pp) {
    if (!this.b || !this.peds.includes(this.b) || !near(pp, this.b.pos, 2.2) || G.player.vehicle) return null;
    return { label: 'E — Give ₹1', act: () => { if (!pay(1)) return; say(this.b, pickOf(BLESS), 2.6); setPose(this.b, 'pray'); setTimeout(() => this.b && setPose(this.b, 'beg'), 2500); } };
  }
}

// ---- Porters: coolies carrying loads on their heads -------------------------------------
export class Porters extends Scenario {
  constructor(x, z, o) {
    super('porters', x, z, { hours: [6, 21], ...o });
    this.len = 0; for (let L = 40; L >= 10; L -= 5) { let ok = true; for (let s = -L / 2; s <= L / 2; s += 2) { const w = this.toW(s, 0); if (blocked(w.x, w.z)) { ok = false; break; } } if (ok) { this.len = L; break; } }
  }
  spawn() {
    if (this.len < 10) return;
    const n = Q() >= 2 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const p = this.ped('worker', -this.len / 2 + i * 3, rand(-0.3, 0.3), Math.PI / 2, { outfit: 'coolie' });
      p._leg = 1; p._load = giveProp(p, P.headLoad(pick(['sack', 'basket', 'trunk'])), 'head'); setPose(p, 'carry_head'); p._wait = i * 2.5;
    }
  }
  update(dt) {
    const pp = G.playerPos();
    for (const p of this.peds) {
      if (p._wait > 0) { p._wait -= dt; continue; }
      const t = this.toW(p._leg > 0 ? this.len / 2 : -this.len / 2, rand(-0.1, 0.1) + (p._leg > 0 ? 0 : 0.8));
      if (walkTo(p, p.dest && p.mode === 'goto' ? p.dest.x : t.x, p.dest && p.mode === 'goto' ? p.dest.z : t.z, p._load ? 1.15 : 1.5)) {
        p._leg = -p._leg; p._wait = rand(2, 5);
        if (p._load) { drop(p._load); p._lifeProps = []; p._load = null; setPose(p, null); }
        else { p._load = giveProp(p, P.headLoad(pick(['sack', 'basket', 'trunk'])), 'head'); setPose(p, 'carry_head'); }
      }
      if (p._load && near(pp, p.pos, 3) && Math.random() < dt * 0.5) say(p, pickOf(PORTER), 1.6);
    }
  }
}

// ---- A street performer with a crowd ring ------------------------------------------------
export class Performer extends Scenario {
  constructor(x, z, o) { super('performer', x, z, { hours: [10, 19], dry: true, ...o }); }
  build() { this.monkey = P.monkey(); this.monkey.position.set(0, 0.08, 2.2); this.root.add(this.monkey); }
  spawn() {
    this.m = this.ped('civ_m', 0, 1.4, 0, { outfit: 'madari' }); giveProp(this.m, P.drum(), 'L'); setPose(this.m, 'perform');
    const n = [3, 5, 7, 9][Q()];
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 0.15 + (i / Math.max(1, n - 1)) * Math.PI * 1.7, r = 2.6 + rand(0, 0.6);
      const lx = Math.sin(a) * r, lz = 2.2 + Math.cos(a) * r;
      const kid = Math.random() < 0.3;
      const p = this.ped(kid ? 'civ_m' : pick(['civ_m', 'civ_m', 'civ_f', 'worker']), lx, lz, 0, { scale: kid ? 0.7 : 1 });
      face(p, this.toW(0, 2.2).x, this.toW(0, 2.2).z); setPose(p, pick(['watch', 'watch', 'cheer']));
    }
    this.t = 2; this.monkey.visible = true;
  }
  despawnExtra() { if (this.monkey) this.monkey.visible = !this.awake ? true : this.monkey.visible; }
  update(dt) {
    this.t -= dt;
    const tt = G.clock;
    if (!this.m || !this.peds.includes(this.m)) { this.monkey.visible = false; return; }
    this.monkey.visible = true;
    this.monkey.position.y = 0.08 + Math.abs(Math.sin(tt * 5)) * 0.35; this.monkey.rotation.y = tt * 2.5;
    if (this.t <= 0) {
      this.t = rand(4, 8);
      if (Math.random() < 0.5) say(this.m, pickOf(PERFORMER), 2.4);
      else { const c = pick(this.peds.filter((p) => p !== this.m)); if (c) { say(c, pickOf(CROWD.cheer), 2); setPose(c, 'cheer'); setTimeout(() => this.peds.includes(c) && setPose(c, 'watch'), 2500); } }
    }
  }
  interact(pp) {
    if (!this.m || !this.peds.includes(this.m) || !near(pp, this.toW(0, 2.2), 4.2) || G.player.vehicle) return null;
    return { label: 'E — Toss the madari ₹1', act: () => { if (!pay(1)) return; say(this.m, 'Sahib ko salaam karo, Bandar!', 2.4); for (const p of this.peds) if (p !== this.m) setPose(p, 'cheer'); } };
  }
}

// ---- Balconies and rooftops ---------------------------------------------------------------
// They find the facade behind the anchor and the roof height with the world's collision.
function facade(sc) {
  const f = sc.fr.f, w = wallAlong(sc.x, sc.z, -f.x, -f.z, 12);
  if (!w) return null;
  const inX = w.x - f.x * 2.5, inZ = w.z - f.z * 2.5, h = colH(inX, inZ);
  return h >= 6 ? { w, h, inX, inZ } : null;
}
export class Balcony extends Scenario {
  constructor(x, z, o) { super('balcony', x, z, { hours: [6, 23], ...o }); this.fa = facade(this); if (this.fa) { this.x = this.fa.w.x; this.z = this.fa.w.z; } }
  build() {
    if (!this.fa) return;
    const b = P.balcony(3.0); b.position.set(0, 3.3, 0.5); this.root.add(b);
    if (this.rng() < 0.7) { const l = P.laundryLine(2.8, this.rng); l.position.set(0, 4.9, 0.95); this.root.add(l); this.line = l; }
  }
  spawn() {
    if (!this.fa) return;
    const n = this.rng() < 0.5 ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const p = this.ped(i ? 'civ_m' : pick(['civ_f', 'civ_m']), -0.8 + i * 1.5, 0.45, 0);
      p._y0 = 3.38; p._balc = true; setPose(p, this.line && i === 0 && this.rng() < 0.5 ? 'hang_laundry' : pick(['lean', 'idle', 'talk']));
    }
    this.t = rand(5, 10);
  }
  update(dt) {
    if (this.line) this.line.rotation.x = Math.sin(G.clock * 1.3 + this.x) * 0.12;
    this.t -= dt;
    if (this.t <= 0 && this.peds.length) { this.t = rand(8, 18); const p = pick(this.peds); if (p._lp !== 'hang_laundry') setPose(p, pick(['lean', 'idle', 'talk'])); }
    for (const p of this.peds) { p.mode = 'stand'; }
  }
}
export class Rooftop extends Scenario {
  constructor(kind, x, z, o) {
    super('roof_' + kind, x, z, { hours: kind === 'kite' ? [8, 18] : [6, 21], dry: kind === 'kite', ...o });
    this.kind = kind; this.fa = facade(this);
  }
  build() {
    if (!this.fa) return;
    // root sits on the roof just inside the parapet
    const f = this.fr.f; this.x = this.fa.w.x - f.x * 0.6; this.z = this.fa.w.z - f.z * 0.6; this.root.position.set(this.x, this.fa.h, this.z);
    if (this.kind === 'laundry') {
      this.lines = [];
      for (let i = 0; i < 2; i++) { const l = P.laundryLine(4, this.rng); l.position.set(0, 1.75, -1.2 - i * 1.3); this.root.add(l); this.lines.push(l); }
      const g = new THREE.Group(); this.root.add(g);
    }
    if (this.kind === 'kite') {
      this.kite = P.kite(this.rng); G.scene.add(this.kite); this.kite.visible = false;
      this.str = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: '#f4f0e0', transparent: true, opacity: 0.6 }));
      this.str.frustumCulled = false; G.scene.add(this.str); this.str.visible = false;
    }
  }
  spawn() {
    if (!this.fa) return;
    const y = this.fa.h;
    if (this.kind === 'kite') { const p = this.ped('civ_m', 0, -1, 0.3, { scale: 0.8 }); p._y0 = y; setPose(p, 'fly_kite'); this.kid = p; this.kite.visible = this.str.visible = true; }
    else if (this.kind === 'laundry') { const p = this.ped('civ_f', 0.5, -0.6, Math.PI, {}); p._y0 = y; setPose(p, 'hang_laundry'); }
    else { for (let i = 0; i < 2; i++) { const p = this.ped(pick(['civ_m', 'worker']), -0.6 + i * 1.1, -0.15, 0); p._y0 = y; setPose(p, i ? 'talk' : 'sit', { seated: true, seatY: 0.05 }); if (i) p._lpO = { seated: true, seatY: 0.05 }; } }
    this.t = rand(4, 9);
  }
  despawnExtra() { if (this.kite) this.kite.visible = this.str.visible = false; }
  update(dt) {
    const tt = G.clock;
    for (const p of this.peds) p.mode = 'stand';
    if (this.lines) for (const [i, l] of this.lines.entries()) l.rotation.x = Math.sin(tt * 1.4 + i) * 0.15;
    if (this.kite && this.kid && this.peds.includes(this.kid)) {
      const hx = this.kid.pos.x, hz = this.kid.pos.z, hy = this.fa.h + 1.6, f = this.fr.f;
      const kx = hx + f.x * 22 + Math.sin(tt * 0.7) * 5, kz = hz + f.z * 22 + Math.cos(tt * 0.5) * 5, ky = hy + 20 + Math.sin(tt * 1.1) * 3;
      this.kite.position.set(kx, ky, kz); this.kite.rotation.set(Math.sin(tt * 2) * 0.3, Math.atan2(hx - kx, hz - kz), Math.sin(tt * 1.7) * 0.5);
      const a = this.str.geometry.attributes.position; a.setXYZ(0, hx, hy, hz); a.setXYZ(1, kx, ky - 0.4, kz); a.needsUpdate = true;
    } else if (this.kite) this.kite.visible = this.str.visible = false;
    this.t -= dt;
    if (this.t <= 0 && this.kind === 'sitters' && this.peds.length) { this.t = rand(6, 14); const p = pick(this.peds); say(p, pickOf(['Upar se sab dikhta hai.', 'Hawa achhi hai aaj.', 'Dekho, police ki gaadi!', 'Bidi hai?']), 2.4); }
    if (this.t <= 0 && this.kind === 'kite' && this.kid) { this.t = rand(8, 16); say(this.kid, pickOf(['Bhoka-tta!', 'Dheel de! Dheel!', 'Kaat diya!']), 2.2); }
    if (this.t <= 0) this.t = 5;
  }
}

// ---- Wires with crows, pigeons on the ground ----------------------------------------------
export class Wires extends Scenario {
  constructor(x, z, o) { super('wires', x, z, { keepVisible: true, ...o }); }
  build() { const m = P.wirePoles(16); m.position.set(0, 0, 0.4); this.root.add(m); }
  spawn() {
    const per = []; for (let i = 0; i < 9; i++) { const lx = -7 + i * 1.7 + rand(-0.3, 0.3), w = this.toW(lx, 0.4 + (i % 2 ? 0.45 : -0.45)); per.push({ x: w.x, y: 6.68, z: w.z }); }
    this.flock = G.life.birds.flock('crow', per, [3, 5, 7, 9][Q()]);
  }
  sleep() { super.sleep(); if (this.flock) G.life.birds.removeFlock(this.flock); this.flock = null; }
  close() {}
  alarm() { if (this.flock) G.life.birds.scatter(this.flock, G.playerPos()); }
}
export class Pigeons extends Scenario {
  constructor(x, z, o) { super('pigeons', x, z, o); }
  spawn() {
    const per = []; for (let i = 0; i < 8; i++) { const w = this.toW(rand(-2.5, 2.5), rand(0, 2.5)); per.push({ x: w.x, y: groundY(w.x, w.z), z: w.z }); }
    this.flock = G.life.birds.flock('pigeon', per, [5, 8, 12, 16][Q()]);
  }
  sleep() { super.sleep(); if (this.flock) G.life.birds.removeFlock(this.flock); this.flock = null; }
  close() {}
  alarm() { if (this.flock) G.life.birds.scatter(this.flock, G.playerPos()); }
}

// ---- Street animals -------------------------------------------------------------------------
export class Herd extends Scenario {
  constructor(kind, x, z, o) { super('herd_' + kind, x, z, o); this.kind = kind; this.an = []; }
  spawn() {
    const n = this.kind === 'cow' ? [1, 1, 2, 3][Q()] : this.kind === 'dog' ? [1, 2, 3, 3][Q()] : [1, 2, 3, 3][Q()];
    const into = this.kind === 'cow' ? 3.5 : 1; // cows like the middle of the road
    const home = this.toW(0, into);
    for (let i = 0; i < n; i++) {
      const w = this.toW(rand(-3, 3), into + rand(-0.5, 0.5));
      if (blocked(w.x, w.z)) continue;
      const a = new Animal(this.kind, w.x, w.z, home);
      if (this.kind === 'cow' && (i === 0 || Math.random() < 0.4)) a.lie = rand(20, 70);
      this.an.push(a);
    }
  }
  sleep() { super.sleep(); for (const a of this.an) if (!a.removed) a.remove(); this.an = []; }
  close() {}
  alarm(pos) { for (const a of this.an) if (!a.dead) a.flee(pos, rand(5, 10)); }
}

export const near2 = near; export { dist, hold, despawn, alive };
