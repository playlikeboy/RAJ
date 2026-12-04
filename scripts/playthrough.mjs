// Automated playthrough of every mission script (story agents' test).
// Usage: node scripts/playthrough.mjs [repoDir] [first] [last]
// Needs playwright-core (run with NODE_PATH=~/sop/games/raj-assets-src/tools/node_modules).
// Starts a new game, then for each mission calls RAJ.startMission(i) and repeatedly
// calls the engine's cheat() (which forces whatever the script is waiting on: teleports,
// kills, dialogue skips, choices). The player cannot die or be arrested here. Reports
// pass / fail per mission and any console errors.
import { chromium } from 'playwright-core';
import http from 'http'; import fs from 'fs'; import path from 'path';
const [ROOT = process.cwd(), FIRST = '0', LAST = '999'] = process.argv.slice(2);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.bin': 'application/octet-stream' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, u === '/' ? 'index.html' : u); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const exe = process.env.CHROME || `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`;
const b = await chromium.launch({ timeout: 400000, executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
let errs = [];
pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
await pg.goto(`http://localhost:${srv.address().port}/index.html`, { waitUntil: 'domcontentloaded', timeout: 180000 });
await pg.waitForFunction(() => window.RAJ && document.getElementById('title') && getComputedStyle(document.getElementById('title')).display !== 'none', null, { timeout: 240000 });
await pg.evaluate(() => {
  localStorage.clear();
  document.getElementById('new').click();
  G.playerDown = () => {}; // the bot never dies or gets arrested
  window.__bot = setInterval(() => {
    const p = G.player; p.god = 99; p.hp = p.maxHp;
    const M = RAJ.M.M;
    if (!M.def) return;
    RAJ.M.cheat();
  }, 350);
});
// a click on NEW GAME can land before the game is ready: retry until it has started
await pg.waitForFunction(() => G.ready && G.started && G.player, null, { timeout: 240000, polling: 1000 }).catch(async (e) => { console.log("START STATE", await pg.evaluate(() => JSON.stringify({ ready: G.ready, started: G.started, player: !!G.player, paused: G.paused }))); console.log(errs.slice(0, 8).join("\n")); throw e; });
const n = await pg.evaluate(() => RAJ.M.MISSIONS.length);
const results = [];
for (let i = +FIRST; i < Math.min(n, +LAST + 1); i++) {
  errs = [];
  const id = await pg.evaluate((i) => { const L = RAJ.M.M.log.length; window.__L = L; RAJ.startMission(i); return RAJ.M.MISSIONS[i].id; }, i);
  const t0 = Date.now();
  let res = null;
  while (Date.now() - t0 < 150000) {
    await pg.waitForTimeout(500);
    res = await pg.evaluate((id) => RAJ.M.M.log.slice(window.__L).find((l) => l.id === id && l.reason !== 'Left.') || null, id);
    if (res) break;
  }
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  const state = res ? null : await pg.evaluate(() => ({ obj: document.getElementById('obj').textContent, waiters: RAJ.M.M.waiters.length }));
  results.push({ i, id, ok: !!(res && res.ok), reason: res ? res.reason : `timeout ${JSON.stringify(state)}`, secs, errors: errs.slice(0, 5) });
  console.log(`${i + 1}. ${id}: ${res && res.ok ? 'PASS' : 'FAIL ' + (res ? res.reason : 'timeout ' + JSON.stringify(state))} (${secs}s)${errs.length ? '\n   errors: ' + errs.slice(0, 5).join('\n   ') : ''}`);
}
console.log(`\n${results.filter((r) => r.ok && !r.errors.length).length}/${results.length} passed with no errors`);
await b.close(); srv.close();
