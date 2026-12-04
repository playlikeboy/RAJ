// Builds docs/RAJ-Manual.pdf from docs/MANUAL.md: `npm run manual`.
// Markdown -> styled HTML (the game's own fonts and pictures) -> PDF with headless Chrome.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { marked } from 'marked';

const md = readFileSync('docs/MANUAL.md', 'utf8');
// pictures placed after the section heading they illustrate
const PICS = {
  'The city: Calcutta, 1940': [['gali.jpg', 'A gali in Burrabazar'], ['river.jpg', 'The Hooghly, the pontoon bridge and the Howrah Bridge works'], ['roof.jpg', 'The stair up to a bazaar roof']],
  'The countryside and the wild': [['sundarbans.jpg', 'A creek in the Sundarbans at golden hour']],
  'People of the city': [['people.jpg', 'The people of Calcutta, 1940']],
  'Entering buildings': [['home.jpg', "Inside Arjun's kholi"]],
};
let body = marked.parse(md.replace(/^# .*\n/, ''));
for (const [h, pics] of Object.entries(PICS)) {
  const tag = `<h2>${h.replace(/&/g, '&amp;').replace(/'/g, '&#39;')}</h2>`;
  const figs = pics.filter(([f]) => existsSync(`docs/img/${f}`)).map(([f, c]) => `<figure><img src="img/${f}"><figcaption>${c}</figcaption></figure>`).join('');
  body = body.replace(tag, tag + figs);
}
body = body.replace('<h2>Controls</h2>', '<h2 class="keep">Controls</h2>');
const toc = [...md.matchAll(/^## (.+)$/gm)].map((m, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${m[1]}</li>`).join('');
const font = (f) => `url("../assets/fonts/${f}")`;
const html = `<!doctype html><html><head><meta charset="utf-8"><title>RAJ: Calcutta 1940 — Player Manual</title><style>
@font-face{font-family:Rozha;src:${font('RozhaOne-Regular.woff2')}}
@font-face{font-family:Teko;src:${font('Teko-VF.woff2')};font-weight:300 700}
@font-face{font-family:Hind;src:${font('Hind-Regular.woff2')}}
@font-face{font-family:Hind;src:${font('Hind-SemiBold.woff2')};font-weight:600}
@font-face{font-family:Bengali;src:${font('NotoSansBengali-SemiBold.woff2')}}
@page{size:A4;margin:18mm 17mm 20mm}
@page:first{margin:0}
*{box-sizing:border-box}
body{font:10.5pt/1.55 Hind,sans-serif;color:#2a1f16;margin:0}
.cover{height:297mm;width:210mm;background:#17110c url(img/gali.jpg) center/cover;position:relative;page-break-after:always;color:#f1e4c8}
.cover:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,12,8,.55),rgba(18,12,8,.15) 40%,rgba(18,12,8,.92))}
.cover .in{position:absolute;left:18mm;right:18mm;bottom:26mm}
.cover .raj{font:96pt/0.9 Rozha,serif;color:#e8a838;margin:0}
.cover .sub{font:600 22pt/1 Teko,sans-serif;letter-spacing:.32em;margin:6mm 0 2mm}
.cover .bn{font:16pt Bengali,sans-serif;opacity:.85}
.cover .kind{font:500 14pt Teko,sans-serif;letter-spacing:.4em;color:#e8a838;margin-top:12mm;border-top:1px solid rgba(232,168,56,.5);padding-top:4mm}
.toc{page-break-after:always}
.toc h2{margin-top:0}
.toc ol{list-style:none;padding:0;columns:1}
.toc li{font:500 15pt Teko,sans-serif;letter-spacing:.06em;border-bottom:1px dotted #c9b48e;padding:2.2mm 0}
.toc li span{color:#b5452b;display:inline-block;width:12mm}
h2{font:26pt/1.1 Rozha,serif;color:#7a2e1c;margin:9mm 0 4mm;page-break-after:avoid;border-bottom:2px solid #e8a838;padding-bottom:2mm}
h2:not(:first-of-type){page-break-before:always}
h2.keep{page-break-before:auto}
h3{font:600 15pt Teko,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#b5452b;margin:6mm 0 2mm;page-break-after:avoid}
p{margin:0 0 3mm}
ul{padding-left:5mm;margin:0 0 3mm}li{margin:0 0 1.2mm}
strong{color:#4b2414}
code{font:9pt monospace;background:#f1e7d3;padding:0 1mm}
table{border-collapse:collapse;width:100%;margin:2mm 0 5mm;font-size:9.5pt;page-break-inside:avoid}
th{font:600 11pt Teko,sans-serif;letter-spacing:.1em;text-transform:uppercase;text-align:left;background:#2a1f16;color:#f1e4c8;padding:1.6mm 2.5mm}
td{padding:1.5mm 2.5mm;border-bottom:1px solid #e3d5ba;vertical-align:top}
tr:nth-child(even) td{background:#faf4e7}
td:first-child{font-weight:600;white-space:nowrap}
figure{margin:0 0 5mm;page-break-inside:avoid}
figure img{width:100%;display:block;border:1px solid #2a1f16}
figcaption{font:500 10.5pt Teko,sans-serif;letter-spacing:.08em;color:#6b5a46;margin-top:1mm}
</style></head><body>
<section class="cover"><div class="in"><p class="raj">RAJ</p><p class="sub">CALCUTTA · 1940</p><p class="bn">কলকাতা · ১৯৪০</p><p class="kind">PLAYER MANUAL</p></div></section>
<section class="toc"><h2>Contents</h2><ol>${toc}</ol></section>
${body}
</body></html>`;
writeFileSync('docs/manual.html', html);
const exe = process.env.CHROME || `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`;
execFileSync(exe, ['--headless', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', '--virtual-time-budget=8000', `--print-to-pdf=${resolve('docs/RAJ-Manual.pdf')}`, 'file://' + resolve('docs/manual.html')], { stdio: 'inherit' });
console.log('docs/RAJ-Manual.pdf ready');
