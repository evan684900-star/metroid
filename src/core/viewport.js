// Calcule une résolution de jeu qui remplit l'écran avec un zoom ENTIER en
// pixels physiques : les pixels restent carrés et nets, sans bandes noires.
import { BASE_WIDTH, BASE_HEIGHT } from '../config/constants.js';

const MIN_VISIBLE_WIDTH = 280;

export function computeViewport() {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.round(window.innerWidth * dpr));
  const h = Math.max(1, Math.round(window.innerHeight * dpr));
  let zoom = Math.round(Math.sqrt((w * h) / (BASE_WIDTH * BASE_HEIGHT)));
  zoom = Math.max(1, Math.min(zoom, Math.floor(w / MIN_VISIBLE_WIDTH)));
  return { width: Math.ceil(w / zoom), height: Math.ceil(h / zoom), zoom: zoom / dpr };
}

export function keepViewportFitted(game) {
  let pending = 0;
  const apply = () => {
    pending = 0;
    const v = computeViewport();
    if (v.width === game.scale.width && v.height === game.scale.height && v.zoom === game.scale.zoom) return;
    game.scale.setZoom(v.zoom);
    game.scale.resize(v.width, v.height);
  };
  window.addEventListener('resize', () => { pending ||= requestAnimationFrame(apply); });
}
