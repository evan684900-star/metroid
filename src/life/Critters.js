import { DEPTH } from '../data/constants.js';
import { audio } from '../core/audio.js';
import { snap } from '../core/viewport.js';

/** Oiseau pâle, posé, qui s'envole quand on approche. */
export class Bird {
  constructor(scene, x, y) {
    this.sprite = scene.add.sprite(x, y, 'bird', 0).setOrigin(0.5, 1).setDepth(DEPTH.fx);
    this.home = { x, y };
    this.wait = 1 + Math.random() * 3;
    this.sprite.setFlipX(Math.random() < 0.5);
  }

  update(time, dt, player) {
    const { sprite } = this;
    if (this.speed) {
      this.speed.y -= 34 * dt;
      sprite.x += this.speed.x * dt; sprite.y += this.speed.y * dt;
      this.life -= dt;
      sprite.setAlpha(Math.min(1, this.life));
      if (this.life <= 0) { sprite.destroy(); return false; }
      return true;
    }
    if (Math.hypot(player.x - sprite.x, player.y - sprite.y) < 62) {
      const dir = Math.sign(sprite.x - player.x) || 1;
      this.speed = { x: dir * (60 + Math.random() * 40), y: -46 - Math.random() * 30 };
      this.life = 3.2;
      sprite.setFlipX(dir < 0).play({ key: 'bird-fly', startFrame: Math.random() < 0.5 ? 0 : 1 });
      audio.play('wings', { near: 0.8 });
      return true;
    }
    this.wait -= dt;
    if (this.wait < 0) {
      // Picore, tourne la tête, attend.
      const peck = sprite.frame.name === 0;
      sprite.setFrame(peck ? 1 : 0);
      if (!peck && Math.random() < 0.4) sprite.setFlipX(!sprite.flipX);
      this.wait = peck ? 0.18 : 0.6 + Math.random() * 3;
    }
    return true;
  }
}

/** Papillons de nuit : tournent autour d'une lumière. */
export class Moths {
  constructor(scene, x, y, count = 3) {
    this.x = x; this.y = y;
    this.list = Array.from({ length: count }, (_, i) => ({
      sprite: scene.add.sprite(x, y, 'moth').setDepth(DEPTH.glow).play({ key: 'moth-fly', startFrame: i % 2 }), a: i * 2.1, r: 12 + i * 6, s: 1.1 + i * 0.35,
    }));
  }

  update(time) {
    const t = time * 0.001;
    for (const m of this.list) {
      m.sprite.x = snap(this.x + Math.cos(t * m.s + m.a) * m.r + Math.sin(t * 3.7 * m.s) * 4);
      m.sprite.y = snap(this.y + Math.sin(t * m.s * 1.4 + m.a) * m.r * 0.6 + Math.cos(t * 5.3) * 2);
    }
  }
}
