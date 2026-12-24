// « Le Seuil » : première salle des Ruines Englouties.
//
// La salle part d'un bloc de pierre plein. Les opérations sont appliquées dans
// l'ordre, en tuiles : 'carve' creuse, 'fill' remet de la pierre,
// 'plat' pose une plateforme qu'on traverse par dessous.
// Repères : sol principal y=34 · galerie haute y=16 · fond du lac y=39.
export const seuil = {
  id: 'seuil',
  zone: 'ruines',
  width: 218,
  height: 48,
  spawn: { x: 7.5, y: 31 },

  terrain: [
    // Chambre du réveil : Eon s'éveille sur un autel.
    ['carve', 3, 20, 32, 14],
    ['fill', 3, 31, 9, 3], ['fill', 12, 32, 2, 2], ['fill', 14, 33, 2, 1],
    ['fill', 28, 20, 7, 3],
    ['carve', 35, 25, 6, 9],

    // Grande nef et ses deux gouffres.
    ['carve', 41, 14, 40, 20],
    ['fill', 53, 32, 5, 2],
    ['fill', 70, 31, 4, 3],
    ['carve', 47, 34, 3, 12],
    ['carve', 62, 34, 5, 12],
    ['fill', 41, 19, 8, 2],
    ['plat', 59, 29, 3], ['plat', 53, 26, 4], ['plat', 58, 23, 4], ['plat', 52, 20, 4],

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
    ['fill', 180, 31, 4, 3], ['fill', 184, 32, 2, 2],
    ['fill', 192, 33, 23, 1], ['fill', 195, 32, 20, 2], ['fill', 198, 31, 17, 3],
  ],

  // y = ligne du sol sous l'objet.
  lanterns: [
    { id: 'nef', x: 76, y: 34 },
    { id: 'galerie', x: 141, y: 16 },
    { id: 'lac', x: 122.5, y: 36 },
  ],

  inscriptions: [
    { id: 'chant', x: 43.5, y: 19, text: 'Nous avons chanté jusqu’à ce que la pierre réponde. Puis elle a répondu.' },
    { id: 'avertissement', x: 98, y: 16, text: 'N’allume rien ici. Ce qui dort en bas ne dort que d’une oreille.' },
    { id: 'serments', x: 189, y: 34, text: 'Trois flammes pour trois serments. Le dernier n’a jamais été prononcé.' },
  ],

  door: { x: 206, y: 31 },

  // Une chute dans l'eau profonde ramène au dernier sol sûr ; l'eau peu
  // profonde ralentit seulement.
  water: [
    { x: 47, y: 42, w: 3, h: 4, deep: true },
    { x: 62, y: 42, w: 5, h: 4, deep: true },
    { x: 171, y: 42, w: 5, h: 4, deep: true },
    { x: 95, y: 38, w: 48, h: 1, deep: false },
  ],

  hints: [
    { id: 'move', x: 3, y: 20, w: 20, h: 14 },
    { id: 'jump', x: 40, y: 22, w: 7, h: 12 },
    { id: 'run', x: 56, y: 27, w: 7, h: 7 },
  ],

  props: [
    // [type, x, y du sol (ou du plafond), options]
    ['statue', 4.6, 31], ['column', 19, 34, { h: 200 }], ['column', 26, 34, { h: 88, broken: true }],
    ['arch', 38, 34], ['rubble', 24, 34], ['rubble', 33, 34],
    ['column', 44, 34, { h: 210 }], ['arch', 55, 32], ['column', 69, 34, { h: 130, broken: true }],
    ['column', 78, 34, { h: 310 }], ['statue', 72, 31], ['rubble', 60, 34], ['rubble', 51, 34],
    ['column', 57, 32, { h: 60, broken: true }],
    ['chain', 50, 14, { h: 90 }], ['chain', 65, 14, { h: 150 }], ['chain', 86, 5, { h: 120 }],
    ['column', 96, 16, { h: 160 }], ['column', 116, 16, { h: 160 }], ['column', 124, 16, { h: 70, broken: true }],
    ['column', 132, 16, { h: 160 }], ['statue', 102, 16], ['arch', 137, 16],
    ['arch', 107, 37], ['column', 101, 39, { h: 90, broken: true }], ['column', 113, 39, { h: 236 }],
    ['statue', 126, 36], ['statue', 119, 36], ['column', 130, 39, { h: 236 }], ['arch', 134, 37],
    ['chain', 105, 24, { h: 70 }], ['chain', 121, 24, { h: 50 }], ['chain', 124.5, 24, { h: 60 }], ['chain', 138, 24, { h: 96 }],
    ['column', 158, 34, { h: 420 }], ['column', 169, 34, { h: 420 }], ['column', 178, 34, { h: 420 }],
    ['column', 188, 34, { h: 420 }], ['arch', 165, 32], ['statue', 182, 31], ['statue', 197, 32],
    ['column', 161, 34, { h: 70, broken: true }], ['rubble', 168, 34], ['rubble', 177, 34], ['rubble', 155, 34],
    ['chain', 174, 5, { h: 200 }], ['chain', 192, 5, { h: 240 }], ['chain', 162, 5, { h: 150 }],
  ],

  // Rayons de lumière tombant du plafond.
  beams: [{ x: 9, y: 19 }, { x: 45, y: 13 }, { x: 66, y: 13 }, { x: 87, y: 4 }, { x: 108, y: 23 }, { x: 122, y: 15 }, { x: 174, y: 5 }, { x: 204, y: 9, strong: true }],
};
