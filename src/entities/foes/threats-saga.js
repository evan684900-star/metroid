// Les menaces de Là-haut et de l'Envers : wagonnets, tampons, coups de grisou, geysers de
// braise, portes qui se referment. Mêmes règles que threats.js.
import { DEPTH, TILE } from '../../data/constants.js';
import { HUE } from '../../data/hues.js';
import { place, FOE_SHEETS } from '../../art/kit.js';
import { audio } from '../../core/audio.js';
import { floorUnder, roofOver } from './threats.js';

const ADD = Phaser.BlendModes.ADD;
const overlap = (body, x, y, w, h) => body.right > x && body.x < x + w && body.bottom > y && body.y < y + h;
const near = (scene, x, y) => Math.max(0, 1 - Math.hypot(scene.player.x - x, scene.player.y - y) / 460);

/** Un wagonnet lâché dans la salle. Il traverse. On saute, ou l'on esquive au travers. */
export class Cart {
  constructor(scene, x, floor, dir, { speed = 300, damage = 20, delay = 0.7, reach = 900 } = {}) {
    Object.assign(this, { scene, x, y: floor, dir, speed, damage, delay, left: reach });
    const sheet = FOE_SHEETS.berline;
    this.sprite = scene.add.sprite(x, floor, 'berline').setOrigin(sheet.ox / sheet.width, sheet.oy / sheet.height).setDepth(DEPTH.propsFront).setFlipX(dir < 0).setAlpha(0).play('berline-charge');
    this.light = scene.lighting.add({ x, y: floor - 24, radius: 96, power: 0.9, hue: HUE.flamme });
  }

  update(dt, player, combat) {
    if (this.delay > 0) { this.delay -= dt; this.sprite.setAlpha(Math.min(1, this.sprite.alpha + dt * 2)); if (Math.random() < dt * 30) this.scene.effects.sparks.emitParticleAt(this.x, this.y - 3, 1); return true; }
    const step = this.speed * dt;
    this.x += this.dir * step; this.left -= step;
    this.sprite.setX(this.x);
    this.light.x = this.x + this.dir * 20;
    if (Math.random() < dt * 40) this.scene.effects.sparks.emitParticleAt(this.x - this.dir * 18, this.y - 2, 1);
    if (overlap(player.body, this.x - 24, this.y - 32, 48, 32)) combat.harm(this.damage, this.x - this.dir * 20);
    const wall = this.scene.terrain.grid.solid(Math.floor((this.x + this.dir * 24) / TILE), Math.floor((this.y - 12) / TILE));
    if (!wall && this.left > 0) return true;
    this.scene.effects.burst(this.x, this.y - 16, [0xffe0a8, 0x8a98a8, 0x2a303c], 18, -this.dir);
    this.scene.effects.shake(2.4, 0.18);
    audio.play('fracas', { near: near(this.scene, this.x, this.y) });
    return false;
  }

  destroy() { this.sprite.destroy(); this.scene.lighting.remove(this.light); }
}

/** Le tampon : une ombre rouge au sol, puis tout le poids d'une décision. */
export class Stamp {
  constructor(scene, x, y, { delay = 0.8, damage = 22, width = 62, follow = 0 } = {}) {
    Object.assign(this, { scene, x, delay, total: delay, damage, width, follow, stay: 0.5 });
    this.floor = floorUnder(scene.terrain.grid, x, y);
    this.mark = scene.add.image(x, this.floor - 1, 'glow-menace').setBlendMode(ADD).setDepth(DEPTH.glow).setScale(width / 24, 0.5).setAlpha(0);
    this.seal = scene.add.image(x, this.floor - 96, 'tampon').setDepth(DEPTH.propsFront + 2).setAlpha(0).setScale(width / 44);
    this.lift = 96 - Math.max(0, width / 44 - 1.5) * 34;        // les très larges pendent plus bas : on doit pouvoir lire au-dessus
  }

  update(dt, player, combat) {
    const { scene } = this;
    if (this.delay > 0) {
      this.delay -= dt;
      const t = 1 - this.delay / this.total;
      if (t < 0.55 && this.follow) this.x += Phaser.Math.Clamp(player.x - this.x, -this.follow * dt, this.follow * dt);
      this.mark.setX(this.x).setAlpha(0.8 * t);
      this.seal.setPosition(this.x, this.floor - this.lift - 10 * t).setAlpha(Math.min(1, t * 1.6));
      if (this.delay > 0) return true;
      this.seal.setY(this.floor - 9);
      scene.effects.shake(3.2, 0.2);
      scene.effects.burst(this.x, this.floor - 8, [0xc4283c, 0x7a1828, 0xf4e0d0], 16);
      scene.effects.puffs.emitParticleAt(this.x, this.floor - 3, 10);
      audio.play('tampon', { near: Math.max(0.4, near(scene, this.x, this.floor)) });
      if (overlap(player.body, this.x - this.width / 2, this.floor - 60, this.width, 60)) combat.harm(this.damage, this.x);
      return true;
    }
    this.stay -= dt;
    this.seal.setAlpha(Math.max(0, this.stay * 2));
    this.mark.setAlpha(Math.max(0, this.stay));
    return this.stay > 0;
  }

  destroy() { this.mark.destroy(); this.seal.destroy(); }
}

/** Un coup de grisou : l'air bleuit en rond, l'oiseau se tait, puis tout part. */
export class Blast {
  constructor(scene, x, y, { delay = 0.95, radius = 54, damage = 24, drift = 0 } = {}) {
    Object.assign(this, { scene, x, y, delay, total: delay, radius, damage, drift });
    this.sprite = scene.add.sprite(x, y, 'souffle-bleu').setBlendMode(ADD).setDepth(DEPTH.fx).setAlpha(0).setScale(radius / 14).play('souffle-bleu');
    this.light = scene.lighting.add({ x, y, radius: radius * 1.6, power: 0, hue: HUE.lune });
  }

  update(dt, player, combat) {
    const { scene } = this, { effects } = scene;
    this.delay -= dt;
    const t = 1 - Math.max(0, this.delay) / this.total;
    if (this.drift) { this.x += Phaser.Math.Clamp(player.x - this.x, -this.drift * dt, this.drift * dt); this.y += Phaser.Math.Clamp(player.y - 16 - this.y, -this.drift * dt, this.drift * dt); }
    this.sprite.setPosition(this.x, this.y).setAlpha(0.16 + 0.5 * t * t);
    Object.assign(this.light, { x: this.x, y: this.y, power: t });
    if (this.delay > 0) { if (Math.random() < dt * 24 * t) { const a = Math.random() * 6.3; effects.release(this.x + Math.cos(a) * this.radius, this.y + Math.sin(a) * this.radius, [0x9fc4ff, 0x4a78ff], 1); } return true; }
    effects.ring(this.x, this.y, 'glow-menace', this.radius / 14);
    effects.burst(this.x, this.y, [0xfff6d0, 0xffd070, 0xff8a34, 0xd8402c], 24);
    effects.release(this.x, this.y, [0xfff6d0, 0xff8a34], 14, this.radius);
    effects.shake(2.6, 0.2);
    audio.play('coup-de-grisou', { near: Math.max(0.35, near(scene, this.x, this.y)) });
    if (Math.hypot(player.x - this.x, player.y - 14 - this.y) < this.radius) combat.harm(this.damage, this.x);
    return false;
  }

  destroy() { this.sprite.destroy(); this.scene.lighting.remove(this.light); }
}

/** Le terril tousse : une fissure rougeoie, puis une colonne de braise. */
export class Geyser {
  constructor(scene, x, y, { delay = 0.8, burn = 0.7, damage = 20, height = 130, width = 26 } = {}) {
    Object.assign(this, { scene, x, y, delay, total: delay, burn, damage, height, width });
    this.mark = scene.add.image(x, y - 1, 'glow-warm').setBlendMode(ADD).setDepth(DEPTH.glow).setScale(1.6, 0.6).setAlpha(0);
    this.light = scene.lighting.add({ x, y: y - 30, radius: 110, power: 0, hue: HUE.braise, mist: 1.4 });
  }

  update(dt, player, combat) {
    const { scene, x, y } = this, { effects } = scene;
    if (this.delay > 0) {
      this.delay -= dt;
      const t = 1 - this.delay / this.total;
      this.mark.setAlpha(t);
      this.light.power = t * 0.6;
      if (Math.random() < dt * 30 * t) effects.release(x, y - 4, [0xffd070, 0xf07030], 1, this.width);
      if (this.delay <= 0) { audio.play('coup-de-grisou', { near: 0.6 * near(scene, x, y), rate: 1.4 }); effects.shake(2, 0.2); }
      return true;
    }
    this.burn -= dt;
    this.light.power = 1.2 * Math.min(1, this.burn * 4);
    for (let i = 0; i < 5; i++) effects.release(x + (Math.random() - 0.5) * this.width, y - Math.random() * this.height, [0xfff0c0, 0xffb040, 0xf06a2a, 0xa0301c], 1, 6);
    effects.sparks.emitParticleAt(x, y - 6, 2);
    if (this.burn > 0.1 && overlap(player.body, x - this.width / 2, y - this.height, this.width, this.height + 10)) combat.harm(this.damage, x);
    return this.burn > 0;
  }

  destroy() { this.mark.destroy(); this.scene.lighting.remove(this.light); }
}

/** Deux portes, une de chaque côté, et le bruit qu'elles font en se rejoignant. */
export class Shut {
  constructor(scene, x, floor, { delay = 0.75, gap = 96, damage = 26 } = {}) {
    Object.assign(this, { scene, x, y: floor, delay, total: delay, gap, damage, stay: 0.4 });
    this.doors = [-1, 1].map((s) => place(scene, 'porte-seule', x + s * gap, floor, DEPTH.propsFront + 1).setFlipX(s > 0).setAlpha(0));
    this.speed = 0;
    this.off = gap;
  }

  update(dt, player, combat) {
    const { scene, x } = this, tall = this.doors[0].height * 0.9;
    if (this.delay > 0) {
      this.delay -= dt;
      const t = 1 - this.delay / this.total;
      this.doors.forEach((d, i) => d.setAlpha(Math.min(1, t * 2)).setX(x + (i ? 1 : -1) * (this.gap + 10 * t) + (Math.random() - 0.5) * 2 * t));
      this.off = this.gap + 10;
      return true;
    }
    if (this.off > 16) {
      this.speed += 1500 * dt;
      this.off = Math.max(16, this.off - this.speed * dt);
      this.doors.forEach((d, i) => d.setX(x + (i ? 1 : -1) * this.off));
      if (this.off > 16) return true;
      scene.effects.shake(4, 0.24);
      scene.effects.puffs.emitParticleAt(x, this.y - 3, 12);
      audio.play('porte', { near: Math.max(0.4, near(scene, x, this.y)) });
      if (overlap(player.body, x - 26, this.y - tall, 52, tall)) combat.harm(this.damage, x);
      return true;
    }
    this.stay -= dt;
    for (const d of this.doors) d.setAlpha(Math.max(0, this.stay * 2.5));
    return this.stay > 0;
  }

  destroy() { for (const d of this.doors) d.destroy(); }
}

/** Une main sort du plafond ou du sol, et se referme là où tu étais. */
export class Clutch {
  constructor(scene, x, y, { roof = false, delay = 0.7, damage = 20, reach = 74 } = {}) {
    const { grid } = scene.terrain;
    Object.assign(this, { scene, x, roof, delay, total: delay, damage, reach, clock: 0 });
    this.edge = roof ? roofOver(grid, x, y) : floorUnder(grid, x, y);
    this.mark = scene.add.image(x, this.edge + (roof ? 1 : -1), 'glow-rift').setBlendMode(ADD).setDepth(DEPTH.glow).setScale(1.5, 0.5).setAlpha(0);
    this.hand = place(scene, 'main-tendue', x, this.edge, DEPTH.propsFront).setVisible(false);
    if (roof) this.hand.setFlipY(true).setOrigin(this.hand.originX, 1 - this.hand.originY);
  }

  update(dt, player, combat) {
    const { scene, x, edge, roof } = this, way = roof ? 1 : -1;
    if (this.delay > 0) {
      this.delay -= dt;
      this.mark.setAlpha(0.85 * (1 - this.delay / this.total));
      if (Math.random() < dt * 24) scene.effects.release(x, edge + way * 4, [0xa89cdc, 0x6f63b4], 1, 14);
      if (this.delay <= 0) { this.hand.setVisible(true); audio.play('agrippe', { near: near(scene, x, edge) }); }
      return true;
    }
    this.clock += dt;
    const out = Math.min(1, this.clock * 9) * Math.min(1, Math.max(0, 0.75 - this.clock) * 6), tall = this.hand.height;
    this.hand.setY(edge - way * tall * (1 - out));
    if (out > 0.6 && this.clock < 0.5 && overlap(player.body, x - 13, roof ? edge : edge - this.reach, 26, this.reach)) combat.harm(this.damage, x);
    return this.clock < 0.8;
  }

  destroy() { this.mark.destroy(); this.hand.destroy(); }
}
