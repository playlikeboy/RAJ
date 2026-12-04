// Feature area: life. Owner: the life agent (docs/PLAN.md section 8).
// Ambient street life: nukkad chai stalls, vendors, barber, carrom, gali cricket,
// sadhus, beggars, porters, a street performer, balconies and rooftops, kites,
// laundry, crows, pigeons, cows, dogs, goats; crowd reactions; zone density.
import { register } from '../core/systems.js';
import { G } from '../state.js';
import { PLACES, pavementPoint } from '../map/nav.js';
import { mulberry } from '../util.js';
import * as Missions from '../missions.js';
import { Q, bubbles } from './kit.js';
import { Birds } from './animals.js';
import { ChaiStall, addGossip, setExternalGossip } from './chai.js';
import { Vendor, Barber, Carrom, Cricket, Sadhu, Beggar, Porters, Performer, Balcony, Rooftop, Wires, Pigeons, Herd } from './scenes.js';
import { alarm, updateWave, onPunch, updateRing, resetCrowd, pedDensity, pedKind, shopsOpen, ringInfo } from './crowd.js';

const S = []; // every scenario in the city
let schedT = 0, wrapped = { shot: null, punch: null, explode: null };

// Which scenarios go where. Each named place gets a few, picked from this list in turn
// so every kind appears several times across the city.
const MIX = [
  (x, z) => new Vendor('jhalmuri', x, z), (x, z) => new Herd('cow', x, z), (x, z) => new Cricket(x, z), (x, z) => new Wires(x, z),
  (x, z) => new Barber(x, z), (x, z) => new Herd('dog', x, z), (x, z) => new Balcony(x, z), (x, z) => new Pigeons(x, z),
  (x, z) => new Vendor('fruit', x, z), (x, z) => new Carrom(x, z), (x, z) => new Rooftop('kite', x, z), (x, z) => new Beggar(x, z),
  (x, z) => new Porters(x, z), (x, z) => new Herd('goat', x, z), (x, z) => new Rooftop('laundry', x, z), (x, z) => new Sadhu(x, z),
  (x, z) => new Vendor('flower', x, z), (x, z) => new Performer(x, z), (x, z) => new Rooftop('sitters', x, z), (x, z) => new Balcony(x, z),
  (x, z) => new Herd('cow', x, z), (x, z) => new Herd('dog', x, z), (x, z) => new Cricket(x, z), (x, z) => new Beggar(x, z),
];

function populate() {
  const r = mulberry(1940);
  const names = Object.keys(PLACES).sort();
  // nukkad chai at every nukkad_chai* place (stall set beside the dhaba marker, not on it)
  for (const n of names) if (n.startsWith('nukkad_chai')) {
    const p = PLACES[n]; S.push(new ChaiStall(n, p.x + 4.5, p.z));
  }
  let k = 0;
  for (const n of names) {
    if (n.startsWith('nukkad_chai')) continue;
    const p = PLACES[n], per = 2 + (r() < 0.5 ? 1 : 0);
    for (let i = 0; i < per; i++) {
      const q = pavementPoint(p.x, p.z, 10, 45); if (!q) continue;
      if (S.some((s) => Math.hypot(s.x - q.x, s.z - q.z) < 9)) continue;
      try {
        const sc = MIX[k++ % MIX.length](q.x, q.z);
        if (sc.fa === null || (sc.type === 'porters' && sc.len < 10)) continue; // no building / no room here
        S.push(sc);
      } catch (e) { console.error('[life] scenario', e); }
    }
  }
}

// ---- Wrap the gunfire / punch / explosion hooks so the crowd hears them ------------------
function hook() {
  const sfx = G.sfx || {};
  if (sfx.shot && sfx.shot !== wrapped.shot) {
    const orig = sfx.shot; wrapped.shot = sfx.shot = function (kind, pos) { try { if (pos) alarm(pos, 55, 'shot', S); } catch (e) { console.error(e); } return orig.apply(this, arguments); };
  }
  if (sfx.punch && sfx.punch !== wrapped.punch) {
    const orig = sfx.punch; wrapped.punch = sfx.punch = function (pos) { try { if (pos) onPunch(pos); } catch (e) { console.error(e); } return orig.apply(this, arguments); };
  }
  if (G.explode && G.explode !== wrapped.explode) {
    const orig = G.explode; wrapped.explode = G.explode = function (pos) { try { alarm(pos, 90, 'boom', S); } catch (e) { console.error(e); } return orig.apply(this, arguments); };
  }
}

// ---- Sleep / wake scheduling ---------------------------------------------------------------
function schedule() {
  const pp = G.playerPos(), q = Q();
  const wakeR = [55, 70, 85, 100][q], sleepR = wakeR + 25, cap = [5, 8, 12, 16][q];
  const cand = [];
  for (const s of S) {
    const d = Math.sqrt(s.dist2(pp));
    if (s.awake && (d > sleepR)) s.sleep();
    else if (d < wakeR || s.awake) cand.push({ s, d: d - (s.priority || 0) });
  }
  cand.sort((a, b) => a.d - b.d);
  cand.forEach(({ s }, i) => { if (i < cap) { if (!s.awake) s.wake(); } else if (s.awake) s.sleep(); });
}

let interactLabel = null;
const life = {
  scenarios: S, birds: null,
  /** Panic wave from a point: kind 'shot' | 'boom' | 'riot' | ... */
  alarm: (pos, r = 50, kind = 'riot') => alarm(pos, r, kind, S),
  /** Add a mission hint to the chai-shop gossip pool. */
  addGossip,
  /** Ambient ped density multiplier and zone-specific kind (used by actors.js). */
  pedDensity, pedKind, shopsOpen,
  /** The chai stall nearest a point (for missions: { x, z, name, seats }). */
  chaiNear(x, z) { let b = null, bd = 1e9; for (const s of S) if (s.type === 'chai') { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; b = s; } } return b; },
  /** Is the player sitting at a chai stall? */
  sitting: () => S.some((s) => s.sit),
  fightRing: ringInfo,
  say: (who, text, dur) => bubbles.say(who, text, dur),
};

register({
  name: 'life',
  order: 60,
  init() {
    G.life = life;
    life.birds = new Birds([60, 110, 160, 220][Q()]);
    G.pedDensity = pedDensity; G.pedKind = pedKind;
    const gs = (Object.entries(Missions).find(([k]) => k === 'GOSSIP') || [])[1]; // used when the story area exports one
    if (gs) setExternalGossip(gs);
    populate();
  },
  onStart() {
    // clearWorld() removed every ped: put the scenarios to sleep, schedule() wakes them
    for (const s of S) if (s.awake) s.sleep();
    resetCrowd(); bubbles.clear(); schedT = 0;
  },
  update(dt) {
    if (!G.started) return;
    hook();
    schedT -= dt;
    if (schedT <= 0) { schedT = 0.5; schedule(); }
    const pp = G.playerPos();
    for (const s of S) {
      if (!s.awake) continue;
      const near = s.dist2(pp) < 45 * 45;
      s.acc += dt;
      if (near || s.acc > 0.2) { try { s.tick(s.acc); } catch (e) { console.error('[life]', s.type, e); } s.acc = 0; }
      s.poseAll(dt);
    }
    // the player sitting at a chai stall
    for (const s of S) if (s.sit) s.playerFrame(dt);
    updateWave(dt); updateRing(dt, S);
    life.birds.update(dt);
    bubbles.update(dt);
    // E interactions
    interactLabel = null;
    if (!G.cutscene && !G.player.dead && !G.menuOpen) {
      let best = null;
      for (const s of S) {
        if (!s.awake && !s.sit) continue;
        if (s.dist2(pp) > 30 * 30 && !s.sit) continue;
        const it = s.interact(pp); if (it) { best = it; if (s.sit) break; }
      }
      if (best) { interactLabel = best.label; G.ui.prompt(best.label); if (G.pressed.KeyE) best.act(); }
    }
  },
  async test() {
    // A nukkad chai stall with a walla and four customers, plus a gali cricket match, at 10 am.
    G.time = 10 * 60; G.rain = false;
    const ld = document.getElementById('loading'); if (ld) ld.style.display = 'none'; // hideTitle() leaves it up
    const chai = S.find((s) => s.type === 'chai');
    chai.o.instant = 4;
    chai.wake();
    // cricket a few metres down the street from the stall, in view of the camera
    const fr = chai.fr, r = fr.r;
    const cr = new Cricket(chai.x + r.x * 12, chai.z + r.z * 12, { frame: fr });
    cr.priority = 20; S.push(cr); cr.wake();
    for (const s of S) if (s !== chai && s !== cr && s.awake) s.sleep();
    // player out in the street looking back at the stall, the cricket to the right
    const p = G.player, w = chai.toW(2, 9.5), look = chai.toW(7.5, 0.5);
    p.pos.set(w.x, 0, w.z);
    p.heading = Math.atan2(look.x - w.x, look.z - w.z);
    G.cam.yaw = p.heading; G.cam.pitch = -0.22; G.cam.idle = 0;
    schedT = 2; // keep the chosen scenarios awake for the shot
  },
});
