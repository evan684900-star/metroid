// La sauvegarde : trois parties, chacune dans son emplacement. La première garde la
// clé d'origine, pour que les parties commencées avant les emplacements restent là.
// Chacune est rangée sous scellés (seal.js), avec un double : si quelqu'un y touche hors
// du jeu, son sceau casse et c'est le double qui sert.
import { storage } from './storage.js';
import { seal, unseal } from './seal.js';
import { tame } from './legacy.js';
import { BELT, EDGE } from '../data/weapons.js';
import { BOSS_STATS } from '../data/bosses.js';
import { TALISMANS, STITCHES } from '../data/talismans.js';
import { WARDROBE } from '../data/wardrobe.js';
import { sound, mend } from '../data/mix/shuffle.js';
import { recall } from '../data/bestiary.js';
import { SEASONED, fair, free, heirloom } from '../data/trials.js';
import { plumb } from '../data/pit/depth.js';

/** Dans le Puits, Dame Mitaine sert sans raconter sa vie. */
const MANNERS = [...[1, 2, 3, 4, 5, 6].map((n) => `mitaine-${n}`), 'mitaine-s1', 'mitaine-t1'];
const VERSION = 1;
export const SLOTS = [1, 2, 3];
export const PIT = 'puits';          // la descente en cours, dans son coin : ce n'est pas une partie
const keyOf = (slot) => (slot === 1 ? 'save' : `save-${slot}`), twinOf = (slot) => `${keyOf(slot)}-double`;

// `room` et `position` : le dernier point sûr (lanterne ou entrée de salle), où l'on
// renaît. `spot` : l'endroit exact où Eon se tenait, où l'on reprend la partie.
function blank() {
  return {
    version: VERSION,
    name: null,            // prénom du joueur, demandé par l'Enfant ; '' = il préfère le garder pour lui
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
    belt: [],              // armes à la ceinture, quatre au plus
    edge: {},              // arme → niveau d'affûtage
    grelots: 0,            // la monnaie
    bundle: null,          // { room, x, y, amount } : grelots laissés là où Eon est tombé
    charms: [],            // talismans possédés, voir data/talismans.js
    sewn: [],              // talismans cousus
    thread: 0,             // points de couture achetés
    owned: [],             // garde-robe : 'rayon:pièce', voir data/wardrobe.js
    worn: {},              // rayon → pièce portée
    items: [],             // trésors ramassés, par identifiant de relique
    vessels: { vie: 0, echo: 0 },
    kills: 0,
    beasts: {},            // créature → combien de vaincues ; 0 = seulement croisée, pour le bestiaire
    deaths: 0,
    bosses: [],            // gardiens vaincus
    zones: [],
    explored: {},          // salle → numéros des pièces déjà vues, pour la carte
    talks: [],             // répliques déjà entendues, voir data/dialogues.js
    said: {},              // réplique → geste choisi, voir data/replies.js
    docks: [],             // quais où la barque sait revenir
    quests: {},            // quête → nombre d'étapes faites, voir data/quests.js
    chronicle: [],         // pages d'histoire, dans l'ordre où on les a vécues, voir data/chronicle.js
    playedAt: 0,           // quand on a joué pour la dernière fois : au retour, « Jusqu'ici… »
    ending: '',            // dernier choix fait au fond de l'Abîme
    times: {},             // gardien → temps de jeu quand il est tombé
    encores: [],           // gardiens revaincus de mémoire, au Théâtre
    mix: null,             // { seed, table } : partie au Grand Mélange, voir data/mix/shuffle.js
    pit: null,             // la descente en cours, dans l'emplacement du Puits (data/pit/depth.js)
    trials: free(),        // règles choisies en commençant : vœux, malédictions, tours de royaume (data/trials.js)
  };
}

export const NAME = 16;    // lettres d'un prénom, au plus
/** Un prénom propre : des lettres, des chiffres, et ce qui les relie. */
export const tidy = (text) => String(text ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} '’.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME).trim();

const finite = (o, keys) => !!o && keys.every((k) => Number.isFinite(o[k]));

/** Bourse, ceinture, talismans et garde-robe : rien d'inconnu, rien en trop. */
function trade(clean, raw) {
  // Parties commencées avant les grelots : les gardiens déjà vaincus paient leur dette, et rendent leur coiffe.
  if (raw.grelots === undefined) {
    clean.grelots = clean.bosses.reduce((n, id) => n + (BOSS_STATS[id]?.purse ?? 0), 0);
    for (const [id, hat] of Object.entries(WARDROBE.coiffe.items)) if (clean.bosses.includes(hat.boss)) clean.owned.push(`coiffe:${id}`);
  }
  if (!Number.isFinite(clean.grelots) || clean.grelots < 0) clean.grelots = 0;
  if (!finite(clean.bundle, ['x', 'y', 'amount'])) clean.bundle = null;
  if (clean.trials.fists) clean.belt = [];
  else clean.belt = [...new Set([...clean.belt, ...(raw.belt ? [] : clean.weapons)])].filter((id) => clean.weapons.includes(id)).slice(0, BELT);
  if (clean.weapon && !clean.belt.includes(clean.weapon)) clean.belt = [clean.weapon, ...clean.belt].slice(0, BELT);
  for (const [id, level] of Object.entries(clean.edge)) if (!EDGE[level]) delete clean.edge[id];
  clean.charms = clean.charms.filter((id) => TALISMANS[id]);
  let room = clean.pit ? Infinity : STITCHES + clean.bosses.length + clean.thread + clean.trials.kept;      // au fond du Puits, on coud tout
  clean.sewn = [...new Set(clean.sewn)].filter((id) => clean.charms.includes(id) && (room -= TALISMANS[id].cost) >= 0);
  for (const [slot, id] of Object.entries(clean.worn)) if (!WARDROBE[slot]?.items[id] || (id !== WARDROBE[slot].start && !clean.owned.includes(`${slot}:${id}`))) delete clean.worn[slot];
}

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
  clean.name = typeof clean.name === 'string' ? tidy(clean.name) : null;
  for (const k of ['vie', 'echo']) if (!Number.isInteger(clean.vessels[k])) clean.vessels[k] = 0;
  // Parties commencées avant les armes : l'épée est déjà en main et la voie ouverte.
  if (raw.weapons === undefined && clean.lanterns.length) {
    clean.weapons = ['epee'];
    clean.items = [...clean.items, 'epee'];
    clean.flags = { ...clean.flags, 'ronces-seuil': true };
  }
  clean.trials = fair(raw.trials);
  clean.pit = plumb(raw.pit);
  if (clean.trials.fists) Object.assign(clean, { weapon: '', belt: [] });
  else if (!clean.weapons.includes(clean.weapon)) clean.weapon = clean.weapons[0] ?? '';
  clean.beasts = Object.fromEntries(Object.entries(clean.beasts).filter(([, n]) => Number.isInteger(n) && n >= 0));
  if (!raw.beasts) clean.beasts = recall(clean);            // d'avant le bestiaire
  clean.mix = sound(clean.mix);
  if (clean.mix) mend(clean);
  trade(clean, raw);
  return clean;
}

/** Ouvre ce qui était rangé : une partie scellée, une partie en clair d'avant les scellés, ou `null`. */
export const unwrap = (kept) => normalize(typeof kept === 'string' ? unseal(kept) : tame(kept));

let doubled = 0;           // dernière écriture du double
const DOUBLE = 60e3;

function use(slot) { save.slot = slot; save.over = false; doubled = 0; if (SLOTS.includes(slot)) storage.write('last', slot); }

export const save = {
  data: blank(),
  slot: 1,
  over: false,             // la partie en cours est finie pour de bon : plus rien ne s'écrit
  persistent: true,

  peek(slot) { return unwrap(storage.read(keyOf(slot))) ?? (this.broken(slot) ? unwrap(storage.read(twinOf(slot))) : null); },
  /** Il y a quelque chose dans cet emplacement, mais son sceau est brisé. */
  broken(slot) { const kept = storage.read(keyOf(slot)); return kept !== null && !unwrap(kept); },
  /** Emplacement à reprendre : le dernier joué, sinon le premier occupé, sinon `null`. */
  get last() {
    const slot = storage.read('last');
    return [slot, ...SLOTS].find((s) => SLOTS.includes(s) && this.peek(s)) ?? null;
  },
  /** Au moins un emplacement n'est pas libre, même s'il ne contient plus rien de lisible. */
  get any() { return SLOTS.some((s) => this.peek(s) || this.broken(s)); },
  /** Premier emplacement libre, ou `null`. */
  get free() { return SLOTS.find((s) => !this.peek(s) && !this.broken(s)) ?? null; },

  /**
   * Commence une partie ; `mix` : un tirage du Grand Mélange ; `trials` : les règles choisies ; `old` : la partie
   * finie dont on emporte le bagage ; `pit`, `dress` : une descente, et de quoi s'habiller. Au Grand Mélange, la première lanterne y brûle déjà : avec des
   * pouvoirs dans le désordre, on peut tomber là d'où l'on ne remonte pas, et la carte doit toujours en tirer Eon.
   */
  reset(slot = 1, { mix = null, trials = {}, old = null, pit = null, dress = null } = {}) {
    use(slot);
    const bag = old ? heirloom(old) : { ...dress }, rules = fair({ ...trials, ...bag.trials });
    this.data = { ...blank(), ...bag, mix, pit: plumb(pit), ...(pit && { talks: [...MANNERS], flags: { ...SEASONED } }), trials: rules, ...(mix && { lanterns: ['nef'] }), ...(rules.fists && { weapon: '', belt: [] }) };
    this.commit();
  },
  load(slot) {
    const found = this.peek(slot);
    if (found) { use(slot); this.data = found; storage.write(twinOf(slot), seal(found)); }
    return found !== null;
  },
  erase(slot) { storage.remove(keyOf(slot)); storage.remove(twinOf(slot)); },
  /** Range une partie venue d'ailleurs. */
  adopt(slot, data) { const kept = seal(data); storage.write(twinOf(slot), kept); return storage.write(keyOf(slot), kept); },
  /** Une seule vie, et elle est finie : l'emplacement se libère, et rien ne le remplira dans notre dos. */
  bury() { this.over = true; this.erase(this.slot); },
  commit() {
    if (this.over) return this.persistent;
    this.data.playedAt = Date.now();
    const kept = seal(this.data);
    if (Date.now() - doubled > DOUBLE) { doubled = Date.now(); storage.write(twinOf(this.slot), kept); }
    this.persistent = storage.write(keyOf(this.slot), kept);
    return this.persistent;
  },
};
