import * as THREE from 'three';
import { G } from './state.js';
import { rand, pick, clamp, dist, turnTo, lerp, mat } from './util.js';
import { X, Z, HALF, CELL, N, pv, rm, collide, colH, los, clampWorld, rayHitWorld, groundY, blocked, districtAt, DNAMES } from './world.js';
import { Ped, makeChar, animChar, showWeapon, ARJUN, panic } from './actors.js';
import { Vehicle, nearestVehicle } from './vehicles.js';

export const WEAPONS = {
  fist: { name: 'Fists', melee: true, dmg: 15, range: 1.9, rate: 0.4 },
  lathi: { name: 'Lathi', melee: true, dmg: 36, range: 2.6, rate: 0.58 },
  revolver: { name: 'Webley Revolver', dmg: 40, range: 75, rate: 0.4, clip: 6, spread: 0.012 },
  rifle: { name: 'Lee-Enfield Rifle', dmg: 95, range: 190, rate: 1.0, clip: 5, spread: 0.003 },
  tommy: { name: 'Thompson Gun', dmg: 25, range: 65, rate: 0.085, clip: 30, spread: 0.03 },
  bomb: { name: 'Desi Bomb', thrown: true, rate: 0.9 },
};
export const WORDER = ['fist', 'lathi', 'revolver', 'rifle', 'tommy', 'bomb'];
export const HOSPITAL = pv(8, 4, -1), CHOWKI = pv(8, 9, -1), SAFEHOUSE = pv(4, 4, -1);

// ---- Effects ---------------------------------------------------------------
const parts = [], tracers = [];
let flash, rainPts;
function softTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
function initFx() {
  const t = softTex();
  for (let i = 0; i < 150; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.visible = false; G.scene.add(s);
    parts.push({ s, life: 0 });
  }
  for (let i = 0; i < 24; i++) {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xffe9a8, transparent: true }));
    l.visible = false; l.frustumCulled = false; G.scene.add(l); tracers.push({ l, life: 0 });
  }
  flash = new THREE.PointLight(0xffc070, 0, 40); G.scene.add(flash);
  const rg = new THREE.BufferGeometry(), rp = [];
  for (let i = 0; i < 1400; i++) rp.push(rand(-35, 35), rand(0, 30), rand(-35, 35));
  rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3));
  rainPts = new THREE.Points(rg, new THREE.PointsMaterial({ color: 0xa8b8c8, size: 0.09, transparent: true, opacity: 0.7 }));
  rainPts.visible = false; rainPts.frustumCulled = false; G.scene.add(rainPts);
}
let pi = 0;
function spawn(x, y, z, color, size, life, vy, grow, add, vx = 0, vz = 0) {
  const p = parts[pi = (pi + 1) % parts.length];
  p.s.position.set(x, y, z); p.s.material.color.set(color); p.s.material.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending;
  p.s.scale.setScalar(size); p.s.visible = true; p.life = p.max = life; p.vy = vy; p.grow = grow; p.vx = vx; p.vz = vz; p.size = size;
}
Object.assign(G.fx, {
  smoke: (p, s = 1, dark = false) => spawn(p.x + rand(-0.3, 0.3), 1.2, p.z + rand(-0.3, 0.3), dark ? '#26221f' : '#8a8680', s, 1.6, 1.8, 1.4, false),
  fire: (p, s = 1) => spawn(p.x + rand(-0.8, 0.8), 1 + rand(1), p.z + rand(-0.8, 0.8), pick(['#ff8a1f', '#ffc23f', '#ff5a1f']), s, 0.5, 2.5, 0.8, true),
  blood: (p) => { for (let i = 0; i < 3; i++) spawn(p.x, 1.2, p.z, '#7a0f0f', 0.28, 0.45, -1, 0.2, false, rand(-1.5, 1.5), rand(-1.5, 1.5)); },
  spark: (v) => { for (let i = 0; i < 3; i++) spawn(v.x, v.y, v.z, '#ffd98a', 0.22, 0.25, rand(1, 3), 0, true, rand(-2, 2), rand(-2, 2)); spawn(v.x, v.y, v.z, '#b0a898', 0.5, 0.6, 0.6, 1, false); },
  tracer: (a, b) => {
    const t = tracers.find((q) => q.life <= 0) || tracers[0];
    const pa = t.l.geometry.attributes.position; pa.setXYZ(0, a.x, a.y, a.z); pa.setXYZ(1, b.x, b.y, b.z); pa.needsUpdate = true;
    t.l.visible = true; t.life = 0.07;
  },
  flash: (x, y, z, i) => { flash.position.set(x, y, z); flash.intensity = i; },
  boom: (p, r) => {
    for (let i = 0; i < 16; i++) spawn(p.x + rand(-r, r) * 0.35, 0.5 + rand(2.5), p.z + rand(-r, r) * 0.35, pick(['#ff8a1f', '#ffc23f', '#ff5a1f', '#fff0b0']), rand(2, 4.5), rand(0.4, 0.9), rand(1, 5), 3, true);
    for (let i = 0; i < 8; i++) spawn(p.x + rand(-r, r) * 0.4, 1 + rand(3), p.z + rand(-r, r) * 0.4, '#2a2623', rand(3, 5), rand(1.5, 2.6), rand(2, 4), 2, false);
    G.fx.flash(p.x, 3, p.z, 900);
  },
});
function updateFx(dt) {
  for (const p of parts) {
    if (p.life <= 0) continue;
    p.life -= dt;
    if (p.life <= 0) { p.s.visible = false; continue; }
    p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
    p.s.scale.setScalar(p.size + (p.max - p.life) * p.grow); p.s.material.opacity = Math.min(1, (p.life / p.max) * 1.6);
  }
  for (const t of tracers) if (t.life > 0) { t.life -= dt; t.l.material.opacity = t.life / 0.07; if (t.life <= 0) t.l.visible = false; }
  flash.intensity *= Math.exp(-14 * dt);
  rainPts.visible = G.rain;
  if (G.rain) {
    const a = rainPts.geometry.attributes.position, c = G.camera.position;
    for (let i = 0; i < a.count; i++) { let y = a.getY(i) - 34 * dt; if (y < 0) y += 30; a.setY(i, y); }
    a.needsUpdate = true; rainPts.position.set(c.x, c.y - 12, c.z);
  }
}

// ---- Player ----------------------------------------------------------------
export function initGame() {
  initFx();
  const ch = makeChar(ARJUN, 'arjun'); G.scene.add(ch.g); // [chars] Arjun's look
  G.player = {
    ch, model: ch.g, pos: ch.g.position, heading: 0, hp: 100, maxHp: 100, vehicle: null, lastVehicle: null, dead: false,
    owned: { fist: true }, ammo: { revolver: 0, rifle: 0, tommy: 0, bomb: 0 }, clip: { revolver: 0, rifle: 0, tommy: 0 },
    cur: 'fist', cool: 0, punch: 0, reload: 0, phase: 0, vy: 0, faceT: 0, speed: 0, god: 0,
    damage(n, from) {
      if (this.dead || G.cutscene || this.god > 0) return;
      this.hp -= n; G.ui.hurt(); G.cam.shake = Math.max(G.cam.shake, 0.12);
      if (this.ch.c && this.hp > 0 && !this.vehicle) this.ch.c.hit(n > 30); // [chars]
      if (this.hp <= 0) { this.hp = 0; G.playerDown('wasted'); }
    },
  };
  G.playerPos = () => (G.player.vehicle ? G.player.vehicle.pos : G.player.pos);
  G.playerSpeed = () => (G.player.vehicle ? Math.abs(G.player.vehicle.fs) : G.player.speed);
  initShops();
}
export function giveWeapon(w, n = 0) {
  const p = G.player;
  if (w !== 'bomb' && !p.owned[w]) { p.owned[w] = true; if (WEAPONS[w].clip) { p.clip[w] = WEAPONS[w].clip; } p.cur = w; showWeapon(p.ch, w); }
  if (w === 'bomb') p.owned.bomb = true;
  if (n) p.ammo[w] = (p.ammo[w] || 0) + n;
}
function switchWeapon(w) {
  const p = G.player;
  if (!p.owned[w] || (w === 'bomb' && p.ammo.bomb <= 0)) return;
  p.cur = w; p.reload = 0; showWeapon(p.ch, w); G.sfx.click();
}

G.enterVehicle = (v) => {
  const p = G.player;
  if (v.locked) { G.ui.toast('It is locked.'); return; }
  if (v.driver && v.ai) {
    const lx = Math.cos(v.heading), lz = -Math.sin(v.heading), cop = v.type === 'police' || v.type === 'armylorry';
    const d = new Ped(cop ? 'police' : v.type === 'tonga' ? 'worker' : 'civ_m', v.pos.x - lx * 2.2, v.pos.z - lz * 2.2, { mode: cop ? 'hostile' : 'flee' });
    if (cop) G.crime(4); else { d.from = { x: v.pos.x, z: v.pos.z }; d.fleeT = 10; if (Math.random() < 0.5) G.crime(1); }
  }
  if (v.occupants && !v.mission) v.occupants = 0;
  v.ai = null; v.driver = true; p.vehicle = v; p.lastVehicle = v; p.model.visible = false; G.cam.idle = 9;
  G.sfx.door();
};
G.exitVehicle = (force) => {
  const p = G.player, v = p.vehicle; if (!v) return;
  const lx = Math.cos(v.heading), lz = -Math.sin(v.heading), w = v.spec.r + 1.1;
  const opts = [[lx * w, lz * w], [-lx * w, -lz * w], [-Math.sin(v.heading) * (v.spec.len / 2 + 1.2), -Math.cos(v.heading) * (v.spec.len / 2 + 1.2)]];
  let o = opts.find(([ox, oz]) => !blocked(v.pos.x + ox, v.pos.z + oz)) || opts[0];
  p.pos.set(v.pos.x + o[0], 0, v.pos.z + o[1]); clampWorld(p.pos, 0.5);
  const sp = Math.abs(v.fs);
  p.vehicle = null; v.driver = false; p.model.visible = true; p.heading = v.heading;
  if (!force && sp > 9) p.damage(sp * 1.4, null);
  G.sfx.door();
};

const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _t = new THREE.Vector3();
function hitscan(o, d, range, minT) {
  let best = rayHitWorld(o, d, range), hit = null;
  const sphere = (cx, cy, cz, r) => {
    const ox = cx - o.x, oy = cy - o.y, oz = cz - o.z, t = ox * d.x + oy * d.y + oz * d.z;
    if (t < minT || t > best) return false;
    return ox * ox + oy * oy + oz * oz - t * t < r * r ? ((best = t), true) : false;
  };
  for (const p of G.peds) { if (p.dead || p.riding) continue; if (sphere(p.pos.x, 1.4, p.pos.z, 0.42) | sphere(p.pos.x, 0.6, p.pos.z, 0.42)) hit = p; }
  for (const v of G.vehicles) { if (v === G.player.vehicle || v.dead) continue; if (sphere(v.pos.x, 1.0, v.pos.z, v.spec.r + 0.45)) hit = v; }
  for (const t of G.targets) { if (t.hp > 0 && sphere(t.pos.x, 1.5, t.pos.z, t.r)) hit = t; }
  return { t: best, hit };
}
function attack() {
  const p = G.player, w = WEAPONS[p.cur];
  if (p.cool > 0 || p.reload > 0) return;
  const yaw = G.cam.yaw;
  if (w.melee) {
    if (p.vehicle) return;
    p.cool = w.rate; p.punch = 1; p.faceT = 0.5; p.heading = yaw;
    let best = null, bd = w.range;
    for (const q of G.peds) {
      if (q.dead || q.riding) continue;
      const dx = q.pos.x - p.pos.x, dz = q.pos.z - p.pos.z, d = Math.hypot(dx, dz);
      if (d < bd && (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / (d || 1) > 0.25) { bd = d; best = q; }
    }
    if (best) { best.damage(w.dmg * rand(0.85, 1.2), p); G.sfx.punch(p.pos, true); if (p.cur === 'lathi') G.cam.shake = 0.08; } else G.sfx.swing();
    return;
  }
  if (w.thrown) {
    if (p.vehicle || p.ammo.bomb <= 0) return;
    p.cool = w.rate; p.punch = 1; p.faceT = 0.5; p.ammo.bomb--;
    G.camera.getWorldDirection(_d);
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat('#2a2420')); mesh.position.set(p.pos.x, 1.6, p.pos.z); G.scene.add(mesh);
    G.projectiles.push({ mesh, vx: _d.x * 17, vy: _d.y * 17 + 5.5, vz: _d.z * 17, life: 2.6 });
    if (p.ammo.bomb <= 0) switchWeapon('fist');
    return;
  }
  if (p.clip[p.cur] <= 0) { if (p.ammo[p.cur] > 0) startReload(); else { G.sfx.click(); p.cool = 0.3; } return; }
  p.clip[p.cur]--; p.cool = w.rate; p.faceT = 0.7; if (!p.vehicle) p.heading = yaw;
  if (p.ch.c && !p.vehicle) p.ch.c.shoot(); // [chars]
  G.camera.getWorldDirection(_d); _d.x += rand(-1, 1) * w.spread; _d.y += rand(-1, 1) * w.spread; _d.z += rand(-1, 1) * w.spread; _d.normalize();
  _o.copy(G.camera.position);
  if (G.touch) { // aim assist: snap to the nearest threat near the centre of the screen
    let best = 0.9, tgt = null;
    for (const q of G.peds) {
      if (q.dead || q.riding || (q.mode !== 'hostile' && q.faction !== 'enemy')) continue;
      _t.set(q.pos.x - _o.x, 1.2 - _o.y, q.pos.z - _o.z); const dq = _t.length(); if (dq > w.range) continue;
      const c = _t.dot(_d) / dq; if (c > best && los(_o.x, _o.z, q.pos.x, q.pos.z)) { best = c; tgt = q; }
    }
    if (tgt) { _d.set(tgt.pos.x - _o.x + rand(-1, 1) * w.spread * 20, 1.2 - _o.y, tgt.pos.z - _o.z + rand(-1, 1) * w.spread * 20).normalize(); G.cam.yaw = turnTo(G.cam.yaw, Math.atan2(_d.x, _d.z), 0.25); }
  }
  const pp = G.playerPos(), minT = Math.hypot(_o.x - pp.x, _o.z - pp.z) * 0.8 + (p.vehicle ? 2 : 0.4);
  const r = hitscan(_o, _d, w.range, minT);
  _t.copy(_o).addScaledVector(_d, r.t);
  const mx = pp.x + Math.sin(yaw) * 0.7, mz = pp.z + Math.cos(yaw) * 0.7;
  G.fx.tracer(new THREE.Vector3(mx, 1.45, mz), _t.clone()); G.fx.flash(mx, 1.5, mz, 60); G.sfx.shot(p.cur, pp);
  G.cam.pitch += 0.008; G.cam.shake = Math.max(G.cam.shake, p.cur === 'rifle' ? 0.12 : 0.05);
  if (r.hit instanceof Ped) r.hit.damage(w.dmg * rand(0.9, 1.15), p);
  else if (r.hit instanceof Vehicle) { r.hit.hp -= w.dmg * 0.45; G.fx.spark(_t); if (r.hit.driver && r.hit.ai === 'traffic' && Math.random() < 0.3) G.crime(1); }
  else if (r.hit) { r.hit.damage(w.dmg * 0.5); G.fx.spark(_t); }
  else if (r.t < w.range) G.fx.spark(_t);
  panic(pp, 45);
  for (const q of G.peds) if (!q.dead && q.faction === 'police' && !q.mission && dist(q.pos, pp) < 55) { if (Math.random() < 0.25) G.crime(1); break; }
  for (const q of G.peds) if (!q.dead && q.guard && q.mode === 'stand' && dist(q.pos, pp) < 60) q.alert();
  if (p.clip[p.cur] <= 0 && p.ammo[p.cur] > 0) startReload();
}
function startReload() {
  const p = G.player, w = WEAPONS[p.cur];
  if (!w.clip || p.reload > 0 || p.clip[p.cur] >= w.clip || p.ammo[p.cur] <= 0) return;
  p.reload = p.cur === 'tommy' ? 1.8 : 1.3; G.sfx.reload();
  if (p.ch.c) p.ch.c.reload(); // [chars]
}
function finishReload() {
  const p = G.player, w = WEAPONS[p.cur], n = Math.min(w.clip - p.clip[p.cur], p.ammo[p.cur]);
  p.clip[p.cur] += n; p.ammo[p.cur] -= n;
}

G.explode = (pos, r, dmg, byPlayer) => {
  const pl = G.player, pp = G.playerPos();
  G.fx.boom(pos, r); G.sfx.boom(pos);
  const dp = dist(pos, pp);
  G.cam.shake = Math.max(G.cam.shake, clamp(1.2 - dp / 40, 0, 0.9));
  for (const p of G.peds) { const d = dist(p.pos, pos); if (d < r) p.damage(dmg * (1 - d / r) + 12, byPlayer ? pl : null); }
  for (const v of G.vehicles) { if (v.dead) continue; const d = dist(v.pos, pos); if (d < r + 1.5 && d > 0.01) v.hp -= dmg * (1 - d / (r + 1.5)) * 1.3; }
  for (const t of G.targets) { const d = dist(t.pos, pos); if (t.hp > 0 && d < r + t.r) t.damage(dmg * (1 - d / (r + t.r + 2))); }
  if (!pl.vehicle && dp < r) pl.damage(dmg * 0.5 * (1 - dp / r), null);
  panic(pos, 70);
  if (byPlayer) G.crime(2);
};

function updatePlayer(dt) {
  const p = G.player, k = G.keys, cut = G.cutscene;
  p.cool -= dt; p.god -= dt; p.faceT -= dt;
  if (p.punch > 0) p.punch = Math.max(0, p.punch - dt * 3.4);
  if (p.dead) { if (!p.ch.c) p.model.rotation.x = Math.max(-1.5708, p.model.rotation.x - dt * 5); return; } // [chars] skinned bodies play a death clip
  if (p.reload > 0) { p.reload -= dt; if (p.reload <= 0) finishReload(); }
  if (!cut) {
    for (let i = 0; i < 6; i++) if (G.pressed['Digit' + (i + 1)]) switchWeapon(WORDER[i]);
    if (G.mouse.wheel) {
      const own = WORDER.filter((w) => p.owned[w] && (w !== 'bomb' || p.ammo.bomb > 0));
      switchWeapon(own[(own.indexOf(p.cur) + Math.sign(G.mouse.wheel) + own.length) % own.length]);
    }
    if (G.pressed.KeyR) startReload();
    if (G.pressed.KeyF) { if (p.vehicle) G.exitVehicle(); else { const v = nearestVehicle(p.pos, 2.4); if (v) G.enterVehicle(v); } }
    if (G.mouse.l && (!p.vehicle || p.cur === 'revolver' || p.cur === 'tommy')) attack();
  }
  if (p.vehicle) {
    p.pos.copy(p.vehicle.pos); p.speed = 0;
    if (G.pressed.KeyH) p.vehicle.horn();
    if (G.pressed.KeyQ) G.sfx.radio();
    return;
  }
  let mx = 0, mz = 0;
  if (!cut) { mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + G.axis.x; mz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + G.axis.y; }
  const yaw = G.cam.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw);
  let dx = fx * mz - fz * mx, dz = fz * mz + fx * mx;
  const len = Math.hypot(dx, dz), aiming = G.mouse.r && WEAPONS[p.cur].clip && !cut;
  p.aiming = aiming;
  if (len > 0) {
    dx /= len; dz /= len;
    const sp = aiming ? 2.6 : k.ShiftLeft || k.ShiftRight || Math.hypot(G.axis.x, G.axis.y) > 0.92 ? 7.4 : 4.7;
    p.speed = sp;
    if (!aiming && p.faceT <= 0) p.heading = turnTo(p.heading, Math.atan2(dx, dz), 13 * dt);
    p.pos.x += dx * sp * dt; p.pos.z += dz * sp * dt; p.phase += sp * dt * 2.0;
  } else p.speed = 0;
  if (aiming || p.faceT > 0) p.heading = turnTo(p.heading, yaw, 16 * dt);
  collide(p.pos, 0.4); clampWorld(p.pos, 0.5);
  const gy = groundY(p.pos.x, p.pos.z);
  if (G.pressed.Space && p.pos.y <= gy + 0.01 && !cut) p.vy = 5.2;
  p.vy -= 15 * dt; p.pos.y += p.vy * dt;
  if (p.pos.y <= gy) { p.pos.y = gy; p.vy = 0; }
  p.model.rotation.set(0, p.heading, 0);
  animChar(p.ch, { phase: p.phase, amp: p.speed > 5 ? 1.0 : p.speed > 0 ? 0.6 : 0, punch: p.punch, aim: aiming || (p.faceT > 0 && WEAPONS[p.cur].clip), carry: p.cur === 'lathi', speed: p.speed, air: p.pos.y > gy + 0.25 }); // [chars] speed, air
}

function updateCamera(dt) {
  const p = G.player, c = G.cam, cam = G.camera, v = p.vehicle;
  {
    c.yaw -= G.mouse.dx * 0.0024; c.pitch = clamp(c.pitch - G.mouse.dy * 0.0022, -1.2, 0.55);
    if (G.mouse.dx || G.mouse.dy) c.idle = 0; else c.idle += dt;
  }
  let want = 4.4, side = 0.55, ty = 1.6;
  if (v) {
    want = v.spec.cam; side = 0; ty = 1.9;
    if (c.idle > 1.2 && Math.abs(v.fs) > 2) { c.yaw = turnTo(c.yaw, v.heading + (v.fs < -1 ? Math.PI : 0), 2.6 * dt); c.pitch = lerp(c.pitch, -0.2, 2 * dt); }
  } else if (p.aiming) { want = 2.3; side = 0.75; }
  c.dist = lerp(c.dist || want, want, 1 - Math.exp(-8 * dt));
  const cp = Math.cos(c.pitch), lx = Math.sin(c.yaw) * cp, ly = Math.sin(c.pitch), lz = Math.cos(c.yaw) * cp;
  const pp = G.playerPos(), tx = pp.x - Math.cos(c.yaw) * side, tz = pp.z + Math.sin(c.yaw) * side, tyy = pp.y + ty;
  let d = c.dist;
  for (let t = 0.6; t < c.dist; t += 0.35) { const y = tyy - ly * t; if (y < 0.3 || colH(tx - lx * t, tz - lz * t) > y) { d = Math.max(0.5, t - 0.4); break; } }
  const sh = c.shake; c.shake = Math.max(0, sh - dt * 1.6);
  cam.position.set(tx - lx * d + rand(-sh, sh), Math.max(0.35, tyy - ly * d + rand(-sh, sh)), tz - lz * d + rand(-sh, sh));
  cam.lookAt(tx + lx * 20, tyy + ly * 20, tz + lz * 20);
  const fov = (p.aiming && !v ? 44 : 62) + (v ? clamp(Math.abs(v.fs) * 0.35, 0, 12) : 0);
  if (Math.abs(cam.fov - fov) > 0.1) { cam.fov = lerp(cam.fov, fov, 1 - Math.exp(-7 * dt)); cam.updateProjectionMatrix(); }
}

// ---- Police heat -----------------------------------------------------------
const THRESH = [1, 3, 7, 13, 22];
let copT = 0, arrestT = 0, bellT = 0;
G.crime = (n) => {
  if (G.cutscene || G.noCrime || G.player.dead) return;
  G.crimePts = Math.min(30, G.crimePts + n); G.unseen = 0;
  const w = THRESH.filter((t) => G.crimePts >= t).length;
  if (w > G.wanted) { G.wanted = w; G.sfx.alarm(); }
};
G.setHeat = (l) => { if (l <= 0) return clearHeat(); G.crimePts = Math.max(G.crimePts, THRESH[l - 1]); G.wanted = Math.max(G.wanted, l); G.unseen = 0; };
G.copWeapon = () => (G.wanted <= 1 ? 'lathi' : G.wanted === 2 ? (Math.random() < 0.5 ? 'lathi' : 'revolver') : G.wanted >= 4 && Math.random() < 0.6 ? 'rifle' : 'revolver');
export function clearHeat() {
  G.wanted = 0; G.crimePts = 0; G.unseen = 0; arrestT = 0;
  for (const p of G.peds) if (!p.dead && p.faction === 'police' && !p.mission && p.mode === 'hostile') { p.mode = 'wander'; p.aiming = false; p.initCorner(); }
  for (const v of G.vehicles) if (v.cop && v.ai === 'chase') v.nearestTraffic();
}
function updateHeat(dt) {
  if (G.wanted <= 0) return;
  const pl = G.player, pp = G.playerPos(), w = G.wanted;
  let seen = false, foot = 0, cars = 0, near = false;
  for (const p of G.peds) {
    if (p.dead || p.faction !== 'police' || p.mission || p.mode !== 'hostile') continue;
    foot++;
    const d = dist(p.pos, pp);
    if (d < 80 && los(p.pos.x, p.pos.z, pp.x, pp.z)) seen = true;
    if (d < (pl.vehicle ? 3.6 : 1.95)) near = true;
  }
  for (const v of G.vehicles) if (v.cop && v.ai === 'chase' && !v.dead) { cars++; if (dist(v.pos, pp) < 80 && los(v.pos.x, v.pos.z, pp.x, pp.z)) seen = true; }
  if (seen) G.unseen = 0; else G.unseen += dt;
  if (G.unseen > 9 + w * 4) { clearHeat(); G.ui.toast('You lost the police.'); return; }
  if (cars) { bellT -= dt; if (bellT <= 0) { bellT = 0.55; G.sfx.bell(); } }
  if (G.cutscene) return;
  copT -= dt;
  if (copT <= 0) {
    copT = 2.2;
    if (cars < [0, 0, 1, 2, 3, 4][w]) spawnCopCar(pp, w);
    else if (foot < [0, 2, 3, 4, 5, 6][w] && !pl.vehicle) spawnCopFoot(pp, w);
  }
  if (w <= 2 && near && (!pl.vehicle || Math.abs(pl.vehicle.fs) < 1.5)) { arrestT += dt; if (arrestT > 2) G.playerDown('busted'); }
  else arrestT = Math.max(0, arrestT - dt * 0.6);
}
function spawnCopCar(pp, w) {
  const i0 = Math.round((pp.x + HALF) / CELL), j0 = Math.round((pp.z + HALF) / CELL);
  for (let k = 0; k < 8; k++) {
    const o = pick([[2, 0], [-2, 0], [0, 2], [0, -2], [2, 1], [-1, 2], [1, -2], [-2, -1]]), i = i0 + o[0], j = j0 + o[1];
    if (i < 0 || i > N || j < 0 || j > N) continue;
    const x = X(i), z = Z(j);
    if (G.vehicles.some((v) => Math.hypot(v.pos.x - x, v.pos.z - z) < 10)) continue;
    const army = w >= 5 && Math.random() < 0.6;
    const v = new Vehicle(army ? 'armylorry' : 'police', x, z, Math.atan2(pp.x - x, pp.z - z), { ai: 'chase', ambient: true, occupants: army ? 4 : 2, occKind: army ? 'soldier' : 'police' });
    v.cop = true; return;
  }
}
function spawnCopFoot(pp, w) {
  for (let k = 0; k < 8; k++) {
    const a = rand(6.283), d = rand(45, 75), x = pp.x + Math.sin(a) * d, z = pp.z + Math.cos(a) * d;
    if (blocked(x, z) || z > 448 || Math.abs(x) > 460 || z < -460) continue;
    if (k < 5 && los(x, z, pp.x, pp.z)) continue;
    const s = w >= 5 && Math.random() < 0.5;
    new Ped(s ? 'soldier' : 'police', x, z, { mode: 'hostile', weapon: s ? 'rifle' : G.copWeapon() }); return;
  }
}

let downT = 0, downKind = '';
G.playerDown = (kind) => {
  const p = G.player; if (p.dead) return;
  p.dead = true; downT = 3.6; downKind = kind;
  if (p.vehicle) G.exitVehicle(true);
  if (kind === 'busted') p.model.rotation.x = 0;
  if (p.ch.c) { if (kind === 'busted') p.ch.c.surrender(); else p.ch.c.die(); } // [chars]
  G.ui.banner(kind === 'busted' ? 'ARRESTED' : 'KHATAM', kind === 'busted' ? 'The Raj has you.' : 'You are finished.', kind === 'busted' ? '#6fa3ff' : '#c9402f', 3.4);
  G.sfx.fail();
  if (G.onPlayerDown) G.onPlayerDown(kind);
};
function updateDown(dt) {
  const p = G.player; if (!p.dead) return;
  if (downKind === 'busted') p.model.rotation.x = 0;
  downT -= dt;
  if (downT < 0.6) G.ui.fade(1);
  if (downT > 0) return;
  const at = downKind === 'busted' ? CHOWKI : HOSPITAL;
  for (let i = G.peds.length - 1; i >= 0; i--) { const q = G.peds[i]; if (!q.mission && q.faction === 'police') q.remove(); }
  for (let i = G.vehicles.length - 1; i >= 0; i--) if (G.vehicles[i].cop) G.vehicles[i].remove();
  clearHeat();
  p.dead = false; p.hp = p.maxHp; p.pos.set(at.x, 0, at.z); p.model.rotation.set(0, 0, 0); p.god = 3;
  let fee = Math.floor(G.money * 0.1);
  if (downKind === 'busted') { fee += Math.min(G.money - fee, 20); p.owned = { fist: true, lathi: p.owned.lathi }; p.ammo = { revolver: 0, rifle: 0, tommy: 0, bomb: 0 }; p.clip = { revolver: 0, rifle: 0, tommy: 0 }; p.cur = 'fist'; showWeapon(p.ch, 'fist'); }
  G.money -= fee; G.time = (G.time + 300) % 1440;
  G.ui.fade(0);
  G.ui.toast(downKind === 'busted' ? `Bail and "fees": ₹${fee}. The police kept your guns.` : `King Edward Hospital bill: ₹${fee}.`);
}

// ---- Pickups, markers, shops, side jobs ------------------------------------
const PCOL = { money: '#3fae5a', ammo: '#b8b8c0', health: '#e0453a', item: '#ffd23f', pamphlet: '#f4f1e6' };
const pkG = new THREE.BoxGeometry(0.42, 0.42, 0.42);
G.addPickup = (o) => {
  const m = new THREE.Mesh(pkG, new THREE.MeshBasicMaterial({ color: o.color || PCOL[o.type] }));
  if (o.type === 'item') m.scale.setScalar(1.7); if (o.type === 'pamphlet') m.scale.set(0.9, 1.2, 0.1);
  m.position.set(o.x, 0.8, o.z); G.scene.add(m);
  const pk = { ...o, mesh: m, life: o.keep ? Infinity : 70 }; G.pickups.push(pk); return pk;
};
export function removePickup(pk) { G.scene.remove(pk.mesh); const i = G.pickups.indexOf(pk); if (i >= 0) G.pickups.splice(i, 1); }
function updatePickups(dt) {
  const p = G.player, pp = G.playerPos(), r = p.vehicle ? 3.2 : 1.5;
  for (let i = G.pickups.length - 1; i >= 0; i--) {
    const k = G.pickups[i];
    k.mesh.rotation.y += dt * 2.4; k.mesh.position.y = 0.8 + Math.sin(G.clock * 3 + i) * 0.12;
    k.life -= dt;
    if (k.life <= 0) { removePickup(k); continue; }
    if (p.dead || Math.hypot(k.x - pp.x, k.z - pp.z) > r + (k.type === 'item' ? 2.2 : 0)) continue;
    if (k.type === 'money') { G.money += k.n; G.ui.toast(`+ ₹${k.n}`); G.sfx.cash(); }
    else if (k.type === 'ammo') { if (!p.owned[k.weapon]) giveWeapon(k.weapon, 0); p.ammo[k.weapon] += k.n; G.ui.toast(`${WEAPONS[k.weapon].name} +${k.n}`); G.sfx.pickup(); }
    else if (k.type === 'health') { p.hp = Math.min(p.maxHp, p.hp + k.n); G.sfx.pickup(); }
    else if (k.type === 'pamphlet') {
      G.save.pamphlets.push(k.id); G.money += 10; G.sfx.pickup();
      const n = G.save.pamphlets.length;
      G.ui.toast(n >= PAMPHLETS.length ? 'All banned pamphlets found! The movement sends ₹500.' : `Banned pamphlet ${n}/${PAMPHLETS.length}  + ₹10`);
      if (n >= PAMPHLETS.length) G.money += 500;
    } else G.sfx.pickup();
    if (k.onPick) k.onPick();
    removePickup(k);
  }
  for (let i = G.projectiles.length - 1; i >= 0; i--) {
    const b = G.projectiles[i], m = b.mesh.position;
    b.vy -= 16 * dt; m.x += b.vx * dt; m.y += b.vy * dt; m.z += b.vz * dt; b.life -= dt;
    if (m.y < 0.15 || colH(m.x, m.z) > m.y || b.life <= 0) { G.scene.remove(b.mesh); G.projectiles.splice(i, 1); G.explode({ x: m.x, z: m.z }, 8, 170, true); }
  }
}
const ringG = new THREE.CylinderGeometry(1, 1, 1, 28, 1, true);
G.addMarker = (o) => {
  const m = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: o.color || '#ffd23f', transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false }));
  m.position.set(o.x, (o.h || 1.6) / 2, o.z); m.scale.set(o.r || 1.6, o.h || 1.6, o.r || 1.6); G.scene.add(m);
  const mk = { ...o, mesh: m, remove() { G.scene.remove(m); const i = G.markers.indexOf(mk); if (i >= 0) G.markers.splice(i, 1); } };
  G.markers.push(mk); return mk;
};

const PAMPHLETS = [pv(7, 1), pv(2, 3, 1), pv(0, 6), pv(3, 5, 1), pv(6, 4), pv(9, 2, 1), pv(11, 5), pv(7, 7, 1), pv(4, 9), pv(1, 10, 1), pv(10, 9), pv(8, 11, 1),
  { x: X(4), z: 512 }, { x: X(8), z: 512 }, { x: X(9) + 36, z: Z(4) + 30 }];
export function placePamphlets() {
  for (const k of G.pickups.filter((q) => q.type === 'pamphlet')) removePickup(k);
  PAMPHLETS.forEach((p, id) => { if (!G.save.pamphlets.includes(id)) G.addPickup({ type: 'pamphlet', id, x: p.x, z: p.z, keep: true }); });
}

const SHOPS = [
  { ...SAFEHOUSE, type: 'safe', name: 'Your kholi (safehouse)', ch: '⌂', color: '#7fd67f' },
  { ...pv(3, 11, -1), type: 'gun', name: "Lala's Godown — arms", ch: '⚔', color: '#ff9a5a' },
  { ...pv(4, 7, -1), type: 'tailor', name: 'Empire Tailors', ch: '✂', color: '#c9a0ff' },
  { ...pv(9, 5, -1), type: 'tailor', name: 'Civil Lines Outfitters', ch: '✂', color: '#c9a0ff' },
  { ...pv(6, 6, 1), type: 'dhaba', name: 'Irani Chai & Dhaba', ch: '☕', color: '#ffd9a0' },
  { ...pv(7, 11, 1), type: 'dhaba', name: 'Bunder Dhaba', ch: '☕', color: '#ffd9a0' },
  { ...pv(1, 5, 1), type: 'dhaba', name: 'Mill Gate Dhaba', ch: '☕', color: '#ffd9a0' },
  { ...rm(2, 8), type: 'garage', name: 'Ustad Motor Garage', ch: '⚙', color: '#9ad0ff', r: 5 },
  { ...rm(9, 2), type: 'garage', name: 'Cantonment Motor Works', ch: '⚙', color: '#9ad0ff', r: 5 },
];
function initShops() {
  for (const s of SHOPS) { G.addMarker({ x: s.x, z: s.z, r: s.r || 1.5, h: 1.2, color: s.color }); G.blips.push({ x: s.x, z: s.z, ch: s.ch, color: s.color, small: true, name: s.name }); }
}
function buy(price, fn) { return () => { if (G.money < price) { G.ui.toast('Not enough rupees.'); G.sfx.click(); return; } G.money -= price; fn(); G.sfx.cash(); }; }
function shopItems(s) {
  const p = G.player, mi = G.save.mission, it = [];
  if (s.type === 'safe') return [
    { label: 'Save game', act: () => { G.saveGame(); G.ui.toast('Game saved.'); } },
    { label: 'Sleep 8 hours (heal and save)', act: () => { G.time = (G.time + 480) % 1440; p.hp = p.maxHp; G.saveGame(); G.ui.toast('You slept. Game saved.'); G.ui.closeMenu(); } },
  ];
  if (s.type === 'dhaba') return [
    { label: 'Cutting chai  (+25 health)', price: 1, act: buy(1, () => { p.hp = Math.min(p.maxHp, p.hp + 25); }) },
    { label: 'Full thali  (full health)', price: 3, act: buy(3, () => { p.hp = p.maxHp; }) },
  ];
  if (s.type === 'tailor') return [
    { label: 'New clothes — the police will not know you', price: 15, act: buy(15, () => { if (p.ch.c) p.ch.c.restyle(G.chars.look(pick(['bengali', 'babu', 'lungiwala', 'student', 'muslim']))); else p.ch.P.body.material = mat(pick(['#efe8d6', '#c9b79a', '#9aa886', '#8aa0b0', '#d9c49a', '#b03a5a'])); showWeapon(p.ch, p.cur); clearHeat(); G.ui.closeMenu(); }) }, // [chars] a new outfit
  ];
  if (s.type === 'garage') return [
    { label: 'Repair this vehicle', price: 25, act: buy(25, () => { if (p.vehicle) p.vehicle.hp = p.vehicle.maxHp; G.ui.closeMenu(); }) },
  ];
  if (!p.owned.lathi) it.push({ label: 'Lathi', price: 8, act: buy(8, () => giveWeapon('lathi')) });
  if (mi >= 4) { if (!p.owned.revolver) it.push({ label: 'Webley Revolver', price: 120, act: buy(120, () => giveWeapon('revolver', 12)) }); it.push({ label: 'Revolver rounds × 12', price: 10, act: buy(10, () => { p.ammo.revolver += 12; }) }); }
  if (mi >= 7) { if (!p.owned.rifle) it.push({ label: 'Lee-Enfield Rifle', price: 400, act: buy(400, () => giveWeapon('rifle', 10)) }); it.push({ label: 'Rifle rounds × 10', price: 18, act: buy(18, () => { p.ammo.rifle += 10; }) }); }
  if (mi >= 9) { if (!p.owned.tommy) it.push({ label: 'Thompson Gun', price: 1200, act: buy(1200, () => giveWeapon('tommy', 60)) }); it.push({ label: 'Thompson drum × 50', price: 60, act: buy(60, () => { p.ammo.tommy += 50; }) }); }
  if (mi >= 6) it.push({ label: 'Desi bombs × 3', price: 45, act: buy(45, () => giveWeapon('bomb', 3)) });
  if (it.length < 2) it.push({ label: '"Come back when Bala Dada vouches for you."', act: () => {} });
  return it;
}
function updateShops() {
  if (G.cutscene || G.player.dead) return;
  const p = G.player, pp = G.playerPos();
  for (const s of SHOPS) {
    const g = s.type === 'garage';
    if (Math.hypot(s.x - pp.x, s.z - pp.z) > (s.r || 1.5) + 0.6 || g !== !!p.vehicle) continue;
    G.ui.prompt(`E — ${s.name}`);
    if (G.pressed.KeyE) G.ui.menu(s.name, () => shopItems(s));
    return;
  }
}

// Fare job: carry passengers in a saloon or tonga.
const fare = { on: false, stage: 0, pos: null, blip: null, mk: null, t: 0, d: 0 };
function fareTarget(min, max) {
  const pp = G.playerPos();
  for (let k = 0; k < 40; k++) { const q = pv(Math.floor(rand(0, 12)), Math.floor(rand(1, 12)), pick([-1, 1])), d = Math.hypot(q.x - pp.x, q.z - pp.z); if (d > min && d < max && !blocked(q.x, q.z)) return q; }
  return pv(5, 6);
}
function fareSet(stage) {
  if (fare.blip) { G.blips.splice(G.blips.indexOf(fare.blip), 1); fare.mk.remove(); fare.blip = null; }
  fare.stage = stage; if (!stage) { fare.on = false; G.ui.objective(''); return; }
  fare.pos = stage === 1 ? fareTarget(60, 220) : fareTarget(200, 520);
  const rd = { x: fare.pos.x, z: fare.pos.z - Math.sign(fare.pos.z - Z(Math.round((fare.pos.z + HALF) / CELL))) * 4 };
  fare.pos = rd; fare.t = 0; fare.d = dist(rd, G.playerPos());
  fare.blip = { x: rd.x, z: rd.z, ch: stage === 1 ? '☻' : '⚑', color: '#7fd6ff' }; G.blips.push(fare.blip);
  fare.mk = G.addMarker({ x: rd.x, z: rd.z, r: 5, h: 1.4, color: '#7fd6ff' });
  G.ui.objective(stage === 1 ? 'SAWARI: pick up the passenger' : `SAWARI: drive the passenger to ${DNAMES[districtAt(rd.x, rd.z)]}`);
}
function updateFare(dt) {
  const p = G.player, v = p.vehicle, ok = v && ['sedan', 'tonga', 'roadster', 'limo'].includes(v.type);
  if (G.missionActive()) { if (fare.on) { fareSet(0); } return; }
  if (!fare.on) { if (ok && G.pressed.KeyT) { fare.on = true; fareSet(1); G.ui.toast('Sawari job started. Press T to stop.'); } return; }
  if (!ok || G.pressed.KeyT || p.dead) { fareSet(0); G.ui.toast('Sawari job over.'); return; }
  fare.t += dt;
  if (dist(fare.pos, v.pos) < 6.5 && Math.abs(v.fs) < 2.5) {
    if (fare.stage === 1) fareSet(2);
    else { const pay = Math.max(2, Math.round(fare.d / 28 + Math.max(0, 6 - fare.t / (fare.d / 9)) * 1.5)); G.money += pay; G.ui.toast(`Fare paid: ₹${pay}`); G.sfx.cash(); fareSet(1); }
  }
}

// ---- Sky and time ----------------------------------------------------------
let sun, hemi, lamp, lastDistrict = '';
const cN = new THREE.Color('#0d1428'), cD = new THREE.Color('#b4cddb'), cS = new THREE.Color('#e9a366'), cR = new THREE.Color('#6f7f8c'), sky = new THREE.Color();
export function initSky() {
  hemi = new THREE.HemisphereLight(0xdfe8f0, 0x8a7a5c, 1.4); G.scene.add(hemi);
  sun = new THREE.DirectionalLight(0xfff0d0, 2.4); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); const s = sun.shadow.camera; s.left = s.bottom = -75; s.right = s.top = 75; s.near = 10; s.far = 420; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.5;
  G.scene.add(sun, sun.target);
  lamp = new THREE.SpotLight(0xffe2a8, 0, 60, 0.5, 0.6, 1.2); G.scene.add(lamp, lamp.target); // headlights / lantern at night
  G.scene.fog = new THREE.Fog(0xb4cddb, 90, 620); G.scene.background = sky;
}
function updateSky(dt) {
  G.time = (G.time + dt) % 1440;
  const a = (G.time / 1440) * 6.2832 - 1.5708, el = Math.sin(a), df = clamp((el + 0.12) / 0.4, 0, 1);
  G.night = 1 - df;
  sky.copy(cN).lerp(cD, df).lerp(cS, 4 * df * (1 - df) * 0.75); if (G.rain) sky.lerp(cR, 0.6 * df + 0.1);
  G.scene.fog.color.copy(sky); G.scene.fog.far = G.rain ? 330 : 620;
  hemi.intensity = 0.42 + df * 1.1; hemi.color.setRGB(0.55 + df * 0.35, 0.62 + df * 0.3, 0.9);
  sun.intensity = (df > 0.02 ? df * 2.5 : 0.35) * (G.rain ? 0.55 : 1); sun.color.setRGB(1, df > 0.02 ? 0.82 + df * 0.14 : 0.85, df > 0.02 ? 0.62 + df * 0.25 : 1.2);
  const day = el > -0.12, ca = Math.cos(a) * (day ? 1 : -1), sy = Math.max(0.28, Math.abs(el));
  const pp = G.playerPos();
  sun.target.position.set(pp.x, 0, pp.z); sun.position.set(pp.x + ca * 150, sy * 190, pp.z + 70);
  const v = G.player.vehicle, h = v ? v.heading : G.player.heading, fx = Math.sin(h), fz = Math.cos(h);
  lamp.intensity = G.night > 0.4 ? (v ? 900 : 120) * G.night : 0;
  lamp.position.set(pp.x + fx * (v ? 1.5 : 0.2), v ? 1.3 : 2.4, pp.z + fz * (v ? 1.5 : 0.2)); lamp.target.position.set(pp.x + fx * 16, 0, pp.z + fz * 16);
  const d = districtAt(pp.x, pp.z);
  if (d !== lastDistrict) { lastDistrict = d; G.ui.district(DNAMES[d]); }
}

export function updateGame(dt) {
  updatePlayer(dt);
  updateHeat(dt);
  updateDown(dt);
  updatePickups(dt);
  updateShops();
  updateFare(dt);
  updateSky(dt);
  updateFx(dt);
  const v = G.player.vehicle;
  G.sfx.engine(v ? Math.abs(v.fs) : 0, !!v && !v.dead, v && v.type === 'tonga');
}
/** Step rendering quality down when frames are slow (phones, old laptops). */
let qEma = 16, qLevel = 0, qCool = 5;
export function adaptQuality(dt) {
  qEma += (dt * 1000 - qEma) * 0.05; qCool -= dt;
  if (qCool > 0 || qEma < 36 || qLevel >= 3) return;
  qLevel++; qCool = 4; qEma = 20;
  const r = G.renderer;
  if (qLevel === 1) r.setPixelRatio(1);
  else if (qLevel === 2) { sun.castShadow = false; r.shadowMap.autoUpdate = false; }
  else { r.setPixelRatio(0.7); G.camera.far = 700; G.camera.updateProjectionMatrix(); }
}
export { updateCamera };
