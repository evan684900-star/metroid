import { storage } from './storage.js';

const KEY = 'save';
const VERSION = 1;

// `position` est toujours le dernier point sûr : lanterne ou entrée de salle.
function blank() {
  return {
    version: VERSION,
    playTime: 0,
    room: 'seuil',
    position: null,        // null = point de départ de la salle
    lanterns: [],
    flags: {},             // passages ouverts, scènes déjà vues
    inscriptions: [],
    abilities: [],         // pouvoirs, voir data/powers.js
    weapons: [],           // armes trouvées, voir data/weapons.js
    weapon: '',            // arme en main
    items: [],             // trésors ramassés, par identifiant de relique
    vessels: { vie: 0, echo: 0 },
    kills: 0,
    deaths: 0,
    bosses: [],            // gardiens vaincus
    zones: [],
    explored: {},          // salle → numéros des pièces déjà vues, pour la carte
    talks: [],             // répliques déjà entendues, voir data/dialogues.js
    docks: [],             // quais où la barque sait revenir
    ending: '',            // dernier choix fait au fond de l'Abîme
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
  for (const k of ['vie', 'echo']) if (!Number.isInteger(clean.vessels[k])) clean.vessels[k] = 0;
  // Parties commencées avant les armes : l'épée est déjà en main et la voie ouverte.
  if (!clean.weapons.length && clean.lanterns.length) {
    clean.weapons = ['epee'];
    clean.items = [...clean.items, 'epee'];
    clean.flags = { ...clean.flags, 'ronces-seuil': true };
  }
  if (!clean.weapons.includes(clean.weapon)) clean.weapon = clean.weapons[0] ?? '';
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
