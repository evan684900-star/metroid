// La chute, d'un étage à l'autre du Puits.
import { audio } from '../core/audio.js';

const DARK = [4, 6, 12];

/** Eon tombe dans la trappe ; ou, après un gardien, le sol s'en va simplement. */
export const sinking = (s, falling) => async (d) => {
  const { player, effects } = s;
  player.shield(3, 'chute');
  if (!falling) { effects.shake(4, 0.6); audio.play('dalle', { near: 0.6 }); await d.wait(0.35); }
  audio.play('plonge', { near: 0.5, rate: 0.8 });
  s.cameras.main.fadeOut(300, ...DARK);
  await d.wait(0.34);
};

/** Il arrive par le plafond, sur ses pieds, dans la poussière. */
export const landing = (s) => async (d) => {
  const { player, effects, cameras, rig } = s;
  player.shield(2.2, 'chute');
  cameras.main.fadeIn(420, ...DARK);
  if (s.dream.id || s.dream.halt === undefined && !s.pit.hatch) { await d.wait(0.35); return; }
  player.body.setVelocityY(240);
  rig.snap();
  player.script = {};
  for (let t = 0; t < 2.4 && !player.grounded; t += 0.05) await d.wait(0.05);
  effects.shake(3, 0.25);
  effects.spell('poussiere', player.x, player.y + 1, 'os', { scale: 1.3, power: 0 });
  await d.wait(0.12);
  player.script = null;
};
