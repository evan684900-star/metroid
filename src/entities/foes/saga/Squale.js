import { Foe } from '../Foe.js';

const TILE = 16, HALF = 12;

/**
 * Squale des schistes : on n'en voit que l'aileron. Sous la surface, il est chez lui, sauf si
 * Eon y plonge aussi. S'il saute et retombe sur de la vraie pierre, il s'y échoue.
 */
export class Squale extends Foe {
  constructor(scene, x, y) {
    super(scene, 'squale', x, y);
    this.floats = true;                   // la roche ne l'arrête pas toute seule : il regarde où il va
    this.body.setAllowGravity(false);
    this.phase = Math.random() * 6;
    this.air = false;
    this.buried = true;
    this.show('walk');
  }

  #loose(x, y) { return this.grid.loose(Math.floor(x / TILE), Math.floor(y / TILE)); }
  #hard(x, y) { return this.grid.stone(Math.floor(x / TILE), Math.floor(y / TILE)); }
  get #under() { return this.#loose(this.x, this.y - HALF); }
  /** La surface au-dessus d'un point du schiste. */
  #top(x, y) { let ty = Math.floor(y / TILE); while (ty > 0 && this.grid.loose(Math.floor(x / TILE), ty - 1)) ty--; return ty * TILE; }

  sleep() { this.body.setVelocity(0, 0); }

  think(dt, player, gap) {
    const { stats, body } = this;
    this.phase += dt;
    if (this.state === 'stunned') {
      this.#drop(dt);
      if (this.clock < this.stunFor) return;
      this.poise = stats.poise;
      this.begin(this.#home());
      this.enter('patrol', 'idle');
    }
    if (this.perform(dt)) return;
    this.touchPower = 1;
    if (!this.#under) { this.begin(this.#home()); return; }
    const near = Math.hypot(gap.dx, gap.dy) < stats.sight, below = player.under, sand = this.#loose(player.x, player.y + 6);
    if (!this.noticed && near && (below || sand)) { this.noticed = true; this.rest = 0.6; this.sound('terre'); }
    if (this.noticed && !near) this.noticed = false;
    this.buried = !below;                 // sous terre avec lui, on peut se battre
    this.show(below ? 'idle' : 'walk');
    let gx = this.home.x + Math.sin(this.phase * 0.5) * 90, gy = this.home.y, pace = stats.swim;
    if (this.noticed && !player.dead) {
      this.face(gap.dir);
      gx = player.x; gy = below ? player.y : this.#top(this.x, this.y - HALF) + 26;
      pace = stats.hunt * (1 + this.wear * 0.15);
      if (this.rest <= 0 && this.combat.mayAttack()) {
        if (below && Math.hypot(gap.dx, gap.dy) < 150) { this.begin(this.#gore()); return; }
        if (!below && gap.x < 76 && gap.y < 120) { this.begin(this.#leap()); return; }
      }
    } else this.face(Math.sign(body.velocity.x) || this.facing);
    this.#swim(dt, gx, gy, pace);
    if (Math.abs(body.velocity.x) > 30 && Math.random() < dt * 22) { const top = this.#top(this.x, this.y - HALF); this.scene.effects.puffs.emitParticleAt(this.x - this.facing * 14, top - 2, 1); }
  }

  /** Il ne sort jamais du schiste sans le vouloir. */
  #swim(dt, gx, gy, pace) {
    const { body } = this, dx = gx - this.x, dy = gy - this.y, far = Math.hypot(dx, dy) || 1, v = Math.min(pace, far * 3), k = 1 - Math.exp(-4 * dt);
    let vx = body.velocity.x + (dx / far * v - body.velocity.x) * k, vy = body.velocity.y + (dy / far * v - body.velocity.y) * k;
    if (!this.#loose(this.x + Math.sign(vx) * 26, this.y - HALF)) vx = 0;
    if (!this.#loose(this.x, this.y - HALF + Math.sign(vy) * 12)) vy = 0;
    body.setVelocity(vx, vy);
  }

  /** La pesanteur, puis ce qu'il y a dessous. Vrai quand il touche la pierre. */
  #drop(dt) {
    const { body } = this;
    body.velocity.y = Math.min(520, body.velocity.y + 900 * dt);
    if (this.#hard(this.x + Math.sign(body.velocity.x) * 26, this.y - 10)) body.velocity.x = 0;
    if (body.velocity.y > 0 && this.#hard(this.x, this.y + body.velocity.y * dt + 1)) {
      this.y = Math.floor((this.y + body.velocity.y * dt + 1) / TILE) * TILE;
      body.setVelocity(body.velocity.x * Math.exp(-10 * dt), 0);
      return true;
    }
    return false;
  }

  *#fly(vx, vy) {
    const { body } = this;
    this.buried = false;
    body.setVelocity(vx, vy);
    for (let t = 0; t < 2.4; t += this.dt) {
      yield;
      const landed = this.#drop(this.dt);
      if (t > 0.25 && body.velocity.y > 0 && this.#under) return 'schiste';
      if (landed) return 'pierre';
    }
    return 'schiste';
  }

  *#leap() {
    const { leap, rest } = this.stats, { body, scene } = this;
    this.enter('wind', 'wind');
    this.sound('terre');
    const top = this.#top(this.x, this.y - HALF);
    scene.effects.ring(this.x, top - 6, 'glow-menace', 2);
    this.foresee(leap.ready + 0.06, leap.rise, [0, -28]);
    yield* this.during(leap.ready, () => { this.#swim(this.dt, this.scene.player.x, top + 28, 90); if (Math.random() < 0.6) scene.effects.puffs.emitParticleAt(this.x + (Math.random() - 0.5) * 40, top - 2, 1); });
    this.face(this.gap.dir);
    this.enter('strike', 'leap');
    this.sound('jaillit');
    scene.effects.shake(2, 0.15);
    scene.effects.burst(this.x, top - 4, [0x8a98a8, 0x3a4250, 0x20242e], 18);
    this.touchPower = leap.damage / this.stats.touch;
    const end = yield* this.#fly(Phaser.Math.Clamp(this.gap.dx * 1.5, -230, 230), -leap.rise);
    this.touchPower = 1;
    if (end === 'pierre') {
      scene.effects.shake(2.6, 0.2);
      this.sound('fracas');
      this.enter('stunned', 'beached');
      this.stunFor = this.stats.steady;
      return;
    }
    this.sound('plonge');
    this.#dive(rest);
  }

  *#gore() {
    const { gore, rest } = this.stats, { body } = this;
    this.enter('wind', 'wind');
    this.warn(20, -12);
    this.foresee(gore.ready, gore.speed, [20, -12]);
    yield* this.during(gore.ready, () => body.setVelocity(body.velocity.x * 0.86, body.velocity.y * 0.86));
    this.face(this.gap.dir);
    const a = Math.atan2(this.gap.dy, this.gap.dx);
    this.enter('strike', 'bite');
    this.sound('morsure');
    this.touchPower = gore.damage / this.stats.touch;
    for (let t = 0; t < gore.time; t += this.dt) {
      const v = gore.speed * (1 - (t / gore.time) ** 3), vx = Math.cos(a) * v, vy = Math.sin(a) * v;
      body.setVelocity(this.#loose(this.x + Math.sign(vx) * 28, this.y - HALF) ? vx : 0, this.#loose(this.x, this.y - HALF + Math.sign(vy) * 14) ? vy : 0);
      yield;
    }
    this.touchPower = 1;
    this.#dive(rest);
  }

  /** De bond en bond jusqu'au schiste le plus proche de chez lui. */
  *#home() {
    for (let i = 0; i < 6 && !this.#under; i++) {
      const dx = this.home.x - this.x;
      this.face(Math.sign(dx) || 1);
      this.enter('patrol', 'leap');
      yield 0.15;
      if (i > 3) { this.setPosition(this.home.x, this.home.y); this.body.reset(this.x, this.y); break; }
      yield* this.#fly(Phaser.Math.Clamp(dx * 1.3, -240, 240), -300);
    }
    this.sound('plonge');
    this.#dive(this.stats.rest);
  }

  #dive(rest) { this.rest = rest * (this.wear ? 0.7 : 1) + Math.random() * 0.5; this.buried = !this.scene.player.under; this.enter('patrol', 'walk'); }
}
