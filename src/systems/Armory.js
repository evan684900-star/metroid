import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { DEPTH, TILE } from '../data/constants.js';
import { SHOTS } from '../entities/foes/Projectile.js';
import { Disc } from '../entities/player/Disc.js';
import { perk, edgeOf } from './Perks.js';

const RAD = Math.PI / 180;
const REACH = 230, LEAN = 24;  // jusqu'où, et de combien de degrés au plus, une flèche se penche vers sa cible
const TUNE = 1.6;             // secondes de silence, et la harpe reprend l'air au début
const semitones = (n) => 2 ** (n / 12);

/**
 * Le caractère de chaque arme, au-delà de ses chiffres : ce qui part avec la lame (encre,
 * flèches, onde de cloche, braises, le Cadran lui-même), et ce qu'elle fait à celui qu'elle
 * touche. Les réglages sont dans data/weapons.js.
 */
export class Armory {
  constructor(scene, { player, effects, barriers, combat, ailments }) {
    Object.assign(this, { scene, player, effects, barriers, combat, ailments });
    this.note = 0;
    this.silence = 0;
    player.on('slash', (move, weapon, id) => { effects.slash(player, move, id, 1 + perk('reach')); this.#follow(move, weapon, id); });
    player.on('whirl', (weapon, struck) => this.#whirl(weapon, struck));
    player.on('beat', (seconds) => this.#measure(seconds));
    player.on('tempo', (n) => this.#inTime(n));
    player.on('relay', (id) => this.#relay(id));
  }

  // --- Ce qui part avec la lame -----------------------------------------------------------

  #follow(move, weapon, id) {
    const { player, combat } = this, { x, facing } = player, y = player.y - 22, power = weapon.damage * edgeOf(id);
    if (move === weapon.heavy && weapon.toll) this.#toll(power);
    for (let i = 0; i < (move.drops ?? 0); i++) {
      const a = move.drops > 1 ? -0.62 + i * 0.24 : -0.06;
      combat.cast(x + facing * 26, y - 4, Math.cos(a) * 330 * facing, Math.sin(a) * 330, weapon.ink * edgeOf(id), SHOTS.encre);
    }
    if (move.drops) audio.play('crache', { near: 0.4, rate: 1.4 });
    if (move.arrows) this.#shoot(move, weapon, power, player, facing);
    if (move.embers) this.#scatter(move.embers, weapon, power);
    if (move.throws) player.arsenal.away = new Disc(this.scene, player.arsenal, edgeOf(id));
    const breath = perk('blade');
    if (breath && this.#whole && move !== weapon.down) combat.cast(x + facing * 30, y + 2, facing * 430, 0, power * move.power * breath, SHOTS.lame);
  }

  get #whole() { const { hp, maxHp } = this.player.vitals; return hp >= maxHp; }

  /** Les flèches de l'Arc-harpe. Tirées à la suite, elles jouent un air. */
  #shoot(move, weapon, power, { x, y }, facing, keen = 1) {
    const { combat } = this, { relayed } = this.player.arsenal, each = power * move.power * keen * (relayed ? weapon.relay ?? 1.4 : 1) / Math.sqrt(move.arrows.length);
    const lean = Math.abs(move.arrows[0]) > 30 ? 0 : this.#lean(x, y - 23, facing);       // droit au-dessus ou au-dessous, on ne vise personne
    for (const angle of move.arrows) {
      const a = angle * RAD + lean, shot = combat.cast(x + Math.cos(a) * 12 * facing, y - 23 - Math.sin(a) * 14, Math.cos(a) * 560 * facing, -Math.sin(a) * 560, each, move.through ? SHOTS.trait : SHOTS.fleche);
      shot.blow = { damage: each, crit: weapon.crit, critPower: weapon.critPower, echo: weapon.echo / move.arrows.length, push: move.push, stagger: move.stagger / Math.sqrt(move.arrows.length), heavy: move.heavy, kind: 'arme', weapon, move, breaks: move.through };
    }
    if (this.silence <= 0) this.note = 0;
    audio.play('harpe', { rate: semitones(weapon.tune[this.note++ % weapon.tune.length]) * (move.through ? 0.5 : 1) });
    this.silence = TUNE;
  }

  /** L'angle qui mène au premier ennemi en vue devant Eon, s'il n'est ni trop haut, ni trop bas, ni derrière un mur. */
  #lean(x, y, facing) {
    const { grid } = this.scene.terrain;
    let best = 0, near = REACH;
    for (const foe of this.combat.foes) {
      if (foe.dead || foe.buried || !foe.body?.enable) continue;
      const dx = (foe.body.center.x - x) * facing, dy = y - foe.body.center.y, far = Math.hypot(dx, dy), angle = Math.atan2(dy, dx);
      if (dx < 12 || far >= near || Math.abs(angle) > LEAN * RAD) continue;
      let clear = true;
      for (let d = 8; clear && d < far - 8; d += 8) clear = !grid.solid(Math.floor((x + Math.cos(angle) * d * facing) / TILE), Math.floor((y - Math.sin(angle) * d) / TILE));
      if (clear) { near = far; best = angle; }
    }
    return best;
  }

  /** Les braises de l'Encensoir : elles tombent autour, et elles attendent. */
  #scatter(count, weapon, power) {
    const { player, combat } = this;
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1) - 0.5, shot = combat.cast(player.x + u * 60, player.y - 30, u * 420, -120 - Math.random() * 60, power * 0.5, SHOTS.tison);
      shot.blow = { damage: power * 0.5, critPower: 1.5, push: 20, stagger: 0.4, kind: 'feu', weapon };
    }
    audio.play('embrase');
  }

  /** Le Marteau-cloche sonne : le sol le répète des deux côtés, et les pierres qui chantent l'entendent. */
  #toll(power) {
    const { player, effects, barriers, combat } = this, { x, y } = player;
    effects.ring(x + player.facing * 40, y - 8, 'glow-warm', 5);
    effects.spell('sceau', x + player.facing * 40, y - 4, 'or', { scale: 1.5, flat: 0.4 });
    effects.shake(4.5, 0.35);
    for (let i = -5; i <= 5; i++) effects.puffs.emitParticleAt(x + i * 26, y - 3, 2);
    audio.play('glas', { near: 0.6, rate: 1.25 });
    combat.strike(new Phaser.Geom.Rectangle(x - 140, y - 34, 280, 38), { damage: power * 0.9, critPower: 1.6, push: 120, stagger: 4, kind: 'onde', heavy: true });
    for (const dx of [-90, -30, 30, 90]) barriers.sing(x + dx, y - 14);
  }

  /** L'Encensoir tourne tout seul, tant qu'on garde le coup. */
  #whirl(weapon, struck) {
    const { player, combat, effects } = this, { box: [back, front, up, down], power, push, stagger } = weapon.whirl, { x, y } = player;
    combat.strike(new Phaser.Geom.Rectangle(x - back, y - up, back + front, up - down), { damage: weapon.damage * power * edgeOf(player.arsenal.id), crit: weapon.crit, critPower: weapon.critPower, echo: 2, push, stagger, kind: 'arme', weapon }, struck);
    effects.release(x, y - 34, weapon.colors, 3, 70);
    audio.play(weapon.sound, { near: 0.45, rate: 1.2 });
  }

  // --- La mesure de l'Archet -----------------------------------------------------------------

  /** Un anneau se referme sur la main : quand il a disparu, c'est maintenant. */
  #measure(seconds) {
    const { scene, player } = this;
    this.hoop?.destroy();
    const hoop = this.hoop = scene.add.image(player.x, player.y - 20, 'mesure').setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    this.closing = { left: seconds, total: seconds };
    hoop.setTint(0xffe8d8);
  }

  #close(dt) {
    const { closing, hoop, player } = this;
    if (!closing) return;
    closing.left -= dt;
    const t = Math.max(0, closing.left / closing.total);
    hoop.setPosition(player.x + player.facing * 16, player.y - 22).setScale(0.22 + t * 1.15).setAlpha(closing.left > 0 ? 0.25 + (1 - t) * 0.75 : 1);
    if (closing.left > 0) return;
    if (closing.left > -0.09) { hoop.setTint(0xffffff).setScale(0.5); return; }
    hoop.destroy();
    this.closing = this.hoop = null;
  }

  #inTime(n) {
    const { player, effects } = this;
    effects.spell('anneau', player.x + player.facing * 20, player.y - 22, n >= 5 ? 'or' : 'sang', { scale: 0.3 + n * 0.09, power: 0.4 });
    audio.play('pizz', { rate: semitones([0, 2, 4, 7, 9, 12][n]) });
    if (n >= 5) this.combat.sure = true;
  }

  // --- La relève -----------------------------------------------------------------------------

  #relay(id) {
    const { player, effects } = this, x = player.x + player.facing * 18, y = player.y - 22;
    player.shield(0.14, 'releve');
    effects.spell('etincelles', x, y, 'or', { scale: 0.9 });
    effects.ring(x, y, 'glow-warm', 1.6);
    effects.ghost(player.figure, 0xffc45a, 0.6);
    effects.hold(0.045);
    audio.play('releve');
    bus.emit('relay', id);
  }

  // --- Ce qu'elle fait à celui qu'elle touche --------------------------------------------------

  /** Combien ce coup vaut de plus : dans le dos, du bout de la lame, sur un blessé, sur un fêlé. */
  craft(foe, { weapon, move }, dir) {
    if (!weapon) return 1;
    const { player } = this, gap = dir > 0 ? foe.body.x - player.x : player.x - foe.body.right;
    let keen = 1;
    if (weapon.behind && foe.facing === dir && foe.kind !== 'coeur') keen *= weapon.behind;
    if (weapon.tip && gap >= weapon.tip[0] && move !== weapon.up && move !== weapon.down) keen *= weapon.tip[1];
    if (weapon.finish && foe.hp < foe.maxHp * 0.35) keen *= weapon.finish;
    if (weapon.cracks && move?.shatters) keen *= 1 + weapon.cracks * this.ailments.shatter(foe);
    return keen;
  }

  /** Et ce qu'il en garde. */
  mark(foe, { weapon, move, damage }) {
    if (!weapon || foe.dead) return;
    if (weapon.burns) this.ailments.burn(foe, Math.max(1, (move ? weapon.damage * edgeOf(this.player.arsenal.id) : damage) * weapon.burns * 0.45));
    if (weapon.cracks && !move?.shatters) this.ailments.crack(foe);
  }

  /** Le Double d'Eon tire aussi. */
  repeat(move, weapon, id, from, facing) { if (move.arrows) this.#shoot(move, weapon, weapon.damage * edgeOf(id), from, facing, 0.7); }

  update(dt) {
    this.silence -= dt;
    this.#close(dt);
    const { arsenal } = this.player;
    if (arsenal.away && !arsenal.away.update(dt)) arsenal.away = null;
  }
}
