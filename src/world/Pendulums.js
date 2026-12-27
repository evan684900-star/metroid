import { TILE, DEPTH } from '../data/constants.js';
import { chainTexture, place } from '../art/kit.js';
import { audio } from '../core/audio.js';

const BLADE = { reach: 30, radius: 17, damage: 14 };      // la lame, sous son attache

/** Balanciers de l'horloge royale : ils n'indiquent plus l'heure, ils la coupent. */
export class Pendulums {
  constructor(scene, list = []) {
    this.scene = scene;
    this.list = list.map(({ x, y, length, time }, i) => {
      const L = length * TILE - 34, px = x * TILE, py = y * TILE;
      return {
        px, py, L, time, phase: i * 1.7, swing: Math.max(0.24, Math.min(0.82, 150 / L)), side: 0,
        chain: scene.add.image(px, py - 4, chainTexture(scene, L)).setOrigin(0.5, 0).setDepth(DEPTH.propsBack - 1),
        blade: place(scene, 'pendule', px, py + L, DEPTH.props),
      };
    });
  }

  update(dt, time, { player, combat }) {
    for (const p of this.list) {
      const a = Math.sin((time / 1000) * (Math.PI * 2 / p.time) + p.phase) * p.swing, s = Math.sin(a), c = Math.cos(a);
      p.chain.setRotation(-a);
      const hx = p.px + s * (p.L - 4), hy = p.py + c * (p.L - 4) - 4;
      p.blade.setPosition(hx, hy).setRotation(-a);
      const x = hx + s * BLADE.reach, y = hy + c * BLADE.reach;
      // Au plus bas de sa course, la lame siffle.
      const side = Math.sign(a);
      if (side !== p.side && p.side) { const far = Math.hypot(x - player.x, y - player.y); if (far < 260) audio.play('balancier', { near: 1 - far / 280 }); }
      p.side = side;
      const near = Math.max(player.body.x, Math.min(x, player.body.right)), tall = Math.max(player.body.y, Math.min(y, player.body.bottom));
      if (dt && Math.hypot(x - near, y - tall) < BLADE.radius) combat.harm(BLADE.damage, x, { by: 'balancier' });
    }
  }
}
