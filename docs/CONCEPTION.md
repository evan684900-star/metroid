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
- L'**arme se voit** dans la main d'Eon dès qu'il l'a, et l'accompagne dans tous ses gestes.
- Les **icônes restent simples** : une forme franche, deux ou trois couleurs (`src/art/emblems.js`).
- Le **fond bouge à 60 images par seconde**, surtout dans les cinématiques (voir plus bas).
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
   et chargées, combos, critiques, réactions des ennemis ; énergie **Echo** (pouvoirs, mécanismes, passages cachés) ; pouvoirs : Onde spectrale, Dash abyssal, Double saut, Griffe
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

## Les coups se sentent, ils ne se lisent pas
Décision du joueur, dans l'esprit de *Hollow Knight* et d'*Ori* : aucun chiffre de dégâts, aucune
barre de vie au-dessus des ennemis. À la place :
- **un coup porté** : entaille blanche, arrêt bref, éclats ; un critique laisse une croix d'or ;
- **un ennemi blessé** : il saigne, pâlit, halète, et change de façon de se battre (l'esprit crache
  trois orbes, l'armure du chevalier se fend, sa braise éclaire et il enchaîne) ; à bout, il saigne
  sans arrêt. Les seuils sont `worn` dans `src/data/foes.js` ;
- **un ennemi mort** : son corps s'en va en lumière ;
- **Eon touché** : déchirure noire, le monde se referme, la musique s'étouffe. Son écharpe est sa
  vie, à l'écran comme sur lui : elle raccourcit.

## Au doigt
Le stick naît sous le pouce gauche, n'importe où sur la moitié gauche : un peu pour marcher, à fond
pour courir. À droite, les boutons sont en arc autour du pouce ; un appui à côté va au plus proche,
et le pouce peut glisser de l'un à l'autre. « Agir » n'apparaît que s'il sert (objet proche, ou
blessé avec assez d'Echo pour se soigner). Toucher l'arme en haut à gauche en change. Le jeu
pardonne un peu plus les sauts en retard (`touchEase`).

## Un décor qui glisse
Le dessin est en gros pixels, mais il est rendu à la finesse de l'écran (`src/core/viewport.js`) :
`view.width` × `view.height` donne la taille visible, `view.fine` le nombre de pixels d'écran par
pixel de dessin. Pour placer quelque chose :
- **caméra et objets** : `snap(x)`, ou la position telle quelle (le moteur la cale) ;
- **fonds, brume, eau** : `glide(x)`, avec une texture passée par `soften` ; elle peut se poser
  entre deux pixels, donc même un défilement très lent avance à chaque image ;
- jamais `Math.round`, qui ferait sauter l'image d'un gros pixel à l'autre.

Si l'appareil n'arrive pas à suivre, `src/core/pace.js` allège l'image par paliers (finesse, puis
lumières) et annule un palier qui n'apporte rien. `?fin=1` dans l'adresse force le rendu léger.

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
