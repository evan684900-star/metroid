import { storage } from './storage.js';

const KEY = 'save';
const VERSION = 1;

// Le format prévoit déjà les parties suivantes du projet : ajouter une capacité
// ou un boss ne cassera pas les sauvegardes existantes.
function blank() {
  return {
    version: VERSION,
    playTime: 0,
    room: 'seuil',
    position: null,        // null = point de départ de la salle
    lanterns: [],
    flags: {},
    inscriptions: [],
    abilities: [],
    weapons: [],
    items: [],
    bosses: [],
    zones: [],
    quests: {},
  };
}

function normalize(raw) {
  if (!raw || typeof raw !== 'object' || raw.version !== VERSION) return null;
  const clean = blank();
  for (const key of Object.keys(clean)) {
    const value = raw[key];
    if (value === undefined || value === null) continue;
    if (Array.isArray(clean[key]) !== Array.isArray(value)) continue;
    if (clean[key] !== null && typeof clean[key] !== typeof value) continue;
    clean[key] = value;
  }
  const p = clean.position;
  if (p && !(Number.isFinite(p.x) && Number.isFinite(p.y))) clean.position = null;
  return clean;
}

export const save = {
  data: blank(),
  persistent: true,

  peek() { return normalize(storage.read(KEY)); },
  exists() { return this.peek() !== null; },
  reset() { this.data = blank(); this.commit(); },
  load() {
    const found = this.peek();
    if (found) this.data = found;
    return found !== null;
  },
  commit() { this.persistent = storage.write(KEY, this.data); return this.persistent; },
};
