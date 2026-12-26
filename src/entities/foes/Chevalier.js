import { Foe } from './Foe.js';
import { HUE } from '../../data/hues.js';

const SWING = { chop: { ready: 'wind', wait: 0.54, sound: 'fracas' }, sweep: { ready: 'draw', wait: 0.44, sound: 'espadon' } };

/**
 * Chevalier corrompu : lent, lourd, patient. Son armure absorbe les coups tant
 * que son équilibre tient ; quand il cède, il reste ouvert une seconde.
 */
export class Chevalier extends Foe {
  constructor(scene, x, y) { super(scene, 'chevalier', x, y); this.body.setGravityY(1000); this.stride = 0; }

  sleep() { super.sleep(); this.body.setGravityY(1000); }
  notice() { this.sound('chevalier'); this.scene.emitFight?.(this); }

  /** L'armure se fend : la braise qu'elle retenait éclaire la salle. */
  worsen(wear) {
    this.light ??= this.scene.lighting.add({ hue: HUE.menace, x: this.x, y: this.y - 30, radius: 70, power: 0, flicker: 0.3 });
    this.light.power = wear * 0.45;
    this.sound('chevalier', 0.8);
  }

  died() { if (this.light) this.light.power = 0; }
  destroy(...a) { this.scene?.lighting.remove(this.light); super.destroy(...a); }

  think(dt, player, gap) {
    if (this.light) { this.light.x = this.x; this.light.y = this.y - 30; }
    const { body, stats } = this;
    if (this.reeling(dt)) return;
    switch (this.state) {
      case 'patrol':
        if (this.noticed) { this.enter('chase', 'walk'); break; }
        if (this.clock % 7 < 3) { body.setVelocityX(0); this.show('idle'); break; }
        if (this.blockedAhead(this.facing) || Math.abs(this.x + this.facing * 10 - this.home.x) > 110) this.face(-this.facing);
        body.setVelocityX(this.facing * stats.walk);
        this.show('walk');
        this.#march(dt);
        break;
      case 'chase': {
        if (!this.noticed) { this.enter('patrol', 'idle'); break; }
        this.face(gap.dir);
        const near = gap.x < stats.reach && gap.y < 70;
        if (near && this.rest <= 0 && this.combat.mayAttack()) { this.#ready(gap.dy < -30 || Math.random() < 0.55 ? 'chop' : 'sweep'); break; }
        const wait = near || this.blockedAhead(this.facing);
        body.setVelocityX(wait ? 0 : this.facing * stats.chase);
        this.show(wait ? 'idle' : 'walk');
        if (!wait) this.#march(dt);
        break;
      }
      case 'wind':
        body.setVelocityX(0);
        if (this.clock < SWING[this.move].wait) break;
        this.enter('strike', this.move);
        this.struck = false;
        body.setVelocityX(this.blockedAhead(this.facing) ? 0 : this.facing * stats[this.move].lunge);
        this.sound('espadon');
        break;
      case 'strike': this.#strike(dt, gap); break;
      default: this.enter('patrol', 'idle');
    }
  }

  #ready(move) {
    this.move = move;
    this.enter('wind', SWING[move].ready);
    this.warn(move === 'chop' ? -6 : 0, move === 'chop' ? -74 : -34);
    this.sound('armure');
    const { hit } = this.stats[move], { count, fps } = this.sheet.anims[move];
    this.foretell(SWING[move].wait + hit[0] * count / fps, move === 'chop' ? [-6, -74] : [0, -34]);
  }

  #strike(dt, gap) {
    const { body, stats } = this, act = stats[this.move], sheet = this.sheet.anims[this.move], t = this.clock / (sheet.count / sheet.fps);
    body.setVelocityX(this.blockedAhead(this.facing) ? 0 : body.velocity.x * Math.exp(-4 * dt));
    if (!this.struck && t >= act.hit[0] && t <= act.hit[1]) this.struck = this.combat.foeStrike(this, act);
    if (this.move === 'chop' && t > 0.4 && !this.landed) {
      this.landed = true;
      this.scene.effects.shake(3, 0.2);
      this.scene.effects.puffs.emitParticleAt(this.x + this.facing * 46, this.y - 2, 12);
      this.sound('fracas', 0.8);
    }
    if (t < 1) return;
    this.landed = false;
    this.face(gap.dir);
    // Blessé, il ne laisse plus souffler : le deuxième coup suit le premier.
    if (this.wear && !this.chained && gap.x < stats.reach * 1.5) { this.chained = true; this.#ready(this.move === 'chop' ? 'sweep' : 'chop'); return; }
    this.chained = false;
    this.rest = stats.rest + Math.random() * 0.5;
    this.enter('chase', 'idle');
  }

  #march(dt) {
    if ((this.stride += dt) < 0.4) return;
    this.stride = 0;
    this.sound('armure', 0.7);
  }
}
