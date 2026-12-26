// « Le Quartier Muré » : derrière les briques de la Fosse 13. L'air est doux, et l'oiseau sait
// lire l'air. Quand il se tait, la galerie va prendre feu : une niche, ou le schiste, vite.
//   le mur (est, y 36) → autel du Canari → la galerie → le grand puits (x 104-126)
//   → en haut (y 20) et en bas (y 92), deux clochettes → l'air mort, et le Grisou (y 62)
//   → le mur aux treize mains → l'Envers (ouest)
export const mure = {
  id: 'mure', zone: 'mure',
  title: 'Le Quartier Muré', subtitle: 'On avait dit : plus personne',
  music: 'mure', scenery: 'mure', steps: 'gravier',
  width: 200, height: 104,
  map: { x: -506, y: 100 },
  spawn: { x: 194, y: 36 },
  air: { wind: 0.2, drips: 0.9 },

  theme: {
    style: 'mure',
    terrain: { 1: '070608 151214 2e2a2c 4a4440 6a6254 948c70 c0b898 e8e2be', 3: '180a08 3a1812 6a2c1c 9c4a2a c87a46 ecb47c' },
    wall: { 2: '151118 292429 3e363a 554c4b 6f665d 897f6d a79d83', 3: '2c1515 4e231f 713327 924b33 b26847 ce926b' },
    leaf: ['#151214', '#2e2a2c', '#4a4440', '#6a6254', '#948c70', '#c0b898'],
    backdrop: 0xffffff, props: 0xe6e0d4, veil: 0x040304, dark: 0.28, fog: 0x8a8470,
  },

  terrain: [
    // L'entrée, et la gaine de la première clochette
    ['carve', 172, 24, 28, 12], ['fill', 172, 24, 6, 2], ['carve', 180, 10, 5, 14], ['fill', 186, 35, 5, 1],
    // La galerie : deux niches dans le sol
    ['carve', 126, 25, 46, 11], ['carve', 141, 36, 5, 4], ['carve', 158, 36, 5, 4], ['fill', 126, 25, 6, 3], ['fill', 149, 35, 5, 1],
    // Le grand puits
    ['carve', 104, 6, 22, 86], ['fill', 116, 36, 10, 2], ['fill', 104, 62, 8, 2], ['plat', 104, 50, 5], ['plat', 112, 43, 5], ['plat', 118, 29, 4], ['plat', 110, 24, 4], ['plat', 104, 20, 5],
    ['plat', 118, 56, 6], ['plat', 112, 70, 5], ['plat', 120, 77, 6], ['plat', 110, 84, 5],
    // En haut : la galerie des oiseaux
    ['carve', 34, 9, 70, 11], ['fill', 60, 9, 8, 4], ['carve', 88, 20, 5, 4], ['carve', 70, 20, 5, 4], ['carve', 50, 20, 6, 4], ['fill', 78, 19, 5, 1], ['fill', 34, 9, 6, 5],
    ['carve', 24, 12, 10, 8],
    // En bas : l'écurie du fond, et ses remblais
    ['carve', 22, 80, 82, 12], ['slag', 78, 92, 8, 4], ['slag', 56, 92, 8, 4], ['fill', 22, 80, 12, 3], ['fill', 40, 91, 6, 1], ['slag', 66, 80, 3, 12], ['carve', 36, 92, 10, 8], ['plat', 36, 92, 4], ['fill', 40, 92, 6, 2],
    // L'air mort
    ['carve', 88, 50, 16, 12], ['carve', 42, 40, 46, 22], ['fill', 42, 40, 6, 5], ['fill', 82, 40, 6, 5], ['carve', 50, 62, 5, 4], ['carve', 75, 62, 5, 4],
    // Le mur aux treize mains, et ce qu'il y a derrière
    ['carve', 0, 50, 42, 12], ['fill', 20, 50, 5, 3], ['fill', 28, 61, 6, 1],
  ],

  walls: [
    { x: 172, y: 24, w: 28, h: 12 }, { x: 180, y: 10, w: 5, h: 14, cave: 0 }, { x: 126, y: 25, w: 46, h: 11 },
    { x: 104, y: 6, w: 22, h: 30, ruin: 3 }, { x: 104, y: 36, w: 22, h: 30 }, { x: 104, y: 66, w: 22, h: 26 },
    { x: 68, y: 9, w: 36, h: 11 }, { x: 24, y: 9, w: 44, h: 11 },
    { x: 62, y: 80, w: 42, h: 12 }, { x: 22, y: 80, w: 40, h: 12 }, { x: 36, y: 92, w: 10, h: 8, cave: 0.1 },
    { x: 88, y: 50, w: 16, h: 12 }, { x: 42, y: 40, w: 46, h: 22 }, { x: 0, y: 50, w: 42, h: 12 },
    ...[[141, 36, 5, 4], [158, 36, 5, 4], [88, 20, 5, 4], [70, 20, 5, 4], [50, 20, 6, 4], [50, 62, 5, 4], [75, 62, 5, 4]].map(([x, y, w, h]) => ({ x, y, w, h, cave: 0 })),
  ],

  exits: [
    { id: 'fosse', x: 199, y: 26, w: 1, h: 10, to: ['fosse', 'mure'], stand: [195.5, 36], face: -1 },
    { id: 'envers', x: 0, y: 52, w: 1, h: 10, to: ['envers', 'mure'], stand: [4, 62], face: 1 },
  ],

  // Le premier : l'air de l'arène, que seul le Grisou allume.
  gas: [
    { x: 42, y: 40, w: 46, h: 22, every: 1e9 },
    { x: 126, y: 25, w: 46, h: 11, every: 8, phase: 2 },
    { x: 34, y: 9, w: 70, h: 11, every: 7, phase: 3 },
    { x: 24, y: 80, w: 80, h: 12, every: 8, phase: 1 },
  ],
  refuges: [[141, 36, 5, 4], [158, 36, 5, 4], [88, 20, 5, 4], [70, 20, 5, 4], [50, 20, 6, 4], [50, 62, 5, 4], [75, 62, 5, 4], [36, 92, 10, 8]],

  lanterns: [
    { id: 'mortier', x: 194, y: 36, verse: 'Le mortier a gardé la trace d’une truelle, d’un pouce, et de quelqu’un qui a hésité.' },
    { id: 'puits', x: 121, y: 36, verse: 'On respire doucement, ici. Pas par peur. Par politesse.' },
    { id: 'seuil', x: 96, y: 62, verse: 'L’oiseau s’est tu. Il n’a pas peur. Il écoute.' },
    { id: 'mains', x: 14, y: 62, verse: 'Treize mains, dans le mortier frais. La dernière est toute petite, et posée bien plus bas.' },
  ],
  inscriptions: [
    { id: 'entree', x: 176, y: 36, text: 'Côté Fosse, le mur est lisse. De ce côté-ci, il est couvert de traits. On n’a pas gravé des jours. On a gravé des coups.' },
    { id: 'galerie', x: 134, y: 36, text: '« L’air mort est doux. Le canari est meilleur juge. S’il se tait, tais-toi, et couche-toi. »' },
    { id: 'oiseaux', x: 28, y: 20, text: 'Quarante cages, toutes ouvertes. Avant de partir, ils ont pris le temps d’ouvrir quarante cages.' },
    { id: 'ecurie', x: 50, y: 92, text: 'Dans la mangeoire, une poignée d’avoine et un mot : « Merci. Pardon. On te laisse la moitié. »' },
    { id: 'conseil', x: 24, y: 62, text: 'On a voté, assis par terre. Rester, ou descendre. Treize voix pour descendre, dont une qui ne savait pas encore parler.' },
  ],

  relics: [
    { id: 'canari', type: 'autel', power: 'canari', x: 188, y: 35 },
    { id: 'm-mur', type: 'souvenir', x: 8, y: 59.6 },
    { id: 'm-lampes-soufflees', type: 'souvenir', x: 41, y: 97.6 },
    { id: 'vie-19', type: 'coffre', gain: 'vie', x: 26, y: 20 },
    { id: 'echo-20', type: 'coffre', gain: 'echo', x: 27, y: 92 },
    { id: 'vie-20', type: 'coffre', gain: 'vie', x: 124, y: 36 },
    { id: 't-cage', type: 'coffre', talisman: 'cage', x: 114, y: 92 },
  ],
  barriers: [
    { id: 'clochette-entree', type: 'sonnette', x: 172, y: 36, w: 2, h: 11, bell: { x: 182.5, y: 13 } },
    { id: 'clochette-haut', type: 'sonnette', x: 101, y: 62, w: 2, h: 12, bell: { x: 37, y: 16 } },
    { id: 'clochette-bas', type: 'sonnette', x: 91, y: 62, w: 2, h: 12, bell: { x: 30, y: 85 } },
  ],
  bosses: [{ id: 'grisou', x: 64, y: 62, arena: [43, 41, 44, 21], gates: [[40, 62, 12], [88, 62, 12]] }],
  people: [],
  foes: [
    ['meche', 166, 36], ['meche', 137, 36], ['estoupee', 152, 35], ['meche', 132, 36],
    ['meche', 107, 20], ['meche', 96, 20], ['estoupee', 80, 19], ['meche', 64, 20], ['meche', 44, 20],
    ['estoupee', 116, 92], ['meche', 96, 92], ['meche', 74, 92], ['estoupee', 50, 92], ['meche', 30, 92], ['meche', 106, 62], ['estoupee', 34, 62],
    ['etancon', 169, 36], ['etancon', 101, 20], ['etancon', 38.6, 20], ['etancon', 100, 92], ['etancon', 26, 62],
  ],
  hints: [{ id: 'canari', x: 174, y: 24, w: 24, h: 12, item: 'canari' }],
  props: [
    ['mur-ferme', 196, 36], ['etai-1', 180, 36], ['charbon-0', 175, 36], ['banc-mine', 151, 35], ['etai-2', 164, 36], ['etai-1', 136, 36], ['tuyau', 146, 28], ['souliers', 131, 36], ['charbon-1', 128, 36],
    ['cage-puits', 118, 92], ['echelle', 125, 92], ['tuyau', 108, 30], ['etai-2', 107, 62],
    ['etai-2', 98, 20], ['etai-1', 60, 20], ['banc-mine', 80, 19], ['souliers', 46, 20], ['etai-2', 36, 20], ['tuyau', 84, 11],
    ['etai-1', 90, 92], ['pompe', 98, 92], ['etai-1', 47, 92], ['banc-mine', 43, 91], ['etai-2', 34, 92], ['benne-versee', 60, 92], ['souliers', 41, 100],
    ['etai-1', 92, 62], ['mur-ferme', 6, 62], ['etai-2', 18, 62], ['souliers', 31, 61], ['charbon-1', 38, 62],
  ],
  scatter: { floor: { 'rubble-0': 1, 'rubble-1': 1, 'charbon-0': 1, 'charbon-1': 0.6 }, gap: [7, 13] },
};
