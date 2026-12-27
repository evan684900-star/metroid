// Tout ce que le jeu raconte sans combattre : arrivées, souvenirs, objets, éclats,
// et la quête en cours. L'histoire se découvre dans le désordre : chaque texte
// doit tenir debout tout seul, et mentir un peu par omission.
import { save } from '../core/save.js';
import { act, letters, listed } from './acts.js';
import * as treize from './treize/story.js';
import * as saga from './saga/story.js';

/** Première arrivée dans une région : [ce que la caméra regarde, en tuiles depuis Eon], puis les mots. */
export const WELCOME = {
  reliquaire: { look: [26, -4], lines: ['Personne n’attendait derrière la porte.', 'Mais la voix, elle, n’est pas partie loin.'] },
  foret: { look: [24, 6], lines: ['Une forêt, si loin du soleil.', 'Elle a poussé sur ce qu’on lui a confié.'] },
  mines: { look: [-20, 2], lines: ['En bas, quelque chose tape encore.', 'Trois coups. Une pause. Trois coups.'] },
  cathedrale: { look: [28, -8], lines: ['Même tes pas ont honte de faire du bruit.'] },
  lac: { look: [30, -4], lines: ['Une eau sans une ride.', 'Elle ne reflète ni les ruines, ni toi.'] },
  royaume: { look: [26, 0], lines: ['Les bougies sont neuves. La table est mise.', 'Tu connais le chemin. Tu aurais préféré que non.'] },
  coeur: { look: [0, 10], lines: ['Ce n’est pas de la pierre.', 'Et ce n’est pas le vent, qui respire.'] },
  ...treize.WELCOME,
  ...saga.WELCOME,
};

/** Les quatre éclats du cadran, un par gardien vaincu. */
export const SHARDS = {
  gardien: { name: 'Éclat du Gardien', text: 'Au dos, trois cents noms. Il les avait gravés pour ne pas s’accorder de repos.' },
  reine: { name: 'Éclat de la Reine', text: 'Encore tiède. Elle le portait contre elle, à la place du cœur.' },
  devoreur: { name: 'Éclat du Dévoreur', text: 'Des traces de dents, toutes petites. Des dents de lait.' },
  silence: { name: 'Éclat du Silence', text: 'Il n’a jamais demandé ce que c’était. On lui avait dit de le garder.' },
};
export const SHARD_ORDER = ['gardien', 'reine', 'devoreur', 'silence'];

/** Souvenirs : ce que le royaume n'a pas réussi à oublier. */
export const MEMORIES = {
  'm-horloger': { title: 'L’horloger', lines: ['Un homme règle la grande horloge. Un enfant lui tend les outils.', '« Un roi n’a pas besoin de parler fort, Eon. Il a besoin d’être à l’heure. »'] },
  'm-voiles': { title: 'Les voiles', lines: ['On couvre les miroirs. Une femme demande pourquoi.', '« Parce que l’autre côté a commencé à bouger les lèvres. »'] },
  'm-serment': { title: 'Le serment', lines: ['Quatre silhouettes à genoux devant un trône.', 'Le roi casse le cadran en quatre. Aucun des quatre ne regarde ses mains.'] },
  'm-cloche': { title: 'La dernière cloche', lines: ['Elle sonne une fois. Dans la rue, tout le monde s’arrête.', 'Très loin en dessous, une autre cloche répond. Il n’y a pas d’autre cloche.'] },
  'm-dernier-mot': { title: 'Le dernier mot', lines: ['Une vieille dame colle sa bouche contre l’écorce.', 'Elle ne dit pas un secret. Elle dit : « Bonne nuit. » C’est tout ce qui lui manquait.'] },
  'm-bal': { title: 'Le bal', lines: ['On danse sans orchestre, en comptant sur les doigts.', 'La reine danse avec une place vide. Elle rit quand même.'] },
  'm-table': { title: 'Deux assiettes', lines: ['Deux assiettes, deux verres, une chaise tirée.', '« Il viendra quand il aura fini », dit-elle. Le pain a cent ans.'] },
  'm-corde': { title: 'La corde', lines: ['Un géant tient la corde du treuil. En bas, on crie son prénom.', 'Il a un couteau. Il a un ordre. Il a trois cents frères.'] },
  'm-coups': { title: 'Trois coups', lines: ['Dans le noir, quelqu’un frappe trois coups. Quelqu’un répond trois coups.', 'Au septième jour, un seul coup. Puis des applaudissements, très doux, avec les pieds.'] },
  'm-office': { title: 'Le dernier office', lines: ['Mille personnes debout. L’orgue est ouvert, et personne ne joue.', 'Un enfant tousse. Toute la nef pleure de soulagement.'] },
  'm-ordre': { title: 'L’ordre', lines: ['Le chevalier tient un papier. Il le lit une fois. Il le mange.', '« Ainsi, dit-il, personne d’autre ne l’aura signé. »'] },
  'm-berceuse': { title: 'La berceuse', lines: ['Chaque soir, la ville entière chante vers le bas, pour que le bas dorme.', 'Un soir, le bas connaît la chanson. Il la reprend. Il chante mieux.'] },
  'm-barque': { title: 'La barque', lines: ['Le passeur aide une famille à monter. Il refuse la pièce.', '« Vous me paierez au retour », dit-il. Il sourit. Il a déjà compris.'] },
  'm-prenoms': { title: 'Les prénoms', lines: ['Un garçon minuscule récite des prénoms sous l’eau. Il en oublie un. Il recommence.', 'Il a recommencé quarante mille fois.'] },
  'm-portrait': { title: 'Le portrait retourné', lines: ['Le peintre ajoute une écharpe rouge. Le modèle ne pose pas : il attend.', '« De quoi avez-vous peur, Majesté ? » Il pose la main sur sa gorge.'] },
  'm-silence': { title: 'Le Grand Silence', lines: ['Le roi monte sur le balcon. Toute la ville retient son souffle.', 'Il ouvre la bouche. Il en sort quelque chose de vivant, qui tombe, qui tombe, et qui n’a pas fini de tomber.'] },
  'm-orchestre': { title: 'L’orchestre', lines: ['Trente musiciens posent leurs instruments en même temps.', 'Le plus jeune garde son archet dans sa manche. Tout le monde fait semblant de ne pas voir.'] },
  'm-voix': { title: 'La voix', lines: ['Quelque chose de petit tombe dans le noir, et le noir se penche dessus.', 'Il ne l’a pas mangée. Il lui a demandé son nom. Elle a dit : « Eon. »'] },
  ...treize.MEMORIES,
  ...saga.MEMORIES,
};

/** Les objets que le Scribe cherche. */
export const OBJECTS = {
  peigne: { name: 'Peigne de la reine', text: 'Trois dents cassées. Des cheveux verts, encore vivants.' },
  liste: { name: 'Listes des mineurs', text: 'Trois cents noms cochés. À la descente seulement.' },
  langue: { name: 'Langue de bronze', text: 'Le battant de la dernière cloche. Il est chaud, comme si on venait de s’en servir.' },
  masque: { name: 'Masque de cérémonie', text: 'À l’intérieur, à hauteur de bouche, quelqu’un a écrit « pardon ».' },
  diapason: { name: 'Diapason d’enfant', text: 'Il vibre tout seul quand on descend.' },
  couronne: { name: 'Couronne sans roi', text: 'Elle est à ta taille. Personne ne fera de commentaire.' },
  ...treize.OBJECTS,
  ...saga.OBJECTS,
};

/** La note qui manquait. */
export const CHARMS = { note: { name: 'La dernière note', text: 'Le plus petit des choristes l’avait gardée pour la fin. Personne ne lui a dit que c’était la fin.', icon: 'relique-note' } };

const has = (id) => save.data.items.includes(id), can = (id) => save.data.abilities.includes(id), beaten = (id) => save.data.bosses.includes(id);
export const shards = () => SHARD_ORDER.filter(beaten);

/** Quête principale : la première étape inachevée est l'objectif du moment. */
export const QUEST = [
  { text: 'Trouver de quoi trancher les ronces.', done: () => save.data.weapons.length > 0 },
  { text: 'Rallumer les trois flammes du Seuil.', count: () => [['nef', 'galerie', 'lac'].filter((l) => save.data.lanterns.includes(l)).length, 3], done: () => !!save.data.flags.greatDoorOpen },
  { text: 'Franchir la Grande Porte, là où elle regarde.', done: () => save.data.zones.length > 1 || save.data.room !== 'seuil' },
  { get text() { return save.data.mix ? 'Trouver l’Onde spectrale. Le cristal du Reliquaire n’obéit qu’à elle, et elle peut être n’importe où.' : 'Trouver une voix. Le cristal du Reliquaire n’obéit qu’à ça.'; }, done: () => can('onde') },
  { get text() { return save.data.mix ? 'Trouver le Dash abyssal. Sans lui, les voiles d’ombre restent des murs.' : 'Descendre dans la crypte du Reliquaire.'; }, done: () => can('dash') },
  { text: 'Retrouver les quatre éclats du cadran, chez ceux qui les gardent.', count: () => [shards().length, 4], done: () => shards().length === 4 },
  { text: 'Voir ce qui n’est plus, au fond du grand puits. Le trône est derrière.', done: () => can('vision') && !!save.data.flags.throneSeen },
  { text: 'Rendre son cadran au trône.', done: () => !!save.data.flags.throneSunk },
  { text: 'Descendre jusqu’à la voix.', done: () => beaten('coeur') },
  { text: 'Il n’y a plus rien à faire. Il reste tout à regarder.', done: () => false, last: true },
];

/** Seconde quête principale, une fois que la treizième heure a sonné. */
const seen = (zone) => save.data.zones.includes(zone);
export const HOUR = [
  { text: 'Quelque chose a sonné une fois de trop. Trouver une des portes peintes qui se sont ouvertes.', done: () => ['vents', 'rouage', 'ville', 'theatre'].some(seen) },
  { text: 'Retrouver les quatre lettres, chez ceux qui les cachent.', count: () => [letters().length, 4], done: () => letters().length === 4 },
  { text: 'Retourner au Seuil, contre le mur où tu t’es réveillé.', done: () => seen('chambre') },
  { text: 'Traverser la chambre. Quelqu’un t’y attend, et tu connais son visage.', done: () => beaten('hier') },
  { text: 'Regarder ce qui reste sur le lit.', done: () => has('aube') },
  { text: 'Quelqu’un, là-haut, sonne une cloche. Au bout de la chambre, derrière le lit, un mur sonne creux. Frapper trois fois.', done: () => !!save.data.flags.fosse },
];

/** La troisième, une fois que le mur creux a cédé. */
export const ABOVE = [
  { text: 'Trouver de quoi monter. Il n’y a plus de marches.', done: () => can('filin') },
  { text: 'Quelqu’un tient la grille de la cage, tout en haut du puits.', done: () => beaten('porion') },
  { text: 'Traverser la mer noire. Une colline fume.', done: () => beaten('terril') },
  { text: 'Dans les corons, trois messieurs ne se sont pas levés de table.', done: () => beaten('compagnie') },
  { text: 'Suivre la cloche. En mesure.', done: () => beaten('colere') },
  { text: 'Aube a promis d’attendre. Elle sait faire.', done: () => !!save.data.flags.mure },
];

/** La dernière. Tant qu'une lampe manque, on cherche. */
export const WHOLE = [
  { text: 'Au fond de la Fosse 13, derrière un mur de briques, quelqu’un frappe tous les soirs.', done: () => save.data.zones.includes('mure') },
  { text: 'Traverser le quartier muré. Écouter l’oiseau.', done: () => beaten('grisou') },
  { text: 'Marcher sous le royaume, là où il a mal.', done: () => beaten('mains') },
  { text: 'Remonter. Avec tout le monde.', done: () => beaten('grand-silence') },
  { text: 'Treize lampes manquent au râtelier d’Aube. Tant qu’il en manque une, on cherche.', count: () => [saga.LAMP_IDS.filter((id) => save.data.items.includes(id)).length, 13], done: () => saga.LAMP_IDS.every((id) => save.data.items.includes(id)) },
  { text: 'Accrocher les lampes. Compter. Recompter.', done: () => !!save.data.flags.quatorze },
  { text: 'Quatorze. Il ne manque plus personne.', done: () => false, last: true },
];
export const objective = () => [QUEST, HOUR, ABOVE, WHOLE][act() - 1].find((q) => !q.done()) ?? WHOLE[0];
export const { LAMPS, LAMP_IDS, TOKENS, TOKEN_IDS } = saga;

/** Où chaque gardien se cache, pour le journal : une piste, pas une adresse. */
export const TRAILS = {
  gardien: 'Quelqu’un frappe encore, tout au fond des Mines Oubliées.',
  reine: 'Dans la Forêt des Murmures, une table est mise pour deux.',
  devoreur: 'Le Lac des Âmes a un estomac.',
  silence: 'Au sommet de la Cathédrale Noire, un chevalier attend un ordre.',
};
export const TRAIL_NAMES = { gardien: 'Le Gardien Sans Visage', reine: 'La Reine des Murmures', devoreur: 'Le Dévoreur d’Échos', silence: 'Le Chevalier du Silence' };

export const { KEEPERS, KEEPER_ORDER } = treize;
export { has, can, beaten, listed };
