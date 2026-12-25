import { snap } from '../../core/viewport.js';
import { DEPTH } from '../../data/constants.js';
import { place } from '../../art/kit.js';
import { audio } from '../../core/audio.js';
import { Barrier } from './Barrier.js';

/**
 * Grille reliée à des dalles ou à des braseros (`needs`). Il les faut tous en même temps.
 * `hold` : elle retombe dès qu'on les lâche ; sinon, une fois levée, elle reste levée.
 */
export class Grate extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    this.lift = this.opened ? 1 : 0;
    this.gate = place(scene, 'herse', this.x, this.bottom, DEPTH.props);
    this.lamps = data.needs.map((id, i) => ({ id, light: scene.add.image(this.x + (i - (data.needs.length - 1) / 2) * 11, this.top - 7, 'dot2').setScale(2).setDepth(DEPTH.terrain + 1).setTint(0x2a2440) }));
    this.#raise();
  }

  #met(id) { return this.scene.plates.held(id) || this.scene.hearths.lit(id); }

  update(dt, time, player, effects) {
    let met = 0;
    for (const { id, light } of this.lamps) { const on = this.opened || this.#met(id); if (on) met++; light.setTint(on ? 0xffc45a : 0x2a2440); }
    const all = met === this.lamps.length;
    if (all && !this.up) { this.up = true; audio.play('herse', { near: this.data.hold ? 0.7 : 1 }); effects.shake(1.2, 0.3); if (!this.data.hold && !this.opened) this.open(); }
    if (!all && this.up && !this.holds(player)) { this.up = false; audio.play('fracas', { near: 0.4 }); effects.shake(1.6, 0.15); }
    const goal = this.up || this.opened ? 1 : 0;
    if (this.lift === goal) return;
    this.lift = goal ? Math.min(1, this.lift + 3.2 * dt) : Math.max(0, this.lift - 7 * dt);
    this.#raise();
  }

  #raise() {
    const { gate } = this, extra = Math.max(0, 88 - this.height), up = snap((this.height - 6) * this.lift);
    gate.y = this.bottom - up;
    gate.setCrop(0, extra + up, gate.width, gate.height - extra - up);
  }

  blocks() { return this.lift < 0.6; }
}
