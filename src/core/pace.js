// Surveille la fluidité. Un appareil qui peine reçoit une image plus légère, palier
// par palier, plutôt qu'un jeu ralenti. Un palier qui n'apporte rien est annulé ; un
// palier utile est retenu quelques jours, pour ne pas ramer de nouveau au lancement.
import { bus } from './bus.js';
import { view, limitFineness } from './viewport.js';
import { settings } from './settings.js';
import { pc } from './platform.js';
import { storage } from './storage.js';

const SLOW = 21;          // plus de 21 ms par image : on n'est plus à 60
const PATIENCE = 2.5;     // secondes de lenteur avant d'agir
const SETTLE = 1.5;       // secondes laissées à chaque palier avant de juger
const KEPT = 3 * 864e5;   // durée de vie du souvenir, en millisecondes
const LIMIT = { auto: Infinity, fine: Infinity, moyenne: 0.5, legere: 1 };

export const pace = {
  dim: false,             // vrai : on se passe des lumières
  dull: false,            // vrai : on se passe des halos (version PC)
  flat: false,            // vrai : on se contente de l'éclairage du navigateur (version PC)
  average: 16.7,
  late: 0,
  rest: SETTLE,
  undo: null,
  done: false,
  vain: new Set(),        // les effets du PC qu'on a retirés pour rien : ils restent

  /** À appeler à chaque image, avec sa durée en millisecondes. */
  watch(delta) {
    if (this.done || document.hidden) return;
    const dt = Math.min(delta, 100);
    this.average += (dt - this.average) * 0.03;
    if ((this.rest -= dt / 1000) > 0) return;
    if (this.undo && this.average > this.undo.average * 0.9) {     // l'écran lui-même est bridé (économie d'énergie…)
      this.undo.back();
      if (this.undo.of) this.vain.add(this.undo.of); else this.done = true;       // un effet de moins n'aide pas toujours : on passe au suivant
      this.undo = null;
      this.rest = SETTLE;
      return;
    }
    if (this.undo) keep();
    this.undo = null;
    this.late = this.average > SLOW ? this.late + dt / 1000 : 0;
    if (this.late > PATIENCE) this.lighten();
  },

  lighten() {
    this.late = 0;
    this.rest = SETTLE;
    const { average } = this, { fine } = view, half = fine % 2 === 0 ? fine / 2 : 1;
    if (pc && !this.dull && !this.vain.has('halo') && !settings.is('halo', 'aucun')) {
      this.blur(true);
      this.undo = { of: 'halo', average, back: () => this.blur(false) };
    } else if (pc && !this.flat && !this.vain.has('lumière') && settings.is('light', 'vive')) {
      this.flatten(true);
      this.undo = { of: 'lumière', average, back: () => this.flatten(false) };
    } else if (half > 1 || (this.dim && fine > 1)) {
      const before = limitFineness(half);
      this.undo = { average, back: () => limitFineness(before) };
    } else if (!this.dim) {
      this.shade(true);
      this.undo = { average, back: () => this.shade(false) };
    } else this.done = true;
  },

  shade(on) { this.dim = on; bus.emit('pace', on); },
  blur(off) { this.dull = off; bus.emit('pace', this.dim); },
  flatten(on) { this.flat = on; bus.emit('pace', this.dim); },

  /** Le joueur a choisi lui-même ses effets : on ne décide plus à sa place. */
  trust() { this.done = true; if (this.dull) this.blur(false); if (this.flat) this.flatten(false); if (this.dim) this.shade(false); },

  /** Applique la finesse choisie dans les options ; « Automatique » rend la main à la surveillance. */
  choose() {
    limitFineness(LIMIT[settings.get('image')]);
    this.undo = null;
    this.vain.clear();
    this.late = 0;
    this.rest = SETTLE;
    this.done = !settings.is('image', 'auto');
  },
};

const screen = () => Math.round(window.innerWidth * (window.devicePixelRatio || 1)) * Math.round(window.innerHeight * (window.devicePixelRatio || 1));

/** Retient les paliers qui ont aidé cette machine, sur cet écran. */
function keep() { storage.write('allure', { at: Date.now(), screen: screen(), dull: pace.dull, flat: pace.flat, dim: pace.dim, fine: view.fine }); }

/** Reprend l'allure de la dernière fois ; sinon, une puce graphique modeste commence sans les halos. */
export function recall(renderer) {
  const known = storage.read('allure');
  if (!settings.is('image', 'auto') || !settings.is('effects', 'full')) return;
  if (known && Date.now() - known.at < KEPT && Math.abs(known.screen / screen() - 1) < 0.1) {
    Object.assign(pace, { dull: known.dull, flat: known.flat, dim: known.dim });
    if (known.fine < view.fine) limitFineness(known.fine);
  } else if (pc && screen() > 1.5e6) {
    const { gl } = renderer, info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    pace.dull = /intel(?!.*\barc\b)|radeon(\(tm\))? (vega \d+ )?graphics|basic render|swiftshader|llvmpipe/i.test(name);
  }
}

pace.choose();
bus.on('settings', ({ key }) => {
  if (['image', 'effects', 'light', 'halo'].includes(key)) storage.remove('allure');       // le joueur a repris la main
  if (key === 'image') pace.choose(); else if (key === 'halo') pace.dull = false; else if (key === 'light') pace.flat = false;
});
