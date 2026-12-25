// « La Fosse 13 » : ce qu'il y avait derrière le dessin d'Aube. Un puits, et tout en haut, du gris.
// On y entre par le fond, et l'on monte d'un étage à l'autre, suspendu au Filin.
//   recette (y 158) → bure est → autel du Filin (y 130) → étage ouest (y 104) → écurie (y 76)
//   → étage du Porion (y 56, puis y 42) → la cage (x 46-74) → le carreau, et la Mer Noire.
export const fosse = {
  id: 'fosse', zone: 'fosse',
  title: 'La Fosse 13', subtitle: 'Un escalier, sur le dessin. Il a perdu ses marches.',
  music: 'fosse', scenery: 'fosse', steps: 'gravier',
  width: 120, height: 176,
  map: { x: -306, y: -22 },
  spawn: { x: 114, y: 158 },
  air: { wind: 0.5, drips: 0.7 },

  theme: {
    style: 'houille',
    terrain: { 1: '07090e 111620 1f2734 323d4c 4c5a68 72828c a4b0ae dcdccc', 3: '100a0c 23181a 3e2a26 5e4234 86624a b48c66 dcbc8c' },
    wall: { 2: '0d111b 18202d 263041 374256 4a5a6b 647582 849599', 3: '1c1315 332226 4a3535 65493b 80624b a07f5d' },
    leaf: ['#0c1016', '#1b222c', '#2f3a44', '#4c5a60', '#7a8884', '#b4bcb0'],
    backdrop: 0xffffff, props: 0xe4e6ee, veil: 0x05070c, dark: 0.24, fog: 0x6a7e90,
  },

  terrain: [
    // La recette du fond, et son estrade
    ['carve', 14, 144, 106, 14], ['fill', 14, 144, 14, 4], ['fill', 84, 144, 36, 5], ['fill', 98, 157, 14, 1],
    // Le grand puits
    ['carve', 46, 48, 28, 96],
    // La bure : on monte d'un étage par les paliers de bois
    ['carve', 78, 130, 8, 19], ['plat', 78, 153, 4], ['plat', 81, 148, 4], ['plat', 78, 143, 4], ['plat', 82, 139, 4], ['plat', 78, 134, 4], ['plat', 82, 130, 4],
    // L'étage de l'autel
    ['carve', 74, 119, 40, 11], ['fill', 92, 129, 6, 1], ['fill', 104, 119, 10, 3],
    // Une galerie oubliée, à l'ouest
    ['carve', 20, 118, 26, 9], ['fill', 20, 118, 5, 4], ['fill', 30, 126, 5, 1],
    // L'étage ouest, et la soute au-dessus
    ['carve', 12, 92, 34, 12], ['fill', 24, 103, 6, 1], ['carve', 12, 80, 8, 12], ['plat', 12, 98, 4], ['plat', 16, 93, 4], ['plat', 12, 88, 4], ['carve', 12, 78, 20, 7],
    // L'écurie
    ['carve', 74, 62, 40, 14], ['fill', 74, 62, 6, 4], ['fill', 88, 75, 8, 1], ['plat', 100, 70, 5], ['plat', 107, 66, 5],
    // L'étage du Porion
    ['carve', 12, 46, 34, 10], ['fill', 40, 46, 6, 2], ['carve', 12, 32, 12, 15], ['plat', 12, 51, 4], ['plat', 17, 47, 4], ['plat', 12, 43, 4], ['carve', 24, 32, 22, 10], ['fill', 24, 32, 4, 3],
    // La cage, puis le carreau
    ['carve', 46, 10, 28, 32], ['carve', 74, 32, 46, 10], ['fill', 74, 32, 5, 2], ['fill', 92, 41, 9, 1],
    // Sous la recette, dans les remblais
    ['slag', 34, 158, 10, 5], ['carve', 28, 163, 26, 7], ['slag', 44, 163, 4, 7],
    // Derrière l'écurie, un éboulis
    ['slag', 114, 68, 2, 8],
  ],

  walls: [
    { x: 14, y: 144, w: 106, h: 14 }, { x: 78, y: 130, w: 8, h: 14 },
    { x: 46, y: 96, w: 28, h: 48, ruin: 3 }, { x: 46, y: 48, w: 28, h: 48, ruin: 3 },
    { x: 74, y: 119, w: 40, h: 11 }, { x: 20, y: 118, w: 26, h: 9 },
    { x: 12, y: 92, w: 34, h: 12 }, { x: 12, y: 78, w: 20, h: 14 },
    { x: 74, y: 62, w: 42, h: 14 }, { x: 12, y: 46, w: 34, h: 10 }, { x: 12, y: 32, w: 34, h: 14 },
    { x: 46, y: 10, w: 28, h: 32, ruin: 4 }, { x: 74, y: 32, w: 46, h: 10, ruin: 3 },
    { x: 28, y: 163, w: 26, h: 7 },
  ],

  exits: [
    { id: 'chambre', x: 119, y: 149, w: 1, h: 9, to: ['chambre', 'fosse'], stand: [115.4, 158], face: -1 },
    { id: 'mer', x: 119, y: 32, w: 1, h: 10, to: ['mer', 'fosse'], stand: [115.4, 42], face: -1 },
  ],

  lanterns: [
    { id: 'recette', x: 90, y: 158, verse: 'Treize crochets au râtelier. Treize lampes en moins.' },
    { id: 'etage', x: 40, y: 104, verse: 'On ne montait jamais seul. On comptait, en bas, on comptait, en haut. Un matin, les deux comptes ne tombaient plus juste.' },
    { id: 'ecurie', x: 84, y: 76, verse: 'Les chevaux descendaient à quatre ans et ne remontaient pas. Ils connaissaient l’heure de la soupe mieux que les hommes.' },
    { id: 'porion', x: 30, y: 42, verse: 'Quelqu’un garde la grille. Il a l’air d’attendre un mot.' },
  ],
  inscriptions: [
    { id: 'registre', x: 104, y: 157, text: 'Au registre du fond, une seule page est encore lisible. Treize numéros. En face, on a écrit trois mots, et une goutte est tombée dessus : « NE…TE RIEN ».' },
    { id: 'etage', x: 20, y: 104, text: 'À la craie, sur la poutre : « Si tu lis ça, frappe sur le tuyau. Nous, on frappe toutes les heures. On ne sait plus trop lesquelles. »' },
    { id: 'ecurie', x: 111, y: 76, text: 'Neuf plaques de cuivre, neuf noms de chevaux. Sous la dernière : « Elle a trouvé l’eau avant nous. »' },
    { id: 'soute', x: 28, y: 85, text: 'Sous la poussière, une liste de courses. Savon, fil, un ruban. Au dos : « dimanche, si on remonte ».' },
  ],

  rings: [
    // Du premier étage à l'étage ouest
    [62, 119], [52, 110],
    // La galerie oubliée
    [54, 124],
    // Jusqu'à l'écurie : une benne passe sur son câble
    { x: 51, y: 94, to: [63, 94], time: 2.8 }, [66, 83],
    // Jusqu'au Porion
    [64, 67], { x: 60, y: 58, to: [50, 58], time: 2.6 },
  ],
  pendulums: [{ x: 60, y: 48, length: 22, time: 3.2 }, { x: 56, y: 104, length: 9, time: 2.4 }],
  crumbles: [[46, 60, 3]],
  thorns: [],
  water: [],

  relics: [
    { id: 'filin', type: 'autel', power: 'filin', x: 109, y: 130 },
    { id: 'jeton-13', type: 'autel', object: 'jeton', x: 60, y: 42, after: 'porion' },
    { id: 'vie-14', type: 'coffre', gain: 'vie', x: 110, y: 66 },
    { id: 'echo-16', type: 'coffre', gain: 'echo', x: 27, y: 127 },
    { id: 't-galibot', type: 'coffre', talisman: 'galibot', x: 50, y: 170 },
    { id: 'm-descente', type: 'souvenir', x: 90, y: 72.6 },
    { id: 'm-tuyau', type: 'souvenir', x: 18, y: 82 },
    { id: 'm-jetons', type: 'souvenir', x: 60, y: 139 },
    { id: 'jeton-1', type: 'jeton', x: 31, y: 168 },
    { id: 'jeton-2', type: 'jeton', x: 60, y: 104 },
    { id: 'jeton-3', type: 'jeton', x: 110, y: 73 },
    { id: 'jeton-4', type: 'jeton', x: 14, y: 95 },
  ],
  barriers: [
    { id: 'mur-quartier', type: 'scelle', x: 14, y: 158, w: 2, h: 10 },
  ],
  bosses: [{ id: 'porion', x: 62, y: 42, arena: [47, 11, 26, 31], gates: [[45, 42, 10], [74, 42, 8]] }],
  racks: [{ kind: 'jetons', x: 107, y: 157 }],
  people: [
    { who: 'galibot', x: 100, y: 157, talk: 'fosse', until: 'o-couvert' },
    { who: 'enfant', x: 113, y: 158, talk: 'fosse' },
  ],
  foes: [
    ['berline', 62, 158], ['berline', 28, 158], ['escarbille', 60, 132], ['berline', 88, 130], ['escarbille', 56, 112], ['escarbille', 66, 100],
    ['berline', 23, 104], ['fouisseur', 20, 104], ['berline', 100, 76], ['escarbille', 60, 74], ['escarbille', 52, 66], ['fouisseur', 28, 56], ['berline', 36, 56], ['fouisseur', 24, 85], ['berline', 104, 42], ['escarbille', 40, 122],
  ],
  hints: [
    { id: 'filin', x: 74, y: 119, w: 20, h: 11, item: 'filin' },
    { id: 'parade', x: 84, y: 149, w: 30, h: 9 },
  ],
  props: [
['vestiaire', 98, 157], ['cage-puits', 60, 158], ['rails', 74, 158], ['rails', 50, 158], ['rails', 32, 158], ['benne-versee', 40, 158], ['benne', 80, 158], ['tuyau', 70, 150], ['etai-1', 34, 158], ['etai-2', 88, 158], ['charbon-0', 24, 158], ['charbon-1', 53, 158],
    ['etai-1', 80, 130], ['etai-2', 101, 130], ['charbon-0', 88, 130], ['tuyau', 96, 124],
    ['etai-1', 26, 127], ['souliers', 38, 127], ['echelle', 44, 127],
    ['etai-1', 36, 104], ['etai-2', 18, 104], ['rails', 32, 104], ['benne', 26, 103], ['tuyau', 30, 97], ['charbon-1', 14, 85], ['banc-mine', 23, 85],
    ['etai-2', 80, 76], ['etai-1', 98, 76], ['pompe', 106, 76], ['banc-mine', 92, 75], ['charbon-0', 78, 76],
    ['etai-1', 38, 56], ['etai-2', 22, 56], ['charbon-1', 32, 56], ['tuyau', 28, 50], ['etai-1', 42, 42], ['banc-mine', 34, 42],
    ['molette', 60, 14], ['etai-2', 80, 42], ['benne', 96, 41], ['charbon-0', 88, 42], ['etai-1', 110, 42], ['charbon-1', 40, 170],
  ],
  scatter: { floor: { 'rubble-0': 1.4, 'rubble-1': 1.6, 'charbon-0': 1, 'charbon-1': 0.8 }, gap: [6, 12] },
};
