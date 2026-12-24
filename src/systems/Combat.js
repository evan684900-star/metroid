import { DEPTH } from '../data/constants.js';
import { settings } from '../core/settings.js';
import { save } from '../core/save.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { Projectile } from '../entities/foes/Projectile.js';
import { Mote } from '../entities/props/Mote.js';

const rect = (x, y, facing, [back, front, up, down]) => new Phaser.Geom.Rectangle(facing > 0 ? x - back : x - front, y - up, back + front, up - down);
const overlap = Phaser.Geom.Intersects.RectangleToRectangle;
const bounds = (body) => new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
const bar = (body, grow = 0) => new Phaser.Geom.Rectangle(body.x - grow, body.y - grow, body.width + grow * 2, body.height + grow * 2);

/**
 * L'arbitre : qui touche qui, combien ça fait mal, et ce que ça rapporte.
 * Les armes, les pouvoirs et les ennemis passent tous par ici.
 */
export class Combat {
  constructor(scene, { player, effects, barriers }) {
    Object.assign(this, { scene, player, effects, barriers });
    this.foes = [];
    this.shots = [];
    this.motes = [];
    this.sure = false;             // prochain coup critique garanti (esquive parfaite)
    this.bars = scene.add.graphics().setDepth(DEPTH.glow + 1);

    player.on('strike', (move, weapon, struck) => this.#swing(move, weapon, struck));
    player.on('slash', (move, weapon, id) => effects.slash(player, move, id));
    player.on('charged', () => effects.ring(player.x, player.y - 20, 'glow-cold', 1));
  }

  get difficulty() { return settings.difficulty; }

  // --- Eon frappe -----------------------------------------------------------------

  #swing(move, weapon, struck) {
    const { player } = this;
    const area = rect(player.x, player.y, player.facing, move.box);
    const hit = this.strike(area, {
      damage: weapon.damage * move.power, crit: weapon.crit, critPower: weapon.critPower, push: move.push,
      stagger: move.stagger, echo: weapon.echo, heavy: move.heavy, kind: 'arme', leech: weapon.leech,
    }, struck);
    if (hit && move === weapon.down) { player.movement.bounce(300); player.shield(0.08, 'rebond'); }
  }

  /**
   * Applique un coup d'Eon à une zone. `struck` retient ce qui a déjà été
   * touché par le même geste. Renvoie vrai si quelque chose a été touché.
   */
  strike(area, blow, struck = new Set()) {
    let any = false;
    for (const foe of this.foes) {
      if (foe.dead || struck.has(foe) || !overlap(area, bounds(foe.body))) continue;
      struck.add(foe);
      any = true;
      this.#wound(foe, blow);
    }
    for (const shot of this.shots) {
      if (shot.owner === 'eon' || struck.has(shot) || !overlap(area, shot.area)) continue;
      struck.add(shot);
      any = true;
      shot.reflect(this.player.facing);
      this.player.vitals.gain(4);
      this.effects.impact(shot.x, shot.y, 0.7);
      this.effects.hold(0.04);
      audio.play('orbe', { rate: 1.3 });
    }
    if (this.barriers.strike(area, blow.kind, struck)) any = true;
    return any;
  }

  #wound(foe, blow) {
    const { effects, player } = this;
    const dir = Math.sign(foe.x - player.x) || player.facing;
    const crit = this.sure || foe.stunned || Math.random() < (blow.crit ?? 0);
    if (blow.kind === 'arme') this.sure = false;
    const amount = Math.max(1, Math.round(blow.damage * (crit ? blow.critPower ?? 1.8 : 1) * (0.92 + Math.random() * 0.16)));
    const x = Phaser.Math.Clamp(player.x + dir * 30, foe.body.x, foe.body.right), y = Phaser.Math.Clamp(player.y - 20, foe.body.y + 4, foe.body.bottom - 4);
    const died = foe.wound(amount, { dir, push: blow.push, stagger: (blow.stagger ?? 1) * (crit ? 1.5 : 1) });

    effects.number(amount, foe.x, foe.body.y - 6, crit ? 'crit' : 'normal');
    effects.impact(x, y, crit || died ? 1.4 : 1);
    effects.burst(x, y, foe.stats.ichor, crit ? 16 : 9, dir);
    effects.hold(died ? 0.09 : crit ? 0.08 : blow.heavy ? 0.06 : 0.035);
    effects.shake(crit || blow.heavy ? 2.4 : 1.1, 0.14);
    audio.play(crit ? 'crit' : foe.stats.hurtSound);
    if (blow.kind === 'arme') player.vitals.gain(blow.echo);
    if (!died) return;
    audio.play(foe.stats.deathSound);
    if (blow.leech) { player.vitals.heal(blow.leech); effects.number(blow.leech, player.x, player.y - 44, 'heal'); }
    save.data.kills++;
    this.#spill(foe);
  }

  /** Braises lâchées par un ennemi abattu. */
  #spill(foe) {
    const hurt = this.player.vitals.hp < this.player.vitals.maxHp * 0.5;
    for (let i = 0; i < foe.stats.motes; i++) this.motes.push(new Mote(this.scene, foe.x, foe.body.center.y, i === 0 && (hurt || foe.stats.elite) ? 'vie' : 'echo'));
  }

  // --- On frappe Eon ------------------------------------------------------------------

  /**
   * Un ennemi touche Eon. `dodged` : le coup était esquivable ; le frôler
   * pendant une esquive ralentit le temps et promet un coup critique.
   */
  harm(damage, fromX, { dodged = true } = {}) {
    const { player, effects } = this;
    if (player.dead || player.script || this.scene.busy) return false;
    if (player.safe > 0) {
      if (dodged && (player.guard === 'dodge' || player.guard === 'dash') && !this.sure) {
        this.sure = true;
        player.guard = 'parfaite';
        player.vitals.gain(12);
        effects.slow(0.42);
        effects.ring(player.x, player.y - 18);
        audio.play('charge');
        bus.emit('perfect');
      }
      return false;
    }
    const amount = Math.max(1, Math.round(damage * this.difficulty.harm)), dir = Math.sign(player.x - fromX) || -player.facing;
    effects.number(amount, player.x, player.y - 44, 'harm');
    effects.impact(player.x, player.y - 18, 1.2);
    effects.burst(player.x, player.y - 18, [0xec7150, 0xc13a3f, 0x851d35], 12, dir);
    effects.hold(0.1);
    effects.shake(4, 0.28);
    bus.emit('hurt', amount);
    player.hurt(amount, dir);
    return true;
  }

  /** Coup d'arme d'un ennemi : renvoie vrai si Eon était dans la zone. */
  foeStrike(foe, { box, damage }) {
    if (!overlap(rect(foe.x, foe.y, foe.facing, box), bounds(this.player.body))) return false;
    this.harm(damage, foe.x);
    return true;
  }

  shoot(x, y, vx, vy, damage) { this.shots.push(new Projectile(this.scene, x, y, vx, vy, damage)); audio.play('orbe'); }

  /** Un ennemi demande la permission d'attaquer : jamais toute la meute à la fois. */
  mayAttack() { return this.foes.filter((f) => !f.dead && f.attacking).length < this.difficulty.pack; }

  // --- À chaque image --------------------------------------------------------------------

  update(dt, time) {
    const { player } = this, { scrollX, scrollY, width, height } = this.scene.cameras.main;
    const near = (o, m) => o.x > scrollX - m && o.x < scrollX + width + m && o.y > scrollY - m && o.y < scrollY + height + m;
    const body = bounds(player.body);
    this.foes = this.foes.filter((foe) => {
      if (foe.gone) { foe.destroy(); return false; }
      if (!near(foe, 160)) { foe.sleep(); return true; }
      foe.step(dt, player);
      if (!foe.dead && foe.touch && overlap(bar(foe.body, -2), body)) this.harm(foe.touch * (foe.attacking ? foe.touchPower : 1), foe.x, { dodged: foe.attacking });
      return true;
    });
    this.shots = this.shots.filter((shot) => {
      if (!shot.update(dt, player, this.scene.terrain.grid)) return false;
      if (shot.owner === 'eon') {
        const foe = this.foes.find((f) => !f.dead && overlap(shot.area, bounds(f.body)));
        if (foe) { this.#wound(foe, { damage: 22, critPower: 1.5, push: 90, stagger: 2 }); shot.burst(this.effects); return false; }
      } else if (overlap(shot.area, body)) {
        if (this.harm(shot.damage, shot.x)) { shot.burst(this.effects); return false; }
      }
      return true;
    });
    this.motes = this.motes.filter((m) => {
      if (!m.update(dt, time, player)) return true;
      if (m.kind === 'vie') { player.vitals.heal(10); this.effects.number(10, player.x, player.y - 44, 'heal'); } else player.vitals.gain(5);
      audio.play('echo');
      return false;
    });
    this.#drawBars();
  }

  /** Barres de vie, seulement au-dessus des ennemis déjà touchés. */
  #drawBars() {
    const { bars } = this;
    bars.clear();
    for (const foe of this.foes) {
      if (foe.dead || foe.hp >= foe.maxHp || foe.barTime <= 0) continue;
      const w = foe.stats.elite ? 46 : 26, x = Math.round(foe.x - w / 2), y = Math.round(foe.body.y - 11);
      bars.fillStyle(0x0a0614, 0.9).fillRect(x - 1, y - 1, w + 2, 5);
      bars.fillStyle(0xf3ead2).fillRect(x, y, Math.ceil(w * foe.trail / foe.maxHp), 3);
      bars.fillStyle(0xc13a3f).fillRect(x, y, Math.ceil(w * foe.hp / foe.maxHp), 3);
      bars.fillStyle(0xec7150).fillRect(x, y, Math.ceil(w * foe.hp / foe.maxHp), 1);
      if (foe.stats.elite) bars.fillStyle(0x7f8cb0).fillRect(x, y + 4, Math.ceil(w * Math.max(0, foe.poise) / foe.stats.poise), 1);
    }
  }
}
