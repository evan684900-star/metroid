// Où tourne le jeu : `pc` est le pont vers l'application (pc/preload.cjs), ou `null`
// dans un navigateur. Le plein écran passe par ici, car une manette n'a pas le droit
// de le demander à un navigateur.
import { bus } from './bus.js';

export const pc = globalThis.netherionPC ?? null;

export const fullscreen = {
  get possible() { return !!pc || !!document.fullscreenEnabled; },
  get on() { return pc ? pc.isFull() : !!document.fullscreenElement; },
  /** Résolue à `false` si le navigateur refuse. */
  async toggle() {
    if (pc) { pc.full(!pc.isFull()); return true; }
    try { await (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()); return true; } catch { return false; }
  },
};
if (pc) pc.onFull(() => bus.emit('fullscreen')); else document.addEventListener('fullscreenchange', () => bus.emit('fullscreen'));
