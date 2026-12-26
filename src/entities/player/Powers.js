import { POWERS, CAST } from '../../data/powers.js';
import { PLAYER } from '../../data/player.js';
import { DEPTH } from '../../data/constants.js';
import { input } from '../../core/input.js';
import { audio } from '../../core/audio.js';
import { perk, costOf } from '../../systems/Perks.js';
import { Double } from './Double.js';
import { HUE } from '../../data/hues.js';

const { focus: FOCUS } = PLAYER;

/** Les pouvoirs qui dépensent de l'Echo, et le recueillement qui en fait de la vie. */
export class Powers {
  constructor(scene, player, combat) {
    Object.assign(this, { scene, player, combat });
    this.waves = [];
    this.cuts = null;          // griffe en cours
    this.focus = 0;
    this.double = new Double(scene, player);
  }

  /** `free` : Eon n'est face à aucun objet, E peut servir à se recueillir. */
  step(dt, free) {
    const { player } = this;
    const ready = !player.script && !player.dead && !player.casting && !player.movement.busy;
    if (ready) for (const id of CAST) if (input.justPressed(id)) this.#use(id);
    this.#focus(dt, ready && free);
    this.#cutting(dt);
    this.waves = this.waves.filter((w) => this.#wave(w, dt));
  }

  #use(id) {
    const { player, scene } = this, power = POWERS[id];
    if (!player.can(id) || (id === 'vision' && scene.vision.active)) return;
    // Couper la scène, ou relancer le temps, ne coûte rien.
    if (id === 'double' && this.double.recording) { this.double.press(); return; }
    if (id === 'canari') { scene.canary.send({ up: input.isDown('up'), down: input.isDown('down') }); return; }
    if (id === 'suspens' && scene.still.active) { scene.still.stop(); return; }
    if (!player.vitals.spend(costOf(id))) { audio.play('vide'); return; }
    if (id === 'onde') {
      player.cast('cast', power.pause);
      audio.play('onde');
      const x = player.x + player.facing * 16, y = player.y - 20;
      scene.effects.spell('souffle', x, y, 'echo', { scale: 0.8, flat: 1.3, power: 0 });
      scene.effects.spell('anneau', x, y, 'echo', { scale: 0.62, flat: 1.5, power: 0 });
      const sprite = scene.add.sprite(x, y, 'wave').setDepth(DEPTH.fx + 1).setFlipX(player.facing < 0).setScale(0.6).play('wave');
      this.waves.push({ sprite, dir: player.facing, life: power.life, struck: new Set(), light: scene.lighting.add({ hue: HUE.sorts, x, y, radius: 80, power: 0.9 }) });
    } else if (id === 'griffe') {
      player.cast('claw', power.pause);
      player.shield(0.2, 'griffe');
      audio.play('griffe');
      scene.effects.once('rift', player.x + player.facing * 34, player.y - 24, { depth: DEPTH.player + 2, flip: player.facing < 0 });
      scene.effects.spell('entaille', player.x + player.facing * 40, player.y - 24, 'faille', { scale: 1.1, flip: player.facing < 0 });
      this.cuts = { clock: 0, done: 0, dir: player.facing };
    } else if (id === 'suspens') {
      player.cast('receive', power.pause);
      scene.still.start(power.lasts + perk('still'));
      scene.effects.ring(player.x, player.y - 20, 'glow-cold', 5);
      scene.effects.spell('rosace', player.x, player.y - 20, 'lune', { scale: 2.6, back: true, alpha: 0.8 });
    } else if (id === 'double') {
      this.double.press();
    } else {
      player.cast('receive', power.pause);
      scene.vision.start(power.lasts);
      scene.effects.ring(player.x, player.y - 20, 'glow-warm', 2.4);
      scene.effects.spell('oeil', player.x, player.y - 30, 'or', { scale: 1.4, back: true });
    }
  }

  #wave(w, dt) {
    const { combat, scene } = this, { speed, damage } = POWERS.onde, { sprite } = w, big = 1 + perk('wave');
    sprite.x += w.dir * speed * dt;
    w.light.x = sprite.x;
    w.life -= dt;
    sprite.setScale(Math.min(big, sprite.scale + dt * 5)).setAlpha(Math.min(1, w.life * 5));
    if (Math.random() < dt * 40) scene.effects.wisps.emitParticleAt(sprite.x, sprite.y + (Math.random() - 0.5) * 44, 1);
    combat.strike(new Phaser.Geom.Rectangle(sprite.x - 16 * big, sprite.y - 24 * big, 32 * big, 46 * big), { damage: damage * big, critPower: 1.6, push: 80, stagger: 1.6, kind: 'onde' }, w.struck);
    scene.barriers.sing(sprite.x, sprite.y);
    const { grid } = scene.terrain, tx = Math.floor((sprite.x + w.dir * 12) / 16), ty = Math.floor(sprite.y / 16);
    if (w.life > 0 && !grid.solid(tx, ty) && !scene.barriers.stops(sprite.x + w.dir * 12, sprite.y)) return true;
    scene.effects.burst(sprite.x, sprite.y, [0xaef5e6, 0x4fd0c8, 0x1f7d92], 8);
    scene.effects.spell('souffle', sprite.x, sprite.y, 'echo', { scale: 0.8 * big });
    scene.lighting.remove(w.light);
    sprite.destroy();
    return false;
  }

  /** Trois entailles à 0,08 s d'intervalle. */
  #cutting(dt) {
    const { cuts, player, combat } = this;
    if (!cuts) return;
    cuts.clock += dt;
    const { box: [back, front, up, down], damage } = POWERS.griffe;
    while (cuts.done < 3 && cuts.clock > 0.06 + cuts.done * 0.08) {
      cuts.done++;
      const x = cuts.dir > 0 ? player.x - back : player.x - front;
      combat.strike(new Phaser.Geom.Rectangle(x, player.y - up, back + front, up - down), { damage, crit: 0.2, critPower: 1.6, push: 60, stagger: 1.6, kind: 'griffe' });
    }
    if (cuts.done >= 3) this.cuts = null;
  }

  /** Garder E appuyé, immobile : l'Echo devient de la vie. Un coup reçu interrompt tout. */
  #focus(dt, allowed) {
    const { player, scene } = this, { vitals } = player;
    const can = allowed && input.isDown('interact') && player.grounded && !input.isDown('left') && !input.isDown('right')
      && !player.arsenal.active && player.can('onde') && vitals.hp < vitals.maxHp && (this.focus > 0 || vitals.echo >= FOCUS.cost);
    if (!can) { if (this.focus > 0) { this.focus = 0; if (player.pose === 'focus') player.pose = null; } return; }
    if (this.focus === 0) audio.play('charge', { rate: 0.7 });
    this.focus += dt;
    player.pose = 'focus';
    if (Math.random() < dt * 34) { const a = Math.random() * 6.28; scene.effects.wisps.emitParticleAt(player.x + Math.cos(a) * 24, player.y - 18 + Math.sin(a) * 22, 1); }
    if (this.focus < FOCUS.time / (1 + perk('focus'))) return;
    this.focus = 0.0001;
    if (!vitals.spend(FOCUS.cost)) return;
    this.combat.mend(FOCUS.heal + perk('balm'));
    scene.effects.ring(player.x, player.y - 18);
    scene.effects.spell('etincelles', player.x, player.y - 22, 'seve', { scale: 0.9 });
    audio.play('repos', { near: 0.7 });
  }
}
