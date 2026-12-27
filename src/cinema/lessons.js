// Après chaque gardien, une minute de clarté : ceux d'avant reviennent à leur place, et l'on dit
// simplement ce qu'il portait. Ce que la scène raconte s'écrit aussi dans le carnet (data/chronicle.js).
import { TILE, DEPTH } from '../data/constants.js';
import { CHAPTERS } from '../data/chronicle.js';
import { EON } from '../art/kit.js';
import { audio } from '../core/audio.js';

const ADD = Phaser.BlendModes.ADD;
/** Qui se tient là, autour du gardien d'autrefois : [écart, geste, sens du regard]. */
const CASTS = {
  gardien: [[-92, 'reach', 1], [-74, 'gaze', 1], [-56, 'reach', 1], [70, 'kneel', -1]],
  reine: [[-64, 'idle', 1], [-86, 'peer', 1], [78, 'kneel', -1], [98, 'gaze', -1]],
  devoreur: [[-96, 'sleep', 1], [-70, 'gaze', 1], [66, 'kneel', -1], [88, 'idle', -1], [108, 'sleep', -1]],
  silence: [[-78, 'kneel', 1], [-100, 'turn', 1], [72, 'kneel', -1], [94, 'peer', -1]],
  nourrice: [[-60, 'sleep', 1], [-84, 'sleep', 1], [66, 'sleep', -1], [90, 'reach', -1]],
  horloger: [[-58, 'reach', 1], [84, 'idle', -1]],
  allumeur: [[-70, 'gaze', 1], [68, 'reach', -1]],
  'maitre-fil': [[-104, 'gaze', 1], [-84, 'idle', 1], [-64, 'gaze', 1], [72, 'receive', -1]],
  hier: [[64, 'sleep', 1]],
  porion: [[-96, 'reach', 1], [-76, 'peer', 1], [-56, 'reach', 1], [80, 'gaze', -1]],
  terril: [[-90, 'climb', 1], [-66, 'kneel', 1], [74, 'reach', -1]],
  compagnie: [[-100, 'peer', 1], [-80, 'gaze', 1], [82, 'kneel', -1], [104, 'gaze', -1]],
  grisou: [[-88, 'peer', 1], [-62, 'muse', 1], [70, 'fall', -1]],
  mains: [[-46, 'gaze', 1], [46, 'reach', -1]],
};

export const lesson = async (s, arena, d) => {
  const page = CHAPTERS.find((c) => c.id === arena.id), cast = CASTS[arena.id];
  if (!page || !cast || d.skipping) return;
  const { player, rig, effects, vision, terrain: { grid } } = s, { boss, field } = arena, { floor } = field;
  // Eon regarde de son côté ; le gros de la foule se tient de l'autre.
  const x = Phaser.Math.Clamp(boss.x, field.left + 140, Math.max(field.left + 140, field.right - 140)), way = player.x < x ? -1.3 : 1.3;
  const stands = (at) => grid.solid(Math.floor(at / TILE), Math.floor((floor + 2) / TILE));
  const ghosts = cast.map(([dx, pose, look]) => [x + dx * way, pose, look * Math.sign(way)]).filter(([at]) => stands(at) && Math.abs(at - player.x) > 18).map(([at, pose, look]) => s.add.sprite(at, floor, 'ghost').setOrigin(EON.ox / EON.width, EON.oy / EON.height).setFlipX(look < 0).play({ key: `ghost-${pose}`, startFrame: 0 }));
  // Le gardien, tel qu'il était : le même contour, en lumière.
  const before = s.add.sprite(x, floor, boss.texture.key, boss.frame.name).setOrigin(boss.originX, boss.originY).setFlipX(boss.flipX).setTint(0xffd9a0);
  if (boss.sheet.anims.idle) before.play(`${boss.texture.key}-idle`);
  const all = [...ghosts.map((g, i) => [g, 0.8, i * 0.12]), [before, 0.42, 0.1]];
  for (const [g] of all) g.setDepth(DEPTH.glow).setBlendMode(ADD).setAlpha(0);
  const show = (t) => { for (const [g, full, late] of all) g.setAlpha(full * Phaser.Math.Clamp(t * 1.6 - late, 0, 1)); vision.dream = t * 0.34; };
  player.face(Math.sign(x - player.x) || 1);
  player.pose = 'gaze';
  audio.duck(12, 0.5);
  d.sound('vision');
  d.to(rig.cine, { x: (x + player.x) / 2, y: floor - 58 }, 1.6);
  effects.ring(x, floor - 30, 'glow-warm', 3);
  const rise = d.run(1.5, show);
  for (const [i, line] of page.text.entries()) {
    if (i) d.sound('whisper');
    // Une phrase à la fois : une page se lit, un sous-titre s'attrape.
    for (const part of line.match(/[^.!?]+[.!?…]+(?: »)?/g).map((t) => t.trim()).reduce((list, t) => { const last = list.at(-1); if (last && last.length + t.length < 88) list[list.length - 1] = `${last} ${t}`; else list.push(t); return list; }, [])) await d.say(part, 1.7 + part.length * 0.042);
  }
  await rise;
  await d.run(1.1, (t) => show(1 - t));
  for (const [g] of all) g.destroy();
  vision.dream = 0;
};
