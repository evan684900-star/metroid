import { TILE, DEPTH } from '../data/constants.js';
import { PLAYER } from '../data/player.js';
import { HUE } from '../data/hues.js';
import { place } from '../art/kit.js';
import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { snap } from '../core/viewport.js';

const HANDS = 34, { reach: REACH } = PLAYER.filin;
const BRAID = [0x1a1210, 0xc9a06a, 0xf4dca8];

/**
 * Les anneaux du Filin : [x, y] en tuiles, ou { x, y, to, time } pour ceux qui voyagent.
 * Le plus proche dans le sens du regard s'allume : c'est lui qu'on attrapera.
 */
export class Rings {
  constructor(scene, list = []) {
    this.scene = scene;
    this.list = list.map((d, i) => {
      const o = Array.isArray(d) ? { x: d[0], y: d[1] } : d, x = o.x * TILE, y = o.y * TILE;
      return {
        x, y, from: { x, y }, goal: o.to && { x: o.to[0] * TILE, y: o.to[1] * TILE }, time: o.time ?? 3, clock: (o.phase ?? 0) * 2 * (o.time ?? 3), sway: 0, near: 0,
        image: place(scene, 'anneau', x, y, DEPTH.propsFront),
        light: scene.lighting.add({ hue: HUE.or, x, y, radius: 44, power: 0.35, flicker: 0.03, seed: i }),
      };
    });
    this.rope = scene.add.graphics().setDepth(DEPTH.player - 1);
    this.aim = null;
    this.held = null;
  }

  /** Un anneau que quelqu'un d'autre apporte : une grue, un gardien. */
  hang(x, y) { const [ring] = new Rings(this.scene, [[x / TILE, y / TILE]]).list; ring.guest = true; this.list.push(ring); return ring; }
  drop(ring) { ring.image.destroy(); this.scene.lighting.remove(ring.light); this.list = this.list.filter((r) => r !== ring); if (this.held === ring) this.scene.player.movement.rope.let(), this.scene.player.movement.enter('free'); }

  /** Le meilleur anneau à portée d'Eon, `except` mis à part. */
  nearest(player, except = null) {
    const hx = player.x, hy = player.y - HANDS;
    let best = null, least = Infinity;
    for (const r of this.list) {
      const dx = r.x - hx, dy = r.y - hy, far = Math.hypot(dx, dy);
      if (r === except || r.off || far > REACH || dy > 8) continue;
      if (except && dx * player.facing < 14) continue;                       // en vol, on ne revient pas en arrière
      const cost = far - (dx * player.facing > 0 ? 46 : 0);
      if (cost < least && this.#clear(hx, hy, r)) { least = cost; best = r; }
    }
    return best;
  }

  #clear(x, y, r) {
    const { grid } = this.scene.terrain, n = Math.ceil(Math.hypot(r.x - x, r.y - y) / 10);
    for (let i = 1; i < n; i++) if (grid.solid(Math.floor((x + (r.x - x) * i / n) / TILE), Math.floor((y + (r.y - y) * i / n) / TILE))) return false;
    return true;
  }

  grab(ring) { this.held = ring; ring.sway = 1; this.scene.effects.ring(ring.x, ring.y, 'glow-warm', 0.7); }
  free(ring) { if (this.held === ring) this.held = null; ring.sway = 1; }

  update(dt, world, player, time) {
    for (const r of this.list) {
      if (r.goal) {
        r.clock = (r.clock + world) % (2 * r.time);
        const t = r.clock < r.time ? r.clock / r.time : 2 - r.clock / r.time, k = t * t * (3 - 2 * t);
        r.x = r.from.x + (r.goal.x - r.from.x) * k; r.y = r.from.y + (r.goal.y - r.from.y) * k;
        r.light.x = r.x; r.light.y = r.y;
      }
      r.sway *= Math.exp(-2.4 * dt);
      const lit = r === this.aim || r === this.held ? 1 : 0;
      r.near += (lit - r.near) * Math.min(1, dt * 10);
      r.light.power = 0.35 + r.near * 0.6;
      r.light.radius = 44 + r.near * 22;
      r.image.setPosition(snap(r.x), snap(r.y)).setRotation(Math.sin(time * 0.009 + r.x) * 0.16 * r.sway).setTint(r.near > 0.4 ? 0xffffff : 0xb9a48c);
    }
    const aim = this.scene.busy ? null : player.movement.state === 'swing' ? this.nearest(player, this.held) : player.movement.rope.target;
    if (aim !== this.aim) {
      if (!!aim !== !!this.aim) bus.emit('hook', !!aim);
      if (aim && aim !== this.last) { this.last = aim; audio.play('tic', { near: 0.25, rate: 1.6 }); }
      this.aim = aim;
    }
    this.#draw(player);
  }

  /** Le filin : une tresse de trois pixels, tendue quand il tire, molle au sommet. */
  #draw(player) {
    const { rope: g, held: r } = this;
    g.clear();
    if (!r) return;
    const x0 = snap(r.x), y0 = snap(r.y) + 5, x1 = snap(player.x) + player.facing * 3, y1 = snap(player.y) - HANDS + 1;
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1.2)), slack = 2.5 * (1 - Math.min(1, Math.abs(player.movement.rope.spin ?? 0) / 2.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = Math.round(x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * slack), y = Math.round(y0 + (y1 - y0) * t);
      g.fillStyle(BRAID[0], 1).fillRect(x - 1, y, 3, 1).fillStyle(i % 4 < 2 ? BRAID[1] : BRAID[2], 1).fillRect(x, y, 1, 1);
    }
  }
}
