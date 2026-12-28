# Nétherion

Metroidvania 2D en pixel art, jouable [dans le navigateur](https://netherion.vercel.app) ou
[installé sur PC](https://github.com/evan684900-star/metroid/releases/latest), ou posé sur l'écran
d'accueil d'un téléphone, [entier et sans réseau](docs/POCHE.md). Tu incarnes **Eon**,
qui s'éveille dans les ruines d'un royaume souterrain réduit au silence.

État du projet : **quatre actes jouables, du réveil à la vraie fin**. *Le Grand Silence* : sept régions,
cinq boss, deux fins. *La Treizième Heure* : cinq régions, quatre pouvoirs, cinq gardiens. *Là-haut* :
quatre régions, trois pouvoirs, quatre gardiens. *La chanson entière* : trois régions, deux pouvoirs, trois
gardiens et treize lampes à retrouver. Autour : une marchande, treize armes, quatre pouvoirs cachés, une quarantaine de talismans, une
garde-robe de plus de cent pièces, un carnet qui raconte l'histoire à mesure qu'on la vit, son bestiaire, un mode où tout change de place, trois parties sauvegardées et des commandes réglables. La
version PC a ses propres lumières et se met à jour toute seule : voir [docs/PC.md](docs/PC.md). Reste la
revue des modèles.

L'histoire s'appuie sur des faits réels : la catastrophe de Courrières (1906), et les plus vieilles voix
jamais enregistrées (1860). Les sources sont dans [docs/SAGA.md](docs/SAGA.md#ce-que-lhistoire-raconte-vraiment).
Le cahier des charges est dans [docs/CONCEPTION.md](docs/CONCEPTION.md), l'histoire entière dans
[docs/SAGA.md](docs/SAGA.md) (elle gâche tout), les protections dans [docs/TRICHE.md](docs/TRICHE.md).

## Lancer le jeu

Il faut [Node.js](https://nodejs.org) 18 ou plus récent. Rien d'autre à installer :

```sh
npm start
```

puis ouvrir <http://localhost:8080>. Dans un environnement en ligne (Codespaces,
Gitpod, StackBlitz...), lancer la même commande et ouvrir le port 8080 proposé.

Ouvrir `index.html` par un double-clic ne marche pas : les navigateurs refusent
les modules JavaScript sans serveur.

Pour le mettre en ligne, on prépare d'abord la version des joueurs, où tout le code tient dans un
seul fichier fermé, puis on dépose le dossier `dist` sur un hébergement statique. Vercel le fait
tout seul à chaque envoi.

```sh
npm ci && npm run build
```

## Commandes

Celles du départ : tout se change dans Options, Commandes, au clavier, à la souris et à la manette.

| Action | Clavier et souris | Manette | Tactile |
|---|---|---|---|
| Se déplacer | Q / D ou ← / → | stick ou croix | pouce gauche, n'importe où à gauche |
| Courir | Maj maintenu (ou tout le temps : Options, Jeu) | stick à fond, ou clic du stick gauche | stick poussé à fond |
| Sauter, double saut | Espace (garder appuyé = plus haut et plus loin) | A | bouton ailes |
| Descendre d'une plateforme | S ou ↓ | bas | stick vers le bas |
| Grimper d'un rebord | Z, ↑ ou Espace | haut ou A | stick vers le haut |
| Esquiver, puis Dash abyssal | Maj en appui bref, ou L | B | bouton capuchon |
| Attaquer | clic gauche ou J | X | bouton de l'arme |
| Coup vers le haut, vers le bas | Z ou S + attaque | croix + X | stick + arme |
| Coup chargé | attaque maintenue, puis relâchée | X maintenu | arme maintenue |
| Relève : la nouvelle arme arrive déjà lancée | changer d'arme en plein enchaînement | pareil | pareil |
| Treizième Coup | douze coups variés, puis un coup chargé | pareil | pareil |
| Renvoyer un projectile | une attaque, au bon moment | X | bouton de l'arme |
| Parer, quand une étoile d'or s'allume sur l'ennemi | clic droit ou F | LB | bouton poing |
| Changer d'arme | molette, 1 à 4 ou G | clic du stick droit | toucher l'arme, en haut à gauche |
| Casser une jarre, un tonneau, une caisse | n'importe quel coup | X | bouton de l'arme |
| Interagir | E | Y | main (apparaît à côté d'un objet) |
| Changer l'Echo en vie | E maintenu | Y maintenu | cœur maintenu (apparaît si tu es blessé) |
| Onde spectrale | R ou K | RB | son icône |
| Gerbe, Glas (pouvoirs cachés) | Z ou, en l'air, S + Onde | haut ou bas + RB | stick + icône de l'Onde |
| Griffe dimensionnelle | C | gâchette gauche | son icône |
| Faille, puis y revenir (pouvoir caché) | S + Griffe | bas + gâchette gauche | stick + icône de la Griffe |
| Ricochet (pouvoir caché) | E maintenu en l'air, près d'un tir, d'un ennemi ou d'une luciole | Y maintenu | main maintenue |
| Vision des souvenirs | A | gâchette droite | son icône |
| Suspens, qui arrête le temps (acte II) | X | stick droit vers le haut | son icône |
| Double (acte II) | W | stick droit vers le bas | son icône |
| Planer (acte II) | Espace maintenu en tombant | A maintenu | bouton ailes maintenu |
| S'accrocher à un anneau (acte III) | E, en l'air | Y | main |
| Plonger dans le schiste (acte III) | Maj en appui bref, vers lui | B, vers lui | bouton capuchon |
| Basculer autrefois, ou à l'envers (actes III et IV) | V | stick droit vers la gauche | son icône |
| Envoyer le canari (acte IV) | T (avec Z ou S : en haut, en bas) | stick droit vers la droite | son icône |
| Carte | Tab ou M | Select (Vue) | bouton carte |
| Savoir où aller | la carte : le fanion rouge | pareil | pareil |
| Carnet : quêtes, histoire, inventaire, armes, pouvoirs, talismans, garde-robe | I | menu pause | menu pause |
| Voyager vers une autre lanterne | la carte, une lanterne allumée, puis « Voyager » | pareil | pareil |
| Regarder plus haut, plus bas | Z ou S maintenu, à l'arrêt | croix ou stick maintenu | stick maintenu |
| Pause | Échap ou P | Start | bouton pause |
| Passer une cinématique | n'importe quelle touche, deux fois | A, deux fois | deux touches sur l'écran |

Au doigt, la taille des boutons et les vibrations se règlent dans les options.

## Sauvegarde et options

La partie s'enregistre toute seule dans le navigateur (`localStorage`) : aux lanternes, dans les menus,
au calme et en fermant la page. On reprend à l'endroit exact. Il y a **trois parties** ; « Emporter »
en donne le texte, à coller sur un autre appareil.

En commençant une partie, on choisit **l'histoire** ou **le Grand Mélange** : dans le second, chaque cachette
peut donner n'importe quoi (pouvoir, arme, talisman, vêtement, grelots), et la partie reste toujours
finissable. La même graine donne la même partie, chez n'importe qui.

« Corser la partie » ajoute des règles, dans les deux : **une seule vie**, **poings nus**, et sept **malédictions**
qui rapportent d'autant plus qu'on en prend. Une histoire finie ouvre la **Nouvelle partie +**. Au menu,
**le Puits sans fond** est une partie à part : une descente d'étage en étage, sans toucher aux trois parties.

Les options règlent la difficulté, les conseils, la taille du texte, le volume général, la musique,
les effets sonores, le plein écran, la finesse de l'image, les lumières, les particules, les
secousses, la luminosité et le compteur d'images.

Trois difficultés, à changer quand on veut dans les options : **Balade**, **Aventure**, **Abîme**.

## Organisation du code

```
index.html          structure de la page et des menus
css/style.css       interface
src/main.js         démarrage
src/app/            enchaînement titre → menu → ouverture → jeu → pause → fin
src/core/           moteur : entrées, son, sauvegarde, options, affichage, fluidité
src/data/           tout l'équilibrage : Eon, armes, pouvoirs, ennemis, difficulté, quêtes, air des régions
  rooms/              le plan et le contenu de chaque salle
  dialogues.js, story.js   tout ce qui se lit
  replies.js               ce qu'Eon répond par gestes, et la scène du prénom
  treize/             l'acte II : ennemis, gardiens, rencontres, courrier, petites voix
  saga/               les actes III et IV : ennemis, gardiens, rencontres, jetons, lampes
  talismans.js, wardrobe.js, dyes.js   ce que vend Dame Mitaine
  mix/                le Grand Mélange : cachettes, lots, tirage, et la logique qui le garde finissable
  bestiary.js         ce qu'on sait de chaque créature et de chaque gardien
src/entities/       ce qui agit dans le monde
  player/             Eon : déplacements, armes, vie et Echo, pouvoirs
  foes/               ennemis et projectiles
  bosses/             les dix-sept gardiens, un fichier chacun (`saga/` : ceux des actes III et IV)
  people/             ceux à qui l'on parle
  barriers/           ronces, voiles, cicatrices, herses, murs oubliés, grilles d'arène
  props/              lanternes, reliques, Grande Porte, trône
src/systems/        règles du jeu : combat, arènes, pièges, conseils, musique, récit, exploration
src/world/          terrain, lumière, eau, air, caméra, décor, vision, dalles, nacelles, balanciers
src/life/           ce qui vit tout seul : écharpe, bannières, oiseaux, souvenirs
src/cinema/         metteur en scène et cinématiques
src/scenes/         scènes Phaser : chargement, titre, ouverture, jeu
src/ui/             menus, options, parties, carte, dialogues, jauges, commandes tactiles
  notebook/           le carnet : une page par fichier
  shop/               la boutique de Dame Mitaine
src/art/            découpe et effets des images, emblèmes (et overrides.js pour remplacer une planche)
assets/             images, musique, bruitages et polices
tools/              ateliers qui fabriquent les images, les sons et les polices, et vérifient le monde
tests/              le robot qui joue, et le calcul qui vérifie le monde
vendor/             Phaser 4.2.1 (licence incluse)
```

## Tests

```sh
npm run test:monde     # quelques minutes : le monde est-il finissable ? (un mot à la suite : cette question seulement)
npm test               # le robot joue tout le jeu dans un vrai navigateur
npm test -- gardien    # un ou plusieurs scénarios seulement
npm run test:hasard    # un somnambule appuie sur tout, partout, en accéléré
npm run test:poche     # un iPhone, l'écran d'accueil, et plus de réseau : le jeu tient-il dans la poche ?
npm run test:triche    # un tricheur essaie la console F12 et les sauvegardes, sur la version en ligne
node tools/monde/portee.mjs    # tout ce qui se ramasse est-il à portée de main ?
node tests/sons.mjs    # chaque bruit demandé existe-t-il ?
```

Le robot demande Playwright et Chromium. Ses scénarios sont rangés par thème dans
`tests/scenarios` : `ruines`, `reliquaire`, `combat`, `regions`, `boss`, `heures` (l'acte II), `saga` (III et IV), `menus`,
`marchand`, `telephone`, `ordinateur`, `melange` (le Grand Mélange et le bestiaire), `histoire` (ouverture, rappel, page Histoire, scènes d'après). `SHOTS=dossier npm test` garde des images, et
`JEU=dossier npm test` joue une version préparée par `node tools/site.mjs dossier --atelier`.

## Images et sons

Les images et les sons sont déjà fabriqués, dans `assets/`. Pour modifier :

- **images** : les modèles sont sculptés en volume dans `tools/art`, puis convertis en
  pixel art avec des palettes choisies à la main. `node tools/art/bake.mjs` les refabrique
  (lots possibles : `eon`, `coups`, `port`, `coiffes`, `familiers`, `ennemis`, `props`, `fonds`,
  `salles`, ou une partie : `ennemis:reine`). Le plan d'une salle a changé ? Refabriquer `salles:son-nom`, puis lancer
  `npm run test:monde` ;
  Les sorts viennent d'effets d'exemple d'Effekseer, refaits en pixels (`tools/magie`) : [assets/art/CREDITS.md](assets/art/CREDITS.md) ;
- **polices** : les lettres sont dessinées dans `tools/font/texte.txt` et `titre.txt`,
  puis assemblées par `python3 tools/font/build.py` ;
- **musique et bruitages** : `tools/audio`, à partir d'instruments et de lieux réels.
  Sources et licences : [assets/audio/CREDITS.md](assets/audio/CREDITS.md) ;
- **Animotion** : la marche à suivre est dans [docs/ANIMOTION.md](docs/ANIMOTION.md).
