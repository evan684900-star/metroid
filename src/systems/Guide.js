import { TILE, DEPTH } from '../data/constants.js';
import { place, regional } from '../art/kit.js';
import { save } from '../core/save.js';
import { audio } from '../core/audio.js';
import { input } from '../core/input.js';
import { bus } from '../core/bus.js';

/** Ce qui parle au joueur : inscriptions, conseils, et l'invite « E » devant un objet. */
export class Guide {
  constructor(scene, room) {
    this.scene = scene;
    this.hints = room.hints;
    this.steles = room.inscriptions.map((s) => {
      const x = s.x * TILE, y = s.y * TILE;
      place(scene, regional('stele', room.id), x, y + 1, DEPTH.props);
      scene.decor.ember(x, y - 14, 62);
      return { ...s, px: x, py: y };
    });
    this.things = [];          // objets avec lesquels on peut agir
    this.reading = null;
    this.hint = null;
    this.facing = null;
  }

  /** `thing` : { x, y, reach, label(), act(), when() }. */
  offer(thing) { this.things.push(thing); }

  /** Renvoie vrai si Eon est devant quelque chose. */
  update(player) {
    this.#read(player);
    this.#advise(player);
    const free = !this.scene.busy && player.grounded && !player.movement.busy;
    const near = free ? this.things.filter((t) => t.when() && Math.abs(player.x - t.x) < t.reach && Math.abs(player.y - t.y) < 26).sort((a, b) => Math.abs(player.x - a.x) - Math.abs(player.x - b.x))[0] ?? null : null;
    if (near !== this.facing) { this.facing = near; bus.emit('prompt', near ? near.label() : null); }
    if (near && input.justPressed('interact')) { bus.emit('prompt', null); this.facing = null; near.act(); }
    return !!near;
  }

  #read(player) {
    const near = this.steles.find((s) => Math.abs(player.x - s.px) < 30 && Math.abs(player.y - s.py) < 34) ?? null;
    if (near === this.reading) return;
    this.reading = near;
    if (near) {
      audio.play('whisper');
      if (!save.data.inscriptions.includes(near.id)) save.data.inscriptions.push(near.id);
    }
    bus.emit('inscription', near ? near.text : null);
  }

  #advise(player) {
    const tx = player.x / TILE, ty = player.y / TILE - 0.5;
    const zone = this.hints.find((h) => tx > h.x && tx < h.x + h.w && ty > h.y && ty < h.y + h.h && (!h.until || !save.data.flags[h.until]) && (!h.item || save.data.items.includes(h.item)) && (!h.power || save.data.abilities.includes(h.power)));
    const id = zone && !this.scene.busy ? zone.id : null;
    if (id === this.hint) return;
    this.hint = id;
    bus.emit('hint', id);
  }
}
