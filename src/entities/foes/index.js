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
import { Milan } from './treize/Milan.js';
import { Girouette } from './treize/Girouette.js';
import { Remontoir } from './treize/Remontoir.js';
import { Mouche } from './treize/Mouche.js';
import { Ombre } from './treize/Ombre.js';
import { Reverbere } from './treize/Reverbere.js';
import { Pantin } from './treize/Pantin.js';
import { Masque } from './treize/Masque.js';
import { Berline } from './saga/Berline.js';
import { Escarbille } from './saga/Escarbille.js';
import { Squale } from './saga/Squale.js';
import { Cribleur } from './saga/Cribleur.js';
import { Huissier } from './saga/Huissier.js';
import { Corneille } from './saga/Corneille.js';
import { Martelet } from './saga/Martelet.js';
import { Gargouille } from './saga/Gargouille.js';
import { Meche } from './saga/Meche.js';
import { Estoupee } from './saga/Estoupee.js';
import { Index } from './saga/Index.js';
import { Chute } from './saga/Chute.js';
import { Urne } from './guet/Urne.js';
import { Girandole } from './guet/Girandole.js';
import { Matou } from './guet/Matou.js';
import { Effraie } from './guet/Effraie.js';
import { Etancon } from './guet/Etancon.js';
import { Renverse } from './guet/Renverse.js';

export const KINDS = {
  rampant: Rampant, brame: Brame, fouisseur: Fouisseur,                 // bêtes souterraines
  errant: Errant, choriste: Choriste,                                   // esprits errants
  chevalier: Chevalier, duelliste: Duelliste,                           // chevaliers corrompus
  phalene: Phalene, noye: Noye, meduse: Meduse, reflet: Reflet,         // créatures abyssales
  veilleur: Veilleur,                                                   // gardiens anciens
  milan: Milan, girouette: Girouette,                                   // la treizième heure : les Hauts Vents
  remontoir: Remontoir, mouche: Mouche,                                 // le Grand Rouage
  ombre: Ombre, reverbere: Reverbere,                                   // la Ville sans Fenêtres
  pantin: Pantin, masque: Masque,                                       // le Théâtre des Ombres
  berline: Berline, escarbille: Escarbille,                             // Là-haut : la Fosse 13
  squale: Squale, cribleur: Cribleur,                                   // la Mer Noire
  huissier: Huissier, corneille: Corneille,                             // les Corons
  martelet: Martelet, gargouille: Gargouille,                           // le Clocher
  meche: Meche, estoupee: Estoupee,                                     // la chanson entière : le Quartier Muré
  index: Index, chute: Chute,                                           // l'Envers
  urne: Urne, girandole: Girandole, matou: Matou,                             // les guetteurs, qu'on prend pour le décor
  effraie: Effraie, etancon: Etancon, renverse: Renverse,
};

/** Fait naître un ennemi décrit par la salle : [espèce, x, y] en tuiles. */
export const spawnFoe = (scene, [kind, x, y]) => new KINDS[kind](scene, x, y);
