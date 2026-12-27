// Les pouvoirs, dans l'ordre où le monde les donne.
// `keys` : touche à montrer ; `cost` : Echo dépensé à chaque usage.
export const POWERS = {
  onde: {
    name: 'Onde spectrale', icon: 'relique-onde', cost: 15, key: 'onde',
    text: 'Une note lancée droit devant. Elle traverse les ennemis et réveille les cristaux.',
    damage: 18, speed: 290, life: 0.8, pause: 0.28,
  },
  gerbe: {
    name: 'Gerbe', icon: 'relique-gerbe', late: true, cost: 18, key: 'up+onde',
    text: 'L’Onde, vers le ciel. Une colonne de notes jaillit devant toi : elle fauche ce qui vole, et envoie en l’air ce qui marche.',
    damage: 22, tall: 132, wide: 30, speed: 620, lasts: 0.42, pause: 0.26,
  },
  glas: {
    name: 'Glas', icon: 'relique-glas', cost: 15, key: 'down+onde',
    text: 'En l’air : tu tombes comme une cloche. Rien ne te touche pendant la chute, le sol tremble à l’arrivée, et les dalles fendues cèdent.',
    damage: 24, wide: 62,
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
  faille: {
    name: 'Faille', icon: 'relique-faille', late: true, cost: 20, key: 'down+griffe',
    text: 'Tu laisses une déchirure derrière toi. Refais le geste : tu y reviens d’un trait, et tout ce qui se trouve entre les deux est coupé.',
    damage: 26, lasts: 9, pause: 0.16,
  },
  ricochet: {
    name: 'Ricochet', icon: 'relique-ricochet', cost: 0, key: 'interact…',
    text: 'En l’air, près d’un tir, d’un ennemi ou d’une luciole : le temps se retient. Choisis une direction et lâche. Tu pars d’un côté, l’autre part de l’autre.',
    reach: 40, lasts: 1.1, speed: 440, damage: 12,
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
  // Là-haut
  filin: {
    name: 'Filin', icon: 'relique-filin', late: 3, cost: 0, key: 'interact',
    text: 'En l’air, près d’un anneau : tu t’y suspends. Balance-toi, et lâche en sautant : l’élan t’appartient.',
  },
  plongee: {
    name: 'Plongée', icon: 'relique-plongee', late: 3, cost: 0, key: 'run!',
    text: 'Esquive contre le schiste, dans la direction où il se trouve : tu entres dedans. On y nage comme un poisson, et on en jaillit.',
  },
  autrefois: {
    name: 'Autrefois', icon: 'relique-autrefois', late: 3, cost: 0, key: 'bascule',
    text: 'Là où le temps s’est usé, tu passes d’aujourd’hui à autrefois, sans bouger. Ce qui est tombé était debout, ce qui est fermé était ouvert.',
  },
  // La chanson entière
  canari: {
    name: 'Canari', icon: 'relique-canari', late: 4, cost: 0, key: 'canari',
    text: 'Il chante tant que l’air est bon. S’il se tait, cours. Envoie-le devant : il passe où tu ne passes pas, et tire les clochettes.',
    range: 34, wait: 1.2,
  },
  envers: {
    name: 'Envers', icon: 'relique-envers', late: 4, cost: 0, key: 'bascule',
    text: 'Le haut devient le bas. Le monde se retourne, et tu marches au plafond. Partout où aucun temps ne se cache.',
  },
};

/** Ceux qui prolongent un autre pouvoir : même touche, avec une direction ou au vol. */
export const ARTS = { gerbe: 'onde', glas: 'onde', faille: 'griffe', ricochet: 'interact' };

/** Ceux qui ont une touche à eux et coûtent de l'Echo. */
export const CAST = ['onde', 'griffe', 'vision', 'suspens', 'double', 'canari'];

export const POWER_ORDER = Object.keys(POWERS);
