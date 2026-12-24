import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';

const EASE = { linear: (t) => t, soft: (t) => t * t * (3 - 2 * t), out: (t) => 1 - (1 - t) ** 3, in: (t) => t * t * t };
class Cut extends Error {}

/**
 * Met en scène une cinématique : un script `async (d) => { ... }` enchaîne des
 * étapes (attendre, dire, animer). Le temps avance avec la scène, donc une
 * pause fige tout ; `skip()` termine chaque étape d'un coup, dans l'ordre,
 * pour retomber sur le même état final.
 */
export class Director {
  constructor(scene) {
    this.scene = scene;
    this.steps = new Set();
    this.active = false;
    this.skipping = false;
    this.offSkip = bus.on('cinema-skip', () => this.skip());
    scene.events.once('shutdown', () => this.destroy());
  }

  async play(script) {
    if (this.active) return;
    this.active = true;
    this.skipping = false;
    bus.emit('cinema', true);
    try { await script(this); } catch (error) { if (!(error instanceof Cut)) throw error; return; }
    this.active = false;
    bus.emit('subtitle', null);
    bus.emit('cinema', false);
  }

  skip() {
    if (!this.active) return;
    this.skipping = true;
    audio.hush();
    for (const s of [...this.steps]) this.#finish(s);
  }

  destroy() {
    this.offSkip();
    for (const s of this.steps) s.reject(new Cut());
    this.steps.clear();
    if (this.active) { this.active = false; bus.emit('subtitle', null); bus.emit('cinema', false); }
  }

  update(dt) {
    for (const s of [...this.steps]) {
      s.time += dt;
      const t = Math.min(1, s.time / s.seconds);
      s.tick?.(s.ease(t));
      if (t >= 1) this.#finish(s);
    }
  }

  #finish(s) { if (!this.steps.delete(s)) return; s.tick?.(1); s.resolve(); }

  /** Appelle `tick(0→1)` pendant `seconds`. */
  run(seconds, tick, ease = 'soft') {
    if (this.skipping || seconds <= 0) { tick?.(1); return Promise.resolve(); }
    const step = new Promise((resolve, reject) => { this.steps.add({ time: 0, seconds, tick, ease: EASE[ease], resolve, reject }); });
    step.catch(() => {});                          // coupée en route alors que personne ne l'attendait : rien de grave
    return step;
  }

  wait(seconds) { return this.run(seconds); }

  /** Anime des propriétés numériques. */
  to(target, values, seconds, ease) {
    const from = Object.fromEntries(Object.keys(values).map((k) => [k, target[k]]));
    return this.run(seconds, (t) => { for (const k in values) target[k] = from[k] + (values[k] - from[k]) * t; }, ease);
  }

  /** Bruitage, muet si l'on passe la cinématique. */
  sound(name) { if (!this.skipping) audio.play(name); }

  /** Montre la carte d'un trésor : { icon, title, text, keys }. */
  async card(card, seconds) {
    if (this.skipping) return;
    bus.emit('card', card);
    try { await this.wait(seconds); } finally { bus.emit('card', null); }
    await this.wait(0.3);
  }

  /** Affiche un sous-titre, puis l'efface. */
  async say(text, seconds) {
    if (this.skipping) return;
    bus.emit('subtitle', text);
    await this.wait(seconds);
    bus.emit('subtitle', null);
    await this.wait(0.45);
  }
}
