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
| `parry` | pare d'un coup de poing | 224 à 231 | 24 | non |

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
| Arc-harpe | `coups-arc.png` | `1` 0-5 · `2` 6-11 · `3` 12-19 · `haut` 20-25 · `air` 26-31 · `bas` 32-36 · `tenir` 37-40 · `charge` 41-48 |
| Rivelaine | `coups-rivelaine.png` | `1` 0-5 · `2` 6-13 · `3` 14-21 · `haut` 22-27 · `air` 28-35 · `bas` 36-39 · `tenir` 40-43 · `charge` 44-51 |
| Encensoir | `coups-encensoir.png` | `1` 0-7 · `2` 8-15 · `3` 16-24 · `haut` 25-30 · `air` 31-38 · `bas` 39-42 · `tenir` 43-50 · `charge` 51-61 |
| Cadran tranchant | `coups-cadran.png` | `1` 0-5 · `2` 6-11 · `3` 12-19 · `haut` 20-24 · `air` 25-30 · `bas` 31-34 · `tenir` 35-38 · `charge` 39-46 |
| Archet | `coups-archet.png` | `1` 0-4 · `2` 5-9 · `3` 10-14 · `4` 15-19 · `haut` 20-24 · `air` 25-29 · `bas` 30-33 · `tenir` 34-39 · `charge` 40-47 |

### Eon qui porte son arme
`eon-<arme>.png` (treize planches) : images de **124 × 100 px**, pieds en x = 60, y = 82. Ce sont **les
mêmes images, dans le même ordre**, que la planche `eon`, avec l'arme en main. Si tu redessines
`eon.png`, refais donc aussi ces treize planches : dès qu'Eon a une arme, ce sont elles qu'on voit.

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
| Quelqu'un, `inconnu.png` (ouverture et épilogue) | 116×188, pieds (44, 180) | `idle` 0-9 · `baisse` 10-17 · `visage` 18-29 · `parle` 30-37 |
| Le Facteur, `facteur.png` | 60×62, pieds (30, 57) | `idle` 0-9 · `talk` 10-15 |
| Le Lampiste, `lampiste.png` | 60×58, pieds (27, 52) | `idle` 0-11 · `talk` 12-17 |
| Le Souffleur, `souffleur.png` | 62×46, pieds (32, 40) | `idle` 0-11 · `talk` 12-17 |
| Le Maître de chœur, `chef.png` | 62×62, pieds (26, 57) | `idle` 0-15 · `talk` 16-21 |
| Berline folle, `berline.png` | 92×68, pieds (42, 60) | `idle` 0-5 · `walk` 6-11 · `wind` 12-16 · `charge` 17-20 · `bite` 21-25 · `daze` 26-31 · `hurt` 32-33 · `death` 34-41 |
| Escarbille, `escarbille.png` | 52×46, pieds (28, 34) | `idle` 0-5 · `wind` 6-9 · `dive` 10-12 · `hurt` 13-14 · `death` 15-20 |
| Squale des schistes, `squale.png` | 96×64, pieds (50, 52) | `idle` 0-7 · `walk` 8-15 · `wind` 16-19 · `leap` 20-23 · `bite` 24-27 · `beached` 28-33 · `hurt` 34-35 · `death` 36-43 |
| Cribleur, `cribleur.png` | 90×82, pieds (36, 74) | `idle` 0-7 · `walk` 8-15 · `sift` 16-19 · `toss` 20-25 · `wind` 26-30 · `slam` 31-37 · `hurt` 38-39 · `death` 40-47 |
| Huissier, `huissier.png` | 112×112, pieds (48, 104) | `idle` 0-7 · `walk` 8-15 · `wind` 16-20 · `thrust` 21-27 · `raise` 28-32 · `stamp` 33-39 · `serve` 40-45 · `hurt` 46-47 · `death` 48-56 |
| Corneille à grelots, `corneille.png` | 58×54, pieds (28, 42) | `idle` 0-7 · `fly` 8-13 · `wind` 14-17 · `dive` 18-19 · `loot` 20-25 · `hurt` 26-27 · `death` 28-34 |
| Martelet, `martelet.png` | 66×66, pieds (31, 60) | `idle` 0-7 · `hop` 8-13 · `wind` 14-18 · `hit` 19-24 · `toll` 25-29 · `hurt` 30-31 · `death` 32-39 |
| Gargouille, `gargouille.png` | 84×72, pieds (42, 60) | `stone` 0-0 · `idle` 1-6 · `wake` 7-11 · `fly` 12-17 · `dive` 18-19 · `spit` 20-24 · `hurt` 25-26 · `death` 27-34 |
| Mèche courte, `meche.png` | 50×62, pieds (24, 56) | `idle` 0-5 · `walk` 6-11 · `wind` 12-15 · `run` 16-21 · `hurt` 22-23 · `death` 24-30 |
| Estoupée, `estoupee.png` | 80×64, pieds (36, 56) | `idle` 0-7 · `walk` 8-15 · `wind` 16-20 · `engulf` 21-25 · `hold` 26-31 · `hurt` 32-33 · `death` 34-41 |
| Index, `index.png` | 74×46, pieds (32, 38) | `idle` 0-7 · `walk` 8-15 · `wind` 16-19 · `poke` 20-24 · `leap` 25-27 · `hurt` 28-29 · `death` 30-36 |
| Celui qui tombe, `chute.png` | 64×98, pieds (32, 74) | `idle` 0-7 · `wind` 8-11 · `fall` 12-15 · `hurt` 16-17 · `death` 18-24 |
| Urne à pattes, `urne.png` | 72×72, pieds (34, 60) | `idle` 0-7 · `still` 8-14 · `wake` 15-20 · `walk` 21-28 · `wind` 29-33 · `leap` 34-36 · `spit` 37-42 · `hide` 43-46 · `hurt` 47-49 · `death` 50-56 |
| Girandole, `girandole.png` | 80×80, pieds (40, 60) | `idle` 0-7 · `wind` 8-13 · `fall` 14-17 · `crash` 18-22 · `climb` 23-28 · `hurt` 29-31 · `death` 32-38 |
| Matou d’imprimerie, `matou.png` | 100×72, pieds (50, 62) | `idle` 0-9 · `lick` 10-17 · `walk` 18-25 · `run` 26-33 · `wind` 34-40 · `leap` 41-43 · `hiss` 44-49 · `hurt` 50-52 · `death` 53-60 |
| Effraie, `effraie.png` | 120×96, pieds (58, 72) | `idle` 0-7 · `perch` 8-16 · `wake` 17-24 · `wind` 25-30 · `dive` 31-34 · `glide` 35-38 · `screech` 39-44 · `hurt` 45-47 · `death` 48-54 |
| Étançon, `etancon.png` | 140×112, pieds (68, 100) | `still` 0-1 · `idle` 2-9 · `wake` 10-17 · `walk` 18-27 · `wind` 28-33 · `stomp` 34-42 · `squat` 43-47 · `jump` 48-49 · `hurt` 50-52 · `death` 53-60 |
| Renversé, `renverse.png` | 80×80, pieds (40, 66) | `idle` 0-9 · `walk` 10-17 · `wind` 18-23 · `turn` 24-29 · `land` 30-34 · `strike` 35-41 · `hurt` 42-44 · `death` 45-52 |
| **Le Porion**, `porion.png` | 214×172, pieds (92, 156) | `sleep` 0-0 · `rise` 1-7 · `idle` 8-15 · `walk` 16-23 · `draw` 24-28 · `sweep` 29-35 · `brace` 36-39 · `bash` 40-45 · `raise` 46-50 · `slam` 51-57 · `whistle` 58-64 · `stand2` 65-72 · `run2` 73-80 · `draw2` 81-84 · `cut2` 85-91 · `thrust2` 92-97 · `leap` 98-98 · `roar` 99-104 · `hurt` 105-106 · `kneel` 107-111 · `salute` 112-117 · `death` 118-123 |
| **La Colère**, `colere.png` | 180×162, pieds (84, 142) | `sleep` 0-5 · `rise` 6-12 · `idle` 13-20 · `draw` 21-25 · `swing` 26-34 · `raise` 35-39 · `slam` 40-47 · `whirl` 48-55 · `cry` 56-61 · `hurt` 62-63 · `sob` 64-71 · `death` 72-79 |
| **Le Grisou**, `grisou.png` | 168×156, pieds (78, 144) | `sleep` 0-5 · `rise` 6-13 · `idle` 14-21 · `wind` 22-26 · `clap` 27-33 · `breathe` 34-39 · `palm` 40-45 · `burn` 46-51 · `hurt` 52-53 · `death` 54-62 |
| **Les Deux Mains**, `mains.png` | 150×168, pieds (70, 160) | `sleep` 0-0 · `rise` 1-7 · `idle` 8-15 · `clench` 16-20 · `smash` 21-27 · `flatten` 28-34 · `point` 35-38 · `flick` 39-43 · `grab` 44-49 · `open` 50-55 · `hurt` 56-57 · `death` 58-65 |
| **La Compagnie**, `compagnie.png` | 176×152, pieds (82, 142) | `sleep` 0-3 · `rise` 4-9 · `idle` 10-17 · `walk` 18-25 · `talk` 26-31 · `coil` 32-35 · `charge` 36-39 · `vote` 40-45 · `stamp` 46-51 · `idle-jadis` 52-59 · `walk-jadis` 60-67 · `talk-jadis` 68-73 · `coil-jadis` 74-77 · `charge-jadis` 78-81 · `vote-jadis` 82-87 · `stamp-jadis` 88-93 · `hurt` 94-95 · `scatter` 96-101 · `death` 102-109 |
| Le Galibot, `galibot.png` | 48×50, pieds (22, 45) | `idle` 0-9 · `talk` 10-15 · `knock` 16-23 · `wave` 24-29 |
| La Trieuse, `trieuse.png` | 52×56, pieds (24, 51) | `idle` 0-9 · `talk` 10-15 |
| La Mère, `mere.png` | 54×58, pieds (24, 53) | `idle` 0-7 · `talk` 8-13 · `idle-jadis` 14-21 · `talk-jadis` 22-27 |
| Aube, `aube.png` | 48×50, pieds (21, 45) | `idle` 0-9 · `talk` 10-15 · `sing` 16-23 · `reach` 24-31 |
| Les treize fondateurs, `marcheurs.png` | 44×58, pieds (22, 53) | `m0` 0-5 · `m1` 6-11 · `m2` 12-17 · `m3` 18-23 · `m4` 24-29 · `m5` 30-35 · `m6` 36-41 · `m7` 42-47 · `m8` 48-53 · `m9` 54-59 · `m10` 60-65 · `m11` 66-71 · `m12` 72-77 |
| **Le Terril**, `terril.png` | 250×176, pieds (104, 168) | `sleep` 0-3 · `rise` 4-11 · `idle` 12-19 · `raise` 20-24 · `slam` 25-31 · `raise2` 32-36 · `slam2` 37-42 · `gape` 43-48 · `choke` 49-54 · `hurt` 55-56 · `death` 57-65 |
| **Le Grand Silence**, `grand-silence.png` | 232×210, pieds (106, 200) | `sleep` 0-0 · `rise` 1-8 · `idle` 9-16 · `raise` 17-21 · `slam` 22-27 · `wide` 28-32 · `close` 33-38 · `idle-1` 39-46 · `raise-1` 47-51 · `slam-1` 52-57 · `wide-1` 58-62 · `close-1` 63-68 · `idle-2` 69-76 · `raise-2` 77-81 · `slam-2` 82-87 · `wide-2` 88-92 · `close-2` 93-98 · `still` 99-102 · `hurt` 103-104 · `open` 105-110 · `death` 111-119 |

Les boss sont en gras. Le Reflet n’a pas de planche : c’est Eon, assombri par le jeu.

## Décor
Une image par modèle, à la taille indiquée. Le point d'appui (pied, clou ou crochet) de
chacun est `ox`, `oy` dans `src/art/manifest.js` : le modèle doit rester posé au même endroit.

| Groupe | Modèles |
|---|---|
| Statues | `statue-0` 62×116 · `statue-1` 66×112 · `statue-2` 96×136 |
| Lanterne et stèle du Seuil | `lantern` 48×68 · `stele` 46×56 |
| Lanternes des régions | `lantern-vents` 52×82 · `lantern-cathedrale` 52×80 · `lantern-envers` 52×80 · `lantern-fosse` 52×80 · `lantern-mines` 52×80 · `lantern-ville` 52×80 · `lantern-remontee` 52×76 · `lantern-clocher` 58×74 · `lantern-coeur` 52×74 · `lantern-corons` 52×74 · `lantern-foret` 52×74 · `lantern-lac` 52×74 · `lantern-mer` 52×74 · `lantern-mure` 52×74 · `lantern-reliquaire` 52×74 · `lantern-rouage` 52×74 · `lantern-royaume` 52×74 · `lantern-chambre` 52×68 · `lantern-theatre` 52×68 |
| Stèles des régions | `stele-royaume` 46×60 · `stele-cathedrale` 46×58 · `stele-envers` 46×58 · `stele-theatre` 46×58 · `stele-chambre` 46×56 · `stele-clocher` 46×56 · `stele-coeur` 46×56 · `stele-corons` 46×56 · `stele-corons-jadis` 46×56 · `stele-foret` 46×56 · `stele-fosse` 46×56 · `stele-lac` 46×56 · `stele-mer` 46×56 · `stele-mines` 46×56 · `stele-mure` 46×56 · `stele-reliquaire` 46×56 · `stele-remontee` 46×56 · `stele-rouage` 46×56 · `stele-vents` 46×56 · `stele-ville` 46×56 |
| Grande Porte | `door-frame` 220×262 · `door-leaf` 84×160 · `door-leaf-half` 84×160 · `door-leaf-open` 84×160 |
| Architecture | `arch-0` 132×184 · `arch-1` 132×184 · `column-base` 52×48 · `column-shaft-0` 52×64 · `column-shaft-1` 52×64 · `column-shaft-2` 52×64 · `column-shaft-3` 52×64 · `column-cap` 56×46 · `column-broken-0` 52×56 · `column-broken-1` 52×56 · `column-broken-2` 52×56 |
| Plateformes | `platform-3-0` 52×34 · `platform-3-1` 52×34 · `platform-4-0` 68×34 · `platform-4-1` 68×34 · `platform-5-0` 84×34 · `platform-5-1` 84×34 · `platform-9-0` 148×34 · `platform-9-1` 148×34 |
| Objets | `sarcophagus` 112×58 · `bell` 88×66 · `boat` 124×62 · `remains` 54×44 · `urns` 56×32 · `candles-0` 34×26 · `candles-1` 30×26 · `candles-2` 44×26 · `rubble-0` 60×26 · `rubble-1` 72×32 · `rubble-2` 44×20 · `rubble-3` 72×32 |
| Suspendus | `banner-0` 48×128 · `banner-1` 48×104 · `chain-link` 11×28 · `chain-end-0` 20×34 · `chain-end-1` 34×66 · `chain-end-2` 24×50 · `stalactite-0` 34×52 · `stalactite-1` 34×34 · `stalactite-2` 34×44 · `stalactite-3` 34×28 |
| Reliquaire | `trone` 100×156 · `bourdon` 80×118 · `rocher` 60×30 · `coffre` 44×32 · `coffre-ouvert` 44×40 · `autel` 56×40 · `epee-plantee` 24×54 |
| Obstacles | `herse` 26×96 · `ronces` 48×86 · `cristal` 40×44 · `cristal-vif` 40×44 |
| Icônes d'armes | `arme-epee` 54×54 · `arme-spectrale` 54×54 · `arme-lance` 56×56 · `arme-faux` 56×56 · `arme-ciseaux` 54×54 · `arme-marteau` 56×56 · `arme-plume` 56×56 · `arme-ombrelle` 56×56 · `arme-arc` 58×58 · `arme-rivelaine` 58×58 · `arme-encensoir` 56×56 · `arme-cadran` 56×56 · `arme-archet` 58×58 |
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
| Actes III et IV | `cloche-aube` 152×148 · `facade-0` 146×138 · `facade-1` 146×138 · `chevalement-mort` 118×134 · `echelle` 26×132 · `molette` 126×126 · `charpente` 128×124 · `cage-puits` 138×116 · `etai-1` 112×112 · `main-ouverte` 78×106 · `vantail-mine` 36×98 · `etai-2` 88×96 · `main-tendue` 78×96 · `poele` 38×94 · `poele-froid` 38×94 · `vestiaire` 98×92 · `mur-ferme` 96×90 · `escalier-casse` 104×82 · `porte-ouverte` 70×82 · `porte-seule` 58×82 · `ratelier` 112×80 · `crible` 78×60 · `craie` 122×54 · `pompe` 38×52 · `pompe-jadis` 38×52 · `joug` 180×48 · `benne-versee` 52×46 · `table-froide` 70×46 · `table-mise` 70×46 · `benne` 48×42 · `lampions` 130×42 · `croix` 92×36 · `relique-autrefois` 32×36 · `relique-canari` 32×36 · `relique-envers` 32×36 · `relique-filin` 32×36 · `relique-plongee` 32×36 · `charbon-1` 66×34 · `objet-couvert` 32×34 · `objet-godillot` 32×34 · `objet-jeton` 32×34 · `objet-lampe` 32×34 · `objet-registre` 32×34 · `lampe-fondateur` 24×32 · `platform-beffroi-3-0` 52×32 · `platform-beffroi-3-1` 52×32 · `platform-beffroi-4-0` 68×32 · `platform-beffroi-4-1` 68×32 · `platform-beffroi-5-0` 84×32 · `platform-beffroi-5-1` 84×32 · `platform-beffroi-6-0` 100×32 · `platform-beffroi-6-1` 100×32 · `platform-beffroi-7-0` 116×32 · `platform-beffroi-7-1` 116×32 · `platform-coron-3-0` 52×32 · `platform-coron-3-1` 52×32 · `platform-coron-4-0` 68×32 · `platform-coron-4-1` 68×32 · `platform-coron-5-0` 84×32 · `platform-coron-5-1` 84×32 · `platform-coron-6-0` 100×32 · `platform-coron-6-1` 100×32 · `platform-coron-7-0` 116×32 · `platform-coron-7-1` 116×32 · `platform-envers-3-0` 52×32 · `platform-envers-3-1` 52×32 · `platform-envers-4-0` 68×32 · `platform-envers-4-1` 68×32 · `platform-envers-5-0` 84×32 · `platform-envers-5-1` 84×32 · `platform-envers-6-0` 100×32 · `platform-envers-6-1` 100×32 · `platform-envers-7-0` 116×32 · `platform-envers-7-1` 116×32 · `platform-houille-3-0` 52×32 · `platform-houille-3-1` 52×32 · `platform-houille-4-0` 68×32 · `platform-houille-4-1` 68×32 · `platform-houille-5-0` 84×32 · `platform-houille-5-1` 84×32 · `platform-houille-6-0` 100×32 · `platform-houille-6-1` 100×32 · `platform-houille-7-0` 116×32 · `platform-houille-7-1` 116×32 · `platform-mure-3-0` 52×32 · `platform-mure-3-1` 52×32 · `platform-mure-4-0` 68×32 · `platform-mure-4-1` 68×32 · `platform-mure-5-0` 84×32 · `platform-mure-5-1` 84×32 · `platform-mure-6-0` 100×32 · `platform-mure-6-1` 100×32 · `platform-mure-7-0` 116×32 · `platform-mure-7-1` 116×32 · `platform-schiste-3-0` 52×32 · `platform-schiste-3-1` 52×32 · `platform-schiste-4-0` 68×32 · `platform-schiste-4-1` 68×32 · `platform-schiste-5-0` 84×32 · `platform-schiste-5-1` 84×32 · `platform-schiste-6-0` 100×32 · `platform-schiste-6-1` 100×32 · `platform-schiste-7-0` 116×32 · `platform-schiste-7-1` 116×32 · `anneau` 20×28 · `banc-mine` 68×26 · `fumerolle` 36×26 · `rails` 102×26 · `congere-1` 88×24 · `escarbilles` 46×24 · `charbon-0` 40×22 · `tuyau` 130×22 · `congere-0` 54×16 · `nid` 28×16 · `souliers` 122×14 |

À savoir :
- `column-shaft-*` s'empilent : le haut doit se raccorder au bas. Même chose pour `chain-link`.
- `lantern` et `lantern-<région>` : la cage est **vide**, le jeu y ajoute la flamme. Elle est au même
  endroit sur les vingt : son centre reste à 11 px à droite et 40 px au-dessus du point d'appui.
- `door-leaf`, `-half` et `-open` sont la même porte, œil fermé, entrouvert puis ouvert.
- `platform-*` : on marche à 4 px du haut de l'image.
- `tremplin` et `tremplin-bas` sont le même champignon, au repos puis écrasé.
- `pendule` est la lame seule : le jeu la suspend à une chaîne et la balance autour de son crochet.

## Fonds et salles
`bg-far` (cité), `bg-city` (la même avant la catastrophe), `bg-mid`, `bg-near` et `bg-sky`
sont dans `assets/art/`, comme ceux de chaque région (`foret-far`, `foret-mid`…). Les bords gauche et droit se raccordent, sauf pour le ciel. Le sol et les
murs (`terrain-*`, `wall-*`), les murs fissurés (`cicatrice-*`) et les murs oubliés (`mur-*`) sont peints
d'après le plan des salles : à retoucher en dernier.
