// « L'Envers » : le dessous de Nétherion. Des mains l'ont porté si longtemps que le plafond en
// est devenu lisse. D'un geste, le plafond devient le sol : on y marche, on y tombe, on revient.
//   l'arrivée (est, y 36) → autel → le vide (x 160-200) → le palier → le grand puits (x 108-138)
//   → la corniche (y 22) → la chute → les Deux Mains (x 18-64, y 48) → la Remontée (ouest)
export const envers = {
  id: 'envers', zone: 'envers',
  title: 'L’Envers', subtitle: 'Quelqu’un portait tout ça',
  music: 'envers', scenery: 'envers',
  width: 240, height: 100,
  map: { x: -756, y: 126 },
  spawn: { x: 234, y: 36 },
  air: { wind: 0.4, drips: 0 },

  theme: {
    style: 'envers',
    terrain: { 1: '2c2840 443e5c 625c7a 847e96 a6a2b2 c4c2ca e0dee2 fdfbf4', 3: '1c1838 38306a 5e52a0 8c80d0 c0b4f4 f0eaff' },
    wall: { 2: '24203a 363050 4c466a 686284 88829c a8a4b4 c8c6d0', 3: '1a1634 302a58 4c4484 7468b0 a096d4 cec6f0' },
    leaf: ['#443e5c', '#625c7a', '#847e96', '#a6a2b2', '#c4c2ca', '#fdfbf4'],
    backdrop: 0xffffff, props: 0xf6f4ff, veil: 0x1a1630, dark: 0.12, fog: 0xd0cce0,
  },

  terrain: [
    // L'arrivée, et l'autel
    ['carve', 200, 24, 40, 12], ['fill', 214, 35, 8, 1], ['fill', 228, 24, 5, 3],
    // Le vide : il n'y a de chemin qu'au plafond
    ['carve', 160, 24, 40, 34], ['fill', 176, 50, 6, 8], ['carve', 200, 44, 14, 8], ['fill', 184, 24, 4, 5],
    // Le palier : on y entre par le plafond, et seulement par là. Et ce qui pend
    ['carve', 138, 24, 24, 12], ['fill', 158, 28, 4, 8], ['fill', 148, 31, 4, 5],
    // Le grand puits
    ['carve', 108, 8, 30, 82], ['fill', 116, 64, 14, 3], ['fill', 108, 48, 12, 3], ['fill', 126, 38, 12, 3], ['fill', 114, 24, 9, 3], ['fill', 108, 86, 8, 4],
    // La galerie basse, où l'on n'était pas censé venir
    ['carve', 54, 74, 54, 16], ['fill', 54, 74, 10, 5], ['fill', 78, 82, 5, 8], ['fill', 92, 74, 5, 8],
    // La corniche, et la chute
    ['carve', 74, 8, 34, 14], ['fill', 90, 8, 4, 6], ['carve', 74, 22, 8, 26], ['carve', 82, 34, 14, 14], ['plat', 74, 34, 3],
    // Les Deux Mains
    ['carve', 62, 36, 14, 12], ['carve', 18, 28, 46, 20],
    ['carve', 0, 36, 20, 12],
  ],

  walls: [
    { x: 200, y: 24, w: 40, h: 12 }, { x: 200, y: 44, w: 14, h: 8, cave: 0.1 }, { x: 138, y: 24, w: 24, h: 12 },
    { x: 108, y: 62, w: 30, h: 28, ruin: 4 }, { x: 108, y: 34, w: 30, h: 28, ruin: 4 }, { x: 108, y: 8, w: 30, h: 26, ruin: 4 },
    { x: 54, y: 74, w: 54, h: 16 }, { x: 74, y: 8, w: 34, h: 14 }, { x: 74, y: 22, w: 22, h: 26 },
    { x: 18, y: 28, w: 46, h: 20 }, { x: 64, y: 36, w: 10, h: 12 }, { x: 0, y: 36, w: 18, h: 12 },
  ],

  exits: [
    { id: 'mure', x: 239, y: 26, w: 1, h: 10, to: ['mure', 'envers'], stand: [235.5, 36], face: -1 },
    { id: 'remontee', x: 0, y: 38, w: 1, h: 10, to: ['remontee', 'envers'], stand: [4, 48], face: 1 },
  ],
  lanterns: [
    { id: 'dessous', x: 232, y: 36, verse: 'Ici, les lanternes sont tenues par des mains. Elles tremblent un peu, à force.' },
    { id: 'palier', x: 142, y: 36, verse: 'Le plafond est tiède. On dirait qu’on vient de le lâcher.' },
    { id: 'paumes', x: 91, y: 48, verse: 'Porter quelqu’un, ça s’apprend vite. Le poser, on n’en parle jamais.' },
    { id: 'lache', x: 12, y: 48, verse: 'Rien n’est tombé. Il ne tenait plus que ses propres mains.' },
  ],
  inscriptions: [
    { id: 'arrivee', x: 206, y: 36, text: 'Quand les treize sont descendus, le sol n’allait pas plus loin. Alors quelque chose s’est mis dessous.' },
    { id: 'palier', x: 155, y: 36, text: '« Il y a quelqu’un, là-dessous. On lui a demandé son nom. Il a demandé ce que c’était. »' },
    { id: 'corniche', x: 98, y: 22, text: 'Sous le royaume, à l’endroit du trône, la pierre est usée en creux. Il l’a porté sur l’épaule, celui-là.' },
    { id: 'basse', x: 70, y: 90, text: 'Des berceaux de pierre, alignés, tous vides, tous à la taille d’une main. Il s’entraînait.' },
  ],

  thorns: [[160, 58, 16], [182, 58, 18]],
  // Deux crochets pour qui tombe dans le vide avant d'avoir trouvé l'autel : on remonte, on ne traverse pas.
  rings: [[198, 44], [196, 37]], crumbles: [], water: [],

  relics: [
    { id: 'envers', type: 'autel', power: 'envers', x: 218, y: 35 },
    { id: 'm-dessous', type: 'souvenir', x: 58, y: 87.6 },
    { id: 'm-berceuse-bas', type: 'souvenir', x: 8, y: 45.6 },
    { id: 'echo-21', type: 'coffre', gain: 'echo', x: 210, y: 52 },
    { id: 'vie-21', type: 'coffre', gain: 'vie', x: 179, y: 50 },
  ],
  barriers: [],
  bosses: [{ id: 'mains', x: 41, y: 48, arena: [19, 29, 44, 19], gates: [[16, 48, 12], [64, 48, 12]] }],
  people: [],
  foes: [
    ['index', 208, 36], ['index', 152, 31], ['chute', 184, 34], ['chute', 168, 34], ['index', 122, 64], ['chute', 130, 20], ['index', 112, 48], ['index', 131, 38], ['chute', 118, 74],
    ['index', 100, 90], ['index', 66, 90], ['chute', 86, 80], ['index', 84, 22], ['index', 79, 48],
    ['renverse', 222.6, 36], ['renverse', 112, 8], ['renverse', 126.6, 64], ['renverse', 88, 90], ['renverse', 98, 22],
  ],
  hints: [{ id: 'envers', x: 196, y: 24, w: 24, h: 12, item: 'envers' }],
  props: [
    ['main-tendue', 224, 36], ['porte-seule', 203, 36], ['main-ouverte', 145, 36], ['main-tendue', 122, 64], ['main-ouverte', 113, 48], ['main-tendue', 132, 38],
    ['main-ouverte', 104, 90], ['main-tendue', 86, 90], ['porte-seule', 62, 90], ['main-ouverte', 80, 22], ['porte-seule', 104, 22], ['main-tendue', 86, 48], ['main-ouverte', 70, 48], ['porte-seule', 5, 48],
  ],
  scatter: null,

  /** Ce qu'on trouve la tête en bas : hauteurs comptées depuis l'ancien plancher du monde. */
  envers: {
    relics: [
      { id: 'vie-22', type: 'coffre', gain: 'vie', x: 186, y: 71 },
      { id: 't-paume', type: 'coffre', talisman: 'paume', x: 100, y: 26 },
    ],
    bosses: [{ id: 'mains', x: 41, y: 72, arena: [19, 52, 44, 20], gates: [[16, 64, 12], [64, 64, 12]] }],
    foes: [['index', 194, 76], ['index', 170, 76], ['chute', 178, 66], ['index', 144, 76], ['index', 128, 92], ['chute', 134, 80], ['index', 122, 33], ['index', 104, 92], ['index', 84, 26], ['index', 70, 21],
      ['renverse', 182, 76], ['renverse', 112.4, 92], ['renverse', 160, 76]],
    props: [['main-tendue', 192, 76], ['main-ouverte', 172, 76], ['main-tendue', 142, 76], ['main-ouverte', 130, 92], ['main-tendue', 98, 92], ['main-ouverte', 86, 26]],
  },
};
