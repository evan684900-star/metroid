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

const KINDS = { ronces: Thorns, voile: Veil, cicatrice: Scar, herse: Portcullis, mur: MemoryWall, toile: Cobweb, grille: Grate, hachoir: Chopper, heure: HourDoor, sonnette: BellDoor, creux: HollowWall, scelle: HollowWall };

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
  update(dt, time, world = dt) { for (const b of this.list) b.update(b instanceof Portcullis ? world : dt, time, this.scene.player, this.scene.effects); }
}
