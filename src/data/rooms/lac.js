// « Le Lac des Âmes » : une eau qui ne rend rien. Rives (y 46), îles et barques,
// puis le dessous du lac (y 80) où quelqu'un avale les chansons.
export const lac = {
  id: 'lac', zone: 'lac',
  title: 'Le Lac des Âmes', subtitle: 'Il a tout avalé, même les reflets',
  music: 'lac', scenery: 'lac', steps: 'vase',
  width: 200, height: 88,
  map: { x: 330, y: 194 },
  spawn: { x: 6, y: 46 },

  theme: {
    style: 'roche',
    terrain: { 1: '060a18 0d1630 17264c 263e6a 3f5f8a 688fae a5c7d2 e6f6ea', 3: '1a1238 2f1c56 54307c 8a4fa4 cc82c4 ffd0e4' },
    wall: { 2: '050815 0a1026 111b3a 1a2950 273c6a 395585 5474a0', 3: '110c28 1d143e 2f205c 47307c 65479a 8a68b4' },
    leaf: ['#0d1630', '#1a1238', '#2f1c56', '#54307c', '#8a4fa4', '#cc82c4'],
    backdrop: 0xffffff, props: 0xc8dcf4, veil: 0x030620, dark: 0.42, fog: 0x9fc4ff,
  },

  terrain: [
    ['cave', 0, 10, 196, 36], ['carve', 0, 40, 8, 6], ['carve', 182, 0, 4, 18],
    ['carve', 40, 46, 118, 12], ['fill', 60, 45, 9, 13], ['fill', 92, 43, 14, 15], ['fill', 128, 45, 9, 13],
    ['plat', 184, 42, 4], ['plat', 178, 38, 4], ['plat', 185, 34, 4], ['plat', 178, 30, 4], ['plat', 185, 26, 4], ['plat', 180, 22, 4], ['plat', 183, 18, 3], ['plat', 182, 14, 4], ['plat', 182, 10, 4], ['plat', 182, 6, 4], ['plat', 182, 2, 4],
    // Ruines suspendues
    ['plat', 28, 42, 4], ['plat', 22, 38, 4], ['plat', 29, 34, 5], ['plat', 42, 32, 4], ['plat', 56, 30, 4], ['plat', 70, 27, 5], ['plat', 84, 30, 4], ['plat', 96, 27, 6], ['plat', 112, 30, 4], ['plat', 126, 28, 5], ['plat', 142, 31, 4], ['plat', 156, 34, 5], ['plat', 165, 40, 4],
    ['plat', 97, 39, 4], ['plat', 94, 35, 4], ['plat', 100, 31, 4],
    // Le puits sec et le dessous du lac
    ['carve', 22, 46, 4, 28], ['plat', 22, 46, 4],
    ['cave', 14, 68, 70, 12], ['carve', 50, 80, 14, 4], ['carve', 82, 74, 10, 6],
    ['cave', 90, 61, 54, 19], ['carve', 142, 74, 12, 6], ['cave', 150, 68, 32, 12], ['carve', 172, 46, 4, 26], ['plat', 172, 46, 4], ['plat', 172, 72, 4], ['plat', 168, 76, 4],
    ['plat', 97, 75, 5], ['plat', 132, 75, 5],
    ['carve', 2, 70, 10, 10], ['carve', 12, 75, 4, 5],                // chambre des prénoms (Vision)
  ],

  walls: [
    { x: 0, y: 10, w: 40, h: 36, cave: 0.85 }, { x: 40, y: 10, w: 59, h: 48, cave: 0.97 }, { x: 99, y: 10, w: 59, h: 48, cave: 0.97 }, { x: 158, y: 0, w: 38, h: 46, cave: 0.8 },
    { x: 14, y: 46, w: 70, h: 38, cave: 0.3 }, { x: 84, y: 61, w: 62, h: 19, cave: 0.55 }, { x: 146, y: 46, w: 36, h: 34, cave: 0.3 }, { x: 2, y: 70, w: 12, h: 10, cave: 0 },
  ],

  exits: [
    { id: 'ouest', x: 0, y: 40, w: 1, h: 6, to: ['mines', 'est'], stand: [3.5, 46], face: 1 },
    { id: 'nord', x: 182, y: 0, w: 4, h: 1, to: ['foret', 'sud'], stand: [184.5, 18], face: -1 },
  ],

  lanterns: [
    { id: 'rive', x: 12, y: 46, verse: 'On rendait au lac les chansons des morts. Un soir, il les a gardées.' },
    { id: 'ile', x: 95, y: 43, verse: 'Ce qui brille au fond, ce ne sont pas des étoiles. Il n’y a pas de ciel.' },
    { id: 'rive-est', x: 165, y: 46, verse: 'De ce côté, on attendait la barque. On attend toujours.' },
    { id: 'gosier', x: 78, y: 80, verse: 'Il était petit. On lui a demandé d’avaler tout ce qui restait.' },
  ],
  inscriptions: [
    { id: 'lac', x: 18, y: 46, text: 'Ne chante pas au bord de l’eau. Il a encore faim.' },
    { id: 'choriste', x: 103, y: 43, text: 'Au plus petit des choristes, le royaume reconnaissant. (Quelqu’un a barré « reconnaissant ».)' },
    { id: 'puits-sec', x: 28, y: 80, text: 'Ce puits s’est vidé en une nuit. On entendait boire.' },
  ],
  water: [{ x: 40, y: 48, w: 118, h: 10, deep: true }, { x: 66, y: 79, w: 12, h: 1, deep: false }, { x: 152, y: 79, w: 14, h: 1, deep: false }],
  thorns: [[50, 84, 14]],
  crumbles: [[53, 79, 3], [58, 78, 3]],
  movers: [
    { x: 41, y: 47, w: 4, to: [55, 47], time: 5, boat: true }, { x: 70, y: 47, w: 4, to: [87, 47], time: 6, boat: true },
    { x: 107, y: 47, w: 4, to: [123, 47], time: 6, boat: true }, { x: 138, y: 47, w: 4, to: [153, 47], time: 5, boat: true },
  ],

  relics: [
    { id: 'derniere-note', type: 'autel', charm: 'note', x: 117, y: 80, after: 'devoreur' },
    { id: 'echo-8', type: 'eclat', gain: 'echo', x: 128.5, y: 24.6 },
    { id: 'vie-8', type: 'coffre', gain: 'vie', x: 179, y: 80 },
    { id: 'm-berceuse', type: 'souvenir', x: 73, y: 24.6 },
    { id: 'm-barque', type: 'souvenir', x: 169, y: 44.4 },
    { id: 'm-prenoms', type: 'souvenir', x: 9, y: 78.4 },
    { id: 'o-diapason', type: 'coffre', object: 'diapason', x: 5, y: 80 },
    { id: 't-ecaille', type: 'coffre', talisman: 'ecaille', x: 48, y: 80 },
  ],
  barriers: [
    { id: 'cicatrice-gosier', type: 'cicatrice', x: 34, y: 80, w: 2, h: 12 },
    { id: 'herse-lac', type: 'herse', x: 160, y: 80, w: 1, h: 12, crystal: { x: 156, y: 80 } },
    { id: 'mur-lac', type: 'mur', x: 12, y: 80, w: 3, h: 5 },
  ],
  bosses: [{ id: 'devoreur', x: 122, y: 80, arena: [94, 62, 46, 18], gates: [[90, 80, 6], [143, 80, 6]] }],
  people: [{ who: 'passeur', x: 37, y: 46, talk: 'lac', dock: 'lac' }],
  foes: [
    ['noye', 24, 46], ['meduse', 50, 40], ['meduse', 64, 38], ['noye', 65, 45], ['meduse', 80, 39], ['noye', 100, 43], ['meduse', 114, 40], ['meduse', 146, 40], ['noye', 132, 45],
    ['noye', 162, 46], ['errant', 190, 30], ['errant', 60, 24], ['errant', 108, 24],
    ['rampant', 42, 80], ['noye', 72, 80], ['noye', 158, 80], ['rampant', 176, 80],
  ],
  hints: [],
  props: [
    ['roseaux-0', 9, 46], ['roseaux-1', 34, 46], ['statue-0', 30, 46], ['stele-noyee', 14.6, 46], ['ponton', 38, 46], ['lotus', 57, 48, { front: true }], ['lotus', 82, 48, { front: true }], ['lotus', 112, 48, { front: true }], ['lotus', 150, 48, { front: true, flip: true }],
    ['roseaux-1', 61.4, 45], ['stele-noyee', 66, 45], ['statue-1', 98, 43], ['roseaux-0', 104, 43], ['bell', 129, 45], ['roseaux-1', 135, 45], ['roseaux-0', 160, 46], ['roseaux-1', 178, 46], ['statue-2', 188, 46], ['stele-noyee', 192, 46],
    ['stele-noyee', 6.4, 80], ['candles-1', 9.6, 80], ['glowcaps-0', 40, 80], ['glowcaps-1', 46, 80], ['column', 70, 80, { h: 90, broken: true }], ['statue-0', 92, 80], ['column', 104, 80, { h: 120, broken: true }], ['column', 139, 80, { h: 150, broken: true }], ['remains', 86, 80],
  ],
  scatter: { floor: { 'roseaux-0': 4, 'roseaux-1': 4, 'glowcaps-0': 1, 'stele-noyee': 1.4, 'rubble-0': 1.4, 'rubble-3': 1.4, remains: 1 }, gap: [3, 8] },
  birds: [[20, 46], [63, 45], [101, 43], [168, 46]],
};
