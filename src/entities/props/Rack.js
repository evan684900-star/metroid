import { TILE, DEPTH } from '../../data/constants.js';
import { place } from '../../art/kit.js';
import { HUE } from '../../data/hues.js';
import { LAMP_IDS, TOKEN_IDS } from '../../data/saga/story.js';
import { save } from '../../core/save.js';

const HAVE = { jetons: TOKEN_IDS, lampes: LAMP_IDS };

/** Un râtelier : celui des jetons, à la Fosse, ou celui des lampes, chez Aube. Il a un crochet de trop. */
export class Rack {
  constructor(scene, { kind, x, y }) {
    Object.assign(this, { scene, kind, x: x * TILE, y: y * TILE });
    this.image = place(scene, 'ratelier', this.x, this.y + 1, DEPTH.props);
    if (kind !== 'lampes') return;
    for (let i = 0, n = save.data.flags.quatorze ? 14 : this.found; i < n; i++) {
      const at = this.hook(i), cold = i === 13;
      scene.add.image(at.x, at.y, cold ? 'glow-cold' : 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(0.15).setAlpha(0.85);
      if (i % 3 === 0 || cold) scene.lighting.add({ x: at.x, y: at.y, radius: 56, power: 0.5, hue: cold ? HUE.sorts : HUE.flamme, flicker: 0.08 });
    }
  }

  get found() { return HAVE[this.kind].filter((id) => save.data.items.includes(id)).length; }
  get total() { return HAVE[this.kind].length; }
  /** Où pend la lampe `i` : deux rangées de sept. */
  hook(i) { const { width, height } = this.image, left = this.x - width * 0.5 + 9, step = (width - 18) / 6; return { x: left + (i % 7) * step, y: this.y - height + 20 + Math.floor(i / 7) * Math.min(24, height * 0.36) }; }
}
