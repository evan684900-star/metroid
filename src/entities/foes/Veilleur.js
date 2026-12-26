import { Walker } from './Foe.js';
import { Beam, Tremor } from './threats.js';
import { HUE } from '../../data/hues.js';

/** Veilleur : une statue parmi d'autres, jusqu'à ce que l'une d'elles ouvre l'œil. */
export class Veilleur extends Walker {
  constructor(scene, x, y) {
    super(scene, 'veilleur', x, y);
    this.enter('stone', 'sleep');
    this.light = scene.lighting.add({ hue: HUE.lune, x: this.x, y: this.y - 62, radius: 70, power: 0 });
  }

  died() { this.light.power = 0; }
  destroy(...a) { this.scene?.lighting.remove(this.light); super.destroy(...a); }
  worsen() { this.sound('veilleur'); }
  /** Endormi, c'est de la pierre : un coup ne fait que le réveiller. */
  guards() { if (this.state !== 'stone') return false; this.#wake(); return true; }

  #wake() { if (!this.act) this.begin(this.#rise()); }

  think(dt, player, gap) {
    this.light.x = this.x + this.facing * 6; this.light.y = this.y - 62;
    if (this.reeling(dt) || this.perform(dt)) return;
    if (this.state === 'stone') { this.body.setVelocityX(0); if (gap.x < this.stats.wakes && gap.y < 60 && this.noticed) this.#wake(); return; }
    if (!this.noticed) { this.body.setVelocityX(0); this.show('idle'); return; }
    const { stats } = this, close = gap.x < 72 && gap.y < 80;
    this.face(gap.dir);
    if (this.rest <= 0 && this.combat.mayAttack()) {
      if (close) { this.begin(this.#slam()); return; }
      if (gap.x < 230) { this.begin(this.#gaze()); return; }
    }
    if (close) { this.body.setVelocityX(0); this.show('idle'); return; }
    if (this.tread(gap.dir, stats.walk) && (this.stride = (this.stride ?? 0) - dt) < 0) { this.stride = 0.46; this.sound('pierre', 0.7); this.scene.effects.shake(0.8, 0.1); }
  }

  *#rise() {
    const { effects } = this.scene;
    this.sound('veilleur');
    effects.shake(2, 0.5);
    this.enter('waking', 'gaze');
    yield* this.during(0.75, (t) => { this.light.power = t * 0.8; if (Math.random() < 0.3) effects.puffs.emitParticleAt(this.x + (Math.random() - 0.5) * 40, this.y - Math.random() * 70, 1); });
    this.rest = 0.3;
    this.noticed = true;
    this.enter('patrol', 'idle');
  }

  *#slam() {
    const { slam, rest } = this.stats, { scene } = this;
    for (let i = 0; i <= (this.wear ? 1 : 0); i++) {
      this.face(this.gap.dir);
      yield* this.ready('wind', slam.ready * (i ? 0.7 : 1), { blow: slam, glow: [0, -84], sound: 'pierre' });
      yield* this.strike(slam, { 0.3: () => {
        scene.effects.shake(4, 0.3);
        scene.effects.puffs.emitParticleAt(this.x + this.facing * 44, this.y - 3, 16);
        this.sound('fracas');
        for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, this.x + this.facing * 44 + dir * 12, this.y, dir, { reach: 210 }));
      } });
    }
    this.rest = rest + Math.random() * 0.5;
    this.enter('patrol', 'idle');
  }

  *#gaze() {
    const { gaze, rest } = this.stats;
    this.enter('wind', 'gaze');
    this.sound('veilleur', 0.7);
    this.combat.unleash(this.ray = new Beam(this.scene, () => ({ x: this.x + this.facing * 12, y: this.y - 64 }), gaze));
    yield* this.during(gaze.aim + gaze.lock + gaze.fire, () => { this.body.setVelocityX(0); this.light.power = 0.8 + Math.random() * 0.2; });
    this.rest = rest + 0.5 + Math.random() * 0.6;
    this.enter('patrol', 'idle');
  }

  /** Sonné ou brisé, son regard s'éteint avec lui. */
  wound(...a) { const died = super.wound(...a); if ((died || this.stunned) && this.ray) { this.ray.fire = -9; this.ray = null; } return died; }
}
