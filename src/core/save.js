// La sauvegarde : trois parties, chacune dans son emplacement. La première garde la
// clé d'origine, pour que les parties commencées avant les emplacements restent là.
import { storage } from './storage.js';

const VERSION = 1;
export const SLOTS = [1, 2, 3];
const keyOf = (slot) => (slot === 1 ? 'save' : `save-${slot}`);

// `room` et `position` : le dernier point sûr (lanterne ou entrée de salle), où l'on
// renaît. `spot` : l'endroit exact où Eon se tenait, où l'on reprend la partie.
function blank() {
  return {
    version: VERSION,
    playTime: 0,
    room: 'seuil',
    position: null,        // null = point de départ de la salle
    spot: null,            // { x, y, hp, echo }, dans la même salle ; null = reprendre au point sûr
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
    quests: {},            // quête → nombre d'étapes faites, voir data/quests.js
    ending: '',            // dernier choix fait au fond de l'Abîme
  };
}

const finite = (o, keys) => !!o && keys.every((k) => Number.isFinite(o[k]));

/** Rend une partie lisible, même ancienne ou abîmée ; `null` si ce n'en est pas une. */
export function normalize(raw) {
  if (!raw || typeof raw !== 'object' || raw.version !== VERSION) return null;
  const clean = blank();
  for (const key of Object.keys(clean)) {
    const value = raw[key];
    if (value === undefined || value === null) continue;
    if (Array.isArray(clean[key]) !== Array.isArray(value)) continue;
    if (clean[key] !== null && typeof clean[key] !== typeof value) continue;
    clean[key] = value;
  }
  if (!finite(clean.position, ['x', 'y'])) clean.position = null;
  if (!finite(clean.spot, ['x', 'y', 'hp', 'echo'])) clean.spot = null;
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

function use(slot) { save.slot = slot; storage.write('last', slot); }

export const save = {
  data: blank(),
  slot: 1,
  persistent: true,

  peek(slot) { return normalize(storage.read(keyOf(slot))); },
  /** Emplacement à reprendre : le dernier joué, sinon le premier occupé, sinon `null`. */
  get last() {
    const slot = storage.read('last');
    return [slot, ...SLOTS].find((s) => SLOTS.includes(s) && this.peek(s)) ?? null;
  },
  /** Premier emplacement libre, ou `null`. */
  get free() { return SLOTS.find((s) => !this.peek(s)) ?? null; },

  reset(slot = 1) { use(slot); this.data = blank(); this.commit(); },
  load(slot) {
    const found = this.peek(slot);
    if (found) { use(slot); this.data = found; }
    return found !== null;
  },
  erase(slot) { storage.remove(keyOf(slot)); },
  /** Range une partie venue d'ailleurs. */
  adopt(slot, data) { return storage.write(keyOf(slot), data); },
  commit() { this.persistent = storage.write(keyOf(this.slot), this.data); return this.persistent; },
};
