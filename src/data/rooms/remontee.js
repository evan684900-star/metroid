// « La Remontée » : un seul puits, du fond jusqu'au jour. Chaque étage demande ce qu'on a appris
// en chemin ; ceux qu'on a trouvés attendent en bas, et comptent.
//   le fond (y 250) → les anneaux (Filin) → le remblai (Plongée) → l'air mort (Canari)
//   → le grand souffle (Essor) → les plafonds (Envers) → la dernière lampe → le Grand Silence (y 58)
//   → le jour (y 22)
export const remontee = {
  id: 'remontee', zone: 'remontee',
  title: 'La Remontée', subtitle: 'Tant qu’une lampe manque, on cherche',
  music: 'remontee', scenery: 'remontee',
  width: 76, height: 254,
  map: { x: -832, y: -82 },
  spawn: { x: 70, y: 246 },
  air: { wind: 1.8, drips: 0.3 },

  theme: {
    style: 'houille',
    terrain: { 1: '0a0810 181220 2c2230 463640 685052 947464 c4a07c f4dca8', 3: '120a0e 281818 463024 6e4c34 9c7448 d0a868 fce8a8' },
    wall: { 2: '130f1c 231c2f 372a41 4d3c53 695366 866d72 a68a7d', 3: '20121b 39252b 563b41 75534d 96705d bb966f' },
    leaf: ['#281818', '#463024', '#6e4c34', '#9c7448', '#d0a868', '#fce8a8'],
    backdrop: 0xffffff, props: 0xffeedc, veil: 0x0a060c, dark: 0.1, fog: 0xecc890,
  },

  terrain: [
    // Le fond, où tout le monde attend
    ['carve', 6, 230, 70, 16], ['fill', 6, 230, 12, 4], ['fill', 58, 230, 18, 6], ['fill', 20, 245, 12, 1],
    // Les anneaux
    ['carve', 28, 194, 22, 38], ['carve', 50, 208, 16, 8],
    // Le remblai : il a coulé dans le puits
    ['carve', 14, 186, 48, 8], ['slag', 22, 162, 34, 24], ['fill', 30, 172, 5, 14], ['fill', 43, 162, 5, 15], ['carve', 24, 176, 6, 5], ['carve', 48, 168, 7, 5], ['carve', 36, 164, 6, 4],
    ['fill', 14, 192, 14, 2], ['fill', 50, 192, 12, 2],
    // L'air mort
    ['carve', 8, 146, 60, 14], ['slag', 48, 160, 8, 2], ['fill', 22, 160, 26, 2], ['carve', 18, 160, 4, 4], ['carve', 34, 160, 5, 3], ['fill', 8, 146, 10, 5],
    // Le grand souffle
    ['carve', 8, 118, 16, 30], ['carve', 24, 110, 28, 26], ['fill', 24, 126, 28, 10], ['carve', 50, 104, 16, 22], ['fill', 40, 110, 5, 9],
    // Les plafonds
    ['carve', 10, 84, 56, 20], ['fill', 48, 104, 18, 2], ['fill', 10, 84, 6, 8], ['fill', 36, 84, 4, 13], ['fill', 26, 95, 4, 9], ['carve', 10, 70, 10, 16],
    // La dernière lampe
    ['carve', 10, 62, 30, 12], ['fill', 20, 72, 20, 4],
    // Le Grand Silence
    ['carve', 8, 30, 60, 28], ['carve', 40, 56, 8, 18], ['plat', 40, 58, 4], ['plat', 44, 58, 4], ['plat', 43, 66, 4],
    // Le jour
    ['carve', 0, 4, 76, 18], ['carve', 60, 20, 8, 12], ['plat', 60, 22, 4], ['plat', 64, 22, 4], ['plat', 60, 30, 4], ['plat', 64, 26, 4], ['plat', 56, 36, 5], ['plat', 48, 43, 5], ['plat', 57, 50, 5],
  ],

  sky: [[60, 23, 8, 7]],          // tout en haut, le ciel est déjà là
  walls: [
    { x: 6, y: 230, w: 70, h: 16 }, { x: 28, y: 194, w: 22, h: 36, ruin: 3 }, { x: 50, y: 208, w: 16, h: 8, cave: 0 },
    { x: 14, y: 186, w: 48, h: 8 }, { x: 24, y: 176, w: 6, h: 5, cave: 0 }, { x: 48, y: 168, w: 7, h: 5, cave: 0 }, { x: 36, y: 164, w: 6, h: 4, cave: 0 },
    { x: 8, y: 146, w: 60, h: 14 }, { x: 18, y: 160, w: 4, h: 4, cave: 0 }, { x: 34, y: 160, w: 5, h: 3, cave: 0 },
    { x: 8, y: 118, w: 16, h: 28, ruin: 3 }, { x: 24, y: 110, w: 28, h: 16, ruin: 3 }, { x: 50, y: 104, w: 16, h: 22, ruin: 3 },
    { x: 10, y: 84, w: 56, h: 20 }, { x: 10, y: 62, w: 30, h: 22 }, { x: 40, y: 58, w: 8, h: 16 },
    { x: 8, y: 30, w: 60, h: 28, ruin: 5 },
  ],

  exits: [{ id: 'envers', x: 75, y: 236, w: 1, h: 10, to: ['envers', 'remontee'], stand: [71.5, 246], face: -1 }],
  lanterns: [
    { id: 'fond', x: 62, y: 246, verse: 'Personne ne pousse. On se passe les lampes de main en main, et les mains sont chaudes.' },
    { id: 'remblai', x: 18, y: 192, verse: 'On ne laisse pas un camarade au fond. Ce n’est pas une règle. Ça n’a jamais été écrit nulle part.' },
    { id: 'souffle', x: 47, y: 126, verse: 'L’air vient d’en haut. Il sent la neige, le pain, et des choses qu’on avait oublié d’espérer.' },
    { id: 'derniere', x: 26, y: 72, verse: 'La dernière lampe. Après, on n’en aura plus besoin.' },
    { id: 'jour', x: 38, y: 22, verse: '…' },
  ],
  inscriptions: [
    { id: 'fond', x: 26, y: 245, text: 'Une ardoise, et un compte qui monte : 1, 2, 3… Quelqu’un a barré le total, en bas, et l’a remplacé par « on verra ».' },
    { id: 'plafonds', x: 61, y: 104, text: 'Au crayon, tout petit : « Eon est passé. Si vous le suivez, ne regardez pas en bas. Il n’y a plus personne à y chercher. »' },
    { id: 'derniere', x: 34, y: 72, text: 'Devant toi, il y a la forme de toutes les portes qu’on a fermées sur quelqu’un.' },
  ],

  rings: [[39, 236], [33, 226], [45, 217], [34, 208], { x: 40, y: 199, to: [34, 199], time: 2.4 }],
  winds: [{ x: 11, y: 122, w: 9, h: 38, lift: 180 }, { x: 54, y: 106, w: 9, h: 20, lift: 175, gust: [2.4, 1.6] }],
  gas: [{ x: 8, y: 146, w: 60, h: 14, every: 6, phase: 2 }],
  refuges: [[18, 160, 4, 4], [34, 160, 5, 3], [48, 160, 8, 2]],
  crumbles: [], thorns: [[30, 126, 10]], water: [],

  relics: [
    { id: 'm-retour', type: 'souvenir', x: 14, y: 69.6 },
    { id: 'vie-23', type: 'coffre', gain: 'vie', x: 62, y: 216 },
    { id: 'echo-22', type: 'coffre', gain: 'echo', x: 39, y: 168 },
    { id: 'vie-24', type: 'coffre', gain: 'vie', x: 63, y: 160 },
  ],
  barriers: [
    { id: 'clochette-remontee', type: 'sonnette', x: 24, y: 160, w: 2, h: 14, bell: { x: 64, y: 149 } },
  ],
  bosses: [{ id: 'grand-silence', x: 30, y: 58, arena: [9, 31, 58, 27], gates: [] }],
  people: [
    { who: 'galibot', x: 50, y: 246, talk: 'remontee' },
    { who: 'mere', x: 44, y: 246, talk: 'remontee' },
    { who: 'enfant', x: 36, y: 246, talk: 'remontee' },
  ],
  cast: ['marcheurs', 'aube'],
  chorus: ['colere', 'gardien', 'nourrice', 'porion', 'horloger', 'silence'],
  foes: [
    ['escarbille', 36, 220], ['escarbille', 44, 206], ['fouisseur', 56, 216], ['squale', 26, 184], ['squale', 40, 180], ['squale', 52, 178],
    ['meche', 60, 160], ['estoupee', 40, 160], ['meche', 30, 160], ['martelet', 35, 126], ['gargouille', 58, 112], ['index', 60, 104], ['index', 44, 104], ['chute', 32, 92], ['huissier', 38, 72],
  ],
  hints: [],
  props: [
    ['cage-puits', 39, 246], ['ratelier', 14, 246], ['souliers', 28, 245], ['etai-1', 56, 246], ['banc-mine', 23, 245], ['rails', 66, 246],
    ['etai-2', 58, 192], ['benne-versee', 20, 192], ['etai-1', 12, 160], ['charbon-0', 28, 160], ['etai-2', 60, 160], ['tuyau', 40, 149],
    ['charpente', 44, 126], ['main-tendue', 58, 104], ['main-ouverte', 16, 104], ['porte-seule', 33, 104],
    ['mur-ferme', 38, 72], ['souliers', 23, 72], ['lampe-fondateur', 30, 72],
    ['chevalement-mort', 14, 22], ['souliers', 30, 22], ['porte-ouverte', 50, 22],
  ],
  scatter: { floor: { 'rubble-0': 1, 'rubble-1': 1, 'charbon-0': 0.8 }, gap: [7, 13] },

  envers: { foes: [['index', 50, 170], ['chute', 24, 160]], props: [['main-tendue', 44, 170], ['main-ouverte', 22, 170]] },
};
