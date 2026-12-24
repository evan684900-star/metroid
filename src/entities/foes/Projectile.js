import { DEPTH, TILE } from '../../data/constants.js';

/** Orbe d'un esprit. Un coup de lame bien placé le renvoie. */
export class Projectile {
  constructor(scene, x, y, vx, vy, damage) {
    Object.assign(this, { vx, vy, damage, owner: 'esprit', life: 4.5 });
    this.sprite = scene.add.sprite(x, y, 'orb').setDepth(DEPTH.fx + 1).play('orb');
    this.halo = scene.add.image(x, y, 'glow-menace').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(1.2);
  }

  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }
  get area() { return new Phaser.Geom.Rectangle(this.x - 5, this.y - 5, 10, 10); }

  reflect(dir) {
    const speed = Math.hypot(this.vx, this.vy) * 2.3;
    this.owner = 'eon';
    this.vx = dir * speed;
    this.vy *= -0.3;
    this.life = 1.6;
    this.sprite.setTint(0x9ff5e6);
    this.halo.setTexture('glow-cold').setScale(0.7);
  }

  update(dt, player, grid) {
    if (this.owner !== 'eon') {
      // Il se laisse un peu attirer, pas assez pour être injuste.
      const speed = Math.hypot(this.vx, this.vy), want = Math.atan2(player.y - 14 - this.y, player.x - this.x), now = Math.atan2(this.vy, this.vx);
      const turn = Phaser.Math.Clamp(Phaser.Math.Angle.Wrap(want - now), -0.55 * dt, 0.55 * dt);
      this.vx = Math.cos(now + turn) * speed; this.vy = Math.sin(now + turn) * speed;
    }
    this.sprite.x += this.vx * dt; this.sprite.y += this.vy * dt;
    this.halo.setPosition(this.x, this.y);
    this.life -= dt;
    if (this.life > 0 && !grid.solid(Math.floor(this.x / TILE), Math.floor(this.y / TILE))) return true;
    this.destroy();
    return false;
  }

  burst(effects) { effects.burst(this.x, this.y, [0xffd0c0, 0xe04a5a, 0x7a1840], 9); this.destroy(); }
  destroy() { this.sprite.destroy(); this.halo.destroy(); }
}
