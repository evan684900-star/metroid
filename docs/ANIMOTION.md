# Revoir les modèles avec Animotion

Animotion tourne sur le PC, en serveur MCP local : il faut donc une session Claude
**ouverte sur ce PC** (application de bureau), avec ce dépôt cloné. Une session dans
le cloud n'y a pas accès.

## L'atlas des textures
`python3 tools/art/atlas.py` rassemble tout dans `atlas/` et `netherion-atlas.zip` : les PNG du jeu,
chaque objet du décor dans son fichier, les effets et les icônes, des planches annotées, les fiches
au format Aseprite et la palette. À relancer après chaque nouveau modèle.

## Message à coller dans cette session

> Lis `docs/ANIMOTION.md`, puis regarde `assets/art/eon.png` et `assets/art/props.png` :
> ce sont les modèles actuels de mon jeu Nétherion. Avec Animotion, redessine Eon en
> gardant sa silhouette, les tailles, l'ordre des images et la palette. Mets le résultat
> dans `assets/sprites/`, déclare-le dans `src/art/overrides.js`, lance `npm start` et
> montre-moi avant et après. On fera ensuite le décor, un groupe à la fois.

## Règles de style
- Pixel art sans lissage : pas de pixels à moitié transparents, pas de dégradé.
- La lumière vient d'en haut à gauche. Ombres vers le violet, lumières vers la crème ou l'or.
- Contour sombre teinté, jamais noir pur. Aucun texte ni ombre portée au sol.
- Palettes exactes dans `tools/art/ramps.js`.

## Eon
Capuche et pèlerine bleu nuit, deux yeux ronds et clairs, auréole en cadran solaire
**brisé**, col d'écharpe rouge. La traîne de l'écharpe n'est **pas** sur l'image : le jeu
la simule en direct depuis le cou.

Une planche de 12 colonnes, images de **60 × 60 px**, tourné vers la **droite**, les pieds
en x = 28, y = 57 dans chaque image.

| Animation | Geste | Images | Images/s | Boucle |
|---|---|---|---|---|
| `idle` | immobile, respire | 0 à 11 | 8 | oui |
| `walk` | marche | 12 à 23 | 14 | oui |
| `run` | course | 24 à 35 | 18 | oui |
| `jump` | monte | 36 à 41 | 14 | oui |
| `apex` | sommet du saut | 42 à 47 | 14 | oui |
| `fall` | tombe | 48 à 53 | 16 | oui |
| `land` | réception | 54 à 56 | 18 | non |
| `sleep` | dort assis, tête baissée | 57 à 64 | 5 | oui |
| `rise` | se réveille et se lève | 65 à 76 | 9 | non |
| `gaze` | lève les yeux | 77 à 82 | 10 | non |
| `reach` | tend la main vers une lanterne | 83 à 89 | 10 | non |
| `dodge` | esquive, roulé-boulé | 90 à 97 | 24 | non |
| `double` | second saut | 98 à 105 | 20 | non |
| `dash` | trait d'ombre | 106 à 109 | 16 | oui |
| `wall` | glisse contre un mur | 110 à 115 | 10 | oui |
| `hang` | suspendu à un rebord | 116 à 121 | 7 | oui |
| `climb` | se hisse | 122 à 127 | 18 | non |
| `hurt` | touché | 128 à 131 | 14 | non |
| `death` | meurt | 132 à 144 | 11 | non |
| `kneel` | s'agenouille | 145 à 150 | 9 | non |
| `receive` | reçoit une relique | 151 à 158 | 10 | non |
| `cast` | lance l'Onde | 159 à 164 | 20 | non |
| `claw` | coup de Griffe | 165 à 171 | 20 | non |
| `focus` | se recueille | 172 à 177 | 9 | oui |
| `turn` | se retourne | 178 à 180 | 26 | non |
| `skid` | freine après une course | 181 à 183 | 22 | non |
| `peer` | se penche pour voir plus bas | 184 à 189 | 14 | non |
| `muse` | attend : regarde derrière lui, redresse son auréole | 190 à 223 | 9 | non |

```js
// src/art/overrides.js
eon: { file: 'assets/sprites/eon.png', frame: [60, 60] },
```

## Eon et ses armes
Une planche par arme, `assets/art/coups-<arme>.png` : images de **144 × 118 px**, pieds en x = 60,
y = 90. Eon **et** son arme sont sur l'image ; le tracé lumineux du coup est ajouté par le jeu.

| Arme | Planche | Coups, images de début à fin |
|---|---|---|
| Épée ancienne | `coups-epee.png` | `1` 0-5 · `2` 6-11 · `3` 12-19 · `haut` 20-24 · `air` 25-30 · `bas` 31-34 · `tenir` 35-38 · `charge` 39-47 |
| Lame spectrale | `coups-spectrale.png` | `1` 0-4 · `2` 5-9 · `3` 10-14 · `4` 15-20 · `haut` 21-25 · `air` 26-30 · `bas` 31-34 · `tenir` 35-38 · `charge` 39-44 |
| Lance abyssale | `coups-lance.png` | `1` 0-5 · `2` 6-11 · `3` 12-19 · `haut` 20-24 · `air` 25-30 · `bas` 31-34 · `tenir` 35-38 · `charge` 39-46 |
| Faux maudite | `coups-faux.png` | `1` 0-7 · `2` 8-15 · `haut` 16-21 · `air` 22-29 · `bas` 30-33 · `tenir` 34-37 · `charge` 38-48 |
| Ciseaux de Mitaine | `coups-ciseaux.png` | `1` 0-4 · `2` 5-9 · `3` 10-15 · `haut` 16-20 · `air` 21-25 · `bas` 26-29 · `tenir` 30-33 · `charge` 34-41 |
| Marteau-cloche | `coups-marteau.png` | `1` 0-7 · `2` 8-15 · `haut` 16-21 · `air` 22-29 · `bas` 30-33 · `tenir` 34-37 · `charge` 38-45 |
| Plume du Scribe | `coups-plume.png` | `1` 0-5 · `2` 6-11 · `3` 12-19 · `haut` 20-24 · `air` 25-30 · `bas` 31-34 · `tenir` 35-38 · `charge` 39-47 |
| Ombrelle | `coups-ombrelle.png` | `1` 0-5 · `2` 6-11 · `3` 12-19 · `haut` 20-24 · `air` 25-30 · `bas` 31-34 · `tenir` 35-38 · `charge` 39-49 |

### Eon qui porte son arme
`eon-<arme>.png` (huit planches) : images de **124 × 100 px**, pieds en x = 60, y = 82. Ce sont **les
mêmes images, dans le même ordre**, que la planche `eon`, avec l'arme en main. Si tu redessines
`eon.png`, refais donc aussi ces huit planches : dès qu'Eon a une arme, ce sont elles qu'on voit.

### La garde-robe
- **Manteaux et écharpes ne sont pas des planches** : le jeu change les couleurs une par une, à partir
  des palettes de `src/data/dyes.js`. Garde donc exactement les bleus du manteau d'origine, sinon les
  teintures ne prendront plus.
- **Coiffes**, `coiffe-<nom>.png` (28) : la coiffe seule, en **56 × 56 px**, posée sur la tête en
  x = 28, y = 36, dans toutes les inclinaisons et avec trois temps de balancement.
- **Compagnons**, `familiers.png` : images de **26 × 26 px**, centre en (13, 13), six images chacun :
  `feufollet` 0-5 · `mite` 6-11 · `poisson` 12-17 · `grue` 18-23 · `crane` 24-29 · `cle` 30-35 ·
  `theiere` 36-41 · `meduse` 42-47 · `boule` 48-53 · `oeil` 54-59 · `clochette` 60-65 · `lune` 66-71.

## Ennemis
Tournés vers la **droite**, une planche chacun dans `assets/art/`.

| Ennemi | Image, pieds | Animations, images de début à fin |
|---|---|---|
| Rampant des sols, `rampant.png` | 72×52, pieds (36, 47) | `idle` 0-5 · `walk` 6-13 · `wind` 14-17 · `leap` 18-20 · `hurt` 21-22 · `death` 23-30 |
| Esprit errant, `errant.png` | 64×70, pieds (28, 65) | `idle` 0-7 · `wind` 8-14 · `cast` 15-18 · `hurt` 19-20 · `death` 21-29 |
| Chevalier corrompu, `chevalier.png` | 140×112, pieds (58, 100) | `idle` 0-7 · `walk` 8-15 · `wind` 16-21 · `chop` 22-28 · `draw` 29-33 · `sweep` 34-40 · `hurt` 41-42 · `death` 43-52 |
| Phalène des soupirs, `phalene.png` | 68×62, pieds (32, 46) | `idle` 0-7 · `wind` 8-12 · `dive` 13-14 · `hurt` 15-16 · `death` 17-24 |
| Brame, `brame.png` | 116×108, pieds (52, 100) | `idle` 0-5 · `walk` 6-13 · `wind` 14-19 · `charge` 20-25 · `kick` 26-32 · `hurt` 33-34 · `death` 35-43 |
| Fouisseur, `fouisseur.png` | 100×98, pieds (42, 88) | `idle` 0-3 · `walk` 4-7 · `wind` 8-11 · `bite` 12-19 · `sway` 20-25 · `spit` 26-32 · `dive` 33-37 · `hurt` 38-39 · `death` 40-47 |
| Veilleur de pierre, `veilleur.png` | 136×118, pieds (58, 108) | `sleep` 0-0 · `idle` 1-6 · `walk` 7-14 · `wind` 15-20 · `slam` 21-27 · `gaze` 28-33 · `hurt` 34-35 · `death` 36-44 |
| Choriste sans bouche, `choriste.png` | 68×80, pieds (30, 72) | `idle` 0-5 · `walk` 6-11 · `wind` 12-17 · `sing` 18-21 · `hurt` 22-23 · `death` 24-31 |
| Noyé, `noye.png` | 92×68, pieds (40, 60) | `rise` 0-6 · `idle` 7-12 · `walk` 13-20 · `wind` 21-25 · `grab` 26-32 · `hurt` 33-34 · `death` 35-42 |
| Méduse des vœux, `meduse.png` | 60×72, pieds (28, 64) | `idle` 0-7 · `wind` 8-13 · `shock` 14-17 · `hurt` 18-19 · `death` 20-27 |
| Duelliste de la garde, `duelliste.png` | 150×92, pieds (58, 80) | `idle` 0-7 · `walk` 8-13 · `salute` 14-21 · `wind` 22-26 · `lunge` 27-33 · `parry` 34-37 · `riposte` 38-45 · `hop` 46-50 · `hurt` 51-52 · `death` 53-61 |
| **Gardien Sans Visage**, `gardien.png` | 212×176, pieds (98, 160) | `sleep` 0-1 · `rise` 2-8 · `idle` 9-16 · `walk` 17-24 · `wind` 25-31 · `slam` 32-38 · `draw` 39-44 · `sweep` 45-51 · `charge` 52-57 · `roar` 58-65 · `hurt` 66-67 · `kneel` 68-72 · `death` 73-84 |
| **Reine des Murmures**, `reine.png` | 176×172, pieds (82, 160) | `sleep` 0-3 · `rise` 4-11 · `idle` 12-19 · `torn` 20-27 · `wind` 28-33 · `sweep` 34-40 · `call` 41-47 · `root` 48-55 · `whisper` 56-59 · `hurt` 60-61 · `kneel` 62-66 · `sink` 67-73 · `emerge` 74-80 · `death` 81-92 |
| **Chevalier du Silence**, `silence.png` | 260×172, pieds (112, 156) | `sleep` 0-0 · `rise` 1-7 · `idle` 8-15 · `walk` 16-23 · `dash` 24-26 · `wind` 27-32 · `chop` 33-39 · `draw` 40-44 · `sweep` 45-51 · `coil` 52-56 · `thrust` 57-63 · `toll` 64-73 · `plunge` 74-75 · `stab` 76-81 · `hurt` 82-83 · `kneel` 84-88 · `death` 89-99 |
| **Dévoreur d’Échos**, `devoreur.png` | 156×116, pieds (74, 104) | `sleep` 0-5 · `rise` 6-14 · `idle` 15-22 · `walk` 23-30 · `inhale` 31-34 · `gulp` 35-40 · `spit` 41-48 · `crouch` 49-53 · `leap` 54-55 · `land` 56-61 · `bite` 62-69 · `hurt` 70-71 · `kneel` 72-76 · `death` 77-88 |
| **Cœur de l’Abîme**, `coeur.png` | 176×182, pieds (88, 168) | `sleep` 0-7 · `idle` 8-17 · `gaze` 18-25 · `rage` 26-33 · `wind` 34-39 · `burst` 40-45 · `hurt` 46-47 · `death` 48-61 |
| Le Scribe, `scribe.png` | 60×58, pieds (28, 52) | `idle` 0-9 · `talk` 10-15 |
| L’Enfant, `enfant.png` | 40×58, pieds (19, 52) | `idle` 0-7 · `talk` 8-13 |
| Dame Mitaine, `mitaine.png` | 84×86, pieds (36, 78) | `idle` 0-15 · `talk` 16-25 |
| Le Passeur, `passeur.png` | 116×108, pieds (56, 98) | `idle` 0-9 · `talk` 10-17 |
| Milan sans fil, `milan.png` | 76×58, pieds (42, 42) | `idle` 0-7 · `wind` 8-12 · `dive` 13-15 · `hurt` 16-17 · `death` 18-25 |
| Girouette, `girouette.png` | 74×72, pieds (36, 66) | `idle` 0-7 · `walk` 8-13 · `wind` 14-18 · `spin` 19-24 · `crow` 25-31 · `hurt` 32-33 · `daze` 34-41 · `death` 42-49 |
| Remontoir, `remontoir.png` | 76×72, pieds (32, 66) | `idle` 0-3 · `walk` 4-11 · `wind` 12-16 · `clash` 17-24 · `spent` 25-27 · `hurt` 28-29 · `death` 30-37 |
| Mouche des secondes, `mouche.png` | 58×46, pieds (28, 34) | `idle` 0-7 · `wind` 8-13 · `dart` 14-15 · `hurt` 16-17 · `death` 18-24 |
| Ombre sans personne, `ombre.png` | 78×72, pieds (28, 66) | `idle` 0-7 · `walk` 8-15 · `wind` 16-20 · `swipe` 21-28 · `sink` 29-34 · `puddle` 35-38 · `hurt` 39-40 · `death` 41-48 |
| Réverbère affamé, `reverbere.png` | 104×86, pieds (36, 80) | `sleep` 0-0 · `idle` 1-6 · `walk` 7-14 · `wind` 15-20 · `bite` 21-29 · `drink` 30-33 · `hurt` 34-35 · `death` 36-43 |
| Pantin, `pantin.png` | 96×92, pieds (40, 76) | `idle` 0-5 · `walk` 6-13 · `wind` 14-18 · `slash` 19-26 · `drop` 27-32 · `limp` 33-33 · `hurt` 34-35 · `death` 36-43 |
| Masque, `masque.png` | 66×66, pieds (34, 58) | `idle` 0-7 · `sad` 8-15 · `turn` 16-21 · `back` 22-27 · `laugh` 28-31 · `weep` 32-35 · `hurt` 36-37 · `death` 38-45 |
| **La Nourrice**, `nourrice.png` | 188×176, pieds (84, 160) | `sleep` 0-5 · `rise` 6-12 · `idle` 13-22 · `wind` 23-28 · `beat` 29-36 · `swing` 37-42 · `blow` 43-46 · `hush` 47-50 · `roar` 51-57 · `hurt` 58-59 · `kneel` 60-64 · `death` 65-76 |
| **L’Horloger**, `horloger.png` | 236×178, pieds (96, 142) | `sleep` 0-0 · `rise` 1-7 · `idle` 8-15 · `walk` 16-23 · `coil` 24-28 · `pike` 29-35 · `draw` 36-40 · `reap` 41-47 · `strike` 48-53 · `hold` 54-57 · `roll` 58-64 · `roar` 65-71 · `hurt` 72-73 · `kneel` 74-78 · `death` 79-89 |
| **L’Allumeur**, `allumeur.png` | 232×192, pieds (96, 178) | `sleep` 0-3 · `rise` 4-9 · `idle` 10-17 · `walk` 18-25 · `draw` 26-30 · `sweep` 31-37 · `wind` 38-43 · `chop` 44-50 · `snuff` 51-59 · `stamp` 60-68 · `light` 69-72 · `burn` 73-79 · `roar` 80-86 · `hurt` 87-88 · `kneel` 89-93 · `death` 94-105 |
| **Maître Fil**, `maitre-fil.png` | 184×178, pieds (76, 172) | `sleep` 0-5 · `rise` 6-11 · `idle` 12-21 · `wind` 22-27 · `drop` 28-35 · `play` 36-43 · `stitch` 44-47 · `bow` 48-52 · `roar` 53-59 · `hurt` 60-61 · `kneel` 62-66 · `death` 67-78 |
| **Le Roi d’Hier**, `hier.png` | 196×144, pieds (82, 128) | `sleep` 0-3 · `rise` 4-9 · `idle` 10-17 · `walk` 18-25 · `dash` 26-28 · `wind` 29-33 · `chop` 34-40 · `draw` 41-44 · `sweep` 45-51 · `coil` 52-55 · `thrust` 56-62 · `cast` 63-68 · `leap` 69-70 · `stab` 71-76 · `roar` 77-83 · `hurt` 84-85 · `kneel` 86-90 · `death` 91-101 |
| Le Facteur, `facteur.png` | 60×62, pieds (30, 57) | `idle` 0-9 · `talk` 10-15 |
| Le Lampiste, `lampiste.png` | 60×58, pieds (27, 52) | `idle` 0-11 · `talk` 12-17 |
| Le Souffleur, `souffleur.png` | 62×46, pieds (32, 40) | `idle` 0-11 · `talk` 12-17 |
| Le Maître de chœur, `chef.png` | 62×62, pieds (26, 57) | `idle` 0-15 · `talk` 16-21 |

Les boss sont en gras. Le Reflet n’a pas de planche : c’est Eon, assombri par le jeu.

## Décor
Une image par modèle, à la taille indiquée. Le point d'appui (pied, clou ou crochet) de
chacun est `ox`, `oy` dans `src/art/manifest.js` : le modèle doit rester posé au même endroit.

| Groupe | Modèles |
|---|---|
| Statues | `statue-0` 62×116 · `statue-1` 66×112 · `statue-2` 96×136 |
| Lanterne et stèle | `lantern` 48×68 · `stele` 46×56 |
| Grande Porte | `door-frame` 220×262 · `door-leaf` 84×160 · `door-leaf-half` 84×160 · `door-leaf-open` 84×160 |
| Architecture | `arch-0` 132×184 · `arch-1` 132×184 · `column-base` 52×48 · `column-shaft-0` 52×64 · `column-shaft-1` 52×64 · `column-shaft-2` 52×64 · `column-shaft-3` 52×64 · `column-cap` 56×46 · `column-broken-0` 52×56 · `column-broken-1` 52×56 · `column-broken-2` 52×56 |
| Plateformes | `platform-3-0` 52×34 · `platform-3-1` 52×34 · `platform-4-0` 68×34 · `platform-4-1` 68×34 · `platform-5-0` 84×34 · `platform-5-1` 84×34 · `platform-9-0` 148×34 · `platform-9-1` 148×34 |
| Objets | `sarcophagus` 112×58 · `bell` 88×66 · `boat` 124×62 · `remains` 54×44 · `urns` 56×32 · `candles-0` 34×26 · `candles-1` 30×26 · `candles-2` 44×26 · `rubble-0` 60×26 · `rubble-1` 72×32 · `rubble-2` 44×20 · `rubble-3` 72×32 |
| Suspendus | `banner-0` 48×128 · `banner-1` 48×104 · `chain-link` 11×28 · `chain-end-0` 20×34 · `chain-end-1` 34×66 · `chain-end-2` 24×50 · `stalactite-0` 34×52 · `stalactite-1` 34×34 · `stalactite-2` 34×44 · `stalactite-3` 34×28 |
| Reliquaire | `trone` 100×156 · `bourdon` 80×118 · `rocher` 60×30 · `coffre` 44×32 · `coffre-ouvert` 44×40 · `autel` 56×40 · `epee-plantee` 24×54 |
| Obstacles | `herse` 26×96 · `ronces` 48×86 · `cristal` 40×44 · `cristal-vif` 40×44 |
| Icônes d'armes | `arme-epee` 54×54 · `arme-spectrale` 54×54 · `arme-lance` 56×56 · `arme-faux` 56×56 · `arme-ciseaux` 54×54 · `arme-marteau` 56×56 · `arme-plume` 56×56 · `arme-ombrelle` 56×56 |
| Boutique | `etal` 124×104 |
| Reliques | `relique-onde` · `relique-dash` · `relique-saut` · `relique-griffe` · `relique-vision` 32×32 · `eclat-vie` · `eclat-echo` 18×22 |
| Plantes | `glowcaps-0` 34×24 · `glowcaps-1` 26×18 · `lotus` 58×20 |
| Premier plan | `foreground-0` 172×78 · `foreground-1` 92×106 · `foreground-2` 160×76 · `foreground-3` 132×62 |
| Forêt | `arbre-0` 150×196 · `arbre-1` 150×196 · `arbre-2` 150×196 · `souche` 64×40 · `champi-0` 44×42 · `champi-1` 34×28 · `fougere-0` 52×30 · `fougere-1` 38×22 · `grille-foret` 34×150 · `trone-ronces` 92×140 · `tremplin` 48×24 · `tremplin-bas` 48×24 |
| Mines | `etai` 100×114 · `wagonnet` 66×38 · `roue` 92×94 · `lampe` 20×42 · `cristaux-2` 124×80 · `cristaux-0` 56×46 · `cristaux-1` 44×34 · `cristaux-3` 26×20 · `minerai` 38×16 · `nacelle` 68×28 · `grille-fer` 30×152 |
| Cathédrale | `orgue` 118×148 · `banc` 50×32 · `lutrin` 36×52 · `candelabre` 56×84 · `pendule` 76×60 |
| Lac | `roseaux-0` 48×48 · `roseaux-1` 38×34 · `ponton` 78×26 · `stele-noyee` 34×44 · `nacelle-lac` 80×32 |
| Royaume | `lustre` 56×60 · `table` 76×42 · `portrait-0` 50×66 · `portrait-1` 50×66 · `portrait-2` 50×66 · `garde-or` 54×112 |
| Cœur | `cote-0` 86×104 · `cote-1` 66×72 · `cote-2` 30×30 · `oeuf-0` 50×40 · `oeuf-1` 34×24 · `grille-os` 42×152 |
| Éclats du cadran | `cadran-gardien` 34×34 · `cadran-reine` 34×34 · `cadran-devoreur` 34×34 · `cadran-silence` 34×34 |
| Objets et souvenirs | `souvenir` 24×24 · `relique-note` 24×24 · `objet-couronne` 28×30 · `objet-diapason` 28×30 · `objet-langue` 28×30 · `objet-liste` 28×30 · `objet-masque` 28×30 · `objet-peigne` 28×30 |
| Acte II et ajouts | `roue-9` 314×314 · `roue-8` 282×282 · `roue-6` 218×218 · `rideau-scene` 96×206 · `decor-lune` 152×156 · `dessin-escalier` 122×112 · `reverbere-mort` 34×112 · `engrenage` 116×104 · `horloge` 34×104 · `rideau` 58×104 · `maison-2` 158×98 · `girouette-morte` 56×92 · `cerf-volant` 62×84 · `machoire` 36×84 · `maison-1` 172×84 · `portemanteau` 46×82 · `porte-heure` 40×78 · `fontaine` 96×72 · `lit` 82×60 · `cheminee` 32×58 · `berceau` 58×54 · `corde-linge` 116×54 · `affiche` 38×52 · `engrenage-petit` 52×52 · `etabli` 76×52 · `carillon` 26×50 · `cheval-bois` 56×48 · `tonneaux` 50×46 · `charrette` 84×44 · `malle` 46×40 · `siege` 30×38 · `brasero` 36×36 · `caisse-horloges` 44×36 · `lampes` 50×36 · `presse-4` 66×36 · `presse-5` 82×36 · `objet-allumettes` 32×34 · `objet-aube` 32×34 · `objet-chausson` 32×34 · `objet-dent` 32×34 · `objet-marionnette` 32×34 · `relique-braise` 32×34 · `relique-double` 32×34 · `relique-essor` 32×34 · `relique-suspens` 32×34 · `objet-lettre-a` 32×32 · `objet-lettre-b` 32×32 · `objet-lettre-e` 32×32 · `objet-lettre-u` 32×32 · `platform-ardoise-3-0` 52×32 · `platform-ardoise-3-1` 52×32 · `platform-ardoise-4-0` 68×32 · `platform-ardoise-4-1` 68×32 · `platform-ardoise-5-0` 84×32 · `platform-ardoise-5-1` 84×32 · `platform-ardoise-6-0` 100×32 · `platform-ardoise-6-1` 100×32 · `platform-ardoise-7-0` 116×32 · `platform-ardoise-7-1` 116×32 · `platform-chair-3-0` 52×32 · `platform-chair-3-1` 52×32 · `platform-chair-4-0` 68×32 · `platform-chair-4-1` 68×32 · `platform-chair-5-0` 84×32 · `platform-chair-5-1` 84×32 · `platform-chair-6-0` 100×32 · `platform-chair-6-1` 100×32 · `platform-chair-7-0` 116×32 · `platform-chair-7-1` 116×32 · `platform-laiton-3-0` 52×32 · `platform-laiton-3-1` 52×32 · `platform-laiton-4-0` 68×32 · `platform-laiton-4-1` 68×32 · `platform-laiton-5-0` 84×32 · `platform-laiton-5-1` 84×32 · `platform-laiton-6-0` 100×32 · `platform-laiton-6-1` 100×32 · `platform-laiton-7-0` 116×32 · `platform-laiton-7-1` 116×32 · `platform-marbre-3-0` 52×32 · `platform-marbre-3-1` 52×32 · `platform-marbre-4-0` 68×32 · `platform-marbre-4-1` 68×32 · `platform-marbre-5-0` 84×32 · `platform-marbre-5-1` 84×32 · `platform-marbre-6-0` 100×32 · `platform-marbre-6-1` 100×32 · `platform-marbre-7-0` 116×32 · `platform-marbre-7-1` 116×32 · `platform-pave-3-0` 52×32 · `platform-pave-3-1` 52×32 · `platform-pave-4-0` 68×32 · `platform-pave-4-1` 68×32 · `platform-pave-5-0` 84×32 · `platform-pave-5-1` 84×32 · `platform-pave-6-0` 100×32 · `platform-pave-6-1` 100×32 · `platform-pave-7-0` 116×32 · `platform-pave-7-1` 116×32 · `platform-racine-3-0` 52×32 · `platform-racine-3-1` 52×32 · `platform-racine-4-0` 68×32 · `platform-racine-4-1` 68×32 · `platform-racine-5-0` 84×32 · `platform-racine-5-1` 84×32 · `platform-racine-6-0` 100×32 · `platform-racine-6-1` 100×32 · `platform-racine-7-0` 116×32 · `platform-racine-7-1` 116×32 · `platform-roche-3-0` 52×32 · `platform-roche-3-1` 52×32 · `platform-roche-4-0` 68×32 · `platform-roche-4-1` 68×32 · `platform-roche-5-0` 84×32 · `platform-roche-5-1` 84×32 · `platform-roche-6-0` 100×32 · `platform-roche-6-1` 100×32 · `platform-roche-7-0` 116×32 · `platform-roche-7-1` 116×32 · `platform-taille-3-0` 52×32 · `platform-taille-3-1` 52×32 · `platform-taille-4-0` 68×32 · `platform-taille-4-1` 68×32 · `platform-taille-5-0` 84×32 · `platform-taille-5-1` 84×32 · `platform-taille-6-0` 100×32 · `platform-taille-6-1` 100×32 · `platform-taille-7-0` 116×32 · `platform-taille-7-1` 116×32 · `platform-velours-3-0` 52×32 · `platform-velours-3-1` 52×32 · `platform-velours-4-0` 68×32 · `platform-velours-4-1` 68×32 · `platform-velours-5-0` 84×32 · `platform-velours-5-1` 84×32 · `platform-velours-6-0` 100×32 · `platform-velours-6-1` 100×32 · `platform-velours-7-0` 116×32 · `platform-velours-7-1` 116×32 · `panier` 34×28 · `bocal` 20×26 · `dent-3` 52×24 · `dent-4` 68×24 · `engrenage-sol` 40×22 · `tabouret` 24×22 · `buse` 24×14 · `dalle` 40×12 · `papiers` 40×12 |

À savoir :
- `column-shaft-*` s'empilent : le haut doit se raccorder au bas. Même chose pour `chain-link`.
- `lantern` : une statue agenouillée tend une cage **vide**, le jeu y ajoute la flamme.
- `door-leaf`, `-half` et `-open` sont la même porte, œil fermé, entrouvert puis ouvert.
- `platform-*` : on marche à 4 px du haut de l'image.
- `tremplin` et `tremplin-bas` sont le même champignon, au repos puis écrasé.
- `pendule` est la lame seule : le jeu la suspend à une chaîne et la balance autour de son crochet.

## Fonds et salles
`bg-far` (cité), `bg-city` (la même avant la catastrophe), `bg-mid`, `bg-near` et `bg-sky`
sont dans `assets/art/`, comme ceux de chaque région (`foret-far`, `foret-mid`…). Les bords gauche et droit se raccordent, sauf pour le ciel. Le sol et les
murs (`terrain-*`, `wall-*`), les murs fissurés (`cicatrice-*`) et les murs oubliés (`mur-*`) sont peints
d'après le plan des salles : à retoucher en dernier.
