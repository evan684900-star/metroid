// Les talismans posés dans le monde : leur emblème, le même que dans le carnet.
import { emblem, EMBLEM } from './emblems.js';

/** Image du talisman `id`, centrée sur (x, y). */
export function charmImage(scene, id, x, y, depth) {
  const key = `talisman-${id}`;
  if (!scene.textures.exists(key)) {
    const copy = Object.assign(document.createElement('canvas'), { width: EMBLEM, height: EMBLEM });
    copy.getContext('2d').drawImage(emblem(id), 0, 0);
    scene.textures.addCanvas(key, copy);
  }
  return scene.add.image(x, y, key).setDepth(depth);
}
