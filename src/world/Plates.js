import { TILE, DEPTH } from '../data/constants.js';
import { place } from '../art/kit.js';
import { audio } from '../core/audio.js';
import { snap } from '../core/viewport.js';
import { HUE } from '../data/hues.js';

/** Dalles qui s'enfoncent : elles ne tiennent que tant que quelqu'un est dessus, Eon ou son double. */
export class Plates {
  constructor(scene, list = []) {
    this.scene = scene;
    this.list = list.map(({ id, x, y, w = 2 }) => ({
      id, left: x * TILE, right: (x + w) * TILE, y: y * TILE, sink: 0, down: false,
      image: place(scene, 'dalle', (x + w / 2) * TILE, y * TILE + 1, DEPTH.props),
      light: scene.lighting.add({ hue: HUE.lune, x: (x + w / 2) * TILE, y: y * TILE - 6, radius: 40, power: 0.4 }),
    }));
  }

  held(id) { return this.list.some((p) => p.id === id && p.down); }

  update(dt, player, twin) {
    const on = (p, who) => who && who.x > p.left - 3 && who.x < p.right + 3 && Math.abs(who.y - p.y) < 5;
    for (const p of this.list) {
      const down = (on(p, player) && player.grounded) || on(p, twin);
      if (down !== p.down) {
        p.down = down;
        const near = Math.max(0.15, 1 - Math.hypot(player.x - p.left, player.y - p.y) / 420);
        audio.play(down ? 'dalle' : 'dalle-haut', { near });
        if (down) this.scene.effects.puffs.emitParticleAt((p.left + p.right) / 2, p.y - 1, 4);
      }
      p.sink += ((down ? 3 : 0) - p.sink) * Math.min(1, dt * 16);
      p.image.y = snap(p.y + 1 + p.sink);
      p.light.power += ((down ? 0.95 : 0.4) - p.light.power) * Math.min(1, dt * 8);
      p.light.radius = down ? 74 : 40;
    }
  }
}
