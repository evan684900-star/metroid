// « Le Royaume Déchu » : la capitale, descendue avec son trône. Trône (y 44),
// avenue et palais (y 52), galerie des portraits (y 26), quais (y 68).
export const royaume = {
  id: 'royaume', zone: 'royaume',
  title: 'Le Royaume Déchu', subtitle: 'Tout est resté en place, sauf les gens',
  music: 'royaume', scenery: 'royaume', steps: 'marbre',
  width: 200, height: 74,
  map: { x: 300, y: 290 },
  spawn: { x: 22, y: 43 },

  theme: {
    style: 'marbre',
    terrain: { 1: '100d12 201a20 352b30 524447 78665f a18d78 cdb893 f8ecc4', 3: '24130a 4a2811 7d4a1a b87c2c edbc50 fff2b8' },
    wall: { 2: '0d0a0f 19141a 28202a 3a2f39 53454a 6f5f5c 8f7f73', 3: '1a0e08 2e1a0d 4c2d13 71471c 9a692c c49048' },
    leaf: ['#201a20', '#352b30', '#4a2811', '#7d4a1a', '#b87c2c', '#edbc50'],
    backdrop: 0xffffff, props: 0xffecc8, veil: 0x0a0608, fog: 0xe0c898,
  },

  terrain: [
    ['carve', 4, 22, 36, 22], ['fill', 12, 43, 14, 1],
    ['carve', 40, 16, 66, 36], ['fill', 40, 44, 4, 8], ['fill', 44, 46, 3, 6], ['fill', 47, 48, 3, 4], ['fill', 50, 50, 3, 2],
    ['carve', 62, 52, 13, 5], ['fill', 82, 46, 14, 6],
    ['plat', 78, 48, 4], ['plat', 86, 42, 5], ['plat', 93, 38, 5], ['plat', 86, 34, 5], ['plat', 94, 30, 5],
    // Palais
    ['carve', 106, 44, 6, 8], ['carve', 112, 30, 48, 22], ['plat', 118, 46, 5], ['plat', 132, 42, 7], ['plat', 147, 46, 5],
    // Galerie des portraits
    ['carve', 100, 12, 72, 14], ['carve', 98, 20, 4, 6], ['fill', 106, 25, 10, 1],
    ['carve', 172, 18, 8, 34], ['plat', 173, 26, 6], ['plat', 173, 31, 3], ['plat', 176, 36, 3], ['plat', 173, 41, 3], ['plat', 176, 46, 3],
    // Jardin de verre
    ['carve', 160, 44, 4, 8], ['carve', 164, 36, 32, 16], ['carve', 188, 52, 4, 22], ['plat', 188, 52, 4], ['plat', 188, 56, 4], ['plat', 188, 60, 4], ['plat', 188, 64, 4], ['plat', 188, 68, 4],
    // Quais
    ['carve', 55, 52, 3, 9], ['plat', 55, 52, 3], ['plat', 55, 56, 3], ['cave', 30, 58, 70, 12], ['plat', 55, 60, 3], ['plat', 58, 64, 4], ['carve', 60, 70, 40, 3],
    // 4.8 : une cachette que seul le Ricochet ouvre
    ['carve', 65, 7, 11, 4], ['carve', 73, 7, 3, 9],
  ],

  walls: [
    { x: 65, y: 7, w: 11, h: 9 },
    { x: 4, y: 22, w: 36, h: 22, windows: [[8, 25, 5, 16], [17, 24, 8, 18], [30, 25, 5, 16]] },
    { x: 40, y: 16, w: 66, h: 41, ruin: 14, windows: [[60, 34, 8, 16], [74, 34, 5, 16], [98, 32, 5, 18]] },
    { x: 106, y: 30, w: 54, h: 22, windows: [[114, 33, 5, 17], [123, 32, 8, 18], [135, 32, 8, 18], [147, 33, 5, 17]] },
    { x: 98, y: 12, w: 74, h: 14, windows: [[121, 14, 4, 9], [135, 14, 4, 9], [149, 14, 4, 9], [163, 14, 4, 9]] },
    { x: 172, y: 18, w: 8, h: 18 },
    { x: 160, y: 36, w: 36, h: 38, ruin: 3, windows: [[166, 38, 6, 12], [178, 38, 6, 12]] },
    { x: 30, y: 52, w: 70, h: 21, cave: 0.5 },
  ],

  exits: [{ id: 'sud', x: 188, y: 73, w: 4, h: 1, to: ['coeur', 'nord'], stand: [186, 52], face: -1 }],
  return: { x: 19, y: 43, to: 'reliquaire', at: { x: 183, y: 72 } },

  lanterns: [
    { id: 'trone-bas', x: 32, y: 44, verse: 'Le trône a coulé avec la ville. Il avait promis de ne pas l’abandonner.' },
    { id: 'palais', x: 109, y: 52, verse: 'L’orchestre a posé ses instruments. Personne n’a osé applaudir.' },
    { id: 'jardin', x: 168, y: 52, verse: 'Plus bas, ce n’est plus le royaume. C’est ce qu’il y avait avant.' },
  ],
  inscriptions: [
    { id: 'avenue', x: 54, y: 50, text: 'Ici passait le roi, chaque matin, à la même heure. C’était lui, l’heure.' },
    { id: 'portraits', x: 133, y: 26, text: 'Galerie des Rois-Cadrans. Le dernier portrait a été retourné contre le mur.' },
    { id: 'jardin', x: 183, y: 52, text: 'Sous ce puits dort celle qui a répondu. Elle n’a jamais voulu de mal. Elle voulait chanter aussi.' },
  ],
  water: [{ x: 60, y: 71, w: 40, h: 2, deep: true }],
  thorns: [[62, 57, 13]],
  memories: [[64, 51, 3], [70, 50, 3]],
  pendulums: [{ x: 128, y: 30, length: 12, time: 3 }, { x: 143.5, y: 30, length: 12, time: 3.3 }],

  relics: [
    { id: 'm-portrait', type: 'souvenir', x: 156, y: 24.4 },
    { id: 'm-silence', type: 'souvenir', x: 90, y: 27.4 },
    { id: 'm-orchestre', type: 'souvenir', x: 135.5, y: 39.4 },
    { id: 'o-couronne', type: 'coffre', object: 'couronne', x: 168, y: 26 },
    { id: 'echo-9', type: 'eclat', gain: 'echo', x: 34, y: 68 },
    { id: 't-lame-d-air', type: 'coffre', talisman: 'lame-d-air', x: 5, y: 44 },
    { id: 't-bocal', type: 'coffre', talisman: 'bocal-perce', x: 67, y: 11 },
  ],
  barriers: [
    { id: 'voile-palais', type: 'voile', x: 112, y: 52, w: 2, h: 22 },
    { id: 'cicatrice-jardin', type: 'cicatrice', x: 161, y: 52, w: 2, h: 8 },
    { id: 'mur-quais', type: 'mur', x: 40, y: 70, w: 2, h: 10 },
  ],
  bosses: [],
  people: [
    { who: 'scribe', x: 152, y: 26, talk: 'royaume' },
    { who: 'passeur', x: 58, y: 70, talk: 'royaume', dock: 'royaume' },
  ],
  foes: [
    ['duelliste', 57, 52], ['errant', 72, 40], ['duelliste', 90, 46], ['veilleur', 97, 52], ['errant', 92, 26],
    ['duelliste', 124, 52], ['duelliste', 140, 52], ['choriste', 154, 52], ['duelliste', 120, 26], ['choriste', 142, 26],
    ['veilleur', 178, 52], ['noye', 48, 70], ['noye', 36, 70],
  ],
  fireflies: [[86, 29.5], [82.5, 26], [79, 22.5], [75.5, 19], [74.5, 14]],
  hints: [],
  props: [
    ['trone', 19, 43], ['column', 7, 44, { h: 350 }], ['column', 37, 44, { h: 350 }], ['banner', 12, 22, { v: 0, drop: 30 }], ['banner', 27, 22, { v: 0, drop: 30 }], ['garde-or', 10, 44], ['garde-or', 28, 44, { flip: true }],
    ['column', 47.6, 48, { h: 200, broken: true }], ['garde-or', 60, 52], ['statue-2', 77, 52], ['column', 80, 52, { h: 230, broken: true }], ['garde-or', 85, 46], ['urns', 92, 46], ['column', 97.6, 52, { h: 330 }], ['banner', 99.6, 16, { v: 1, drop: 60 }], ['table', 88.6, 46],
    ['lustre', 121, 30, { hang: true }], ['lustre', 135.4, 30, { hang: true }], ['lustre', 149.6, 30, { hang: true }], ['column', 116, 52, { h: 350 }], ['column', 129, 52, { h: 350 }], ['column', 144, 52, { h: 350 }], ['column', 157, 52, { h: 350 }], ['table', 136.6, 52], ['garde-or', 119.6, 52], ['garde-or', 153, 52, { flip: true }],
    ['portrait-0', 111, 24], ['portrait-1', 118.6, 25], ['portrait-0', 129, 25], ['portrait-1', 144, 25], ['portrait-2', 157, 25], ['candelabre', 124, 26], ['candelabre', 148, 26], ['candelabre', 162, 26], ['garde-or', 106.8, 25],
    ['arbre-1', 172, 52], ['arbre-2', 180.6, 52, { flip: true }], ['statue-0', 194, 52], ['urns', 165.6, 52],
    ['ponton', 60, 70], ['roseaux-0', 52, 70], ['statue-1', 44.6, 70], ['candles-1', 36, 70],
  ],
  scatter: { floor: { 'candles-0': 1.6, 'candles-2': 1.6, urns: 1.6, 'rubble-0': 2, 'rubble-3': 2, remains: 1.4 }, gap: [4, 9] },
  birds: [[56, 52], [80, 52], [176, 52]],
};
