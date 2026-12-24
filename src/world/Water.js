import { TILE, DEPTH } from '../config/constants.js';

export class Water {
  constructor(scene, areas, palette) {
    this.scene = scene;
    this.areas = areas.map((a) => {
      const x = a.x * TILE, y = a.y * TILE, w = a.w * TILE, h = a.h * TILE;
      const top = y + (a.deep ? 0 : 5);
      scene.add.rectangle(x, top, w, y + h - top, a.deep ? palette.waterDeep : palette.water, a.deep ? 0.9 : 0.55)
        .setOrigin(0).setDepth(DEPTH.water);
      const surface = [0, 1].map((i) => scene.add.tileSprite(x, top - 1 + i, w, 3, `ripple-${i}`)
        .setOrigin(0).setDepth(DEPTH.water).setAlpha(i ? 0.5 : 0.9));
      return { deep: a.deep, top, rect: new Phaser.Geom.Rectangle(x, top, w, y + h - top), surface };
    });
  }

  update(time) {
    for (const { surface } of this.areas) {
      surface[0].tilePositionX = time * 0.008;
      surface[1].tilePositionX = -time * 0.013;
    }
  }

  /** Zone d'eau contenant ce point, ou null. */
  at(x, y) { return this.areas.find((a) => a.rect.contains(x, y)) ?? null; }
}
