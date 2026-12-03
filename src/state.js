// Shared game state. Modules attach their functions here to avoid import cycles.
export const G = {
  scene: null, camera: null, renderer: null,
  peds: [], vehicles: [], pickups: [], markers: [], blips: [], targets: [], projectiles: [],
  keys: {}, pressed: {}, axis: { x: 0, y: 0 }, touch: false, mouse: { dx: 0, dy: 0, l: false, r: false, lp: false, wheel: 0 },
  time: 8 * 60, clock: 0, night: 0,
  wanted: 0, crimePts: 0, unseen: 0,
  money: 0, cutscene: false, paused: true, started: false, rain: false,
  cam: { yaw: 0, pitch: -0.15, idle: 9, shake: 0 },
  save: { mission: 0, pamphlets: [], done: false },
  player: null, fx: {}, sfx: {}, ui: {},
};
