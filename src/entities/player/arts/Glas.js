import { POWERS } from '../../../data/powers.js';
import { audio } from '../../../core/audio.js';
import { bus } from '../../../core/bus.js';
import { perk } from '../../../systems/Perks.js';

const WIND = 0.14;            // il s'arrête en l'air, le temps d'une note
const FALL = 700;

/** Le Glas : Eon tombe comme une cloche. Rien ne le blesse pendant la chute ; en bas, tout l'entend. */
export class Glas {
  constructor(powers) { Object.assign(this, { powers, scene: powers.scene, player: powers.player, combat: powers.combat }); }

  start() {
    const { player, scene } = this, { movement: m, body } = player;
    player.arsenal.cancel();
    m.enter('slam');
    m.jumpAsk = 0;
    this.from = player.y;
    this.struck = new Set();
    body.setMaxVelocity(1000, FALL);
    player.shield(3, 'glas');
    audio.play('glas-chute');
    scene.effects.spell('anneau', player.x, player.y - 20, 'or', { scale: 0.7, power: 0.4 });
  }

  /** Une image de chute, appelée par Movement tant que l'état dure. */
  step() {
    const { player, scene, combat } = this, { movement: m, body } = player, { effects } = scene, { damage } = POWERS.glas;
    if (m.clock < WIND) { body.setGravityY(0).setVelocity(0, -20); return; }
    body.setGravityY(0).setVelocity(0, FALL);
    effects.gust(player.x + (Math.random() - 0.5) * 22, player.y - 44, player.x + (Math.random() - 0.5) * 14, player.y - 4, 0xffe0a0);
    combat.strike(new Phaser.Geom.Rectangle(body.x - 7, body.y + 4, body.width + 14, body.height + 12), { damage: damage * 0.5, push: 40, stagger: 1.5, kind: 'glas', power: 'glas', at: player.y - 6 }, this.struck);
    if (body.blocked.down || body.touching.down) this.#land(); else if (m.clock > 2.6) this.stop();
  }

  #land() {
    const { player, scene, combat } = this, { effects, barriers } = scene, { damage, wide } = POWERS.glas, loud = 1 + perk('knell');
    const deep = Math.min(1, Math.max(0, player.y - this.from) / 200), reach = wide * (1 + deep * 0.6) * loud;
    this.stop();
    // Une dalle fendue ne l'arrête pas : elle cède, et il continue de tomber.
    if (barriers.strike(new Phaser.Geom.Rectangle(player.x - 8, player.y - 2, 16, 12), 'glas', new Set())) { player.body.setVelocityY(260); return; }
    combat.strike(new Phaser.Geom.Rectangle(player.x - reach, player.y - 34, reach * 2, 42), { damage: damage * (1 + deep) * loud, crit: 0.1, critPower: 1.6, push: 190, stagger: 2.4 + deep, kind: 'glas', power: 'glas', heavy: true, at: player.y - 12, tosses: deep > 0.4 });
    audio.play('glas-choc');
    effects.shake(3 + deep * 3, 0.3);
    effects.hold(0.05 + deep * 0.04);
    effects.ring(player.x, player.y - 4, 'glow-warm', 2.4 + deep * 2);
    effects.spell('sceau', player.x, player.y, 'or', { scale: 1.1 + deep * 0.6, flat: 0.3, power: 0.6 });
    for (const side of [-1, 1]) effects.spell('poussiere', player.x + side * reach * 0.4, player.y, 'os', { scale: 0.8 + deep * 0.4, flip: side < 0, alpha: 0.4, power: 0 });
    bus.emit('slammed', deep);
  }

  stop() {
    const { player } = this;
    player.body.setMaxVelocity(1000, 420);
    if (player.guard === 'glas') player.shield(0.18, 'glas');
    if (player.movement.state === 'slam') player.movement.enter('free');
  }
}
