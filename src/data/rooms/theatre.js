// « Le Théâtre des Ombres » : la seule fenêtre autorisée. On y joue à deux, tout seul :
// Eon tient une dalle, son écho tient l'autre.
//   foyer (ouest) → autel du Double → salle → scène (est)   cintres (haut) · dessous (bas)
export const theatre = {
  id: 'theatre', zone: 'theatre',
  title: 'Le Théâtre des Ombres', subtitle: 'Ce soir, relâche. Demain aussi.',
  music: 'theatre', scenery: 'theatre', steps: 'bois',
  width: 200, height: 92,
  map: { x: 866, y: 170 },
  spawn: { x: 6, y: 60 },
  air: { wind: 0.2, drips: 0 },

  theme: {
    style: 'velours',
    terrain: { 1: '0c0510 1c0a1e 300f2c 4a183a 6e2648 98405a c4727a f0bca8', 3: '1a0c06 34200e 5a3a16 8c6220 c89a38 f8dc88' },
    wall: { 2: '170a1e 29102f 3b163e 511e4e 6b295d 883d6c a65c7f', 3: '29150d 43290f 624119 896021 b68831 e2ba58' },
    leaf: ['#1a0c06', '#34200e', '#5a3a16', '#8c6220', '#c89a38', '#f8dc88'],
    backdrop: 0xffffff, props: 0xffe8ee, veil: 0x100414, dark: 0.18, fog: 0xc06078,
  },

  terrain: [
    // Le foyer, et la leçon à deux
    ['carve', 0, 48, 30, 12], ['fill', 12, 59, 8, 1],
    ['carve', 30, 46, 18, 14], ['fill', 36, 59, 6, 1],
    ['carve', 48, 50, 22, 10], ['fill', 66, 50, 2, 5],
    // La salle : l'orchestre, les rangs qui montent, deux balcons
    ['carve', 70, 18, 56, 42],
    ['fill', 70, 58, 14, 2], ['fill', 70, 56, 9, 2], ['fill', 70, 38, 12, 3], ['fill', 70, 28, 8, 3], ['fill', 110, 56, 16, 4],
    ['plat', 84, 52, 4], ['plat', 90, 48, 4], ['plat', 84, 44, 4], ['plat', 84, 34, 4], ['plat', 118, 46, 5], ['plat', 112, 40, 4], ['plat', 118, 34, 5], ['plat', 112, 28, 4], ['fill', 122, 18, 4, 33],
    // La scène
    ['carve', 126, 26, 46, 30], ['fill', 126, 26, 4, 14], ['fill', 168, 26, 4, 14], ['plat', 133, 49, 5], ['plat', 160, 49, 5], ['plat', 145, 44, 4], ['plat', 149, 44, 4],
    // Les coulisses, et la sortie des artistes
    ['carve', 172, 44, 14, 12], ['fill', 172, 44, 2, 7], ['plat', 178, 50, 4], ['carve', 186, 46, 14, 10],
    // Les cintres : passerelles, contrepoids
    ['carve', 98, 4, 90, 12], ['carve', 114, 16, 5, 4], ['plat', 114, 16, 5], ['fill', 98, 12, 10, 4], ['fill', 128, 13, 8, 3], ['fill', 152, 13, 8, 3], ['fill', 176, 12, 12, 4], ['fill', 176, 4, 2, 3],
    // Les dessous : la machinerie des trappes
    ['carve', 100, 60, 5, 6], ['plat', 100, 60, 5], ['carve', 50, 66, 126, 14], ['fill', 50, 76, 10, 4], ['fill', 72, 77, 7, 3], ['fill', 92, 78, 6, 2], ['fill', 124, 77, 8, 3], ['fill', 150, 76, 6, 4], ['plat', 100, 72, 5], ['plat', 96, 69, 4], ['plat', 104, 76, 4],
    ['carve', 30, 68, 20, 8], ['fill', 48, 68, 2, 3], ['fill', 174, 66, 2, 8], ['plat', 38, 72, 4], ['carve', 176, 70, 18, 10], ['fill', 184, 78, 10, 2],
    ['carve', 60, 20, 10, 8], ['fill', 68, 20, 2, 3],                                      // la loge d'Aube
    // 4.8 : les cachettes que seuls les nouveaux pouvoirs ouvrent
    ['carve', 77, 10, 11, 5], ['carve', 86, 10, 3, 8],
  ],

  walls: [
    { x: 77, y: 10, w: 12, h: 8 },
    { x: 0, y: 46, w: 70, h: 14, windows: [[6, 49, 4, 8], [22, 49, 4, 8]] },
    { x: 70, y: 18, w: 56, h: 42, windows: [[86, 22, 6, 16], [98, 22, 6, 16]] },
    { x: 126, y: 26, w: 46, h: 30 }, { x: 172, y: 44, w: 28, h: 12 },
    { x: 98, y: 4, w: 90, h: 16, ruin: 2 },
    { x: 50, y: 60, w: 63, h: 20 }, { x: 113, y: 66, w: 81, h: 14 }, { x: 30, y: 68, w: 20, h: 8 },
    { x: 60, y: 20, w: 10, h: 8 },
  ],

  exits: [
    { id: 'ville', x: 0, y: 48, w: 1, h: 12, to: ['ville', 'theatre'], stand: [3.5, 60], face: 1 },
    { id: 'royaume', x: 199, y: 46, w: 1, h: 10, to: ['royaume', 'theatre'], stand: [195.5, 56], face: -1 },
  ],

  lanterns: [
    { id: 'foyer', x: 9, y: 60, verse: 'Le vestiaire rendait toujours le bon manteau, parfois à la mauvaise personne.' },
    { id: 'orchestre', x: 107, y: 60, verse: 'Place treize, premier rang. Réservée. Personne ne s’y assoit.' },
    { id: 'coulisses', x: 183, y: 56, verse: 'Trois coups. On n’entend le monde s’arrêter qu’après le troisième.' },
  ],
  inscriptions: [
    { id: 'affiche', x: 24, y: 60, text: 'CE SOIR : « L’Escalier », pièce en un acte et mille marches. L’auteur a sept ans et ne souhaite pas être nommé.' },
    { id: 'orchestre', x: 74, y: 56, text: 'Règle de la maison : on n’applaudit pas. On respire plus fort.' },
    { id: 'dessous', x: 128, y: 77, text: 'Trappe 4 : ne descend plus. Trappe 5 : ne remonte plus. On les a mariées.' },
  ],

  plates: [
    { id: 'd-foyer', x: 50, y: 60 },
    { id: 'd-orch-1', x: 86, y: 60 }, { id: 'd-orch-2', x: 71, y: 38 },
    { id: 'd-cintre-1', x: 130, y: 13 }, { id: 'd-cintre-2', x: 155, y: 13 },
    { id: 'd-dessous-1', x: 74, y: 77 }, { id: 'd-dessous-2', x: 126, y: 77 },
    { id: 'd-dessous-3', x: 134, y: 80 }, { id: 'd-scene', x: 164, y: 56 }, { id: 'd-loge', x: 74, y: 28 },
  ],
  barriers: [
    { id: 'grille-foyer', type: 'grille', x: 66, y: 60, w: 2, h: 5, needs: ['d-foyer'], hold: true, by: 'double' },
    { id: 'grille-scene', type: 'grille', x: 122, y: 56, w: 2, h: 5, needs: ['d-orch-1', 'd-orch-2'], by: 'double' },
    { id: 'grille-cintres', type: 'grille', x: 176, y: 12, w: 2, h: 5, needs: ['d-cintre-1', 'd-cintre-2'], by: 'double' },
    { id: 'grille-ouest', type: 'grille', x: 48, y: 76, w: 2, h: 5, needs: ['d-dessous-1', 'd-dessous-2'], by: 'double' },
    { id: 'grille-est', type: 'grille', x: 174, y: 80, w: 2, h: 6, needs: ['d-dessous-3'], hold: true, by: 'double' },
    { id: 'grille-coulisses', type: 'grille', x: 172, y: 56, w: 2, h: 5, needs: ['d-scene'] },
    { id: 'grille-loge', type: 'grille', x: 68, y: 28, w: 2, h: 5, needs: ['d-loge'], hold: true, by: 'double' },
  ],
  movers: [{ x: 109, y: 12, w: 3, to: [109, 7], time: 4 }, { x: 138, y: 13, w: 3, to: [147, 13], time: 4 }, { x: 162, y: 13, w: 3, to: [171, 10], time: 4 }],
  pendulums: [{ x: 144, y: 4, length: 8, time: 2.3 }, { x: 168, y: 4, length: 7, time: 2 }],
  presses: [[112, 66, 5, 80, 2.4, 0], [140, 66, 5, 80, 2.4, 0.5], [160, 66, 5, 80, 2, 0.2]],
  thorns: [[108, 16, 6], [119, 16, 9], [136, 16, 16], [160, 16, 16], [60, 80, 12], [79, 80, 13]],
  crumbles: [[62, 75, 3], [67, 74, 3], [82, 76, 3], [87, 77, 3]],
  water: [],

  relics: [
    { id: 'double', type: 'autel', power: 'double', x: 39, y: 59 },
    { id: 'lettre-e', type: 'autel', object: 'lettre-e', x: 149, y: 56, after: 'maitre-fil' },
    { id: 'vie-12', type: 'coffre', gain: 'vie', x: 184, y: 12 },
    { id: 'echo-14', type: 'coffre', gain: 'echo', x: 33, y: 76 },
    { id: 'm-escalier', type: 'souvenir', x: 63, y: 26.2 },
    { id: 'm-place', type: 'souvenir', x: 120, y: 32 },
    { id: 'm-fils', type: 'souvenir', x: 190, y: 76.2 },
    { id: 'o-marionnette', type: 'coffre', object: 'marionnette', x: 187, y: 78 },
    { id: 't-souffleur', type: 'coffre', talisman: 'souffleur', x: 102, y: 12 },
    { id: 'v-theatre-1', type: 'bocal', x: 114, y: 26.4 },
    { id: 'v-theatre-2', type: 'bocal', x: 170, y: 7.6 },
    { id: 'v-theatre-3', type: 'bocal', x: 40, y: 70.4 },
    { id: 'v-theatre-4', type: 'bocal', x: 153, y: 73.4 },
    { id: 'archet', type: 'coffre', weapon: 'archet', x: 79, y: 15 },
  ],
  bosses: [{ id: 'maitre-fil', x: 149, y: 56, arena: [127, 27, 44, 29], gates: [[126, 56, 8], [171, 56, 8]] }],
  people: [
    { who: 'enfant', x: 110.6, y: 56, talk: 'theatre' },
    { who: 'facteur', x: 17, y: 59, talk: 'theatre' },
    { who: 'souffleur', x: 178, y: 56, talk: 'theatre' },
  ],
  foes: [
    ['pantin', 26, 60], ['masque', 60, 53], ['pantin', 79, 58], ['masque', 94, 40], ['pantin', 97, 60], ['pantin', 74, 38], ['masque', 104, 28], ['masque', 80, 24],
    ['pantin', 132, 13], ['masque', 146, 8], ['pantin', 157, 13], ['pantin', 55, 76], ['masque', 84, 70], ['pantin', 110, 80], ['masque', 122, 70], ['pantin', 147, 80], ['chevalier', 168, 80], ['pantin', 195, 56],
  ],
  fireflies: [[85.5, 29.5], [88.5, 25], [86, 20.5], [87.5, 15.5]],
  hints: [{ id: 'luciole', x: 80, y: 18, w: 14, h: 17, power: 'ricochet' }, { id: 'double', x: 47, y: 52, w: 7, h: 8, item: 'double' }],
  props: [
    ['affiche', 24, 56], ['affiche', 5.4, 56], ['portemanteau', 13, 59], ['portemanteau', 19, 59], ['rideau', 32, 60], ['rideau', 46, 60],
    ['siege', 80, 58], ['siege', 88, 60], ['siege', 91, 60], ['siege', 94, 60], ['siege', 97, 60], ['siege', 72, 56], ['siege', 75.6, 56], ['siege', 78, 38], ['siege', 81, 38],
    ['lustre', 98, 19], ['rideau-scene', 132, 56], ['rideau-scene', 166, 56], ['decor-lune', 149, 56],
    ['malle', 175, 56], ['malle', 189, 56], ['portemanteau', 180.4, 56], ['malle', 106, 12], ['malle', 180, 12], ['corde-linge', 150, 6],
    ['malle', 53, 76], ['engrenage-petit', 108, 70], ['engrenage', 146, 70], ['malle', 36, 76], ['malle', 172, 80], ['cheval-bois', 65.6, 28], ['malle', 61.6, 28],
  ],
  scatter: { floor: { 'rubble-0': 0.6, 'papiers': 2.4 }, gap: [6, 12] },
};
