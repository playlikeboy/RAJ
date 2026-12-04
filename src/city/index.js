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
import { navGraph, PLACES } from '../map/nav.js';
import { warmCity } from '../world.js';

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

register({
  name: 'city',
  preload(assets) { preloadCity(assets); },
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
    }[which] || galiView();
    view = { ...V, G };
    const ld = document.getElementById('loading'); if (ld) ld.style.display = 'none';
    G.time = (+G.params.get('t') || 10) * 60;
    G.player.pos.set(V.from[0], 0, V.from[2]); G.player.model.visible = false;
    warmCity(V.from[0], V.from[2], 320);
  },
});
