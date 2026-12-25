import { Foe } from './Foe.js';
import { HUE } from '../../data/hues.js';

/** Esprit errant : il flotte à bonne distance et crache des orbes. On peut les lui rendre. */
export class Errant extends Foe {
  constructor(scene, x, y) {
    super(scene, 'errant', x, y);
    this.floats = true;
    this.body.setAllowGravity(false);
    this.phase = Math.random() * 6;
    this.setAlpha(0.92);
    this.light = scene.lighting.add({ hue: HUE.lune, x: this.x, y: this.y - 30, radius: 62, power: 0.7 });
  }

  notice() { this.sound('errant', 0.7); }
  died() { this.light.power = 0; }
  worsen() { this.light.power = 1; this.light.flicker = 0.35; this.sound('errant', 0.8); }
  destroy(...a) { this.scene?.lighting.remove(this.light); super.destroy(...a); }

  think(dt, player, gap) {
    const { body, stats, home } = this;
    this.phase += dt;
    this.light.x = this.x; this.light.y = this.y - 30;
    if (this.reeling(dt)) { body.velocity.y *= Math.exp(-5 * dt); return; }
    let gx = home.x + Math.sin(this.phase * 0.5) * 34, gy = home.y + Math.sin(this.phase * 1.7) * 9;
    if (this.noticed) {
      this.face(gap.dir);
      // Il tourne autour d'Eon, ni trop près ni trop loin, sans quitter son domaine.
      const want = gap.x < stats.near ? stats.far : gap.x > stats.far ? stats.near + 20 : gap.x;
      gx = Phaser.Math.Clamp(player.x - gap.dir * want, home.x - stats.leash, home.x + stats.leash);
      gy = Phaser.Math.Clamp(player.y - 34 + Math.sin(this.phase * 1.7) * 14, home.y - 90, home.y + 90);
    }
    const pull = this.attacking ? 0.4 : 1;
    const ease = 1 - Math.exp(-3 * dt), cap = stats.drift * (gap.x < stats.near ? 1.7 : 1);
    body.velocity.x += (Phaser.Math.Clamp((gx - this.x) * 1.6, -cap, cap) * pull - body.velocity.x) * ease;
    body.velocity.y += (Phaser.Math.Clamp((gy - this.y) * 1.6, -cap, cap) * pull - body.velocity.y) * ease;

    if (this.state === 'wind') {
      if (this.clock > 0.58) this.#cast(gap);
    } else if (this.state === 'strike') {
      if (this.clock > 0.3) { this.rest = stats.rest + Math.random() * 0.7; this.enter('patrol', 'idle'); }
    } else if (this.noticed && this.rest <= 0 && gap.x < stats.sight && this.combat.mayAttack()) {
      this.enter('wind', 'wind');
      this.warn(12, -34);
      this.sound('errant', 0.4);
    }
  }

  #cast(gap) {
    const { orb } = this.stats, x = this.x + this.facing * 14, y = this.y - 34;
    this.enter('strike', 'cast');
    const aim = Math.atan2(gap.dy + 20, gap.dx - this.facing * 14);
    // Affaibli, il en crache trois.
    const fan = this.wear ? [-1, 0, 1] : [0];
    for (const i of fan) this.combat.shoot(x, y, Math.cos(aim + i * orb.spread) * orb.speed, Math.sin(aim + i * orb.spread) * orb.speed, orb.damage);
  }
}
