# La version PC

Le même jeu que le site, dans sa propre fenêtre (Electron), avec ce qu'un navigateur ne permet pas.

## Pour les joueurs
- **Windows** : `Netherion-Setup.exe`, un double-clic et c'est installé, sans droits d'administrateur.
  Le jeu n'est pas signé : Windows demande de confirmer (« Informations complémentaires », puis
  « Exécuter quand même »).
- **Linux et Steam Deck** : `Netherion.AppImage`, un seul fichier à rendre exécutable.
- Les deux sont dans les [Releases](https://github.com/evan684900-star/metroid/releases) ; le bouton
  « Télécharger le jeu » du site y mène sans montrer cette adresse (`api/telecharger.js`).
- **Raccourcis** : F11 ou Alt + Entrée pour le plein écran, F12 pour une photo (dossier Images, Netherion).
- **Les parties** sont des fichiers : `%APPDATA%\Netherion\parties` sous Windows,
  `~/.config/Netherion/parties` sous Linux. Des copies datées sont gardées à côté, et « Charger une
  partie, Copies » y revient. Une partie du navigateur se transporte avec « Emporter ».
- **Un souci ?** `journal.txt`, dans le même dossier Netherion, raconte les derniers lancements.

## Ce qu'elle a de plus que le site
- **L'éclairage** (`src/world/light`) : la carte graphique calcule la lumière de chaque pixel de
  dessin. Une couleur par source (`src/data/hues.js`), le relief des pierres tiré de leur dessin,
  l'ombre des murs, d'Eon et des ennemis, la brume qui s'allume, un éclair à chaque coup. Dans un
  navigateur, `Veil.js` garde le simple voile percé ; `Radiance.js` ne tourne que sur PC.
- **Les halos** autour de ce qui brille, calculés à la taille du dessin et non de l'écran.
- **La 4K entière**, les mises à jour automatiques, les copies datées, les photos.

### La fluidité d'abord
`src/core/pace.js` surveille la durée des images. Si le PC peine, il retire dans l'ordre les halos,
l'éclairage vivant, puis la finesse de l'image ; un palier qui n'aide pas est annulé, un palier utile
est retenu trois jours. Une puce graphique intégrée commence sans les halos. Tout se force dans
Options, Image.

## Sortir une version
1. Ajouter une entrée en tête de `src/data/releases.js` (numéro, titre, nouveautés).
2. Mettre le même numéro dans `pc/package.json`.
3. Envoyer sur la branche principale. `.github/workflows/pc.yml` fabrique les deux versions,
   **installe celle de Windows, y joue, lui fait faire une vraie mise à jour**, puis range le tout
   dans une Release. Si un seul essai rate, rien ne sort.

Les jeux installés cherchent une mise à jour au lancement puis toutes les quatre heures. Elle se
télécharge pendant qu'on joue (seulement ce qui a changé), s'installe en quittant, et une copie des
parties est faite avant. Options, Ordinateur permet de tout faire à la main.

`pc/installer.nsh` complète l'installateur d'electron-builder : si un fichier de l'ancienne version est
encore tenu (antivirus, reste du jeu), il attend qu'il se libère au lieu de s'arrêter sur « Échec de
désinstallation des anciens fichiers : 2 ». `tests/installateur.ps1` rejoue la panne sous Windows, avec
la 4.7.0 qui l'avait, puis avec la version à sortir.

## Fabriquer et essayer ici
```sh
npm ci && cd pc && npm ci
npm start                    # le jeu dans sa fenêtre, sans rien emballer
npm run build:linux          # dist/Netherion.AppImage
npm run build                # dist/Netherion-Setup.exe (sous Windows)
cd .. && node tests/pc.mjs pc/dist/linux-unpacked/netherion
node tests/maj.mjs <jeu installé> <dossier de la version suivante> <son numéro>
```
