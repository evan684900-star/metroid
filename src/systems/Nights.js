import { save } from '../core/save.js';
import { records } from '../core/records.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { settings } from '../core/settings.js';
import { NIGHTS, LEAST, roster } from '../data/nights.js';
import { BOSSES } from '../data/bosses.js';
import { nightfall, dawn } from '../cinema/nights.js';
import { Purse } from './Purse.js';

const enter = (scene, night, vitals) => scene.scene.restart({ dream: { ...night.list[night.at], night }, vitals, arriving: { by: 'rêve', face: 1 } });

/**
 * Une nuit : les gardiens vaincus, à la file. Elle voyage de salle en salle dans
 * `scene.dream.night` ; la partie, elle, ne bouge pas : Eon s'est seulement endormi.
 */
export const Nights = {
  /** Pourquoi cette nuit ne s'ouvre pas encore, ou `null`. */
  locked(kind) {
    const { needs } = NIGHTS[kind], left = LEAST - roster(save.data).length;
    if (left > 0) return `Encore ${left} ${left > 1 ? 'gardiens' : 'gardien'} à vaincre avant de savoir en rêver.`;
    if (needs && !records.data.nights[needs]) return `Finis d’abord ${NIGHTS[needs].name}.`;
    return null;
  },

  /** Eon ferme les yeux. Refusé en plein danger. */
  async begin(scene, kind) {
    const { player, story, arena } = scene;
    if (this.locked(kind) || scene.busy || scene.dream || player.dead) return;
    if (scene.flipped || !player.grounded || ['intro', 'fight'].includes(arena?.state) || scene.combat.foes.some((f) => f.noticed && !f.dead)) { bus.emit('message', { text: 'Pas ici, pas maintenant. On ne s’endort pas au milieu des ennuis.', seconds: 2.8 }); audio.play('vide'); return; }
    scene.keeper.write();
    const night = { kind, list: roster(save.data), at: 0, time: 0, hits: 0, splits: [] };
    await story.film(nightfall, night, BOSSES[night.list[0].id].name);
    enter(scene, night, { hp: player.vitals.maxHp, echo: player.vitals.maxEcho });
  },

  /** Le combat est fini, dans un sens ou dans l'autre. */
  async turn(scene, won) {
    const { player, story, dream: { night } } = scene, { vitals } = player, { rest, purse } = NIGHTS[night.kind];
    if (won) night.at++;
    if (won && night.at < night.list.length) {
      vitals.heal(Math.round(vitals.maxHp * rest));
      await story.film(nightfall, night, BOSSES[night.list[night.at].id].name);
      enter(scene, night, { hp: vitals.hp, echo: vitals.echo });
      return;
    }
    const { nights } = records.data, before = nights[night.kind], first = won && !before;
    const best = won && (!before || night.list.length > before.count || (night.list.length === before.count && night.time < before.time));
    if (best) nights[night.kind] = { time: Math.round(night.time * 100) / 100, count: night.list.length, hits: night.hits, difficulty: settings.get('difficulty') };
    if (first) Purse.add(purse * night.list.length);
    bus.emit('night', { ...night, won });
    save.commit();
    await story.film(dawn, won);
    bus.emit('night-end', { ...night, won, best, before, purse: first ? purse * night.list.length : 0 });
  },

  /** Retour au point exact où Eon s'était endormi. `kind` : il referme aussitôt les yeux. */
  wake: (scene, kind = null) => scene.scene.restart({ resumed: true, drowsy: kind }),
};
