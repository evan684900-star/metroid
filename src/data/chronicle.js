// Ce que l'on sait de l'histoire, dit simplement. Les dialogues ont le droit de tourner autour du
// pot ; ici, non. Une page s'écrit quand Eon a vécu la chose, jamais avant, et ne dit rien de ce
// qui reste à découvrir. Trois lecteurs : la page Histoire du carnet, « Jusqu'ici… » au retour
// du joueur, et la scène qui suit chaque gardien.
import { save } from '../core/save.js';
import { act } from './acts.js';
import { shards, objective, has, beaten, LAMP_IDS } from './story.js';

const flag = (id) => () => !!save.data.flags[id], boss = (id) => () => beaten(id), told = (...ids) => () => ids.some((id) => save.data.talks.includes(id));
const letters = (n) => () => ['lettre-a', 'lettre-u', 'lettre-b', 'lettre-e'].filter(has).length >= n;
const lamps = () => LAMP_IDS.every(has);
const always = () => true;

export const ACTS = { 1: 'Le Grand Silence', 2: 'La treizième heure', 3: 'Là-haut', 4: 'La chanson entière' };

/** Les pages, dans l'ordre de l'histoire. `text` : la page ; `brief` : la même en une phrase, pour qui revient. */
export const CHAPTERS = [
  { id: 'reveil', act: 1, title: 'Le réveil', when: always,
    text: ['Il y a cent ans, sept cités chantaient ensemble sous la terre. Un soir, quelque chose a chanté avec elles, tout au fond de l’abîme. Et tout le royaume s’est tu d’un coup.', 'On appelle ça le Grand Silence. Toi, tu t’es réveillé contre un mur, sans mémoire et sans voix. Tout en bas, quelqu’un connaît ton nom.'],
    brief: 'Quelqu’un, tout en bas, connaît ton nom.' },
  { id: 'gardien', act: 1, title: 'La corde coupée', when: boss('gardien'),
    text: ['Le soir du Silence, trois cents mineurs étaient encore au fond. Le roi a donné l’ordre de couper leur corde. Le Gardien l’a coupée.', 'Depuis, il frappe trois coups contre la roche, au cas où quelqu’un répondrait.'],
    brief: 'Le Gardien avait coupé la corde de trois cents mineurs, sur ordre du roi.' },
  { id: 'reine', act: 1, title: 'La place vide', when: boss('reine'),
    text: ['La Reine avait mis la table pour le roi, ce soir-là. Il n’est jamais venu. Elle l’attend depuis cent ans, le couvert mis.', 'Autour d’elle, une forêt a poussé : les gens venaient confier leurs derniers mots aux arbres, avant de ne plus avoir le droit de parler.'],
    brief: 'La Reine attendait encore le roi, à table, cent ans après le Silence.' },
  { id: 'devoreur', act: 1, title: 'Quarante mille prénoms', when: boss('devoreur'),
    text: ['C’était un tout petit garçon. Le soir du Silence, il a avalé les prénoms de quarante mille personnes, pour que personne ne soit oublié.', 'Il y avait tellement de monde en lui qu’il a fini par perdre le sien. Tu le lui as rendu.'],
    brief: 'Le Dévoreur était un enfant qui gardait les prénoms de tout le royaume.' },
  { id: 'silence', act: 1, title: 'L’ordre', when: boss('silence'),
    text: ['Le Chevalier a fait taire le royaume, porte après porte, parce que le roi le lui avait ordonné. Il a mangé le papier pour être le seul coupable.', 'Il n’a jamais demandé pourquoi. Il le regrette depuis cent ans, sans pouvoir le dire : il avait juré de se taire.'],
    brief: 'Le Chevalier avait fait taire tout le royaume, sans jamais demander pourquoi.' },
  { id: 'cadran', act: 1, title: 'Quatre morceaux', when: () => shards().length === 4,
    text: ['Les quatre gardiens obéissaient au même homme : le roi. C’est lui qui a cassé le cadran en quatre et confié les morceaux, pour que plus personne ne puisse descendre.', 'Il avait peur de ce qui chantait en bas. Et ce qui chante en bas t’appelle, toi.'],
    brief: 'Le roi a cassé le cadran lui-même, pour que personne ne puisse redescendre.' },
  { id: 'coeur', act: 1, title: 'Le roi', when: boss('coeur'),
    text: ['Le roi, c’était toi. Tu as entendu l’abîme chanter, tu as eu peur, et tu as ordonné le Silence. Tu y as laissé ta voix, puis ta mémoire.', 'Pourtant ce n’était pas un monstre. Chaque soir, le royaume chantait une berceuse vers le bas. L’Abîme l’avait apprise, et il voulait chanter avec vous.'],
    brief: 'Le roi qui a ordonné le Silence, c’était toi.' },
  { id: 'treize', act: 2, title: 'Un coup de trop', when: flag('treize'),
    text: ['Le cadran réparé a sonné douze coups, puis un treizième. Le roi avait caché une heure entière derrière les autres, et tout le monde avait reçu l’ordre de l’oublier.', 'Des portes peintes se sont ouvertes partout. Quatre personnes ont gardé chacune une lettre d’un prénom.'],
    brief: 'Le roi avait caché une heure entière, et tout le monde devait l’oublier.' },
  { id: 'nourrice', act: 2, title: 'Le petit lit', when: boss('nourrice'),
    text: ['Il y avait un enfant au palais. La Nourrice s’en occupait. On lui a ordonné de l’oublier, et elle a obéi du mieux qu’elle a pu.', 'Mais chaque soir ses mains recomptent les lits, et il en manque toujours un.'],
    brief: 'Il y avait un enfant au palais, et la Nourrice a dû l’oublier.' },
  { id: 'horloger', act: 2, title: 'L’heure pliée', when: boss('horloger'),
    text: ['C’est l’Horloger qui a caché la treizième heure, à la demande du roi. Il a rangé dedans tout ce qui rappelait l’enfant.', 'C’était une petite fille. Elle était son apprentie : elle lui tenait la lampe pendant qu’il réglait ses ressorts.'],
    brief: 'L’Horloger a rangé dans l’heure cachée tout ce qui rappelait une petite fille.' },
  { id: 'allumeur', act: 2, title: 'Le quarantième réverbère', when: boss('allumeur'),
    text: ['Tous les soirs, l’Allumeur allumait quarante réverbères, la petite sur ses épaules. Elle soufflait le dernier, il le rallumait, et ils rentraient très tard.', 'Quand on lui a dit de tout éteindre, il en a « oublié » un. Exprès. Au cas où elle rentrerait.'],
    brief: 'L’Allumeur a laissé un réverbère allumé, au cas où la petite rentrerait.' },
  { id: 'maitre-fil', act: 2, title: 'La pièce en un acte', when: boss('maitre-fil'),
    text: ['La petite avait écrit une pièce : quelqu’un monte un escalier, et ne redescend pas saluer. Le roi est arrivé à la dernière réplique.', 'Maître Fil disait qu’on tirait ses ficelles, qu’on l’avait forcé à se taire. Il n’avait pas de ficelles.'],
    brief: 'La petite avait écrit une pièce où quelqu’un monte un escalier, et ne redescend pas.' },
  { id: 'prenom', act: 2, title: 'A, U, B, E', when: letters(4),
    text: ['Les quatre lettres font un prénom : Aube. Un prénom de matin, dans un royaume qui n’a jamais vu le soleil.', 'Le mur contre lequel tu t’es réveillé, au Seuil, n’est pas un mur. C’est la porte de sa chambre.'],
    brief: 'La petite fille s’appelait Aube, et tu t’es réveillé devant la porte de sa chambre.' },
  { id: 'hier', act: 2, title: 'Devant sa porte', when: boss('hier'),
    text: ['C’était toi, il y a cent ans : le roi, la nuit du Silence. Tu t’es assis contre cette porte, et tu n’en as plus bougé.', 'De l’autre côté, il y a la chambre de ta fille. Il ne reste qu’à regarder dedans.'],
    brief: 'Aube était ta fille, et tu as attendu cent ans contre la porte de sa chambre.' },
  { id: 'aube', act: 2, title: 'Le lit vide', when: () => has('aube'),
    text: ['Chaque soir, Aube descendait seule dire bonne nuit à l’Abîme. La nuit où il a chanté, tu as fait fermer tous les passages. Tu ne savais pas qu’elle était en bas. Tu as crié son prénom jusqu’à ne plus avoir de voix.', 'Mais elle n’y est pas restée. L’Abîme l’a portée tout en haut, plus haut que le royaume, pour qu’elle voie ce que voulait dire son prénom. Là-haut, quelqu’un sonne une cloche.'],
    brief: 'Tu avais fermé les portes sans savoir qu’Aube était derrière, et l’Abîme l’a portée tout en haut.' },
  { id: 'fosse', act: 3, title: 'Au-dessus', when: flag('fosse'),
    text: ['Au-dessus de Nétherion, il y a une mine : la Fosse 13. Il y a eu un accident, il y a très longtemps, et des gens n’en sont pas remontés.', 'Personne, dans ton royaume, ne savait qu’il y avait un « là-haut ».'],
    brief: 'Au-dessus du royaume, il y a une mine, et des gens n’en sont jamais remontés.' },
  { id: 'porion', act: 3, title: 'Le contrordre', when: boss('porion'),
    text: ['Le jour de l’accident, le Porion a reçu un ordre : que personne ne remonte avant qu’on le dise. Puis on a oublié de le dire.', 'Il a tenu la grille fermée cent ans. Il voulait bien faire.'],
    brief: 'Le Porion a tenu la grille fermée cent ans, parce qu’on avait oublié de lui dire d’ouvrir.' },
  { id: 'terril', act: 3, title: 'Ce qu’on a remonté d’abord', when: boss('terril'),
    text: ['On a remonté du charbon, puis des pierres, puis des collines entières. Les hommes, on avait dit : après.', 'Le Terril est fait de tout ce qui est passé avant eux. Il brûlait en dedans, et personne n’était monté voir.'],
    brief: 'On avait remonté des montagnes de charbon avant de remonter les hommes.' },
  { id: 'compagnie', act: 3, title: 'Closes', when: boss('compagnie'),
    text: ['Au bout de trois jours, trois messieurs ont signé un papier : il ne pouvait plus y avoir personne de vivant. On a arrêté de chercher, et on a muré.', 'En bas, il restait des vivants. Ils ont entendu poser les briques.'],
    brief: 'Trois messieurs ont fait murer la mine après trois jours, et il restait des vivants derrière.' },
  { id: 'colere', act: 3, title: 'La cloche', when: boss('colere'),
    text: ['C’était la colère d’Aube : cent ans à sonner tous les soirs pour un père qui avait fermé la porte. Tu n’as pas esquivé, et elle s’est arrêtée.', 'Aube est vieille, maintenant. Toi, tu n’avais pas pris un jour. Elle t’a reconnu tout de suite.'],
    brief: 'Tu as retrouvé Aube. Elle a plus de cent ans, et elle t’attendait.' },
  { id: 'mure', act: 4, title: 'Trois autres coups', when: flag('mure'),
    text: ['Chaque soir, quand Aube sonne ses trois coups, trois autres lui répondent, sous la terre. Ce n’était pas toi.', 'Il y a encore quelqu’un derrière le mur de briques de la Fosse 13. Aube t’a demandé d’aller le chercher.'],
    brief: 'Quelqu’un frappe encore derrière le mur de briques, et Aube t’a demandé d’aller le chercher.' },
  { id: 'grisou', act: 4, title: 'L’oiseau s’est tu', when: boss('grisou'),
    text: ['Voilà ce qui a soufflé la mine : un gaz qui ne se voit pas et ne se sent pas. L’oiseau, lui, s’était tu. On avait prévenu.', 'On n’a pas voulu arrêter le travail pour un oiseau.'],
    brief: 'Le gaz qui a soufflé la mine, un oiseau l’avait signalé. Personne n’a voulu écouter.' },
  { id: 'mains', act: 4, title: 'Ouvrir les doigts', when: boss('mains'),
    text: ['L’Abîme porte tout le royaume dans ses mains, depuis le début. Il serre, parce qu’il a peur qu’on le laisse seul.', 'Personne ne lui avait jamais montré comment on ouvre les doigts. Tu l’as fait.'],
    brief: 'L’Abîme porte le royaume dans ses mains, et il serrait parce qu’il avait peur d’être seul.' },
  { id: 'grand-silence', act: 4, title: 'La poignée', when: boss('grand-silence'),
    text: ['Le Grand Silence n’était pas un monstre. C’est une habitude : fermer une porte, et décider qu’il n’y a plus personne derrière.', 'Trois messieurs l’ont fait là-haut. Tu l’as refait en bas, cent fois, sans le savoir. Et la porte n’a jamais été fermée à clé.'],
    brief: 'Le Grand Silence, c’est décider qu’il n’y a plus personne derrière une porte.' },
  { id: 'lampes', act: 4, title: 'Treize', when: lamps,
    text: ['Ils étaient treize, derrière le mur. Ils ont marché dans le noir en se tenant par la manche, et ils ont chanté vers le haut, pour qu’on les trouve. Personne n’a répondu.', 'Alors ils ont bâti Nétherion là où ils étaient. Leurs enfants ont continué la chanson sans savoir à qui elle parlait, et ils l’ont tournée vers le bas.'],
    brief: 'Treize mineurs emmurés ont bâti Nétherion, et leur chanson était un appel au secours.' },
  { id: 'quatorze', act: 4, title: 'Quatorze', when: flag('quatorze'),
    text: ['Il y en avait un quatorzième, que personne n’avait compté. C’était l’Abîme. Lui aussi frappait tous les soirs. Lui aussi attendait qu’on ouvre.', 'On lui a ouvert. Il ne manque plus personne.'],
    brief: 'Le quatorzième, c’était l’Abîme, et on lui a ouvert.' },
];

/** Qui est qui. La dernière ligne vraie l'emporte : on se trompe d'abord, on comprend après. */
export const FACES = [
  { name: 'Eon', lines: [[always, 'Toi. Tu ne te souviens de rien, et tu n’as plus de voix. Les gens ont l’air de te reconnaître, et de ne pas oser le dire.'], [boss('coeur'), 'Toi. Le roi de Nétherion : celui qui a ordonné le Silence, et qui l’a oublié.'], [boss('hier'), 'Toi. Le roi de Nétherion, et le père d’Aube.']] },
  { name: 'Quelqu’un, une lampe à la main', lines: [[always, 'Avant ton réveil, une silhouette a parlé. Une lampe bleue, une corde à nœuds, un bout d’étoffe rouge. Elle a tout expliqué, sauf qui elle était.'], [flag('quatorze'), 'Une mèche blanche, et une aiguille de cadran en guise de bâton. Eon connaît son nom. Toi, pas encore.']] },
  { name: 'La voix d’en bas', lines: [[always, 'Quelque chose, au fond de l’abîme, a appris à chanter. Tout le royaume en a eu peur. Il connaît ton nom.'], [boss('coeur'), 'L’Abîme. Pas un monstre : quelqu’un de très grand, de très seul, qui avait appris votre berceuse.'], [boss('mains'), 'L’Abîme. Il porte tout le royaume dans ses mains depuis le premier jour.'], [flag('quatorze'), 'L’Abîme. Le quatorzième. Il a un prénom, maintenant.']] },
  { name: 'L’Enfant', lines: [[told('enfant-1', 'enfant-2', 'enfant-3', 'enfant-4', 'enfant-5', 'enfant-6'), 'Il pose des questions et disparaît. Il n’a pas d’ombre, pas de prénom, et il t’attendait.'], [boss('coeur'), 'Il vient du fond. Il compte ses doigts et frappe trois coups, comme quelqu’un le lui a appris.'], [() => has('aube'), 'C’est l’Abîme, à taille d’enfant. Il n’a connu qu’un seul humain, alors il lui ressemble : c’était Aube.']] },
  { name: 'Le roi', lines: [[() => shards().length > 0 && !beaten('coeur'), 'C’est lui qui a donné tous les ordres, le soir du Silence. Personne ne prononce son nom. On ne sait pas ce qu’il est devenu.']] },
  { name: 'Aube', lines: [[() => letters(1)() && !letters(4)(), 'Un enfant que tout le palais a reçu l’ordre d’oublier. On n’a pas encore son prénom.'], [letters(4), 'La petite fille du palais. Quatre personnes l’ont élevée, et chacune a gardé une lettre de son prénom.'], [boss('hier'), 'Ta fille. Sa chambre est derrière la porte où tu t’es réveillé.'], [() => has('aube'), 'Ta fille. Elle descendait chaque soir dire bonne nuit à l’Abîme. Il l’a portée là-haut.'], [boss('colere'), 'Ta fille. Elle a vécu toute une vie là-haut, et sonné tous les soirs. Elle est plus vieille que toi.']] },
  { name: 'Le Scribe', lines: [[told('scribe-1'), 'Il écrit l’histoire du royaume, au Reliquaire. C’est lui qui tient ces pages.']] },
  { name: 'Le Galibot et sa mère', lines: [[told('galibot-1', 'mere-1'), 'Il a quatorze ans, il est au fond de la mine et il attend la relève. Elle, dans la rue du haut, remet la soupe sur le feu.'], [told('galibot-4'), 'Il est rentré pour la soupe. Il avait un peu de retard.']] },
];

/** Les questions que l'on se pose. `from` : quand elle se pose ; `answers` : ce qu'on finit par savoir. */
export const QUESTIONS = [
  { ask: 'Qui t’appelle, tout au fond ?', from: always, answers: [[boss('coeur'), 'Ta propre voix. L’Abîme l’avait gardée pour toi.']] },
  { ask: 'Que s’est-il passé, le soir du Grand Silence ?', from: always, answers: [[boss('coeur'), 'L’Abîme a chanté. Le roi a eu peur, et il a fait taire tout le monde.'], [() => has('aube'), 'Le roi a eu peur, et il a fermé toutes les portes. Sa fille était derrière.']] },
  { ask: 'Qui tenait la lampe, avant ton réveil ?', from: always, answers: [[flag('quatorze'), 'Quelqu’un que tu as manqué de peu, plus d’une fois. Son histoire reste à raconter.']] },
  { ask: 'Qu’est devenu le roi ?', from: () => shards().length > 0, answers: [[boss('coeur'), 'Il a tout oublié, et il s’est réveillé au Seuil. C’est toi.']] },
  { ask: 'Une autre cloche répond, très haut. Qui la sonne ?', from: flag('treize'), answers: [[boss('colere'), 'Aube. Tous les soirs, depuis cent ans.']] },
  { ask: 'Qui est l’enfant que tout le monde a oublié ?', from: letters(1), answers: [[boss('hier'), 'Aube, ta fille.']] },
  { ask: 'D’où venaient les tout premiers habitants du royaume ?', from: flag('fosse'), answers: [[lamps, 'De la mine, là-haut. Treize personnes que l’on avait murées vivantes.']] },
  { ask: 'Qui frappe encore trois coups, sous la terre ?', from: flag('mure'), answers: [[flag('quatorze'), 'L’Abîme. Il voulait qu’on lui ouvre, à lui aussi.']] },
];

/** La dernière ligne dont la condition est remplie, ou `null`. */
const latest = (lines) => lines.findLast(([when]) => when())?.[1] ?? null;
export const pages = () => CHAPTERS.filter((c) => c.when());
export const faces = () => FACES.map(({ name, lines }) => ({ name, text: latest(lines) })).filter((f) => f.text);
export const questions = () => QUESTIONS.filter((q) => q.from()).map(({ ask, answers }) => ({ ask, answer: latest(answers) }));

/** Note dans la partie les pages qui viennent de s'écrire, et les renvoie. L'ordre où on les vit n'est pas celui du livre. */
export function write() {
  const { chronicle } = save.data, fresh = pages().filter((c) => !chronicle.includes(c.id));
  chronicle.push(...fresh.map((c) => c.id));
  return fresh;
}

const WHO = {
  1: () => (beaten('coeur') ? 'Tu es Eon, le roi qui avait ordonné le Grand Silence, et tu es descendu jusqu’au Cœur de l’Abîme.' : 'Tu es Eon. Tu t’es réveillé sans mémoire et sans voix, dans un royaume souterrain qui s’est tu il y a cent ans.'),
  2: () => (beaten('hier') ? 'Tu es Eon, roi de Nétherion, et tu viens de te rappeler que tu avais une fille.' : 'Tu es Eon, le roi qui avait ordonné le Grand Silence. Une treizième heure a sonné : tu avais caché quelque chose dedans.'),
  3: () => 'Tu es Eon, roi de Nétherion. Ta fille Aube est là-haut, au-dessus du royaume, et tu montes la chercher.',
  4: () => (save.data.flags.quatorze ? 'Tu es Eon, le père d’Aube. Tout le monde est remonté, et il ne manque plus personne.' : 'Tu es Eon, et tu as retrouvé ta fille Aube. Mais on n’a pas ramené tout le monde.'),
};
/** Trois phrases pour qui revient : qui l'on est, ce qu'on vient d'apprendre, ce qu'on allait faire. */
export function recap() {
  const { chronicle } = save.data, last = CHAPTERS.find((c) => c.id === chronicle.at(-1) && c.when()) ?? pages().at(-1);
  return { who: WHO[act()](), learnt: last.brief, next: objective().text };
}
