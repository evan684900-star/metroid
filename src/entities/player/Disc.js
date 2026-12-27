import { DEPTH, TILE } from '../../data/constants.js';
import { HUE } from '../../data/hues.js';
import { audio } from '../../core/audio.js';
import { bus } from '../../core/bus.js';

const HAND = 34;              // plus près que ça, il est déjà dans la main
const NEAR = 82;              // à partir d'ici, frapper le relance au lieu de le rappeler
const MOST = 4;               // relances qui comptent

/**
 * Le Cadran tranchant, lancé. Il file, s'arrête, revient ; il coupe à l'aller et au retour.
 * Pendant ce temps, Eon a les mains vides. Frapper quand il est loin le rappelle ; frapper
 * juste quand il arrive le relance, plus vite et plus fort.
 */
export class Disc {
  constructor(scene, arsenal, power) {
    const { player } = arsenal;
    Object.assign(this, { scene, arsenal, player, power, volley: 0 });
    this.sprite = scene.add.image(player.x, player.y - 24, 'cadran-vole').setDepth(DEPTH.player + 1);
    this.light = scene.lighting.add({ x: player.x, y: player.y, radius: 80, power: 0.8, hue: HUE.or });
    this.#go();
  }

  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }
  get #flight() { return this.arsenal.weapon.flies; }

  /** Il part, vers l'avant ou là où l'on pousse. */
  #go(up = false, down = false) {
    const { player } = this, dy = up ? -0.75 : down && !player.grounded ? 0.75 : 0, dx = dy ? 0.66 : 1;
    Object.assign(this, { dx: dx * player.facing, dy, clock: 0, back: false, called: false, struck: new Set(), quick: 1 + this.volley * 0.16 });
    this.sprite.setPosition(player.x + player.facing * 16, player.y - 24);
    audio.play('cadran-part', { rate: 1 + this.volley * 0.08 });
  }

  /** Le bouton d'attaque, pendant qu'il vole. Vrai s'il est relancé. */
  press({ up, down }) {
    const { player } = this, far = Math.hypot(this.x - player.x, this.y - player.y + 22);
    if (this.back && far < NEAR) {
      this.volley = Math.min(MOST, this.volley + 1);
      const { effects } = this.scene;
      effects.ring(player.x + player.facing * 14, player.y - 24, 'glow-warm', 1 + this.volley * 0.3);
      effects.spell('anneau', player.x + player.facing * 14, player.y - 24, 'or', { scale: 0.5 + this.volley * 0.12 });
      effects.hold(0.03);
      bus.emit('volley', this.volley);
      this.#go(up, down);
      return true;
    }
    if (this.back) this.called = true; else this.#return();
    return false;
  }

  #return() { this.back = true; this.struck = new Set(); }

  /** Renvoie faux quand il est rentré. */
  update(dt) {
    const { player, sprite, scene } = this, { speed, out, power } = this.#flight ?? { speed: 430, out: 0.4, power: 1 }, { grid } = scene.terrain;
    if (this.arsenal.id !== 'cadran' || player.dead) { this.end(); return false; }
    this.clock += dt;
    if (!this.back) {
      const v = speed * this.quick * Math.max(0.12, 1 - (this.clock / out) ** 3);
      const x = this.x + this.dx * v * dt, y = this.y + this.dy * v * dt;
      if (this.clock >= out || grid.solid(Math.floor((x + Math.sign(this.dx) * 8) / TILE), Math.floor(y / TILE)) || scene.barriers.stops(x + Math.sign(this.dx) * 8, y)) {
        if (this.clock < out) { scene.effects.burst(this.x, this.y, [0xffffff, 0xffe0a0, 0xaebfc1], 8, -Math.sign(this.dx)); audio.play('parade', { near: 0.4, rate: 1.5 }); }
        this.#return();
      } else sprite.setPosition(x, y);
    } else {
      const dx = player.x - this.x, dy = player.y - 24 - this.y, far = Math.hypot(dx, dy) || 1, v = speed * this.quick * (this.called ? 1.7 : 1.08);
      if (far < HAND * 0.5 + v * dt) { this.#catch(); return false; }
      sprite.setPosition(this.x + dx / far * v * dt, this.y + dy / far * v * dt);
    }
    sprite.rotation += dt * 26 * this.quick * (this.dx < 0 ? -1 : 1);
    Object.assign(this.light, { x: this.x, y: this.y });
    if (Math.random() < dt * 40) scene.effects.release(this.x, this.y, [0xfff0c0, 0xedb84c, 0xffffff], 1, 14);
    const { damage, crit, critPower, echo } = this.arsenal.weapon, r = 15;
    scene.combat.strike(new Phaser.Geom.Rectangle(this.x - r, this.y - r, r * 2, r * 2), {
      damage: damage * power * this.power * (1 + this.volley * 0.22), crit, critPower, echo, push: 70, stagger: 1.1 + this.volley * 0.3, kind: 'arme', weapon: this.arsenal.weapon, at: this.y, heavy: this.volley > 1,
    }, this.struck);
    return true;
  }

  #catch() {
    const { scene, player } = this;
    audio.play('cadran-pris');
    scene.effects.release(player.x + player.facing * 10, player.y - 22, [0xfff0c0, 0xedb84c], 8, 12);
    this.end();
  }

  end() { this.scene.lighting.remove(this.light); this.sprite.destroy(); }
}
