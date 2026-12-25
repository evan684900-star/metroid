import { ART } from '../art/manifest.js';

const { size, ox, oy, swings } = ART.hats;

/**
 * La coiffe posée sur la tête d'Eon. Chaque image d'Eon dit où est sa tête et comment
 * elle penche (`heads`) ; la coiffe a une image par attitude, en trois balancements.
 */
export class Hat {
  constructor(scene, depth) {
    this.sprite = scene.add.sprite(0, 0, 'eon', 0).setDepth(depth).setVisible(false).setOrigin(ox / size, oy / size);
    this.id = null;
    this.lean = 0;
    this.shown = true;
  }

  /** `id` : identifiant de coiffe, ou `null`. L'image doit déjà être chargée. */
  wear(id) {
    this.id = id && this.sprite.scene.textures.exists(`coiffe-${id}`) ? id : null;
    if (this.id) this.sprite.setTexture(`coiffe-${id}`, 1).setOrigin(ox / size, oy / size);
    this.sprite.setVisible(this.shown && !!this.id);
  }

  setVisible(on) { this.shown = on; this.sprite.setVisible(on && !!this.id); }

  /** `head` : [x, y, attitude] depuis les pieds ; `drift` : vitesse d'Eon, dans le sens de son regard. */
  update(dt, x, y, head, facing, drift) {
    if (!this.id || !head) return;
    const { sprite } = this, [hx, hy, pose] = head, want = Phaser.Math.Clamp(drift / 110, -1, 1);
    this.lean += (want - this.lean) * Math.min(1, dt * 7);
    const swing = this.lean > 0.45 ? 0 : this.lean < -0.45 ? 2 : 1;
    sprite.setPosition(x + hx * facing, y + hy).setFlipX(facing < 0);
    const frame = pose * swings + swing;
    if (sprite.frame.name !== frame) sprite.setFrame(frame);
  }
}
