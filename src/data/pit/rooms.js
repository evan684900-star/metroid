// Les étages du Puits. Chacun est taillé dans la pierre d'une région, avec sa forme à lui :
// on tombe par le plafond, on se bat, et le sol cède (la trappe). `folk` : qui y habite ;
// `from` : à partir de quel étage on y passe ; `hatch` : la trappe, sa première tuile et son sol.
import { ROOMS } from '../rooms/index.js';

const W = 58, H = 34, FLOOR = 26, DEEP = 2;
const RUINS = ROOMS.seuil;

/** Les planches vont de trois à six tuiles : une grande passerelle en met plusieurs bout à bout. */
const planks = (op) => {
  const [kind, x, y, w] = op, count = kind === 'plat' ? Math.ceil(w / 6) : 1;
  if (count < 2) return [op];
  return Array.from({ length: count }, (_, i) => { const from = Math.round(w * i / count); return [kind, x + from, y, Math.round(w * (i + 1) / count) - from]; });
};

/** Un étage : `carve` ce qu'on creuse ; le trou d'arrivée et la trappe s'ajoutent tout seuls. */
function floor(id, { region, title, subtitle, folk, from = 1, hole = 27, top = 8, hatch = [27, FLOOR], terrain, walls, props = [], scatter, ...rest }) {
  const { theme, scenery, music, steps, zone, air } = ROOMS[region] ?? RUINS, [hx, hy] = hatch;
  return {
    id: `puits-${id}`, ivy: region, zone, title, subtitle, scenery, music, steps, air, theme, folk, from,
    width: W, height: H, spawn: { x: hole + 2, y: 3 }, hatch: { x: hx, y: hy },
    terrain: [...terrain.flatMap(planks), ['carve', hole, 0, 4, top + 2], ['carve', hx, hy, 4, H - hy]],
    walls: [...walls, { x: hole, y: 0, w: 4, h: top }, { x: hx, y: hy, w: 4, h: H - hy }],
    barriers: [{ id: `trappe-${id}`, type: 'trappe', x: hx, y: hy + DEEP, w: 4, h: DEEP }],
    lanterns: [], inscriptions: [], relics: [], foes: [], hints: [], exits: [], props, scatter: scatter ?? ROOMS[region]?.scatter ?? RUINS.scatter,
    ...rest,
  };
}

export const FLOORS = [
  // La nef : large, trois paliers, rien pour se cacher.
  floor('ruines', {
    region: 'seuil', title: 'La Margelle', subtitle: 'On lâche une pierre. On n’entend jamais le fond.', folk: ['rampant', 'errant'],
    terrain: [['carve', 4, 8, 50, 18], ['fill', 4, 8, 6, 3], ['fill', 48, 8, 6, 3], ['plat', 9, 21, 7], ['plat', 42, 21, 7], ['plat', 24, 17, 10]],
    walls: [{ x: 4, y: 8, w: 50, h: 18, windows: [[10, 13, 4, 9], [44, 13, 4, 9]] }],
    props: [['statue-1', 19, 26], ['statue-1', 39, 26, { flip: true }]],
  }),
  // La combe : des talus de racines de chaque côté, un creux au milieu.
  floor('foret', {
    region: 'foret', title: 'Les Racines d’en dessous', subtitle: 'Elles descendent plus bas que l’arbre ne monte.', folk: ['phalene', 'rampant', 'brame', 'errant'],
    terrain: [['cave', 4, 5, 50, 21], ['fill', 4, 22, 10, 4], ['fill', 44, 22, 10, 4], ['plat', 17, 19, 6], ['plat', 35, 19, 6], ['plat', 25, 15, 8]], top: 9,
    walls: [{ x: 4, y: 5, w: 50, h: 21, cave: 0.45 }],
  }),
  // La galerie : deux niveaux de planches, un wagon de vide entre eux.
  floor('mines', {
    region: 'mines', title: 'La Galerie de trop', subtitle: 'Elle n’est sur aucun plan. Les étais, si.', folk: ['fouisseur', 'rampant', 'errant', 'veilleur'], hatch: [12, FLOOR],
    terrain: [['carve', 4, 9, 50, 17], ['fill', 4, 18, 12, 2], ['fill', 42, 18, 12, 2], ['plat', 16, 18, 4], ['plat', 38, 18, 4], ['plat', 24, 22, 10], ['plat', 26, 14, 6]],
    walls: [{ x: 4, y: 9, w: 50, h: 17, cave: 0.25 }],
  }),
  // Deux piliers qu'on contourne par en haut.
  floor('nef', {
    region: 'cathedrale', title: 'La Crypte sans noms', subtitle: 'Les plaques sont là. Personne n’a su quoi y mettre.', folk: ['choriste', 'chevalier', 'errant', 'veilleur'], from: 3,
    terrain: [['carve', 4, 8, 50, 18], ['fill', 15, 21, 4, 5], ['fill', 39, 21, 4, 5], ['plat', 24, 21, 10], ['plat', 8, 17, 6], ['plat', 44, 17, 6], ['plat', 20, 16, 5], ['plat', 33, 16, 5]],
    walls: [{ x: 4, y: 8, w: 50, h: 18, windows: [[9, 11, 4, 11], [22, 11, 4, 9], [32, 11, 4, 9], [45, 11, 4, 11]] }],
    props: [['candelabre', 22, 26], ['candelabre', 36, 26]],
  }),
  // L'îlot : le milieu est haut, et les bords sont noyés.
  floor('lac', {
    region: 'lac', title: 'La Vasque', subtitle: 'L’eau d’en haut finit toujours par descendre ici.', folk: ['errant', 'phalene', 'noye', 'rampant'], from: 2,
    terrain: [['cave', 4, 6, 50, 20], ['fill', 20, 23, 18, 3], ['carve', 27, 23, 4, 3], ['plat', 8, 20, 7], ['plat', 43, 20, 7], ['plat', 23, 18, 5], ['plat', 31, 18, 5], ['plat', 13, 15, 5], ['plat', 40, 15, 5]], hatch: [27, 23], top: 10,
    walls: [{ x: 4, y: 6, w: 50, h: 20, cave: 0.4 }], water: [{ x: 4, y: 25, w: 16, h: 1, deep: false }, { x: 38, y: 25, w: 16, h: 1, deep: false }],
  }),
  // La salle du trône, sans le trône : une estrade et deux balcons.
  floor('royaume', {
    region: 'royaume', title: 'L’Antichambre', subtitle: 'On y attendait d’être reçu. On attend.', folk: ['duelliste', 'chevalier', 'errant', 'veilleur'], from: 5, hatch: [9, FLOOR],
    terrain: [['carve', 4, 7, 50, 19], ['fill', 18, 24, 22, 2], ['fill', 22, 22, 14, 2], ['plat', 4, 19, 8], ['plat', 46, 19, 8], ['plat', 14, 15, 7], ['plat', 37, 15, 7]],
    walls: [{ x: 4, y: 7, w: 50, h: 19, windows: [[7, 9, 4, 8], [25, 11, 8, 10], [47, 9, 4, 8]] }],
    props: [['candelabre', 24, 22], ['candelabre', 34, 22]],
  }),
  // Des passerelles de laiton : la moitié du combat se passe en l'air.
  floor('rouage', {
    region: 'rouage', title: 'L’Étage des secondes', subtitle: 'Celles qu’on perd. Elles vont bien quelque part.', folk: ['remontoir', 'mouche', 'chevalier'], from: 4,
    terrain: [['carve', 8, 5, 42, 21], ['plat', 8, 21, 7], ['plat', 43, 21, 7], ['plat', 19, 22, 6], ['plat', 33, 22, 6], ['plat', 25, 18, 8], ['plat', 12, 17, 6], ['plat', 40, 17, 6], ['plat', 19, 13, 5], ['plat', 34, 13, 5]], top: 6,
    walls: [{ x: 8, y: 5, w: 42, h: 21 }],
  }),
  // Une ruelle : des toits bas, et un trottoir coupé en deux.
  floor('ville', {
    region: 'ville', title: 'La Rue d’en dessous', subtitle: 'Mêmes maisons, mêmes portes. Personne n’a repeint.', folk: ['ombre', 'matou', 'reverbere'], from: 4, hatch: [44, FLOOR],
    terrain: [['carve', 4, 8, 50, 18], ['fill', 10, 20, 8, 6], ['fill', 22, 23, 12, 3], ['plat', 18, 20, 5], ['plat', 36, 20, 6], ['plat', 26, 16, 7], ['plat', 45, 16, 6]],
    walls: [{ x: 4, y: 8, w: 50, h: 18 }],
    props: [['rubble-1', 38, 26]],
  }),
  // La scène, ses coulisses, et les cintres au-dessus.
  floor('theatre', {
    region: 'theatre', title: 'Le Troisième Dessous', subtitle: 'C’est là qu’on range les morts, entre deux représentations.', folk: ['pantin', 'masque', 'chevalier'], from: 6,
    terrain: [['carve', 4, 7, 50, 19], ['fill', 13, 24, 12, 2], ['fill', 33, 24, 12, 2], ['plat', 6, 20, 5], ['plat', 47, 20, 5], ['plat', 20, 19, 18], ['plat', 12, 15, 6], ['plat', 40, 15, 6]],
    walls: [{ x: 4, y: 7, w: 50, h: 19 }],
  }),
  // Étroit, haut, muré : on s'y bat à bout portant.
  floor('mure', {
    region: 'mure', title: 'Le Conduit muré', subtitle: 'Quelqu’un a remonté les briques jusqu’en haut. De l’intérieur.', folk: ['meche', 'estoupee', 'etancon'], from: 7,
    terrain: [['carve', 14, 5, 30, 21], ['plat', 14, 22, 6], ['plat', 38, 22, 6], ['plat', 24, 19, 10], ['plat', 14, 16, 6], ['plat', 38, 16, 6], ['plat', 23, 12, 4], ['plat', 32, 12, 4]], top: 6,
    walls: [{ x: 14, y: 5, w: 30, h: 21, cave: 0 }],
  }),
  // Le silo : une fosse d'épines, et des planches au-dessus.
  floor('fosse', {
    region: 'fosse', title: 'Le Silo', subtitle: 'Tout ce qu’on a remonté est retombé ici.', folk: ['escarbille', 'fouisseur', 'cribleur', 'meche'], from: 6, hatch: [46, FLOOR],
    terrain: [['carve', 4, 8, 50, 18], ['carve', 21, 26, 16, 3], ['plat', 22, 23, 5], ['plat', 31, 23, 5], ['plat', 8, 20, 7], ['plat', 43, 20, 7], ['plat', 18, 18, 6], ['plat', 34, 18, 6], ['plat', 25, 14, 8]],
    walls: [{ x: 4, y: 8, w: 50, h: 21, cave: 0.1 }], thorns: [[21, 29, 16]],
  }),
];

/** Après chaque gardien : une lanterne, et quelqu'un qui vend des mitaines tout au fond d'un puits. */
export const HALT = {
  ...floor('halte', {
    region: 'corons', title: 'La Halte', subtitle: 'Une lanterne, un banc. Quelqu’un a tricoté en t’attendant.', folk: [], hole: 9, hatch: [44, FLOOR],
    terrain: [['carve', 6, 15, 46, 11], ['carve', 6, 8, 10, 8]], walls: [{ x: 6, y: 15, w: 46, h: 11 }, { x: 6, y: 8, w: 10, h: 7 }],
  }),
  lanterns: [{ id: 'halte', x: 20, y: FLOOR, verse: 'Plus bas, il y a encore plus bas.' }], people: [{ who: 'mitaine', talk: 'reliquaire', x: 33, y: FLOOR }],
};

/** Toutes les salles qu'on ne trouve pas sur la carte. */
export const PIT_ROOMS = Object.fromEntries([...FLOORS, HALT].map((r) => [r.id, r]));
/** Une salle, où qu'elle soit. */
export const roomOf = (id) => ROOMS[id] ?? PIT_ROOMS[id];
