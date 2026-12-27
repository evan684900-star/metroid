import { PLAYER } from '../../data/player.js';
import { DEPTH } from '../../data/constants.js';
import { input } from '../../core/input.js';
import { audio } from '../../core/audio.js';
import { save } from '../../core/save.js';
import { settings } from '../../core/settings.js';
import { bus } from '../../core/bus.js';
import { perk } from '../../systems/Perks.js';
import { Trials } from '../../systems/Trials.js';

const { focus: FOCUS } = PLAYER;
const BEADS = 22, AROUND = 27;       // les perles de lumière qui se ferment autour d'Eon, et leur distance
const REMIND = 24;                   // secondes entre deux rappels, tant qu'il ne s'est jamais soigné

/** Il faut avoir frappé pour avoir de quoi se soigner. */
export const knowsMending = () => !Trials.has('soif') && (!!save.data.weapon || Trials.fists || save.data.abilities.includes('onde'));
/** Blessé, et assez d'Echo pour y remédier. */
export const canMend = ({ hp, maxHp, echo }) => knowsMending() && hp > 0 && hp < maxHp && echo >= FOCUS.cost;

/**
 * Se recueillir : garder « Agir » appuyé change l'Echo en vie, même au milieu d'un combat.
 * Eon s'arrête de lui-même. Un saut, une esquive, une parade ou un coup l'interrompt aussitôt ;
 * l'Echo n'est dépensé qu'à la fin, alors s'y reprendre à deux fois ne coûte que du temps.
 */
export class Mending {
  constructor(scene, player, combat) {
    Object.assign(this, { scene, player, combat });
    this.clock = 0;
    this.quiet = 3;                  // secondes avant de pouvoir rappeler que ça existe
    this.beads = scene.add.graphics().setDepth(DEPTH.propsFront + 1);
  }

  get time() { return FOCUS.time / (1 + perk('focus')); }
  get amount() { return Math.round(Math.max(FOCUS.heal, this.player.vitals.maxHp * FOCUS.share) + perk('balm')); }

  /** `allowed` : Eon a les mains libres, et rien devant lui n'attend « Agir ». */
  step(dt, allowed) {
    const { player } = this, { vitals } = player;
    this.#remind(dt);
    if (!(allowed && input.isDown('interact') && player.grounded && !player.arsenal.active && !input.justPressed('attack') && canMend(vitals))) { this.stop(); return; }
    if (!this.clock) this.#start();
    this.clock += dt;
    this.#gather(dt);
    if (this.clock < this.time) return;
    vitals.spend(FOCUS.cost);
    this.#mend();
    this.stop();                    // la suivante recommence si la touche est toujours tenue
  }

  #start() {
    this.player.mending = true;
    this.player.pose = 'focus';
    audio.play('charge', { rate: 0.7 });
    bus.emit('cast', { id: 'soin', on: true, seconds: this.time });
  }

  /** Lâché, bousculé, ou un film commence. */
  stop() {
    if (!this.clock) return;
    this.clock = 0;
    this.player.mending = false;
    if (this.player.pose === 'focus') this.player.pose = null;
    this.beads.clear();
    bus.emit('cast', { id: 'soin', on: false });
  }

  /** Les perles s'allument une à une : quand le cercle est fermé, c'est gagné. */
  #gather(dt) {
    const { beads, player, scene } = this, done = this.clock / this.time * BEADS, x = Math.round(player.x), y = Math.round(player.y) - 20;
    beads.clear();
    for (let i = 0; i < BEADS; i++) {
      const a = i / BEADS * Math.PI * 2 - Math.PI / 2, on = i < done, tip = on && i > done - 1, size = tip ? 4 : on ? 3 : 1;
      beads.fillStyle(tip ? 0xfff0d8 : on ? 0xff8a5c : 0x7fe3d8, on ? 1 : 0.6).fillRect(Math.round(x + Math.cos(a) * AROUND) - (size >> 1), Math.round(y + Math.sin(a) * AROUND) - (size >> 1), size, size);
    }
    if (Math.random() < dt * 34) { const a = Math.random() * 6.28; scene.effects.wisps.emitParticleAt(player.x + Math.cos(a) * 24, player.y - 18 + Math.sin(a) * 22, 1); }
  }

  #mend() {
    const { player, scene, combat } = this;
    combat.mend(this.amount);
    scene.effects.ring(player.x, player.y - 18);
    scene.effects.spell('etincelles', player.x, player.y - 22, 'seve', { scale: 0.9 });
    audio.play('repos', { near: 0.7 });
    save.data.flags.soin = true;
    bus.emit('mended');
  }

  /** Tant qu'il ne l'a jamais fait, on le dit quand ça servirait, et pas avant. */
  #remind(dt) {
    if ((this.quiet -= dt) > 0 || save.data.flags.soin || this.scene.lessons?.lesson || settings.is('hints', 'off')) return;
    const { vitals } = this.player;
    if (vitals.hp > vitals.maxHp * 0.6 || !canMend(vitals)) return;
    this.quiet = REMIND;
    bus.emit('message', { text: ['Garde ', { key: 'heal' }, ' appuyé pour te soigner : l’Echo redevient de la vie'], seconds: 5.5 });
  }
}
