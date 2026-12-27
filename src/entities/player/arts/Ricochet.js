import { DEPTH, TILE } from '../../../data/constants.js';
import { POWERS } from '../../../data/powers.js';
import { audio } from '../../../core/audio.js';
import { bus } from '../../../core/bus.js';
import { perk } from '../../../systems/Perks.js';
import { input } from '../../../core/input.js';

const CHEST = 18, PULL = 0.24;
const EARLY = 260;            // appuyé un peu trop tôt, le geste attend l'appui (millisecondes)
const LEAST = 0.09;           // un appui bref vise quand même

/**
 * Le Ricochet : en l'air, tout ce qui passe à portée devient un point d'appui. Le temps se
 * retient, on choisit une direction ; Eon part d'un côté, et l'autre part de l'autre.
 */
export class Ricochet {
  constructor(powers) {
    const { scene } = Object.assign(this, { scene: powers.scene, player: powers.player, combat: powers.combat });
    this.hold = null;
    this.aim = null;          // ce sur quoi on rebondirait en ce moment
    this.wait = 0;
    this.asked = -EARLY;
    this.arrow = scene.add.image(0, 0, 'visee').setDepth(DEPTH.fx + 3).setVisible(false);
    this.mark = scene.add.image(0, 0, 'glow-cold').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setVisible(false);
  }

  get target() {
    const { player, scene, combat } = this, { movement: m } = player, { reach } = POWERS.ricochet;
    if (!player.can('ricochet') || m.grounded || m.state !== 'free' || this.wait > 0 || player.casting || player.script) return null;
    let best = null, least = reach;
    const offer = (kind, thing, x, y, size) => {
      const far = Math.hypot(x - player.x, y - player.y + CHEST) - size;
      if (far < least) { least = far; best = { kind, thing, get x() { return kind === 'foe' ? thing.body.center.x : thing.x; }, get y() { return kind === 'foe' ? thing.body.center.y : thing.y; } }; }
    };
    for (const shot of combat.shots) if (shot.owner !== 'eon') offer('shot', shot, shot.x, shot.y, 8);
    for (const bug of scene.fireflies.list) if (bug.awake) offer('bug', bug, bug.x, bug.y, 6);
    for (const foe of combat.foes) if (!foe.dead && !foe.buried && !foe.gone) offer('foe', foe, Phaser.Math.Clamp(player.x, foe.body.x, foe.body.right), Phaser.Math.Clamp(player.y - CHEST, foe.body.y, foe.body.bottom), 0);
    return best;
  }

  /** Le temps se retient. */
  catch(c) {
    if (c.hook) this.asked = this.scene.time.now;
    if (this.scene.time.now - this.asked > EARLY || !input.isDown('interact')) return false;
    const target = this.target;
    if (!target) return false;
    this.asked = -EARLY;
    const { player, scene: { effects } } = this, { lasts } = POWERS.ricochet;
    player.arsenal.cancel();
    this.hold = { target, since: performance.now() };
    player.movement.enter('aim');
    player.shield(1.5, 'ricochet');
    player.body.setVelocity(0, 0).setGravityY(0);
    effects.slow(lasts, 0.05);
    effects.ring(target.x, target.y, 'glow-cold', 1.1);
    audio.play('ricochet-pret');
    audio.duck(lasts, 0.35);
    return true;
  }

  /** Où l'on vise : ce que disent les directions, sinon à l'opposé de l'appui, vers le haut. */
  #way(c) {
    const x = c.axis, y = (c.down ? 1 : 0) - (c.up ? 1 : 0);
    if (x || y) return Math.atan2(y, x);
    return -Math.PI / 2;
  }

  step(c) {
    const { hold, player, scene: { effects } } = this, { target } = hold, held = (performance.now() - hold.since) / 1000, a = this.#way(c);
    player.body.setVelocity(0, 0).setGravityY(0);
    if (target.kind !== 'foe') this.#close(target);
    this.arrow.setVisible(true).setPosition(target.x + Math.cos(a) * 30, target.y + Math.sin(a) * 30).setRotation(a);
    if (Math.cos(a) * player.facing < -0.1) player.face(-player.facing);
    if ((input.isDown('interact') && held < POWERS.ricochet.lasts && effects.slowed > 0) || held < LEAST) return;
    this.#leave(target, a);
  }

  /** Il se hisse jusqu'à l'appui : on repart toujours du même endroit, attrapé de près ou de loin. */
  #close({ x, y }) {
    const { player, scene: { terrain: { grid } } } = this, { width, height } = player.body, nx = player.x + (x - player.x) * PULL, ny = player.y + (y + CHEST - player.y) * PULL;
    const free = (px, py) => [px - width / 2, px + width / 2].every((cx) => [py - height, py - height / 2, py - 1].every((cy) => !grid.solid(Math.floor(cx / TILE), Math.floor(cy / TILE)) && !this.scene.barriers.stops(cx, cy)));
    const to = free(nx, ny) ? [nx, ny] : free(player.x, ny) ? [player.x, ny] : free(nx, player.y) ? [nx, player.y] : null;
    if (to && Math.hypot(to[0] - player.x, to[1] - player.y) > 0.3) player.body.reset(...to);
  }

  #leave(target, a) {
    const { player, combat, scene: { effects } } = this, { speed, damage } = POWERS.ricochet, { kind, thing } = target, dx = Math.cos(a), dy = Math.sin(a), { x, y } = target;
    this.stop();
    const { movement: m, body } = player;
    m.enter('free');
    m.refreshAir();
    m.jumping = false;
    m.soar = 0.45;
    m.coyote = 0;
    m.show = { key: 'double', time: 0.34 };
    // On passe de l'autre côté de l'appui avant de partir, pour ne pas se le reprendre dans la figure.
    body.setVelocity(dx * speed, dy < -0.3 ? Math.min(dy * speed, -385) : dy * speed);
    player.shield(0.3, 'ricochet');
    if (kind === 'shot') { thing.reflect(-Math.sign(dx) || player.facing, null, true); const v = Math.hypot(thing.vx, thing.vy); Object.assign(thing, { vx: -dx * v, vy: -dy * v, straight: true, power: Math.max(22, thing.damage * 1.6), boom: true }); }
    else if (kind === 'bug') thing.spring(-dx, -dy);
    else {
      combat.riposte(thing, { damage, crit: 0.1, critPower: 1.6, push: 0, stagger: 2, kind: 'ricochet', power: 'ricochet', at: y });
      if (!thing.dead) thing.shove?.(-dx, -dy);
    }
    effects.spell('eclat', x, y, 'echo', { scale: 0.9, power: 0.5 });
    effects.spell('souffle', x, y, 'echo', { scale: 0.9, angle: a * 180 / Math.PI, power: 0 });
    effects.ring(x, y, 'glow-cold', 1.6);
    effects.burst(x, y, [0xffffff, 0xaef5e6, 0x4fd0c8], 14, -Math.sign(dx));
    effects.shake(1.8, 0.12);
    audio.play('ricochet');
    player.vitals.gain(perk('bounce'));
    bus.emit('ricochet', kind);
  }

  /** Blessé, rappelé par l'histoire : le temps repart, sans élan. */
  stop() {
    if (!this.hold) return;
    this.hold = null;
    this.wait = 0.16;
    this.arrow.setVisible(false);
    this.scene.effects.slow(0.001, 1);
    if (this.player.guard === 'ricochet') this.player.shield(0.05, 'ricochet');
  }

  update(dt, time) {
    this.wait -= dt;
    if (this.hold && this.player.movement.state !== 'aim') this.stop();
    const aim = this.scene.busy ? null : this.hold?.target ?? this.target;
    if (!!aim !== !!this.aim) bus.emit('footing', !!aim);
    this.aim = aim;
    this.mark.setVisible(!!aim);
    if (aim) this.mark.setPosition(aim.x, aim.y).setScale(0.55 + 0.08 * Math.sin(time * 0.012)).setAlpha(0.75);
  }
}
