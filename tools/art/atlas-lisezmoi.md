# Nétherion : l'atlas des textures

Toutes les images du jeu, telles qu'il les affiche, pour la revue des modèles.

**Commence par `planches/00-tout-le-monde.png`**, puis ouvre la planche du modèle qui t'intéresse.
Les planches sont faites pour regarder : fond en damier, images agrandies et numérotées, trait rouge
aux pieds. **On redessine sur les PNG des autres dossiers**, qui sont à la taille du jeu, fond transparent.

| Dossier | Contenu |
|---|---|
| `planches/` | tout, annoté : une planche par personnage, puis décor, fonds, effets, palette |
| `personnages/` | Eon (seul, armé, qui frappe) et les gens qu'il rencontre |
| `ennemis/`, `boss/` | une planche d'animation chacun |
| `decor/` | chaque objet dans son fichier, rangé par région ; `_tout.png` les réunit |
| `fonds/` | ciel, lointain, plan moyen, silhouettes proches de chaque région |
| `salles/` | sols, murs et passages secrets, peints d'après le plan des salles |
| `effets/`, `icones/` | ce que le jeu dessine tout seul au démarrage |
| `palette.gpl`, `palette.hex` | les couleurs du jeu, pour Aseprite, GIMP, LibreSprite, Krita… |

À côté de chaque planche d'animation, le fichier `.json` du même nom suit le format d'Aseprite :
découpe, durée de chaque image, nom de chaque animation, et point d'appui (les pieds).

## Remettre un modèle retouché dans le jeu

1. Garde le **même nom**, la **même taille** et le **même ordre** des images.
2. Pose le PNG dans `assets/sprites/` du projet.
3. Déclare-le dans `src/art/overrides.js` :

```js
export const SPRITE_OVERRIDES = {
  'statue-0': { file: 'assets/sprites/statue-0.png' },          // décor, fond, salle
  rampant: { file: 'assets/sprites/rampant.png', frame: [72, 52] },   // animé : taille d'une image
};
```

4. Relance le jeu. Pour revenir en arrière, efface la ligne.

Deux pièges : si tu redessines `eon`, refais aussi ses planches de coups (`coups-…`) et celles où il porte son arme (`eon-…`),
sinon il changera de tête en dégainant. Et les icônes ne se remplacent pas encore par un fichier :
donne-les à Claude, qui les mettra dans le jeu.

Les règles de style et le message à coller pour Animotion sont dans `ANIMOTION.md`.
