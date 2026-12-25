import { seuil } from './seuil.js';
import { reliquaire } from './reliquaire.js';
import { foret } from './foret.js';
import { mines } from './mines.js';
import { cathedrale } from './cathedrale.js';
import { lac } from './lac.js';
import { royaume } from './royaume.js';
import { coeur } from './coeur.js';
import { vents } from './vents.js';
import { rouage } from './rouage.js';
import { ville } from './ville.js';
import { theatre } from './theatre.js';
import { chambre } from './chambre.js';
import { grow } from './treize.js';

/** Toutes les salles du monde, par identifiant. `map` : leur place sur la carte, en tuiles. */
export const ROOMS = Object.fromEntries([seuil, reliquaire, foret, mines, cathedrale, lac, royaume, coeur, vents, rouage, ville, theatre, chambre].map((room) => [room.id, grow(room)]));
/** Celles qui n'existent qu'à la treizième heure. */
export const LATE = ['vents', 'rouage', 'ville', 'theatre', 'chambre'];
