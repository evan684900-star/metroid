// « Le Cœur de l'Abîme » : une descente qui bat. Les épines sortent au rythme du
// cœur ; tout en bas, celle qui appelait Eon depuis le début.
export const coeur = {
  id: 'coeur', zone: 'coeur',
  title: 'Le Cœur de l’Abîme', subtitle: 'Avant le royaume, il y avait déjà ce bruit',
  music: 'coeur', scenery: 'coeur', steps: 'chair',
  width: 130, height: 82,
  map: { x: 430, y: 364 },
  spawn: { x: 50, y: 22 },

  theme: {
    style: 'chair',
    terrain: { 1: '0c0408 1c0812 330e1e 541a2a 7e2c36 ac4c46 dc8a66 ffd8a8', 3: '1c0806 401210 7a2415 c04a1c f08a34 ffe08a' },
    wall: { 2: '190a13 2b101f 3f162d 571d3a 712947 8d3c53 ab5665', 3: '2e0d0d 471410 661f1b 8b2e23 b04729 d46b39' },
    leaf: ['#1c0812', '#330e1e', '#541a2a', '#7e2c36', '#ac4c46', '#dc8a66'],
    backdrop: 0xffffff, props: 0xffc8b8, veil: 0x0a0104, dark: 0.3, fog: 0xff7a5a, pulse: 1,
  },

  terrain: [
    ['carve', 58, 0, 4, 12], ['cave', 38, 7, 40, 15],
    ['plat', 54, 18, 4], ['plat', 61, 14, 4], ['plat', 58, 10, 4], ['plat', 58, 6, 4], ['plat', 58, 2, 4],
    ['carve', 74, 15, 10, 7], ['cave', 80, 8, 42, 14],
    ['carve', 108, 22, 10, 22], ['plat', 108, 26, 4], ['plat', 114, 30, 4], ['plat', 108, 34, 4], ['plat', 114, 38, 4],
    ['cave', 28, 31, 90, 13], ['carve', 70, 44, 20, 4], ['carve', 46, 44, 10, 4],
    ['carve', 18, 36, 10, 32], ['carve', 24, 36, 8, 8], ['plat', 18, 47, 4], ['plat', 24, 51, 4], ['plat', 18, 55, 4], ['plat', 24, 59, 4], ['plat', 18, 63, 4],
    ['cave', 18, 55, 32, 13], ['carve', 46, 62, 12, 6], ['fill', 54, 68, 4, 4],
    ['cave', 56, 51, 62, 21], ['carve', 54, 62, 6, 6], ['fill', 56, 68, 3, 4], ['fill', 59, 70, 3, 2],
    ['plat', 66, 66, 5], ['plat', 104, 66, 5], ['plat', 74, 61, 5], ['plat', 96, 61, 5],
  ],

  walls: [
    { x: 38, y: 0, w: 42, h: 22, cave: 0.5 }, { x: 80, y: 8, w: 42, h: 36, cave: 0.45 }, { x: 28, y: 31, w: 80, h: 17, cave: 0.45 },
    { x: 18, y: 36, w: 32, h: 32, cave: 0.35 }, { x: 50, y: 50, w: 70, h: 22, cave: 0.85 },
  ],

  exits: [{ id: 'nord', x: 58, y: 0, w: 4, h: 1, to: ['royaume', 'sud'], stand: [56, 18], face: -1 }],

  lanterns: [
    { id: 'battement', x: 46, y: 22, verse: 'Elle t’appelle depuis le début. Avec ta voix.' },
    { id: 'bord', x: 36, y: 68, verse: 'Dernière flamme. Après elle, il n’y a plus que toi.' },
  ],
  inscriptions: [
    { id: 'avant', x: 70, y: 22, text: 'Nous l’avons nourrie de chansons pour qu’elle dorme. Personne ne lui a demandé si elle dormait.' },
    { id: 'choix', x: 42, y: 68, text: 'Roi ou voix. Le Cadran n’a jamais eu qu’une aiguille.' },
  ],
  water: [],
  thorns: [[86, 22, 5, 'pouls'], [94, 22, 5, 'pouls'], [102, 22, 4, 'pouls'], [70, 48, 20], [46, 48, 10], [60, 44, 6, 'pouls'], [36, 44, 5, 'pouls']],
  memories: [[73, 43, 3], [79, 42, 3], [85, 43, 3]],
  crumbles: [[49, 43, 3]],

  relics: [
    { id: 'm-voix', type: 'souvenir', x: 114, y: 20.4 },
    { id: 'echo-10', type: 'eclat', gain: 'echo', x: 116, y: 42 },
    { id: 't-coeur-de-rechange', type: 'coffre', talisman: 'coeur-de-rechange', x: 29, y: 44 },
  ],
  barriers: [{ id: 'voile-coeur', type: 'voile', x: 80, y: 48, w: 2, h: 18 }],
  bosses: [{ id: 'coeur', x: 88, y: 72, arena: [62, 51, 52, 21], gates: [[57, 68, 6]] }],
  people: [{ who: 'enfant', x: 50, y: 68, talk: 'coeur' }],
  foes: [['reflet', 70, 22], ['reflet', 100, 44], ['rampant', 92, 44], ['reflet', 68, 44], ['errant', 40, 38], ['reflet', 43.5, 44], ['errant', 23, 58]],
  hints: [],
  props: [
    ['cote-0', 44, 22], ['cote-1', 72, 22], ['cote-0', 84, 22], ['cote-1', 100, 22], ['cote-0', 119, 22, { flip: true }],
    ['cote-1', 34, 44], ['cote-0', 66, 44], ['cote-1', 95, 44], ['cote-0', 104, 44], ['oeuf-0', 50, 22], ['oeuf-1', 92, 22], ['oeuf-0', 58, 44], ['oeuf-1', 106, 44],
    ['cote-1', 28, 68], ['oeuf-0', 22, 68], ['cote-0', 48, 68], ['cote-0', 64, 72], ['cote-1', 112, 72, { flip: true }],
  ],
  scatter: { floor: { 'oeuf-0': 2, 'oeuf-1': 2, 'cote-2': 3, remains: 2, 'glowcaps-1': 1 }, hang: {}, gap: [3, 7] },
  birds: [],
};
