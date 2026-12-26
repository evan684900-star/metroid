import { ART } from '../art/manifest.js';
import { Bounce } from './Bounce.js';
import { hatManners } from '../data/manners.js';

const { size, ox, oy, swings } = ART.hats;

/**
 * La coiffe posée sur la tête d'Eon. Chaque image d'Eon dit où est sa tête et comment
 * elle penche (`heads`) ; la coiffe a une image par attitude et par balancement, et son
 * propre poids (voir Bounce.js) : elle saute, traîne et retombe.
 */
export class Hat {
  constructor(scene, depth) {
    this.sprite = scene.add.sprite(0, 0, 'eon', 0).setDepth(depth).setVisible(false).setOrigin(ox / size, oy / size);
    this.id = null;
    this.bounce = new Bounce();
    this.shown = true;
  }

  /** `id` : identifiant de coiffe, ou `null`. L'image doit déjà être chargée. */
  wear(id) {
    this.id = id && this.sprite.scene.textures.exists(`coiffe-${id}`) ? id : null;
    this.bounce.wear(hatManners(this.id));
    if (this.id) this.sprite.setTexture(`coiffe-${id}`, swings >> 1).setOrigin(ox / size, oy / size);
    this.sprite.setVisible(this.shown && !!this.id);
  }

  setVisible(on) { this.shown = on; this.sprite.setVisible(on && !!this.id); }

  /** `head` : [x, y, attitude] depuis les pieds ; `moves` : ce que fait Eon (voir Bounce.step). */
  update(dt, x, y, head, facing, moves) {
    if (!this.id || !head) return;
    const { sprite } = this, [hx, hy, pose] = head;
    this.bounce.step(dt, moves);
    sprite.setPosition(x + hx * facing, y + hy - this.bounce.height).setFlipX(facing < 0);
    const frame = pose * swings + this.bounce.frame(swings);
    if (sprite.frame.name !== frame) sprite.setFrame(frame);
  }
}
