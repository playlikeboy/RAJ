// Feature area: city. Owner: the city agent (docs/PLAN.md section 8).
// The city is built by buildWorld() in src/world.js (sync, right after loading); this system
// loads its textures and fonts and provides the test scene.
//   index.html?test=city             a Burrabazar gali at eye height
//   index.html?test=city&view=river  the Hooghly, the pontoon bridge and the Howrah Bridge works
//   index.html?test=city&view=square Dalhousie Square: Writers' Building, Lal Dighi, the GPO dome
//   index.html?test=city&view=maidan Victoria Memorial and the Maidan from the air
//   index.html?test=city&view=chai&n=3  nukkad chai stall number n (1-20)
//   &t=19 sets the hour (lamps and lit windows after dusk)
import { register } from '../core/systems.js';
import { preloadCity } from './mats.js';
import { navGraph, PLACES, mergePlaces } from '../map/nav.js';
import { cityState, lampPositions } from './build.js';
import { WATER_Y } from '../map/layout.js';
import { warmCity, isWater, waterAt, colH, groundY, blocked } from '../world.js';
import { roadPoint, pavementPoint } from '../map/nav.js';
import { plan } from './plan.js';
import { storySites } from './story.js';

let view = null;

function galiView() {
  // a long gali in Burrabazar near the chowk, seen from one end at eye height
  const c = PLACES.burrabazar_chowk;
  let best = null, bs = Infinity;
  for (const e of navGraph().edges) {
    if (e.kind !== 'gali' || e.len < 30) continue;
    const mx = (e.a.x + e.b.x) / 2, mz = (e.a.z + e.b.z) / 2, d = Math.hypot(mx - c.x, mz - c.z);
    if (d < 70) continue; // away from the open chowk, deep in the lanes
    const sc = d - e.len * 1.5;
    if (sc < bs) { bs = sc; best = e; }
  }
  if (!best) return { from: [c.x, 1.7, c.z + 20], to: [c.x, 1.5, c.z] };
  const { a, b } = best, ux = (b.x - a.x) / best.len, uz = (b.z - a.z) / best.len;
  return { from: [a.x + ux * 2, 1.7, a.z + uz * 2], to: [b.x, 2.6, b.z] };
}

function chaiView(n) {
  const c = PLACES[n > 1 ? `nukkad_chai_${n}` : 'nukkad_chai'], s = c.stall, dx = c.x - s.x, dz = c.z - s.z, d = Math.hypot(dx, dz) || 1;
  return { from: [s.x + (dx / d) * 5 + (dz / d) * 1.5, 1.9, s.z + (dz / d) * 5 - (dx / d) * 1.5], to: [s.x, 1.1, s.z] };
}

/** Camera `d` m beyond place a (on the side away from place b), `h` m up, looking at place b. */
function placeView(a, d, h, b) {
  const p = PLACES[a], q = PLACES[b] || p, dx = p.x - q.x, dz = p.z - q.z, l = Math.hypot(dx, dz) || 1;
  return { from: [p.x + (dx / l) * d, h, p.z + (dz / l) * d], to: [q.x, 3, q.z] };
}

register({
  name: 'city',
  order: 10, // after render (-100) and nature (5); before life and interiors, which read PLACES
  preload(assets) { preloadCity(assets); },
  init(ctx) {
    const { G } = ctx;
    // story spots on this map (river waypoints, the market roof, the steamer...), then the
    // village and Sundarbans spots, which are the nature agent's
    storySites(cityState.root);
    if (G.nature && G.nature.NATURE_PLACES) mergePlaces(G.nature.NATURE_PLACES);
    G.city = { PLACES, navGraph, isWater, waterAt, colH, groundY, blocked, roadPoint, pavementPoint, plan };
    if (G.render) {
      // gas lamps for the night light pool, and real water on the river, canals and docks
      G.render.addLamps(lampPositions());
      const w = cityState.water;
      if (w && G.render.createWater) {
        const rw = G.render.createWater(w.geometry, { level: WATER_Y, color: '#4b4a36', mist: false, foamWidth: 1 }); // no 'shore' attribute, so no bank foam
        rw.name = 'city:river'; w.parent.add(rw); w.visible = false;
      }
    }
  },
  lateUpdate() {
    if (!view) return;
    const cam = view.G.camera;
    cam.position.set(...view.from); cam.lookAt(...view.to);
  },
  async test(ctx) {
    const { G } = ctx, which = G.params.get('view') || 'gali';
    const V = {
      gali: galiView(),
      river: { from: [-468, 62, -455], to: [-660, 18, -630] },
      square: { from: [-300, 22, -150], to: [-390, 8, -265] },
      maidan: { from: [-200, 95, 330], to: [-368, 10, 560] },
      chai: chaiView(+G.params.get('n') || 1),
      roof: placeView('cloth_market_stair', 9, 7, 'cloth_market_roof'),
      steamer: placeView('steamer_berth', 14, 9, 'steamer_deck'),
    }[which] || galiView();
    view = { ...V, G };
    const ld = document.getElementById('loading'); if (ld) ld.style.display = 'none';
    G.time = (+G.params.get('t') || 10) * 60;
    G.player.pos.set(V.from[0], 0, V.from[2]); G.player.model.visible = false;
    warmCity(V.from[0], V.from[2], 320);
  },
});
