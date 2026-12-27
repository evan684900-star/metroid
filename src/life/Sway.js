import { snap } from '../core/viewport.js';

/**
 * Objet souple : l'image est découpée en bandes qui ondulent.
 * `hang` (chaînes, lianes) se balance d'un bloc ; `cloth` (bannières) ondule.
 * Eon les fait bouger en passant.
 */
export class Sway {
  constructor(scene, key, x, y, { depth, amp = 3, speed = 0.9, mode = 'hang', originX = 0.5, strip = 4, alpha = 1, tint = null, up = false }) {
    this.x = x; this.y = y; this.amp = amp; this.speed = speed; this.mode = mode;
    this.push = 0; this.swing = 0; this.phase = (x * 0.37 + y) % 6.28;
    const texture = scene.textures.get(key), { width, height } = texture.getSourceImage();
    this.height = height;
    this.top = up ? y - height : y;           // `up` : vu de l'Envers, ce qui pendait se dresse
    this.width = width;
    this.strips = [];
    for (let top = 0; top < height; top += strip) {
      const name = `s${strip}-${top}`;
      if (!texture.has(name)) texture.add(name, 0, 0, top, width, Math.min(strip, height - top));
      const part = scene.add.image(x, up ? y - top : y + top, key, name).setOrigin(originX, up ? 1 : 0).setFlipY(up).setDepth(depth).setAlpha(alpha);
      this.strips.push(tint ? part.setTint(tint) : part);
    }
  }

  update(time, dt, player) {
    if (player) {
      const dx = Math.abs(player.x - this.x);
      if (dx < 18 && player.y > this.top && player.y - 40 < this.top + this.height) this.push += player.body.velocity.x * dt * 0.22;
    }
    // Ressort amorti
    this.push += -this.swing * 9 * dt;
    this.push *= Math.exp(-1.3 * dt);
    this.swing += this.push * dt * 6;
    const t = time * 0.001 * this.speed + this.phase, n = this.strips.length;
    for (let i = 0; i < n; i++) {
      const u = (i + 1) / n;
      const idle = this.mode === 'cloth' ? Math.sin(t * 2.2 - u * 5) * this.amp * u : Math.sin(t) * this.amp * u ** 1.4;
      this.strips[i].x = snap(this.x + idle + this.swing * u ** 1.5);
    }
  }
}
