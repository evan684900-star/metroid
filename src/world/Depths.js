import { DEPTH, TILE } from '../data/constants.js';
import { BURIED } from '../data/details.js';
import { ART } from '../art/manifest.js';
import { place } from '../art/kit.js';
import { hash } from '../art/pixels.js';

const NEAR = 4, FAR = 9;          // à quelle profondeur dort un objet, en tuiles
const GAP = 12;                   // tuiles entre deux trouvailles

/**
 * Sous le sol, la pierre n'est pas vide : on y devine des os, des roues, des coffres d'un
 * autre âge, à peine plus clairs que la nuit. Toujours les mêmes, au même endroit.
 */
export function bury(scene, room, grid) {
  const [kinds, tint] = BURIED[room.scenery ?? 'ruines'] ?? BURIED.ruines, found = [];
  const known = kinds.filter((k) => ART.props[k]);
  for (let y = NEAR; y < grid.height - 1; y++) for (let x = 3; x < grid.width - 3; x++) {
    if (hash(x, y, 91) > 0.12 || !grid.stone(x, y) || found.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.5) < GAP)) continue;
    const key = known[Math.floor(hash(x, y, 92) * known.length)], f = ART.props[key], half = Math.ceil(Math.max(f.w, f.h) / 2 / TILE);
    // Il faut de la pierre tout autour, et de l'air pas trop loin au-dessus : sinon personne ne le verra.
    let full = true;
    for (let j = -half - 1; full && j <= half; j++) for (let i = -half; full && i <= half; i++) full = grid.stone(x + i, y + j);
    if (!full) continue;
    let up = 1;
    while (up <= FAR + half && grid.solid(x, y - up)) up++;
    if (up > FAR + half) continue;
    const image = place(scene, key, x * TILE, y * TILE, DEPTH.terrain + 1);
    image.setOrigin(0.5).setAngle([0, 90, 180, 270][Math.floor(hash(x, y, 93) * 4)]).setFlipX(hash(x, y, 94) > 0.5).setTint(tint).setAlpha(0.42);
    found.push([x, y]);
  }
  return found.length;
}
