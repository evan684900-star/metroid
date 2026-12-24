import { PLAYER as P } from '../../data/player.js';
import { DEPTH } from '../../data/constants.js';
import { EON, ARMS } from '../../art/kit.js';
import { Scarf } from '../../life/Scarf.js';
import { input } from '../../core/input.js';
import { save } from '../../core/save.js';
import { audio } from '../../core/audio.js';
import { Movement } from './Movement.js';
import { Arsenal } from './Arsenal.js';
import { Vitals } from './Vitals.js';

const IDLE = { axis: 0, up: false, down: false, downPress: false, run: false, jump: false, jumpHeld: false, dodge: false, dash: false, attack: false, attackHeld: false };

/**
 * Eon. Cette classe assemble ses organes : Movement (déplacements), Arsenal
 * (arme en main), Vitals (vie et Echo). Elle ne connaît ni les ennemis ni les
 * effets : elle prévient par événements, les systèmes écoutent.
 *
 * `script` remplace les commandes pendant une cinématique ; `pose` impose une animation.
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, grid) {
    super(scene, x, y, 'eon', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.player).setOrigin(EON.ox / EON.width, EON.oy / EON.height);
    this.body.setSize(P.body.width, P.body.height, false);
    this.body.setOffset(EON.ox - P.body.width / 2, EON.oy - P.body.height);
    this.body.setMaxVelocity(1000, P.maxFall);

    this.arms = scene.add.sprite(x, y, 'eon-armes', 0).setDepth(DEPTH.player).setOrigin(ARMS.ox / ARMS.width, ARMS.oy / ARMS.height).setVisible(false);
    this.scarf = new Scarf(scene, x, y - 26, DEPTH.player - 1);
    this.facing = 1;
    this.shown = true;
    this.fade = 1;
    this.script = null;
    this.pose = null;
    this.casting = null;       // geste de pouvoir en cours : { pose, time }
    this.safe = 0;             // secondes d'invulnérabilité restantes
    this.guard = null;         // d'où elle vient : 'dodge', 'dash', 'hurt'
    this.once = null;
    this.movement = new Movement(this, grid);
    this.arsenal = new Arsenal(this, this.arms);
    this.arsenal.equip(save.data.weapon);
    this.vitals = new Vitals();
    this.play('eon-idle');
  }

  get grounded() { return this.movement.grounded; }
  get wading() { return this.movement.wading; }
  set wading(on) { this.movement.wading = on; }
  get dropping() { return this.movement.dropping > 0; }
  get phasing() { return this.movement.phasing; }
  get dead() { return this.movement.state === 'dead'; }
  /** Un geste d'arme est engagé : on ne se retourne plus. */
  get committed() { return !!this.arsenal.move || !!this.casting; }
  get rooted() { return !!this.casting; }
  get mobility() { return this.casting ? 0.25 : this.arsenal.mobility; }

  can(power) { return save.data.abilities.includes(power); }
  face(dir) { this.facing = dir; this.setFlipX(dir < 0); this.arms.setFlipX(dir < 0); }
  shield(seconds, guard) { if (seconds > this.safe) { this.safe = seconds; this.guard = guard; } }

  /** Place les pieds d'Eon sur un point du monde. */
  placeAt(x, y) {
    this.body.checkCollision.none = false;
    this.body.moves = true;
    this.body.reset(x, y);
    this.movement.reset();
    this.arsenal.cancel();
    this.casting = null;
    this.scarf.reset(x, y - 26);
  }

  // Deux planches se relaient (mains nues, arme en main) : une seule est visible.
  setVisible(on) { this.shown = on; this.scarf?.setVisible(on); return this.#relay(); }
  setAlpha(a) { this.fade = a; this.scarf?.setAlpha(a); this.arms?.setAlpha(a); return super.setAlpha(a); }
  setDepth(d) { this.arms?.setDepth(d); return super.setDepth(d); }
  #relay() {
    const armed = !!this.arsenal?.active && !this.pose && !this.script;
    this.arms?.setVisible(this.shown && armed);
    return super.setVisible(this.shown && !armed);
  }

  /** Après la physique : l'arme et l'écharpe rejoignent le corps. */
  dress(time, dt) {
    this.arms.setPosition(this.x, this.y);
    this.#relay();
    const armed = this.arms.visible, sheet = armed ? ARMS : EON, frame = armed ? this.arms.frame : this.frame;
    const [nx, ny] = sheet.necks[Number(frame.name)] ?? [sheet.ox, sheet.oy - 26];
    this.scarf.update(time, dt, { x: this.x + (nx - sheet.ox) * (this.flipX ? -1 : 1), y: this.y + ny - sheet.oy }, this.facing);
  }

  readControls() {
    if (this.script) return { ...IDLE, ...this.script };
    const pressed = (a) => input.justPressed(a), down = (a) => input.isDown(a);
    return {
      axis: (down('right') ? 1 : 0) - (down('left') ? 1 : 0),
      up: down('up'), down: down('down'), downPress: pressed('down'),
      run: down('run'),
      jump: pressed('jump'), jumpHeld: down('jump'),
      dodge: pressed('dodge') || input.tapped('run'),
      dash: pressed('dodge') || pressed('run'),
      attack: pressed('attack'), attackHeld: down('attack'),
    };
  }

  step(dt) {
    const c = this.readControls();
    if (this.safe > 0) { this.safe -= dt; if (this.safe <= 0) this.guard = null; }
    if (this.casting && (this.casting.time -= dt) <= 0) this.casting = null;
    this.vitals.step(dt);
    const ready = !this.movement.busy && !this.casting && !this.script;
    if (ready && !this.movement.wall) this.arsenal.step(c, dt); else this.arsenal.wait(c, dt);
    this.movement.step(c, dt);
    this.#animate(c, dt);
    this.#flicker();
  }

  /** Geste de pouvoir : fige la pose un instant. */
  cast(pose, time) { this.arsenal.cancel(); this.casting = { pose, time }; this.playOnce(pose); }

  hurt(amount, dir) {
    this.arsenal.cancel();
    this.casting = null;
    this.shield(P.hurt.safe, 'hurt');
    if (this.vitals.damage(amount) > 0) { this.movement.knock(dir); audio.play('hurt'); this.playOnce('hurt'); return; }
    this.movement.die(dir);
    this.safe = Infinity;
    audio.play('mort');
    this.playOnce('death');
    this.emit('died');
  }

  /** Relance une animation depuis le début, même si c'est déjà la sienne. */
  playOnce(key) { this.play(`eon-${key}`); }

  #animate(c, dt) {
    const key = this.pose ?? this.casting?.pose ?? this.movement.animation(c, dt);
    if (this.anims.currentAnim?.key !== `eon-${key}`) this.playOnce(key);
    this.anims.timeScale = key === 'walk' && this.wading ? 0.7 : 1;
  }

  #flicker() {
    const blink = this.guard === 'hurt' && this.safe > 0 && !this.dead && !this.script;
    const alpha = blink && Math.floor(this.safe * 16) % 2 ? 0.35 : 1;
    if (this.blinking || blink) super.setAlpha(this.fade * alpha), this.arms.setAlpha(this.fade * alpha);
    this.blinking = blink;
  }
}
