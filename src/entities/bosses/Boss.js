import { settings } from '../../core/settings.js';
import { TILE, DEPTH } from '../../data/constants.js';
import { BOSSES } from '../../data/bosses.js';
import { bus } from '../../core/bus.js';
import { Walker } from '../foes/Foe.js';
import { Fall } from '../foes/threats.js';
import { SHOTS } from '../foes/Projectile.js';
import { spellOf } from '../../art/magie.js';
import { Trials } from '../../systems/Trials.js';
import { SECONDS, CRIES } from './seconds.js';

const EVERY = 3;               // attaques entre deux fois où il montre ce qu'il a appris

/**
 * Un boss. Il dort jusqu'à ce que l'arène le réveille, choisit ses attaques
 * selon la distance et sa phase (`choose`), et change de phase quand sa vie
 * franchit un cran : `shift` met alors en scène le passage, intouchable.
 */
export class Boss extends Walker {
  constructor(scene, { id, x, y, arena: [ax, ay, w, h] }) {
    super(scene, id, x, y);
    this.field = { left: ax * TILE, right: (ax + w) * TILE, top: ay * TILE, floor: y * TILE };
    this.maxHp = this.hp = Math.round(this.maxHp * settings.difficulty.girth);
    this.dropping = true;            // les plateformes sont pour Eon, pas pour lui
    this.asleep = true;
    this.sacred = false;
    this.last = null;
    this.setDepth(DEPTH.propsFront + 1);
    this.enter('asleep', 'sleep');
    this.anims.setProgress(0);
    this.face(-1);
    this.touch = 0;
    spellOf(scene, this.stats.magic, this.stats.ichor[0], true);        // sa magie est teinte avant le combat, pas pendant
  }

  get phase() { return this.wear + 1; }
  get tired() { return this.stats.rest * [1, 0.85, 0.72, 0.6][this.wear] * settings.difficulty.lull; }
  get gather() { return settings.difficulty.wind; }

  /** Rejoué de mémoire : tout en plus fort. */
  louder({ hp, power, rest }) {
    this.maxHp = this.hp = Math.round(this.maxHp * hp);
    const raise = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === 'damage' ? Math.round(v * power) : v && typeof v === 'object' && !Array.isArray(v) ? raise(v) : v]));
    this.stats = { ...raise(this.stats), touch: Math.round(this.stats.touch * power), rest: this.stats.rest * rest };
  }

  /** L'arène lui rend sa liberté. */
  unleash() { this.asleep = false; this.noticed = true; this.touch = this.stats.touch; this.rest = 0.5; this.enter('patrol', this.calm); }
  get calm() { return 'idle'; }

  guards() { return this.sealed; }
  get sealed() { return this.asleep || this.sacred || this.buried; }
  knocked() {}
  /** Le bord de l'arène vaut un mur. */
  blockedAhead(dir) { const { left, right } = this.field, half = this.stats.body[0] / 2 + 6; return (dir > 0 ? this.x + half > right : this.x - half < left) || super.blockedAhead(dir); }

  wound(amount, blow) {
    const died = super.wound(amount, blow);
    this.tell();
    return died;
  }

  /** Sa barre suit sa vie, dans les deux sens. */
  tell() { bus.emit('boss-hp', this.hp / this.maxHp); }

  worsen(wear) {
    this.poise = this.stats.poise;
    this.stunFor = 0;
    this.combat.hush();
    this.combat.catchBreath();
    this.enter('shift');
    this.begin(this.#turn(wear));
  }

  /** Il vacille, tout s'éteint, puis il se relève et la musique repart avec lui. */
  *#turn(wear) {
    const { drama } = this.scene;
    this.sacred = true;
    this.body.setVelocityX(0);
    if (this.solemn) { this.scene.effects.slow(0.5, 0.3); yield 0.3; } else {
      drama.falter(this);
      this.show(this.stats.daze);
      yield* this.during(0.7, (t) => { this.body.setVelocityX(0); drama.gather(this, t); });
      drama.erupt(this, wear, BOSSES[this.kind].turns?.[wear - 1]);
      yield 0.12;
    }
    yield* this.shift(wear);
    this.sacred = false;
    this.rest = 0.25;
    this.enter('patrol', this.calm);
  }

  /** Vrai pour celui qui règle lui-même ses passages, sans éclat. */
  get solemn() { return false; }

  /** Mise en scène du passage à la phase suivante. */
  *shift() { yield 0.6; }

  think(dt, player, gap) {
    this.touchPower = 1;
    if (this.stunned || this.state === 'shift') this.body.setGravityY(1000);      // interrompu en plein saut, il retombe
    if (this.asleep) { this.body.setVelocityX(0); return; }
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    if (player.dead) { this.body.setVelocityX(0); this.show(this.calm); return; }
    if (this.rest > 0) { this.stalk(gap); return; }
    if (Trials.schooled && SECONDS[this.kind] && (this.lesson = (this.lesson ?? 1) + 1) >= EVERY) {
      this.lesson = 0;
      this.last = 'second';
      this.begin(this.#second());
      return;
    }
    this.last = this.choose(player, gap);
    this.begin(this.#attack(this.last));
  }

  *#attack(name) {
    if (this.stats.charms.includes(name)) this.scene.effects.charm(this, { scale: 1.9, back: true, alpha: 0.7 });
    yield* this[name]();
    this.rest = this.tired * (0.8 + Math.random() * 0.4);
    this.enter('patrol', this.calm);
  }

  /** Ce qu'il a appris depuis la dernière fois (seconds.js). */
  *#second() {
    if (!this.shown) { this.shown = true; bus.emit('outcry', { text: CRIES[this.kind], last: false }); }
    this.scene.effects.charm(this, { scale: 2.2, back: true, alpha: 0.8 });
    yield* SECONDS[this.kind](this);
    this.rest = this.tired * 1.1;
    this.enter('patrol', this.calm);
  }

  /** Ce qu'il fait entre deux attaques. */
  stalk(gap) { this.face(gap.dir); this.body.setVelocityX(0); this.show(this.calm); }

  /** Tire une attaque au sort selon son poids ; la précédente a peu de chances de revenir. */
  pick(moves) {
    const list = Object.entries(moves).filter(([, w]) => w > 0).map(([name, w]) => [name, name === this.last ? w * 0.2 : w]);
    let roll = Math.random() * list.reduce((sum, [, w]) => sum + w, 0);
    return (list.find(([, w]) => (roll -= w) <= 0) ?? list[0])[0];
  }

  /**
   * Un duel : il lance une grosse balle ; si Eon la renvoie, il la renvoie aussi, chaque fois plus vite.
   * Au bout de `times` échanges il la manque, et c'est lui qui la prend.
   */
  *rally({ ready, swing, times = 2, speed = 165, damage = 18, from = [24, -40], sound }) {
    yield* this.ready(ready, 0.7, { glow: from, sound });
    this.enter('strike', swing);
    yield 0.12;
    const ball = this.combat.shoot(this.x + this.facing * from[0], this.y + from[1], this.facing * speed, 0, damage, SHOTS.duel);
    ball.from = this;
    ball.volley(this.scene.player, speed);
    this.match = { ball, left: times, speed, swing };
    for (let t = 0; t < 9 && this.combat.shots.includes(ball); t += this.dt) {
      this.body.setVelocityX(0);
      if (this.clock > 0.45) { this.face(this.gap.dir); this.show(this.calm); }
      yield;
    }
    this.match = null;
    yield 0.4;
  }

  /** Une balle lui revient : la reprend-il au vol ? */
  returns(shot) {
    const { match } = this;
    if (match?.ball !== shot || this.sacred) return false;
    const { effects, player } = this.scene;
    if (match.left-- > 0) {
      match.speed *= 1.22;
      this.face(player.x < this.x ? -1 : 1);
      this.enter('strike', match.swing);
      shot.volley(player, match.speed);
      effects.impact(shot.x, shot.y, 1.2);
      effects.hold(0.05);
      this.sound('parade');
      return true;
    }
    Object.assign(shot, { power: this.maxHp * 0.05, perfect: true });
    this.poise = Math.min(this.poise, 1);           // manquée : elle le met à genoux
    effects.slow(0.35, 0.3);
    effects.ring(shot.x, shot.y, 'glow-warm', 5);
    return false;
  }

  /** Marche vers Eon jusqu'à être à portée, sans s'entêter. */
  *close(range, speed, patience = 1.5) {
    for (let t = 0; t < patience && this.gap.x > range; t += this.dt) { this.face(this.gap.dir); this.tread(this.gap.dir, speed); yield; }
    this.body.setVelocityX(0);
    this.face(this.gap.dir);
  }

  /** Des pierres tombent : une sur Eon, les autres au hasard autour. */
  rain(count, { spread = 220, gap = 0.12, ...look } = {}) {
    const { player } = this.scene, { left, right, floor } = this.field;
    for (let i = 0; i < count; i++) {
      const x = i ? player.x + (Math.random() - 0.5) * 2 * spread : player.x;
      this.combat.unleash(new Fall(this.scene, Phaser.Math.Clamp(x, left + 24, right - 24), floor - 30, { ...look, delay: (look.delay ?? 0.8) + i * gap }));
    }
  }

  /** Le corps reste là : la suite appartient à la cinématique. */
  died() {
    this.combat.hush();
    this.body.setVelocity(0, 0);
    if (!this.gentle) this.scene.drama.lastBlow(this, this.scene.player.facing);
    this.scene.arena.win();
  }
  /** Vrai pour ceux qu'on n'abat pas : ils finissent. */
  get gentle() { return false; }
  rot() { this.body.setVelocityX(0); }
}
