// Les versions de Nétherion, la plus récente d'abord. Le jeu en tire la page
// « Nouveautés », et GitHub le texte de chaque version (voir .github/workflows/pc.yml).
// Sortir une version PC : ajouter une entrée ici, puis mettre le même numéro dans pc/package.json.
export const DOWNLOADS = { windows: 'https://netherion.vercel.app/telecharger/windows', linux: 'https://netherion.vercel.app/telecharger/linux' };      // voir api/telecharger.js

export const RELEASES = [
  {
    version: '4.5.0', title: 'La vaisselle',
    news: [
      'Les jarres se cassent, et il y a des grelots dedans. Les tonneaux et les caisses aussi.',
      'Une sur huit environ cache un vrai magot. Blessé, on y trouve parfois un peu de vie.',
      'Il y en a dans toutes les régions, surtout dans les coins où l’on ne va que par curiosité.',
      'Tout est réparé quand vous vous reposez à une lanterne. On ne sait pas par qui.',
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
