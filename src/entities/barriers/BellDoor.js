import { DEPTH, TILE } from '../../data/constants.js';
import { place } from '../../art/kit.js';
import { snap } from '../../core/viewport.js';
import { audio } from '../../core/audio.js';
import { HUE } from '../../data/hues.js';
import { Barrier } from './Barrier.js';

/** Vantail de mine au bout d'un fil : la clochette qui le tire est trop loin, ou trop petite, pour Eon. */
export class BellDoor extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    const { x, y } = data.bell;
    this.bell = { x: x * TILE, y: y * TILE };
    this.lift = this.opened ? 1 : 0;
    this.gate = place(scene, 'vantail-mine', this.x, this.bottom, DEPTH.props);
    this.image = place(scene, 'clochette', this.bell.x, this.bell.y - 8, DEPTH.propsFront);
    this.light = scene.lighting.add({ hue: HUE.or, ...this.bell, radius: 36, power: this.opened ? 0.3 : 0.7 });
    this.swing = 0;
    this.#raise();
  }

  tug(effects) {
    this.swing = 1;
    audio.play('clochette');
    effects.ring(this.bell.x, this.bell.y, 'glow-warm', 1.2);
    this.light.power = 0.3;
    this.open();
    audio.play('herse', { near: 0.7 });
  }

  update(dt, time) {
    this.swing *= Math.exp(-1.6 * dt);
    this.image.rotation = Math.sin(time * 0.016) * 0.5 * this.swing + Math.sin(time * 0.0013) * 0.03;
    const goal = this.opened ? 1 : 0;
    if (this.lift === goal) return;
    this.lift = Math.min(1, this.lift + dt * 0.9);
    this.#raise();
  }

  #raise() {
    const { gate } = this, extra = Math.max(0, gate.height - this.height), up = snap((this.height - 5) * this.lift);
    gate.y = this.bottom - up;
    gate.setCrop(0, extra + up, gate.width, gate.height - extra - up);
  }

  blocks() { return this.lift < 0.7; }
}
