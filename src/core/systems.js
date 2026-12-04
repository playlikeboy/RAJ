// System registry. Every feature area registers one object:
//   register({ name, order, preload, init, update, lateUpdate, render, onStart })
// preload(assets) queues files before the title screen, init(ctx) runs once after
// the scene exists, update(dt) runs every simulation step, lateUpdate(dt) after the
// camera moved, render() may replace the default renderer.render (post-processing),
// onStart(isContinue) runs when a game starts or loads.
export const SYSTEMS = [];

export function register(sys) {
  if (!sys || !sys.name) throw new Error('register(): a system needs a name');
  if (SYSTEMS.some((s) => s.name === sys.name)) throw new Error(`register(): duplicate system ${sys.name}`);
  SYSTEMS.push(sys);
  SYSTEMS.sort((a, b) => (a.order || 0) - (b.order || 0));
  return sys;
}

export const each = (hook, ...args) => {
  for (const s of SYSTEMS) if (s[hook]) {
    try { s[hook](...args); } catch (e) { console.error(`[${s.name}.${hook}]`, e); }
  }
};
export async function eachAsync(hook, ...args) {
  for (const s of SYSTEMS) if (s[hook]) {
    try { await s[hook](...args); } catch (e) { console.error(`[${s.name}.${hook}]`, e); }
  }
}
/** The first system that defines render() draws the frame; else the caller renders. */
export function renderOverride() { return SYSTEMS.find((s) => s.render) || null; }
