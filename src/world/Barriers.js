import { Thorns } from '../entities/barriers/Thorns.js';
import { Veil } from '../entities/barriers/Veil.js';
import { Scar } from '../entities/barriers/Scar.js';
import { Portcullis } from '../entities/barriers/Portcullis.js';
import { Cobweb } from '../entities/barriers/Cobweb.js';
import { Grate } from '../entities/barriers/Grate.js';
import { Chopper } from '../entities/barriers/Chopper.js';
import { HourDoor } from '../entities/barriers/HourDoor.js';
import { HollowWall } from '../entities/barriers/HollowWall.js';
import { BellDoor } from '../entities/barriers/BellDoor.js';
import { MemoryWall } from '../entities/barriers/MemoryWall.js';
import { Slab } from '../entities/barriers/Slab.js';
import { Hatch } from '../entities/barriers/Hatch.js';
import { BARRED, POWER_OF } from '../data/barred.js';
import { bus } from '../core/bus.js';
import { save } from '../core/save.js';

const KINDS = { ronces: Thorns, voile: Veil, cicatrice: Scar, herse: Portcullis, mur: MemoryWall, toile: Cobweb, grille: Grate, hachoir: Chopper, heure: HourDoor, sonnette: BellDoor, creux: HollowWall, scelle: HollowWall, trappe: Hatch, dalle: Slab };
const PUSH = 0.35;            // secondes à pousser un obstacle avant qu'il s'explique

/** Tous les obstacles d'une salle, et ce qui les fait céder. */
export class Barriers {
  constructor(scene, list = []) {
    this.scene = scene;
    this.list = list.map((data) => new KINDS[data.type](scene, data));
    this.zones = this.list.map((b) => Object.assign(b.zone, { barrier: b }));
  }

  collideWith(sprite) {
    if (!this.zones.length) return;
    this.scene.physics.add.collider(sprite, this.zones, null, (a, b) => { const zone = a.barrier ? a : b, body = a.barrier ? b : a; return zone.barrier.blocks(body); });
  }

  strike(area, kind, struck) {
    let any = false;
    for (const b of this.list) {
      if (struck.has(b) || !Phaser.Geom.Intersects.RectangleToRectangle(area, b.area)) continue;
      struck.add(b);
      if (b.struck(kind, this.scene.effects)) any = true;
    }
    return any;
  }

  /** L'Onde spectrale passe ici : un cristal répond-il ? */
  sing(x, y) { for (const b of this.list) b.sing?.(x, y, this.scene.effects); }

  /** L'onde s'arrête sur ce qui est solide pour elle. */
  stops(x, y) { return this.list.some((b) => !(b instanceof Veil) && b.area.contains(x, y) && b.blocks(this.scene.player)); }

  inVeil(player) { return this.list.some((b) => b instanceof Veil && b.holds(player)); }

  /** Les herses à minuterie attendent que le temps reprenne ; le reste vit sa vie. */
  update(dt, time, world = dt) {
    for (const b of this.list) b.update(b instanceof Portcullis ? world : dt, time, this.scene.player, this.scene.effects);
    this.#explain(dt);
  }

  /** Eon pousse un passage qu'il ne sait pas encore ouvrir : on lui dit ce qui manque, une fois. */
  #explain(dt) {
    const { player, busy } = this.scene, { body } = player, push = body.blocked.right || body.touching.right ? 1 : body.blocked.left || body.touching.left ? -1 : 0;
    const under = !busy && player.grounded && this.list.find((b) => b instanceof Slab && !b.told && !b.opened && Math.abs(b.top - body.bottom) < 3 && player.x > b.left && player.x < b.left + b.width);
    const wall = under || (push && !busy && !player.dead ? this.list.find((b) => !b.told && !b.opened && b.bottom > body.top + 4 && b.top < body.bottom - 4 && Math.abs(push > 0 ? body.right - b.left : body.left - (b.left + b.width)) < 4) : null);
    if (!wall) { this.pushed = 0; return; }
    if ((this.pushed = (this.pushed ?? 0) + dt) < PUSH) return;
    wall.told = true;
    const power = wall.data.by ?? POWER_OF[wall.data.type], { weapons, abilities } = save.data;
    if (BARRED[power] && !(power === 'weapon' ? weapons.length : abilities.includes(power) || (power === 'glas' && weapons.includes('rivelaine')))) bus.emit('message', { text: [`${BARRED[power]} Pas encore : la carte `, { key: 'map' }, ' montre où aller d’abord.'], seconds: 6 });
  }
}
