import { perk } from '../../systems/Perks.js';
import { PLAYER as P } from '../../data/player.js';
import { TILE } from '../../data/constants.js';
import { audio } from '../../core/audio.js';

const D = P.plongee, MID = 11;         // son centre, au-dessus des pieds
const HX = 5, HY = 7;                  // place qu'il occupe quand il nage

/**
 * La Plongée. Le schiste porte comme un sol, mais Eon peut y entrer d'une esquive : il y
 * nage dans tous les sens, et en jaillit d'autant plus haut qu'il allait vite.
 */
export class Burrow {
  constructor(movement) { this.movement = movement; this.reset(); }

  reset() { this.loose = false; this.rush = 0; this.pause = 0; this.free = 0; this.hx = 0; this.hy = 1; }

  get #player() { return this.movement.player; }
  get #grid() { return this.movement.grid; }
  #loose(x, y) { return this.#grid.loose(Math.floor(x / TILE), Math.floor(y / TILE)); }
  #stone(x, y) { const { width, height } = this.#grid, tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); return tx < 0 || ty < 0 || tx >= width || ty >= height || this.#grid.stone(tx, ty); }

  /** Y a-t-il du schiste tout contre lui, de ce côté ? */
  ahead(dx, dy) {
    const p = this.#player;
    return p.can('plongee') && this.#loose(p.x + dx * (HX + 8), p.y - MID + dy * (MID + (dy < 0 ? 12 : 6)));
  }

  enter(c) {
    if (!(c.dash || c.dodge) || this.movement.dodgeWait > 0 || this.#player.casting) return false;
    const dy = (c.down ? 1 : 0) - (c.up ? 1 : 0);
    if (dy && this.ahead(0, dy)) { this.plunge(c.axis * 0.5, dy); return true; }
    if (c.axis && this.ahead(c.axis, 0)) { this.plunge(c.axis, 0); return true; }
    return false;
  }

  plunge(dx, dy) {
    const { movement: m } = this, player = this.#player, far = Math.hypot(dx, dy) || 1;
    player.arsenal.cancel();
    this.hx = dx / far; this.hy = dy / far;
    this.loose = true;
    this.rush = D.burstTime;
    this.pause = 0.2;
    m.enter('dive');
    m.dodgeAsk = 0;
    m.jumping = false;
    m.body.setGravityY(0);
    // Il s'enfonce tout de suite assez pour que le premier pas le trouve dedans.
    player.setPosition(player.x + this.hx * (HX + 4), player.y + this.hy * (this.hy > 0 ? MID + 8 : MID + 14));
    m.body.reset(player.x, player.y);
    player.emit('plunged', this.hx, this.hy);
    audio.play('plonge');
  }

  step(c, dt) {
    const { movement: m } = this, player = this.#player, { body } = m;
    const dx = c.axis, dy = (c.down ? 1 : 0) - (c.up ? 1 : 0), want = Math.hypot(dx, dy);
    this.rush -= dt;
    this.pause -= dt;
    if ((c.dash || c.dodge) && this.pause <= 0) { this.rush = D.burstTime; this.pause = D.wait; if (want) { this.hx = dx / want; this.hy = dy / want; } audio.play('plonge', { near: 0.6, rate: 1.25 }); player.emit('plunged', this.hx, this.hy); }
    if (want) {
      const k = 1 - Math.exp(-D.turn * dt), x = this.hx + (dx / want - this.hx) * k, y = this.hy + (dy / want - this.hy) * k, far = Math.hypot(x, y) || 1;
      this.hx = x / far; this.hy = y / far;
    }
    const speed = (this.rush > 0 ? D.burst : D.speed * (want ? 1 : 0.62)) * (1 + perk('swim'));
    let vx = this.hx * speed, vy = this.hy * speed;
    // La vraie pierre, elle, arrête : on glisse le long.
    const X = player.x, Y = player.y - MID, nx = X + vx * dt, ny = Y + vy * dt;
    if ([-HY, 0, HY].some((o) => this.#stone(nx + Math.sign(vx) * HX, Y + o))) { vx = 0; if (want && dy) { this.hx = 0; this.hy = dy; } }
    if ([-HX, 0, HX].some((o) => this.#stone(X + o, ny + Math.sign(vy) * HY))) { vy = 0; if (want && dx) { this.hy = 0; this.hx = dx; } }
    body.setGravityY(0).setVelocity(vx, vy);
    if (Math.abs(vx) > 20) player.face(Math.sign(vx));
    player.emit('burrowing', vx, vy);
    if (m.clock > 0.05 && !this.#loose(X, Y)) this.#surface(speed);
  }

  /** Il jaillit : l'élan compte double vers le haut. */
  #surface(speed) {
    const { movement: m } = this, player = this.#player, out = Math.max(D.least, speed * D.out);
    this.leave();
    m.enter('free');
    m.dodgeWait = 0.06;
    m.refreshAir();
    m.soar = P.soar * 0.7;
    const up = this.hy < -0.3 ? Math.min(560, out * (0.62 - this.hy * 0.5)) : Math.abs(this.hy) <= 0.3 ? 150 : 0;
    m.body.setVelocity(this.hx * out, up ? -up : this.hy * out * 0.7);
    m.show = { key: 'double', time: 0.36 };
    player.emit('surfaced', this.hx, this.hy);
    audio.play('jaillit');
  }

  leave() { this.free = 0.3; }

  /** Dehors, la roche ne redevient dure que quand il en est tout à fait sorti. */
  settle(dt) {
    if (!this.loose || this.movement.state === 'dive') return;
    this.free -= dt;
    const { body } = this.movement;
    for (const x of [body.x, body.right - 1]) for (const y of [body.y, body.center.y, body.bottom - 2]) if (this.#loose(x, y) && this.free > 0) return;
    this.loose = false;
  }
}
