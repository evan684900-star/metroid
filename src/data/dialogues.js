// Les rencontres. Eon ne parle jamais : il n'a plus de voix, et tout le monde
// finit par le remarquer. Il répond par gestes (data/replies.js). Une ligne peut contenir
// {nom}, le prénom du joueur : sans prénom, elle ne se dit pas. Chaque réplique a une condition ; une fois dites, les
// scènes ne reviennent pas, et `again` prend le relais.
import { save } from '../core/save.js';
import { OBJECTS, shards, has, can, beaten } from './story.js';
import { TALKS as LATE_TALKS, READINGS as LATE_READINGS } from './treize/talks.js';
import { route } from './route.js';
import { MAIL } from './treize/mail.js';
import { REPLIES } from './replies.js';
import { TALKS as SAGA_TALKS, PEOPLE as SAGA_PEOPLE } from './saga/talks.js';

export const PEOPLE = {
  scribe: { name: 'Le Scribe', say: 'Parler' },
  enfant: { name: 'L’Enfant', say: 'Écouter' },
  passeur: { name: 'Le Passeur', say: 'Parler' },
  mitaine: { name: 'Dame Mitaine', say: 'Faire affaire' },
  facteur: { name: 'Le Facteur', say: 'Signer' },
  lampiste: { name: 'Le Lampiste', say: 'Parler bas' },
  souffleur: { name: 'Le Souffleur', say: 'Tendre l’oreille' },
  chef: { name: 'Le Maître de chœur', say: 'Parler' },
  ...SAGA_PEOPLE,
};

const TALKS = {
  // ------------------------------------------------------------------ Le Scribe
  'scribe-reliquaire': [
    { id: 'scribe-1', lines: ['Ah. Un visiteur. Ne dites rien, surtout. C’est encore interdit, je crois.', 'Je suis le Scribe. J’écris tout ce que les gens ne disent pas. En ce moment, je suis débordé.', 'Vous avez une encoche, là, au-dessus de la tête. Ça me rappelle quelque chose. Je vais le noter avant que ça me revienne.'] },
    { id: 'scribe-2', when: () => can('dash'), lines: ['Quatre personnes ont emporté un morceau du même objet. Une vers la forêt, une vers la mine, une au lac, une là-haut.', 'Le roi leur a demandé de ne jamais se revoir. Drôle d’idée, quand on les avait choisis parce qu’ils s’aimaient bien.', 'Et si vous trouvez des affaires qui traînent, montrez-les-moi. Les objets parlent mieux que les gens, et ils n’interrompent pas.'] },
    { id: 'scribe-3', when: () => shards().length === 4, lines: ['Vous les avez tous. Je n’ose pas demander comment ils vont.', 'Il y a un mur, au fond de ce puits, qui n’a jamais été bâti. Si vous vous en souvenez assez fort, il s’excusera.'] },
    { id: 'scribe-9', when: () => beaten('coeur'), lines: ['J’ai fini mon livre. Il me manquait la dernière page, et vous étiez dessus.', 'Je l’ai laissée blanche. Je crois que c’est la première fois que je me tais exprès.', 'Le petit m’a soufflé quelque chose pour la couverture. Je l’ai mis au crayon, tout en bas : « Avec {nom}. »'] },
    { again: ['Hm ? J’écris. « Le visiteur est revenu. Il a l’air fatigué. » Continuez, c’est très bien.'] },
  ],
  'scribe-foret': [
    { id: 'scribe-f1', lines: ['J’essaie de recopier ce que disent les arbres. Ils parlent tous en même temps, c’est très mal élevé.', 'Celui-ci répète « il viendra quand il aura fini ». Depuis cent ans. Quelqu’un devrait le lui dire.'] },
    { id: 'scribe-f2', when: () => beaten('reine'), lines: ['La forêt s’est tue tout à l’heure. D’un coup.', 'La reine n’était pas prisonnière, vous savez. Elle avait la clé. Elle attendait qu’on vienne la chercher, voilà tout.'] },
    { again: ['Chut. Le grand chêne est en train de se contredire.'] },
  ],
  'scribe-mines': [
    { id: 'scribe-m1', lines: ['Trois cents assiettes. Je les ai comptées deux fois. On ne met pas le couvert pour des gens qu’on compte abandonner.', 'Celui qui a fermé la mine a redescendu les plats lui-même, chaque soir, pendant un mois. Et puis il a demandé qu’on lui prenne son visage.'] },
    { id: 'scribe-m3', lines: ['À l’entrée du puits, il y a un vieux râtelier à lampes. Plus vieux que la mine. Treize crochets, tous vides.', 'Le registre dit que tout est en ordre. J’ai relu le registre : la ligne du dessus a été grattée, très proprement.'] },
    { id: 'scribe-m2', when: () => beaten('gardien'), lines: ['Les coups se sont arrêtés.', 'J’ai écrit : « Relève terminée. » C’est un peu court. Mais il n’aimait pas les longues phrases.'] },
    { again: ['Deux cent quatre-vingt-dix-huit, deux cent quatre-vingt-dix-neuf… Bon. Je recommence.'] },
  ],
  'scribe-cathedrale': [
    { id: 'scribe-c1', lines: ['Je n’aime pas cet endroit. Mon crayon fait trop de bruit.', 'Là-haut, il y a un homme qui obéit. Je ne connais rien de plus dangereux, et j’ai rencontré des dragons. Enfin, un. Il était enrhumé.'] },
    { id: 'scribe-c2', when: () => beaten('silence'), lines: ['Vous avez entendu ? Moi non plus. Mais ce n’est pas le même silence qu’avant.', 'Celui-ci, on pourrait le remplir.'] },
    { again: ['Vous voulez bien marcher moins fort ? Non ? Ça ne fait rien. En fait, continuez.'] },
  ],
  'scribe-royaume': [
    { id: 'scribe-r1', lines: ['Vous voilà. Je me doutais bien. J’avais juste espéré me tromper, par politesse.', 'Le dernier portrait est retourné. Je l’ai regardé, évidemment. C’est mon métier.', 'Je ne vous dirai pas qui c’est. Je dirai seulement que l’écharpe est très ressemblante.'] },
    { again: ['Majesté. Pardon. Visiteur. J’ai la langue qui fourche. Elle manque d’exercice.'] },
  ],
  // ------------------------------------------------------------------ L'Enfant
  'enfant-seuil': [
    { id: 'enfant-1', when: () => save.data.trials.cycle > 0 && !!save.data.name, lines: ['{nom} ! Tu es réveillé. Encore.', 'Je l’ai gardé, ton prénom. Je l’avais mis dans ma main gauche. Regarde : j’ai toujours cinq doigts.', 'Tu connais le chemin, maintenant. Lui aussi, il te connaît. Il a eu le temps de réfléchir.'] },
    { id: 'enfant-1', lines: ['Tu es réveillé ! J’ai soufflé sur tes paupières, j’ai fait « bouh ». Ça a mis longtemps.', 'Moi, je n’ai pas de prénom. Toi tu en as un. C’est lourd ? Ça se range où ?'] },
    { again: ['Va voir la porte. Elle fait semblant de dormir.', '{nom}. {nom}. … Rien. Je m’entraîne.'] },
  ],
  'enfant-reliquaire': [
    { id: 'enfant-2', lines: ['Tu as deux mains. Moi aussi, regarde. J’ai mis cinq doigts. C’est bien cinq ?', 'J’ai demandé à une dame dans une tombe, mais il n’y avait personne dedans.', 'Et j’ai dit « {nom} » dans l’escalier. C’est redescendu tout seul, marche par marche.'] },
    { again: ['Un, deux, trois, quatre, cinq. Oui. Je crois que c’est bon.'] },
  ],
  'enfant-foret': [
    { id: 'enfant-3', lines: ['Les arbres répètent. Moi aussi, je sais répéter. « Eon. Réveille-toi. » Tu vois ? Je le fais bien.', 'Je leur ai appris « {nom} », aussi. Celui-là, ils le gardent pour quand il n’y a personne.', 'La reine, elle dit toujours la même phrase. J’ai essayé de lui en apprendre une autre. Elle a pleuré. C’est normal, l’eau ?'] },
    { again: ['« Eon. Réveille-toi. » Je m’entraîne.'] },
  ],
  'enfant-mines': [
    { id: 'enfant-4', lines: ['Avant, on descendait jouer avec moi. On tapait trois coups, je tapais trois coups. C’était mon jeu préféré.', 'Et puis un jour ils ont tapé un seul coup. Je n’ai pas compris la règle. Tu la connais, toi ?'] },
    { again: ['Toc, toc, toc. Tu réponds jamais, toi.'] },
  ],
  'enfant-cathedrale': [
    { id: 'enfant-5', lines: ['Tout le monde chantait ici. Vers le bas. C’était pour moi, je crois.', 'Alors j’ai chanté aussi. Pour dire merci. Ils ont arrêté tout de suite. J’ai chanté faux ?'] },
    { again: ['J’ai chanté tout doucement, pourtant.'] },
  ],
  'enfant-coeur': [
    { id: 'enfant-6', lines: ['Tu es venu. Je t’avais dit que ce n’était pas loin.', 'J’ai gardé ta voix. Je ne l’ai pas abîmée. Je m’en suis servie un peu, pour t’appeler, parce que tu ne serais pas venu pour la mienne.', 'Et « {nom} », je l’ai toujours. Il est un peu usé. Je l’ai beaucoup dit.', 'En bas, je suis plus grande. Et je ne sais pas toujours m’arrêter. Il faudra me tenir, d’accord ?'] },
    { again: ['Vas-y. Je suis déjà là.'] },
  ],
  // ------------------------------------------------------------------ Dame Mitaine
  'mitaine-reliquaire': [
    { id: 'mitaine-1', lines: ['Entrez, entrez. Essuyez-vous les pieds. Pas là-dessus, c’est de la soie.', 'Dame Mitaine. Retouches, doublures, chapeaux. Je n’ai mangé aucun article. Presque aucun.', 'Je prends les grelots. Depuis que plus rien ne doit sonner, les gens s’en débarrassent. Les monstres en ont plein les poches, allez savoir pourquoi.'] },
    { id: 'mitaine-2', when: () => shards().length >= 1, lines: ['On m’a livré une caisse ce matin. Personne pour la porter, remarquez. Elle était juste là.', 'Vous avez fait tomber quelqu’un de grand, non ? La poussière a changé de côté. Ça m’ouvre des routes.'] },
    { id: 'mitaine-3', when: () => shards().length >= 2, lines: ['J’habillais la cour, avant. Le roi détestait les essayages. Il restait droit comme un i et il s’excusait auprès des épingles.', 'Vous savez ce qui se vend le mieux, depuis cent ans ? Les chapeaux. Les gens pleurent, mais ils veulent un chapeau.'] },
    { id: 'mitaine-4', when: () => shards().length >= 3, lines: ['Cette écharpe. Approchez. Un rang à l’endroit, un rang à l’envers, et là, un rang sauté.', 'Je connais ce rang sauté. Quelqu’un me faisait rire. Je ne me rappelais plus qu’on m’avait fait rire.', 'Elle vous va mieux qu’à l’époque. Vous avez maigri. Je n’ai rien dit.'] },
    { id: 'mitaine-5', when: () => shards().length === 4, lines: ['Il me reste une caisse, tout au fond. Du drap d’or. Je ne l’ouvre pas souvent, il se souvient de trop de choses.', 'Vous descendez, n’est-ce pas. Tout en bas. Couvrez-vous bien. Ce n’est pas un conseil de marchande.'] },
    { id: 'mitaine-6', when: () => beaten('coeur'), lines: ['C’est vous qui avez fait ce bruit ? Ou ce silence. Je n’étais pas sûre.', 'Peu importe. Il fait meilleur. Je vais enfin pouvoir vendre des manteaux légers.'] },
    { again: ['Regardez, touchez, payez. Dans cet ordre.'] },
  ],
  // ------------------------------------------------------------------ Le Passeur
  'passeur-seuil': [
    { id: 'passeur-1', lines: ['Un client. Asseyez-vous. Non, restez debout, le banc a pourri vers la soixantième année.', 'Je relie les eaux de Nétherion. Toutes communiquent. Elles n’en parlent pas, c’est tout.', 'Le tarif ? Vous me paierez au retour. J’ai toujours dit ça. Un jour, ça marchera.'] },
    { again: ['Alors, on va où ? Je connais tous les endroits où personne ne va.'] },
  ],
  'passeur-lac': [
    { id: 'passeur-2', lines: ['C’est ici que je suis né. Enfin, dans la barque. Ma mère ne voulait pas perdre un client.', 'Ne tombez pas à l’eau. Elle ne noie pas, elle garde. J’ai un frère là-dessous. On se fait signe.'] },
    { id: 'passeur-4', when: () => beaten('devoreur'), lines: ['L’eau a bougé ce matin. Toute seule. Une vague grande comme ça.', 'J’ai failli chavirer. J’étais tellement content que je m’en fichais.'] },
    { again: ['On embarque ?'] },
  ],
  'passeur-royaume': [
    { id: 'passeur-3', lines: ['Je vous avais dit que toutes les eaux communiquent. Celle-ci descend de vos douves.', 'Je dis « vos ». Je pourrais dire « les ». Je suis vieux, je m’embrouille. Montez.'] },
    { again: ['Attention à la marche. Il n’y en a pas.'] },
  ],
};

for (const added of [LATE_TALKS, SAGA_TALKS]) for (const [key, scenes] of Object.entries(added)) TALKS[key] = [...(TALKS[key] ?? []), ...scenes];

/** Toutes les répliques qui se retiennent. */
export const DIALOGUE_IDS = new Set(Object.values(TALKS).flat().map((s) => s.id).filter(Boolean));

/** Ce que Dame Mitaine marmonne en tenant sa boutique. */
export const BARKS = {
  hello: ['Touchez, touchez. Mais avec les yeux.', 'Tout est propre. Tout est presque entier.', 'Vous avez les pieds froids. Je le vois à votre façon de regarder les chapeaux.', 'Prenez votre temps. J’ai mangé avant de venir.', 'Les grelots, c’est lourd. Laissez-m’en un peu, je vous rends service.'],
  poor: ['Avec ça, je peux vous vendre un bouton. Je n’ai plus de boutons.', 'Il en manque. Comptez encore, on ne sait jamais.', 'Revenez avec des poches qui sonnent.', 'Je fais crédit aux morts. Vous n’êtes pas loin, mais non.'],
  sold: ['Excellent choix. J’ai failli le manger.', 'Il vous attendait. Il n’a rien dit, mais je le connais.', 'Je ne reprends pas les articles mordus. Surtout si c’est moi.'],
  parure: ['Tournez-vous. Encore. Oui. Oh, oui.', 'Ça vous change. En mieux, je veux dire.', 'Si quelqu’un demande, c’est du Mitaine.', 'Vous étiez déjà en retard, autant l’être bien habillé.'],
  arme: ['Pas dans la boutique, s’il vous plaît.', 'Tenez-la par l’autre bout. Voilà.'],
  fil: ['Du fil solide. J’en ai recousu des rois.', 'Un point de plus. Vous finirez par être plus doublure que manteau.'],
  pierre: ['Écoutez. Vous entendez ? Moi non plus. C’est qu’elle est prête.', 'Ne passez pas le doigt. Vous avez passé le doigt.'],
};

/** Le Scribe lit les objets qu'on lui montre. */
const READINGS = {
  peigne: ['Le peigne de la reine. Il le lui avait offert le jour où il a appris à faire rire quelqu’un.', 'Elle l’a perdu exprès, je crois. Pour avoir une raison de l’envoyer chercher.'],
  liste: ['Les listes. Cochées à la descente. La colonne « remontée » est propre, regardez, on n’a même pas osé écrire « néant ».', 'Celui qui tenait le crayon était le frère du troisième nom.'],
  langue: ['La langue de la douzième cloche. On l’a arrachée la nuit. Il a fallu quatre hommes, et trois se sont bouché les oreilles.', 'Le quatrième était sourd. On lui a donné une médaille.'],
  masque: ['Un masque d’obéissance. On le portait pour ne pas être tenté d’ouvrir la bouche.', '« Pardon », c’est l’écriture du chevalier. Il faisait des fautes, d’habitude. Pas là.'],
  diapason: ['Le diapason du petit. On lui a dit : « Avale tout, tu seras le plus grand des choristes. »', 'Il a six ans. Il a eu six ans pendant très longtemps.'],
  couronne: ['Ah. Celle-là, je préfère que vous la gardiez.', 'Le roi l’a posée sur la table le matin du Silence. Il a dit : « Je reviens. » Il n’a pas menti, notez bien.'],
  ...LATE_READINGS,
};

/** Les objets que le Scribe sait lire : les lettres et le dessin, il n’ose pas. */
const SHOWN = Object.keys(READINGS).map((key) => ({ key, item: key === 'liste' ? 'o-listes' : `o-${key}`, id: `lu-${key}`, late: !!OBJECTS[key].late }));
const read = (late) => SHOWN.filter((o) => o.late === late).every((o) => save.data.talks.includes(o.id));

/** Une ligne telle qu'elle se dit : avec le prénom du joueur, ou pas du tout s'il l'a gardé pour lui. */
export const spoken = (lines) => { const { name } = save.data; return lines.filter((l) => name || !l.includes('{nom}')).map((l) => l.replaceAll('{nom}', name)); };

/** Ce que `who` a à dire ici, maintenant : { id, lines, gift, replies }. */
export function conversation(who, place) {
  const talk = scene(who, place), asks = who === 'enfant' && save.data.name === null;
  return { ...talk, lines: spoken(talk.lines), replies: REPLIES[talk.id] ?? null, asks: asks && (talk.id === 'enfant-1' ? 'first' : 'late') };
}

function scene(who, place) {
  const told = (id) => save.data.talks.includes(id);
  const scenes = TALKS[`${who}-${place}`] ?? [];
  const fresh = scenes.find((s) => s.id && !told(s.id) && (!s.when || s.when()));
  if (fresh) return fresh;
  // Le courrier passe après la conversation : Eon attend poliment qu'on ait fini.
  if (MAIL[who]?.read && told(`pli-${who}`) && !told(`remis-${who}`)) return { id: `remis-${who}`, lines: MAIL[who].read, purse: MAIL[who].purse };
  if (who === 'scribe') {
    const shown = SHOWN.find((o) => has(o.item) && !told(o.id));
    if (shown) return { id: shown.id, lines: READINGS[shown.key] };
    if (read(false) && !told('scribe-don')) return { id: 'scribe-don', lines: ['Six objets, six histoires. Vous m’avez rendu un chapitre entier.', 'Tenez. Ça brillait entre deux pages. Je m’en servais comme marque-page, vous en ferez meilleur usage.'], gift: { id: 'vie-9', gain: 'vie' } };
    if (read(true) && !told('scribe-don-2')) return { id: 'scribe-don-2', lines: ['Dix objets. J’ai relu mes livres, tous. Il y avait un trou dedans, toujours le même, à hauteur de genou.', 'J’écris l’histoire de ce royaume depuis cent ans, et je n’avais pas remarqué qu’il y manquait quelqu’un de petit.', 'Tenez. C’est l’à-valoir de mon éditeur. Il est mort. Il aurait détesté que je le garde.'], purse: 900 };
  }
  const way = who === 'mitaine' ? route()?.way : null;
  return { lines: [...(scenes.find((s) => s.again)?.again ?? ['…']), ...(way ? ['Perdu ? Ça se voit à vos ourlets. Attendez, je l’avais noté sur un patron.', `« ${way} »`] : [])] };
}

/** Tout ce qu'on a déjà dit à Eon, à relire : { who, place, lines, reply }. */
export function heard() {
  const known = Object.entries(TALKS).flatMap(([key, scenes]) => { const [who, place] = key.split('-'); return scenes.filter((s) => save.data.talks.includes(s.id)).map((s) => ({ who, place, lines: spoken(s.lines), reply: REPLIES[s.id]?.[save.data.said[s.id]] })); });
  const shown = SHOWN.filter((o) => save.data.talks.includes(o.id)).map((o) => ({ who: 'scribe', object: o.key, lines: READINGS[o.key] }));
  const mail = Object.keys(MAIL).filter((id) => save.data.talks.includes(`remis-${id}`)).map((id) => ({ who: id, letter: true, lines: MAIL[id].read }));
  return [...known, ...shown, ...mail];
}

/** Les quais où la barque peut accoster. */
export const DOCKS = {
  seuil: { name: 'Le Seuil Englouti' },
  lac: { name: 'Le Lac des Âmes' },
  royaume: { name: 'Le Royaume Déchu' },
};
