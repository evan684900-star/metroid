import { Boss } from '../Boss.js';
import { Tremor, Beam, roofOver } from '../../foes/threats.js';
import { Clutch } from '../../foes/threats-saga.js';
import { SHOTS } from '../../foes/Projectile.js';
import { FOE_SHEETS } from '../../../art/kit.js';
import { DEPTH } from '../../../data/constants.js';
import { HUE } from '../../../data/hues.js';
import { bus } from '../../../core/bus.js';

const OPEN = 4.2;            // le temps où la main d'en face reste ouverte

/**
 * Les Deux Mains : celles qui ont porté le royaume, et qui ne savent plus le lâcher. L'une au
 * sol, l'autre au plafond. Quand celle d'en face s'ouvre, il faut aller marcher là-haut.
 */
export class Mains extends Boss {
  constructor(scene, data) {
    super(scene, data);
    this.turns = true;                    // on peut se retourner en plein combat
    this.side = 0;
    const sheet = FOE_SHEETS.mains, y = roofOver(this.grid, this.x, this.y - 30);
    this.other = Object.assign(scene.add.sprite(this.x, y, 'mains', 0).setOrigin(sheet.ox / sheet.width, 1 - sheet.oy / sheet.height).setFlipY(true).setDepth(DEPTH.propsFront), { wait: 2.4, open: 0 }).play('mains-sleep');
    this.eye = scene.lighting.add({ x: this.x, y: y + 60, radius: 130, power: 0, hue: HUE.sorts, mist: 1.4 });
    this.own = scene.lighting.add({ x: this.x, y: this.y - 60, radius: 120, power: 0.5, hue: HUE.faille });
  }

  get gait() { return 'idle'; }

  destroy(...a) { this.other.destroy(); super.destroy(...a); }

  // --- D'un côté à l'autre ------------------------------------------------------------------

  mind() { return { open: this.other.open, blows: this.blows, palms: this.palms }; }
  recall(mind) {
    if (!mind) return;
    this.blows = mind.blows;
    this.palms = mind.palms;
    this.#play(this.other, 'idle');
    if (mind.open > 0) { this.bared = Math.max(1.6, mind.open); this.begin(this.#caught()); }
  }

  /** La paume ouverte a un œil. Un poing fermé ne sent pas grand-chose. */
  wound(amount, blow) { return super.wound(Math.max(1, Math.round(amount * (this.state === 'open' || this.stunned ? (this.bared > 0 ? 1.7 : 1.1) : 0.6))), blow); }

  *#caught() {
    this.enter('open', 'open');
    this.sound('mains');
    this.scene.effects.ring(this.x, this.y - 90, 'glow-cold', 3);
    while (this.bared > 0) { this.bared -= this.dt; this.body.setVelocityX(0); yield; }
    this.rest = 0.3;
    this.enter('patrol', 'idle');
  }

  // --- La main du plafond -------------------------------------------------------------------

  #play(hand, anim) { const key = `mains-${anim}`; if (hand.anims.currentAnim?.key !== key) hand.play(key); }

  step(dt, player) {
    super.step(dt, player);
    const { other, eye, own, field } = this;
    Object.assign(own, { x: this.x, power: this.dead ? 0 : this.state === 'open' ? 1.1 : 0.5 });
    if (this.dead) { if (!other.done) { other.done = true; other.play('mains-death'); } eye.power = Math.max(0, eye.power - dt); return; }
    if (this.asleep) return;
    if (!other.awake) { other.awake = true; other.play('mains-rise'); }
    if (this.sacred) return;
    if (other.open > 0) {
      other.open -= dt;
      this.#play(other, 'open');
      eye.power += (1.3 - eye.power) * Math.min(1, dt * 5);
      if (Math.random() < dt * 12) this.scene.effects.release(other.x, other.y + 90, [0x7ff0e0, 0xc8fff0], 1, 20);
      if (other.open <= 0) other.wait = 2.6;
    } else {
      eye.power *= Math.exp(-4 * dt);
      const goal = Phaser.Math.Clamp(player.x, field.left + 50, field.right - 50);
      other.x += Phaser.Math.Clamp(goal - other.x, -70 * dt, 70 * dt);
      other.y = roofOver(this.grid, other.x, this.y - 60);
      if ((other.wait -= dt) < 0) this.#above(player);
      else if (other.wait < 1.4) this.#play(other, 'idle');
    }
    Object.assign(eye, { x: other.x, y: other.y + 80 });
  }

  /** Une main tombe du plafond pendant que l'autre frappe au sol. */
  #above(player) {
    const { other, scene, stats } = this;
    other.wait = 3.4 - this.wear * 0.7;
    this.palms = (this.palms ?? 0) + 1;
    if (this.palms % 3 === 0) {                              // la fatigue : elle s'ouvre
      other.open = OPEN - this.wear * 0.4;
      this.sound('mains');
      scene.effects.ring(other.x, other.y + 80, 'glow-cold', 4);
      if (!scene.registry.get('mains-dites')) { scene.registry.set('mains-dites', true); bus.emit('message', { text: ['Là-haut, une paume s’ouvre. Il y a un œil dedans. ', { key: 'bascule' }], seconds: 3.4 }); }
      return;
    }
    other.play('mains-clench');
    for (let i = 0; i < 2 + this.wear; i++) this.combat.unleash(new Clutch(scene, Phaser.Math.Clamp(player.x + (i ? (i % 2 ? 1 : -1) * (46 + 24 * i) : 0), this.field.left + 24, this.field.right - 24), this.y - 40, { roof: true, damage: stats.clutch, delay: 0.75 + i * 0.12 }));
  }

  // --- La main du sol -----------------------------------------------------------------------

  choose(player, { x }) {
    const p = this.phase;
    this.blows = (this.blows ?? 0) + 1;
    if (x > 160) return this.pick({ dart: 3, ray: p > 1 ? 2.6 : 1.4, beads: 2.4, grove: 2 });
    return this.pick({ smash: 3, slap: 2.4, dart: x > 70 ? 2 : 0.7, grove: 1.6, beads: 0.8 });
  }

  /** Elle marche sur le bout des doigts. */
  stalk({ x, dir }) { this.face(dir); if (x > 100) this.tread(dir, this.stats.walk * (1 + this.wear * 0.3), 'idle'); else { this.body.setVelocityX(0); this.show('idle'); } }

  *smash() {
    const { smash, wave, walk } = this.stats, { scene } = this;
    yield* this.close(92, walk * 2.4, 0.8);
    for (let i = 0; i < this.phase; i++) {
      this.face(this.gap.dir);
      yield* this.ready('clench', smash.ready * (i ? 0.62 : 1), { blow: smash, glow: [0, -120], sound: i ? null : 'mains' });
      yield* this.strike(smash, { 0.3: () => {
        const x = this.x + this.facing * 60;
        scene.effects.shake(4.2, 0.25);
        scene.effects.puffs.emitParticleAt(x, this.y - 3, 12);
        this.sound('gardien-coup');
        for (const d of [-1, 1]) this.combat.unleash(new Tremor(scene, x, this.y, d, wave));
      } });
      if (this.gap.x > 170) break;
    }
    yield 0.4;
  }

  /** À plat, comme on chasse une mouche. */
  *slap() {
    const { slap, walk } = this.stats;
    yield* this.close(110, walk * 2.4, 0.7);
    yield* this.ready('clench', slap.ready, { blow: slap, glow: [0, -130], sound: 'mains' });
    yield* this.strike(slap, { 0.34: () => { this.scene.effects.shake(5, 0.3); this.sound('gardien-coup'); this.scene.effects.puffs.emitParticleAt(this.x + this.facing * 70, this.y - 3, 18); } });
    if (this.wear) for (let i = 1; i <= 3 + this.wear; i++) this.combat.unleash(new Clutch(this.scene, this.x + this.facing * (90 + i * 42), this.y - 20, { damage: this.stats.clutch, delay: 0.25 + i * 0.13 }));
    yield 0.55;
  }

  /** Elle file au ras du sol et se referme. */
  *dart() {
    const { grab } = this.stats, { body, scene } = this;
    this.face(this.gap.dir);
    yield* this.ready('clench', grab.ready, { blow: grab, glow: [30, -60], sound: 'mains' });
    this.face(this.gap.dir);
    this.enter('run', 'idle');
    for (let t = 0; t < 0.9 && this.gap.x > 56 && !this.blockedAhead(this.facing); t += this.dt) { body.setVelocityX(this.facing * grab.speed); if (Math.random() < 0.4) scene.effects.ghost(this, 0x8a7ad8, 0.3); yield; }
    yield* this.strike(grab);
    this.enter('open', 'open');
    this.bared = 0;
    yield 0.9;
  }

  /** Un doigt se lève, et désigne. */
  *ray() {
    const { beam } = this.stats, { scene } = this;
    yield* this.ready('point', 0.35, { glow: [36, -110], sound: 'mains' });
    for (let i = 0; i <= Math.min(1, this.wear); i++) this.combat.unleash(new Beam(scene, () => ({ x: this.x + this.facing * 40, y: this.y - 104 }), { ...beam, tint: 0xb8a8ff, sweep: this.wear > 1 ? 0.7 : 0.25, aim: beam.aim + i * 1.1 }));
    yield 1.6 + Math.min(1, this.wear) * 1.1;
  }

  *beads() {
    const { bead } = this.stats;
    for (let i = 0; i < 2 + this.wear; i++) {
      this.face(this.gap.dir);
      yield* this.ready('clench', i ? 0.22 : 0.4, { glow: [30, -80], sound: i ? null : 'mains' });
      this.enter('strike', 'flick');
      yield 0.12;
      const a = Math.atan2(this.gap.dy + 56, this.gap.dx);
      for (const o of [-0.18, 0, 0.18]) this.combat.shoot(this.x + this.facing * 44, this.y - 70, Math.cos(a + o) * bead.speed, Math.sin(a + o) * bead.speed, bead.damage, { ...SHOTS.silence, sound: o ? null : 'silence' });
      yield 0.3;
    }
    yield 0.4;
  }

  /** Une forêt de mains. Elles ne veulent que tenir quelque chose. */
  *grove() {
    const { scene, field, stats: { clutch } } = this, n = 6 + this.wear * 2, gap = (field.right - field.left - 60) / (n - 1), shift = Math.random() * 0.6;
    yield* this.ready('clench', 0.4, { glow: [0, -120], sound: 'mains' });
    this.enter('strike', 'smash');
    for (let i = 0; i < n; i++) this.combat.unleash(new Clutch(scene, field.left + 30 + (i + shift - 0.3) * gap, this.y - 20, { damage: clutch, delay: 0.8 + (i % 2) * 0.62 }));
    yield 1.9;
  }

  *shift(wear) {
    const { scene } = this;
    this.enter('shift', 'hurt');
    this.other.open = 0;
    this.other.play('mains-clench');
    yield 0.2;
    this.enter('shift', 'clench');
    this.sound('mains');
    scene.effects.shake(6, 1.2);
    yield 0.7;
    if (wear > 1) scene.lighting.alpha = Math.min(0.75, scene.lighting.alpha + 0.1);
    yield* this.grove();
    this.other.open = OPEN;
    this.palms = 0;
  }
}
