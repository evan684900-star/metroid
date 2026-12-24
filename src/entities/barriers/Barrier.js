import { TILE } from '../../data/constants.js';
import { save } from '../../core/save.js';

/**
 * Obstacle qu'un pouvoir ou une arme fait céder. Occupe un rectangle de
 * tuiles ; une fois ouvert pour de bon, la sauvegarde s'en souvient.
 */
export class Barrier {
  constructor(scene, data) {
    this.scene = scene;
    this.id = data.id;
    this.data = data;
    this.left = data.x * TILE; this.bottom = data.y * TILE;
    this.width = data.w * TILE; this.height = data.h * TILE;
    this.x = this.left + this.width / 2;
    this.top = this.bottom - this.height;
    this.area = new Phaser.Geom.Rectangle(this.left, this.top, this.width, this.height);
    this.zone = scene.add.zone(this.x, this.top + this.height / 2, this.width, this.height);
    scene.physics.add.existing(this.zone, true);
    this.opened = !!save.data.flags[this.id];
  }

  /** Faux si Eon peut passer à travers en ce moment. */
  blocks() { return !this.opened; }
  /** Un coup d'Eon la touche ; `kind` : 'arme', 'griffe'. Vrai si elle réagit. */
  struck() { return false; }
  update() {}

  open({ forever = true } = {}) {
    this.opened = true;
    if (!forever) return;
    save.data.flags[this.id] = true;
    save.commit();
  }

  holds(player) { return Phaser.Geom.Intersects.RectangleToRectangle(this.area, new Phaser.Geom.Rectangle(player.body.x, player.body.y, player.body.width, player.body.height)); }
}
