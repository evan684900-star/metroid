import { Foe } from '../Foe.js';
import { Tremor } from '../threats.js';
import { chainTexture } from '../../../art/kit.js';

const TILE = 16, RING = 44;             // de ses pieds à l'anneau de sa chaîne

/** Girandole, un lustre : ses chandelles s'allument un instant avant qu'il tombe. À terre, il lui faut remonter. */
export class Girandole extends Foe {
  constructor(scene, x, y) {
    super(scene, 'girandole', x, y);
    const { grid } = this, tx = Math.floor(this.x / TILE);
    let roof = Math.floor(this.y / TILE) - 3, floor = Math.floor(this.y / TILE);
    while (roof > 0 && !grid.solid(tx, roof - 1)) roof--;
    while (floor < grid.height - 1 && grid.at(tx, floor) < 0) floor++;
    this.floats = true;
    this.roof = roof * TILE;
    this.ground = floor * TILE;
    this.span = this.ground - this.roof;
    this.body.setAllowGravity(false);
    this.chain = scene.add.image(this.x, 0, chainTexture(scene, this.span)).setOrigin(0.5, 1).setDepth(this.depth - 1);
    this.glow = scene.add.image(this.x, this.y - 20, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(this.depth - 1).setAlpha(0.35).setScale(1.1);
    this.#hang();
    this.touch = 0;
    this.enter('pend', 'idle');
  }

  /** La chaîne va toujours du plafond à l'anneau. */
  #hang() {
    const end = this.y - RING, length = Math.max(1, end - this.roof), { height } = this.chain;
    this.chain.setPosition(this.x, end).setCrop(0, height - length, 40, length);
    this.glow.setPosition(this.x, this.y - 22);
  }

  step(dt, player) { super.step(dt, player); this.#hang(); }

  think(dt, player, { x, dy }) {
    const { body, stats } = this;
    if (this.state === 'stunned') {                     // sonné, il lâche tout, et finit par terre
      body.setVelocityX(0);
      body.velocity.y = this.y < this.ground - 1 ? Math.min(420, body.velocity.y + 1300 * dt) : 0;
      if (this.y >= this.ground) this.body.reset(this.home.x, this.ground);
      if (this.clock < this.stunFor) return;
      this.poise = stats.poise;
      this.begin(this.#climb());
      return;
    }
    if (this.perform(dt)) return;
    body.setVelocity(0, 0);
    this.show('idle');
    if (this.rest <= 0 && x < stats.wakes && dy > 16 && dy < this.ground - this.y + 24 && !player.dead && this.combat.mayAttack()) this.begin(this.#fall());
  }

  *#fall() {
    const { fall } = this.stats, { body, scene } = this;
    this.enter('wind', 'wind');
    this.warn(0, -24);
    this.sound('lustre');
    this.glow.setAlpha(0.9);
    yield* this.during(fall.ready / (1 + this.wear * 0.2), (t) => body.setVelocityX(Math.sin(t * 40) * 18));
    this.enter('strike', 'fall');
    this.touchPower = 1;
    this.touch = fall.damage;
    for (let v = 60; this.y < this.ground - 6;) { v = Math.min(fall.speed, v + 1700 * this.dt); body.setVelocity(0, Math.min(v, (this.ground - this.y) / Math.max(this.dt, 0.004))); yield; }
    this.body.reset(this.home.x, this.ground);
    body.setVelocity(0, 0);
    this.touch = 0;
    this.enter('open', 'crash');
    this.sound('lustre-casse');
    scene.effects.shake(3, 0.2);
    scene.effects.burst(this.x, this.y - 6, [0xffe49a, 0xb0f0ec, 0x8a6a3a], 16);
    for (const dir of this.wear ? [-1, 1] : []) this.combat.unleash(new Tremor(scene, this.x + dir * 20, this.ground, dir, fall.wave));
    this.glow.setAlpha(0.2);
    yield fall.stay;
    yield* this.#climb();
  }

  *#climb() {
    const { climb, rest } = this.stats, { body } = this;
    this.enter('climb', 'climb');
    this.sound('treuil', 0.4);
    while (this.y > this.home.y + 2) { body.setVelocity(0, -climb); yield; }
    this.body.reset(this.home.x, this.home.y);
    body.setVelocity(0, 0);
    this.glow.setAlpha(0.35);
    this.rest = rest;
    this.enter('pend', 'idle');
  }

  knocked() {}
  died() { this.body.setAllowGravity(true).setGravityY(this.y < this.ground - 4 ? 900 : 0); this.glow.setVisible(false); this.touch = 0; }
  rot(dt) {
    super.rot(dt);
    if (this.y > this.ground) { this.body.reset(this.x, this.ground); this.body.setAllowGravity(false); }
    this.chain.setAlpha(this.alpha);
  }
  destroy(from) { this.chain?.destroy(); this.glow?.destroy(); super.destroy(from); }
}
