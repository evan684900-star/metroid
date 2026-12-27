import { DEPTH, TILE } from '../data/constants.js';
import { completion } from '../data/completion.js';
import { culprit } from '../data/blame.js';
import { records } from '../core/records.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { bus } from '../core/bus.js';
import { formatTime } from '../ui/dom.js';
import { Mix } from './Mix.js';

const MOST = 40;               // tombes qu'on garde ; les plus vieilles s'effacent
const APART = 30;              // deux tombes ne se marchent pas dessus

export const nameOf = (grave) => grave.name || 'Eon';
/** « Léa, 2 h 13. Un Rampant. » */
export const epitaph = (grave) => `${nameOf(grave)} s’est arrêté ici, après ${formatTime(grave.time)}. ${culprit(grave.by)}.`;

/** Le cimetière des parties à une seule vie. Il survit à tout, et on croise ses tombes en jouant. */
export const Graves = {
  /** Les plus récentes d'abord. */
  get all() { return Object.values(records.data.graves).filter((g) => g && Number.isFinite(g.at)).sort((a, b) => b.at - a.at); },

  /** Creuse celle de la partie en cours. Rien n'est effacé ici. */
  dig({ room, x, y, by }) {
    const { data } = save, { graves } = records.data, at = Date.now();
    const grave = { at, name: data.name, room, x: Math.round(x), y: Math.round(y), by, time: Math.round(data.playTime), kills: data.kills, bosses: data.bosses.length, percent: completion(data), items: Mix.count(data), trials: structuredClone(data.trials), mix: data.mix?.seed ?? null };
    graves[at] = grave;
    for (const old of this.all.slice(MOST)) delete graves[old.at];
    records.write();
    return grave;
  },

  /** Plante dans la salle celles qui y sont. */
  plant(scene, room, guide) {
    if (scene.dream || scene.flipped) return;
    const taken = [];
    for (const g of this.all) {
      if (g.room !== room.id || taken.length > 5 || taken.some((t) => Math.abs(t.x - g.x) < APART && Math.abs(t.y - g.y) < 30)) continue;
      taken.push(g);
      const { grid } = scene.terrain, tx = Math.floor(g.x / TILE);
      let ty = Math.floor((g.y - 4) / TILE);
      while (ty < room.height && grid.at(tx, ty) < 0) ty++;
      if (ty >= room.height) continue;
      const y = ty * TILE, stone = scene.add.image(g.x, y + 2, 'tombe').setOrigin(0.5, 1).setDepth(DEPTH.props);
      scene.decor.ember(g.x, y - 12, 46);
      guide.offer({ x: g.x, y, reach: 22, when: () => true, label: () => 'Lire la tombe', act: () => { audio.play('whisper'); bus.emit('message', { text: epitaph(g), seconds: 4.5 }); scene.effects.release(stone.x, y - 18, [0x7fe3d8, 0xe8f4ff], 10, 16); } });
    }
  },
};
