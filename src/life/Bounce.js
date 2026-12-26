const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/**
 * Le poids d'une coiffe. Elle saute à chaque pas, traîne derrière la tête quand il part,
 * dépasse quand il s'arrête, se soulève quand il tombe et claque quand il touche terre.
 * Ne connaît ni Phaser ni la page : le jeu et l'aperçu de la garde-robe s'en servent tous les deux.
 */
export class Bounce {
  constructor() { this.manners = { hop: 0, sway: 1 }; this.reset(); }
  wear(manners) { this.manners = manners; this.reset(); }
  reset() { this.lift = 0; this.rise = 0; this.lean = 0; this.speed = 0; this.clock = 0; this.beat = 0; this.fall = 0; }

  /** `drift` : allure vers l'avant ; `stride` : où en est la foulée, de 0 à 1, ou `null` ; `vy` : vitesse de chute ; `grounded`. */
  step(dt, { drift = 0, stride = null, vy = 0, grounded = true }) {
    const t = Math.min(dt, 1 / 30), { hop, sway, alive = 0 } = this.manners;
    this.clock += t;
    // Deux pas par foulée : chacun la fait sauter, et la penche d'un côté puis de l'autre.
    const pace = Math.min(1, Math.abs(drift) / 180);
    let want = -clamp(drift / 200, -1, 1) * 0.5;
    if (stride !== null) {
      const beat = Math.floor(stride * 2);
      if (beat !== this.beat && this.lift < 0.4) this.rise = (22 + 16 * pace) * hop;
      this.beat = beat;
      want += Math.sin(stride * TAU * 2) * (0.45 + 0.35 * pace);
    }
    if (!grounded) want += clamp(vy / 420, -0.7, 0.8);
    want = want * sway + Math.sin(this.clock * 7.3) * Math.sin(this.clock * 3.1 + 1) * alive;
    this.speed += ((want - this.lean) * 260 - this.speed * 15) * t;
    this.lean += this.speed * t;
    // En l'air, le vent passe dessous. Au sol, elle retombe et rebondit une fois.
    if (!grounded) { this.fall = Math.max(this.fall, vy); this.rise += (clamp(vy / 90, 0, 4) * hop - this.lift) * 60 * t - this.rise * 6 * t; }
    else {
      if (this.fall > 90) this.rise = Math.min(44, this.fall * 0.12) * hop;
      this.fall = 0;
      this.rise -= 330 * t;
    }
    this.lift += this.rise * t;
    if (this.lift < 0) { this.lift = 0; this.rise = this.rise < -30 ? -this.rise * 0.35 : 0; }
    this.lift = Math.min(this.lift, 5);
  }

  /** Hauteur au-dessus de la tête, en pixels entiers. */
  get height() { return Math.round(this.lift); }
  /** Le balancement à montrer, parmi `count` : 0 penche vers l'arrière, le dernier vers l'avant. */
  frame(count) { return clamp(Math.round((this.lean + 1) / 2 * (count - 1)), 0, count - 1); }
}
