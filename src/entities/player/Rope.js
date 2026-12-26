import { perk } from '../../systems/Perks.js';
import { PLAYER as P } from '../../data/player.js';
import { audio } from '../../core/audio.js';

const F = P.filin, HANDS = 34;        // hauteur de ses mains au-dessus des pieds

/**
 * Le Filin. Une fois accroché, Eon est un pendule : on pompe avec les directions, on
 * raccourcit ou on allonge le brin, et un saut le lâche avec tout son élan. L'angle se
 * relit chaque fois sur sa vraie position : la physique garde le dernier mot sur les murs.
 */
export class Rope {
  constructor(movement) { this.movement = movement; this.ring = null; this.wait = 0; }

  get #player() { return this.movement.player; }
  get #rings() { return this.#player.scene.rings; }
  get pose() { return Math.abs(this.spin * this.length) > 150 ? (this.spin * this.#player.facing > 0 ? 'jump' : 'fall') : 'hang'; }

  /** L'anneau qu'on attraperait en ce moment, ou null. */
  get target() {
    const { movement: m } = this, player = this.#player;
    if (!this.#rings || m.grounded || !player.can('filin') || player.casting || player.dead) return null;
    return this.#rings.nearest(player, this.ring);
  }

  catch(c) {
    if (!c.hook) return false;
    const ring = this.target;
    if (!ring) return false;
    this.#tie(ring);
    return true;
  }

  #tie(ring) {
    const { movement: m } = this, player = this.#player, { body } = m, dx = player.x - ring.x, dy = player.y - HANDS - ring.y, far = Math.hypot(dx, dy) || 1;
    player.arsenal.cancel();
    this.ring = ring;
    this.length = Math.max(F.short, Math.min(F.long, far));
    this.goal = Math.max(F.short + 14, Math.min(F.long - 10, far * 0.86));
    // Ce qu'il lui reste d'élan devient du balancement ; tomber aussi, c'est de l'élan.
    const a = Math.atan2(dx, dy), along = body.velocity.x * Math.cos(a) - body.velocity.y * Math.sin(a);
    this.spin = Math.max(-F.top, Math.min(F.top, along)) / this.length;
    m.enter('swing');
    m.refreshAir();
    m.jumping = false;
    m.lastWall = 0;
    this.#rings.grab(ring);
    player.emit('hooked', ring);
    player.scene.effects.spell('vrille', ring.px ?? ring.x, ring.py ?? ring.y, 'or', { scale: 0.5, power: 0.5 });
    audio.play('filin');
  }

  step(c, dt) {
    const { movement: m, ring } = this, player = this.#player, { body } = m;
    // Un autre anneau à portée : on passe de l'un à l'autre sans lâcher l'élan.
    if (c.hook && m.clock > F.wait) { const next = this.#rings.nearest(player, ring); if (next) { this.#tie(next); return; } }
    if (m.jumpAsk > 0 && m.clock > 0.06) { this.#fling(); return; }
    if ((c.dash || c.dodge) && m.clock > F.wait) { this.let(); m.enter('free'); m.dodgeWait = 0; return; }
    if (m.clock > 0.1 && body.blocked.down) { this.let(); m.enter('free'); return; }
    const dx = player.x - ring.x, dy = player.y - HANDS - ring.y;
    let a = Math.atan2(dx, dy);
    if (body.blocked.left && this.spin * Math.cos(a) < 0) this.spin *= -0.4;
    if (body.blocked.right && this.spin * Math.cos(a) > 0) this.spin *= -0.4;
    if (body.blocked.up) this.spin *= -0.3;
    const reel = (c.down ? 1 : 0) - (c.up ? 1 : 0);
    if (reel) this.goal = Math.max(F.short, Math.min(F.long, this.goal + reel * F.reel * dt));
    const before = this.length;
    this.length += Math.max(-F.reel * 1.6 * dt, Math.min(F.reel * 1.6 * dt, this.goal - this.length));
    this.spin *= (before / this.length) ** 1.4;                      // plus court, plus vite
    const pump = c.axis * F.pump * (Math.sign(c.axis) === Math.sign(this.spin) || Math.abs(this.spin) < 0.4 ? 1 : 0.55) * Math.max(0, Math.cos(a));
    this.spin += ((-F.gravity * Math.sin(a) + pump) / this.length) * dt;
    this.spin *= Math.exp(-(c.axis ? 0.12 : 0.55) * dt);
    this.spin = Math.max(-F.top, Math.min(F.top, this.spin * this.length)) / this.length;
    a += this.spin * dt;
    const step = Math.max(dt, 1 / 120), x = ring.x + Math.sin(a) * this.length, y = ring.y + Math.cos(a) * this.length + HANDS;
    body.setGravityY(0).setVelocity((x - player.x) / step, Math.max(-600, Math.min(P.maxFall, (y - player.y) / step)));
    if (Math.abs(this.spin) > 0.5) player.face(Math.sign(this.spin));
    if (Math.sign(this.spin) !== this.way && Math.abs(this.spin * this.length) > 60) { this.way = Math.sign(this.spin); audio.play('corde', { near: 0.5 }); }
  }

  #fling() {
    const { movement: m, ring } = this, player = this.#player, a = Math.atan2(player.x - ring.x, player.y - HANDS - ring.y), v = this.spin * this.length;
    const vx = Math.cos(a) * v * F.fling * (1 + perk('fling')), vy = -Math.sin(a) * v;
    this.let();
    m.enter('free');
    m.jumpAsk = 0;
    m.coyote = 0;
    m.jumping = true;
    m.soar = P.soar;
    m.body.setVelocity(vx, Math.min(vy, 0) * 0.92 * (1 + perk('fling') * 0.5) - F.hop);
    if (Math.abs(vx) > 30) player.face(Math.sign(vx));
    m.show = { key: 'double', time: 0.3 };
    player.emit('flung');
    audio.play('double', { rate: 0.9 });
  }

  let() {
    if (!this.ring) return;
    this.#rings?.free(this.ring);
    this.ring = null;
    this.way = 0;
  }
}
