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
import { fosse } from './fosse.js';
import { mer } from './mer.js';
import { corons, jadis } from './corons.js';
import { clocher } from './clocher.js';
import { mure } from './mure.js';
import { envers } from './envers.js';
import { remontee } from './remontee.js';
import { grow } from './treize.js';
import { UPSTAIRS, UNDERNEATH } from './la-haut.js';

/** Toutes les salles du monde, par identifiant. `map` : leur place sur la carte, en tuiles. */
export const ROOMS = Object.fromEntries([seuil, reliquaire, foret, mines, cathedrale, lac, royaume, coeur, vents, rouage, ville, theatre, chambre, fosse, mer, corons, jadis, clocher, mure, envers, remontee].map((room) => [room.id, grow(room, UPSTAIRS, UNDERNEATH)]));
/** Celles qui n'existent qu'à partir d'un acte. */
export const LATE = { vents: 2, rouage: 2, ville: 2, theatre: 2, chambre: 2, fosse: 3, mer: 3, corons: 3, 'corons-jadis': 3, clocher: 3, mure: 4, envers: 4, remontee: 4 };
