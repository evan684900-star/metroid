import { DEPTH, TILE } from '../../data/constants.js';

export const BELLS = [['gros', 20], ['moyen', 5], ['petit', 1]];

/** Un grelot : il saute, rebondit, tinte, puis roule jusqu'à Eon. */
export class Coin {
  constructor(scene, x, y, kind, value) {
    Object.assign(this, { scene, kind, value, age: 0, wait: 0.45 + Math.random() * 0.35 });
    const a = -Math.PI * (0.22 + Math.random() * 0.56), v = 110 + Math.random() * 110;
    this.vx = Math.cos(a) * v; this.vy = Math.sin(a) * v;
    this.sprite = scene.add.sprite(x, y, `grelot-${kind}`, 0).setDepth(DEPTH.fx - 1).play(`grelot-${kind}`);
    this.sprite.anims.setProgress(Math.random());
    this.half = this.sprite.height / 2;
  }

  /** Renvoie vrai quand Eon le ramasse. */
  update(dt, grid, player, ring) {
    const { sprite } = this, dx = player.x - sprite.x, dy = player.y - 14 - sprite.y, d = Math.hypot(dx, dy) || 1;
    this.age += dt;
    if (this.age > this.wait && (d < 74 || this.age > 1.3)) {
      // Il a reconnu quelqu'un.
      this.pull = Math.min(620, (this.pull ?? 90) + dt * 900);
      sprite.x += (dx / d) * Math.min(d, this.pull * dt); sprite.y += (dy / d) * Math.min(d, this.pull * dt);
      if (d > 11) return false;
      sprite.destroy();
      return true;
    }
    this.vy += 620 * dt;
    const solid = (x, y) => grid.solid(Math.floor(x / TILE), Math.floor(y / TILE));
    const nx = sprite.x + this.vx * dt, ny = sprite.y + this.vy * dt;
    if (solid(nx, sprite.y)) this.vx *= -0.5; else sprite.x = nx;
    if (this.vy > 0 && grid.at(Math.floor(sprite.x / TILE), Math.floor((ny + this.half) / TILE)) >= 0 && !solid(sprite.x, sprite.y)) {
      sprite.y = Math.floor((ny + this.half) / TILE) * TILE - this.half;
      if (this.vy > 60) ring(this);
      this.vy *= -0.42; this.vx *= 0.7;
      if (Math.abs(this.vy) < 24) this.vy = 0;
    } else sprite.y = ny;
    return false;
  }

  destroy() { this.sprite.destroy(); }
}
