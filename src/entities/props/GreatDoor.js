import { snap } from '../../core/viewport.js';
import { TILE, DEPTH } from '../../data/constants.js';
import { place } from '../../art/kit.js';

const HALF = 42;                                      // demi-largeur de l'ouverture
const RUNES = [[-44, -146], [0, -184], [44, -146]];   // sertissages vides de l'arc
const EYE = -92;

/** La Grande Porte : une rune par lanterne, un œil clos, et un vantail qui s'enfonce. */
export class GreatDoor {
  constructor(scene, lighting, { x, y }, { litCount, open }) {
    this.scene = scene;
    this.x = x * TILE;
    this.y = y * TILE;
    this.eyeY = this.y + EYE;
    this.state = open ? 'open' : 'closed';

    scene.add.rectangle(this.x, this.y, HALF * 2 + 4, 156, 0x05060d).setOrigin(0.5, 1).setDepth(DEPTH.door - 2);
    this.beyond = scene.add.image(this.x, this.y - 70, 'glow-gate').setDepth(DEPTH.door - 1).setAlpha(open ? 1 : 0);
    this.flood = scene.add.image(this.x, this.y - 78, 'glow-gate').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(1.5).setAlpha(open ? 0.45 : 0);
    this.leaf = place(scene, 'door-leaf', this.x, this.y, DEPTH.door).setVisible(!open);
    place(scene, 'door-frame', this.x, this.y + 1, DEPTH.door + 1);
    this.eye = scene.add.image(this.x, this.eyeY, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0);
    this.runes = RUNES.map(([rx, ry]) => scene.add.image(this.x + rx, this.y + ry, 'glow-rune')
      .setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0));
    this.light = lighting.add({ x: this.x, y: this.y - 100, radius: 150, power: open ? 1 : 0.6 });
    this.setLit(litCount, true);
  }

  setLit(count, instant = false) {
    this.runes.forEach((rune, i) => {
      if (i < count) this.scene.tweens.add({ targets: rune, alpha: 1, duration: instant ? 1 : 1200 });
    });
  }

  /** 0 : clos, 1 : entrouvert, 2 : grand ouvert. */
  setEye(stage) {
    this.leaf.setTexture(['door-leaf', 'door-leaf-half', 'door-leaf-open'][stage]);
    this.eye.setAlpha([0, 0.45, 0.9][stage]);
  }

  /** `t` de 0 à 1 : le vantail descend dans le sol, on rogne ce qui passe dessous. */
  sink(t) {
    const height = this.leaf.height, sunk = snap(height * t);
    this.leaf.setCrop(0, 0, this.leaf.width, height - sunk);
    this.leaf.y = this.y + sunk;
    this.eye.setAlpha(0.9 * Math.max(0, 1 - t * 1.6)).setY(this.eyeY + sunk);
    this.beyond.setAlpha(t);
    this.flood.setAlpha(0.45 * t);
    this.light.power = 0.6 + 0.4 * t;
    this.light.radius = 150 + 70 * t;
    if (t >= 1) { this.leaf.setVisible(false); this.state = 'open'; }
  }

  isNear(player, distance) { return Math.abs(player.x - this.x) < distance && Math.abs(player.y - this.y) < 90; }
}
