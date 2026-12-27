import { PLAYER as P } from '../../data/player.js';
import { save } from '../../core/save.js';
import { bus } from '../../core/bus.js';
import { perk } from '../../systems/Perks.js';
import { Trials } from '../../systems/Trials.js';

/** Vie et énergie Echo d'Eon. L'interface est prévenue à chaque changement. */
export class Vitals {
  constructor() { this.fill(); }

  get maxHp() { return P.health + P.healthStep * save.data.vessels.vie + perk('life'); }
  get maxEcho() { return P.echo + P.echoStep * save.data.vessels.echo; }

  /** Tout est rendu. La Soif ne laisse ce soin qu'aux lanternes (`flame`). */
  fill({ flame = false } = {}) {
    if (flame || this.hp === undefined || !Trials.has('soif')) this.hp = this.maxHp;
    this.echo = Math.max(this.echo ?? 0, 60);
    this.tell();
  }

  /** Un talisman de vie vient d'être cousu, ou décousu. */
  fit() { this.hp = Math.min(this.hp, this.maxHp); this.tell(); }

  tell() { bus.emit('vitals', { hp: this.hp, maxHp: this.maxHp, echo: this.echo, maxEcho: this.maxEcho }); }

  damage(amount) { this.hp = Math.max(0, this.hp - Math.round(amount)); this.tell(); return this.hp; }
  heal(amount) { if (Trials.has('soif')) return; this.hp = Math.min(this.maxHp, this.hp + amount); this.tell(); }
  gain(amount) { this.echo = Math.min(this.maxEcho, this.echo + amount); this.tell(); }

  /** Dépense de l'Echo ; renvoie faux s'il en manque. */
  spend(amount) {
    if (this.echo < amount) return false;
    this.echo -= amount;
    this.tell();
    return true;
  }

  step(dt) {
    const hum = perk('hum'), cap = hum ? this.maxEcho : P.echoTrickleCap;      // le Point de chœur chante tout le temps
    if (this.echo >= cap) return;
    const before = Math.floor(this.echo);
    this.echo = Math.min(cap, this.echo + (P.echoTrickle + hum) * dt);
    if (Math.floor(this.echo) !== before) this.tell();
  }
}
