import { TILE, DEPTH } from '../data/constants.js';
import { glide } from '../core/viewport.js';

export class Water {
  constructor(scene, areas) {
    this.scene = scene;
    this.areas = areas.map((a) => {
      const x = a.x * TILE, y = a.y * TILE, w = a.w * TILE, h = a.h * TILE;
      const top = y + (a.deep ? 0 : 5), height = y + h - top;
      const strip = (key, alpha, tall) => scene.add.tileSprite(x, top, w, Math.min(tall, height), key).setOrigin(0).setDepth(DEPTH.water).setAlpha(alpha);
      const body = strip('water', a.deep ? 0.94 : 0.72, 48);
      if (height > 48) scene.add.rectangle(x, top + 48, w, height - 48, 0x0b1c38, 0.94).setOrigin(0).setDepth(DEPTH.water);
      return { deep: a.deep, top, rect: new Phaser.Geom.Rectangle(x, top, w, height), body, glint: strip('glint', 0.75, 24) };
    });
  }

  update(time) {
    for (const { body, glint } of this.areas) {
      body.tilePositionX = glide(time * 0.006);
      glint.tilePositionX = glide(-time * 0.011);
      glint.setAlpha(0.6 + Math.sin(time * 0.0017) * 0.2);
    }
  }

  /** Zone d'eau contenant ce point, ou null. */
  at(x, y) { return this.areas.find((a) => a.rect.contains(x, y)) ?? null; }
}
