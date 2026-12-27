// « La Cathédrale Noire » : on y monte. Parvis et nef (y 76), tribunes (y 50),
// chœur, tour, puis la nef haute où attend le Chevalier du Silence (y 20).
export const cathedrale = {
  id: 'cathedrale', zone: 'cathedrale',
  title: 'La Cathédrale Noire', subtitle: 'Douze cloches. Plus une seule langue.',
  music: 'cathedrale', scenery: 'cathedrale', steps: 'marbre',
  width: 170, height: 80,
  map: { x: 412, y: 34 },
  spawn: { x: 6, y: 76 },

  theme: {
    style: 'taille',
    terrain: { 1: '05050a 0d0e17 181a28 272b3e 3c4258 5b6379 8c95a6 d3d8dc', 3: '1a0408 340a10 5c121c 922430 cf4a42 ff9d72' },
    wall: { 2: '090914 111323 1b1f32 272b43 363c58 4a5171 646e8c', 3: '220610 370c16 51121f 6f1c2a 922b36 b64543' },
    leaf: ['#0d0e17', '#1a0408', '#340a10', '#5c121c', '#922430', '#cf4a42'],
    backdrop: 0xffffff, props: 0xc4cad8, veil: 0x030308, dark: 0.34, fog: 0x6a7090,
  },

  terrain: [
    ['carve', 0, 62, 30, 14],
    ['carve', 30, 34, 84, 42],
    ['fill', 30, 52, 8, 3], ['plat', 44, 72, 5], ['plat', 51, 68, 5], ['plat', 44, 64, 5], ['plat', 38, 60, 4], ['plat', 43, 56, 4],
    ['plat', 53, 50, 6], ['plat', 67, 47, 6], ['plat', 81, 50, 6], ['plat', 94, 51, 5], ['fill', 104, 50, 10, 3],
    ['fill', 84, 74, 16, 2], ['fill', 87, 73, 10, 1],
    // Cloître
    ['carve', 114, 66, 14, 10], ['carve', 128, 60, 38, 16], ['carve', 160, 76, 4, 4], ['plat', 160, 76, 4],
    ['plat', 134, 72, 4], ['plat', 141, 68, 5],
    // Chœur
    ['carve', 114, 40, 10, 10], ['carve', 124, 30, 42, 20], ['carve', 136, 50, 13, 4],
    ['plat', 156, 46, 5], ['plat', 150, 42, 4], ['plat', 157, 38, 5], ['plat', 151, 34, 4], ['plat', 157, 30, 5],
    // Tour
    ['carve', 152, 6, 12, 24], ['plat', 152, 26, 4], ['plat', 159, 22, 5], ['plat', 153, 18, 4], ['plat', 159, 14, 4],
    // Nef haute
    ['carve', 146, 12, 6, 8], ['carve', 92, 2, 54, 18], ['carve', 84, 12, 8, 8], ['carve', 64, 8, 20, 12],
    ['carve', 71, 20, 3, 14], ['plat', 71, 20, 3], ['plat', 98, 15, 5], ['plat', 135, 15, 5],
    // Derrière l'orgue (Vision)
    ['carve', 8, 40, 16, 12], ['carve', 24, 48, 6, 4],
    // 4.8 : les cachettes que seuls les nouveaux pouvoirs ouvrent
    ['carve', 93, 23, 10, 5], ['carve', 101, 23, 3, 11],
  ],

  walls: [
    { x: 93, y: 23, w: 11, h: 11 },
    { x: 0, y: 62, w: 30, h: 14, windows: [[6, 64, 4, 9], [19, 64, 4, 9]] },
    { x: 30, y: 34, w: 84, h: 42, windows: [[40, 38, 6, 30], [52, 38, 6, 30], [64, 36, 12, 34], [82, 38, 6, 30], [94, 38, 6, 30]] },
    { x: 114, y: 66, w: 14, h: 10 },
    { x: 128, y: 60, w: 38, h: 20, windows: [[132, 62, 5, 12], [141, 62, 5, 12], [150, 62, 5, 12]] },
    { x: 114, y: 40, w: 10, h: 10 },
    { x: 124, y: 30, w: 42, h: 24, windows: [[128, 33, 5, 14], [138, 32, 9, 17]] },
    { x: 152, y: 6, w: 14, h: 24, windows: [[156, 9, 4, 12]] },
    { x: 84, y: 2, w: 68, h: 18, windows: [[98, 5, 6, 13], [112, 4, 14, 15], [134, 5, 6, 13]] },
    { x: 64, y: 8, w: 20, h: 26, windows: [[76, 10, 4, 8]] },
    { x: 8, y: 40, w: 22, h: 12 },
  ],

  exits: [
    { id: 'ouest', x: 0, y: 70, w: 1, h: 6, to: ['reliquaire', 'clocher'], stand: [3.5, 76], face: 1 },
    { id: 'sud', x: 160, y: 79, w: 4, h: 1, to: ['foret', 'nord'], stand: [157, 76], face: -1 },
  ],

  lanterns: [
    { id: 'parvis', x: 11, y: 76, verse: 'On entrait ici en chantant. On ressortait en se taisant.' },
    { id: 'transept', x: 107, y: 76, verse: 'Le dernier office a duré une minute. Une minute de rien.' },
    { id: 'choeur', x: 129, y: 50, verse: 'Les choristes ont ouvert la bouche. Le chevalier a fermé la porte.' },
  ],
  inscriptions: [
    { id: 'parvis', x: 24, y: 76, text: 'Laisse ta voix au bénitier. Elle te sera rendue. (Le mot « rendue » a été gratté.)' },
    { id: 'chevalier', x: 109, y: 50, text: 'Aldric, premier lame du roi, a obéi. Il n’a plus jamais dit à qui.' },
    { id: 'langue', x: 80, y: 20, text: 'Ici reposent douze langues de bronze. Elles ont mis longtemps à refroidir.' },
  ],
  water: [],
  thorns: [[136, 54, 13]],
  pendulums: [{ x: 63.5, y: 34, length: 13, time: 3.4 }, { x: 77.5, y: 34, length: 13, time: 3 }, { x: 142.5, y: 30, length: 16, time: 3.2 }, { x: 66, y: 34, length: 38, time: 5.4 }],

  relics: [
    { id: 'vision', type: 'autel', power: 'vision', x: 119, y: 20, after: 'silence' },
    { id: 'vie-7', type: 'coffre', gain: 'vie', x: 12, y: 52 },
    { id: 'echo-7', type: 'eclat', gain: 'echo', x: 70, y: 41 },
    { id: 'm-office', type: 'souvenir', x: 92, y: 71.4 },
    { id: 'm-ordre', type: 'souvenir', x: 76, y: 18.4 },
    { id: 'o-langue', type: 'coffre', object: 'langue', x: 67, y: 20 },
    { id: 't-berceuse', type: 'coffre', talisman: 'berceuse', x: 161, y: 50 },
    { id: 'glas', type: 'autel', power: 'glas', x: 25, y: 52 },
    { id: 'encensoir', type: 'coffre', weapon: 'encensoir', x: 95.5, y: 28 },
  ],
  barriers: [
    { id: 'herse-cloitre', type: 'herse', x: 121, y: 76, w: 1, h: 10, crystal: { x: 117.4, y: 76 } },
    { id: 'cicatrice-choeur', type: 'cicatrice', x: 122, y: 50, w: 2, h: 10 },
    { id: 'mur-orgue', type: 'mur', x: 24, y: 52, w: 6, h: 4 },
  ],
  bosses: [{ id: 'silence', x: 108, y: 20, arena: [94, 4, 50, 16], gates: [[91, 20, 8], [146, 20, 8]] }],
  people: [
    { who: 'scribe', x: 19, y: 76, talk: 'cathedrale' },
    { who: 'enfant', x: 111, y: 50, talk: 'cathedrale' },
  ],
  foes: [
    ['choriste', 60, 76], ['chevalier', 76, 76], ['choriste', 92, 72], ['errant', 48, 60], ['veilleur', 34, 52], ['choriste', 70, 47],
    ['chevalier', 138, 76], ['errant', 148, 66], ['rampant', 152, 76],
    ['choriste', 117.6, 50], ['chevalier', 155, 50], ['errant', 158, 34], ['veilleur', 156, 26],
  ],
  fireflies: [[98, 44.5], [102.5, 39.5], [102.5, 34], [102.5, 29]],
  hints: [{ id: 'luciole', x: 88, y: 34, w: 20, h: 17, power: 'ricochet' }],
  props: [
    ['candelabre', 5, 76], ['statue-1', 15, 76], ['candelabre', 28, 76], ['banner', 14, 62, { v: 0 }],
    ['column', 36, 76, { h: 384 }], ['column', 49, 76, { h: 672 }], ['column', 61, 76, { h: 672 }], ['column', 79, 76, { h: 672 }], ['column', 91, 74, { h: 640 }], ['column', 103, 76, { h: 368 }],
    ['orgue', 34, 52], ['banc', 41, 76], ['banc', 46, 76], ['banc', 53, 76], ['banc', 57, 76], ['banc', 66, 76], ['banc', 70, 76], ['banc', 74, 76],
    ['candelabre', 82, 76], ['candelabre', 101, 76], ['lutrin', 96, 73], ['candles-2', 88, 73], ['candles-1', 90, 73], ['statue-1', 111, 76],
    ['banner', 58, 34, { v: 1, drop: 60 }], ['banner', 100, 34, { v: 1, drop: 40 }], ['chain', 56, 34, { h: 254 }], ['chain', 70, 34, { h: 206 }], ['chain', 84, 34, { h: 254 }],
    ['candelabre', 116, 76], ['statue-0', 131, 76], ['statue-2', 147, 76], ['glowcaps-0', 155, 76], ['column', 144, 76, { h: 256 }], ['urns', 128.6, 76],
    ['candelabre', 117, 50], ['column', 126.4, 50, { h: 320 }], ['statue-1', 134, 50], ['column', 151, 50, { h: 128 }], ['candles-0', 163, 50],
    ['candelabre', 149.5, 20], ['column', 96, 20, { h: 288 }], ['column', 110, 20, { h: 288 }], ['column', 128, 20, { h: 288 }], ['column', 142, 20, { h: 288 }],
    ['banner', 103, 2, { v: 0, drop: 30 }], ['banner', 135, 2, { v: 0, drop: 30 }], ['candelabre', 87, 20], ['bell', 74.6, 20],
    ['candles-1', 65.4, 20], ['candles-2', 15, 52], ['statue-0', 20, 52],
  ],
  scatter: { floor: { 'candles-0': 2, 'candles-1': 2, 'candles-2': 2, urns: 1.4, 'rubble-0': 2, 'rubble-1': 2, remains: 0.8 }, gap: [4, 10] },
  birds: [[20, 76], [73, 76], [132, 76]],
};
