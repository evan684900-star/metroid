import { PLAYER as P } from '../../data/player.js';
import { TILE } from '../../data/constants.js';
import { PLATFORM } from '../../world/RoomGrid.js';
import { Rope } from './Rope.js';
import { Burrow } from './Burrow.js';
import { audio } from '../../core/audio.js';
import { perk } from '../../systems/Perks.js';

export const approach = (value, target, step) => (value < target ? Math.min(value + step, target) : Math.max(value - step, target));
const HALF = P.body.width / 2;

const MUSE = { after: 9, every: 17, time: 3.8 };      // quand Eon attend : secondes

/**
 * Tout ce qui fait bouger Eon, en petits états : libre, esquive, dash,
 * accroché, escalade, sonné, mort. `step` fait avancer l'état en cours.
 */
export class Movement {
  constructor(player, grid) {
    this.player = player;
    this.grid = grid;
    this.rope = new Rope(this);        // le Filin
    this.burrow = new Burrow(this);    // la Plongée
    this.reset();
  }

  reset() {
    this.state = 'free';
    this.rope.let();
    this.burrow.reset();
    this.soar = 0;            // élan pris au filin ou hors du schiste : il dure
    this.clock = 0;
    this.grounded = false;
    this.wading = false;
    this.jumping = false;
    this.vaulting = false;      // saut gardé appuyé : il porte aussi loin qu'un saut en courant
    this.gliding = false;       // sous l'Ombrelle
    this.sailing = false;       // sous l'écharpe gonflée
    this.coyote = 0;
    this.jumpAsk = 0;
    this.dodgeAsk = 0;
    this.dodgeWait = 0;
    this.airJumps = 0;
    this.airDash = true;
    this.lock = 0;            // après un saut mural, la direction est imposée un instant
    this.lockDir = 0;
    this.wall = 0;            // mur contre lequel on glisse : -1, 0 ou 1
    this.wallGrace = 0;
    this.lastWall = 0;        // dernier mur utilisé pour sauter
    this.dropping = 0;
    this.grabWait = 0;
    this.pushing = 0;
    this.hands = null;
    this.fallSpeed = 0;
    this.landTimer = 0;
    this.stride = 0;
    this.show = null;         // animation ponctuelle en l'air (double saut)
    this.gesture = null;      // petit geste au sol : demi-tour, freinage
    this.brake = 0;
    this.still = 0;           // depuis combien de temps il ne fait rien
    this.look = 0;            // il regarde en bas (-1) ou en haut (1)
  }

  get body() { return this.player.body; }
  get busy() { return this.state !== 'free'; }
  /** Vrai pendant le dash : les voiles d'ombre laissent passer. */
  get phasing() { return this.state === 'dash'; }

  /** Ce qui porte Eon à la place de la pierre : nacelle, dalle oubliée, dalle qui tremble. */
  #perch() {
    if (!this.body.touching.down) this.player.perch = null;
    return this.player.perch;
  }

  enter(state) { this.state = state; this.clock = 0; }

  step(c, dt) {
    const { body } = this;
    this.dt = dt;
    if (this.state !== 'free') this.sailing = false;
    const before = this.grounded, floor = this.#perch();
    this.clock += dt;
    this.grounded = !['hang', 'climb', 'swing', 'dive', 'aim', 'slam'].includes(this.state) && (body.blocked.down || !!floor) && body.velocity.y >= Math.min(0, floor?.velocity.y ?? 0) - 1;
    if (this.grounded) {
      if (!before) this.#land();
      this.coyote = P.coyoteTime * c.ease;
      this.refreshAir();
      this.lastWall = 0;
    } else {
      this.coyote -= dt;
      this.fallSpeed = Math.max(0, body.velocity.y);
    }
    this.jumpAsk = c.jump ? P.jumpBuffer * c.ease : this.jumpAsk - dt;
    this.dodgeAsk = c.dodge ? P.dodge.buffer * c.ease : this.dodgeAsk - dt;
    for (const k of ['dodgeWait', 'soar', 'lock', 'dropping', 'grabWait', 'landTimer', 'wallGrace', 'brake']) this[k] -= dt;
    // Une fois sous la plateforme, la suivante doit pouvoir le rattraper.
    if (this.dropping > 0 && this.player.y > this.dropFrom + 10) this.dropping = 0;
    if (this.grounded) this.soar = 0;
    this.burrow.settle(dt);
    this[`_${this.state}`](c, dt);
  }

  /** Rend le saut en l'air et le dash : sol, mur, rebord ou coup plongeant réussi. */
  refreshAir() {
    this.airDash = true;
    this.airJumps = this.player.can('saut') ? 1 : 0;
  }

  // --- États -----------------------------------------------------------------

  _free(c, dt) {
    if (this.rope.catch(c) || this.player.scene.powers?.ricochet.catch(c) || this.burrow.enter(c) || this.#wantsDodge(c)) return;
    if (c.downPress && this.grounded && this.#onPlatform()) this.#drop();
    this.#walk(c, dt);
    if (this.#catchLedge(c)) return;
    this.#slide(c);
    this.#jump(c);
    this.#gravity(c);
    this.#footsteps(dt);
  }

  _dodge(c) {
    const { body, player } = this, { speed, time } = P.dodge, t = this.clock / time;
    body.setVelocityX(player.facing * speed * (t < 0.65 ? 1 : 1 - (t - 0.65) * 1.6));
    this.#gravity();
    if (this.jumpAsk > 0 && this.coyote > 0 && t > 0.3) { this.enter('free'); this.#leap(P.jumpSpeed, 'jump'); return; }
    if (t >= 1) { this.enter('free'); this.dodgeWait = P.dodge.wait; }
  }

  /** Au bout du filin. */
  _swing(c, dt) { this.rope.step(c, dt); }
  /** Suspendu à un appui, le temps de viser ; en chute, comme une cloche. */
  _aim(c) { this.player.scene.powers.ricochet.step(c); }
  _slam() { this.player.scene.powers.glas.step(); }
  /** Dans le schiste. */
  _dive(c, dt) { this.burrow.step(c, dt); }

  _dash() {
    const { body, player } = this, { speed, time, exit } = P.dash;
    body.setGravityY(0).setVelocity(player.facing * speed, 0);
    player.emit('dashing');
    if (this.burrow.ahead(player.facing, 0)) { this.burrow.plunge(player.facing, 0); return; }
    // On ne s'arrête jamais au milieu d'un voile.
    if (this.clock < time || (player.inVeil?.() && this.clock < time + 0.25)) return;
    this.enter('free');
    this.dodgeWait = P.dash.wait;
    body.setVelocityX(player.facing * exit);
  }

  _hang(c, dt) {
    const { ledge, player, body } = this;
    body.setVelocity(0, 0).setGravityY(0);
    player.setPosition(ledge.x, ledge.y);
    this.pushing = c.axis === ledge.side ? this.pushing + dt : 0;
    if (c.downPress || (c.axis === -ledge.side && !c.jump && this.clock > 0.12)) { this.#release(); return; }
    if (this.jumpAsk > 0 && c.axis === -ledge.side) { this.#release(); this.#wallJump(ledge.side); return; }
    if (this.jumpAsk > 0 || c.up || this.pushing > P.ledge.push) {
      this.jumpAsk = 0;
      this.enter('climb');
      player.arsenal.cancel();
      player.playOnce('climb');
    }
  }

  _climb() {
    const { ledge, player } = this, t = Math.min(1, this.clock / P.ledge.climb);
    const up = Math.min(1, t / 0.6), over = Math.max(0, (t - 0.45) / 0.55);
    this.body.checkCollision.none = true;
    player.setPosition(ledge.x + ledge.side * (HALF + 5) * over, ledge.y - P.ledge.hands * up);
    if (t < 1) return;
    this.#release();
    this.body.reset(ledge.x + ledge.side * (HALF + 5), ledge.y - P.ledge.hands);
    this.body.setVelocityY(30);
    this.grabWait = 0;
    this.grounded = true;
    this.coyote = P.coyoteTime;
    this.landTimer = 0.06;
  }

  _hurt() {
    this.#gravity();
    if (this.clock > P.hurt.time) this.enter('free');
  }

  _dead() {
    this.body.setVelocityX(approach(this.body.velocity.x, 0, 6));
    this.#gravity();
  }

  // --- Actions venues d'ailleurs ------------------------------------------------

  knock(dir) {
    if (this.state === 'slam') this.player.scene.powers.glas.stop();
    this.#release();
    this.rope.let();
    if (this.state === 'dive') this.burrow.leave();
    this.enter('hurt');
    this.jumping = false;
    this.body.setVelocity(dir * P.hurt.pushX, -P.hurt.pushY);
  }

  die(dir) { this.knock(dir); this.enter('dead'); }

  bounce(speed) {
    this.refreshAir();
    this.jumping = false;
    this.body.setVelocityY(-speed);
  }

  /** Un coup qui porte en l'air, sur quelqu'un qui y est aussi : on ne retombe pas tout de suite. */
  hover() { this.body.setVelocityY(Math.min(this.body.velocity.y, -105)); }

  /** Élan d'un coup d'arme ; jamais plus lent que la course en cours. */
  lunge(speed) {
    const vx = this.body.velocity.x, dir = this.player.facing;
    if (vx * dir < speed) this.body.setVelocityX(dir * speed);
  }

  // --- Marche, saut, chute --------------------------------------------------------

  #walk({ axis, run, jumpHeld }, dt) {
    const { body, player } = this;
    // Le saut gardé jusqu'au sommet emporte au loin, avec ou sans Maj ; relâché en montant, il reste petit.
    if (this.grounded || (!jumpHeld && body.velocity.y < 0)) this.vaulting = false;
    run ||= this.vaulting;
    if (this.lock > 0) axis = this.lockDir;
    const top = (run ? P.runSpeed : P.walkSpeed) * (this.wading ? P.shallowWaterFactor : 1) * player.mobility;
    this.#skid(axis);
    let rate;
    if (axis === 0) rate = this.grounded ? P.groundDecel : P.airDecel;
    else rate = this.grounded ? P.groundAccel : P.airAccel;
    if (this.soar > 0 && Math.abs(body.velocity.x) > top && axis * body.velocity.x >= 0) rate = 80;
    if (axis !== 0 && Math.sign(body.velocity.x) === -axis) rate *= P.turnBoost;
    // Un élan plus rapide que la marche s'éteint doucement au lieu d'être coupé net.
    if (axis !== 0 && Math.abs(body.velocity.x) > top && Math.sign(body.velocity.x) === axis) rate *= 0.55;
    // Le vent de côté : voile ouverte, il emporte ; les pieds au sol, il gêne seulement.
    const blow = player.wind.side * (this.sailing ? 1 : this.grounded ? 0.3 : 0.55);
    body.setVelocityX(approach(body.velocity.x, axis * top + blow, (rate + Math.abs(blow) * 2) * dt));
    if (axis !== 0 && !player.committed) player.face(axis);
  }

  /** À pleine course, s'arrêter ou se retourner fait crisser le sol. */
  #skid(axis) {
    const { player, body } = this, vx = body.velocity.x, way = Math.sign(vx);
    if (!this.grounded || player.committed) return;
    if (Math.abs(vx) > P.walkSpeed + 30 && this.brake <= 0 && axis !== way) {
      this.brake = 0.5;
      this.gesture = axis ? { key: 'turn', time: 0.13 } : { key: 'skid', time: 0.15 };
      if (!this.wading) audio.play('skid');
      player.emit('skidded', way);
    } else if (axis && axis !== player.facing) this.gesture = { key: 'turn', time: 0.1 };
  }

  #jump({ jumpHeld }) {
    const { body, player } = this;
    if (this.jumpAsk > 0 && !player.rooted) {
      if (this.coyote > 0) this.#leap(P.jumpSpeed, 'jump');
      else if (this.wallGrace > 0 && this.wallSide !== this.lastWall) this.#wallJump(this.wallSide);
      else if (this.airJumps > 0) {
        this.airJumps--;
        this.#leap(P.doubleJumpSpeed, 'double');
        this.show = { key: 'double', time: 0.34 };
      }
    }
    if (this.jumping && !jumpHeld && body.velocity.y < 0) {
      body.setVelocityY(body.velocity.y * P.jumpCutFactor);
      this.jumping = false;
    }
    if (body.velocity.y >= 0) this.jumping = false;
  }

  /** Un saut lancé pile sur le coup de la cloche porte plus haut (voir world/Tolls.js). */
  #leap(speed, sound) {
    const lift = this.player.scene.tolls?.ride(this.player) ?? 1;
    this.body.setVelocityY(-speed * lift);
    this.jumpAsk = 0;
    this.coyote = 0;
    this.jumping = true;
    this.vaulting = true;
    this.grounded = false;
    this.show = null;
    this.player.emit(sound === 'double' ? 'doubled' : 'jumped');
    audio.play(sound);
  }

  #wallJump(side) {
    this.#leap(P.wall.jumpY, 'jump');
    this.body.setVelocityX(-side * P.wall.jumpX);
    this.lock = P.wall.lock;
    this.lockDir = -side;
    this.lastWall = side;
    this.wallGrace = 0;
    this.airDash = true;
    this.player.face(-side);
  }

  #gravity(c) {
    const vy = this.body.velocity.y, { player } = this, { lift } = player.wind;
    // L'Essor : l'écharpe se gonfle dès qu'il retombe, ou dès que l'air monte plus vite que lui.
    const sailed = this.sailing;
    this.sailing = !!c?.jumpHeld && !this.grounded && !this.wall && player.can('essor') && !player.arsenal.active && !player.committed && (vy > 0 || (lift > 0 && vy > -lift));
    if (this.sailing) {
      if (!sailed) player.emit('sailed', lift > 0);
      this.body.setGravityY(0).setVelocityY(lift ? approach(vy, -lift, 1100 * this.dt) : Math.min(vy + 9, P.glide * (1 - perk('loft'))));
      this.gliding = false;
      if (lift) this.refreshAir();
      return;
    }
    // L'Ombrelle ouverte au-dessus de la tête : on ne tombe plus, on descend.
    this.gliding = !!c?.jumpHeld && !this.grounded && !this.wall && vy > 0 && !this.player.arsenal.active && !!this.player.arsenal.weapon?.canopy;
    if (this.gliding) { this.body.setGravityY(0).setVelocityY(Math.min(vy + 9, P.glide)); return; }
    let g = vy < 0 ? P.gravityUp : P.gravityDown;
    if (!this.grounded && Math.abs(vy) < P.apexThreshold) g = P.gravityApex;
    this.body.setGravityY(g);
  }

  #slide({ axis }) {
    const { body, player, grid } = this;
    const side = body.blocked.left ? -1 : body.blocked.right ? 1 : 0;
    const row = Math.floor((player.y - 14) / TILE), col = Math.floor((player.x + side * (HALF + 4)) / TILE);
    const stone = side && grid.solid(col, row) && grid.solid(col, Math.floor((player.y - 3) / TILE));
    this.wall = !this.grounded && stone && axis === side && body.velocity.y > 0 && !player.committed ? side : 0;
    if (!this.wall) return;
    this.wallSide = side;
    this.wallGrace = P.wall.grace;
    if (body.velocity.y > P.wall.slide) body.setVelocityY(P.wall.slide);
    player.emit('sliding', side);
  }

  // --- Esquive et dash ---------------------------------------------------------------

  #wantsDodge(c) {
    const { player } = this;
    const dash = player.can('dash');
    if (this.dodgeWait > 0 || player.rooted) return false;
    if (!this.grounded && dash && this.airDash && (c.dash || c.dodge)) { this.airDash = false; this.#start('dash', c.axis); return true; }
    if (this.grounded && this.dodgeAsk > 0) { this.#start(dash ? 'dash' : 'dodge', c.axis); return true; }
    return false;
  }

  #start(kind, axis) {
    const { player } = this;
    this.dodgeAsk = 0;
    this.lock = 0;
    this.jumping = false;
    player.arsenal.cancel();
    player.casting = null;
    if (axis) player.face(axis);
    this.enter(kind);
    player.shield(P[kind].safe, kind);
    player.playOnce(kind);
    player.emit(kind);
    audio.play(kind);
  }

  // --- Rebords et plateformes -----------------------------------------------------------

  /** S'accroche quand les mains passent devant un coin de pierre. */
  #catchLedge({ axis }) {
    const { player, body, grid } = this;
    const hands = player.y - P.ledge.hands, before = this.hands ?? hands;
    this.hands = hands;
    if (this.grounded || !axis || body.velocity.y < -30 || this.grabWait > 0 || player.committed || player.casting) return false;
    if (!(axis > 0 ? body.blocked.right : body.blocked.left)) return false;
    const wall = Math.floor((player.x + axis * (HALF + 4)) / TILE), here = Math.floor(player.x / TILE);
    // Tous les rebords franchis depuis la dernière image, même en chute rapide.
    let row = Math.ceil((before - 3) / TILE);
    const last = Math.floor((hands + 3) / TILE);
    while (row <= last && !(grid.solid(wall, row) && !grid.solid(wall, row - 1) && !grid.solid(wall, row - 2))) row++;
    if (row > last) return false;
    for (const dy of [-1, 0, 1, 2]) if (grid.solid(here, row + dy)) return false;
    const top = row * TILE;
    this.ledge = { side: axis, x: axis > 0 ? wall * TILE - HALF : (wall + 1) * TILE + HALF, y: top + P.ledge.hands };
    this.enter('hang');
    this.pushing = 0;
    this.jumping = false;
    this.refreshAir();
    this.lastWall = 0;
    this.wall = 0;
    body.setVelocity(0, 0);
    body.moves = false;
    player.face(axis);
    player.setPosition(this.ledge.x, this.ledge.y);
    audio.play('agrippe');
    return true;
  }

  #release() {
    if (!['hang', 'climb'].includes(this.state)) return;
    const { body } = this;
    body.checkCollision.none = false;
    body.moves = true;
    body.reset(this.player.x, this.player.y);
    this.grabWait = P.ledge.wait;
    this.hands = null;
    this.enter('free');
  }

  #onPlatform() {
    const { player, grid } = this, row = Math.floor((player.y + 2) / TILE);
    const tiles = [-HALF + 1, HALF - 1].map((dx) => grid.at(Math.floor((player.x + dx) / TILE), row));
    return !!player.perch || (tiles.includes(PLATFORM) && !tiles.includes(0));
  }

  #drop() {
    this.dropping = P.dropTime;
    this.dropFrom = this.player.y;
    this.grounded = false;
    this.coyote = 0;
    this.body.setVelocityY(60);
  }

  #land() {
    if (this.fallSpeed > 90) {
      this.landTimer = this.fallSpeed > 260 ? 0.14 : 0.07;
      audio.play(this.wading ? 'wade' : 'land');
      if (this.tread !== 'step') audio.play(this.tread);
      this.player.emit('landed', this.fallSpeed);
    }
    this.fallSpeed = 0;
    this.show = null;
    this.hands = null;
  }

  /** Le bruit du sol sous ses pieds : celui de la région, sauf sur les dalles et les nacelles. */
  get tread() {
    const { steps } = this.player.scene.room;
    return this.wading ? 'wade' : steps && !this.#onPlatform() ? `step-${steps}` : 'step';
  }

  #footsteps(dt) {
    const speed = Math.abs(this.body.velocity.x);
    if (!this.grounded || speed < 20) { this.stride = 12; return; }
    this.stride += speed * dt;
    if (this.stride > (speed > P.walkSpeed + 10 ? 36 : 24)) {
      this.stride = 0;
      audio.play(this.tread);
      this.player.emit('stepped', speed);
    }
  }

  // --- Quelle animation montrer --------------------------------------------------------

  animation(c, dt) {
    const { body } = this, { axis } = c, vx = Math.abs(body.velocity.x), vy = body.velocity.y;
    if (this.gesture && (this.gesture.time -= dt) <= 0) this.gesture = null;
    this.#rest(c, vx, dt);
    if (this.show && (this.show.time -= dt) <= 0) this.show = null;
    if (this.state !== 'free') return { hang: 'hang', climb: 'climb', dodge: 'dodge', dash: 'dash', swing: this.rope.pose, dive: 'dash', aim: 'apex', slam: 'fall', hurt: 'hurt', dead: 'death' }[this.state];
    if (this.sailing) return 'hang';
    if (!this.grounded) return this.wall ? 'wall' : this.show?.key ?? (vy < -70 ? 'jump' : vy < 90 ? 'apex' : 'fall');
    if (this.gesture) return this.gesture.key;
    if (vx > P.walkSpeed + 12) return 'run';
    if (vx > 12 && !(axis !== 0 && body.blocked[axis > 0 ? 'right' : 'left'])) return 'walk';
    if (this.landTimer > 0) return 'land';
    if (this.look) return this.look > 0 ? 'gaze' : 'peer';
    return this.still > MUSE.after && (this.still - MUSE.after) % MUSE.every < MUSE.time ? 'muse' : 'idle';
  }

  /** Immobile : il finit par s'occuper ; haut ou bas maintenu, il regarde plus loin. */
  #rest(c, vx, dt) {
    const { player } = this, quiet = this.grounded && vx < 5 && !c.axis && !this.busy && !player.script && !player.casting && !player.arsenal.active && !c.attackHeld;
    this.still = quiet ? this.still + dt : 0;
    const want = (c.up ? 1 : 0) - (c.down ? 1 : 0);
    this.gazing = quiet && want ? (this.gazing ?? 0) + dt : 0;
    this.look = this.gazing > 0.35 ? want : 0;
    if (want) this.still = 0;
  }
}
