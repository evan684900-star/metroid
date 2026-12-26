# Contre la triche

But : que la console F12 et un copier-coller ne suffisent plus. Un jeu qui tourne chez le joueur ne peut
pas être inviolable, et Nétherion n'a pas de classement : tricher ne gâche que sa propre partie.

## Ce qui est fermé
| Attaque | Ce qui l'arrête |
|---|---|
| Modifier Eon, la bourse ou les ennemis depuis la console | Tout le code tient dans `jeu.js`, un module sans rien d'exporté (`tools/site.mjs`). `Phaser` est retiré de la page, et la poignée `netherion` des robots n'est pas livrée (étiquette `ATELIER` dans `src/main.js`). |
| Importer un fichier du jeu | Les sources ne sont pas en ligne, seulement `dist/`. |
| Remplacer un outil du navigateur (`includes`, `Math.random`, l'horloge, `Object.prototype`…) | `src/core/lock.js` les gèle avant tout le reste. |
| Coller un marque-page `javascript:` | L'en-tête `Content-Security-Policy` de `vercel.json`. |
| Modifier la partie rangée | `src/core/seal.js` : la partie est brouillée et porte une empreinte. Touchée, elle est refusée et son double prend le relais ; sans double intact, on lit « Sceau brisé », et rien n'est effacé sans demander. |
| Modifier le texte « Emporter » | Le même sceau. |
| Fabriquer une « vieille » partie, d'avant les scellés | `src/core/legacy.js` : elle est reprise, mais bornée à ce que l'acte I pouvait donner. |
| Trouver le dépôt en regardant le bouton « Télécharger » | Il mène à `/telecharger/…` : `api/telecharger.js` suit GitHub à la place du joueur et ne lui donne que l'adresse du fichier. |
| Ouvrir les outils de développement sur PC | Fermés dans l'application livrée, qui refuse aussi un autre jeu que le sien (`electronFuses`). |

## Ce qui reste possible
- Lire `jeu.js`, y retrouver la clé et sceller une fausse partie. La clé est aussi dans ce dépôt, public
  pour que les mises à jour PC fonctionnent. Le site ne cite plus le dépôt, mais la version PC installée
  garde son adresse pour se mettre à jour.
- Installer une extension qui agit avant le jeu, ou mettre le jeu en pause avec un vrai débogueur.
- Une partie en clair très avancée, mais plausible, est acceptée comme une ancienne.

Un classement en ligne demanderait autre chose : un serveur qui vérifie les parties lui-même.

## Règles pour la suite
- Geler les prototypes **d'un bloc** (`Object.freeze`). Propriété par propriété, Chrome perd ses
  raccourcis sur les tableaux et le jeu tourne huit fois moins vite.
- Ne jamais changer la clé de `seal.js` : toutes les parties des joueurs seraient refusées.
- Ne rien exposer sur `globalThis` en dehors de la ligne `ATELIER`.
- `npm run test:triche` essaie tout le premier tableau sur la vraie version en ligne.
