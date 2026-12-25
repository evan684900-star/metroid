// Les répliques de la treizième heure. Même forme que data/dialogues.js.
// `gift` : un trésor ; `purse` : des grelots ; `letter` : un pli à porter.
import { save } from '../../core/save.js';
import { late, letters } from '../acts.js';
import { ROUND } from './mail.js';

const has = (id) => save.data.items.includes(id), can = (id) => save.data.abilities.includes(id), beaten = (id) => save.data.bosses.includes(id), told = (id) => save.data.talks.includes(id);
/** Les petites voix sorties de leur bocal. */
export const voices = (data = save.data) => data.items.filter((id) => id.startsWith('v-'));
const sung = (n) => () => voices().length >= n;

export const TALKS = {
  // ------------------------------------------------------------------ Ceux d'avant
  'scribe-reliquaire': [
    { id: 'scribe-t1', when: late, lines: ['Vous avez entendu ? Douze. Et puis… non. Ne me dites rien. Je ne sais pas écrire ce chiffre-là.', 'Il manque une page dans tous mes livres. La même. J’ai toujours cru à l’humidité.', 'Et ces portes, peintes sur les murs, un peu partout… On trouvait ça décoratif.'] },
    { id: 'scribe-t2', when: () => letters().length === 4, lines: ['A. U. B. E.', 'Excusez-moi. C’est idiot. Je sais écrire tous les mots, et j’ai dû m’asseoir pour celui-là.', 'Au Seuil, contre le mur où vous vous êtes réveillé… Ce n’était pas un mur, n’est-ce pas ?'] },
    { id: 'scribe-t3', when: () => has('aube'), lines: ['Un escalier qui monte. Je n’ai pas de carte pour ça. Personne n’est jamais monté : on n’avait nulle part où arriver.', 'Je vais tailler des crayons. Beaucoup. Je crois que ce livre n’était pas fini du tout.'] },
  ],
  'mitaine-reliquaire': [
    { id: 'mitaine-t1', when: late, lines: ['Treize coups ! Et moi qui ferme à douze.', 'J’ai retrouvé au fond de la malle des vêtements que je ne me souviens pas d’avoir achetés. Ils sont tout petits. Je ne les vends pas. Regardez ailleurs.', 'Le reste est à vous, si vos poches sonnent.'] },
  ],
  // ------------------------------------------------------------------ L'Enfant, qui commence à se douter
  'enfant-vents': [
    { id: 'enfant-t1', lines: ['Ici, ça pousse dans le dos ! J’ai demandé au vent d’arrêter. Il a dit : « Toi, va jouer. »', 'Il y a des draps à ma taille. J’ai essayé. Ça sent quelqu’un. Ça sent moi, mais avant moi.'] },
    { again: ['Si tu sautes en gardant les bras ouverts, le vent croit que tu es du linge.'] },
  ],
  'enfant-rouage': [
    { id: 'enfant-t2', lines: ['J’ai compté mes doigts devant le vieux monsieur. Un, deux, trois, quatre, cinq.', 'Il a lâché son tournevis. Il a dit : « Elle comptait pareil. » Qui ça, elle ?'] },
    { again: ['Une heure, c’est petit. Je me demande comment ils ont fait tout tenir dedans.'] },
  ],
  'enfant-ville': [
    { id: 'enfant-t3', lines: ['Ils ont bouché tous les trous par où on regarde. Alors j’ai collé mon œil contre une brique.', 'De l’autre côté, il y avait un œil. C’était peut-être le mien. Il avait l’air content de me voir.'] },
    { again: ['Chut. Les maisons font semblant de ne pas être là.'] },
  ],
  'enfant-theatre': [
    { id: 'enfant-t4', lines: ['On m’a donné un rôle ! J’entre, je dis « bonne nuit », et je descends. Je le savais déjà par cœur.', 'Eon. Quelqu’un l’a joué avant moi, ce rôle. Je ne suis pas le premier enfant. Hein ?'] },
    { again: ['Bonne nuit. … Bonne nuit. … Bonne *nuit*. Laquelle fait le plus vrai ?'] },
  ],
  'enfant-chambre': [
    { id: 'enfant-t5', lines: ['Je n’entre pas. C’est sa chambre. Ce n’est pas la mienne, même si j’en ai très envie.', 'Quand elle descendait nous voir, elle frappait trois fois. En bas, on était tellement nombreux à vouloir répondre qu’on a décidé d’être quelqu’un.', 'Alors on a été elle. On n’avait pas d’autre modèle.'] },
    { id: 'enfant-t6', when: () => beaten('hier'), lines: ['Elle n’est pas restée en bas, tu sais. Elle voulait voir si son prénom existait pour de vrai.', 'Alors on l’a portée. Très haut. Plus haut que le haut. Ça nous a brûlé les mains, et on était contents.', 'Elle a dit qu’elle sonnerait, si c’était beau.'] },
    { again: ['Il y a encore de la lumière sous la porte. C’est toi qui l’avais laissée ?'] },
  ],
  // ------------------------------------------------------------------ Le Facteur
  'facteur-vents': [
    { id: 'pli-scribe', letter: 'scribe', lines: ['Postes de Nétherion. Ne bougez pas, vous êtes peut-être sur ma liste.', 'J’ai pris un peu de retard. Cent ans. On m’avait dit de ne pas déranger les gens.', 'Vous redescendez ? Alors portez celle-ci au Scribe. En échange, je ne vous fais pas signer.'] },
    { id: 'pli-passeur', letter: 'passeur', lines: ['Tenez, encore une. « Au Passeur, à l’endroit où il sera. » Les gens sont d’une précision.', 'Elle est mouillée. Elle l’était déjà quand on me l’a donnée.'] },
    { again: ['Ici, je n’ai plus rien. Le vent a fait le reste de la tournée, et il lit très mal les adresses.'] },
  ],
  'facteur-rouage': [
    { id: 'pli-mitaine', letter: 'mitaine', lines: ['Encore vous ! À force, je vais devoir vous donner une casquette.', 'Celle-ci est pour la dame aux chiffons. C’est un courrier officiel. Il a été plié avec mépris.'] },
    { id: 'pli-chef', letter: 'chef', lines: ['« Au Maître de chœur, Cathédrale Noire. » Il y est retourné, vous savez. Depuis les treize coups.', 'L’écriture est toute petite. Celui qui a écrit ça se mettait toujours au fond.'] },
    { again: ['Je marche entre les presses en comptant. Un, deux, trois, courrier. Un, deux, trois, courrier.'] },
  ],
  'facteur-ville': [
    { id: 'pli-lampiste', letter: 'lampiste', lines: ['Pas de fenêtres, pas de boîtes aux lettres. Vous imaginez ma tête, le premier jour.', 'Il y a un monsieur dans les caves, avec des lampes. C’est pour lui. J’ai eu peur de descendre. Pas à cause du noir.'] },
    { id: 'pli-souffleur', letter: 'souffleur', lines: ['Celle-là va au Théâtre, côté coulisses. Demandez l’homme qui parle le moins fort.', 'C’est une lettre du public. Du public entier. Ils ont tous signé.'] },
    { again: ['J’ai glissé une réclame sous une porte. Quelqu’un l’a repoussée. Vous vous rendez compte ? Quelqu’un !'] },
  ],
  'facteur-theatre': [
    { id: 'pli-enfant', letter: 'enfant', lines: ['Avant-dernière du sac. « À celui d’en bas. » J’ai cherché ce monsieur partout.', 'Vous devez connaître. Petit, pas d’ombre, il pose des questions.'] },
    { id: 'pli-eon', letter: 'eon', when: () => ROUND.every((k) => told(`remis-${k}`)), lines: ['Voilà. Le sac est vide. Enfin, presque.', 'Celle-ci, je l’ai depuis le premier soir. On m’a dit : « Seulement s’il la demande. » Vous ne l’avez jamais demandée.', 'Je suis fatigué de la porter. Tenez.', '« Papa. Tu as dit “Mm”. Je ne sais pas si ça voulait dire oui. J’ai mis mon écharpe. Je laisse la lumière. — A. »'], gift: { id: 'vie-14', gain: 'vie' } },
    { id: 'facteur-fin', when: () => told('pli-eon'), lines: ['C’est drôle, un sac vide. Ça ne pèse rien, et on se tient quand même penché.', 'Si un jour vous avez quelque chose à envoyer là-haut… Je ne garantis pas les délais.'] },
    { again: ['Je répète mon entrée. « Une lettre pour vous, Majesté. » C’est un petit rôle, mais il change tout.'] },
  ],
  // ------------------------------------------------------------------ Le Lampiste
  'lampiste-ville': [
    { id: 'lampiste-1', lines: ['Chut. Elles dorment. … Non, restez. Ça leur fait une visite.', 'Quand on a muré les fenêtres, il a fallu jeter les lampes. Une lampe, ça donne envie de voir. J’ai dit que les miennes étaient des pots.', 'L’Allumeur, là-haut, éteint tout ce qui dépasse. Il était doux, avant. Il portait une petite sur ses épaules.'] },
    { id: 'lampiste-2', when: () => can('braise'), lines: ['Vous brûlez un peu, là, sur le dessus. Ne touchez à rien. … Si. Touchez à tout.', 'Une flamme, ça ne se garde pas, ça se passe. Courez d’un feu à l’autre, et ne faites pas le malin sous les gouttières.'] },
    { id: 'lampiste-3', when: () => beaten('allumeur'), lines: ['Il y a de la lumière dans la rue. Je l’ai vue sous la porte. Je n’ose pas monter.', 'Vous croyez qu’il reste une fenêtre, quelque part ? Une petite ? Je ne suis pas difficile.'] },
    { again: ['Celle-ci, c’est Berthe. Elle a éclairé un mariage.'] },
  ],
  // ------------------------------------------------------------------ Le Souffleur
  'souffleur-theatre': [
    { id: 'souffleur-1', lines: ['« Bonsoir. » C’est votre réplique. « Bon-soir. » … Bon. On coupera.', 'Je suis le Souffleur. Je connais le texte de tout le monde. C’est pour ça que personne ne me demande jamais comment je vais.', 'Maître Fil cherche un roi pour le dernier acte. Il a essayé avec un balai. Le balai était très bien.'] },
    { id: 'souffleur-2', when: () => beaten('maitre-fil'), lines: ['Rideau. Il a salué, vous avez vu ? En cent ans, il n’avait jamais salué.', 'Dites. La salle est vide, et moi, j’ai encore tous les rôles en tête. Si vous voulez rejouer une scène, soufflez-moi laquelle.', 'Je vous préviens : de mémoire, je les joue plus fort.'] },
    { id: 'souffleur-5', when: () => save.data.encores.length >= 5, lines: ['Cinq. Je n’avais jamais tenu cinq soirs de suite. La salle… vous n’entendez pas ? Quelqu’un a toussé. Au troisième rang. C’est du *public*.', 'Tenez. C’était dans la caisse des accessoires, au rayon « cœurs, faux ». Je crois que celui-ci est vrai.'], gift: { id: 'vie-15', gain: 'vie' } },
    { id: 'souffleur-10', when: () => save.data.encores.length >= 10, lines: ['Tout le répertoire. Vous les avez tous joués, et vous les avez tous salués. Personne ne salue les méchants, d’habitude.', 'Voici la recette. Toute la recette. Cent ans que je la garde pour la troupe. La troupe, ce soir, c’est vous.', 'Et maintenant, si vous permettez, je vais m’asseoir dans la salle. Je veux voir ce que ça donne, de là-bas, quand personne ne me souffle rien.'], purse: 2000 },
    { again: ['« Et maintenant, le roi sort, côté jardin. » C’est par là. Non, l’autre jardin.'] },
  ],
  // ------------------------------------------------------------------ Le Maître de chœur
  'chef-cathedrale': [
    { id: 'chef-1', lines: ['Vous marchez en rythme. C’est rare. La plupart des héros traînent sur le temps faible.', 'Mes chanteurs… Le soir du Silence, on a mis chaque petite voix dans un bocal. Pour qu’elles ne se fassent pas mal, disait-on. Et puis on a oublié où.', 'Si vous en trouvez, ouvrez. Elles savent rentrer. Elles ont toujours su : c’est nous qui ne savions plus.'] },
    { id: 'chef-8', when: sung(8), lines: ['Huit ! On peut faire un canon. Un petit canon. Un pistolet.', 'Tenez, c’est la caisse de la tournée. Nous ne sommes jamais partis en tournée.'], purse: 400 },
    { id: 'chef-16', when: sung(16), lines: ['Seize. J’ai retrouvé mes altos. Ils se disputent déjà. Quel bonheur.', 'Ceci traînait au fond d’un bocal. Je crois que c’est un écho qui s’était trompé de porte.'], gift: { id: 'echo-15', gain: 'echo' } },
    { id: 'chef-24', when: sung(24), lines: ['Vingt-quatre. Ce matin, un vitrail a vibré. Je me suis excusé auprès du vitrail.', 'Prenez. Elles l’ont cousu elles-mêmes. Il y a un faux pli, c’est le ténor.'], gift: { id: 'don-choeur', talisman: 'choeur' } },
    { id: 'chef-32', when: sung(32), lines: ['Trente-deux. Elles sont toutes là. Asseyez-vous. Non, au milieu.', 'Elles ont préparé quelque chose. C’est la berceuse, celle que la ville chantait vers le bas. Elles voudraient la chanter vers le haut, cette fois.', 'Et prenez ma baguette. Je n’en ai plus besoin : elles ne me regardent plus.'], gift: { id: 'don-baguette', wear: ['compagnon', 'petite-voix'] }, purse: 1200 },
    { again: ['Un, deux, trois et… Non. On reprend. On a le temps, maintenant.'] },
  ],
};

/** Quatre objets de plus pour le Scribe. */
export const READINGS = {
  chausson: ['Un chausson. Pointure… non. Je n’ai pas d’unité assez petite.', 'Il y a une lettre brodée dedans, sous le talon. On ne pouvait la lire qu’en déchaussant quelqu’un qui dort.'],
  dent: ['La dent d’une roue. Et là, regardez : des traces de vraies dents, dessus.', 'Le rapport de l’époque dit : « Incident sans gravité. L’apprentie voulait savoir si le temps avait un goût. »'],
  allumettes: ['Treize allumettes. La boîte en contenait quarante, une par réverbère.', 'Il en manque vingt-sept. Quelqu’un a fait plus de la moitié du chemin tout seul, un soir où on l’attendait à la maison.'],
  marionnette: ['On dirait vous. Avec moins de cernes.', 'Regardez son dos : il n’y a jamais eu de fils. On lui avait simplement appris à s’asseoir et à attendre.'],
};
