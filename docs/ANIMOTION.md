# Revoir les modèles avec Animotion

Animotion tourne sur le PC, en serveur MCP local : il faut donc une session Claude
**ouverte sur ce PC** (application de bureau), avec ce dépôt cloné. Une session dans
le cloud n'y a pas accès.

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

```js
// src/art/overrides.js
eon: { file: 'assets/sprites/eon.png', frame: [60, 60] },
```

## Eon et ses armes
`assets/art/eon-armes.png` : images de **144 × 118 px**, pieds en x = 60, y = 90. Eon **et** son
arme sont sur l'image ; le tracé lumineux du coup est ajouté par le jeu.

| Arme | Coups, images de début à fin |
|---|---|
| Épée ancienne | `1` 0-5 · `2` 6-11 · `3` 12-19 · `haut` 20-24 · `air` 25-30 · `bas` 31-34 · `tenir` 35-38 · `charge` 39-47 |
| Lame spectrale | `1` 48-52 · `2` 53-57 · `3` 58-62 · `4` 63-68 · `haut` 69-73 · `air` 74-78 · `bas` 79-82 · `tenir` 83-86 · `charge` 87-92 |
| Lance abyssale | `1` 93-98 · `2` 99-104 · `3` 105-112 · `haut` 113-117 · `air` 118-123 · `bas` 124-127 · `tenir` 128-131 · `charge` 132-139 |
| Faux maudite | `1` 140-147 · `2` 148-155 · `haut` 156-161 · `air` 162-169 · `bas` 170-173 · `tenir` 174-177 · `charge` 178-188 |

### Eon qui porte son arme
`eon-epee.png`, `eon-spectrale.png`, `eon-lance.png` et `eon-faux.png` : images de **124 × 100 px**,
pieds en x = 60, y = 82. Ce sont **les mêmes images, dans le même ordre**, que la planche `eon`, avec
l'arme en main. Si tu redessines `eon.png`, refais donc aussi ces quatre planches : dès qu'Eon a une
arme, ce sont elles qu'on voit.

## Ennemis
Tournés vers la **droite**, une planche chacun dans `assets/art/`.

| Ennemi | Image, pieds | Animations, images de début à fin |
|---|---|---|
| Rampant des sols, `rampant.png` | 72×52, pieds (36, 47) | `idle` 0-5 · `walk` 6-13 · `wind` 14-17 · `leap` 18-20 · `hurt` 21-22 · `death` 23-30 |
| Esprit errant, `errant.png` | 64×70, pieds (28, 65) | `idle` 0-7 · `wind` 8-14 · `cast` 15-18 · `hurt` 19-20 · `death` 21-29 |
| Chevalier corrompu, `chevalier.png` | 140×112, pieds (58, 100) | `idle` 0-7 · `walk` 8-15 · `wind` 16-21 · `chop` 22-28 · `draw` 29-33 · `sweep` 34-40 · `hurt` 41-42 · `death` 43-52 |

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
| Icônes d'armes | `arme-epee` 54×54 · `arme-spectrale` 54×54 · `arme-lance` 56×56 · `arme-faux` 56×56 |
| Reliques | `relique-onde` · `relique-dash` · `relique-saut` · `relique-griffe` · `relique-vision` 32×32 · `eclat-vie` · `eclat-echo` 18×22 |
| Plantes | `glowcaps-0` 34×24 · `glowcaps-1` 26×18 · `lotus` 58×20 |
| Premier plan | `foreground-0` 172×78 · `foreground-1` 92×106 · `foreground-2` 160×76 · `foreground-3` 132×62 |

À savoir :
- `column-shaft-*` s'empilent : le haut doit se raccorder au bas. Même chose pour `chain-link`.
- `lantern` : une statue agenouillée tend une cage **vide**, le jeu y ajoute la flamme.
- `door-leaf`, `-half` et `-open` sont la même porte, œil fermé, entrouvert puis ouvert.
- `platform-*` : on marche à 4 px du haut de l'image.

## Fonds et salles
`bg-far` (cité), `bg-city` (la même avant la catastrophe), `bg-mid`, `bg-near` et `bg-sky`
sont dans `assets/art/`. Les bords gauche et droit se raccordent, sauf pour le ciel. Le sol et les
murs (`terrain-*`, `wall-*`), les murs fissurés (`cicatrice-*`) et les murs oubliés (`mur-*`) sont peints
d'après le plan des salles : à retoucher en dernier.
