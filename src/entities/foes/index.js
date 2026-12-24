import { Rampant } from './Rampant.js';
import { Errant } from './Errant.js';
import { Chevalier } from './Chevalier.js';
import { Phalene } from './Phalene.js';
import { Brame } from './Brame.js';
import { Fouisseur } from './Fouisseur.js';
import { Veilleur } from './Veilleur.js';
import { Choriste } from './Choriste.js';
import { Noye } from './Noye.js';
import { Meduse } from './Meduse.js';
import { Duelliste } from './Duelliste.js';
import { Reflet } from './Reflet.js';

export const KINDS = {
  rampant: Rampant, brame: Brame, fouisseur: Fouisseur,                 // bêtes souterraines
  errant: Errant, choriste: Choriste,                                   // esprits errants
  chevalier: Chevalier, duelliste: Duelliste,                           // chevaliers corrompus
  phalene: Phalene, noye: Noye, meduse: Meduse, reflet: Reflet,         // créatures abyssales
  veilleur: Veilleur,                                                   // gardiens anciens
};

/** Fait naître un ennemi décrit par la salle : [espèce, x, y] en tuiles. */
export const spawnFoe = (scene, [kind, x, y]) => new KINDS[kind](scene, x, y);
