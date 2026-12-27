import { Hoverer } from '../Hoverer.js';
import { Halo, Tremor } from '../../foes/threats.js';
import { Surge } from '../../foes/threats-heures.js';
import { SHOTS } from '../../foes/Projectile.js';
import { bus } from '../../../core/bus.js';
import { HUE } from '../../../data/hues.js';

const STAY = 2.6;            // il suffit de rester là, sans rien faire. C'est très long.
const PLEAS = ['Elle lève la cloche une dernière fois. Elle ne regarde pas où elle frappe. Elle pleure.', 'Elle attend que tu te défendes. Tout le monde s’est toujours défendu.', 'Range ton arme. Ne bouge plus. Reste.'];

/**
 * La Colère : cent ans à sonner sans réponse. Elle frappe en mesure ; qui écoute la cloche
 * sait quand. On ne l'abat pas : le dernier coup, il faut accepter de le recevoir.
 */
export class Colere extends Hoverer {
  get gentle() { return true; }
  constructor(scene, data) {
    super(scene, data);
    this.halo = scene.lighting.add({ x: this.x, y: this.y - 60, radius: 150, power: 0.5, hue: HUE.or, mist: 1.3 });
  }

  step(dt, player) {
    super.step(dt, player);
    Object.assign(this.halo, { x: this.x, y: this.y - 60, power: this.dead ? Math.max(0, this.halo.power - dt * 0.6) : 0.7 });
  }

  /** Attend le prochain coup de cloche, `skip` coups plus loin. */
  *beat(skip = 0) {
    const { tolls } = this.scene;
    if (!tolls) { yield 0.4; return; }
    const from = tolls.count;
    for (let t = 0; t < 3 && tolls.count <= from + skip; t += this.dt) { this.hang(); yield; }
  }
  /** Secondes avant le prochain coup de cloche : de quoi annoncer ce qui tombera dessus. */
  get due() { const { tolls } = this.scene; return tolls ? tolls.every - (tolls.clock % tolls.every) : 0.4; }
  hang() { this.drift(this.x, this.y + Math.sin(this.clock * 3) * 4, 40); }

  choose(player, { x }) {
    const p = this.phase;
    if (x > 170) return this.pick({ plunge: 3, peal: 2.4, whirl: p > 1 ? 2 : 0.6, notes: 2 });
    return this.pick({ swing: 3.4, plunge: 2, whirl: p > 1 ? 2.4 : 1, peal: 1.4, notes: p > 1 ? 1.6 : 0.8 });
  }

  stalk({ x, dir }) {
    const { player } = this.scene;
    this.face(dir);
    this.show('idle');
    this.drift(player.x - dir * 96, player.y - 22 + Math.sin(this.clock * 2) * 12, this.stats.walk * (1 + this.wear * 0.25));
  }

  /** La cloche au bout de sa corde, de gauche à droite, un coup par temps. */
  *swing() {
    const { swing, run } = this.stats, { player } = this.scene;
    yield* this.glide(player.x - this.gap.dir * 84, Math.min(player.y, this.field.floor), run, 0.7);
    for (let i = 0; i <= this.wear + 1; i++) {
      this.face(this.gap.dir);
      this.enter('wind', 'draw');
      this.warn(-24, -84);
      this.foretell(this.due + this.lands(swing), [-24, -84]);
      yield* this.beat();
      this.body.setVelocity(this.facing * swing.lunge, (this.scene.player.y - this.y) * 1.6);
      this.sound('tinte', 0.8);
      yield* this.strike(swing);
      if (this.stunned || this.gap.x > 180) break;
    }
    yield 0.35;
  }

  /** Elle monte, elle retient son souffle, et tout le clocher retombe avec elle. */
  *plunge() {
    const { slam, ring, run } = this.stats, { scene, field } = this, { player } = scene;
    this.enter('wind', 'raise');
    this.flying = true;
    this.warn(0, -110);
    for (let t = 0; t < 1.1; t += this.dt) { this.drift(player.x, Math.max(field.top + 70, player.y - 130), run * 1.4, 7); if (t > 0.5 && Math.abs(player.x - this.x) < 12) break; yield; }
    this.foretell(this.due + 0.2, [0, -50]);
    yield* this.beat();
    this.enter('strike', 'slam');
    for (let t = 0; t < 0.8 && this.y < field.floor - 2; t += this.dt) { this.body.setVelocity(0, 640); yield; }
    this.flying = false;
    this.y = field.floor;
    this.body.setVelocity(0, 0);
    scene.effects.shake(5, 0.35);
    scene.effects.puffs.emitParticleAt(this.x, this.y - 3, 14);
    this.sound('glas');
    this.unsay();
    if (this.gap.x < 56 && this.gap.y < 60) this.combat.harm(slam, this.x, { foe: this });
    this.combat.unleash(new Halo(scene, this.x, this.y - 20, ring));
    if (this.wear) for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, this.x + dir * 20, this.y, dir, { speed: 260, reach: 330, damage: ring.damage, tint: 0xffe0a8 }));
    yield 0.75;
  }

  /** Elle tourne sur elle-même, la cloche à bout de bras. On passe dessous. */
  *whirl() {
    const { whirl, run } = this.stats, { player } = this.scene;
    yield* this.ready('draw', 0.5, { glow: [-24, -84], sound: 'colere', still: false });
    this.enter('spin', 'whirl');
    this.touchPower = whirl.damage / this.stats.touch;
    this.sound('souffle');
    for (let t = 0; t < whirl.time + this.wear * 0.5; t += this.dt) { this.drift(player.x, Math.min(player.y - 6, this.field.floor), run * (0.9 + this.wear * 0.16), 2.2); if ((this.hum = (this.hum ?? 0) - this.dt) < 0) { this.hum = 0.3; this.sound('tinte', 0.4); } yield; }
    this.touchPower = 1;
    this.enter('open', 'hurt');
    yield 0.8;
  }

  /** Elle crie. Le cri a la forme de la cloche. Un cercle par temps. */
  *peal() {
    const { scene, field, stats: { ring, run } } = this;
    yield* this.glide((field.left + field.right) / 2, field.floor - 80, run, 0.8);
    this.enter('strike', 'cry');
    this.flying = true;
    this.warn(0, -80);
    for (let i = 0; i < 3 + this.wear; i++) {
      yield* this.beat();
      this.sound(i ? 'glas' : 'colere', 0.8);
      this.combat.unleash(new Halo(scene, this.x, this.y - 60, { ...ring, reach: 320, speed: ring.speed * (1 + i * 0.08) }));
      if (this.wear > 1) for (const dir of [-1, 1]) this.combat.unleash(new Surge(scene, this.x + dir * 30, field.floor, dir, { speed: 230, damage: ring.damage, reach: 330 }));
    }
    this.flying = false;
    yield 0.6;
  }

  /** Des éclats de sa chanson. Elle les jette, comme on jette des cailloux. */
  *notes() {
    const { shard } = this.stats;
    this.enter('wind', 'raise');
    this.warn(0, -110);
    yield* this.beat();
    this.sound('colere', 0.7);
    const n = 5 + this.wear * 2, base = Math.atan2(this.gap.dy + 70, this.gap.dx);
    for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * 0.2; this.combat.shoot(this.x, this.y - 84, Math.cos(a) * shard.speed, Math.sin(a) * shard.speed, shard.damage, { ...SHOTS.bronze, sound: i ? null : 'orbe' }); }
    yield 0.6;
  }

  *shift(wear) {
    const { scene, field } = this;
    this.enter('shift', 'hurt');
    yield 0.2;
    this.enter('shift', 'cry');
    this.sound('colere');
    scene.effects.shake(5, 1);
    scene.effects.ring(this.x, this.y - 60, 'glow-warm', 8);
    yield 0.8;
    this.y = Math.min(this.y, field.floor);
    if (wear === 1) yield* this.whirl(); else yield* this.peal();
  }

  // --- Le dernier coup --------------------------------------------------------------------

  /** On ne peut pas la tuer. On peut seulement arriver jusqu'au moment où elle ne peut plus. */
  wound(amount, blow) {
    if (this.begging) return false;
    if (this.hp - amount > 1 || this.held) return super.wound(amount, blow);
    super.wound(Math.max(0, this.hp - 1), blow);
    this.begging = true;
    this.combat.hush();
    this.enter('beg', 'sob');
    this.begin(this.#last());
    return false;
  }

  guards(blow, dir) { if (this.begging) { this.refused ||= blow?.kind !== 'feu'; return true; } return super.guards(blow, dir); }

  *#last() {
    const { scene, field, stats: { run, ring } } = this, { player, effects } = scene;
    this.touch = 0;
    scene.score.stage('clocher', 2);
    for (let i = 0; ; i++) {
      this.flying = true;
      this.enter('beg', 'sob');
      yield* this.glide(player.x + (this.x > player.x ? 58 : -58), field.floor, run, 1.6, 8);
      this.y = field.floor;
      this.body.setVelocity(0, 0);
      this.face(this.gap.dir);
      yield 0.6;
      this.enter('beg', 'raise');
      this.sound('colere', 0.5);
      bus.emit('message', { text: PLEAS[Math.min(i, PLEAS.length - 1)], seconds: 4 });
      const from = player.x;
      this.refused = false;
      let stayed = true;
      for (let t = 0; t < STAY; t += this.dt) {
        this.body.setVelocity(0, 0);
        scene.lighting.alpha += (0.3 - scene.lighting.alpha) * this.dt;
        if (player.dead) return;
        if (t > 0.35 && (this.refused || player.arsenal.active || player.movement.busy || Math.abs(player.x - from) > 22 || !player.grounded)) { stayed = false; break; }
        yield;
      }
      if (stayed) break;
      this.enter('beg', 'slam');                       // à côté. Toujours à côté.
      yield 0.2;
      this.sound('glas');
      effects.shake(4, 0.3);
      this.combat.unleash(new Halo(scene, this.x, this.y - 20, { ...ring, damage: 8, reach: 120 }));
      yield 1;
    }
    // La cloche descend, et s'arrête à un cheveu.
    player.shield(30, 'victoire');
    this.enter('beg', 'slam');
    yield 0.1;
    this.anims.pause();
    effects.hold(0.5);
    this.sound('mutisme');
    yield 0.5;
    this.anims.resume();
    this.sound('fer', 0.5);
    this.enter('beg', 'sob');
    effects.release(this.x, this.y - 50, [0xffe2a0, 0xffffff], 30, 60);
    yield 2.2;
    this.held = true;
    this.begging = false;
    super.wound(this.hp, { dir: this.facing, push: 0, stagger: 0 });
  }
}
