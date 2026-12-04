// Zone ambience: looped beds whose levels crossfade with the zone under the player
// (sampled over a 120 m neighbourhood so borders blend), the hour and the rain, plus
// one-shot "sweeteners" placed around the listener (crows, vendors, temple bells,
// ship horns, thunder...).
import { G } from '../state.js';
import { zoneAt, RIVER } from '../map/layout.js';
import { A, play, has } from './engine.js';

// Day mix per zone: crowd, traffic, river, birds, jungle, night (insects), wind.
const LAYERS = ['amb_crowd', 'amb_traffic', 'amb_river', 'amb_birds', 'amb_jungle', 'amb_night', 'amb_wind']; // amb_wind: optional, silent until a bed ships
const MIX = {
  burrabazar: [1, 0.55, 0, 0.1, 0, 0.2, 0], college_st: [0.7, 0.6, 0, 0.15, 0, 0.2, 0], sealdah: [0.85, 0.6, 0, 0.1, 0, 0.2, 0],
  tiretta: [0.75, 0.4, 0, 0.1, 0, 0.2, 0], dalhousie: [0.5, 0.8, 0, 0.15, 0, 0.2, 0], chowringhee: [0.55, 0.9, 0, 0.2, 0, 0.2, 0],
  park_st: [0.45, 0.6, 0, 0.25, 0, 0.3, 0], howrah: [0.9, 0.4, 0.2, 0.1, 0, 0.2, 0.1], kumartuli: [0.55, 0.2, 0.3, 0.3, 0, 0.3, 0],
  kalighat: [0.8, 0.35, 0.15, 0.3, 0, 0.3, 0], kidderpore: [0.35, 0.5, 0.5, 0.1, 0, 0.3, 0.3], river: [0, 0.05, 1, 0.15, 0, 0.3, 0.5],
  maidan: [0.15, 0.3, 0, 0.8, 0, 0.6, 0.35], village: [0.08, 0, 0, 0.9, 0.2, 0.9, 0.25], sundarbans: [0, 0, 0.35, 0.3, 1, 1, 0.2],
  outskirts: [0.05, 0.05, 0, 0.6, 0.1, 0.8, 0.4],
};
// Sweeteners per zone: [key, events per minute, min m, max m]
const SWEET = {
  city: [['crow', 3, 15, 60], ['dog', 0.8, 25, 90], ['horn', 2.5, 25, 110], ['bike_bell', 2.5, 10, 50], ['vendor', 3, 8, 40], ['shout', 0.6, 20, 70]],
  bazaar: [['vendor', 7, 6, 35], ['bike_bell', 3, 8, 40], ['crow', 2, 15, 60], ['shout', 1, 15, 50], ['cow', 0.4, 15, 50]],
  river: [['ship_horn', 0.8, 150, 500], ['crow', 1.5, 20, 80], ['steam_whistle', 0.3, 300, 900]],
  temple: [['temple_bell', 6, 15, 60], ['vendor', 3, 6, 30], ['crow', 2, 15, 60], ['bike_bell', 1.5, 10, 40]],
  village: [['crow', 2, 20, 80], ['cow', 1.2, 20, 90], ['dog', 1, 30, 120]],
  jungle: [['crow', 0.5, 30, 100]],
  park: [['crow', 3, 15, 80], ['horn', 0.8, 60, 160]],
};
const SWEET_OF = { burrabazar: 'bazaar', sealdah: 'bazaar', howrah: 'bazaar', tiretta: 'bazaar', college_st: 'city', dalhousie: 'city', chowringhee: 'city', park_st: 'city', kumartuli: 'city', kidderpore: 'river', river: 'river', kalighat: 'temple', village: 'village', sundarbans: 'jungle', maidan: 'park', outskirts: 'village' };

const S = { beds: {}, lv: new Float32Array(LAYERS.length), rainLv: 0, zone: 'outskirts', t: 0, thunderT: 8, jazz: null, sampleT: 0, forced: null };
export const ambState = S;

/** Distance from (x, z) to the Hooghly's bank (negative = on the water). */
export function riverDist(x, z) {
  let best = Infinity;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, az, aw] = RIVER[i], [bx, bz, bw] = RIVER[i + 1];
    const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - (ax + dx * t), z - (az + dz * t)) - (aw + (bw - aw) * t);
    if (d < best) best = d;
  }
  return best;
}
/** 0 at noon, 1 deep night (from G.night if the sky sets it, else G.time minutes). */
export function nightAmt() {
  if (typeof G.night === 'number' && G.started) return Math.max(0, Math.min(1, G.night));
  const h = ((G.time || 480) / 60) % 24;
  return h < 5 || h > 20 ? 1 : h < 6.5 ? 1 - (h - 5) / 1.5 : h > 18.5 ? (h - 18.5) / 1.5 : 0;
}
const hour = () => ((G.time || 480) / 60) % 24;

function bed(key) {
  if (S.beds[key] || !has(key)) return S.beds[key];
  const v = play(key, { loop: true, vol: 0.0001 });
  if (v) S.beds[key] = v;
  return v;
}
/** Force a zone for tests ('burrabazar', 'river', ...) or null to follow the player. */
export function forceZone(z) { S.forced = z; }

function focus() { return G.started && G.player ? G.player.pos : (G.camera ? G.camera.position : { x: 0, z: 0 }); }

export function updateAmbience(dt) {
  if (!A.ctx || !A.meta || A.ctx.state !== 'running') return;
  S.t += dt;
  const p = focus(), night = nightAmt(), rain = G.rain ? 1 : 0;
  // target mix, averaged over the neighbourhood every 0.25 s
  S.sampleT -= dt;
  if (S.sampleT <= 0) {
    S.sampleT = 0.25;
    const tgt = new Float32Array(LAYERS.length);
    const pts = S.forced ? [[0, 0]] : [[0, 0], [60, 0], [-60, 0], [0, 60], [0, -60]];
    for (const [ox, oz] of pts) {
      const z = S.forced || zoneAt(p.x + ox, p.z + oz), m = MIX[z] || MIX.outskirts;
      for (let i = 0; i < m.length; i++) tgt[i] += m[i] / pts.length;
    }
    S.zone = S.forced || zoneAt(p.x, p.z);
    if (!S.forced) { const rd = riverDist(p.x, p.z); tgt[2] = Math.max(tgt[2], Math.max(0, Math.min(1, 1 - rd / 140))); }
    // the hour: crowds and traffic thin out at night, birds sleep, insects take over
    tgt[0] *= 1 - 0.65 * night; tgt[1] *= 1 - 0.6 * night; tgt[3] *= 1 - 0.9 * night;
    tgt[4] *= 1 - 0.3 * night; tgt[5] *= 0.15 + 0.85 * night;
    // rain: people shelter, birds stop, the rain bed dominates
    if (rain) { tgt[0] *= 0.55; tgt[3] *= 0.15; tgt[5] *= 0.4; tgt[6] = Math.max(tgt[6], 0.5); }
    S.tgt = tgt;
  }
  if (!S.tgt) return;
  for (let i = 0; i < LAYERS.length; i++) {
    const want = S.tgt[i];
    S.lv[i] += (want - S.lv[i]) * Math.min(1, dt * 0.6);
    const b = S.lv[i] > 0.01 ? bed(LAYERS[i]) : S.beds[LAYERS[i]];
    if (b) b.set({ vol: S.lv[i] * (b.o.vol || 1), tau: 0.3 });
  }
  S.rainLv += (rain - S.rainLv) * Math.min(1, dt * 0.5);
  const rb = S.rainLv > 0.01 ? bed('amb_rain') : S.beds.amb_rain;
  if (rb) rb.set({ vol: S.rainLv * 0.7, tau: 0.3 });
  // interiors muffle everything outside
  const inside = G.player && (G.player.indoor || G.indoor);
  A.ambLP.frequency.setTargetAtTime(inside ? 700 : 20000, A.ctx.currentTime, 0.2);

  sweeteners(dt, p, night, rain);
  jazz(p, night);
}

function around(p, r0, r1) {
  const a = Math.random() * Math.PI * 2, r = r0 + Math.random() * (r1 - r0);
  return { x: p.x + Math.cos(a) * r, y: 1.5 + Math.random() * 6, z: p.z + Math.sin(a) * r };
}
function sweeteners(dt, p, night, rain) {
  if (G.cutscene && G.cutsceneQuiet) return;
  const set = SWEET[SWEET_OF[S.zone] || 'city'] || [];
  const quiet = 1 - 0.7 * night;
  for (const [key, perMin, r0, r1] of set) {
    let rate = perMin / 60;
    if (key !== 'dog' && key !== 'ship_horn' && key !== 'steam_whistle') rate *= quiet;
    if (key === 'crow' && rain) rate *= 0.2;
    if (Math.random() < rate * dt) {
      const pos = around(p, r0, r1);
      if (key === 'temple_bell') { const n = 2 + Math.floor(Math.random() * 5); for (let i = 0; i < n; i++) play(key, { pos, delay: i * (0.35 + Math.random() * 0.25), vol: 0.5 + Math.random() * 0.3 }); }
      else play(key, { pos });
    }
  }
  // Kalighat at dusk: conch and dhaak for the evening aarti
  const h = hour();
  if (S.zone === 'kalighat' && h > 18 && h < 19.5 && Math.random() < dt / 25) play(Math.random() < 0.5 ? 'conch' : 'dhaak', { pos: around(p, 30, 80) });
  // Sundarbans at night: a very rare, very far roar
  if (S.zone === 'sundarbans' && night > 0.5 && Math.random() < dt / 240) play('tiger', { pos: around(p, 200, 400) });
  // thunder in the rain, sometimes with lightning for the render area to pick up
  if (rain) {
    S.thunderT -= dt;
    if (S.thunderT <= 0) {
      S.thunderT = 12 + Math.random() * 30;
      const far = Math.random();
      play('thunder', { delay: 0.3 + far * 3, vol: 0.5 + 0.5 * (1 - far), lp: 1500 + (1 - far) * 8000 });
      if (G.fx && G.fx.lightning) G.fx.lightning(1 - far);
    }
  }
}

/** Park Street at night: swing drifting out of a club, positioned at the street. */
function jazz(p, night) {
  const want = S.zone === 'park_st' && night > 0.4 && !S.forced;
  const lv = want ? 0.5 * Math.min(1, (night - 0.4) * 3) : 0;
  if (!S.jazz && lv > 0 && has('amb_jazz')) S.jazz = play('amb_jazz', { loop: true, vol: 0.0001 });
  if (S.jazz) S.jazz.set({ vol: lv, tau: 1 });
}
