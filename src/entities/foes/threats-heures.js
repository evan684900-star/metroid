// Les menaces de la treizième heure : linge, rouages, aiguilles, fils, gestes qui restent
// dans l'air. Mêmes règles que threats.js. Celles qui ont `torn` se déchirent d'un coup de lame.
import { DEPTH, TILE } from '../../data/constants.js';
import { audio } from '../../core/audio.js';
import { HUE } from '../../data/hues.js';
import { floorUnder, roofOver } from './threats.js';

const ADD = Phaser.BlendModes.ADD;
const crosses = (body, x, y, w, h) => body.right > x && body.x < x + w && body.bottom > y && body.y < y + h;
const near = (scene, x, y) => Math.max(0.1, 1 - Math.hypot(scene.player.x - x, scene.player.y - y) / 460);

/** Un drap mouillé, plaqué par le vent. On saute par-dessus, on passe dessous, ou on le déchire. */
export class Sheet {
  constructor(scene, x, y, dir, { speed = 170, damage = 15, reach = 760, tint = 0xffffff } = {}) {
    Object.assign(this, { scene, x, y, dir, speed, damage, left: reach, clock: Math.random() * 6 });
    this.base = y;
    this.sprite = scene.add.sprite(x, y, 'drap').setDepth(DEPTH.propsFront).setFlipX(dir < 0).setTint(tint).setAlpha(0).play('drap');
  }

  get area() { return new Phaser.Geom.Rectangle(this.x - 20, this.y - 15, 40, 30); }

  update(dt, player, combat) {
    if (this.over) return false;
    this.clock += dt;
    this.speed += 60 * dt;
    this.x += this.dir * this.speed * dt; this.left -= this.speed * dt;
    this.y = this.base + Math.sin(this.clock * 4.2) * 7;
    this.sprite.setPosition(this.x, this.y).setAlpha(Math.min(1, this.sprite.alpha + dt * 5, this.left / 50));
    if (Math.random() < dt * 9) this.scene.effects.drops.emitParticleAt(this.x, this.y + 14, 1);
    if (this.left <= 0) return false;
    if (crosses(player.body, this.x - 15, this.y - 11, 30, 22) && combat.harm(this.damage, this.x - this.dir * 20)) this.torn(this.dir);
    return true;
  }

  torn(dir) {
    this.over = true;
    const { effects } = this.scene;
    for (let i = 0; i < 3; i++) effects.burst(this.x + (i - 1) * 12, this.y, [0xf6faf0, 0x9aa6b8, 0xcfe6e4], 7, dir);
    audio.play('ronces', { near: 0.7, rate: 1.3 });
  }

  destroy() { this.sprite.destroy(); }
}

/** Une roue dentée lancée au ras du sol. Elle rebondit contre les murs avant de se fendre. */
export class Cog {
  constructor(scene, x, floor, dir, { speed = 230, bounces = 1, damage = 18, field } = {}) {
    Object.assign(this, { scene, x, floor, dir, speed, bounces, damage, field, turn: 0 });
    this.r = 15;
    this.hop = -120;
    this.y = floor - this.r - 40;
    this.sprite = scene.add.sprite(x, this.y, 'roue-folle', 0).setDepth(DEPTH.propsFront);
  }

  update(dt, player, combat) {
    const { scene, r } = this, { effects, terrain: { grid } } = scene;
    this.x += this.dir * this.speed * dt;
    this.hop += 900 * dt;
    this.y += this.hop * dt;
    if (this.y > this.floor - r) { if (this.hop > 160) audio.play('hit-fer', { near: near(scene, this.x, this.y) * 0.6, rate: 0.8 }); this.y = this.floor - r; this.hop = this.hop > 120 ? -this.hop * 0.34 : 0; }
    this.turn += this.dir * this.speed / r * dt;
    // Huit dents : tourner d'une dent, c'est ne pas avoir bougé.
    this.sprite.setPosition(this.x, this.y).setFrame(Math.floor(Phaser.Math.Wrap(this.turn / (Math.PI / 4), 0, 1) * 6) % 6);
    if (!this.hop && Math.random() < dt * 40) effects.sparks.emitParticleAt(this.x - this.dir * 8, this.floor - 2, 1);
    const ahead = Math.floor((this.x + this.dir * r) / TILE), wall = grid.solid(ahead, Math.floor((this.floor - 8) / TILE)) || (this.field && (this.dir > 0 ? this.x + r > this.field.right : this.x - r < this.field.left));
    if (wall) {
      effects.shake(1.4, 0.12);
      effects.burst(this.x + this.dir * r, this.y, [0xffe0a8, 0xb07a40, 0x5a3a24], 10, -this.dir);
      audio.play('hit-fer', { near: near(scene, this.x, this.y) });
      if (this.bounces-- <= 0) { effects.burst(this.x, this.y, [0xffe0a8, 0xb07a40, 0x5a3a24], 18); return false; }
      this.dir *= -1;
      this.hop = -150;
    }
    if (crosses(player.body, this.x - 11, this.y - 11, 22, 24)) combat.harm(this.damage, this.x);
    return true;
  }

  destroy() { this.sprite.destroy(); }
}

/** Une aiguille d'horloge suspendue dans l'air. Elle vise jusqu'au dernier moment, puis part tout droit. */
export class Needle {
  constructor(scene, x, y, { delay = 0.8, lock = 0.22, speed = 460, damage = 14, angle, track = null } = {}) {
    const { player } = scene;
    Object.assign(this, { scene, x, y, delay, lock, speed, damage, track, life: 1.6, angle: angle ?? Math.atan2(player.y - 12 - y, player.x - x) });
    this.fixed = angle !== undefined;
    this.sprite = scene.add.image(x, y, 'aiguille').setDepth(DEPTH.fx + 1).setRotation(this.angle).setAlpha(0);
    this.halo = scene.add.image(x, y, 'glow-rune').setBlendMode(ADD).setDepth(DEPTH.glow).setAlpha(0);
  }

  update(dt, player, combat) {
    const { scene, sprite } = this;
    if (this.delay > 0) {
      this.delay -= dt;
      if (this.track) { this.x = player.x + this.track.x; this.y = player.y - 14 + this.track.y; }
      if (!this.fixed && this.delay > this.lock) this.angle = Math.atan2(player.y - 12 - this.y, player.x - this.x);
      else if (this.track) this.track = null;                       // le cadran se fige avant de tirer
      const eager = this.delay < this.lock ? -3 * (1 - this.delay / this.lock) : 0;
      sprite.setPosition(this.x + Math.cos(this.angle) * eager, this.y + Math.sin(this.angle) * eager).setRotation(this.angle).setAlpha(Math.min(1, sprite.alpha + dt * 5));
      this.halo.setPosition(this.x, this.y).setAlpha(this.delay < this.lock ? 0.9 : 0.35 * sprite.alpha);
      if (this.delay <= 0) audio.play('swing-lance', { near: near(scene, this.x, this.y) * 0.5, rate: 1.4 });
      return true;
    }
    this.life -= dt;
    this.x += Math.cos(this.angle) * this.speed * dt; this.y += Math.sin(this.angle) * this.speed * dt;
    sprite.setPosition(this.x, this.y);
    this.halo.setVisible(false);
    if (Math.random() < dt * 30) scene.effects.sparks.emitParticleAt(this.x, this.y, 1);
    const tipX = this.x + Math.cos(this.angle) * 12, tipY = this.y + Math.sin(this.angle) * 12;
    if (scene.terrain.grid.solid(Math.floor(tipX / TILE), Math.floor(tipY / TILE))) { scene.effects.burst(tipX, tipY, [0xffe0a8, 0x8a5a3a, 0xffffff], 6); return false; }
    if (crosses(player.body, tipX - 5, tipY - 5, 10, 10) && combat.harm(this.damage, this.x)) return false;
    return this.life > 0;
  }

  destroy() { this.sprite.destroy(); this.halo.destroy(); }
}

/** Un fil tendu du plafond au sol. Il brille, puis il coupe. */
export class Thread {
  constructor(scene, x, y, { delay = 0.75, stay = 0.32, damage = 16 } = {}) {
    const { grid } = scene.terrain;
    Object.assign(this, { scene, x, delay, wait: delay, stay, damage });
    this.floor = floorUnder(grid, x, y);
    this.top = Math.max(roofOver(grid, x, y), scene.arena?.field.top ?? 0);
    this.line = scene.add.rectangle(Math.round(x), this.top, 1, 1, 0xf6e6c0, 1).setOrigin(0.5, 0).setDepth(DEPTH.propsFront);
    this.core = scene.add.rectangle(Math.round(x), this.top, 7, this.floor - this.top, 0xff7a8a, 1).setOrigin(0.5, 0).setDepth(DEPTH.glow).setBlendMode(ADD).setAlpha(0);
    this.mark = scene.add.image(x, this.floor - 1, 'glow-menace').setBlendMode(ADD).setDepth(DEPTH.glow).setScale(1.1, 0.4).setAlpha(0);
  }

  update(dt, player, combat) {
    const { scene } = this, long = this.floor - this.top;
    this.delay -= dt;
    if (this.delay > 0) {
      const t = 1 - this.delay / this.wait;
      this.line.setSize(1, long * Math.min(1, t * 2.2)).setAlpha(0.25 + 0.5 * t);
      this.mark.setAlpha(t * 0.8);
      return true;
    }
    if (!this.cut) {
      this.cut = true;
      this.line.setSize(3, long).setAlpha(1);
      this.mark.setVisible(false);
      audio.play('lame', { near: near(scene, this.x, player.y) * 0.45, rate: 1.5 });
      for (let i = 0; i < 5; i++) scene.effects.sparks.emitParticleAt(this.x, this.floor - 2, 1);
    }
    const k = Math.max(0, 1 + this.delay / this.stay);
    this.line.setAlpha(k);
    this.core.setAlpha(k * 0.7).setSize(3 + 6 * k, long);
    if (k > 0.35 && crosses(player.body, this.x - 4, this.top, 8, long)) combat.harm(this.damage, this.x);
    return k > 0;
  }

  destroy() { this.line.destroy(); this.core.destroy(); this.mark.destroy(); }
}

/** Une onde qui avance d'un bloc : celle qu'Eon savait lancer, avant. */
export class Surge {
  constructor(scene, x, y, dir, { speed = 250, damage = 18, reach = 420, tint = 0xffd890 } = {}) {
    Object.assign(this, { scene, x, y, dir, speed, damage, left: reach });
    this.sprite = scene.add.sprite(x, y - 26, 'wave').setDepth(DEPTH.fx).setFlipX(dir < 0).setTint(tint).play('wave');
    this.light = scene.lighting.add({ x, y: y - 26, radius: 90, power: 0.8, hue: HUE.flamme });
  }

  update(dt, player, combat) {
    const step = this.speed * dt;
    this.x += this.dir * step; this.left -= step;
    this.sprite.setX(this.x).setAlpha(Math.min(1, this.left / 70));
    this.light.x = this.x;
    if (this.left <= 0 || this.scene.terrain.grid.solid(Math.floor((this.x + this.dir * 14) / TILE), Math.floor((this.y - 20) / TILE))) return false;
    if (crosses(player.body, this.x - 9, this.y - 46, 18, 44)) combat.harm(this.damage, this.x - this.dir * 20);
    return true;
  }

  destroy() { this.sprite.destroy(); this.scene.lighting.remove(this.light); }
}

/**
 * Un geste resté dans l'air : la silhouette attend `delay`, puis refait `blow` là où il
 * a été donné. Elle se lit de loin ; il suffit de ne plus y être.
 */
export class Remembrance {
  constructor(scene, foe, blow, { x = foe.x, y = foe.y, facing = foe.facing, delay = 0.7, tint = 0x8fb8ff, power = 0.7, pose } = {}) {
    const { count, fps } = foe.sheet.anims[blow.anim];
    Object.assign(this, { scene, foe, blow, x, y, facing, delay, wait: delay, power, clock: 0, length: count / fps / (blow.pace ?? 1) });
    this.sprite = scene.add.sprite(x, y, foe.skin).setOrigin(foe.originX, foe.originY).setFlipX(facing < 0).setDepth(DEPTH.player - 3).setTint(tint).setTintMode(Phaser.TintModes.FILL).setAlpha(0);
    this.sprite.play(`${foe.skin}-${pose ?? blow.anim}`);
    if (!pose) this.sprite.anims.pause(); 
    scene.effects.ring(x, y - 30, 'glow-cold', 0.8);
  }

  update(dt, player, combat) {
    const { sprite, blow } = this;
    if ((this.delay -= dt) > 0) { sprite.setAlpha(0.18 + 0.4 * (1 - this.delay / this.wait)); return true; }
    if (!this.going) { this.going = true; sprite.play(`${this.foe.skin}-${blow.anim}`).setAlpha(0.8); sprite.anims.timeScale = blow.pace ?? 1; if (blow.sound) audio.play(blow.sound, { near: near(this.scene, this.x, this.y) * 0.6 }); }
    this.clock += dt;
    const t = this.clock / this.length;
    if (blow.lunge) { this.x += this.facing * blow.lunge * Math.exp(-(blow.drag ?? 4) * this.clock) * dt; sprite.setX(this.x); }
    if (!this.struck && t >= blow.hit[0] && t <= blow.hit[1]) this.struck = combat.foeStrike({ x: this.x, y: this.y, facing: this.facing, dead: true }, { box: blow.box, damage: Math.round(blow.damage * this.power) });
    sprite.setAlpha(Math.max(0, 0.8 * (1.25 - t)));
    return t < 1.2;
  }

  destroy() { this.sprite.destroy(); }
}
