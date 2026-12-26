import { Walker } from '../Foe.js';
import { HUE } from '../../../data/hues.js';

/**
 * Réverbère : il n'éclaire plus personne, alors il mange la lumière des autres. Éteint, c'est un
 * lampadaire parmi d'autres. Si Eon porte une flamme, il ouvre la gueule et la boit de loin.
 */
export class Reverbere extends Walker {
  constructor(scene, x, y) {
    super(scene, 'reverbere', x, y);
    this.enter('stone', 'sleep');
    this.full = 0;                       // ce qu'il a bu, de 0 à 1
    this.light = scene.lighting.add({ x: this.x, y: this.y - 60, radius: 90, power: 0, hue: HUE.flamme, flicker: 0.12 });
  }

  died() { this.full = 0; this.light.power = 0; }
  destroy(...a) { this.scene?.lighting.remove(this.light); super.destroy(...a); }
  worsen() { this.sound('grille'); }

  get mouth() { return { x: this.x + this.facing * 26, y: this.y - 58 }; }

  /** Endormi, c'est de la fonte : on ne fait que le réveiller. */
  guards() { if (this.state !== 'stone') return false; if (!this.act) this.begin(this.#wake()); return true; }

  think(dt, player, gap) {
    const { stats, scene, body } = this, { x, y } = this.mouth, hungry = scene.hearths.burning;
    Object.assign(this.light, { x, y, power: this.full * 0.95 });
    if (this.reeling(dt) || this.perform(dt)) return;
    if (this.state === 'stone') {
      body.setVelocityX(0);
      if ((gap.x < stats.wakes || (hungry && gap.x < stats.smells)) && gap.y < 70) this.begin(this.#wake());
      return;
    }
    this.face(gap.dir);
    if (this.rest <= 0 && gap.y < 74 && this.combat.mayAttack()) {
      if (hungry && gap.x > 60 && gap.x < stats.smells) { this.begin(this.#drink()); return; }
      if (gap.x < stats.reach) { this.begin(this.#bite()); return; }
    }
    if (gap.x < 44) { body.setVelocityX(0); this.show('idle'); return; }
    if (this.tread(gap.dir, stats.walk * (1 + this.full * 0.6)) && (this.stride = (this.stride ?? 0) - dt) < 0) { this.stride = 0.5; this.sound('armure', 0.5); }
  }

  *#wake() {
    this.sound('grille', 0.8);
    this.enter('waking', 'wind');
    const { effects } = this.scene;
    yield* this.during(0.6, () => { this.body.setVelocityX(0); if (Math.random() < 0.3) effects.puffs.emitParticleAt(this.x + (Math.random() - 0.5) * 12, this.y - Math.random() * 60, 1); });
    this.noticed = true;
    this.rest = 0.25;
    this.enter('patrol', 'idle');
  }

  *#bite() {
    const { bite, rest } = this.stats, { scene } = this;
    for (let i = 0; i <= (this.wear || this.full > 0.6 ? 1 : 0); i++) {
      this.face(this.gap.dir);
      yield* this.ready('wind', bite.ready * (i ? 0.65 : 1), { blow: bite, glow: [-6, -74], sound: i ? null : 'grille' });
      yield* this.strike(bite, { 0.3: () => {
        scene.effects.shake(2, 0.16);
        scene.effects.puffs.emitParticleAt(this.x + this.facing * 48, this.y - 3, 8);
        this.sound('pierre');
      } });
    }
    this.rest = rest + Math.random() * 0.5;
    this.enter('patrol', 'idle');
  }

  /** La flamme d'Eon s'étire jusqu'à sa gueule. S'éloigner, ou le frapper, le fait lâcher. */
  *#drink() {
    const { drink, rest } = this.stats, { scene } = this, { hearths, effects } = scene;
    yield* this.ready('wind', drink.ready, { glow: [20, -60], sound: 'aspire' });
    this.enter('drinking', 'drink');
    for (let t = 0; t < drink.time && hearths.burning && this.gap.x < this.stats.smells + 40; t += this.dt) {
      const { player } = scene, m = this.mouth, k = Math.random();
      this.body.setVelocityX(0);
      hearths.flame = Math.max(0.01, hearths.flame - drink.thirst * this.dt);
      this.full = Math.min(1, this.full + this.dt / drink.time);
      effects.sparks.emitParticleAt(player.x + (m.x - player.x) * k, player.y - 42 + (m.y - player.y + 42) * k - Math.sin(k * Math.PI) * 12, 1);
      yield;
    }
    this.rest = rest * 0.5;
    this.enter('patrol', 'idle');
  }

  wound(...a) {
    const held = this.state === 'drinking', died = super.wound(...a);
    if (held && !died && this.act) { this.act = null; this.rest = 0.5; this.enter('patrol', 'hurt'); }
    return died;
  }
}
