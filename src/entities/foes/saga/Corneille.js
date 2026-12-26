import { Foe } from '../Foe.js';
import { save } from '../../../core/save.js';
import { Purse } from '../../../systems/Purse.js';

const TILE = 16;

/** Corneille à grelots : elle ne veut pas te tuer. Elle veut ta bourse. Rattrapée, elle rend le double. */
export class Corneille extends Foe {
  constructor(scene, x, y) {
    super(scene, 'corneille', x, y);
    this.floats = true;
    this.body.setAllowGravity(false);
    this.phase = Math.random() * 6;
    this.loot = 0;
    this.perched = true;
  }

  #wall(x, y) { return this.grid.solid(Math.floor(x / TILE), Math.floor(y / TILE)); }
  notice() { this.sound('wings'); }

  think(dt, player, gap) {
    const { stats, home, body } = this;
    this.phase += dt;
    if (this.reeling(dt)) { this.perched = false; body.velocity.y += 300 * dt; return; }
    if (this.perform(dt)) return;
    this.touchPower = 1;
    if (this.perched && !this.noticed) { body.setVelocity(0, 0); this.show('idle'); return; }
    this.perched = false;
    this.show(this.loot ? 'loot' : 'fly');
    let gx = home.x, gy = home.y, pace = stats.drift;
    if (this.loot) {                                   // la bourse au bec, elle file, et tourne en rond en se moquant
      gx = Phaser.Math.Clamp(player.x - gap.dir * 210, home.x - stats.leash, home.x + stats.leash);
      gy = player.y - 110 + Math.sin(this.phase * 1.6) * 22;
      pace = stats.flee;
    } else if (this.noticed) {
      gx = player.x - gap.dir * 60; gy = player.y - stats.above + Math.sin(this.phase * 2) * 10;
      if (this.rest <= 0 && gap.x < 130 && gap.dy > 20 && this.combat.mayAttack()) { this.begin(this.#dive()); return; }
    } else if (Math.hypot(home.x - this.x, home.y - this.y) < 8) { this.perched = true; this.setPosition(home.x, home.y); return; }
    const k = 1 - Math.exp(-3 * dt), dx = gx - this.x, dy = gy - this.y, far = Math.hypot(dx, dy) || 1, v = Math.min(pace, far * 2.6);
    let vx = dx / far * v, vy = dy / far * v;
    if (this.#wall(this.x + Math.sign(vx) * 20, this.y - 12)) vx = 0;
    if (this.#wall(this.x, this.y + (vy > 0 ? 6 : -30))) vy = -vy * 0.3;
    body.velocity.x += (vx - body.velocity.x) * k;
    body.velocity.y += (vy - body.velocity.y) * k;
    this.face(this.loot ? Math.sign(body.velocity.x) || 1 : gap.dir);
  }

  *#dive() {
    const { dive, rest, theft } = this.stats, { body, scene } = this;
    this.enter('wind', 'wind');
    this.warn(0, -12);
    this.foretell(dive.ready + 0.2, [8, -12]);
    this.sound('corbeau', 0.8);
    yield* this.during(dive.ready, () => body.setVelocity(-this.gap.dir * 30, -30));
    this.face(this.gap.dir);
    const a = Math.atan2(this.gap.dy - 14, this.gap.dx);
    this.enter('strike', 'dive');
    for (let t = 0; t < dive.time; t += this.dt) {
      body.setVelocity(Math.cos(a) * dive.speed, Math.sin(a) * dive.speed * (1 - 1.5 * (t / dive.time) ** 2));
      if (this.#wall(this.x, this.y + 4)) body.velocity.y = Math.min(0, body.velocity.y);
      const { player } = scene;
      if (Math.abs(player.x - this.x) < 22 && Math.abs(player.y - 16 - (this.y - 10)) < 24 && this.combat.harm(dive.damage, this.x, { foe: this })) {
        const { grelots } = save.data, take = Math.min(grelots, Phaser.Math.Clamp(Math.round(grelots * 0.08), theft[0], theft[1]));
        if (take > 0) { this.loot += take; Purse.add(-take); this.sound('grelot'); scene.effects.release(player.x, player.y - 18, [0xffdc82, 0xe0a040], 10, 14); }
        break;
      }
      yield;
    }
    this.rest = rest + Math.random() * 0.6;
    this.enter('patrol', this.loot ? 'loot' : 'fly');
  }

  died() {
    this.body.setAllowGravity(true).setGravityY(500);
    if (this.loot) { this.combat.purse.spill(this.x, this.y - 10, this.loot * 2); this.loot = 0; }
  }
  /** Sortie de l'écran, elle n'oublie pas ce qu'elle a pris. */
  sleep() { this.body.setVelocity(0, 0); }
}
