import { snap } from '../../core/viewport.js';
import { DEPTH, TILE } from '../../data/constants.js';
import { ART } from '../../art/manifest.js';
import { place } from '../../art/kit.js';

/** Grille d'arène : levée d'ordinaire, elle tombe quand le combat commence. */
export class Gate {
  constructor(scene, key, [x, y, h]) {
    this.x = (x + 0.5) * TILE;
    this.bottom = y * TILE;
    this.height = h * TILE;
    this.image = place(scene, key, this.x, this.bottom, DEPTH.props);
    this.spare = Math.max(0, ART.props[key].oy - this.height);       // ce qui dépasse du linteau
    this.zone = scene.add.zone(this.x, this.bottom - this.height / 2, 20, this.height);
    scene.physics.add.existing(this.zone, true);
    this.lower(0);
  }

  /** `t` : 0 levée, 1 fermée. */
  lower(t) {
    const { image, spare, height } = this, up = snap((height + 4) * (1 - t));
    image.y = this.bottom - up;
    image.setCrop(0, spare + up, image.width, Math.max(0, image.height - spare - up)).setVisible(t > 0);
    this.zone.body.enable = t > 0.5;
  }
}
