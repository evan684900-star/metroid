// « Le Grand Rouage » : la machine derrière le cadran de la Cathédrale. Tout y écrase,
// tout y tourne. Tant qu'on n'a pas le Suspens, on compte les temps ; après, on les arrête.
//   entrée (ouest, y 46) → presses → autel du Suspens → hachoir → salle des roues (x 84-144)
//   loge de l'Horloger (haut, ouest) · balancier (est) · fosse (bas, ouest) · graisserie (bas, est)
export const rouage = {
  id: 'rouage', zone: 'rouage',
  title: 'Le Grand Rouage', subtitle: 'Il est toujours la même heure',
  music: 'rouage', scenery: 'rouage', steps: 'fer',
  width: 186, height: 92,
  map: { x: 660, y: 40 },
  spawn: { x: 6, y: 46 },
  air: { wind: 0.3, drips: 0.4 },

  theme: {
    style: 'laiton',
    terrain: { 1: '0d0806 20140e 35221a 523628 7a5238 a87a4c d4a868 f6dca0', 3: '0a1416 16282c 26444a 3e686c 66948e a2c4b0' },
    wall: { 2: '140c0a 241712 34211a 452f26 5b4134 755845 95755a', 3: '121d20 1d2f35 2b474c 426765 608a7e 8bae96' },
    leaf: ['#0a1416', '#16282c', '#26444a', '#3e686c', '#66948e', '#a2c4b0'],
    backdrop: 0xffffff, props: 0xffeeda, veil: 0x140a06, dark: 0.14, fog: 0xc88a50,
  },

  terrain: [
    // Entrée, puis couloir des presses
    ['carve', 0, 38, 34, 8], ['fill', 22, 45, 6, 1],
    ['carve', 34, 36, 32, 10],
    // L'autel du Suspens
    ['carve', 66, 30, 16, 16], ['fill', 71, 45, 7, 1], ['plat', 67, 40, 3],
    ['carve', 82, 40, 3, 6],
    // La salle des roues
    ['carve', 84, 10, 60, 66],
    ['fill', 84, 46, 7, 3], ['fill', 84, 28, 8, 3], ['fill', 135, 24, 9, 3], ['fill', 136, 50, 8, 3],
    ['fill', 84, 72, 12, 4], ['fill', 112, 70, 7, 6], ['fill', 134, 72, 10, 4],
    ['plat', 86, 66, 4], ['plat', 92, 61, 4], ['plat', 86, 56, 4], ['plat', 90, 51, 4],
    ['plat', 138, 66, 4], ['plat', 132, 61, 4], ['plat', 138, 56, 4],
    ['fill', 111, 10, 6, 5],
    // La loge de l'Horloger, son vestibule, sa réserve
    ['carve', 74, 20, 11, 8], ['carve', 26, 6, 48, 22], ['fill', 26, 6, 6, 5], ['fill', 68, 6, 6, 5], ['plat', 33, 21, 5], ['plat', 62, 21, 5], ['plat', 47, 17, 6],
    ['carve', 6, 18, 20, 10], ['fill', 6, 24, 5, 4], ['plat', 13, 23, 4],
    // Le balancier
    ['carve', 144, 14, 34, 36], ['fill', 144, 24, 6, 3], ['fill', 172, 26, 6, 3], ['fill', 158, 36, 6, 3], ['plat', 151, 31, 4], ['plat', 167, 31, 4], ['plat', 150, 42, 4], ['plat', 169, 43, 4],
    ['carve', 178, 42, 8, 8], ['carve', 178, 18, 6, 8],
    // La fosse, sous les presses, et son puits de retour
    ['carve', 12, 62, 72, 14], ['fill', 12, 73, 8, 3], ['fill', 78, 72, 6, 4], ['carve', 14, 46, 6, 17], ['plat', 14, 58, 3], ['plat', 17, 54, 3], ['plat', 14, 50, 3], ['plat', 14, 46, 6], ['plat', 20, 66, 4],
    ['carve', 28, 76, 9, 6], ['carve', 48, 76, 9, 6],
    // La graisserie
    ['carve', 144, 64, 34, 12], ['fill', 160, 74, 6, 2], ['carve', 168, 56, 10, 9], ['plat', 170, 65, 4], ['fill', 144, 64, 2, 5], ['fill', 38, 62, 2, 5],
    // 4.8 : les cachettes que seuls les nouveaux pouvoirs ouvrent
    ['carve', 35, 46, 3, 5], ['carve', 32, 50, 11, 4], ['plat', 35, 50, 3],
  ],

  walls: [
    { x: 32, y: 46, w: 11, h: 8 },
    { x: 0, y: 38, w: 34, h: 8 }, { x: 34, y: 36, w: 32, h: 10 },
    { x: 66, y: 30, w: 19, h: 16, windows: [[70, 32, 4, 9], [76, 32, 4, 9]] },
    { x: 84, y: 10, w: 60, h: 33, ruin: 6, windows: [[92, 14, 6, 14], [104, 14, 6, 14], [118, 14, 6, 14], [128, 14, 5, 14]] },
    { x: 84, y: 43, w: 60, h: 33, ruin: 4 },
    { x: 26, y: 6, w: 59, h: 22, windows: [[36, 9, 5, 12], [47, 8, 6, 14], [59, 9, 5, 12]] }, { x: 6, y: 18, w: 20, h: 10 },
    { x: 144, y: 14, w: 42, h: 36, ruin: 3, windows: [[152, 18, 5, 14], [165, 18, 5, 14]] },
    { x: 12, y: 62, w: 72, h: 20 }, { x: 14, y: 46, w: 6, h: 16 },
    { x: 144, y: 56, w: 34, h: 20 },
  ],

  exits: [
    { id: 'cathedrale', x: 0, y: 38, w: 1, h: 8, to: ['cathedrale', 'rouage'], stand: [3.5, 46], face: 1 },
    { id: 'vents', x: 185, y: 42, w: 1, h: 8, to: ['vents', 'rouage'], stand: [181.5, 50], face: -1 },
  ],

  lanterns: [
    { id: 'remise', x: 10, y: 46, verse: 'Douze dents pour les heures. Quelqu’un en a limé une treizième, très fine.' },
    { id: 'roues', x: 87, y: 46, verse: 'Il remontait la grande roue chaque soir, même quand plus personne n’attendait demain.' },
    { id: 'balancier', x: 147, y: 24, verse: 'Le balancier dit non, non, non. Il dit ça depuis cent ans.' },
  ],
  inscriptions: [
    { id: 'presses', x: 24, y: 45, text: 'CONSIGNE N° 1. On ne court pas sous les presses. On marche, on compte, et on ne revient pas chercher son chapeau.' },
    { id: 'roues', x: 140, y: 50, text: 'CONSIGNE N° 2. La petite roue est trop vive pour porter un homme. Voir l’Horloger. Il dira non.' },
    { id: 'fosse', x: 81, y: 72, text: 'CONSIGNE N° 13. Le roi demande une heure de plus. Ne pas noter pourquoi. Ne pas noter qu’on ne note pas.' },
  ],

  // [x, haut, largeur, sol où elle frappe, période, phase]
  presses: [
    [37, 36, 4, 46, 2.8, 0], [46, 36, 4, 46, 2.8, 0.4], [55, 36, 4, 46, 2.4, 0.75],
    [70, 62, 5, 76, 2.6, 0.1], [62, 62, 4, 76, 2.6, 0.5], [42, 62, 5, 76, 2.2, 0.3], [23, 62, 4, 76, 2.2, 0.8],
    [152, 64, 4, 76, 2.1, 0.2],
  ],
  jets: [[60, 46, 5, 0.8, 1.6, 0.3], [121, 76, 7, 1, 1.4, 0], [130, 76, 7, 1, 1.4, 0.5], [104, 76, 7, 1, 1.4, 0.7], [58, 76, 7, 0.9, 1.3, 0.5], [148, 76, 6, 0.8, 1.2, 0], [157, 76, 6, 0.8, 1.2, 0.5], [159.5, 50, 6, 1, 1.5, 0]],
  // orbit : [rayon, phase] ; la petite roue tourne trop vite pour porter
  movers: [
    ...[0, 1, 2, 3, 4].map((i) => ({ x: 102, y: 46, w: 4, time: 11, orbit: [8, i / 5] })),
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ x: 124, y: 34, w: 4, time: -13, orbit: [9, i / 6] })),
    ...[0, 1, 2, 3].map((i) => ({ x: 101, y: 27, w: 3, time: 1.9, orbit: [6, i / 4] })),
    { x: 153, y: 28, w: 3, to: [164, 28], time: 4 },
  ],
  pendulums: [{ x: 161, y: 14, length: 17, time: 2.6 }, { x: 155, y: 14, length: 25, time: 3 }, { x: 167, y: 14, length: 25, time: 3.4 }, { x: 50, y: 62, length: 8, time: 2.2 }],
  thorns: [[96, 76, 16], [119, 76, 15], [28, 82, 9], [48, 82, 9]],
  crumbles: [[28, 74, 3], [34, 74, 3]],
  water: [],

  relics: [
    { id: 'suspens', type: 'autel', power: 'suspens', x: 74.5, y: 45 },
    { id: 'lettre-u', type: 'autel', object: 'lettre-u', x: 50, y: 28, after: 'horloger' },
    { id: 'vie-10', type: 'coffre', gain: 'vie', x: 175, y: 26 },
    { id: 'echo-12', type: 'coffre', gain: 'echo', x: 16, y: 73 },
    { id: 'm-remontoir', type: 'souvenir', x: 8.5, y: 22.2 },
    { id: 'm-treizieme', type: 'souvenir', x: 181, y: 24.4 },
    { id: 'm-apprenti', type: 'souvenir', x: 173, y: 63 },
    { id: 'o-dent', type: 'coffre', object: 'dent', x: 175, y: 76 },
    { id: 't-cran', type: 'coffre', talisman: 'cran', x: 22, y: 28 },
    { id: 'v-rouage-1', type: 'bocal', x: 114, y: 17.5 },
    { id: 'v-rouage-2', type: 'bocal', x: 52.5, y: 74 },
    { id: 'v-rouage-3', type: 'bocal', x: 161, y: 33.6 },
    { id: 'v-rouage-4', type: 'bocal', x: 68.5, y: 38.4 },
    { id: 'cadran', type: 'coffre', weapon: 'cadran', x: 41, y: 54 },
  ],
  barriers: [
    { id: 'hachoir-1', type: 'hachoir', x: 82, y: 46, w: 2, h: 6 },
    { id: 'hachoir-2', type: 'hachoir', x: 144, y: 76, w: 2, h: 7 },
    { id: 'hachoir-3', type: 'hachoir', x: 178, y: 26, w: 2, h: 8 },
    { id: 'hachoir-4', type: 'hachoir', x: 38, y: 76, w: 2, h: 9 },
    { id: 'dalle-rouage', type: 'dalle', x: 35, y: 47, w: 3, h: 1 },
  ],
  bosses: [{ id: 'horloger', x: 50, y: 28, arena: [27, 7, 46, 21], gates: [[73, 28, 8], [25, 28, 8]] }],
  people: [
    { who: 'enfant', x: 118, y: 70, talk: 'rouage' },
    { who: 'facteur', x: 30, y: 46, talk: 'rouage' },
  ],
  foes: [
    ['remontoir', 28, 46], ['remontoir', 51, 46], ['mouche', 90, 38], ['mouche', 112, 50], ['mouche', 132, 42], ['remontoir', 88, 72], ['mouche', 118, 24],
    ['remontoir', 140, 72], ['chevalier', 152, 50], ['remontoir', 170, 50], ['mouche', 162, 24], ['mouche', 74, 68], ['remontoir', 66, 76], ['remontoir', 46, 76], ['mouche', 30, 68], ['remontoir', 163, 74], ['remontoir', 18, 28],
  ],
  hints: [{ id: 'suspens', x: 78, y: 40, w: 5, h: 6, item: 'suspens' }],
  props: [
    ['engrenage', 8, 40], ['engrenage-petit', 14, 39], ['etabli', 17, 46], ['caisse-horloges', 27, 45], ['engrenage', 78, 34],
    ['horloge', 68, 46], ['horloge', 80.5, 46], ['etabli', 87, 28], ['horloge', 78, 28], ['caisse-horloges', 138, 50], ['horloge', 141.5, 24],
    ['horloge', 34, 28], ['horloge', 38, 28], ['horloge', 62, 28], ['horloge', 66, 28], ['etabli', 50, 28], ['caisse-horloges', 14, 28],
    ['engrenage', 154, 18], ['engrenage-petit', 170, 20], ['caisse-horloges', 174, 50], ['etabli', 164, 50], ['engrenage-petit', 24, 66], ['engrenage', 76, 66], ['caisse-horloges', 80, 72],
    ['engrenage', 172, 68], ['tonneaux', 167, 76], ['tonneaux', 150, 76],
  ],
  scatter: { floor: { 'rubble-0': 1.6, 'rubble-1': 2, 'engrenage-sol': 2 }, gap: [5, 11] },
};
