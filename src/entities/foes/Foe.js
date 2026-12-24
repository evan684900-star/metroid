import { TILE, DEPTH } from '../../data/constants.js';
import { FOES } from '../../data/foes.js';
import { FOE_SHEETS } from '../../art/kit.js';
import { settings } from '../../core/settings.js';
import { audio } from '../../core/audio.js';

/**
 * Un ennemi. Cette classe gère ce qu'ils ont tous : vie, équilibre, recul,
 * regard, mort. Chaque espèce décrit son comportement dans `think`, et ses
 * états par `enter(nom, animation)`.
 */
export class Foe extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, kind, tx, ty) {
    const sheet = FOE_SHEETS[kind], stats = FOES[kind], [w, h] = stats.body;
    super(scene, tx * TILE, ty * TILE, kind, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.kind = kind;
    this.sheet = sheet;
    this.stats = stats;
    this.home = { x: this.x, y: this.y };
    this.setDepth(DEPTH.player - 2).setOrigin(sheet.ox / sheet.width, sheet.oy / sheet.height);
    this.body.setSize(w, h, false).setOffset(sheet.ox - w / 2, sheet.oy - h).setMaxVelocity(600, 460);
    this.maxHp = Math.round(stats.hp * settings.difficulty.hp);
    this.hp = this.maxHp;
    this.trail = this.hp;          // barre blanche qui rattrape la rouge
    this.poise = stats.poise;
    this.touch = stats.touch;
    this.touchPower = 1;
    this.barTime = 0;
    this.rest = 0.4 + Math.random() * 0.6;
    this.noticed = false;
    this.dead = false;
    this.gone = false;
    this.clock = 0;
    this.facing = Math.random() < 0.5 ? -1 : 1;
    this.face(this.facing);
    this.enter('patrol', 'idle');
    this.anims.setProgress(Math.random());
  }

  get combat() { return this.scene.combat; }
  get grid() { return this.scene.terrain.grid; }
  get attacking() { return ['wind', 'strike'].includes(this.state); }
  get stunned() { return this.state === 'stunned'; }

  face(dir) { this.facing = dir; this.setFlipX(dir < 0); }
  enter(state, anim) { this.state = state; this.clock = 0; if (anim) this.show(anim, true); }
  show(anim, restart = false) { const key = `${this.kind}-${anim}`; if (restart || this.anims.currentAnim?.key !== key) this.play(key); }

  /** Loin de l'écran, il attend. */
  sleep() { this.body.setVelocity(0, 0); if (this.body.allowGravity) this.body.setGravityY(0); }

  step(dt, player) {
    this.clock += dt;
    this.barTime -= dt;
    this.trail = Math.max(this.hp, this.trail - this.maxHp * dt * 0.7);
    if (this.flash > 0 && (this.flash -= dt) <= 0) this.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    if (this.dead) { this.#rot(dt); return; }
    if (this.state !== 'stunned' && this.poise < this.stats.poise) this.poise = Math.min(this.stats.poise, this.poise + dt * this.stats.poise * 0.16);
    this.rest -= dt * settings.difficulty.pace;
    const dx = player.x - this.x, dy = player.y - this.y;
    this.gap = { x: Math.abs(dx), y: Math.abs(dy), dir: Math.sign(dx) || 1, dx, dy };
    const sees = !player.dead && !player.script && Math.hypot(dx, dy) < this.stats.sight * (this.noticed ? 1.5 : 1) && this.#clear(player);
    if (sees && !this.noticed) { this.noticed = true; this.rest = Math.max(this.rest, 0.35); this.notice(); }
    if (!sees && this.noticed && this.clock > 2.5) this.noticed = false;
    this.think(dt, player, this.gap);
  }

  /** Rien de solide entre lui et Eon. */
  #clear(player) {
    const x0 = this.x, y0 = this.y - this.stats.body[1] * 0.7, x1 = player.x, y1 = player.y - 14, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 12);
    for (let i = 1; i < n; i++) if (this.grid.solid(Math.floor((x0 + (x1 - x0) * i / n) / TILE), Math.floor((y0 + (y1 - y0) * i / n) / TILE))) return false;
    return true;
  }

  /** Vide ou mur juste devant ses pattes. */
  blockedAhead(dir) {
    const reach = this.stats.body[0] / 2 + 5, tx = Math.floor((this.x + dir * reach) / TILE), ty = Math.floor((this.y + 4) / TILE);
    return this.grid.at(tx, ty) < 0 || this.grid.solid(tx, ty - 1) || (dir > 0 ? this.body.blocked.right : this.body.blocked.left);
  }

  notice() {}
  think() {}

  /** Une lueur rouge et une image : le coup part dans un instant. */
  warn(dx = 0, dy = -20) {
    this.scene.effects.ring(this.x + dx * this.facing, this.y + dy, 'glow-menace', 2);
  }

  /** Encaisse un coup d'Eon. Renvoie vrai s'il en meurt. */
  wound(amount, { dir, push, stagger }) {
    this.hp = Math.max(0, this.hp - amount);
    this.barTime = 5;
    this.noticed = true;
    this.flash = 0.07;
    this.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    if (this.hp <= 0) { this.#die(dir); return true; }
    this.poise -= stagger;
    if (this.poise <= 0 && this.state !== 'stunned') {
      this.enter('stunned', 'hurt');
      this.stunFor = this.stats.steady;
      if (this.stats.elite) { this.scene.effects.slow(0.25, 0.4); this.scene.effects.ring(this.x, this.y - 30, 'glow-warm', 1.2); }
      this.knocked(dir, push);
    } else if (!this.stats.armor) this.knocked(dir, push);
    else if (this.body.blocked.down) this.body.velocity.x += dir * push * 0.25;
    return false;
  }

  knocked(dir, push) { this.body.setVelocity(dir * push, this.stats.elite ? 0 : -60); }

  /** À appeler dans `think` : vrai tant qu'il est sonné. */
  reeling(dt) {
    if (this.state !== 'stunned') return false;
    this.body.setVelocityX(this.body.velocity.x * Math.exp(-6 * dt));
    if (this.clock < this.stunFor) return true;
    this.poise = this.stats.poise;
    this.rest = Math.min(this.rest, 0.25);
    this.enter('patrol', 'idle');
    return false;
  }

  #die(dir) {
    this.dead = true;
    this.enter('dead', 'death');
    this.body.setVelocity(dir * (this.stats.elite ? 20 : 90), this.stats.elite ? 0 : -80);
    this.died?.();
  }

  #rot(dt) {
    this.body.setVelocityX(this.body.velocity.x * Math.exp(-5 * dt));
    if (this.clock < 1.5) return;
    this.setAlpha(Math.max(0, 1 - (this.clock - 1.5) * 1.6));
    if (this.alpha <= 0) this.gone = true;
  }

  sound(name, near = 1) {
    const d = Math.hypot(this.scene.player.x - this.x, this.scene.player.y - this.y);
    audio.play(name, { near: near * Math.max(0.15, 1 - d / 420) });
  }
}
