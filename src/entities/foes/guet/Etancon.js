import { Walker } from '../Foe.js';
import { Tremor } from '../threats.js';

/**
 * Étançon : un étai de mine comme les autres, jusqu'à ce qu'il fasse un pas. Ses jambes sont du
 * chêne : au sol, la lame y rebondit. Il faut viser la tête, ou attendre qu'il se plante.
 */
export class Etancon extends Walker {
  constructor(scene, x, y) { super(scene, 'etancon', x, y); this.enter('debout', 'still'); }

  get posted() { return this.state === 'debout'; }
  notice() {}

  /** Eon est-il assez haut pour toucher la poutre ? Planté ou sonné, elle est à sa portée. */
  guards(blow) {
    if (this.posted || blow.kind !== 'arme' || this.stunned || ['open', 'squat'].includes(this.state)) return false;
    return !blow.move?.anim?.endsWith('-haut') && this.scene.player.y > this.y - 26;
  }

  think(dt, player, { x, y, dir, dy }) {
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    const { stats, body } = this;
    if (this.posted) {
      body.setVelocityX(0);
      if ((x < stats.wakes && y < 90 && !player.dead) || this.hp < this.maxHp) this.begin(this.#wake());
      return;
    }
    if (!this.noticed) { this.roam(70); return; }
    if (this.rest <= 0 && y < 110 && this.combat.mayAttack()) {
      if (x < stats.under) { this.begin(this.#sit()); return; }
      if (x < stats.reach) { this.face(dir); this.begin(this.#stomp()); return; }
    }
    if (x > stats.under) this.face(dir);
    if (x > stats.reach * 0.75) this.tread(dir, stats.walk * (1 + this.wear * 0.3)); else { body.setVelocityX(0); this.show('idle'); }
  }

  *#wake() {
    this.face(this.gap.dir);
    this.enter('wind', 'wake');
    this.sound('etancon');
    this.scene.effects.puffs.emitParticleAt(this.x, this.y - 74, 8);
    yield* this.during(0.75, () => this.body.setVelocityX(0));
    this.rest = 0.25;
    this.enter('patrol', 'idle');
  }

  *#stomp() {
    const { stomp, wave, rest } = this.stats, { scene } = this;
    const steps = this.wear ? 2 : 1;
    for (let n = 0; n < steps; n++) {
      this.face(this.gap.dir);
      yield* this.ready('wind', stomp.ready * (n ? 0.75 : 1), { blow: stomp, glow: [20, -64], sound: 'etancon' });
      yield* this.strike(stomp, { 0.3: () => {
        this.sound('fracas', 0.7);
        scene.effects.shake(3, 0.2);
        this.combat.unleash(new Tremor(scene, this.x + this.facing * 40, this.y, this.facing, wave));
      } });
    }
    this.enter('open', 'squat');                          // le pied est resté dans la terre
    yield* this.during(stomp.stuck, () => this.body.setVelocityX(0));
    this.rest = rest + Math.random() * 0.4;
    this.enter('patrol', 'idle');
  }

  /** On s'est mis dessous. Il s'accroupit, saute, et retombe sur ce qu'il y a. */
  *#sit() {
    const { sit, wave, rest } = this.stats, { body, scene } = this;
    this.enter('squat', 'squat');
    this.warn(0, -40);
    this.sound('etancon', 0.8);
    yield* this.during(sit.ready, () => body.setVelocityX(0));
    this.enter('strike', 'jump');
    body.setVelocity(Phaser.Math.Clamp(this.gap.dx * 1.6, -90, 90), -sit.rise);
    yield 0.12;
    for (let t = 0; t < 1.6 && !body.blocked.down; t += this.dt) yield;
    body.setVelocityX(0);
    this.enter('open', 'squat');
    this.sound('fracas');
    scene.effects.shake(4, 0.25);
    this.combat.foeStrike(this, { box: [40, 40, 74, 2], damage: sit.damage, crushing: true });
    for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, this.x + dir * 30, this.y, dir, wave));
    yield sit.stuck;
    this.rest = rest;
    this.enter('patrol', 'idle');
  }
}
