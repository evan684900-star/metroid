import { DEPTH } from '../../data/constants.js';
import { place } from '../../art/kit.js';
import { audio } from '../../core/audio.js';
import { bus } from '../../core/bus.js';
import { Barrier } from './Barrier.js';

const RUBBLE = [0x8c8c9c, 0x454658, 0x2c2d3e, 0xd4934c], TILES = 3;

/** Une dalle fendue, sous les pieds. On peut danser dessus : seul ce qui tombe comme une cloche la fait céder. */
export class Slab extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    this.parts = [];
    if (this.opened) return;
    for (let i = 0; i < data.w / TILES; i++) this.parts.push(place(scene, 'dalle-fendue', this.left + (i + 0.5) * TILES * 16, this.bottom, DEPTH.terrain + 1));
  }

  struck(kind, effects) {
    if (this.opened) return false;
    if (kind !== 'glas') { effects.burst(effects.scene.player.x, this.top, RUBBLE, 4); audio.play('hit-fer', { near: 0.35, rate: 0.7 }); return true; }
    this.open();
    audio.play('dalle');
    effects.shake(5, 0.45);
    effects.hold(0.09);
    for (let x = this.left + 8; x < this.left + this.width; x += 12) { effects.burst(x, this.top + 6, RUBBLE, 9); effects.spell('poussiere', x, this.bottom, 'os', { scale: 0.7, power: 0 }); }
    for (const part of this.parts) this.scene.tweens.add({ targets: part, y: part.y + 60, angle: (Math.random() - 0.5) * 50, alpha: 0, duration: 420, ease: 'Quad.In', onComplete: () => part.destroy() });
    bus.emit('slab', this.id);
    return true;
  }
}
