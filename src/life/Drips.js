import { DEPTH, TILE } from '../data/constants.js';
import { DRIP } from '../data/details.js';
import { settings } from '../core/settings.js';
import { view } from '../core/viewport.js';

const HIGH = 16;                  // hauteur de chute la plus grande, en tuiles

/** Le plafond suinte : une goutte gonfle, tombe, éclate par terre ou fait un rond dans l'eau. */
export class Drips {
  constructor(scene, room) {
    this.scene = scene;
    this.rate = room.scenery === 'mer' ? 0.8 : room.air?.drips ?? 1;
    this.tint = DRIP[room.scenery] ?? 0xbfe0ea;
    this.falling = [];
    this.wait = 0.6;
  }

  update(dt) {
    if ((this.wait -= dt) < 0 && this.rate > 0) {
      this.wait = (0.25 + Math.random() * 0.9) / this.rate;
      if (this.falling.length < 7 && settings.is('particles', 'toutes')) this.#form();
    }
    this.falling = this.falling.filter((d) => this.#fall(d, dt));
  }

  #form() {
    const { scene } = this, { terrain: { grid } } = scene, { scrollX, scrollY } = scene.cameras.main;
    const x = Math.floor((scrollX + Math.random() * view.width) / TILE);
    let y = Math.floor((scrollY + Math.random() * view.height * 0.7) / TILE);
    if (grid.at(x, y) >= 0) return;
    for (let i = 0; grid.at(x, y - 1) < 0; i++, y--) if (i > HIGH || y < 1) return;
    let ground = y;
    while (grid.at(x, ground) < 0) if (++ground - y > HIGH) return;
    if (ground - y < 3) return;
    const px = x * TILE + 3 + Math.floor(Math.random() * 10), pool = scene.water.at(px, ground * TILE - 3);
    const drop = scene.add.rectangle(px, y * TILE + 1, 1, 1, this.tint, 0.85).setOrigin(0.5, 0).setDepth(DEPTH.fx);
    this.falling.push({ drop, swell: 0.7, speed: 0, floor: pool?.top ?? ground * TILE, wet: !!pool });
  }

  #fall(d, dt) {
    const { effects, water } = this.scene, { drop } = d;
    if ((d.swell -= dt) > 0) { drop.setScale(1, d.swell < 0.35 ? 2 : 1); return true; }
    d.speed = Math.min(330, d.speed + 560 * dt);
    drop.y += d.speed * dt;
    drop.setScale(1, 2 + Math.round(d.speed / 90));
    if (drop.y + drop.displayHeight < d.floor) return true;
    if (d.wet) water.ripple(drop.x, 0.5); else effects.splat(drop.x, d.floor - 1, this.tint);
    drop.destroy();
    return false;
  }
}
