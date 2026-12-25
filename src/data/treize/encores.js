// Les représentations : au Théâtre, le Souffleur rejoue un gardien vaincu, « de mémoire ».
// `room` : le vrai lieu du combat, vu en rêve ; `purse` : grelots de la première fois.
export const ENCORES = [
  { id: 'gardien', room: 'mines', title: 'Le Gardien, ou la Relève', purse: 260 },
  { id: 'reine', room: 'foret', title: 'La Reine, ou Deux Assiettes', purse: 280 },
  { id: 'devoreur', room: 'lac', title: 'Le Dévoreur, ou la Dictée', purse: 300 },
  { id: 'silence', room: 'cathedrale', title: 'Le Chevalier, ou l’Ordre', purse: 340 },
  { id: 'coeur', room: 'coeur', title: 'Le Cœur, ou la Deuxième Voix', purse: 480 },
  { id: 'nourrice', room: 'vents', title: 'La Nourrice, ou l’Heure du coucher', purse: 360 },
  { id: 'horloger', room: 'rouage', title: 'L’Horloger, ou Une de trop', purse: 380 },
  { id: 'allumeur', room: 'ville', title: 'L’Allumeur, ou Quarante réverbères', purse: 400 },
  { id: 'maitre-fil', room: 'theatre', title: 'Maître Fil, ou la Doublure', purse: 420 },
  { id: 'hier', room: 'chambre', title: 'Le Roi d’Hier, ou « Mm »', purse: 700 },
];
/** De mémoire, on joue plus fort : plus de vie, plus de poids, moins de pauses. */
export const LOUDER = { hp: 1.3, power: 1.2, rest: 0.72 };
