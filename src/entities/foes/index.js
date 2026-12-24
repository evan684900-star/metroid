import { Rampant } from './Rampant.js';
import { Errant } from './Errant.js';
import { Chevalier } from './Chevalier.js';

const KINDS = { rampant: Rampant, errant: Errant, chevalier: Chevalier };

/** Fait naître un ennemi décrit par la salle : [espèce, x, y] en tuiles. */
export const spawnFoe = (scene, [kind, x, y]) => new KINDS[kind](scene, x, y);
