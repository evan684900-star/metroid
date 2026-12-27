// À qui s'en prendre quand Eon tombe : un ennemi, un gardien, ou le royaume lui-même.
import { FOES } from './foes.js';
import { BOSSES } from './bosses.js';

const REALM = {
  eau: 'L’eau noire', 'épines': 'Des épines', balancier: 'Un balancier', presse: 'Une presse', vapeur: 'Un jet de vapeur', 'grisou-gaz': 'Une poche de grisou', hachoir: 'Un hachoir',
};
/** Le nom du coupable, tel qu'on le grave. */
export const culprit = (by) => REALM[by] ?? BOSSES[by]?.name ?? FOES[by]?.name ?? 'Le noir';
