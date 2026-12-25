// Les menaces qui n'appartiennent plus à celui qui les a lancées : ondes de choc,
// cercles de son, chutes de pierre, racines, rayons. Combat les fait avancer ;
// `update` renvoie faux quand c'est fini. Toutes préviennent avant de faire mal.
import { DEPTH, TILE } from '../../data/constants.js';
import { place } from '../../art/kit.js';
import { audio } from '../../core/audio.js';
import { HALO } from '../../art/fx.js';

const overlap = (body, x, y, w, h) => body.right > x && body.x < x + w && body.bottom > y && body.y < y + h;
const near = (scene, x, y) => Math.max(0, 1 - Math.hypot(scene.player.x - x, scene.player.y - y) / 460);

/** Premier sol de pierre sous un point, en pixels. */
export function floorUnder(grid, x, y) {
  const tx = Math.floor(x / TILE);
  let ty = Math.floor(y / TILE);
  while (ty < grid.height && !grid.solid(tx, ty)) ty++;
  return ty * TILE;
}
/** Premier plafond au-dessus d'un point, en pixels. */
export function roofOver(grid, x, y) {
  const tx = Math.floor(x / TILE);
  let ty = Math.floor(y / TILE) - 1;
  while (ty > 0 && !grid.solid(tx, ty)) ty--;
  return (ty + 1) * TILE;
}

/** Onde de choc au ras du sol : elle se saute. */
export class Tremor {
  constructor(scene, x, y, dir, { speed = 215, damage = 14, reach = 330, tint = 0xffffff } = {}) {
    Object.assign(this, { scene, x, y, dir, speed, damage, left: reach });
    this.sprite = scene.add.sprite(x, y + 2, 'tremor').setOrigin(0.5, 1).setDepth(DEPTH.propsFront).setFlipX(dir < 0).setTint(tint).play('tremor');
    this.dust = 0;
  }

  update(dt, player, combat) {
    const { scene, dir, y } = this, { grid } = scene.terrain, step = this.speed * dt;
    this.x += dir * step; this.left -= step;
    const tx = Math.floor((this.x + dir * 8) / TILE), ty = Math.floor((y + 4) / TILE);
    if (this.left <= 0 || grid.at(tx, ty) < 0 || grid.solid(tx, ty - 1)) { scene.effects.puffs.emitParticleAt(this.x, y - 4, 6); return false; }
    this.sprite.setPosition(this.x, y + 2).setAlpha(Math.min(1, this.left / 60));
    if ((this.dust -= dt) < 0) { this.dust = 0.05; scene.effects.puffs.emitParticleAt(this.x - dir * 8, y - 3, 1); }
    if (overlap(player.body, this.x - 8, y - 20, 16, 20)) combat.harm(this.damage, this.x - dir * 8);
    return true;
  }

  destroy() { this.sprite.destroy(); }
}

/** Cercle de son qui s'ouvre : on le traverse en esquivant, ou on reste hors de portée. */
export class Halo {
  constructor(scene, x, y, { speed = 140, reach = 140, damage = 13, tint = 0xffffff, start = 8 } = {}) {
    Object.assign(this, { scene, x, y, speed, reach, damage, r: start, struck: false });
    this.sprite = scene.add.sprite(x, y, 'halo').setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD).setTint(tint);
    this.#draw();
  }

  #draw() {
    const { radii } = HALO, i = Math.max(0, radii.findIndex((r) => r >= this.r - 4)), k = this.r > radii.at(-1) ? radii.length - 1 : i;
    this.sprite.setFrame(k).setScale(this.r / radii[k]).setAlpha(Math.min(1, (this.reach - this.r) / 30 + 0.12));
  }

  update(dt, player, combat) {
    this.r += this.speed * dt;
    if (this.r >= this.reach) return false;
    this.#draw();
    const d = Math.hypot(player.x - this.x, player.y - 14 - this.y);
    if (!this.struck && Math.abs(d - this.r) < 12) { const had = combat.sure; if (combat.harm(this.damage, this.x) || (!had && combat.sure)) this.struck = true; }
    return true;
  }

  destroy() { this.sprite.destroy(); }
}

/** Quelque chose tombe du plafond. De la poussière et une lueur au sol le précèdent. */
export class Fall {
  constructor(scene, x, y, { key = 'stalactite-1', delay = 0.75, damage = 16, debris = [0x8a6a58, 0x57413a, 0xc09a78] } = {}) {
    const { grid } = scene.terrain;
    Object.assign(this, { scene, x, key, delay, damage, debris, speed: 0, top: roofOver(grid, x, y), ground: floorUnder(grid, x, y) });
    this.mark = scene.add.image(x, this.ground - 1, 'glow-menace').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(1.6, 0.5).setAlpha(0);
    this.dust = 0;
  }

  update(dt, player, combat) {
    const { scene } = this, { effects } = scene;
    if (this.delay > 0) {
      this.delay -= dt;
      this.mark.setAlpha(Math.min(0.8, this.mark.alpha + dt * 2));
      if ((this.dust -= dt) < 0) { this.dust = 0.07; effects.burst(this.x + (Math.random() - 0.5) * 16, Math.max(this.top + 4, scene.cameras.main.scrollY), this.debris, 1); }
      if (this.delay <= 0) { this.stone = place(scene, this.key, this.x, this.top, DEPTH.propsFront); this.h = this.stone.height * (1 - this.stone.originY); }
      return true;
    }
    this.speed = Math.min(520, this.speed + 950 * dt);
    this.stone.y += this.speed * dt;
    const tip = this.stone.y + this.h;
    if (overlap(player.body, this.x - 10, tip - 28, 20, 28)) combat.harm(this.damage, this.x);
    if (tip < this.ground) return true;
    effects.burst(this.x, this.ground - 8, this.debris, 14);
    effects.puffs.emitParticleAt(this.x, this.ground - 3, 8);
    effects.shake(1.4, 0.12);
    audio.play('eboulis', { near: near(scene, this.x, this.ground) });
    return false;
  }

  destroy() { this.mark.destroy(); this.stone?.destroy(); }
}

/** Ce qui jaillit du sol après l'avoir fait trembler : racine, os, mousse, flamme. */
export class Spike {
  constructor(scene, x, y, { key = 'racine', delay = 0.55, damage = 16, stay = 0.4, sound = 'racine', hue } = {}) {
    Object.assign(this, { scene, x, y, delay, damage, stay, sound, hue, dust: 0 });
    this.sprite = scene.add.sprite(x, y + 2, key, 0).setOrigin(0.5, 1).setDepth(DEPTH.propsFront).setVisible(false).setFlipX(Math.random() < 0.5);
    this.key = key;
    this.mark = scene.add.image(x, y - 1, 'glow-menace').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(1.3, 0.45).setAlpha(0);
  }

  update(dt, player, combat) {
    const { scene, x, y } = this;
    if (this.delay > 0) {
      this.delay -= dt;
      this.mark.setAlpha(Math.min(0.75, this.mark.alpha + dt * 2.4));
      if ((this.dust -= dt) < 0) { this.dust = 0.06; scene.effects.puffs.emitParticleAt(x + (Math.random() - 0.5) * 18, y - 1, 1); }
      if (this.delay > 0) return true;
      this.sprite.setVisible(true).play(this.key);
      this.mark.setVisible(false);
      this.clock = 0;
      if (this.sound) audio.play(this.sound, { near: near(scene, x, y) });
      if (this.hue) this.light = scene.lighting.add({ x, y: y - 26, radius: 84, power: 0.9, hue: this.hue, flicker: 0.1 });
      return true;
    }
    this.clock += dt;
    if (this.clock < this.stay && overlap(player.body, x - 9, y - 56, 18, 56)) combat.harm(this.damage, x);
    if (this.clock > this.stay && !this.back) { this.back = true; this.sprite.playReverse(this.key); }
    return this.clock < this.stay + 0.22;
  }

  destroy() { this.sprite.destroy(); this.mark.destroy(); this.scene.lighting.remove(this.light); }
}

/**
 * Rayon : un fil rouge suit Eon, se fige, puis brûle. `from()` donne sa source ;
 * `sweep` : rotation pendant le tir, vers Eon, en radians par seconde.
 */
export class Beam {
  constructor(scene, from, { aim = 0.7, lock = 0.24, fire = 0.55, turn = 2.4, sweep = 0, damage = 18, angle, tint = 0xffffff, reach = 520 } = {}) {
    const { x, y } = from(), { player } = scene;
    Object.assign(this, { scene, from, aim, lock, fire, turn, sweep, damage, reach, clock: 0, angle: angle ?? Math.atan2(player.y - 14 - y, player.x - x) });
    this.ray = scene.add.image(x, y, 'ray').setOrigin(0, 0.5).setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD).setTint(tint);
    this.end = scene.add.image(x, y, 'glow-menace').setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD).setScale(0.8);
  }

  /** Distance jusqu'au premier mur. */
  #length(x, y) {
    const { grid } = this.scene.terrain, c = Math.cos(this.angle), s = Math.sin(this.angle);
    for (let d = 8; d < this.reach; d += 6) if (grid.solid(Math.floor((x + c * d) / TILE), Math.floor((y + s * d) / TILE))) return d;
    return this.reach;
  }

  update(dt, player, combat) {
    this.clock += dt;
    const { x, y } = this.from(), t = this.clock, { aim, lock, fire, ray } = this, burning = t > aim + lock;
    if (t > aim + lock + fire) return false;
    const want = Math.atan2(player.y - 14 - y, player.x - x), bend = Phaser.Math.Angle.Wrap(want - this.angle), rate = t < aim ? this.turn : burning ? this.sweep : 0;
    this.angle += Phaser.Math.Clamp(bend, -rate * dt, rate * dt);
    const length = this.#length(x, y), c = Math.cos(this.angle), s = Math.sin(this.angle);
    if (burning && !this.lit) { this.lit = true; audio.play('rayon', { near: Math.max(0.4, near(this.scene, x, y)) }); this.scene.effects.shake(2, fire); }
    const thick = burning ? 14 * Math.min(1, (aim + lock + fire - t) * 9) * (0.85 + Math.random() * 0.3) : t < aim ? 1 : Math.floor(t * 30) % 2 ? 2 : 1;
    ray.setPosition(x, y).setRotation(this.angle).setDisplaySize(length, thick).setAlpha(burning ? 1 : 0.35 + 0.5 * (t / (aim + lock)));
    this.end.setPosition(x + c * length, y + s * length).setAlpha(burning ? 1 : 0.4);
    if (!burning) return true;
    if (Math.random() < dt * 60) this.scene.effects.sparks.emitParticleAt(x + c * length, y + s * length, 2);
    const px = player.x - x, py = player.y - 14 - y, along = Phaser.Math.Clamp(px * c + py * s, 0, length);
    if (Math.hypot(px - c * along, py - s * along) < 11) combat.harm(this.damage, x);
    return true;
  }

  destroy() { this.ray.destroy(); this.end.destroy(); }
}
