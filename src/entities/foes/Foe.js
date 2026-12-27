import { TILE, DEPTH } from '../../data/constants.js';
import { FOES } from '../../data/foes.js';
import { EON, FOE_SHEETS } from '../../art/kit.js';
import { settings } from '../../core/settings.js';
import { audio } from '../../core/audio.js';
import { spotted } from '../../systems/Sightings.js';
import { Trials } from '../../systems/Trials.js';

const HERALD = 0.34;          // l'étoile d'or précède le coup d'autant : le temps de la voir et de répondre
const AIRTIME = 7;             // coups qu'on peut donner à quelqu'un avant qu'il retombe
export const WORN = [0xffffff, 0xe6c6cc, 0xb88c9a];      // la couleur le quitte peu à peu

/**
 * Un ennemi. Cette classe gère ce qu'ils ont tous : vie, équilibre, recul,
 * regard, usure, mort. Chaque espèce décrit son comportement dans `think`, et
 * ses états par `enter(nom, animation)`.
 *
 * Une attaque peut s'écrire d'une traite dans une fonction génératrice lancée
 * par `begin` : `yield 0.3` attend, `yield` seul passe une image. Être sonné,
 * ou mourir, l'interrompt.
 *
 * Aucune barre n'indique sa vie. Elle se lit sur lui (`wear`) : 0, il est
 * intact ; 1, il saigne et change de façon de se battre ; 2, il est à bout.
 * Un boss peut avoir plus de caps (`stats.worn`) ; `ruin` dit où il en est, de 0 à 2.
 */
export class Foe extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, kind, tx, ty) {
    const stats = FOES[kind], skin = stats.skin ?? kind, sheet = FOE_SHEETS[skin] ?? EON;
    super(scene, tx * TILE, ty * TILE, skin, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.kind = kind;
    this.skin = skin;
    this.sheet = sheet;
    this.stats = stats;
    this.haste = stats.boss ? 1 : Trials.haste;      // un gardien a son propre rythme (data/difficulty.js)
    this.home = { x: this.x, y: this.y };
    this.setDepth(DEPTH.player - 2).setOrigin(sheet.ox / sheet.width, sheet.oy / sheet.height);
    this.resize(...stats.body);
    this.body.setMaxVelocity(700, 700);
    this.maxHp = Math.round(stats.hp * settings.difficulty.hp);
    this.hp = this.maxHp;
    this.wear = 0;
    this.leak = 0;
    this.poise = stats.poise;
    this.touch = stats.touch;
    this.touchPower = 1;
    this.rest = 0.4 + Math.random() * 0.6;
    this.breather = 0;            // le temps de souffler après une attaque : rien ne l'écourte
    this.striking = false;
    this.noticed = false;
    this.dead = false;
    this.gone = false;
    this.buried = false;          // sous terre ou sous l'eau : hors d'atteinte
    this.act = null;
    this.hold = 0;
    this.clock = 0;
    this.facing = Math.random() < 0.5 ? -1 : 1;
    this.face(this.facing);
    this.enter('patrol', 'idle');
    if (this.anims.currentAnim) this.anims.setProgress(Math.random());
  }

  get combat() { return this.scene.combat; }
  get grid() { return this.scene.terrain.grid; }
  get attacking() { return ['wind', 'strike'].includes(this.state); }
  get stunned() { return this.state === 'stunned'; }
  /** Sa couleur du moment. Un champion a la sienne (`dye`). */
  get tone() { return (this.dye ?? WORN)[this.ruin]; }
  get ruin() { return Math.round((this.wear * 2) / this.stats.worn.length); }
  /** Hors d'atteinte même pour ce qui brise les gardes. */
  get sealed() { return false; }

  face(dir) { this.facing = dir; this.setFlipX(dir < 0); }
  enter(state, anim) { this.state = state; this.clock = 0; if (anim) this.show(anim, true); }
  show(anim, restart = false) {
    const key = `${this.skin}-${anim}`;
    if (restart || this.anims.currentAnim?.key !== key) this.play(key);
    this.anims.timeScale = this.haste * (anim === 'idle' ? 1 + this.wear * 0.4 : 1);      // blessé, il halète
  }

  /** Change la place qu'il occupe, sans bouger ses pieds. */
  resize(w, h) { this.body.setSize(w, h, false).setOffset(this.sheet.ox - w / 2, this.sheet.oy - h); }

  // --- Enchaînements ------------------------------------------------------------------

  begin(act) { this.act = act; this.hold = 0; this.unsay(); }

  /** Vrai tant qu'un enchaînement se joue. */
  perform(dt) {
    if (!this.act) return false;
    if ((this.hold -= dt) > 0) return true;
    const { value, done } = this.act.next();
    if (done) { this.act = null; return false; }
    this.hold = value ?? 0;
    return true;
  }

  /** Appelle `tick(0→1)` à chaque image pendant `seconds`. */
  *during(seconds, tick) { for (let t = 0; t < seconds;) { t += this.dt; tick(Math.min(1, t / seconds)); yield; } }

  /** Durée d'un geste, et le moment où il porte, en secondes. */
  lasts({ anim, pace = 1 }) { const { count, fps } = this.sheet.anims[anim]; return count / fps / pace; }
  lands(blow) { return blow.hit[0] * this.lasts(blow); }

  /** Annonce qu'un coup qui se pare portera dans `seconds` ; l'étoile d'or s'allume juste avant. */
  foretell(seconds, at = [this.stats.body[0] * 0.6, -this.stats.body[1] * 0.75]) { this.heralded = true; this.omen = { wait: Math.max(0, seconds - HERALD), at }; }
  /** Le même, pour un corps qui s'élance dans `seconds` : le coup porte quand il arrive sur Eon. De trop loin, le combat s'en charge (Combat.js). */
  foresee(seconds, speed, at) {
    const { x, y } = this.gap, flight = Math.max(0, Math.hypot(x, y > this.stats.body[1] ? y : 0) - this.stats.body[0] / 2 - 8) / speed;
    if (this.stats.crushing || flight > 0.9) return;
    this.foretell(seconds + flight, at);
    this.heralded = false;
  }
  unsay() { this.heralded = false; this.omen = null; }

  /** Prépare un coup : une pose, une lueur, un son, et le temps de réagir. `blow` : le coup qui suit, ou `rush` : la vitesse à laquelle il s'élance, pour l'annoncer au bon moment. */
  *ready(anim, seconds, { glow = [0, -20], sound, still = true, blow = null, rush = 0 } = {}) {
    seconds *= this.gather;
    this.enter('wind', anim);
    if (glow) this.warn(...glow);
    if (blow?.box && !blow.crushing && !this.stats.crushing) this.foretell(seconds + this.lands(blow), glow ?? undefined);
    else if (rush) this.foresee(seconds, rush, glow ?? undefined);
    if (sound) this.sound(sound);
    yield* this.during(seconds, () => { if (still) this.body.setVelocityX(0); });
  }

  /** Ses élans durent-ils plus longtemps que prévu ? */
  get gather() { return 1; }

  /** Un geste d'attaque entier (voir data/foes.js). `at` : { moment de 0 à 1: action }. */
  *strike(blow, at = {}) {
    const pace = blow.pace ?? 1, length = this.lasts(blow);
    const cues = Object.entries(at).map(([t, act]) => [Number(t), act]).sort((a, b) => a[0] - b[0]), { body } = this;
    this.enter('strike', blow.anim);
    this.anims.timeScale = pace * this.haste;
    if (blow.lunge) body.setVelocityX(this.facing * blow.lunge);
    if (blow.sound) this.sound(blow.sound);
    let struck = !blow.box;
    if (!struck && !this.heralded && !blow.crushing && !this.stats.crushing) this.foretell(this.lands(blow));
    for (let t = 0; t < 1;) {
      t += this.dt / length;
      body.setVelocityX(this.stats.floats ? body.velocity.x : this.blockedAhead(this.facing) ? 0 : body.velocity.x * Math.exp(-(blow.drag ?? 4) * this.dt));
      if (!struck && t >= blow.hit[0] && t <= blow.hit[1]) struck = this.combat.foeStrike(this, blow);
      while (cues.length && t >= cues[0][0]) cues.shift()[1]();
      yield;
    }
    this.unsay();
  }

  /** Vrai si le coup est détourné : il ne lui fait rien. */
  guards() { return false; }

  // --- Chaque image -------------------------------------------------------------------

  /** Loin de l'écran, il attend. */
  sleep() { this.body.setVelocity(0, 0); if (this.body.allowGravity) this.body.setGravityY(0); }

  step(dt, player) {
    this.dt = dt *= this.dead ? 1 : this.haste;
    this.clock += dt;
    if (this.flash > 0 && (this.flash -= dt) <= 0) this.setTint(this.tone).setTintMode(Phaser.TintModes.MULTIPLY);
    if (this.dead) { this.rot(dt); return; }
    if (this.omen && (this.omen.wait -= dt) <= 0) { const { at: [dx, dy] } = this.omen; this.omen = null; this.shone = this.scene.time.now; this.combat.parry.glint(this, this.x + dx * this.facing, this.y + dy); }
    if (this.wear || this.stunned) this.#bleed(dt);
    if (this.state !== 'stunned' && this.poise < this.stats.poise) this.poise = Math.min(this.stats.poise, this.poise + dt * this.stats.poise * 0.16);
    this.rest -= dt * settings.difficulty.pace;
    this.#breathe(dt);
    const dx = player.x - this.x, dy = player.y - this.y;
    this.gap = { x: Math.abs(dx), y: Math.abs(dy), dir: Math.sign(dx) || 1, dx, dy };
    const sees = !player.dead && !player.script && Math.hypot(dx, dy) < this.stats.sight * (this.noticed ? 1.5 : 1) && this.#clear(player);
    if (sees && !this.noticed) { this.noticed = true; this.rest = Math.max(this.rest, 0.35); spotted(this.kind); this.notice(); }
    if (!sees && this.noticed && this.clock > 2.5) this.noticed = false;
    this.think(dt, player, this.gap);
  }

  /** Une attaque finie, il souffle : personne ne frappe sans arrêt, même sonné, même en colère. Les gardiens ont leur propre rythme. */
  #breathe(dt) {
    if (this.stats.boss) return;
    const { attacking } = this;
    if (attacking && !this.striking) this.combat.starts();
    if (!attacking && this.striking) this.breather = settings.difficulty.breath * (0.85 + Math.random() * 0.4);
    this.striking = attacking;
    if ((this.breather -= dt) > 0) this.rest = Math.max(this.rest, this.breather);
  }

  /** Rien de solide entre lui et Eon. */
  #clear(player) {
    const x0 = this.x, y0 = this.y - this.stats.body[1] * (this.roof === true ? -0.7 : 0.7), x1 = player.x, y1 = player.y - 14, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 12);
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
  wound(amount, { dir, push, stagger, kind }) {
    this.struckBy = kind;
    this.hp = Math.max(0, this.hp - amount);
    this.noticed = true;
    this.flash = this.hp > 0 ? 0.09 : 0.16;
    this.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    if (this.hp <= 0) { this.#die(dir); return true; }
    const left = this.hp / this.maxHp, wear = this.stats.worn.filter((step) => left <= step).length;
    if (wear > this.wear) { this.wear = wear; this.#weaken(); }
    this.poise -= stagger;
    if (this.poise <= 0 && this.state !== 'stunned') {
      this.act = null;
      this.unsay();
      this.enter('stunned', this.stats.daze ?? 'hurt');
      this.stunFor = this.stats.steady;
      if (this.stats.elite) { this.scene.effects.slow(0.25, 0.4); this.scene.effects.ring(this.x, this.y - 30, 'glow-warm', 1.2); }
      this.knocked(dir, push);
    } else if (!push) return false;                       // une brûlure ne bouscule personne
    else if (!this.stats.armor) this.knocked(dir, push);
    else if (this.body.blocked.down && !this.stats.anchored) this.body.velocity.x += dir * push * 0.25;
    return false;
  }

  /** Sa lame vient d'être parée : il vacille, et peut en perdre l'équilibre. */
  jarred(stagger, dir) {
    this.poise -= stagger;
    if (this.poise > 0 || this.state === 'stunned') return;
    this.act = null;
    this.unsay();
    this.enter('stunned', this.stats.daze ?? 'hurt');
    this.stunFor = this.stats.steady;
    this.knocked(dir, 90);
  }

  /** Le temps est suspendu : il ne bouge plus, mais les coups marquent. L'élan reçu l'attend. */
  freeze(dt) {
    this.stopped ??= { x: this.body.velocity.x, y: this.body.velocity.y, g: this.body.gravity.y };
    this.body.setVelocity(0, 0).setGravityY(0);
    this.anims.pause();
    if (this.flash > 0 && (this.flash -= dt) > 0) return;
    this.setTint(0x9db8f0).setTintMode(Phaser.TintModes.MULTIPLY);
  }
  thaw() {
    const { x, y, g } = this.stopped;
    this.stopped = null;
    this.body.setVelocity(x, y).setGravityY(g);
    this.anims.resume();
    this.setTint(this.tone).setTintMode(Phaser.TintModes.MULTIPLY);
  }

  /** Assez léger pour quitter le sol. */
  get liftable() { const { elite, boss, armor, anchored, floats } = this.stats; return !(elite || boss || armor || anchored || floats || this.roof) && this.body.allowGravity; }

  /** L'Envolée : il décolle, et il ne sait plus où est le bas. */
  launch(dir) {
    if (!this.liftable || this.dead) return;
    this.act = null;
    this.unsay();
    this.enter('stunned', this.stats.daze ?? 'hurt');
    this.stunFor = Math.max(1.2, this.stats.steady);
    this.aloft = AIRTIME;
    if (this.stopped) Object.assign(this.stopped, { x: dir * 20, y: -420 }); else this.body.setVelocity(dir * 20, -420);
  }

  /** On vient de prendre appui sur lui : il part de l'autre côté. */
  shove(dx, dy) {
    if (!this.liftable || this.dead) return;
    const x = dx * 300, y = Math.min(260, dy * 300);
    if (this.stopped) Object.assign(this.stopped, { x, y }); else this.body.setVelocity(x, y);
  }

  /** Frappé en l'air, il y reste, un peu moins longtemps à chaque fois. Renvoie vrai si le coup l'a porté. */
  juggle(dir) {
    if (!this.aloft || this.dead || this.stopped || this.body.blocked.down) { this.aloft = 0; return false; }
    this.aloft--;
    this.stunFor = Math.max(this.stunFor, this.clock + 0.6);
    this.body.setVelocity(dir * 34, -120 - 14 * this.aloft);
    return true;
  }

  knocked(dir, push) {
    if (this.stopped) { Object.assign(this.stopped, { x: dir * Math.min(420, Math.abs(this.stopped.x) + push), y: this.stats.elite ? 0 : -90 }); return; }
    this.body.setVelocity(dir * push, this.stats.elite ? 0 : -60);
  }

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

  /** Son milieu. Un effet en retard peut encore le demander quand le corps n'est plus là. */
  get heart() { return { x: this.x, y: this.body?.center.y ?? this.y - this.stats.body[1] / 2 }; }

  /** Il vient de passer un cap : quelque chose cède en lui, et ça se voit. */
  #weaken() {
    const { effects } = this.scene, { x, y } = this.heart, { ichor, elite, hurtSound } = this.stats;
    effects.burst(x, y, ichor, elite ? 26 : 12);
    effects.release(x, y, ichor, elite ? 24 : 10, 18);
    if (elite) { effects.ring(x, y, 'glow-menace', 5); effects.shake(3, 0.25); }
    audio.play(elite ? 'fracas' : hurtSound, { rate: 0.8 });
    this.worsen?.(this.wear);
  }

  /** Ce qui s'échappe de lui : goutte à goutte, puis sans arrêt. Sonné, il perd ses étincelles. */
  #bleed(dt) {
    if ((this.leak -= dt) > 0) return;
    const { effects } = this.scene, { body, stats, stunned } = this, w = stats.body[0];
    this.leak = (stunned ? 0.05 : [0, 0.34, 0.1][this.wear && Math.max(1, this.ruin)]) * (0.6 + Math.random() * 0.8);
    const x = this.x + (Math.random() - 0.5) * w;
    if (stunned && stats.elite) effects.release(this.x, body.y + 4, [0xffc45a, 0xfff4c8], 1, 26);
    else if (stats.glows) effects.release(x, body.y + Math.random() * body.height, stats.ichor, 1);
    else effects.burst(x, body.y + body.height * 0.5, stats.ichor, 1, -this.facing);
  }

  #die(dir) {
    this.dead = true;
    this.act = null;
    this.buried = false;
    const { x, y } = this.heart, { ichor, elite } = this.stats;
    this.scene.effects.bloom(x, y, ichor, elite);
    if (elite) this.scene.effects.slow(0.6, 0.3);
    this.enter('dead', 'death');
    this.body.setVelocity(dir * (this.stats.elite ? 20 : 90), this.stats.elite ? 0 : -80);
    this.died?.();
  }

  rot(dt) {
    this.body.setVelocityX(this.body.velocity.x * Math.exp(-5 * dt));
    if (this.clock < 1.2) return;
    // Le corps s'en va en lumière.
    if (Math.random() < dt * 40) this.scene.effects.release(this.x, this.y - 6, this.stats.ichor, 1, this.stats.body[0] * 1.4);
    this.setAlpha(Math.max(0, 1 - (this.clock - 1.2) * 1.4));
    if (this.alpha <= 0) this.gone = true;
  }

  sound(name, near = 1) {
    const d = Math.hypot(this.scene.player.x - this.x, this.scene.player.y - this.y);
    audio.play(name, { near: near * Math.max(0.15, 1 - d / 420) });
  }
}

/** Ennemi qui marche : pesanteur, ronde, approche. */
export class Walker extends Foe {
  constructor(scene, kind, x, y) { super(scene, kind, x, y); this.body.setGravityY(1000); }

  sleep() { super.sleep(); this.body.setGravityY(1000); }

  /** Ronde tranquille : il marche `range` pixels autour de chez lui, et s'arrête souffler. */
  roam(range = 120) {
    const { body } = this;
    if (this.clock % 6 < 2.2) { body.setVelocityX(0); this.show('idle'); return; }
    if (this.blockedAhead(this.facing) || (this.x - this.home.x) * this.facing > range) this.face(-this.facing);
    body.setVelocityX(this.facing * this.stats.walk * this.haste);
    this.show('walk');
  }

  /** L'animation de marche. Ce qui n'a pas de jambes glisse. */
  get gait() { return 'walk'; }

  /** Avance dans une direction sans tomber ; renvoie faux si rien ne va plus. */
  tread(dir, speed, anim = this.gait) {
    const stuck = this.blockedAhead(dir);
    this.body.setVelocityX(stuck ? 0 : dir * speed * this.haste);
    this.show(stuck ? 'idle' : anim);
    return !stuck;
  }
}
