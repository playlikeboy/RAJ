// Smoke test for src/missions/ch4-7.js: runs every mission's run(A) against a mock engine
// that resolves every call at once, to catch runtime errors (typos, missing places, bad
// helpers). Runs twice: once with the new engine calls (kidnap, stealth, ...) and once
// without them, so the fallbacks run too. Both endings run.
// Usage: node tools/mock-ch4-7.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const navSrc = readFileSync(join(root, 'src/map/nav.js'), 'utf8');
const placeKeys = [...navSrc.slice(navSrc.indexOf('export const PLACES')).matchAll(/(\w+):/g)].map((m) => m[1]).filter((n) => n !== 'x' && n !== 'z');

const stubs = {
  state: 'export const G = globalThis.__G;',
  nav: `let k = 0;
export const PLACES = Object.fromEntries(${JSON.stringify(placeKeys)}.map((n) => [n, { x: (k++ * 37) % 800 - 400, z: (k * 53) % 800 - 400 }]));
export const navStep = (x, z, tx, tz) => { const d = Math.hypot(tx - x, tz - z); if (d < 30) return { x: tx, z: tz }; return { x: x + (tx - x) * 30 / d, z: z + (tz - z) * 30 / d }; };
export const trafficSpawn = (cx, cz) => Math.random() < 0.3 ? null : { x: cx + 5, z: cz + 5, heading: 1 };`,
};
const res = await build({
  entryPoints: [join(root, 'src/missions/ch4-7.js')], bundle: true, write: false, format: 'esm', platform: 'node',
  plugins: [{ name: 'stub', setup(b) {
    b.onResolve({ filter: /state\.js$/ }, () => ({ path: 'state', namespace: 'stub' }));
    b.onResolve({ filter: /map\/nav\.js$/ }, () => ({ path: 'nav', namespace: 'stub' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: stubs[a.path], loader: 'js' }));
  } }],
});

const noop = () => {};
const anyFn = new Proxy({}, { get: () => noop });
const pos = () => ({ x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } });
globalThis.__G = {
  player: { pos: pos(), vehicle: null, dead: false, speed: 0 }, playerPos: () => globalThis.__G.player.pos, playerSpeed: () => 0,
  wanted: 0, clock: 0, dt: 0.016, money: 0, save: {}, ui: anyFn, sfx: anyFn, addMarker: () => ({ remove: noop }), exitVehicle: noop,
};
const { CH4_7, STORY_PLACES_B } = await (async () => { const f = join(mkdtempSync(join(tmpdir(), 'ch47-')), 'ch4-7.mjs'); writeFileSync(f, res.outputFiles[0].text); return import(pathToFileURL(f).href); })();

const ent = (kind) => ({ kind, pos: pos(), dead: false, hp: 100, mode: 'stand', arrived: false, ri: 0, route: [], model: { visible: true },
  setRoute(r) { this.route = r; }, dismount: noop, remove: noop, flee: noop, occupants: 2 });
const VEH = new Set(['sedan', 'roadster', 'lorry', 'armylorry', 'police', 'van', 'limo', 'tonga']);
const PED = new Set(['civ_m', 'civ_f', 'worker', 'sahib', 'memsahib', 'police', 'soldier', 'thug', 'guard', 'imran', 'bala', 'seth', 'meera', 'pike', 'munim']);
function mockA(newApi, pick) {
  const calls = new Set();
  const until = async (pred) => { pred(); };
  const A = {
    until, wait: async () => {}, talk: async (l) => { if (!Array.isArray(l) || !l.every((x) => x.length === 2)) throw new Error('bad talk lines'); }, chat: noop,
    card: async (t, x) => { if (typeof t !== 'string' || typeof x !== 'string') throw new Error('bad card'); },
    obj: noop, tip: noop, blip: (t) => ({ t }), unblip: noop, goto: async (p) => { if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) throw new Error('goto NaN'); },
    race: async (pts) => { for (const p of pts) if (!Number.isFinite(p.x)) throw new Error('race NaN'); },
    ped: (k, x, z) => { if (!PED.has(k)) throw new Error('no kind ' + k); if (!Number.isFinite(x) || !Number.isFinite(z)) throw new Error('ped NaN'); return ent(k); },
    veh: (t, x, z, h) => { if (!VEH.has(t)) throw new Error('no type ' + t); if (![x, z, h].every(Number.isFinite)) throw new Error('veh NaN ' + t); return ent(t); },
    dead: async () => {}, enter: async () => {}, timer: noop, stopTimer: noop, failIf: (p) => { p(); return {}; }, unwatch: noop,
    setTime: noop, rain: noop, give: noop, heat: noop, collect: async () => {}, target: (x, z) => ({ ...ent('target'), dead: true, x, z }),
  };
  if (newApi) Object.assign(A, {
    kidnap: async () => {}, escort: async () => {}, follow: async () => {}, stealth: ({ guards, onSpotted }) => { onSpotted(); return { stop: noop }; },
    cutscene: async (s) => { if (!Array.isArray(s)) throw new Error('bad shots'); }, checkpoint: noop, choice: async () => pick,
  });
  return new Proxy(A, { get(t, k) { if (typeof k === 'string') calls.add(k); return t[k]; } });
}

let fail = 0;
for (const p of Object.values(STORY_PLACES_B)) if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) { console.error('bad STORY place'); fail++; }
for (const newApi of [true, false]) for (const m of CH4_7) for (const pick of m.id === 36 ? [0, 1] : [0]) {
  const G = globalThis.__G; G.save = {}; G.player.pos = pos();
  // Fallback choice resolves when the player stands on an option: put them there.
  if (!newApi && m.id === 36) { const want = pick; G.addMarker = (o) => { if (G.__mk++ === want) { G.player.pos.x = o.x; G.player.pos.z = o.z; } return { remove: noop }; }; G.__mk = 0; }
  try {
    if (!m.at || !Number.isFinite(m.at.x)) throw new Error('bad giver ' + m.giver);
    if (!m.type.length || !m.title || !m.sub) throw new Error('missing fields');
    await m.run(mockA(newApi, pick));
    if (m.id === 36 && G.save.ending !== (pick ? 'gold' : 'mill')) throw new Error('ending ' + G.save.ending);
    console.log(`ok   ${newApi ? 'new' : 'old'} ${m.id} ${m.title}${m.id === 36 ? ' -> ' + G.save.ending : ''}`);
  } catch (e) { fail++; console.error(`FAIL ${newApi ? 'new' : 'old'} ${m.id} ${m.title}: ${e.stack}`); }
}
console.log(fail ? `${fail} failures` : `all ${CH4_7.length} missions ran`);
process.exit(fail ? 1 : 0);
