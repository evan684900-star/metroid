// Les pouvoirs, dans l'ordre où le monde les donne.
// `keys` : touche à montrer ; `cost` : Echo dépensé à chaque usage.
export const POWERS = {
  onde: {
    name: 'Onde spectrale', icon: 'relique-onde', cost: 15, key: 'onde',
    text: 'Une note lancée droit devant. Elle traverse les ennemis et réveille les cristaux.',
    damage: 18, speed: 290, life: 0.8, pause: 0.28,
  },
  dash: {
    name: 'Dash abyssal', icon: 'relique-dash', cost: 0, key: 'run!',
    text: 'L’esquive devient un trait d’ombre, même en l’air. Rien ne te touche, et les voiles te laissent passer.',
  },
  saut: {
    name: 'Double saut', icon: 'relique-saut', cost: 0, key: 'jump',
    text: 'Un second élan, pris sur le vide. Il revient dès que tu touches un sol ou un mur.',
  },
  griffe: {
    name: 'Griffe dimensionnelle', icon: 'relique-griffe', cost: 20, key: 'griffe',
    text: 'Trois entailles dans l’air lui-même. Les murs déjà blessés ne résistent pas.',
    damage: 11, box: [4, 64, 56, -4], pause: 0.4,
  },
  vision: {
    name: 'Vision des souvenirs', icon: 'relique-vision', cost: 20, key: 'vision',
    text: 'Pendant quelques secondes, tu vois ce qui était là avant. Et tu peux marcher dessus.',
    lasts: 9, pause: 0.3,
  },
  // Les pouvoirs de la treizième heure
  essor: {
    name: 'Essor', icon: 'relique-essor', late: true, cost: 0, key: 'jump…',
    text: 'Garde le saut appuyé en tombant : ton écharpe se gonfle. Là où l’air monte, tu montes avec lui.',
  },
  suspens: {
    name: 'Suspens', icon: 'relique-suspens', late: true, cost: 30, key: 'suspens',
    text: 'Le temps retient son souffle. Tout s’arrête, sauf toi : les presses, les lames, et ceux qui te cherchent.',
    lasts: 3.4, pause: 0.12,
  },
  braise: {
    name: 'Braise', icon: 'relique-braise', late: true, cost: 0, key: null,
    text: 'Passe près d’un feu : ton auréole le garde un moment. Elle brûle les toiles, allume les braseros et donne un corps aux ombres. L’eau la souffle.',
    lasts: 15,
  },
  double: {
    name: 'Double', icon: 'relique-double', late: true, cost: 15, key: 'double',
    text: 'Joue une scène, puis appuie encore : tu reviens au départ, et un écho de toi la rejoue. À deux, on tient deux portes.',
    lasts: 9, pause: 0,
  },
};

/** Ceux qui ont une touche à eux et coûtent de l'Echo. */
export const CAST = ['onde', 'griffe', 'vision', 'suspens', 'double'];

export const POWER_ORDER = Object.keys(POWERS);
