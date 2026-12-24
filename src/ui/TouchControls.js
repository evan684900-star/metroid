import { bus } from '../core/bus.js';
import { input } from '../core/input.js';
import { save } from '../core/save.js';
import { POWERS } from '../data/powers.js';
import { icon } from './dom.js';

/** Boutons à l'écran pour téléphone et tablette. */
export class TouchControls {
  constructor(root) {
    this.root = root;
    this.run = root.querySelector('[data-toggle="run"]');
    for (const button of root.querySelectorAll('[data-hold]')) {
      const action = button.dataset.hold;
      const set = (down) => { input.setTouch(action, down); button.classList.toggle('held', down); };
      button.addEventListener('pointerdown', (e) => { e.preventDefault(); button.setPointerCapture(e.pointerId); set(true); });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, () => set(false));
      button.addEventListener('contextmenu', (e) => e.preventDefault());
      if (action in POWERS) button.append(icon(POWERS[action].icon));
    }
    this.run.addEventListener('pointerdown', (e) => { e.preventDefault(); this.setRun(!this.run.classList.contains('held')); });
    root.querySelector('.pause-button').addEventListener('click', () => bus.emit('pause-request'));
    window.addEventListener('blur', () => this.setRun(false));
    bus.on('equipment', () => this.refresh());
  }

  setRun(on) { input.setTouch('run', on); this.run.classList.toggle('held', on); }

  /** Seuls les boutons utiles sont là : le reste arrive avec les pouvoirs. */
  refresh() {
    const { weapons, abilities } = save.data;
    for (const button of this.root.querySelectorAll('[data-needs]')) {
      const need = button.dataset.needs;
      button.hidden = need === 'weapon' ? !weapons.length : need === 'weapons' ? weapons.length < 2 : !abilities.includes(need);
    }
  }
}
