// Ce que la treizième heure ajoute au royaume de l'acte I : cinq portes peintes, et
// seize petites voix rangées derrière les nouveaux pouvoirs. Les salles d'origine ne
// changent pas ; index.js leur recoud ces morceaux.
const pocket = (x, y, w, h) => ({ terrain: ['carve', x, y, w, h], wall: { x, y, w, h } });
/** Une cachette : la pièce, ce qui la ferme, et la voix qui attend dedans. */
const nook = (id, [x, y, w, h], barrier, [vx, vy], more = {}) => {
  const p = pocket(x, y, w, h);
  return { terrain: [p.terrain], walls: [p.wall], barriers: barrier ? [barrier] : [], relics: [{ id: `v-${id}`, type: 'bocal', x: vx, y: vy }], ...more };
};
/** Une porte peinte, et le couloir derrière. */
const door = (id, [x, y, w, h], bx, exit, more = {}) => {
  const p = pocket(x, y, w, h);
  return { terrain: [p.terrain], walls: [p.wall], barriers: [{ id: `heure-${id}`, type: 'heure', x: bx, y: y + h, w: 2, h, ...more }], exits: [exit] };
};

export const ADDITIONS = {
  seuil: [
    door('chambre', [0, 23, 3, 8], 1, { id: 'chambre', x: 0, y: 23, w: 1, h: 8, to: ['chambre', 'seuil'], stand: [5, 31], face: 1 }, { letters: true }),
    nook('seuil-1', [50, 37, 9, 5], { id: 'toile-seuil', type: 'toile', x: 50, y: 42, w: 2, h: 5 }, [56, 40.6]),
    nook('seuil-2', [67, 37, 9, 5], { id: 'hachoir-seuil', type: 'hachoir', x: 67, y: 42, w: 2, h: 5 }, [73, 40.6]),
  ],
  reliquaire: [
    door('ville', [195, 64, 7, 8], 195, { id: 'ville', x: 201, y: 64, w: 1, h: 8, to: ['ville', 'reliquaire'], stand: [192, 72], face: -1 }),
    nook('reliquaire-1', [24, 50, 11, 6], { id: 'grille-reliquaire', type: 'grille', x: 33, y: 56, w: 2, h: 6, needs: ['d-reliquaire'], hold: true, by: 'double' }, [27, 54.6], { plates: [{ id: 'd-reliquaire', x: 42.5, y: 74 }] }),
    nook('reliquaire-2', [170, 46, 9, 6], null, [176, 50.6], { terrain: [['carve', 166, 46, 4, 12], ['carve', 170, 46, 9, 6]], walls: [{ x: 166, y: 46, w: 13, h: 6 }, { x: 166, y: 52, w: 4, h: 6 }], winds: [{ x: 166, y: 47, w: 4, h: 27, lift: 160 }] }),
  ],
  foret: [
    door('vents', [191, 8, 5, 5], 192, { id: 'vents', x: 195, y: 8, w: 1, h: 5, to: ['vents', 'foret'], stand: [189.6, 13], face: -1 }),
    nook('foret-1', [10, 36, 14, 6], { id: 'toile-foret', type: 'toile', x: 22, y: 42, w: 2, h: 6 }, [13, 40.6]),
    nook('foret-2', [124, 60, 10, 5], { id: 'hachoir-foret', type: 'hachoir', x: 124, y: 65, w: 2, h: 5 }, [131, 63.6], { terrain: [['carve', 120, 58, 4, 7], ['plat', 120, 58, 4], ['carve', 124, 60, 10, 5]], walls: [{ x: 120, y: 58, w: 14, h: 7 }] }),
  ],
  mines: [
    nook('mines-1', [181, 66, 12, 6], { id: 'hachoir-mines', type: 'hachoir', x: 181, y: 72, w: 2, h: 6 }, [190, 70.6]),
    nook('mines-2', [60, 48, 8, 5], null, [65, 51.6], { terrain: [['carve', 56, 48, 4, 14], ['carve', 60, 48, 8, 5]], walls: [{ x: 56, y: 48, w: 12, h: 5 }, { x: 56, y: 53, w: 4, h: 7 }], winds: [{ x: 56, y: 49, w: 4, h: 23, lift: 160 }] }),
  ],
  cathedrale: [
    door('rouage', [165, 43, 5, 7], 166, { id: 'rouage', x: 169, y: 43, w: 1, h: 7, to: ['rouage', 'cathedrale'], stand: [163.4, 50], face: -1 }),
    { people: [{ who: 'chef', x: 121, y: 76, talk: 'cathedrale', late: true }] },
    nook('cathedrale-1', [36, 22, 10, 6], null, [39, 26.6], { terrain: [['carve', 46, 22, 4, 12], ['carve', 36, 22, 10, 6]], walls: [{ x: 36, y: 22, w: 14, h: 6 }, { x: 46, y: 28, w: 4, h: 6 }], winds: [{ x: 46, y: 23, w: 4, h: 53, lift: 170 }] }),
    nook('cathedrale-2', [52, 14, 12, 6], { id: 'grille-cathedrale', type: 'grille', x: 62, y: 20, w: 2, h: 6, needs: ['d-cathedrale'], hold: true, by: 'double' }, [55, 18.6], { plates: [{ id: 'd-cathedrale', x: 86, y: 20 }] }),
  ],
  lac: [
    nook('lac-1', [182, 74, 12, 6], { id: 'toile-lac', type: 'toile', x: 182, y: 80, w: 2, h: 6 }, [191, 78.6]),
    nook('lac-2', [176, 57, 14, 5], { id: 'grille-lac', type: 'grille', x: 176, y: 62, w: 2, h: 5, needs: ['d-lac'], hold: true, by: 'double' }, [187, 60.6], { plates: [{ id: 'd-lac', x: 167, y: 46 }] }),
  ],
  royaume: [
    door('theatre', [196, 44, 4, 8], 196, { id: 'theatre', x: 199, y: 44, w: 1, h: 8, to: ['theatre', 'royaume'], stand: [193.4, 52], face: -1 }),
    nook('royaume-1', [180, 20, 12, 6], { id: 'toile-royaume', type: 'toile', x: 180, y: 26, w: 2, h: 6 }, [189, 24.6]),
    nook('royaume-2', [176, 62, 12, 6], { id: 'hachoir-royaume', type: 'hachoir', x: 186, y: 68, w: 2, h: 6 }, [179, 66.6]),
  ],
  coeur: [
    nook('coeur-1', [6, 49, 12, 6], { id: 'grille-coeur', type: 'grille', x: 16, y: 55, w: 2, h: 6, needs: ['d-coeur'], hold: true, by: 'double' }, [9, 53.6], { plates: [{ id: 'd-coeur', x: 31, y: 44 }] }),
    nook('coeur-2', [122, 16, 7, 6], { id: 'hachoir-coeur', type: 'hachoir', x: 122, y: 22, w: 2, h: 6 }, [126.4, 20.6]),
  ],
};

/**
 * Recoud les ajouts d'une salle, acte après acte (`later` : ceux des actes III et IV). Tout s'ajoute
 * à la fin, pour ne pas décaler la carte déjà dessinée. `stages` : nombre de pièces à chaque acte.
 */
export function grow(room, ...later) {
  const layers = [ADDITIONS[room.id], ...later.map((l) => l[room.id])];
  if (!layers.some(Boolean)) return room;
  const grown = { ...room, stages: [room.walls.length] };
  for (const more of layers) {
    for (const part of more ?? []) for (const [key, list] of Object.entries(part)) {
      if (Array.isArray(list)) { grown[key] = [...(grown[key] ?? []), ...list]; continue; }
      grown[key] = { ...grown[key] };                      // `envers` : les mêmes listes, la tête en bas
      for (const [k, l] of Object.entries(list)) grown[key][k] = [...(grown[key][k] ?? []), ...l];
    }
    grown.stages.push(grown.walls.length);
  }
  return grown;
}
