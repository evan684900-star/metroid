# Nétherion

Metroidvania 2D en pixel art, jouable dans le navigateur. Tu incarnes **Eon**,
qui s'éveille dans les ruines d'un royaume souterrain réduit au silence.

État du projet : **partie 1 sur 6** (fondations et première salle jouable).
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

## Organisation du code

```
index.html          structure de la page et des menus
css/style.css       interface
src/main.js         démarrage
src/Flow.js         enchaînement titre → menu → jeu → pause → fin
src/config/         réglages (sensation de contrôle d'Eon : player.js)
src/core/           entrées, son, sauvegarde, options, taille d'écran
src/art/            pixel art généré par le code (et overrides.js pour l'importer)
src/world/          terrain, lumière, eau, caméra, décors ; rooms/ = les salles
src/entities/       Eon, lanternes, Grande Porte
src/scenes/         scènes Phaser : chargement, titre, jeu
src/ui/             menus, HUD, commandes tactiles
vendor/             Phaser 4.2.1 et polices (licences incluses)
```

## Tests

`npm test` fait jouer toute la salle par un robot dans un vrai navigateur
(Playwright et Chromium nécessaires). Un seul scénario : `npm test -- fin`.
