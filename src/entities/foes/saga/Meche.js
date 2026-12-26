import { Walker } from '../Foe.js';

/** Mèche courte : allumée, elle court vers quelqu'un. N'importe qui. Mieux vaut la souffler avant, ou d'un coup de lame. */
export class Meche extends Walker {
  constructor(scene, x, y) { super(scene, 'meche', x, y); this.lamp = scene.lighting.add({ x: this.x, y: this.y - 34, radius: 48, power: 0.6, flicker: 0.12 }); }

  think(dt, player, { x, y, dir }) {
    Object.assign(this.lamp, { x: this.x, y: this.y - 34 });
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    if (!this.noticed) { this.roam(70); return; }
    this.face(dir);
    if (this.rest <= 0 && x < 240 && y < 90) { this.begin(this.#run()); return; }
    this.body.setVelocityX(0);
    this.show('idle');
  }

  *#run() {
    const { stats, body, scene } = this;
    yield* this.ready('wind', stats.ready, { rush: stats.run, glow: [0, -38], sound: 'ignite' });
    this.enter('strike', 'run');
    this.lamp.power = 1.1; this.lamp.radius = 84;
    for (let t = 0; t < stats.fuse; t += this.dt) {
      if (this.gap.x > 14) this.face(this.gap.dir);
      const stuck = body.blocked[this.facing > 0 ? 'right' : 'left'];
      body.setVelocityX(this.facing * stats.run * (1 + this.wear * 0.15));
      if (stuck && body.blocked.down) body.setVelocityY(-270);
      if (Math.random() < 0.5) scene.effects.release(this.x, this.y - 38, [0xffe49a, 0xf08030], 1, 4);
      if (!this.omen && this.scene.time.now - (this.shone ?? 0) > 600 && this.gap.x < stats.reach + stats.run * 0.36 && this.gap.y < 60) this.foretell(0, [6, -34]);
      if (this.gap.x < stats.reach && this.gap.y < 36) {
        if (this.combat.foeStrike(this, stats.head) && this.clashed) return;
        break;
      }
      yield;
    }
    yield* this.during(0.22, (k) => { body.setVelocityX(0); this.setTint(Math.floor(k * 6) % 2 ? 0xffffff : 0xffb060); });
    this.#burst();
  }

  #burst() {
    const { blast } = this.stats, { scene } = this, { effects, player, gas } = scene, y = this.y - 18;
    effects.ring(this.x, y, 'glow-menace', 5);
    effects.bloom(this.x, y, this.stats.ichor, true);
    effects.burst(this.x, y, [0xfff6d0, 0xffd070, 0xff8a34, 0xd8402c], 26);
    effects.shake(4, 0.28);
    this.sound('fracas');
    if (Math.hypot(player.x - this.x, player.y - 14 - y) < blast.radius) this.combat.harm(blast.damage, this.x);
    const pool = gas.pools.find((p) => p.state === 'grisou' && this.x > p.x && this.x < p.x + p.w && y > p.y && y < p.y + p.h);
    if (pool) gas.light(pool, player.x > this.x ? 1 : -1);
    this.#out();
    this.dead = this.gone = true;
  }

  /** Parée : la flamme s'éteint, et elle avec. */
  jarred(stagger, dir) { this.wound(this.hp, { dir, push: 160, stagger }); this.combat.purse.spill(this.x, this.y - 16, this.stats.purse * 2); }

  #out() { this.scene.lighting.remove(this.lamp); }
  died() { this.#out(); }
}
