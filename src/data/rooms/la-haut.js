// Ce que les actes III et IV ajoutent aux salles d'avant.

/** Acte III : le mur creux, au bout de la Chambre. */
export const UPSTAIRS = {
  chambre: [{
    terrain: [['carve', 0, 38, 8, 8]], walls: [{ x: 0, y: 38, w: 8, h: 8 }],
    barriers: [{ id: 'mur-creux', type: 'creux', x: 6, y: 46, w: 2, h: 8 }],
    exits: [{ id: 'fosse', x: 0, y: 38, w: 1, h: 8, to: ['fosse', 'chambre'], stand: [4, 46], face: 1 }],
  }],
};

const chamber = (x, y, w, h) => [['carve', x, y, w, h], { x, y, w, h, cave: 0.1 }];
const lamp = (n, x, y) => ({ id: `lampe-${n}`, type: 'lampe', x, y });
/** Sous le sol : un bouchon de schiste, et la pièce dessous. */
const pit = (n, x, y, { deep = 5, h = 5 } = {}) => {
  const [room, wall] = chamber(x, y + deep, 9, h);
  return { terrain: [room, ['slag', x + 5, y, 3, deep]], walls: [wall], relics: [lamp(n, x + 2, y + deep + h)] };
};
/** Derrière une sonnette ; sa clochette est au bout d'une cheminée où seul un oiseau passe. */
const belfry = (n, id, x, y, door, flue, ceiling, tall = 7) => {
  const [room, wall] = chamber(x, y - 5, 9, 5);
  return {
    terrain: [room, ['carve', flue, ceiling - tall, 1, tall]], walls: [wall, { x: flue, y: ceiling - tall, w: 1, h: tall }], relics: [lamp(n, door > x ? x + 2 : x + 7, y)],
    barriers: [{ id: `clochette-${id}`, type: 'sonnette', x: door, y, w: 2, h: 5, bell: { x: flue + 0.5, y: ceiling - tall + 1.5 } }],
  };
};
/** Au plafond : un puits qui monte, et la pièce au fond, la tête en bas. `height` : celle de la salle. */
const attic = (n, x, y, height) => {
  const [room, wall] = chamber(x + 4, y - 5, 8, 4);
  return { terrain: [['carve', x, y - 5, 4, 5], room], walls: [{ x, y: y - 5, w: 4, h: 5 }, wall], envers: { relics: [lamp(n, x + 10, height - y + 5)] } };
};

/** Acte IV : ce que les nouveaux pouvoirs ouvrent partout ailleurs, et les treize lampes. */
export const UNDERNEATH = {
  // Le quartier qu'on a muré, trois jours après.
  fosse: [{
    terrain: [['carve', 0, 148, 14, 10]], walls: [{ x: 0, y: 148, w: 14, h: 10 }],
    barriers: [{ id: 'mur-quartier', type: 'scelle', x: 14, y: 158, w: 2, h: 10 }],
    exits: [{ id: 'mure', x: 0, y: 148, w: 1, h: 10, to: ['mure', 'fosse'], stand: [4, 158], face: 1 }],
  }],
  chambre: [belfry(1, 'chambre', 137, 46, 144, 148, 14, 4)],
  theatre: [pit(2, 158, 80)],
  ville: [belfry(3, 'ville', 126, 26, 126, 122, 10)],
  mines: [pit(4, 70, 44)],
  vents: [belfry(5, 'vents', 9, 52, 16, 21, 36)],
  lac: [pit(6, 59, 45, { deep: 14 })],
  rouage: [attic(7, 150, 14, 92)],
  cathedrale: [attic(8, 80, 34, 80)],
  coeur: [belfry(9, 'coeur', 9, 68, 16, 21, 36, 4)],
  royaume: [attic(10, 46, 16, 74)],
  foret: [pit(11, 22, 58, { deep: 3, h: 4 })],
  reliquaire: [pit(12, 5, 40)],
  seuil: [attic(13, 55, 14, 48)],
};
