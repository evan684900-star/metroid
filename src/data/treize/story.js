// Ce que raconte la treizième heure : arrivées, souvenirs, objets, lettres.
export const WELCOME = {
  vents: { look: [30, -10], lines: ['De l’air. Du vrai, avec une odeur de savon.', 'Quelqu’un, ici, faisait la lessive. Beaucoup de toutes petites lessives.'] },
  rouage: { look: [26, -4], lines: ['Tout tourne. Rien n’avance.', 'C’est ici qu’on fabriquait les heures. Il y en a une de trop.'] },
  ville: { look: [24, -4], lines: ['Mille maisons, et pas une fenêtre.', 'On les a murées de l’intérieur.'] },
  theatre: { look: [26, -3], lines: ['La salle est pleine. Personne n’applaudit.', 'C’est peut-être parce que personne n’a de mains.'] },
  chambre: { look: [26, -6], lines: ['Un couloir, avec des traits de crayon sur le mur. Un par année.', 'Il y en a sept.'] },
};

export const MEMORIES = {
  'm-draps': { title: 'Les petits draps', lines: ['Une nourrice étend des draps minuscules. Elle souffle dessus pour qu’ils sèchent avant le soir.', '« Encore ? — C’est la rosée, Majesté. » Il n’y a jamais eu de rosée, à Nétherion.'] },
  'm-cerfs': { title: 'Sept cerfs-volants', lines: ['Sept cerfs-volants, un par année. Le dernier est plus grand que celle qui le tient.', '« S’il m’emporte, tu cours ? — Un roi ne court pas », dit le roi. Il court déjà.'] },
  'm-fenetre': { title: 'L’heure d’aérer', lines: ['La nourrice ouvre tout. Le vent entre, et avec lui une chanson qui monte de très bas.', 'Dans le petit lit, quelqu’un fait la deuxième voix, sans y penser.'] },
  'm-remontoir': { title: 'Une heure de plus', lines: ['Le roi parle tout bas. L’Horloger note, puis raye ce qu’il vient de noter.', '« Et où voulez-vous que je la mette, cette heure ? — Derrière les autres. Là où on ne regarde pas. »'] },
  'm-treizieme': { title: 'La treizième roue', lines: ['La dernière roue entre en place. Dans tout le royaume, des gens s’arrêtent au milieu d’un prénom.', 'Une femme regarde une toute petite chaussure, dans sa main. Elle la range avec les chiffons.'] },
  'm-apprenti': { title: 'L’apprentie', lines: ['Une petite main tient la lampe pendant qu’un vieil homme règle un ressort.', '« Et celle-là, elle sert à quoi ? — À rien. — Alors c’est ma préférée. »'] },
  'm-fenetres': { title: 'La brique de travers', lines: ['On mure la dernière fenêtre. Le maçon laisse une brique de travers, exprès.', 'Le lendemain, la brique est droite. Personne n’a rien dit. Tout le monde a entendu.'] },
  'm-lampes': { title: 'Quarante réverbères', lines: ['Un homme allume quarante réverbères, chaque soir, quelqu’un perché sur ses épaules.', 'Au quarantième, elle souffle dessus. Il rallume. Elle souffle. Ils rentrent très tard.'] },
  'm-jaune': { title: 'Le jaune', lines: ['Une enfant demande au marchand de couleurs : « C’est quoi, le jaune ? »', '« C’est ce qu’il y avait dans les fenêtres. » Elle en prend tout un pot.'] },
  'm-escalier': { title: '« L’Escalier »', lines: ['Une pièce en un acte. Un seul personnage monte des marches peintes, et ne redescend pas saluer.', 'Le roi se penche vers la reine : « Où est-ce que ça mène ? — Elle n’a pas voulu me le dire. »'] },
  'm-place': { title: 'La place gardée', lines: ['Au premier rang, une place est gardée par un chapeau.', 'Le roi arrive à la dernière réplique. La petite salue très bas. Pas vers la salle : vers le chapeau.'] },
  'm-fils': { title: 'Les fils', lines: ['Maître Fil coupe les ficelles de ses marionnettes, une à une, sans les regarder.', '« Obéir, dit-il, je sais faire. C’est de le leur apprendre qui était long. »'] },
  'm-derniere-nuit': { title: 'Mm', lines: ['« Je descends juste leur dire bonne nuit. » Le roi lit un rapport. Il dit : « Mm. »', 'Une heure plus tard, il donne l’ordre de fermer tous les passages.'] },
};

export const OBJECTS = {
  chausson: { name: 'Chausson de laine', text: 'Un seul. Il tient dans ta paume. L’autre est parti vivre sa vie.', late: true },
  dent: { name: 'Dent de la petite roue', text: 'Depuis qu’il lui en manque une, elle court. L’Horloger appelait ça la jeunesse.', late: true },
  allumettes: { name: 'Boîte d’allumettes', text: 'Il en reste treize. Sur la boîte, quelqu’un a dessiné une fenêtre.', late: true },
  marionnette: { name: 'Marionnette sans fils', text: 'Une petite couronne, un manteau bleu. Elle a ton air de ne pas savoir quoi dire.', late: true },
  'lettre-a': { name: 'Un cube : A', text: 'Mordillé sur trois coins. Le quatrième a résisté.', late: true },
  'lettre-u': { name: 'Un cube : U', text: 'Dans le creux de la lettre, au crayon, quelqu’un a dessiné un sourire.', late: true },
  'lettre-b': { name: 'Un cube : B', text: 'Roussi d’un côté. On l’avait posé contre la lampe, pour lire dessous.', late: true },
  'lettre-e': { name: 'Un cube : E', text: 'Dans la pile, il était toujours tout en haut. C’est lui qui tombait en premier.', late: true },
  aube: { name: '« L’Escalier »', text: 'Un escalier qui monte, un rond jaune. Au dos : « Je reviens te raconter. »', late: true },
};

/** Les quatre lettres : qui les garde, et où en chercher la porte. */
export const KEEPERS = {
  nourrice: { letter: 'lettre-a', trail: 'Dans la Forêt des Murmures, tout en haut, une porte peinte sent la lessive.', found: 'Un A, mordillé. La Nourrice l’avait cousu dans son tablier.' },
  horloger: { letter: 'lettre-u', trail: 'Derrière la Cathédrale Noire, quelqu’un remonte encore le royaume.', found: 'Un U. L’Horloger s’en servait pour caler son établi.' },
  allumeur: { letter: 'lettre-b', trail: 'Au fond du Reliquaire, une porte a été dessinée à la suie.', found: 'Un B. L’Allumeur le gardait dans sa lanterne, à la place du feu.' },
  'maitre-fil': { letter: 'lettre-e', trail: 'Dans le Royaume Déchu, un rideau peint bouge un peu quand on passe.', found: 'Un E. Maître Fil lui avait donné un petit rôle.' },
};
export const KEEPER_ORDER = Object.keys(KEEPERS);
