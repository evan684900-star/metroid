import { view } from '../core/viewport.js';

const WIDTH = 72, OVER = 95;     // largeur de la lisière déchirée ; au-dessus de tout le décor

/** Une marée d'encre qui traverse l'écran : le passage d'une salle à l'autre. */
export class Curtain {
  /** `dir` : 1 si l'on va vers la droite, -1 vers la gauche. */
  constructor(scene, dir) {
    this.dir = dir;
    this.night = scene.add.rectangle(0, 0, view.width + 2, view.height + 2, 0x040510);
    this.edge = scene.add.tileSprite(0, 0, WIDTH, view.height + 2, 'encre').setFlipX(dir < 0);
    for (const part of [this.night, this.edge]) part.setOrigin(0).setScrollFactor(0).setDepth(OVER);
    this.edge.tilePositionY = Math.floor(Math.random() * 256);
  }

  /** `t` : 0 = écran libre, 1 = noir. La lisière précède toujours la nuit. */
  #at(x) {
    const { width: w } = view, right = this.dir > 0;
    this.edge.x = Math.round(right ? x : w - x - WIDTH);
    this.night.x = Math.round(right ? x + WIDTH : w - x - WIDTH - this.night.width);
  }

  close(t) { this.#at(view.width - t * (view.width + WIDTH)); }
  open(t) { this.#at(-WIDTH + t * (view.width + WIDTH)); }
  destroy() { this.night.destroy(); this.edge.destroy(); }
}
