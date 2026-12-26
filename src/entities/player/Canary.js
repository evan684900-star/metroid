import { perk } from '../../systems/Perks.js';
import { TILE, DEPTH } from '../../data/constants.js';
import { POWERS } from '../../data/powers.js';
import { HUE } from '../../data/hues.js';
import { audio } from '../../core/audio.js';
import { bus } from '../../core/bus.js';
import { snap } from '../../core/viewport.js';

const P = POWERS.canari, SPEED = 250;
const wall = (grid, x, y) => grid.solid(Math.floor(x / TILE), Math.floor(y / TILE));

/**
 * Le Canari. Il suit Eon et chante ; dans le grisou, il se tait. Lancé, il file droit
 * devant (ou là-haut, ou en bas), passe les grilles, tire les clochettes, et revient.
 */
export class Canary {
  constructor(scene, player) {
    Object.assign(this, { scene, player, state: 'épaule', wait: 0, song: 2, beat: 0, flown: 0 });
    this.x = player.x; this.y = player.y - 40;
    this.sprite = scene.add.sprite(this.x, this.y, 'canari').setDepth(DEPTH.player + 2).setVisible(false);
    this.light = scene.lighting.add({ hue: HUE.or, x: this.x, y: this.y, radius: 30, power: 0 });
  }

  get here() { return this.player.can('canari'); }
  get quiet() { return this.scene.gas.around(this.player.x, this.player.y - 12) !== 'calme'; }

  /** Une touche : il part ; encore une : il revient. */
  send(c) {
    if (!this.here) return false;
    if (this.state === 'vol') { this.#back(); return true; }
    if (this.wait > 0) return false;
    const v = (c.down ? 1 : 0) - (c.up ? 1 : 0);
    this.way = v ? { x: 0, y: v } : { x: this.player.facing, y: 0 };
    this.state = 'vol';
    this.flown = 0;
    this.x = this.player.x + this.way.x * 10; this.y = this.player.y - 26;
    audio.play('envol');
    this.scene.effects.spell('plumes', this.x, this.y, 'or', { scale: 0.45, power: 0.3 });
    bus.emit('cast', { id: 'canari', on: true, seconds: 3 });
    return true;
  }

  #back() { this.state = 'retour'; bus.emit('cast', { id: 'canari', on: false }); }

  update(dt, time) {
    const { player, sprite, scene } = this, show = this.here && player.shown && !player.dead;
    sprite.setVisible(show);
    this.light.power = show ? 0.45 : 0;
    if (!show) { this.x = player.x; this.y = player.y - 40; return; }
    this.wait -= dt;
    if (this.state === 'vol') this.#fly(dt); else this.#follow(dt, time);
    this.beat += dt * (this.state === 'épaule' && Math.hypot(this.vx ?? 0, this.vy ?? 0) < 30 ? 0 : 14);
    const perched = this.state === 'épaule' && this.settled, quiet = this.quiet;
    sprite.setFrame(perched ? (quiet ? 1 : Math.sin(time * 0.012) > 0.5 && this.song < 0.6 ? 1 : 0) : 2 + (Math.floor(this.beat) % 2));
    sprite.setPosition(snap(this.x), snap(this.y)).setFlipX(this.face < 0);
    this.light.x = this.x; this.light.y = this.y;
    // Tant que l'air est bon, il chante. C'est son silence qu'il faut écouter.
    if (quiet) { this.song = 0.9; return; }
    if ((this.song -= dt) > 0) return;
    this.song = 2.6 + Math.random() * 2.2;
    audio.play('canari', { near: 0.5 });
    if (Math.random() < 0.7) scene.effects.release(this.x + this.face * 5, this.y - 4, [0xffe68a, 0xfff8d8], 2, 3);
  }

  #follow(dt, time) {
    const { player } = this, tx = player.x - player.facing * 11, ty = player.y - 39 + Math.sin(time * 0.003) * 1.2, far = Math.hypot(tx - this.x, ty - this.y);
    if (far > 420) { this.x = tx; this.y = ty; }
    const k = 1 - Math.exp(-(this.state === 'retour' ? 9 : 7) * dt), ox = this.x, oy = this.y;
    this.x += (tx - this.x) * k; this.y += (ty - this.y) * k;
    this.vx = (this.x - ox) / Math.max(dt, 0.001); this.vy = (this.y - oy) / Math.max(dt, 0.001);
    this.settled = far < 5;
    this.face = this.settled || Math.abs(this.vx) < 12 ? player.facing : Math.sign(this.vx);
    if (this.state === 'retour' && far < 14) { this.state = 'épaule'; this.wait = P.wait * 0.4 * (1 - perk('perch')); }
  }

  #fly(dt) {
    const { scene, way } = this, { grid } = scene.terrain, nx = this.x + way.x * SPEED * dt, ny = this.y + way.y * SPEED * dt;
    this.flown += SPEED * dt;
    this.face = way.x || this.player.facing;
    scene.gas.reveal(nx, ny);
    const foe = scene.arena?.fighting && scene.arena.boss;
    if (foe?.reveal && foe.seen < 1 && Math.hypot(foe.x - nx, foe.y - 50 - ny) < 74) foe.reveal();
    // Une clochette à portée d'aile : il se détourne pour elle.
    const bell = scene.barriers.list.find((b) => b.tug && !b.opened && Math.hypot(b.bell.x - this.x, b.bell.y - this.y) < 54);
    if (bell) {
      const dx = bell.bell.x - this.x, dy = bell.bell.y - this.y, d = Math.hypot(dx, dy);
      if (d < 8) { bell.tug(scene.effects); this.#back(); return; }
      this.x += dx / d * SPEED * dt; this.y += dy / d * SPEED * dt;
      return;
    }
    if (wall(grid, nx + way.x * 5, ny + way.y * 5) || this.flown > P.range * TILE) { this.wait = P.wait * (1 - perk('perch')); this.#back(); return; }
    this.x = nx; this.y = ny;
    if (Math.random() < dt * 16) scene.effects.release(this.x, this.y, [0xffe68a, 0xf0b040], 1, 4);
  }
}
