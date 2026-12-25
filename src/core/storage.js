// Accès au stockage : des fichiers sur PC (voir pc/main.cjs), localStorage dans un
// navigateur. Si rien ne marche, on garde les données en mémoire pour que le jeu
// reste jouable.
import { pc } from './platform.js';

const PREFIX = 'netherion:';
const memory = new Map();
const shelf = pc
  ? { get: (key) => pc.read(key), set: (key, text) => { if (!pc.write(key, text)) throw new Error('disque'); }, drop: (key) => pc.remove(key) }
  : { get: (key) => localStorage.getItem(PREFIX + key), set: (key, text) => localStorage.setItem(PREFIX + key, text), drop: (key) => localStorage.removeItem(PREFIX + key) };

export const storage = {
  read(key) {
    try {
      const raw = shelf.get(key);
      if (raw !== null) return JSON.parse(raw);
    } catch { /* stockage indisponible ou données illisibles */ }
    return memory.get(key) ?? null;
  },
  remove(key) {
    memory.delete(key);
    try { shelf.drop(key); } catch { /* rien à effacer */ }
  },
  /** Renvoie true si la donnée survivra à la fermeture du jeu. */
  write(key, value) {
    memory.set(key, structuredClone(value));
    try { shelf.set(key, JSON.stringify(value)); return true; } catch { return false; }
  },
};
