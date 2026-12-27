// Ce qu'Eon comprend quand il pousse un obstacle sans avoir de quoi l'ouvrir. Une fois par passage.
export const BARRED = {
  weapon: 'Des ronces, dures comme du fil de fer. Il faudrait une lame.',
  onde: 'Une herse, et un cristal qui attend une voix. Il faut l’Onde spectrale.',
  glas: 'La dalle est fendue, et ça sonne creux dessous. Il faudrait tomber dessus de tout son poids : le Glas, ou une pointe de mineur.',
  dash: 'Un voile d’ombre. On ne le traverse pas en marchant : il faut le Dash abyssal.',
  griffe: 'Une cicatrice, mal refermée. Il faut de quoi la déchirer : la Griffe dimensionnelle.',
  vision: 'Ce mur se souvient de quelque chose. Il faut la Vision des souvenirs.',
  suspens: 'Ça ne s’arrête jamais. Il faudrait arrêter le temps.',
  braise: 'Une toile, épaisse comme un drap. Il faudrait du feu.',
  double: 'Une dalle, une grille, et un seul Eon. Il en faudrait deux.',
};
/** Le pouvoir qu'attend chaque sorte d'obstacle. */
export const POWER_OF = { ronces: 'weapon', herse: 'onde', voile: 'dash', cicatrice: 'griffe', mur: 'vision', hachoir: 'suspens', toile: 'braise', grille: 'double', heure: 'heure', sonnette: 'canari', dalle: 'glas' };
