import { PLAYER as P } from '../../data/player.js';
import { DEPTH } from '../../data/constants.js';
import { EON, ARMS, CARRY } from '../../art/kit.js';
import { armed } from '../../art/outfit.js';
import { piece } from '../../data/wardrobe.js';
import { Scarf } from '../../life/Scarf.js';
import { Hat } from '../../life/Hat.js';
import { Aura } from '../../life/Aura.js';
import { Shed } from '../../life/Shed.js';
import { MANNERS, hatManners } from '../../data/manners.js';
import { Sail } from '../../life/Sail.js';
import { input } from '../../core/input.js';
import { save } from '../../core/save.js';
import { settings } from '../../core/settings.js';
import { audio } from '../../core/audio.js';
import { Movement } from './Movement.js';
import { Arsenal } from './Arsenal.js';
import { Vitals } from './Vitals.js';

const IDLE = { axis: 0, up: false, down: false, downPress: false, run: false, jump: false, jumpHeld: false, dodge: false, dash: false, hook: false, attack: false, attackHeld: false, ease: 1 };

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

    this.arms = scene.add.sprite(x, y, 'eon', 0).setDepth(DEPTH.player).setVisible(false);
    this.scarf = new Scarf(scene, x, y - 26, DEPTH.player - 1);
    this.hat = new Hat(scene, DEPTH.player);
    this.aura = new Aura(scene);
    this.sheds = { manteau: new Shed(scene, DEPTH.player - 1), aureole: new Shed(scene, DEPTH.player), coiffe: new Shed(scene, DEPTH.player + 1) };
    this.sail = new Sail(scene, DEPTH.player - 1);
    this.wind = { lift: 0, side: 0 };
    this.facing = 1;
    this.shown = true;
    this.fade = 1;
    this.script = null;
    this.pose = null;
    this.mending = false;      // il se soigne : les directions attendent
    this.casting = null;       // geste de pouvoir en cours : { pose, time }
    this.safe = 0;             // secondes d'invulnérabilité restantes
    this.guard = null;         // d'où elle vient : 'dodge', 'dash', 'hurt'
    this.perch = null;         // corps mobile ou fragile sous ses pieds
    this.movement = new Movement(this, grid);
    this.arsenal = new Arsenal(this);
    this.arsenal.equip(save.data.weapon);
    this.vitals = new Vitals();
    this.play('eon-idle');
    this.wear(save.data.worn);
  }

  /** Enfile une tenue ; les planches sont repeintes ailleurs, voir art/outfit.js. */
  wear(worn) {
    const hat = piece(worn, 'coiffe').id;
    this.scarf.wear(worn);
    this.hat.wear(hat === 'aucune' ? null : hat);
    const ring = piece(worn, 'aureole');
    this.aura.wear(ring.around);
    this.sheds.manteau.wear(MANNERS.manteau[piece(worn, 'manteau').id]);
    this.sheds.coiffe.wear(hatManners(hat).sheds);
    this.sheds.aureole.wear(MANNERS.aureole[ring.id], ring.light);
  }

  get grounded() { return this.movement.grounded; }
  get wading() { return this.movement.wading; }
  set wading(on) { this.movement.wading = on; }
  get dropping() { return this.movement.dropping > 0; }
  get phasing() { return this.movement.phasing; }
  /** Dans le schiste, ou en train d'en sortir : la roche meuble ne l'arrête pas. */
  get diving() { return this.movement.burrow.loose; }
  /** Tout à fait dessous : hors d'atteinte de ce qui reste dehors. */
  get under() { return this.movement.state === 'dive'; }
  get dead() { return this.movement.state === 'dead'; }
  /** Un geste d'arme est engagé : on ne se retourne plus. */
  get committed() { return !!this.arsenal.move || !!this.casting; }
  get rooted() { return !!this.casting && !this.casting.free; }
  get mobility() { return this.casting ? (this.casting.free ? 0.8 : 0.25) : this.arsenal.mobility; }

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
    this.scene.companion?.recall();
  }

  /** Ce qui s'échappe de sa tenue. */
  get #shed() { return Object.values(this.sheds ?? {}); }
  // Les parties du corps qui changent de couleur avec lui.
  get #skins() { return [this, this.arms, this.hat.sprite]; }

  // Trois planches se relaient sur les mêmes pieds : mains nues, arme portée, arme qui frappe.
  setVisible(on) { this.shown = on; for (const part of [this.scarf, this.hat, this.aura, ...this.#shed]) part?.setVisible(on); return this.#relay(); }
  setAlpha(a) { this.fade = a; for (const part of [this.scarf, this.arms, this.aura, this.hat?.sprite, ...this.#shed]) part?.setAlpha(a); return super.setAlpha(a); }
  setDepth(d) { this.arms?.setDepth(d); this.hat?.sprite.setDepth(d); return super.setDepth(d); }
  /** L'image d'Eon réellement visible. */
  get figure() { return this.arms.visible ? this.arms : this; }
  get #swinging() { return (!!this.arsenal.active || this.movement.gliding) && !this.pose && !this.script; }
  /** Image de la planche d'armes à montrer. */
  get #stroke() { return this.arsenal.active ? this.arsenal.image : this.arsenal.weapon.canopy; }

  #relay() {
    // Une planche encore en route : il garde les mains vides un instant de plus.
    const held = this.arsenal?.inHand, id = held && armed(this.scene.textures, held) ? held : null;
    if (id && this.#swinging) this.#hold(`coups-${id}`, ARMS[id], this.#stroke);
    else if (id) this.#hold(`eon-${id}`, CARRY, this.frame.name);
    this.arms?.setVisible(this.shown && !!id);
    return super.setVisible(this.shown && !id);
  }

  #hold(key, sheet, image) {
    const { arms } = this;
    if (arms.texture.key !== key) arms.setTexture(key, image).setOrigin(sheet.ox / sheet.width, sheet.oy / sheet.height);
    else if (arms.frame.name !== image) arms.setFrame(image);
  }

  /** Après la physique : l'arme, l'écharpe et la coiffe rejoignent le corps. */
  dress(time, dt) {
    this.arms.setPosition(this.x, this.y);
    this.#relay();
    const striking = this.arms.visible && this.#swinging, sheet = striking ? ARMS[this.arsenal.id] : EON;
    const image = striking ? this.#stroke : Number(this.frame.name), side = this.flipX ? -1 : 1;
    const [nx, ny] = sheet.necks[image] ?? [sheet.ox, sheet.oy - 26], head = sheet.heads[image];
    this.scarf.life = this.vitals.hp / this.vitals.maxHp;
    this.scarf.update(time, dt, { x: this.x + (nx - sheet.ox) * side, y: this.y + ny - sheet.oy }, this.facing);
    this.hat.update(dt, this.x, this.y, head, side, { drift: this.body.velocity.x * side, stride: this.#stride, vy: this.body.velocity.y, grounded: this.grounded || !this.body.moves });
    this.sail.update(dt, this.movement.sailing && this.shown, this.x + side * 3, this.y - 36, this.body.velocity.x, this.scarf.style, time);
    this.scarf.setVisible(this.shown && this.sail.open < 0.5);
    const top = { x: this.x + (head?.[0] ?? 0) * side, y: this.y + (head?.[1] ?? -34) }, pace = Math.hypot(this.body.velocity.x, this.body.velocity.y);
    this.aura.update(time, top.x, top.y);
    if (this.shown) for (const shed of this.#shed) shed.update(dt, this, top, side, pace);
  }

  /** Où en est sa foulée, de 0 à 1, ou `null` s'il ne marche pas. */
  get #stride() {
    const { currentAnim, currentFrame } = this.anims, key = currentAnim?.key;
    return key === 'eon-walk' || key === 'eon-run' ? (currentFrame.index - 1) / currentAnim.frames.length : null;
  }

  /** Sous le schiste, on ne voit de lui qu'une ombre et sa lueur. */
  sink(on) {
    if (on === !!this.sunk) return;
    this.sunk = on;
    for (const s of this.#skins) if (on) s.setTint(0x2a3648).setTintMode(Phaser.TintModes.FILL); else s.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    this.setAlpha(on ? 0.55 : 1);
  }

  /** Une couleur le recouvre un instant : blessure ou soin. */
  glint(color, seconds) {
    this.shine = seconds;
    for (const s of this.#skins) s.setTint(color).setTintMode(Phaser.TintModes.FILL);
  }

  #fadeGlint(dt) {
    if (!(this.shine > 0) || (this.shine -= dt) > 0) return;
    for (const s of this.#skins) s.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
  }

  readControls() {
    if (this.script) return { ...IDLE, ...this.script };
    const pressed = (a) => input.justPressed(a), down = (a) => input.isDown(a), always = input.device === 'clavier' && settings.is('sprint', 'toujours');
    // Au calme, on attend de voir si Maj est gardé (courir) ou non (esquiver). Face à un ennemi, l'esquive part tout de suite.
    if (pressed('run')) this.prompt = always || this.scene.combat.close(this);
    return {
      axis: this.mending ? 0 : (down('right') ? 1 : 0) - (down('left') ? 1 : 0),
      up: down('up'), down: down('down'), downPress: pressed('down'),
      run: always || down('run'),
      jump: pressed('jump'), jumpHeld: down('jump'),
      dodge: pressed('dodge') || (this.prompt ? pressed('run') : input.tapped('run')),
      dash: pressed('dodge') || pressed('run'),
      hook: pressed('interact'),
      attack: pressed('attack'), attackHeld: down('attack'),
      ease: input.thumbs ? P.touchEase : 1,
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
    this.#fadeGlint(dt);
  }

  /** Geste de pouvoir : fige la pose un instant. `free` : seulement la pose, les jambes font ce qu'elles veulent. */
  cast(pose, time, free = false) { this.arsenal.cancel(); this.casting = { pose, time, free }; this.playOnce(pose); }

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
    // Blessé : il clignote. De retour à la lanterne : il respire, de plus en plus vite, jusqu'à ce que ça s'arrête.
    const back = this.guard === 'retour', blink = (back || this.guard === 'hurt') && this.safe > 0 && !this.dead && !this.script;
    const alpha = !blink ? 1 : back ? 0.7 + 0.3 * Math.cos((3.4 - this.safe) ** 2 * 4.4) : Math.floor(this.safe * 16) % 2 ? 0.35 : 1;
    if (this.blinking || blink) super.setAlpha(this.fade * alpha), this.arms.setAlpha(this.fade * alpha), this.hat.sprite.setAlpha(this.fade * alpha);
    this.blinking = blink;
  }
}
