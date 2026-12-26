import { TILE, DEPTH } from '../../data/constants.js';
import { place, regional } from '../../art/kit.js';
import { Moths } from '../../life/Critters.js';

const REACH = 26, GLOW = 170;
const HALO = 0.5;                   // assez pour la voir de loin, pas assez pour éblouir
const CAGE = { x: 11, y: -40 };     // centre de la cage, le même pour toutes les régions

/** Lanterne : une cage vide, tenue autrement dans chaque région. Eon rallume la flamme. */
export class Lantern {
  constructor(scene, lighting, { id, x, y }, lit, room) {
    this.scene = scene;
    this.id = id;
    this.x = x * TILE;
    this.y = y * TILE;
    this.lit = false;
    this.glow = GLOW;
    this.fire = { x: this.x + CAGE.x, y: this.y + CAGE.y };
    place(scene, regional('lantern', room), this.x, this.y + 1, DEPTH.props);
    this.light = lighting.add({ x: this.fire.x, y: this.fire.y, radius: 52, power: 0.6, flicker: 0.05 });
    this.halo = scene.add.image(this.fire.x, this.fire.y, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0);
    this.flame = scene.add.sprite(this.fire.x, this.fire.y + 9, 'flame').setOrigin(0.5, 1).setDepth(DEPTH.props + 1).setScale(0.75).setVisible(false);
    if (lit) this.#light(true);
  }

  touches(player) {
    return !this.lit && Math.abs(player.x - this.x) < REACH && Math.abs(player.y - this.y) < 30;
  }

  ignite() { this.#light(false); }

  update(time) {
    if (!this.lit) return;
    this.moths.update(time);
    this.halo.setScale(1 + Math.sin(time * 0.011 + this.x) * 0.03 + Math.sin(time * 0.027) * 0.02);
  }

  #light(instant) {
    this.lit = true;
    this.moths = new Moths(this.scene, this.fire.x, this.fire.y - 4, 3);
    this.flame.setVisible(true).play('flame-burn');
    const goal = { radius: GLOW, power: 1 };
    if (instant) {
      Object.assign(this.light, goal);
      this.halo.setAlpha(HALO);
      return;
    }
    this.flame.setScale(0.1);
    this.scene.tweens.add({ targets: this.flame, scale: 0.75, duration: 700, ease: 'Back.Out' });
    this.scene.tweens.add({ targets: this.light, ...goal, duration: 1700, ease: 'Cubic.Out' });
    this.scene.tweens.add({ targets: this.halo, alpha: { from: 1, to: HALO }, duration: 1300, ease: 'Cubic.Out' });
  }
}
