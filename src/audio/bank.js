// The sound bank: how each sound key plays. The files themselves are listed in
// assets/audio/bank.json (written by src/audio/build/sfx.py): key -> { n, files, lic }.
//
// Fields: bus (sfx | ambience | music | voice | ui), vol (0..1), pv (pitch spread, ±fraction),
// vv (volume spread), prio (higher survives voice stealing), ref (metres at full volume),
// max (metres beyond which it is not started), cool (min seconds between starts),
// lp (low-pass Hz, optional), loop (true for beds and engines).
export const DEF = { bus: 'sfx', vol: 0.8, pv: 0.05, vv: 0.1, prio: 2, ref: 4, max: 90, cool: 0 };

export const SOUNDS = {
  // ---- weapons -----------------------------------------------------------------
  shot_revolver: { vol: 1, pv: 0.04, prio: 9, ref: 10, max: 400 },
  shot_pistol: { vol: 1, pv: 0.04, prio: 9, ref: 10, max: 400 },
  shot_rifle: { vol: 1, pv: 0.03, prio: 9, ref: 14, max: 600 },
  shot_tommy: { vol: 0.85, pv: 0.05, prio: 9, ref: 10, max: 400 },
  shot_shotgun: { vol: 1, pv: 0.03, prio: 9, ref: 12, max: 450 },
  shot_far: { vol: 0.9, pv: 0.06, prio: 6, ref: 40, max: 900 },
  reload: { vol: 0.6, prio: 5, ref: 2 },
  dryfire: { vol: 0.5, prio: 4, ref: 2 },
  boom: { vol: 1, pv: 0.08, prio: 10, ref: 18, max: 900 },
  // ---- melee and bodies ---------------------------------------------------------
  punch: { vol: 0.85, pv: 0.08, prio: 6, ref: 3, max: 60 },
  punch_hard: { vol: 1, pv: 0.06, prio: 7, ref: 4, max: 70 },
  swing: { vol: 0.45, pv: 0.1, prio: 3, ref: 2, max: 30 },
  whoosh: { vol: 0.5, pv: 0.12, prio: 3, ref: 3, max: 40 },
  bodyfall: { vol: 0.8, pv: 0.08, prio: 5, ref: 3, max: 50 },
  hurt: { bus: 'voice', vol: 0.7, pv: 0.08, prio: 6, ref: 3, max: 50 },
  cloth: { vol: 0.35, pv: 0.1, prio: 1, ref: 1.5, max: 15 },
  // ---- world impacts ------------------------------------------------------------
  crash: { vol: 1, pv: 0.06, prio: 8, ref: 8, max: 200 },
  glass: { vol: 0.8, pv: 0.06, prio: 6, ref: 5, max: 80 },
  wood: { vol: 0.85, pv: 0.08, prio: 6, ref: 5, max: 80 },
  metal: { vol: 0.6, pv: 0.08, prio: 4, ref: 4, max: 60 },
  door: { vol: 0.6, pv: 0.05, prio: 4, ref: 3, max: 40 },
  splash: { vol: 0.8, pv: 0.08, prio: 5, ref: 5, max: 80 },
  // ---- footsteps (one key per surface) ---------------------------------------------
  step_stone: { vol: 0.42, pv: 0.07, vv: 0.2, prio: 1, ref: 2, max: 28 },
  step_dirt: { vol: 0.42, pv: 0.07, vv: 0.2, prio: 1, ref: 2, max: 28 },
  step_grass: { vol: 0.4, pv: 0.07, vv: 0.2, prio: 1, ref: 2, max: 25 },
  step_wood: { vol: 0.45, pv: 0.06, vv: 0.2, prio: 1, ref: 2, max: 28 },
  step_water: { vol: 0.45, pv: 0.08, vv: 0.2, prio: 1, ref: 2, max: 28 },
  hoof: { vol: 0.55, pv: 0.06, vv: 0.2, prio: 2, ref: 4, max: 60 },
  // ---- vehicles --------------------------------------------------------------------
  eng_car: { vol: 0.55, pv: 0, vv: 0, prio: 5, ref: 5, max: 120, loop: true },
  eng_lorry: { vol: 0.65, pv: 0, vv: 0, prio: 5, ref: 6, max: 140, loop: true },
  eng_tram: { vol: 0.5, pv: 0, vv: 0, prio: 4, ref: 6, max: 120, loop: true },
  eng_boat: { vol: 0.6, pv: 0, vv: 0, prio: 4, ref: 6, max: 160, loop: true },
  horn: { vol: 0.7, pv: 0.03, prio: 6, ref: 8, max: 200, cool: 0.4 },
  bike_bell: { vol: 0.55, pv: 0.04, prio: 4, ref: 4, max: 70, cool: 0.3 },
  tram_bell: { vol: 0.7, pv: 0.02, prio: 6, ref: 8, max: 160, cool: 0.3 },
  ship_horn: { vol: 0.9, pv: 0.02, prio: 7, ref: 40, max: 1500, cool: 4 },
  steam_whistle: { vol: 0.85, pv: 0.02, prio: 7, ref: 30, max: 1200, cool: 4 },
  whinny: { vol: 0.5, pv: 0.05, prio: 3, ref: 5, max: 80, cool: 3 },
  // ---- people and the city ------------------------------------------------------------
  whistle: { vol: 0.75, pv: 0.03, prio: 7, ref: 8, max: 200, cool: 0.6 },
  shout: { bus: 'voice', vol: 0.7, pv: 0.06, prio: 5, ref: 5, max: 90, cool: 0.4 },
  vendor: { bus: 'voice', vol: 0.5, pv: 0.04, prio: 2, ref: 5, max: 70, cool: 1 },
  pour: { vol: 0.5, pv: 0.05, prio: 3, ref: 2, max: 25 },
  coin: { bus: 'ui', vol: 0.55, pv: 0.06, prio: 4, ref: 2 },
  // ---- nature --------------------------------------------------------------------------
  crow: { bus: 'ambience', vol: 0.5, pv: 0.06, prio: 1, ref: 8, max: 150, cool: 1 },
  dog: { bus: 'ambience', vol: 0.5, pv: 0.06, prio: 1, ref: 8, max: 150, cool: 1 },
  cow: { bus: 'ambience', vol: 0.5, pv: 0.05, prio: 1, ref: 8, max: 150, cool: 2 },
  tiger: { vol: 1, pv: 0.04, prio: 8, ref: 20, max: 500, cool: 2 },
  thunder: { bus: 'ambience', vol: 0.9, pv: 0.06, prio: 6, ref: 0, cool: 3 },
  temple_bell: { bus: 'ambience', vol: 0.6, pv: 0.02, prio: 2, ref: 10, max: 200, cool: 0.2 },
  conch: { bus: 'ambience', vol: 0.65, pv: 0.02, prio: 3, ref: 15, max: 400, cool: 5 },
  dhaak: { bus: 'ambience', vol: 0.75, pv: 0.01, prio: 3, ref: 12, max: 300, cool: 5 },
  // ---- real-recording additions (src/audio/build/real.py) ------------------------------------
  // *_kol / toad / rickshaw_bell are CC-BY field recordings from Calcutta: their own keys, so
  // streamer mode (CC0/PD only) silences just them and callers fall back to the CC0 sibling.
  vendor_kol: { bus: 'voice', vol: 0.5, pv: 0.03, prio: 2, ref: 6, max: 80, cool: 1.5 },
  thunder_kol: { bus: 'ambience', vol: 0.9, pv: 0.06, prio: 6, ref: 0, cool: 3 },
  dhaak_kol: { bus: 'ambience', vol: 0.75, pv: 0.01, prio: 3, ref: 12, max: 300, cool: 5 },
  rickshaw_bell: { vol: 0.55, pv: 0.05, prio: 4, ref: 4, max: 70, cool: 0.3 },
  harness_bells: { vol: 0.32, pv: 0.06, vv: 0.25, prio: 2, ref: 4, max: 50, cool: 1.2 },
  koel: { bus: 'ambience', vol: 0.5, pv: 0.03, prio: 1, ref: 12, max: 220, cool: 4 },
  myna: { bus: 'ambience', vol: 0.45, pv: 0.05, prio: 1, ref: 8, max: 120, cool: 3 },
  azaan: { bus: 'ambience', vol: 0.55, pv: 0, vv: 0, prio: 3, ref: 60, max: 1600, cool: 90 },
  frog: { bus: 'ambience', vol: 0.45, pv: 0.06, prio: 1, ref: 6, max: 100, cool: 0.8 },
  toad: { bus: 'ambience', vol: 0.45, pv: 0.05, prio: 1, ref: 6, max: 100, cool: 1.5 },
  goat: { bus: 'ambience', vol: 0.5, pv: 0.06, prio: 1, ref: 6, max: 100, cool: 1 },
  flutter: { bus: 'ambience', vol: 0.5, pv: 0.1, prio: 1, ref: 5, max: 60, cool: 0.5 },
  train: { vol: 0.8, pv: 0.02, vv: 0.05, prio: 5, ref: 50, max: 1600, cool: 30 },
  skid: { vol: 0.55, pv: 0, vv: 0, prio: 7, ref: 6, max: 120, loop: true },
  fire: { vol: 0.6, pv: 0.06, prio: 4, ref: 5, max: 70, cool: 0.5 },
  fuse: { vol: 0.5, pv: 0.05, prio: 5, ref: 3, max: 40 },
  clay_smash: { vol: 0.7, pv: 0.07, prio: 5, ref: 3, max: 50 },
  cup_clink: { vol: 0.45, pv: 0.06, prio: 2, ref: 2, max: 25 },
  bat: { vol: 0.6, pv: 0.05, prio: 3, ref: 4, max: 60 },
  ball: { vol: 0.4, pv: 0.08, prio: 1, ref: 3, max: 40 },
  carrom: { vol: 0.5, pv: 0.08, vv: 0.25, prio: 1, ref: 2, max: 25 },
  // ---- ambience beds (looped, non-positional) ---------------------------------------------
  amb_crowd: { bus: 'ambience', vol: 0.55, pv: 0, vv: 0, loop: true, ref: 0 },
  amb_traffic: { bus: 'ambience', vol: 0.4, pv: 0, vv: 0, loop: true, ref: 0 },
  amb_river: { bus: 'ambience', vol: 0.55, pv: 0, vv: 0, loop: true, ref: 0 },
  amb_birds: { bus: 'ambience', vol: 0.45, pv: 0, vv: 0, loop: true, ref: 0 },
  amb_jungle: { bus: 'ambience', vol: 0.6, pv: 0, vv: 0, loop: true, ref: 0 },
  amb_night: { bus: 'ambience', vol: 0.5, pv: 0, vv: 0, loop: true, ref: 0 },
  amb_rain: { bus: 'ambience', vol: 0.7, pv: 0, vv: 0, loop: true, ref: 0 },
  amb_jazz: { bus: 'ambience', vol: 0.6, pv: 0, vv: 0, loop: true, ref: 0 },
  amb_wind: { bus: 'ambience', vol: 0.5, pv: 0, vv: 0, loop: true, ref: 0 },
  // ---- interface ---------------------------------------------------------------------------
  ui_click: { bus: 'ui', vol: 0.45, pv: 0.03, prio: 9, ref: 0 },
  ui_pickup: { bus: 'ui', vol: 0.5, pv: 0.02, prio: 9, ref: 0 },
  ui_alarm: { bus: 'ui', vol: 0.55, pv: 0, prio: 9, ref: 0 },
};

/**
 * Generated score (CC0, our own renders) and radio stations (assets/audio/music/<name>.ogg).
 * The stations are real public-domain 78 rpm records from 1902-1925 (see assets/CREDITS.md).
 */
export const MUSIC = {
  menu: { loop: true, vol: 0.75 },
  tension: { loop: true, vol: 0.7 },
  chase: { loop: true, vol: 0.7 },
  victory: { loop: false, vol: 0.85 },
  fail: { loop: false, vol: 0.85 },
};
export const STATIONS = [
  { file: 'radio_classical', name: 'All India Radio, Calcutta: khayal records, Gauhar Jaan and Janki Bai' },
  { file: 'radio_folk', name: 'Gramophone Hour: thumri, hori and ghazal' },
  { file: 'radio_jazz', name: 'Park Street Swing: dance bands on record' },
  { file: 'radio_band', name: 'Military Band Hour: marches' },
];

/** Licence of each shipped file group; streamer mode silences anything that is not CC0. */
export const SAFE_LICENCES = new Set(['CC0', 'PD']);
