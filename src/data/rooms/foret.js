// « La Forêt des Murmures » : une clairière sur deux étages, un arbre creux qui
// relie tout, et des racines en dessous.
//   entrée (ouest, y 19) → clairière (y 42) → Grand Arbre → arène de la Reine
//   canopée (y 13) → raccourci de la Cathédrale · racines (y 58) → Lac des Âmes
export const foret = {
  id: 'foret', zone: 'foret',
  title: 'La Forêt des Murmures', subtitle: 'Les arbres ont retenu les derniers mots',
  music: 'foret', scenery: 'foret', steps: 'feuilles',
  width: 196, height: 66,
  map: { x: 412, y: 112 },
  spawn: { x: 6, y: 19 },

  theme: {
    style: 'racine',
    terrain: { 1: '06090c 0e1716 182623 263a31 3d5542 5f7755 91a577 d2dba4', 3: '08201c 0d3a30 176049 2f8f5e 74c46c d6f29a' },
    wall: { 2: '091116 0e1f25 152f31 1d413d 29564a 3c6f59 578b6a', 3: '0a2018 103026 174433 215c40 2f774f 469360' },
    leaf: ['#08201c', '#0d3a30', '#176049', '#2f8f5e', '#74c46c', '#d6f29a'],
    backdrop: 0xffffff, props: 0xd6f0dc, veil: 0x02100f, dark: 0.42, fog: 0x7fe0b4,
  },

  terrain: [
    ['cave', 0, 9, 24, 10], ['carve', 0, 13, 6, 6],                  // lisière
    ['cave', 24, 6, 88, 36], ['carve', 22, 13, 5, 6],                 // clairière
    ['plat', 25, 22, 4], ['plat', 30, 26, 4], ['plat', 25, 30, 4], ['plat', 30, 34, 4], ['plat', 25, 38, 4],
    ['fill', 40, 40, 12, 2], ['fill', 44, 38, 5, 2],
    ['carve', 58, 42, 11, 5],
    ['fill', 90, 39, 6, 3], ['fill', 96, 41, 2, 1],
    ['plat', 79, 33, 5], ['plat', 86, 29, 5], ['plat', 79, 25, 4], ['plat', 87, 21, 5], ['plat', 95, 18, 5], ['plat', 104, 15, 5],
    ['plat', 66, 22, 5], ['plat', 54, 20, 4], ['plat', 40, 16, 5],    // vers l'ouest, au-dessus des ronces
    // Le Grand Arbre
    ['carve', 116, 6, 14, 52], ['carve', 112, 36, 4, 6], ['carve', 112, 10, 4, 5], ['carve', 130, 37, 4, 5], ['carve', 130, 8, 4, 5],
    ['fill', 116, 42, 14, 2], ['carve', 121, 42, 4, 2], ['plat', 121, 42, 4],
    ['plat', 117, 38, 4], ['plat', 125, 34, 4], ['plat', 117, 30, 4], ['plat', 125, 26, 4], ['plat', 117, 22, 4], ['plat', 125, 18, 4],
    ['plat', 117, 47, 4], ['plat', 125, 51, 4], ['plat', 117, 55, 3],
    // Canopée de l'est
    ['cave', 134, 3, 58, 10], ['carve', 132, 8, 5, 5], ['carve', 160, 0, 4, 6], ['plat', 156, 9, 3], ['plat', 160, 6, 4], ['plat', 160, 2, 4],
    // La cour de la Reine
    ['cave', 134, 17, 46, 25], ['carve', 132, 37, 6, 5], ['plat', 140, 37, 5], ['plat', 169, 37, 5], ['plat', 154, 33, 6],
    ['cave', 182, 33, 12, 9], ['carve', 178, 37, 7, 5], ['carve', 188, 42, 4, 10], ['plat', 188, 42, 4],
    // Les racines
    ['cave', 30, 47, 82, 11], ['carve', 108, 53, 8, 5], ['carve', 130, 53, 7, 5], ['cave', 134, 47, 60, 11],
    ['plat', 188, 54, 4], ['plat', 188, 50, 4], ['plat', 188, 46, 4],
    ['carve', 100, 58, 4, 8], ['plat', 100, 58, 4],
    ['fill', 66, 56, 8, 2], ['fill', 150, 56, 9, 2],
    ['carve', 18, 50, 10, 8], ['carve', 28, 54, 5, 4],                // alcôve blessée (Griffe)
    ['carve', 8, 24, 12, 6], ['carve', 20, 26, 4, 4],                 // cellule oubliée (Vision)
    // 4.8 : les cachettes que seuls les nouveaux pouvoirs ouvrent
    ['carve', 64, 2, 13, 4], ['carve', 74, 2, 3, 8],
  ],

  walls: [
    { x: 64, y: 2, w: 13, h: 7, cave: 0 },
    { x: 0, y: 9, w: 24, h: 10, cave: 0.55 },
    { x: 24, y: 6, w: 88, h: 41, cave: 0.9 },
    { x: 112, y: 6, w: 22, h: 52, cave: 0.12 },
    { x: 134, y: 0, w: 58, h: 13, cave: 0.7 },
    { x: 134, y: 17, w: 48, h: 25, cave: 0.72 },
    { x: 182, y: 33, w: 12, h: 13, cave: 0.4 },
    { x: 30, y: 47, w: 82, h: 11, cave: 0.35 }, { x: 134, y: 46, w: 60, h: 12, cave: 0.35 },
    { x: 100, y: 58, w: 4, h: 8, cave: 0 }, { x: 18, y: 50, w: 12, h: 8, cave: 0 }, { x: 8, y: 24, w: 16, h: 6, cave: 0 },
  ],

  // Trouées dans la canopée : [x, y, largeur, hauteur]
  shafts: [[46, 6, 1.1, 1.5], [63, 6, 0.8, 1.7], [84, 6, 1.2, 1.4], [103, 6, 0.7, 1.2], [146, 17, 0.9, 1.3], [158, 17, 1.2, 1.4], [172, 17, 0.8, 1.2], [148, 3, 0.8, 0.6], [178, 3, 0.9, 0.6]],

  exits: [
    { id: 'ouest', x: 0, y: 13, w: 1, h: 6, to: ['reliquaire', 'est'], stand: [3.5, 19], face: 1 },
    { id: 'nord', x: 160, y: 0, w: 4, h: 1, to: ['cathedrale', 'sud'], stand: [157.5, 9], face: -1 },
    { id: 'sud', x: 100, y: 65, w: 4, h: 1, to: ['lac', 'nord'], stand: [98, 58], face: -1 },
  ],

  lanterns: [
    { id: 'lisiere', x: 15, y: 19, verse: 'Chaque arbre a gardé un mot. Le tien n’est pas encore tombé.' },
    { id: 'clairiere', x: 84, y: 42, verse: 'Ils dansaient ici, la nuit où l’on a interdit la musique.' },
    { id: 'racines', x: 142, y: 58, verse: 'Sous les racines, il y a encore quelqu’un qui récite des prénoms.' },
  ],
  inscriptions: [
    { id: 'arbres', x: 20, y: 19, text: 'Quand la voix fut interdite, on vint chuchoter aux arbres. Eux n’avaient rien juré.' },
    { id: 'reine', x: 128, y: 42, text: 'Ne lui parle pas de lui. Elle garde sa place à table depuis cent ans.' },
    { id: 'racine', x: 106, y: 58, text: 'Le puits descend au lac. Ce que la forêt répète, le lac l’avale.' },
  ],
  water: [{ x: 40, y: 57, w: 22, h: 1, deep: false }, { x: 160, y: 57, w: 20, h: 1, deep: false }],
  thorns: [[58, 47, 11]],
  springs: [[75, 42], [47, 38], [168, 58]],
  crumbles: [],

  relics: [
    { id: 'saut', type: 'autel', power: 'saut', x: 157, y: 42, after: 'reine' },
    { id: 'vie-5', type: 'coffre', gain: 'vie', x: 42.5, y: 16 },
    { id: 'echo-5', type: 'coffre', gain: 'echo', x: 21, y: 58 },
    { id: 'm-dernier-mot', type: 'souvenir', x: 106.5, y: 13.5 },
    { id: 'm-bal', type: 'souvenir', x: 12, y: 28.6 },
    { id: 'm-table', type: 'souvenir', x: 190, y: 40.4 },
    { id: 'o-peigne', type: 'coffre', object: 'peigne', x: 188, y: 13 },
    { id: 't-frolement', type: 'coffre', talisman: 'frolement', x: 192, y: 58 },
    { id: 'ricochet', type: 'autel', power: 'ricochet', x: 140, y: 13 },
    { id: 'arc', type: 'coffre', weapon: 'arc', x: 67, y: 6 },
  ],
  barriers: [
    { id: 'voile-clairiere', type: 'voile', x: 63, y: 47, w: 2, h: 41 },
    { id: 'cicatrice-racines', type: 'cicatrice', x: 28, y: 58, w: 2, h: 4 },
    { id: 'mur-foret', type: 'mur', x: 20, y: 30, w: 4, h: 4 },
  ],
  bosses: [{ id: 'reine', x: 160, y: 42, arena: [138, 18, 40, 24], gates: [[134, 42, 5], [181, 42, 5]] }],
  people: [
    { who: 'scribe', x: 104, y: 42, talk: 'foret' },
    { who: 'enfant', x: 72, y: 58, talk: 'foret' },
  ],
  foes: [
    ['phalene', 38, 30], ['brame', 36, 42], ['phalene', 73, 34], ['brame', 100, 42], ['phalene', 90, 24], ['rampant', 106, 42],
    ['phalene', 123, 26], ['rampant', 119, 58], ['phalene', 58, 24],
    ['rampant', 50, 58], ['phalene', 60, 52], ['brame', 90, 58], ['rampant', 152, 56], ['phalene', 164, 51], ['brame', 178, 58],
    ['phalene', 146, 8], ['rampant', 152, 13], ['rampant', 176, 13], ['phalene', 182, 8],
  ],
  fireflies: [[80.5, 20], [77.5, 14.5], [75.5, 9.5], [144.5, 9]],
  hints: [{ id: 'luciole', x: 74, y: 12, w: 14, h: 13, power: 'ricochet' }, { id: 'spring', x: 70, y: 34, w: 9, h: 9 }],
  props: [
    ['arbre-0', 9.5, 19], ['arbre-1', 36, 42], ['arbre-2', 55, 42], ['arbre-0', 80, 42, { flip: true }], ['arbre-1', 101, 42, { flip: true }],
    ['arbre-2', 140, 42], ['arbre-0', 175, 42], ['souche', 28.5, 42], ['souche', 184, 42],
    ['trone-ronces', 164, 42], ['statue-0', 146, 42], ['statue-2', 171, 42, { flip: true }],
    ['chain', 123, 6, { h: 90, end: 2 }], ['candles-1', 118, 42],
  ],
  scatter: { floor: { 'fougere-0': 5, 'fougere-1': 5, 'champi-0': 2, 'champi-1': 3, 'glowcaps-0': 2, 'glowcaps-1': 2, 'rubble-1': 1, remains: 0.6 }, gap: [2.2, 6] },
  birds: [[31, 42], [87, 42], [109, 42], [186, 42], [66, 56]],
};
