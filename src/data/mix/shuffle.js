// Le Grand Mélange. Une graine, et tout ce que le royaume cachait change de place : un pouvoir
// dans un bocal, une robe sur un autel. Chaque pouvoir qui ouvre un chemin est posé là où l'on
// peut aller sans lui : une partie se finit donc toujours, quelle que soit la graine.
import { KEYS, PLACES, STONE } from './places.js';
import { prize, TREASURE_IDS, WARES, CLOTHES } from './prizes.js';
import { WAYS } from './logic.js';

/** La première arme doit savoir trancher de près : ni l'arc ni le cadran. */
const FAR = ['arc', 'cadran'];
/** L'âge du royaume : il monte d'un cran quand un passage se ferme, et que les mélanges d'avant sont à revoir. */
export const AGE = 2;
const PURSES = [40, 60, 90, 120, 180, 260, 400], PURSE_SHARE = 0.08, TRIES = 200;

/** Un hasard qui se répète : même texte, mêmes tirages. */
export function dice(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  const roll = () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (list) => list[Math.floor(roll() * list.length)];
  const shuffle = (list) => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
  return { roll, pick, shuffle };
}

const NEEDS = new Map(Object.entries(WAYS).map(([id, sets]) => [id, sets.map((s) => (s ? s.split(' ') : [])).map((set) => (set.includes('glas') && !set.includes('onde') ? [...set, 'onde'] : set))]));
/** Les pouvoirs qu'il faut, au plus court, pour y aller. Le Glas se lance avec l'Onde : l'un sans l'autre ne sert à rien. */
export const needs = (id) => NEEDS.get(id) ?? [];
/** Avec ces pouvoirs, atteint-on cette cachette, ou ce gardien ? */
export const within = (id, powers) => !NEEDS.has(id) || NEEDS.get(id).some((set) => set.every((p) => powers.has(p)));

/** Tout ce qu'on finit par savoir faire en ramassant ce qui est déjà posé. */
function gather(table, start) {
  const powers = new Set(start), left = new Map(Object.entries(table).map(([place, word]) => [place, prize(word).power]).filter(([, power]) => KEYS.includes(power)));
  for (let more = true; more;) {
    more = false;
    for (const [place, power] of left) if (within(place, powers)) { powers.add(power); left.delete(place); more = true; }
  }
  return powers;
}

/** Pose chaque pouvoir là où l'on peut aller sans lui, les autres étant encore dans la main. `null` si ça coince. */
function hide(keys, table, { shuffle, pick }) {
  const hand = shuffle(keys);
  while (hand.length) {
    const word = hand.pop(), powers = gather(table, hand.map((k) => prize(k).power));
    const free = PLACES.filter((p) => !table[p.id] && within(p.id, powers));
    if (!free.length) return null;
    table[pick(free).id] = word;
  }
  return table;
}

/** Bat les cartes : { seed, table }, où `table` dit quel lot attend dans quelle cachette. */
export function deal(seed) {
  const luck = dice(seed), { shuffle, pick, roll } = luck;
  const arms = [...TREASURE_IDS, ...WARES].filter((w) => prize(w).weapon), stone = pick(arms.filter((w) => !FAR.includes(prize(w).weapon))), keys = TREASURE_IDS.filter((w) => KEYS.includes(prize(w).power));
  let table = null;
  for (let tries = 0; !table && tries < TRIES; tries++) table = hide(keys, { [STONE]: stone }, luck);
  table ??= { [STONE]: stone, ...Object.fromEntries(keys.map((k) => [k, k])) };          // jamais vu : chaque pouvoir reste chez lui
  const rest = [...TREASURE_IDS, ...WARES].filter((w) => w !== stone && !keys.includes(w)), empty = shuffle(PLACES.filter((p) => !table[p.id]).map((p) => p.id));
  const clothes = shuffle(CLOTHES);
  while (rest.length < empty.length) rest.push(clothes.length && roll() > PURSE_SHARE ? clothes.pop() : `grelots:${pick(PURSES)}`);
  empty.forEach((place, i) => { table[place] = rest[i]; });
  return { seed, table, age: AGE };
}

const SPOTS = new Set(PLACES.map((p) => p.id));
/** Un mélange lu dans une sauvegarde : ce qui n'a pas de sens est oublié, et la cachette retrouve ce qu'elle avait. */
export function sound(mix) {
  if (!mix || typeof mix.seed !== 'string' || !mix.table || typeof mix.table !== 'object') return null;
  return { seed: mix.seed.slice(0, SEED), age: mix.age === AGE ? AGE : 1, table: Object.fromEntries(Object.entries(mix.table).filter(([place, word]) => SPOTS.has(place) && prize(word))) };
}

/**
 * Une partie commencée avant que le royaume ne change : un pouvoir s'y trouve peut-être derrière
 * un passage refermé depuis. On l'échange alors contre un lot qu'Eon peut aller chercher.
 */
export function mend({ mix, abilities, items }) {
  if (mix.age === AGE) return;
  mix.age = AGE;
  const { seed, table } = mix;
  const { shuffle } = dice(seed), full = (id) => !items.includes(`@${id}`);
  for (let moved = true; moved;) {
    moved = false;
    const powers = gather(Object.fromEntries(Object.entries(table).filter(([id]) => full(id))), abilities);
    const lost = PLACES.find((p) => full(p.id) && KEYS.includes(prize(table[p.id])?.power) && !powers.has(prize(table[p.id]).power));
    if (!lost) return;
    const near = shuffle(PLACES.filter((p) => table[p.id] && p.id !== STONE && within(p.id, powers) && !KEYS.includes(prize(table[p.id])?.power))), spot = near.find((p) => full(p.id)) ?? near[0];
    if (!spot) return;
    [table[lost.id], table[spot.id]] = [table[spot.id], table[lost.id]];
    if (!full(spot.id)) items.splice(items.indexOf(`@${spot.id}`), 1);          // tout était déjà vidé : la cachette se remplit
    moved = true;
  }
}

// --- Les graines ----------------------------------------------------------------------------

export const SEED = 32;
const WORDS = [['tisane', 'corneille', 'moufle', 'girouette', 'bougie', 'chaussette', 'marmite', 'phalène', 'bretelle', 'pantoufle', 'lanterne', 'clochette', 'berceuse', 'noisette', 'cuillère', 'chouette'],
  ['bancale', 'tiède', 'perdue', 'polie', 'enrhumée', 'pressée', 'têtue', 'oubliée', 'fêlée', 'rapiécée', 'bavarde', 'timide', 'gauche', 'immense', 'secrète', 'fatiguée']];
/** Une graine qu'on peut dicter au téléphone. */
export const sprout = () => `${WORDS.map((list) => list[Math.floor(Math.random() * list.length)]).join(' ')} ${10 + Math.floor(Math.random() * 90)}`;
/** Ce que quelqu'un a tapé, tel qu'on le retiendra : ni majuscule, ni espace en trop. */
export const plant = (text) => String(text ?? '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N} '-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, SEED).trim();
