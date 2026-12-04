// The Prologue and Chapters 1-3 of RAJ (missions 1-15 of docs/PLAN.md section 4).
// Owner: story-a. Every position is a PLACES name (src/map/nav.js) or a STORY_PLACES
// name below, offset in metres; nothing here knows the grid.
import * as THREE from 'three';
import { G } from '../state.js';
import { dist, rand, mat } from '../util.js';

// A cloth / newspaper prop stuck to the player's model for a few seconds (clip gags).
function wear(color, scale, pos, secs) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat(color)); m.scale.set(...scale); m.position.set(...pos);
  G.player.model.add(m);
  setTimeout(() => G.player.model.remove(m), secs * 1000);
  return m;
}

// Places the story needs that PLACES does not have yet. Each falls back to a spot near
// a related PLACE until the city agent adds the real one to PLACES (same name).
export const STORY_PLACES = {
  imran_taxi: { near: 'howrah_station', dx: 14, dz: 0 },          // taxi rank outside Howrah Station
  rail_yard: { near: 'howrah_station', dx: -30, dz: 0 },          // where the Night Mail stands
  rail_crossing: { near: 'howrah_station', dx: 120, dz: 0 },      // level crossing beside a road
  rail_out: { near: 'howrah_station', dx: 260, dz: 0 },           // the line out of the city
  pontoon_bridge_w: { near: 'pontoon_bridge_e', dx: -40, dz: 0 }, // Howrah end of the pontoon bridge
  ma_door: { near: 'home', dx: 1.5, dz: 0 },                      // Arjun's mother's door, a Burrabazar gali
  gali_stall: { near: 'home', dx: 9, dz: 0 },                     // a chai stall in that gali
  strand_godown: { near: 'howrah_bridge_works', dx: 34, dz: 0 },  // riverside cloth godown on Strand Road
  cloth_market: { near: 'burrabazar_chowk', dx: 0, dz: 0 },       // the cloth market square
  cloth_market_roof: { near: 'burrabazar_chowk', dx: 12, dz: -8 },// a flat roof over the market (needs stairs)
  sari_awning: { near: 'burrabazar_chowk', dx: 9, dz: -3 },       // a silk-seller's awning below that roof
  narrow_gali: { near: 'seth_gaddi', dx: 44, dz: 0 },             // a gali a taxi fits through and a police car does not
  ghat_lane: { near: 'kumartuli_ghat', dx: 0, dz: -55 },          // the lane down to Kumartuli ghat
  ghat_steps_n: { near: 'kumartuli_ghat', dx: -20, dz: -45 },     // the next ghat steps upriver
  howrah_ghat: { near: 'howrah_station', dx: 20, dz: 0 },         // a landing on the Howrah bank
  river_n1: { near: 'kumartuli_ghat', dx: -5, dz: -35 },          // river waypoints (on the water), upriver run
  river_n2: { near: 'steamer_berth', dx: -5, dz: -35 },
  river_n3: { near: 'steamer_berth', dx: 4, dz: 5 },
  river_s1: { near: 'sundarbans_jetty', dx: 0, dz: -20 },         // downstream, where Jack's launch waits
  bridge_works_water: { near: 'howrah_bridge_works', dx: 0, dz: 0 }, // the river under the half-built bridge
  pontoon_pier: { near: 'pontoon_bridge_e', dx: -12, dz: 0 },     // a pontoon of the old bridge
  bookstalls: { near: 'college_st_press', dx: -24, dz: 0 },       // College Street bookstalls
  sb_meet: { near: 'gpo', dx: 24, dz: 0 },                        // where the informer meets his handler
  sb_listen: { near: 'gpo', dx: 18, dz: 0 },                      // a pillar to listen from
  ink_check_1: { near: 'coffee_house', dx: 60, dz: 0 },           // police checkpoints on the bulletin run
  ink_check_2: { near: 'sealdah_station', dx: -60, dz: 0 },
  lalbazar_laundry: { near: 'lalbazar', dx: -22, dz: 0 },         // the dhobi line behind Lalbazar
  lalbazar_desk: { near: 'lalbazar', dx: 6, dz: 0 },              // the duty desk
  lalbazar_lockup: { near: 'lalbazar', dx: 16, dz: 0 },           // the lock-up cells
  lalbazar_gate: { near: 'lalbazar', dx: 32, dz: 0 },             // the front gate
};

const at3 = (A, place, dx, y, dz) => ({ ...A.offset(place, dx, dz), y });
const behind = (ent, d = 3.2, h = 1.8, side = 0.6) => () => { const hd = ent.heading || 0; return { x: ent.pos.x - Math.sin(hd) * d + Math.cos(hd) * side, y: (ent.pos.y || 0) + h, z: ent.pos.z - Math.cos(hd) * d - Math.sin(hd) * side }; };
const steam = (A, place, n = 0.3) => A.tick(() => { if (Math.random() < n) G.fx.smoke(A.offset(place, rand(-8, 8), rand(-3, 3)), 2.2); });

// ---- Prologue: Homecoming ---------------------------------------------------
const HOWRAH_PLATFORM = {
  id: 'howrah_platform', chapter: 0, title: 'HOWRAH PLATFORM', sub: 'Prologue — Homecoming', type: ['TALK', 'DRIVE'], giver: 'howrah_station', reward: 50, ch: '★',
  unlock: "Home unlocked: save and sleep at your mother's house (⌂).",
  async run(A) {
    A.setTime(5.7); A.rain(false);
    const st = A.place('howrah_station');
    A.teleport(st, Math.PI);
    await A.card('CALCUTTA · 1940', 'The Empire is at war in Europe.\nIn its second city the rice is hoarded, the kerosene is rationed,\nand a policeman\'s silence has a price, like everything else.\n\nArjun Sen, dock worker, comes home after three years\nin Alipore Jail, for a strike riot he did not start.');
    const imran = A.ped('imran', A.near('imran_taxi', 1, 3), { name: 'Imran' });
    const taxi = A.veh(['taxi', 'sedan'], 'imran_taxi', Math.PI / 2, { color: '#1b1b1f' });
    imran.face = G.player.pos;
    const puff = steam(A, st, 0.35);
    await A.cutscene([
      { cam: at3(A, st, -22, 9, 14), cam2: at3(A, st, -10, 4, 8), look: st, dur: 4.5, fov: 45, say: [['', 'Howrah. Dawn. The night train sighs into the station under a sky the colour of ash.']] },
      { cam: behind(G.player, 3, 1.7, 0.7), look: G.player, dur: 3.2, say: [['Arjun', 'Three years. The city still smells of coal smoke and river mud.']] },
      { cam: A.orbit(imran, 0.4, 3, 1.7), look: imran, dur: 3, say: [['Imran', 'Arjun! Arre, Arjun bhai! Over here!']] },
    ]);
    A.untick(puff);
    await A.talk([
      ['Imran', 'Look at you. Thinner, angrier. Good. Calcutta needs both this year.'],
      ['Arjun', 'How is Ma?'],
      ['Imran', 'Strong as a banyan tree. But the mahajan\'s men have been at her door. Every week, bhai.'],
      ['Arjun', 'Then we go home. Now.'],
      ['Imran', 'You drive. I want to see if Alipore taught you anything except how to sulk.'],
    ], { with: imran });
    imran.mode = 'follow'; imran.face = null;
    A.failIf(() => taxi.dead, 'The taxi is wrecked. Imran will never forgive you.');
    A.obj("Get in Imran's taxi"); A.tip('<b>F</b> — enter or leave a vehicle<br><b>W A S D</b> — drive &nbsp; <b>Space</b> — handbrake<br><b>Mouse</b> — look around');
    await A.enter(taxi);
    A.obj('Drive onto the pontoon bridge'); A.tip('Follow the <b>●</b> on the round map. <b>M</b> opens the full map. Keep left.');
    A.chat([['Imran', 'Careful, careful — that tonga-wallah has right of way. He thinks so, anyway.']]);
    await A.goto('pontoon_bridge_w', 12, { veh: taxi });
    // ★ the half-built bridge towering in the mist
    const works = A.place('howrah_bridge_works');
    await A.cutscene([
      { cam: at3(A, 'howrah_bridge_works', -40, 1.5, 30), cam2: at3(A, 'howrah_bridge_works', -30, 2.5, 22), look: { x: works.x, y: 18, z: works.z }, look2: { x: works.x, y: 55, z: works.z }, dur: 5, fov: 38,
        say: [['Imran', 'Look at her. The new bridge. Not one nut, not one bolt, they say — only rivets, millions of them.']] },
      { cam: A.orbit(taxi, Math.PI * 0.8, 9, 3), look: taxi, dur: 3.5, say: [['Arjun', 'The sahibs build a bridge for their trains. Who builds one for us?'], ['Imran', 'We swim, bhai. We always swim.']] },
    ]);
    A.obj('Cross the river');
    await A.goto('pontoon_bridge_e', 12, { veh: taxi });
    A.obj('Drive home to Burrabazar');
    A.chat([
      ['Imran', 'War in Europe, and here we fight over rice. Seth Dhanraj Bhatia buys every grain in Bengal and sits on it like a hen.'],
      ['Imran', 'And Bhola Da still runs the coolies on the river. He asked after you.'],
      ['Arjun', 'Bhola Da asks after everyone. Then he sends them a bill.'],
    ]);
    await A.goto('home', 9, { veh: taxi, stop: true });
    A.obj('Get out of the taxi');
    await A.until(() => !G.player.vehicle, () => G.exitVehicle(true));
    await A.talk([['Imran', 'I will park her round the corner. Go. Your Ma has been cooking since Tuesday.']], { with: imran });
  },
};

const GALI_LESSONS = {
  id: 'gali_lessons', chapter: 0, title: 'GALI LESSONS', sub: 'Prologue — Homecoming', type: ['FIGHT'], giver: 'home', reward: 60, ch: '★',
  async run(A) {
    const ma = A.ped('ma', 'ma_door', { name: 'Ma', invulnerable: true });
    const stall = A.stall('gali_stall', Math.PI / 2);
    const men = [
      A.ped('mahajan_man', A.near('ma_door', 2, 4), { name: 'Laltu', hp: 120 }),
      A.ped('mahajan_man', A.near('ma_door', 2, 5), { weapon: 'lathi' }),
      A.ped('mahajan_man', A.near('ma_door', 3, 6)),
    ];
    for (const m of men) m.face = ma.pos;
    ma.face = men[0].pos;
    await A.cutscene([
      { cam: at3(A, 'ma_door', -7, 2.4, 4), look: ma, dur: 3.6, say: [['Laltu', 'Sarala-di, the mahajan is a patient man. But his patience also earns interest.']] },
      { cam: A.orbit(ma, 0.3, 2.4, 1.6), look: ma, dur: 3.4, say: [['Ma', 'Three hundred rupees, Laltu. You took my bangles in March. What is left, my teeth?']] },
      { cam: behind(G.player, 3, 1.8, -0.6), look: men[0], dur: 3, say: [['Arjun', 'Laltu. Step away from my mother\'s door.']] },
    ]);
    await A.talk([['Laltu', 'Arre, the jailbird! Boys, show him what three years of interest looks like.'], ['Ma', 'Arjun, na! Not again!']], { with: men[0] });
    const laltu = A.beatable(men[0], 0.3);
    for (const m of men) { m.mode = 'hostile'; m.face = null; }
    ma.flee(G.player.pos, 3);
    A.obj("Beat the mahajan's men"); A.tip('<b>Left click</b> — punch &nbsp; <b>Shift</b> — sprint &nbsp; <b>Space</b> — jump<br>Fight them one at a time; keep moving.');
    await A.dead(men.slice(1));
    A.obj('Finish Laltu');
    await A.until(() => laltu.beaten, () => { laltu.damage(1e6, G.player); });
    // ★ a man thrown through a chai stall
    laltu.mode = 'held';
    const sp = A.place('gali_stall');
    laltu.pos.set(sp.x - 3.5, 0, sp.z);
    await A.cutscene([
      { cam: at3(A, 'gali_stall', 0, 1.2, 5), look: { x: sp.x - 1.5, y: 1.2, z: sp.z }, dur: 2.2, fov: 42, at: () => A.fling(laltu, A.offset('gali_stall', 1.5, 0), { stall, height: 1.7, dur: 0.9, kill: false }), say: [['Arjun', 'Chai is on you, Laltu.']] },
      { cam: at3(A, 'gali_stall', 5, 3, 3), look: { x: sp.x + 1.5, y: 0.3, z: sp.z }, dur: 2.4, say: [['Chaiwala', 'My stall! My kulhars! Hai Bhagwan, who pays for this?']] },
    ]);
    await A.talk([['Laltu', 'Ghanshyam Mahajan will hear of this! You will pay double!'], ['Arjun', 'I will pay him. All of it. And you will never come to this gali again.']]);
    laltu.mode = 'flee'; laltu.model.rotation.set(0, laltu.heading, 0); laltu.flee(G.player.pos, 15);
    ma.mode = 'stand'; ma.pos.set(A.place('ma_door').x, 0, A.place('ma_door').z); ma.face = G.player.pos;
    await A.talk([
      ['Ma', 'Three years I prayed you would come home and not fight. One hour, Arjun. One hour!'],
      ['Arjun', 'Three hundred rupees, Ma. I will find it.'],
      ['Ma', 'Not from the Seth. Promise me. Not from that man.'],
      ['Arjun', 'Not from the Seth.'],
      ['Ma', 'Then go and see Nitai at the nukkad. All of Burrabazar drinks his chai, and all of it talks.'],
    ], { with: ma });
  },
};

// ---- Chapter 1: Burrabazar --------------------------------------------------
const ASK = [
  [['Nitai', 'Bhola Da? Bholanath Ghosh. Every coolie from Howrah ghat to the cloth market answers to him.'], ['Nitai', 'Rough man. Pays on time, breaks bones on time. He likes you already, he just does not know it.']],
  [['Old Haren', 'The Seth! Dhanraj Bhatia. Rice, cloth, jute, kerosene. When the war came he bought all of it and locked the doors.'], ['Babu Kesto', 'And the price goes up like a kite in Poush. Even the police eat from his hand.']],
  [['Nitai', 'Work? On the river, for Bhola Da. In the mills, for the Seth, for four annas and a cough.'], ['Fazlu', 'Or you sell newspapers like me and get chased by every constable in Calcutta.']],
  [['Babu Kesto', 'The war? The war is a sahib\'s quarrel. We pay for it in rice.'], ['Old Haren', 'My nephew joined up. They gave him boots. He had never worn boots in his life.']],
];
const NUKKAD_GOSSIP = {
  id: 'nukkad_gossip', chapter: 1, title: 'NUKKAD GOSSIP', sub: 'Chapter 1 — Burrabazar', type: ['TALK'], giver: 'nukkad_chai', reward: 20, ch: '☕',
  async run(A) {
    const nk = A.place('nukkad_chai');
    const nitai = A.ped('chaiwala', A.offset('nukkad_chai', 1.4, 0), { name: 'Nitai' });
    const bench = [A.ped('civ_m', A.offset('nukkad_chai', -1.2, 1), { name: 'Old Haren' }), A.ped('civ_m', A.offset('nukkad_chai', -2.1, 1), { name: 'Babu Kesto' }), A.ped('urchin', A.offset('nukkad_chai', -2.8, -0.6), { name: 'Fazlu' })];
    for (const b of bench) b.face = nitai.pos;
    nitai.face = G.player.pos;
    await A.cutscene([
      { cam: at3(A, 'nukkad_chai', -7, 2.6, 5), cam2: at3(A, 'nukkad_chai', -4, 1.9, 3), look: nk, dur: 4, say: [['Old Haren', 'I tell you, the Statesman prints what the Governor eats for breakfast and calls it news!'], ['Babu Kesto', 'And you read it every morning, Haren-da, with my chai money!']] },
      { cam: A.orbit(nitai, 0.5, 2.6, 1.7), look: nitai, dur: 3, say: [['Nitai', 'Arjun? Arjun Sen! Sit, sit. First chai is free for a man back from Alipore.']] },
    ]);
    const asked = new Set();
    while (!asked.has(0)) {
      const i = await A.choice('Ask at the nukkad about…', ['Bhola Da', 'Seth Dhanraj Bhatia', 'Work', 'The war']);
      if (asked.has(i)) continue;
      asked.add(i);
      await A.talk(ASK[i], { with: i === 0 || i === 2 ? nitai : bench[0] });
    }
    // ★ a tram rattles past and a newspaper bundle lands in Nitai's kettle
    let paper = null;
    await A.cutscene([
      { cam: at3(A, 'nukkad_chai', 8, 2.2, 6), look: nk, dur: 3.2, at: () => { paper = A.tramCross(A.offset('nukkad_chai', 0, -7), Math.PI / 2, { speed: 8 }); }, say: [['Fazlu', 'Extra! Extra! War news! Statesman, one anna!']] },
      { cam: at3(A, 'nukkad_chai', 3, 1.5, 3), look: nitai, dur: 2.6, at: () => A.toss(A.offset('nukkad_chai', 0, -6), A.offset('nukkad_chai', 1.4, 0), { size: [0.5, 0.25, 0.4], height: 2.5, onLand: (p) => { for (let k = 0; k < 6; k++) G.fx.smoke(p, 1.4); G.sfx.crash(p, 8); } }), say: [['Nitai', 'My kettle! Hai Ram, eight annas of milk!']] },
      { cam: A.orbit(bench[0], 2.2, 3, 1.6), look: bench[0], dur: 2.6, say: [['Old Haren', 'At last, the Statesman is good for something. It makes the chai stronger.']] },
    ]);
    await A.talk([['Nitai', 'Bhola Da sits in his godown by the river. Tell him Nitai sent you, and do not sit on his chair.']], { with: nitai });
    A.obj("Go to Bhola Da's godown");
    await A.goto('bhola_godown', 3, { foot: true, ch: 'B' });
    const bhola = A.ped('bhola', A.near('bhola_godown', 1, 2.5), { name: 'Bhola Da' });
    bhola.face = G.player.pos;
    await A.talk([
      ['Bhola Da', 'So. Arjun Sen. Three years, and you gave the police no names. Not even mine. I keep accounts, you know.'],
      ['Arjun', 'I need three hundred rupees, Bhola Da. For my mother\'s debt.'],
      ['Bhola Da', 'Everyone needs something. My coolies need wages. The Seth\'s men are stealing their cloth from under their noses.'],
    ], { with: bhola });
    const c = await A.choice('Answer Bhola Da', ['"Give me work. I will earn it."', '"I am not your coolie."']);
    await A.talk(c === 0
      ? [['Bhola Da', 'Good. Come back when you are ready to carry something heavier than your pride.']]
      : [['Bhola Da', 'No. A coolie gets paid. You, I am not sure about yet. Come back tomorrow and prove me wrong.']], { with: bhola });
  },
};

const COOLIE_WAGES = {
  id: 'coolie_wages', chapter: 1, title: 'COOLIE WAGES', sub: 'Chapter 1 — Burrabazar', type: ['HEIST', 'DRIVE'], giver: 'bhola_godown', reward: 150, ch: 'B',
  async run(A) {
    const S = {};
    await A.stage('brief', async () => {
      const bhola = A.ped('bhola', A.near('bhola_godown', 1, 2.5), { name: 'Bhola Da' });
      bhola.face = G.player.pos;
      await A.talk([
        ['Bhola Da', 'A lorry of Manchester cloth sits in the Seth\'s godown on Strand Road. My coolies unloaded it. They were never paid.'],
        ['Bhola Da', 'Bring me that lorry, and their wages walk home with it. Company durwans guard it — lathis and long memories.'],
        ['Bhola Da', 'Take this lathi. Quiet is better. Loud also works.'],
      ], { with: bhola });
      A.give('lathi');
    });
    await A.stage('steal', async () => {
      S.lorry = A.veh('lorry', 'strand_godown', Math.PI / 2, { color: '#5a4a3a' });
      const guards = [0, 1, 2].map((k) => A.ped('guard', A.near('strand_godown', 5, 12), { weapon: 'lathi', name: 'Durwan' }));
      guards.forEach((g, k) => A.walk(g, [A.near('strand_godown', 4, 10), A.near('strand_godown', 4, 10)], 1.2, { loop: true }));
      const SS = A.stealth({ guards, hides: [A.offset('strand_godown', -9, 2), A.offset('strand_godown', 10, -2)], range: 13, onAlert: () => A.chat([['Durwan', 'Chor! Chor! Thief at the godown!']]) });
      A.obj('Steal the cloth lorry from the Strand Road godown'); A.tip('Stay out of the durwans\' sight cones (<b>blue rings</b> hide you if you stand still), or fight your way in.');
      await A.enter(S.lorry);
      SS.stop();
      // ★ the lorry bursts out through the godown's bamboo gate, bales tumbling
      const gate = A.cartSpill(A.offset('strand_godown', 14, 0), Math.PI / 2);
      A.heat(2);
      await A.cutscene([{ cam: A.orbit(S.lorry, Math.PI * 0.3, 11, 3.2), look: S.lorry, dur: 2.4, say: [['Arjun', 'Hold on to your bales, Manchester.']], end: () => gate.spill() }]);
    }, { at: 'strand_godown' });
    await A.stage('deliver', async () => {
      const lorry = S.lorry;
      A.failIf(() => lorry.dead, 'The cloth lorry was destroyed.');
      A.obj("Drive the lorry to Bhola Da's godown");
      A.chat([['Arjun', 'Police whistles. Of course. Welcome home, Arjun.']]);
      await A.goto('bhola_godown', 10, { veh: lorry, stop: true });
      if (G.wanted > 0) {
        A.obj('Lose the police before you unload'); A.tip('Break their line of sight until the stars stop blinking, or change clothes at a tailor.');
        await A.until(() => G.wanted === 0, () => G.setHeat(0));
      }
    }, { at: 'strand_godown', restore: () => { S.lorry = A.veh('lorry', 'strand_godown', Math.PI / 2); G.enterVehicle(S.lorry); A.heat(1); } });
    const bhola = A.ped('bhola', A.near('bhola_godown', 1, 2.5), { name: 'Bhola Da' });
    bhola.face = G.player.pos;
    await A.talk([
      ['Bhola Da', 'Not one bolt missing. Forty coolies eat this week because of you.'],
      ['Bhola Da', 'Here — your cut. Now go home and sleep. The Kaala Paani boys will have heard of this by evening.'],
    ], { with: bhola });
  },
};

const HAFTA = {
  id: 'hafta', chapter: 1, title: 'HAFTA', sub: 'Chapter 1 — Burrabazar', type: ['FIGHT'], giver: 'bhola_godown', reward: 200, ch: 'B',
  async run(A) {
    const bhola = A.ped('bhola', A.near('bhola_godown', 1, 2.5), { name: 'Bhola Da' });
    bhola.face = G.player.pos;
    await A.talk([
      ['Bhola Da', 'The Kaala Paani gang. Named for the black water, the Andaman jail, as if that makes them frightening.'],
      ['Bhola Da', 'They take hafta from the cloth sellers every Thursday. My cloth sellers. Their leader is Kaalu Sardar.'],
      ['Arjun', 'How many?'],
      ['Bhola Da', 'Enough to make it interesting. Two of my coolies will walk with you. Break bones, not bolts of silk.'],
    ], { with: bhola });
    A.give('lathi');
    const mates = [0, 1].map((k) => A.ped('worker', A.near('bhola_godown', 2, 4), { faction: 'ally', mode: 'follow', hp: 220, name: 'Coolie' }));
    A.obj('Go to the cloth market');
    await A.goto('cloth_market', 16);
    const m = A.place('cloth_market');
    const gang = [0, 1, 2, 3, 4].map((k) => A.ped('thug', A.near('cloth_market', 5, 14), { weapon: k % 2 ? 'lathi' : null }));
    const seller = A.ped('civ_m', A.near('cloth_market', 2, 4), { name: 'Cloth seller' });
    gang[0].face = seller.pos;
    await A.cutscene([
      { cam: at3(A, 'cloth_market', -10, 3, 8), look: gang[0], dur: 3.2, say: [['Thug', 'Hafta, Lalaji. Thursday comes every week, na?'], ['Cloth seller', 'Bhola Da\'s man is here! Ask him for your hafta!']] },
    ]);
    for (const g of gang) g.mode = 'hostile';
    for (const c of mates) c.mode = 'hostile';
    A.obj('Break the Kaala Paani gang'); A.tip('<b>1–6</b> or the mouse wheel — change weapon. The lathi hits hard and far.');
    await A.dead(gang);
    // ★ a fight across the rooftops: Kaalu Sardar jumps and lands in a silk-seller's awning
    const kaalu = A.ped('thug', 'cloth_market_roof', { name: 'Kaalu Sardar', hp: 260, weapon: 'lathi' });
    const awning = A.stall('sari_awning', 0);
    const hold = A.tick(() => { if (kaalu.mode !== 'held') kaalu.pos.y = 7.5; });
    kaalu.face = G.player.pos;
    const roof = A.place('cloth_market_roof'), aw = A.place('sari_awning');
    await A.cutscene([
      { cam: at3(A, 'cloth_market_roof', -6, 1.4, 6), look: { x: roof.x, y: 8.8, z: roof.z }, dur: 3, fov: 45, say: [['Kaalu Sardar', 'You want the market, coolie? Come up and take it from the sky!']] },
      { cam: at3(A, 'sari_awning', -5, 2, 5), look: { x: aw.x, y: 3, z: aw.z }, dur: 2.4, at: () => { A.untick(hold); A.fling(kaalu, 'sari_awning', { fromY: 7.5, height: 2.5, dur: 1.1, kill: false, stall: awning }); }, say: [['Kaalu Sardar', 'Jai Ma Kaliii—']] },
      { cam: A.orbit(kaalu, 1.2, 3.2, 1.2), look: kaalu, dur: 2.6, say: [['Coolie', 'He landed in Ramesh-babu\'s Benarasi silk! Two hundred rupees a bolt!']] },
    ]);
    A.beatable(kaalu, 0.3);
    kaalu.model.rotation.set(0, kaalu.heading, 0); kaalu.mode = 'hostile';
    A.obj('Finish Kaalu Sardar');
    await A.until(() => kaalu.beaten, () => kaalu.damage(1e6, G.player));
    await A.talk([
      ['Kaalu Sardar', 'Enough! Enough, baba. The market is Bhola\'s. Tell him.'],
      ['Arjun', 'Tell him yourself. And tell whoever pays you that the cloth market has a new landlord.'],
      ['Kaalu Sardar', 'Pays me? You fool. The Seth pays everybody. He will not be so polite as me.'],
    ], { with: kaalu });
    kaalu.mode = 'stand'; kaalu.flee(G.player.pos, 15);
  },
};

const ROOFTOP_RUN = {
  id: 'rooftop_run', chapter: 1, title: 'ROOFTOP RUN', sub: 'Chapter 1 — Burrabazar', type: ['CHASE'], giver: 'bhola_godown', reward: 180, ch: 'B',
  async run(A) {
    const bhola = A.ped('bhola', A.near('bhola_godown', 1, 2.5), { name: 'Bhola Da' });
    const chhotu = A.ped('urchin', A.near('bhola_godown', 3, 5), { name: 'Chhotu' });
    bhola.face = G.player.pos;
    await A.talk([['Bhola Da', 'Sit. This ledger is every coolie\'s wages and every debt in Burrabazar. Guard it with your—'], ['Bhola Da', 'ARE! The ledger! That boy! Arjun, after him!']], { with: bhola });
    await A.cutscene([{ cam: A.orbit(chhotu, 0.6, 3, 1.4), look: chhotu, dur: 2, say: [['Chhotu', 'Ta-ta, Bhola Da! Thank you for the book!']] }]);
    const route = [...A.route('bhola_godown', 'burrabazar_chowk'), ...A.route('burrabazar_chowk', 'seth_gaddi')];
    const H = A.walk(chhotu, route, 6.3);
    const lines = [A.washing(route[Math.min(2, route.length - 1)], 0), A.washing(route[Math.min(5, route.length - 1)], Math.PI / 2)];
    const cart = A.cartSpill(route[Math.min(4, route.length - 1)], 0);
    let saree = null; // eslint-disable-line no-unused-vars
    A.obj('Catch Chhotu and get the ledger back'); A.tip('<b>Shift</b> — sprint. Do not lose sight of him.');
    await A.chase(chhotu, {
      catchR: 2.2, far: 75, grace: 7, name: 'Chhotu', escapeMsg: 'Chhotu vanished into the Seth\'s gaddi with the ledger.',
      events: [
        { at: route[Math.min(4, route.length - 1)], r: 6, fn: () => { cart.spill(); A.chat([['Fruit seller', 'My mangoes! Arre, you little monkey!']]); } },
        // ★ you run through a washing line and come out wearing somebody's sari
        { at: route[Math.min(5, route.length - 1)], r: 4, by: 'player', fn: () => {
          saree = wear('#c2362b', [0.6, 0.55, 0.5], [0, 1.62, 0], 5);
          A.chat([['Washerwoman', 'Oi! My good sari! Bring that back, you shameless—'], ['Arjun', 'Later, Mashi! Later!']]);
        } },
      ],
    });
    H.paused = true; chhotu.mode = 'stand'; if (H.fn) A.untick(H.fn);
    await A.talk([
      ['Chhotu', 'Don\'t hit, dada! Don\'t hit! A munim paid me two rupees to steal it!'],
      ['Arjun', 'Which munim?'],
      ['Chhotu', 'Fat man, gold spectacles, smells of attar. From the Seth\'s gaddi. Munim Banwarilal!'],
    ], { with: chhotu });
    chhotu.flee(G.player.pos, 12);
    A.obj("Take the ledger back to Bhola Da");
    await A.goto('bhola_godown', 3, { foot: true, ch: 'B' });
    await A.talk([
      ['Bhola Da', 'Banwarilal. The Seth\'s accountant. He wants my debts so he can buy them. Then he owns my coolies, and the river with them.'],
      ['Arjun', 'Then we take something of his.'],
      ['Bhola Da', 'Yes. We take Banwarilal.'],
    ], { with: bhola });
  },
};

const THE_MUNIM = {
  id: 'the_munim', chapter: 1, title: 'THE MUNIM', sub: 'Chapter 1 — Burrabazar', type: ['KIDNAP'], giver: 'bhola_godown', reward: 400, ch: 'B',
  async run(A) {
    const S = {};
    const spawnTaxi = () => A.veh(['taxi', 'sedan'], A.offset('seth_gaddi', 18, 0), Math.PI / 2, { color: '#1b1b1f' });
    const LINES = {
      grab: [['Munim Banwarilal', 'Ki korchho? Let go! Do you know whose munim I am?']],
      struggle: [['Munim Banwarilal', 'Help! Durwan! Daku! Daku!'], ['Munim Banwarilal', 'Ow! My spectacles!']],
      plead: [['Munim Banwarilal', 'Five hundred rupees. Cash. Today. Just put me down.'], ['Munim Banwarilal', 'I have a bad back, bhai, a very bad back.'], ['Munim Banwarilal', 'The Seth will skin you and sell the skin.']],
      boot: [['Munim Banwarilal', 'Not the dikki! I am a respectable man!'], ['Munim Banwarilal', '(thump thump) It smells of fish in here!'], ['Munim Banwarilal', '(muffled) I can pay! I can pay double!']],
      escape: [['Munim Banwarilal', 'Ha! Durwan! Durwan!']],
    };
    await A.stage('brief', async () => {
      const bhola = A.ped('bhola', A.near('bhola_godown', 1, 2.5), { name: 'Bhola Da' });
      bhola.face = G.player.pos;
      await A.talk([
        ['Bhola Da', 'Banwarilal keeps the Seth\'s books in his head and his gaddi. Bring him to Kumartuli ghat. My boat waits.'],
        ['Bhola Da', 'Imran will have his taxi near the gaddi. Once the durwans shout, Jorabagan thana throws a cordon round the whole bazaar.'],
        ['Bhola Da', 'Grab him from behind, or put him on the ground first. Then the dikki. He will complain. Let him.'],
      ], { with: bhola });
    });
    await A.stage('grab', async () => {
      S.taxi = spawnTaxi();
      const imran = A.ped('imran', A.offset('seth_gaddi', 18, 2.5), { name: 'Imran' });
      imran.face = S.taxi.pos;
      S.munim = A.ped('munim', A.near('seth_gaddi', 0.5, 2), { name: 'Munim Banwarilal', hp: 90 });
      const durwans = [0, 1].map(() => A.ped('guard', A.near('seth_gaddi', 3, 7), { weapon: 'lathi', name: 'Durwan' }));
      durwans.forEach((g) => A.walk(g, [A.near('seth_gaddi', 3, 8), A.near('seth_gaddi', 3, 8)], 1.1, { loop: true }));
      const SS = A.stealth({ guards: durwans, range: 12, onAlert: () => { S.munim.flee(G.player.pos, 10); A.chat([['Durwan', 'Daku! Protect the munimji!']]); } });
      A.obj('Grab Munim Banwarilal at the Seth\'s gaddi'); A.tip('Come up <b>behind</b> him and press <b>E</b>, or knock him down first.<br>Fists: you carry him. A gun out: you march him.');
      await A.kidnap(S.munim, { into: S.taxi, name: 'the munim', lines: LINES });
      SS.stop();
      imran.mode = 'follow';
    }, { at: 'seth_gaddi' });
    await A.stage('escape', async () => {
      const taxi = S.taxi;
      A.failIf(() => taxi.dead, 'The taxi is wrecked.');
      A.obj('Get in the taxi'); await A.enter(taxi);
      A.heat(2); A.timer(160); G.noCrime = true;
      A.chat([['Imran', 'Police whistles. Jorabagan is awake. Drive, bhai, drive!']]);
      const cops = [0, 1].map((k) => A.veh('police', A.near('seth_gaddi', 40, 70), 0, { ai: 'chase', occupants: 2, hp: 200 }));
      A.obj('Lose the cordon through the narrow gali');
      await A.goto('narrow_gali', 9, { veh: taxi });
      // ★ the police car jams in a gali too narrow for it
      const jam = cops.find((c) => !c.dead) || cops[0];
      const g = A.place('narrow_gali');
      jam.pos.set(g.x - Math.sin(taxi.heading) * 9, 0, g.z - Math.cos(taxi.heading) * 9); jam.heading = taxi.heading + 0.35; jam.ai = null; jam.vx = jam.vz = jam.fs = 0; jam.impact(14);
      await A.cutscene([
        { cam: A.orbit(jam, Math.PI * 0.85, 7, 2.2), look: jam, dur: 2.8, fov: 40, at: () => G.sfx.crash(jam.pos, 16), say: [['Constable', 'Arre baba! The car will not fit! The car will not fit!']] },
        { cam: behind(taxi, 7, 2.6, 0), look: taxi, dur: 2.2, say: [['Imran', 'Built in Birmingham for Birmingham streets. Ha!']] },
      ]);
      for (const c of cops) { c.ai = null; c.driver = false; }
      G.setHeat(1);
      A.obj('Get the munim to Kumartuli ghat');
      await A.goto('kumartuli_ghat', 9, { veh: taxi, stop: true });
      A.stopTimer();
    }, { at: 'seth_gaddi', restore: () => { S.taxi = spawnTaxi(); S.munim = A.ped('munim', 'seth_gaddi', { name: 'Munim Banwarilal' }); A.stow(S.munim, S.taxi); G.enterVehicle(S.taxi); } });
    A.obj('');
    const bhola = A.ped('bhola', A.near('kumartuli_ghat', 1.5, 3), { name: 'Bhola Da' });
    if (G.player.vehicle) G.exitVehicle(true);
    A.unboot(S.munim, A.near('kumartuli_ghat', 1.5, 3));
    S.munim.face = bhola.pos;
    await A.talk([
      ['Bhola Da', 'Munimji. Sit. Have some river air. It is good for the memory.'],
      ['Munim Banwarilal', 'You think the Seth is a grain merchant? He has forty thousand maunds of rice in godowns across the river. While the price climbs.'],
      ['Munim Banwarilal', 'And every Friday an envelope goes to Lalbazar. To Inspector Pike. Special Branch. Now let me go!'],
      ['Bhola Da', 'Haru will take you for a long, slow boat ride, munimji. You will write down everything you just said. Twice.'],
      ['Arjun', 'Forty thousand maunds. And Ma counts grains of rice into the pot.'],
    ], { with: bhola });
  },
};

// ---- Chapter 2: The River ---------------------------------------------------
const COUNTRY_BOAT = {
  id: 'country_boat', chapter: 2, title: 'COUNTRY BOAT', sub: 'Chapter 2 — The River', type: ['BOAT'], giver: 'kumartuli_ghat', reward: 250, ch: '⚓',
  async run(A) {
    A.setTime(22.5);
    const haru = A.ped('majhi', A.near('kumartuli_ghat', 1, 3), { name: 'Haru Majhi' });
    haru.face = G.player.pos;
    await A.talk([
      ['Haru Majhi', 'Forty sacks of Burma rice, babu. The Seth says only his rice may cross the river. The river never asked him.'],
      ['Haru Majhi', 'Upriver to the Howrah landing. The river police run launches with searchlights. Stay out of the light.'],
      ['Arjun', 'And if they see us?'],
      ['Haru Majhi', 'Then row like your mother is waiting. Mine is. She is eighty and she has a stick.'],
    ], { with: haru });
    const boat = A.boat('kumartuli_ghat', 0, { type: ['country_boat', 'boat', 'launch', 'sedan'] });
    A.ride(haru, boat, { x: 0, y: 0.5, z: -1.6 });
    A.failIf(() => boat.dead, 'The boat went down with the rice.');
    A.obj('Take the country boat'); await A.enter(boat);
    const launches = [['river_n1', 'river_n2'], ['river_n3', 'river_n2']].map(([a, b]) => { const l = A.boat(a, 0, { hp: 400 }); l.setRoute([A.place(b), A.place(a), A.place(b), A.place(a)], 5); return l; });
    const SS = A.stealth({ guards: launches, range: 30, fov: 0.32, night: true, onAlert: () => {
      A.chat([['River police', 'Halt! Halt! Bring her about!']]); A.heat(2);
      for (const l of launches) { l.ai = 'chase'; l.gunner = true; l.target = null; }
    } });
    A.tip('Searchlights are cones on the water. Steer round them; if one fills the bar, the launches chase you.');
    await A.race(['river_n1', 'river_n2'], 16, 'Bend');
    // ★ a steamer looms out of the dark and its wake nearly swamps the boat
    const steamer = A.veh(['steamer', 'launch', 'lorry'], A.offset('river_n3', -60, 0), Math.PI / 2, { locked: true, hp: 5000, minHp: 4000, color: '#2a2a30' });
    steamer.setRoute([A.offset('river_n3', 80, 0)], 7); steamer.ignoreT = 1e9;
    await A.cutscene([
      { cam: () => ({ x: boat.pos.x + 4, y: 1.2, z: boat.pos.z + 4 }), look: steamer, dur: 3, fov: 42, at: () => G.sfx.horn(steamer.pos), say: [['Haru Majhi', 'Steamer! Hold the hal! Hold it, babu!']] },
      { cam: A.orbit(boat, Math.PI * 0.6, 7, 2.5), look: boat, dur: 2.5, shake: 0.25, say: [['Arjun', 'She did not even see us.'], ['Haru Majhi', 'Steamers never see country boats. That is why we are still alive.']] },
    ]);
    G.cam.shake = 0.5;
    await A.race(['river_n3'], 16, 'Bend');
    A.obj('Land the rice at the Howrah landing');
    await A.goto('howrah_ghat', 12, { veh: boat, stop: true });
    SS.stop();
    if (G.wanted > 0) { A.obj('Lose the river police'); await A.until(() => G.wanted === 0, () => G.setHeat(0)); }
    await A.talk([['Haru Majhi', 'Forty sacks. Forty families. The river knows your face now, Arjun-babu.'], ['Arjun', 'Does it like it?'], ['Haru Majhi', 'Ha! The river does not like anybody. It only remembers.']]);
  },
};

const STEAM_AND_SILVER = {
  id: 'steam_and_silver', chapter: 2, title: 'STEAM AND SILVER', sub: 'Chapter 2 — The River', type: ['HEIST'], giver: 'howrah_station', reward: 900, ch: '⚓',
  async run(A) {
    A.setTime(23.2);
    const S = {};
    const route = [A.place('rail_crossing'), A.place('rail_out')];
    await A.stage('brief', async () => {
      const imran = A.ped('imran', A.near('howrah_station', 1, 3), { name: 'Imran' });
      imran.face = G.player.pos;
      await A.talk([
        ['Imran', 'The Night Mail carries the payroll for the Seth\'s jute mills. Silver rupees. He pays the mill hands in chits and pockets the silver.'],
        ['Imran', 'Climb onto the pay van in the yard. Deal with the guards on the roof. Crack the box.'],
        ['Arjun', 'And then? I jump off a moving train with a sack of silver?'],
        ['Imran', 'Then you jump into my lorry. I will be alongside at the level crossing. Probably.'],
      ], { with: imran });
      A.give('revolver', 30);
    });
    await A.stage('train', async () => {
      const T = (S.T = A.train('rail_yard', route, { cars: 3, speed: 12, go: false }));
      const pay = T.cars[1];
      const guards = [-2.5, 2.5, 0].map((z, k) => { const g = A.ped(k === 2 ? 'police' : 'guard', pay.pos, { weapon: 'revolver', acc: 0.7, name: 'Railway guard' }); A.ride(g, T.cars[k === 2 ? 2 : 1], { x: 0, y: 2.8, z }); return g; });
      A.obj('Climb onto the pay van'); A.tip('Guns: <b>Right click</b> — aim &nbsp; <b>Left click</b> — fire &nbsp; <b>R</b> — reload');
      await A.interact(pay, 'climb onto the pay van', 4);
      A.ride(G.player, pay, { x: 0, y: 2.8, z: 3.2 });
      T.go(12);
      G.sfx.horn(T.lead.pos);
      A.chat([['Railway guard', 'Someone on the roof! Shoot him!']]);
      for (const g of guards) g.mode = 'hostile';
      A.obj('Clear the guards off the train');
      await A.dead(guards);
      A.obj('Crack the strongbox');
      await A.interact(pay, 'crack the strongbox', 6);
      G.fx.spark({ x: pay.pos.x, y: 2.8, z: pay.pos.z }); G.sfx.cash();
      A.chat([['Arjun', 'Silver. Sacks of it. The Seth\'s mill hands could eat for a year.']]);
    }, { at: 'rail_yard' });
    await A.stage('jump', async () => {
      if (!S.T) { S.T = A.train('rail_yard', route, { cars: 3, speed: 12 }); A.ride(G.player, S.T.cars[1], { x: 0, y: 2.8, z: 3.2 }); }
      const pay = S.T.cars[1];
      const lorry = (S.lorry = A.veh('lorry', A.offset(pay, 7, 0), pay.heading, { hp: 600, color: '#3a4a3a' }));
      A.ride(lorry, pay, { x: 6.8, y: 0, z: 0 });
      const imran = A.ped('imran', lorry.pos, { name: 'Imran' }); A.ride(imran, lorry, { x: -0.4, y: 0.4, z: 2.2 });
      A.chat([['Imran', 'ARJUN! JUMP! I cannot hold her steady all night!']]);
      A.obj('Jump onto the lorry');
      let go = false;
      const fn = A.tick(() => { G.ui.prompt(G.touch ? 'JUMP — onto the lorry' : 'SPACE — jump onto the lorry!'); if (G.pressed.Space) go = true; });
      await A.until(() => go, () => { go = true; });
      A.untick(fn);
      // ★ jump from the train onto the moving lorry
      let jump = null;
      await A.cutscene([{ cam: A.orbit(pay, Math.PI / 2 + 0.4, 12, 4), look: () => G.player, dur: 1.6, fov: 48, at: () => { jump = A.leap(lorry, { y: 2.8, endY: -1.2, height: 2.2, dur: 1.1 }); }, say: [['Arjun', 'Jai Ma Kali!']] }]);
      if (jump) await jump;
      A.ride(G.player, lorry, { x: 0, y: 1.6, z: -1.6 });
      A.unpin(lorry);
      lorry.setRoute(A.route(lorry, 'bhola_godown'), 16); lorry.ignoreT = 1e9;
    }, { at: 'rail_yard' });
    await A.stage('getaway', async () => {
      let lorry = S.lorry;
      if (!lorry) { lorry = S.lorry = A.veh('lorry', 'rail_crossing', 0, { hp: 600 }); A.ride(G.player, lorry, { x: 0, y: 1.6, z: -1.6 }); lorry.setRoute(A.route(lorry, 'bhola_godown'), 16); lorry.ignoreT = 1e9; }
      A.failIf(() => lorry.dead, 'The lorry burned, and the silver with it.');
      A.heat(3);
      const cops = [0, 1].map(() => A.veh('police', A.near(lorry, 50, 80), 0, { ai: 'chase', target: lorry, gunner: true, hp: 160 }));
      A.obj('Shoot the police cars off the lorry\'s tail');
      A.chat([['Imran', 'Police behind us! Make them regret it, bhai!']]);
      await A.until(() => lorry.arrived || dist(lorry.pos, A.place('bhola_godown')) < 14, () => { const b = A.place('bhola_godown'); lorry.pos.set(b.x, 0, b.z); lorry.arrived = true; });
      for (const c of cops) { c.ai = null; c.driver = false; }
      A.unpin(G.player); A.teleport(A.near('bhola_godown', 2, 4));
      if (G.wanted > 0) { A.obj('Lose the police'); await A.until(() => G.wanted === 0, () => G.setHeat(0)); }
    }, { at: 'rail_crossing' });
    const bhola = A.ped('bhola', A.near('bhola_godown', 1, 2.5), { name: 'Bhola Da' });
    bhola.face = G.player.pos;
    await A.talk([
      ['Bhola Da', 'Silver from the Night Mail. In Burrabazar they will sing about this, badly, for years.'],
      ['Bhola Da', 'Half goes to the mill lines tonight. Wages they were owed. The other half buys rifles. The Seth will come.'],
    ], { with: bhola });
  },
};

const GHAT_AMBUSH = {
  id: 'ghat_ambush', chapter: 2, title: 'GHAT AMBUSH', sub: 'Chapter 2 — The River', type: ['DEFEND'], giver: 'kumartuli_ghat', reward: 450, ch: '⚓',
  async run(A) {
    A.setTime(17.6);
    const bhola = A.ped('bhola', A.near('kumartuli_ghat', 1, 3), { name: 'Bhola Da', weapon: 'revolver' });
    const haru = A.ped('majhi', A.near('kumartuli_ghat', 1, 3), { name: 'Haru Majhi' });
    bhola.face = G.player.pos;
    await A.talk([
      ['Bhola Da', 'The Seth knows the silver came through my ghat. Tonight his men come for the rice we hid here.'],
      ['Bhola Da', 'Kumartuli. The idol-makers have their clay Durgas drying on the steps. Nobody breaks a Durga on my ghat.'],
      ['Haru Majhi', 'They come by the lane and by the water. I have a boat full of kerosene, if it comes to that.'],
    ], { with: bhola });
    A.give('revolver', 48); A.give('rifle', 15);
    const rice = A.target(A.offset('kumartuli_ghat', 3, -6), { name: 'The rice', hp: 360 });
    rice.name = 'The rice';
    bhola.mode = 'hostile'; bhola.invulnerable = true;
    const allies = [0, 1].map(() => A.ped('worker', A.near('kumartuli_ghat', 2, 5), { faction: 'ally', mode: 'hostile', weapon: 'lathi', hp: 200, name: 'Coolie' }));
    A.tip('Saboteurs run for the rice sacks (<b>✖</b>). Drop them first.');
    await A.defend({
      protect: [rice], failMsg: 'They burned the rice.',
      waves: [
        { n: 4, kind: 'thug', weapon: ['lathi', null], from: 'ghat_lane', saboteurs: 1, say: [['Bhola Da', 'Here they come, down the lane! Coolies — lathis!']] },
        { n: 5, kind: 'thug', weapon: ['revolver', 'lathi'], from: ['ghat_lane', 'ghat_steps_n'], delay: 3, saboteurs: 2, say: [['Haru Majhi', 'More of them! From the upper steps!']] },
      ],
    });
    // ★ Haru sends a burning kerosene boat into the Seth's launch
    const launch = A.boat('river_n1', Math.PI, { hp: 300 });
    const fire = A.boat(A.offset('kumartuli_ghat', 0, 8), 0, { type: ['country_boat', 'boat', 'sedan'], hp: 900 });
    const burn = A.tick(() => { if (Math.random() < 0.6) G.fx.fire(fire.pos, 1.3); });
    fire.setRoute([A.place('river_n1')], 9); fire.ignoreT = 1e9;
    await A.cutscene([
      { cam: at3(A, 'kumartuli_ghat', 6, 2.5, 4), look: launch, dur: 3, say: [['Haru Majhi', 'A launch, full of the Seth\'s guns! Light her, Bhola Da!'], ['Bhola Da', 'Ma Durga, forgive me the smoke.']] },
      { cam: A.orbit(fire, Math.PI * 0.7, 9, 3), look: fire, dur: 3.5, end: () => { fire.pos.set(launch.pos.x - 1, 0, launch.pos.z); } },
      { cam: A.orbit(launch, 1.2, 18, 6), look: launch, dur: 2.6, at: () => { G.explode(launch.pos, 9, 200, false); launch.destroy(); fire.destroy(); }, shake: 0.4, say: [['Bhola Da', 'Ha! Let them swim home!']] },
    ]);
    A.untick(burn);
    await A.defend({
      protect: [rice], failMsg: 'They burned the rice.',
      waves: [{ n: 4, kind: 'guard', weapon: 'revolver', from: 'ghat_steps_n', saboteurs: 1, say: [['Haru Majhi', 'The ones who swam ashore! Wet and angry!']] }],
    });
    await A.talk([
      ['Bhola Da', 'The Seth sent dogs tonight. Next time, wolves.'],
      ['Haru Majhi', 'Babu. One launch did not come. The black one. Rangoon Jack\'s.'],
      ['Bhola Da', 'Jack works for whoever pays, and he never misses a fight unless he is busy stealing something else.'],
    ], { with: bhola });
  },
};

const LAUNCH_CHASE = {
  id: 'launch_chase', chapter: 2, title: 'LAUNCH CHASE', sub: 'Chapter 2 — The River', type: ['BOAT', 'CHASE'], giver: 'kumartuli_ghat', reward: 600, ch: '⚓',
  async run(A) {
    A.setTime(18.3);
    const haru = A.ped('majhi', A.near('kumartuli_ghat', 1, 3), { name: 'Haru Majhi' });
    haru.face = G.player.pos;
    await A.talk([
      ['Haru Majhi', 'Babu! Jack took the munim off my boat while we fought! Him and his black launch!'],
      ['Haru Majhi', 'He is running for the bridge works. Take the steam launch. I will keep the fire going.'],
    ], { with: haru });
    const mine = A.boat('kumartuli_ghat', Math.PI, { hp: 500 });
    A.ride(haru, mine, { x: 0, y: 0.6, z: -1.8 });
    const pts = ['river_n1', 'river_n2', 'bridge_works_water', 'pontoon_pier'].map((n) => A.place(n));
    const jackL = A.boat('river_s1', Math.PI, { hp: 2000, minHp: 1500 });
    const jack = A.ped('jack', jackL.pos, { name: 'Rangoon Jack', invulnerable: true });
    A.ride(jack, jackL, { x: 0, y: 0.8, z: -1.6 });
    const gunners = [-0.6, 0.6].map((x) => { const g = A.ped('thug', jackL.pos, { weapon: 'revolver', mode: 'hostile', acc: 0.6 }); A.ride(g, jackL, { x, y: 0.8, z: 0.8 }); return g; });
    A.failIf(() => mine.dead, 'Your launch went down.');
    A.obj('Take the steam launch'); await A.enter(mine);
    jackL.setRoute(pts, 15); jackL.ignoreT = 1e9;
    A.chat([['Rangoon Jack', 'Bhola\'s little coolie! Come, come! The river is wide and Jack is fast!']]);
    A.obj('Catch Rangoon Jack\'s launch'); A.tip('Shoot from the wheel: <b>Left click</b> with the revolver.');
    await A.chase(jackL, {
      far: 170, grace: 9, name: 'Rangoon Jack', arriveOk: true, done: () => jackL.arrived || jackL.ri >= pts.length,
      events: [{ at: 'bridge_works_water', r: 30, fn: () => A.chat([['Haru Majhi', 'Under the bridge works! Mind the rivets falling!']]) }],
      cheat: () => { jackL.pos.set(pts[3].x, 0, pts[3].z); jackL.arrived = true; },
    });
    // ★ the launch slams into a pontoon
    const pier = A.place('pontoon_pier');
    await A.cutscene([
      { cam: at3(A, 'pontoon_pier', 14, 3, 14), look: jackL, dur: 2, fov: 44, say: [['Rangoon Jack', 'Pontoon! Hard over! HARD OV—']] },
      { cam: at3(A, 'pontoon_pier', 20, 6, 18), look: { x: pier.x, y: 1, z: pier.z }, dur: 2.8, shake: 0.5, at: () => { G.explode(jackL.pos, 8, 150, false); jackL.destroy(); A.unpin(jack); A.fling(jack, A.offset('pontoon_pier', -8, 6), { height: 5, dur: 1.2, kill: false, fromY: 1 }); for (const g of gunners) if (!g.dead) g.die(false); } },
      { cam: A.orbit(jack, 0.8, 5, 1.2), look: jack, dur: 3, say: [['Rangoon Jack', 'Ha! Ha! Rangoon Jack does not drown, Bengali! Tell Bhola the river has two masters now!']] },
    ]);
    A.unpin(jack); jack.model.rotation.set(0, jack.heading, 0); jack.pos.y = 0; jack.flee(G.player.pos, 20);
    A.obj('Pick up the munim\'s strongbox from the wreck');
    await A.collect([A.offset('pontoon_pier', 4, 2)], '◆');
    await A.talk([
      ['Haru Majhi', 'No munim, babu. Jack took him off at Shalimar before the chase. This box was his.'],
      ['Arjun', 'Ledgers. In English. Rice, cloth, rifles... and a stamp from Fort William.'],
      ['Haru Majhi', 'The Fort? Then the Seth is not only buying the police. He is buying the army.'],
    ]);
  },
};

// ---- Chapter 3: College Street ----------------------------------------------
const INK = {
  id: 'ink', chapter: 3, title: 'INK', sub: 'Chapter 3 — College Street', type: ['DRIVE'], giver: 'college_st_press', reward: 300, ch: '✎',
  async run(A) {
    A.setTime(5.9);
    const mira = A.ped('mira', A.near('college_st_press', 1, 2.5), { name: 'Mira Chatterjee' });
    mira.face = G.player.pos;
    await A.cutscene([
      { cam: at3(A, 'college_st_press', -6, 2.2, 4), look: mira, dur: 3.2, say: [['', 'College Street, before the bookstalls open. In a basement, a press is still warm.']] },
      { cam: A.orbit(mira, 0.4, 2.4, 1.6), look: mira, dur: 3, say: [['Mira Chatterjee', 'You must be Bhola\'s Arjun. You have ink on your hands already. Good. Mine never come clean.']] },
    ]);
    await A.talk([
      ['Mira Chatterjee', 'Mira Chatterjee. I teach girls arithmetic by day. By night I teach the city to count the Seth\'s rice.'],
      ['Mira Chatterjee', 'Your munim\'s numbers are in this bulletin. Every hoarded maund. Four bundles, four drops, before the patrols wake at seven.'],
    ], { with: mira });
    const c = await A.choice('Why are you doing this, Arjun?', ['"For my mother\'s debt."', '"For the city."', '"Because Bhola asked."']);
    await A.talk([
      [['Mira Chatterjee', 'Honest. Debts are how they hold all of us. Deliver these and we will start on yours.']],
      [['Mira Chatterjee', 'Careful. The city is a big word. It eats the men who say it.']],
      [['Mira Chatterjee', 'Bhola asks for a lot of things. This is one of the good ones.']],
    ][c], { with: mira });
    const car = A.veh(['taxi', 'sedan'], A.near('college_st_press', 4, 8), 0, { color: '#1b1b1f' });
    A.failIf(() => car.dead, 'The car burned with the bulletins.');
    A.obj('Take the car'); await A.enter(car);
    const checks = ['ink_check_1', 'ink_check_2'].map((n) => { const p = A.ped('police', n, { name: 'Constable' }); p.heading = rand(6.28); return p; });
    A.stealth({ guards: checks, range: 18, fov: 0.55, onAlert: () => { A.heat(2); A.chat([['Constable', 'That car! Stop that car!']]); } });
    A.tip('Constables at the checkpoints watch the road (<b>cones</b>). Go round them or go past fast.');
    A.timer(270);
    const drops = ['coffee_house', 'sealdah_station', 'gpo', 'nukkad_chai_3'];
    for (let i = 0; i < drops.length; i++) {
      A.obj(`Drop the bulletins — ${i + 1} of ${drops.length}`);
      await A.goto(drops[i], 8, { anyVeh: true, ch: '✎' });
      if (i < drops.length - 1) { A.paperBurst(G.playerPos(), 14); G.ui.toast('Bundle dropped'); }
    }
    A.stopTimer();
    // ★ the last bundle bursts over the morning street like a flock of pigeons
    await A.cutscene([
      { cam: A.orbit(G.player.vehicle || G.player, Math.PI * 0.75, 8, 2.5), look: () => G.playerPos(), dur: 3.4, fov: 46, at: () => A.paperBurst(G.playerPos(), 140), say: [['Arjun', 'Let all of Calcutta read it with its morning chai.']] },
    ]);
    if (G.wanted > 0) { A.obj('Lose the police'); await A.until(() => G.wanted === 0, () => G.setHeat(0)); }
    A.obj('Back to the press');
    await A.goto('college_st_press', 8, {});
    await A.talk([['Mira Chatterjee', 'By noon the price of rice will be the only thing anyone talks about. By night, Pike will be talking about us.']], { with: mira });
  },
};

const THE_RAID = {
  id: 'the_raid', chapter: 3, title: 'THE RAID', sub: 'Chapter 3 — College Street', type: ['DEFEND'], giver: 'college_st_press', reward: 500, ch: '✎',
  async run(A) {
    A.setTime(20.2);
    const mira = A.ped('mira', A.near('college_st_press', 1, 2), { name: 'Mira Chatterjee', invulnerable: true });
    const tapan = A.ped('student', A.near('college_st_press', 1, 3), { name: 'Tapan Das', invulnerable: true });
    mira.face = G.player.pos;
    await A.talk([['Tapan Das', 'Didi! Police lorries on College Street — two of them, and a car!'], ['Mira Chatterjee', 'Pike. He read the bulletin after all. Arjun — the press must not be broken.']], { with: mira });
    A.give('revolver', 48);
    const car = A.veh('police', A.near('college_st_press', 14, 20), 0, { locked: true, hp: 400 });
    const pike = A.ped('pike', A.offset(car, 1.6, 0), { name: 'Inspector Pike', invulnerable: true });
    pike.face = mira.pos;
    await A.cutscene([
      { cam: A.orbit(pike, 0.5, 3, 1.7), look: pike, dur: 3.4, say: [['Inspector Pike', 'Miss Chatterjee. Special Branch. You do have a licence for that machine, I presume?']] },
      { cam: A.orbit(mira, -0.5, 2.6, 1.6), look: mira, dur: 3.4, say: [['Mira Chatterjee', 'I have a licence for my tongue, Inspector. It is called the alphabet.']] },
      { cam: A.orbit(pike, 0.2, 2.4, 1.7), look: pike, dur: 2.6, say: [['Inspector Pike', 'Constables. Break it.']] },
    ]);
    const press = A.target(A.offset('college_st_press', 0, 0), { name: 'The press', hp: 420, color: '#4a4a52' });
    A.tip('Constables with lathis head for the press. Stop them before they smash it.');
    let typeDone = false;
    await A.defend({
      protect: [press], failMsg: 'They smashed the press.',
      waves: [
        { n: 4, kind: 'police', faction: 'enemy', weapon: 'lathi', from: A.near('college_st_press', 18, 26), saboteurs: 2 },
        { n: 5, kind: 'police', faction: 'enemy', weapon: ['lathi', 'revolver'], from: [A.near('college_st_press', 18, 26), A.near('college_st_press', 18, 26)], delay: 3, saboteurs: 2, say: [['Tapan Das', 'More! From the Sealdah side!']] },
        { n: 4, kind: 'sb', faction: 'enemy', weapon: 'revolver', from: A.near('college_st_press', 20, 28), delay: 3, saboteurs: 1, say: [['Inspector Pike', 'Special Branch, forward. Take the woman alive.']] },
      ],
      // ★ Mira tips the cases of lead type off the balcony onto the constables
      onWave: async (i, foes) => {
        if (i !== 1 || typeDone) return; typeDone = true;
        const vic = foes.slice(0, 2);
        await A.cutscene([
          { cam: A.orbit(mira, Math.PI, 3, 3.5), look: vic[0], dur: 2.2, say: [['Mira Chatterjee', 'Tapan, the type cases! Tip them!']] },
          { cam: () => ({ x: vic[0].pos.x + 5, y: 2, z: vic[0].pos.z + 5 }), look: vic[0], dur: 2.4, shake: 0.2,
            at: () => vic.forEach((v, k) => A.toss(A.offset(mira, 0, 0), v, { fromY: 5, height: 1, dur: 0.7 + k * 0.15, color: '#2a2a2a', onLand: () => { if (!v.dead) v.damage(500, G.player); G.sfx.crash(v.pos, 12); } })), say: [['Tapan Das', 'Forty pounds of Bodoni! Read that, babu!']] },
        ]);
      },
    });
    await A.cutscene([
      { cam: A.orbit(pike, 0.3, 3.2, 1.8), look: pike, dur: 3.4, at: () => { tapan.pos.set(pike.pos.x + 1.5, 0, pike.pos.z); }, say: [['Inspector Pike', 'Keep your press, Miss Chatterjee. I will take the boy who set the type.']] },
      { cam: A.orbit(mira, 0.4, 2.6, 1.6), look: mira, dur: 3, say: [['Mira Chatterjee', 'Tapan! Let him go, Pike! He is nineteen!'], ['Inspector Pike', 'Then he has a long time to think in Lalbazar.']] },
    ]);
    tapan.remove(); pike.remove();
    car.setRoute(A.route(car, 'lalbazar'), 15); car.ignoreT = 1e9;
    await A.talk([
      ['Mira Chatterjee', 'Someone told him tonight. The press is only full on Thursdays. Only five people know that.'],
      ['Arjun', 'Then four of them are friends.'],
    ], { with: mira });
  },
};

const COFFEE_HOUSE = {
  id: 'coffee_house', chapter: 3, title: 'COFFEE HOUSE', sub: 'Chapter 3 — College Street', type: ['STEALTH'], giver: 'coffee_house', reward: 350, ch: '✎',
  async run(A) {
    A.setTime(16.5);
    const mira = A.ped('mira', A.near('coffee_house', 1, 2), { name: 'Mira Chatterjee' });
    mira.face = G.player.pos;
    await A.talk([
      ['Mira Chatterjee', 'Gobinda. A poet who never writes poems. He was at the press on Wednesday and asked which night we print.'],
      ['Mira Chatterjee', 'He leaves the Coffee House at five. Follow him. If he is Pike\'s, I want to hear it from his own mouth.'],
    ], { with: mira });
    const gob = A.ped('informer', A.near('coffee_house', 2, 4), { name: 'Gobinda' });
    const route = [...A.route('coffee_house', 'bookstalls'), ...A.route('bookstalls', 'sb_meet')];
    const sb = A.ped('sb', 'sb_meet', { name: 'Special Branch man' });
    const hides = [A.offset('bookstalls', -3, 1.5), A.offset('bookstalls', 4, 1.5), A.offset('coffee_house', 12, 1.5), A.offset('sb_listen', 0, 0)];
    const H = A.walk(gob, route, 1.5, { pauses: { 2: 6, [Math.max(3, route.length - 3)]: 5 } });
    const SS = A.stealth({ guards: [gob], hides, range: 14, fov: 0.7, failOnAlert: 'Gobinda saw you. He will never lead you to Pike now.' });
    gob.blind = true;
    // he glances back now and then; ★ the first time you are hidden, you vanish behind a newspaper
    let gT = 8, look = 0, paperDone = false;
    const glance = A.tick((dt) => {
      if (H.done) return;
      if (look > 0) {
        look -= dt;
        if (SS.hidden && !paperDone && look < 1.6) {
          paperDone = true;
          wear('#e8e2d2', [0.7, 0.5, 0.04], [0, 1.6, 0.42], 3);
          A.chat([['Arjun', '(behind the Statesman) ...the price of rice rises again. How shocking.']]);
        }
        if (look <= 0) { gob.blind = true; gob.face = null; H.paused = false; gT = rand(7, 12); }
        return;
      }
      gT -= dt;
      if (gT <= 0) { look = 2.6; gob.blind = false; H.paused = true; const h = gob.heading; gob.face = { x: gob.pos.x - Math.sin(h) * 6, z: gob.pos.z - Math.cos(h) * 6 }; A.chat([['', 'Gobinda glances back over his shoulder…']]); }
    });
    A.obj('Follow Gobinda. Stay out of his sight'); A.tip('When he turns, stand still on a <b>blue ring</b> (a bookstall) to hide. Do not get too close, do not lose him.');
    await A.follow(gob, 4, 45, { name: 'Gobinda', done: () => H.done });
    A.untick(glance);
    A.obj('Listen from behind the pillar');
    await A.goto('sb_listen', 1.6, { foot: true, stop: true });
    gob.face = sb.pos; sb.face = gob.pos;
    await A.cutscene([
      { cam: A.twoShot(gob, sb).cam, look: A.twoShot(gob, sb).look, dur: 3.4, say: [['Gobinda', 'The press prints on Thursdays. The woman, the boy Tapan, and a new man. A dock coolie. Sen.']] },
      { cam: A.orbit(sb, 0.4, 2.8, 1.7), look: sb, dur: 3.2, say: [['Special Branch man', 'Pike pays for names, not poetry. The boy is in the lock-up already. He will sing by Sunday.']] },
      { cam: behind(G.player, 2, 1.7, 0.5), look: gob, dur: 2.8, say: [['Arjun', 'Tapan is in Lalbazar. And Gobinda sold him for a few rupees.']] },
    ]);
    SS.stop();
  },
};

const LALBAZAR = {
  id: 'lalbazar', chapter: 3, title: 'LALBAZAR', sub: 'Chapter 3 — College Street', type: ['RESCUE', 'STEALTH'], giver: 'coffee_house', reward: 800, ch: '✎',
  async run(A) {
    A.setTime(1.4);
    const S = {};
    await A.stage('brief', async () => {
      const mira = A.ped('mira', A.near('coffee_house', 1, 2), { name: 'Mira Chatterjee' });
      const imran = A.ped('imran', A.near('coffee_house', 1, 3), { name: 'Imran' });
      mira.face = G.player.pos;
      await A.talk([
        ['Imran', 'Lalbazar. Police headquarters. You want to walk into the lion\'s mouth and ask for his teeth.'],
        ['Arjun', 'The dhobi hangs the constables\' uniforms behind the yard. I take one. I take the keys from the duty desk. I take Tapan.'],
        ['Mira Chatterjee', 'And walk out of the front gate?'],
        ['Arjun', 'Constables walk out of the front gate every night.'],
        ['Imran', 'I will be at the gate with the taxi. Crying, probably.'],
      ], { with: mira });
    });
    const guardsAt = (n, k) => Array.from({ length: k }, () => A.ped('police', A.near(n, 3, 9), { name: 'Constable' }));
    await A.stage('uniform', async () => {
      const gs = guardsAt('lalbazar_laundry', 2);
      gs.forEach((g) => A.walk(g, [A.near('lalbazar_laundry', 3, 9), A.near('lalbazar_laundry', 3, 9)], 1.1, { loop: true }));
      S.SS = A.stealth({ guards: gs, hides: [A.offset('lalbazar_laundry', -4, 1.5), A.offset('lalbazar_laundry', 5, -1.5)], range: 14, night: true, disguise: 'police', failOnAlert: 'The alarm bell rings. They will move Tapan before you reach him.' });
      A.obj('Take a uniform from the dhobi line behind Lalbazar');
      await A.interact('lalbazar_laundry', 'take a constable\'s uniform off the line');
      A.disguise('police', { top: '#27375e', bottom: '#27375e', hat: '#e0b23a' });
      G.ui.toast('Disguised as a constable. Walk, do not run. Up close they still look twice.');
    }, { at: 'lalbazar_laundry' });
    await A.stage('cells', async () => {
      if (!M_disguised()) A.disguise('police', { top: '#27375e', bottom: '#27375e', hat: '#e0b23a' });
      const sarge = A.ped('police', A.offset('lalbazar_desk', 0, 1.5), { name: 'Desk sergeant' });
      sarge.heading = Math.PI;
      const gs = guardsAt('lalbazar_lockup', 2);
      gs.forEach((g) => A.walk(g, [A.near('lalbazar_lockup', 2, 7), A.near('lalbazar_lockup', 2, 7)], 1, { loop: true }));
      if (S.SS) S.SS.stop();
      S.SS = A.stealth({ guards: [sarge, ...gs], hides: [A.offset('lalbazar_desk', -3, -1.5)], range: 13, night: true, disguise: 'police', failOnAlert: 'The alarm bell rings. They will move Tapan before you reach him.' });
      A.obj('Lift the lock-up keys from the duty desk');
      await A.interact('lalbazar_desk', 'lift the keys while the sergeant dozes');
      A.chat([['Desk sergeant', '(snoring) ...hnn... two annas a seer... robbery...']]);
      A.obj('Open Tapan\'s cell');
      await A.interact('lalbazar_lockup', 'unlock the cell');
      S.tapan = A.ped('student', A.offset('lalbazar_lockup', 0, 1), { name: 'Tapan Das' });
      await A.talk([['Tapan Das', 'Another one? I have told you everything, I set type, I do not know any—  Arjun-da?'], ['Arjun', 'Hands behind your back. Head down. You are my prisoner, and you look miserable.'], ['Tapan Das', 'That part is easy.']], { with: S.tapan });
    }, { at: 'lalbazar_laundry' });
    await A.stage('walkout', async () => {
      if (!S.tapan) { A.disguise('police', { top: '#27375e', bottom: '#27375e', hat: '#e0b23a' }); S.tapan = A.ped('student', A.offset('lalbazar_lockup', 0, 1), { name: 'Tapan Das' }); }
      A.give('revolver', 12);
      A.obj('March Tapan out through the front gate');
      await A.kidnap(S.tapan, { willing: true, to: 'lalbazar_gate', r: 4, name: 'Tapan' });
      if (S.SS) S.SS.stop();
      // ★ walk out of Lalbazar in a stolen police uniform
      const gate = A.ped('police', A.offset('lalbazar_gate', 2.5, 1.5), { name: 'Gate constable' });
      gate.face = G.player.pos;
      await A.cutscene([
        { cam: at3(A, 'lalbazar_gate', 10, 0.8, 5), look: G.player, dur: 3.2, fov: 40, say: [['Gate constable', 'Salaam, havildar-sahib! Another one for the Black Maria?']] },
        { cam: A.orbit(G.player, 0.6, 3, 1.7), look: G.player, dur: 3, say: [['Arjun', 'Transfer to Alipore. Pike-sahib\'s orders. Personally.'], ['Gate constable', 'Ji, sahib! Very good, sahib!']] },
        { cam: at3(A, 'lalbazar_gate', -8, 4, -6), look: G.player, dur: 3, say: [['Tapan Das', '(whispering) He saluted you. A Lalbazar constable saluted Arjun Sen.']] },
      ]);
      A.unboot(S.tapan, A.offset(G.player, 1.5, 0));
    }, { at: 'lalbazar_laundry' });
    await A.stage('escape', async () => {
      if (!S.tapan) S.tapan = A.ped('student', A.near('lalbazar_gate', 1, 3), { name: 'Tapan Das' });
      const taxi = A.veh(['taxi', 'sedan'], A.near('lalbazar_gate', 6, 10), 0, { color: '#1b1b1f' });
      A.chat([['Imran', 'Get in, get in! Somebody inside just found an empty cell!']]);
      G.sfx.alarm(); A.heat(2);
      A.obj('Get Tapan back to the press');
      A.failIf(() => taxi.dead, 'The taxi burned.');
      await A.escort(S.tapan, 'college_st_press', { r: 8 });
      if (G.wanted > 0) { A.obj('Lose the police'); await A.until(() => G.wanted === 0, () => G.setHeat(0)); }
    }, { at: 'lalbazar_gate' });
    A.disguise(null);
    const mira = A.ped('mira', A.near('college_st_press', 1, 2), { name: 'Mira Chatterjee' });
    mira.face = G.player.pos;
    await A.talk([
      ['Mira Chatterjee', 'Tapan! Oh, you idiot boy. You brave idiot boy.'],
      ['Tapan Das', 'Didi, Pike asked about the Fort. About a Colonel. He was frightened when he said the name.'],
      ['Mira Chatterjee', 'Then Chowringhee is next. Arjun, Pike will come for all of us now.'],
      ['Arjun', 'Let him come. I know the way out of Lalbazar.'],
    ], { with: mira });
  },
};
let M_disguised = () => !!(G.player && G.player.disguise);

export const CH0_3 = [HOWRAH_PLATFORM, GALI_LESSONS, NUKKAD_GOSSIP, COOLIE_WAGES, HAFTA, ROOFTOP_RUN, THE_MUNIM, COUNTRY_BOAT, STEAM_AND_SILVER, GHAT_AMBUSH, LAUNCH_CHASE, INK, THE_RAID, COFFEE_HOUSE, LALBAZAR];

// Chai-shop gossip per chapter (strings). The life agent's nukkad chai picks lines for
// the player's current chapter (MISSIONS[G.save.mission].chapter).
export const GOSSIP_0_3 = {
  0: [
    'They say the Sen boy is out of Alipore. Three years, for a riot the mill owners started.',
    'Rice was six rupees a maund at Durga Puja. Now? Ask the Seth, he knows the price before God does.',
    'The new bridge at Howrah — not one nut, not one bolt. The sahibs count rivets like we count rupees.',
    'Ghanshyam Mahajan lends at four annas a rupee a month. My cousin borrowed ten rupees in 1932. He still owes twelve.',
    'Night Mail was late again. War, they say. Everything is late because of the war, except the rent.',
  ],
  1: [
    'Bhola Da paid the coolies on time this week. Who robbed whom, I wonder?',
    'Kaalu Sardar fell into Ramesh-babu\'s Benarasi silk! Two hundred rupees a bolt. Ramesh-babu is still crying.',
    'A boy ran across three roofs with a book under his arm and somebody\'s sari on his head. Or was that the man chasing him?',
    'The Seth\'s munim has not been seen at the gaddi for two days. The gaddi has never been so quiet.',
    'Kerosene is on the ration card now. My ration card is on the black market.',
  ],
  2: [
    'River police found forty empty rice sacks at the Howrah landing. Empty! The rice walked.',
    'Somebody robbed the Night Mail and jumped off onto a lorry. Like a film at the Chitra cinema!',
    'A burning boat sailed into the Seth\'s launch at Kumartuli. The idol-makers say Ma Durga steered it herself.',
    'Rangoon Jack is back on the river. Ask the fishermen at Shalimar. They count their nets twice now.',
    'A launch hit the old pontoon bridge so hard the tram stopped on top of it.',
  ],
  3: [
    'Have you read the bulletin? Forty thousand maunds! The Seth\'s godowns, every one named.',
    'Police raided the press on College Street. Came back with bruises and lead type in their turbans.',
    'Gobinda the poet drinks at the Coffee House on Special Branch money. That is why his coffee comes with cream.',
    'They say a constable walked a prisoner out of Lalbazar and the gate saluted him. The constable was nobody.',
    'Somebody at the Fort is selling army stores. Rice, petrol, boots. Who buys army boots? The Seth buys everything.',
  ],
};
