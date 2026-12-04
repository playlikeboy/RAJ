// ?test=audio: shows the bank, checks that every file decodes (headless browsers mute
// output, so decoding is the unit check), and plays a demo sequence once sound is allowed:
// footsteps by surface, gunshots near and far, a car passing, ambience crossfades, radio.
import { G } from '../state.js';
import { A, ROOT, loadMeta, play, resume } from './engine.js';
import { SOUNDS, MUSIC, STATIONS } from './bank.js';
import { forceZone } from './ambience.js';
import { extraVehicles } from './vehicles.js';
import { radioNext, sting } from './music.js';
import { footstep } from '../audio.js';

const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

/** Decode every shipped file in an OfflineAudioContext. Resolves { ok, fail: [..], files, seconds }. */
export async function decodeAll(onEach) {
  const meta = await loadMeta();
  const files = [...new Set(Object.values(meta.sounds).flatMap((s) => s.files))]
    .concat(Object.keys(MUSIC).map((m) => `music/${m}.ogg`), STATIONS.map((s) => `music/${s.file}.ogg`));
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const oc = new OAC(1, 44100, 44100);
  let ok = 0, seconds = 0; const fail = [], info = {};
  await Promise.all(files.map(async (f) => {
    try {
      const ab = await (await fetch(ROOT + f)).arrayBuffer();
      const b = await new Promise((res, rej) => oc.decodeAudioData(ab, res, rej));
      if (!b || !b.duration) throw new Error('empty');
      ok++; seconds += b.duration; info[f] = b.duration;
    } catch (e) { fail.push(f); console.error('[audio test] decode failed', f, e && e.message); }
    onEach && onEach(ok, fail.length, files.length);
  }));
  return { ok, fail, files: files.length, seconds, info };
}

function panel() {
  const d = document.createElement('div');
  d.id = 'audiotest';
  d.style.cssText = 'position:fixed;inset:16px 16px 16px auto;width:560px;overflow:auto;background:rgba(18,14,10,.9);color:#efe6d2;font:12px/1.35 ui-monospace,monospace;padding:14px 16px;border:1px solid #6b5a3a;border-radius:6px;z-index:9999';
  document.body.appendChild(d);
  return d;
}

export async function runTest({ G: g }) {
  const P = panel();
  P.innerHTML = '<div style="font:600 18px Georgia,serif;color:#f0c674">RAJ audio test</div><div id="at-status">loading bank…</div><div id="at-now" style="color:#9be08a;margin:4px 0">click anywhere to hear the demo</div><div id="at-bank"></div>';
  const $ = (id) => P.querySelector('#' + id);
  // stand the player in Burrabazar-ish space with the camera behind
  if (g.player) { g.player.pos.set(-300, 0, -500); g.player.vehicle = null; }
  g.cam.yaw = 0; g.time = 10 * 60;
  const meta = await loadMeta();
  const res = await decodeAll((ok, bad, n) => { $('at-status').textContent = `decoding ${ok + bad}/${n}…`; });
  const total = Object.values(meta.sounds).reduce((a, s) => a + s.files.length, 0);
  $('at-status').innerHTML = `<b>${res.ok}/${res.files}</b> files decode (${res.fail.length} failed) · ${total} SFX variants in ${Object.keys(meta.sounds).length} keys · ${Object.keys(MUSIC).length} score cues · ${STATIONS.length} radio stations · ${(meta.bytes / 1048576).toFixed(2)} MB on disk · ${res.seconds.toFixed(0)} s of audio · context ${A.ctx ? A.ctx.state : 'none'}`;
  window.__audioTest = { ok: res.ok, fail: res.fail, files: res.files, keys: Object.keys(meta.sounds).length };
  console.log('[audio test]', JSON.stringify(window.__audioTest));
  // the bank table
  const rows = Object.entries(meta.sounds).map(([k, s]) => {
    const c = SOUNDS[k] || {}, dur = s.files.map((f) => res.info[f] || 0);
    const okAll = s.files.every((f) => res.info[f]);
    return `<tr data-k="${k}" style="cursor:pointer"><td style="color:${okAll ? '#9be08a' : '#e06c5a'}">${okAll ? '●' : '✗'}</td><td>${k}</td><td>${s.files.length}</td><td>${Math.min(...dur).toFixed(2)}–${Math.max(...dur).toFixed(2)} s</td><td>${c.bus || 'sfx'}</td><td>${c.prio ?? 2}</td><td>${s.lic}</td></tr>`;
  }).join('');
  const mus = Object.keys(MUSIC).map((m) => `music/${m}.ogg`).concat(STATIONS.map((s) => `music/${s.file}.ogg`))
    .map((f) => `<tr><td style="color:${res.info[f] ? '#9be08a' : '#e06c5a'}">${res.info[f] ? '●' : '✗'}</td><td>${f.slice(6)}</td><td></td><td>${(res.info[f] || 0).toFixed(1)} s</td><td>music</td><td></td><td>CC0</td></tr>`).join('');
  $('at-bank').innerHTML = `<table style="width:100%;border-collapse:collapse;margin-top:8px"><tr style="color:#c9a86a;text-align:left"><th></th><th>key</th><th>var</th><th>length</th><th>bus</th><th>prio</th><th>lic</th></tr>${rows}${mus}</table>`;
  P.addEventListener('click', (e) => { const tr = e.target.closest('tr[data-k]'); if (tr) { resume(); const p = g.player.pos; play(tr.dataset.k, { pos: { x: p.x + 6, y: 1.5, z: p.z - 4 }, cool: 0 }); } });
  // the demo starts on the first gesture (or at once when the context is already running)
  const start = async () => {
    removeEventListener('pointerdown', start); resume();
    for (let k = 0; k < 40 && (!A.ctx || A.ctx.state !== 'running'); k++) await wait(0.05);
    demo(g, (t) => { $('at-now').textContent = '▶ ' + t; });
  };
  if (A.ctx && A.ctx.state === 'running') start(); else addEventListener('pointerdown', start);
}

async function demo(g, say) {
  const p = () => g.player.pos;
  for (;;) {
    forceZone('burrabazar'); say('ambience: Burrabazar crowd and traffic');
    await wait(3);
    say('footsteps: stone, then wood, grass, water, dirt (walking left to right)');
    for (const s of ['stone', 'wood', 'grass', 'water', 'dirt']) for (let i = 0; i < 6; i++) { footstep({ x: p().x - 4 + i * 1.4, z: p().z - 3 }, s); await wait(0.42); }
    say('gunshots: revolver close, Colt, shotgun, rifle at 150 m, Tommy burst');
    G.sfx.shot('revolver', { x: p().x + 5, z: p().z - 5 }); await wait(0.8);
    G.sfx.shot('pistol', { x: p().x - 8, z: p().z - 3 }); await wait(0.8);
    G.sfx.shot('shotgun', { x: p().x + 3, z: p().z - 10 }); await wait(1);
    G.sfx.shot('rifle', { x: p().x + 150, z: p().z - 40 }); await wait(1.4);
    for (let i = 0; i < 9; i++) { G.sfx.shot('tommy', { x: p().x - 10, z: p().z - 12 }); await wait(0.09); }
    await wait(1);
    say('fight: swing, punch, hard punch, body fall, glass, wood');
    G.sfx.swing(); await wait(0.3); G.sfx.punch(p(), false); await wait(0.5); G.sfx.punch(p(), true); await wait(0.4); G.sfx.bodyfall({ x: p().x + 1, z: p().z }); await wait(0.8);
    G.sfx.glass({ x: p().x + 4, z: p().z }); await wait(0.8); G.sfx.woodbreak({ x: p().x - 4, z: p().z }); await wait(1);
    say('a car passes left to right at 15 m/s, honking');
    const car = { pos: { x: p().x - 70, y: 0, z: p().z - 6 }, type: 'sedan', fs: 15, driver: true, spec: { max: 27 } };
    extraVehicles.push(car);
    for (let t = 0; t < 9.5; t += 0.05) { car.pos.x += 15 * 0.05; if (Math.abs(car.pos.x - p().x) < 2 && t > 1) G.sfx.horn(car.pos); await wait(0.05); }
    extraVehicles.length = 0;
    say('a tonga trots past');
    const tonga = { pos: { x: p().x + 30, y: 0, z: p().z - 4 }, type: 'tonga', fs: 5, driver: true };
    extraVehicles.push(tonga);
    for (let t = 0; t < 10; t += 0.05) { tonga.pos.x -= 6 * 0.05; await wait(0.05); }
    extraVehicles.length = 0;
    say('city: police whistle, tram bell, crowd shout, chai pour, cash');
    G.sfx.whistle({ x: p().x + 20, z: p().z - 20 }); await wait(1.2); G.sfx.tramBell({ x: p().x - 15, z: p().z - 8 }); await wait(1.2);
    G.sfx.crowdShout({ x: p().x + 10, z: p().z - 15 }); await wait(1.5); G.sfx.chai(p()); await wait(1.5); G.sfx.cash(); await wait(0.8);
    say('ambience crossfade: to the river (ship horn)'); forceZone('river'); await wait(3); G.sfx.shipHorn({ x: p().x - 200, z: p().z }); await wait(5);
    say('ambience crossfade: the Sundarbans (jungle), thunder in the rain'); forceZone('sundarbans'); g.rain = true; await wait(4); G.sfx.thunder(0.2); await wait(5); g.rain = false;
    say('Kalighat: temple bells and conch'); forceZone('kalighat'); await wait(1); G.sfx.templeBell({ x: p().x + 12, z: p().z - 10 }, 4); await wait(2); G.sfx.conch({ x: p().x - 20, z: p().z - 30 }); await wait(4);
    say('explosion'); G.sfx.boom({ x: p().x + 25, z: p().z - 30 }); await wait(3);
    say('radio: four stations'); for (let i = 0; i < 4; i++) { radioNext(); await wait(6); } radioNext();
    say('music: chase cue, then the mission-passed sting'); G.sfx.music('chase'); await wait(8); sting('victory'); await wait(7); G.sfx.music(null);
    forceZone(null);
    say('demo loops in 3 s'); await wait(3);
  }
}
