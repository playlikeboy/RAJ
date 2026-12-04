// index.html?test=render[&tod=noon|dusk|rain|night][&q=0..3]
// One street view on the sea front at four times and weathers. ] / [ cycle them.
import { R } from './shared.js';
import { PLACES } from '../map/nav.js';

export const LOOKS = {
  noon: { time: 12 * 60 + 40, rain: 0, haze: 0.35 },
  dusk: { time: 17 * 60 + 52, rain: 0, haze: 0.45 },
  rain: { time: 15 * 60 + 30, rain: 1, haze: 0.8 },
  night: { time: 22 * 60 + 30, rain: 0, haze: 0.3 },
};
const ORDER = Object.keys(LOOKS);

function apply(G, name, setWeather) {
  const l = LOOKS[name] || LOOKS.dusk;
  R.lockTime = l.time; G.time = l.time;
  G.rain = l.rain > 0;
  setWeather({ haze: l.haze, rain: l.rain });
  // no ramps in the test view: jump straight to the look
  R.rain = l.rain; R.wet = l.rain > 0 ? 1 : 0; R.haze = l.haze;
  if (G.ui && G.ui.toast) G.ui.toast(`render test: ${name}`);
}

export async function runTest({ G }, { setQuality, setWeather, setDOF }) {
  const dofp = G.params.get('dof'); // e.g. dof=4.5,4 -> focus 4.5 m, aperture 4
  if (dofp) { const [f, a] = dofp.split(',').map(Number); setDOF({ focus: f, aperture: a || 3 }); }
  const ld = document.getElementById('loading'); if (ld) ld.style.display = 'none'; // main.js leaves it up on ?test=
  const q = G.params.get('q');
  setQuality(q === null ? 2 : +q);
  let cur = G.params.get('tod') || 'dusk';
  apply(G, cur, setWeather);
  // the sea-front road, looking west along the quay with the water on the left
  const dock = PLACES.kidderpore_dock;
  G.player.pos.set(dock.x, 0, dock.z - 8);
  G.player.heading = -Math.PI / 2;
  G.cam.yaw = -Math.PI / 2 + 0.3; G.cam.pitch = 0.04; G.cam.idle = 0;
  G.noCrime = true;
  if (G.params.has('rdebug')) setInterval(() => console.info('[render]', JSON.stringify({
    q: R.quality, el: +(R.sunEl * 57.3).toFixed(1), day: +R.day.toFixed(2), exp: +R.exposure.toFixed(2), env: +R.envIntensity.toFixed(3),
    sunI: +R.sunIntensity.toFixed(2), sun: R.sunColor.toArray().map((v) => +v.toFixed(2)), fog: R.fogColor.toArray().map((v) => +v.toFixed(3)),
    dens: +G.scene.fog.density.toFixed(4), rain: +R.rain.toFixed(2), wet: +R.wet.toFixed(2), haze: +R.haze.toFixed(2), mist: +R.mist.toFixed(2),
    cam: G.camera.position.toArray().map((v) => +v.toFixed(1)), mirror: R.mirror && R.mirror.active,
  })), 3000);
  addEventListener('keydown', (e) => {
    if (e.code !== 'BracketRight' && e.code !== 'BracketLeft') return;
    const i = ORDER.indexOf(cur), n = ORDER.length;
    cur = ORDER[(i + (e.code === 'BracketRight' ? 1 : n - 1)) % n];
    apply(G, cur, setWeather);
  });
}
