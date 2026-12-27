// Où en est l'histoire. Tant qu'un acte n'a pas commencé, rien de ce qu'il cache ne se
// compte ni ne se montre : ni dans le carnet, ni sur la carte, ni dans les pourcentages.
// Une chose porte `late` : `true` ou 2 pour la treizième heure, 3 pour Là-haut, 4 pour la fin.
import { save } from '../core/save.js';
import { LATE } from './rooms/index.js';

export const LETTERS = ['lettre-a', 'lettre-u', 'lettre-b', 'lettre-e'];

/** L'acte que désigne une marque `late`. */
export const rank = (mark) => (mark === true ? 2 : mark || 1);
/** L'acte en cours : 1, puis 2 quand la treizième heure sonne, 3 quand le mur creux cède, 4 quand Aube envoie Eon chercher les autres. */
export const act = (data = save.data) => (data.flags.mure ? 4 : data.flags.fosse ? 3 : data.flags.treize ? 2 : 1);
export const reached = (mark, data = save.data) => act(data) >= rank(mark);
/** La treizième heure a-t-elle sonné ? */
export const late = (data = save.data) => act(data) >= 2;
export const letters = (data = save.data) => LETTERS.filter((id) => data.items.includes(id));
/** Une liste, sans ce que l'histoire cache encore. Au Grand Mélange, tout peut arriver dès le début : rien n'est caché. */
export const known = (list, data = save.data) => (data.mix ? list : list.filter((x) => reached(x.late, data)));
/** Même chose pour des identifiants rangés dans une table. */
export const listed = (order, table, data = save.data) => (data.mix ? order : order.filter((id) => reached(table[id].late, data)));
/** L'acte d'où vient une salle, ou faux si elle a toujours été là. */
export const isLate = (room) => LATE[room.id] ?? false;
/** Nombre de pièces d'une salle : celles qu'un acte ajoute ne comptent qu'une fois l'acte commencé. */
export const pieces = (room, data = save.data) => (!reached(isLate(room), data) ? 0 : room.stages ? room.stages[Math.min(act(data), 4) - 1] : room.walls.length);
