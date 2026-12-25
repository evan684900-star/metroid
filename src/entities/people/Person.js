import { TILE, DEPTH } from '../../data/constants.js';
import { FOE_SHEETS } from '../../art/kit.js';
import { HUE } from '../../data/hues.js';

const VANISH = 150;             // l'Enfant disparaît dès qu'on lui tourne le dos

/** Quelqu'un à qui parler. Il regarde Eon approcher, et se remet à ses affaires ensuite. */
export class Person {
  constructor(scene, { who, x, y, talk, dock }) {
    Object.assign(this, { scene, who, talk, dock, x: x * TILE, y: y * TILE, told: false, gone: false });
    const sheet = FOE_SHEETS[who];
    this.sprite = scene.add.sprite(this.x, this.y + 1, who, 0).setOrigin(sheet.ox / sheet.width, sheet.oy / sheet.height).setDepth(DEPTH.propsFront - 14).play(`${who}-idle`);
    this.light = scene.lighting.add({ hue: who === 'enfant' ? HUE.sorts : HUE.flamme, x: this.x, y: this.y - 24, radius: who === 'enfant' ? 74 : 92, power: 0.85, flicker: who === 'enfant' ? 0 : 0.05 });
    this.glow = scene.add.image(this.x, this.y - 22, who === 'enfant' ? 'glow-cold' : 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(who === 'enfant' ? 0.5 : 0.35).setScale(who === 'enfant' ? 0.8 : 0.45);
  }

  /** `on` : il parle. */
  speak(on) { const key = `${this.who}-${on ? 'talk' : 'idle'}`; if (this.scene.anims.exists(key)) this.sprite.play(key, true); }

  update(time, player, effects) {
    if (this.gone) return;
    const dx = player.x - this.x, far = Math.hypot(dx, player.y - this.y);
    if (far < 120 && Math.abs(dx) > 8 && this.who !== 'passeur') this.sprite.setFlipX(dx < 0);
    if (this.who !== 'enfant' || !this.told || far < VANISH) return;
    this.gone = true;
    effects.release(this.x, this.y - 20, [0xaef5e6, 0x4fd0c8, 0xffffff], 26, 22);
    for (const part of [this.sprite, this.glow]) this.scene.tweens.add({ targets: part, alpha: 0, duration: 500 });
    this.scene.tweens.add({ targets: this.light, power: 0, duration: 500 });
  }
}
