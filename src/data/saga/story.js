// Ce que racontent Là-haut et la chanson entière : arrivées, souvenirs, objets, jetons, lampes.
// Ce qui est inventé et ce qui ne l'est pas : docs/SAGA.md.
export const WELCOME = {
  fosse: { look: [-40, -10], lines: ['Il n’y a pas d’escalier. Il y a un puits, et le bruit d’une roue qui ne tourne plus.', 'Quelqu’un a dessiné cet endroit de mémoire, avec du jaune.'] },
  mer: { look: [30, -6], lines: ['On dirait la mer. Eon n’a jamais vu la mer non plus.', 'C’est tout ce qu’on a remonté du fond, pendant cent ans, à la place des gens.'] },
  corons: { look: [28, -4], lines: ['Des maisons toutes pareilles, pour que personne ne se plaigne.', 'Devant chaque porte, une paire de souliers. Ils regardent tous vers la fosse.'] },
  clocher: { look: [0, -30], lines: ['C’est elle.', 'Trois coups. Une pause. Elle ne sait pas que tu es là. Elle sonne quand même.'] },
  mure: { look: [-26, 0], lines: ['Derrière les briques, il y avait encore du monde. Il y avait encore du monde.', 'L’air est doux. C’est à ça qu’on reconnaît le mauvais.'] },
  envers: { look: [-20, 8], lines: ['Le dessous de Nétherion. Le plafond est poli, comme une rampe d’escalier.', 'Des mains l’ont porté. Longtemps. On voit encore où elles avaient mal.'] },
  remontee: { look: [0, -24], lines: ['Un seul puits, du fond jusqu’en haut.', 'En bas, des gens lèvent la tête. Personne ne pousse. Ils attendent leur tour, et leur tour, c’est toi.'] },
};

export const MEMORIES = {
  // La Fosse 13
  'm-descente': { title: 'La descente', lines: ['Il fait encore nuit. On rit, on se pousse, quelqu’un a du pain dans sa veste.', 'La cage descend. Une femme, sur le carreau, garde la main levée longtemps après.'] },
  'm-tuyau': { title: 'Le tuyau', lines: ['Un homme colle son oreille contre un tuyau. « Ça tape », dit-il. « Ils tapent. »', 'On lui répond que c’est l’eau. Il connaît l’eau. Ce n’est pas l’eau.'] },
  'm-jetons': { title: 'Le râtelier', lines: ['Chaque matin on prend sa lampe et on laisse son jeton. Chaque soir on reprend son jeton.', 'Ce soir-là, il reste des jetons. On ferme le guichet. On éteint. On rallume, pour vérifier.'] },
  // La Mer Noire
  'm-crible': { title: 'Le triage', lines: ['Des petites filles debout devant un tapis de pierres. À gauche le charbon, à droite le reste.', 'L’une d’elles trouve une boucle de ceinture. Elle ne sait pas de quel côté la mettre.'] },
  'm-fumee': { title: 'La fumée', lines: ['Le terril fume, l’hiver. Les enfants montent s’y chauffer les mains.', '« Ça brûle depuis quand ? — Depuis dedans », dit le plus grand, et tout le monde trouve que c’est une bonne réponse.'] },
  'm-sauveteurs': { title: 'Ceux d’ailleurs', lines: ['Des hommes arrivent, la nuit, avec des masques et un accent. On n’était pas amis avec leur pays.', 'Ils ne parlent pas. Ils demandent le chemin avec les mains. Quelqu’un leur montre.'] },
  // Les Corons
  'm-soupe': { title: 'La soupe', lines: ['Une mère remet la soupe sur le feu. Elle l’a remise hier. Elle la remettra demain.', '« Il va rentrer affamé », dit-elle. Personne, dans la rue, ne dit autre chose.'] },
  'm-neige': { title: 'Sous la neige', lines: ['On enterre beaucoup de monde le même matin. Il neige si fort qu’on ne voit pas la fin du cortège.', 'Un monsieur en haut-de-forme fait un discours. Une femme enlève son sabot, et le regarde. Il n’y a pas de vent. Tout le monde l’entend.'] },
  'm-trois-jours': { title: 'Le troisième jour', lines: ['Trois messieurs signent un papier. Dehors, on empile déjà les briques.', '« Il ne peut plus y avoir personne », dit le papier. Le papier n’a jamais été au fond.'] },
  // Le Clocher
  'm-arrivee': { title: 'Le jaune', lines: ['Une petite fille sort de terre. Elle met ses deux mains devant ses yeux. Puis une seule.', 'Elle dit : « Ah. » Puis elle dit : « Papa, viens voir. »'] },
  'm-corde-cloche': { title: 'La corde', lines: ['Le village lui a donné une robe, une assiette, et la clé du clocher. Elle est trop petite pour la corde. Elle se suspend.', 'Trois coups. Une pause. Tout le monde croit que c’est pour l’heure.'] },
  'm-vieille': { title: 'Tous les jours', lines: ['La corde est usée au même endroit. Sa main aussi.', 'Elle a les cheveux blancs. Elle compte, sur ses doigts : il a toujours quarante ans, en bas. Elle l’a dépassé depuis longtemps.'] },
  // Le Quartier Muré
  'm-mur': { title: 'Le mortier', lines: ['Treize personnes, devant un mur qui n’était pas là la veille. L’une d’elles y pose la main.', '« C’est encore frais », dit-elle. Personne ne pousse. On ne s’appuie pas sur le travail des autres.'] },
  'm-lampes-soufflees': { title: 'Une seule lampe', lines: ['On souffle douze lampes pour en garder une. À chaque lampe, quelqu’un dit son prénom, pour qu’on sache encore qui est là.', 'À la dernière, on entend treize prénoms. Et puis, plus bas, une respiration de trop.'] },
  // L'Envers
  'm-dessous': { title: 'Le dessous', lines: ['Quelque chose de très grand porte quelque chose de très petit. Il ne sait pas le nom de ce que c’est. C’est une ville.', 'Au-dessus, on danse. Il sent les pas. Il ne bouge plus, pour ne pas les déranger.'] },
  'm-berceuse-bas': { title: 'Pour qui', lines: ['Chaque soir, une chanson descend. Le bas ne comprend pas les paroles. Il croit qu’il y a son nom dedans.', 'Il n’a pas de nom. Il a donc cru que c’était la chanson.'] },
  // La Remontée
  'm-retour': { title: 'Le vingtième jour', lines: ['Sur le carreau, il ne reste qu’un gardien et une lampe. Il voit sortir du puits des gens tout noirs, qui se tiennent par la manche.', 'Il compte. Il recompte. Il retire sa casquette. Il court.'] },
};

export const OBJECTS = {
  jeton: { name: 'Jeton n° 13', text: 'Le sien. Il ne l’avait jamais décroché. On ne quitte pas son poste sur une impression.', late: 3 },
  registre: { name: 'Registre des recherches', text: 'Trois pages. La quatrième est blanche, tamponnée : « SANS OBJET ». L’encre a coulé.', late: 3 },
  couvert: { name: 'Couvert d’étain', text: 'Une cuillère mordillée. Elle l’a mise tous les soirs, à droite, parce qu’il est gaucher et qu’il ne le dit pas.', late: 3 },
  godillot: { name: 'Godillot d’enfant', text: 'Du trente-six. On a bourré le bout avec du papier, pour qu’il aille plus longtemps.', late: 3 },
  lampe: { name: 'La lampe du quatorzième', text: 'Personne ne l’avait allumée. Personne n’avait osé dire à voix haute pour qui elle était.', late: 4 },
};

/** Les jetons de la Fosse 13 : douze numéros, douze personnes. Le treizième est à la ceinture du Porion. */
export const TOKENS = {
  'jeton-1': 'N° 1. Percé de travers. Il l’avait percé lui-même, pour être le premier.',
  'jeton-2': 'N° 2. Usé d’un seul côté : il le frottait avec le pouce avant de descendre.',
  'jeton-3': 'N° 3. Une date gravée au clou. C’était dans un mois.',
  'jeton-4': 'N° 4. Il sent le savon. Quelqu’un le lavait avec le linge.',
  'jeton-5': 'N° 5. Deux trous. Il le portait au cou, parce qu’il perdait tout.',
  'jeton-6': 'N° 6. Au dos, un tout petit cheval.',
  'jeton-7': 'N° 7. Tordu, puis redressé avec beaucoup de soin.',
  'jeton-8': 'N° 8. Il y a une trace de dents. Il avait seize ans, il avait peur, il ne l’a dit qu’au jeton.',
  'jeton-9': 'N° 9. Tout neuf. C’était son premier jour.',
  'jeton-10': 'N° 10. Un ruban noué dans le trou. Bleu. Il a déteint.',
  'jeton-11': 'N° 11. Le chiffre est gravé deux fois. Son frère avait le même. On n’a jamais su à qui était lequel.',
  'jeton-12': 'N° 12. Rien de spécial. Un jeton. Il manque à quelqu’un.',
};
export const TOKEN_IDS = Object.keys(TOKENS);

/** Les treize lampes des fondateurs : une par personne, un morceau de la marche par lampe. `who` : sa silhouette. */
export const LAMPS = {
  'lampe-1': { who: 0, title: 'La première lampe', lines: ['« On a compté. Treize. On a recompté, lentement, pour être plus. »', '« On était toujours treize. Alors on a décidé que treize, c’était beaucoup. »'] },
  'lampe-2': { who: 1, title: 'La deuxième lampe', lines: ['« On a tapé sur le tuyau. Trois coups, une pause. Toutes les heures. Celui qui avait la montre pleurait un peu en la remontant. »', '« Au-dessus, les deux premiers jours, ça répondait. »'] },
  'lampe-3': { who: 2, title: 'La troisième lampe', lines: ['« Le troisième jour, ça n’a plus répondu. »', '« Personne ne l’a dit. On a continué de taper, pour ne pas avoir à le dire. »'] },
  'lampe-4': { who: 3, title: 'La quatrième lampe', lines: ['« On a trouvé un mur. Du beau travail. Le mortier était encore frais, j’y ai laissé la marque de ma main. »', '« On aurait pu pousser. J’y pense tous les soirs. On ne s’est même pas mis en colère. On a dit : “Ils ont dû se tromper.” »'] },
  'lampe-5': { who: 4, title: 'La cinquième lampe', lines: ['« Le cheval nous avait laissé son avoine. Il s’était couché à côté, bien droit. »', '« On a mangé tout doucement, pour ne pas le réveiller. »'] },
  'lampe-6': { who: 5, title: 'La sixième lampe', lines: ['« L’eau, on la buvait sur la pierre. Ça a un goût de sou. »', '« Le petit demandait ce qu’on mangerait en rentrant. On a fait le menu. On l’a refait tous les jours. À la fin, il y avait onze desserts. »'] },
  'lampe-7': { who: 6, title: 'La septième lampe', lines: ['« On a soufflé douze lampes pour en garder une. À chaque lampe, on disait son prénom. »', '« Dans le noir, il faut dire son prénom souvent. Sinon il s’en va, lui aussi. »'] },
  'lampe-8': { who: 7, title: 'La huitième lampe', lines: ['« J’ai chanté. Pas bien. J’ai chanté ce qu’on chante quand on est en bas : “Du fond de la détresse, je crie vers toi.” »', '« On la chantait vers le haut. C’était pour qu’on nous entende. C’était seulement pour ça. »'] },
  'lampe-9': { who: 8, title: 'La neuvième lampe', lines: ['« Le douzième jour, quelqu’un a répondu. »', '« Ça venait d’en dessous. On a eu très peur. Et puis on a remarqué qu’il chantait juste. »'] },
  'lampe-10': { who: 9, title: 'La dixième lampe', lines: ['« Quand on ne pouvait plus marcher, on s’est réveillés plus loin. Plusieurs fois. »', '« On n’a jamais vu qui nous portait. On a dit merci dans le noir. Ça a fait un petit bruit, comme quelqu’un qui ne sait pas quoi faire de ses mains. »'] },
  'lampe-11': { who: 10, title: 'La onzième lampe', lines: ['« On a trouvé une grotte avec de la lumière dedans. Des champignons. C’était presque joli. »', '« Quelqu’un a dit : “On s’arrête un peu.” On s’est arrêtés un peu. J’ai des arrière-petits-enfants. »'] },
  'lampe-12': { who: 11, title: 'La douzième lampe', lines: ['« J’ai écrit sur le mur, pour prévenir : NE RESTE RIEN. Une goutte est tombée au milieu. »', '« On a lu ce qui restait. On a ri, mais on a ri ! Et puis on s’est dit que ça ferait un joli nom. »'] },
  'lampe-13': { who: 12, title: 'La treizième lampe', lines: ['« On a appris la chanson aux enfants. On la chantait vers le haut. Eux, ils étaient petits : ils la chantaient vers nos pieds. On a trouvé ça mignon. On n’a pas pensé que quelqu’un, en dessous, croirait que c’était pour lui. »', '« Si tu trouves cette lampe : on était treize à remonter le couloir. On a toujours mis quatorze bols. »'] },
};
export const LAMP_IDS = Object.keys(LAMPS);
