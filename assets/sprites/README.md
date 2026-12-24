# Remplacer un modèle par une image

Tous les modèles du jeu sont dessinés par le code. Pour en remplacer un par une
image (Animotion, Aseprite, Piskel...) :

1. exporter une **planche PNG** à fond transparent, images alignées sur une ligne ;
2. la déposer dans ce dossier ;
3. la déclarer dans `src/art/overrides.js`.

Pour Eon, le personnage regarde vers la **droite**, chaque image fait 40 × 40 px
et les pieds reposent sur la ligne 37 (en partant du haut). Ordre des images :

| Animation | Images |
|---|---|
| immobile (`idle`) | 0 à 7 |
| marche (`walk`) | 8 à 15 |
| course (`run`) | 16 à 23 |
| saut (`jump`) | 24 à 26 |
| chute (`fall`) | 27 à 29 |
| réception (`land`) | 30 et 31 |
