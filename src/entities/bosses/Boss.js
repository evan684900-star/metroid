import { TILE, DEPTH } from '../../data/constants.js';
import { bus } from '../../core/bus.js';
import { Walker } from '../foes/Foe.js';
import { Fall } from '../foes/threats.js';

/**
 * Un boss. Il dort jusqu'à ce que l'arène le réveille, choisit ses attaques
 * selon la distance et sa phase (`choose`), et change de phase quand sa vie
 * franchit un cran : `shift` met alors en scène le passage, intouchable.
 */
export class Boss extends Walker {
  constructor(scene, { id, x, y, arena: [ax, ay, w, h] }) {
    super(scene, id, x, y);
    this.field = { left: ax * TILE, right: (ax + w) * TILE, top: ay * TILE, floor: y * TILE };
    this.dropping = true;            // les plateformes sont pour Eon, pas pour lui
    this.asleep = true;
    this.sacred = false;
    this.last = null;
    this.setDepth(DEPTH.propsFront + 1);
    this.enter('asleep', 'sleep');
    this.anims.setProgress(0);
    this.face(-1);
    this.touch = 0;
  }

  get phase() { return this.wear + 1; }
  get tired() { return this.stats.rest * [1, 0.8, 0.62, 0.5][this.wear]; }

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
    this.enter('shift');
    this.begin(this.#turn(wear));
  }

  *#turn(wear) {
    const { effects } = this.scene;
    this.sacred = true;
    this.body.setVelocityX(0);
    effects.slow(0.5, 0.3);
    yield 0.3;
    yield* this.shift(wear);
    this.sacred = false;
    this.rest = 0.25;
    this.enter('patrol', this.calm);
  }

  /** Mise en scène du passage à la phase suivante. */
  *shift() { yield 0.6; }

  think(dt, player, gap) {
    this.touchPower = 1;
    if (this.asleep) { this.body.setVelocityX(0); return; }
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    if (player.dead) { this.body.setVelocityX(0); this.show(this.calm); return; }
    if (this.rest > 0) { this.stalk(gap); return; }
    this.last = this.choose(player, gap);
    this.begin(this.#attack(this.last));
  }

  *#attack(name) {
    yield* this[name]();
    this.rest = this.tired * (0.8 + Math.random() * 0.4);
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
  died() { this.combat.hush(); this.body.setVelocity(0, 0); this.scene.arena.win(); }
  rot() { this.body.setVelocityX(0); }
}
