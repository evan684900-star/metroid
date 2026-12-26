// Ceux qui tiennent encore : un par région, au plus. Un champion prend la place d'un ennemi
// ordinaire (`post` : la même ligne que dans la salle) et la lui rend une fois tombé.
//
// `trick` : ce qu'il ajoute à ses coups (systems/Champions.js) ; `every` : un coup sur combien ;
// `hue` : sa lumière ; `dye` : sa couleur ; `gift` : [rayon, pièce] de la garde-robe, à lui seul.
import { HUE } from './hues.js';

export const CHAMPIONS = {
  personne: {
    room: 'reliquaire', post: ['chevalier', 137, 19], name: 'Sire Personne', epithet: 'Celui qui a oublié pour qui il monte la garde',
    trick: 'croissant', every: 1, hp: 330, purse: 150, hue: HUE.or, dye: 0xffd9a0, gift: ['reflet', 'croissant'],
    trail: 'Au Reliquaire, près de la cloche, une armure monte la garde devant rien. Sa lame part sans lui.',
    cry: 'Qui va là ? Qui va là ? Qui…', farewell: 'Il s’est assis. Il a demandé la relève. Elle est arrivée.',
  },
  bois: {
    room: 'foret', post: ['brame', 178, 58], name: 'Vieux-Bois', epithet: 'Plus âgé que la forêt qui lui pousse dessus',
    trick: 'racines', every: 1, hp: 330, purse: 170, hue: HUE.spores, dye: 0xb8f0a8, gift: ['sillage', 'mousses'],
    trail: 'Au fond des racines, une bête charge. Là où elle passe, ça repousse.',
    cry: 'Le sol tout entier se met à bramer.', farewell: 'Il s’est couché. Au printemps, ça fera un joli buisson.',
  },
  etai: {
    room: 'mines', post: ['veilleur', 103, 26], name: 'Le Dernier Étai', epithet: 'Il tient le plafond depuis cent ans, et il en a assez',
    trick: 'eboulis', every: 1, hp: 420, purse: 210, hue: HUE.braise, dye: 0xffb890, gift: ['reflet', 'filon'],
    trail: 'Aux Mines, une statue retient la voûte. À chaque coup, elle en lâche un bout.',
    cry: 'Il lève les yeux. Le plafond aussi.', farewell: 'Il a lâché. Rien n’est tombé. Il en est resté bouche bée.',
  },
  attente: {
    room: 'lac', post: ['noye', 158, 80], name: 'Celle qui attend', epithet: 'Il avait dit : je reviens avant la marée',
    trick: 'maree', every: 1, hp: 330, purse: 190, hue: HUE.lune, dye: 0xa8c8ff, gift: ['manteau', 'maree'],
    trail: 'Sous le Lac, quelqu’un attend une barque. Quand elle tend les bras, l’eau vient avec.',
    cry: 'La marée monte. Il n’y a pas de marée, ici.', farewell: 'Une barque est passée. Elle a dit que c’était la bonne.',
  },
  basse: {
    room: 'cathedrale', post: ['choriste', 60, 76], name: 'La Voix de basse', epithet: 'Il a tenu sa note quand tous les autres se sont tus',
    trick: 'canon', every: 1, hp: 330, purse: 210, hue: HUE.faille, dye: 0xd8b8ff, gift: ['sillage', 'portee'],
    trail: 'À la Cathédrale, un choriste chante en canon avec quelqu’un qui n’est plus là. L’autre voix part de derrière toi.',
    cry: 'Deuxième couplet.', farewell: 'Il a repris son souffle. Le premier depuis cent ans.',
  },
  maitre: {
    room: 'royaume', post: ['duelliste', 140, 52], name: 'Le Maître d’armes', epithet: 'Il donne la leçon une fois. Son ombre la répète',
    trick: 'redite', every: 1, hp: 430, purse: 290, hue: HUE.menace, dye: 0xffa8a0, gift: ['manteau', 'escrime'],
    trail: 'Au Royaume, un escrimeur frappe deux fois : une fois avec sa lame, une fois avec le souvenir du coup.',
    cry: 'Encore. Et cette fois, les pieds.', farewell: 'Il a salué, talons joints. Il a dit : « Convenable. »',
  },
  un: {
    room: 'rouage', post: ['remontoir', 170, 50], name: 'Numéro Un', epithet: 'Le premier jouet de la série. Le seul qu’on n’a pas osé vendre',
    trick: 'rouages', every: 1, hp: 420, purse: 330, late: true, hue: HUE.or, dye: 0xffe0a0, gift: ['sillage', 'rouages'],
    trail: 'Au Grand Rouage, un soldat de fer-blanc perd ses pièces en se battant. Il s’en sert.',
    cry: 'Quelque chose, dans sa poitrine, tourne beaucoup trop vite.', farewell: 'Il s’est arrêté au garde-à-vous. La clé est tombée toute seule.',
  },
  role: {
    room: 'theatre', post: ['chevalier', 168, 80], name: 'Le Premier Rôle', epithet: 'Il meurt au troisième acte. Tous les soirs. Magnifiquement',
    trick: 'rappel', every: 1, hp: 330, purse: 360, late: true, hue: HUE.rose, dye: 0xffb8c8, gift: ['reflet', 'rampe'],
    trail: 'Dans les dessous du Théâtre, un comédien répète sa mort. N’applaudis pas trop tôt.',
    cry: 'Bis ! Bis ! Bis !', farewell: 'Rideau. Un vrai, cette fois. Il a salué du mauvais côté.',
  },
  saisie: {
    room: 'corons', post: ['huissier', 114, 52], name: 'Maître Saisie', epithet: 'Il a fait l’inventaire de tout, y compris de vous',
    trick: 'cachets', every: 1, hp: 560, purse: 420, late: 3, hue: HUE.menace, dye: 0xf0b0b0, gift: ['manteau', 'huissier'],
    trail: 'Aux Corons, un huissier tamponne ce qui bouge. Les cachets tombent de haut.',
    cry: 'Article treize. Vous, là-dessous.', farewell: 'Il a cherché un papier pour ça. Il n’y en avait pas. Il a rangé son stylo.',
  },
};
export const CHAMPION_IDS = Object.keys(CHAMPIONS);
export const fallen = (id) => `champion-${id}`, met = (id) => `croise-${id}`;
/** Le champion qui tient ce poste, s'il est encore debout. */
export const holder = (room, [kind, x, y], flags) => (room.upside ? undefined : CHAMPION_IDS.find((id) => { const { room: where, post } = CHAMPIONS[id]; return where === room.id && post[0] === kind && post[1] === x && post[2] === y && !flags[fallen(id)]; }));
