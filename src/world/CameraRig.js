// Caméra d'exploration : anticipe la direction, ignore les petits sauts,
// et reste calée sur les pixels pour éviter tout tremblement.
const approach = (from, to, rate, dt) => to + (from - to) * Math.exp(-rate * dt);

export class CameraRig {
  constructor(scene, target, bounds) {
    this.camera = scene.cameras.main;
    this.target = target;
    this.bounds = bounds;
    this.lookX = 0;
    this.anchorY = target.y;
    this.lift = 0;          // décalage vertical souhaité, en pixels
    this.lifted = 0;
    this.shakeTime = 0;
    this.shakeForce = 0;
    this.cine = { x: 0, y: 0, mix: 0 };   // point visé par une cinématique (mix : 0 = Eon, 1 = le point)
    this.camera.setBounds(0, 0, bounds.width, bounds.height);
    this.snap();
  }

  snap() {
    this.lookX = this.target.facing * 20;
    this.anchorY = this.target.y;
    this.update(0);
  }

  shake(force, seconds) { this.shakeForce = force; this.shakeTime = seconds; }

  update(dt) {
    const { target, camera, bounds } = this;
    const w = camera.width;
    const h = camera.height;
    const speed = Math.abs(target.body.velocity.x);
    this.lookX = approach(this.lookX, target.facing * (20 + speed * 0.24), speed > 20 ? 1.9 : 1.1, dt);

    this.lifted = approach(this.lifted, this.lift, 1.6, dt);

    // À l'air libre, la caméra attend que l'écart devienne important.
    const gap = target.y - this.anchorY;
    const slack = h * 0.2;
    if (target.grounded) this.anchorY = approach(this.anchorY, target.y, 5, dt);
    else if (Math.abs(gap) > slack) this.anchorY = approach(this.anchorY, target.y - Math.sign(gap) * slack, 11, dt);

    let x = Math.round(target.x) + Math.round(this.lookX) - Math.round(w / 2);
    let y = Math.round(this.anchorY - this.lifted - h * 0.6);
    const { cine } = this;
    if (cine.mix > 0) { x += Math.round((cine.x - w / 2 - x) * cine.mix); y += Math.round((cine.y - h / 2 - y) * cine.mix); }
    x = Phaser.Math.Clamp(x, 0, Math.max(0, bounds.width - w));
    y = Phaser.Math.Clamp(y, 0, Math.max(0, bounds.height - h));
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      const f = this.shakeForce * Math.min(1, this.shakeTime * 2);
      x += Math.round((Math.random() - 0.5) * 2 * f);
      y += Math.round((Math.random() - 0.5) * 2 * f);
    }
    camera.setScroll(x, y);
  }
}
