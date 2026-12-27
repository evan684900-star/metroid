// Qui peut monter à l'assaut dans le Puits : ce que chacun coûte au budget d'une vague, et à partir
// de quel étage. Ceux qui ont besoin d'un mur, d'un rail ou d'un étang restent chez eux.
export const FOLK = {
  rampant: [1, 1], errant: [1, 1], phalene: [1, 1], mouche: [1, 3], escarbille: [1.5, 5], meche: [1.5, 6],
  fouisseur: [2, 1], choriste: [2, 2], noye: [2, 2], ombre: [2, 3], remontoir: [2.5, 4], matou: [2, 3], masque: [2, 6], index: [2.5, 11], martelet: [3, 8],
  pantin: [3, 6], brame: [3.5, 2], chevalier: [4, 3], veilleur: [4.5, 4], duelliste: [4.5, 5], girouette: [4, 8], reverbere: [4.5, 6], cribleur: [5, 8], huissier: [5, 9], etancon: [5, 8], estoupee: [6, 9],
};
export const FLIES = ['phalene', 'mouche', 'escarbille', 'masque'];
/** À partir d'ici, on ne se soucie plus de qui vient d'où. */
export const MIXED = 11;
