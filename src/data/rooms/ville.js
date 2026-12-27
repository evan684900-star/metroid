// « La Ville sans Fenêtres » : on y vivait dans le noir pour ne pas voir ce qu'il y avait
// dedans. On y porte une flamme de feu en feu. La pluie la souffle, les ombres la fuient.
//   octroi (ouest) → grand-rue (toits et cours) → grande place (est) → théâtre
//   les toits (haut) · les caves (bas)
export const ville = {
  id: 'ville', zone: 'ville',
  title: 'La Ville sans Fenêtres', subtitle: 'On ne regarde pas dehors',
  music: 'ville', scenery: 'ville',
  width: 198, height: 90,
  map: { x: 660, y: 160 },
  spawn: { x: 6, y: 58 },
  air: { wind: 0.5, drips: 1.4 },

  theme: {
    style: 'pave',
    terrain: { 1: '07070f 10101e 1c1c30 2c2c46 424262 626284 9090ae ccccda', 3: '1a0a0c 341418 561e1e 843222 c05c2c f4a24a' },
    wall: { 2: '0f0f20 1b1b34 262646 35355a 49496f 626288 8181a4', 3: '2b1216 431e1c 5f2a20 813b25 ad5828 dd8b40' },
    leaf: ['#1a0a0c', '#341418', '#561e1e', '#843222', '#c05c2c', '#f4a24a'],
    backdrop: 0xffffff, props: 0xe4e4ff, veil: 0x04040c, dark: 0.36, fog: 0x4a4a80,
  },

  terrain: [
    // L'octroi
    ['carve', 0, 48, 24, 10], ['carve', 24, 42, 30, 16], ['fill', 30, 57, 6, 1], ['plat', 38, 50, 5],
    ['carve', 54, 51, 2, 7],
    // La grand-rue : des façades aveugles et des cours entre elles
    ['carve', 56, 30, 76, 28],
    ['fill', 62, 49, 10, 9], ['fill', 78, 45, 9, 13], ['fill', 94, 51, 10, 7], ['fill', 111, 43, 9, 15], ['fill', 126, 50, 6, 8],
    ['plat', 57, 53, 4], ['plat', 73, 53, 4], ['plat', 88, 53, 4], ['plat', 105, 49, 4], ['plat', 72, 45, 4], ['plat', 121, 47, 4], ['plat', 88, 41, 4], ['plat', 104, 41, 4],
    ['plat', 95, 37, 6], ['plat', 80, 36, 5], ['plat', 70, 40, 4],
    ['carve', 114, 50, 6, 8], ['carve', 111, 53, 3, 5],                      // une cour fermée, dans une façade
    // Les toits, au-dessus
    ['carve', 64, 10, 74, 16], ['carve', 82, 26, 6, 4], ['plat', 82, 30, 6], ['plat', 84, 26, 4], ['fill', 64, 22, 12, 4], ['fill', 96, 20, 8, 6], ['fill', 112, 23, 7, 3], ['fill', 126, 18, 12, 8], ['plat', 90, 22, 4], ['plat', 106, 21, 4], ['plat', 120, 19, 4],
    ['carve', 138, 12, 12, 6], ['carve', 52, 14, 12, 8],
    // Les caves
    ['carve', 88, 58, 5, 6], ['plat', 88, 58, 5], ['carve', 56, 64, 80, 14], ['fill', 56, 75, 8, 3], ['fill', 74, 74, 6, 4], ['fill', 96, 75, 8, 3], ['fill', 114, 73, 6, 5], ['fill', 128, 75, 8, 3], ['plat', 88, 70, 5], ['plat', 90, 66, 4], ['plat', 84, 73, 3],
    ['carve', 40, 68, 16, 7], ['carve', 136, 68, 18, 7], ['plat', 144, 71, 4],
    // La grande place, puis la rue du théâtre
    ['carve', 132, 40, 6, 10], ['fill', 132, 40, 2, 4], ['carve', 138, 32, 48, 26], ['fill', 138, 50, 4, 8], ['fill', 142, 54, 3, 4], ['fill', 138, 32, 5, 6], ['fill', 181, 32, 5, 6], ['plat', 148, 50, 5], ['plat', 172, 50, 5], ['plat', 158, 46, 4], ['plat', 162, 46, 4],
    ['carve', 186, 48, 12, 10],
    // 4.8 : les cachettes que seuls les nouveaux pouvoirs ouvrent
    ['carve', 94, 53, 9, 5],
  ],

  walls: [
    { x: 0, y: 48, w: 24, h: 10 }, { x: 24, y: 42, w: 32, h: 16 },
    { x: 56, y: 26, w: 40, h: 32, ruin: 5 }, { x: 96, y: 26, w: 42, h: 32, ruin: 5 },
    { x: 52, y: 10, w: 98, h: 16, ruin: 12 },
    { x: 40, y: 64, w: 114, h: 14 }, { x: 88, y: 58, w: 5, h: 6 },
    { x: 138, y: 32, w: 48, h: 26, ruin: 4 }, { x: 186, y: 48, w: 12, h: 10 },
  ],

  exits: [
    { id: 'reliquaire', x: 0, y: 48, w: 1, h: 10, to: ['reliquaire', 'ville'], stand: [3.5, 58], face: 1 },
    { id: 'theatre', x: 197, y: 48, w: 1, h: 10, to: ['theatre', 'ville'], stand: [193.5, 58], face: -1 },
  ],

  lanterns: [
    { id: 'octroi', x: 28, y: 58, verse: 'On déclarait son nom, son métier, et le nombre de choses qu’on n’avait pas vues.' },
    { id: 'toits', x: 67, y: 22, verse: 'D’ici on voyait tout. C’est pour ça qu’on n’y montait pas.' },
    { id: 'place', x: 135, y: 50, verse: 'Le bal avait lieu là, toutes lumières éteintes. On reconnaissait les gens à leurs mains.' },
  ],
  inscriptions: [
    { id: 'octroi', x: 16, y: 58, text: 'AVIS. Toute fenêtre sera murée aux frais de celui qui a regardé.' },
    { id: 'cour', x: 99, y: 51, text: 'Quelqu’un a gratté sous l’avis : « Et si c’est elle qui nous regarde, qui paie ? »' },
    { id: 'caves', x: 132, y: 75, text: 'Ici on a mis les lampes qu’on ne voulait plus. Elles se tiennent chaud.' },
  ],

  hearths: [
    { id: 'feu-octroi', x: 49, y: 58, lit: true },
    { id: 'feu-1', x: 67, y: 49 }, { id: 'feu-2', x: 99, y: 37 }, { id: 'feu-3', x: 117, y: 58 },
    { id: 'feu-toits', x: 100, y: 20 }, { id: 'feu-cheminee', x: 132, y: 18 },
    { id: 'feu-cave-1', x: 60, y: 75 }, { id: 'feu-cave-2', x: 117, y: 73 },
    { id: 'feu-place-1', x: 147, y: 58, lit: true }, { id: 'feu-place-2', x: 178, y: 58, lit: true },
  ],
  showers: [[73, 30, 4, 28], [105, 30, 5, 28], [90, 12, 5, 14], [121, 12, 4, 14], [82, 64, 5, 14], [106, 64, 6, 14]],
  water: [{ x: 64, y: 76, w: 10, h: 2 }, { x: 80, y: 76, w: 16, h: 2 }, { x: 104, y: 76, w: 10, h: 2 }, { x: 120, y: 76, w: 8, h: 2 }],
  thorns: [],

  relics: [
    { id: 'braise', type: 'autel', power: 'braise', x: 45, y: 58 },
    { id: 'lettre-b', type: 'autel', object: 'lettre-b', x: 162, y: 58, after: 'allumeur' },
    { id: 'vie-11', type: 'coffre', gain: 'vie', x: 146, y: 18 },
    { id: 'echo-13', type: 'coffre', gain: 'echo', x: 44, y: 75 },
    { id: 'm-fenetres', type: 'souvenir', x: 55, y: 20.4 },
    { id: 'm-lampes', type: 'souvenir', x: 151, y: 73 },
    { id: 'm-jaune', type: 'souvenir', x: 97.6, y: 35 },
    { id: 'o-allumettes', type: 'coffre', object: 'allumettes', x: 118.4, y: 58 },
    { id: 't-meche', type: 'coffre', talisman: 'meche', x: 134, y: 18 },
    { id: 'v-ville-1', type: 'bocal', x: 41, y: 48.4 },
    { id: 'v-ville-2', type: 'bocal', x: 72.5, y: 38.4 },
    { id: 'v-ville-3', type: 'bocal', x: 108, y: 19.4 },
    { id: 'v-ville-4', type: 'bocal', x: 116.8, y: 71 },
    { id: 'faille', type: 'autel', power: 'faille', x: 99, y: 58 },
  ],
  barriers: [
    { id: 'toile-1', type: 'toile', x: 54, y: 58, w: 2, h: 7 },
    { id: 'toile-cour', type: 'toile', x: 111, y: 58, w: 2, h: 5 },
    { id: 'toile-cheminee', type: 'toile', x: 138, y: 18, w: 2, h: 6 },
    { id: 'toile-toits', type: 'toile', x: 62, y: 22, w: 2, h: 8 },
    { id: 'toile-cave', type: 'toile', x: 54, y: 75, w: 2, h: 7 },
    { id: 'toile-cave-est', type: 'toile', x: 136, y: 75, w: 2, h: 7 },
    { id: 'grille-place', type: 'grille', x: 132, y: 50, w: 2, h: 6, needs: ['feu-1', 'feu-2', 'feu-3'], by: 'braise' },
  ],
  bosses: [{ id: 'allumeur', x: 162, y: 58, arena: [143, 33, 40, 25], gates: [[141, 50, 8], [184, 58, 10]] }],
  people: [
    { who: 'enfant', x: 10, y: 58, talk: 'ville' },
    { who: 'facteur', x: 33, y: 57, talk: 'ville' },
    { who: 'lampiste', x: 131, y: 75, talk: 'ville' },
  ],
  foes: [
    ['ombre', 60, 58], ['ombre', 75, 58], ['reverbere', 82, 45], ['ombre', 91, 58], ['reverbere', 101, 51], ['ombre', 108, 58], ['ombre', 123, 58], ['reverbere', 149, 50],
    ['ombre', 78, 26], ['reverbere', 115, 23], ['ombre', 92, 26], ['ombre', 108, 26], ['ombre', 77, 74], ['ombre', 100, 75], ['reverbere', 99, 75], ['ombre', 122, 78], ['ombre', 146, 75], ['ombre', 48, 75],
    ['matou', 65, 49], ['matou', 97, 51], ['matou', 116.4, 43], ['matou', 124, 26], ['matou', 67.6, 78], ['matou', 109, 78],
  ],
  hints: [{ id: 'braise', x: 47, y: 50, w: 6, h: 8, item: 'braise' }],
  props: [
    ['reverbere-mort', 20, 58], ['charrette', 38.6, 58], ['maison-1', 67, 49], ['maison-2', 82.5, 45], ['maison-1', 99, 51], ['maison-2', 115.5, 43], ['reverbere-mort', 59, 58], ['reverbere-mort', 93, 58], ['reverbere-mort', 122, 58],
    ['cheminee', 70, 22], ['cheminee', 98, 20], ['cheminee', 115, 23], ['cheminee', 128, 18], ['cheminee', 135.6, 18],
    ['tonneaux', 62, 75], ['lampes', 130, 75], ['lampes', 134, 75], ['lampes', 139, 75], ['tonneaux', 98, 75], ['lampes', 149, 75],
    ['fontaine', 162, 58], ['reverbere-mort', 154, 58], ['reverbere-mort', 171, 58], ['charrette', 191, 58],
  ],
  scatter: { floor: { 'rubble-0': 1.4, 'rubble-1': 1.6 }, gap: [6, 12] },
};
