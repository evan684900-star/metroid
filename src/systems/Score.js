import { audio } from '../core/audio.js';

/** Choisit la musique : celle de la salle, ou le combat quand un chevalier s'éveille. */
export class Score {
  constructor(scene, track) {
    this.scene = scene;
    this.track = track;
    this.fighting = false;
    this.calm = 0;
    audio.music(track, { fade: 3 });
  }

  update(dt) {
    const { combat, player, busy } = this.scene;
    const threat = !busy && !player.dead && combat.foes.some((f) => f.stats.elite && !f.dead && f.noticed && Math.abs(f.x - player.x) < 420 && Math.abs(f.y - player.y) < 150);
    this.calm = threat ? 0 : this.calm + dt;
    if (threat && !this.fighting) { this.fighting = true; audio.music('combat', { fade: 0.5 }); }
    if (this.fighting && this.calm > 2.4) { this.fighting = false; audio.music(this.track, { fade: 3.5 }); }
  }
}
