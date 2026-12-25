# Nétherion

Metroidvania 2D en pixel art, jouable [dans le navigateur](https://netherion.vercel.app) ou
[installé sur PC](https://github.com/evan684900-star/metroid/releases/latest). Tu incarnes **Eon**,
qui s'éveille dans les ruines d'un royaume souterrain réduit au silence.

État du projet : **les six parties sont faites**. Déplacements, combat, armes et pouvoirs, sept régions
reliées entre elles, cinq boss, une histoire à deux fins, une musique originale, un carnet, trois
parties sauvegardées et des commandes réglables. S'y ajoutent une marchande, huit armes, 25 talismans
et une garde-robe de plus de cent pièces. La version PC a ses propres lumières et se met à jour
toute seule : voir [docs/PC.md](docs/PC.md). Reste la revue des modèles.
Le cahier des charges complet est dans [docs/CONCEPTION.md](docs/CONCEPTION.md).

## Lancer le jeu

Il faut [Node.js](https://nodejs.org) 18 ou plus récent. Rien d'autre à installer :

```sh
npm start
```

puis ouvrir <http://localhost:8080>. Dans un environnement en ligne (Codespaces,
Gitpod, StackBlitz...), lancer la même commande et ouvrir le port 8080 proposé.

Ouvrir `index.html` par un double-clic ne marche pas : les navigateurs refusent
les modules JavaScript sans serveur. Pour mettre le jeu en ligne, il suffit de
déposer le dossier sur un hébergement statique (GitHub Pages, Vercel, itch.io...).

## Commandes

Celles du départ : tout se change dans Options, Commandes, au clavier, à la souris et à la manette.

| Action | Clavier et souris | Manette | Tactile |
|---|---|---|---|
| Se déplacer | Q / D ou ← / → | stick ou croix | pouce gauche, n'importe où à gauche |
| Courir | Maj maintenu | gâchette droite | stick poussé à fond |
| Sauter, double saut | Espace (garder appuyé = plus haut) | A | bouton ailes |
| Descendre d'une plateforme | S ou ↓ | bas | stick vers le bas |
| Grimper d'un rebord | Z, ↑ ou Espace | haut ou A | stick vers le haut |
| Esquiver, puis Dash abyssal | Maj en appui bref, ou L | B | bouton capuchon |
| Attaquer | clic gauche ou J | X | bouton de l'arme |
| Coup vers le haut, vers le bas | Z ou S + attaque | croix + X | stick + arme |
| Coup chargé | attaque maintenue, puis relâchée | X maintenu | arme maintenue |
| Changer d'arme | A, molette ou 1 à 4 | clic d’un stick | toucher l'arme, en haut à gauche |
| Interagir | E | Y | main (apparaît à côté d'un objet) |
| Changer l'Echo en vie | E maintenu, immobile | Y maintenu | cœur maintenu (apparaît si tu es blessé) |
| Onde spectrale | clic droit, R ou K | RB | son icône |
| Griffe dimensionnelle | F | LB | son icône |
| Vision des souvenirs | C | gâchette gauche | son icône |
| Carte | Tab ou M | Select (Vue) | bouton carte |
| Carnet : quêtes, inventaire, armes, pouvoirs, talismans, garde-robe | I | menu pause | menu pause |
| Voyager vers une autre lanterne | près d'une lanterne : la carte, puis « Voyager » | pareil | pareil |
| Regarder plus haut, plus bas | Z ou S maintenu, à l'arrêt | croix ou stick maintenu | stick maintenu |
| Pause | Échap ou P | Start | bouton pause |
| Passer une cinématique | n'importe quelle touche, deux fois | A, deux fois | deux touches sur l'écran |

Au doigt, la taille des boutons et les vibrations se règlent dans les options.

## Sauvegarde et options

La partie s'enregistre toute seule dans le navigateur (`localStorage`) : aux lanternes, dans les menus,
au calme et en fermant la page. On reprend à l'endroit exact. Il y a **trois parties** ; « Emporter »
en donne le texte, à coller sur un autre appareil.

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
  talismans.js, wardrobe.js, dyes.js   ce que vend Dame Mitaine
src/entities/       ce qui agit dans le monde
  player/             Eon : déplacements, armes, vie et Echo, pouvoirs
  foes/               ennemis et projectiles
  bosses/             les cinq boss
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
npm run test:monde     # une trentaine de secondes : le monde est-il finissable ?
npm test               # le robot joue tout le jeu dans un vrai navigateur
npm test -- gardien    # un ou plusieurs scénarios seulement
npm run test:hasard    # un somnambule appuie sur tout, partout, en accéléré
```

Le robot demande Playwright et Chromium. Ses scénarios sont rangés par thème dans
`tests/scenarios` : `ruines`, `reliquaire`, `combat`, `regions`, `boss`, `menus`, `marchand`, `telephone`.
`SHOTS=dossier npm test` garde des images.

## Images et sons

Le jeu n'a besoin d'aucune fabrication : tout est déjà dans `assets/`. Pour modifier :

- **images** : les modèles sont sculptés en volume dans `tools/art`, puis convertis en
  pixel art avec des palettes choisies à la main. `node tools/art/bake.mjs` les refabrique
  (lots possibles : `eon`, `coups`, `port`, `coiffes`, `familiers`, `ennemis`, `props`, `fonds`,
  `salles`, ou une partie : `ennemis:reine`). Le plan d'une salle a changé ? Refabriquer `salles:son-nom`, puis lancer
  `npm run test:monde` ;
- **polices** : les lettres sont dessinées dans `tools/font/texte.txt` et `titre.txt`,
  puis assemblées par `python3 tools/font/build.py` ;
- **musique et bruitages** : `tools/audio`, à partir d'instruments et de lieux réels.
  Sources et licences : [assets/audio/CREDITS.md](assets/audio/CREDITS.md) ;
- **Animotion** : la marche à suivre est dans [docs/ANIMOTION.md](docs/ANIMOTION.md).
