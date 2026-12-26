import { DEPTH, TILE } from '../data/constants.js';
import { SHADE } from '../art/details.js';
import { snap, view } from '../core/viewport.js';

const DROP = 7;                    // au-delà de tant de tuiles, on ne projette plus rien

/** Une ombre sous chaque vivant : elle le pose par terre, et dit où l'on retombera. */
export class Shades {
  constructor(scene) { this.scene = scene; this.pool = []; }

  update() {
    const { scene } = this, { player, combat, story } = scene, { scrollX } = scene.cameras.main;
    let n = 0;
    const cast = (who) => {
      const { body } = who;
      if ((who !== player && who.visible === false) || who.dead || who.active === false || who.buried || who.x < scrollX - 40 || who.x > scrollX + view.width + 40) return;
      const feet = body ? body.bottom : who.y, floor = this.#floor(who, feet);
      if (floor === null) return;
      const far = Math.max(0, floor - feet) / (DROP * TILE), image = this.pool[n] ??= scene.add.image(0, 0, 'ombre-au-sol').setDepth(DEPTH.propsFront + 0.5);
      n++;
      const wide = Math.max(26, (body?.width ?? 14) * 1.7) * (1 - far * 0.55);
      image.setVisible(true).setPosition(snap(who.x), snap(floor + 2)).setScale(wide / SHADE.width, wide > 60 ? 1.3 : 0.85).setAlpha(0.62 * (1 - far) * (who === player ? 1 : who.alpha ?? 1));
    };
    if (player.shown) cast(player);
    for (const foe of combat.foes) cast(foe);
    for (const one of story.people) cast(one);
    for (let i = n; i < this.pool.length; i++) this.pool[i].setVisible(false);
  }

  /** Le premier sol sous ces pieds, ou rien si c'est de l'eau ou trop loin. */
  #floor({ x, body }, feet) {
    const { terrain: { grid }, water } = this.scene, tx = Math.floor(x / TILE);
    if (body?.blocked.down || body?.touching.down) return water.at(x, feet - 2) ? null : feet;
    const from = Math.floor((feet + 3) / TILE);
    for (let ty = from; ty <= from + DROP; ty++) if (grid.at(tx, ty) >= 0) return ty === from && grid.at(tx, ty - 1) >= 0 || water.at(x, ty * TILE - 3) ? null : ty * TILE;
    return null;
  }
}
