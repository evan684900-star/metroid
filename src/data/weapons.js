// Les armes d'Eon. Tout l'équilibrage est ici.
//
// Un coup (`move`) : `anim` = suite d'images de la planche d'armes ;
//   power  : multiplie les dégâts de l'arme        push    : recul infligé
//   box    : zone touchée [arrière, avant, haut, bas], en pixels depuis les pieds
//   hit    : moment où la lame touche (0 à 1)      next    : à partir de quand on peut enchaîner
//   lunge  : élan donné à Eon                      stagger : ce que le coup retire à l'équilibre de l'ennemi
//   slash  : tracé lumineux [forme, x, y, taille]
//
// Le caractère d'une arme, au-delà de ses chiffres :
//   leech  : vie rendue par ennemi achevé          finish  : dégâts sur un ennemi presque mort
//   behind : dégâts dans le dos                    tip     : [distance, dégâts] au bout de la lame
//   breaks : aucune garde ne tient                 toll    : le coup chargé sonne et part en onde
//   ink    : gouttes d'encre lancées par un coup   canopy  : renvoie les tirs en charge, freine la chute (image ouverte au-dessus de la tête)
export const WEAPONS = {
  epee: {
    name: 'Épée ancienne', icon: 'arme-epee', sound: 'swing-epee',
    text: 'Fidèle et équilibrée. C’est elle qui rend le plus d’Echo, et le coup chargé fauche tout autour.',
    damage: 13, crit: 0.12, critPower: 1.8, echo: 9, mobility: 0.55, charge: 0.42,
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
    damage: 6.3, crit: 0.24, critPower: 2, echo: 4, mobility: 0.85, charge: 0.34,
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
    text: 'Elle pique de loin, et c’est du bout qu’elle fait le plus mal. Reste à distance et tout ira bien.',
    damage: 13, crit: 0.12, critPower: 1.8, echo: 6, mobility: 0.45, charge: 0.46, tip: [44, 1.35],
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
    text: 'Lente, immense, affamée. Elle dévore les blessés, et chaque ennemi achevé te rend un peu de vie.',
    damage: 27, crit: 0.08, critPower: 2.2, echo: 10, mobility: 0.3, charge: 0.6, leech: 8, finish: 1.5,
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

  // --- Chez Dame Mitaine ---------------------------------------------------------------
  ciseaux: {
    name: 'Ciseaux de Mitaine', icon: 'arme-ciseaux', sound: 'swing-ciseaux', price: 420,
    text: 'Ses vieux ciseaux de couture, une lame dans chaque main. Très courts, très vifs, et terribles dans le dos.',
    damage: 8, crit: 0.15, critPower: 1.8, echo: 4, mobility: 0.95, charge: 0.3, behind: 1.6,
    colors: [0xffffff, 0xffe0c8, 0xf0906a, 0x9a3a3a],
    chain: [
      { anim: 'ciseaux-1', power: 1, box: [4, 36, 44, 0], hit: [0.2, 0.65], next: 0.72, lunge: 90, push: 25, stagger: 0.6, slash: ['taille', 2, 21, 34] },
      { anim: 'ciseaux-2', power: 1, box: [4, 36, 44, 0], hit: [0.2, 0.65], next: 0.72, lunge: 90, push: 25, stagger: 0.6, slash: ['remonte', 2, 21, 34] },
      { anim: 'ciseaux-3', power: 2, box: [6, 40, 46, 0], hit: [0.28, 0.65], next: 0.95, lunge: 170, push: 110, stagger: 1.5, slash: ['taille', 4, 21, 40], heavy: true },
    ],
    up: { anim: 'ciseaux-haut', power: 1, box: [22, 26, 66, 14], hit: [0.2, 0.65], next: 0.6, push: 25, stagger: 0.6, slash: ['dome', 0, 23, 36] },
    air: { anim: 'ciseaux-air', power: 1, box: [14, 36, 44, -8], hit: [0.2, 0.7], next: 0.5, push: 30, stagger: 0.6, slash: ['taille', 2, 20, 36] },
    down: { anim: 'ciseaux-bas', power: 1, box: [15, 17, 12, -28], hit: [0.15, 1], next: 0.9, push: 15, stagger: 0.6, slash: ['plongeon', 0, 2, 32] },
    heavy: { anim: 'ciseaux-charge', power: 3.6, box: [24, 48, 48, -2], hit: [0.2, 0.85], next: 0.85, lunge: 420, push: 70, stagger: 3, slash: ['ronde', 6, 20, 42], heavy: true },
  },

  marteau: {
    name: 'Marteau-cloche', icon: 'arme-marteau', sound: 'swing-marteau', price: 560, after: 2,
    text: 'La treizième cloche, emmanchée. Aucune garde ne tient devant elle, et son coup chargé part en onde sur le sol.',
    damage: 29, crit: 0.06, critPower: 2, echo: 11, mobility: 0.25, charge: 0.7, breaks: true, toll: true,
    colors: [0xffffff, 0xffe6a0, 0xf0a83c, 0x8a4a1c],
    chain: [
      { anim: 'marteau-1', power: 1, box: [14, 54, 64, -2], hit: [0.45, 0.72], next: 0.76, lunge: 100, push: 190, stagger: 4, slash: ['taille', 4, 22, 52], heavy: true },
      { anim: 'marteau-2', power: 1.3, box: [20, 56, 64, -2], hit: [0.45, 0.72], next: 0.82, lunge: 120, push: 260, stagger: 5, slash: ['remonte', 4, 24, 52], heavy: true },
    ],
    up: { anim: 'marteau-haut', power: 1, box: [28, 32, 78, 12], hit: [0.35, 0.7], next: 0.78, push: 60, stagger: 3.4, slash: ['dome', 0, 25, 48] },
    air: { anim: 'marteau-air', power: 1, box: [18, 50, 58, -12], hit: [0.38, 0.72], next: 0.74, push: 160, stagger: 3.4, slash: ['taille', 3, 21, 48] },
    down: { anim: 'marteau-bas', power: 1.2, box: [20, 22, 14, -34], hit: [0.1, 1], next: 0.9, push: 40, stagger: 3.4, slash: ['plongeon', 0, 2, 42] },
    heavy: { anim: 'marteau-charge', power: 2.6, box: [30, 66, 60, -4], hit: [0.4, 0.8], next: 0.95, push: 300, stagger: 9, slash: ['taille', 8, 24, 60], heavy: true },
  },

  plume: {
    name: 'Plume du Scribe', icon: 'arme-plume', sound: 'swing-plume', price: 640, after: 2,
    text: 'Il en avait deux. Le troisième trait lance une goutte d’encre au loin, le coup chargé en lance cinq.',
    damage: 12, crit: 0.14, critPower: 1.8, echo: 6, mobility: 0.6, charge: 0.5, ink: 15,
    colors: [0xffffff, 0xd8d0ff, 0x7a6ad8, 0x241a56],
    chain: [
      { anim: 'plume-1', power: 1, box: [2, 48, 46, 0], hit: [0.25, 0.65], next: 0.58, lunge: 60, push: 50, stagger: 0.9, slash: ['taille', 4, 22, 44] },
      { anim: 'plume-2', power: 1, box: [2, 48, 46, 0], hit: [0.25, 0.65], next: 0.58, lunge: 60, push: 50, stagger: 0.9, slash: ['remonte', 4, 22, 44] },
      { anim: 'plume-3', power: 1.3, box: [0, 54, 34, 6], hit: [0.3, 0.65], next: 0.76, lunge: 40, push: 120, stagger: 1.6, slash: ['estoc', 8, 20, 50], heavy: true, drops: 1 },
    ],
    up: { anim: 'plume-haut', power: 1, box: [24, 28, 74, 14], hit: [0.22, 0.65], next: 0.68, push: 30, stagger: 0.9, slash: ['dome', 0, 24, 42] },
    air: { anim: 'plume-air', power: 1, box: [8, 48, 48, -8], hit: [0.22, 0.65], next: 0.62, push: 60, stagger: 0.9, slash: ['taille', 3, 21, 42] },
    down: { anim: 'plume-bas', power: 1, box: [14, 16, 12, -34], hit: [0.15, 1], next: 0.9, push: 15, stagger: 0.9, slash: ['plongeon', 0, 2, 38] },
    heavy: { anim: 'plume-charge', power: 1.6, box: [8, 58, 50, -2], hit: [0.25, 0.7], next: 0.88, push: 120, stagger: 2.6, slash: ['taille', 6, 22, 56], heavy: true, drops: 5 },
  },

  ombrelle: {
    name: 'Ombrelle de deuil', icon: 'arme-ombrelle', sound: 'swing-ombrelle', price: 720, after: 3,
    text: 'Elle appartenait à quelqu’un qui n’aimait pas la pluie. Prête à charger, elle renvoie tous les tirs. En l’air, garde le saut appuyé et elle te porte.',
    damage: 12, crit: 0.12, critPower: 1.9, echo: 7, mobility: 0.6, charge: 0.42, canopy: 22, spring: 1.25,
    colors: [0xffffff, 0xf0c8f0, 0xb060c0, 0x4a1c5c],
    chain: [
      { anim: 'ombrelle-1', power: 1, box: [-2, 54, 34, 6], hit: [0.25, 0.65], next: 0.56, lunge: 90, push: 70, stagger: 1, slash: ['estoc', 8, 20, 50] },
      { anim: 'ombrelle-2', power: 1, box: [2, 48, 48, 0], hit: [0.25, 0.65], next: 0.58, lunge: 80, push: 80, stagger: 1, slash: ['remonte', 4, 22, 44] },
      { anim: 'ombrelle-3', power: 1.6, box: [10, 50, 56, -2], hit: [0.32, 0.65], next: 0.76, lunge: 130, push: 230, stagger: 2.2, slash: ['taille', 6, 22, 50], heavy: true },
    ],
    up: { anim: 'ombrelle-haut', power: 1.1, box: [26, 30, 76, 14], hit: [0.22, 0.68], next: 0.7, push: 50, stagger: 1, slash: ['dome', 0, 25, 46] },
    air: { anim: 'ombrelle-air', power: 1, box: [6, 50, 46, -6], hit: [0.22, 0.65], next: 0.62, push: 90, stagger: 1, slash: ['taille', 3, 21, 44] },
    down: { anim: 'ombrelle-bas', power: 1, box: [18, 20, 12, -32], hit: [0.1, 1], next: 0.9, push: 25, stagger: 1, slash: ['plongeon', 0, 2, 40] },
    heavy: { anim: 'ombrelle-charge', power: 3, box: [16, 60, 58, -2], hit: [0.22, 0.8], next: 0.88, lunge: 260, push: 340, stagger: 4, slash: ['ronde', 4, 22, 54], heavy: true },
  },
};

export const WEAPON_ORDER = Object.keys(WEAPONS);
/** Les armes que le monde cache ; les autres s'achètent. */
export const FOUND = WEAPON_ORDER.filter((id) => !WEAPONS[id].price);
export const BELT = 4;                 // armes portées à la fois

// L'affûtage. `after` : gardiens à avoir vaincus avant que la pierre ne serve.
export const EDGE = [
  { name: 'Brute', power: 1 },
  { name: 'Aiguisée', power: 1.12, price: 90, after: 0 },
  { name: 'Mordante', power: 1.24, price: 180, after: 1 },
  { name: 'Chantante', power: 1.36, price: 320, after: 2 },
  { name: 'Parfaite', power: 1.5, price: 520, after: 4 },
];
