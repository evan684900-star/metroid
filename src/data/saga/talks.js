// Les répliques de Là-haut et de la chanson entière. Même forme que data/dialogues.js.
import { save } from '../../core/save.js';
import { TOKEN_IDS, LAMP_IDS } from './story.js';

const has = (id) => save.data.items.includes(id), can = (id) => save.data.abilities.includes(id), beaten = (id) => save.data.bosses.includes(id), told = (id) => save.data.talks.includes(id);
const above = () => !!save.data.flags.fosse, below = () => !!save.data.flags.mure;
export const tokens = (data = save.data) => TOKEN_IDS.filter((id) => data.items.includes(id));
export const lamps = (data = save.data) => LAMP_IDS.filter((id) => data.items.includes(id));

export const PEOPLE = {
  galibot: { name: 'Le Galibot', say: 'Parler' },
  trieuse: { name: 'La Trieuse', say: 'Parler' },
  mere: { name: 'La Mère', say: 'S’asseoir un peu' },
  aube: { name: 'Aube', say: 'Être là' },
};

export const TALKS = {
  // ------------------------------------------------------------------ Ceux d'avant, qui lèvent la tête
  'scribe-reliquaire': [
    { id: 'scribe-s1', when: above, lines: ['Vous revenez avec du noir plein les mains, et ce n’est pas notre noir.', 'Là-haut. Il y a un là-haut. J’ai écrit cent ans d’histoire, et j’avais commencé à la page deux.'] },
    { id: 'scribe-s2', when: below, lines: ['Une petite fille. De cent ans. Votre fille est plus vieille que vous, Majesté.', 'Je ne sais pas à quel temps conjuguer ça. Je vais laisser la phrase ouverte. J’en ai déjà trop fermé.'] },
    { id: 'scribe-s3', when: () => lamps().length === 13, lines: ['Treize lampes, treize voix, et chacune finit par la même hésitation.', 'Ils savaient. Ils ont toujours su qu’ils n’étaient pas seuls. Ils n’ont pas osé l’écrire. Alors je l’écris : quatorze.'] },
  ],
  'mitaine-reliquaire': [
    { id: 'mitaine-s1', when: above, lines: ['C’est du charbon, ça. Du vrai. Ne bougez plus. Ne touchez à RIEN.', 'Ma grand-mère disait que sa grand-mère avait un tablier tout noir, et qu’on ne lavait jamais. Je croyais que c’était par paresse.'] },
  ],
  'lampiste-ville': [
    { id: 'lampiste-s1', when: below, lines: ['Des lampes ? Treize ? Avec un crochet et un chapeau de cuivre ? J’ai toujours cru que c’était un conte de lampiste.', 'On raconte qu’elles ne s’éteignent pas. Elles attendent qu’on les compte.'] },
  ],
  'chef-cathedrale': [
    { id: 'chef-s1', when: below, lines: ['Chantez-moi ça encore. … Vers le haut ? On l’aurait chantée à l’envers pendant cent ans ?', 'Ah. Ça explique le deuxième couplet. J’ai toujours trouvé que le deuxième couplet tombait.'] },
  ],
  // ------------------------------------------------------------------ La Fosse 13
  'enfant-fosse': [
    { id: 'enfant-s1', lines: ['Je m’arrête là. Regarde, au-dessus : ça devient gris. Après le gris, il n’y a plus de noir.', 'Moi, je suis fait de noir. S’il n’y en a plus, je tiens avec quoi ?', 'Va la voir. Dis-lui que j’ai gardé son dessin bien à plat.'] },
    { id: 'enfant-s2', when: () => beaten('porion'), lines: ['Tu sens encore la lumière. Ça pique. C’est pas méchant, hein ? Ça pique.', 'Quand on l’a portée, elle, j’ai fermé les yeux à partir d’ici. J’ai pas regardé où je la posais. J’ai juste entendu : « Ah. »'] },
    { again: ['Je t’attends. Je sais très bien attendre. Je l’ai fait avant que ça ait un nom.'] },
  ],
  'galibot-fosse': [
    { id: 'galibot-1', lines: ['Vous êtes la relève ? C’est pas trop tôt ! Ça fait au moins… je sais pas. Ma lampe s’est éteinte. J’ai compté jusqu’à dix mille, et puis j’ai perdu.', 'Je suis galibot. Quatorze ans, mais je dis quinze. Je pousse les berlines. Enfin, je les poussais. Maintenant elles se poussent toutes seules et je cours devant.', 'Faut parer, avec elles ! Vous frappez pile quand elles mordent, clac, et elles savent plus où elles habitent.'] },
    { id: 'galibot-2', when: () => can('filin'), lines: ['Ça, c’est un filin de cage ! On n’a pas le droit d’y toucher. Je m’en suis servi tous les jours.', 'Vous visez l’anneau, vous tenez, vous balancez, et vous lâchez quand ça remonte. Pas avant. Le vieux Achille a lâché avant. Il va bien. Il a un plâtre.', 'Tout là-haut y a le Porion. Il a dit : « Personne ne remonte avant mon ordre. » Il est parti chercher l’ordre dans sa tête, et il est pas revenu.'] },
    { id: 'galibot-3', when: () => beaten('porion'), lines: ['La cage a sonné ! On peut remonter ? Pour de vrai ?', 'C’est ma mère qui va râler. J’avais dit que je rentrais pour la soupe.', 'Si vous la voyez avant moi… Troisième porte, dans la rue du haut. Dites-lui que j’ai perdu un soulier, et que c’est pas ma faute.'] },
    { again: ['Trois coups, une pause. Moi je tape sur le tuyau. Et vous, vous êtes venu. Donc ça marche.'] },
  ],
  // ------------------------------------------------------------------ La Mer Noire
  'trieuse-mer': [
    { id: 'trieuse-1', lines: ['Pousse-toi de mon tas. À gauche ce qui brûle, à droite ce qui ne brûle pas. Toi, je ne sais pas encore.', 'Tout ce noir, c’est moi qui l’ai trié. Enfin, moi, ma sœur, et les sept filles d’à côté. On cherchait le charbon. On trouvait surtout des boutons.', 'Ne marche pas dessus comme ça. Ça a l’air dur, mais ça t’avale si tu lui demandes poliment.'] },
    { id: 'trieuse-2', when: () => can('plongee'), lines: ['Tu as plongé dedans ! Et tu en es ressorti ! Tu es soit très courageux, soit très mal élevé.', 'J’ai un truc pour toi. Quand on remonte vite, on saute haut. C’est une vérité sur le charbon, et aussi sur les gens.'] },
    { id: 'trieuse-3', when: () => beaten('terril'), lines: ['Il fume plus.', 'J’ai grandi avec cette fumée. On disait : « Tiens, le vieux est réveillé. » Personne n’est jamais monté lui demander pourquoi il brûlait.', 'Garde ça. Je l’avais mis à droite, avec ce qui ne brûle pas. Je m’étais trompée.'], gift: { id: 'don-trieuse', talisman: 'crible' } },
    { again: ['Charbon. Caillou. Caillou. Bouton. … Celui-là, je le garde.'] },
  ],
  // ------------------------------------------------------------------ Les Corons
  'mere-corons': [
    { id: 'mere-1', lines: ['Entrez, vous faites rentrer le froid. C’est pour qui, cette tête ? Asseyez-vous. Pas là. Là, c’est sa place.', 'Il est au fond. Il sera là pour la soupe. Ça fait un moment que je la remets sur le feu. Elle est devenue très bonne.', 'Vous n’avez rien à me dire ? Tant mieux. Tous ceux qui sont venus avaient quelque chose à me dire.'] },
    { id: 'mere-2', when: () => told('galibot-3') && !has('o-godillot'), lines: ['Un soulier ? Il a perdu un SOULIER ? Des souliers tout neufs, bourrés de papier !', '…', 'Qui vous l’a dit ? Qui vous a dit, pour le soulier ? … Personne ne pouvait savoir ça.'] },
    { id: 'mere-3', when: () => has('o-godillot'), lines: ['Donnez. … C’est le gauche. Il use toujours le gauche. J’ai mis le papier moi-même.', 'Alors il l’a perdu en courant. Parce que s’il l’avait perdu autrement, on l’aurait trouvé à son pied.', 'Prenez son couvert. Vous le lui donnerez vous-même. Et dites-lui que ça refroidit.'], gift: { id: 'o-couvert', object: 'couvert' } },
    { again: ['Je laisse la porte ouverte. Je sais, ça use le charbon. Tant pis pour le charbon.'] },
  ],
  'mere-jadis': [
    { id: 'mere-j1', lines: ['Tiens, un ramoneur ! Vous venez pour la cheminée ? Elle tire très bien. Tout va très bien. C’est un jour comme les autres.', 'Mon grand descend dans une heure. Il a mangé ses deux tartines, il dit qu’il n’en a mangé qu’une. Il est grand, hein ? Il a quatorze ans.', 'Pourquoi vous me regardez comme ça ?'] },
    { id: 'mere-j2', when: () => beaten('compagnie'), lines: ['C’est drôle. J’ai rêvé de vous. Vous étiez assis là, sans rien dire, et moi j’avais les cheveux blancs.', 'Dans le rêve, la porte s’ouvrait. C’est tout. Elle s’ouvrait, et il râlait parce que la soupe était chaude.'] },
    { again: ['Il a oublié son écharpe. Il l’oublie tous les jours. Je crois qu’il fait exprès, pour que je sorte la lui donner.'] },
  ],
  'galibot-corons': [
    { id: 'galibot-4', when: () => has('o-couvert'), lines: ['C’est MA cuillère ! Regardez, là, c’est mes dents, j’avais quatre ans.', 'Elle est encore là ? Elle a… Elle a toujours sa voix qui râle ? … Elle a mis la table ?', 'J’ose pas. Ça fait combien de temps ? Dites un chiffre. Non. Dites pas.', 'Bon. J’y vais. Je dirai que j’ai fait un détour.'], gift: { id: 'don-galibot', talisman: 'quatorze' } },
    { again: ['C’est plus petit que dans ma tête, ici. Et plus calme. On entend la neige.'] },
  ],
  'facteur-corons': [
    { id: 'facteur-s1', lines: ['J’ai grandi en me demandant à qui étaient ces lettres. « Aux familles. » Un gros paquet. Personne ne m’a dit quelles familles.', 'J’en ai ouvert une, une seule. C’est la même phrase, partout, avec un blanc pour le prénom. Ils n’ont pas rempli les blancs.', 'Je les ai remplis. J’ai une belle écriture. J’espère que ça ne se voit pas trop, quand j’ai pleuré sur le n° 9.'], purse: 260 },
    { again: ['Je repasserai. C’est mon métier, de repasser.'] },
  ],
  // ------------------------------------------------------------------ Le Clocher, et Aube
  'aube-clocher': [
    { id: 'aube-1', lines: ['Tu n’as pas changé. Moi si. Ça me fait un drôle d’effet, d’avoir plus de rides que mon père.', 'Je les ai gardées pour toi, tu sais. Je t’avais dit que je reviendrais te raconter. Alors j’ai tout retenu. Ça prend de la place, tout.', 'Le jaune, c’est le matin. Il y en a un tous les jours. On n’en fait même pas une histoire, ici. Ils sont fous.'] },
    { id: 'aube-2', lines: ['J’ai été en colère très longtemps. C’est elle que tu as rencontrée en premier. Je suis désolée. Elle n’avait pas prévu que tu resterais.', 'Tu entends ? En dessous. Trois coups. Ce n’est pas moi, cette fois.', 'Il y a encore du monde derrière un mur, papa. Va les chercher. Moi, on m’a déjà trouvée.'] },
    { id: 'aube-3', when: () => lamps().length >= 6, lines: ['Tu ramènes des lampes. Il y en a une qui sent la soupe.', 'Elles me racontent la même histoire que celui d’en bas. Le petit, tu sais, qui a mes manières. Il disait : « Une fois, il y a eu des gens. »', 'Je lui ai promis qu’il verrait. J’étais petite, je promettais tout.'] },
    { id: 'aube-4', when: () => lamps().length === 13, lines: ['Treize. Accroche-les. Là. Encore une fois, compte.', 'Il y a un crochet de trop, hein ? Il a toujours été là. C’est moi qui l’ai planté.'] },
    { again: ['Assieds-toi. Il ne se passe rien. C’est très bien, quand il ne se passe rien, à la lumière.'] },
  ],
  // ------------------------------------------------------------------ La Remontée
  'enfant-remontee': [
    { id: 'enfant-s3', lines: ['J’ai entendu la chanson dans l’autre sens. Elle était pas pour moi. Elle a jamais été pour moi.', '…', 'C’est pas grave. Je la trouvais belle quand même. On a le droit de trouver belle une chanson qui n’est pas pour soi ?'] },
    { id: 'enfant-s4', when: () => lamps().length === 13, lines: ['Il y a un crochet de trop, là-haut ? Tu es sûr ? Tu as bien compté ?', 'Moi, je sais compter que jusqu’à cinq.'] },
    { again: ['Monte. Je te tiens la corde. C’est ce que je fais le mieux, tenir.'] },
  ],
  'galibot-remontee': [
    { id: 'galibot-5', lines: ['On est tous là ! Enfin, tous ceux que vous avez trouvés. Ça fait du monde. Ça sent le monde.', 'Le Porion fait l’appel. Il a une liste vide et un crayon : il écrit les noms quand les gens passent. Dans CE sens-là.'] },
    { again: ['Après vous ! Non, non, après vous. C’est vous la relève.'] },
  ],
  'mere-remontee': [
    { id: 'mere-4', lines: ['Il mange. Regardez-le. Il mange, et il parle la bouche pleine, et je ne lui dis rien.', 'J’avais préparé des choses à dire. Des grandes. J’ai dit : « Essuie tes pieds. »'] },
    { again: ['J’ai fait de la soupe pour tout le monde. J’ai l’habitude des grandes quantités.'] },
  ],
};
