import { TILE } from '../data/constants.js';
import { ROOMS } from '../data/rooms/index.js';
import { RoomGrid, fence } from './RoomGrid.js';
import { mirror } from './mirror.js';
import { turn } from '../cinema/turn.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { save } from '../core/save.js';

const HALF = 5, TALL = 22, REST = 0.35;
/** Ce qu'on a laissé derrière soi, tant qu'on ne fait que basculer : les ennemis abattus le restent, les autres nous attendent où ils étaient, avec leurs blessures. */
const left = new Map();
const keyOf = (room) => `${room.id}${room.upside ? '*' : ''}`;

/**
 * Le jumeau d'une salle : la même au temps d'autrefois, ou la même la tête en bas. Basculer
 * garde l'endroit et l'élan. C'est une autre salle qui prend la place de celle-ci, en un clin d'œil.
 */
export class Twin {
  constructor(scene, room, flipped) {
    Object.assign(this, { scene, room, wait: REST });
    if (!flipped) left.clear();
    const { gone, kept } = left.get(keyOf(room)) ?? {};
    this.gone = new Set(gone);
    this.kept = new Map(kept);
    this.roll = [];              // ceux qui se sont levés en arrivant
    this.kind = room.twin ? 'temps' : 'envers';
  }

  /** On arrive : rien ne presse, et l'on vient de voir l'autre côté. */
  settled(kind) {
    const { player, effects } = this.scene;
    this.wait = REST;
    if (kind === 'temps') effects.spell('cercles', player.x, player.y - 20, 'or', { scale: 1.6, back: true, alpha: 0.7 });
    else effects.spell('aurore', player.x, player.y - 20, 'faille', { scale: 1.3, back: true });
    bus.emit('turned', kind);
  }

  /** Un mort s'efface vite de la mêlée : c'est à l'appel qu'on voit qui manque. */
  #remember(foes) {
    const alive = new Map(foes.filter((f) => !f.dead && f.index >= 0).map((f) => [f.index, f])), kept = new Map();
    for (const i of this.roll) if (!alive.has(i)) this.gone.add(i);
    for (const [i, f] of alive) kept.set(i, { hp: f.hp, facing: f.facing, noticed: f.noticed, at: !f.buried && (f.floats || f.body.blocked.down) ? [f.x, f.y] : null });
    left.set(keyOf(this.room), { gone: this.gone, kept });
  }

  /** Remet un ennemi comme on l'avait laissé. */
  greet(foe) {
    this.roll.push(foe.index);
    const was = this.kept.get(foe.index);
    if (!was) return;
    foe.hp = Math.min(foe.hp, was.hp);
    foe.noticed = was.noticed;
    if (was.at) foe.body.reset(...was.at);
    foe.face(was.facing);
  }

  /** Eon s'est reposé : tout le monde se relève, des deux côtés. */
  forget() { left.clear(); this.gone.clear(); this.kept.clear(); }

  get power() { return this.kind === 'temps' ? 'autrefois' : 'envers'; }
  /** Peut-on basculer ici, en général ? */
  get open() {
    const { scene, room } = this;
    if (scene.dream || !scene.player.can(this.power)) return false;
    if (scene.arena?.state === 'intro' || (scene.arena?.fighting && !scene.arena.boss?.turns)) return false;
    return this.kind === 'temps' ? !room.stuck : !room.upright;
  }

  get other() { const { room } = this; return room.twin ? ROOMS[room.twin] : room.upside ? ROOMS[room.id] : mirror(room); }
  get #grid() { return (this.grid ??= fence(new RoomGrid(this.other), this.other)); }

  /** Les pieds d'Eon, de l'autre côté. */
  #image({ x, y }) { return this.kind === 'temps' ? { x, y } : { x, y: this.room.height * TILE - y + TALL }; }

  /** Ce qui barre encore la route, de l'autre côté. Un voile aussi : on ne s'y réveille pas. */
  get #shut() { return (this.shut ??= (this.other.barriers ?? []).filter((b) => !save.data.flags[b.id]).map((b) => new Phaser.Geom.Rectangle(b.x * TILE, (b.y - b.h) * TILE, b.w * TILE, b.h * TILE))); }

  #free(x, y) {
    const grid = this.#grid;
    if (this.#shut.some((r) => x + HALF > r.x && x - HALF < r.right && y > r.y && y - TALL < r.bottom)) return false;
    for (const px of [x - HALF, x + HALF - 0.01]) for (const py of [y - TALL, y - TALL / 2, y - 0.01]) if (grid.solid(Math.floor(px / TILE), Math.floor(py / TILE))) return false;
    return true;
  }

  /** L'endroit libre le plus proche, ou null : de l'autre côté, il y a peut-être un mur. */
  #spot(player) {
    const { x, y } = this.#image(player);
    for (const [dx, dy] of [[0, 0], [0, -4], [0, 4], [0, -8], [0, 8], [0, -14], [0, 14], [6, 0], [-6, 0], [10, -6], [-10, -6], [12, 6], [-12, 6]]) if (this.#free(x + dx, y + dy)) return { x: x + dx, y: y + dy };
    return null;
  }

  /** Demandée pendant le petit repos de l'arrivée, la bascule n'est pas perdue : elle part dès qu'elle peut. */
  update(dt) {
    this.wait -= dt;
    if (this.asked && this.wait <= 0) { this.asked = false; this.cross(); }
  }

  /** Bascule, si c'est possible. */
  async cross() {
    const { scene, kind } = this, { player, combat } = scene, { body } = player;
    if (!this.open || scene.busy || this.leaving) return false;
    if (this.wait > 0) { this.asked = true; return false; }
    const spot = this.#spot(player);
    if (!spot) { this.wait = 0.4; audio.play('vide'); scene.effects.ring(player.x, player.y - 20, 'glow-cold', 1); bus.emit('message', { text: kind === 'temps' ? 'De l’autre côté, il y a un mur.' : 'Là-haut, c’est de la pierre.', seconds: 1.6 }); return false; }
    this.leaving = true;
    this.#remember(combat.foes);
    const { velocity } = body, flipped = {
      room: this.other.id, upside: !!this.other.upside, kind, ...spot, vx: velocity.x, vy: kind === 'temps' ? velocity.y : -velocity.y, facing: player.facing,
      soar: player.movement.soar, safe: player.safe, fight: scene.arena?.carry?.() ?? null, flame: scene.hearths.flame,
    };
    const vitals = { hp: player.vitals.hp, echo: player.vitals.echo };
    scene.busy = true;
    player.arsenal.cancel();
    scene.physics.world.pause();
    audio.play(kind === 'temps' ? 'autrefois' : 'envers');
    if (!save.data.flags[`bascule-${kind}`]) save.data.flags[`bascule-${kind}`] = true;
    await turn(kind, true);
    scene.scene.restart({ flipped, vitals });
    return true;
  }
}

/** Un point d'une salle, tel qu'il se dit dans la salle d'origine : celle qu'on sauvegarde et que la carte connaît. */
export const homeward = (room, x, y) => ({ room: room.past ?? room.id, x, y: room.upside ? room.height * TILE - y + TALL : y });

/** Le premier sol ferme sous un point, ou le plus proche à côté : l'endroit où l'on revient si l'on tombe mal. */
export function footingNear(grid, room, x, y) {
  const wet = (tx, ty) => (room.water ?? []).some((w) => w.deep && tx >= w.x && tx < w.x + w.w && ty >= w.y - 1 && ty <= w.y + w.h) || (room.thorns ?? []).some(([a, b, w]) => tx >= a - 1 && tx <= a + w && Math.abs(ty - b) < 2);
  const cx = Math.floor(x / TILE), cy = Math.floor((y - 4) / TILE);
  for (let d = 0; d < 40; d++) for (const s of d ? [-d, d] : [0]) for (let ty = Math.max(2, cy); ty < Math.min(grid.height, cy + 40); ty++) {
    const tx = cx + s;
    if (tx < 1 || tx >= grid.width - 1 || grid.solid(tx, ty - 1)) break;
    if (!grid.solid(tx, ty)) continue;
    if ([-1, 1].every((i) => grid.solid(tx + i, ty)) && !grid.solid(tx, ty - 2) && !wet(tx, ty)) return { x: (tx + 0.5) * TILE, y: ty * TILE };
    break;
  }
  return { x, y };
}
