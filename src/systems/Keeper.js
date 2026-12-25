import { save } from '../core/save.js';

const EVERY = 0.4;        // secondes entre deux relevés
const WRITE = 20;         // secondes entre deux écritures sur le disque

/**
 * Retient où Eon se tient, pour reprendre la partie au même endroit. Seulement sur un
 * sol ferme et au calme : on ne reprend ni en l'air, ni dans un mur, ni face à un boss.
 */
export class Keeper {
  constructor(scene) { this.scene = scene; this.wait = 1; this.since = 0; }

  update(dt) {
    this.since += dt;
    if ((this.wait -= dt) > 0) return;
    this.wait = EVERY;
    if (this.#calm()) this.#note();
    if (this.since > WRITE) this.write();
  }

  #calm() {
    const { busy, player, hazards, arena, barriers } = this.scene;
    if (busy || this.scene.dream || this.scene.room.upside || this.scene.room.past || player.dead || hazards.safe.time < 0.12 || ['intro', 'fight'].includes(arena?.state)) return false;
    return !barriers.list.some((b) => b.holds(player));
  }

  #note() {
    const { x, y, facing, vitals } = this.scene.player;
    save.data.spot = { x: Math.round(x), y: Math.round(y), hp: Math.max(1, Math.round(vitals.hp)), echo: Math.floor(vitals.echo), facing };
  }

  /** Vrai si l'on reprendrait là où Eon se tient en ce moment. */
  get here() { const { spot } = save.data, { player } = this.scene; return !!spot && Math.hypot(spot.x - player.x, spot.y - player.y) < 40; }

  write() { this.since = 0; save.commit(); }
}
