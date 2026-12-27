import { view } from '../../core/viewport.js';
import { pc } from '../../core/platform.js';
import { pace } from '../../core/pace.js';
import { settings } from '../../core/settings.js';
import { bus } from '../../core/bus.js';
import { HUE } from '../../data/hues.js';
import { Veil } from './Veil.js';
import { Radiance } from './Radiance.js';

/**
 * Les lumières d'une scène, et ce qui les montre : un simple voile percé dans un
 * navigateur (`Veil`), un vrai éclairage dans la version PC (`Radiance`).
 *
 * Une lumière : { x, y, radius, power, flicker, hue, beam, mist, fine }, modifiable à
 * tout moment. `beam` : elle n'éclaire que dans une direction ; `mist` : combien la
 * brume la montre ; `fine` : elle n'existe que pour l'éclairage de la version PC.
 */
export class Lighting {
  constructor(scene, { color = 0x04051a, alpha = 0.5, sky = null, room = null, grid = null, dim = 1 } = {}) {
    Object.assign(this, { scene, color, alpha, sky, room, grid, dim });      // `dim` : ce que valent les lumières du royaume, sauf `keep`
    this.lights = new Set();
    this.flashes = [];
    this.casters = () => [];      // ce qui fait de l'ombre : [{ x, y, w, h }], pieds en (x, y)
    this.enabled = true;
    this.#build();
    const offs = [bus.on('pace', () => this.#refresh()), bus.on('settings', ({ key }) => { if (key === 'light') this.#refresh(); })];
    scene.events.once('shutdown', () => { for (const off of offs) off(); });
  }

  /** Vrai quand la version PC éclaire vraiment. */
  get rich() { return this.screen instanceof Radiance; }

  #build() {
    const rich = !!pc && settings.is('light', 'vive') && !pace.flat;
    this.screen?.destroy();
    this.screen = rich ? new Radiance(this) : new Veil(this);
    this.screen.setVisible(this.enabled);
  }

  #refresh() { if (this.rich !== (!!pc && settings.is('light', 'vive') && !pace.flat)) { this.#build(); bus.emit('lit'); } }

  add(light) {
    const full = { power: 1, flicker: 0, hue: HUE.flamme, mist: 1, seed: Math.random() * 100, ...light };
    if (!full.keep) full.radius *= this.dim;
    this.lights.add(full);
    return full;
  }

  remove(light) { this.lights.delete(light); }

  /** Un éclair bref : un coup, une étincelle, un sort. Seule la version PC le voit. */
  flash(x, y, { hue = HUE.or, radius = 90, power = 1, life = 0.22 } = {}) {
    if (!this.rich || settings.is('flashes', 'off') || this.flashes.length > 5) return;
    const light = this.add({ x, y, hue, radius, power, mist: 0.5, fine: true });
    this.flashes.push({ light, power, life, total: life });
  }

  setEnabled(on) { this.enabled = on; this.screen.setVisible(on); }
  resize() { this.#build(); }

  update(time, scrollX, scrollY) {
    const dt = Math.min(0.1, (time - (this.clock ?? time)) / 1000);
    this.clock = time;
    this.flashes = this.flashes.filter((f) => {
      f.life -= dt;
      f.light.power = f.power * Math.max(0, f.life / f.total) ** 1.5;
      if (f.life <= 0) this.lights.delete(f.light);
      return f.life > 0;
    });
    if (this.enabled) this.screen.update(time, scrollX, scrollY);
  }

  /** Les lumières que l'écran peut voir, avec leur rayon du moment. */
  *seen(time, left, top, all) {
    const { width, height } = view;
    for (const l of this.lights) {
      if (l.power <= 0 || (l.fine && !all)) continue;
      const wobble = l.flicker ? 1 + l.flicker * (Math.sin(time * 0.009 + l.seed) + Math.sin(time * 0.023 + l.seed * 2)) * 0.5 : 1;
      const x = l.x - left, y = l.y - top, r = l.radius * wobble, far = all ? r * 1.5 : r;
      if (x > -far && y > -far && x < width + far && y < height + far) yield { light: l, x, y, r, wobble };
    }
  }
}
