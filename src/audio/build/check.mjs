// Unit check for the shipped audio: every file in bank.json and every music track decodes
// cleanly with ffmpeg and is not silent, and assets/audio fits the 8 MB budget.
// Usage: node src/audio/build/check.mjs   (exit code 1 on any failure)
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';

const ROOT = 'assets/audio/', BUDGET = 8 * 1048576;
const bank = JSON.parse(readFileSync(ROOT + 'bank.json', 'utf8'));
const src = readFileSync('src/audio/bank.js', 'utf8');
const files = [...new Set(Object.values(bank.sounds).flatMap((s) => s.files))];
for (const m of src.matchAll(/^\s+(\w+): \{ loop: (?:true|false)/gm)) files.push(`music/${m[1]}.ogg`);
for (const m of src.matchAll(/file: '(\w+)'/g)) files.push(`music/${m[1]}.ogg`);
let bad = 0;
for (const f of files) {
  if (!existsSync(ROOT + f)) { console.log('MISSING', f); bad++; continue; }
  const r = spawnSync('ffmpeg', ['-hide_banner', '-xerror', '-i', ROOT + f, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
  const max = /max_volume: (-?[\d.]+) dB/.exec(r.stderr || '');
  if (r.status !== 0) { console.log('BAD', f, (r.stderr || '').trim().split('\n').pop()); bad++; }
  else if (!max || +max[1] < -40) { console.log('SILENT', f, max && max[1]); bad++; }
}
const defined = [...src.matchAll(/^\s+(\w+): \{ bus|^\s+(\w+): \{ vol/gm)].map((m) => m[1] || m[2]);
const missing = defined.filter((k) => !bank.sounds[k]);
const size = (d) => readdirSync(d).reduce((a, f) => { const p = d + '/' + f; const s = statSync(p); return a + (s.isDirectory() ? size(p) : s.size); }, 0);
const total = size('assets/audio');
console.log(`${files.length - bad}/${files.length} files decode; ${(total / 1048576).toFixed(2)} MB of ${BUDGET / 1048576} MB budget`);
if (missing.length) console.log('defined in bank.js but not shipped (silent in game):', missing.join(', '));
if (bad || total > BUDGET) process.exit(1);
