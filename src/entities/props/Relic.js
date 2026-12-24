import { TILE, DEPTH } from '../../data/constants.js';
import { WEAPONS } from '../../data/weapons.js';
import { POWERS } from '../../data/powers.js';
import { place } from '../../art/kit.js';
import { Progress } from '../../systems/Progress.js';

const COLD = 'glow-cold', WARM = 'glow-warm';

/** Trésor du monde : épée plantée, autel de pouvoir, coffre ou éclat flottant. */
export class Relic {
  constructor(scene, data) {
    this.scene = scene;
    this.data = data;
    this.x = data.x * TILE;
    this.y = data.y * TILE;
    this.taken = Progress.has(data.id);
    this[{ rocher: 'rock', autel: 'altar', coffre: 'chest', eclat: 'shard' }[data.type]]();
  }

  get label() { return { rocher: 'Prendre l’épée', autel: 'Toucher', coffre: 'Ouvrir' }[this.data.type]; }
  get reach() { return this.data.type === 'autel' ? 34 : 28; }
  /** L'image de ce qu'il contient, pour la montrer au-dessus d'Eon. */
  get icon() { const { weapon, power, gain } = this.data; return weapon ? WEAPONS[weapon].icon : power ? POWERS[power].icon : `eclat-${gain}`; }

  #halo(x, y, key, radius, power = 0.85) {
    this.glow = this.scene.add.image(x, y, key).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.7);
    this.light = this.scene.lighting.add({ x, y, radius, power });
  }

  rock() {
    place(this.scene, 'rocher', this.x, this.y + 1, DEPTH.props);
    if (this.taken) return;
    this.item = place(this.scene, 'epee-plantee', this.x, this.y - 36, DEPTH.props - 1);
    this.#halo(this.x, this.y - 34, WARM, 74);
  }

  altar() {
    place(this.scene, 'autel', this.x, this.y + 1, DEPTH.props);
    if (this.taken) return;
    this.float = this.y - 50;
    this.item = place(this.scene, this.icon, this.x, this.float, DEPTH.props + 1);
    this.#halo(this.x, this.float, this.data.power === 'griffe' || this.data.power === 'dash' ? 'glow-rift' : COLD, 110);
  }

  chest() {
    this.box = place(this.scene, this.taken ? 'coffre-ouvert' : 'coffre', this.x, this.y + 1, DEPTH.props);
    if (!this.taken) this.#halo(this.x, this.y - 14, WARM, 60, 0.7);
  }

  shard() {
    if (this.taken) return;
    this.float = this.y;
    this.item = place(this.scene, this.icon, this.x, this.y, DEPTH.props);
    this.#halo(this.x, this.y, this.data.gain === 'vie' ? WARM : COLD, 58);
  }

  /** Les éclats se prennent en passant, le reste avec E. */
  touches(player) { return !this.taken && this.data.type === 'eclat' && Math.abs(player.x - this.x) < 15 && Math.abs(player.y - 14 - this.y) < 24; }

  update(time) {
    if (this.taken || !this.glow) return;
    const beat = Math.sin(time * 0.0022 + this.x);
    this.glow.setAlpha(0.55 + beat * 0.15);
    if (this.float) { this.item.y = Math.round(this.float + beat * 3); this.glow.y = this.item.y; }
  }

  /** Vide le trésor de son contenu ; la cinématique s'occupe du reste. */
  empty() {
    this.taken = true;
    if (this.box) this.box.destroy(), this.box = place(this.scene, 'coffre-ouvert', this.x, this.y + 1, DEPTH.props);
    this.item?.destroy();
    this.scene.tweens.add({ targets: this.glow, alpha: 0, duration: 700 });
    this.scene.tweens.add({ targets: this.light, power: 0.25, duration: 900 });
  }
}
