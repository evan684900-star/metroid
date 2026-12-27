// Les scènes de boss : le réveil, la chute, et ce qui reste quand le Cœur se tait.
import { DEPTH } from '../data/constants.js';
import { SHARDS } from '../data/story.js';
import { EON, place } from '../art/kit.js';
import { audio } from '../core/audio.js';
import { stand, release, present } from './cutscenes.js';
import { lesson } from './lessons.js';
import { HUE } from '../data/hues.js';

/** Hauteur à laquelle la caméra regarde un boss. */
const gazeAt = (boss) => ({ x: boss.x, y: boss.y - Math.min(84, boss.stats.body[1] * 0.8) });
const long = ({ sheet }, anim) => sheet.anims[anim].count / sheet.anims[anim].fps;

/** Le réveil. `known` : Eon l'a déjà vu, on va droit au combat. */
export const challenge = (s, arena, known) => async (d) => {
  const { player, rig, effects } = s, { boss, sheet, gates } = arena, side = Math.sign(boss.x - player.x) || 1;
  audio.music(null, { fade: 0.8 });
  player.script = {};
  Object.assign(rig.cine, { ...gazeAt(boss), mix: 0 });
  d.sound('grille');
  const shut = d.run(0.45, (t) => arena.lower(t), 'in').then(() => { rig.shake(3, 0.25); for (const g of gates) effects.puffs.emitParticleAt(g.x, g.bottom - 3, 12); });
  const lamp = s.lighting.add({ ...gazeAt(boss), radius: 150, power: 0 });          // on doit le voir avant de le craindre
  const camera = d.to(rig.cine, { mix: 1 }, known ? 0.7 : 1.7);
  d.to(lamp, { power: 0.9 }, 1.2);
  player.face(side);
  await shut;
  player.pose = known ? null : 'gaze';
  await camera;
  if (!known) await d.say(sheet.wakes, 2.2 + sheet.wakes.length * 0.03);
  if (boss.sheet.anims.rise) {
    boss.enter('asleep', 'rise');
    if (boss.anims) boss.anims.timeScale = known ? 1.6 : 1;
    d.sound(boss.kind);
    await d.run(long(boss, 'rise') / (known ? 1.6 : 1), () => { if (Math.random() < 0.25) effects.puffs.emitParticleAt(boss.x + (Math.random() - 0.5) * boss.stats.body[0] * 1.4, boss.y - 2, 1); });
    boss.enter('asleep', 'idle');
  } else { d.sound(boss.kind); boss.enter('asleep', 'idle'); }
  if (!known) await d.say(sheet.rises, 2 + sheet.rises.length * 0.03);
  arena.announce(known);
  if (boss.sheet.anims.roar) boss.enter('asleep', 'roar');
  d.sound(boss.kind);
  rig.shake(4, 0.8);
  effects.ring(...Object.values(gazeAt(boss)), 'glow-menace', 8);
  effects.release(boss.x, boss.y - boss.stats.body[1] * 0.6, boss.stats.ichor, 24, boss.stats.body[0]);
  await d.wait(known ? 0.5 : 1.1);
  player.pose = null;
  d.to(lamp, { power: 0 }, 0.8);
  await d.to(rig.cine, { mix: 0 }, known ? 0.4 : 0.8);
  release(s);
};

/** Ce qu'il devient : de la pierre, des feuilles, des voix… `each` : à chaque image, `t` de 0 à 1. */
const chance = (p) => Math.random() < p, around = (n) => (Math.random() - 0.5) * n;
const shed = (colors, { rate = 0.8, count = 2, burst = false } = {}) => (s, { x, y, stats: { body: [w, h] } }) => {
  if (chance(rate)) s.effects[burst ? 'burst' : 'release'](x + around(w * 1.3), y - Math.random() * h, colors, count, burst ? 0 : w * 0.5);
};
const ASHES = {
  lueur: { sound: 'choir', each: (s, boss) => shed(boss.stats.ichor)(s, boss) },
  pierre: { sound: 'eboulis', each: (s, boss, t) => { shed([0x8a94a8, 0x57617e, 0xc09a78], { count: 4, burst: true })(s, boss); if (chance(0.5)) s.effects.puffs.emitParticleAt(boss.x + around(boss.stats.body[0] * 1.6), boss.y - 3, 2); boss.y += 0.12; if (t < 0.6) s.rig.shake(1.4, 0.1); } },
  feuilles: { sound: 'racine', each: (s, boss) => { shed([0xb8f09a, 0x5a9a6a, 0xf0c060, 0xd58a4a], { count: 3, burst: true })(s, boss); shed([0xf0ffd8, 0xb8f09a], { rate: 0.5 })(s, boss); } },
  voix: { sound: 'choir', each: (s, boss, t) => { shed([0xf2e4ff, 0xb07cf0, 0x7fe3d8, 0xffc45a, 0xffffff], { count: 4 })(s, boss); const { left, right } = boss.field; if (chance(0.7 * t)) s.effects.release(left + Math.random() * (right - left), boss.y - Math.random() * 20, [0xf2e4ff, 0x7fe3d8, 0xffc45a], 2, 20); if (chance(0.03)) audio.play('whisper', { near: 0.4 }); } },
  plumes: { sound: 'souffle', each: (s, boss) => shed([0xffffff, 0xf0ece0, 0xc8d8e8], { count: 3 })(s, boss) },
  braises: { sound: 'ignite', each: (s, boss) => { if (chance(0.9)) s.effects.sparks.emitParticleAt(boss.x + around(boss.stats.body[0]), boss.y - Math.random() * boss.stats.body[1], 2); } },
  confettis: { sound: 'coffre', each: (s, boss) => shed([0xffd8a0, 0xf4708a, 0x7fd0e0, 0xfff4c8], { count: 5, burst: true })(s, boss) },
  papiers: { sound: 'page', each: (s, boss) => { shed([0xf6f2e4, 0xc8bca8, 0xffffff], { count: 4, burst: true })(s, boss); if (chance(0.06)) audio.play('page', { near: 0.6 }); } },
};

/** La chute : quelques mots, un éclat de cadran, et ce qu'il gardait. */
export const victory = (s, arena) => async (d) => {
  const { player, rig, effects, story } = s, { boss, sheet, id } = arena, { x, y } = gazeAt(boss);
  Object.assign(rig.cine, { x, y: y + 10, mix: 0 });
  player.script = {};
  const camera = d.to(rig.cine, { mix: 1 }, 1.4), fall = d.wait(long(boss, 'death') + 0.4);
  await d.wait(0.5);
  if (!player.grounded) await d.wait(0.6);
  await camera;
  const away = player.x > boss.x ? 1 : -1, spot = Phaser.Math.Clamp(boss.x + away * (boss.stats.body[0] / 2 + 34), arena.field.left + 30, arena.field.right - 30);
  await stand(s, d, spot, -away, 1.3);
  await fall;
  const { pose, how, knocks = 0, after = 0 } = sheet.farewell ?? { pose: 'gaze', how: 'lueur' }, say = async (lines) => { for (const line of lines) await d.say(line, 2.3 + line.length * 0.032); };
  player.pose = pose;
  // Trois coups. Une pause. Quelqu'un répond, enfin.
  for (let i = 0; i < knocks; i++) { d.sound('pierre'); effects.puffs.emitParticleAt(player.x + player.facing * 12, player.y - 2, 5); rig.shake(1, 0.12); await d.wait(0.42); }
  if (knocks) await d.wait(0.7);
  const split = sheet.falls.length - after;
  await say(sheet.falls.slice(0, split));
  // Le corps s'en va, l'éclat reste. Les gardiens de la treizième heure n'en ont pas : leur lettre sort du sol.
  const piece = SHARDS[id], shard = place(s, piece ? `cadran-${id}` : 'souvenir', boss.x, boss.y - 40, DEPTH.fx + 1).setAlpha(0), halo = s.add.image(boss.x, boss.y - 40, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0).setScale(0.7);
  const ash = ASHES[how];
  d.sound(ash.sound);
  await d.run(2.2, (t) => {
    boss.setAlpha(1 - t);
    ash.each(s, boss, t);
    shard.setAlpha(Math.min(1, t * 1.6)).setY(boss.y - 40 - 14 * t);
    halo.setAlpha(t * 0.8).setY(shard.y);
  });
  await say(sheet.falls.slice(split));
  d.sound('rune');
  await d.run(0.9, (t) => { shard.setPosition(boss.x + (player.x - boss.x) * t, boss.y - 54 + (player.y - 44 - boss.y + 54) * t - Math.sin(t * Math.PI) * 20); halo.setPosition(shard.x, shard.y); }, 'soft');
  shard.destroy(); halo.destroy();
  effects.ring(player.x, player.y - 34, 'glow-warm', 2);
  player.vitals.fill();
  player.vitals.gain(999);
  if (piece) await present(s, d, `cadran-${id}`, { icon: `cadran-${id}`, title: piece.name, text: piece.text }); else player.pose = null;
  await lesson(s, arena, d);
  player.pose = null;
  d.sound('grille');
  await d.run(0.9, (t) => arena.lower(1 - t));
  arena.lower(0);
  const gift = story.relics.find((r) => r.hidden && r.data.after === id);
  if (gift) {
    await d.to(rig.cine, { x: gift.x, y: gift.y - 46 }, 1.1);
    gift.appear();
    d.sound('rumble');
    rig.shake(1.6, 1.2);
    effects.puffs.emitParticleAt(gift.x, gift.y - 2, 20);
    await d.wait(1.7);
  }
  await d.to(rig.cine, { mix: 0 }, 0.8);
  release(s);
};

/** Silhouette de lumière : la voix d'Eon a gardé sa forme. */
export function summonVoice(s, x, floor) {
  const voice = s.add.sprite(x, floor, 'ghost').setOrigin(EON.ox / EON.width, EON.oy / EON.height).setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD).play('ghost-idle');
  s.lighting.add({ hue: HUE.eon, x, y: floor - 24, radius: 96, power: 0.9, flicker: 0.06 });
  s.add.image(x, floor - 22, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.5);
  return voice;
}

/** Le Cœur ralentit. Quelque chose en descend, qui lui ressemble. */
export const silenceTheHeart = (s, arena) => async (d) => {
  const { player, rig, effects } = s, { boss, sheet, field } = arena;
  Object.assign(rig.cine, { ...gazeAt(boss), mix: 0 });
  player.script = {};
  const camera = d.to(rig.cine, { mix: 1 }, 1.6), fall = d.wait(long(boss, 'death') + 0.5);
  await camera;
  const away = player.x > boss.x ? 1 : -1;
  await stand(s, d, boss.x + away * 92, -away, 1.6);
  await fall;
  player.pose = 'gaze';
  for (const line of sheet.falls) await d.say(line, 2.4 + line.length * 0.032);
  d.sound('choir');
  arena.voice = summonVoice(s, boss.x, field.floor).setAlpha(0);
  await d.run(2.6, (t) => {
    boss.setAlpha(1 - t * 0.55);
    arena.voice.setAlpha(t);
    if (Math.random() < 0.8) effects.release(boss.x, field.floor - 60 * (1 - t) - 10, [0xffe2b0, 0xffffff, 0xff9a8a], 2, 40);
  });
  await d.say('Elle a ta taille. Elle a ta façon de pencher la tête.', 3.4);
  await d.run(0.5, (t) => arena.lower(1 - t));
  release(s);
};
