// Les menaces des grands moments : les frères du Gardien, les entailles du Chevalier,
// la vague du Dévoreur. Même contrat que threats.js : elles préviennent, puis elles frappent.
import { DEPTH } from '../../data/constants.js';
import { HUE } from '../../data/hues.js';
import { FOE_SHEETS } from '../../art/kit.js';
import { audio } from '../../core/audio.js';
import { spellOf } from '../../art/magie.js';

const overlap = (body, x, y, w, h) => body.right > x && body.x < x + w && body.bottom > y && body.y < y + h;
const FALL = 0.34;           // moment du geste où la masse touche le sol

/** Un frère disparu : il se dresse à sa place, lève sa masse avec les autres, et l'abat. */
export class Specter {
  constructor(scene, x, y, { skin, facing = 1, wind, blow, delay = 1, half = 34, tall = 46, damage = 18, tint = 0xffc45a }) {
    const sheet = FOE_SHEETS[skin], { count, fps } = sheet.anims[blow];
    Object.assign(this, { scene, x, y, skin, blow, delay, half, tall, damage, span: count / fps, clock: 0, struck: false });
    this.sprite = scene.add.sprite(x, y, skin).setOrigin(sheet.ox / sheet.width, sheet.oy / sheet.height).setDepth(DEPTH.props).setFlipX(facing < 0)
      .setBlendMode(Phaser.BlendModes.ADD).setTint(tint).setAlpha(0).play(`${skin}-idle`);
    this.wind = `${skin}-${wind}`;
    this.mark = scene.add.image(x + facing * 20, y - 1, 'glow-menace').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(half / 15, 0.6).setAlpha(0);
    this.x = x + facing * 20;
  }

  update(dt, player, combat) {
    const { scene, sprite, x, y, half } = this;
    this.clock += dt;
    if (this.delay > 0) {
      this.delay -= dt;
      sprite.setAlpha(Math.min(0.6, this.clock * 1.2));
      if (this.delay < 0.55 && this.wind) { sprite.play(this.wind); this.wind = null; }
      this.mark.setAlpha(Math.max(0, 0.85 - this.delay * 1.3));
      if (this.delay <= 0) { sprite.play(`${this.skin}-${this.blow}`); this.clock = 0; }
      return true;
    }
    const t = this.clock / this.span;
    if (t >= FALL && !this.struck) {
      this.struck = true;
      this.mark.setAlpha(0);
      scene.effects.shake(3.4, 0.2);
      for (let i = -2; i <= 2; i++) scene.effects.puffs.emitParticleAt(x + i * half * 0.4, y - 3, 3);
      scene.effects.release(x, y - 6, [0xffc45a, 0xfff4c8], 8, half);
      audio.play('gardien-coup', { near: Math.max(0.25, 0.8 - Math.abs(player.x - x) / 500) });
    }
    if (this.struck && t < FALL + 0.3 && overlap(player.body, x - half, y - this.tall, half * 2, this.tall)) combat.harm(this.damage, x);
    if (t > 1) sprite.setAlpha(Math.max(0, 0.6 - (t - 1) * 1.1));
    return t < 1.55;
  }

  destroy() { this.sprite.destroy(); this.mark.destroy(); }
}

/** Une entaille annoncée : un fil de lumière traverse la salle, puis la lame passe exactement dessus. */
export class Cut {
  constructor(scene, x, y, angle, { delay = 0.8, damage = 20, skin = 'silence', frame = 'thrust', tint = 0xdfe8ff } = {}) {
    Object.assign(this, { scene, x, y, angle, delay, damage, skin, frame, tint, total: delay, clock: 0 });
    this.line = scene.add.graphics().setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD).setPosition(x, y).setRotation(angle);
    this.light = scene.lighting.add({ hue: HUE.lune, x, y, radius: 130, power: 0 });
    audio.play('charge', { near: 0.35, rate: 1.6 });
  }

  #draw(width, alpha) { this.line.clear().fillStyle(this.tint, alpha).fillPoints([[-460, 0], [0, -width], [460, 0], [0, width]].map(([a, b]) => new Phaser.Math.Vector2(a, b)), true); }

  update(dt, player, combat) {
    const { scene, angle, x, y } = this;
    if (this.delay > 0) {
      this.delay -= dt;
      const t = 1 - Math.max(0, this.delay) / this.total;
      this.#draw(0.7 + t * 0.9, 0.25 + t * 0.6);
      this.light.power = t * 0.5;
      if (this.delay <= 0) this.#strike();
      return true;
    }
    this.clock += dt;
    this.#draw(Math.max(0.5, 11 * (1 - this.clock / 0.24)), 1);
    this.light.power = Math.max(0, 1 - this.clock * 3);
    if (this.clock < 0.09) {
      const dx = player.x - x, dy = player.y - 16 - y;
      if (Math.abs(-dx * Math.sin(angle) + dy * Math.cos(angle)) < 13) combat.harm(this.damage, player.x - Math.sign(Math.cos(angle) || 1) * 8);
    }
    return this.clock < 0.24;
  }

  /** Il n'est déjà plus là : on ne voit que ses silhouettes, le long du trait. */
  #strike() {
    const { scene, skin, frame, x, y, angle } = this, sheet = FOE_SHEETS[skin], { start, count } = sheet.anims[frame], dir = Math.cos(angle) < 0 ? -1 : 1;
    for (let i = -2; i <= 2; i++) scene.effects.ghost({ x: x + Math.cos(angle) * i * 74, y: y + Math.sin(angle) * i * 74 + 34, texture: scene.textures.get(skin), frame: { name: start + Math.floor(count * 0.5) }, originX: sheet.ox / sheet.width, originY: sheet.oy / sheet.height, flipX: dir < 0, depth: DEPTH.fx }, this.tint, 0.18 + (i + 2) * 0.09);
    scene.effects.shake(3.4, 0.14);
    scene.effects.burst(x, y, [0xffffff, 0xdfe8ff, 0x8fa0d8], 8);
    audio.play('lame', { rate: 0.9 });
  }

  destroy() { this.line.destroy(); this.scene.lighting.remove(this.light); }
}

/** Une vague faite de voix : elle traverse toute l'arène, et elle se saute. */
export class Tide {
  constructor(scene, x, floor, dir, { speed = 190, damage = 18, height = 42, end } = {}) {
    Object.assign(this, { scene, x, floor, dir, speed, damage, height, end, clock: 0 });
    this.body = scene.add.graphics().setDepth(DEPTH.propsFront);
    // L'écume : une gerbe figée au plus haut, qui bouillonne à l'avant, et une autre dans son dos.
    const foam = spellOf(scene, 'geyser', 'faille');
    this.foam = (foam ? [0, 1] : []).map((i) => scene.add.sprite(x, floor + 3, foam, 9).setOrigin(0.5, 0.8).setDepth(DEPTH.propsFront + 1 - i * 2).setBlendMode(i ? Phaser.BlendModes.NORMAL : Phaser.BlendModes.ADD));
    this.light = scene.lighting.add({ hue: 0xb07cf0, x, y: floor - 24, radius: 110, power: 0.9 });
    audio.play('splash', { near: 0.8, rate: 0.8 });
  }

  update(dt, player, combat) {
    const { scene, dir, floor } = this;
    this.clock += dt;
    this.x += dir * this.speed * dt;
    const left = (this.end - this.x) * dir, swell = Math.min(1, this.clock * 3) * Phaser.Math.Clamp(left / 50, 0, 1), top = this.height * swell;
    if (left <= 0) return false;
    this.light.x = this.x;
    // Trois couches : l'eau, sa lueur, l'écume. La crête penche dans le sens de la course.
    const g = this.body.clear();
    for (const [k, color, alpha] of [[1, 0x1d2f55, 0.95], [0.78, 0x5a4a9c, 0.8], [0.5, 0xb9a2f0, 0.75]]) {
      const points = [new Phaser.Math.Vector2(this.x - dir * 92 * k, floor + 1)];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, h = Math.sin(Math.min(1, t * 1.18) * Math.PI * 0.62) ** 2 * top * k + Math.sin(this.clock * 11 + i) * 1.6 * k;
        points.push(new Phaser.Math.Vector2(Math.round(this.x + dir * (-92 * k + t * 100 * k)), Math.round(floor - Math.max(0, h))));
      }
      points.push(new Phaser.Math.Vector2(this.x + dir * 12 * k, floor + 1));
      g.fillStyle(color, alpha).fillPoints(points, true);
    }
    for (const [i, s] of this.foam.entries()) s.setPosition(Math.round(this.x - dir * (6 + i * 34)), floor + 3).setFrame(11 + Math.floor(this.clock * 12 + i) % 2).setScale(1.15 - i * 0.2, Math.max(0.05, swell * (1.25 - i * 0.3))).setFlipX(Math.floor(this.clock * 6) % 2 === 1);
    const { effects } = scene;
    effects.drops.emitParticleAt(this.x + dir * 4, floor - top, 1);
    if (Math.random() < 0.6) effects.release(this.x - dir * Math.random() * 40, floor - top * Math.random(), [0xf2e4ff, 0xb07cf0, 0x7fe3d8], 1);
    if (swell > 0.7 && overlap(player.body, this.x - 17, floor - top + 7, 28, top)) combat.harm(this.damage, this.x - dir * 10);
    return true;
  }

  destroy() { this.body.destroy(); for (const s of this.foam) s.destroy(); this.scene.lighting.remove(this.light); }
}
