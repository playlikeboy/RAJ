// Shared PBR materials for every vehicle: clear-coated paint, chrome, glass, rubber, wood,
// leather, cloth, lamps, painted lettering. Kit parts carry vertex colours, so one material
// serves every colour of a part. A small sky-gradient environment map makes chrome and
// glass reflect until the render area provides scene.environment.
import * as THREE from 'three';

const std = (o) => new THREE.MeshStandardMaterial(o);
const phys = (o) => new THREE.MeshPhysicalMaterial(o);

export const M = {
  paint: phys({ vertexColors: true, roughness: 0.4, metalness: 0.15, clearcoat: 0.9, clearcoatRoughness: 0.1 }),
  flat: std({ vertexColors: true, roughness: 0.82, metalness: 0.05 }),
  chrome: std({ vertexColors: true, roughness: 0.14, metalness: 1 }),
  steel: std({ vertexColors: true, roughness: 0.5, metalness: 0.7 }),
  glass: phys({ color: '#141c22', roughness: 0.03, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6 }),
  rubber: std({ vertexColors: true, roughness: 0.92, metalness: 0 }),
  cloth: std({ vertexColors: true, roughness: 0.95, metalness: 0, side: THREE.DoubleSide }),
  skin: std({ vertexColors: true, roughness: 0.62, metalness: 0 }),
  wood: std({ vertexColors: true, roughness: 0.8, metalness: 0 }),
  leather: std({ vertexColors: true, roughness: 0.55, metalness: 0 }),
  lampH: std({ color: '#fff6dc', roughness: 0.1, metalness: 0.2, emissive: '#ffe7b0', emissiveIntensity: 0 }),
  lampT: std({ color: '#7a0d0a', roughness: 0.2, metalness: 0.1, emissive: '#ff2a12', emissiveIntensity: 0 }),
  grille: std({ roughness: 0.3, metalness: 0.9 }),
};
/** Base tints for the single-material distant LOD. */
export const TINT = {
  paint: '#ffffff', flat: '#ffffff', chrome: '#b9bcc0', steel: '#6c6e70', glass: '#1d262c', rubber: '#ffffff', cloth: '#ffffff', skin: '#ffffff',
  wood: '#9a7a56', leather: '#7a4a2c', lampH: '#fff3d0', lampT: '#8a1a10', grille: '#8a8c90',
};
export const LOMAT = std({ vertexColors: true, roughness: 0.55, metalness: 0.1 });
export const BURNT = std({ color: '#1a1715', roughness: 0.95, metalness: 0.2 });

function canvasTex(w, h, fn, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4;
  return t;
}
// radiator grille: vertical chrome slats over a dark core
M.grille.map = canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#0d0d0e'; g.fillRect(0, 0, w, h);
  for (let x = 2; x < w; x += 8) { const gr = g.createLinearGradient(x, 0, x + 5, 0); gr.addColorStop(0, '#5d6066'); gr.addColorStop(0.5, '#f2f2ee'); gr.addColorStop(1, '#4a4c50'); g.fillStyle = gr; g.fillRect(x, 0, 5, h); }
});

const decals = new Map();
/** Material with painted lettering (signs, liveries). Cached by text and colours. */
export function decal(text, { bg = '#1c2740', fg = '#f3ecd8', w = 512, h = 128, font = 'bold 76px Georgia, serif', glow = false, border = null } = {}) {
  const key = [text, bg, fg, w, h, font, glow, border].join('|');
  let m = decals.get(key);
  if (!m) {
    const map = canvasTex(w, h, (g) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      if (border) { g.strokeStyle = border; g.lineWidth = Math.max(4, h * 0.06); g.strokeRect(g.lineWidth, g.lineWidth, w - 2 * g.lineWidth, h - 2 * g.lineWidth); }
      g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
      const lines = text.split('\n');
      lines.forEach((l, i) => g.fillText(l, w / 2, (h * (i + 0.5)) / lines.length + 2));
    });
    m = std({ map, roughness: 0.45, metalness: 0.05, emissive: glow ? '#ffffff' : '#000000', emissiveMap: glow ? map : null, emissiveIntensity: 0 });
    m.userData.glow = glow;
    decals.set(key, m);
  }
  return m;
}
export const allDecals = () => decals.values();

/** Loads the CC0 wood and leather textures (Poly Haven) into the shared materials. */
export function loadTextures(assets) {
  const base = 'assets/vehicles/';
  const set = (m, slot, url, srgb, rep) => assets.texture(base + url, { srgb }).then((t) => { t.repeat.set(rep, rep); m[slot] = t; m.needsUpdate = true; });
  return Promise.all([
    set(M.wood, 'map', 'planks_diff.webp', true, 1), set(M.wood, 'normalMap', 'planks_nor.webp', false, 1), set(M.wood, 'roughnessMap', 'planks_rough.webp', false, 1),
    set(M.leather, 'map', 'leather_diff.webp', true, 2), set(M.leather, 'normalMap', 'leather_nor.webp', false, 2),
  ]);
}

let envTex = null;
/** Sky-gradient PMREM environment for metal and glass (used until render sets scene.environment). */
export function makeEnv(renderer) {
  if (envTex) return envTex;
  const t = canvasTex(256, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#5f8fc4'); gr.addColorStop(0.42, '#c9dbe6'); gr.addColorStop(0.5, '#efe3c8'); gr.addColorStop(0.53, '#7d705c'); gr.addColorStop(1, '#3a332a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(70,64,58,.55)'; // rooftops on the horizon
    for (let x = 0; x < w; x += 9) { const bh = 3 + ((x * 7919) % 13); g.fillRect(x, h * 0.5 - bh, 8, bh); }
    const s = g.createRadialGradient(w * 0.3, h * 0.2, 0, w * 0.3, h * 0.2, 18); s.addColorStop(0, 'rgba(255,250,235,1)'); s.addColorStop(1, 'rgba(255,250,235,0)');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
  });
  t.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer);
  envTex = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose();
  return envTex;
}
let envList = [], envN = -1;
const ENV_MATS = () => { if (envN !== decals.size) { envN = decals.size; envList = [...Object.values(M), ...decals.values(), LOMAT]; usingOwn = null; } return envList; };
let usingOwn = null;
/** Called every frame: own env map unless the scene has one; dim reflections at night. */
export function updateMats(G) {
  const own = !G.scene.environment, list = ENV_MATS();
  if (own !== usingOwn) { usingOwn = own; for (const m of list) { m.envMap = own ? envTex : null; m.needsUpdate = true; } }
  const night = G.night || 0, k = own ? 1 - night * 0.85 : 1;
  for (const m of list) m.envMapIntensity = (m === M.glass ? 1.6 : m === M.chrome ? 1.2 : 1) * k;
  const lit = night > 0.35 ? 1 : 0;
  M.lampH.emissiveIntensity = lit * 3.2; M.lampT.emissiveIntensity = lit * 2;
  for (const m of envList) if (m.userData.glow) m.emissiveIntensity = lit * 1.4;
}
