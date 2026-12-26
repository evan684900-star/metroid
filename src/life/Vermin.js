import { DEPTH, TILE } from '../data/constants.js';
import { VERMIN } from '../data/details.js';
import { verminKey } from '../art/details.js';
import { hash } from '../art/pixels.js';
import { snap, view } from '../core/viewport.js';

const SEEN = 58, GAP = 26;

/** Scarabées et souris : ils vaquent, et filent se terrer dès qu'Eon approche. */
export class Vermin {
  constructor(scene, room, grid) {
    this.scene = scene;
    this.grid = grid;
    this.list = [];
    const [key, tint] = VERMIN[room.scenery ?? 'ruines'] ?? [];
    if (!key || room.upside || scene.dream) return;
    let last = -GAP;
    for (let y = 4; y < grid.height - 1; y++) for (let x = 4; x < grid.width - 4; x++) {
      if (hash(x, y, 101) > 0.035 || Math.abs(x + y * 7 - last) < GAP || ![-3, -2, -1, 0, 1, 2, 3].every((i) => this.#floor(x + i, y)) || scene.water.at(x * TILE, y * TILE - 3)) continue;
      last = x + y * 7;
      const sprite = scene.add.sprite(x * TILE, y * TILE + 1, verminKey(key), 0).setOrigin(0.5, 1).setDepth(DEPTH.player - 2).setTint(tint).setFlipX(hash(x, y, 102) > 0.5);
      this.list.push({ sprite, y, wait: 1 + hash(x, y, 103) * 3, walk: 0, flee: 0, life: 1 });
    }
  }

  #floor(x, y) { return this.grid.solid(x, y) && this.grid.at(x, y - 1) < 0; }

  update(dt, player) {
    const { scrollX, scrollY } = this.scene.cameras.main;
    this.list = this.list.filter((v) => {
      const { sprite } = v;
      if (sprite.x < scrollX - 20 || sprite.x > scrollX + view.width + 20 || sprite.y < scrollY || sprite.y > scrollY + view.height + 20) return true;
      const gap = sprite.x - player.x;
      if (!v.flee && Math.abs(gap) < SEEN && Math.abs(sprite.y - player.y) < 50 && Math.abs(player.body.velocity.x) > 20) { v.flee = Math.sign(gap) || 1; v.run = 0.5 + Math.random() * 0.7; }
      if (v.flee) {
        v.run -= dt;
        if (v.run > 0) this.#walk(v, v.flee, 88, dt);
        else { v.life -= dt * 5; sprite.setScale(1, Math.max(0.01, v.life)); if (v.life <= 0) { sprite.destroy(); return false; } }
      } else if (v.walk > 0) { v.walk -= dt; this.#walk(v, sprite.flipX ? -1 : 1, 13, dt); } else if ((v.wait -= dt) < 0) {
        v.wait = 0.8 + Math.random() * 3;
        v.walk = 0.4 + Math.random();
        sprite.setFlipX(Math.random() < 0.5).setFrame(0);
      }
      return true;
    });
  }

  /** Un pas, sans quitter son bout de sol : au bord, il se terre ou fait demi-tour. */
  #walk(v, dir, speed, dt) {
    const { sprite } = v;
    v.x = (v.x ?? sprite.x) + dir * speed * dt;
    if (!this.#floor(Math.floor((v.x + dir * 6) / TILE), v.y)) { v.x -= dir * speed * dt; v.run = 0; v.walk = 0; return; }
    sprite.setFlipX(dir < 0).setFrame(Math.floor(v.x / (speed > 40 ? 5 : 3)) & 1);
    sprite.x = snap(v.x);
  }
}
