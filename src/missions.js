import * as THREE from 'three';
import { G } from './state.js';
import { dist, clamp, mat, rand } from './util.js';
import { PLACES, roadPoint, pavementPoint } from './map/nav.js'; // [city] places of Calcutta replace the grid
import { Ped } from './actors.js';
import { Vehicle, laneRoute } from './vehicles.js';
import { giveWeapon, removePickup, clearHeat, SAFEHOUSE } from './game.js';

// ---- Mission engine --------------------------------------------------------
// Missions are async scripts. Every wait goes through until(), which the game
// loop polls; failing the mission rejects whatever the script is waiting on.
class Fail extends Error {}
const M = { def: null, idx: -1, failing: null, waiters: [], watchers: [], ents: [], blips: [], markers: [], pickups: [], targets: [], timer: null };
let giver = null, giverT = 0, retry = null;

G.missionActive = () => !!M.def;
const until = (pred) => new Promise((res, rej) => M.waiters.push({ pred, res, rej }));
function failMission(reason) {
  if (!M.def || M.failing) return;
  M.failing = reason;
  const w = M.waiters; M.waiters = [];
  for (const x of w) x.rej(new Fail(reason));
}
G.onPlayerDown = (kind) => failMission(kind === 'busted' ? 'You were arrested.' : 'You died.');
const pp = () => G.playerPos();

const A = {
  until,
  wait: (s) => { const t = G.clock + s; return until(() => G.clock >= t); },
  async talk(lines) { G.cutscene = true; G.ui.dialog(lines); await until(() => !G.ui.dialogActive()); G.cutscene = false; },
  chat: (lines) => G.ui.dialog(lines, true),
  async card(t, x) { G.cutscene = true; G.ui.card(t, x); await until(() => !G.ui.cardActive()); G.cutscene = false; },
  obj: (t) => G.ui.objective(t),
  tip: (t) => G.ui.tip(t),
  blip(target, ch = '●', color = '#ffd23f') {
    const b = target.pos ? { ent: target, ch, color } : { x: target.x, z: target.z, ch, color };
    G.blips.push(b); M.blips.push(b); return b;
  },
  unblip(b) { let i = G.blips.indexOf(b); if (i >= 0) G.blips.splice(i, 1); i = M.blips.indexOf(b); if (i >= 0) M.blips.splice(i, 1); },
  /** Wait for the player to reach pos. o: veh (that vehicle), anyVeh, foot, stop, ch. */
  async goto(pos, r = 5, o = {}) {
    const mk = G.addMarker({ x: pos.x, z: pos.z, r, h: 1.8 }); M.markers.push(mk);
    const b = A.blip(pos, o.ch || '●');
    await until(() => {
      const p = G.player;
      if (p.dead || dist(pp(), pos) > r) return false;
      if ((o.veh && p.vehicle !== o.veh) || (o.anyVeh && !p.vehicle) || (o.foot && p.vehicle)) return false;
      return !(o.stop && G.playerSpeed() > 3);
    });
    mk.remove(); A.unblip(b); G.sfx.pickup();
  },
  async race(points, r = 12) { for (let i = 0; i < points.length; i++) { A.obj(`Checkpoint ${i + 1} of ${points.length}`); await A.goto(points[i], r, { ch: '◎' }); } },
  ped(kind, x, z, o = {}) { const p = new Ped(kind, x, z, { mission: true, mode: 'stand', ...o }); M.ents.push(p); return p; },
  veh(type, x, z, h, o = {}) { const v = new Vehicle(type, x, z, h, { mission: true, ...o }); M.ents.push(v); return v; },
  async dead(list, ch = '✖') {
    const bs = list.map((e) => A.blip(e, ch, '#ff5a4a'));
    await until(() => { for (let i = 0; i < list.length; i++) if (list[i].dead && bs[i]) { A.unblip(bs[i]); bs[i] = null; } return list.every((e) => e.dead); });
  },
  async enter(v) { const b = A.blip(v, '▣', '#7fd6ff'); await until(() => G.player.vehicle === v); A.unblip(b); },
  timer(s) { M.timer = s; },
  stopTimer() { M.timer = null; G.ui.timer(null); },
  failIf(pred, reason) { const w = { pred, reason }; M.watchers.push(w); return w; },
  unwatch(w) { const i = M.watchers.indexOf(w); if (i >= 0) M.watchers.splice(i, 1); },
  setTime(h) { G.time = h * 60; },
  rain(b) { G.rain = b; },
  give: giveWeapon,
  heat: (n) => G.setHeat(n),
  async collect(points, ch, msg) {
    let left = points.length;
    for (const p of points) {
      const b = A.blip(p, ch, '#ffd23f');
      M.pickups.push(G.addPickup({ type: 'item', x: p.x, z: p.z, keep: true, onPick: () => { left--; A.unblip(b); if (msg) G.ui.toast(`${msg} ${points.length - left}/${points.length}`); } }));
    }
    await until(() => left === 0);
  },
  /** A destructible stockpile. */
  target(x, z) {
    const g = new THREE.Group();
    for (const [dx, dy, dz, s] of [[-1.1, 0.7, -0.8, 1.4], [0.5, 0.7, -0.9, 1.4], [-0.4, 0.7, 0.8, 1.4], [1.2, 0.6, 0.7, 1.2], [-0.3, 2.0, -0.4, 1.3], [0.7, 1.9, 0.3, 1.1]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(dy > 1 ? '#9b7a4e' : '#8a6a42')); b.position.set(dx, dy, dz); b.rotation.y = rand(0.5); b.castShadow = true; g.add(b);
    }
    g.position.set(x, 0, z); G.scene.add(g);
    const t = { pos: { x, z }, r: 2.6, hp: 200, dead: false, mesh: g, damage(n) { this.hp -= n; if (this.hp <= 0 && !this.dead) { this.dead = true; G.fx.boom(this.pos, 5); G.sfx.boom(this.pos); g.scale.y = 0.35; g.traverse((o) => { if (o.material) o.material = mat('#1b1815'); }); } } };
    G.targets.push(t); M.targets.push(t); return t;
  },
};

function cleanup() {
  G.cutscene = false; G.noCrime = false; G.rain = false;
  G.ui.clearDialog(); A.stopTimer(); G.ui.meter(null); G.ui.objective(''); G.ui.tip('');
  for (const b of [...M.blips]) A.unblip(b);
  for (const m of M.markers) m.remove();
  for (const k of M.pickups) if (G.pickups.includes(k)) removePickup(k);
  for (const t of M.targets) { G.scene.remove(t.mesh); const i = G.targets.indexOf(t); if (i >= 0) G.targets.splice(i, 1); }
  for (const e of M.ents) {
    e.mission = false;
    if (e instanceof Ped) { e.guard = false; e.invulnerable = false; if (!e.dead && e.mode !== 'hostile') { e.riding = false; e.model.visible = true; e.mode = 'wander'; e.initCorner(); } }
    else { e.ambient = true; e.locked = false; e.minHp = 0; if (e.ai === 'route') { e.ai = null; e.driver = false; } }
  }
  M.def = null; M.waiters = []; M.watchers = []; M.ents = []; M.markers = []; M.pickups = []; M.targets = []; M.blips = [];
  giverT = 4;
}
async function start(idx) {
  const def = MISSIONS[idx];
  M.def = def; M.idx = idx; M.failing = null;
  removeGiver();
  G.ui.banner(def.title, def.sub, '#ffcf3f', 3.6);
  try {
    await def.run(A);
    G.money += def.reward; G.save.mission = Math.max(G.save.mission, idx + 1);
    G.ui.banner('MISSION PASSED', `+ ₹${def.reward}`, '#9be08a', 5); G.sfx.pass();
    cleanup(); G.saveGame();
    if (def.unlock) G.ui.toast(def.unlock);
  } catch (e) {
    if (!(e instanceof Fail)) console.error(e);
    if (e.message === 'Left.') { cleanup(); return; }
    if (!G.player.dead) { G.ui.banner('MISSION FAILED', e.message, '#c9402f', 5); G.sfx.fail(); } else G.ui.toast('Mission failed: ' + e.message);
    cleanup();
    retry = { idx, t: 25 };
  }
}
function removeGiver() { if (!giver) return; giver.mk.remove(); const i = G.blips.indexOf(giver.blip); if (i >= 0) G.blips.splice(i, 1); giver = null; }
function placeGiver() {
  removeGiver();
  const def = MISSIONS[G.save.mission]; if (!def) return;
  giver = { def, mk: G.addMarker({ x: def.at.x, z: def.at.z, r: 1.7, h: 2.2, color: '#ffcf3f' }), blip: { x: def.at.x, z: def.at.z, ch: def.ch, color: '#ffcf3f', name: def.title } };
  G.blips.push(giver.blip);
}
export function resetMissions() { retry = null; if (M.def) { failMission('Left.'); } removeGiver(); giverT = 0.1; }
export function startMission(i) { G.save.mission = i; return start(i); }

export function updateMissions(dt) {
  if (!M.def) {
    if (retry && !G.player.dead && !G.menuOpen) { // quick retry: no long walk back
      retry.t -= dt;
      G.ui.prompt(G.touch ? 'USE — retry the mission' : 'Y — retry the mission');
      if (G.pressed.KeyY || (G.touch && G.pressed.KeyE)) {
        const def = MISSIONS[retry.idx], p = G.player; retry = null;
        if (p.vehicle) G.exitVehicle(true);
        clearHeat(); p.hp = p.maxHp; p.pos.set(def.at.x, 0, def.at.z + 1.5);
        start(G.save.mission = Math.min(G.save.mission, MISSIONS.indexOf(def)));
        return;
      }
      if (retry.t <= 0) retry = null;
    }
    if (giverT > 0) { giverT -= dt; if (giverT <= 0) placeGiver(); return; }
    if (!giver || G.player.dead || G.player.vehicle || G.menuOpen) return;
    if (dist(G.player.pos, giver.def.at) < 2.1) { if (G.wanted > 0) G.ui.prompt('Lose the police first'); else start(G.save.mission); }
    return;
  }
  if (M.timer !== null) { M.timer -= dt; G.ui.timer(M.timer); if (M.timer <= 0) return failMission('Out of time.'); }
  for (const w of M.watchers) if (w.pred()) return failMission(w.reason);
  for (let i = M.waiters.length - 1; i >= 0; i--) {
    const w = M.waiters[i]; if (!w) continue;
    if (w.pred()) { M.waiters.splice(M.waiters.indexOf(w), 1); w.res(); }
    if (M.failing) return;
  }
}

// ---- Places ----------------------------------------------------------------
// [city] mission places come from PLACES (src/map/nav.js)
const STATION = PLACES.howrah_station, IMRAN = PLACES.imran_house, BALA = PLACES.bhola_godown, MILL = PLACES.seth_gaddi, VILLA = PLACES.seth_mansion;
const PRESS = PLACES.college_st_press, CHOWK = PLACES.burrabazar_chowk;
const rp = (p, dx = 0, dz = 0) => roadPoint(p.x + dx, p.z + dz); // nearest point on a drivable road
const F = (x, z, w) => { const q = pavementPoint(x, z, 0, 30); return q ? [q.x, q.z, w] : [x, z, w]; }; // a free spot near (x, z)
const QX = (t) => -395 + (t - 470), QZ = 937; // Kidderpore south quay, where the Varuna is berthed
const E = Math.PI / 2, W = -Math.PI / 2;
const foe = (A, kind, list, o = {}) => list.map(([x, z, w]) => A.ped(kind, x, z, { ...o, ...(w !== undefined ? { weapon: w } : {}) }));

// ---- The campaign ----------------------------------------------------------
export const MISSIONS = [
  {
    title: 'GHAR WAPSI', sub: 'Homecoming', ch: 'I', at: STATION, reward: 25, unlock: 'Safehouse unlocked: save and sleep at your kholi (⌂).',
    async run(A) {
      A.setTime(8);
      const imran = A.ped('imran', STATION.x + 2.5, STATION.z + 0.6, { name: 'Imran' }); imran.face = G.player.pos;
      await A.card('SURYAPUR · 1940', 'The Empire is at war in Europe.\nHere rice is rationed, the mills run day and night,\nand every man is selling something.\n\nArjun Rane comes home after two years in jail\nfor a riot he did not start.');
      await A.talk([['Imran', 'Arjun bhai! Two years inside and you still walk like you own the platform.'], ['Arjun', 'They took two years, Imran. Not my legs.'], ['Imran', 'Come. I borrowed a lorry. Do not ask from whom.']]);
      const lp = rp(STATION, 30, 0), lorry = A.veh('lorry', lp.x, lp.z, lp.heading);
      const w = A.failIf(() => lorry.dead, 'The lorry was destroyed.');
      imran.mode = 'follow'; imran.face = null;
      A.obj('Get in the lorry'); A.tip('<b>F</b> — enter or leave a vehicle<br><b>W A S D</b> — drive &nbsp; <b>Space</b> — handbrake<br><b>Mouse</b> — look around');
      await A.enter(lorry);
      A.obj('Drive home to your chawl in Girangaon'); A.tip('Follow the <b>●</b> on the round map.<br><b>M</b> opens the full map. Keep left — this is the Raj.');
      A.chat([['Imran', 'City has changed. Black market in everything — sugar, kerosene, even cloth.'], ['Imran', 'And the moneylender Girdhari has been at your Aai\'s door every week.']]);
      const home = rp(SAFEHOUSE);
      await A.goto(home, 8, { veh: lorry, stop: true });
      A.unwatch(w);
      A.obj('Get out of the lorry'); await A.until(() => !G.player.vehicle);
      await A.talk([['Imran', 'There. Girdhari\'s collectors, right on time.'], ['Arjun', 'Then they can collect from me.']]);
      const g = foe(A, 'thug', [F(home.x + 13, home.z - 8), F(home.x + 16, home.z - 6)], { mode: 'hostile', hp: 70 });
      A.obj("Beat Girdhari's men"); A.tip('<b>Left click</b> — punch<br><b>Shift</b> — sprint &nbsp; <b>Space</b> — jump');
      await A.dead(g);
      await A.talk([['Imran', 'Ha! Jail food did you good.'], ['Arjun', 'I need work, Imran. Real money. Aai\'s debt will not pay itself.'], ['Imran', 'Then come see me tomorrow. I know a man at the docks.']]);
    },
  },
  {
    title: 'DOCK WAGES', sub: 'Bunder Docks', ch: 'I', at: IMRAN, reward: 150, unlock: "Lala's Godown (⚔) at the docks now sells to you.",
    async run(A) {
      const im = A.ped('imran', IMRAN.x + 1.6, IMRAN.z + 1.2); im.face = G.player.pos;
      await A.talk([['Imran', 'Honest work pays four annas a day. Bala Dada pays in rupees.'], ['Arjun', 'Bala. The dock boss.'], ['Imran', 'He runs every coolie on the Bunder. Say Imran sent you. And do not stare at his turban.']]);
      const bala = A.ped('bala', BALA.x + 1.6, BALA.z + 1.4); bala.face = BALA;
      A.obj('Meet Bala Dada at Bunder Docks'); A.tip('Take any vehicle with <b>F</b>. Stealing one in front of the police earns stars.');
      await A.goto(BALA, 3, { foot: true, ch: 'B' });
      await A.talk([['Bala', 'So you are the one who did two years and gave no names. I like a quiet man.'], ['Bala', 'A lorry of Manchester cloth sits on the quay under Company guard. I want it in my godown in Mill Lands.'], ['Bala', 'Take this lathi. The guards carry the same.']]);
      A.give('lathi');
      const L = rp(PLACES.kidderpore_dock);
      const lorry = A.veh('lorry', L.x, L.z, L.heading);
      foe(A, 'guard', [F(L.x - 7, L.z + 6), F(L.x + 8, L.z + 6), F(L.x + 2, L.z - 8)], { weapon: 'lathi', guard: true, alertR: 15 });
      A.failIf(() => lorry.dead, 'The lorry was destroyed.');
      A.obj('Steal the cloth lorry from the quay');
      await A.enter(lorry);
      A.heat(2);
      A.obj("Drive the lorry to Bala's godown in Mill Lands"); A.chat([['Arjun', 'Company guards and a police whistle. Welcome home.']]);
      await A.goto(rp(MILL), 8, { veh: lorry, stop: true });
      if (G.wanted > 0) { A.obj('Lose the police before you unload'); A.tip('Break their line of sight until the stars blink out — or buy new clothes at a tailor (✂).'); await A.until(() => G.wanted === 0); }
      await A.talk([['Bala', 'Not a bolt of cloth missing. Imran did not lie about you.'], ['Bala', 'Come to the docks again. There is always work for a man who does not ask questions.']]);
    },
  },
  {
    title: 'HAFTA', sub: 'Protection money', ch: 'B', at: BALA, reward: 200,
    async run(A) {
      const bala = A.ped('bala', BALA.x + 1.6, BALA.z + 1.4); bala.face = G.player.pos;
      await A.talk([['Bala', 'The Kaala Paani boys are taking hafta from my stalls in Purana Bazaar. My stalls.'], ['Arjun', 'How many?'], ['Bala', 'Enough to make it interesting. Their leader Kaliya comes at noon. Break bones, not stalls.']]);
      A.give('lathi');
      A.obj('Go to the chowk in Purana Bazaar');
      await A.goto(CHOWK, 17);
      const t1 = foe(A, 'thug', [F(CHOWK.x + 12, CHOWK.z + 4, 'lathi'), F(CHOWK.x - 11, CHOWK.z + 7), F(CHOWK.x + 5, CHOWK.z - 13, 'lathi'), F(CHOWK.x - 7, CHOWK.z - 12)], { mode: 'hostile' });
      A.obj('Break the Kaala Paani gang'); A.tip('<b>1–6</b> or mouse wheel — change weapon. The lathi hits hard and far.');
      await A.dead(t1);
      const kp = rp(CHOWK), car = A.veh('sedan', kp.x, kp.z, kp.heading, { color: '#1b1b1f' });
      const t2 = foe(A, 'thug', [F(kp.x - 3, kp.z + 4, 'lathi'), F(kp.x + 3, kp.z + 4, 'lathi')], { mode: 'hostile' });
      const kq = F(kp.x, kp.z + 5), kaliya = A.ped('thug', kq[0], kq[1], { mode: 'hostile', hp: 240, weapon: 'lathi', name: 'Kaliya' });
      A.chat([['Kaliya', 'Who is this dog of Bala\'s? Hold him!']]);
      A.obj('Finish Kaliya and his men');
      await A.dead([...t2, kaliya]);
      await A.talk([['Arjun', 'Tell your gang the chowk has a new landlord.'], ['Arjun', 'Bala will hear of this by evening. So, I think, will bigger men.']]);
    },
  },
  {
    title: 'RATION RUN', sub: 'War is good for business', ch: 'S', at: MILL, reward: 350,
    async run(A) {
      const seth = A.ped('seth', MILL.x + 1.6, MILL.z - 1.2); seth.face = G.player.pos;
      await A.talk([['Seth Dhanraj', 'So this is Bala\'s new bull. Arjun Rane. I remember the name from a strike at my mill.'], ['Arjun', 'I remember the mill.'], ['Seth Dhanraj', 'The past is a bad investment. War is God\'s gift to a trader — sugar and kerosene are worth more than silver.'], ['Seth Dhanraj', 'Five of my crates are hidden around the city. The ration inspectors make their rounds soon. Bring them to my godown first.']]);
      const mp = rp(MILL, 10, 0), car = A.veh('sedan', mp.x, mp.z, mp.heading);
      A.obj('Collect the five black-market crates'); A.tip('The crates sit in the middle of the road. Drive through them.');
      A.timer(270);
      await A.collect(['nukkad_chai_2', 'nukkad_chai_4', 'nukkad_chai_6', 'nukkad_chai_8', 'nukkad_chai_11'].map((k) => rp(PLACES[k] || CHOWK)), '◆', 'Crate');
      A.obj("Deliver the crates to Seth's godown at the docks");
      await A.goto(rp(BALA), 8, { stop: true });
      A.stopTimer();
      await A.talk([['Arjun', 'Five crates. A week\'s sugar for the whole of Girangaon, sitting in one godown.'], ['Arjun', 'And the Seth will sell it back to them at ten times the price.']]);
    },
  },
  {
    title: "THE INSPECTOR'S SHADOW", sub: 'Follow, do not be seen', ch: 'S', at: MILL, reward: 400, unlock: 'Revolver and rounds now sold at Lala\'s Godown (⚔).',
    async run(A) {
      const seth = A.ped('seth', MILL.x + 1.6, MILL.z - 1.2); seth.face = G.player.pos;
      await A.talk([['Seth Dhanraj', 'Inspector Harold Pike. I pay him well. I wish to know who else does.'], ['Seth Dhanraj', 'He leaves Police Headquarters at this hour, every week. Follow his car. Do not let him see you.'], ['Seth Dhanraj', 'Take this Webley. A precaution only.']]);
      A.give('revolver', 24);
      A.obj('Take a vehicle and wait near Police Headquarters in the Fort'); A.tip('<b>Right click</b> — aim &nbsp; <b>Left click</b> — fire &nbsp; <b>R</b> — reload');
      const hq = rp(PLACES.lalbazar);
      await A.goto(hq, 9, { anyVeh: true, stop: true });
      const cp = rp(PLACES.lalbazar, 30, 0), car = A.veh('police', cp.x, cp.z, cp.heading, { locked: true, hp: 400, minHp: 150 });
      await A.talk([['Arjun', 'There. The Inspector\'s car.']]);
      car.setRoute(laneRoute([cp, rp(PLACES.great_eastern_hotel), rp(PLACES.chowringhee_club || PLACES.grand_hotel), rp(PLACES.park_st_jazz)]), 10);
      A.obj('Tail Inspector Pike — not too close, not too far');
      const b = A.blip(car, 'P', '#6fa3ff');
      let sus = 0;
      const w1 = A.failIf(() => dist(pp(), car.pos) > 150, 'You lost the Inspector.'), w2 = A.failIf(() => sus >= 1, 'Pike spotted you.');
      await A.until(() => { sus = clamp(sus + (dist(pp(), car.pos) < 17 ? 0.42 : -0.18) * G.dt, 0, 1); G.ui.meter('SUSPICION', sus); return car.arrived; });
      A.unwatch(w1); A.unwatch(w2); A.unblip(b); G.ui.meter(null);
      const spot = { x: car.pos.x, z: car.pos.z };
      const pike = A.ped('pike', spot.x - 2, spot.z + 5, { weapon: null }); pike.invulnerable = true;
      const munim = A.ped('munim', spot.x - 2, spot.z + 7.5); pike.face = munim.pos; munim.face = pike.pos;
      const gs = foe(A, 'guard', [F(spot.x - 9, spot.z + 8), F(spot.x + 5, spot.z + 8), F(spot.x - 3, spot.z + 11)]);
      await A.talk([['Munim', 'The Seth\'s envelope, Inspector sahib. And the list of union names from his mills.'], ['Pike', 'Tell Bhatia the strike leaders will be in my lock-up by Friday. Same arrangement as the Rane boy.'], ['Arjun', '...The Seth\'s own clerk. He pays Pike himself — so why send me to watch?'], ['Munim', 'Kaun hai udhar?! Guards!']]);
      pike.remove(); munim.flee(G.player.pos, 20); car.setRoute(laneRoute([spot, rp(PLACES.sealdah_station)]), 16);
      for (const g of gs) g.mode = 'hostile';
      A.obj("Kill Seth's guards or get away");
      await A.until(() => gs.every((g) => g.dead) || dist(pp(), spot) > 170);
      await A.talk([['Arjun', '"Same arrangement as the Rane boy." The Seth was testing whether I would talk.'], ['Arjun', 'So I say nothing. For now.']]);
    },
  },
  {
    title: 'NIGHT MAIL', sub: 'Suryapur Junction', ch: 'B', at: BALA, reward: 800, unlock: 'Desi bombs now sold at Lala\'s Godown (⚔).',
    async run(A) {
      const bala = A.ped('bala', BALA.x + 1.6, BALA.z + 1.4); bala.face = G.player.pos;
      await A.talk([['Bala', 'The Night Mail carries the Army payroll. Tonight the strongbox waits in the goods yard at the Junction.'], ['Arjun', 'Guarded.'], ['Bala', 'By men with rifles and no wish to die for the King. Bring me the box and a fifth is yours.']]);
      A.setTime(23); A.rain(true); A.give('revolver', 30);
      A.obj('Go to the goods yard at Suryapur Junction');
      const Y = { x: -960, z: -520 }; // the goods yard behind Howrah Station
      await A.goto(Y, 10);
      foe(A, 'guard', [[Y.x - 2, Y.z - 18, 'rifle'], [Y.x + 10, Y.z - 6], [Y.x - 4, Y.z + 12], [Y.x + 11, Y.z + 25, 'rifle'], [Y.x - 74, Y.z - 2], [Y.x - 14, Y.z + 27]].map(([x, z, w]) => F(x, z, w)), { guard: true, alertR: 26, acc: 0.8 });
      A.obj('Take the payroll strongbox from the yard'); A.tip('Use the sheds and crates as cover. Dead guards drop ammunition.');
      await A.collect([Y], '◆');
      A.heat(3);
      A.obj('Lose the police'); A.chat([['Arjun', 'Every whistle in the city. Time to disappear.']]);
      await A.until(() => G.wanted === 0);
      A.obj('Bring the strongbox to Bala Dada');
      await A.goto(BALA, 3, { foot: true, ch: 'B' });
      await A.talk([['Bala', 'Ha! The King pays my coolies this month.'], ['Bala', 'Careful, Arjun. The Seth asks about you. And a schoolteacher in the bazaar asks too — the kind with ink on her fingers.']]);
    },
  },
  {
    title: 'INK AND IRON', sub: 'Navjeevan Press', ch: 'M', at: PRESS, reward: 150, unlock: 'Meera gave you a rifle. Rifle rounds now sold at Lala\'s Godown (⚔).',
    async run(A) {
      const meera = A.ped('meera', PRESS.x + 1.6, PRESS.z - 1, { name: 'Meera' }); meera.face = G.player.pos;
      await A.talk([['Meera', 'Arjun Rane. I teach arithmetic by day. By night this press prints what the Raj has banned.'], ['Arjun', 'I am a thief, teacher-ji. Not a patriot.'], ['Meera', 'You went to jail for mill workers you did not even know. Deliver these bulletins to five drops before the evening patrol. Then tell me what you are.']]);
      A.obj('Deliver the bulletins to the five drops'); A.timer(240);
      await A.collect(['coffee_house', 'presidency_college', 'nukkad_chai_3', 'sealdah_station', 'burrabazar_chowk'].map((k) => PLACES[k] || CHOWK), '✉', 'Bulletin delivered');
      A.stopTimer();
      A.obj('Return to Navjeevan Press');
      await A.goto(PRESS, 7);
      await A.talk([['Meera', 'All five? Then the city reads tomorrow— wait. Whistles.'], ['Meera', 'Pike\'s men. They have found the press!']]);
      A.failIf(() => meera.dead, 'Meera was killed.');
      const w1 = foe(A, 'police', [F(PRESS.x - 30, PRESS.z + 2, 'lathi'), F(PRESS.x + 28, PRESS.z - 2, 'lathi'), F(PRESS.x - 34, PRESS.z - 3, 'revolver'), F(PRESS.x + 34, PRESS.z + 3, 'revolver')], { faction: 'enemy', mode: 'hostile', acc: 0.8 });
      w1[0].target = meera; w1[1].target = meera;
      A.obj('Defend Meera and the press');
      await A.dead(w1);
      const w2 = foe(A, 'police', [F(PRESS.x - 60, PRESS.z, 'revolver'), F(PRESS.x + 60, PRESS.z, 'revolver'), F(PRESS.x - 20, PRESS.z + 50, 'revolver'), F(PRESS.x + 20, PRESS.z + 50, 'lathi'), F(PRESS.x + 50, PRESS.z + 3, 'lathi')], { faction: 'enemy', mode: 'hostile', acc: 0.8 });
      w2[3].target = meera;
      A.chat([['Meera', 'More of them from the Fort road!']]);
      await A.dead(w2);
      A.give('rifle', 15);
      await A.talk([['Meera', 'You stayed. A thief would have run.'], ['Arjun', 'A thief knows what things are worth.'], ['Meera', 'Take this rifle — it came from a deserter. And Arjun: the man who owns your friend Bala also owns Inspector Pike.']]);
    },
  },
  {
    title: "THE SETH'S WAGER", sub: "Queen's Parade", ch: 'S', at: VILLA, reward: 1000,
    async run(A) {
      const seth = A.ped('seth', VILLA.x + 1.6, VILLA.z - 1.2); seth.face = G.player.pos;
      await A.talk([['Seth Dhanraj', 'Captain Fenwick of the Gymkhana says no native can drive. I have wagered five thousand rupees that mine can.'], ['Arjun', 'I am your native now?'], ['Seth Dhanraj', 'You are whatever I pay for. His time round the Parade is two minutes. Beat it and a thousand is yours.']]);
      const vp = rp(VILLA, 9, 0), car = A.veh('roadster', vp.x, vp.z, vp.heading, { color: '#8c1c1c' });
      A.failIf(() => car.dead, 'The Bentley was wrecked.');
      A.obj('Get in the Bentley');
      await A.enter(car);
      for (const n of ['3', '2', '1']) { G.ui.banner(n, '', '#fff', 0.9); G.sfx.click(); await A.wait(1); }
      G.ui.banner('JAO!', '', '#9be08a', 1.2); G.sfx.pickup();
      A.timer(120);
      await A.race(['ochterlony_monument', 'grand_hotel', 'indian_museum', 'victoria_memorial', 'fort_william_gate', 'maidan_race_start', 'esplanade_tram_depot'].map((k) => rp(PLACES[k])).concat([rp(VILLA)]));
      A.stopTimer();
      await A.talk([['Seth Dhanraj', 'Ha! Fenwick\'s face — like curdled milk. Money well spent.'], ['Arjun', 'You enjoy owning things, Seth-ji.'], ['Seth Dhanraj', 'Everything in Suryapur is owned, boy. The only question is by whom.']]);
    },
  },
  {
    title: 'EMPTY BOWLS', sub: 'The grain godown', ch: 'M', at: PRESS, reward: 200, unlock: 'Thompson gun now sold at Lala\'s Godown (⚔).',
    async run(A) {
      const meera = A.ped('meera', PRESS.x + 1.6, PRESS.z - 1); meera.face = G.player.pos;
      await A.talk([['Meera', 'The Seth has locked out his mill hands. Three weeks without wages. Children in Mill Lands eat once a day.'], ['Meera', 'And his godown at the docks is stacked to the roof with hoarded grain.'], ['Arjun', 'Then the grain is going for a drive.']]);
      const g0 = rp(PLACES.opium_godown || PLACES.kidderpore_dock);
      const lorry = A.veh('lorry', g0.x, g0.z, g0.heading, { hp: 260 });
      foe(A, 'guard', [F(g0.x - 8, g0.z + 6), F(g0.x + 9, g0.z + 6), F(g0.x, g0.z - 7), F(g0.x + 16, g0.z - 7, 'rifle'), F(g0.x - 18, g0.z - 7)], { guard: true, alertR: 22, acc: 0.85 });
      A.failIf(() => lorry.dead, 'The grain lorry was destroyed.');
      A.obj("Steal the grain lorry from the Seth's godown at the docks");
      await A.enter(lorry);
      const late = [];
      const chasers = [rp(g0, 160, 0), rp(g0, 0, -160)].map(({ x, z, heading }) => { const c = A.veh('sedan', x, z, heading, { ai: 'chase', gunner: true, occupants: 2, occKind: 'guard', color: '#1b1b1f' }); c.onDismount = (p) => { late.push(p); M.ents.push(p); }; return c; });
      A.obj('Drive the grain to the mill colony in Mill Lands'); A.chat([['Arjun', 'The Seth\'s gunmen. He will know by tonight who took his grain.']]);
      await A.goto(rp(PLACES.kalighat_temple), 8, { veh: lorry, stop: true });
      for (const c of chasers) if (!c.dead && c.occupants) { if (dist(c.pos, lorry.pos) < 130) c.dismount(); else c.occupants = 0; }
      if (late.some((p) => !p.dead)) { A.obj('Defend the grain'); await A.dead(late); }
      await A.talk([['Arjun', 'Under the seat — the godown ledger. "Paid to Insp. Pike, Rs 2000, for the Rane matter, 1938."'], ['Arjun', 'The riot. The two years. Dhanraj bought them like a sack of sugar.'], ['Arjun', 'Now I know what I am, Meera.']]);
    },
  },
  {
    title: 'BLACK MARIA', sub: 'The prison van', ch: 'M', at: IMRAN, reward: 500,
    async run(A) {
      const meera = A.ped('meera', IMRAN.x + 1.6, IMRAN.z + 1.2); meera.face = G.player.pos;
      await A.talk([['Meera', 'Pike took Imran at dawn. The Seth wants you to come out where he can see you.'], ['Meera', 'They move him from Headquarters to Central Jail in the Black Maria. Once those gates shut, he is gone.'], ['Arjun', 'Then the van does not arrive.']]);
      A.give('revolver', 24);
      const vp = rp(PLACES.lalbazar, 32, 0), ep = rp(PLACES.lalbazar, 18, 0);
      const van = A.veh('van', vp.x, vp.z, vp.heading, { locked: true, minHp: 80 });
      const escort = A.veh('police', ep.x, ep.z, ep.heading, { locked: true, ai: 'chase', target: van, keep: 15, occupants: 2 });
      escort.occFaction = 'enemy'; escort.occWeapon = 'revolver';
      const cops = [];
      escort.onDismount = (p) => { cops.push(p); M.ents.push(p); };
      A.obj('Intercept the Black Maria near Police Headquarters');
      const b = A.blip(van, 'V', '#6fa3ff'), t0 = G.clock;
      await A.until(() => dist(pp(), van.pos) < 170 || G.clock > t0 + 55);
      van.setRoute(laneRoute([{ x: van.pos.x, z: van.pos.z }, rp(PLACES.great_eastern_hotel), rp(PLACES.victoria_memorial), rp(PLACES.kalighat_temple, 0, -60)]), 10.5); // to Alipore jail
      const w = A.failIf(() => van.arrived, 'Imran is inside Central Jail.');
      A.obj('Stop the Black Maria — ram it or shoot it'); A.tip('The blue bar under your health is your vehicle. Garages (⚙) repair it.');
      await A.until(() => van.hp <= 170);
      A.unwatch(w); A.unblip(b); van.ai = null; van.driver = false;
      for (const s of [-1, 1]) cops.push(A.ped('police', van.pos.x + s * 2.6, van.pos.z + 1, { faction: 'enemy', mode: 'hostile', weapon: 'revolver', acc: 0.85 }));
      cops.push(A.ped('police', van.pos.x, van.pos.z - 4.5, { faction: 'enemy', mode: 'hostile', weapon: 'rifle', acc: 0.85 }));
      if (!escort.dead && escort.occupants) escort.dismount();
      A.obj('Deal with the escort');
      await A.dead(cops);
      const imran = A.ped('imran', van.pos.x + 2.5, van.pos.z - 3.5, { mode: 'follow', name: 'Imran' });
      A.failIf(() => imran.dead, 'Imran was killed.');
      await A.talk([['Imran', 'Arjun! I told them you would come. They laughed.'], ['Arjun', 'Laugh later. Half the Fort is behind us.']]);
      A.heat(4);
      A.obj('Lose the police');
      await A.until(() => G.wanted === 0);
      A.obj('Take Imran to your chawl');
      await A.goto(SAFEHOUSE, 4, { foot: true });
      await A.talk([['Imran', 'In the lock-up Pike talked, bhai. The Seth keeps his real wealth in four black-market stockpiles.'], ['Imran', 'Burn those, and Dhanraj is just a fat man in a big house.']]);
    },
  },
  {
    title: 'BONFIRE OF LEDGERS', sub: 'Four stockpiles', ch: 'I', at: IMRAN, reward: 1500,
    async run(A) {
      const im = A.ped('imran', IMRAN.x + 1.6, IMRAN.z + 1.2); im.face = G.player.pos;
      await A.talk([['Imran', 'Four stockpiles. Two on the quay, one on the old maidan, one out west past the fields.'], ['Imran', 'I made these in my cousin\'s kitchen. Light, throw, run. In that order.'], ['Arjun', 'Swadeshi, at least.']]);
      A.give('bomb', 12); A.give('revolver', 24);
      const spots = [{ x: -425, z: 937 }, { x: -300, z: 937 }, { x: -215, z: 330 }, { ...PLACES.village_square }]; // two on the Kidderpore quay, the Maidan, the village
      const ts = spots.map((s) => A.target(s.x, s.z));
      for (const s of spots) foe(A, 'guard', [[s.x - 6, s.z - 2], [s.x + 6, s.z + 1], [s.x + 1, s.z - 5, 'rifle']].map(([x, z, w]) => F(x, z, w)), { guard: true, alertR: 24, acc: 0.85 });
      const bs = ts.map((t) => A.blip(t, '✹', '#ff9a3f'));
      A.obj("Destroy the Seth's four stockpiles"); A.tip('<b>6</b> — desi bombs. <b>Left click</b> throws where you look. Stand back.');
      await A.until(() => { let n = 0; ts.forEach((t, i) => { if (t.dead) { n++; if (bs[i]) { A.unblip(bs[i]); bs[i] = null; G.ui.toast(`Stockpile destroyed ${n}/4`); } } }); return n === 4; });
      if (G.wanted > 0) { A.obj('Lose the police'); await A.until(() => G.wanted === 0); }
      await A.talk([['Arjun', 'Four fires on the skyline. The whole city can see what the Seth was hiding.'], ['Arjun', 'He has one move left: run.']]);
    },
  },
  {
    title: 'THE LAST TIDE', sub: 'Finale', ch: 'M', at: PRESS, reward: 5000,
    async run(A) {
      const meera = A.ped('meera', PRESS.x + 1.6, PRESS.z - 1); meera.face = G.player.pos;
      await A.talk([['Meera', 'The Seth has booked passage on the steamer Varuna. She sails on the evening tide with his gold aboard.'], ['Meera', 'Pike rides with him. If they reach the ship, the mill hands get nothing and you stay a convict forever.'], ['Arjun', 'Then they do not reach the ship.']]);
      A.setTime(18.2); A.rain(true); A.give('revolver', 36);
      const road = rp(VILLA);
      const gs = foe(A, 'guard', [F(VILLA.x - 8, VILLA.z), F(VILLA.x + 8, VILLA.z), F(road.x - 16, road.z + 6, 'rifle'), F(road.x + 16, road.z + 6), F(VILLA.x - 3, VILLA.z - 9, 'tommy'), F(VILLA.x + 4, VILLA.z - 12, 'rifle')], { guard: true, alertR: 32, acc: 0.9 });
      const lp = rp(VILLA, 30, 0), limo = A.veh('limo', lp.x, lp.z, lp.heading, { locked: true, minHp: 400 });
      const sp = rp(VILLA, -26, 0); A.veh('roadster', sp.x, sp.z, sp.heading, { color: '#1f3d2c' });
      A.obj('Storm Bhatia Villa in Civil Lines');
      await A.dead(gs);
      await A.talk([['Arjun', 'The limousine — he is running for the docks!']]);
      // the Varuna lies at the Kidderpore south quay; the limo runs down the gap between the godowns
      limo.setRoute([...laneRoute([{ x: limo.pos.x, z: limo.pos.z }, roadPoint(-409, 1010)]), { x: -409, z: 965 }, { x: -409, z: QZ }, { x: QX(461), z: QZ }], 17);
      const pike = A.ped('pike', QX(486), QZ, { guard: true, alertR: 55, name: 'Pike' });
      const cops = foe(A, 'police', [[QX(470), QZ - 2.4, 'rifle'], [QX(477), QZ + 2.4, 'revolver'], [QX(500), QZ - 1.8, 'rifle'], [QX(494), QZ + 1.8, 'revolver'], [QX(506), QZ - 1.2, 'revolver']], { faction: 'enemy', guard: true, alertR: 55, acc: 0.9 });
      const seth = A.ped('seth', QX(514), QZ, { heading: -Math.PI / 2 }); seth.invulnerable = true;
      const b = A.blip(limo, 'S', '#ff5a4a');
      const w = A.failIf(() => !limo.arrived && dist(pp(), limo.pos) > 290, 'The Seth escaped.');
      A.obj('Chase the Seth to the docks — do not lose him');
      await A.until(() => limo.arrived || limo.ri >= limo.route.length - 1);
      A.unwatch(w); A.unblip(b);
      A.obj('Finish Inspector Pike and his men'); A.chat([['Pike', 'Rane! I should have had you hanged in thirty-eight!']]);
      await A.dead([pike, ...cops]);
      A.obj('Confront Seth Dhanraj at the end of the pier');
      await A.goto({ x: QX(510), z: QZ }, 4, { foot: true });
      seth.face = G.player.pos;
      await A.talk([['Seth Dhanraj', 'Arjun. Beta. Name a price. Ten thousand. Fifty. I made you — I can make you again.'], ['Arjun', 'You bought two years of my life for two thousand rupees. I read the ledger.'], ['Seth Dhanraj', 'Then shoot, and be a murderer as well as a thief!'], ['Arjun', 'No. The mill hands are walking down this pier behind me. You will explain your godowns to them.'], ['Meera', 'The gold goes back to Mill Lands, Arjun. All of it.'], ['Arjun', 'All of it. ...Most of it.']]);
      G.save.done = true;
      await A.card('SURYAPUR · 1940', 'Seth Dhanraj Bhatia was tried by the men he had starved,\nand lived to be ashamed.\n\nInspector Pike was buried at the Company\'s expense.\n\nArjun Rane was never caught again.\nSeven years later the flag over the Fort changed.\n\nThank you for playing RAJ.\nThe city is yours — roam free.');
    },
  },
];
export const _M = M;
