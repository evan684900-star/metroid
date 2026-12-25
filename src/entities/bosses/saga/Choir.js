import { DEPTH } from '../../../data/constants.js';
import { FOE_SHEETS } from '../../../art/kit.js';
import { audio } from '../../../core/audio.js';
import { bus } from '../../../core/bus.js';

const ADD = Phaser.BlendModes.ADD;
/** Ceux qu'Eon a déposés, réveillés ou laissés partir : leur geste, le moment où il porte, et ce qu'ils disent. */
const VOICES = [
  { key: 'porion', anim: 'slam', at: 0.3, off: 96, say: 'Le Porion : « Contrordre reçu. »', tint: 0xffc890 },
  { key: 'gardien', anim: 'slam', at: 0.4, off: 90, say: 'Trois coups. Une pause. Trois cents frères.', tint: 0xffd8a0 },
  { key: 'horloger', anim: 'pike', at: 0.35, off: 110, say: 'L’Horloger : « Pile à l’heure. »', tint: 0xffe0a8 },
  { key: 'nourrice', anim: 'beat', at: 0.4, off: 70, say: 'La Nourrice : « On ne crie pas sur les petits. »', tint: 0xffd6e0 },
  { key: 'silence', anim: 'slash', at: 0.4, off: 80, say: 'Le Chevalier a mangé l’ordre. Il n’en attend plus.', tint: 0xc8d8ff },
  { key: 'colere', anim: 'slam', at: 0.3, off: 70, say: 'Aube : « Papa. Baisse-toi. »', tint: 0xffe2a0 },
];

/** Les renforts du dernier combat : on chante plus fort à plusieurs. */
export class Choir {
  constructor(scene, boss) { Object.assign(this, { scene, boss, wait: 1.6, turn: 0, sung: new Set(), acts: [] }); this.cast = VOICES.filter((v) => FOE_SHEETS[v.key] && scene.textures.exists(v.key)); }

  update(dt) {
    const { boss, scene } = this;
    this.acts = this.acts.filter((a) => a.step(dt));
    if (boss.dead || boss.sacred || !this.cast.length || (this.wait -= dt) > 0) return;
    this.wait = 4.4;
    const voice = this.cast[this.turn++ % this.cast.length], sheet = FOE_SHEETS[voice.key], anim = sheet.anims[voice.anim] ? voice.anim : Object.keys(sheet.anims).find((k) => !sheet.anims[k].loop) ?? 'idle';
    const { count, fps } = sheet.anims[anim], length = count / fps, dir = scene.player.x > boss.x ? 1 : -1;       // de l'autre côté : il est pris entre deux
    const x = Phaser.Math.Clamp(boss.x - dir * voice.off, boss.field.left + 30, boss.field.right - 30);
    const sprite = scene.add.sprite(x, boss.field.floor, voice.key).setOrigin(sheet.ox / sheet.width, sheet.oy / sheet.height).setFlipX(boss.x < x).setDepth(DEPTH.propsFront - 2).setBlendMode(ADD).setTint(voice.tint).setAlpha(0).play(`${voice.key}-${anim}`);
    sprite.anims.pause();
    if (!this.sung.has(voice.key)) { this.sung.add(voice.key); bus.emit('message', { text: voice.say, seconds: 2.8 }); }
    audio.play('repons', { near: 0.6 });
    scene.effects.ring(x, boss.field.floor - 50, 'glow-warm', 3);
    let clock = 0, hit = false;
    this.acts.push({ step: (d) => {
      clock += d;
      sprite.setAlpha(Math.min(0.9, clock * 2.4) * Math.min(1, Math.max(0, 0.5 + length + 0.6 - clock) * 2));
      if (clock > 0.5 && sprite.anims.isPaused) sprite.anims.resume();
      if (!hit && clock > 0.5 + length * voice.at) {
        hit = true;
        if (!boss.dead && !boss.sealed) {
          scene.effects.bloom(boss.x, boss.y - 80, [voice.tint, 0xffffff, 0xffc45a], true);
          scene.effects.shake(4, 0.25);
          audio.play('crit', { near: 0.7 });
          boss.wound(Math.round(boss.maxHp * 0.022), { dir: boss.x > x ? 1 : -1, push: 0, stagger: 5, kind: 'choeur' });
        }
      }
      if (clock < 0.5 + length + 0.6) return true;
      sprite.destroy();
      return false;
    } });
  }

  destroy() { this.acts = []; }
}
