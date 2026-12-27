// Les versions de Nétherion, la plus récente d'abord. Le jeu en tire la page
// « Nouveautés », et GitHub le texte de chaque version (voir .github/workflows/pc.yml).
// Sortir une version PC : ajouter une entrée ici, puis mettre le même numéro dans pc/package.json.
export const DOWNLOADS = { windows: 'https://netherion.vercel.app/telecharger/windows', linux: 'https://netherion.vercel.app/telecharger/linux' };      // voir api/telecharger.js

export const RELEASES = [
  {
    version: '4.11.0', title: 'Quelqu’un, une lampe à la main',
    news: [
      'Une nouvelle ouverture : quelqu’un vous attend dans le noir, une lampe à la main. On ne voit presque rien, mais on sait enfin qui l’on est, et quoi faire. On se reverra à la fin.',
      '« Jusqu’ici… » : après une absence, le jeu rappelle en trois phrases où vous en étiez, ce que vous veniez d’apprendre, et ce que vous alliez faire.',
      'La page Histoire, dans le carnet : ce que l’on sait, qui est qui, et les questions encore ouvertes. Elle s’écrit à mesure, et ne dévoile jamais la suite.',
      'Après chaque gardien, ceux d’autrefois reviennent un instant, et l’on apprend clairement ce qu’il portait.',
      'Les quêtes d’à-côté parlent tout bas : elles s’annoncent en commençant et en finissant, et laissent l’histoire passer devant.',
    ],
  },
  {
    version: '4.10.0', title: 'Le Puits sans fond',
    news: [
      'Le Puits sans fond, dès le menu : on descend, salle après salle, et ça ne s’arrange jamais. Entre deux étages, une carte à choisir parmi trois : un pouvoir, une arme, un talisman. Tomber ramène en haut ; le record, lui, reste.',
      'Une seule vie : toute l’histoire, sans filet. Tomber laisse une tombe avec votre prénom, votre temps, et celui qui vous a eu.',
      'Poings nus : aucune arme, jamais. On gagne en parant, et en renvoyant ce qui vole.',
      'Les malédictions : la Soif, la Hâte, le Verre, le Noir, la Meute, la Fidèle, l’Avare. Plus on en prend, plus le royaume paie.',
      'Nouvelle partie + : une histoire finie se recommence avec ses armes et ses talismans. En face, des ennemis aguerris, et des gardiens qui ont appris de nouvelles attaques.',
      'Sept exploits et sept parures de plus, pour ceux qui remontent.',
      'Corrigé : basculer à l’Envers ne vide plus la salle. Coffres, lanternes et décor sont toujours là, au plafond. Et les ennemis restent où vous les avez laissés : les morts aussi.',
      'L’Envers ne triche plus : voiles, cicatrices, herses et autres obstacles barrent aussi le plafond. Il faut le pouvoir, d’un côté comme de l’autre. Même la cicatrice des Mines ne se saute plus.',
      'Grand Mélange : une partie commencée garde ses cachettes et se finit toujours. Une graine d’avant, replantée, donne un autre mélange.',
      'Corrigé : sur un petit écran, le haut de certains menus restait hors d’atteinte.',
    ],
  },
  {
    version: '4.9.0', title: 'Le Grand Mélange',
    news: [
      'Le Grand Mélange : une nouvelle façon de jouer, à choisir en commençant une partie. Coffres, autels, éclats, bocaux : n’importe quoi peut contenir n’importe quoi. Un pouvoir, une arme, un talisman, un chapeau. Et on peut toujours aller au bout.',
      'Chaque mélange a sa graine, quelques mots à retenir. Donnez-la à un ami : il jouera exactement la même partie que vous.',
      'Le bestiaire : une page de plus dans le carnet. Tous ceux que vous croisez y bougent, avec leur histoire, ce qui les trahit, et combien vous en avez vaincu.',
      'Deux exploits, et deux manteaux à gagner : celui d’Arlequin et celui du naturaliste.',
      'Corrigé : huit souvenirs flottaient au-dessus du vide, et personne ne pouvait les ramasser. Ils s’attrapent maintenant au vol, et se racontent à l’atterrissage. Les cent pour cent sont enfin possibles.',
    ],
  },
  {
    version: '4.8.1', title: 'Le treizième coup',
    news: [
      'La Rivelaine tient sa promesse : elle repousse moins, et son coup chargé rattrape l’ennemi pour faire éclater toutes ses fêlures.',
    ],
  },
  {
    version: '4.8.0', title: 'Le treizième coup',
    news: [
      'Cinq armes à trouver, chacune avec sa façon de jouer. L’Arc-harpe tire, et chaque flèche est une note. La Rivelaine fêle, puis fait tout éclater. L’Encensoir met le feu et tourne autour de vous. Le Cadran se lance et se rattrape au vol. L’Archet se joue en mesure.',
      'Quatre pouvoirs cachés, sans une touche de plus. La Gerbe : haut et Onde. Le Glas : en l’air, bas et Onde. La Faille : bas et Griffe, puis encore pour y revenir. Le Ricochet : « Agir » maintenu en l’air, près d’un tir, d’un ennemi ou d’une luciole.',
      'Le Treizième Coup : une aiguille fait le tour de votre arme. Variez les gestes et parez, elle court. À midi, le prochain coup chargé est une tempête.',
      'La Relève : changez d’arme au milieu d’un enchaînement, la nouvelle arrive déjà lancée.',
      'L’Envolée : un coup chargé vers le haut envoie les ennemis légers en l’air. À vous de les y garder.',
      'Dix cachettes neuves dans des régions que vous croyiez connaître : cherchez les lucioles, et les dalles qui sonnent creux.',
      'Trois talismans de plus, et une page « Le métier » dans le carnet, avec une démonstration de chaque geste.',
      'Votre partie en cours a déjà tout ça : le journal vous dira où commencer.',
    ],
  },
  {
    version: '4.7.1', title: 'Se relever',
    news: [
      'Sur PC, l’installation ne s’arrête plus sur « Échec de désinstallation des anciens fichiers d’application : 2 ». Si un fichier est encore occupé, elle ferme ce qui reste du jeu, patiente, puis installe.',
      'Et si elle a vraiment besoin de vous, elle dit quel fichier bloque et quoi faire.',
    ],
  },
  {
    version: '4.7.0', title: 'Se relever',
    news: [
      'Se soigner en plein combat : gardez « Agir » appuyé (E au clavier, Y ou Triangle à la manette, le cœur au téléphone). L’Echo redevient de la vie.',
      'Plus besoin de s’arrêter d’abord : Eon s’immobilise tout seul. Un saut, une esquive, une parade ou un coup d’épée reprend la main aussitôt.',
      'C’est plus rapide, et un coup reçu avant la fin interrompt le soin sans vous coûter d’Echo.',
      'Le soin grandit avec votre vie : au moins 32 points, puis presque un tiers de la jauge.',
      'Il marche dès la première arme, sans attendre l’Onde spectrale.',
      'Un cœur à côté des pouvoirs s’allume quand vous pouvez vous soigner, et bat quand c’est urgent. Un cercle autour d’Eon montre où en est le soin.',
      'Une leçon de plus à l’entraînement, et un rappel la première fois que vous en avez besoin.',
      'Au téléphone, une annonce d’exploit ne cache plus Eon.',
    ],
  },
  {
    version: '4.6.0', title: 'Les petites choses',
    news: [
      'Eon ne disparaît plus dans la lumière des lanternes : on voit enfin son visage quand il s’y repose.',
      'Chacun a son ombre sous les pieds. En l’air, elle dit où vous allez retomber.',
      'L’eau fait des ronds quand on y marche, et Eon s’y reflète.',
      'Fougères, roseaux et champignons plient à votre passage, puis se redressent.',
      'Des scarabées et des souris vaquent un peu partout. Ils ne vous veulent aucun mal, et ils n’ont pas confiance.',
      'Les plafonds gouttent, le froid fait de la buée, et la poussière des pas prend la couleur du sol.',
      'Regardez dans la roche, sous vos pieds : il y a des choses, là-dedans.',
      'Le cadre remonte quand il n’y a que de la pierre sous Eon : plus de décor, moins de noir.',
      'Le nom des régions a sa propre entrée, et les pouvoirs s’effacent quand tout est calme.',
      'Une annonce ne passe plus devant une inscription, et la carte ne cache plus Eon derrière son titre.',
    ],
  },
  {
    version: '4.5.0', title: 'La vaisselle',
    news: [
      'Perdu ? La carte plante un fanion sur la prochaine étape et explique par où passer. Le journal et Dame Mitaine aussi.',
      'Tomber trop tôt dans les Mines n’est plus un piège : le puits se remonte d’un simple saut, et un passage fermé dit quel pouvoir il attend.',
      'La carte vous ramène à n’importe quelle lanterne allumée, d’où que vous soyez. Sauf en plein combat.',
      'Les commandes répondent plus vite, et un bouton de manette pressé en plein choc n’est plus jamais perdu.',
      'Garder le saut appuyé suffit pour aller haut et loin. Plus besoin de Maj. Un appui bref reste un petit saut.',
      'Les ennemis soufflent entre deux attaques, et n’attaquent plus tous en même temps. Touché, vous avez le temps de vous reprendre.',
      'Des gardiens plus justes : ils préparent leurs coups plus longtemps, soufflent davantage, frappent moins fort, et vous rendent un peu de vie à chaque changement de phase. Plus ils vous battent, mieux vous encaissez. En Abîme, rien ne change.',
      'Des touches mieux rangées. Clic droit : parer. R : l’Onde. C : la Griffe. A : la Vision. W : le Double. T : le canari. À la manette, la Griffe passe sur la gâchette gauche. Les touches que vous aviez choisies ne bougent pas.',
      'Face à un ennemi, l’esquive part dès que vous appuyez sur Maj. Et une option pour courir tout le temps.',
      'Dans la boutique et le carnet, un article se choisit d’un clic. La souris n’en change plus en passant.',
      'Réparé : passer très vite la scène de victoire d’un gardien pouvait figer le jeu.',
      'Les coiffes, les halos et les compagnons bougent quand vous marchez. Certains perdent même quelques plumes.',
      'Réparé : le chapeau se décalait de la tête quand Eon regardait à gauche. Certains ennemis aussi étaient dessinés à côté de l’endroit où ils se tenaient.',
      'Les jarres, les tonneaux et les caisses se cassent, et il y a des grelots dedans. Parfois un magot, parfois un peu de vie. Tout est réparé au prochain repos. On ne sait pas par qui.',
      'Un exploit de plus, pour ceux qui ne laissent rien debout.',
    ],
  },
  {
    version: '4.4.0', title: 'Pas de deux',
    news: [
      'La parade : une étoile d’or s’allume sur l’ennemi, vous frappez du poing au même instant, et son coup lui revient. Touche F, bouton LB, ou le poing sur téléphone.',
      'Un projectile paré repart et explose. Les parades d’affilée frappent de plus en plus fort, et chacune rend un peu de vie.',
      'Pas d’étoile, pas de parade : ce coup-là s’esquive.',
      'La Griffe dimensionnelle change de place : touche T, ou clic du stick droit. Vos réglages à vous ne bougent pas.',
      'Une sixième leçon dans le petit entraînement, et deux exploits de plus.',
      'Réparé : le Double pouvait dérégler l’énergie Echo, et un projectile rendu pouvait figer un combat de gardien.',
    ],
  },
  {
    version: '4.3.0', title: 'La Longue Nuit',
    news: [
      'La Longue Nuit : tous les gardiens que vous avez vaincus, à la file, contre la montre. Et pour ceux que ça n’a pas calmés, la Nuit noire.',
      'Trente-quatre exploits, gardés d’une partie à l’autre, dont quatre cachent une parure. Un chrono se règle dans les options.',
      'Six nouveaux ennemis qui ne ressemblent pas à des ennemis : une urne, un lustre, un chat, une chouette, un étai et un sablier. Méfiez-vous des meubles.',
      'Chaque pouvoir et chaque gardien a maintenant sa propre magie, dessinée d’après une trentaine d’effets d’Effekseer.',
      'Les combats de gardiens rejoués avec une vraie basse et une batterie énorme. Et chaque région a son instrument à elle.',
    ],
  },
  {
    version: '4.2.0', title: 'Ceux qui tiennent encore',
    news: [
      'Les gardiens font enfin honneur à leur nom : entrée en lettres gravées, changements de phase qui éclatent, dernier coup au ralenti. Et un grand moment inédit pour ceux de l’acte I.',
      'Dans chaque combat de gardien, un groupe de rock rejoint l’orchestre. La musique saute à la reprise quand il change de phase.',
      'L’épée renvoie tout ce qui vole à son envoyeur. Au tout dernier moment, c’est un renvoi parfait. Certains gardiens vous renvoient la balle.',
      'Neuf champions cachés dans les régions : un nom, une musique, un tour bien à eux, et une parure introuvable en boutique.',
      'Un petit entraînement juste après la première épée : cinq leçons, qu’on peut passer ou reprendre.',
      'De vrais sorts en pixels : sceaux, colonnes de lumière, gerbes et étoiles, dessinés d’après des effets d’Effekseer.',
    ],
  },
  {
    version: '4.1.0', title: 'On y voit plus clair',
    news: [
      'Les régions trop sombres se lisent enfin : les Mines, la Ville sans Fenêtres, le Quartier Muré et une dizaine d’autres ont été repeintes.',
      'Chaque région a sa lanterne et sa stèle : un bonhomme de neige aux Corons, une main dans l’Envers, un chat sous le réverbère de la Ville.',
      'La Plongée marche enfin : on nage aussi longtemps qu’on veut dans la Mer Noire, au lieu d’être repêché aussitôt.',
      'Plus aucun ennemi ne campe au pied d’une lanterne.',
      'Le nom des régions se lit sur n’importe quel décor.',
      'Les murs du Clocher et des Corons n’ont plus de trous.',
    ],
  },
  {
    version: '4.0.0', title: 'La chanson entière',
    news: [
      'Les actes III et IV : la suite, et la vraie fin de l’histoire. Quelqu’un a répondu aux trois coups.',
      'Sept régions neuves, dont une qui se visite à deux époques, et une autre la tête en bas.',
      'Cinq pouvoirs : se balancer à un anneau, nager dans la pierre, passer d’aujourd’hui à autrefois, confier un message à un canari, et marcher au plafond.',
      'Sept gardiens, douze ennemis, et des combats dont la musique change à chaque phase.',
      'Treize lampes cachées dans tout le royaume, anciennes régions comprises. Tant qu’il en manque une, on cherche.',
      'Dix-huit musiques jouées avec de vrais instruments, autour de deux chansons qui existent pour de bon.',
      'Une histoire bâtie sur des faits réels. La dernière page dit lesquels.',
      'L’Enfant te demande ton prénom. Il ne l’oubliera pas.',
      'Eon n’a toujours pas de voix, mais il répond : par gestes, dans une soixantaine de conversations.',
      'La lame souffle un instant après chaque enchaînement, et rien ne peut toucher Eon pendant trois secondes quand il revient à la lanterne.',
    ],
  },
  {
    version: '3.0.0', title: 'La Treizième Heure',
    news: [
      'L’acte II : l’histoire continue après la fin. Le cadran a sonné un coup de trop.',
      'Cinq régions neuves : les Hauts Vents, le Grand Rouage, la Ville sans Fenêtres, le Théâtre des Ombres, et une porte devant laquelle tu es déjà passé.',
      'Quatre pouvoirs : planer, arrêter le temps, porter une flamme, jouer à deux tout seul. Ils rouvrent aussi les anciennes régions.',
      'Cinq gardiens, huit ennemis, quatre rencontres, et des lettres en retard de cent ans.',
      'Des petites voix enfermées dans des bocaux, un peu partout. Le chœur les attend.',
      'Dix musiques, vingt et un cosmétiques, de nouveaux talismans.',
      'Tes parties sont maintenant sous scellés : ce qui a été modifié hors du jeu ne compte plus. Tes anciennes parties continuent.',
    ],
  },
  {
    version: '2.1.0', title: 'Nétherion s’installe',
    news: [
      'Un installateur : un double-clic, et le jeu est sur le bureau.',
      'Les mises à jour arrivent toutes seules pendant que tu joues.',
      'Un nouvel éclairage : chaque flamme a sa couleur, les pierres du relief, et tout ce qui bouge fait de l’ombre.',
      'Des halos autour de ce qui brille, et une image nette jusqu’en 4K.',
      'Si ton PC peine, le jeu s’allège tout seul et s’en souvient.',
      'F12 prend une photo du jeu et la range dans tes images.',
      'Tes parties sont copiées chaque jour : on peut revenir en arrière.',
      'La manette fait tout, des menus jusqu’à la boutique.',
    ],
  },
];
