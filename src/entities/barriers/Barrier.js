import { TILE } from '../../data/constants.js';
import { save } from '../../core/save.js';
import { COVERS, overturn, place } from '../../art/kit.js';

/**
 * Obstacle qu'un pouvoir ou une arme fait céder. Occupe un rectangle de
 * tuiles ; une fois ouvert pour de bon, la sauvegarde s'en souvient.
 */
export class Barrier {
  constructor(scene, data) {
    this.scene = scene;
    this.id = data.id;
    this.data = data;
    this.over = !!data.over;             // vu de l'Envers : posé au plafond, la tête en bas
    this.left = data.x * TILE; this.bottom = data.y * TILE;
    this.width = data.w * TILE; this.height = data.h * TILE;
    this.x = this.left + this.width / 2;
    this.top = this.bottom - this.height;
    this.area = new Phaser.Geom.Rectangle(this.left, this.top, this.width, this.height);
    this.zone = scene.add.zone(this.x, this.top + this.height / 2, this.width, this.height);
    scene.physics.add.existing(this.zone, true);
    this.opened = !!save.data.flags[this.id];
  }

  /** Le pan de mur peint par-dessus le passage. */
  cover(depth) {
    const at = COVERS[this.id], image = this.scene.add.image(at.x, at.y, this.id).setOrigin(0).setDepth(depth);
    return this.over ? image.setY(this.scene.room.height * TILE - at.y - image.height).setFlipY(true) : image;
  }

  /** Pose un objet à `up` pixels au-dessus du pied de l'obstacle ; à l'Envers, son pied est en haut. */
  stand(key, x, up, depth) {
    return this.over ? overturn(place(this.scene, key, x, this.top + up, depth)) : place(this.scene, key, x, this.bottom - up, depth);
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
