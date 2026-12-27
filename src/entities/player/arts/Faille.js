import { DEPTH } from '../../../data/constants.js';
import { POWERS } from '../../../data/powers.js';
import { HUE } from '../../../data/hues.js';
import { audio } from '../../../core/audio.js';
import { bus } from '../../../core/bus.js';

const SHARDS = [0xf2e4ff, 0xb07cf0, 0x5a2a9a];

/** La Faille : une déchirure laissée derrière soi. On la referme en revenant, et tout ce qui est entre les deux est coupé. */
export class Faille {
  constructor(powers) { Object.assign(this, { scene: powers.scene, player: powers.player, combat: powers.combat }); this.door = null; }

  get open() { return !!this.door; }

  cut() {
    const { scene, player } = this, { lasts, pause } = POWERS.faille, x = player.x, y = player.y;
    player.cast('claw', pause, true);
    audio.play('faille-ouvre');
    const sprite = scene.add.sprite(x, y - 20, 'faille-ouverte').setDepth(DEPTH.player - 1).setScale(0.2, 1);
    const halo = scene.add.image(x, y - 20, 'glow-rift').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.7);
    scene.tweens.add({ targets: sprite, scaleX: 1, duration: 160, ease: 'Back.Out' });
    scene.effects.spell('entaille', x, y - 20, 'faille', { scale: 0.8, angle: 90, alpha: 0.7, power: 0.4 });
    this.door = { x, y, facing: player.facing, left: lasts, sprite, halo, light: scene.lighting.add({ hue: HUE.faille, x, y: y - 20, radius: 90, power: 0.9 }) };
  }

  /** Retour à la déchirure, en un trait. */
  back() {
    const { scene, player, combat, door: { x, y, facing } } = this, { effects } = scene, { damage } = POWERS.faille, from = { x: player.x, y: player.y }, far = Math.hypot(x - from.x, y - from.y);
    this.close();
    player.placeAt(x, y);
    player.face(Math.sign(from.x - x) || facing);
    player.movement.refreshAir();
    player.shield(0.4, 'faille');
    audio.play('faille-ferme');
    const line = new Phaser.Geom.Line(from.x, from.y - 18, x, y - 18);
    for (const foe of combat.foes) {
      const { body } = foe;
      if (foe.dead || foe.buried || !Phaser.Geom.Intersects.LineToRectangle(line, new Phaser.Geom.Rectangle(body.x - 6, body.y - 6, body.width + 12, body.height + 12))) continue;
      combat.riposte(foe, { damage: damage * (1 + Math.min(1, far / 260)), crit: 0.25, critPower: 1.8, push: 40, stagger: 2, kind: 'griffe', power: 'faille', heavy: true, at: body.center.y });
    }
    for (let i = 0, n = Math.ceil(far / 13); i <= n; i++) effects.release(from.x + (x - from.x) * i / n, from.y - 18 + (y - from.y) * i / n, SHARDS, 2, 7);
    effects.spell('trait', (from.x + x) / 2, (from.y + y) / 2 - 18, 'faille', { scale: Math.max(0.8, far / 70), flat: 0.6, angle: Math.atan2(y - from.y, x - from.x) * 180 / Math.PI, power: 0.8 });
    effects.spell('entaille', x, y - 20, 'faille', { scale: 1.1, power: 0.6 });
    effects.ring(x, y - 20, 'glow-rift', 2);
    effects.shake(2.4, 0.16);
    bus.emit('stitched', far);
  }

  /** Une lutte qui commence ne laisse pas de porte derrière elle. */
  close() {
    const { door, scene } = this;
    if (!door) return;
    this.door = null;
    scene.lighting.remove(door.light);
    scene.tweens.add({ targets: [door.sprite, door.halo], scaleX: 0, alpha: 0, duration: 180, onComplete: () => { door.sprite.destroy(); door.halo.destroy(); } });
  }

  update(dt, time) {
    const { door, scene } = this;
    if (!door) return;
    if ((door.left -= dt) <= 0 || this.player.dead) { audio.play('faille-ferme', { near: 0.35, rate: 1.4 }); this.close(); return; }
    const weak = door.left < 1.6 ? 0.5 + 0.5 * Math.sin(time * 0.03) : 1;
    door.sprite.setAlpha(weak).setFrame(Math.floor(time / 90) % 4);
    door.halo.setAlpha(weak * (0.6 + 0.15 * Math.sin(time * 0.006)));
    door.light.power = 0.9 * weak;
    if (Math.random() < dt * 14) scene.effects.release(door.x, door.y - 20, SHARDS, 1, 22);
  }
}
