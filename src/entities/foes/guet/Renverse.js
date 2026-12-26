import { Foe } from '../Foe.js';
import { Tremor } from '../threats.js';

const TILE = 16, G = 1100;

/** Renversé : un sablier qui marche sur les mains. Quand son sable a fini de couler, il change de plafond. */
export class Renverse extends Foe {
  constructor(scene, x, y) {
    super(scene, 'renverse', x, y);
    this.sand = this.stats.sand;
    const tx = Math.floor(this.x / TILE), ty = Math.floor(this.y / TILE);
    this.#stick(!this.grid.solid(tx, ty) && this.grid.solid(tx, ty - 1));
  }

  /** Change de sol : sa pesanteur et son image suivent. */
  #stick(roof) {
    const { ox, oy, height } = this.sheet, [w, h] = this.stats.body;
    this.roof = roof;
    this.setFlipY(roof).setOrigin(this.originX, roof ? 1 - oy / height : oy / height);
    this.body.setOffset(ox - w / 2, roof ? height - oy : oy - h);
    this.body.setGravityY(roof ? -G : G);
  }

  sleep() { super.sleep(); this.body.setGravityY(this.roof ? -G : G); }
  get #held() { const { blocked } = this.body; return this.roof ? blocked.up : blocked.down; }
  blockedAhead(dir) {
    const tx = Math.floor((this.x + dir * 20) / TILE), ty = Math.floor((this.y + (this.roof ? -4 : 4)) / TILE);
    return this.grid.at(tx, ty) < 0 || this.grid.solid(tx, ty + (this.roof ? 1 : -1)) || this.body.blocked[dir > 0 ? 'right' : 'left'];
  }

  /** L'autre sol, en face : sa distance, ou 0 s'il est trop loin. */
  #across() {
    const tx = Math.floor(this.x / TILE), step = this.roof ? 1 : -1;
    let ty = Math.floor((this.y + (this.roof ? 4 : -4)) / TILE), n = 0;
    while (n < 16 && !this.grid.solid(tx, ty)) { ty += step; n++; }
    return n > 4 && n < 16 ? n * TILE : 0;
  }

  think(dt, player, { x, y, dir, dy }) {
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    this.touchPower = 1;
    const { stats, body } = this;
    if (!this.#held) return;
    if (!this.noticed) {
      if (this.blockedAhead(this.facing) || (this.x - this.home.x) * this.facing > 70) this.face(-this.facing);
      const still = this.clock % 6 < 2.6;
      body.setVelocityX(still ? 0 : this.facing * stats.walk * 0.6);
      this.show(still ? 'idle' : 'walk');
      return;
    }
    this.face(dir);
    this.sand -= dt;
    if (this.rest <= 0 && this.combat.mayAttack()) {
      if (x < stats.reach && y < 40) { this.begin(this.#swing()); return; }
      if ((this.sand <= 0 || (this.roof ? dy > 40 : dy < -40)) && x < 90 && this.#across()) { this.begin(this.#flip()); return; }
    }
    const stuck = this.blockedAhead(dir) || x < 14;
    body.setVelocityX(stuck ? 0 : dir * stats.walk * (1 + this.wear * 0.25));
    this.show(stuck ? 'idle' : 'walk');
  }

  *#swing() {
    const { swing, rest } = this.stats;
    yield* this.ready('wind', swing.ready, { blow: swing, glow: [8, this.roof ? 26 : -26], sound: 'renverse' });
    yield* this.strike(this.roof ? { ...swing, box: [swing.box[0], swing.box[1], -swing.box[3], -swing.box[2]] } : swing);
    this.#breathe(rest);
  }

  /** Il se retourne, et tombe de l'autre côté. Le choc court sur la pierre. */
  *#flip() {
    const { flip, wave, rest } = this.stats, { body, scene } = this;
    yield* this.ready('wind', flip.ready, { glow: [0, this.roof ? 26 : -26], sound: 'envers' });
    const down = this.roof, far = this.#across();
    this.enter('strike', 'turn');
    this.touchPower = flip.damage / this.stats.touch;
    this.#stick(!this.roof);
    this.y += (down ? 1 : -1) * this.stats.body[1];
    body.reset(this.x, this.y);
    body.setGravityY(down ? G : -G);
    body.setVelocity(Phaser.Math.Clamp(this.gap.dx * 1.8, -120, 120), 0);
    yield 0.08;
    for (let t = 0; t < 1.4 && !this.#held; t += this.dt) { if (Math.random() < 0.4) scene.effects.release(this.x, body.center.y, [0xf0e4ff, 0xc08cf0], 1, 6); yield; }
    body.setVelocityX(0);
    this.touchPower = 1;
    this.sand = this.stats.sand;
    if (this.#held && far) {
      this.enter('open', 'land');
      this.sound('toc');
      scene.effects.shake(2.4, 0.16);
      if (down) for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, this.x + dir * 16, this.y, dir, wave));
      yield flip.stay;
    }
    this.#breathe(rest);
  }

  #breathe(rest) { this.rest = rest * (this.wear ? 0.75 : 1) + Math.random() * 0.4; this.enter('patrol', 'idle'); }
  knocked(dir, push) { this.body.setVelocity(dir * push, this.roof ? 40 : -60); }
}
