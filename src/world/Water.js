import { TILE, DEPTH } from '../data/constants.js';
import { glide, snap } from '../core/viewport.js';

const REACH = 70;                 // hauteur au-dessus de l'eau où l'on se voit encore dedans

/** L'eau : elle glisse, elle brille, elle fait des ronds, et Eon s'y reflète. */
export class Water {
  constructor(scene, areas) {
    this.scene = scene;
    this.rings = [];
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
    const dt = Math.min(0.05, (time - (this.clock ?? time)) / 1000);
    this.clock = time;
    if (this.rings.length) this.rings = this.rings.filter((r) => this.#widen(r, dt));
    if (this.areas.length) this.#mirror(time);
  }

  /** Un rond part de `x` ; `force` : jusqu'où il va. */
  ripple(x, force = 1) {
    const area = this.areas.find((a) => x > a.rect.left && x < a.rect.right && Math.abs(a.top - (this.scene.player?.y ?? a.top)) < 400);
    if (!area || this.rings.length > 14) return;
    const line = () => this.scene.add.rectangle(x, area.top, 1, 1, 0xd8fff4).setOrigin(0.5, 0).setDepth(DEPTH.water + 0.5);
    this.rings.push({ x, area, reach: 34 * force, life: 1, lines: [line(), line()] });
  }

  #widen(r, dt) {
    r.life -= dt * 1.5;
    const far = r.reach * (1 - r.life ** 2);
    r.lines.forEach((line, i) => {
      const x = snap(r.x + (i ? far : -far));
      line.setPosition(x, r.area.top).setSize(2 + far * 0.28, 1).setAlpha(Math.max(0, r.life) * 0.8).setVisible(x > r.area.rect.left + 2 && x < r.area.rect.right - 2);
    });
    if (r.life > 0) return true;
    for (const line of r.lines) line.destroy();
    return false;
  }

  /** Eon dans l'eau : la tête en bas, plus pâle, et qui tremble. */
  #mirror(time) {
    const { scene } = this, { player } = scene;
    const area = player?.shown && this.areas.find((a) => player.x > a.rect.left && player.x < a.rect.right && player.y - 40 < a.top && a.top - player.y < REACH && a.top - player.y > -20);
    this.image ??= scene.add.image(0, 0, 'eon').setDepth(DEPTH.water + 0.2);
    this.image.setVisible(!!area);
    if (!area) return;
    const { figure } = player, sunk = Math.max(0, player.y - area.top), { image } = this;
    image.setTexture(figure.texture.key, figure.frame.name).setOrigin(figure.originX, figure.originY).setFlipX(figure.flipX).setScale(1, -1);
    image.setPosition(snap(figure.x + Math.sin(time * 0.004) * 1.2), snap(2 * area.top - figure.y)).setTint(0x9ad8e0).setAlpha(0.42 * (1 - Math.max(0, area.top - player.y) / REACH));
    // Ce qui trempe n'a pas de reflet ; le reste s'arrête au fond du bassin.
    const foot = figure.displayOriginY - sunk, tall = Math.min(foot, area.rect.height);
    image.setCrop(0, foot - tall, figure.frame.width, tall);
  }

  /** Zone d'eau contenant ce point, ou null. */
  at(x, y) { return this.areas.find((a) => a.rect.contains(x, y)) ?? null; }
}
