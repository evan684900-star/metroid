// Trois façons de souffrir. `harm` : dégâts reçus ; `hp` : vie des ennemis ;
// `parry` : secondes pendant lesquelles le poing pare ;
// `pace` : rythme de leurs attaques ; `pack` : combien osent attaquer en même temps ;
// `breath` : secondes qu'un ennemi souffle au moins entre deux attaques ; `turn` : secondes entre
// le départ d'un ennemi et celui du suivant.
// Face à un gardien : `lull`, ce que durent ses pauses ; `wind`, ce que durent ses élans, donc le temps
// de lire le coup ; `duel`, ce que valent ses coups ; `girth`, sa vie ; `relief`, la part de vie qu'Eon
// reprend quand le gardien change de phase.
export const DIFFICULTY = {
  balade: { name: 'Balade', harm: 0.55, hp: 0.75, pace: 0.8, pack: 1, breath: 1.9, turn: 1.6, lull: 2.6, wind: 1.3, duel: 0.8, girth: 0.85, relief: 0.4, parry: 0.28 },
  aventure: { name: 'Aventure', harm: 1, hp: 1, pace: 1, pack: 2, breath: 1.35, turn: 1.1, lull: 2.1, wind: 1.18, duel: 0.8, girth: 0.85, relief: 0.25, parry: 0.22 },
  abime: { name: 'Abîme', harm: 1.5, hp: 1.25, pace: 1.3, pack: 3, breath: 0.8, turn: 0.45, lull: 1, wind: 1, duel: 1, girth: 1, relief: 0, parry: 0.17 },
};
export const DIFFICULTY_ORDER = Object.keys(DIFFICULTY);
