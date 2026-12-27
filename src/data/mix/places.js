// Les cachettes du Grand Mélange : tout ce qui, dans le monde, peut donner autre chose que prévu.
import { ROOMS } from '../rooms/index.js';

/** Les pouvoirs qui ouvrent un chemin : eux seuls comptent pour savoir ce qu'on peut atteindre. */
export const KEYS = ['onde', 'dash', 'saut', 'griffe', 'vision', 'essor', 'suspens', 'braise', 'double', 'filin', 'plongee', 'autrefois', 'canari', 'envers', 'glas', 'ricochet'];

/** Ce qu'un trésor peut contenir. */
export const HOLDS = ['weapon', 'power', 'gain', 'talisman', 'object'];
/** Ce qu'on trouve à cet endroit change-t-il ? L'histoire, elle, ne bouge pas : lettres, dessin, registre et dernière note restent chez eux. */
export const loose = (r) => HOLDS.some((k) => k !== 'object' && r[k]) || (r.type === 'coffre' && !!r.object);
/** Ceux-là gardent ce qu'ils racontent, et cachent en plus une surprise. */
const SURPRISES = ['souvenir', 'bocal', 'jeton'];

const everywhere = Object.values(ROOMS).flatMap((room) => [...(room.relics ?? []), ...(room.envers?.relics ?? [])].map((relic) => ({ relic, room })));

/** `bonus` : ce qu'il contenait déjà reste, la surprise s'y ajoute. */
export const PLACES = everywhere.filter(({ relic: r }) => loose(r) || SURPRISES.includes(r.type)).map(({ relic, room }) => ({ id: relic.id, room, relic, bonus: SURPRISES.includes(relic.type) }));
/** La pierre du Seuil : une arme, toujours, sinon les ronces gardent Eon pour elles. */
export const STONE = 'epee';
