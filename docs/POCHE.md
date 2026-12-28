# Dans la poche : le jeu sans réseau

Posé sur l'écran d'accueil d'un iPhone, d'un iPad ou d'un Android (ou dans le Dock d'un Mac), le jeu a son
icône, prend tout l'écran, et se range en entier dans l'appareil : environ 90 Mo, une seule fois.

## Pour y jouer

1. Ouvrir <https://netherion.vercel.app> dans Safari (Chrome sur Android).
2. « Partager », puis « Sur l'écran d'accueil ». Le menu du jeu l'explique : « Installer sur ce téléphone ».
3. Ouvrir le jeu depuis son icône, une fois, en Wi-Fi, jusqu'à lire « Tout est là » dans « Hors ligne ».

Sur iPhone, l'icône et Safari ne partagent pas leurs sauvegardes : une partie déjà commencée fait le voyage
avec « Emporter », puis « Ramener une partie ». Enlever l'icône enlève aussi les parties qu'elle garde.

## Comment ça marche

| Fichier | Rôle |
|---|---|
| `tools/site.mjs` | écrit `rangement.json` : tous les fichiers du jeu, leur sceau (SHA-256) et leur poids |
| `src/pocket/offline.js` | télécharge, vérifie chaque sceau, reprend après une coupure, cherche les nouveautés |
| `src/pocket/sentinelle.js` | le « service worker » : sert les fichiers rangés |
| `src/ui/Pocket.js` | l'écran « Dans ta poche » et la ligne du menu |
| `assets/app` | l'icône et la fiche de l'application |

- **Un simple visiteur du site ne télécharge rien de plus** : le rangement ne commence que depuis l'icône.
- **Une version ne se mélange jamais à une autre.** La nouvelle se prépare à côté de celle qu'on joue, ne reprend
  que les fichiers qui ont changé, et prend la place au lancement suivant, une fois complète.
- **Pendant une partie**, un seul fichier arrive à la fois, pour ne rien ralentir.
- La version PC et la page d'essai n'utilisent rien de tout cela.

`npm run test:poche` fait tout le parcours dans Chromium, en éteignant vraiment le serveur. Il ne remplace pas
un essai sur un vrai iPhone : Safari a ses propres règles.
