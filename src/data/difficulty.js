// Trois façons de souffrir. `harm` : dégâts reçus ; `hp` : vie des ennemis ;
// `pace` : rythme de leurs attaques ; `pack` : combien osent attaquer en même temps.
export const DIFFICULTY = {
  balade: { name: 'Balade', harm: 0.55, hp: 0.75, pace: 0.8, pack: 1 },
  aventure: { name: 'Aventure', harm: 1, hp: 1, pace: 1, pack: 2 },
  abime: { name: 'Abîme', harm: 1.5, hp: 1.25, pace: 1.3, pack: 4 },
};
export const DIFFICULTY_ORDER = Object.keys(DIFFICULTY);
