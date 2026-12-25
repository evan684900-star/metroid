import { DEPTH } from '../../data/constants.js';
import { glide } from '../../core/viewport.js';
import { Barrier } from './Barrier.js';
import { HUE } from '../../data/hues.js';

/** Voile d'ombre : seul le dash passe au travers. */
export class Veil extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    const sheet = (depth, alpha) => scene.add.tileSprite(this.left - 4, this.top, this.width + 8, this.height, 'veil').setOrigin(0).setDepth(depth).setAlpha(alpha);
    this.back = sheet(DEPTH.props, 0.95);
    this.front = sheet(DEPTH.propsFront, 0.62);
    this.edges = [this.left - 4, this.left + this.width + 4].map((x) => scene.add.rectangle(x, this.top, 1, this.height, 0xb07cf0, 0.55).setOrigin(0.5, 0).setDepth(DEPTH.propsFront));
    for (let y = this.top + 30; y < this.bottom; y += 70) scene.lighting.add({ hue: HUE.faille, x: this.x, y, radius: 58, power: 0.6 });
    this.wait = 0;
  }

  blocks(player) { return !player.phasing; }

  update(dt, time, player, effects) {
    this.back.setTilePosition(glide(time * 0.012), glide(time * 0.02));
    this.front.setTilePosition(glide(-time * 0.017), glide(time * 0.034));
    this.edges.forEach((e, i) => e.setAlpha(0.35 + 0.25 * Math.sin(time * 0.004 + i * 2)));
    if ((this.wait -= dt) > 0 || Math.abs(player.x - this.x) > 420) return;
    this.wait = 0.12;
    effects.wisps.emitParticleAt(this.left + Math.random() * this.width, this.top + Math.random() * this.height, 1);
  }
}
