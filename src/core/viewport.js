// Ce que l'écran montre du monde. Le dessin garde un zoom ENTIER en pixels
// physiques (des pixels carrés et nets, sans bandes noires), mais tout s'y déplace
// au pixel d'écran près : c'est ce qui rend les défilements lents vraiment fluides.
import { BASE_WIDTH, BASE_HEIGHT } from '../data/constants.js';
import { bus } from './bus.js';
import { pc } from './platform.js';

const MIN_VISIBLE_WIDTH = 280;
const MAX_PIXELS = pc ? 9e6 : 4.2e6;  // au-delà, on rend à une fraction exacte de l'écran ; sur PC, la 4K passe entière

/**
 * `width` × `height` : taille visible, en pixels de dessin.
 * `fine` : pixels rendus par pixel de dessin. 1 = tout saute d'un gros pixel à l'autre.
 */
export const view = { width: 1, height: 1, zoom: 1, fine: 1 };

const forced = Number(new URLSearchParams(location.search).get('fin')) || 0;     // ?fin=1 : essais, très vieilles machines
let ceiling = forced || Infinity;

function measure() {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.round(window.innerWidth * dpr));
  const h = Math.max(1, Math.round(window.innerHeight * dpr));
  let zoom = Math.round(Math.sqrt((w * h) / (BASE_WIDTH * BASE_HEIGHT)));
  zoom = Math.max(1, Math.min(zoom, Math.floor(w / MIN_VISIBLE_WIDTH)));
  const width = Math.ceil(w / zoom), height = Math.ceil(h / zoom);
  let fine = zoom;
  const limit = ceiling < 1 ? Math.ceil(zoom * ceiling) : ceiling;
  while (fine > 1 && (zoom % fine || fine > limit || width * height * fine * fine > MAX_PIXELS)) fine--;
  return { width, height, zoom, fine, scale: zoom / fine / dpr };
}

/** Réglages d'échelle pour créer le jeu. */
export function firstView() {
  const { scale, ...v } = measure();
  Object.assign(view, v);
  return { width: view.width * view.fine, height: view.height * view.fine, zoom: scale };
}

let game = null;
function apply() {
  const { scale, ...v } = measure();
  const resized = v.width !== view.width || v.height !== view.height;
  if (!resized && v.fine === view.fine && scale === game.scale.zoom) return;
  Object.assign(view, v);
  game.scale.setZoom(scale);
  game.scale.resize(view.width * view.fine, view.height * view.fine);
  bus.emit('view', resized);
}

export function keepViewportFitted(instance) {
  game = instance;
  let pending = 0;
  const refit = () => { pending ||= requestAnimationFrame(() => { pending = 0; apply(); }); };
  window.addEventListener('resize', refit);
  window.addEventListener('orientationchange', () => setTimeout(refit, 350));      // sur iPhone, la taille juste arrive après l'annonce
}

/** Plafonne la finesse du rendu, en pixels ou en part du maximum (0,5 = la moitié) ; renvoie l'ancien plafond. */
export function limitFineness(max) {
  const before = ceiling;
  if (!forced) { ceiling = max; if (game) apply(); }
  return before;
}

/** Cale une position sur les pixels de l'écran. */
export const snap = (v) => Math.round(v * view.fine) / view.fine;

/**
 * Position d'un fond qui glisse. Sa texture est « douce » (voir `soften`) : on peut
 * donc le placer entre deux pixels de l'écran, et il avance vraiment à chaque image.
 */
export const glide = (v) => (view.fine > 1 ? v : Math.round(v));

/** Prépare des textures à glisser : leurs pixels restent carrés, seul leur bord est lissé. */
export function soften(scene, keys) {
  if (!scene.renderer.standardDerivativesExtension) return;
  for (const key of keys) scene.textures.get(key).setSmoothPixelArt(true);
}

/**
 * Règle la caméra d'une scène : `scrollX`/`scrollY` donnent le coin haut gauche
 * et l'écran mesure `view.width` × `view.height`. `onResize` : la taille visible a changé.
 */
export function lens(scene, onResize) {
  const fit = () => scene.cameras.main.setOrigin(0).setZoom(view.fine);
  fit();
  const off = bus.on('view', (resized) => { fit(); if (resized) onResize?.(); });
  scene.events.once('shutdown', off);
}
