# Nétherion : cahier des charges

Résumé de la demande d'origine (titre de travail : *Echoes of the Abyss*, abandonné
car un jeu de ce nom existe déjà sur Steam) et des décisions prises depuis.

## Décisions
- Le jeu s'appelle **Nétherion**, comme le royaume.
- D'abord une version navigateur ; une **version PC** viendra ensuite. Le stockage
  (`core/storage.js`) et les entrées (`core/input.js`) sont isolés pour cela.
- **Maj maintenu = courir**, Maj en appui bref = esquiver.
- Le combat est **rapide** : esquive, enchaînements, frappes en l'air, rebonds sur l'ennemi.
- La difficulté vient **des pouvoirs à enchaîner** autant que des ennemis, avec trois niveaux au choix.
- La **police est dessinée pour le jeu** (`tools/font`). Les boutons de souris sont montrés par une icône.
- Les modèles seront **revus à la fin avec Animotion** ; la fiche prête à l'emploi est `docs/ANIMOTION.md`.
- Le rendu ne doit **pas faire « généré par IA »** : volumes, palettes et détails choisis, rien de simplet.
- Musique jouée par de **vrais instruments, mêlée au vent** ; bruitages enregistrés.
- Des **cinématiques** jalonnent le jeu, toujours possibles à passer.
- Une partie à la fois, sans jamais retirer ce qui marche déjà.

## Univers
Nétherion, royaume souterrain plongé dans les ténèbres par le **Grand Silence**.
Eon explore ses ruines pour comprendre. Ton sombre, mystérieux, mélancolique, fantastique.
L'histoire se dévoile peu à peu.

## Les six parties
1. **Fondations** (faite) : écran-titre, menu (Nouvelle partie, Continuer, Options), zone de
   jeu, personnage contrôlable, caméra. Plus : cinématiques (ouverture, réveil, lanternes, Grande
   Porte), musique et bruitages.
2. **Eon** (faite) : double saut (à débloquer), accroche aux rebords, descente des plateformes, glissade
   murale, esquive ; E pour interagir, clic gauche pour attaquer ; animations d'attaque,
   d'esquive, de dégâts et de mort.
3. **Combat** (faite) : Épée ancienne, Lame spectrale, Lance abyssale, Faux maudite ; attaques normales
   et chargées, combos, critiques, barres de vie ; énergie **Echo** (pouvoirs, mécanismes,
   passages cachés) ; pouvoirs : Onde spectrale, Dash abyssal, Double saut, Griffe
   dimensionnelle, Vision des souvenirs.
4. **Monde** interconnecté : Ruines Englouties, Forêt des Murmures, Mines Oubliées, Cathédrale
   Noire, Lac des Âmes, Royaume Déchu, Cœur de l'Abîme ; chacun avec identité, ennemis, secrets,
   trésors, raccourcis, sauvegardes et accès par pouvoirs ; carte (salles, portes verrouillées,
   sauvegardes, lieux inaccessibles) ; coffres et mécanismes.
5. **Ennemis, boss, récit** : créatures abyssales, esprits errants, chevaliers corrompus, bêtes
   souterraines, gardiens anciens ; boss à phases avec introduction et récompense : Gardien Sans
   Visage, Reine des Murmures, Chevalier du Silence, Dévoreur d'Échos, Cœur de l'Abîme ;
   dialogues, inscriptions, souvenirs, objets, rencontres.
6. **Finition** : inventaire, pouvoirs, armes, carte, journal de quêtes ; sauvegarde complète ;
   touches réglables ; polissage des animations, transitions, lumières, sons et performances.

## Esquive et Dash abyssal
L'esquive est courte et au sol. Le Dash abyssal la remplace une fois trouvé : long, possible en
l'air, et il traverse les voiles d'ombre. Évités au dernier moment, les coups ralentissent le
temps et le suivant d'Eon est un critique.

## Ce que chaque pouvoir ouvre
| Pouvoir | Obstacle | Où le trouver |
|---|---|---|
| Onde spectrale | cristaux, qui lèvent les herses | salle des gisants |
| Dash abyssal | voiles d'ombre, longues fosses | crypte noyée |
| Double saut | hauteurs, clocher | fin de la galerie des voiles |
| Griffe dimensionnelle | cicatrices des murs, ronces d'un coup | clocher |
| Vision des souvenirs | dalles et murs oubliés | derrière la cicatrice |

L'**épreuve des serments** (Reliquaire) les demande à la suite : herse qui se referme, voile
au-dessus des épines, dalles qui s'effondrent, cicatrice.
