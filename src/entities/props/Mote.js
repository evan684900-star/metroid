import { DEPTH } from '../../data/constants.js';

/** Braise d'Echo ou de vie : elle jaillit, hésite, puis file vers Eon. */
export class Mote {
  constructor(scene, x, y, kind) {
    this.kind = kind;
    this.sprite = scene.add.image(x, y, `mote-${kind}`).setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD);
    const a = -Math.PI * (0.15 + Math.random() * 0.7), v = 60 + Math.random() * 90;
    this.vx = Math.cos(a) * v; this.vy = Math.sin(a) * v;
    this.age = -Math.random() * 0.2;
  }

  /** Renvoie vrai quand Eon l'attrape. */
  update(dt, time, player) {
    const { sprite } = this, dx = player.x - sprite.x, dy = player.y - 18 - sprite.y, d = Math.hypot(dx, dy) || 1;
    this.age += dt;
    const pull = Math.max(0, this.age - 0.35) * 1500;
    this.vx += (dx / d) * pull * dt; this.vy += (dy / d) * pull * dt;
    const drag = Math.exp(-3.2 * dt);
    this.vx *= drag; this.vy *= drag;
    sprite.x += this.vx * dt; sprite.y += this.vy * dt;
    sprite.setScale(1 + Math.sin(time * 0.02 + sprite.y) * 0.2);
    if (this.age < 0.35 || (d > 12 && this.age < 5)) return false;
    sprite.destroy();
    return true;
  }
}
