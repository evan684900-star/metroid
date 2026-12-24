// Les armes d'Eon. Tout l'équilibrage est ici.
//
// Un coup (`move`) : `anim` = suite d'images de la planche d'armes ;
//   power  : multiplie les dégâts de l'arme        push    : recul infligé
//   box    : zone touchée [arrière, avant, haut, bas], en pixels depuis les pieds
//   hit    : moment où la lame touche (0 à 1)      next    : à partir de quand on peut enchaîner
//   lunge  : élan donné à Eon                      stagger : ce que le coup retire à l'équilibre de l'ennemi
//   slash  : tracé lumineux [forme, x, y, taille]
export const WEAPONS = {
  epee: {
    name: 'Épée ancienne', icon: 'arme-epee', sound: 'swing-epee',
    text: 'Fidèle et équilibrée. Le troisième coup repousse, le coup chargé fauche tout autour.',
    damage: 12, crit: 0.12, critPower: 1.8, echo: 6, mobility: 0.55, charge: 0.42,
    colors: [0xffffff, 0xffe9b0, 0xe0a24a, 0x8a5a34],
    chain: [
      { anim: 'epee-1', power: 1, box: [6, 46, 50, 0], hit: [0.3, 0.6], next: 0.6, lunge: 80, push: 70, stagger: 1, slash: ['taille', 4, 22, 44] },
      { anim: 'epee-2', power: 1, box: [6, 46, 50, 0], hit: [0.3, 0.6], next: 0.6, lunge: 80, push: 70, stagger: 1, slash: ['remonte', 4, 22, 44] },
      { anim: 'epee-3', power: 1.6, box: [8, 50, 54, -2], hit: [0.36, 0.62], next: 0.78, lunge: 150, push: 190, stagger: 2, slash: ['taille', 6, 22, 50], heavy: true },
    ],
    up: { anim: 'epee-haut', power: 1.1, box: [26, 32, 74, 14], hit: [0.25, 0.65], next: 0.7, push: 40, stagger: 1, slash: ['dome', 0, 24, 44] },
    air: { anim: 'epee-air', power: 1, box: [10, 46, 50, -8], hit: [0.25, 0.65], next: 0.65, push: 80, stagger: 1, slash: ['taille', 3, 22, 44] },
    down: { anim: 'epee-bas', power: 1, box: [16, 18, 14, -32], hit: [0.15, 1], next: 0.9, push: 20, stagger: 1, slash: ['plongeon', 0, 2, 38] },
    heavy: { anim: 'epee-charge', power: 2.8, box: [50, 52, 44, -2], hit: [0.25, 0.85], next: 0.9, push: 220, stagger: 4, slash: ['ronde', 0, 20, 52], heavy: true },
  },

  spectrale: {
    name: 'Lame spectrale', icon: 'arme-spectrale', sound: 'swing-spectrale',
    text: 'Presque rien dans la main. Quatre coups d’une traite et des critiques fréquents.',
    damage: 8, crit: 0.24, critPower: 2, echo: 4, mobility: 0.85, charge: 0.34,
    colors: [0xffffff, 0xc4fff2, 0x4fd0c8, 0x1d6b86],
    chain: [
      { anim: 'spectrale-1', power: 1, box: [4, 44, 46, 0], hit: [0.25, 0.65], next: 0.55, lunge: 70, push: 35, stagger: 0.7, slash: ['taille', 3, 22, 42] },
      { anim: 'spectrale-2', power: 1, box: [4, 44, 46, 0], hit: [0.25, 0.65], next: 0.55, lunge: 70, push: 35, stagger: 0.7, slash: ['remonte', 3, 22, 42] },
      { anim: 'spectrale-3', power: 1, box: [4, 48, 34, 8], hit: [0.25, 0.65], next: 0.55, lunge: 110, push: 35, stagger: 0.7, slash: ['estoc', 6, 20, 48] },
      { anim: 'spectrale-4', power: 1.9, box: [8, 48, 54, -2], hit: [0.3, 0.62], next: 0.75, lunge: 170, push: 150, stagger: 1.6, slash: ['taille', 5, 22, 48], heavy: true },
    ],
    up: { anim: 'spectrale-haut', power: 1, box: [24, 30, 72, 14], hit: [0.2, 0.65], next: 0.65, push: 30, stagger: 0.7, slash: ['dome', 0, 24, 42] },
    air: { anim: 'spectrale-air', power: 1, box: [8, 44, 46, -8], hit: [0.2, 0.65], next: 0.55, push: 40, stagger: 0.7, slash: ['remonte', 3, 20, 42] },
    down: { anim: 'spectrale-bas', power: 1, box: [15, 17, 12, -32], hit: [0.15, 1], next: 0.9, push: 15, stagger: 0.7, slash: ['plongeon', 0, 2, 36] },
    heavy: { anim: 'spectrale-charge', power: 3.4, box: [10, 74, 40, 0], hit: [0.2, 0.8], next: 0.85, lunge: 380, push: 80, stagger: 3, slash: ['estoc', 6, 20, 72], heavy: true },
  },

  lance: {
    name: 'Lance abyssale', icon: 'arme-lance', sound: 'swing-lance',
    text: 'Elle pique de loin, là où les épées ne vont pas. Reste à distance et tout ira bien.',
    damage: 14, crit: 0.12, critPower: 1.8, echo: 6, mobility: 0.45, charge: 0.46,
    colors: [0xffffff, 0xe6c8ff, 0x9a6ad8, 0x4a2f86],
    chain: [
      { anim: 'lance-1', power: 1, box: [-4, 64, 34, 8], hit: [0.3, 0.65], next: 0.6, lunge: 60, push: 95, stagger: 1, slash: ['estoc', 8, 20, 58] },
      { anim: 'lance-2', power: 1, box: [-4, 64, 40, 12], hit: [0.3, 0.65], next: 0.6, lunge: 60, push: 95, stagger: 1, slash: ['estoc', 8, 24, 58] },
      { anim: 'lance-3', power: 1.7, box: [6, 60, 58, -2], hit: [0.36, 0.62], next: 0.78, lunge: 120, push: 200, stagger: 2.2, slash: ['taille', 6, 22, 58], heavy: true },
    ],
    up: { anim: 'lance-haut', power: 1.1, box: [22, 26, 86, 14], hit: [0.25, 0.65], next: 0.7, push: 40, stagger: 1, slash: ['dome', 0, 26, 52] },
    air: { anim: 'lance-air', power: 1.1, box: [-2, 62, 34, 4], hit: [0.25, 0.65], next: 0.65, push: 100, stagger: 1, slash: ['estoc', 8, 18, 56] },
    down: { anim: 'lance-bas', power: 1.2, box: [13, 13, 12, -44], hit: [0.1, 1], next: 0.9, push: 20, stagger: 1.2, slash: ['plongeon', 0, 2, 46] },
    heavy: { anim: 'lance-charge', power: 3.1, box: [6, 80, 38, 4], hit: [0.25, 0.75], next: 0.85, lunge: 300, push: 260, stagger: 4, slash: ['estoc', 8, 20, 78], heavy: true },
  },

  faux: {
    name: 'Faux maudite', icon: 'arme-faux', sound: 'swing-faux',
    text: 'Lente, immense, affamée. Chaque ennemi achevé te rend un peu de vie.',
    damage: 25, crit: 0.08, critPower: 2.2, echo: 10, mobility: 0.3, charge: 0.6, leech: 6,
    colors: [0xffffff, 0xffc0a0, 0xe0424a, 0x6d1430],
    chain: [
      { anim: 'faux-1', power: 1, box: [20, 54, 62, -2], hit: [0.42, 0.68], next: 0.7, lunge: 110, push: 150, stagger: 2.4, slash: ['taille', 4, 24, 54], heavy: true },
      { anim: 'faux-2', power: 1.25, box: [26, 54, 62, -2], hit: [0.42, 0.68], next: 0.78, lunge: 130, push: 210, stagger: 3, slash: ['remonte', 4, 24, 54], heavy: true },
    ],
    up: { anim: 'faux-haut', power: 1, box: [34, 38, 82, 10], hit: [0.35, 0.7], next: 0.75, push: 60, stagger: 2, slash: ['dome', 0, 26, 52] },
    air: { anim: 'faux-air', power: 1, box: [24, 52, 60, -12], hit: [0.36, 0.7], next: 0.7, push: 140, stagger: 2, slash: ['taille', 3, 22, 52] },
    down: { anim: 'faux-bas', power: 1, box: [20, 24, 14, -36], hit: [0.1, 1], next: 0.9, push: 30, stagger: 2, slash: ['plongeon', 0, 2, 44] },
    heavy: { anim: 'faux-charge', power: 2.6, box: [60, 62, 54, -4], hit: [0.2, 0.9], next: 0.95, push: 280, stagger: 6, slash: ['ronde', 0, 22, 62], heavy: true },
  },
};

export const WEAPON_ORDER = Object.keys(WEAPONS);
