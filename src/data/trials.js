// Les règles qu'on s'impose avant de partir. Un vœu change la façon de jouer ; une malédiction
// la rend plus dure. `weight` : ce qu'elle pèse, donc ce qu'elle rapporte en grelots, tout du long.
import { BELT } from './weapons.js';

export const VOWS = {
  once: { sign: 'tombe', weight: 3, name: 'Une seule vie', text: 'Tomber, c’est la fin de la partie. Il restera une tombe à ton prénom, là où c’est arrivé.' },
  fists: { sign: 'poing', weight: 3, name: 'Poings nus', text: 'Aucune arme en main, jamais. Frapper, c’est parer : tu gagnes en rendant les coups et en renvoyant ce qui vole.' },
};
export const CURSES = {
  soif: { sign: 'soif', weight: 3, name: 'La Soif', text: 'Rien ne te soigne, sauf une lanterne.' },
  hate: { sign: 'hate', weight: 3, name: 'La Hâte', text: 'Les ennemis n’attendent plus leur tour, et ils courent.' },
  verre: { sign: 'verre', weight: 3, name: 'Le Verre', text: 'Chaque coup reçu fait deux fois plus mal.' },
  noir: { sign: 'bougie-cire', weight: 2, name: 'Le Noir', text: 'Le royaume s’éteint. Tu ne vois plus que ce que tu touches presque.' },
  meute: { sign: 'meute', weight: 2, name: 'La Meute', text: 'Personne ne vient seul. Ils sont deux, à chaque fois.' },
  fidele: { sign: 'chaine', weight: 1, name: 'La Fidèle', text: 'Ta première arme ne lâchera plus ta main. Les autres resteront au râtelier.' },
  avare: { sign: 'bourse-noire', weight: 1, name: 'L’Avare', text: 'Tout coûte moitié plus cher, et les grelots perdus en tombant ne reviennent pas.' },
};
export const CURSE_IDS = Object.keys(CURSES), VOW_IDS = Object.keys(VOWS);
export const BOUNTY = 0.12;          // grelots en plus, par point de poids
export const MOST = 99;              // tours de royaume qu'on compte

export const free = () => ({ once: false, fists: false, curses: [], cycle: 0, kept: 0 });
/** Des règles propres, quoi qu'on lui donne. À mains nues, il n'y a pas d'arme à qui rester fidèle. */
export function fair(raw) {
  const clean = free(), whole = (n) => (Number.isInteger(n) ? Math.min(MOST, Math.max(0, n)) : 0);
  if (!raw || typeof raw !== 'object') return clean;
  for (const id of VOW_IDS) clean[id] = raw[id] === true;
  if (Array.isArray(raw.curses)) clean.curses = CURSE_IDS.filter((id) => raw.curses.includes(id) && !(id === 'fidele' && clean.fists));
  clean.cycle = whole(raw.cycle);
  clean.kept = whole(raw.kept);
  return clean;
}

export const weigh = ({ curses }) => curses.reduce((n, id) => n + CURSES[id].weight, 0);
/** Le poids de tout ce qu'on s'est imposé, vœux compris. */
export const burden = (trials) => weigh(trials) + VOW_IDS.reduce((n, id) => n + (trials[id] ? VOWS[id].weight : 0), 0);
export const HEAVIEST = CURSE_IDS.filter((id) => id !== 'fidele').reduce((n, id) => n + CURSES[id].weight, 0);

/** Ce que les règles font aux ennemis : des facteurs sur data/difficulty.js (`pack` s'ajoute). */
export const BENDS = {
  hate: { pace: 1.7, breath: 0.5, turn: 0.5, lull: 0.6, wind: 0.76, pack: 1 },
  verre: { harm: 2 },
  meute: { pack: 1 },
};
/** Un royaume déjà fini `n` fois : tout y est plus dur, un peu plus à chaque tour. */
export const again = (n) => (n ? { hp: 1.6 + 0.3 * (n - 1), girth: 1.3 + 0.2 * (n - 1), harm: 1.35 + 0.15 * (n - 1), pace: 1.15, breath: 0.85, turn: 0.8, lull: 0.82, wind: 0.94 } : {});

/** Ses mains savent déjà : pas de leçon, pas de rappels. */
export const SEASONED = { lecon: true, paume: true, soin: true, bestiaire: true };

/** Ce qu'on emporte d'un royaume fini dans le suivant : tout ce qui se porte, rien de ce qui ouvre des portes. */
export function heirloom(old) {
  const copy = structuredClone(old), { weapons, edge, charms, sewn, owned, worn, grelots, beasts, said } = copy, belt = copy.belt.slice(0, BELT);
  return {
    name: old.name, weapons, belt, weapon: old.weapon || belt[0] || '', edge, charms, sewn, owned, worn, grelots, beasts, said,
    thread: old.thread,
    flags: { ...SEASONED },
    trials: { cycle: Math.min(MOST, old.trials.cycle + 1), kept: Math.min(MOST, Math.max(old.trials.kept, old.bosses.length)) },
  };
}
