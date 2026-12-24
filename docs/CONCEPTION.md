# Nétherion : cahier des charges

Résumé de la demande d'origine (titre de travail : *Echoes of the Abyss*, abandonné
car un jeu de ce nom existe déjà sur Steam) et des décisions prises depuis.

## Décisions
- Le jeu s'appelle **Nétherion**, comme le royaume.
- D'abord une version navigateur ; une **version PC** viendra ensuite. Le stockage
  (`core/storage.js`) et les entrées (`core/input.js`) sont isolés pour cela.
- **Maj maintenu = courir**. L'esquive (partie 2) sera sur la même touche, en appui bref.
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
2. **Eon** : double saut (à débloquer), accroche aux rebords, descente des plateformes, glissade
   murale, esquive ; E pour interagir, clic gauche pour attaquer ; animations d'attaque,
   d'esquive, de dégâts et de mort.
3. **Combat** : Épée ancienne, Lame spectrale, Lance abyssale, Faux maudite ; attaques normales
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
Proposition : l'esquive est courte et au sol ; le dash est long, possible en l'air, et traverse
certains obstacles.
