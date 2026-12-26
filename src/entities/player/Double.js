import { DEPTH } from '../../data/constants.js';
import { audio } from '../../core/audio.js';
import { bus } from '../../core/bus.js';
import { POWERS } from '../../data/powers.js';
import { perk } from '../../systems/Perks.js';

const COLD = 0x8fd8ff, STAY = 9;      // secondes où l'écho tient sa dernière pose

/**
 * Le Double : Eon joue une scène, puis se retrouve à son point de départ ; un écho de lui
 * la rejoue pendant qu'il en joue une autre. L'écho pèse sur les dalles et frappe encore.
 */
export class Double {
  constructor(scene, player) {
    Object.assign(this, { scene, player });
    this.state = 'repos';                 // repos, joue (on enregistre), rejoue
    this.take = [];
    this.clock = 0;
    this.body = scene.add.sprite(0, 0, 'eon', 0).setDepth(DEPTH.player - 1).setVisible(false);
    this.arms = scene.add.sprite(0, 0, 'eon', 0).setDepth(DEPTH.player - 1).setVisible(false);
    this.glow = scene.add.image(0, 0, 'glow-cold').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setVisible(false);
    player.on('strike', (move, weapon, struck) => { if (this.state === 'joue') this.blows.push({ t: this.clock, move, weapon, swing: struck, id: player.arsenal.id }); });
  }

  /** Celui qui pèse sur les dalles, quand il existe. */
  get weight() { return this.state === 'rejoue' && this.now ? this.now : null; }
  get recording() { return this.state === 'joue'; }

  /** La touche : lancer la scène, la couper, ou renvoyer l'écho. Renvoie faux si rien n'a commencé. */
  press() {
    if (this.state === 'joue') { this.cut(); return true; }
    if (this.state === 'rejoue') { this.dismiss(); }
    const { player } = this;
    this.state = 'joue';
    this.clock = 0;
    this.take = [];
    this.blows = [];
    this.from = { x: player.x, y: player.y, facing: player.facing };
    this.#pose(this.body, player.figure, player.x, player.y, player.flipX, 0.4);
    this.arms.setVisible(false);
    this.scene.effects.spell('tresse', player.x, player.y, 'lune');
    audio.play('double-a');
    bus.emit('cast', { id: 'double', on: true, seconds: this.length });
    return true;
  }

  /** Durée d'une scène. */
  get length() { return POWERS.double.lasts + perk('encore'); }

  /** Fin de la scène : retour au départ, l'écho entre. */
  cut() {
    if (this.state !== 'joue') return;
    const { player, scene, from } = this;
    scene.effects.ghost(player.figure, COLD, 0.8);
    scene.effects.wisps.emitParticleAt(player.x, player.y - 18, 18);
    player.placeAt(from.x, from.y);
    player.face(from.facing);
    player.shield(0.45, 'rebond');
    scene.effects.spell('tresse', from.x, from.y, 'echo', { scale: 1.3 });
    audio.play('double-b');
    this.state = 'rejoue';
    this.clock = 0;
    this.i = 0;
    this.swings = new Map();
    this.owed = [...this.blows];
    bus.emit('cast', { id: 'double', on: false });
  }

  dismiss() {
    if (this.state === 'rejoue' && this.now) this.scene.effects.wisps.emitParticleAt(this.now.x, this.now.y - 18, 14);
    if (this.state === 'joue') bus.emit('cast', { id: 'double', on: false });
    this.state = 'repos';
    this.now = null;
    for (const s of [this.body, this.arms, this.glow]) s.setVisible(false);
  }

  #pose(sprite, from, x, y, flip, alpha) {
    if (sprite.texture.key !== from.texture.key) sprite.setTexture(from.texture.key, from.frame.name); else sprite.setFrame(from.frame.name);
    sprite.setOrigin(from.originX, from.originY).setPosition(x, y).setFlipX(flip).setAlpha(alpha).setVisible(true).setTint(COLD);
  }

  /** `hurt` : Eon a été touché pendant la scène ; elle s'arrête là. */
  update(dt) {
    const { player, scene } = this;
    if (this.state === 'repos') return;
    this.clock += dt;
    if (this.state === 'joue') {
      const f = player.figure;
      this.take.push({ t: this.clock, x: player.x, y: player.y, key: f.texture.key, frame: f.frame.name, ox: f.originX, oy: f.originY, flip: player.flipX, ground: player.grounded });
      if (player.dead || scene.busy) { this.dismiss(); return; }
      if (this.clock >= this.length || player.movement.state === 'hurt') this.cut();
      return;
    }
    const { take } = this, end = take.at(-1);
    if (!end || this.clock > end.t + STAY) { this.dismiss(); return; }
    while (this.i < take.length - 1 && take[this.i + 1].t <= this.clock) this.i++;
    const s = take[this.i], tail = Math.max(0, this.clock - end.t);
    this.now = { x: s.x, y: s.y };
    const { body } = this;
    if (body.texture.key !== s.key) body.setTexture(s.key, s.frame); else if (body.frame.name !== s.frame) body.setFrame(s.frame);
    body.setOrigin(s.ox, s.oy).setPosition(s.x, s.y).setFlipX(s.flip).setTint(COLD).setAlpha((tail > STAY - 2 && Math.floor(tail * 8) % 2 ? 0.3 : 0.66)).setVisible(true);
    this.glow.setVisible(true).setPosition(s.x, s.y - 20).setAlpha(0.55);
    if (Math.random() < dt * 10) scene.effects.wisps.emitParticleAt(s.x + (Math.random() - 0.5) * 12, s.y - Math.random() * 34, 1);
    while (this.owed.length && this.owed[0].t <= this.clock) {
      const b = this.owed.shift();
      if (!this.swings.has(b.swing)) { this.swings.set(b.swing, new Set()); scene.effects.wisps.emitParticleAt(s.x + (s.flip ? -26 : 26), s.y - 22, 4); audio.play('swing-spectrale', { near: 0.4 }); }
      scene.combat.echo(b, s, s.flip ? -1 : 1, this.swings.get(b.swing));
    }
  }
}
