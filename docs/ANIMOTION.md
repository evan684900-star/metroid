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

```js
// src/art/overrides.js
eon: { file: 'assets/sprites/eon.png', frame: [60, 60] },
```

## Décor
Une image par modèle, à la taille indiquée. Le point d'appui (pied, clou ou crochet) de
chacun est `ox`, `oy` dans `src/art/manifest.js` : le modèle doit rester posé au même endroit.

| Groupe | Modèles |
|---|---|
| Statues | `statue-0` 62×116 · `statue-1` 66×112 · `statue-2` 96×136 |
| Lanterne et stèle | `lantern` 48×68 · `stele` 46×56 |
| Grande Porte | `door-frame` 220×262 · `door-leaf` 84×160 · `door-leaf-half` 84×160 · `door-leaf-open` 84×160 |
| Architecture | `arch-0` 132×184 · `arch-1` 132×184 · `column-base` 52×48 · `column-shaft-0` 52×64 · `column-shaft-1` 52×64 · `column-shaft-2` 52×64 · `column-shaft-3` 52×64 · `column-cap` 56×46 · `column-broken-0` 52×56 · `column-broken-1` 52×56 · `column-broken-2` 52×56 |
| Plateformes | `platform-3-0` 52×34 · `platform-3-1` 52×34 · `platform-4-0` 68×34 · `platform-4-1` 68×34 · `platform-9-0` 148×34 · `platform-9-1` 148×34 |
| Objets | `sarcophagus` 112×58 · `bell` 88×66 · `boat` 124×62 · `remains` 54×44 · `urns` 56×32 · `candles-0` 34×26 · `candles-1` 30×26 · `candles-2` 44×26 · `rubble-0` 60×26 · `rubble-1` 72×32 · `rubble-2` 44×20 · `rubble-3` 72×32 |
| Suspendus | `banner-0` 48×128 · `banner-1` 48×104 · `chain-link` 11×28 · `chain-end-0` 20×34 · `chain-end-1` 34×66 · `chain-end-2` 24×50 · `stalactite-0` 34×52 · `stalactite-1` 34×34 · `stalactite-2` 34×44 · `stalactite-3` 34×28 |
| Plantes | `glowcaps-0` 34×24 · `glowcaps-1` 26×18 · `lotus` 58×20 |
| Premier plan | `foreground-0` 172×78 · `foreground-1` 92×106 · `foreground-2` 160×76 · `foreground-3` 132×62 |

À savoir :
- `column-shaft-*` s'empilent : le haut doit se raccorder au bas. Même chose pour `chain-link`.
- `lantern` : une statue agenouillée tend une cage **vide**, le jeu y ajoute la flamme.
- `door-leaf`, `-half` et `-open` sont la même porte, œil fermé, entrouvert puis ouvert.
- `platform-*` : on marche à 4 px du haut de l'image.

## Fonds et salle
`bg-far` (cité), `bg-city` (la même avant la catastrophe), `bg-mid`, `bg-near` et `bg-sky`
sont dans `assets/art/`. Les bords gauche et droit se raccordent, sauf pour le ciel. Le sol et les
murs (`terrain-seuil`, `wall-seuil`) sont peints d'après le plan de la salle : à retoucher en dernier.
