// « Les Corons » : le village d'en haut, celui d'où l'on descendait. La même rue, deux fois :
// aujourd'hui sous la neige, et autrefois, un dimanche de juin. Ce qui est tombé ici tient
// encore debout là-bas ; ce qui est fermé là-bas s'est effondré ici.
//   octroi (ouest, y 40) → autel (x 46) → ravin et passerelle (x 58) → le pan de mur (x 76)
//   → rue du haut (y 26), troisième porte → bains-douches (y 54) → l'escalier du bureau
//   → la Compagnie (x 168, y 30) → le Clocher (est)
const W = 210, H = 64;

/** Ce que les deux époques ont en commun : la terre, les rues, les caves. */
const GROUND = [
  // La rue du bas, sous un ciel très grand
  ['carve', 0, 6, 98, 34], ['fill', 0, 6, 3, 24], ['fill', 26, 39, 8, 1],
  // Le ravin, et la cave du charbonnier
  ['carve', 58, 38, 12, 16], ['plat', 58, 50, 3], ['plat', 60, 45, 3], ['carve', 38, 47, 20, 7], ['fill', 38, 47, 3, 3],
  // La rue du haut
  ['carve', 96, 4, 58, 22], ['fill', 96, 26, 58, 14], ['fill', 90, 24, 8, 3],
  // Les bains-douches, sous la rue du haut
  ['carve', 142, 26, 8, 28], ['plat', 142, 34, 3], ['plat', 147, 41, 3], ['plat', 142, 47, 3],
  ['carve', 100, 44, 44, 10], ['fill', 100, 44, 4, 4], ['carve', 82, 46, 18, 8],
  ['carve', 150, 46, 12, 8],
  // La cage d'escalier du bureau, et le bureau
  ['carve', 158, 20, 8, 34], ['fill', 154, 4, 4, 38], ['carve', 158, 14, 50, 16], ['fill', 158, 14, 8, 4],
  ['fill', 200, 14, 10, 6],
];
const YARDS = [
  { x: 0, y: 28, w: 26, h: 12, ruin: 3 }, { x: 38, y: 47, w: 20, h: 7, cave: 0.1 },
  { x: 74, y: 24, w: 22, h: 16, ruin: 2, windows: [[85, 28, 3, 5], [90, 28, 3, 5]] },
  { x: 100, y: 13, w: 20, h: 13, ruin: 1, windows: [[103, 16, 3, 5], [109, 16, 3, 5], [115, 16, 3, 5]] },
  { x: 119, y: 13, w: 23, h: 13, ruin: 1, windows: [[127, 16, 3, 5], [133, 16, 3, 5]] },
  { x: 82, y: 44, w: 62, h: 13 }, { x: 142, y: 28, w: 8, h: 26 }, { x: 150, y: 46, w: 12, h: 8 },
  { x: 158, y: 18, w: 8, h: 36 }, { x: 166, y: 14, w: 34, h: 16, windows: [[170, 17, 4, 8], [181, 17, 4, 8], [192, 17, 4, 8]] }, { x: 200, y: 20, w: 10, h: 10 },
];
const SHARED = { zone: 'corons', width: W, height: H, map: { x: 44, y: -70 }, crumbles: [], water: [] };

export const corons = {
  ...SHARED,
  id: 'corons', twin: 'corons-jadis',
  title: 'Les Corons', subtitle: 'Soixante portes, toutes pareilles',
  music: 'corons', scenery: 'corons', steps: 'neige',
  spawn: { x: 6, y: 40 },
  air: { wind: 1.4, drips: 0 },

  theme: {
    style: 'coron',
    terrain: { 1: '10142a 1a2546 2f4068 4a6288 6f8cae 9ab6cc c8dbe4 f6faf6', 3: '1c1020 381c2c 5c2c36 84443e a8685a d09c84 f0d0b4' },
    wall: { 2: '0c1020 141c34 222e4c 344664 4c6280 6a849c 90a8b8', 3: '180e1a 2e1826 4a2630 6c3c3c 8c5a50 b4866c' },
    leaf: ['#1c2a44', '#31426a', '#5c7a96', '#90b0c4', '#c4d8e2', '#ffffff'],
    backdrop: 0xffffff, props: 0xe6eefa, veil: 0x0a1226, dark: 0.26, fog: 0xc4d6e6,
  },

  terrain: [...GROUND,
    // Aujourd'hui : une maison est tombée en travers de la rue, et la neige a comblé le reste
    ['fill', 74, 14, 6, 26], ['fill', 72, 14, 8, 3],
    ['fill', 84, 36, 6, 4], ['fill', 88, 32, 8, 8], ['carve', 90, 24, 6, 3], ['fill', 92, 28, 6, 4],
    ['fill', 54, 47, 3, 7],
    // La rue du haut : des toits crevés
    ['plat', 101, 19, 5], ['plat', 112, 15, 5], ['fill', 120, 20, 3, 6], ['plat', 130, 18, 4], ['plat', 137, 13, 5],
    // Les bains ont gelé
    ['fill', 108, 52, 14, 2], ['fill', 126, 44, 3, 6], ['fill', 96, 46, 3, 8],
    // L'escalier : il en reste une marche sur deux
    ['plat', 158, 47, 4], ['plat', 158, 33, 4], ['fill', 163, 38, 3, 2],
  ],
  walls: YARDS,

  exits: [
    { id: 'mer', x: 0, y: 30, w: 1, h: 10, to: ['mer', 'corons'], stand: [4, 40], face: 1 },
    { id: 'clocher', x: 209, y: 20, w: 1, h: 10, to: ['clocher', 'corons'], stand: [205, 30], face: -1 },
  ],
  lanterns: [
    { id: 'octroi', x: 14, y: 40, verse: 'Ici, on neige sur tout le monde pareil.' },
    { id: 'porte', x: 125, y: 26, verse: 'Une fenêtre allumée. Une seule. Elle a dû en user, du charbon.' },
    { id: 'bureau', x: 154, y: 54, verse: 'Au-dessus, on délibère. On délibère toujours au-dessus.' },
  ],
  inscriptions: [
    { id: 'octroi', x: 22, y: 40, text: 'Panneau : « Cité de la Fosse 13. Maisons propres, familles nombreuses. » On a gratté « nombreuses ».' },
    { id: 'croix', x: 136, y: 26, text: 'Treize croix sans date. Sur la dernière, on a hésité, et on a planté un piquet à côté, au cas où.' },
    { id: 'bains', x: 134, y: 54, text: 'Aux bains, chaque crochet a son numéro. Trois cent douze crochets. Au mur, quelqu’un a tracé des bâtons, puis il a cessé de compter les bâtons.' },
    { id: 'compagnie', x: 151, y: 54, text: 'Note de la Compagnie : « Vu le coût. Vu le délai. Vu qu’on n’entend plus rien. » Dans la marge, une autre main : « Vous avez écouté ? »' },
  ],
  relics: [
    { id: 'autrefois', type: 'autel', power: 'autrefois', x: 46, y: 40 },
    { id: 'm-soupe', type: 'souvenir', x: 105, y: 17 },
    { id: 'm-neige', type: 'souvenir', x: 139, y: 11.4 },
    { id: 'm-trois-jours', type: 'souvenir', x: 160, y: 31.4 },
    { id: 'o-registre', type: 'autel', object: 'registre', x: 186, y: 30, after: 'compagnie' },
    { id: 'vie-17', type: 'coffre', gain: 'vie', x: 42, y: 54 },
    { id: 'echo-18', type: 'coffre', gain: 'echo', x: 88, y: 54 },
    { id: 'jeton-8', type: 'jeton', x: 76, y: 12.6 },
    { id: 'jeton-9', type: 'jeton', x: 115, y: 50.6 },
  ],
  barriers: [],
  bosses: [{ id: 'compagnie', x: 186, y: 30, arena: [167, 15, 33, 15], gates: [[165, 30, 12], [200, 30, 10]] }],
  people: [
    { who: 'mere', x: 110, y: 26, talk: 'corons' },
    { who: 'galibot', x: 118, y: 26, talk: 'corons', after: 'o-couvert' },
    { who: 'facteur', x: 100, y: 26, talk: 'corons' },
  ],
  foes: [
    ['corneille', 32, 26], ['huissier', 34, 39], ['corneille', 66, 28], ['huissier', 66, 54], ['huissier', 90, 32],
    ['corneille', 126, 12], ['huissier', 132, 26], ['corneille', 144, 16], ['huissier', 114, 52], ['huissier', 104, 54], ['corneille', 146, 38], ['corneille', 162, 26],
  ],
  hints: [{ id: 'autrefois', x: 42, y: 30, w: 30, h: 12, item: 'autrefois' }],
  props: [
    ['facade-0', 13, 40], ['facade-1', 34, 39], ['congere-0', 20, 40], ['congere-1', 40, 40], ['souliers', 30, 39], ['pompe', 52, 40], ['croix', 144, 26],
    ['maison-1', 72, 40], ['congere-1', 85, 36], ['congere-0', 92, 32],
    ['maison-2', 110, 26], ['poele', 104, 26], ['table-mise', 113, 26], ['souliers', 119, 26], ['maison-1', 133, 26], ['congere-0', 128, 26], ['congere-1', 149, 26],
    ['banc-mine', 122, 52], ['tuyau', 112, 47], ['tuyau', 90, 48], ['charbon-0', 44, 54], ['benne', 50, 54], ['congere-1', 64, 54], ['banc-mine', 157, 54],
    ['table-froide', 172, 30], ['poele-froid', 196, 30], ['croix', 206, 30],
  ],
  scatter: { floor: { 'congere-0': 1.4, 'rubble-0': 0.8, 'rubble-1': 0.6 }, gap: [9, 17] },
};

export const jadis = {
  ...SHARED,
  id: 'corons-jadis', twin: 'corons', past: 'corons',
  title: 'Les Corons, autrefois', subtitle: 'Un dimanche de juin',
  music: 'corons', scenery: 'jadis',
  spawn: { x: 6, y: 40 },
  air: { wind: 0.6, drips: 0 },

  theme: {
    style: 'coron',
    terrain: { 1: '1c1210 34241a 54421f 78682c a09444 c8c068 e8e49c fff8d0', 3: '2a0e0e 4e1c18 7e3424 b05a38 d88a58 f4bc88 ffe4bc' },
    wall: { 2: '1c1014 341c20 54302a 7a4a36 a06c4c c49468 e4c08c', 3: '240c0c 421814 6c2c1e 984a30 c47048 eaa474' },
    leaf: ['#1e2a16', '#36481e', '#5e742c', '#90a040', '#c4c864', '#f4eca0'],
    backdrop: 0xffffff, props: 0xfff0dc, veil: 0x2a1420, dark: 0.08, fog: 0xffc070,
  },

  terrain: [...GROUND,
    // Autrefois : la grille de l'octroi, la passerelle, et des maisons entières
    ['fill', 0, 28, 3, 12], ['fill', 207, 20, 3, 10],
    ['plat', 58, 40, 6], ['plat', 64, 40, 6],
    ['fill', 74, 14, 6, 14], ['fill', 72, 14, 8, 3],
    ['fill', 96, 24, 2, 3],
    // Les toits de la rue du haut
    ['plat', 106, 14, 7], ['plat', 119, 17, 5], ['plat', 124, 11, 7], ['fill', 151, 16, 3, 10],
    // Les bains : une eau bien propre, et des caisses
    ['fill', 126, 44, 3, 3], ['fill', 109, 48, 4, 2], ['carve', 113, 54, 8, 3], ['plat', 104, 50, 3],
    // L'escalier, l'autre moitié
    ['plat', 162, 40, 4], ['plat', 162, 26, 4], ['fill', 158, 38, 3, 2],
  ],
  walls: YARDS,

  exits: [], lanterns: [], inscriptions: [
    { id: 'cirque', x: 134, y: 26, text: 'Affiche : « Dimanche, bal sur la place. Treize musiciens. » Quelqu’un a ajouté, au crayon : « et moi au tambour ».' },
  ],
  relics: [
    { id: 'o-godillot', type: 'coffre', object: 'godillot', x: 65, y: 54 },
    { id: 'jeton-10', type: 'jeton', x: 127, y: 9.4 },
    { id: 'echo-23', type: 'coffre', gain: 'echo', x: 130, y: 54 },
  ],
  barriers: [],
  bosses: [{ id: 'compagnie', x: 186, y: 30, arena: [167, 15, 33, 15], gates: [[165, 30, 12], [200, 30, 10]] }],
  people: [{ who: 'mere', x: 110, y: 26, talk: 'jadis' }],
  foes: [['huissier', 86, 40], ['corneille', 92, 16], ['corneille', 132, 10], ['huissier', 120, 54], ['corneille', 162, 32]],
  hints: [],
  props: [
    ['facade-0', 13, 40], ['facade-1', 34, 39], ['pompe-jadis', 52, 40], ['lampions', 22, 33], ['lampions', 44, 32], ['souliers', 30, 39],
    ['maison-1', 85, 40], ['maison-2', 110, 26], ['maison-1', 133, 26], ['lampions', 104, 14], ['lampions', 120, 14], ['lampions', 140, 14], ['poele', 104, 26], ['table-mise', 113, 26], ['souliers', 119, 26],
    ['banc-mine', 116, 48], ['tuyau', 90, 48], ['charbon-1', 44, 54], ['benne', 50, 54], ['banc-mine', 157, 54],
    ['table-mise', 172, 30], ['poele', 196, 30],
  ],
  scatter: { floor: { 'fougere-0': 1, 'fougere-1': 1 }, gap: [9, 17] },
};
