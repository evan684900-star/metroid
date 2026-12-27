import { TILE } from '../../../data/constants.js';
import { POWERS } from '../../../data/powers.js';
import { HUE } from '../../../data/hues.js';
import { audio } from '../../../core/audio.js';

const NOTES = [0xaef5e6, 0x4fd0c8, 0xffffff];

/** La Gerbe : l'Onde, lancée vers le ciel. Une colonne de notes monte devant Eon et emporte ce qui s'y trouve. */
export class Gerbe {
  constructor(powers) { Object.assign(this, { scene: powers.scene, player: powers.player, combat: powers.combat }); this.columns = []; }

  cast() {
    const { scene, player } = this, { pause, tall, wide } = POWERS.gerbe, { effects, terrain: { grid } } = scene, x = player.x + player.facing * 26, foot = player.y;
    player.cast('cast', pause);
    audio.play('gerbe');
    // Elle s'arrête au premier plafond.
    let top = foot - tall;
    for (let y = foot - 20; y > foot - tall; y -= TILE) if (grid.solid(Math.floor(x / TILE), Math.floor(y / TILE)) || scene.barriers.stops(x, y)) { top = Math.min(foot - 24, Math.ceil(y / TILE) * TILE); break; }
    effects.spell('geyser', x, foot, 'echo', { scale: 1.15 });
    effects.spell('sceau', x, foot, 'echo', { scale: 0.7, flat: 0.32, power: 0.4 });
    effects.shake(1.6, 0.16);
    this.columns.push({ x, foot, top, wide, clock: 0, tip: foot, struck: new Set(), light: scene.lighting.add({ hue: HUE.sorts, x, y: foot - 30, radius: 110, power: 1 }) });
  }

  update(dt) { this.columns = this.columns.filter((c) => this.#rise(c, dt)); }

  #rise(c, dt) {
    const { scene, combat } = this, { speed, lasts, damage } = POWERS.gerbe, { effects } = scene, before = c.tip;
    c.clock += dt;
    c.tip = Math.max(c.top, c.tip - speed * dt);
    c.light.y = c.tip;
    c.light.power = Math.max(0, 1 - c.clock / lasts);
    effects.release(c.x, c.tip, NOTES, 2, c.wide * 0.8);
    if (Math.random() < dt * 26) effects.wisps.emitParticleAt(c.x + (Math.random() - 0.5) * c.wide, c.tip + Math.random() * (c.foot - c.tip), 1);
    combat.strike(new Phaser.Geom.Rectangle(c.x - c.wide / 2, c.tip, c.wide, c.foot - c.tip), { damage, critPower: 1.6, push: 6, stagger: 1.8, kind: 'onde', power: 'gerbe', at: c.tip + 10, tosses: true }, c.struck);
    for (let y = before; y >= c.tip; y -= 10) scene.barriers.sing(c.x, y);
    if (c.clock < lasts) return true;
    scene.lighting.remove(c.light);
    return false;
  }
}
