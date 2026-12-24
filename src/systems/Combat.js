import { settings } from '../core/settings.js';
import { save } from '../core/save.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { view } from '../core/viewport.js';
import { Projectile } from '../entities/foes/Projectile.js';
import { Mote } from '../entities/props/Mote.js';

const rect = (x, y, facing, [back, front, up, down]) => new Phaser.Geom.Rectangle(facing > 0 ? x - back : x - front, y - up, back + front, up - down);
const overlap = Phaser.Geom.Intersects.RectangleToRectangle;
const bounds = (body) => new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
const swell = (body, grow) => new Phaser.Geom.Rectangle(body.x - grow, body.y - grow, body.width + grow * 2, body.height + grow * 2);

/**
 * L'arbitre : qui touche qui, combien ça fait mal, et ce que ça rapporte.
 * Les armes, les pouvoirs et les ennemis passent tous par ici.
 */
export class Combat {
  constructor(scene, { player, effects, barriers }) {
    Object.assign(this, { scene, player, effects, barriers });
    this.foes = [];
    this.shots = [];
    this.threats = [];             // ondes, chutes, racines, rayons : voir threats.js
    this.motes = [];
    this.sure = false;             // prochain coup critique garanti (esquive parfaite)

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
      if (foe.dead || foe.buried || struck.has(foe) || !overlap(area, bounds(foe.body))) continue;
      struck.add(foe);
      any = true;
      this.#wound(foe, blow);
    }
    for (const shot of this.shots) {
      if (shot.owner === 'eon' || shot.solid || struck.has(shot) || !overlap(area, shot.area)) continue;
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
    if (foe.guards(blow, dir)) { this.#deflect(foe, dir); return; }
    const crit = this.sure || foe.stunned || Math.random() < (blow.crit ?? 0);
    if (blow.kind === 'arme') this.sure = false;
    const amount = Math.max(1, Math.round(blow.damage * (crit ? blow.critPower ?? 1.8 : 1) * (0.92 + Math.random() * 0.16)));
    const x = Phaser.Math.Clamp(player.x + dir * 30, foe.body.x, foe.body.right), y = Phaser.Math.Clamp(player.y - 20, foe.body.y + 4, foe.body.bottom - 4);
    const died = foe.wound(amount, { dir, push: blow.push, kind: blow.kind, stagger: (blow.stagger ?? 1) * (crit ? 1.5 : 1) });

    effects.hit(x, y, dir, foe.stats.ichor, { crit, heavy: blow.heavy });
    effects.hold(died ? (foe.stats.elite ? 0.14 : 0.09) : crit ? 0.085 : blow.heavy ? 0.065 : 0.04);
    effects.shake(died || crit || blow.heavy ? 2.4 : 1.1, 0.14);
    bus.emit('struck', { crit, died });
    audio.play(crit ? 'crit' : foe.stats.hurtSound);
    if (blow.kind === 'arme') player.vitals.gain(blow.echo);
    if (!died) return;
    audio.play(foe.stats.deathSound);
    if (blow.leech) this.mend(blow.leech);
    save.data.kills++;
    this.#spill(foe);
  }

  /** Le coup sonne creux : une étincelle, et Eon recule d'un pas. */
  #deflect(foe, dir) {
    const { player, effects } = this, x = Phaser.Math.Clamp(player.x + dir * 24, foe.body.x, foe.body.right);
    effects.impact(x, player.y - 22, 0.6);
    effects.burst(x, player.y - 22, [0xffffff, 0xfff0c8, 0xf4b45c], 7, -dir);
    effects.hold(0.05);
    audio.play('parade');
    if (player.grounded) player.body.velocity.x = -dir * 150;
  }

  mend(amount) { this.player.vitals.heal(amount); this.effects.mend(this.player, amount > 10); }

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
    // Tout s'arrête, le monde s'assombrit, la musique s'étouffe : on sait qu'on a eu mal.
    effects.fracture(player.x, player.y - 18, dir);
    effects.slow(0.14, 0.5);
    effects.hold(0.13);
    effects.shake(4.5, 0.3);
    player.glint(0xffffff, 0.06);
    audio.duck(0.5, 0.3);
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

  /** `look` : apparence et conduite du projectile, voir Projectile.js. */
  shoot(x, y, vx, vy, damage, look) { this.shots.push(new Projectile(this.scene, x, y, vx, vy, damage, look)); audio.play(look?.sound ?? 'orbe'); }

  /** Lâche une menace : onde de choc, chute, racine, rayon… */
  unleash(threat) { this.threats.push(threat); return threat; }

  /** Tout ce qui volait retombe : le combat est fini. */
  hush() { for (const o of [...this.shots, ...this.threats]) o.destroy(); this.shots = []; this.threats = []; }

  /** Un ennemi demande la permission d'attaquer : jamais toute la meute à la fois. */
  mayAttack() { return this.foes.filter((f) => !f.dead && f.attacking).length < this.difficulty.pack; }

  // --- À chaque image --------------------------------------------------------------------

  update(dt, time) {
    const { player } = this, { scrollX, scrollY } = this.scene.cameras.main, { width, height } = view;
    const near = (o, m) => o.x > scrollX - m && o.x < scrollX + width + m && o.y > scrollY - m && o.y < scrollY + height + m;
    const body = bounds(player.body);
    this.foes = this.foes.filter((foe) => {
      if (foe.gone) { foe.destroy(); return false; }
      if (!foe.stats.boss && !near(foe, 160)) {
        if (foe.dead) { foe.destroy(); return false; }      // tombé hors de vue : rien à attendre
        foe.sleep();
        return true;
      }
      foe.step(dt, player);
      if (!foe.dead && !foe.buried && foe.touch && overlap(swell(foe.body, -2), body)) this.harm(foe.touch * (foe.attacking ? foe.touchPower : 1), foe.x, { dodged: foe.attacking });
      return true;
    });
    this.shots = this.shots.filter((shot) => {
      if (!shot.update(dt, player, this.scene.terrain.grid)) return false;
      if (shot.owner === 'eon') {
        const foe = this.foes.find((f) => !f.dead && !f.buried && overlap(shot.area, bounds(f.body)));
        if (foe) { this.#wound(foe, { damage: 22, critPower: 1.5, push: 90, stagger: 2 }); shot.burst(this.effects); return false; }
      } else if (overlap(shot.area, body)) {
        if (this.harm(shot.damage, shot.x)) { shot.burst(this.effects); return false; }
      }
      return true;
    });
    this.threats = this.threats.filter((t) => t.update(dt, player, this) || (t.destroy(), false));
    this.motes = this.motes.filter((m) => {
      if (!m.update(dt, time, player)) return true;
      if (m.kind === 'vie') this.mend(10); else player.vitals.gain(5);
      audio.play('echo');
      return false;
    });
  }
}
