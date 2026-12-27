import { DEPTH } from '../data/constants.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { save } from '../core/save.js';
import { edgeOf, perk } from './Perks.js';

export const HOURS = 12;
const REACH = 210;
const power = (weapon) => 60 + weapon.damage * 4;    // le même coup de tonnerre pour toutes, ou presque
const AGAIN = 0.34;           // répéter le même coup ne fait presque plus avancer l'aiguille
const LOST = 3;               // heures perdues à chaque blessure

/** Chaque arme sonne la treizième heure à sa façon : [le sort, sa teinte, sa taille]. */
const KNELL = {
  epee: ['lames', 'or', 1.5], spectrale: ['sceau', 'echo', 2], lance: ['foudre', 'faille', 1.6], faux: ['sang', 'sang', 1.7], ciseaux: ['lames', 'sang', 1.5], marteau: ['colonne', 'or', 1.7], plume: ['tentacules', 'faille', 1.5],
  ombrelle: ['cercles', 'faille', 1.8], arc: ['plumes', 'echo', 1.8], rivelaine: ['deflagration', 'or', 1.6], encensoir: ['flambeau', 'or', 1.7], cadran: ['eclipse', 'or', 1.6], archet: ['tornade', 'sang', 1.5],
};

/**
 * Le Treizième Coup. Les coups d'Eon font avancer une aiguille, autour de son arme : varier les
 * gestes et parer la font courir, se faire toucher la recule. À midi, le prochain coup chargé
 * est le treizième : celui qui n'existe pas, et que tout le monde entend.
 */
export class Thirteenth {
  constructor(scene, { player, effects, combat }) {
    Object.assign(this, { scene, player, effects, combat });
    this.hour = 0;
    this.recent = [];
    this.dials = [];
    player.on('slash', (move, weapon, id) => { if (this.full && (move === weapon.heavy || move === weapon.launch)) this.#strike(weapon, id); });
    const off = [bus.on('parried', () => this.add(2)), bus.on('sent-back', () => this.add(1)), bus.on('hurt', () => this.add(-LOST))];
    scene.events.once('shutdown', () => { for (const stop of off) stop(); });
    this.#tell();
  }

  get full() { return this.hour >= HOURS; }

  /** Un coup a porté : `move`, ou le pouvoir qui l'a donné. */
  hit(move) {
    if (this.striking || !move) return;
    const fresh = !this.recent.includes(move);
    this.recent = [move, ...this.recent.filter((m) => m !== move)].slice(0, 2);
    this.add(fresh ? 1 : AGAIN);
  }

  add(n) {
    const was = this.hour, full = this.full;
    if (n > 0) n *= 1 + perk('hours');
    this.hour = Math.max(0, Math.min(HOURS, was + n));
    if (Math.floor(was) === Math.floor(this.hour) && was !== 0) return;
    this.#tell();
    if (!this.full || full) return;
    const { player, effects } = this;
    audio.play('midi');
    effects.ring(player.x, player.y - 22, 'glow-warm', 2.4);
    const { flags } = save.data;
    if ((flags.treizeCoups ?? 0) < 2) bus.emit('message', { text: ['Midi. ', { key: 'attack' }, ' maintenu : le prochain coup chargé sera le treizième'], seconds: 4.6 });
  }

  #tell() { bus.emit('hour', { hour: Math.floor(this.hour + 1e-6), full: this.full }); }

  #strike(weapon, id) {
    const { player, effects, combat, scene } = this, x = player.x + player.facing * 26, y = player.y - 24, [name, tint, scale] = KNELL[id];
    this.hour = 0;
    this.recent = [];
    this.#tell();
    save.data.flags.treizeCoups = (save.data.flags.treizeCoups ?? 0) + 1;
    player.shield(0.7, 'parade');
    this.#dial(player.x, player.y - 30);
    effects.spell(name, x, y, tint, { scale, power: 1.6 });
    effects.spell('sceau', x, y, 'or', { scale: 2.4, back: true, power: 0 });
    effects.ring(x, y, 'glow-warm', 7);
    effects.hold(0.2);
    effects.slow(0.5, 0.25);
    effects.shake(7.5, 0.5);
    audio.duck(1.2, 0.2);
    audio.play('treizieme');
    this.striking = true;
    const area = new Phaser.Geom.Circle(player.x, y, REACH * (1 + perk('reach') / 2));
    for (const foe of [...combat.foes]) {
      if (foe.dead || foe.buried || !Phaser.Geom.Intersects.CircleToRectangle(area, new Phaser.Geom.Rectangle(foe.body.x, foe.body.y, foe.body.width, foe.body.height))) continue;
      combat.riposte(foe, { damage: power(weapon) * edgeOf(id), critPower: 1.5, push: 260, stagger: 9, kind: 'treizieme', breaks: true, heavy: true });
    }
    for (const shot of combat.shots) if (shot.owner !== 'eon') { shot.burst(effects); shot.life = 0; shot.spent = true; }
    combat.shots = combat.shots.filter((s) => !s.spent);
    for (const dx of [-90, -30, 30, 90]) scene.barriers.sing(player.x + dx, player.y - 14);
    this.striking = false;
    bus.emit('thirteenth', { id });
  }

  /** Le cadran de lumière derrière lui, dont l'aiguille dépasse midi. */
  #dial(x, y) {
    const { scene } = this, face = scene.add.image(x, y, 'cadran-lumiere').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.player - 1), hand = scene.add.image(x, y, 'aiguille-lumiere').setOrigin(0.5, 0.94).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.player - 1);
    this.dials.push({ face, hand, life: 1.1 });
  }

  update(dt) {
    this.dials = this.dials.filter((d) => {
      d.life -= dt;
      const t = 1 - d.life / 1.1, k = Math.min(1, t * 4);
      d.face.setScale(0.6 + k * 0.4 + t * 0.12).setAlpha(Math.min(1, d.life * 2.4));
      d.hand.setScale(0.6 + k * 0.4 + t * 0.12).setAlpha(Math.min(1, d.life * 2.4)).setAngle(-60 + Math.min(1, t * 3) ** 2 * 88);
      if (d.life > 0) return true;
      d.face.destroy(); d.hand.destroy();
      return false;
    });
  }
}
