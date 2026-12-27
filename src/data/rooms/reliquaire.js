// « Le Reliquaire des Serments » : la deuxième salle, derrière la Grande Porte.
//
// Un puits central distribue tout le reste. Chaque pouvoir ouvre un nouveau
// chemin, et le dernier ramène au fond du puits :
//   Onde → la herse · Dash → les voiles d'ombre, puis la Forêt et les Mines
//   Double saut → le clocher · Griffe → la Cathédrale · Vision → le trône
// L'épreuve des serments (x 40-88, y 45-56) demande de les enchaîner :
//   herse qui retombe · voile au-dessus des épines · dalles qui s'effondrent
// Repères : étage principal y=40 · clocher y=19 · crypte et trône y=74.
export const reliquaire = {
  id: 'reliquaire',
  zone: 'ruines',
  map: { x: 210, y: 91 },
  title: 'Le Reliquaire', subtitle: 'Des serments que personne n’a tenus',
  music: 'reliquaire',
  width: 202,
  height: 84,
  spawn: { x: 17.5, y: 40 },

  // Pierre violette et lichen de rouille : la salle ne ressemble pas aux Ruines.
  theme: {
    terrain: { 1: '0a0712 1a1226 2c1f3d 443255 655074 8d7896 b9a7b4 e9dccb', 3: '1c0f1c 38182a 5c2636 8a4440 bd764c e8b86c' },
    wall: { 2: '0e081b 160d29 20153b 2e1f4e 3f2d60 553f74 71598b', 3: '140b20 24112b 361936 4e253d 683642 814e47' },
    leaf: ['#1c0f1c', '#38182a', '#5c2636', '#8a4440', '#bd764c', '#e8b86c'],
    backdrop: 0xd9a8d0, props: 0xf0dcea, veil: 0x0a0418, dark: 0.4,
  },

  terrain: [
    // Vestibule : l'autre côté de la Grande Porte.
    ['carve', 3, 22, 26, 18], ['carve', 29, 28, 13, 12],
    ['fill', 22, 38, 6, 2], ['fill', 20, 39, 2, 1], ['fill', 28, 39, 2, 1],

    // Salle des gisants.
    ['carve', 42, 24, 43, 16],
    ['fill', 56, 24, 4, 4], ['fill', 71, 24, 3, 3],
    ['fill', 74, 39, 9, 1], ['fill', 76, 38, 6, 1],
    ['plat', 48, 36, 4], ['plat', 53, 33, 4], ['plat', 48, 30, 3],
    ['carve', 85, 34, 4, 6],

    // Grand puits.
    ['carve', 89, 8, 24, 66],
    ['fill', 89, 40, 8, 3], ['fill', 105, 40, 8, 3], ['plat', 99, 40, 4],
    ['plat', 99, 43, 4], ['fill', 104, 46, 9, 3], ['plat', 98, 50, 4], ['fill', 89, 53, 8, 3],
    ['plat', 99, 57, 4], ['fill', 104, 60, 9, 3], ['plat', 98, 64, 4], ['fill', 89, 67, 8, 1], ['fill', 99, 71, 6, 3],
    ['fill', 98, 32, 6, 2], ['fill', 89, 25, 5, 3], ['plat', 98, 22, 4], ['fill', 106, 19, 7, 3],

    // Crypte noyée, et sa remontée vers le vestibule.
    ['carve', 84, 68, 5, 6], ['carve', 42, 60, 42, 14],
    ['fill', 42, 60, 6, 3], ['fill', 74, 60, 5, 3],
    ['carve', 54, 74, 16, 2], ['fill', 60, 74, 4, 2],
    ['plat', 66, 71, 4], ['plat', 70, 68, 4], ['fill', 60, 66, 5, 2],
    ['fill', 45, 73, 7, 1],
    ['carve', 40, 69, 2, 5], ['carve', 35, 40, 5, 34], ['plat', 35, 40, 5],
    ['plat', 35, 71, 3], ['plat', 37, 68, 3], ['plat', 35, 65, 3], ['plat', 37, 62, 3], ['plat', 35, 59, 3],
    ['plat', 37, 56, 3], ['plat', 35, 53, 3], ['plat', 37, 50, 3], ['plat', 35, 47, 3], ['plat', 37, 44, 3],

    // L'épreuve des serments : on entre par le puits, on ressort dans le conduit.
    ['carve', 84, 48, 5, 5], ['carve', 48, 45, 36, 8], ['fill', 73, 45, 1, 4],
    ['carve', 75, 53, 6, 3], ['carve', 61, 53, 10, 3], ['carve', 48, 53, 9, 3],
    ['carve', 40, 45, 8, 3],

    // Galerie des voiles.
    ['carve', 113, 34, 5, 6], ['carve', 118, 26, 81, 14],
    ['fill', 118, 26, 10, 3], ['fill', 143, 26, 6, 4],
    ['carve', 128, 40, 11, 13], ['carve', 152, 40, 8, 13],
    ['fill', 171, 32, 8, 2], ['fill', 183, 39, 9, 1],

    // Clocher.
    ['carve', 113, 13, 4, 6], ['carve', 117, 5, 42, 14],
    ['fill', 117, 5, 4, 4], ['plat', 126, 16, 4], ['plat', 143, 16, 4], ['fill', 147, 18, 8, 1],
    ['carve', 159, 14, 4, 5],

    // Chambre des regards, et le conduit qui retombe dans la galerie.
    ['carve', 163, 7, 36, 12], ['fill', 172, 17, 5, 2], ['fill', 186, 18, 8, 1],
    ['carve', 196, 19, 3, 7], ['plat', 196, 19, 3],

    // Vers le reste du monde : la Forêt, la Cathédrale, les Mines.
    ['carve', 198, 34, 4, 6], ['carve', 198, 13, 4, 6], ['carve', 36, 74, 3, 10], ['plat', 36, 74, 3],

    // Salle du trône vide, derrière le mur de mémoire.
    ['carve', 113, 69, 4, 5], ['carve', 117, 57, 78, 17],
    ['fill', 117, 57, 5, 5], ['carve', 130, 74, 24, 7],
    ['fill', 176, 73, 19, 1], ['fill', 179, 72, 16, 1],
    // 4.8 : les cachettes que seuls les nouveaux pouvoirs ouvrent
    ['carve', 145, 40, 3, 5], ['carve', 142, 44, 9, 4], ['plat', 145, 44, 3],
  ],

  walls: [
    { x: 142, y: 40, w: 9, h: 8 },
    { x: 3, y: 22, w: 26, h: 18 },
    { x: 29, y: 28, w: 13, h: 12, windows: [[33, 30, 4, 8]] },
    { x: 42, y: 24, w: 43, h: 16, ruin: 2, windows: [[46, 27, 5, 11], [61, 27, 6, 11], [76, 27, 5, 9]] },
    { x: 85, y: 34, w: 4, h: 6 },
    { x: 89, y: 8, w: 24, h: 66, windows: [[96, 11, 7, 15], [92, 30, 4, 9], [106, 30, 4, 9], [97, 46, 6, 12], [97, 60, 6, 10]] },
    { x: 84, y: 68, w: 5, h: 6 }, { x: 35, y: 40, w: 7, h: 44 },
    { x: 42, y: 60, w: 42, h: 16, windows: [[50, 63, 4, 9], [66, 62, 5, 10], [79, 63, 3, 8]] },
    { x: 84, y: 48, w: 5, h: 5 }, { x: 40, y: 45, w: 8, h: 3 },
    { x: 48, y: 45, w: 36, h: 11, windows: [[51, 46, 4, 9], [63, 46, 5, 9], [76, 46, 4, 9]] },
    { x: 113, y: 34, w: 5, h: 6 },
    { x: 118, y: 26, w: 84, h: 14, windows: [[121, 30, 4, 8], [130, 28, 7, 24], [145, 31, 4, 7], [153, 28, 6, 24], [163, 28, 5, 10], [180, 28, 5, 9], [192, 29, 4, 9]] },
    { x: 128, y: 40, w: 11, h: 13, windows: [[130, 28, 7, 24]] }, { x: 152, y: 40, w: 8, h: 13, windows: [[153, 28, 6, 24]] },
    { x: 113, y: 13, w: 4, h: 6 },
    { x: 117, y: 5, w: 42, h: 14, ruin: 1, windows: [[122, 9, 4, 9], [131, 7, 11, 11], [148, 8, 5, 8]] },
    { x: 159, y: 14, w: 4, h: 5 }, { x: 196, y: 19, w: 3, h: 7 },
    { x: 163, y: 7, w: 39, h: 12, windows: [[166, 9, 4, 8], [179, 9, 4, 8], [187, 8, 6, 9]] },
    { x: 113, y: 69, w: 4, h: 5 },
    { x: 117, y: 57, w: 78, h: 24, ruin: 2, windows: [[124, 63, 4, 9], [131, 60, 6, 19], [139, 60, 6, 19], [147, 60, 6, 19], [161, 61, 5, 11], [171, 61, 4, 10], [182, 59, 9, 12]] },
  ],

  lanterns: [
    { id: 'vestibule', x: 25, y: 38, verse: 'Ils posaient ici leurs armes, et juraient de ne plus parler.' },
    { id: 'puits', x: 91.8, y: 40, verse: 'Le puits portait leurs voix jusqu’en bas. Quelque chose écoutait.' },
    { id: 'voiles', x: 164.5, y: 40, verse: 'On tendait des voiles sur les miroirs. Puis sur les visages.' },
    { id: 'clocher', x: 123, y: 19, verse: 'La cloche a sonné une fois. Une seule. Et plus rien n’a eu de son.' },
    { id: 'trone', x: 124.5, y: 74, verse: 'Ici, plus personne ne chante. Même les souvenirs se taisent.' },
  ],

  inscriptions: [
    { id: 'gisants', x: 45.2, y: 40, text: 'Ci-gisent ceux qui ont tenu parole. Il n’y a personne dans les tombes.' },
    { id: 'cristal', x: 73, y: 40, text: 'Le cristal n’ouvre qu’à une voix. Il ne demande pas laquelle.' },
    { id: 'epreuve', x: 94.2, y: 53, text: 'Qui entre ici montre ce qu’il a appris. Les autres nourrissent les épines.' },
    { id: 'fond', x: 107.4, y: 74, text: 'Ce mur n’a jamais été bâti. On s’en souvient très fort, voilà tout.' },
    { id: 'cloche', x: 130, y: 19, text: 'Douze hommes pour la sonner. Un seul pour la faire taire.' },
  ],

  door: { x: 10, y: 40, to: 'seuil', at: { x: 200, y: 31 }, side: 1 },

  water: [
    { x: 54, y: 75, w: 16, h: 1, deep: false },
    { x: 128, y: 49, w: 11, h: 4, deep: true },
    { x: 152, y: 49, w: 8, h: 4, deep: true },
    { x: 130, y: 78, w: 24, h: 3, deep: true },
  ],

  // Ce qui se ramasse : autels des pouvoirs, coffres, éclats.
  relics: [
    { id: 'vie-1', type: 'eclat', gain: 'vie', x: 49.5, y: 29.2 },
    { id: 'onde', type: 'autel', power: 'onde', x: 79, y: 38 },
    { id: 'spectrale', type: 'coffre', weapon: 'spectrale', x: 62.5, y: 66 },
    { id: 'dash', type: 'autel', power: 'dash', x: 48.5, y: 73 },
    { id: 'echo-1', type: 'eclat', gain: 'echo', x: 80.5, y: 72.6 },
    { id: 'm-voiles', type: 'souvenir', x: 187.5, y: 37.4 },
    { id: 'm-serment', type: 'souvenir', x: 175, y: 30.4 },
    { id: 'm-cloche', type: 'souvenir', x: 151, y: 16.4 },
    { id: 'o-masque', type: 'coffre', object: 'masque', x: 189, y: 18 },
    { id: 'vie-3', type: 'eclat', gain: 'vie', x: 101, y: 13 },
    { id: 'faux', type: 'coffre', weapon: 'faux', x: 159, y: 74 },
    { id: 'vie-4', type: 'eclat', gain: 'vie', x: 46.4, y: 46.8 },
    { id: 'echo-4', type: 'eclat', gain: 'echo', x: 44.8, y: 46.8 },
    { id: 't-battant', type: 'coffre', talisman: 'battant', x: 143.5, y: 48 },
  ],

  // Obstacles : `x` colonne de gauche, `y` ligne du sol, en tuiles.
  barriers: [
    { id: 'herse-gisants', type: 'herse', x: 86, y: 40, w: 1, h: 6, crystal: { x: 84.3, y: 40 } },
    { id: 'herse-epreuve', type: 'herse', x: 73, y: 53, w: 1, h: 4, time: 2.6, crystal: { x: 86, y: 53 } },
    { id: 'voile-epreuve', type: 'voile', x: 65, y: 56, w: 2, h: 11 },
    { id: 'cicatrice-epreuve', type: 'cicatrice', x: 47, y: 48, w: 1, h: 3 },
    { id: 'herse-sortie', type: 'herse', x: 41, y: 48, w: 1, h: 3, crystal: { x: 43.2, y: 48 } },
    { id: 'voile-crypte', type: 'voile', x: 40, y: 74, w: 2, h: 5 },
    { id: 'voile-galerie', type: 'voile', x: 114, y: 40, w: 2, h: 6 },
    { id: 'voile-gouffre', type: 'voile', x: 155, y: 49, w: 2, h: 23 },
    { id: 'cicatrice-clocher', type: 'cicatrice', x: 160, y: 19, w: 2, h: 5 },
    { id: 'mur-trone', type: 'mur', x: 113, y: 74, w: 4, h: 5 },
    { id: 'voile-trone', type: 'voile', x: 140, y: 78, w: 2, h: 21 },      // au milieu des dalles oubliées
    { id: 'dalle-reliquaire', type: 'dalle', x: 145, y: 41, w: 3, h: 1 },
  ],
  // Dalles qui n'existent que dans la mémoire (pouvoir Vision).
  memories: [[132, 73, 3], [137, 72, 3], [142, 73, 3], [147, 72, 3]],

  // Épines [x, y du fond, largeur] et dalles qui s'effondrent sous les pas.
  thorns: [[75, 56, 6], [61, 56, 10], [48, 56, 9]],
  crumbles: [[54, 51, 3], [50, 49, 3]],

  throne: { x: 187, y: 72, to: 'royaume', at: { x: 24, y: 43 } },

  exits: [
    { id: 'est', x: 201, y: 34, w: 1, h: 6, to: ['foret', 'ouest'], stand: [198, 40], face: -1 },
    { id: 'clocher', x: 201, y: 13, w: 1, h: 6, to: ['cathedrale', 'ouest'], stand: [195, 19], face: -1 },
    { id: 'puits', x: 36, y: 83, w: 3, h: 1, to: ['mines', 'puits'], stand: [39.4, 74], face: 1 },
  ],
  people: [
    { who: 'scribe', x: 107, y: 40, talk: 'reliquaire' },
    { who: 'enfant', x: 135, y: 19, talk: 'reliquaire' },
    { who: 'mitaine', x: 32.8, y: 40, talk: 'reliquaire' },        // sa boutique est à deux pas de la première lanterne
  ],

  foes: [
    ['rampant', 54, 40], ['chevalier', 67, 40],
    ['rampant', 108.5, 46], ['errant', 101, 52], ['rampant', 93, 53], ['rampant', 108.5, 60],
    ['rampant', 78, 74], ['errant', 66, 66.5], ['errant', 56, 68], ['chevalier', 53.6, 74],
    ['rampant', 121, 40], ['errant', 142, 34], ['rampant', 146, 40], ['chevalier', 176, 40], ['errant', 180, 33],
    ['errant', 129, 11], ['chevalier', 137, 19],
    ['rampant', 168, 19], ['errant', 180, 12],
    ['chevalier', 166.5, 74], ['errant', 171, 66],
  ],

  hints: [
    { id: 'down', x: 34, y: 34, w: 7, h: 8, power: 'dash' },      // plus tôt, ce trou ne mène qu'à une impasse des Mines
    { id: 'grab', x: 89, y: 66, w: 24, h: 10 },
    { id: 'timed', x: 83, y: 47, w: 6, h: 7 },
  ],

  props: [
    // Vestibule
    ['chain', 18.6, 22, { h: 120, end: 0 }], ['column', 19.4, 40, { h: 280 }], ['candles-0', 21, 39], ['banner', 24.6, 22, { v: 0, drop: 30 }],
    ['etal', 31, 40], ['remains', 41.4, 40], ['chain', 38, 28, { h: 60, end: 2 }], ['urns', 41.8, 40, { flip: true }],
    // Gisants
    ['sarcophagus', 50.4, 40], ['column', 46.6, 40, { h: 250 }], ['statue-0', 58.4, 40], ['sarcophagus', 63, 40, { flip: true }], ['rubble-1', 55.6, 40],
    ['banner', 58, 28, { v: 1 }], ['column', 69.6, 40, { h: 250 }], ['chain', 65, 24, { h: 80, end: 2 }], ['candles-1', 71.4, 40], ['candles-0', 75, 39], ['candles-2', 82.2, 39], ['banner', 72.6, 27, { v: 0 }], ['rubble-0', 66.6, 40],
    // Grand puits
    ['chain', 101, 8, { h: 190, end: 1 }], ['chain', 92, 8, { h: 110, end: 2 }], ['chain', 110, 8, { h: 60, end: 0 }], ['statue-1', 108.6, 40], ['urns', 95.4, 40],
    ['candles-1', 111, 46], ['column', 90.6, 53, { h: 70, broken: true }], ['rubble-3', 110.6, 60], ['glowcaps-0', 90.4, 67], ['glowcaps-1', 111, 74], ['bell', 95.4, 74], ['remains', 90.6, 74], ['banner', 92, 43, { v: 1 }], ['banner', 108.6, 43, { v: 0 }], ['candles-2', 107, 19],
    // Épreuve
    ['candles-1', 88, 53], ['statue-2', 84.6, 53], ['candles-0', 82.4, 53], ['chain', 78, 45, { h: 40, end: 2 }], ['candles-2', 71.8, 53], ['chain', 69, 45, { h: 30 }], ['banner', 62, 45, { v: 1 }],
    ['candles-0', 58.6, 53], ['chain', 57, 45, { h: 34, end: 2 }], ['chain', 49, 45, { h: 26 }],
    // Crypte
    ['column', 82, 74, { h: 220 }], ['urns', 76, 74], ['column', 72.6, 74, { h: 220 }], ['statue-2', 77.6, 74, { flip: true }], ['chain', 69, 60, { h: 50, end: 1 }], ['glowcaps-0', 70.8, 74], ['lotus', 57.4, 75.4, { front: true }], ['lotus', 66, 75.4, { front: true, flip: true }],
    ['column', 58.8, 76, { h: 250 }], ['glowcaps-1', 61.4, 74], ['chain', 56, 60, { h: 90, end: 0 }], ['statue-0', 51.8, 74], ['candles-0', 46, 73], ['candles-2', 51, 73], ['banner', 46.5, 63, { v: 1 }],
    // Galerie des voiles
    ['column', 120, 40, { h: 176 }], ['statue-0', 125, 40], ['banner', 123.4, 29, { v: 0 }], ['column', 141, 40, { h: 224 }], ['remains', 148.6, 40], ['chain', 133, 26, { h: 150, end: 1 }], ['chain', 138, 26, { h: 60 }], ['banner', 146, 30, { v: 1 }],
    ['rubble-2', 162, 40], ['column', 168.6, 40, { h: 224 }], ['sarcophagus', 177.4, 40], ['candles-0', 170, 40], ['column', 181.6, 40, { h: 224 }], ['candles-1', 184, 39], ['candles-2', 191.2, 39], ['statue-2', 194, 40, { flip: true }], ['chain', 187.5, 26, { h: 40, end: 2 }],
    // Clocher
    ['bourdon', 136.5, 5], ['column', 126, 19, { h: 200, broken: true }], ['column', 146, 19, { h: 216 }], ['rubble-1', 134, 19], ['rubble-3', 140.4, 19], ['candles-1', 148, 18], ['candles-0', 154, 18], ['chain', 156, 5, { h: 70, end: 0 }], ['banner', 128.6, 5, { v: 0 }],
    // Chambre des regards
    ['statue-1', 165, 19], ['statue-0', 170.4, 19], ['statue-1', 178.4, 19, { flip: true }], ['statue-0', 184.4, 19], ['chain', 175, 7, { h: 70, end: 2 }], ['candles-0', 173, 17], ['candles-1', 187, 18], ['candles-2', 193, 18], ['banner', 181, 7, { v: 1 }],
    // Trône
    ['glowcaps-0', 119.4, 74], ['column', 128.6, 74, { h: 268 }], ['column', 155.4, 74, { h: 268 }], ['statue-0', 163, 74], ['chain', 142, 57, { h: 130, end: 1 }], ['chain', 134, 57, { h: 70 }], ['banner', 157, 57, { v: 0, drop: 40 }], ['column', 169.4, 74, { h: 268 }], ['statue-1', 174, 74],
    ['banner', 174.6, 57, { v: 0, drop: 60 }], ['column', 178.4, 73, { h: 252 }], ['candles-0', 181, 72], ['candles-1', 183, 72], ['candles-2', 191, 72], ['candles-0', 193, 72], ['remains', 180, 72], ['banner', 193.6, 57, { v: 0, drop: 60 }], ['chain', 187, 57, { h: 40, end: 2 }],
  ],

  birds: [[44, 40], [109, 40], [80, 74], [150, 40], [189, 40], [158, 74]],
};
