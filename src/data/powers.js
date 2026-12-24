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
};

export const POWER_ORDER = Object.keys(POWERS);
