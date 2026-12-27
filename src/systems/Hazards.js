import { TILE } from '../data/constants.js';
import { settings } from '../core/settings.js';
import { input } from '../core/input.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';

const NIGHT = [3, 7, 13];
const COST = { eau: 10, épines: 16 };

/** Eau profonde et épines : elles blessent, puis ramènent Eon au dernier sol sûr. */
export class Hazards {
  constructor(scene) {
    this.scene = scene;
    this.safe = { x: scene.player.x, y: scene.player.y, time: 0 };
    this.lost = 0;
  }

  update(dt) {
    const { scene } = this, { player, water, effects, traps } = scene;
    const area = water.at(player.x, player.y - 3), shallow = !!area && !area.deep;
    if (shallow && !player.wading && player.body.velocity.y > 120 && !scene.busy) { effects.drops.emitParticleAt(player.x, area.top, 16); water.ripple(player.x, 2); audio.play('splash'); }
    player.wading = shallow;
    if (scene.busy || player.dead) return;
    this.#rescue(dt);
    if (area?.deep) this.#swallow('eau', area.top);
    else if (traps.pierces(player.body)) this.#swallow('épines', player.y);
    else this.#remember(dt);
  }

  /** Un sol plein de chaque côté, tenu un instant, devient le point de retour ; un mur à côté ne gêne pas. */
  #remember(dt) {
    const { safe, scene: { player, terrain: { grid } } } = this;
    const tx = Math.floor(player.x / TILE), ty = Math.floor((player.y + 2) / TILE);
    const firm = player.grounded && [-1, 0, 1].every((i) => grid.solid(tx + i, ty)) && !grid.solid(tx, ty - 1);
    safe.time = firm ? safe.time + dt : 0;
    if (safe.time > 0.12) { safe.x = player.x; safe.y = player.y; }
  }

  /** Le filet : si Eon se retrouve dans la pierre ou hors du monde, il revient au dernier sol sûr, sans rien perdre. */
  #rescue(dt) {
    const { scene: { player, rig, terrain: { grid } }, safe } = this, x = Math.floor(player.x / TILE), y = Math.floor((player.y - 11) / TILE);
    const hard = player.movement.burrow.loose ? grid.stone(x, y) : grid.solid(x, y);      // qui nage dans le schiste n'y est pas coincé
    const inside = x >= 0 && x < grid.width && y >= 0 && y < grid.height, stuck = inside ? hard && player.movement.state !== 'climb' : y > grid.height + 2;
    this.lost = stuck ? this.lost + dt : 0;
    if (this.lost < 0.2) return;
    this.lost = 0;
    player.placeAt(safe.x, safe.y);
    rig.snap();
  }

  #swallow(kind, top) {
    const { scene } = this, { player, effects } = scene, cam = scene.cameras.main;
    scene.busy = true;
    player.script = {};
    const left = player.vitals.damage(COST[kind] * settings.difficulty.harm);
    bus.emit('hurt', COST[kind]);
    if (kind === 'eau') { effects.drops.emitParticleAt(player.x, top, 34); this.scene.water.ripple(player.x, 3); audio.play('splash'); } else { effects.burst(player.x, player.y - 12, [0xec7150, 0xc13a3f, 0x851d35], 22); audio.play('hurt'); }
    effects.shake(3, 0.3);
    player.setVisible(false);
    player.body.moves = false;
    scene.eonGlow.setVisible(false);
    scene.combat.blame = kind;
    if (left <= 0) { audio.play('mort'); scene.story.fall(0.7); return; }
    const wait = kind === 'eau' ? 420 : 240;
    scene.time.delayedCall(wait, () => cam.fadeOut(240, ...NIGHT));
    scene.time.delayedCall(wait + 320, () => {
      player.placeAt(this.safe.x, this.safe.y);
      player.setVisible(true);
      player.shield(0.8, 'hurt');
      scene.eonGlow.setVisible(true);
      player.script = null;
      input.clear();
      scene.rig.snap();
      cam.fadeIn(340, ...NIGHT);
      audio.play('respawn');
      effects.sparks.emitParticleAt(player.x, player.y - 14, 14);
      scene.busy = false;
    });
  }
}
