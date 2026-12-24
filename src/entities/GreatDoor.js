import { TILE, DEPTH } from '../config/constants.js';
import { DOOR } from '../art/props.js';

/** La Grande Porte : une rune par lanterne, et un vantail qui s'enfonce. */
export class GreatDoor {
  constructor(scene, lighting, { x, y }, { litCount, open }) {
    this.scene = scene;
    this.x = x * TILE;
    this.y = y * TILE;
    this.state = open ? 'open' : 'closed';
    const top = this.y - DOOR.height;

    this.beyond = scene.add.image(this.x, this.y - 58, 'glow-gate').setDepth(DEPTH.door - 1).setAlpha(open ? 1 : 0);
    scene.add.rectangle(this.x, this.y, DOOR.open * 2 + 6, 154, 0x03060c).setOrigin(0.5, 1).setDepth(DEPTH.door - 2);
    this.leaf = scene.add.image(this.x, this.y, 'door-leaf').setOrigin(0.5, 1).setDepth(DEPTH.door).setVisible(!open);
    scene.add.image(this.x, this.y, 'door-frame').setOrigin(0.5, 1).setDepth(DEPTH.door + 1);
    this.runes = DOOR.runes.map(([rx, ry]) => scene.add.image(this.x + rx, top + ry, 'glow-rune')
      .setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0));
    this.light = lighting.add({ x: this.x, y: this.y - 80, radius: 130, power: open ? 1 : 0.55 });
    this.setLit(litCount, true);
  }

  setLit(count, instant = false) {
    this.runes.forEach((rune, i) => {
      if (i < count) this.scene.tweens.add({ targets: rune, alpha: 1, duration: instant ? 1 : 1200 });
    });
  }

  open(onDone) {
    if (this.state !== 'closed') return;
    this.state = 'opening';
    const height = this.leaf.height;
    this.scene.tweens.add({ targets: this.beyond, alpha: 1, duration: 2600 });
    this.scene.tweens.add({ targets: this.light, power: 1, radius: 190, duration: 2600 });
    this.scene.tweens.addCounter({
      from: 0, to: height, duration: 2800, ease: 'Quad.In',
      onUpdate: (tween) => {
        // Le vantail descend dans le sol : on rogne ce qui passe dessous.
        const sunk = Math.round(tween.getValue());
        this.leaf.setCrop(0, 0, this.leaf.width, height - sunk);
        this.leaf.y = this.y + sunk;
      },
      onComplete: () => { this.leaf.setVisible(false); this.state = 'open'; onDone?.(); },
    });
  }

  isNear(player, distance) { return Math.abs(player.x - this.x) < distance && Math.abs(player.y - this.y) < 90; }
}
