import { Boss } from './Boss.js';

/** Un gardien que rien ne pose au sol : il flotte, plonge, et ne tombe que sonné. */
export class Hoverer extends Boss {
  constructor(scene, data) {
    super(scene, data);
    this.body.setAllowGravity(false).setGravityY(0);
  }

  sleep() { this.body.setVelocity(0, 0); }

  /** Se laisse porter vers un point. À rappeler à chaque image. */
  drift(x, y, speed, grip = 5) {
    const { body, field } = this, dx = Phaser.Math.Clamp(x, field.left + 40, field.right - 40) - this.x, dy = Math.min(y, field.floor) - this.y, far = Math.hypot(dx, dy) || 1;
    const v = Math.min(speed, far * 4), k = 1 - Math.exp(-grip * this.dt);
    body.setVelocity(body.velocity.x + (dx / far * v - body.velocity.x) * k, body.velocity.y + (dy / far * v - body.velocity.y) * k);
  }

  /** Va jusqu'à un point, en `patience` secondes au plus. */
  *glide(x, y, speed, patience = 1.2, near = 14) { for (let t = 0; t < patience && Math.hypot(x - this.x, y - this.y) > near; t += this.dt) { this.drift(x, y, speed, 8); yield; } }

  /** L'élan d'un coup s'éteint tout seul, puisqu'aucun sol ne le freine. */
  step(dt, player) {
    super.step(dt, player);
    const { body, field } = this;
    if (this.dead || this.state === 'stunned' || this.state === 'open' || this.state === 'shift') {
      const low = this.y >= field.floor;
      body.setVelocityY(low ? 0 : Math.min(460, body.velocity.y + 900 * dt));
      if (low) this.y = field.floor;
      if (this.state !== 'stunned') body.setVelocityX(body.velocity.x * Math.exp(-8 * dt));
    } else if (this.state === 'strike' && !this.flying) body.setVelocity(body.velocity.x * Math.exp(-(this.brake ?? 4) * dt), body.velocity.y * Math.exp(-6 * dt));
  }

  rot() {}
}
