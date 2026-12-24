import { PLAYER as P } from '../config/player.js';
import { DEPTH } from '../config/constants.js';
import { EON } from '../art/kit.js';
import { Scarf } from '../life/Scarf.js';
import { input } from '../core/input.js';
import { audio } from '../core/audio.js';

const approach = (value, target, step) => (value < target ? Math.min(value + step, target) : Math.max(value - step, target));

/**
 * Eon. Les règles de déplacement sont ici, leurs réglages dans config/player.js.
 * `controls` peut être remplacé (cinématiques, tests) : { axis, run, jump, jumpHeld }.
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'eon', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.player).setOrigin(EON.ox / EON.width, EON.oy / EON.height);
    this.body.setSize(P.body.width, P.body.height, false);
    this.body.setOffset(EON.ox - P.body.width / 2, EON.oy - P.body.height);
    this.body.setMaxVelocity(1000, P.maxFall);
    this.facing = 1;
    this.grounded = false;
    this.wading = false;
    this.script = null;       // contrôles imposés par une cinématique
    this.pose = null;         // animation imposée par une cinématique
    this.scarf = new Scarf(scene, x, y - 26, DEPTH.player - 1);
    this.coyote = 0;
    this.buffer = 0;
    this.jumping = false;
    this.landTimer = 0;
    this.stride = 0;
    this.fallSpeed = 0;
    this.play('eon-idle');
  }

  /** Place les pieds d'Eon sur un point du monde. */
  placeAt(x, y) {
    this.body.reset(x, y);
    this.grounded = false;
    this.jumping = false;
    this.fallSpeed = 0;
    this.coyote = 0;
    this.buffer = 0;
    this.scarf.reset(x, y - 26);
  }

  setVisible(on) { this.scarf?.setVisible(on); return super.setVisible(on); }
  setAlpha(a) { this.scarf?.setAlpha(a); return super.setAlpha(a); }

  /** Attache l'écharpe au cou de l'image affichée. */
  dress(time, dt) {
    const [nx, ny] = EON.necks[Number(this.frame.name)] ?? [EON.ox, EON.oy - 26];
    this.scarf.update(time, dt, { x: this.x + (nx - EON.ox) * (this.flipX ? -1 : 1), y: this.y + ny - EON.oy }, this.facing);
  }

  readControls() {
    if (this.script) return { axis: 0, run: false, jump: false, jumpHeld: false, ...this.script };
    return {
      axis: (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0),
      run: input.isDown('run'),
      jump: input.justPressed('jump'),
      jumpHeld: input.isDown('jump'),
    };
  }

  step(dt) {
    const c = this.readControls();
    const body = this.body;
    const wasGrounded = this.grounded;
    this.grounded = body.blocked.down && body.velocity.y >= 0;

    if (this.grounded && !wasGrounded) this.#land();
    if (!this.grounded) this.fallSpeed = Math.max(0, body.velocity.y);

    this.#walk(c, dt);
    this.#jump(c, dt);
    this.#gravity(dt);
    this.#footsteps(dt);
    this.#animate(c, dt);
  }

  #walk({ axis, run }, dt) {
    const body = this.body;
    const top = (run ? P.runSpeed : P.walkSpeed) * (this.wading ? P.shallowWaterFactor : 1);
    const goal = axis * top;
    let rate;
    if (axis === 0) rate = this.grounded ? P.groundDecel : P.airDecel;
    else rate = this.grounded ? P.groundAccel : P.airAccel;
    if (axis !== 0 && Math.sign(body.velocity.x) === -axis) rate *= P.turnBoost;
    body.setVelocityX(approach(body.velocity.x, goal, rate * dt));
    if (axis !== 0) {
      this.facing = axis;
      this.setFlipX(axis < 0);
    }
  }

  #jump({ jump, jumpHeld }, dt) {
    const body = this.body;
    this.coyote = this.grounded ? P.coyoteTime : this.coyote - dt;
    this.buffer = jump ? P.jumpBuffer : this.buffer - dt;

    if (this.buffer > 0 && this.coyote > 0) {
      body.setVelocityY(-P.jumpSpeed);
      this.buffer = 0;
      this.coyote = 0;
      this.jumping = true;
      this.grounded = false;
      this.emit('jumped');
      audio.play('jump');
    }
    if (this.jumping && !jumpHeld && body.velocity.y < 0) {
      body.setVelocityY(body.velocity.y * P.jumpCutFactor);
      this.jumping = false;
    }
    if (body.velocity.y >= 0) this.jumping = false;
  }

  #gravity() {
    const vy = this.body.velocity.y;
    let g = vy < 0 ? P.gravityUp : P.gravityDown;
    if (!this.grounded && Math.abs(vy) < P.apexThreshold) g = P.gravityApex;
    this.body.setGravityY(g);
  }

  #land() {
    if (this.fallSpeed > 90) {
      this.landTimer = this.fallSpeed > 260 ? 0.14 : 0.07;
      audio.play(this.wading ? 'wade' : 'land');
      this.emit('landed', this.fallSpeed);
    }
    this.fallSpeed = 0;
  }

  #footsteps(dt) {
    const speed = Math.abs(this.body.velocity.x);
    if (!this.grounded || speed < 20) { this.stride = 12; return; }
    this.stride += speed * dt;
    if (this.stride > (speed > P.walkSpeed + 10 ? 36 : 24)) {
      this.stride = 0;
      audio.play(this.wading ? 'wade' : 'step');
      this.emit('stepped', speed);
    }
  }

  #animate({ axis }, dt) {
    this.landTimer -= dt;
    const vx = Math.abs(this.body.velocity.x);
    if (this.pose) { this.play(`eon-${this.pose}`, true); return; }
    let key = 'idle';
    if (!this.grounded) key = this.body.velocity.y < -70 ? 'jump' : this.body.velocity.y < 90 ? 'apex' : 'fall';
    else if (vx > P.walkSpeed + 12) key = 'run';
    else if (vx > 12 && !(axis !== 0 && this.body.blocked[axis > 0 ? 'right' : 'left'])) key = 'walk';
    else if (this.landTimer > 0) key = 'land';
    this.play(`eon-${key}`, true);
    this.anims.timeScale = key === 'walk' && this.wading ? 0.7 : 1;
  }
}
