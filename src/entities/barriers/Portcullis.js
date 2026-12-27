import { snap } from '../../core/viewport.js';
import { DEPTH, TILE } from '../../data/constants.js';
import { place, overturn } from '../../art/kit.js';
import { audio } from '../../core/audio.js';
import { Barrier } from './Barrier.js';
import { HUE } from '../../data/hues.js';

/**
 * Herse reliée à un cristal que l'Onde spectrale réveille.
 * `time` (secondes) : elle se referme toute seule ; sans `time`, elle reste levée.
 */
export class Portcullis extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    this.lift = this.opened ? 1 : 0;
    this.remaining = 0;                  // temps avant la fermeture
    this.gate = place(scene, 'herse', this.x, this.bottom, DEPTH.props);
    const { x, y } = data.crystal;
    this.crystal = { x: x * TILE, y: y * TILE + (this.over ? 18 : -18) };
    this.gem = place(scene, this.opened ? 'cristal-vif' : 'cristal', x * TILE, y * TILE + (this.over ? -1 : 1), DEPTH.props);
    if (this.over) overturn(this.gem);
    this.halo = scene.add.image(this.crystal.x, this.crystal.y, 'glow-cold').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(this.opened ? 0.9 : 0.25);
    this.light = scene.lighting.add({ hue: HUE.sorts, ...this.crystal, radius: this.opened ? 90 : 46, power: 0.85 });
    this.#raise();
  }

  /** L'onde passe assez près du cristal. */
  sing(x, y, effects) {
    if (this.opened && !this.data.time) return false;
    if (Math.abs(x - this.crystal.x) > 26 || Math.abs(y - this.crystal.y) > 34) return false;
    this.gem.setTexture('cristal-vif');
    this.halo.setAlpha(0.9);
    this.light.radius = 90;
    this.remaining = this.data.time ?? 0;
    effects.ring(this.crystal.x, this.crystal.y);
    effects.shake(1.6, 0.6);
    audio.play('cristal');
    if (!this.opened) audio.play('herse', { near: this.data.time ? 0.6 : 1 });
    this.open({ forever: !this.data.time });
    return true;
  }

  update(dt, time, player, effects) {
    if (this.data.time && this.opened) {
      this.remaining -= dt;
      // Le cristal faiblit avant que tout retombe.
      const low = this.remaining < 1.4;
      this.halo.setAlpha(low ? 0.35 + 0.5 * (Math.floor(time / 90) % 2) : 0.9);
      if (this.remaining <= 0 && !this.holds(player)) {
        this.opened = false;
        this.gem.setTexture('cristal');
        this.halo.setAlpha(0.25);
        this.light.radius = 46;
        effects.shake(2.2, 0.2);
        audio.play('fracas', { near: 0.5 });
      }
    }
    const goal = this.opened ? 1 : 0;
    if (this.lift === goal) return;
    const speed = this.data.time ? (goal ? 4 : 9) : 0.55;
    this.lift = goal ? Math.min(1, this.lift + speed * dt) : Math.max(0, this.lift - speed * dt);
    this.#raise();
  }

  #raise() {
    // La planche fait six tuiles de haut : on rogne ce qui dépasse du linteau.
    const { gate } = this, extra = Math.max(0, 88 - this.height), up = snap((this.height - 6) * this.lift);
    gate.y = this.bottom - up;
    gate.setCrop(0, extra + up, gate.width, gate.height - extra - up);
  }

  blocks() { return this.lift < 0.75; }
}
