// Weapon, ammo and item tables. Owner: items agent (docs/PLAN.md section 8).
// WEAPONS keys used by missions and other areas stay valid: fist, lathi, revolver,
// rifle, tommy, bomb. Every weapon or tool the player can hold is a WEAPONS entry;
// everything else that goes in the pocket (food, disguises, keys, letters) is an ITEMS entry.

/** Wheel / slot order. Digit keys 1–6 pick a slot (press again to cycle inside it). */
export const SLOTS = [
  { id: 'melee', name: 'Melee' }, { id: 'pistol', name: 'Pistols' }, { id: 'long', name: 'Long guns' },
  { id: 'auto', name: 'Automatic' }, { id: 'thrown', name: 'Thrown' }, { id: 'tool', name: 'Tools' },
];

/** Ammunition calibres. Guns that share a calibre share the pool. */
export const AMMO = {
  a455: { name: '.455 Webley rounds' }, a45: { name: '.45 ACP rounds' }, a763: { name: '7.63 mm Mauser rounds' },
  g12: { name: '12-bore shells' }, a303: { name: '.303 British rounds' }, a375: { name: '.375 hunting rounds' },
};

// Fields: slot, name, dmg, range (m), rate (s between uses), clip, ammo (calibre), reload (s),
// spread (rad, hip), aimK (spread multiplier when aiming), recoil (camera kick, rad), bloom (spread
// added per shot), pellets, knock (chance to knock a person down), dur (hits before it breaks),
// scope (aim FOV), oneHand (can fire from a vehicle), sound (class for G.sfx.shot), price, mi
// (story mission needed at the arms dealer), heavy (slows the player), aimable (right click zooms).
export const WEAPONS = {
  // ---- Melee
  fist: { slot: 'melee', name: 'Fists', melee: true, dmg: 15, range: 1.9, rate: 0.4, knock: 0.05 },
  knuckles: { slot: 'melee', name: 'Brass knuckles', melee: true, dmg: 24, range: 1.9, rate: 0.38, knock: 0.12, price: 15, mi: 0 },
  knife: { slot: 'melee', name: 'Chakku', melee: true, dmg: 34, range: 1.8, rate: 0.34, blade: true, price: 20, mi: 0 },
  khukri: { slot: 'melee', name: 'Khukri', melee: true, dmg: 48, range: 2.1, rate: 0.5, blade: true, knock: 0.1, price: 60, mi: 3 },
  lathi: { slot: 'melee', name: 'Lathi', melee: true, dmg: 36, range: 2.6, rate: 0.58, knock: 0.3, long: true, price: 8, mi: 0 },
  bat: { slot: 'melee', name: 'Cricket bat', melee: true, dmg: 40, range: 2.3, rate: 0.62, knock: 0.45, long: true, price: 12, mi: 0 },
  rod: { slot: 'melee', name: 'Iron rod', melee: true, dmg: 44, range: 2.4, rate: 0.66, knock: 0.35, long: true, price: 10, mi: 0 },
  bottle: { slot: 'melee', name: 'Bottle', melee: true, dmg: 30, range: 1.9, rate: 0.45, dur: 1, knock: 0.2, throwable: true, stack: true, aimable: true },
  chair: { slot: 'melee', name: 'Chair', melee: true, dmg: 52, range: 2.4, rate: 0.9, dur: 2, knock: 0.85, throwable: true, heavy: true, aimable: true },
  talwar: { slot: 'melee', name: 'Talwar', melee: true, dmg: 70, range: 2.6, rate: 0.62, blade: true, knock: 0.2, long: true, rare: true },
  // ---- Pistols
  revolver: { slot: 'pistol', name: 'Webley revolver', dmg: 40, range: 75, rate: 0.4, clip: 6, ammo: 'a455', reload: 2.1, spread: 0.02, aimK: 0.35, recoil: 0.035, bloom: 0.012, oneHand: true, sound: 'revolver', price: 120, mi: 4 },
  colt: { slot: 'pistol', name: 'Colt 1911', dmg: 34, range: 70, rate: 0.26, clip: 7, ammo: 'a45', reload: 1.5, spread: 0.022, aimK: 0.4, recoil: 0.028, bloom: 0.01, oneHand: true, sound: 'revolver', price: 180, mi: 6 },
  mauser: { slot: 'pistol', name: 'Mauser C96', dmg: 30, range: 85, rate: 0.16, clip: 10, ammo: 'a763', reload: 2.4, spread: 0.026, aimK: 0.4, recoil: 0.03, bloom: 0.012, oneHand: true, sound: 'revolver', price: 260, mi: 8 },
  // ---- Long guns
  shotgun: { slot: 'long', name: 'Double-barrel shotgun', dmg: 16, range: 32, rate: 0.55, clip: 2, ammo: 'g12', reload: 1.9, spread: 0.06, aimK: 0.75, recoil: 0.09, bloom: 0, pellets: 9, knock: 0.6, sound: 'rifle', price: 220, mi: 5 },
  rifle: { slot: 'long', name: 'Lee-Enfield rifle', dmg: 95, range: 190, rate: 1.0, clip: 10, ammo: 'a303', reload: 2.6, spread: 0.03, aimK: 0.08, recoil: 0.07, bloom: 0.02, knock: 0.3, sound: 'rifle', price: 400, mi: 7 },
  hunting: { slot: 'long', name: 'Scoped hunting rifle', dmg: 140, range: 260, rate: 1.3, clip: 5, ammo: 'a375', reload: 2.8, spread: 0.04, aimK: 0.03, recoil: 0.08, bloom: 0.03, knock: 0.5, scope: 16, sound: 'rifle', price: 650, mi: 10 },
  // ---- Automatic
  tommy: { slot: 'auto', name: 'Thompson gun', dmg: 25, range: 65, rate: 0.085, clip: 50, ammo: 'a45', reload: 2.6, spread: 0.035, aimK: 0.5, recoil: 0.012, bloom: 0.006, oneHand: true, sound: 'tommy', price: 1200, mi: 9 },
  bren: { slot: 'auto', name: 'Bren gun', dmg: 42, range: 140, rate: 0.12, clip: 30, ammo: 'a303', reload: 3.2, spread: 0.03, aimK: 0.45, recoil: 0.016, bloom: 0.005, heavy: true, sound: 'rifle', price: 2600, mi: 20, rare: true },
  // ---- Thrown (the count is the ammo)
  bomb: { slot: 'thrown', name: 'Desi bomb', thrown: true, rate: 0.9, fuse: 0, blast: 8, blastDmg: 170, price: 15, mi: 6 },
  grenade: { slot: 'thrown', name: 'Mills grenade', thrown: true, rate: 1.0, fuse: 3.5, blast: 9, blastDmg: 200, bounce: true, price: 40, mi: 12 },
  molotov: { slot: 'thrown', name: 'Molotov', thrown: true, rate: 0.9, fuse: 0, fire: true, price: 12, mi: 6 },
  smoke: { slot: 'thrown', name: 'Smoke bomb', thrown: true, rate: 0.9, fuse: 1.2, smoke: true, bounce: true, price: 10, mi: 3 },
  brick: { slot: 'thrown', name: 'Brick', thrown: true, rate: 0.6, dmg: 28, knock: 0.7, prop: 'brick' },
  // ---- Tools (held like weapons; missions and interiors check G.items.has(id))
  rope: { slot: 'tool', name: 'Rope', tool: true, rate: 0.6, use: 'tie', price: 4, mi: 0 },
  sack: { slot: 'tool', name: 'Jute sack', tool: true, rate: 0.6, use: 'bag', price: 2, mi: 0 },
  lockpick: { slot: 'tool', name: 'Lockpick', tool: true, rate: 0.6, use: 'pick', price: 25, mi: 0 },
  cutters: { slot: 'tool', name: 'Wire cutters', tool: true, rate: 0.6, use: 'cut', price: 18, mi: 0 },
  crowbar: { slot: 'tool', name: 'Crowbar', tool: true, melee: true, dmg: 38, range: 2.2, rate: 0.62, knock: 0.35, use: 'pry', price: 14, mi: 0 },
  camera: { slot: 'tool', name: 'Camera', tool: true, rate: 0.8, use: 'photo', aimable: true, scope: 30, price: 90, mi: 0 },
  binoculars: { slot: 'tool', name: 'Binoculars', tool: true, rate: 0.5, aimable: true, scope: 12, price: 45, mi: 0 },
  lantern: { slot: 'tool', name: 'Lantern', tool: true, rate: 0.5, light: true, price: 6, mi: 0 },
};
for (const [k, w] of Object.entries(WEAPONS)) w.id = k;

/** Old number-key order kept for anything that still reads it. */
export const WORDER = ['fist', 'lathi', 'revolver', 'rifle', 'tommy', 'bomb'];

/** Everything else the player can carry in the pocket. kind: food | disguise | key | mission | collectible. */
export const ITEMS = {
  chai: { kind: 'food', name: 'Kulhar of chai', heal: 20, price: 1 },
  food: { kind: 'food', name: 'Food parcel (roti, sabzi)', heal: 40, price: 3 },
  bandage: { kind: 'food', name: 'Bandage', heal: 50, price: 6 },
  medicine: { kind: 'food', name: 'Dawakhana medicine', heal: 100, regen: 20, price: 15 },
  coolie: { kind: 'disguise', name: 'Coolie red shirt and badge', places: ['howrah', 'kidderpore', 'burrabazar', 'river', 'sealdah'], price: 10 },
  constable: { kind: 'disguise', name: 'Police constable uniform', places: ['dalhousie', 'tiretta', 'college_st'], police: true, price: 80 },
  waiter: { kind: 'disguise', name: 'Club waiter whites', places: ['chowringhee', 'park_st'], price: 25 },
  officer: { kind: 'disguise', name: 'British officer khaki', places: ['maidan', 'chowringhee', 'dalhousie'], police: true, price: 150 },
  sadhu: { kind: 'disguise', name: 'Sadhu robes', places: ['kalighat', 'kumartuli', 'village'], price: 8 },
  ledger: { kind: 'mission', name: 'Ledger' },
  letter: { kind: 'mission', name: 'Letter' },
  photo: { kind: 'mission', name: 'Photograph' },
  newspaper: { kind: 'collectible', name: 'Newspaper' },
  poster: { kind: 'collectible', name: 'Old film poster' },
};
for (const [k, it] of Object.entries(ITEMS)) it.id = k;

/** Look up any id: weapon, ammo, item, or a free-form id like key_seth_safe. */
export function describe(id) {
  if (WEAPONS[id]) return { id, kind: WEAPONS[id].tool ? 'tool' : 'weapon', name: WEAPONS[id].name };
  if (AMMO[id]) return { id, kind: 'ammo', name: AMMO[id].name };
  if (ITEMS[id]) return ITEMS[id];
  const kind = id.startsWith('key') ? 'key' : /poster|pamphlet|coin|stamp/.test(id) ? 'collectible' : 'mission';
  const name = id.replace(/^key_?/, kind === 'key' ? 'Key: ' : '').replace(/_/g, ' ');
  return { id, kind, name: name.charAt(0).toUpperCase() + name.slice(1) };
}
