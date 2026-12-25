// Surveille la fluidité. Un appareil qui peine reçoit une image plus légère, palier
// par palier, plutôt qu'un jeu ralenti. Un palier qui n'apporte rien est annulé.
import { bus } from './bus.js';
import { view, limitFineness } from './viewport.js';
import { settings } from './settings.js';

const SLOW = 21;          // plus de 21 ms par image : on n'est plus à 60
const PATIENCE = 2.5;     // secondes de lenteur avant d'agir
const SETTLE = 1.5;       // secondes laissées à chaque palier avant de juger
const LIMIT = { auto: Infinity, fine: Infinity, moyenne: 0.5, legere: 1 };

export const pace = {
  dim: false,             // vrai : on se passe des lumières
  average: 16.7,
  late: 0,
  rest: SETTLE,
  undo: null,
  done: false,

  /** À appeler à chaque image, avec sa durée en millisecondes. */
  watch(delta) {
    if (this.done || document.hidden) return;
    const dt = Math.min(delta, 100);
    this.average += (dt - this.average) * 0.03;
    if ((this.rest -= dt / 1000) > 0) return;
    if (this.undo && this.average > this.undo.average * 0.9) {     // l'écran lui-même est bridé (économie d'énergie…)
      this.undo.back();
      this.done = true;
      return;
    }
    this.undo = null;
    this.late = this.average > SLOW ? this.late + dt / 1000 : 0;
    if (this.late > PATIENCE) this.lighten();
  },

  lighten() {
    this.late = 0;
    this.rest = SETTLE;
    const { average } = this, { fine } = view, half = fine % 2 === 0 ? fine / 2 : 1;
    if (half > 1 || (this.dim && fine > 1)) {
      const before = limitFineness(half);
      this.undo = { average, back: () => limitFineness(before) };
    } else if (!this.dim) {
      this.shade(true);
      this.undo = { average, back: () => this.shade(false) };
    } else this.done = true;
  },

  shade(on) { this.dim = on; bus.emit('pace', on); },

  /** Le joueur a choisi lui-même ses effets : on ne décide plus à sa place. */
  trust() { this.done = true; if (this.dim) this.shade(false); },

  /** Applique la finesse choisie dans les options ; « Automatique » rend la main à la surveillance. */
  choose() {
    limitFineness(LIMIT[settings.get('image')]);
    this.undo = null;
    this.late = 0;
    this.rest = SETTLE;
    this.done = !settings.is('image', 'auto');
  },
};
pace.choose();
bus.on('settings', ({ key }) => { if (key === 'image') pace.choose(); });
