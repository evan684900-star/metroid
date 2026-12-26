import { Boss } from './Boss.js';
import { Halo, Spike, Tremor } from '../foes/threats.js';
import { Ombre } from '../foes/treize/Ombre.js';
import { bus } from '../../core/bus.js';
import { HUE } from '../../data/hues.js';
import { TILE, DEPTH } from '../../data/constants.js';

/**
 * L'Allumeur : il a passé cent ans à éteindre. Dans le noir, la lame le traverse ; il faut
 * se battre près d'un feu, et il souffle dessus. À la fin, il rallume sa propre perche.
 */
export class Allumeur extends Boss {
  constructor(scene, data) {
    super(scene, data);
    this.fires = scene.hearths.list.filter((h) => h.px > this.field.left && h.px < this.field.right);
    this.night = scene.lighting.alpha;
    this.cold = 0;
    // Une braise lui reste, derrière la vitre : on devine toujours où il regarde.
    this.ember = scene.lighting.add({ hue: HUE.braise, x: this.x, y: this.y - 104, radius: 74, power: 0.75, flicker: 0.16 });
    this.eye = scene.add.image(this.x, this.y - 104, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(0.34).setAlpha(0.8);
  }

  destroy(...a) { this.scene?.lighting?.remove(this.ember); this.eye?.destroy(); super.destroy(...a); }

  get seen() { return this.ablaze || this.scene.hearths.shines(this.x, this.y - 40); }
  guards(blow) {
    if (super.guards(blow)) return true;
    if (this.seen || this.stunned || this.state === 'open') return false;
    this.scene.effects.wisps.emitParticleAt(this.x, this.y - 40, 5);
    if (!this.told) { this.told = true; bus.emit('message', { text: 'Dans le noir, ta lame passe à travers. Approche-le d’un feu, ou porte une flamme.', seconds: 4.5 }); }
    return true;
  }

  choose(player, { x }) {
    const p = this.phase, lit = this.fires.filter((h) => h.burning), shades = this.combat.foes.filter((f) => f.kind === 'ombre' && !f.dead).length;
    return this.pick({
      sweep: x < 130 ? 3 : 0.6, chop: x < 170 ? 3 : 1.2, stamp: x < 110 ? 2 : 0.8, snuff: lit.length ? 1.6 + (this.last !== 'snuff') * 1.2 : 0,
      call: p > 1 && !shades ? 1.8 : 0, dusk: p > 1 ? 1.4 : 0, burn: p > 2 ? 4 : 0,
    });
  }

  stalk({ x, dir }) { this.face(dir); if (x > 112) this.tread(dir, this.stats.walk); else if (x < 60) this.tread(-dir, this.stats.walk * 0.7); else { this.body.setVelocityX(0); this.show('idle'); } }

  step(dt, player) {
    super.step(dt, player);
    const low = this.anims.currentAnim?.key.endsWith('kneel') ? 26 : 0, face = { x: this.x + this.facing * 8, y: this.y - 104 + low };
    Object.assign(this.ember, face);
    this.eye.setPosition(face.x, face.y).setAlpha((0.6 + 0.2 * Math.sin(this.clock * 9)) * (this.dead ? Math.max(0, 1 - this.clock * 0.7) : 1));
    if (this.asleep || this.dead) return;
    const { scene } = this, lit = this.fires.filter((h) => h.burning).length, { lighting } = scene;
    // Chaque feu soufflé rapproche la nuit.
    const goal = Math.min(0.9, this.night + (0.9 - this.night) * (1 - lit / this.fires.length) * 0.8);
    lighting.alpha += (goal - lighting.alpha) * Math.min(1, dt * 2.4);
    this.setAlpha(this.alpha + ((this.seen ? 1 : 0.72) - this.alpha) * Math.min(1, dt * 7));
    if (this.glint) Object.assign(this.glint, { x: this.x + this.facing * 46, y: this.y - 96, power: this.ablaze ? 1 : 0.35 });
    // Plus aucune lumière nulle part : une braise se souvient.
    this.cold = lit || scene.hearths.burning ? 0 : this.cold + dt;
    if (this.cold > 3.4) { this.cold = 0; scene.hearths.rekindle(this.fires.reduce((a, b) => (Math.abs(a.px - player.x) < Math.abs(b.px - player.x) ? a : b))); }
  }

  *sweep() {
    const { sweep, walk } = this.stats;
    yield* this.close(118, walk * 1.8, 1);
    for (let i = 0; i < (this.phase > 1 ? 2 : 1); i++) {
      this.face(this.gap.dir);
      yield* this.ready('draw', sweep.ready * (i ? 0.6 : 1), { blow: sweep, glow: [-50, -60], sound: i ? null : 'allumeur' });
      yield* this.strike(sweep);
    }
    yield 0.35;
  }

  /** De toute la hauteur des échasses. */
  *chop() {
    const { chop, walk } = this.stats, { scene } = this;
    yield* this.close(130, walk * 1.8, 1);
    yield* this.ready('wind', chop.ready, { blow: chop, glow: [6, -150], sound: 'allumeur' });
    yield* this.strike(chop, { 0.4: () => {
      scene.effects.shake(4, 0.26);
      this.sound('fracas');
      scene.effects.puffs.emitParticleAt(this.x + this.facing * 96, this.y - 3, 16);
      if (this.phase > 1) this.combat.unleash(new Tremor(scene, this.x + this.facing * 104, this.y, this.facing, { speed: 260, reach: 280 }));
    } });
    yield 0.5;
  }

  /** Une échasse, puis l'autre. */
  *stamp() {
    const { scene } = this;
    for (let i = 0; i < this.phase; i++) {
      this.enter('strike', 'stamp');
      if (!i) { this.warn(10, -20); this.sound('allumeur'); }
      this.foretell(0.4, [10, -40]);
      yield 0.4;
      scene.effects.shake(3.6, 0.22);
      this.sound('gardien-coup');
      this.combat.foeStrike(this, { box: [30, 34, 26, 0], damage: this.stats.stamp.damage });
      this.unsay();
      for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, this.x + dir * 24, this.y, dir, { speed: 200 + i * 40, reach: 300, damage: this.stats.stamp.damage - 4 }));
      yield 0.42;
    }
    yield 0.4;
  }

  /** Il va jusqu'au feu, et souffle, avec douceur. C'était son métier, à l'envers. */
  *snuff() {
    const { walk } = this.stats, fire = this.fires.filter((h) => h.burning).sort((a, b) => Math.abs(a.px - this.x) - Math.abs(b.px - this.x))[0];
    if (!fire) return;
    for (let t = 0; t < 3.2 && Math.abs(fire.px - this.x) > 58; t += this.dt) { const dir = Math.sign(fire.px - this.x); this.face(dir); this.tread(dir, walk * 1.9); yield; }
    this.body.setVelocityX(0);
    this.face(Math.sign(fire.px - this.x) || 1);
    this.enter('wind', 'snuff');
    this.sound('souffle', 0.7);
    yield 0.62;
    this.scene.hearths.snuff(fire);
    yield 0.7;
  }

  /** Une ombre de la rue vient voir. */
  *call() {
    const { scene, field } = this;
    yield* this.ready('light', 0.8, { glow: [6, -150], sound: 'allumeur' });
    const x = Phaser.Math.Clamp(scene.player.x + (Math.random() < 0.5 ? -1 : 1) * 130, field.left + 40, field.right - 40);
    const shade = new Ombre(scene, x / TILE, field.floor / TILE);
    shade.stats = { ...shade.stats, purse: 0, motes: 1 };
    shade.noticed = true;
    scene.terrain.collideWith(shade);
    this.combat.foes.push(shade);
    scene.effects.wisps.emitParticleAt(x, field.floor - 24, 20);
    yield 0.4;
  }

  /** Des cercles de nuit : on les traverse, ou on s'écarte. */
  *dusk() {
    const { scene, stats: { dusk } } = this;
    yield* this.ready('light', 0.5, { glow: [6, -150], sound: 'allumeur' });
    for (let i = 0; i < 1 + this.phase; i++) { this.sound('whisper'); this.combat.unleash(new Halo(scene, this.x + this.facing * 40, this.y - 96, dusk)); yield 0.7; }
    yield 0.4;
  }

  /** Il rallume. Ça lui échappe. Et tant que ça brûle, on le voit très bien. */
  *burn() {
    const { scene, field, stats: { burn } } = this;
    this.face(this.gap.dir);
    this.#kindle(true);
    yield* this.ready('light', 0.75, { glow: [6, -150], sound: 'flamme' });
    for (let k = 0; k < 2; k++) {
      this.face(this.gap.dir);
      if (k) yield* this.ready('light', 0.45, { blow: burn, glow: [6, -150] });
      const { facing } = this, from = this.x;
      yield* this.strike(burn, { 0.36: () => {
        this.sound('embrase');
        for (let i = 0; i < 11; i++) {
          const x = from + facing * (84 + i * 32);
          if (x < field.left + 10 || x > field.right - 10) break;
          this.combat.unleash(new Spike(scene, x, field.floor, { key: 'flambee', delay: 0.34 + i * 0.075, stay: 0.5, damage: burn.damage - 4, sound: i % 3 ? null : 'flamme', hue: i % 2 ? 0 : HUE.flamme }));
        }
      } });
      yield 0.5;
    }
    this.enter('open', 'kneel');
    yield 1.6;
    this.#kindle(false);
  }

  #kindle(on) { this.ablaze = on; this.glint ??= this.scene.lighting.add({ hue: HUE.flamme, x: this.x, y: this.y - 96, radius: 150, power: 0, flicker: 0.1 }); if (!on) this.glint.power = 0; }

  *shift(wear) {
    this.enter('shift', 'kneel');
    yield 0.2;
    this.sound('allumeur');
    this.enter('shift', 'roar');
    this.scene.effects.shake(3, 0.7);
    yield 0.8;
    for (const h of this.fires) { this.scene.hearths.snuff(h); yield 0.18; }
    if (wear > 1) yield* this.burn();
  }

  /** Il a perdu : tout se rallume. */
  died() {
    const { scene } = this;
    scene.tweens.add({ targets: scene.lighting, alpha: this.night * 0.72, duration: 2600 });
    if (this.glint) this.glint.power = 0;
    this.ember.power = 0;
    this.setAlpha(1);
    for (const f of this.combat.foes) if (f.kind === 'ombre' && !f.dead) f.wound(999, { dir: 1, push: 0, stagger: 0 });
    for (const h of this.fires) scene.hearths.rekindle(h);
    super.died();
  }
}
