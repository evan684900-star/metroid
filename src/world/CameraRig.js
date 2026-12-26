// Caméra d'exploration : anticipe la direction, ignore les petits sauts,
// et reste calée sur les pixels de l'écran pour éviter tout tremblement.
import { view, snap } from '../core/viewport.js';
import { settings } from '../core/settings.js';
import { TILE } from '../data/constants.js';

const SHAKE = { normales: 1, douces: 0.4, aucune: 0 };
const approach = (from, to, rate, dt) => to + (from - to) * Math.exp(-rate * dt);

export class CameraRig {
  constructor(scene, target, bounds) {
    this.scene = scene;
    this.camera = scene.cameras.main;
    this.target = target;
    this.bounds = bounds;
    this.lookX = 0;
    this.anchorY = target.y;
    this.lift = 0;          // décalage vertical souhaité, en pixels
    this.lifted = 0;
    this.liftRate = 1.6;
    this.shakeTime = 0;
    this.shakeForce = 0;
    this.duel = null;       // adversaire à garder dans le cadre avec Eon
    this.pull = 0;
    this.deep = 0;          // combien le bas de l'image ne montrerait que de la pierre (0 à 1)
    this.tilt = 0;          // on lève les yeux quand l'adversaire dépasse du cadre (`crown` : sa hauteur)
    this.cine = { x: 0, y: 0, mix: 0 };   // point visé par une cinématique (mix : 0 = Eon, 1 = le point)
    this.snap();
  }

  snap() {
    this.lookX = this.target.facing * 20;
    this.anchorY = this.target.y;
    this.update(0);
  }

  /** Quand il n'y a que de la roche sous Eon, l'image remonte : autant montrer le ciel. */
  #ground(h) {
    const { target, scene } = this, grid = scene.terrain?.grid, rows = Math.floor(h * 0.4 / TILE);
    if (!grid || this.lifted < -4) return 0;
    if (!target.grounded) return this.deep;
    const tx = Math.floor(target.x / TILE), ty = Math.floor((target.y + 2) / TILE);
    let bare = 0, seen = 0;
    for (let i = -12; i <= 12; i += 2) for (let j = 2; j < rows; j += 2) { seen++; if (grid.stone(tx + i, ty + j)) bare++; }
    return Math.max(0, Math.min(1, (bare / seen - 0.6) / 0.35));
  }

  /** Regard : `scenery`, ce que le lieu impose ; `eye`, ce que le joueur demande (-1 en bas, 1 en haut). */
  look(scenery, eye) {
    this.lift = eye ? eye * view.height * 0.3 : scenery;
    if (eye) this.liftRate = 4; else if (scenery) this.liftRate = 1.6; else if (Math.abs(this.lifted) < 1) this.liftRate = 1.6;
  }

  shake(force, seconds) { this.shakeForce = force * SHAKE[settings.get('shake')]; this.shakeTime = seconds; }

  update(dt) {
    const { target, camera, bounds } = this;
    const { width: w, height: h } = view;
    const speed = Math.abs(target.body.velocity.x);
    this.lookX = approach(this.lookX, target.facing * (20 + speed * 0.24), speed > 20 ? 1.9 : 1.1, dt);

    this.lifted = approach(this.lifted, this.lift, this.liftRate, dt);

    // À l'air libre, la caméra attend que l'écart devienne important.
    const gap = target.y - this.anchorY;
    const slack = h * 0.2;
    if (target.grounded) this.anchorY = approach(this.anchorY, target.y, 5, dt);
    else if (Math.abs(gap) > slack) this.anchorY = approach(this.anchorY, target.y - Math.sign(gap) * slack, 11, dt);

    // Eon et le décor avancent du même pas : on cale d'abord sa position, puis le reste.
    // Face à un boss, le regard se porte entre les deux, sans jamais perdre Eon.
    const duel = this.duel ? Phaser.Math.Clamp((this.duel.x - target.x) * 0.5, -w * 0.3, w * 0.3) - this.lookX * 0.6 : 0;
    this.pull = approach(this.pull, duel, 2.2, dt);
    let x = snap(target.x) + snap(this.lookX + this.pull) - Math.round(w / 2);
    this.deep = approach(this.deep, h > w || this.cine.mix > 0 ? 0 : this.#ground(h), 1.5, dt);
    const seat = (h > w ? 0.52 : 0.6) + this.deep * 0.1;                                     // en portrait, les pouces couvrent le bas
    const tilt = Phaser.Math.Clamp((this.duel?.crown ?? 0) + 14 - h * seat, 0, Math.max(0, h * (1 - seat) - 50));
    this.tilt = approach(this.tilt, tilt, 1.8, dt);
    let y = this.anchorY - this.lifted - this.tilt - h * seat;
    const { cine } = this;
    if (cine.mix > 0) { x += (cine.x - w / 2 - x) * cine.mix; y += (cine.y - h / 2 - y) * cine.mix; }
    x = Phaser.Math.Clamp(x, 0, Math.max(0, bounds.width - w));
    y = Phaser.Math.Clamp(y, 0, Math.max(0, bounds.height - h));
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      const f = this.shakeForce * Math.min(1, this.shakeTime * 2);
      x += (Math.random() - 0.5) * 2 * f;
      y += (Math.random() - 0.5) * 2 * f;
    }
    camera.setScroll(snap(x), snap(y));
  }
}
