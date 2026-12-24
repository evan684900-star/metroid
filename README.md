# Nétherion

Metroidvania 2D en pixel art, jouable dans le navigateur. Tu incarnes **Eon**,
qui s'éveille dans les ruines d'un royaume souterrain réduit au silence.

État du projet : **partie 1 sur 6** (fondations, première salle jouable, cinématiques et musique).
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

| Action | Clavier | Manette | Tactile |
|---|---|---|---|
| Se déplacer | Q / D ou ← / → | stick ou croix | flèches |
| Courir | Maj maintenu | gâchette droite ou X | bouton Courir (marche/arrêt) |
| Sauter | Espace (garder appuyé = plus haut) | A | bouton Sauter |
| Pause | Échap ou P | Start | bouton pause |
| Passer une cinématique | n'importe quelle touche, deux fois | A, deux fois | deux touches sur l'écran |

## Organisation du code

```
index.html          structure de la page et des menus
css/style.css       interface
src/main.js         démarrage
src/Flow.js         enchaînement titre → menu → ouverture → jeu → pause → fin
src/config/         réglages (sensation de contrôle d'Eon : player.js)
src/core/           entrées, son, sauvegarde, options, taille d'écran
src/art/            découpe et effets des images (et overrides.js pour les remplacer)
src/cinema/         metteur en scène et cinématiques
src/life/           ce qui vit tout seul : écharpe, bannières, oiseaux, souvenirs
src/world/          terrain, lumière, eau, caméra, décors ; rooms/ = les salles
src/entities/       Eon, lanternes, Grande Porte
src/scenes/         scènes Phaser : chargement, titre, ouverture, jeu
src/ui/             menus, HUD, commandes tactiles
assets/             images, musique et bruitages
tools/              ateliers qui fabriquent les images et les sons
vendor/             Phaser 4.2.1 et polices (licences incluses)
```

## Tests

`npm test` fait jouer toute la salle par un robot dans un vrai navigateur
(Playwright et Chromium nécessaires). Un seul scénario : `npm test -- porte`
(au choix : `debut`, `nef`, `galerie`, `porte`, `mobile`).

## Images et sons

Le jeu n'a besoin d'aucune fabrication : tout est déjà dans `assets/`. Pour modifier :

- **images** : les modèles sont sculptés en volume dans `tools/art`, puis convertis en
  pixel art avec des palettes choisies à la main. `node tools/art/bake.mjs` les refabrique
  (lots possibles : `eon`, `props`, `fonds`, `salles`) ;
- **musique et bruitages** : `tools/audio`, à partir d'instruments et de lieux réels.
  Sources et licences : [assets/audio/CREDITS.md](assets/audio/CREDITS.md) ;
- **Animotion** : la marche à suivre est dans [docs/ANIMOTION.md](docs/ANIMOTION.md).
