import { DEPTH } from '../../data/constants.js';
import { place } from '../../art/kit.js';
import { late, letters } from '../../data/acts.js';
import { audio } from '../../core/audio.js';
import { HUE } from '../../data/hues.js';
import { Barrier } from './Barrier.js';

/** Porte peinte sur un mur. Elle attend une heure qui n'existe pas : la treizième. */
export class HourDoor extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    this.image = place(scene, 'porte-heure', this.x, this.bottom + 1, DEPTH.props);
    this.halo = scene.add.image(this.x, this.bottom - 30, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0);
    this.light = scene.lighting.add({ hue: HUE.or, x: this.x, y: this.bottom - 30, radius: 80, power: 0 });
    this.shown = this.opened ? 1 : 0;
    this.image.setAlpha(1 - this.shown * 0.85);
  }

  /** Celle du Seuil attend en plus les quatre lettres. */
  get awake() { return late() && (!this.data.letters || letters().length === 4); }

  update(dt, time, player, effects) {
    if (!this.awake) return;
    const beat = 0.5 + 0.5 * Math.sin(time * 0.0025);
    if (!this.opened && Math.abs(player.x - this.x) < 46 && Math.abs(player.y - this.bottom) < 50) {
      this.open();
      audio.play('treize');
      effects.ring(this.x, this.bottom - 30, 'glow-warm', 4);
      effects.sparks.emitParticleAt(this.x, this.bottom - 30, 30);
    }
    this.shown += ((this.opened ? 1 : 0) - this.shown) * Math.min(1, dt * 1.6);
    this.image.setAlpha(1 - this.shown * 0.85);
    this.halo.setAlpha(this.opened ? 0.3 : 0.35 + beat * 0.4);
    this.light.power = 0.6 + beat * 0.3;
  }

  blocks() { return this.shown < 0.35; }
}
