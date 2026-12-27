// Ce qu'on peut choisir entre deux étages. Trois cartes, jamais deux du même genre si l'on peut.
// Seuls les pouvoirs qui servent à se battre ou à bouger descendent ici : pas de mur à revoir, pas de lampe à porter.
import { dice } from '../mix/shuffle.js';
import { POWERS } from '../powers.js';
import { WEAPONS, WEAPON_ORDER, EDGE } from '../weapons.js';
import { TALISMANS, TALISMAN_ORDER } from '../talismans.js';
import { CURSES, CURSE_IDS } from '../trials.js';
import { PLAYER as P } from '../player.js';

const NEEDS = { gerbe: 'onde', glas: 'onde', faille: 'griffe' };
export const ARTS = ['onde', 'dash', 'saut', 'griffe', 'gerbe', 'glas', 'faille', 'ricochet', 'essor', 'suspens', 'canari'];
/** Talismans qui ne servent à rien ici, ou pas sans le pouvoir qui va avec. */
const IDLE = ['bourse-trouee', 'lunette', 'meche', 'souffleur', 'galibot', 'crible', 'ratelier', 'paume', 'laisse'];
const WITH = { cran: 'suspens', cage: 'canari', battant: 'glas', 'bocal-perce': 'ricochet', coquillage: 'onde', duvet: 'essor' };
const ARMED = ['gant-long', 'metronome', 'allumette', 'ressort'];

const free = (id, data) => !data.abilities.includes(id) && (!NEEDS[id] || data.abilities.includes(NEEDS[id]));
/** Tout ce qui peut sortir, avec ses chances : { kind, id, odds }. */
export function shelf(data, { hp = 1, bare = false } = {}) {
  const list = [], add = (kind, ids, odds) => { for (const id of ids) list.push({ kind, id, odds: odds / ids.length }); };
  add('pouvoir', ARTS.filter((id) => free(id, data)), 3.4);
  if (!bare) add('arme', WEAPON_ORDER.filter((id) => !data.weapons.includes(id)), 1.8);
  add('talisman', TALISMAN_ORDER.filter((id) => !data.charms.includes(id) && !IDLE.includes(id) && !(WITH[id] && !data.abilities.includes(WITH[id])) && !(bare && ARMED.includes(id))), 4);
  if (!bare && data.weapon && EDGE[(data.edge[data.weapon] ?? 0) + 1]) add('pierre', [data.weapon], 1.8);
  add('vie', ['vie'], 1.5);
  if (data.vessels.echo < 6) add('echo', ['echo'], 0.8);
  if (hp < 0.75 && !data.trials.curses.includes('soif')) add('repos', ['repos'], hp < 0.4 ? 2.6 : 1.1);
  add('grelots', ['grelots'], 0.7);
  return list;
}

/** Trois cartes, tirées de `list` ; `key` : ce qui rend ce tirage unique. */
export function draw(list, key, only = null) {
  const { roll } = dice(key), hand = [];
  let left = only ? list.filter((c) => c.kind === only) : list;
  while (hand.length < 3 && left.length) {
    let at = roll() * left.reduce((n, c) => n + c.odds, 0);
    const card = left.find((c) => (at -= c.odds) < 0) ?? left.at(-1);
    hand.push(card);
    const other = left.filter((c) => c !== card && c.kind !== card.kind);
    left = !only && other.length ? other : left.filter((c) => c !== card);
  }
  return hand;
}

const KIND = { pouvoir: 'Pouvoir', arme: 'Arme', talisman: 'Talisman', pierre: 'Affûtage', vie: 'Éclat de vie', echo: 'Éclat d’Echo', repos: 'Repos', grelots: 'Bourse', malediction: 'Malédiction' };
export const worth = (depth) => 90 + depth * 22;
/** Ce qu'on lit sur la carte. */
export function face({ kind, id }, data, depth) {
  const text = {
    pouvoir: () => [id, POWERS[id].name, POWERS[id].text],
    arme: () => [id, WEAPONS[id].name, WEAPONS[id].text],
    talisman: () => [id, TALISMANS[id].name, `${TALISMANS[id].does}. ${TALISMANS[id].text}`],
    pierre: () => { const level = data.edge[id] ?? 0; return [id, `${WEAPONS[id].name}, plus tranchante`, `Dégâts +${Math.round((EDGE[level + 1].power / EDGE[level].power - 1) * 100)} %.`]; },
    vie: () => ['coeur-de-rechange', 'De quoi tenir', `Vie maximale +${P.healthStep}, et ta vie remonte d’autant.`],
    echo: () => ['diapason', 'De quoi chanter', `Echo maximal +${P.echoStep}.`],
    repos: () => ['soin', 'S’asseoir une minute', 'Toute ta vie, tout de suite.'],
    grelots: () => ['grelot', 'Une poignée de grelots', `${worth(depth)} grelots. Il y a une boutique, plus bas.`],
    malediction: () => [CURSES[id].sign, CURSES[id].name, CURSES[id].text],
  }[kind]();
  return { kind, id, label: KIND[kind], sign: text[0], name: text[1], text: text[2] };
}

/** Les malédictions qui restent à prendre. « La Fidèle » n'a pas de sens ici. */
export const woes = ({ trials }) => CURSE_IDS.filter((id) => id !== 'fidele' && !trials.curses.includes(id)).map((id) => ({ kind: 'malediction', id, odds: 1 }));
