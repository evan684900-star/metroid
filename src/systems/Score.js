import { audio } from '../core/audio.js';

/** Choisit la musique : celle de la salle, le combat quand un adversaire de taille s'éveille, ou celle d'un boss. */
export class Score {
  /** `staged` : le combat continue de l'autre côté, sa musique aussi. */
  constructor(scene, track, staged = null) {
    this.scene = scene;
    this.track = track;
    this.fighting = false;
    this.calm = 0;
    this.staged = staged;
    audio.music(staged ?? track, { fade: 3 });
  }

  /** Un boss impose son thème ; `null` rend la salle à elle-même. */
  stage(track, fade = 0.6) {
    this.staged = track;
    this.fighting = false;
    audio.music(track ?? this.track, { fade: track ? fade : 3.5 });
  }

  update(dt) {
    if (this.staged) return;
    const { combat, player, busy } = this.scene;
    const threats = busy || player.dead ? [] : combat.foes.filter((f) => f.stats.elite && !f.stats.boss && !f.dead && f.noticed && (!f.champion || f.champion.awake) && Math.abs(f.x - player.x) < 420 && Math.abs(f.y - player.y) < 150);
    // Un champion a sa musique à lui. Elle reste jusqu'à la fin du combat.
    const track = threats.some((f) => f.champion?.awake) || this.fighting === 'champion' ? 'champion' : 'combat';
    this.calm = threats.length ? 0 : this.calm + dt;
    if (threats.length && this.fighting !== track) { this.fighting = track; audio.music(track, { fade: 0.5 }); }
    if (this.fighting && this.calm > 2.4) { this.fighting = false; audio.music(this.track, { fade: 3.5 }); }
  }
}
