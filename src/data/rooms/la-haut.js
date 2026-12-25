// Ce que les actes III et IV ajoutent aux salles d'avant.

/** Acte III : le mur creux, au bout de la Chambre. */
export const UPSTAIRS = {
  chambre: [{
    terrain: [['carve', 0, 38, 8, 8]], walls: [{ x: 0, y: 38, w: 8, h: 8 }],
    barriers: [{ id: 'mur-creux', type: 'creux', x: 6, y: 46, w: 2, h: 8 }],
    exits: [{ id: 'fosse', x: 0, y: 38, w: 1, h: 8, to: ['fosse', 'chambre'], stand: [4, 46], face: 1 }],
  }],
};

/** Acte IV : ce que les nouveaux pouvoirs ouvrent partout ailleurs. */
export const UNDERNEATH = {};
