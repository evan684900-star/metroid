import { DEPTH, TILE } from '../../data/constants.js';
import { GLOW_HUE, HUE } from '../../data/hues.js';

/** Ce qu'on peut cracher. `turn` : virage en radians par seconde ; `fall` : pesanteur ; `aims` : il pointe où il va ; `solid` : la lame ne le renvoie pas. */
export const SHOTS = {
  orbe: { key: 'orb', turn: 0.55, glow: 'glow-menace', debris: [0xffd0c0, 0xe04a5a, 0x7a1840] },
  souffle: { key: 'orb-souffle', turn: 1.15, glow: 'glow-cold', debris: [0xf0ffd8, 0x9fdc8a, 0x2f7a5a], sound: 'souffle' },
  note: { key: 'orb-note', fall: 260, glow: 'glow-rift', debris: [0xf2e4ff, 0xb07cf0, 0x5a2a9a], sound: 'crache' },
  caillou: { key: 'caillou', fall: 420, solid: true, spin: 6, debris: [0x8a6a58, 0x57413a, 0xc09a78], sound: 'terre' },
  etincelle: { key: 'orb-eclair', turn: 0, glow: 'glow-cold', debris: [0xffffff, 0x9ff0ff, 0x3a78c8], sound: 'decharge' },
  sang: { key: 'orb', turn: 0, glow: 'glow-menace', debris: [0xffd0c0, 0xe04a5a, 0x7a1840], sound: 'orbe' },
  ruban: { key: 'ruban', turn: 0, fall: 150, solid: false, spin: 4, debris: [0xffe0b0, 0xd85a48, 0x541a2c] },
  larme: { key: 'larme', fall: 330, glow: 'glow-cold', debris: [0xf0fbff, 0x9fd0ff, 0x4a78c0] },
  confetti: { key: 'confetti', fall: 360, spin: 7, debris: [0xffd8a0, 0xf4708a, 0x7fd0e0], sound: 'crache' },
  pince: { key: 'pince', turn: 0, fall: 40, spin: 9, solid: true, debris: [0xd8a064, 0x9a6a3c, 0xc8d4dc], sound: null },
  epingle: { key: 'epingle', turn: 0.3, aims: true, debris: [0xf4f0e4, 0xe0485a, 0x3a2034], sound: 'swing-lance' },
  braise: { key: 'escarbille-vive', turn: 0.2, glow: 'glow-warm', debris: [0xfff0c0, 0xf08030, 0x5a2018], sound: 'braise' },
  schiste: { key: 'schiste', fall: 460, solid: true, spin: 6, debris: [0x8c94a0, 0x343847, 0x1e202c], sound: 'terre' },
  feuillet: { key: 'feuillet', turn: 0.95, debris: [0xf6f2e4, 0xc8bca8, 0xb0303c], sound: 'crache' },
  plume: { key: 'plume-noire', turn: 0, aims: true, debris: [0x6a7a9c, 0x2c3450, 0xb4c0d4], sound: 'swing-lance' },
  encrier: { key: 'encrier', fall: 420, spin: 5, solid: true, debris: [0x4a4468, 0x08060e, 0x6a5a9c], sound: 'crache' },
  bronze: { key: 'onde-bronze', turn: 0, aims: true, glow: 'glow-warm', debris: [0xfff0c0, 0xe0a040, 0x8a5a30], sound: 'orbe' },
  silence: { key: 'silence-noir', turn: 0.5, glow: 'glow-rift', debris: [0x0a0a14, 0x3a3a5a, 0xe8e8ff], sound: 'silence' },
  // Ceux d'Eon : la Plume, le Souffle retenu, son compagnon.
  encre: { key: 'orb-encre', fall: 620, glow: 'glow-rift', debris: [0xc8c0ff, 0x7a6ad8, 0x2c2068], life: 1.6 },
  lame: { key: 'lame-air', glow: 'glow-cold', debris: [0xffffff, 0xd8f4f0, 0x8cc8d0], life: 0.62, pierces: true, flips: true },
  ami: { key: 'orb-ami', glow: 'glow-warm', debris: [0xffffff, 0xfff0c0, 0xf0c060], life: 1.2 },
};

/** Projectile d'un ennemi. Un coup de lame bien placé le renvoie, sauf s'il est en pierre. */
export class Projectile {
  constructor(scene, x, y, vx, vy, damage, look = SHOTS.orbe) {
    Object.assign(this, { vx, vy, damage, look, solid: !!look.solid, owner: 'ennemi', life: look.life ?? 4.5 });
    this.sprite = scene.add.sprite(x, y, look.key).setDepth(DEPTH.fx + 1);
    if (scene.anims.exists(look.key)) this.sprite.play(look.key);
    if (look.glow) this.halo = scene.add.image(x, y, look.glow).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(look.glow === 'glow-menace' ? 1.2 : look.glow === 'glow-warm' ? 0.35 : 0.7);
    if (look.glow) this.light = scene.lighting.add({ x, y, radius: 62, power: 0.9, hue: GLOW_HUE[look.glow], mist: 1.4, fine: true });
  }

  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }
  get area() { return new Phaser.Geom.Rectangle(this.x - 5, this.y - 5, 10, 10); }

  reflect(dir) {
    const speed = Math.max(300, Math.hypot(this.vx, this.vy) * 2.3);
    this.owner = 'eon';
    this.vx = dir * speed;
    this.vy = this.look.fall ? -40 : this.vy * -0.3;
    this.life = 1.6;
    this.sprite.setTint(0x9ff5e6);
    this.halo?.setTexture('glow-cold').setScale(0.7);
    if (this.light) this.light.hue = HUE.sorts;
  }

  update(dt, player, grid) {
    const { turn = 0, fall = 0, spin = 0 } = this.look, enemy = this.owner !== 'eon';
    if (enemy && turn) {
      // Il se laisse un peu attirer, pas assez pour être injuste.
      const speed = Math.hypot(this.vx, this.vy), want = Math.atan2(player.y - 14 - this.y, player.x - this.x), now = Math.atan2(this.vy, this.vx);
      const bend = Phaser.Math.Clamp(Phaser.Math.Angle.Wrap(want - now), -turn * dt, turn * dt);
      this.vx = Math.cos(now + bend) * speed; this.vy = Math.sin(now + bend) * speed;
    }
    this.vy += fall * dt * (enemy ? 1 : 0.4);
    this.sprite.x += this.vx * dt; this.sprite.y += this.vy * dt;
    if (this.look.aims) this.sprite.rotation = Math.atan2(this.vy, this.vx);
    if (spin) this.sprite.rotation += spin * dt * Math.sign(this.vx);
    this.halo?.setPosition(this.x, this.y);
    if (this.light) Object.assign(this.light, { x: this.x, y: this.y });
    this.life -= dt;
    if (this.life > 0 && !grid.solid(Math.floor(this.x / TILE), Math.floor(this.y / TILE))) return true;
    if (this.life > 0) this.sprite.scene.effects.burst(this.x, this.y, this.look.debris, 5);
    this.destroy();
    return false;
  }

  burst(effects) { effects.burst(this.x, this.y, this.look.debris, 9); this.destroy(); }
  destroy() { this.sprite.scene?.lighting.remove(this.light); this.sprite.destroy(); this.halo?.destroy(); }
}
