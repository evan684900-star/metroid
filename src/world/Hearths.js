import { TILE, DEPTH } from '../data/constants.js';
import { place } from '../art/kit.js';
import { save } from '../core/save.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { POWERS } from '../data/powers.js';
import { perk } from '../systems/Perks.js';
import { HUE } from '../data/hues.js';

const REACH = 118;            // rayon où un feu rend les ombres solides
const OWN = 96;

/**
 * Le feu qu'on se passe de main en main. L'auréole d'Eon s'allume à un brasero ou à une
 * lanterne, brûle quelques secondes, et allume les braseros éteints. L'eau la souffle.
 *   hearths : { id, x, y, lit }    showers : [x, y, w, h], rideaux de pluie
 */
export class Hearths {
  constructor(scene, { hearths = [], showers = [] }) {
    this.scene = scene;
    this.flame = 0;
    this.list = hearths.map((d) => {
      const h = { ...d, px: d.x * TILE, py: d.y * TILE, burning: !!d.lit || !!save.data.flags[d.id] };
      h.image = place(scene, 'brasero', h.px, h.py + 1, DEPTH.props);
      h.fire = scene.add.sprite(h.px, h.py - 27, 'flame').setOrigin(0.5, 1).setDepth(DEPTH.props + 1).setScale(1.5).play('flame-burn').setVisible(h.burning);
      h.glow = scene.add.image(h.px, h.py - 34, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setVisible(h.burning).setAlpha(0.8);
      h.light = scene.lighting.add({ hue: HUE.flamme, x: h.px, y: h.py - 30, radius: h.burning ? 150 : 26, power: h.burning ? 1 : 0.4, flicker: 0.08 });
      return h;
    });
    this.rain = showers.map(([x, y, w, h]) => ({ area: new Phaser.Geom.Rectangle(x * TILE, y * TILE, w * TILE, h * TILE), owed: 0, sheet: scene.add.tileSprite(x * TILE, y * TILE, w * TILE, h * TILE, 'pluie').setOrigin(0).setDepth(DEPTH.propsFront).setAlpha(0.6) }));
    this.torch = scene.add.sprite(0, 0, 'flame').setOrigin(0.5, 1).setDepth(DEPTH.player + 1).play('flame-burn').setVisible(false);
    this.torchGlow = scene.add.image(0, 0, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setVisible(false);
  }

  get burning() { return this.flame > 0; }
  lit(id) { return this.list.some((h) => h.id === id && h.burning); }

  /** Un feu éclaire-t-il cet endroit ? */
  shines(x, y) {
    const { player, story } = this.scene;
    if (this.burning && Math.hypot(player.x - x, player.y - 20 - y) < OWN) return true;
    if (this.list.some((h) => h.burning && Math.hypot(h.px - x, h.py - 24 - y) < REACH)) return true;
    return !!story?.lanterns.some((l) => l.lit && Math.hypot(l.x - x, l.y - 24 - y) < REACH);
  }

  /** Durée d'une flamme neuve. */
  get full() { return POWERS.braise.lasts + perk('wick'); }

  douse() {
    if (!this.burning) return;
    this.flame = 0;
    const { player, effects } = this.scene;
    audio.play('eteint');
    for (let i = 0; i < 10; i++) effects.puffs.emitParticleAt(player.x + (Math.random() - 0.5) * 14, player.y - 36, 1);
    bus.emit('flame', 0);
  }

  /** Quelqu'un souffle dessus. Il se rallumera à la main ; la sauvegarde, elle, s'en souvient allumé. */
  snuff(h) {
    if (!h.burning) return;
    const { scene } = this;
    h.burning = false;
    h.fire.setVisible(false);
    h.glow.setVisible(false);
    scene.tweens.add({ targets: h.light, radius: 26, power: 0.4, duration: 260 });
    for (let i = 0; i < 12; i++) scene.effects.puffs.emitParticleAt(h.px + (Math.random() - 0.5) * 16, h.py - 30 - Math.random() * 12, 1);
    audio.play('eteint');
  }

  /** Une braise s'est souvenue toute seule. */
  rekindle(h) { if (!h.burning) this.#kindle(h, false); }

  update(dt, time, player) {
    const { scene } = this, { effects, story } = scene, total = this.full;
    if (this.burning) {
      this.flame -= dt;
      const area = scene.water.at(player.x, player.y - 3), wet = area || this.rain.some((r) => r.area.contains(player.x, player.y - 20));
      if (this.flame <= 0 || wet || player.dead) { this.flame = Math.max(this.flame, 0.001); this.douse(); }
    }
    if (player.can('braise') && !player.dead) {
      const near = (x, y, r = 20) => Math.abs(player.x - x) < r && Math.abs(player.y - y) < 34;
      const source = this.list.some((h) => h.burning && near(h.px, h.py)) || story.lanterns.some((l) => l.lit && near(l.x, l.y));
      if (source && this.flame < total - 0.5) {
        if (this.flame < total * 0.6) { audio.play('flamme'); effects.sparks.emitParticleAt(player.x, player.y - 36, 12); effects.spell('brasier', player.x, player.y - 34, 'or', { scale: 0.7 }); }
        this.flame = total;
      }
      if (this.burning) for (const h of this.list) if (!h.burning && near(h.px, h.py, 24)) this.#kindle(h);
    }
    for (const h of this.list) if (h.burning) h.glow.setAlpha(0.7 + 0.15 * Math.sin(time * 0.006 + h.px));
    for (const r of this.rain) { r.sheet.tilePositionY = -time * 0.42; r.sheet.tilePositionX = time * 0.03; if (Math.random() < dt * 14) effects.drops.emitParticleAt(r.area.x + Math.random() * r.area.width, r.area.bottom - 2, 1); }
    // La flamme vit au bord de l'auréole, et rapetisse avec le temps qui reste.
    // Tout contre une autre flamme, la sienne se fait petite : deux feux au même endroit effaçaient son visage.
    const beside = this.burning && story.lanterns.some((l) => l.lit && Math.hypot(l.x - player.x, l.y - player.y) < 46);
    this.meek = (this.meek ?? 0) + ((beside ? 1 : 0) - (this.meek ?? 0)) * Math.min(1, dt * 5);
    const k = this.burning ? 0.45 + 0.55 * (this.flame / total) : 0, shy = 1 - this.meek * 0.6, tired = this.flame < 3 && Math.floor(time / 90) % 2;
    this.torch.setVisible(this.burning && player.shown).setPosition(player.x - player.facing * 2, player.y - 40).setScale(k * shy * 0.8 * (tired ? 0.7 : 1));
    this.torchGlow.setVisible(this.burning && player.shown).setPosition(player.x, player.y - 40).setAlpha(0.5 * k * shy).setScale(0.8 + k * 0.7);
    scene.eonLight.radius = 112 + (this.burning ? 96 * k * (tired ? 0.8 : 1) : 0);
    if (this.burning && Math.random() < dt * 16) effects.sparks.emitParticleAt(player.x + (Math.random() - 0.5) * 8, player.y - 44, 1);
  }

  #kindle(h, mine = true) {
    const { scene } = this, { effects } = scene;
    h.burning = true;
    if (mine) { save.data.flags[h.id] = true; save.commit(); this.flame = this.full; }
    h.fire.setVisible(true).setScale(0.2);
    h.glow.setVisible(true);
    scene.tweens.add({ targets: h.fire, scale: 1.5, duration: 420, ease: 'Back.Out' });
    scene.tweens.add({ targets: h.light, radius: 150, power: 1, duration: 600 });
    effects.ring(h.px, h.py - 34, 'glow-warm', 2.4);
    effects.sparks.emitParticleAt(h.px, h.py - 34, 26);
    audio.play('ignite', { near: 0.8 });
    bus.emit('hearth', h.id);
  }
}
