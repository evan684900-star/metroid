// « Le Seuil » : première salle des Ruines Englouties.
//
// La salle part d'un bloc de pierre plein. Les opérations sont appliquées dans
// l'ordre, en tuiles : 'carve' creuse, 'fill' remet de la pierre,
// 'plat' pose une plateforme qu'on traverse par dessous.
// Repères : sol principal y=34 · galerie haute y=16 · fond du lac y=39.
export const seuil = {
  id: 'seuil',
  zone: 'ruines',
  title: 'Les Ruines Englouties', subtitle: 'Le Seuil',
  music: 'ruines',
  width: 218,
  height: 48,
  spawn: { x: 7.5, y: 31 },
  map: { x: 0, y: 100 },

  terrain: [
    // Chambre du réveil : Eon s'éveille sur un autel.
    ['carve', 3, 20, 32, 14],
    ['fill', 3, 31, 9, 3], ['fill', 12, 32, 2, 2], ['fill', 14, 33, 2, 1],
    ['fill', 28, 20, 7, 3],
    ['carve', 35, 25, 6, 9],
    ['carve', 30, 13, 9, 6], ['carve', 39, 15, 2, 4],          // cellule murée (Vision)

    // Grande nef et ses deux gouffres.
    ['carve', 41, 14, 40, 20],
    ['fill', 53, 32, 5, 2],
    ['fill', 70, 31, 4, 3],
    ['carve', 47, 34, 3, 12],
    ['carve', 62, 34, 5, 12],
    ['fill', 41, 19, 8, 2],
    ['plat', 59, 29, 3], ['plat', 53, 26, 4], ['plat', 58, 23, 4], ['plat', 52, 20, 4],
    ['plat', 71, 19, 4],                                        // corniche du Double saut

    // Puits vertical vers la galerie.
    ['carve', 81, 5, 12, 29],
    ['plat', 82, 31, 4], ['plat', 87, 28, 4], ['plat', 82, 25, 4],
    ['plat', 87, 22, 4], ['plat', 82, 19, 4], ['plat', 88, 17, 3],

    // Lac inférieur.
    ['carve', 93, 24, 52, 15],
    ['fill', 93, 36, 2, 3], ['fill', 95, 37, 2, 2], ['fill', 97, 38, 2, 1],
    ['fill', 104, 37, 6, 2], ['fill', 118, 36, 9, 3], ['fill', 132, 37, 4, 2],
    ['fill', 139, 38, 2, 1], ['fill', 141, 37, 2, 2], ['fill', 143, 36, 2, 3],

    // Galerie haute, percée de deux trous qui donnent sur le lac.
    ['carve', 93, 6, 52, 10],
    ['fill', 104, 6, 3, 4], ['fill', 119, 14, 3, 2], ['fill', 134, 6, 5, 5],
    ['carve', 110, 16, 4, 8], ['carve', 126, 16, 5, 8],

    // Salle de la Grande Porte.
    ['carve', 145, 5, 70, 29],
    ['fill', 145, 5, 9, 4],
    ['plat', 147, 31, 4], ['plat', 152, 28, 4], ['plat', 147, 25, 4],
    ['plat', 152, 22, 4], ['plat', 147, 19, 4],
    ['fill', 163, 32, 4, 2],
    ['carve', 171, 34, 5, 12],
    ['carve', 160, 36, 10, 4], ['carve', 170, 37, 1, 3],        // niche scellée (Griffe)
    ['carve', 161, 40, 3, 8], ['plat', 161, 40, 3],              // et son puits vers les Mines
    ['fill', 180, 31, 4, 3], ['fill', 184, 32, 2, 2],
    ['fill', 192, 33, 23, 1], ['fill', 195, 32, 20, 2], ['fill', 198, 31, 17, 3],
    // 4.8 : les cachettes que seuls les nouveaux pouvoirs ouvrent
    ['carve', 68, 5, 10, 4], ['carve', 76, 5, 3, 9],
  ],

  // Murs du fond : fenêtres [x, y, largeur, hauteur], `ruin` = hauteur rongée.
  walls: [
    { x: 68, y: 5, w: 11, h: 9 },
    { x: 3, y: 20, w: 38, h: 14, windows: [[17, 22, 3, 8], [22, 22, 3, 8]] },
    { x: 41, y: 14, w: 40, h: 20, ruin: 3, windows: [[44, 17, 5, 13], [54, 17, 5, 13], [64, 17, 5, 13], [74, 17, 5, 13]] },
    { x: 47, y: 34, w: 3, h: 12 }, { x: 62, y: 34, w: 5, h: 12 },
    { x: 81, y: 5, w: 12, h: 29, windows: [[85, 8, 4, 8], [85, 20, 4, 9]] },
    { x: 93, y: 6, w: 52, h: 10, windows: [[95, 8, 3, 6], [105, 8, 3, 6], [115, 8, 3, 6], [125, 8, 3, 6]] },
    { x: 110, y: 16, w: 4, h: 8 }, { x: 126, y: 16, w: 5, h: 8 },
    { x: 93, y: 24, w: 52, h: 15, ruin: 1, windows: [[96, 26, 7, 12], [106, 26, 7, 12], [116, 26, 7, 12], [126, 26, 7, 12], [136, 26, 6, 12]] },
    { x: 145, y: 5, w: 52, h: 29, ruin: 5, windows: [[154, 12, 5, 17], [163, 9, 7, 21], [174, 9, 7, 21], [185, 12, 5, 17]] },
    { x: 197, y: 5, w: 18, h: 29 },
    { x: 171, y: 34, w: 5, h: 12 },
    { x: 30, y: 13, w: 11, h: 6 }, { x: 160, y: 36, w: 11, h: 12 },
  ],

  // y = ligne du sol sous l'objet.
  lanterns: [
    { id: 'nef', x: 76, y: 34, verse: 'Trois flammes gardaient la porte. En voici une.' },
    { id: 'galerie', x: 141, y: 16, verse: 'Avant, ils étaient des centaines à chanter ici.' },
    { id: 'lac', x: 122.5, y: 36, verse: 'Il n’y a plus personne pour les compter.' },
  ],

  inscriptions: [
    { id: 'chant', x: 43.5, y: 19, text: 'Nous avons chanté jusqu’à ce que la pierre réponde. Puis elle a répondu.' },
    { id: 'avertissement', x: 98, y: 16, text: 'N’allume rien ici. Ce qui dort en bas ne dort que d’une oreille.' },
    { id: 'serments', x: 189, y: 34, text: 'Trois flammes pour trois serments. Le dernier n’a jamais été prononcé.' },
  ],

  exits: [{ id: 'niche', x: 161, y: 47, w: 3, h: 1, to: ['mines', 'seuil'], stand: [165, 40], face: 1 }],
  people: [
    { who: 'enfant', x: 131, y: 16, talk: 'seuil' },
    { who: 'passeur', x: 117.4, y: 39, talk: 'seuil', dock: 'seuil' },
  ],
  door: { x: 206, y: 31, to: 'reliquaire', at: { x: 17.5, y: 40 }, side: -1 },

  // Une chute dans l'eau profonde ramène au dernier sol sûr ; l'eau peu
  // profonde ralentit seulement.
  water: [
    { x: 47, y: 42, w: 3, h: 4, deep: true },
    { x: 62, y: 42, w: 5, h: 4, deep: true },
    { x: 171, y: 42, w: 5, h: 4, deep: true },
    { x: 95, y: 38, w: 48, h: 1, deep: false },
  ],

  // L'épée attend dans la chambre ; les deux autres trésors demandent de revenir plus tard.
  relics: [
    { id: 'epee', type: 'rocher', weapon: 'epee', x: 30.4, y: 34 },
    { id: 'vie-2', type: 'coffre', gain: 'vie', x: 73, y: 19 },
    { id: 'echo-2', type: 'coffre', gain: 'echo', x: 33, y: 19 },
    { id: 'echo-3', type: 'coffre', gain: 'echo', x: 166.4, y: 40 },
    { id: 'm-horloger', type: 'souvenir', x: 113.8, y: 12.6 },
    { id: 't-lunette', type: 'coffre', talisman: 'lunette', x: 210, y: 31 },
    { id: 't-aiguille', type: 'coffre', talisman: 'grande-aiguille', x: 70, y: 9 },
  ],

  barriers: [
    { id: 'ronces-seuil', type: 'ronces', x: 37, y: 34, w: 2, h: 9 },
    { id: 'mur-seuil', type: 'mur', x: 39, y: 19, w: 2, h: 4 },
    { id: 'cicatrice-seuil', type: 'cicatrice', x: 170, y: 40, w: 1, h: 3 },
  ],

  foes: [
    ['rampant', 58.8, 34], ['rampant', 87.4, 34], ['rampant', 100.4, 16], ['errant', 118, 10], ['rampant', 136, 39], ['errant', 104, 31],
    ['rampant', 156, 34], ['errant', 168, 25], ['rampant', 188.4, 34],
    ['urne', 106.5, 16], ['urne', 121, 14], ['urne', 109.6, 37], ['urne', 165, 32], ['girandole', 108.6, 11], ['girandole', 104.4, 30], ['girandole', 169, 24],
  ],

  fireflies: [[77.5, 14.5], [77.5, 9.8]],
  hints: [
    { id: 'sword', x: 34, y: 25, w: 3.4, h: 9 },
    { id: 'move', x: 3, y: 20, w: 20, h: 14 },
    { id: 'jump', x: 40, y: 22, w: 7, h: 12 },
    { id: 'run', x: 56, y: 27, w: 7, h: 7 },
  ],

  // [type, x, y du sol (ou du plafond pour ce qui pend), options]
  props: [
    // Chambre du réveil
    ['chain', 9.6, 20, { h: 34, end: 2 }], ['sarcophagus', 7.6, 31], ['candles-1', 3.9, 31], ['candles-0', 11.4, 31],
    ['rubble-2', 16.4, 34], ['statue-0', 20.9, 34], ['column', 26.6, 34, { h: 224 }], ['banner', 30.6, 23, { v: 1 }],
    ['urns', 24.4, 34], ['statue-1', 34.2, 34], ['remains', 39.9, 34],

    // Grande nef
    ['bell', 44.2, 34], ['column', 51.3, 34, { h: 320 }], ['rubble-2', 51.8, 34, { front: true }], ['chain', 48.6, 21, { h: 70, end: 0 }],
    ['banner', 55.6, 14, { v: 0 }], ['column', 60.6, 34, { h: 150, broken: true }], ['remains', 59.2, 34, { flip: true }],
    ['chain', 64.5, 14, { h: 160, end: 1 }], ['column', 68.4, 34, { h: 320 }], ['glowcaps-0', 68.2, 34], ['statue-2', 72, 31],
    ['chain', 72.6, 14, { h: 60, end: 2 }], ['arch-0', 78.4, 34], ['rubble-1', 82.6, 34], ['candles-2', 80.4, 34],

    // Puits
    ['chain', 86.4, 5, { h: 150, end: 0 }], ['chain', 89.6, 5, { h: 60 }], ['glowcaps-1', 90.6, 34], ['rubble-0', 88.4, 34],

    // Galerie haute
    ['column', 94.2, 16, { h: 160 }], ['statue-0', 101.4, 16], ['column', 103.6, 16, { h: 96, broken: true }], ['banner', 108.6, 6, { v: 1 }],
    ['statue-1', 107.6, 16, { flip: true }], ['column', 114.8, 16, { h: 160 }], ['remains', 123, 16], ['column', 124.8, 16, { h: 70, broken: true }],
    ['chain', 128.4, 6, { h: 90, end: 1 }], ['column', 132.8, 16, { h: 160 }], ['urns', 135.6, 16], ['candles-2', 138.6, 16], ['column', 143.8, 16, { h: 160 }],

    // Lac inférieur
    ['column', 98.6, 38, { h: 224 }], ['statue-0', 106.4, 37], ['glowcaps-0', 108.6, 37], ['chain', 103, 24, { h: 60, end: 2 }],
    ['boat', 113.8, 38.7], ['column', 111.6, 39, { h: 240 }], ['statue-1', 119.4, 36], ['statue-2', 125.4, 36, { flip: true }], ['candles-0', 121, 36],
    ['column', 129.8, 39, { h: 240 }], ['rubble-3', 134, 37], ['chain', 133.4, 24, { h: 80, end: 1 }], ['column', 138.6, 38, { h: 112, broken: true }],
    ['lotus', 101.4, 38.4, { front: true }], ['lotus', 129.6, 38.4, { front: true }], ['lotus', 137.4, 38.4, { front: true, flip: true }], ['chain', 120.4, 24, { h: 44 }],

    // Salle de la Grande Porte
    ['rubble-1', 151, 34], ['bell', 157.6, 34, { flip: true }], ['column', 161.4, 34, { h: 464 }], ['glowcaps-1', 160.4, 34], ['statue-0', 168.4, 34],
    ['column', 170, 34, { h: 464 }], ['chain', 173.4, 5, { h: 210, end: 1 }], ['remains', 177, 34], ['statue-1', 182, 31], ['column', 180.6, 31, { h: 416 }],
    ['column', 191.2, 34, { h: 464 }], ['candles-2', 187, 34], ['banner', 171.8, 5, { v: 0, drop: 96 }], ['banner', 181.9, 5, { v: 0, drop: 120 }],
    ['banner', 197.4, 5, { v: 0, drop: 150 }], ['banner', 214, 5, { v: 1, drop: 150 }], ['candles-1', 194, 33], ['candles-2', 200, 31], ['candles-0', 212, 31], ['rubble-3', 196.6, 32],
  ],

  // Oiseaux pâles, en tuiles.
  birds: [[24, 34], [55, 32], [56.6, 32], [73.4, 31], [91, 34], [105.4, 37], [117.6, 16], [133.4, 37], [165, 32], [166.2, 32], [183, 31], [193, 33]],
};
