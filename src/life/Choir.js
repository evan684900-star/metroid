import { TILE, DEPTH } from '../config/constants.js';
import { EON } from '../art/kit.js';

/** Souvenir : les chanteurs d'autrefois, le temps d'une flamme. */
export class Choir {
  constructor(scene, grid, x, y) {
    this.ghosts = [];
    const row = Math.floor(y / TILE);
    for (let i = -7; i <= 7; i++) {
      const gx = x + i * 24 + (i % 2) * 5, col = Math.floor(gx / TILE);
      if (!i || !grid.solid(col, row) || grid.at(col, row - 1) >= 0) continue;
      const ghost = scene.add.sprite(gx, y, 'ghost').setOrigin(EON.ox / EON.width, EON.oy / EON.height)
        .setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0).setFlipX(i > 0).play({ key: i % 3 ? 'ghost-idle' : 'ghost-gaze', startFrame: Math.abs(i * 5) % 6 });
      this.ghosts.push({ ghost, delay: Math.abs(i) / 9 });
    }
  }

  /** `t` : 0 invisible, 1 présent. */
  show(t) {
    for (const { ghost, delay } of this.ghosts) ghost.setAlpha(0.75 * Math.max(0, Math.min(1, t * 1.9 - delay)));
  }

  destroy() { for (const { ghost } of this.ghosts) ghost.destroy(); this.ghosts = []; }
}
