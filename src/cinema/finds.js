// Ce qu'on dit d'une trouvaille, quelle qu'elle soit : { weapon | power | gain | talisman | object | charm | wear | purse }.
import { WEAPONS } from '../data/weapons.js';
import { POWERS } from '../data/powers.js';
import { TALISMANS } from '../data/talismans.js';
import { WARDROBE } from '../data/wardrobe.js';
import { OBJECTS, CHARMS } from '../data/story.js';
import { save } from '../core/save.js';

const SOLD = { vie: ['Éclat de vie', 'Quelqu’un l’avait mis de côté pour toi.', 'Ta vie maximale augmente.'], echo: ['Éclat d’Echo', 'Il chante encore un peu.', 'Ton Echo maximal augmente.'] };

/** Les gestes de chaque pouvoir. */
const GESTURES = {
  onde: [['onde', 'Lancer l’onde'], ['interact…', 'Changer l’Echo en vie, même en combat']],
  gerbe: [['up+onde', 'Lancer l’onde vers le ciel']],
  glas: [['down+onde', 'En l’air : tomber comme une cloche']],
  faille: [['down+griffe', 'Laisser une déchirure'], ['down+griffe', 'Y revenir, d’un trait']],
  ricochet: [['interact…', 'Viser, en l’air'], ['up', 'Choisir où partir, et lâcher']],
  dash: [['run!', 'Filer droit devant, au sol ou en l’air']],
  saut: [['jump', 'Encore une fois, en l’air']],
  griffe: [['griffe', 'Déchirer']],
  vision: [['vision', 'Se souvenir']],
  essor: [['jump…', 'Garder le saut appuyé, en tombant']],
  suspens: [['suspens', 'Retenir le temps']],
  double: [['double', 'Commencer la scène'], ['double', 'La couper, et la rejouer à deux']],
  filin: [['interact', 'Près d’un anneau : s’accrocher'], ['jump', 'Se lâcher, dans l’élan']],
  plongee: [['run!', 'Contre le schiste : plonger dedans']],
  autrefois: [['bascule', 'Changer d’époque']],
  canari: [['canari', 'L’envoyer devant'], ['canari', 'Le rappeler']],
  envers: [['bascule', 'Mettre le monde à l’envers']],
};

const outfit = ([slot, id]) => ({ ...WARDROBE[slot].items[id], one: WARDROBE[slot].one });

/** L'image à montrer dans le monde. */
export function pictureOf({ weapon, power, gain, talisman, object, charm, wear, purse }) {
  if (talisman) return `talisman-${talisman}`;
  if (weapon) return WEAPONS[weapon].icon;
  if (power) return POWERS[power].icon;
  if (charm) return CHARMS[charm].icon;
  if (wear) return 'paquet';
  if (purse) return 'baluchon';
  return object ? `objet-${object}` : `eclat-${gain}`;
}

/** La carte : { icon, title, text, keys?, wear? }. */
export function cardOf(found) {
  const { weapon, power, gain, talisman, object, charm, wear, purse, double } = found;
  if (weapon) return { icon: weapon, title: WEAPONS[weapon].name, text: WEAPONS[weapon].text, keys: [['swap', 'Changer d’arme'], ...(save.data.weapons.length > 1 ? [['swap', 'En plein enchaînement : elle arrive déjà lancée']] : [])] };
  if (power) return { icon: power, title: POWERS[power].name, text: POWERS[power].text, keys: GESTURES[power] };
  if (talisman) return { icon: talisman, title: TALISMANS[talisman].name, text: `${TALISMANS[talisman].text} ${TALISMANS[talisman].does}.`, keys: [['bag', 'Le coudre dans ton manteau']] };
  if (wear) { const { name, text, one } = outfit(wear); return { wear, title: name, text: `${one}. ${text}` }; }
  if (purse) return { icon: 'grelot', title: `${purse} grelots`, text: double ? `C’était aussi : ${double}. Tu l’avais déjà, alors le royaume rembourse.` : 'Quelqu’un les avait comptés deux fois. Ils y sont tous.' };
  if (gain) return { icon: `eclat-${gain}`, title: SOLD[gain][0], text: `${SOLD[gain][1]} ${SOLD[gain][2]}` };
  const { name, text, icon } = charm ? CHARMS[charm] : OBJECTS[object];
  return { icon: icon ?? `objet-${object}`, title: name, text };
}

/** La même chose en une ligne, pour ce qui se ramasse en courant. */
export function lineOf({ gain, talisman, wear, purse, double, ...found }) {
  if (gain) return `${SOLD[gain][0]}. ${SOLD[gain][2]}`;
  if (talisman) return `${TALISMANS[talisman].name}. ${TALISMANS[talisman].does}.`;
  if (wear) { const { name, one } = outfit(wear); return `${one} pour ta garde-robe : ${name}.`; }
  if (purse) return double ? `${double}, encore. Contre ${purse} grelots.` : `${purse} grelots, dans un baluchon.`;
  return `${cardOf(found).title}.`;
}
