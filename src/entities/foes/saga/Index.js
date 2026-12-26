import { Foe } from '../Foe.js';

const TILE = 16, G = 1000;

/** Index : une main perdue. Elle court au sol comme au plafond, et te montre du doigt, très fort. */
export class Index extends Foe {
  constructor(scene, x, y) {
    super(scene, 'index', x, y);
    // Un plafond au-dessus de lui, pas de sol dessous : il est né la tête en bas.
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
    const tx = Math.floor((this.x + dir * 22) / TILE), ty = Math.floor((this.y + (this.roof ? -4 : 4)) / TILE);
    return this.grid.at(tx, ty) < 0 || this.grid.solid(tx, ty + (this.roof ? 1 : -1)) || this.body.blocked[dir > 0 ? 'right' : 'left'];
  }

  think(dt, player, { x, y, dir, dy }) {
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    this.touchPower = 1;
    const { stats, body } = this;
    if (!this.#held) return;
    if (!this.noticed) {
      if (this.blockedAhead(this.facing) || (this.x - this.home.x) * this.facing > 90) this.face(-this.facing);
      const still = this.clock % 5 < 1.6;
      body.setVelocityX(still ? 0 : this.facing * stats.walk * 0.6);
      this.show(still ? 'idle' : 'walk');
      return;
    }
    this.face(dir);
    if (this.rest <= 0 && this.combat.mayAttack()) {
      if (x < stats.reach && y < 34) { this.begin(this.#poke()); return; }
      if (this.roof ? x < 90 && dy > 20 : x < 170) { this.begin(this.#leap()); return; }
    }
    const stuck = this.blockedAhead(dir) || x < 16;
    body.setVelocityX(stuck ? 0 : dir * stats.walk * (1.2 + this.wear * 0.2));
    this.show(stuck ? 'idle' : 'walk');
  }

  *#poke() {
    const { poke, rest } = this.stats;
    yield* this.ready('wind', poke.ready, { blow: poke, glow: [8, this.roof ? 12 : -12], sound: 'crache' });
    yield* this.strike(this.roof ? { ...poke, box: [0, 52, 6, -26] } : poke);
    this.#breathe(rest);
  }

  /** Du plafond, il se laisse tomber sur Eon ; du sol, il lui saute à la figure. */
  *#leap() {
    const { leap, rest } = this.stats, { body, scene } = this;
    yield* this.ready('wind', leap.ready, { rush: leap.speed, glow: [0, this.roof ? 12 : -12], sound: 'crache' });
    this.face(this.gap.dir);
    this.enter('strike', 'leap');
    this.touchPower = leap.damage / this.stats.touch;
    if (this.roof) { this.#stick(false); this.y += 22; body.reset(this.x, this.y); body.setVelocity(Phaser.Math.Clamp(this.gap.dx * 2, -160, 160), 60); }
    else body.setVelocity(this.facing * leap.speed, -230);
    yield 0.1;
    for (let t = 0; t < 1.4 && !this.#held; t += this.dt) { if (Math.random() < 0.3) scene.effects.release(this.x, this.y - 8, [0xa89cdc, 0x6f63b4], 1, 4); yield; }
    body.setVelocityX(0);
    this.touchPower = 1;
    this.#breathe(rest);
  }

  #breathe(rest) { this.rest = rest * (this.wear ? 0.7 : 1) + Math.random() * 0.4; this.enter('patrol', 'idle'); }
  knocked(dir, push) { this.body.setVelocity(dir * push, this.roof ? 40 : -60); }
}
