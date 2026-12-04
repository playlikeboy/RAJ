// Missions 16–36 and the two endings (PLAN section 4, chapters 4–7). Owner: story-b.
// Each mission is { id, chapter, title, sub, type, giver, ch, reward, run(A) }. giver is a
// PLACES name; run(A) is an async script on the mission engine API A (src/missions/engine.js).
// The newer engine calls (kidnap, escort, follow, stealth, cutscene, checkpoint, choice) are
// reached through small wrappers below that fall back to the basic calls when the engine
// does not have them, so this file runs on both the old and the new engine.
import { G } from '../state.js';
import { PLACES, navStep, trafficSpawn } from '../map/nav.js';

// ---- Places -----------------------------------------------------------------
// Places this file needs that are not (yet) in PLACES. Each is an offset from a related
// PLACE, read lazily so it follows the city agent when PLACES move. The city agent can add
// real entries with the same names to PLACES; those win.
const near = (base, dx, dz) => ({ get x() { return (PLACES[base] || { x: 0 }).x + dx; }, get z() { return (PLACES[base] || { z: 0 }).z + dz; } });
export const STORY_PLACES_B = {
  club_balcony: near('chowringhee_club', 12, -6),
  jazz_kitchen: near('park_st_jazz', -10, 9),
  fort_motor_pool: near('fort_william_gate', 24, 14),
  alipore_jail: near('hospital', 60, 70),
  dock_warehouse: near('kidderpore_dock', 30, -14),
  girls_school: near('college_st_press', -40, 22),
  village_granary: near('village_square', 30, -18),
  village_paddy: near('village_square', -30, 34),
  creek_1: near('sundarbans_jetty', 60, 30),
  creek_2: near('sundarbans_jetty', 130, 60),
  tiger_bank: near('sundarbans_camp', -60, 40),
  camp_cage: near('sundarbans_camp', 10, 12),
  puja_pandal: near('kumartuli_ghat', 20, -30),
  hoard_burrabazar: near('burrabazar_chowk', 26, 14),
  hoard_howrah: near('howrah_station', -24, 12),
  hoard_sealdah: near('sealdah_station', 20, 16),
  hoard_kidderpore: near('kidderpore_dock', -30, -10),
  steamer_deck: near('steamer_berth', 0, 6),
};
const P = (name) => {
  const p = PLACES[name] || STORY_PLACES_B[name];
  if (!p) throw new Error(`ch4-7: unknown place ${name}`);
  return p;
};
/** A point offset from a named place, as a plain { x, z }. */
const at = (name, dx = 0, dz = 0) => { const p = P(name); return { x: p.x + dx, z: p.z + dz }; };
/** A road-lane spawn near a place: { x, z, heading }. */
function lane(name, rMax = 50, dx = 0, dz = 0) {
  const c = at(name, dx, dz);
  let best = null;
  for (let k = 0; k < 30; k++) {
    const s = trafficSpawn(c.x, c.z, 0, rMax);
    if (s && (!best || Math.hypot(s.x - c.x, s.z - c.z) < Math.hypot(best.x - c.x, best.z - c.z))) best = s;
  }
  return best ? { x: best.x, z: best.z, heading: best.heading || 0 } : { x: c.x, z: c.z, heading: 0 };
}
/** Road waypoints through a list of points, along the nav graph. */
function path(...stops) {
  const pts = [];
  for (let s = 1; s < stops.length; s++) {
    const b = stops[s];
    let x = stops[s - 1].x, z = stops[s - 1].z;
    for (let i = 0; i < 60; i++) {
      const n = navStep(x, z, b.x, b.z);
      if (!n || (Math.abs(n.x - x) < 0.5 && Math.abs(n.z - z) < 0.5)) break;
      pts.push({ x: n.x, z: n.z }); x = n.x; z = n.z;
      if (Math.hypot(b.x - x, b.z - z) < 1) break;
    }
    pts.push({ x: b.x, z: b.z });
  }
  return pts;
}

// ---- Small helpers built from the basic engine calls --------------------------
const has = (A, k) => typeof A[k] === 'function';
const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const pp = () => G.playerPos();
const onFoot = () => !G.player.vehicle;

// The cast. Each role tries the kinds the chars agent may add, then falls back to the
// kinds the current actors.js has.
const CAST = {
  imran: [['imran'], 'Imran', 'ally'],
  bhola: [['bhola', 'bala'], 'Bhola Da', 'ally'],
  seth: [['seth'], 'Seth Dhanraj', 'ally'],
  mira: [['mira', 'meera'], 'Mira', 'ally'],
  pike: [['pike'], 'Inspector Pike', 'enemy'],
  ashcroft: [['ashcroft', 'colonel', 'sahib'], 'Colonel Ashcroft', 'civ'],
  linmei: [['linmei', 'lin_mei', 'civ_f'], 'Lin Mei', 'ally'],
  zamindar: [['zamindar', 'seth'], 'Zamindar Roy', 'civ'],
  jack: [['jack', 'rangoon_jack', 'thug'], 'Rangoon Jack', 'enemy'],
  aide: [['officer', 'sahib'], 'Captain Hollis', 'civ'],
  major: [['officer', 'sahib'], 'Major Dunmore', 'civ'],
  farmer: [['farmer', 'worker'], 'Haru Mondal', 'civ'],
  girl: [['girl', 'civ_f'], null, 'civ'],
  millhand: [['millhand', 'worker'], null, 'civ'],
  drummer: [['dhaaki', 'worker'], null, 'civ'],
  soldier: [['soldier'], null, 'police'],
  lathial: [['lathial', 'thug'], null, 'enemy'],
  smuggler: [['smuggler', 'thug'], null, 'enemy'],
  tiger: [['tiger'], null, 'civ'],
  thug: [['thug'], null, 'enemy'],
  guard: [['guard'], null, 'enemy'],
};
/** Spawn a cast member at p. Returns null only for optional roles (tiger) with no model. */
function npc(A, role, p, o = {}) {
  const [kinds, name, faction] = CAST[role];
  for (const k of kinds) {
    try { return A.ped(k, p.x, p.z, { name: name || undefined, faction, ...o }); } catch (e) { /* kind not available, try the next */ }
  }
  if (role === 'tiger') return null;
  return A.ped('civ_m', p.x, p.z, { name: name || undefined, faction, ...o });
}
/** A gang of one role at offsets [dx, dz, weapon?] from a place. */
const gang = (A, role, place, list, o = {}) => list.map(([dx, dz, w]) => npc(A, role, at(place, dx, dz), { ...o, ...(w !== undefined ? { weapon: w } : {}) }));
/** A vehicle of the first type the vehicles agent has (boats, trams). */
function car(A, types, p, h, o = {}) {
  for (const t of types) { try { return A.veh(t, p.x, p.z, h, o); } catch (e) { /* type not available */ } }
  return A.veh('sedan', p.x, p.z, h, o);
}
const keep = (A, e, msg) => A.failIf(() => e.dead, msg);
const face = (a, b) => { a.face = b.pos || b; };

/** Hold still near spot for secs while a meter fills (photograph, eavesdrop, sign). */
async function hold(A, spot, r, secs, label) {
  let t = 0;
  await A.until(() => {
    const ok = !G.player.dead && d2(pp(), spot) < r && G.playerSpeed() < 1.5;
    t = Math.max(0, t + (ok ? G.dt : -G.dt * 0.5));
    G.ui.meter(label, Math.min(1, t / secs));
    return t >= secs;
  });
  G.ui.meter(null);
}

/** One camera shot. The field names cover the likely engine schemas (cam/look, from/at). */
const shot = (cam, look, t, who, line) => ({ cam, look, from: cam, at: look, pos: cam, t, dur: t, say: who ? [who, line] : null, line: who ? [who, line] : null, text: line });
const cam = (p, h = 6, dx = 8, dz = 8) => ({ x: p.x + dx, y: h, z: p.z + dz });
const eye = (p, y = 1.6) => ({ x: p.x, y, z: p.z });
async function cutscene(A, shots) {
  if (has(A, 'cutscene')) return A.cutscene(shots);
  G.cutscene = true;
  try { for (const s of shots) { if (s.say) A.chat([s.say]); await A.wait(s.t || 2.5); } } finally { G.cutscene = false; }
}
const checkpoint = (A) => { if (has(A, 'checkpoint')) A.checkpoint(); };

/** Grab the target on foot, then bring them to o.to (in o.vehicle if given). */
async function kidnap(A, target, o) {
  if (has(A, 'kidnap')) return A.kidnap(target, o);
  const w = keep(A, target, `${target.name || 'The hostage'} was killed.`);
  const b = A.blip(target, 'K', '#ff9a3f');
  A.tip('Walk right up to grab and bind them.');
  await A.until(() => onFoot() && d2(G.player.pos, target.pos) < 2.2);
  A.unblip(b); target.guard = false; target.weapon = null; target.mode = 'follow';
  if (o.vehicle) { A.obj('Bundle them into the car'); await A.enter(o.vehicle); }
  A.obj('Bring them to the marker');
  await A.goto(o.to, 7, o.vehicle ? { veh: o.vehicle, stop: true } : {});
  if (G.player.vehicle) { A.obj('Get out'); await A.until(onFoot); }
  target.riding = false; if (target.model) target.model.visible = true;
  target.pos.x = G.player.pos.x + 1.5; target.pos.z = G.player.pos.z + 1.5; target.mode = 'stand';
  A.unwatch(w);
}
/** Take an ally to `to`; they follow the player on foot or ride along. */
async function escort(A, ped, to) {
  if (has(A, 'escort')) return A.escort(ped, to);
  ped.mode = 'follow';
  await A.goto(to, 7, { stop: true });
  await A.until(() => ped.riding || d2(ped.pos, to) < 12);
  if (G.player.vehicle) await A.until(onFoot);
  ped.riding = false; if (ped.model) ped.model.visible = true; ped.mode = 'stand';
}
/** Tail a moving target without being seen: closer than near raises suspicion, further than far loses it. */
async function follow(A, target, nearR, farR) {
  if (has(A, 'follow')) return A.follow(target, nearR, farR);
  let sus = 0;
  const w1 = A.failIf(() => d2(pp(), target.pos) > farR, 'You lost them.'), w2 = A.failIf(() => sus >= 1, 'You were spotted.');
  await A.until(() => { sus = Math.max(0, Math.min(1, sus + (d2(pp(), target.pos) < nearR ? 0.4 : -0.15) * G.dt)); G.ui.meter('SUSPICION', sus); return !!target.arrived; });
  A.unwatch(w1); A.unwatch(w2); G.ui.meter(null);
}
/** Stealth section. onSpotted runs once when a guard turns hostile. Returns a handle for endStealth. */
function stealth(A, guards, onSpotted) {
  if (has(A, 'stealth')) return A.stealth({ guards, onSpotted });
  let fired = false;
  return A.failIf(() => { if (!fired && guards.some((g) => !g.dead && g.mode === 'hostile')) { fired = true; onSpotted(); } return false; }, '');
}
function endStealth(A, h) { if (h && typeof h.stop === 'function') h.stop(); else if (h) A.unwatch(h); }
/** Stealth that fails the mission when spotted. */
function quiet(A, guards, reason) {
  const s = { v: false };
  const w = A.failIf(() => s.v, reason);
  const h = stealth(A, guards, () => { s.v = true; });
  return { stop() { endStealth(A, h); A.unwatch(w); } };
}
/** A choice between options { label, at }. Returns the index picked. */
async function choose(A, opts) {
  if (has(A, 'choice')) return A.choice(opts.map((o) => o.label));
  const mks = opts.map((o) => G.addMarker({ x: o.at.x, z: o.at.z, r: 2, h: 2, color: '#ffcf3f' }));
  const bs = opts.map((o, i) => A.blip(o.at, String(i + 1)));
  A.tip(opts.map((o, i) => `<b>${i + 1}</b> — ${o.label}`).join('<br>'));
  let pick = -1;
  await A.until(() => { opts.forEach((o, i) => { if (pick < 0 && d2(G.player.pos, o.at) < 2.4) pick = i; }); return pick >= 0; });
  mks.forEach((m) => m.remove()); bs.forEach((b) => A.unblip(b)); A.tip('');
  return pick;
}
/** Wait until every target in the list is destroyed, with a toast per hit. */
async function destroyAll(A, ts, what) {
  const bs = ts.map((t) => A.blip(t, '✹', '#ff9a3f'));
  let n = 0;
  await A.until(() => {
    ts.forEach((t, i) => { if (t.dead && bs[i]) { A.unblip(bs[i]); bs[i] = null; n++; G.ui.toast(`${what} ${n}/${ts.length}`); } });
    return n === ts.length;
  });
}
async function loseHeat(A) { if (G.wanted > 0) { A.obj('Lose the police'); await A.until(() => G.wanted === 0); } }
const star = (t) => G.ui.banner('★', t, '#ffcf3f', 2.4);

// ---- Chapter 4: Chowringhee ---------------------------------------------------
const CH4 = [
  {
    id: 16, chapter: 4, title: 'THE CLUB', sub: 'A waiter with a camera', type: ['STEALTH'], giver: 'coffee_house', ch: 'M', reward: 600,
    async run(A) {
      A.setTime(20.5);
      const mira = npc(A, 'mira', at('coffee_house', 1.6, 1)); face(mira, G.player.pos);
      await A.talk([['Mira', 'The Colonel dines at the Chowringhee Club every Thursday. Tonight the Seth dines with him.'], ['Mira', 'A Colonel who sells the army\'s rice to a hoarder. One photograph and every paper in the city prints it.'], ['Arjun', 'Natives are not allowed past the porch.'], ['Mira', 'Natives carry the soup. Here is a white jacket and a camera the size of a cigarette case.']]);
      A.obj('Go to the Chowringhee Club on foot');
      await A.goto(at('chowringhee_club'), 5, { foot: true });
      checkpoint(A);
      const guards = gang(A, 'soldier', 'chowringhee_club', [[8, 4], [-6, 8], [14, -12], [4, -16], [18, 0]], { guard: true, alertR: 9 });
      const ashcroft = npc(A, 'ashcroft', at('club_balcony', 3, -2)), seth = npc(A, 'seth', at('club_balcony', 4.5, -3.5));
      face(ashcroft, seth); face(seth, ashcroft); ashcroft.invulnerable = true; seth.invulnerable = true;
      const s = quiet(A, guards, 'The steward saw through your jacket.');
      A.obj('Carry the tray to the balcony. Keep away from the officers.'); A.tip('Officers notice a waiter who comes too close. Walk, do not run.');
      await A.goto(P('club_balcony'), 2.5, { foot: true });
      A.obj('Hold still and photograph the deal');
      A.chat([['Colonel Ashcroft', 'Four hundred tons, Seth. On paper it rotted in the monsoon.'], ['Seth Dhanraj', 'And off paper it feeds my godowns. Your share goes to the usual bank in Bombay.'], ['Colonel Ashcroft', 'Nothing in writing. Ever.']]);
      await hold(A, P('club_balcony'), 3, 6, 'PHOTOGRAPH');
      // ★ the flashbulb pops and the whole terrace turns round.
      G.sfx.pickup();
      await cutscene(A, [shot(cam(P('club_balcony'), 3, 3, -4), eye(ashcroft.pos), 2.2, 'Colonel Ashcroft', 'Was that a flash? Waiter!'), shot(cam(ashcroft.pos, 2.2, -2, 2), eye(G.player.pos), 2, 'Arjun', 'Soup is off, sahib.')]);
      star('The flash goes off');
      s.stop();
      for (const g of guards) g.mode = 'hostile';
      A.heat(2);
      A.obj('Get away from the club with the camera');
      await A.until(() => d2(pp(), P('chowringhee_club')) > 120);
      await loseHeat(A);
      A.obj('Take the film to Mira at the press');
      await A.goto(at('college_st_press'), 5, { foot: true });
      await A.talk([['Mira', 'You were in the Chowringhee Club in a waiter\'s jacket. I would pay to see that photograph too.'], ['Arjun', 'Develop it tonight. The Colonel saw a face. He will not forget it.']]);
    },
  },
  {
    id: 17, chapter: 4, title: 'TRAM CHASE', sub: 'The Esplanade line', type: ['CHASE'], giver: 'cinema', ch: 'I', reward: 650,
    async run(A) {
      A.setTime(10);
      const imran = npc(A, 'imran', at('cinema', 1.5, 1)); face(imran, G.player.pos);
      await A.talk([['Imran', 'Bhai, bad news with your chai. Mira\'s boy was carrying the film to the printer.'], ['Imran', 'A pickpocket took it off him at the tram stop. One of Pike\'s little birds.'], ['Arjun', 'Where is he?'], ['Imran', 'Running for the Esplanade depot. If he reaches Lalbazar, the film is ash.']]);
      const thief = npc(A, 'smuggler', at('esplanade_tram_depot', -30, 10), { faction: 'civ', name: 'Pickpocket', hp: 45 });
      thief.mode = 'flee'; thief.from = { x: G.player.pos.x, z: G.player.pos.z }; thief.fleeT = 8;
      const st = lane('esplanade_tram_depot', 40);
      const tram = car(A, ['tram'], st, st.heading, { locked: true, minHp: 9999 });
      keep(A, thief, 'The film burned with the pickpocket.');
      A.obj('Catch the pickpocket before he boards the tram');
      const b = A.blip(thief, '!', '#ff5a4a');
      await A.until(() => d2(thief.pos, tram.pos) < 6 || thief.mode !== 'flee' || d2(pp(), thief.pos) < 2);
      // He makes the tram either way: the chase is the point.
      thief.riding = true; if (thief.model) thief.model.visible = false; A.unblip(b);
      tram.setRoute(path(tram.pos, at('esplanade_tram_depot', 0, -60), at('lalbazar')), 9);
      const tb = A.blip(tram, 'T', '#ff5a4a');
      const w1 = A.failIf(() => tram.arrived, 'The film reached Lalbazar.'), w2 = A.failIf(() => d2(pp(), tram.pos) > 170, 'You lost the tram.');
      A.obj('He jumped on the tram. Catch it!'); A.tip('Run or drive alongside the tram.');
      A.chat([['Imran', 'Ride the roof like the college boys! The conductor never looks up!']]);
      await A.until(() => d2(pp(), tram.pos) < 5);
      // ★ ride on the tram roof
      if (G.player.vehicle) G.exitVehicle(true);
      await cutscene(A, [shot(cam(tram.pos, 7, 10, 0), eye(tram.pos, 3), 2.4, 'Arjun', 'Hold on to the pole, hold on to the pole...'), shot(cam(tram.pos, 4, -6, -6), eye(tram.pos, 3), 2.2, 'Pickpocket', 'Arre baap! He is on the roof!')]);
      star('Riding the tram roof');
      A.unwatch(w1); A.unwatch(w2); A.unblip(tb);
      thief.riding = false; if (thief.model) thief.model.visible = true;
      thief.pos.x = tram.pos.x + 3; thief.pos.z = tram.pos.z + 3; G.player.pos.x = tram.pos.x - 2; G.player.pos.z = tram.pos.z - 2;
      thief.mode = 'flee'; thief.from = { x: G.player.pos.x, z: G.player.pos.z }; thief.fleeT = 99;
      A.obj('Run the pickpocket down'); const b2 = A.blip(thief, '!', '#ff5a4a');
      const w3 = A.failIf(() => d2(pp(), thief.pos) > 90, 'The pickpocket got away.');
      await A.until(() => thief.hp < 30 || d2(G.player.pos, thief.pos) < 1.8);
      A.unwatch(w3); A.unblip(b2); thief.mode = 'stand';
      await A.talk([['Pickpocket', 'Take it, take it! Pike pays two rupees. Two rupees is not worth a tram!'], ['Arjun', 'Tell Pike the next roll is of him.']]);
      thief.flee(G.player.pos, 20);
      A.obj('Bring the film to the press');
      await A.goto(at('college_st_press'), 5);
      await A.talk([['Mira', 'Arjun! The boy told me. You rode a tram roof down Chowringhee?'], ['Arjun', 'Second class. The view is better.']]);
    },
  },
  {
    id: 18, chapter: 4, title: 'THE RACE', sub: 'Round the Maidan', type: ['RACE'], giver: 'seth_mansion', ch: 'S', reward: 1000,
    async run(A) {
      A.setTime(16.5);
      const seth = npc(A, 'seth', at('seth_mansion', 1.6, -1.2)); face(seth, G.player.pos);
      await A.talk([['Seth Dhanraj', 'Arjun. Sit. You have made friends with a schoolteacher and enemies of a Colonel. Both are expensive.'], ['Seth Dhanraj', 'Major Dunmore of the Fort says no native can drive. I have wagered ten thousand that mine can.'], ['Arjun', 'And if I lose?'], ['Seth Dhanraj', 'Then you owe me ten thousand, and I own you properly. Go.']]);
      A.obj('Go to the start line on the Maidan');
      await A.goto(at('maidan_race_start'), 10);
      const s1 = lane('maidan_race_start', 30), s2 = lane('maidan_race_start', 30, 8, 0);
      const mine = A.veh('roadster', s1.x, s1.z, s1.heading, { color: '#8c1c1c' });
      const rival = A.veh('roadster', s2.x, s2.z, s2.heading, { color: '#1f3d2c', locked: true, minHp: 60 });
      const major = npc(A, 'major', at('maidan_race_start', 4, 4)); face(major, G.player.pos);
      keep(A, mine, 'The Seth\'s Bentley was wrecked.');
      await A.talk([['Major Dunmore', 'Round the Memorial, past the Fort gate, Park Street and back. Try not to scratch my paint, boy.'], ['Arjun', 'I will stay well ahead of it, Major.']]);
      major.riding = true; if (major.model) major.model.visible = false;
      A.obj('Get in the red Bentley'); await A.enter(mine);
      checkpoint(A);
      const pts = [at('victoria_memorial'), at('fort_william_gate'), at('park_st_jazz'), at('chowringhee_club'), at('maidan_race_start')];
      for (const n of ['3', '2', '1']) { G.ui.banner(n, '', '#fff', 0.9); G.sfx.click(); await A.wait(1); }
      G.ui.banner('JAO!', '', '#9be08a', 1.2);
      rival.setRoute(path(rival.pos, ...pts), 24);
      const rb = A.blip(rival, 'D', '#6fa3ff');
      A.failIf(() => rival.arrived, 'Major Dunmore won the wager.');
      await A.race(pts, 14);
      A.unblip(rb);
      // ★ photo finish
      if (d2(rival.pos, pts[pts.length - 1]) < 60) { star('Photo finish'); await cutscene(A, [shot(cam(pp(), 3, -6, 6), eye(rival.pos, 1), 2.4, 'Major Dunmore', 'By a bonnet! By a blasted bonnet!')]); }
      await A.talk([['Seth Dhanraj', 'Ha! Dunmore\'s face, like milk left in the sun. Ten thousand, and the Fort owes me a favour.'], ['Arjun', 'The Colonel was watching from the stand.'], ['Seth Dhanraj', 'Of course he was. He bet against you.']]);
    },
  },
  {
    id: 19, chapter: 4, title: "THE COLONEL'S AIDE", sub: 'Park Street, after midnight', type: ['KIDNAP'], giver: 'bhola_godown', ch: 'B', reward: 900,
    async run(A) {
      A.setTime(23.5); A.rain(true);
      const bhola = npc(A, 'bhola', at('bhola_godown', 1.6, 1.4)); face(bhola, G.player.pos);
      await A.talk([['Bhola Da', 'Mira\'s photograph shook the Colonel. Not enough. A photograph is a rumour. A ledger is a rope.'], ['Bhola Da', 'His aide, Captain Hollis, keeps the supply ledgers. Tonight he is drunk at the Park Street jazz club.'], ['Arjun', 'And you want him to sober up somewhere quiet.'], ['Bhola Da', 'In my godown. Imran waits with the taxi at the kitchen door.']]);
      A.obj('Go to the jazz club on Park Street');
      await A.goto(at('park_st_jazz'), 6, { foot: true });
      checkpoint(A);
      const bouncers = gang(A, 'lathial', 'park_st_jazz', [[5, 3, 'lathi'], [-5, 3, 'lathi'], [7, -8, 'revolver']], { guard: true, alertR: 8, faction: 'enemy' });
      const aide = npc(A, 'aide', at('park_st_jazz', 2, -6));
      const tp = lane('jazz_kitchen', 30), taxi = A.veh('sedan', tp.x, tp.z, tp.heading, { color: '#141414' });
      const imran = npc(A, 'imran', at('jazz_kitchen', 2, 0)); face(imran, G.player.pos);
      keep(A, taxi, 'Imran\'s taxi was wrecked.'); keep(A, imran, 'Imran was killed.');
      A.chat([['Captain Hollis', '...and the band plays "Tiger Rag" and nobody in this city knows the words. Another!']]);
      A.obj('Take Captain Hollis out through the kitchen, into the taxi');
      let grabbed = false;
      const h = stealth(A, bouncers, () => { A.heat(1); A.chat([['Bouncer', 'Oi! Leave the sahib alone!']]); });
      const deliver = kidnap(A, aide, { to: P('bhola_godown'), vehicle: taxi });
      await A.until(() => aide.mode === 'follow' || aide.riding || grabbed || d2(aide.pos, G.player.pos) < 2.3);
      grabbed = true; endStealth(A, h);
      // ★ out through the kitchen into the rain
      await cutscene(A, [shot(cam(P('jazz_kitchen'), 2.5, -4, 3), eye(P('jazz_kitchen')), 2.4, 'Cook', 'Not through my kitchen! Not through my— the biryani!'), shot(cam(P('jazz_kitchen'), 5, 6, 6), eye(taxi.pos), 2.2, 'Imran', 'Get in, get in! The meter is running.')]);
      star('Out through the kitchen');
      for (const g of bouncers) if (!g.dead) g.mode = 'hostile';
      await deliver;
      await A.talk([['Captain Hollis', 'You will hang for this. All of you.'], ['Bhola Da', 'Captain, I am sixty years old and very tired. Where are the ledgers?'], ['Captain Hollis', '...In the Quartermaster\'s office. In the Fort. Behind three hundred rifles.'], ['Bhola Da', 'Good. We need rifles too.']]);
    },
  },
  {
    id: 20, chapter: 4, title: 'FORT WILLIAM', sub: 'Three hundred rifles', type: ['HEIST', 'STEALTH'], giver: 'garage', ch: 'I', reward: 1500,
    async run(A) {
      A.setTime(4.5);
      const imran = npc(A, 'imran', at('garage', 1.6, 1.2)); face(imran, G.player.pos);
      await A.talk([['Imran', 'Hollis\'s pass, Hollis\'s cap. In the dark you are almost an officer. Do not speak, your English is too good.'], ['Imran', 'An army lorry stands loaded in the motor pool. The ledgers are in the cab. Drive it out before the bugle.'], ['Arjun', 'And the gate?'], ['Imran', 'Gates are made of wood, bhai.']]);
      A.give('revolver', 24);
      A.obj('Get to the Fort William gate');
      await A.goto(at('fort_william_gate'), 6, { foot: true });
      checkpoint(A);
      const lp = lane('fort_motor_pool', 30), lorry = A.veh('armylorry', lp.x, lp.z, lp.heading, { hp: 320 });
      keep(A, lorry, 'The rifle lorry was destroyed.');
      const sentries = gang(A, 'soldier', 'fort_motor_pool', [[-10, -8], [8, -12], [12, 8], [-14, 6], [0, 16]], { guard: true, alertR: 12, faction: 'enemy', acc: 0.85 });
      let alarm = false;
      const h = stealth(A, sentries, () => { alarm = true; G.sfx.alarm && G.sfx.alarm(); A.chat([['Sentry', 'Intruder in the motor pool! Sound the bugle!']]); });
      A.obj('Reach the army lorry without raising the alarm'); A.tip('Sentries see far in the open. Keep the sheds between you.');
      await A.enter(lorry);
      endStealth(A, h);
      // ★ through the Fort gate in an army lorry
      await cutscene(A, [shot(cam(P('fort_william_gate'), 3, 6, -4), eye(P('fort_william_gate'), 1.5), 2.4, 'Sentry', alarm ? 'Stop that lorry! Fire!' : 'Morning, sir— sir? The gate is not—'), shot(cam(P('fort_william_gate'), 8, -10, 10), eye(lorry.pos), 1.8, null, null)]);
      star('Through the Fort gate');
      A.heat(3);
      const chasers = [lane('fort_william_gate', 70, 40, 0), lane('victoria_memorial', 60)].map((s) => A.veh('armylorry', s.x, s.z, s.heading, { ai: 'chase', gunner: true, occupants: 2, occKind: 'soldier' }));
      A.obj('Drive the rifles to Bhola Da\'s godown');
      A.chat([['Arjun', 'Three hundred rifles and the King\'s own ledger. The Colonel will feel this one.']]);
      await A.goto(at('bhola_godown'), 9, { veh: lorry, stop: true });
      for (const c of chasers) c.occupants = 0;
      await loseHeat(A);
      await A.talk([['Bhola Da', 'Army rice to the Seth, army rifles to the Seth\'s enemies. The Colonel runs a fair shop.'], ['Arjun', 'The ledger names Lin Mei too. The Seth\'s opium goes through Tiretta Bazaar.'], ['Bhola Da', 'Then go and play cards in Chinatown. Lose a little. She likes that.']]);
    },
  },
];

// ---- Chapter 5: Tiretta and the Docks ----------------------------------------
const CH5 = [
  {
    id: 21, chapter: 5, title: "LIN MEI'S PRICE", sub: 'Tiretta Bazaar', type: ['TALK', 'FIGHT'], giver: 'tiretta_den', ch: 'L', reward: 700,
    async run(A) {
      A.setTime(22);
      const lin = npc(A, 'linmei', at('tiretta_den', 1.5, -1)); face(lin, G.player.pos);
      keep(A, lin, 'Lin Mei was killed.');
      await A.talk([['Lin Mei', 'Arjun Sen. You lose at fan-tan like a gentleman. That is rare in this city.'], ['Arjun', 'I came to buy, not to play. The Seth\'s opium.'], ['Lin Mei', 'Everything here has a price. Mine is this: the Seth\'s men drink in my den and never pay. Tonight they will.'], ['Lin Mei', 'They are coming now. Do not break the good tables.']]);
      checkpoint(A);
      const w1 = gang(A, 'thug', 'tiretta_den', [[8, 4, 'lathi'], [-7, 5], [6, -7], [-8, -6, 'lathi']], { mode: 'hostile' });
      A.obj('Throw the Seth\'s men out of the den');
      await A.dead(w1);
      // ★ a man thrown through the mahjong table
      star('Through the mahjong table');
      A.chat([['Lin Mei', 'That was a good table.'], ['Arjun', 'He was a bad man.']]);
      const boss = npc(A, 'thug', at('tiretta_den', 0, 12), { mode: 'hostile', hp: 260, weapon: 'lathi', name: 'Chhote Bhatia', faction: 'enemy' });
      const w2 = gang(A, 'thug', 'tiretta_den', [[4, 14, 'revolver'], [-4, 14, 'lathi']], { mode: 'hostile' });
      A.obj('Finish the Seth\'s nephew and his men');
      await A.dead([boss, ...w2]);
      await A.talk([['Lin Mei', 'The bill is paid. Now my side. The Seth stores his opium in a godown at Kidderpore, under the sign of a jute company.'], ['Lin Mei', 'Burn it and the Colonel loses his cut. Burn it badly and the docks burn with it.'], ['Arjun', 'Why help me?'], ['Lin Mei', 'Because a city with one king has no use for a woman who sells secrets.']]);
    },
  },
  {
    id: 22, chapter: 5, title: 'OPIUM GODOWN', sub: 'Kidderpore', type: ['DESTROY'], giver: 'tiretta_den', ch: 'L', reward: 1200,
    async run(A) {
      A.setTime(1);
      const lin = npc(A, 'linmei', at('tiretta_den', 1.5, -1)); face(lin, G.player.pos);
      await A.talk([['Lin Mei', 'Kerosene and desi bombs from my cousin. Three stacks of chests inside the godown.'], ['Lin Mei', 'The watchmen change at two. Be gone by then.']]);
      A.give('bomb', 10); A.give('revolver', 18);
      A.obj('Go to the opium godown');
      await A.goto(at('opium_godown'), 20);
      checkpoint(A);
      const ts = [[-8, -4], [0, 6], [9, -3]].map(([dx, dz]) => { const p = at('opium_godown', dx, dz); return A.target(p.x, p.z); });
      gang(A, 'guard', 'opium_godown', [[-14, 0], [14, 2], [0, -12, 'rifle'], [4, 14], [-6, 16, 'rifle']], { guard: true, alertR: 20, acc: 0.85 });
      A.timer(240);
      A.obj('Burn the three stacks of opium'); A.tip('Throw desi bombs with <b>Left click</b> when they are selected. Stand well back.');
      await destroyAll(A, ts, 'Opium burned');
      A.stopTimer();
      // ★ the river turns orange
      await cutscene(A, [shot(cam(P('opium_godown'), 18, 30, 30), eye(P('opium_godown'), 3), 3, 'Arjun', 'Half a crore of the Seth\'s money, going up like Diwali.')]);
      star('The river turns orange');
      A.heat(2);
      await loseHeat(A);
      await A.talk([['Arjun', 'The Seth will know by morning. So will Pike.'], ['Arjun', 'They will go for the weakest one of us first.']]);
    },
  },
  {
    id: 23, chapter: 5, title: 'BLACK MARIA', sub: 'Imran is taken', type: ['RESCUE', 'CHASE'], giver: 'coffee_house', ch: 'M', reward: 1100,
    async run(A) {
      A.setTime(9);
      const mira = npc(A, 'mira', at('coffee_house', 1.6, 1)); face(mira, G.player.pos);
      await A.talk([['Mira', 'They took Imran at dawn. Pike himself. They say he burned the opium.'], ['Mira', 'The Black Maria moves him from Lalbazar to Alipore Jail this morning. Once the jail gates close he disappears.'], ['Arjun', 'Then the van does not reach the gates.']]);
      A.give('revolver', 24);
      const vs = lane('lalbazar', 40), van = A.veh('van', vs.x, vs.z, vs.heading, { locked: true, minHp: 80 });
      const es = lane('lalbazar', 40, -14, 0), escortCar = A.veh('police', es.x, es.z, es.heading, { locked: true, ai: 'chase', target: van, keep: 15, occupants: 2 });
      escortCar.occFaction = 'enemy'; escortCar.occWeapon = 'revolver';
      const cops = []; escortCar.onDismount = (p) => { cops.push(p); };
      A.obj('Intercept the Black Maria near Lalbazar');
      const b = A.blip(van, 'V', '#6fa3ff'), t0 = G.clock;
      await A.until(() => d2(pp(), van.pos) < 160 || G.clock > t0 + 60);
      van.setRoute(path(van.pos, at('writers_building'), at('chowringhee_club'), at('alipore_jail')), 10.5);
      const w = A.failIf(() => van.arrived, 'Imran is inside Alipore Jail.');
      A.obj('Stop the Black Maria: ram it or shoot the engine');
      await A.until(() => van.hp <= 170);
      A.unwatch(w); A.unblip(b); van.ai = null; van.driver = false;
      // ★ the Black Maria slews across the tram lines
      await cutscene(A, [shot(cam(van.pos, 2, 6, 6), eye(van.pos, 1), 2.2, 'Imran', 'Who is driving this thing? I want a refund!')]);
      star('The Black Maria stops');
      checkpoint(A);
      for (const [dx, dz, wpn] of [[-2.6, 1, 'revolver'], [2.6, 1, 'revolver'], [0, -4.5, 'rifle']]) cops.push(A.ped('police', van.pos.x + dx, van.pos.z + dz, { faction: 'enemy', mode: 'hostile', weapon: wpn, acc: 0.85 }));
      if (!escortCar.dead && escortCar.occupants) escortCar.dismount();
      A.obj('Deal with the escort');
      await A.dead(cops);
      const imran = npc(A, 'imran', { x: van.pos.x + 2.5, z: van.pos.z - 3.5 }, { mode: 'follow' });
      keep(A, imran, 'Imran was killed.');
      await A.talk([['Imran', 'Arjun! I told them you would come. They laughed. Who is laughing now?'], ['Arjun', 'Laugh in the car. Half of Lalbazar is behind us.']]);
      A.heat(3);
      await loseHeat(A);
      A.obj('Take Imran to his garage');
      await escort(A, imran, P('garage'));
      await A.talk([['Imran', 'In the lock-up I heard Pike on the telephone. Girls from Sealdah. Rangoon Jack. A ship.'], ['Arjun', 'Jack trades in people now?'], ['Imran', 'Jack trades in anything that floats or can be made to.']]);
    },
  },
  {
    id: 24, chapter: 5, title: 'MISSING GIRLS', sub: 'Sealdah to the docks', type: ['RESCUE', 'STEALTH'], giver: 'sealdah_station', ch: 'M', reward: 1300,
    async run(A) {
      A.setTime(18);
      const mira = npc(A, 'mira', at('sealdah_station', 1.6, 1)); face(mira, G.player.pos);
      const mother = npc(A, 'girl', at('sealdah_station', 3, 2), { name: 'A mother' }); face(mother, G.player.pos);
      await A.talk([['A mother', 'They said there was work in a house in Ballygunge. Three girls from our village. They went in a lorry.'], ['Mira', 'Jack\'s men come off every refugee train. The lorry is loading again now.'], ['Arjun', 'Then I follow it. Quietly. And then not quietly.']]);
      A.obj('Get a vehicle and wait near Sealdah');
      await A.goto(at('sealdah_station', 0, 20), 14, { anyVeh: true, stop: true });
      const ls = lane('sealdah_station', 50), lorry = A.veh('lorry', ls.x, ls.z, ls.heading, { locked: true, minHp: 9999 });
      await A.talk([['Arjun', 'There. The tarpaulin lorry with no plates.']]);
      lorry.setRoute(path(lorry.pos, at('chowringhee_club'), at('dock_warehouse')), 10);
      A.obj('Tail the lorry. Not too close, not too far.');
      await follow(A, lorry, 16, 150);
      checkpoint(A);
      A.obj('Get into the warehouse');
      const guards = gang(A, 'smuggler', 'dock_warehouse', [[-8, 6, 'revolver'], [8, 6], [0, -10, 'rifle'], [12, -6], [-12, -8, 'revolver']], { guard: true, alertR: 14, faction: 'enemy', acc: 0.85 });
      const girls = [[-3, 2], [0, 3], [3, 2]].map(([dx, dz]) => npc(A, 'girl', at('dock_warehouse', dx, dz), { faction: 'ally' }));
      girls.forEach((g, i) => keep(A, g, `One of the girls was killed.`));
      const jack = npc(A, 'jack', at('dock_warehouse', 0, 16), { invulnerable: true, weapon: null }); jack.invulnerable = true;
      let loud = false;
      const h = stealth(A, guards, () => { loud = true; A.chat([['Rangoon Jack', 'Company! Kill him and load the girls!']]); });
      A.obj('Clear the warehouse guards'); A.tip('Quiet is better. If they see you, they will try to move the girls.');
      await A.dead(guards);
      endStealth(A, h);
      // ★ Jack waves from his launch
      jack.flee(G.player.pos, 30);
      await cutscene(A, [shot(cam(P('steamer_berth'), 4, -10, -6), eye(jack.pos), 2.6, 'Rangoon Jack', loud ? 'Noisy, Sen! Noisy men die young on the river!' : 'Clever, Sen. Clever men die young on the river.')]);
      star('Rangoon Jack slips away');
      jack.remove && jack.remove();
      A.obj('Take the girls to the lorry and drive them to Sealdah');
      await A.until(() => d2(G.player.pos, girls[1].pos) < 3);
      for (const g of girls) g.mode = 'follow';
      lorry.locked = false; lorry.minHp = 0; keep(A, lorry, 'The lorry was destroyed.');
      await A.enter(lorry);
      await A.goto(at('sealdah_station', 0, 20), 9, { veh: lorry, stop: true });
      await A.until(onFoot);
      await A.talk([['A mother', 'Ma Durga sent you. I will light a lamp for you every Puja.'], ['Mira', 'One lorry, three girls. Jack has done this a hundred times.'], ['Arjun', 'Then we stop the man who pays him.']]);
    },
  },
  {
    id: 25, chapter: 5, title: 'MIRA TAKEN', sub: 'End of the chapter', type: ['KIDNAP', 'CHASE'], giver: 'college_st_press', ch: 'I', reward: 1500,
    async run(A) {
      A.setTime(13);
      const imran = npc(A, 'imran', at('college_st_press', 1.6, -1)); face(imran, G.player.pos);
      await A.talk([['Imran', 'Arjun! A black car at Mira\'s school. Two men in khaki without badges.'], ['Imran', 'The headmistress says they had a letter with a Fort William crest.'], ['Arjun', 'Ashcroft.']]);
      A.give('revolver', 24);
      A.obj('Get to the girls\' school');
      await A.goto(at('girls_school'), 14);
      const cs = lane('girls_school', 40), kidnapCar = A.veh('sedan', cs.x, cs.z, cs.heading, { locked: true, minHp: 160, color: '#111114' });
      const mira = npc(A, 'mira', { x: cs.x, z: cs.z }); mira.riding = true; if (mira.model) mira.model.visible = false; mira.invulnerable = true;
      kidnapCar.setRoute(path(kidnapCar.pos, at('chowringhee_club'), at('kidderpore_dock'), at('steamer_berth')), 15);
      A.chat([['Mira (distant)', 'Arjun! Arjun— ']]);
      checkpoint(A);
      const kb = A.blip(kidnapCar, 'M', '#ff5a4a');
      const gun = [lane('chowringhee_club', 80), lane('kidderpore_dock', 80)].map((s) => A.veh('sedan', s.x, s.z, s.heading, { ai: 'chase', gunner: true, occupants: 2, occKind: 'guard', color: '#2a2a30' }));
      A.failIf(() => d2(pp(), kidnapCar.pos) > 230, 'You lost Mira.');
      A.obj('Chase the black car. Do not lose it.'); A.tip('The car is armoured. Stay on it; Ashcroft\'s gunmen will try to box you in.');
      await A.until(() => kidnapCar.arrived);
      A.unblip(kb);
      // ★ the car runs straight onto a launch and the launch pulls away
      const bs = at('steamer_berth', 0, 18), launch = car(A, ['launch', 'boat'], bs, Math.PI, { locked: true, minHp: 9999 });
      launch.setRoute([at('steamer_berth', 0, 60), at('sundarbans_jetty', 0, 40)], 14);
      await cutscene(A, [shot(cam(P('steamer_berth'), 4, 10, -6), eye(kidnapCar.pos), 2.4, 'Arjun', 'The ramp— they are driving onto the launch!'), shot(cam(P('steamer_berth'), 9, -14, 20), eye(launch.pos), 3, 'Mira', 'Arjun! The Sundarbans! Jack\'s camp!')]);
      star('Gone with the tide');
      for (const g of gun) g.occupants = 0;
      await loseHeat(A);
      await A.card('END OF CHAPTER FIVE', 'Mira Chatterjee was taken down the Hooghly\non a launch with no flag and no lights.\n\nThe river runs south to the mangroves,\nwhere the Seth\'s grain is hoarded\nand Rangoon Jack keeps his camp.');
    },
  },
];

// ---- Chapter 6: The Village and the Sundarbans --------------------------------
const CH6 = [
  {
    id: 26, chapter: 6, title: 'PADDY AND LEDGER', sub: 'Gopalpur village', type: ['TALK', 'DRIVE'], giver: 'garage', ch: 'I', reward: 800,
    async run(A) {
      A.setTime(14);
      const imran = npc(A, 'imran', at('garage', 1.6, 1.2)); face(imran, G.player.pos);
      await A.talk([['Imran', 'The Colonel\'s ledger has a village in it. Gopalpur, past the salt lakes. Four hundred tons of "rotten" rice.'], ['Imran', 'The zamindar there stores it for the Seth. The farmers who grew it are eating boiled leaves.'], ['Arjun', 'And the Sundarbans? Mira?'], ['Imran', 'The road to Jack\'s creeks runs through that village. And we need a boat and a boatman. Go.']]);
      const ls = lane('garage', 30), lorry = A.veh('lorry', ls.x, ls.z, ls.heading);
      keep(A, lorry, 'The lorry was destroyed.');
      A.obj('Take the lorry'); await A.enter(lorry);
      A.obj('Drive to Gopalpur village');
      A.chat([['Arjun', 'Out past the salt lakes. The city ends and the sky starts.']]);
      const mid = { x: (P('garage').x + P('village_square').x) / 2, z: (P('garage').z + P('village_square').z) / 2 };
      await A.until(() => d2(pp(), mid) < 120 || d2(pp(), P('village_square')) < 150);
      // ★ the monsoon breaks over the paddy
      A.rain(true); G.sfx.boom && G.sfx.boom(pp());
      star('The monsoon breaks');
      A.chat([['Arjun', 'Rain like the sky owes money.']]);
      await A.goto(at('village_square'), 10, { veh: lorry, stop: true });
      await A.until(onFoot);
      checkpoint(A);
      const farmer = npc(A, 'farmer', at('village_square', 2, 1)); face(farmer, G.player.pos);
      const others = [[-3, 2], [4, -2], [-2, -3]].map(([dx, dz]) => { const p = npc(A, 'millhand', at('village_square', dx, dz), { name: 'Farmer' }); face(p, G.player.pos); return p; });
      await A.talk([['Haru Mondal', 'A city man in a lorry. Are you the Seth\'s new collector? We have nothing left. Even the seed rice went.'], ['Arjun', 'I am the man who burned his opium. Where is your rice?'], ['Haru Mondal', 'In the zamindar\'s granary, behind his lathials. Roy-babu signed it to the Seth "for safe keeping".']]);
      A.obj('Look at the granary from the paddy, quietly');
      const lathials = gang(A, 'lathial', 'village_granary', [[-6, 3, 'lathi'], [6, 3, 'lathi'], [0, -6, 'lathi']], { guard: true, alertR: 10, faction: 'enemy' });
      const q = quiet(A, lathials, 'The lathials saw you. Roy-babu will move the rice.');
      await A.goto(at('village_granary', 0, 24), 4, { foot: true });
      await hold(A, at('village_granary', 0, 24), 5, 4, 'COUNTING SACKS');
      q.stop();
      A.obj('Go back to Haru Mondal');
      await A.goto(at('village_square', 2, 3), 3, { foot: true });
      await A.talk([['Arjun', 'Sacks to the roof. Seth Dhanraj\'s stamp on every one.'], ['Haru Mondal', 'The paper that gives them away is in Roy-babu\'s iron chest. Only his own hand can undo it.'], ['Arjun', 'Then tonight he writes a new paper.']]);
      void others;
    },
  },
  {
    id: 27, chapter: 6, title: 'THE ZAMINDAR', sub: 'A signature by lantern light', type: ['STEALTH', 'KIDNAP'], giver: 'village_square', ch: 'Z', reward: 1300,
    async run(A) {
      A.setTime(1.5);
      const farmer = npc(A, 'farmer', at('village_square', 2, 1)); face(farmer, G.player.pos);
      await A.talk([['Haru Mondal', 'His lathials sleep at the gate. Two walk the courtyard. Roy-babu sleeps upstairs with a shotgun and a bad conscience.'], ['Arjun', 'Then I wake him quietly.']]);
      A.obj('Get to the zamindar\'s house');
      await A.goto(at('village_zamindar_house', 0, 20), 6, { foot: true });
      checkpoint(A);
      const lathials = gang(A, 'lathial', 'village_zamindar_house', [[-8, 6, 'lathi'], [8, 6, 'lathi'], [-4, -6, 'lathi'], [6, -8, 'revolver']], { guard: true, alertR: 11, faction: 'enemy' });
      const roy = npc(A, 'zamindar', at('village_zamindar_house', 0, -2));
      let woke = false;
      const h = stealth(A, lathials, () => {
        woke = true; roy.mode = 'flee'; roy.from = { x: G.player.pos.x, z: G.player.pos.z }; roy.fleeT = 40;
        A.chat([['Zamindar Roy', 'Dacoits! Dacoits! Ram Singh, the gun!']]);
      });
      A.obj('Get into the house without waking the lathials'); A.tip('If they see you, Roy-babu runs. Catch him before he reaches the road.');
      const fled = A.failIf(() => d2(roy.pos, P('village_zamindar_house')) > 200, 'Roy-babu got away to the police.');
      await kidnap(A, roy, { to: P('village_square') });
      endStealth(A, h); A.unwatch(fled);
      // ★ through the paddy with a zamindar on your shoulder, as the lanterns come on
      await cutscene(A, [shot(cam(P('village_square'), 2.5, 10, 4), eye(P('village_square')), 2.6, 'Haru Mondal', woke ? 'The whole village heard. Good. Let them come and watch.' : 'Not one dog barked. Light the lanterns.')]);
      star('Lanterns in the square');
      const ink = at('village_square', 1, -1);
      roy.mode = 'stand'; face(roy, ink);
      await A.talk([['Zamindar Roy', 'You cannot make me sign. The Seth will have my lands. The Collector will have your neck.'], ['Arjun', 'The Seth is losing his godowns one by one. Choose which fire you want to stand near, Roy-babu.'], ['Haru Mondal', 'Sign, babu. Your father fed this village in the famine of 1919. Be his son for one night.']]);
      A.obj('Stand over him while he signs');
      await hold(A, ink, 4, 5, 'SIGNING');
      await A.talk([['Zamindar Roy', '...It is signed. The rice belongs to the village. God help me.'], ['Haru Mondal', 'And this, city man, is for you. My cousin Gour has a boat. He knows every creek to Jack\'s camp.']]);
    },
  },
  {
    id: 28, chapter: 6, title: 'INTO THE MANGROVES', sub: 'The tide waits for no one', type: ['BOAT'], giver: 'sundarbans_jetty', ch: 'B', reward: 1000,
    async run(A) {
      A.setTime(17);
      const bhola = npc(A, 'bhola', at('sundarbans_jetty', 1.6, -1)); face(bhola, G.player.pos);
      await A.talk([['Bhola Da', 'I came myself. Mira printed my nephew\'s wedding cards for nothing. And I have not seen a tiger since I was a boy.'], ['Bhola Da', 'Gour\'s boat. The tide turns in a few minutes. After that the creeks are mud and the mud has teeth.'], ['Arjun', 'Tigers?'], ['Bhola Da', 'Crocodiles. The tigers have manners.']]);
      const bs = at('sundarbans_jetty', 0, 10), boat = car(A, ['boat', 'launch'], bs, Math.PI / 2, {});
      keep(A, boat, 'The boat sank.');
      A.obj('Get in the boat'); await A.enter(boat);
      checkpoint(A);
      A.timer(200);
      A.chat([['Bhola Da', 'Left at the dead sundari tree. Then right where the water smells of smoke.']]);
      await A.race([at('creek_1'), at('creek_2')], 16);
      // ★ a tiger on the mud bank
      const tiger = npc(A, 'tiger', at('tiger_bank', 6, 0));
      if (tiger) { tiger.invulnerable = true; face(tiger, boat.pos); }
      await A.goto(at('tiger_bank'), 18, { veh: boat });
      await cutscene(A, [shot(cam(P('tiger_bank'), 2, 12, -6), eye(at('tiger_bank', 6, 0), 0.8), 3, 'Bhola Da', 'Do not move. Do not breathe. She is looking at you, not me.'), shot(cam(P('tiger_bank'), 1.5, -4, 4), eye(boat.pos, 1), 2, 'Arjun', '...Mausi, we are only passing through.')]);
      star('A tiger on the mud bank');
      if (tiger) tiger.flee(boat.pos, 20);
      A.obj('Reach the camp before the tide turns');
      await A.goto(at('sundarbans_camp', 0, 40), 18, { veh: boat, stop: true });
      A.stopTimer();
      await A.talk([['Bhola Da', 'Smoke. Kerosene lamps. A radio playing English dance music in the middle of the jungle.'], ['Arjun', 'Jack. And somewhere in there, Mira.']]);
    },
  },
  {
    id: 29, chapter: 6, title: 'JUNGLE CAMP', sub: 'Rangoon Jack\'s camp', type: ['STEALTH', 'FIGHT'], giver: 'sundarbans_camp', ch: 'B', reward: 1500,
    async run(A) {
      A.setTime(3.5);
      const bhola = npc(A, 'bhola', at('sundarbans_camp', 0, 38)); face(bhola, G.player.pos);
      await A.talk([['Bhola Da', 'Five sentries on the outside. Kill them quietly and the rest wake up to an empty camp.'], ['Bhola Da', 'Take my khukri— the old lathi. It does not go bang.']]);
      A.give('lathi'); A.give('revolver', 24); A.give('rifle', 10);
      checkpoint(A);
      const sentries = gang(A, 'smuggler', 'sundarbans_camp', [[-20, 18, 'rifle'], [20, 18, 'revolver'], [-26, -4, 'rifle'], [26, -6], [0, 26, 'revolver']], { guard: true, alertR: 13, faction: 'enemy', acc: 0.85 });
      const sleepers = [];
      let alarm = false;
      const h = stealth(A, sentries, () => {
        alarm = true;
        A.chat([['Smuggler', 'Haramzada in the camp! Wake Jack\'s boys!']]);
        sleepers.push(...gang(A, 'smuggler', 'sundarbans_camp', [[-6, -6, 'revolver'], [6, -6, 'rifle'], [0, -12, 'tommy'], [-10, 0], [10, 0, 'revolver']], { mode: 'hostile', faction: 'enemy', acc: 0.85 }));
      });
      A.obj('Take out the sentries. Quietly if you can.');
      await A.dead(sentries);
      endStealth(A, h);
      // ★ the fuel drums go up
      const drums = A.target(at('sundarbans_camp', 0, -4).x, at('sundarbans_camp', 0, -4).z);
      if (!alarm) {
        A.obj('Blow the fuel drums: the rest are asleep around them');
        A.give('bomb', 4); A.tip('Shoot or bomb the stacked drums.');
        await destroyAll(A, [drums], 'Fuel drums');
        star('The fuel drums go up');
        sleepers.push(...gang(A, 'smuggler', 'sundarbans_camp', [[-14, -10, 'revolver'], [14, -10, 'rifle']], { mode: 'hostile', faction: 'enemy', acc: 0.85 }));
      } else {
        A.obj('Fight off the camp'); A.tip('The fuel drums in the middle of the camp make a fine bomb.');
      }
      await A.until(() => sleepers.length > 0);
      await A.dead(sleepers);
      if (alarm && !drums.dead) star('Camp cleared the loud way');
      await A.talk([['Bhola Da', 'Ha! My knees are sixty, my heart is twenty.'], ['Arjun', 'Jack is not here. And the cage by the creek has a lock on it.']]);
    },
  },
  {
    id: 30, chapter: 6, title: 'MIRA', sub: 'Escape at dawn', type: ['RESCUE', 'ESCORT', 'BOAT'], giver: 'sundarbans_camp', ch: 'M', reward: 2000,
    async run(A) {
      A.setTime(5);
      A.obj('Get to the cage by the creek');
      await A.goto(at('camp_cage', 0, 3), 3, { foot: true });
      const mira = npc(A, 'mira', at('camp_cage'));
      keep(A, mira, 'Mira was killed.');
      await A.talk([['Mira', 'You took your time. I counted the mosquitoes. Four thousand and eleven.'], ['Arjun', 'Can you walk?'], ['Mira', 'I can run. Jack has the key and the launch. He went to fetch the Colonel\'s men from the river.']]);
      checkpoint(A);
      const jack = npc(A, 'jack', at('sundarbans_camp', -16, -18), { mode: 'hostile', hp: 450, weapon: 'tommy', acc: 0.8 });
      const crew = gang(A, 'smuggler', 'sundarbans_camp', [[-20, -14, 'rifle'], [-10, -22, 'revolver'], [-24, -22, 'revolver']], { mode: 'hostile', faction: 'enemy', acc: 0.85 });
      A.chat([['Rangoon Jack', 'Sen! You came all this way to die in the mud? That is romance.']]);
      A.obj('Finish Rangoon Jack and his crew'); A.tip('Mira keeps her head down by the cage.');
      await A.dead([jack, ...crew]);
      await A.talk([['Arjun', 'Rangoon Jack. Face down in his own creek.'], ['Mira', 'The key is on his belt. And look— letters. The Colonel\'s hand. The Seth\'s seal.']]);
      A.obj('Take Mira to the boat');
      await escort(A, mira, at('sundarbans_camp', 0, 38));
      const bs = at('sundarbans_camp', 0, 44), boat = car(A, ['boat', 'launch'], bs, Math.PI, {});
      keep(A, boat, 'The boat sank.');
      A.obj('Get in the boat with Mira'); mira.mode = 'follow';
      await A.enter(boat);
      A.setTime(5.8);
      // ★ the Colonel's launch comes round the bend at dawn
      const ls = at('creek_2'), enemy = car(A, ['launch', 'boat'], ls, 0, { ai: 'chase', gunner: true, occupants: 2, occKind: 'soldier' });
      await cutscene(A, [shot(cam(ls, 3, 10, 10), eye(ls, 1), 2.4, 'Mira', 'A launch! Khaki on the deck!'), shot(cam(bs, 5, -8, 8), eye(bs), 2, 'Arjun', 'Hold on to something. Hold on to me.')]);
      star('Escape at dawn');
      A.obj('Outrun the launch to the jetty');
      await A.goto(at('sundarbans_jetty', 0, 10), 14, { veh: boat });
      enemy.occupants = 0;
      await A.talk([['Mira', 'The sun is up over the river. I thought I would not see it again.'], ['Arjun', 'Bhola Da is waiting with the lorry. And the letters will hang a Colonel.'], ['Mira', 'Not in this city. In this city, they would make him a general. We need something louder.'], ['Arjun', 'Durga Puja is in a week. The whole city will be in the streets.']]);
    },
  },
];

// ---- Chapter 7: Durga Puja ---------------------------------------------------
async function endingMill(A, seth) {
  G.save.ending = 'mill';
  await A.talk([['Arjun', 'You bought my two years for two thousand rupees, Seth-ji. These men were starved for free.'], ['Seth Dhanraj', 'Arjun. Beta. They will tear me apart.'], ['Arjun', 'No. They will take you to the Magistrate, with your ledgers, in front of the whole city. That is worse.']]);
  if (seth) seth.mode = 'stand';
  await A.card('THE MILL HANDS', 'Seth Dhanraj Bhatia was walked through Burrabazar\nby the men he had locked out,\nand stood trial with his own ledgers read aloud.\n\nThe hoarded rice went back to the ration shops.\nColonel Ashcroft was posted to a desert with no rice in it.\n\nArjun Sen went back to the docks.\nThe coolies called him Dada now. He hated it.\nSeven years later the flag over the Fort changed.');
}
async function endingGold(A) {
  G.save.ending = 'gold';
  G.money = (G.money || 0) + 50000;
  await A.talk([['Arjun', 'Keep your life, Seth-ji. I will keep the gold.'], ['Seth Dhanraj', 'Ha! I knew it. I knew it the day you walked off that train. You are my son more than my son.'], ['Bhola Da', '...Arjun?'], ['Arjun', 'Go home, Bhola Da.']]);
  await A.card('THE GOLD', 'Seth Dhanraj Bhatia sailed for Rangoon on the evening tide,\nlighter by fifty thousand rupees.\n\nIn a year Arjun Sen owned three godowns, a Rolls,\nand an Inspector of Police.\nThe mill hands never spoke his name again.\n\nEvery city has a king.\nThe only question was ever: who.');
}

const CH7 = [
  {
    id: 31, chapter: 7, title: 'PANDAL', sub: 'Durga Puja', type: ['TALK'], giver: 'kumartuli_ghat', ch: 'B', reward: 500,
    async run(A) {
      A.setTime(19.5);
      const p = P('puja_pandal');
      // ★ the dhaak drummers and the goddess under the lights
      const drummers = [[-4, 4], [-2, 5], [2, 5], [4, 4]].map(([dx, dz]) => { const d = npc(A, 'drummer', at('puja_pandal', dx, dz)); face(d, p); return d; });
      const crowd = [[-8, 10], [-3, 12], [3, 11], [8, 9], [0, 14], [-6, 15], [6, 15]].map(([dx, dz]) => { const c = npc(A, 'girl', at('puja_pandal', dx, dz)); face(c, p); return c; });
      A.obj('Go to the pandal in Kumartuli');
      await A.goto(at('puja_pandal', 0, 8), 6, { foot: true });
      await cutscene(A, [shot(cam(p, 3, 0, 18), eye(p, 3), 3, null, null), shot(cam(p, 1.8, 6, 6), eye(drummers[1].pos, 1.4), 2.4, 'Dhaaki', 'Dhak-kuna-kuna! Dhak-kuna-kuna!')]);
      star('Durga Puja');
      const bhola = npc(A, 'bhola', at('puja_pandal', -10, 2)), imran = npc(A, 'imran', at('puja_pandal', 10, 2)), lin = npc(A, 'linmei', at('puja_pandal', 0, -6)), mira = npc(A, 'mira', at('puja_pandal', 12, -6));
      for (const x of [bhola, imran, lin, mira]) face(x, p);
      const visits = [
        [bhola, [['Bhola Da', 'Every coolie on the river will be at the immersion. Two thousand men, if you need them.'], ['Arjun', 'I will need them.']]],
        [imran, [['Imran', 'I fixed the taxi. New paint, new plates, new name. "Durga Transport".'], ['Arjun', 'Subtle.']]],
        [lin, [['Lin Mei', 'Inspector Pike stands by the Kalighat pandal every year, with two constables and a box of sweets for his informers.'], ['Lin Mei', 'A man with a box of sweets is easy to find.']]],
        [mira, [['Mira', 'The Seth keeps four hoards in the city. Burn them and the rice prices fall in a week.'], ['Mira', 'Then he runs. He has a berth on a steamer at Kidderpore. Ashcroft\'s men guard it.']]],
      ];
      A.obj('Talk to your friends at the pandal');
      for (const [who, lines] of visits) {
        const b = A.blip(who, '•', '#7fd6ff');
        await A.until(() => d2(G.player.pos, who.pos) < 2.6);
        A.unblip(b); face(who, G.player.pos);
        await A.talk(lines);
      }
      await A.talk([['Arjun', 'Pike first. He knows where every hoard is. Then the fires. Then the Seth runs, and we are waiting.'], ['Bhola Da', 'And at the end, Arjun? What do we do with the Seth?'], ['Arjun', 'Ask me at the end.']]);
      void crowd;
    },
  },
  {
    id: 32, chapter: 7, title: 'KIDNAP THE INSPECTOR', sub: 'A box of sweets', type: ['KIDNAP', 'STEALTH'], giver: 'puja_pandal', ch: 'I', reward: 1800,
    async run(A) {
      A.setTime(21);
      const imran = npc(A, 'imran', at('puja_pandal', 1.6, 1)); face(imran, G.player.pos);
      await A.talk([['Imran', 'Taxi is at the corner by the temple. Pike likes his sweets. You give him a sweet he will not forget.'], ['Arjun', 'Alive, Imran. We need his mouth.']]);
      A.obj('Find Inspector Pike in the Puja crowd by Kalighat');
      await A.goto(at('kalighat_temple', 0, 20), 18);
      checkpoint(A);
      const crowd = [[-6, 6], [6, 6], [-3, 9], [3, 9], [0, 12], [-9, 2], [9, 2]].map(([dx, dz]) => npc(A, 'girl', at('kalighat_temple', dx, dz)));
      const pike = npc(A, 'pike', at('kalighat_temple', 0, 4), { weapon: null, mode: 'stand' });
      const cons = gang(A, 'soldier', 'kalighat_temple', [[-3, 3], [3, 3]], { guard: true, alertR: 7, faction: 'enemy', weapon: 'lathi' });
      const tp = lane('kalighat_temple', 50), taxi = A.veh('sedan', tp.x, tp.z, tp.heading, { color: '#e0b23a' });
      keep(A, taxi, 'The taxi was wrecked.');
      A.failIf(() => pike.dead, 'We needed Pike alive.');
      const h = stealth(A, cons, () => {
        pike.mode = 'flee'; pike.from = { x: G.player.pos.x, z: G.player.pos.z }; pike.fleeT = 40;
        A.chat([['Inspector Pike', 'Sen! Constables, hold him!']]);
      });
      A.obj('Grab Pike. Come at him through the crowd, not past his constables.');
      const w = A.failIf(() => d2(pike.pos, P('kalighat_temple')) > 180, 'Pike got away.');
      const deliver = kidnap(A, pike, { to: P('bhola_godown'), vehicle: taxi });
      await A.until(() => pike.mode === 'follow' || pike.riding || d2(G.player.pos, pike.pos) < 2.3);
      endStealth(A, h); A.unwatch(w);
      // ★ Pike bundled into a taxi under a ten-foot Durga
      await cutscene(A, [shot(cam(P('kalighat_temple'), 5, -6, 10), eye(P('kalighat_temple'), 3), 2.4, 'Inspector Pike', 'This is a police officer! Somebody— anybody!'), shot(cam(taxi.pos, 2, 4, 4), eye(taxi.pos, 1), 2, 'Imran', 'Sweets, Inspector? No? More for me.')]);
      star('Bundled under the goddess');
      A.heat(2);
      await deliver;
      await loseHeat(A);
      const bhola = npc(A, 'bhola', at('bhola_godown', 2, 2)); face(bhola, pike);
      await A.talk([['Inspector Pike', 'You have no idea what you have done. The Colonel will burn this city to find me.'], ['Arjun', 'Then save him the trouble. The Seth\'s four hoards. Where?'], ['Inspector Pike', '...Burrabazar, behind the cloth market. The goods yard at Howrah. Sealdah, the old salt store. And the Kidderpore godown with the green doors.'], ['Inspector Pike', 'And when it burns, he runs for the steamer. And I will be on the quay with every man in Lalbazar.'], ['Bhola Da', 'He is lying about nothing. Strange. I will keep him in the jute room.']]);
      void crowd;
    },
  },
  {
    id: 33, chapter: 7, title: 'FOUR FIRES', sub: 'The hoards burn', type: ['DESTROY'], giver: 'bhola_godown', ch: 'B', reward: 2500,
    async run(A) {
      A.setTime(22.5);
      const bhola = npc(A, 'bhola', at('bhola_godown', 1.6, 1.4)); face(bhola, G.player.pos);
      await A.talk([['Bhola Da', 'Bad news first. Pike broke the window of the jute room and swam for it. He will be at Lalbazar by now.'], ['Arjun', 'Then we are faster. Four hoards, one night.'], ['Bhola Da', 'Imran\'s cousin made bombs. Imran\'s cousin will be a rich man after the war.']]);
      A.give('bomb', 16); A.give('revolver', 30); A.give('tommy', 60);
      checkpoint(A);
      const names = ['hoard_burrabazar', 'hoard_howrah', 'hoard_sealdah', 'hoard_kidderpore'];
      const ts = names.map((n) => { const p = P(n); return A.target(p.x, p.z); });
      for (const n of names) gang(A, 'guard', n, [[-6, -2], [6, 1], [1, -6, 'rifle']], { guard: true, alertR: 22, acc: 0.85 });
      A.timer(420);
      A.obj('Burn the Seth\'s four hoards before dawn');
      let n = 0;
      const bs = ts.map((t) => A.blip(t, '✹', '#ff9a3f'));
      await A.until(() => {
        ts.forEach((t, i) => {
          if (t.dead && bs[i]) {
            A.unblip(bs[i]); bs[i] = null; n++; G.ui.toast(`Hoard burned ${n}/4`);
            if (n === 2) A.heat(2);
          }
        });
        return n === 4;
      });
      A.stopTimer();
      // ★ four fires on the skyline
      await cutscene(A, [shot(cam(P('burrabazar_chowk'), 40, 0, 60), eye(P('burrabazar_chowk'), 10), 3.2, 'Arjun', 'Four fires. The whole city can see what the Seth was hiding.')]);
      star('Four fires on the skyline');
      await loseHeat(A);
      await A.talk([['Imran (on the telephone)', 'Bhai, the Seth\'s Rolls just left his mansion. Gold in the boot, sitting low on its springs.'], ['Arjun', 'Into the immersion crowds. He is clever. Nobody can drive fast through that.'], ['Imran', 'Nobody except you.']]);
    },
  },
  {
    id: 34, chapter: 7, title: 'IMMERSION NIGHT', sub: 'Drums, dhaak and crowds', type: ['CHASE'], giver: 'seth_mansion', ch: 'S', reward: 2500,
    async run(A) {
      A.setTime(20);
      const rs = lane('seth_mansion', 40), car2 = A.veh('roadster', rs.x, rs.z, rs.heading, { color: '#1f3d2c' });
      const ls = lane('seth_mansion', 40, 20, 0), limo = A.veh('limo', ls.x, ls.z, ls.heading, { locked: true, minHp: 400 });
      A.obj('Get in the roadster outside the Seth\'s mansion');
      await A.enter(car2);
      checkpoint(A);
      A.chat([['Arjun', 'There he goes. Rolls Royce, no lights, straight into the procession.']]);
      limo.setRoute(path(limo.pos, at('burrabazar_chowk'), at('kumartuli_ghat'), at('kidderpore_dock')), 14);
      // ★ a procession on the route: an idol lorry and dhaak drummers in the road
      const chowk = P('burrabazar_chowk');
      const idol = lane('burrabazar_chowk', 30), idolLorry = A.veh('lorry', idol.x, idol.z, idol.heading, { locked: true, color: '#d98a1f' });
      const crowd = [[-6, 0], [-3, 2], [0, -2], [3, 2], [6, 0], [-4, -5], [4, -5], [0, 5]].map(([dx, dz]) => npc(A, 'drummer', at('burrabazar_chowk', dx, dz)));
      const gun = [lane('burrabazar_chowk', 90), lane('kumartuli_ghat', 90)].map((s) => A.veh('sedan', s.x, s.z, s.heading, { ai: 'chase', gunner: true, occupants: 2, occKind: 'guard', color: '#1b1b1f' }));
      const b = A.blip(limo, 'S', '#ff5a4a');
      A.failIf(() => !limo.arrived && d2(pp(), limo.pos) > 260, 'The Seth escaped.');
      A.obj('Chase the Seth\'s Rolls through the immersion procession'); A.tip('Do not run down the drummers. The Rolls is armoured; just keep up.');
      let hurt = 0;
      A.failIf(() => { hurt = crowd.filter((c) => c.dead).length; return hurt >= 3; }, 'You ploughed into the procession.');
      await A.until(() => d2(limo.pos, chowk) < 40 || limo.arrived);
      await cutscene(A, [shot(cam(chowk, 4, 12, 12), eye(chowk, 2), 2.8, 'Dhaaki', 'Asche bochor abar hobe!'), shot(cam(chowk, 2, -6, 4), eye(limo.pos, 1), 2, 'Arjun', 'Out of the way of the goddess, Seth-ji!')]);
      star('Through the drums');
      await A.until(() => limo.arrived || limo.ri >= limo.route.length - 1);
      A.unblip(b);
      for (const g of gun) g.occupants = 0;
      await A.talk([['Arjun', 'He made the dock gates. The steamer is lit up like a temple.'], ['Arjun', 'Khaki on the gangway, police on the quay. Ashcroft and Pike, together at last.']]);
      void idolLorry;
    },
  },
  {
    id: 35, chapter: 7, title: 'THE LAST TIDE', sub: 'Kidderpore Docks', type: ['FIGHT'], giver: 'kidderpore_dock', ch: 'B', reward: 5000,
    async run(A) {
      A.setTime(22); A.rain(true);
      const bhola = npc(A, 'bhola', at('kidderpore_dock', 1.6, -2)), imran = npc(A, 'imran', at('kidderpore_dock', -1.6, -2));
      face(bhola, G.player.pos); face(imran, G.player.pos);
      await A.talk([['Bhola Da', 'My coolies hold the dock gates. Nobody gets in to help them. Nobody gets out.'], ['Imran', 'Pike\'s police on the quay. Soldiers on the steamer. And the Colonel on the bridge deck, with the Seth.'], ['Arjun', 'Then we go up the gangway.']]);
      A.give('tommy', 120); A.give('rifle', 20); A.give('bomb', 6);
      checkpoint(A);
      const pike = npc(A, 'pike', at('kidderpore_dock', 0, 30), { mode: 'hostile', guard: true, alertR: 60, hp: 520 });
      const police = gang(A, 'soldier', 'kidderpore_dock', [[-8, 24, 'rifle'], [8, 26, 'revolver'], [-12, 36, 'revolver'], [12, 38, 'rifle']], { mode: 'hostile', faction: 'enemy', acc: 0.9 });
      A.chat([['Inspector Pike', 'Sen! I should have had you hanged in thirty-seven!']]);
      A.obj('Break Pike\'s police line on the quay');
      await A.dead([pike, ...police]);
      checkpoint(A);
      A.obj('Up the gangway onto the steamer');
      await A.goto(at('steamer_berth', 0, -6), 5, { foot: true });
      const ashcroft = npc(A, 'ashcroft', at('steamer_deck', 0, 8), { faction: 'enemy', mode: 'hostile', hp: 600, weapon: 'revolver', acc: 0.9 });
      const troops = gang(A, 'soldier', 'steamer_deck', [[-4, 0, 'rifle'], [4, 0, 'rifle'], [-3, 5, 'tommy'], [3, 5, 'revolver']], { mode: 'hostile', faction: 'enemy', acc: 0.9 });
      const seth = npc(A, 'seth', at('steamer_deck', 0, 12)); seth.invulnerable = true; seth.mode = 'stand';
      A.chat([['Colonel Ashcroft', 'You are a dock coolie with a borrowed gun, Sen. I am the British Army.'], ['Arjun', 'You are a grocer in a uniform, Colonel.']]);
      A.obj('Finish Colonel Ashcroft and his men');
      await A.dead([ashcroft, ...troops]);
      // ★ the Colonel goes over the rail into the Hooghly
      await cutscene(A, [shot(cam(P('steamer_deck'), 3, 6, 10), eye(ashcroft.pos, 1), 2.6, 'Colonel Ashcroft', 'This is— not how— the Empire—'), shot(cam(P('steamer_deck'), 8, -12, -6), eye(P('steamer_deck'), 0), 2, null, null)]);
      star('Over the rail');
      face(seth, G.player.pos);
      await A.talk([['Seth Dhanraj', 'Wait. Wait, Arjun. Look in the hold. Gold. Fifty thousand in sovereigns. It is yours.'], ['Arjun', 'Stay where you are, Seth-ji. There is somebody I want you to meet.']]);
    },
  },
  {
    id: 36, chapter: 7, title: 'EPILOGUE', sub: 'Who owns a city', type: ['TALK'], giver: 'steamer_berth', ch: '★', reward: 0,
    async run(A) {
      A.setTime(5.5); A.rain(false);
      const seth = npc(A, 'seth', at('steamer_deck', 0, 2)); seth.invulnerable = true; face(seth, G.player.pos);
      const hands = [[-6, -24], [-3, -26], [0, -25], [3, -26], [6, -24], [-4, -29], [4, -29], [0, -30]].map(([dx, dz]) => { const m = npc(A, 'millhand', at('steamer_berth', dx, dz), { name: 'Mill hand' }); face(m, P('steamer_berth')); return m; });
      const bhola = npc(A, 'bhola', at('steamer_berth', -8, -20)); face(bhola, G.player.pos);
      const mira = npc(A, 'mira', at('steamer_berth', 8, -20)); face(mira, G.player.pos);
      // ★ dawn on the Hooghly, the mill hands on the quay
      await cutscene(A, [shot(cam(P('steamer_berth'), 6, -20, -30), eye(P('steamer_berth'), 2), 3, null, null), shot(cam(P('steamer_berth'), 2, 4, -12), eye(hands[2].pos, 1.6), 2.6, 'Mill hand', 'Is that him? The man who locked the gates?')]);
      star('Dawn on the Hooghly');
      await A.talk([['Mira', 'They walked from the mills all night when they heard. Three thousand of them.'], ['Seth Dhanraj', 'Arjun. Fifty thousand. Gold. You will never wear a coolie\'s rags again. Hand me to them and you will be a coolie until you die.'], ['Bhola Da', 'It is your choice, Arjun. You always said: ask you at the end.']]);
      const gold = at('steamer_deck', 0, 10), quay = at('steamer_berth', 0, -20);
      A.obj('Choose');
      const i = await choose(A, [{ label: 'Hand the Seth to the mill hands', at: quay }, { label: 'Take the gold', at: gold }]);
      G.save.done = true;
      if (i === 0) {
        seth.mode = 'follow';
        await endingMill(A, seth);
      } else {
        for (const m of hands) m.flee && m.flee(G.player.pos, 6);
        await endingGold(A);
      }
    },
  },
];

/** Both endings, for a replay menu. */
export const ENDINGS_B = { mill: endingMill, gold: endingGold };

export const CH4_7 = [...CH4, ...CH5, ...CH6, ...CH7].map((m) => Object.defineProperty(m, 'at', { get() { return P(m.giver); }, enumerable: false, configurable: true }));

// Names the mission facade (src/missions.js) imports. [lead]
export const STORY_PLACES_4_7 = STORY_PLACES_B;
export const GOSSIP_4_7 = {};
