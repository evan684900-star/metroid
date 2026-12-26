import { Boss } from '../Boss.js';
import { Tremor } from '../../foes/threats.js';
import { Stamp } from '../../foes/threats-saga.js';
import { SHOTS } from '../../foes/Projectile.js';
import { HUE } from '../../../data/hues.js';
import { bus } from '../../../core/bus.js';

const VOTE = 2.5;            // le temps d'une délibération

/**
 * La Compagnie : trois messieurs, une table, un tampon. Ils siègent dans les deux époques à
 * la fois. Quand ils votent, la salle entière est condamnée : il faut être ailleurs, et
 * ailleurs, c'est autrefois. De l'autre côté, leur vote porte sur du vide.
 */
export class Compagnie extends Boss {
  constructor(scene, data) {
    super(scene, data);
    this.past = !!scene.room.past;
    this.turns = true;                    // on a le droit de changer d'époque en plein combat
    this.votes = 0;
    if (!this.past) this.setAlpha(0.9);
    this.lamp = scene.lighting.add({ x: this.x, y: this.y - 80, radius: 130, power: 0.8, hue: this.past ? HUE.or : HUE.lune });
    this.enter('asleep', this.anims.animationManager.exists('compagnie-sleep') ? 'sleep' : 'idle');
  }

  /** Dans l'autre époque, ils ont l'habit d'époque. */
  show(anim, restart) { const old = `${anim}-jadis`; super.show(this.past && this.sheet.anims[old] ? old : anim, restart); }

  mind() { return { votes: this.votes, void: this.voting ? Math.max(1.6, 3.4 - this.wear * 0.4) : 0, last: this.last }; }
  recall(mind) {
    if (!mind) return;
    this.votes = mind.votes;
    this.last = mind.last;
    if (!mind.void) return;
    // Le tampon est tombé sur une salle vide. Trois messieurs regardent leur papier.
    this.hollow = mind.void;
    this.begin(this.#puzzled());
  }

  step(dt, player) {
    super.step(dt, player);
    Object.assign(this.lamp, { x: this.x, power: this.dead ? 0 : 0.7 });
  }

  choose(player, { x }) {
    const p = this.phase;
    if (this.can && (this.votes > 2 + (p < 3 ? 1 : 0))) { this.votes = 0; return 'decree'; }
    this.votes++;
    if (x > 150) return this.pick({ rush: 3, papers: 3, seals: p > 1 ? 3 : 1, ink: this.past ? 0.4 : 2.4 });
    return this.pick({ stampede: 2.6, rush: x > 80 ? 2 : 0.7, seals: 2, papers: 1.4, ink: this.past ? 0.3 : 1.4 });
  }
  /** Sans l'Autrefois, il n'y aurait pas de porte de sortie : ils ne votent alors qu'à moitié. */
  get can() { return this.scene.twin.open; }

  stalk({ x, dir }) {
    this.face(dir);
    if (x > 110) this.tread(dir, this.stats.walk * (1 + this.wear * 0.3)); else { this.body.setVelocityX(0); this.show(this.clock % 3 < 1.5 ? 'talk' : 'idle'); }
  }

  /** La table charge. C'est un meuble de direction. */
  *rush() {
    const { stats, body, scene } = this, { rush } = stats;
    this.face(this.gap.dir);
    yield* this.ready('coil', rush.ready, { rush: rush.speed * 0.8, glow: [50, -40], sound: 'compagnie' });
    this.enter('strike', 'charge');
    this.sound('galop', 0.8);
    this.touchPower = rush.damage / stats.touch;
    const dir = this.facing;
    for (let t = 0; t < rush.time && !this.blockedAhead(dir) && Math.abs(this.x - (dir > 0 ? this.field.right : this.field.left)) > 74; t += this.dt) {
      body.setVelocityX(dir * rush.speed * (1 + this.wear * 0.15) * Math.min(1, 0.4 + t * 3));
      if (Math.random() < 0.4) scene.effects.puffs.emitParticleAt(this.x - dir * 50, this.y - 2, 1);
      yield;
    }
    this.touchPower = 1;
    body.setVelocityX(0);
    scene.effects.shake(3, 0.2);
    this.enter('open', 'idle');
    yield 0.6;
  }

  /** Le tampon, ici, au bout de la table. */
  *stampede() {
    const { stamp, wave } = this.stats;
    yield* this.close(100, this.stats.walk * 2, 0.8);
    for (let i = 0; i < this.phase; i++) {
      this.face(this.gap.dir);
      yield* this.ready('coil', stamp.ready * (i ? 0.62 : 1), { blow: stamp, glow: [62, -88], sound: i ? null : 'compagnie' });
      yield* this.strike(stamp, { 0.3: () => {
        this.sound('tampon');
        this.scene.effects.shake(3.4, 0.22);
        this.combat.unleash(new Tremor(this.scene, this.x + this.facing * 76, this.y, this.facing, wave));
      } });
      if (this.gap.x > 170) break;
    }
    yield 0.4;
  }

  /** Mise en demeure. Mise en demeure. Mise en demeure. */
  *papers() {
    const { notice } = this.stats, n = 5 + this.wear * 2;
    this.enter('wind', 'talk');
    this.warn(0, -110);
    yield 0.4;
    for (let i = 0; i < n; i++) {
      this.face(this.gap.dir);
      const mouth = (i % 3 - 1) * 34, y = this.y - 96, a = Math.atan2(this.gap.dy + 82, this.gap.dx - mouth) + (Math.random() - 0.5) * 0.7;
      this.combat.shoot(this.x + mouth, y, Math.cos(a) * notice.speed, Math.sin(a) * notice.speed, notice.damage, { ...SHOTS.feuillet, sound: i % 2 ? null : 'crache' });
      yield 0.17;
    }
    yield 0.55;
  }

  /** L'encre, en cloche. Elle ne part pas au lavage. */
  *ink() {
    const { ink } = this.stats;
    yield* this.ready('coil', 0.4, { glow: [40, -90], sound: 'compagnie' });
    for (let i = 0; i < 4 + this.wear; i++) {
      const vy = -(220 + Math.random() * 90), air = (2 * -vy + 90) / SHOTS.encrier.fall, goal = this.gap.dx + (Math.random() - 0.5) * 130;
      this.combat.shoot(this.x, this.y - 84, goal / air, vy, ink, { ...SHOTS.encrier, sound: i ? null : 'crache' });
      yield 0.14;
    }
    yield 0.5;
  }

  /** « Rejeté. » « Rejeté. » « Rejeté. » */
  *seals() {
    const { scene, stats: { seal } } = this, n = 3 + this.wear;
    this.enter('wind', 'vote');
    this.sound('compagnie');
    yield 0.4;
    for (let i = 0; i < n; i++) { this.combat.unleash(new Stamp(scene, scene.player.x + scene.player.body.velocity.x * 0.25, this.field.floor - 20, { ...seal, delay: 0.72, follow: 60 })); yield 0.42 - this.wear * 0.05; }
    yield 0.7;
  }

  /** Le grand vote. Toute la salle, d'un coup. On n'esquive pas une décision : on n'est plus là. */
  *decree() {
    const { scene, field, stats: { verdict } } = this, wide = (field.right - field.left) / 5;
    this.voting = true;
    this.enter('wind', 'vote');
    this.sound('vote');
    scene.effects.ring(this.x, this.y - 90, 'glow-menace', 6);
    if (!this.told) { this.told = true; bus.emit('message', { text: ['« Qui est pour ? » Trois mains se lèvent. Ici, tout va être fermé. ', { key: 'bascule' }], seconds: 3.2 }); }
    for (let i = 0; i < 5; i++) { this.combat.unleash(new Stamp(scene, field.left + (i + 0.5) * wide, field.floor - 20, { delay: VOTE, damage: 0, width: wide + 4 })); }
    yield* this.during(VOTE - 0.02, () => { this.body.setVelocityX(0); });
    this.enter('strike', 'stamp');
    scene.effects.shake(8, 0.5);
    this.sound('fracas');
    scene.player.safe = 0;                // une décision ne s'esquive pas
    this.combat.harm(verdict, this.x, { dodged: false });
    this.voting = false;
    yield 0.8;
  }

  *#puzzled() {
    const { effects } = this.scene;
    this.enter('open', 'idle');
    this.sound('compagnie');
    yield* this.during(this.hollow, () => { this.body.setVelocityX(0); if (Math.random() < 0.2) effects.release(this.x + (Math.random() - 0.5) * 90, this.y - 100, [0xf4f0e4, 0xc8bca8], 1, 6); });
    this.hollow = 0;
    this.rest = 0.3;
    this.enter('patrol', this.calm);
  }

  /** Pendant qu'ils cherchent où est passée la salle, chaque coup compte. */
  wound(amount, blow) { return super.wound(Math.round(amount * (this.hollow ? 1.7 : 1)), blow); }

  *shift(wear) {
    const { scene } = this;
    this.enter('shift', 'hurt');
    yield 0.2;
    this.enter('shift', wear > 1 && this.sheet.anims.scatter ? 'scatter' : 'talk');
    this.sound('compagnie');
    scene.effects.shake(3, 0.8);
    for (let i = 0; i < 9 + wear * 4; i++) {
      const a = -Math.PI * Math.random(), v = 90 + Math.random() * 90;
      this.combat.shoot(this.x + (Math.random() - 0.5) * 80, this.y - 90, Math.cos(a) * v, Math.sin(a) * v, this.stats.notice.damage, { ...SHOTS.feuillet, sound: null });
      yield 0.07;
    }
    this.votes = 9;                       // un ordre du jour chargé : le vote vient tout de suite
    yield 0.5;
  }
}
