// Copies the files the site serves into dist/ and stamps the script URL so browsers fetch new builds.
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
const js = readFileSync('game.js');
const v = createHash('sha1').update(js).digest('hex').slice(0, 10);
writeFileSync('dist/game.js', js);
writeFileSync('dist/index.html', readFileSync('index.html', 'utf8').replace('src="game.js"', `src="game.js?v=${v}"`));
for (const f of ['og.jpg', 'robots.txt', '_headers']) if (existsSync(f)) cpSync(f, `dist/${f}`);
if (existsSync('assets')) cpSync('assets', 'dist/assets', { recursive: true, filter: (src) => !src.endsWith('.md') });
console.log(`dist ready (game.js ${(js.length / 1024).toFixed(0)} kB, v=${v})`);
