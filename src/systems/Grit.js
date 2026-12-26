import { settings } from '../core/settings.js';

const SPARE = 0.07;           // ce que chaque défaite retire aux coups suivants
const LEAST = 0.65;
const losses = new Map();     // gardien → combats perdus depuis l'ouverture du jeu

/** À force de tomber contre le même gardien, Eon apprend à encaisser. Sauf en Abîme : là, on l'a cherché. */
export const grit = (id) => (settings.is('difficulty', 'abime') ? 1 : Math.max(LEAST, 1 - SPARE * (losses.get(id) ?? 0)));
export function lost(id) { losses.set(id, (losses.get(id) ?? 0) + 1); }
export const defeats = (id) => losses.get(id) ?? 0;
