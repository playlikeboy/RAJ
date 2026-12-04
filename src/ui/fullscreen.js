// Fullscreen with the standard API, webkit fallbacks and a landscape lock on phones.
import { G } from '../state.js';

const d = document;
export const isFullscreen = () => !!(d.fullscreenElement || d.webkitFullscreenElement || d.webkitCurrentFullScreenElement);

function lockLandscape() {
  try { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => {}); } catch (e) { /* not allowed */ }
}

export function enterFullscreen() {
  const el = d.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen || el.webkitRequestFullScreen;
  if (!req) { // iPhone Safari has no element fullscreen
    G.ui.toast?.('Fullscreen is not available in this browser. On iPhone: Share › Add to Home Screen.');
    return Promise.resolve(false);
  }
  try {
    const r = req.call(el, { navigationUI: 'hide' });
    const done = () => { if (G.touch) lockLandscape(); return true; };
    return r && r.then ? r.then(done, () => false) : Promise.resolve(done());
  } catch (e) { return Promise.resolve(false); }
}
export function exitFullscreen() {
  const ex = d.exitFullscreen || d.webkitExitFullscreen || d.webkitCancelFullScreen;
  try { const r = ex && ex.call(d); if (r && r.catch) r.catch(() => {}); } catch (e) { /* ignore */ }
}
export const toggleFullscreen = () => (isFullscreen() ? exitFullscreen() : enterFullscreen());

function label() {
  const on = isFullscreen();
  for (const b of d.querySelectorAll('.fsbtn')) {
    if (b.classList.contains('icon')) b.title = on ? 'Exit fullscreen (O)' : 'Fullscreen (O)';
    else b.textContent = on ? 'WINDOWED' : 'FULLSCREEN';
  }
}
export function initFullscreen() {
  d.addEventListener('fullscreenchange', label);
  d.addEventListener('webkitfullscreenchange', label);
  label();
}
