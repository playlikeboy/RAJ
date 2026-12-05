// ?test=voice: a short dialogue in Hindi, Bengali and English over a busy Burrabazar street
// (crowd, traffic, the tension cue), street talk from a passer-by, and the mix measurement:
// voice-to-background level with and without the voice chain and ducking, rendered offline.
import { G } from '../state.js';
import { A, ROOT, loadMeta, resume, voiceChain, DUCK } from './engine.js';
import { forceZone } from './ambience.js';
import { voiceState, manifest, VROOT } from './voice.js';
import { voiceId } from './voiceid.js';

const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
const LINES = [
  ['Imran', 'Look at you. Thinner, angrier. Good. Calcutta needs both this year.'],
  ['Arjun', 'How is Ma?'],
  ['Imran', 'Strong as a banyan tree. But the mahajan\'s men have been at her door. Every week, bhai.'],
  ['Arjun', 'Then we go home. Now.'],
  ['Inspector Pike', 'Miss Chatterjee. Special Branch. You do have a licence for that machine, I presume?'],
];
const STREET = ['Lijiye, babu!', 'Aur kuch?', 'Bhalo, bhalo!'];

async function fetchBuf(oc, url) {
  try { const ab = await (await fetch(url)).arrayBuffer(); return await new Promise((res, rej) => oc.decodeAudioData(ab, res, rej)); } catch (e) { return null; }
}
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));
function rms(buf, a, b) {
  const d = buf.getChannelData(0), sr = buf.sampleRate, i0 = Math.floor(a * sr), i1 = Math.min(d.length, Math.floor(b * sr));
  let s = 0; for (let i = i0; i < i1; i++) s += d[i] * d[i];
  return Math.sqrt(s / Math.max(1, i1 - i0));
}

/**
 * Render the street bed + score and a voice clip through the mix offline, voice and
 * background separately, the old way (voice straight onto the bus, no ducking) and the new
 * way (voice chain, -12 dB story duck). Levels use the game's default settings.
 * Returns { clip, before:{broad,band}, after:{broad,band}, gain } in dB (voice minus background).
 */
export async function measureMix(lang = 'hi') {
  const SR = 48000, T = 9, t0 = 1.5;
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const probe = new OAC(1, SR, SR);
  const meta = await loadMeta();
  const man = await manifest();
  // the voice: the dialogue clips in this language back to back
  const clips = [];
  if (man) for (const [s, t] of LINES) { const id = voiceId(s, t), e = man.lines[id]; const L = e && e.d && e.d[lang] != null ? lang : 'en'; if (e && e.d && e.d[L] != null) clips.push(`${VROOT}${L}/${id}.ogg`); }
  const vb = (await Promise.all(clips.map((u) => fetchBuf(probe, u)))).filter(Boolean);
  if (!vb.length) return { clip: null };
  const bed = async (k) => fetchBuf(probe, ROOT + meta.sounds[k].files[0]);
  const [crowd, traffic, music] = await Promise.all([bed('amb_crowd'), bed('amb_traffic'), fetchBuf(probe, ROOT + 'music/tension.ogg')]);
  const set = G.settings || {};
  const sq = (v, d) => (v ?? d) * (v ?? d);
  let t1 = t0; const starts = []; for (const b of vb) { starts.push(t1); t1 += b.duration + 0.35; }
  t1 = Math.min(t1, T - 1);

  async function render({ voice, bg, chain, duck, band }) {
    const oc = new OAC(1, SR * T, SR);
    const master = oc.createGain(); master.gain.value = sq(set.master, 0.9);
    const glue = oc.createDynamicsCompressor(); glue.threshold.value = -20; glue.knee.value = 12; glue.ratio.value = 3; glue.attack.value = 0.01; glue.release.value = 0.25;
    const lim = oc.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.1;
    let tail = lim;
    if (band) { const bp = oc.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2000; bp.Q.value = 0.7; lim.connect(bp); tail = bp; }
    master.connect(glue).connect(lim); tail.connect(oc.destination);
    if (bg) {
      const dk = oc.createGain(); dk.connect(master);
      if (duck) {
        const g = dk.gain; g.setValueAtTime(1, t0); g.linearRampToValueAtTime(DUCK.story, t0 + DUCK.attack);
        g.setValueAtTime(DUCK.story, t1); g.linearRampToValueAtTime(1, t1 + DUCK.release);
      }
      const amb = oc.createGain(); amb.gain.value = sq(set.ambience, 0.8); amb.connect(dk);
      const mus = oc.createGain(); mus.gain.value = sq(set.music, 0.8); mus.connect(dk);
      for (const [b, v, to] of [[crowd, 0.55, amb], [traffic, 0.4, amb], [music, 0.7, mus]]) {
        if (!b) continue; const s = oc.createBufferSource(); s.buffer = b; s.loop = true; const g = oc.createGain(); g.gain.value = v; s.connect(g).connect(to); s.start(0, 3);
      }
    }
    if (voice) {
      const bus = oc.createGain(); bus.gain.value = sq(set.voice, 1);
      bus.connect(chain ? voiceChain(oc, master) : master);
      vb.forEach((b, i) => { const s = oc.createBufferSource(); s.buffer = b; s.connect(bus); s.start(starts[i]); });
    }
    return oc.startRendering();
  }
  const out = {};
  for (const [name, chain] of [['before', false], ['after', true]]) {
    out[name] = {};
    for (const band of [false, true]) {
      const v = await render({ voice: true, chain, band });
      const b = await render({ bg: true, duck: chain, band });
      const vr = rms(v, t0 + 0.2, t1), br = rms(b, t0 + 0.2, t1);
      out[name][band ? 'band' : 'broad'] = { voice: +db(vr).toFixed(1), bg: +db(br).toFixed(1), diff: +(db(vr) - db(br)).toFixed(1) };
    }
  }
  out.clip = `${vb.length} clips, ${lang}, ${(t1 - t0).toFixed(1)} s`;
  out.gain = { broad: +(out.after.broad.diff - out.before.broad.diff).toFixed(1), band: +(out.after.band.diff - out.before.band.diff).toFixed(1) };
  return out;
}

export async function runVoiceTest({ G: g }) {
  const P = document.createElement('div');
  P.id = 'voicetest';
  P.style.cssText = 'position:fixed;left:16px;top:16px;width:520px;background:rgba(18,14,10,.9);color:#efe6d2;font:13px/1.4 Hind,system-ui,sans-serif;padding:14px 16px;border:1px solid #6b5a3a;border-radius:6px;z-index:9999';
  P.innerHTML = '<div style="font:400 22px \'Rozha One\',Georgia,serif;color:#f0c674">RAJ voice test</div><div id="vt-man">loading manifest…</div><div id="vt-mix" style="margin:6px 0;white-space:pre;font:12px/1.35 ui-monospace,monospace"></div><div id="vt-now" style="color:#9be08a">click anywhere to hear the dialogue (Hindi, Bengali, English) over the street</div><div id="vt-log" style="font:12px/1.35 ui-monospace,monospace;opacity:.8;white-space:pre-line;max-height:160px;overflow:hidden"></div>';
  document.body.appendChild(P);
  const $ = (id) => P.querySelector('#' + id);
  if (g.player) { g.player.pos.set(-300, 0, -500); g.player.vehicle = null; }
  g.cam.yaw = 0; g.time = 10 * 60;
  forceZone('burrabazar');
  const man = await manifest();
  const n = man ? Object.keys(man.lines).length : 0;
  $('vt-man').textContent = man ? `manifest: ${n} lines, languages ${(man.langs || []).join(' / ')}` : 'no assets/voice/index.json: browser voices / subtitles only';
  const res = await measureMix('hi').catch((e) => ({ err: e.message }));
  window.__voiceTest = { mix: res, log: [] };
  console.log('[voice test] mix', JSON.stringify(res));
  if (res.clip) {
    const f = (o) => `${String(o.voice).padStart(6)} dB voice  ${String(o.bg).padStart(6)} dB bed  ${o.diff >= 0 ? '+' : ''}${o.diff} dB`;
    $('vt-mix').textContent = `voice over street + score (${res.clip})\n before  broadband ${f(res.before.broad)}\n         1-4 kHz   ${f(res.before.band)}\n after   broadband ${f(res.after.broad)}\n         1-4 kHz   ${f(res.after.band)}\n gain: ${res.gain.broad} dB broadband, ${res.gain.band} dB in the speech band`;
  } else $('vt-mix').textContent = res.err ? 'mix measurement failed: ' + res.err : 'no voice clips to measure';
  const log = (t) => { window.__voiceTest.log.push(t); const d = $('vt-log'); d.textContent = t + '\n' + d.textContent.slice(0, 600); };
  const start = async () => {
    removeEventListener('pointerdown', start); resume();
    for (let k = 0; k < 40 && (!A.ctx || A.ctx.state !== 'running'); k++) await wait(0.05);
    G.sfx?.music?.('tension');
    demo(g, (t) => { $('vt-now').textContent = '▶ ' + t; }, log);
  };
  if (A.ctx && A.ctx.state === 'running') start(); else addEventListener('pointerdown', start);
}

async function demo(g, say, log) {
  const S = G.settings;
  const keep = S.voiceLang;
  const passer = { pos: { x: 0, y: 0, z: 0 }, look: { body: 'female' }, id: 'test-passer' };
  for (let round = 0; ; round++) {
    for (const L of ['hi', 'bn', 'en']) {
      S.voiceLang = L;
      say(`dialogue in ${{ hi: 'Hindi', bn: 'Bengali', en: 'English' }[L]}`);
      g.ui.dialog(LINES);
      const t0 = performance.now();
      while (g.ui.dialogActive() && performance.now() - t0 < 60000) {
        await wait(0.25);
        if (A.duck) log(`${L} duck amb ${A.duck.ambience.gain.value.toFixed(2)} music ${A.duck.music.gain.value.toFixed(2)} story ${voiceState.story ? voiceState.story.kind : '-'}`);
      }
      say('street talk from a passer-by (positional, -6 dB duck)');
      const p = g.player.pos;
      for (const t of STREET) { passer.pos.x = p.x + 3; passer.pos.z = p.z - 3; g.tts.bubble(passer, t); await wait(1.8); log(`${L} street ${voiceState.street.length} duck ${A.duck ? A.duck.ambience.gain.value.toFixed(2) : '-'}`); }
      await wait(1.5);
    }
    S.voiceLang = keep;
    say('loops in 3 s'); await wait(3);
  }
}
