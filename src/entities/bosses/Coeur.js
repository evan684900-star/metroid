import { Boss } from './Boss.js';
import { Beam, Halo, Spike } from '../foes/threats.js';
import { SHOTS } from '../foes/Projectile.js';
import { Reflet } from '../foes/Reflet.js';

/** Le Cœur de l'Abîme : il ne se bat pas, il bat. C'est tout son corps qui répond. */
export class Coeur extends Boss {
  constructor(scene, data) {
    super(scene, data);
    this.body.setAllowGravity(false).setGravityY(0);
    this.light = scene.lighting.add({ x: this.x, y: this.y - 90, radius: 150, power: 0.75, flicker: 0.08 });
  }

  get calm() { return this.phase === 3 ? 'rage' : 'idle'; }
  get middle() { return { x: this.x, y: this.y - 92 }; }
  sleep() { this.body.setVelocity(0, 0); }
  face() { this.facing = 1; }
  destroy(...a) { this.scene?.lighting.lights.delete(this.light); super.destroy(...a); }

  choose() {
    const p = this.phase, echo = this.combat.foes.some((f) => f.kind === 'reflet' && !f.dead);
    return this.pick({ beats: 3, gaze: 3, bones: 3, burst: 2, mirror: p > 1 && !echo ? 2 : 0 });
  }

  stalk() { this.body.setVelocity(0, 0); this.show(this.calm); }

  /** Il bat : chaque battement est un cercle à traverser. */
  *beats() {
    const { beat } = this.stats, count = 1 + this.phase, { x, y } = this.middle;
    yield* this.ready('wind', 0.55, { glow: [0, -92], sound: 'battement' });
    for (let i = 0; i < count; i++) {
      this.enter('strike', 'burst');
      this.sound('battement');
      this.scene.effects.shake(2.4, 0.2);
      this.combat.unleash(new Halo(this.scene, x, y, { ...beat, speed: beat.speed + this.wear * 16, start: 40 }));
      yield 0.7 - this.wear * 0.06;
    }
    yield 0.4;
  }

  /** Son œil cherche Eon. */
  *gaze() {
    const { gaze } = this.stats, from = () => this.middle;
    this.enter('wind', 'gaze');
    this.sound('coeur');
    const twice = this.phase > 1 ? 2 : 1;
    for (let i = 0; i < twice; i++) {
      const look = { ...gaze, aim: 0.85 - this.wear * 0.12, lock: 0.24, fire: this.phase === 3 ? 1.3 : 0.6, sweep: this.phase === 3 ? 0.5 : 0.12, reach: 640 };
      this.combat.unleash(new Beam(this.scene, from, look));
      yield look.aim + look.lock + look.fire + 0.12;
    }
  }

  /** Des os sortent sous Eon, l'un après l'autre. */
  *bones() {
    const { scene, field, stats: { bone } } = this;
    yield* this.ready('wind', 0.4, { glow: [0, -92], sound: 'coeur' });
    this.enter('strike', this.calm);
    const count = 3 + this.phase * 2;
    for (let i = 0; i < count; i++) {
      const { player } = scene, lead = player.body.velocity.x * 0.18;
      for (const dx of this.phase === 3 ? [-38, 0, 38] : [0]) {
        const x = player.x + lead + dx;
        if (x > field.left + 10 && x < field.right - 10) this.combat.unleash(new Spike(scene, x, field.floor, { ...bone, key: 'os-dresse', delay: 0.52 }));
      }
      yield 0.42 - this.wear * 0.05;
    }
    yield 0.4;
  }

  /** Une couronne d'éclats, avec toujours une brèche. */
  *burst() {
    const { burst } = this.stats, { x, y } = this.middle;
    yield* this.ready('wind', 0.6, { glow: [0, -92], sound: 'battement' });
    for (let k = 0; k < this.phase; k++) {
      this.enter('strike', 'burst');
      const gapAt = Math.random() * Math.PI * 2;
      for (let i = 0; i < burst.count; i++) {
        const a = (i / burst.count) * Math.PI * 2 + k * 0.22;
        if (Math.abs(Phaser.Math.Angle.Wrap(a - gapAt)) < 0.45) continue;
        this.combat.shoot(x + Math.cos(a) * 34, y + Math.sin(a) * 34, Math.cos(a) * burst.speed, Math.sin(a) * burst.speed, burst.damage, SHOTS.sang);
      }
      yield 0.6;
    }
    yield 0.3;
  }

  /** Il se souvient d'Eon, et le rend mal. */
  *mirror() {
    const { scene } = this;
    yield* this.ready('gaze', 0.5, { glow: [0, -92], sound: 'whisper' });
    const echo = new Reflet(scene, scene.player.x / 16, scene.player.y / 16);
    echo.stats = { ...echo.stats, leash: 2000 };
    echo.noticed = true;
    echo.notice();
    this.combat.foes.push(echo);
    yield 0.3;
  }

  *shift(wear) {
    const { effects, lighting } = this.scene;
    this.enter('shift', 'wind');
    yield 0.6;
    this.sound('coeur');
    this.enter('shift', 'burst');
    effects.shake(6, 0.8);
    effects.ring(this.x, this.y - 92, 'glow-menace', 14);
    this.light.radius = 150 + wear * 40;
    yield* this.during(0.7, (t) => { lighting.alpha = Math.min(0.8, lighting.alpha + 0.0016 * (1 - t)); });
    yield* this.beats();
  }

  died() { for (const f of this.combat.foes) if (f.kind === 'reflet' && !f.dead) f.wound(9999, { dir: 1, push: 0, stagger: 0 }); super.died(); }
}
