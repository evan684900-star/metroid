import { bus } from '../core/bus.js';
import { save } from '../core/save.js';
import { settings } from '../core/settings.js';

/** Ce que les armes savent faire et que rien ne montre : dit une fois, quand on a de quoi s'en servir. */
const KNACKS = [
  { id: 'envolee', kills: 8, text: [{ key: 'up' }, ' et ', { key: 'attack' }, ' gardé : il s’envole. Saute, et continue de frapper : vous ne retombez plus'] },
  { id: 'releve', kills: 14, when: (d) => d.belt.length > 1, text: [{ key: 'swap' }, ' en plein enchaînement : la nouvelle arme arrive déjà lancée, et frappe plus fort'] },
  { id: 'varier', kills: 20, text: ['Varie tes coups : l’aiguille autour de ton arme court plus vite. À midi, garde ', { key: 'attack' }] },
];
const AFTER = 1400;           // on laisse le combat finir sa phrase

export class Knacks {
  constructor(scene) {
    this.scene = scene;
    const off = bus.on('struck', ({ died }) => { if (died) scene.time.delayedCall(AFTER, () => this.#tell()); });
    scene.events.once('shutdown', off);
  }

  #tell() {
    const { data } = save, { scene } = this;
    if (scene.busy || scene.dream || scene.arena?.fighting || scene.player.dead || !settings.is('hints', 'on')) return;
    const knack = KNACKS.find((k) => !data.flags[`truc-${k.id}`] && data.kills >= k.kills && (!k.when || k.when(data)));
    if (!knack) return;
    data.flags[`truc-${knack.id}`] = true;
    bus.emit('message', { text: knack.text, seconds: 6.5 });
  }
}
