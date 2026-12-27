// « Les Mines Oubliées » : trois galeries superposées, reliées par un puits et ses treuils.
//   puits du Reliquaire (nord) → salle des treuils (y 26) → Grand Puits (y 26, 44, 72)
//   galerie des étais → raccourci du Seuil · veine bleue → la Lance
//   fond (y 72) → arène du Gardien → descente vers le Lac (Griffe)
export const mines = {
  id: 'mines', zone: 'mines',
  title: 'Les Mines Oubliées', subtitle: 'On a fermé les portes. Pas de l’intérieur.',
  music: 'mines', scenery: 'mines', steps: 'gravier',
  width: 200, height: 82,
  map: { x: 100, y: 176 },
  spawn: { x: 140, y: 26 },

  theme: {
    style: 'roche',
    terrain: { 1: '0b0708 1a1110 2c1d18 463025 684a34 91704a c09c66 efd49a', 3: '0a1b24 0e3340 14586a 2a8fa0 6fd6d2 d8fff0' },
    wall: { 2: '140d11 241616 342320 483128 604533 7a5c40 967753', 3: '0f252f 143744 1b4e5f 256e7e 37919e 5bb8bb' },
    leaf: ['#120b0b', '#2c1d18', '#463025', '#684a34', '#91704a', '#c09c66'],
    backdrop: 0xffffff, props: 0xf2ddc4, veil: 0x060304, fog: 0xc08a58, dark: 0.55,
  },

  terrain: [
    ['carve', 146, 0, 4, 14], ['cave', 118, 9, 60, 17],
    ['plat', 142, 22, 4], ['plat', 146, 20, 4], ['plat', 150, 18, 4], ['plat', 146, 16, 4], ['plat', 143, 14, 3], ['plat', 146, 12, 4], ['plat', 146, 10, 4], ['plat', 146, 6, 4], ['plat', 146, 2, 4],
    ['fill', 162, 24, 12, 2], ['carve', 183, 17, 10, 7], ['carve', 174, 20, 9, 4],
    ['cave', 98, 16, 24, 10], ['carve', 96, 20, 4, 6], ['carve', 117, 20, 5, 6],
    // Grand Puits
    ['carve', 84, 6, 14, 66], ['fill', 95, 26, 3, 2], ['fill', 84, 26, 3, 2], ['fill', 84, 44, 3, 2], ['fill', 95, 44, 3, 2],
    // Galerie des étais
    ['cave', 20, 14, 64, 12], ['carve', 80, 20, 4, 6], ['carve', 61, 0, 3, 18],
    ['plat', 65, 22, 4], ['plat', 60, 18, 5], ['plat', 61, 14, 3], ['plat', 61, 10, 3], ['plat', 61, 6, 3], ['plat', 61, 2, 3],
    ['carve', 38, 26, 16, 4],
    // Veine bleue
    ['cave', 8, 32, 76, 12], ['carve', 80, 38, 4, 6], ['fill', 58, 42, 9, 2], ['fill', 30, 41, 7, 3],
    // Galerie du wagonnet
    ['cave', 98, 32, 84, 12], ['carve', 96, 38, 5, 6], ['carve', 116, 44, 28, 5], ['fill', 152, 42, 8, 2],
    ['cave', 178, 30, 18, 34], ['carve', 176, 38, 8, 6], ['fill', 176, 44, 4, 3],
    ['plat', 181, 48, 4], ['plat', 188, 52, 4], ['plat', 181, 56, 4], ['plat', 188, 60, 4],
    ['carve', 192, 58, 8, 6], ['fill', 192, 56, 4, 2],               // un linteau : la cicatrice ne se saute pas
    // Le fond
    ['cave', 38, 58, 46, 14], ['carve', 80, 66, 5, 6], ['carve', 98, 66, 10, 6],
    ['cave', 106, 50, 50, 22], ['carve', 154, 66, 24, 6], ['carve', 174, 58, 7, 14], ['plat', 175, 68, 4], ['plat', 179, 64, 3],
    ['plat', 112, 67, 5], ['plat', 145, 67, 5],
    ['carve', 24, 64, 12, 8], ['carve', 36, 68, 4, 4],               // le nom des mineurs (Vision)
    // 4.8 : les cachettes que seuls les nouveaux pouvoirs ouvrent
    ['carve', 41, 44, 3, 5], ['carve', 38, 48, 10, 4], ['plat', 41, 48, 3],
  ],

  walls: [
    { x: 38, y: 44, w: 10, h: 8, cave: 0 },
    { x: 118, y: 0, w: 60, h: 26, cave: 0.5 }, { x: 174, y: 17, w: 19, h: 7, cave: 0 }, { x: 98, y: 16, w: 20, h: 10, cave: 0.1 },
    { x: 84, y: 6, w: 14, h: 66, cave: 0.3 },
    { x: 20, y: 0, w: 64, h: 30, cave: 0.35 }, { x: 8, y: 32, w: 76, h: 12, cave: 0.4 },
    { x: 98, y: 32, w: 80, h: 17, cave: 0.45 }, { x: 178, y: 30, w: 22, h: 36, cave: 0.4 },
    { x: 38, y: 58, w: 46, h: 14, cave: 0.3 }, { x: 98, y: 50, w: 58, h: 22, cave: 0.6 }, { x: 156, y: 58, w: 26, h: 14, cave: 0.1 },
    { x: 24, y: 64, w: 14, h: 8, cave: 0 },
  ],

  exits: [
    { id: 'puits', x: 146, y: 0, w: 4, h: 1, to: ['reliquaire', 'puits'], stand: [151.5, 18], face: 1 },
    { id: 'seuil', x: 61, y: 0, w: 3, h: 1, to: ['seuil', 'niche'], stand: [67, 22], face: -1 },
    { id: 'est', x: 199, y: 58, w: 1, h: 6, to: ['lac', 'ouest'], stand: [196.5, 64], face: -1 },
  ],

  lanterns: [
    { id: 'treuils', x: 134, y: 26, verse: 'Trois cents descendirent ce matin-là. Le soir, on coupa la corde.' },
    { id: 'etais', x: 74, y: 26, verse: 'Ils frappaient la roche en rythme. Pour dire : nous sommes encore là.' },
    { id: 'camp', x: 76, y: 72, verse: 'Il reste trois cents assiettes. Et une bougie, soufflée avec soin.' },
  ],
  inscriptions: [
    { id: 'ordre', x: 126, y: 26, text: 'Par ordre du Cadran, que nul ne remonte avant que la dernière voix se soit tue.' },
    { id: 'rythme', x: 24, y: 26, text: 'Trois coups : vivant. Deux coups : blessé. Un seul coup : merci.' },
    { id: 'visage', x: 101.4, y: 72, text: 'Il a demandé qu’on lui retire le visage, pour que ses frères ne sachent pas qui avait fermé.' },
  ],
  water: [{ x: 40, y: 43, w: 16, h: 1, deep: false }],
  thorns: [[38, 30, 16], [116, 49, 28]],
  crumbles: [[41, 25, 3], [47, 24, 3]],
  movers: [
    { x: 87, y: 26, w: 4, to: [87, 44], time: 5 }, { x: 91, y: 44, w: 4, to: [91, 70], time: 6 },
    { x: 116, y: 44, w: 4, to: [140, 44], time: 6 },
  ],

  relics: [
    { id: 'griffe', type: 'autel', power: 'griffe', x: 131, y: 72, after: 'gardien' },
    { id: 'lance', type: 'coffre', weapon: 'lance', x: 13, y: 44 },
    { id: 'vie-6', type: 'coffre', gain: 'vie', x: 189, y: 24 },
    { id: 'echo-6', type: 'eclat', gain: 'echo', x: 33.5, y: 38.6 },
    { id: 'm-corde', type: 'souvenir', x: 168, y: 22.4 },
    { id: 'm-coups', type: 'souvenir', x: 48, y: 70.6 },
    { id: 'o-listes', type: 'coffre', object: 'liste', x: 28, y: 72 },
    { id: 't-bougie-cire', type: 'coffre', talisman: 'bougie-cire', x: 161, y: 44 },
    { id: 'rivelaine', type: 'coffre', weapon: 'rivelaine', x: 46, y: 52 },
  ],
  barriers: [
    { id: 'herse-mines', type: 'herse', x: 110, y: 26, w: 1, h: 10, crystal: { x: 114, y: 26 } },
    { id: 'voile-veine', type: 'voile', x: 22, y: 44, w: 2, h: 12 },
    { id: 'voile-mines', type: 'voile', x: 119, y: 26, w: 2, h: 6 },
    { id: 'cicatrice-treuils', type: 'cicatrice', x: 180, y: 24, w: 2, h: 4 },
    { id: 'cicatrice-lac', type: 'cicatrice', x: 192, y: 64, w: 2, h: 6 },
    { id: 'mur-mines', type: 'mur', x: 36, y: 72, w: 3, h: 4 },
    { id: 'dalle-mines', type: 'dalle', x: 41, y: 45, w: 3, h: 1 },
  ],
  bosses: [{ id: 'gardien', x: 136, y: 72, arena: [110, 52, 42, 20], gates: [[106, 72, 6], [155, 72, 6]] }],
  people: [
    { who: 'scribe', x: 64, y: 72, talk: 'mines' },
    { who: 'enfant', x: 160, y: 72, talk: 'mines' },
  ],
  foes: [
    ['fouisseur', 156, 26], ['rampant', 122, 26], ['veilleur', 103, 26],
    ['fouisseur', 62, 26], ['rampant', 30, 26], ['errant', 46, 20],
    ['fouisseur', 72, 44], ['veilleur', 62, 42], ['rampant', 46, 44], ['fouisseur', 28, 44],
    ['fouisseur', 106, 44], ['errant', 130, 38], ['veilleur', 156, 42], ['fouisseur', 170, 44], ['rampant', 186, 64],
    ['rampant', 56, 72], ['fouisseur', 166, 72],
  ],
  hints: [{ id: 'dalle', x: 36, y: 38, w: 13, h: 7 }, { id: 'lift', x: 84, y: 18, w: 14, h: 10 }],
  props: [
    ['roue', 138, 26], ['etai', 124, 26], ['etai', 157, 26], ['wagonnet', 153, 26], ['cristaux-0', 176, 26], ['cristaux-1', 161, 26],
    ['etai', 102, 26], ['etai', 116, 26], ['etai', 78, 26], ['etai', 57, 26], ['etai', 34, 26], ['wagonnet', 29, 26],
    ['cristaux-2', 11, 44], ['cristaux-0', 18, 44], ['cristaux-1', 34, 41], ['cristaux-2', 52, 44], ['cristaux-0', 63, 42], ['cristaux-1', 77, 44],
    ['etai', 103, 44], ['etai', 113, 44], ['etai', 147, 44], ['wagonnet', 164, 44], ['etai', 170, 44], ['cristaux-2', 194, 64], ['cristaux-0', 183, 64],
    ['roue', 70, 72], ['candles-2', 60, 72], ['urns', 56, 72], ['etai', 81, 72], ['etai', 45, 72], ['candles-1', 51, 72],
    ['cristaux-2', 110, 72], ['cristaux-0', 152, 72], ['cristaux-1', 121, 72], ['etai', 165, 72], ['remains', 169, 72], ['remains', 104, 72],
    ['candles-0', 31, 72], ['candles-1', 26, 72], ['cristaux-1', 185.6, 24], ['cristaux-0', 191.6, 24],
    ['chain', 88, 6, { h: 220 }], ['chain', 94, 6, { h: 300 }], ['chain', 148, 26, { h: 1 }],
  ].filter(([, , , o]) => o?.h !== 1),
  scatter: { floor: { 'cristaux-3': 3, 'minerai': 4, 'rubble-0': 3, 'rubble-1': 3, 'rubble-3': 2, remains: 1, urns: 0.6 }, hang: { lampe: 1 }, gap: [3, 8] },
  birds: [],
};
