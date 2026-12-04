// Looks: what a character wears and how it is built. A look is plain data:
// {
//   body: 'male' | 'female', shape: 'lean' | 'avg' | 'heavy' | 'strong' | 'slim', height: 1,
//   skin, hair: { mesh, color } | null, beard: colour | null, brows: colour,
//   outfit: { top, sleeve, bottom, leg, vest, belt, crossbelt, tie, sock, shoe, ... }  (painted on the body, see material.js)
//   cloth: [{ type: 'tube' | 'pallu' | 'shawl' | 'gamchha' | 'sash', color, color2, pat, border, ... }] (skinned garments)
//   head: [{ type: 'turban' | 'pagri' | 'dastaar' | 'gandhi' | 'sola' | 'fedora' | 'tache' | ... }] (rigid, on the Head bone)
//   walk: 'walk' | 'walk_formal', idle: 'idle' | 'idle_fold', prop: 'lathi' | 'stick' | null
// }
// Pick a look with look(kind) (random variation per call) or pass a look object directly.

const R = Math.random;
const pick = (a) => a[Math.floor(R() * a.length)];
const chance = (p) => R() < p;

export const SKIN = {
  indian: ['#8d5a3b', '#a56b46', '#7a4a2e', '#b98058', '#6b3f28', '#9a6240', '#c08a62', '#5e3622', '#8a5434', '#b07450'],
  fair: ['#e3bb9c', '#ecc8ae', '#dcae8c', '#f0d0b8', '#d8a888'],
  chinese: ['#e0b894', '#d4a87e', '#e8c4a0'],
};
const HAIR = ['#15110e', '#1c1510', '#221a14', '#100c0a', '#2a2018'];
const GREY = ['#6a6460', '#8a8480', '#a8a4a0', '#c8c4c0'];
const EURO_HAIR = ['#7a5a3a', '#4a3424', '#b08a4a', '#5a4030', '#8a6a3a', '#2a1e16'];
const KURTA = ['#ece5d3', '#f4efe2', '#e2dccb', '#9aa886', '#8aa0b0', '#7a8a6a', '#e8e0c0', '#6a7a9a', '#e8dcc0', '#b8c4c8', '#8a3a3a', '#4a5a7a'];
const WHITE = ['#f4efe2', '#ece5d3', '#f1ede2', '#e8e2d2'];
const SARI = ['#c2362b', '#d98a1f', '#2f7a5a', '#7a2f6b', '#2f5f9a', '#e0b23a', '#b03a5a', '#3d8a8a', '#8a2a2a', '#5a3a8a', '#d86a4a', '#2a6a4a'];
const BORDER = ['#b3121e', '#d4a22a', '#1f4a2a', '#2a2a6a', '#7a1a3a', '#f0e0b0'];
const LUNGI = ['#2f5f9a', '#3d6a3a', '#7a2f2f', '#4a3a7a', '#2a5a5a', '#6a4a2a'];
const DULL = ['#8a8474', '#6b6a5a', '#7a6a5a', '#5a5648', '#9a8a70'];
const SUIT = ['#3a3a40', '#4a4036', '#2a2a30', '#5a5040', '#6a6050', '#d8cfb8', '#e9e0c8', '#3a4050'];
const DRESS = ['#e8d5d5', '#d5e0e8', '#f0e8c8', '#c8dcc8', '#e8c8c0', '#b8c8e0', '#f4f0e8', '#d8b8c8'];

const tache = (style, color) => ({ type: 'tache', style: style || pick(['thin', 'thick', 'thick', 'handlebar', 'walrus']), color: color || '#17110d' });
const maleHair = (color, mesh) => ({ mesh: mesh || pick(['Hair_SimpleParted', 'Hair_SimpleParted', 'Hair_Buzzed']), color: color || pick(HAIR) });
const femaleHair = (color) => ({ mesh: 'Hair_BuzzedFemale', color: color || pick(HAIR) });

// ---- Building blocks -------------------------------------------------------------------
// Bottoms
const dhoti = (c = pick(WHITE), border) => ({
  outfit: { bottom: c, leg: 1.0, looseBot: 0.03 },
  cloth: [{ type: 'tube', top: 'waist', hem: 'midcalf', flare: 0.05, ease: 0.035, front: 0.05, color: c, pat: 3, patScale: 6, border, borderW: 0.05 }],
});
const shortDhoti = (c = pick(['#e8e2d2', '#d9d2c0', '#cfc7b4'])) => ({ // coolie / labourer: hitched up to the knee
  outfit: { bottom: c, leg: 0.42, looseBot: 0.03 },
  cloth: [{ type: 'tube', top: 'waist', hem: 'knee', flare: 0.03, ease: 0.03, color: c, pat: 3, patScale: 5 }],
});
const lungi = (c = pick(LUNGI), c2 = '#e8e2d2') => ({
  outfit: { bottom: c, leg: 1.0, bottom2: c2, botPat: 2 },
  cloth: [{ type: 'tube', top: 'waist', hem: 'ankle', flare: 0.02, ease: 0.025, legFollow: 0.95, color: c, color2: c2, pat: 2, patScale: 16 }],
});
const pyjama = (c = pick(WHITE)) => ({ outfit: { bottom: c, leg: 1.0, looseBot: 0.022 } });
const trousers = (c) => ({ outfit: { bottom: c, leg: 1.0, looseBot: 0.008 } });
const shorts = (c) => ({ outfit: { bottom: c, leg: 0.5, looseBot: 0.02 } });

// Tops
const kurta = (c = pick(KURTA), len = 'knee', sleeve = 1.0) => ({
  outfit: { top: c, sleeve, neck: 0.085, vneck: 0.1, looseTop: 0.028 },
  cloth: [{ type: 'tube', top: 'hip', hem: len, flare: 0.035, ease: 0.04, legFollow: 0.9, color: c }],
});
const shirt = (c, sleeve = 1.0) => ({ outfit: { top: c, sleeve, neck: 0.085, vneck: 0.06, looseTop: 0.02 } });
const ganji = (c = '#efeadc') => ({ outfit: { top: c, sleeve: 0.0, neck: 0.125, vneck: 0.04, looseTop: 0.006 } });
const bare = () => ({ outfit: { top: null } });
const waistcoat = (c) => ({ outfit: { vest: c, vestSleeve: 0, vestOpen: 0.0, vestLen: 0.02, vestNeck: 0.1, vestV: 0.16 } });
const jacket = (c, shirtC = '#f4f2ec', tie = null, open = 0.0) => ({ outfit: { top: shirtC, sleeve: 1.0, neck: 0.075, vneck: 0.0, vest: c, vestSleeve: 1.0, vestOpen: open, vestLen: -0.2, vestNeck: 0.095, vestV: 0.13, tie }, cloth: [{ type: 'tube', top: 'hip', hem: 'crotch', ease: 0.035, flare: 0.02, legFollow: 0.3, color: c }] });
const achkan = (c) => ({ outfit: { top: c, sleeve: 1.0, neck: 0.07, vneck: 0, looseTop: 0.026 }, cloth: [{ type: 'tube', top: 'hip', hem: 'knee', ease: 0.04, flare: 0.05, legFollow: 0.6, color: c }] });

const sari = (c = pick(SARI), border = pick(BORDER), blouse, o = {}) => ({
  outfit: { top: blouse || (chance(0.5) ? c : pick(['#f4efe2', '#7a2f2f', '#2a2a4a', '#d4a22a'])), sleeve: o.sleeve === undefined ? 0.36 : o.sleeve, neck: 0.105, vneck: 0.03, midriff: o.midriff === false ? null : [0.32, 0.48], bottom: c, leg: 1.02, waist: 0.3 },
  cloth: [
    { type: 'tube', top: 'navel', hem: 'floor', flare: 0.05, ease: 0.03, front: 0.035, color: c, color2: o.buti || c, pat: o.buti ? 4 : 3, patScale: 12, border, borderW: 0.09 },
    { type: 'pallu', color: c, color2: o.buti || c, pat: o.buti ? 4 : 0, patScale: 6, border, borderW: 0.12, long: true },
  ],
});
const dress = (c = pick(DRESS), o = {}) => ({
  outfit: { top: c, sleeve: o.sleeve === undefined ? 0.45 : o.sleeve, neck: 0.095, vneck: 0.05, bottom: c, leg: 1.02, sock: '#d8b8a0', sockFrom: 0.5, shoe: o.shoe || '#5a3a24', shoeTop: 0.96, belt: o.belt || null },
  cloth: [{ type: 'tube', top: 'waist', hem: o.hem || 'midcalf', flare: o.flare === undefined ? 0.13 : o.flare, ease: 0.03, legFollow: 0.75, color: c, color2: o.c2 || c, pat: o.pat || 3, patScale: 10 }],
});

function merge(...parts) {
  const out = { outfit: {}, cloth: [], head: [] };
  for (const p of parts) {
    if (!p) continue;
    Object.assign(out.outfit, p.outfit || {});
    if (p.cloth) out.cloth.push(...p.cloth);
    if (p.head) out.head.push(...p.head);
    for (const k of Object.keys(p)) if (!['outfit', 'cloth', 'head'].includes(k)) out[k] = p[k];
  }
  return out;
}
const M = (o) => ({ body: 'male', shape: 'lean', height: 0.96 + R() * 0.08, brows: '#17110d', ...o });
const F = (o) => ({ body: 'female', shape: 'slim', height: 0.93 + R() * 0.07, brows: '#17110d', ...o });
const sandal = { outfit: { shoe: '#5a3a24', shoeTop: 1.02 } };
const shoes = (c = '#2a1e16') => ({ outfit: { shoe: c, shoeTop: 0.97 } });
const boots = (c = '#2a1e16') => ({ outfit: { shoe: c, shoeTop: 0.84 } });
const bareFeet = {};

// ---- Kinds -------------------------------------------------------------------------------
export const KIND_LOOKS = {
  // Bengali bhadralok in dhoti and kurta, the commonest man on the street
  bengali() {
    const hat = chance(0.25) ? { type: 'gandhi' } : null;
    const hc = pick(HAIR);
    return merge(M({ skin: pick(SKIN.indian), shape: pick(['lean', 'lean', 'avg']), hair: maleHair(hc), beard: null, head: [hat, chance(0.6) ? tache(null, hc) : null].filter(Boolean) }),
      dhoti(), kurta(pick(KURTA), chance(0.5) ? 'knee' : 'thigh'), chance(0.3) ? { cloth: [{ type: 'shawl', color: pick(['#e8dcc0', '#c9b79a', '#8a6a4a']), len: 'navel' }] } : null, chance(0.7) ? sandal : bareFeet);
  },
  // working man in lungi and ganji or shirt
  lungiwala() {
    const hc = pick(HAIR);
    return merge(M({ skin: pick(SKIN.indian), shape: pick(['lean', 'strong']), hair: maleHair(hc, 'Hair_Buzzed'), head: [chance(0.7) ? tache(null, hc) : null, chance(0.3) ? { type: 'skullcap' } : null].filter(Boolean), beard: chance(0.2) ? hc : null }),
      lungi(), chance(0.5) ? ganji() : shirt(pick(KURTA), 0.45), chance(0.4) ? { cloth: [{ type: 'gamchha', color: '#b3261e', color2: '#e8e2d2', pat: 2, patScale: 5 }] } : null);
  },
  // clerk / babu: shirt, pyjama or dhoti, Gandhi cap or umbrella
  babu() {
    const hc = pick(HAIR);
    return merge(M({ skin: pick(SKIN.indian), shape: pick(['lean', 'avg']), hair: maleHair(hc, 'Hair_SimpleParted'), head: [chance(0.5) ? { type: 'gandhi' } : null, tache('thin', hc), chance(0.3) ? { type: 'glasses' } : null].filter(Boolean), prop: chance(0.3) ? 'umbrella' : chance(0.3) ? 'newspaper' : null }),
      chance(0.5) ? dhoti() : pyjama(), shirt(pick(KURTA)), chance(0.4) ? waistcoat(pick(['#3a3a40', '#4a3324', '#5a5648'])) : null, shoes('#2a1e16'));
  },
  // a Muslim gentleman in sherwani-style coat and fez
  muslim() {
    const hc = pick(HAIR);
    return merge(M({ skin: pick(SKIN.indian), shape: pick(['lean', 'avg']), hair: maleHair(hc, 'Hair_Buzzed'), beard: hc, head: [pick([{ type: 'fez' }, { type: 'skullcap' }])] }),
      pyjama(), chance(0.5) ? achkan(pick(['#3a3a40', '#2a2a30', '#4a4036', '#e8e2d2'])) : kurta(pick(WHITE)), shoes('#3a2a1e'));
  },
  // Sikh: dastaar and full beard
  sikh() {
    const hc = pick(HAIR);
    return merge(M({ skin: pick(SKIN.indian), shape: pick(['avg', 'strong']), hair: null, beard: hc, head: [{ type: 'dastaar', color: pick(['#1c2a5a', '#d98a1f', '#f4efe2', '#2a2a2a', '#7a1a2a', '#3a6a9a']) }, tache('thick', hc)] }),
      chance(0.5) ? pyjama() : trousers(pick(DULL)), kurta(pick(KURTA), 'knee'), shoes());
  },
  // Marwari trader: pagri, dhoti, angarkha, often heavy
  marwari() {
    const hc = pick(HAIR);
    return merge(M({ skin: pick(SKIN.indian), shape: pick(['avg', 'heavy', 'heavy']), hair: null, head: [{ type: 'pagri', color: pick(['#c9402f', '#e0b23a', '#d98a1f', '#b03a5a', '#f2c84a']), color2: chance(0.5) ? pick(['#2f7a5a', '#f4efe2', '#b3121e']) : null }, tache('thick', hc)] }),
      dhoti(pick(WHITE)), achkan(pick(['#f4efe2', '#e8dcc0', '#efe4c8', '#7a1a2a', '#2f4a3a'])), shoes('#5a3a24'));
  },
  // coolie: bare chest or ganji, short dhoti, red head pad, barefoot
  coolie() {
    const hc = pick(HAIR);
    return merge(M({ skin: pick(['#6b3f28', '#5e3622', '#7a4a2e', '#8a5434']), shape: pick(['lean', 'strong']), hair: maleHair(hc, 'Hair_Buzzed'), head: [{ type: 'headcloth', color: pick(['#b3261e', '#c9402f']) }, chance(0.6) ? tache(null, hc) : null].filter(Boolean) }),
      shortDhoti(), chance(0.5) ? bare() : ganji('#d9d2c0'), chance(0.5) ? { cloth: [{ type: 'gamchha', color: '#b3261e', color2: '#e8e2d2', pat: 2, patScale: 5 }] } : null);
  },
  // British civilian: suit, hat or sola topi
  sahib() {
    const c = pick(SUIT);
    return merge(M({ skin: pick(SKIN.fair), shape: pick(['avg', 'heavy', 'lean']), hair: maleHair(pick(EURO_HAIR), 'Hair_SimpleParted'), head: [chance(0.55) ? { type: 'sola', color: '#e6dcc0' } : { type: 'fedora', color: pick(['#4a4036', '#2a2a2a', '#d8cfb8', '#6a5a4a']) }, chance(0.5) ? tache(pick(['thin', 'walrus', 'thick']), '#6a4a30') : null].filter(Boolean), walk: 'walk_formal', prop: chance(0.25) ? 'stick' : null }),
      trousers(c), jacket(c, '#f4f2ec', pick(['#7a1a2a', '#1c2440', '#3a3a3a', '#5a2a1a'])), shoes(chance(0.5) ? '#1a1410' : '#5a3a24'));
  },
  memsahib() {
    const c = pick(DRESS);
    return merge(F({ skin: pick(SKIN.fair), hair: { mesh: 'Hair_Long', color: pick(EURO_HAIR) }, head: [pick([{ type: 'cloche', color: pick(['#e8dcc8', '#c8a8a0', '#2a2a3a', '#f4f0e8']) }, { type: 'sunhat', color: '#efe6cf', band: pick(['#b03a5a', '#2f5f9a', '#2f7a5a']) }])], walk: 'walk_formal', prop: chance(0.3) ? 'umbrella' : null }),
      dress(c, { pat: chance(0.3) ? 4 : 3, c2: chance(0.3) ? '#ffffff' : c }));
  },
  // Bengali woman in sari, bun, bindi; sometimes the sari drawn over the head
  bengali_f() {
    const c = pick(SARI), b = pick(BORDER), hc = pick(HAIR), veil = chance(0.35);
    const married = chance(0.6);
    return merge(F({ skin: pick(SKIN.indian), shape: pick(['slim', 'slim', 'avg', 'heavy']), hair: femaleHair(hc), head: [veil ? { type: 'ghunghat', color: c } : { type: 'bun', color: hc, flowers: chance(0.3) }, { type: 'bindi', color: married ? '#b3121e' : pick(['#b3121e', '#2a1a1a']) }, married && !veil ? { type: 'sindoor' } : null].filter(Boolean) }),
      sari(c, b, null, { buti: chance(0.3) ? pick(['#e0b23a', '#f4efe2']) : null }));
  },
  // working woman: plain cotton sari, no blouse sleeves, barefoot
  working_f() {
    const c = pick(['#8a2a2a', '#5a6a3a', '#6a5a8a', '#b8a888', '#d9c49a', '#7a4a3a']), hc = pick(HAIR);
    return merge(F({ skin: pick(['#6b3f28', '#7a4a2e', '#8a5434', '#8d5a3b']), shape: 'slim', hair: femaleHair(hc), head: [chance(0.5) ? { type: 'ghunghat', color: c } : { type: 'bun', color: hc }] }),
      sari(c, pick(['#b3121e', '#2a2a2a', c]), c, { sleeve: 0.12 }));
  },
  // Anglo-Indian / Christian woman in a frock
  anglo_f() {
    return merge(F({ skin: pick(['#c08a62', '#d4a07a', '#b98058']), hair: { mesh: 'Hair_Long', color: pick(HAIR) }, head: [], walk: 'walk_formal' }), dress(pick(DRESS), { pat: 4, c2: '#ffffff' }));
  },
  police() { // Bengal police constable: khaki shirt and shorts, puttees, red-banded turban, lathi
    const hc = pick(HAIR);
    return merge(M({ skin: pick(SKIN.indian), shape: pick(['avg', 'strong']), hair: null, head: [{ type: 'turban', color: '#c9b37a', band: '#b3121e', fan: '#b3121e', h: 0.13 }, tache('thick', hc)], prop: 'lathi' }),
      shirt('#b9a46e', 0.45), shorts('#b9a46e'), { outfit: { belt: '#3a2a1a', sock: '#5a4a30', sockFrom: 0.62 } }, boots('#2a1e16'));
  },
  soldier() { // British Indian Army: khaki drill, shorts, hose tops, sola topi
    const fair = chance(0.5);
    return merge(M({ skin: fair ? pick(SKIN.fair) : pick(SKIN.indian), shape: 'strong', hair: maleHair(fair ? pick(EURO_HAIR) : pick(HAIR), 'Hair_Buzzed'), head: [fair ? { type: 'sola', color: '#a89a6a', band: '#6a5a3a' } : { type: 'turban', color: '#a89a6a', h: 0.14 }, chance(0.4) ? tache('thin') : null].filter(Boolean), prop: 'rifle' }),
      shirt('#a89a6a', 0.45), shorts('#a89a6a'), { outfit: { belt: '#6a5030', crossbelt: '#6a5030', sock: '#8a7a5a', sockFrom: 0.6 } }, boots());
  },
  officer() { // British officer: service dress, peaked cap, Sam Browne
    return merge(M({ skin: pick(SKIN.fair), shape: pick(['avg', 'strong']), hair: maleHair(pick(EURO_HAIR), 'Hair_SimpleParted'), head: [{ type: 'peaked', color: '#8a7f55', band: '#8a7f55' }, tache(pick(['thin', 'walrus']), '#6a4a30')], walk: 'walk_formal', prop: 'stick' }),
      trousers('#8a7f55'), jacket('#8a7f55', '#c8bc90', '#6a5a3a'), { outfit: { belt: '#5a3a1e', crossbelt: '#5a3a1e' } }, boots('#5a3a1e'));
  },
  thug() { // goonda: dark vest, lungi or dhoti, head band, moustache
    const hc = pick(HAIR);
    return merge(M({ skin: pick(SKIN.indian), shape: pick(['strong', 'avg']), hair: maleHair(hc, 'Hair_Buzzed'), head: [{ type: 'turban', color: pick(['#b3261e', '#2a2a2a', '#5a2a1a']), h: 0.07, bulge: 1.1 }, tache(pick(['thick', 'handlebar', 'walrus']), hc)], beard: chance(0.3) ? hc : null }),
      chance(0.5) ? lungi(pick(['#3a2226', '#2a2a30', '#4a2a1a', '#2a3a5a'])) : shortDhoti('#8a8474'), chance(0.5) ? ganji('#2a2a30') : shirt(pick(['#3a2226', '#2a2a30', '#4a2a1a']), 0.4));
  },
  guard() { // Seth's darwan: turban, beard, dark coat, white dhoti
    const hc = pick(HAIR);
    return merge(M({ skin: pick(SKIN.indian), shape: 'strong', hair: null, beard: hc, head: [{ type: 'turban', color: '#6b1f2a', h: 0.16, tail: true }, tache('handlebar', hc)] }),
      dhoti('#ece5d3'), achkan('#1f1f24'), { outfit: { belt: '#8a6a2a' } }, shoes());
  },
  sailor() { // lascar / merchant sailor
    return merge(M({ skin: pick(SKIN.indian.concat(SKIN.fair)), shape: 'strong', hair: maleHair(null, 'Hair_Buzzed'), head: [{ type: 'sailor' }, chance(0.5) ? tache() : null].filter(Boolean) }),
      trousers('#1c2440'), shirt('#f0f0ea', 0.4), { outfit: { top2: '#2a3a6a', topPat: 3, belt: '#2a1e16' }, cloth: [{ type: 'shawl', color: '#1c2440', len: 'chest', width: 0.12 }] }, shoes('#1a1410'));
  },
  sadhu() {
    const hc = pick(GREY);
    return merge(M({ skin: pick(SKIN.indian), shape: 'lean', hair: { mesh: 'Hair_Long', color: hc }, beard: hc, head: [], prop: 'stick' }),
      shortDhoti('#d97a1f'), bare(), { cloth: [{ type: 'shawl', color: '#d97a1f', len: 'hip', width: 0.24 }] });
  },
  vendor() { // hawker / chai walla
    const hc = pick(HAIR);
    return merge(M({ skin: pick(SKIN.indian), shape: pick(['lean', 'avg']), hair: maleHair(hc, 'Hair_Buzzed'), head: [chance(0.5) ? { type: 'headcloth', color: pick(['#e8e2d2', '#c9402f']) } : null, tache(null, hc)].filter(Boolean) }),
      chance(0.5) ? lungi() : shortDhoti(), ganji('#e8e2d2'), { cloth: [{ type: 'gamchha', color: '#b3261e', color2: '#e8e2d2', pat: 2, patScale: 5 }] });
  },
  student() {
    const hc = pick(HAIR);
    return merge(M({ skin: pick(SKIN.indian), shape: 'lean', height: 0.97, hair: maleHair(hc, 'Hair_SimpleParted'), head: [chance(0.4) ? { type: 'glasses' } : null, chance(0.3) ? { type: 'gandhi' } : null].filter(Boolean), prop: chance(0.4) ? 'newspaper' : null }),
      pyjama(), kurta(pick(['#f4efe2', '#e8dcc0', '#d9c49a']), 'knee'), { cloth: [{ type: 'shawl', color: pick(['#8a6a4a', '#5a4a3a', '#c9b79a']), len: 'chest' }] }, sandal);
  },
  chinese_m() {
    return merge(M({ skin: pick(SKIN.chinese), shape: 'lean', hair: maleHair('#0e0c0a', 'Hair_SimpleParted'), head: [chance(0.5) ? { type: 'skullcap', color: '#1a1a1a' } : null].filter(Boolean) }),
      trousers('#1a1a22'), shirt(pick(['#2a3a5a', '#1a1a22', '#e8e2d2']), 1.0), shoes('#111'));
  },
};
// The kinds the game already uses (src/actors.js KINDS) mapped to looks.
const AMBIENT_M = [['bengali', 5], ['lungiwala', 3], ['babu', 3], ['muslim', 2], ['sikh', 1], ['marwari', 1.5], ['vendor', 1.5], ['student', 1.5], ['coolie', 1]];
const AMBIENT_F = [['bengali_f', 7], ['working_f', 3], ['anglo_f', 0.6]];
function weighted(list) { let t = R() * list.reduce((a, x) => a + x[1], 0); for (const [k, w] of list) { t -= w; if (t <= 0) return k; } return list[0][0]; }

export const STORY = {
  // Arjun Sen: ex-dock worker, 28. White half-sleeve shirt, brown waistcoat, dark trousers, moustache.
  arjun: () => merge(M({ skin: '#9a6240', shape: 'strong', height: 1.0, hair: { mesh: 'Hair_SimpleParted', color: '#15110e' }, head: [tache('thick', '#15110e')] }),
    trousers('#4a463c'), shirt('#efe8d6', 0.62), waistcoat('#4a3324'), sandal),
  // Imran Qureshi: taxi driver, beard, fez, green kurta, dark waistcoat
  imran: () => merge(M({ skin: '#a56b46', shape: 'avg', height: 0.98, hair: { mesh: 'Hair_Buzzed', color: '#15110e' }, beard: '#15110e', head: [{ type: 'fez', color: '#7a1a1e' }] }),
    pyjama('#ece5d3'), kurta('#5f7d6a', 'knee'), waistcoat('#2a2a2a'), shoes('#3a2a1e')),
  // Bhola Da: coolie boss of the river. Big, bare-chested under a ganji, checked lungi, gamchha, walrus moustache
  bhola: () => merge(M({ skin: '#6b3f28', shape: 'strong', height: 1.04, hair: { mesh: 'Hair_Buzzed', color: '#3a3430' }, head: [tache('walrus', '#2a2420')] }),
    lungi('#2f4f7a', '#d9d2c0'), ganji('#e8e2d2'), { cloth: [{ type: 'gamchha', color: '#b3261e', color2: '#e8e2d2', pat: 2, patScale: 5 }] }),
  // Seth Dhanraj Bhatia: grain king. Heavy, Marwari pagri, cream angarkha, gold buttons, spectacles
  seth: () => merge(M({ skin: '#b98058', shape: 'heavy', height: 0.97, hair: null, head: [{ type: 'pagri', color: '#c9402f', color2: '#e0b23a' }, tache('thick', '#2a2420'), { type: 'glasses', color: '#a08040' }], walk: 'walk_formal' }),
    dhoti('#f4efe2', '#d4a22a'), achkan('#efe4c8'), { outfit: { belt: '#d4a22a' } }, shoes('#7a1a1a')),
  // Mira Chatterjee: teacher, white sari with red border (laal paar), spectacles, bun
  mira: () => merge(F({ skin: '#a56b46', shape: 'slim', height: 0.97, hair: femaleHair('#15110e'), head: [{ type: 'bun', color: '#15110e' }, { type: 'glasses' }, { type: 'bindi' }] }),
    sari('#f4efe2', '#b3121e', '#2f5f9a', { sleeve: 0.42 }), sandal),
  // Inspector Harold Pike: Special Branch. Khaki officer's uniform, peaked cap, Sam Browne, ginger moustache
  pike: () => merge(M({ skin: '#e3bb9c', shape: 'avg', height: 1.02, hair: { mesh: 'Hair_SimpleParted', color: '#b08a4a' }, head: [{ type: 'peaked', color: '#b9ad7a', band: '#1c2440' }, tache('thick', '#9a6a3a')] }),
    trousers('#b9ad7a'), jacket('#b9ad7a', '#d8cc98', '#3a2a1a'), { outfit: { belt: '#3a2a1a', crossbelt: '#3a2a1a' } }, boots('#2a1e16')),
  // Colonel Reginald Ashcroft: Fort William. Service dress, red-banded cap, swagger stick, grey walrus moustache
  ashcroft: () => merge(M({ skin: '#e8c0a0', shape: 'heavy', height: 1.03, hair: { mesh: 'Hair_SimpleParted', color: '#8a8480' }, head: [{ type: 'peaked', color: '#8a7f55', band: '#b3121e' }, tache('walrus', '#a8a4a0')], walk: 'walk_formal', prop: 'stick' }),
    trousers('#8a7f55'), jacket('#8a7f55', '#c8bc90', '#6a5a3a'), { outfit: { belt: '#5a3a1e', crossbelt: '#5a3a1e' } }, boots('#4a2a14')),
  // Lin Mei: Tiretta Bazaar. Jade qipao with high collar and side slit, hair in a bun
  linmei: () => merge(F({ skin: '#e0b894', shape: 'slim', height: 0.96, hair: femaleHair('#0e0c0a'), head: [{ type: 'bun', color: '#0e0c0a' }, { type: 'bindi', color: '#7a1a2a' }] }),
    { outfit: { top: '#1f5a4a', sleeve: 0.3, neck: 0.066, top2: '#d4a22a', bottom: '#1f5a4a', leg: 1.02, shoe: '#111', shoeTop: 0.96 }, cloth: [{ type: 'tube', top: 'waist', hem: 'ankle', flare: 0.0, ease: 0.02, legFollow: 0.9, color: '#1f5a4a', color2: '#2a7a6a', pat: 4, patScale: 8, border: '#d4a22a', borderW: 0.03 }] }),
  // Zamindar Kalikrishna Roy: silk kurta, fine dhoti, Kashmiri shawl, handlebar moustache, paunch
  zamindar: () => merge(M({ skin: '#a56b46', shape: 'heavy', height: 0.99, hair: { mesh: 'Hair_SimpleParted', color: '#2a2420' }, head: [tache('handlebar', '#2a2420')], walk: 'walk_formal', prop: 'stick' }),
    dhoti('#f4efe2', '#d4a22a'), kurta('#f0e4c4', 'knee'), { cloth: [{ type: 'shawl', color: '#6a1a2a', color2: '#d4a22a', pat: 4, patScale: 5, border: '#d4a22a', borderW: 0.1, len: 'hip', width: 0.26 }] }, shoes('#3a2a1e')),
  // Rangoon Jack: trafficker. Burmese longyi, white shirt, dark jacket, flat cap, thin moustache
  jack: () => merge(M({ skin: '#c08a62', shape: 'lean', height: 1.0, hair: { mesh: 'Hair_SimpleParted', color: '#15110e' }, head: [{ type: 'flatcap', color: '#3a3a34' }, tache('thin', '#15110e')] }),
    lungi('#5a2a4a', '#2a1a2a'), jacket('#2a2a30', '#efe8d6', null), shoes('#1a1410')),
  // the Seth's munim (accountant): dhoti, black waistcoat, Gandhi cap, glasses
  munim: () => merge(M({ skin: '#a56b46', shape: 'lean', height: 0.95, hair: { mesh: 'Hair_SimpleParted', color: '#6a6460' }, head: [{ type: 'gandhi' }, { type: 'glasses' }, tache('thin', '#6a6460')], prop: 'newspaper' }),
    dhoti('#f4efe2'), kurta('#f4efe2', 'thigh'), waistcoat('#2a2a2a'), sandal),
};
STORY.bala = STORY.bhola; STORY.meera = STORY.mira; STORY.player = STORY.arjun;

const KIND_MAP = {
  civ_m: () => KIND_LOOKS[weighted(AMBIENT_M)](),
  civ_f: () => KIND_LOOKS[weighted(AMBIENT_F)](),
  worker: () => KIND_LOOKS[pick(['coolie', 'coolie', 'lungiwala', 'vendor'])](),
  sahib: KIND_LOOKS.sahib, memsahib: KIND_LOOKS.memsahib, police: KIND_LOOKS.police, soldier: KIND_LOOKS.soldier,
  thug: KIND_LOOKS.thug, guard: KIND_LOOKS.guard,
};

/** A fresh look for a kind (actors.js KINDS key, a look family, or a story character). */
export function look(kind) {
  if (STORY[kind]) return STORY[kind]();
  if (KIND_MAP[kind]) return KIND_MAP[kind]();
  if (KIND_LOOKS[kind]) return KIND_LOOKS[kind]();
  return null;
}
export const LOOK_NAMES = [...Object.keys(STORY), ...Object.keys(KIND_LOOKS), ...Object.keys(KIND_MAP)];

/** Converts the old box-person style ({ skin, top, bottom, skirt, dhoti, hat, ... }) to a look. */
export function fromBoxStyle(s) {
  const head = [];
  if (s.hat === 'turban') head.push({ type: 'turban', color: s.hatC || '#f4efe2' });
  else if (s.hat === 'topi') head.push({ type: 'gandhi' });
  else if (s.hat === 'sola') head.push({ type: 'sola', color: s.hatC || '#e6dcc0' });
  else if (s.hat === 'cap') head.push({ type: 'peaked', color: s.hatC || '#2a2a2a' });
  else if (s.hat === 'band') head.push({ type: 'turban', color: s.hatC || '#b3261e', h: 0.07, bulge: 1.1 });
  if (s.tache) head.push(tache('thick'));
  if (s.skirt) {
    return merge(F({ skin: s.skin, hair: femaleHair(s.hair), head: [s.veil ? { type: 'ghunghat', color: s.skirt } : { type: 'bun', color: s.hair || '#15110e' }, ...head] }), sari(s.skirt, '#b3121e', s.sleeve || s.top));
  }
  return merge(M({ skin: s.skin, hair: s.hat ? null : maleHair(s.hair), beard: s.beard ? '#1a1512' : null, head }),
    s.dhoti ? dhoti(s.bottom) : trousers(s.bottom), shirt(s.top, 1.0), s.vest ? waistcoat(s.vest) : null, s.belt ? { outfit: { belt: s.belt } } : null);
}
