// Où en est l'histoire. Tant que la treizième heure n'a pas sonné, rien de ce qu'elle
// cache ne se compte ni ne se montre : ni dans le carnet, ni dans les pourcentages.
import { save } from '../core/save.js';
import { LATE } from './rooms/index.js';

export const LETTERS = ['lettre-a', 'lettre-u', 'lettre-b', 'lettre-e'];

/** La treizième heure a-t-elle sonné ? */
export const late = (data = save.data) => !!data.flags.treize;
export const letters = (data = save.data) => LETTERS.filter((id) => data.items.includes(id));
/** Une liste, sans ce que la treizième heure cache encore. */
export const known = (list, data = save.data) => (late(data) ? list : list.filter((x) => !x.late));
/** Même chose pour des identifiants rangés dans une table. */
export const listed = (order, table, data = save.data) => (late(data) ? order : order.filter((id) => !table[id].late));
export const isLate = (room) => LATE.includes(room.id);
/** Nombre de pièces d'une salle : celles que la treizième heure ajoute ne comptent qu'ensuite. */
export const pieces = (room, data = save.data) => (late(data) ? room.walls.length : isLate(room) ? 0 : room.before ?? room.walls.length);
