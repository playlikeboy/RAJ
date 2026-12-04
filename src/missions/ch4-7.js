// Missions 16–36 and the two endings (PLAN section 4, chapters 4–7). Owner: story-b.
// Each mission is { id, chapter, title, sub, type, giver, ch, reward, run(A) } on the
// engine API in src/missions/engine.js. Every wait carries a cheat so the automated
// playthrough (scripts/playthrough.mjs) can push through it.
import { G } from '../state.js';
import { trafficSpawn } from '../map/nav.js';
import { place } from './engine.js';

// ---- Places -----------------------------------------------------------------
// Places this file needs that PLACES does not have, as offsets from a related PLACE.
// The city agent can add the same names to PLACES; those win.
export const STORY_PLACES_B = {
  club_balcony: { near: 'chowringhee_club', dx: 12, dz: -6 },
  jazz_kitchen: { near: 'park_st_jazz', dx: -10, dz: 9 },
  fort_motor_pool: { near: 'fort_william_gate', dx: 24, dz: 14 },
  alipore_jail: { near: 'hospital', dx: 60, dz: 70 },
  dock_warehouse: { near: 'kidderpore_dock', dx: 30, dz: -14 },
  girls_school: { near: 'college_st_press', dx: -40, dz: 22 },
  village_granary: { near: 'village_square', dx: 30, dz: -18 },
  creek_1: { near: 'sundarbans_jetty', dx: 30, dz: -80 },
  creek_2: { near: 'sundarbans_camp', dx: -30, dz: 30 },
  tiger_bank: { near: 'sundarbans_camp', dx: -60, dz: 40 },
  camp_cage: { near: 'sundarbans_camp', dx: 10, dz: 12 },
  puja_pandal: { near: 'kumartuli_ghat', dx: 20, dz: -90 },
  hoard_burrabazar: { near: 'burrabazar_chowk', dx: 26, dz: 14 },
  hoard_howrah: { near: 'howrah_station', dx: -24, dz: 12 },
  hoard_sealdah: { near: 'sealdah_station', dx: 20, dz: 16 },
  hoard_kidderpore: { near: 'kidderpore_dock', dx: -30, dz: -10 },
  steamer_deck: { near: 'steamer_berth', dx: 0, dz: 6 },
};
const P = (name) => { const p = place(name); return { x: p.x, z: p.z }; };
/** A point offset from a named place. */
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
/** Road waypoints through a list of stops. */
function path(A, ...stops) {
  const pts = [];
  for (let s = 1; s < stops.length; s++) pts.push(...A.route(stops[s - 1], stops[s]));
  return pts;
}

// ---- Helpers ------------------------------------------------------------------
const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const pp = () => G.playerPos();

// The cast: [ped kind, name, faction]. Kinds are the ones actors.js has today.
const CAST = {
  imran: ['imran', 'Imran'], bhola: ['bhola', 'Bhola Da'], seth: ['seth', 'Seth Dhanraj'], mira: ['mira', 'Mira'],
  pike: ['pike', 'Inspector Pike'], ashcroft: ['sahib', 'Colonel Ashcroft'], linmei: ['civ_f', 'Lin Mei', 'ally'],
  zamindar: ['mahajan_man', 'Zamindar Roy', 'civ'], jack: ['jack', 'Rangoon Jack'], aide: ['sahib', 'Captain Hollis'],
  major: ['sahib', 'Major Dunmore'], farmer: ['worker', 'Haru Mondal'], boatman: ['majhi', 'Gour'], girl: ['civ_f'], millhand: ['worker'],
  drummer: ['worker'], soldier: ['soldier'], lathial: ['thug', null, 'enemy'], smuggler: ['thug', null, 'enemy'], thug: ['thug'], guard: ['guard'],
  pickpocket: ['informer', 'Pickpocket', 'civ'], crowd: ['civ_m'],
};
function npc(A, role, p, o = {}) {
  const [kind, name, faction] = CAST[role];
  return A.ped(kind, p, { ...(name ? { name } : {}), ...(faction ? { faction } : {}), ...o });
}
/** A gang of one role at offsets [dx, dz, weapon?] from a place. */
const gang = (A, role, name, list, o = {}) => list.map(([dx, dz, w]) => npc(A, role, at(name, dx, dz), { ...o, ...(w !== undefined ? { weapon: w } : {}) }));
const keep = (A, e, msg) => A.failIf(() => e.dead, msg);
const face = (a, b) => { a.face = b.pos || b; };
const star = (t) => G.ui.banner('★', t, '#ffcf3f', 2.4);

/** Hold still near spot for secs while a meter fills (photograph, count, sign). */
async function hold(A, spot, r, secs, label) {
  let t = 0;
  await A.until(() => {
    const ok = !G.player.dead && d2(pp(), spot) < r && G.playerSpeed() < 1.5;
    t = Math.max(0, t + (ok ? G.dt : -G.dt * 0.5));
    G.ui.meter(label, Math.min(1, t / secs));
    return t >= secs;
  }, () => { t = secs; });
  G.ui.meter(null);
}
/** One camera shot: cam and look take places, entities, points or functions. */
const shot = (cam, look, dur, who, line, o = {}) => ({ cam, look, dur, ...(who ? { say: [[who, line]] } : {}), ...o });
const above = (p, h = 6, dx = 8, dz = 8) => () => { const q = p.pos || p; return { x: q.x + dx, y: h, z: q.z + dz }; };
/** Wait until every target is destroyed, with a toast per hit. onHit(n) after each. */
async function destroyAll(A, ts, what, onHit) {
  const bs = ts.map((t) => A.blip(t, '✹', '#ff9a3f'));
  let n = 0;
  await A.until(() => {
    ts.forEach((t, i) => { if (t.dead && bs[i]) { A.unblip(bs[i]); bs[i] = null; n++; G.ui.toast(`${what} ${n}/${ts.length}`); if (onHit) onHit(n); } });
    return n === ts.length;
  }, () => { for (const t of ts) if (!t.dead) t.damage(1e6); });
}
/** A.leap that can never hang the script: it also ends after 3 s, and the test bot can force it. */
async function jump(A, to, o = {}) {
  let done = false;
  const finish = () => { if (done) return; done = true; if (o.then) o.then(to); };
  A.leap(to, { ...o, then: finish });
  const t0 = G.clock;
  await A.until(() => done || G.clock > t0 + 3, () => {});
  if (!done) { const q = to.pos || to; G.player.pos.set(q.x, o.endY || 0, q.z); finish(); }
}
async function loseHeat(A) { if (G.wanted > 0) { A.obj('Lose the police'); await A.until(() => G.wanted === 0, () => G.setHeat(0)); } }
/** Cheat for a vehicle on a route: put it at the end. */
const finishRoute = (v) => () => { const p = v.route && v.route[v.route.length - 1]; if (p) v.pos.set(p.x, 0, p.z); v.ri = v.route ? v.route.length : 0; v.arrived = true; };
/** A promise we await later: keep a failure from showing as an unhandled rejection meanwhile. */
const later = (p) => { p.catch(() => {}); return p; };

// ---- Chapter 4: Chowringhee ---------------------------------------------------
const CH4 = [
  {
    id: 16, chapter: 4, title: 'THE CLUB', sub: 'Chapter 4 — Chowringhee', type: ['STEALTH'], giver: 'coffee_house', ch: 'M', reward: 600,
    async run(A) {
      A.setTime(20.5);
      await A.stage('brief', async () => {
        const mira = npc(A, 'mira', A.near('coffee_house', 1, 2.5)); face(mira, G.player.pos);
        await A.talk([['Mira', 'The Colonel dines at the Chowringhee Club every Thursday. Tonight the Seth dines with him.'], ['Mira', 'A Colonel who sells the army\'s rice to a hoarder. One photograph and every paper in the city prints it.'], ['Arjun', 'Natives are not allowed past the porch.'], ['Mira', 'Natives carry the soup. Here is a white jacket and a camera the size of a cigarette case.']], { with: mira });
      });
      A.give('camera');
      await A.stage('club', async () => {
        A.disguise('waiter', { top: '#f4efe2', bottom: '#1f1f24' });
        A.obj('Go to the Chowringhee Club on foot');
        await A.goto('chowringhee_club', 5, { foot: true });
        const guards = gang(A, 'soldier', 'chowringhee_club', [[8, 4], [-6, 8], [14, -12], [4, -16], [18, 0]], { faction: 'enemy' });
        const ashcroft = npc(A, 'ashcroft', at('club_balcony', 3, -2), { invulnerable: true }), seth = npc(A, 'seth', at('club_balcony', 4.5, -3.5), { invulnerable: true });
        face(ashcroft, seth); face(seth, ashcroft);
        const S = A.stealth({ guards, range: 11, disguise: 'waiter', failOnAlert: 'The steward saw through your jacket.' });
        A.obj('Carry the tray to the balcony. Keep out of the officers\' sight.'); A.tip('Officers notice a waiter who comes too close. Walk, do not run.');
        await A.goto('club_balcony', 2.5, { foot: true });
        A.obj('Hold still and photograph the deal');
        A.chat([['Colonel Ashcroft', 'Four hundred tons, Seth. On paper it rotted in the monsoon.'], ['Seth Dhanraj', 'And off paper it feeds my godowns. Your share goes to the usual bank in Bombay.'], ['Colonel Ashcroft', 'Nothing in writing. Ever.']]);
        await hold(A, P('club_balcony'), 3, 6, 'PHOTOGRAPH');
        S.stop();
        // ★ the flashbulb pops and the whole terrace turns round
        G.sfx.pickup();
        await A.cutscene([shot(A.orbit(ashcroft, 0.4, 4, 2), ashcroft, 2.2, 'Colonel Ashcroft', 'Was that a flash? Waiter!', { shake: 0.04 }), shot(A.orbit(G.player, 2.6, 3.5, 1.9), G.player, 2, 'Arjun', 'Soup is off, sahib.')]);
        star('The flash goes off');
        for (const g of guards) if (!g.dead) g.mode = 'hostile';
        A.heat(2);
        A.obj('Get away from the club with the camera');
        await A.until(() => d2(pp(), P('chowringhee_club')) > 120, () => A.teleport(at('chowringhee_club', 0, 130)));
        A.disguise(null);
        await loseHeat(A);
      }, { at: 'coffee_house' });
      A.obj('Take the film to Mira at the press');
      await A.goto('college_st_press', 5, { foot: true });
      const mira = npc(A, 'mira', A.near('college_st_press', 1, 2.5)); face(mira, G.player.pos);
      await A.talk([['Mira', 'You were in the Chowringhee Club in a waiter\'s jacket. I would pay to see that photograph too.'], ['Arjun', 'Develop it tonight. The Colonel saw a face. He will not forget it.']], { with: mira });
    },
  },
  {
    id: 17, chapter: 4, title: 'TRAM CHASE', sub: 'The Esplanade line', type: ['CHASE'], giver: 'cinema', ch: 'I', reward: 650,
    async run(A) {
      A.setTime(10);
      const imran = npc(A, 'imran', A.near('cinema', 1, 2.5)); face(imran, G.player.pos);
      await A.talk([['Imran', 'Bhai, bad news with your chai. Mira\'s boy was carrying the film to the printer.'], ['Imran', 'A pickpocket took it off him outside the cinema. One of Pike\'s little birds.'], ['Arjun', 'Where is he?'], ['Imran', 'There! Running for the Esplanade tram. If he reaches Lalbazar, the film is ash.']], { with: imran });
      const st = lane('esplanade_tram_depot', 40);
      const tram = A.veh(['tram', 'van'], st, st.heading, { locked: true, hp: 3000, minHp: 2500, color: '#6b1f1f' });
      const thief = npc(A, 'pickpocket', A.near('cinema', 8, 14), { hp: 60 });
      A.beatable(thief, 0.4);
      A.walk(thief, A.route(thief.pos, { x: st.x, z: st.z }), 5.2);
      A.obj('Catch the pickpocket');
      await A.chase(thief, { catchR: 2.2, far: 120, arriveOk: true, name: 'the pickpocket', done: () => d2(G.player.pos, thief.pos) < 2.2 || (thief.walkH && thief.walkH.done), cheat: () => thief.walkH.finish() });
      // He makes the tram either way: the chase is the point.
      A.ride(thief, tram, { x: 0, y: 3, z: 2 });
      tram.setRoute(path(A, tram.pos, at('esplanade_tram_depot', 0, -60), 'lalbazar'), 9); tram.ignoreT = 1e9;
      G.sfx.bell && G.sfx.bell();
      A.obj('He is on the tram roof. Catch the tram!'); A.tip('Run or drive alongside the tram.');
      A.chat([['Imran', 'Ride the roof like the college boys! The conductor never looks up!']]);
      await A.chase(tram, { catchR: 5, far: 170, name: 'the tram', escapeMsg: 'The film reached Lalbazar.' });
      // ★ leap onto the tram roof and ride it down Chowringhee
      await jump(A, tram, { height: 3.5, endY: 3, then: () => A.ride(G.player, tram, { x: 0, y: 3, z: -3 }, { face: true }) });
      await A.cutscene([shot(A.orbit(tram, Math.PI / 2, 12, 6), tram, 2.4, 'Arjun', 'Hold on to the pole, hold on to the pole...'), shot(A.orbit(tram, Math.PI * 0.85, 6, 4.5), thief, 2.2, 'Pickpocket', 'Arre baap! He is on the roof!')]);
      star('Riding the tram roof');
      A.unpin(thief); thief.pos.set(tram.pos.x + 3, 0, tram.pos.z + 3); thief.flee(G.player.pos, 60);
      await jump(A, { x: tram.pos.x - 3, z: tram.pos.z - 3 }, { height: 2, y: 3 });
      A.unpin(G.player);
      A.obj('Run the pickpocket down');
      thief.arrived = false;
      await A.chase(thief, { catchR: 3, far: 90, arriveOk: true, name: 'the pickpocket', done: () => thief.beaten || d2(G.player.pos, thief.pos) < 3 });
      thief.mode = 'stand'; face(thief, G.player.pos);
      await A.talk([['Pickpocket', 'Take it, take it! Pike pays two rupees. Two rupees is not worth a tram!'], ['Arjun', 'Tell Pike the next roll is of him.']], { with: thief });
      thief.flee(G.player.pos, 20);
      A.obj('Bring the film to the press');
      await A.goto('college_st_press', 5);
      await A.talk([['Mira', 'Arjun! The boy told me. You rode a tram roof down Chowringhee?'], ['Arjun', 'Second class. The view is better.']]);
    },
  },
  {
    id: 18, chapter: 4, title: 'THE RACE', sub: 'Round the Maidan', type: ['RACE'], giver: 'seth_mansion', ch: 'S', reward: 1000,
    async run(A) {
      A.setTime(16.5);
      await A.stage('brief', async () => {
        const seth = npc(A, 'seth', A.near('seth_mansion', 1, 2.5)); face(seth, G.player.pos);
        await A.talk([['Seth Dhanraj', 'Arjun. Sit. You have made friends with a schoolteacher and enemies of a Colonel. Both are expensive.'], ['Seth Dhanraj', 'Major Dunmore of the Fort says no native can drive. I have wagered ten thousand that mine can.'], ['Arjun', 'And if I lose?'], ['Seth Dhanraj', 'Then you owe me ten thousand, and I own you properly. Go.']], { with: seth });
      });
      await A.stage('race', async () => {
        A.obj('Go to the start line on the Maidan');
        await A.goto('maidan_race_start', 10);
        const s1 = lane('maidan_race_start', 30), s2 = lane('maidan_race_start', 30, 8, 0);
        const mine = A.veh('roadster', s1, s1.heading, { color: '#8c1c1c' });
        const rival = A.veh('roadster', s2, s2.heading, { color: '#1f3d2c', locked: true, minHp: 60 });
        const major = npc(A, 'major', A.offset('maidan_race_start', 4, 4)); face(major, G.player.pos);
        A.failIf(() => mine.dead, 'The Seth\'s Bentley was wrecked.');
        await A.talk([['Major Dunmore', 'Round the Memorial, past the Fort gate, Park Street and back. Try not to scratch my paint, boy.'], ['Arjun', 'I will stay well ahead of it, Major.']], { with: major });
        major.riding = true; major.model.visible = false;
        A.obj('Get in the red Bentley'); await A.enter(mine);
        const pts = ['victoria_memorial', 'fort_william_gate', 'park_st_jazz', 'chowringhee_club', 'maidan_race_start'].map(P);
        for (const n of ['3', '2', '1']) { G.ui.banner(n, '', '#fff', 0.9); G.sfx.click(); await A.wait(1); }
        G.ui.banner('JAO!', '', '#9be08a', 1.2);
        rival.setRoute(path(A, rival.pos, ...pts), 24);
        const rb = A.blip(rival, 'D', '#6fa3ff');
        const w = A.failIf(() => rival.arrived, 'Major Dunmore won the wager.');
        await A.race(pts, 14);
        A.unwatch(w); A.unblip(rb);
        // ★ photo finish
        if (d2(rival.pos, pts[pts.length - 1]) < 60) { star('Photo finish'); await A.cutscene([shot(A.orbit(mine, 0.6, 6, 1.4), rival, 2.4, 'Major Dunmore', 'By a bonnet! By a blasted bonnet!')]); }
      }, { at: 'seth_mansion' });
      await A.talk([['Seth Dhanraj (later)', 'Ha! Dunmore\'s face, like milk left in the sun. Ten thousand, and the Fort owes me a favour.'], ['Arjun', 'The Colonel was watching from the stand.'], ['Seth Dhanraj', 'Of course he was. He bet against you.']]);
    },
  },
  {
    id: 19, chapter: 4, title: "THE COLONEL'S AIDE", sub: 'Park Street, after midnight', type: ['KIDNAP'], giver: 'bhola_godown', ch: 'B', reward: 900,
    async run(A) {
      A.setTime(23.5); A.rain(true);
      await A.stage('brief', async () => {
        const bhola = npc(A, 'bhola', A.near('bhola_godown', 1, 2.5)); face(bhola, G.player.pos);
        await A.talk([['Bhola Da', 'Mira\'s photograph shook the Colonel. Not enough. A photograph is a rumour. A ledger is a rope.'], ['Bhola Da', 'His aide, Captain Hollis, keeps the supply ledgers. Tonight he is drunk at the Park Street jazz club.'], ['Arjun', 'And you want him to sober up somewhere quiet.'], ['Bhola Da', 'In my godown. Imran waits with the taxi at the kitchen door.']], { with: bhola });
      });
      let aide;
      await A.stage('grab', async () => {
        A.obj('Go to the jazz club on Park Street');
        await A.goto('park_st_jazz', 6, { foot: true });
        const bouncers = gang(A, 'lathial', 'park_st_jazz', [[5, 3, 'lathi'], [-5, 3, 'lathi'], [7, -8, 'revolver']], { name: 'Bouncer' });
        aide = npc(A, 'aide', at('park_st_jazz', 2, -6));
        const tp = lane('jazz_kitchen', 30), taxi = A.veh('sedan', tp, tp.heading, { color: '#141414' });
        const imran = npc(A, 'imran', A.offset('jazz_kitchen', 2, 0)); face(imran, G.player.pos);
        A.failIf(() => taxi.dead, 'Imran\'s taxi was wrecked.'); keep(A, imran, 'Imran was killed.');
        A.chat([['Captain Hollis', '...and the band plays "Tiger Rag" and nobody in this city knows the words. Another!']]);
        const S = A.stealth({ guards: bouncers, range: 10, onAlert: () => { A.heat(1); A.chat([['Bouncer', 'Oi! Leave the sahib alone!']]); } });
        A.tip('Grab him from behind. Carry him out through the kitchen to Imran\'s taxi.');
        const deliver = later(A.kidnap(aide, { into: taxi, to: 'bhola_godown', name: 'Captain Hollis', lines: { grab: [['Captain Hollis', 'I say— unhand me!']], struggle: [['Captain Hollis', 'Help! Help! A native has me!']], boot: [['Captain Hollis', 'Not the boot! I am an officer!']] } }));
        await A.until(() => aide.kidnap && aide.kidnap.state !== 'free', () => {});
        S.stop();
        // ★ out through the kitchen into the rain
        await A.cutscene([shot(above(P('jazz_kitchen'), 2.5, -4, 3), 'jazz_kitchen', 2.4, 'Cook', 'Not through my kitchen! Not through my— the biryani!'), shot(above(P('jazz_kitchen'), 5, 6, 6), taxi, 2.2, 'Imran', 'In the boot, in the boot! The meter is running.')]);
        star('Out through the kitchen');
        for (const g of bouncers) if (!g.dead) g.mode = 'hostile';
        await deliver;
      }, { at: 'bhola_godown' });
      A.unboot(aide, A.offset('bhola_godown', 2, 1));
      const bhola = npc(A, 'bhola', A.near('bhola_godown', 1, 2.5)); face(bhola, aide);
      await A.talk([['Captain Hollis', 'You will hang for this. All of you.'], ['Bhola Da', 'Captain, I am sixty years old and very tired. Where are the ledgers?'], ['Captain Hollis', '...In the Quartermaster\'s office. In the Fort. Behind three hundred rifles.'], ['Bhola Da', 'Good. We need rifles too.']], { with: aide });
    },
  },
  {
    id: 20, chapter: 4, title: 'FORT WILLIAM', sub: 'Three hundred rifles', type: ['HEIST', 'STEALTH'], giver: 'garage', ch: 'I', reward: 1500,
    async run(A) {
      A.setTime(4.5);
      await A.stage('brief', async () => {
        const imran = npc(A, 'imran', A.near('garage', 1, 2.5)); face(imran, G.player.pos);
        await A.talk([['Imran', 'Hollis\'s pass, Hollis\'s cap. In the dark you are almost an officer. Do not speak, your English is too good.'], ['Imran', 'An army lorry stands loaded in the motor pool. The ledgers are in the cab. Drive it out before the bugle.'], ['Arjun', 'And the gate?'], ['Imran', 'Gates are made of wood, bhai.']], { with: imran });
      });
      A.give('revolver', 24);
      let lorry;
      await A.stage('fort', async () => {
        A.disguise('officer', { top: '#8a7f55', bottom: '#8a7f55', hat: '#7c7350' });
        A.obj('Get to the Fort William gate');
        await A.goto('fort_william_gate', 6, { foot: true });
        const lp = lane('fort_motor_pool', 30);
        lorry = A.veh('armylorry', lp, lp.heading, { hp: 320 });
        const sentries = gang(A, 'soldier', 'fort_motor_pool', [[-10, -8], [8, -12], [12, 8], [-14, 6], [0, 16]], { faction: 'enemy', acc: 0.85, name: 'Sentry' });
        sentries.slice(0, 2).forEach((g) => A.walk(g, [A.near('fort_motor_pool', 4, 14), A.near('fort_motor_pool', 4, 14)], 1.2, { loop: true }));
        let alarm = false;
        const S = A.stealth({ guards: sentries, range: 14, disguise: 'officer', onAlert: () => { alarm = true; A.chat([['Sentry', 'Intruder in the motor pool! Sound the bugle!']]); } });
        A.obj('Reach the army lorry without raising the alarm'); A.tip('Your cap fools them from a distance. Keep the sheds between you.');
        await A.enter(lorry);
        S.stop(); A.disguise(null);
        // ★ through the Fort gate in an army lorry
        await A.cutscene([shot(above(P('fort_william_gate'), 3, 6, -4), 'fort_william_gate', 2.4, 'Sentry', alarm ? 'Stop that lorry! Fire!' : 'Morning, sir— sir? The gate is not—', { shake: 0.06 }), shot(A.orbit(lorry, 0.5, 10, 4), lorry, 1.8)]);
        star('Through the Fort gate');
      }, { at: 'garage' });
      if (!lorry) { const lp = lane('fort_william_gate', 40); lorry = A.veh('armylorry', lp, lp.heading, { hp: 320 }); }
      A.failIf(() => lorry.dead, 'The rifle lorry was destroyed.');
      A.heat(3);
      const chasers = [lane('fort_william_gate', 70, 40, 0), lane('victoria_memorial', 60)].map((s) => A.veh('armylorry', s, s.heading, { ai: 'chase', gunner: true, occupants: 2, occKind: 'soldier' }));
      A.obj('Drive the rifles to Bhola Da\'s godown');
      A.chat([['Arjun', 'Three hundred rifles and the King\'s own ledger. The Colonel will feel this one.']]);
      await A.goto('bhola_godown', 9, { veh: lorry, stop: true });
      for (const c of chasers) c.occupants = 0;
      await loseHeat(A);
      const bhola = npc(A, 'bhola', A.near('bhola_godown', 1, 2.5)); face(bhola, G.player.pos);
      await A.talk([['Bhola Da', 'Army rice to the Seth, army rifles to the Seth\'s enemies. The Colonel runs a fair shop.'], ['Arjun', 'The ledger names Lin Mei too. The Seth\'s opium goes through Tiretta Bazaar.'], ['Bhola Da', 'Then go and play cards in Chinatown. Lose a little. She likes that.']], { with: bhola });
    },
  },
];

// ---- Chapter 5: Tiretta and the Docks ----------------------------------------
const CH5 = [
  {
    id: 21, chapter: 5, title: "LIN MEI'S PRICE", sub: 'Chapter 5 — Tiretta and the Docks', type: ['TALK', 'FIGHT'], giver: 'tiretta_den', ch: 'L', reward: 700,
    async run(A) {
      A.setTime(22);
      const lin = npc(A, 'linmei', A.near('tiretta_den', 1, 2.5), { hp: 300 }); face(lin, G.player.pos);
      keep(A, lin, 'Lin Mei was killed.');
      await A.talk([['Lin Mei', 'Arjun Sen. You lose at fan-tan like a gentleman. That is rare in this city.'], ['Arjun', 'I came to buy, not to play. The Seth\'s opium.'], ['Lin Mei', 'Everything here has a price. Mine is this: the Seth\'s men drink in my den and never pay. Tonight they will.'], ['Lin Mei', 'They are coming now. Do not break the good tables.']], { with: lin });
      const table = A.stall(A.offset('tiretta_den', 3, 6), 0);
      const w1 = gang(A, 'thug', 'tiretta_den', [[8, 4, 'lathi'], [-7, 5], [6, -7], [-8, -6, 'lathi']], { mode: 'hostile' });
      A.obj('Throw the Seth\'s men out of the den');
      await A.dead(w1.slice(1));
      // ★ a man thrown through the mahjong table
      if (!w1[0].dead) {
        await A.cutscene([shot(A.orbit(w1[0], 1, 5, 2), w1[0], 1.6, 'Lin Mei', 'Not the mahjong table!', { at: () => A.fling(w1[0], A.offset('tiretta_den', 3, 6), { stall: table, height: 1.8 }) })]);
      }
      await A.dead(w1);
      star('Through the mahjong table');
      A.chat([['Lin Mei', 'That was a good table.'], ['Arjun', 'He was a bad man.']]);
      const boss = npc(A, 'thug', A.offset('tiretta_den', 0, 12), { mode: 'hostile', hp: 260, weapon: 'lathi', name: 'Chhote Bhatia' });
      const w2 = gang(A, 'thug', 'tiretta_den', [[4, 14, 'revolver'], [-4, 14, 'lathi']], { mode: 'hostile' });
      A.obj('Finish the Seth\'s nephew and his men');
      await A.dead([boss, ...w2]);
      await A.talk([['Lin Mei', 'The bill is paid. Now my side. The Seth stores his opium in a godown at Kidderpore, under the sign of a jute company.'], ['Lin Mei', 'Burn it and the Colonel loses his cut. Burn it badly and the docks burn with it.'], ['Arjun', 'Why help me?'], ['Lin Mei', 'Because a city with one king has no use for a woman who sells secrets.']], { with: lin });
    },
  },
  {
    id: 22, chapter: 5, title: 'OPIUM GODOWN', sub: 'Kidderpore', type: ['DESTROY'], giver: 'tiretta_den', ch: 'L', reward: 1200,
    async run(A) {
      A.setTime(1);
      await A.stage('brief', async () => {
        const lin = npc(A, 'linmei', A.near('tiretta_den', 1, 2.5)); face(lin, G.player.pos);
        await A.talk([['Lin Mei', 'Kerosene bottles and desi bombs from my cousin. Three stacks of chests inside the godown.'], ['Lin Mei', 'The watchmen change at two. Be gone by then.']], { with: lin });
      });
      A.give('molotov', 6); A.give('bomb', 6); A.give('revolver', 18);
      await A.stage('burn', async () => {
        A.obj('Go to the opium godown');
        await A.goto('opium_godown', 20);
        const ts = [[-8, -4], [0, 6], [9, -3]].map(([dx, dz]) => A.target(at('opium_godown', dx, dz), { color: '#5a3a2a', name: 'Opium' }));
        gang(A, 'guard', 'opium_godown', [[-14, 0], [14, 2], [0, -12, 'rifle'], [4, 14], [-6, 16, 'rifle']], { guard: true, alertR: 20, acc: 0.85 });
        A.timer(240);
        A.obj('Burn the three stacks of opium'); A.tip('Molotovs and desi bombs: select them and <b>left click</b> to throw. Stand well back.');
        await destroyAll(A, ts, 'Opium burned');
        A.stopTimer();
        // ★ the river turns orange
        await A.cutscene([shot(above(P('opium_godown'), 18, 30, 30), 'opium_godown', 3, 'Arjun', 'Half a crore of the Seth\'s money, going up like Diwali.', { cam2: above(P('opium_godown'), 24, 40, 10) })]);
        star('The river turns orange');
        A.heat(2);
        await loseHeat(A);
      }, { at: 'tiretta_den' });
      await A.talk([['Arjun', 'The Seth will know by morning. So will Pike.'], ['Arjun', 'They will go for the weakest one of us first.']]);
    },
  },
  {
    id: 23, chapter: 5, title: 'BLACK MARIA', sub: 'Imran is taken', type: ['RESCUE', 'CHASE'], giver: 'coffee_house', ch: 'M', reward: 1100,
    async run(A) {
      A.setTime(9);
      await A.stage('brief', async () => {
        const mira = npc(A, 'mira', A.near('coffee_house', 1, 2.5)); face(mira, G.player.pos);
        await A.talk([['Mira', 'They took Imran at dawn. Pike himself. They say he burned the opium.'], ['Mira', 'The Black Maria moves him from Lalbazar to Alipore Jail this morning. Once the jail gates close he disappears.'], ['Arjun', 'Then the van does not reach the gates.']], { with: mira });
      });
      A.give('revolver', 24);
      let van;
      await A.stage('van', async () => {
        const vs = lane('lalbazar', 40);
        van = A.veh('van', vs, vs.heading, { locked: true, minHp: 80 });
        const es = lane('lalbazar', 40, -14, 0), escortCar = A.veh('police', es, es.heading, { locked: true, ai: 'chase', target: van, keep: 15, occupants: 2 });
        escortCar.occFaction = 'enemy'; escortCar.occWeapon = 'revolver';
        const cops = []; escortCar.onDismount = (p) => { cops.push(p); };
        A.obj('Intercept the Black Maria near Lalbazar');
        const b = A.blip(van, 'V', '#6fa3ff'), t0 = G.clock;
        await A.until(() => d2(pp(), van.pos) < 160 || G.clock > t0 + 60, () => A.teleport(A.offset(van, 0, 30)));
        van.setRoute(path(A, van.pos, 'writers_building', 'chowringhee_club', 'alipore_jail'), 10.5);
        const w = A.failIf(() => van.arrived, 'Imran is inside Alipore Jail.');
        A.obj('Stop the Black Maria: ram it or shoot it');
        await A.until(() => van.hp <= 170, () => { van.hp = 160; });
        A.unwatch(w); A.unblip(b); van.ai = null; van.driver = false;
        // ★ the Black Maria slews across the tram lines and stops
        await A.cutscene([shot(A.orbit(van, 0.8, 7, 2), van, 2.2, 'Imran (inside)', 'Who is driving this thing? I want a refund!', { shake: 0.1 })]);
        star('The Black Maria stops');
        for (const [dx, dz, wpn] of [[-2.6, 1, 'revolver'], [2.6, 1, 'revolver'], [0, -4.5, 'rifle']]) cops.push(A.ped('police', A.offset(van, dx, dz), { faction: 'enemy', mode: 'hostile', weapon: wpn, acc: 0.85 }));
        if (!escortCar.dead && escortCar.occupants) escortCar.dismount();
        A.obj('Deal with the escort');
        await A.dead(cops);
      }, { at: 'lalbazar' });
      const imran = npc(A, 'imran', van ? A.offset(van, 2.5, -3.5) : A.near('lalbazar', 3, 6));
      await A.talk([['Imran', 'Arjun! I told them you would come. They laughed. Who is laughing now?'], ['Arjun', 'Laugh in the car. Half of Lalbazar is behind us.']], { with: imran });
      A.heat(3);
      A.obj('Take Imran to his garage');
      await A.escort(imran, 'garage');
      await loseHeat(A);
      await A.talk([['Imran', 'In the lock-up I heard Pike on the telephone. Girls from Sealdah. Rangoon Jack. A ship.'], ['Arjun', 'Jack trades in people now?'], ['Imran', 'Jack trades in anything that floats or can be made to.']], { with: imran });
    },
  },
  {
    id: 24, chapter: 5, title: 'MISSING GIRLS', sub: 'Sealdah to the docks', type: ['RESCUE', 'STEALTH'], giver: 'sealdah_station', ch: 'M', reward: 1300,
    async run(A) {
      A.setTime(18);
      await A.stage('brief', async () => {
        const mira = npc(A, 'mira', A.near('sealdah_station', 1, 2.5)); face(mira, G.player.pos);
        const mother = npc(A, 'girl', A.near('sealdah_station', 2, 4), { name: 'A mother' }); face(mother, G.player.pos);
        await A.talk([['A mother', 'They said there was work in a house in Ballygunge. Three girls from our village. They went in a lorry.'], ['Mira', 'Jack\'s men come off every refugee train. The lorry is loading again now.'], ['Arjun', 'Then I follow it. Quietly. And then not quietly.']], { with: mother });
      });
      await A.stage('tail', async () => {
        A.obj('Get a vehicle and wait near Sealdah');
        const cs = lane('sealdah_station', 60, 30, 0), spare = A.veh('sedan', cs, cs.heading);
        const wait = at('sealdah_station', 0, 20);
        await A.until(() => G.player.vehicle && d2(pp(), wait) < 14 && G.playerSpeed() < 3, () => {
          if (!G.player.vehicle) { spare.locked = false; G.enterVehicle(spare); }
          const v = G.player.vehicle; if (v) { v.pos.set(wait.x, 0, wait.z); v.vx = v.vz = v.fs = 0; }
        });
        const ls = lane('sealdah_station', 50), lorry = A.veh('lorry', ls, ls.heading, { locked: true, minHp: 9999 });
        await A.talk([['Arjun', 'There. The tarpaulin lorry with no plates.']]);
        lorry.setRoute(path(A, lorry.pos, 'chowringhee_club', 'dock_warehouse'), 10);
        A.obj('Tail the lorry. Not too close, not too far.');
        await A.follow(lorry, 14, 150, { spot: true, name: 'the lorry' });
      }, { at: 'sealdah_station' });
      const guards = gang(A, 'smuggler', 'dock_warehouse', [[-8, 6, 'revolver'], [8, 6], [0, -10, 'rifle'], [12, -6], [-12, -8, 'revolver']], { acc: 0.85, name: 'Smuggler' });
      const girls = [[-3, 2], [0, 3], [3, 2]].map(([dx, dz]) => npc(A, 'girl', at('dock_warehouse', dx, dz), { faction: 'ally', name: 'Girl' }));
      girls.forEach((g) => keep(A, g, 'One of the girls was killed.'));
      const jack = npc(A, 'jack', at('dock_warehouse', 0, 16), { invulnerable: true, weapon: null });
      let loud = false;
      const S = A.stealth({ guards, range: 14, hides: [A.offset('dock_warehouse', -14, 0), A.offset('dock_warehouse', 14, 0)], onAlert: () => { loud = true; A.chat([['Rangoon Jack', 'Company! Kill him and load the girls!']]); } });
      A.obj('Clear the warehouse guards'); A.tip('Quiet is better. Blue rings hide you while you stand still.');
      await A.dead(guards);
      S.stop();
      // ★ Jack salutes from his launch and slips away
      jack.flee(G.player.pos, 30);
      await A.cutscene([shot(above(P('steamer_berth'), 4, -10, -6), jack, 2.6, 'Rangoon Jack', loud ? 'Noisy, Sen! Noisy men die young on the river!' : 'Clever, Sen. Clever men die young on the river.')]);
      star('Rangoon Jack slips away');
      jack.remove();
      A.obj('Get the girls out');
      await A.until(() => d2(G.player.pos, girls[1].pos) < 3, () => { for (const g of girls) g.pos.set(G.player.pos.x + 1.5, 0, G.player.pos.z); });
      for (const g of girls) g.mode = 'follow';
      const vs = lane('dock_warehouse', 40), lorry = A.veh('lorry', vs, vs.heading);
      A.failIf(() => lorry.dead, 'The lorry was destroyed.');
      A.obj('Take the girls in the lorry back to Sealdah');
      await A.enter(lorry);
      await A.escort(girls[1], at('sealdah_station', 0, 20));
      for (const g of girls) { g.riding = false; g.model.visible = true; g.mode = 'stand'; g.pos.set(pp().x + 2, 0, pp().z + 1); }
      const mother = npc(A, 'girl', A.near('sealdah_station', 2, 4), { name: 'A mother' }); face(mother, G.player.pos);
      await A.talk([['A mother', 'Ma Durga sent you. I will light a lamp for you every Puja.'], ['Mira', 'One lorry, three girls. Jack has done this a hundred times.'], ['Arjun', 'Then we stop the man who pays him.']], { with: mother });
    },
  },
  {
    id: 25, chapter: 5, title: 'MIRA TAKEN', sub: 'A black car', type: ['KIDNAP', 'CHASE'], giver: 'college_st_press', ch: 'I', reward: 1500,
    async run(A) {
      A.setTime(13);
      await A.stage('brief', async () => {
        const imran = npc(A, 'imran', A.near('college_st_press', 1, 2.5)); face(imran, G.player.pos);
        await A.talk([['Imran', 'Arjun! A black car at Mira\'s school. Two men in khaki without badges.'], ['Imran', 'The headmistress says they had a letter with a Fort William crest.'], ['Arjun', 'Ashcroft.']], { with: imran });
      });
      A.give('revolver', 24);
      A.obj('Get to the girls\' school');
      await A.goto('girls_school', 14);
      const cs = lane('girls_school', 40), kidnapCar = A.veh('sedan', cs, cs.heading, { locked: true, minHp: 160, color: '#111114' });
      const mira = npc(A, 'mira', cs, { invulnerable: true }); mira.riding = true; mira.model.visible = false;
      A.ride(mira, kidnapCar, { x: 0, y: -5, z: 0 }); // hidden inside
      kidnapCar.setRoute(path(A, kidnapCar.pos, 'chowringhee_club', 'kidderpore_dock', 'steamer_berth'), 15);
      A.chat([['Mira (distant)', 'Arjun! Arjun— ']]);
      const gun = [lane('chowringhee_club', 80), lane('kidderpore_dock', 80)].map((s) => A.veh('sedan', s, s.heading, { ai: 'chase', gunner: true, occupants: 2, occKind: 'guard', color: '#2a2a30' }));
      A.obj('Chase the black car. Do not lose it.'); A.tip('The car is armoured. Stay on it; Ashcroft\'s gunmen will try to box you in.');
      await A.chase(kidnapCar, { far: 230, grace: 10, arriveOk: true, name: 'the black car', escapeMsg: 'You lost Mira.', done: () => kidnapCar.arrived, cheat: finishRoute(kidnapCar) });
      // ★ the car runs straight onto a launch and the launch pulls away
      const launch = A.boat(at('steamer_berth', 0, 18), Math.PI, { locked: true, hp: 5000, minHp: 4000 });
      A.ride(kidnapCar, launch, { x: 0, y: 1.2, z: 0 });
      launch.setRoute([at('steamer_berth', 0, 60), at('sundarbans_jetty', 0, 40)], 14);
      await A.cutscene([shot(above(P('steamer_berth'), 4, 10, -6), kidnapCar, 2.4, 'Arjun', 'The ramp— they are driving onto the launch!'), shot(above(P('steamer_berth'), 9, -14, 20), launch, 3, 'Mira', 'Arjun! The Sundarbans! Jack\'s camp!')]);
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
    id: 26, chapter: 6, title: 'PADDY AND LEDGER', sub: 'Chapter 6 — The Village and the Sundarbans', type: ['TALK', 'DRIVE'], giver: 'garage', ch: 'I', reward: 800,
    async run(A) {
      A.setTime(14);
      await A.stage('brief', async () => {
        const imran = npc(A, 'imran', A.near('garage', 1, 2.5)); face(imran, G.player.pos);
        await A.talk([['Imran', 'The Colonel\'s ledger has a village in it. Gopalpur, past the salt lakes. Four hundred tons of "rotten" rice.'], ['Imran', 'The zamindar there stores it for the Seth. The farmers who grew it are eating boiled leaves.'], ['Arjun', 'And Mira?'], ['Imran', 'The road to Jack\'s creeks runs through that village. We need a boat and a boatman. Go.']], { with: imran });
      });
      await A.stage('drive', async () => {
        const ls = lane('garage', 30), lorry = A.veh('lorry', ls, ls.heading);
        A.failIf(() => lorry.dead, 'The lorry was destroyed.');
        A.obj('Take the lorry'); await A.enter(lorry);
        A.obj('Drive to Gopalpur village');
        A.chat([['Arjun', 'Out past the salt lakes. The city ends and the sky starts.']]);
        const g = P('garage'), v = P('village_square'), mid = { x: (g.x + v.x) / 2, z: (g.z + v.z) / 2 };
        await A.until(() => d2(pp(), mid) < 120 || d2(pp(), v) < 150, () => { const c = G.player.vehicle; if (c) { c.pos.set(mid.x, 0, mid.z); c.vx = c.vz = c.fs = 0; } else A.teleport(mid); });
        // ★ the monsoon breaks over the paddy
        A.rain(true); G.sfx.boom && G.sfx.boom(pp()); G.cam.shake = 0.2;
        star('The monsoon breaks');
        A.chat([['Arjun', 'Rain like the sky owes money.']]);
        await A.goto('village_square', 10, { veh: lorry, stop: true });
        A.obj('Get out'); await A.until(() => !G.player.vehicle, () => G.exitVehicle(true));
      }, { at: 'garage' });
      A.rain(true);
      const farmer = npc(A, 'farmer', A.near('village_square', 1, 2.5)); face(farmer, G.player.pos);
      for (const [dx, dz] of [[-3, 2], [4, -2], [-2, -3]]) { const p = npc(A, 'millhand', A.offset('village_square', dx, dz), { name: 'Farmer' }); face(p, G.player.pos); }
      await A.talk([['Haru Mondal', 'A city man in a lorry. Are you the Seth\'s new collector? We have nothing left. Even the seed rice went.'], ['Arjun', 'I am the man who burned his opium. Where is your rice?'], ['Haru Mondal', 'In the zamindar\'s granary, behind his lathials. Roy-babu signed it to the Seth "for safe keeping".']], { with: farmer });
      A.obj('Look at the granary from the paddy, quietly');
      const lathials = gang(A, 'lathial', 'village_granary', [[-6, 3, 'lathi'], [6, 3, 'lathi'], [0, -6, 'lathi']], { name: 'Lathial' });
      const S = A.stealth({ guards: lathials, range: 12, failOnAlert: 'The lathials saw you. Roy-babu will move the rice.' });
      await A.goto(at('village_granary', 0, 24), 4, { foot: true });
      A.give('binoculars');
      await hold(A, at('village_granary', 0, 24), 5, 4, 'COUNTING SACKS');
      S.stop();
      A.obj('Go back to Haru Mondal');
      await A.goto(farmer, 3, { foot: true });
      await A.talk([['Arjun', 'Sacks to the roof. Seth Dhanraj\'s stamp on every one.'], ['Haru Mondal', 'The paper that gives them away is in Roy-babu\'s iron chest. Only his own hand can undo it.'], ['Arjun', 'Then tonight he writes a new paper.']], { with: farmer });
    },
  },
  {
    id: 27, chapter: 6, title: 'THE ZAMINDAR', sub: 'A signature by lantern light', type: ['STEALTH', 'KIDNAP'], giver: 'village_square', ch: 'Z', reward: 1300,
    async run(A) {
      A.setTime(1.5);
      await A.stage('brief', async () => {
        const farmer = npc(A, 'farmer', A.near('village_square', 1, 2.5)); face(farmer, G.player.pos);
        await A.talk([['Haru Mondal', 'His lathials sleep at the gate. Two walk the courtyard. Roy-babu sleeps upstairs with a shotgun and a bad conscience.'], ['Arjun', 'Then I wake him quietly.']], { with: farmer });
      });
      let roy, woke = false;
      await A.stage('grab', async () => {
        A.obj('Get to the zamindar\'s house');
        await A.goto(at('village_zamindar_house', 0, 20), 6, { foot: true });
        const lathials = gang(A, 'lathial', 'village_zamindar_house', [[-8, 6, 'lathi'], [8, 6, 'lathi'], [-4, -6, 'lathi'], [6, -8, 'revolver']], { name: 'Lathial' });
        lathials.slice(2).forEach((g) => A.walk(g, [A.offset('village_zamindar_house', -8, -4), A.offset('village_zamindar_house', 8, -4)], 1.1, { loop: true }));
        roy = npc(A, 'zamindar', A.offset('village_zamindar_house', 0, -2));
        roy.heading = Math.PI;
        const S = A.stealth({ guards: lathials, range: 13, night: true, onAlert: () => {
          woke = true; roy.flee(G.player.pos, 40);
          A.chat([['Zamindar Roy', 'Dacoits! Dacoits! Ram Singh, the gun!']]);
        } });
        A.obj('Get into the house without waking the lathials'); A.tip('If they see you, Roy-babu runs. Catch him before he reaches the road.');
        const fled = A.failIf(() => d2(roy.pos, P('village_zamindar_house')) > 200, 'Roy-babu got away to the police.');
        const deliver = later(A.kidnap(roy, { to: 'village_square', name: 'Roy-babu', lines: { grab: [['Zamindar Roy', 'Who— what— put me down!']], struggle: [['Zamindar Roy', 'I am the zamindar! I own this soil!']], plead: [['Zamindar Roy', 'Money? I have money. Name it.']] } }));
        await A.until(() => roy.kidnap && roy.kidnap.state !== 'free', () => {});
        S.stop(); A.unwatch(fled);
        await deliver;
      }, { at: 'village_square' });
      if (!roy) roy = npc(A, 'zamindar', A.offset('village_square', 2, 0));
      A.unboot(roy, A.offset('village_square', 1.5, 0));
      // ★ through the paddy with a zamindar on your shoulder, as the lanterns come on
      await A.cutscene([shot(above(P('village_square'), 2.5, 10, 4), 'village_square', 2.6, 'Haru Mondal', woke ? 'The whole village heard. Good. Let them come and watch.' : 'Not one dog barked. Light the lanterns.')]);
      star('Lanterns in the square');
      const farmer = npc(A, 'farmer', A.near('village_square', 2, 4)); face(farmer, roy);
      const ink = at('village_square', 1, -1);
      face(roy, ink);
      await A.talk([['Zamindar Roy', 'You cannot make me sign. The Seth will have my lands. The Collector will have your neck.'], ['Arjun', 'The Seth is losing his godowns one by one. Choose which fire you want to stand near, Roy-babu.'], ['Haru Mondal', 'Sign, babu. Your father fed this village in the famine of 1919. Be his son for one night.']], { with: roy });
      A.obj('Stand over him while he signs');
      await hold(A, ink, 4, 5, 'SIGNING');
      await A.talk([['Zamindar Roy', '...It is signed. The rice belongs to the village. God help me.'], ['Haru Mondal', 'And this, city man, is for you. My cousin Gour has a boat. He knows every creek to Jack\'s camp.']], { with: farmer });
    },
  },
  {
    id: 28, chapter: 6, title: 'INTO THE MANGROVES', sub: 'The tide waits for no one', type: ['BOAT'], giver: 'sundarbans_jetty', ch: 'B', reward: 1000,
    async run(A) {
      A.setTime(17);
      await A.stage('brief', async () => {
        const bhola = npc(A, 'bhola', A.near('sundarbans_jetty', 1, 2.5)); face(bhola, G.player.pos);
        const gour = npc(A, 'boatman', A.near('sundarbans_jetty', 2, 4)); face(gour, G.player.pos);
        await A.talk([['Bhola Da', 'I came myself. Mira printed my nephew\'s wedding cards for nothing. And I have not seen a tiger since I was a boy.'], ['Gour', 'The tide turns soon. After that the creeks are mud, and the mud has teeth.'], ['Arjun', 'Tigers?'], ['Gour', 'Crocodiles. The tigers have manners.']], { with: bhola });
      });
      const boat = A.boat(at('sundarbans_jetty', 0, 10), Math.PI / 2);
      A.failIf(() => boat.dead, 'The boat sank.');
      A.obj('Get in the boat'); await A.enter(boat);
      A.timer(200);
      A.chat([['Gour', 'Left at the dead sundari tree. Then right where the water smells of smoke.']]);
      await A.race(['creek_1', 'creek_2'], 16, 'Creek');
      // ★ a tiger on the mud bank (a real one if the nature area has her; otherwise the camera holds on the empty bank)
      await A.goto('tiger_bank', 18, { veh: boat });
      await A.cutscene([shot(above(P('tiger_bank'), 2, 12, -6), at('tiger_bank', 6, 0), 3, 'Bhola Da', 'Do not move. Do not breathe. She is looking at you, not me.', { fov: 30 }), shot(A.orbit(boat, 2.4, 4, 1.5), boat, 2, 'Arjun', '...Mausi, we are only passing through.')]);
      star('A tiger on the mud bank');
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
      await A.talk([['Bhola Da', 'Five sentries on the outside. Kill them quietly and the rest wake up to an empty camp.'], ['Bhola Da', 'Take my khukri. It does not go bang.']], { with: bhola });
      A.give('khukri'); A.give('revolver', 24); A.give('rifle', 10);
      const sentries = gang(A, 'smuggler', 'sundarbans_camp', [[-20, 18, 'rifle'], [20, 18, 'revolver'], [-26, -4, 'rifle'], [26, -6], [0, 26, 'revolver']], { acc: 0.85, name: 'Sentry' });
      sentries.slice(0, 2).forEach((g, k) => A.walk(g, [A.offset('sundarbans_camp', k ? 20 : -20, 18), A.offset('sundarbans_camp', 0, 22)], 1.1, { loop: true }));
      const sleepers = [];
      let alarm = false;
      const wake = (list) => sleepers.push(...gang(A, 'smuggler', 'sundarbans_camp', list, { mode: 'hostile', acc: 0.85 }));
      const S = A.stealth({ guards: sentries, range: 14, night: true, hides: [A.offset('sundarbans_camp', -12, 24), A.offset('sundarbans_camp', 14, 22)], onAlert: () => {
        alarm = true;
        A.chat([['Smuggler', 'Haramzada in the camp! Wake Jack\'s boys!']]);
        wake([[-6, -6, 'revolver'], [6, -6, 'rifle'], [0, -12, 'tommy'], [-10, 0], [10, 0, 'revolver']]);
      } });
      A.obj('Take out the sentries. Quietly if you can.');
      await A.dead(sentries);
      S.stop();
      const drums = A.target(at('sundarbans_camp', 0, -4), { color: '#4a5a3a', hp: 80, name: 'Fuel drums' });
      if (!alarm) {
        // ★ the fuel drums go up under the sleeping camp
        A.obj('Blow the fuel drums: the rest are asleep around them');
        A.give('bomb', 4); A.tip('Shoot or bomb the stacked drums.');
        await destroyAll(A, [drums], 'Fuel drums');
        star('The fuel drums go up');
        wake([[-14, -10, 'revolver'], [14, -10, 'rifle']]);
      } else {
        A.obj('Fight off the camp'); A.tip('The fuel drums in the middle of the camp make a fine bomb.');
      }
      await A.dead(sleepers);
      if (alarm) star('Camp cleared the loud way');
      await A.talk([['Bhola Da', 'Ha! My knees are sixty, my heart is twenty.'], ['Arjun', 'Jack is not here. And the cage by the creek has a lock on it.']], { with: bhola });
    },
  },
  {
    id: 30, chapter: 6, title: 'MIRA', sub: 'Escape at dawn', type: ['RESCUE', 'ESCORT', 'BOAT'], giver: 'sundarbans_camp', ch: 'M', reward: 2000,
    async run(A) {
      A.setTime(5);
      let mira;
      await A.stage('jack', async () => {
        A.obj('Get to the cage by the creek');
        await A.goto(at('camp_cage', 0, 3), 3, { foot: true });
        mira = npc(A, 'mira', 'camp_cage');
        keep(A, mira, 'Mira was killed.');
        await A.talk([['Mira', 'You took your time. I counted the mosquitoes. Four thousand and eleven.'], ['Arjun', 'Can you walk?'], ['Mira', 'I can run. Jack has the key and the launch. He went to fetch the Colonel\'s men from the river.']], { with: mira });
        const jack = npc(A, 'jack', at('sundarbans_camp', -16, -18), { mode: 'hostile', hp: 450, weapon: 'tommy', acc: 0.8 });
        const crew = gang(A, 'smuggler', 'sundarbans_camp', [[-20, -14, 'rifle'], [-10, -22, 'revolver'], [-24, -22, 'revolver']], { mode: 'hostile', acc: 0.85 });
        A.chat([['Rangoon Jack', 'Sen! You came all this way to die in the mud? That is romance.']]);
        A.obj('Finish Rangoon Jack and his crew'); A.tip('Mira keeps her head down by the cage.');
        await A.dead([jack, ...crew]);
        await A.talk([['Arjun', 'Rangoon Jack. Face down in his own creek.'], ['Mira', 'The key is on his belt. And look— letters. The Colonel\'s hand. The Seth\'s seal.']], { with: mira });
      }, { at: 'sundarbans_camp' });
      if (!mira) { mira = npc(A, 'mira', A.near('sundarbans_camp', 2, 4)); keep(A, mira, 'Mira was killed.'); }
      A.obj('Take Mira to the boat');
      await A.escort(mira, at('sundarbans_camp', 0, 38));
      const bs = at('sundarbans_camp', 0, 44), boat = A.boat(bs, Math.PI);
      A.failIf(() => boat.dead, 'The boat sank.');
      A.obj('Get in the boat with Mira'); mira.mode = 'follow';
      await A.enter(boat);
      A.setTime(5.8);
      // ★ the Colonel's launch comes round the bend at dawn
      const ls = at('creek_2'), enemy = A.boat(ls, 0, { ai: 'chase', gunner: true, occupants: 2, occKind: 'soldier' });
      await A.cutscene([shot(above(ls, 3, 10, 10), enemy, 2.4, 'Mira', 'A launch! Khaki on the deck!'), shot(A.orbit(boat, 3, 8, 4), boat, 2, 'Arjun', 'Hold on to something. Hold on to me.')]);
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
  await A.talk([['Arjun', 'You bought my three years for two thousand rupees, Seth-ji. These men you starved for free.'], ['Seth Dhanraj', 'Arjun. Beta. They will tear me apart.'], ['Arjun', 'No. They will walk you to the Magistrate, with your ledgers, in front of the whole city. That is worse.']], seth ? { with: seth } : {});
  if (seth) { seth.mode = 'goto'; seth.dest = A.offset('steamer_berth', 0, -26); seth.destSpeed = 1.2; }
  await A.card('THE MILL HANDS', 'Seth Dhanraj Bhatia was walked through Burrabazar\nby the men he had locked out,\nand stood trial with his own ledgers read aloud.\n\nThe hoarded rice went back to the ration shops.\nColonel Ashcroft\'s name was quietly struck off the Army List.\n\nArjun Sen went back to the docks.\nThe coolies called him Dada now. He hated it.\nSeven years later the flag over the Fort changed.');
}
async function endingGold(A, seth) {
  G.save.ending = 'gold';
  G.money = (G.money || 0) + 50000;
  await A.talk([['Arjun', 'Keep your life, Seth-ji. I will keep the gold.'], ['Seth Dhanraj', 'Ha! I knew it. I knew it the day you walked off that train. You are more my son than my son.'], ['Bhola Da', '...Arjun?'], ['Arjun', 'Go home, Bhola Da.']], seth ? { with: seth } : {});
  await A.card('THE GOLD', 'Seth Dhanraj Bhatia sailed for Rangoon on the evening tide,\nlighter by fifty thousand rupees.\n\nIn a year Arjun Sen owned three godowns, a Rolls,\nand an Inspector of Police.\nThe mill hands never spoke his name again.\n\nEvery city has a king.\nThe only question was ever: who.');
}

const CH7 = [
  {
    id: 31, chapter: 7, title: 'PANDAL', sub: 'Chapter 7 — Durga Puja', type: ['TALK'], giver: 'kumartuli_ghat', ch: 'B', reward: 500,
    async run(A) {
      A.setTime(19.5);
      const p = P('puja_pandal');
      const drummers = [[-4, 4], [-2, 5], [2, 5], [4, 4]].map(([dx, dz]) => { const d = npc(A, 'drummer', at('puja_pandal', dx, dz), { name: 'Dhaaki' }); face(d, p); return d; });
      for (const [dx, dz] of [[-8, 10], [-3, 12], [3, 11], [8, 9], [0, 14], [-6, 15], [6, 15]]) { const c = npc(A, dx % 2 ? 'girl' : 'crowd', at('puja_pandal', dx, dz)); face(c, p); }
      A.obj('Go to the pandal in Kumartuli');
      await A.goto(at('puja_pandal', 0, 8), 6, { foot: true });
      // ★ the dhaak drummers and the goddess under the lights
      await A.cutscene([shot(above(p, 3, 0, 18), 'puja_pandal', 3, null, null, { cam2: above(p, 2.2, 0, 9) }), shot(A.orbit(drummers[1], 0.5, 3, 1.6), drummers[1], 2.4, 'Dhaaki', 'Dhak-kuna-kuna! Dhak-kuna-kuna!', { shake: 0.03 })]);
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
        await A.until(() => d2(G.player.pos, who.pos) < 3, () => { who.pos.set(G.player.pos.x + 1.5, 0, G.player.pos.z); });
        A.unblip(b); face(who, G.player.pos);
        await A.talk(lines, { with: who });
      }
      await A.talk([['Arjun', 'Pike first. He knows where every hoard is. Then the fires. Then the Seth runs, and we are waiting.'], ['Bhola Da', 'And at the end, Arjun? What do we do with the Seth?'], ['Arjun', 'Ask me at the end.']], { with: bhola });
    },
  },
  {
    id: 32, chapter: 7, title: 'KIDNAP THE INSPECTOR', sub: 'A box of sweets', type: ['KIDNAP', 'STEALTH'], giver: 'puja_pandal', ch: 'I', reward: 1800,
    async run(A) {
      A.setTime(21);
      await A.stage('brief', async () => {
        const imran = npc(A, 'imran', A.near('puja_pandal', 1, 2.5)); face(imran, G.player.pos);
        await A.talk([['Imran', 'Taxi is at the corner by the temple. Pike likes his sweets. You give him a sweet he will not forget.'], ['Arjun', 'Alive, Imran. We need his mouth.']], { with: imran });
      });
      let pike;
      await A.stage('grab', async () => {
        A.obj('Find Inspector Pike in the Puja crowd by Kalighat');
        await A.goto(at('kalighat_temple', 0, 20), 18);
        for (const [dx, dz] of [[-6, 6], [6, 6], [-3, 9], [3, 9], [0, 12], [-9, 2], [9, 2]]) npc(A, dx % 2 ? 'girl' : 'crowd', at('kalighat_temple', dx, dz));
        pike = npc(A, 'pike', at('kalighat_temple', 0, 4), { weapon: null, faction: 'civ' });
        const cons = gang(A, 'soldier', 'kalighat_temple', [[-3, 3], [3, 3]], { faction: 'enemy', weapon: 'lathi', name: 'Constable' });
        const tp = lane('kalighat_temple', 50), taxi = A.veh('sedan', tp, tp.heading, { color: '#e0b23a' });
        A.failIf(() => taxi.dead, 'The taxi was wrecked.');
        const S = A.stealth({ guards: cons, range: 9, onAlert: () => {
          pike.flee(G.player.pos, 40);
          A.chat([['Inspector Pike', 'Sen! Constables, hold him!']]);
        } });
        A.obj('Grab Pike. Come at him through the crowd, not past his constables.');
        const w = A.failIf(() => d2(pike.pos, P('kalighat_temple')) > 180, 'Pike got away.');
        const deliver = later(A.kidnap(pike, { into: taxi, to: 'bhola_godown', name: 'Pike', lines: { grab: [['Inspector Pike', 'This is a police officer! Somebody— anybody!']], struggle: [['Inspector Pike', 'You will swing for this, Sen!']], boot: [['Inspector Pike', 'The boot? The BOOT?']] } }));
        await A.until(() => pike.kidnap && pike.kidnap.state !== 'free', () => {});
        S.stop(); A.unwatch(w);
        // ★ Pike bundled into a taxi under a ten-foot Durga
        await A.cutscene([shot(above(P('kalighat_temple'), 5, -6, 10), 'kalighat_temple', 2.4, 'Inspector Pike', 'Help! Police! I AM the police!'), shot(A.orbit(taxi, 1, 5, 2), taxi, 2, 'Imran', 'Sweets, Inspector? No? More for me.')]);
        star('Bundled under the goddess');
        A.heat(2);
        await deliver;
      }, { at: 'puja_pandal' });
      if (!pike) pike = npc(A, 'pike', A.offset('bhola_godown', 2, 1), { weapon: null, faction: 'civ' });
      A.unboot(pike, A.offset('bhola_godown', 2, 1));
      await loseHeat(A);
      const bhola = npc(A, 'bhola', A.near('bhola_godown', 1, 2.5)); face(bhola, pike);
      await A.talk([['Inspector Pike', 'You have no idea what you have done. The Colonel will burn this city to find me.'], ['Arjun', 'Then save him the trouble. The Seth\'s four hoards. Where?'], ['Inspector Pike', '...Burrabazar, behind the cloth market. The goods yard at Howrah. Sealdah, the old salt store. And the Kidderpore godown with the green doors.'], ['Inspector Pike', 'And when it burns, he runs for the steamer. And I will be on the quay with every man in Lalbazar.'], ['Bhola Da', 'He is lying about nothing. Strange. I will keep him in the jute room.']], { with: pike });
    },
  },
  {
    id: 33, chapter: 7, title: 'FOUR FIRES', sub: 'The hoards burn', type: ['DESTROY'], giver: 'bhola_godown', ch: 'B', reward: 2500,
    async run(A) {
      A.setTime(22.5);
      await A.stage('brief', async () => {
        const bhola = npc(A, 'bhola', A.near('bhola_godown', 1, 2.5)); face(bhola, G.player.pos);
        await A.talk([['Bhola Da', 'Bad news first. Pike broke the window of the jute room and swam for it. He will be at Lalbazar by now.'], ['Arjun', 'Then we are faster. Four hoards, one night.'], ['Bhola Da', 'Imran\'s cousin made bombs. Imran\'s cousin will be a rich man after the war.']], { with: bhola });
      });
      A.give('bomb', 12); A.give('molotov', 8); A.give('revolver', 30); A.give('tommy', 60);
      await A.stage('fires', async () => {
        const names = ['hoard_burrabazar', 'hoard_howrah', 'hoard_sealdah', 'hoard_kidderpore'];
        const ts = names.map((n) => A.target(n, { name: 'Hoard' }));
        for (const n of names) gang(A, 'guard', n, [[-6, -2], [6, 1], [1, -6, 'rifle']], { guard: true, alertR: 22, acc: 0.85 });
        A.timer(420);
        A.obj('Burn the Seth\'s four hoards before dawn');
        await destroyAll(A, ts, 'Hoard burned', (n) => { if (n === 2) A.heat(2); });
        A.stopTimer();
        // ★ four fires on the skyline
        await A.cutscene([shot(above(P('burrabazar_chowk'), 40, 0, 60), 'burrabazar_chowk', 3.2, 'Arjun', 'Four fires. The whole city can see what the Seth was hiding.', { cam2: above(P('burrabazar_chowk'), 55, 30, 70) })]);
        star('Four fires on the skyline');
        await loseHeat(A);
      }, { at: 'bhola_godown' });
      await A.talk([['Imran (on the telephone)', 'Bhai, the Seth\'s Rolls just left his mansion. Gold in the boot, sitting low on its springs.'], ['Arjun', 'Into the immersion crowds. He is clever. Nobody can drive fast through that.'], ['Imran', 'Nobody except you.']]);
    },
  },
  {
    id: 34, chapter: 7, title: 'IMMERSION NIGHT', sub: 'Drums, dhaak and crowds', type: ['CHASE'], giver: 'seth_mansion', ch: 'S', reward: 2500,
    async run(A) {
      A.setTime(20);
      const rs = lane('seth_mansion', 40), mine = A.veh('roadster', rs, rs.heading, { color: '#1f3d2c' });
      const ls = lane('seth_mansion', 40, 20, 0), limo = A.veh('limo', ls, ls.heading, { locked: true, minHp: 400 });
      A.obj('Get in the roadster outside the Seth\'s mansion');
      await A.enter(mine);
      A.chat([['Arjun', 'There he goes. Rolls Royce, no lights, straight into the procession.']]);
      limo.setRoute(path(A, limo.pos, 'burrabazar_chowk', 'kumartuli_ghat', 'kidderpore_dock'), 14);
      // The procession: an idol lorry, a fruit cart and dhaak drummers in the road.
      const chowk = P('burrabazar_chowk');
      const idol = lane('burrabazar_chowk', 30);
      A.veh('lorry', idol, idol.heading, { locked: true, color: '#d98a1f' });
      A.cartSpill(A.offset('burrabazar_chowk', 8, -4));
      const crowd = [[-6, 0], [-3, 2], [0, -2], [3, 2], [6, 0], [-4, -5], [4, -5], [0, 5]].map(([dx, dz]) => npc(A, 'drummer', at('burrabazar_chowk', dx, dz), { name: 'Dhaaki' }));
      const gun = [lane('burrabazar_chowk', 90), lane('kumartuli_ghat', 90)].map((s) => A.veh('sedan', s, s.heading, { ai: 'chase', gunner: true, occupants: 2, occKind: 'guard', color: '#1b1b1f' }));
      A.failIf(() => crowd.filter((c) => c.dead).length >= 3, 'You ploughed into the procession.');
      A.obj('Chase the Seth\'s Rolls through the immersion procession'); A.tip('Do not run down the drummers. The Rolls is armoured; just keep up.');
      await A.chase(limo, {
        far: 260, grace: 10, arriveOk: true, name: 'The Seth', escapeMsg: 'The Seth escaped.', done: () => limo.arrived, cheat: finishRoute(limo),
        // ★ through the drums and the dhaak
        events: [{ at: chowk, r: 40, by: 'player', fn: () => { star('Through the drums'); G.cam.shake = 0.25; A.chat([['Dhaaki', 'Asche bochor abar hobe!'], ['Arjun', 'Out of the way of the goddess, Seth-ji!']]); } }],
      });
      for (const g of gun) g.occupants = 0;
      await A.talk([['Arjun', 'He made the dock gates. The steamer is lit up like a temple.'], ['Arjun', 'Khaki on the gangway, police on the quay. Ashcroft and Pike, together at last.']]);
    },
  },
  {
    id: 35, chapter: 7, title: 'THE LAST TIDE', sub: 'Kidderpore Docks', type: ['FIGHT'], giver: 'kidderpore_dock', ch: 'B', reward: 5000,
    async run(A) {
      A.setTime(22); A.rain(true);
      await A.stage('brief', async () => {
        const bhola = npc(A, 'bhola', A.near('kidderpore_dock', 1, 2.5)), imran = npc(A, 'imran', A.near('kidderpore_dock', 1, 2.5));
        face(bhola, G.player.pos); face(imran, G.player.pos);
        await A.talk([['Bhola Da', 'My coolies hold the dock gates. Nobody gets in to help them. Nobody gets out.'], ['Imran', 'Pike\'s police on the quay. Soldiers on the steamer. And the Colonel on the bridge deck, with the Seth.'], ['Arjun', 'Then we go up the gangway.']], { with: bhola });
      });
      A.give('tommy', 120); A.give('rifle', 20); A.give('bomb', 6);
      await A.stage('quay', async () => {
        const pike = npc(A, 'pike', at('kidderpore_dock', 0, 30), { mode: 'hostile', hp: 520 });
        const police = gang(A, 'soldier', 'kidderpore_dock', [[-8, 24, 'rifle'], [8, 26, 'revolver'], [-12, 36, 'revolver'], [12, 38, 'rifle']], { mode: 'hostile', faction: 'enemy', acc: 0.9 });
        A.chat([['Inspector Pike', 'Sen! I should have had you hanged in thirty-seven!']]);
        A.obj('Break Pike\'s police line on the quay');
        await A.dead([pike, ...police]);
      }, { at: 'kidderpore_dock' });
      let seth;
      await A.stage('deck', async () => {
        A.obj('Up the gangway onto the steamer');
        await A.goto(at('steamer_berth', 0, -6), 5, { foot: true });
        const ashcroft = npc(A, 'ashcroft', at('steamer_deck', 0, 8), { faction: 'enemy', mode: 'hostile', hp: 600, weapon: 'revolver', acc: 0.9 });
        const troops = gang(A, 'soldier', 'steamer_deck', [[-4, 0, 'rifle'], [4, 0, 'rifle'], [-3, 5, 'tommy'], [3, 5, 'revolver']], { mode: 'hostile', faction: 'enemy', acc: 0.9 });
        seth = npc(A, 'seth', at('steamer_deck', 0, 12), { invulnerable: true });
        A.chat([['Colonel Ashcroft', 'You are a dock coolie with a borrowed gun, Sen. I am the British Army.'], ['Arjun', 'You are a grocer in a uniform, Colonel.']]);
        A.obj('Finish Colonel Ashcroft and his men');
        await A.dead(troops);
        A.beatable(ashcroft, 0.2);
        await A.until(() => ashcroft.beaten || ashcroft.dead, () => { ashcroft.beaten = true; });
        // ★ the Colonel goes over the rail into the Hooghly
        await A.cutscene([shot(A.orbit(ashcroft, 1, 6, 2.5), ashcroft, 2.6, 'Colonel Ashcroft', 'This is— not how— the Empire—', { at: () => { if (!ashcroft.dead) A.fling(ashcroft, A.offset('steamer_deck', 9, 4), { height: 2.5, dur: 1.2 }); } }), shot(above(P('steamer_deck'), 8, -12, -6), 'steamer_deck', 2)]);
        star('Over the rail');
      }, { at: 'kidderpore_dock' });
      if (!seth) seth = npc(A, 'seth', at('steamer_deck', 0, 12), { invulnerable: true });
      face(seth, G.player.pos);
      await A.talk([['Seth Dhanraj', 'Wait. Wait, Arjun. Look in the hold. Gold. Fifty thousand in sovereigns. It is yours.'], ['Arjun', 'Stay where you are, Seth-ji. There is somebody I want you to meet.']], { with: seth });
    },
  },
  {
    id: 36, chapter: 7, title: 'EPILOGUE', sub: 'Who owns a city', type: ['TALK'], giver: 'steamer_berth', ch: '★', reward: 0,
    async run(A) {
      A.setTime(5.5); A.rain(false);
      const seth = npc(A, 'seth', at('steamer_deck', 0, 2), { invulnerable: true }); face(seth, G.player.pos);
      const hands = [[-6, -24], [-3, -26], [0, -25], [3, -26], [6, -24], [-4, -29], [4, -29], [0, -30]].map(([dx, dz]) => { const m = npc(A, 'millhand', at('steamer_berth', dx, dz), { name: 'Mill hand' }); face(m, P('steamer_berth')); return m; });
      const bhola = npc(A, 'bhola', at('steamer_berth', -8, -20)); face(bhola, G.player.pos);
      const mira = npc(A, 'mira', at('steamer_berth', 8, -20)); face(mira, G.player.pos);
      // ★ dawn on the Hooghly, the mill hands on the quay
      await A.cutscene([shot(above(P('steamer_berth'), 6, -20, -30), 'steamer_berth', 3, null, null, { cam2: above(P('steamer_berth'), 4, -8, -24) }), shot(A.orbit(hands[2], 0.3, 4, 1.8), hands[2], 2.6, 'Mill hand', 'Is that him? The man who locked the gates?')]);
      star('Dawn on the Hooghly');
      await A.talk([['Mira', 'They walked from the mills all night when they heard. Three thousand of them.'], ['Seth Dhanraj', 'Arjun. Fifty thousand. Gold. You will never wear a coolie\'s rags again. Hand me to them and you will be a coolie until you die.'], ['Bhola Da', 'It is your choice, Arjun. You always said: ask you at the end.']], { with: seth });
      const i = await A.choice('WHO OWNS THE CITY?', ['Hand the Seth to the mill hands', 'Take the gold']);
      G.save.done = true;
      if (i === 0) await endingMill(A, seth);
      else { for (const m of hands) m.flee(G.player.pos, 6); await endingGold(A, seth); }
    },
  },
];

/** Both endings, for a replay menu: ENDINGS_B.mill(A, seth?) / ENDINGS_B.gold(A, seth?). */
export const ENDINGS_B = { mill: endingMill, gold: endingGold };

// A mission can start the moment a new game begins: wait for the player to exist.
export const CH4_7 = [...CH4, ...CH5, ...CH6, ...CH7].map((m) => {
  const run = m.run;
  m.run = async (A) => { if (!G.player || !G.player.pos) await A.until(() => G.player && G.player.pos, () => {}); return run.call(m, A); };
  return m;
});

// Names the mission facade (src/missions.js) imports. [lead]
export const STORY_PLACES_4_7 = STORY_PLACES_B;

/** Chai-shop gossip by chapter. */
export const GOSSIP_4_7 = {
  4: [
    'A waiter at the Chowringhee Club dropped a whole tureen of soup on a Colonel. They are still looking for him. The waiter, not the soup.',
    'Some madman rode the Esplanade tram on the roof, all the way to Dharamtala. The conductor never even punched his ticket.',
    'Major-sahib from the Fort lost ten thousand on a motor race. To a native! The Gymkhana has not stopped drinking since.',
    'An army lorry drove out of Fort William at dawn with nobody\'s permission. The sentry says it saluted him.',
    'Rice went up two annas again. The Seth says it is the war. The war says nothing; it is in Europe.',
  ],
  5: [
    'Did you see the sky over Kidderpore? Orange as a marigold. They say it was a jute godown. Jute does not smell like that.',
    'Lin Mei\'s den is open again. New tables. The old ones, I hear, were thrown out with people still on them.',
    'The Black Maria broke down on the tram lines. Broke down! With four holes in the bonnet.',
    'Girls from the refugee trains, taken for "housework". Mira-didi says ask where the house is. Nobody knows the house.',
    'A launch went down the river with no lights last night. The ferrymen crossed themselves.',
  ],
  6: [
    'In Gopalpur they say the zamindar signed his own rice back to the farmers. In the middle of the night. In his pyjamas.',
    'A tiger swam the creek at Gosaba and walked through the market. Bought nothing. Very rude.',
    'The Sundarbans boatmen will not go past the smoking creek. Smugglers, they say, with Burmese rifles.',
    'Monsoon came early. My cousin\'s roof came with it.',
    'Mira-didi\'s school has a new teacher this month. Nobody says why the old one is away.',
  ],
  7: [
    'Kumartuli has never made so many Durgas. The war, they say, makes people pray harder.',
    'Inspector Pike missed the Kalighat pandal this year. First time in eleven years. His informers ate the sweets themselves.',
    'Four fires in one night! Burrabazar, Howrah, Sealdah, Kidderpore. The Seth is a poor man this morning. Poor by Seth standards.',
    'Immersion night, a Rolls Royce went through the procession like a buffalo. The goddess did not even blink.',
    'At Kidderpore the mill hands waited on the quay till dawn. For what, nobody will say. But everybody knows.',
  ],
};
