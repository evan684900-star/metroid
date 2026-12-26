// Les nuits : tous les gardiens déjà vaincus, l'un derrière l'autre, sans dormir.
// `loud` : plus forts que l'original, comme au Théâtre ; `rest` : part de vie rendue entre deux
// gardiens ; `needs` : la nuit à finir d'abord ; `purse` : grelots de la première fois, par gardien.
import { ENCORES } from './treize/encores.js';

export const LEAST = 3;      // gardiens vaincus avant que la nuit s'ouvre
export const NIGHTS = {
  longue: { name: 'La Longue Nuit', sign: 'sablier', loud: false, rest: 0.4, purse: 90, text: 'Tous les gardiens que tu as vaincus, l’un derrière l’autre. Entre deux, à peine le temps de souffler.' },
  noire: { name: 'La Nuit noire', sign: 'chardon', loud: true, rest: 0.15, purse: 160, needs: 'longue', text: 'Les mêmes, plus forts que dans tes souvenirs. Personne ne te rendra ta vie, sauf un peu, et de mauvaise grâce.' },
};
export const NIGHT_IDS = Object.keys(NIGHTS);
/** Ceux qui viendront, dans l'ordre de l'histoire. */
export const roster = (data) => ENCORES.filter((e) => data.bosses.includes(e.id));
