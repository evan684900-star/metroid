// Les cinématiques jouées dans le monde. Chacune reçoit la scène de jeu et
// renvoie un script pour le metteur en scène (voir Director.js).
import { DEPTH } from '../config/constants.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { Choir } from '../life/Choir.js';

const NIGHT = [4, 5, 16];

/** Eon marche jusqu'à `x`, s'arrête et se tourne vers `facing`. */
async function stand(s, d, x, facing) {
  const { player } = s;
  const goal = Math.round(x);
  player.script = {};
  await d.run(1.1, () => {
    const gap = goal - player.x;
    player.script.axis = Math.abs(gap) > 5 ? Math.sign(gap) : 0;
  });
  player.script = {};
  player.placeAt(goal, player.y);
  player.facing = facing;
  player.setFlipX(facing < 0);
}

/** Le réveil : Eon dort assis dans un sarcophage. */
export const wake = (s) => async (d) => {
  const { player, rig } = s;
  const ground = player.y;
  Object.assign(rig.cine, { x: player.x + 26, y: ground - 34, mix: 1 });
  player.script = {};
  player.pose = 'sleep';
  player.body.moves = false;
  player.setDepth(DEPTH.propsBack - 1).y = ground - 10;
  player.scarf.reset(player.x, player.y - 14);
  await d.wait(2.4);
  d.sound('whisper');
  await d.say('« Eon… »', 2.2);
  await d.wait(0.7);
  d.sound('whisper');
  await d.say('« Eon. Réveille-toi. »', 2);
  player.pose = 'rise';
  d.sound('wake');
  await d.wait(2.1);
  // Il enjambe le bord et retombe dans la chambre.
  player.pose = null;
  player.setDepth(DEPTH.player);
  player.body.moves = true;
  player.body.setVelocity(64, -215);
  player.facing = 1;
  player.script = { axis: 1 };
  d.sound('jump');
  await d.wait(0.62);
  player.script = {};
  await d.to(rig.cine, { mix: 0 }, 1.4);
  player.script = null;
};

const VERSES = [
  'Trois flammes gardaient la porte. En voici une.',
  'Avant, ils étaient des centaines à chanter ici.',
  'La troisième. Il n’y a plus personne pour les compter.',
];

/** Une lanterne se rallume, et la salle se souvient. */
export const kindle = (s, lantern, count, total) => async (d) => {
  const { player, rig, door } = s;
  player.script = {};
  Object.assign(rig.cine, { x: lantern.x, y: lantern.y - 62, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 1.5);
  const side = player.x > lantern.x ? 1 : -1;
  await stand(s, d, lantern.x + (side > 0 ? 37 : -21), -side);
  player.pose = 'reach';
  await d.wait(0.7);
  lantern.ignite();
  s.sparks.emitParticleAt(lantern.fire.x, lantern.fire.y, 44);
  audio.duck(6.5);
  d.sound('ignite');
  rig.shake(1.5, 0.35);
  door.setLit(count);
  await camera;
  const choir = new Choir(s, s.terrain.grid, lantern.x, lantern.y);
  s.fading = choir;
  d.sound('choir');
  const memory = d.run(1.6, (t) => choir.show(t));
  await d.say(VERSES[count - 1] ?? VERSES[0], 3.1);
  await memory;
  await d.run(0.9, (t) => choir.show(1 - t));
  choir.destroy();
  player.pose = null;

  if (count === total) {
    // Très loin de là, la Porte entrouvre l'œil.
    const cam = s.cameras.main;
    const fade = async (out, seconds) => { if (d.skipping) return; cam[out ? 'fadeOut' : 'fadeIn'](seconds * 1000, ...NIGHT); await d.wait(seconds); };
    await fade(true, 0.6);
    Object.assign(rig.cine, { x: door.x, y: door.y - 112, mix: 1 });
    await fade(false, 0.8);
    await d.wait(0.7);
    door.setEye(1);
    d.sound('rumble');
    rig.shake(2, 1.8);
    await d.say('À l’est, quelque chose de très lourd vient d’entrouvrir un œil.', 3.6);
    await fade(true, 0.5);
    rig.cine.mix = 0;
    if (!d.skipping) cam.fadeIn(600, ...NIGHT); else cam.resetFX();
  } else await d.to(rig.cine, { mix: 0 }, 0.9);
  player.script = null;
};

/** La Grande Porte s'ouvre. */
export const openDoor = (s) => async (d) => {
  const { player, rig, door } = s;
  player.script = {};
  Object.assign(rig.cine, { x: door.x, y: door.y - 66, mix: 0 });
  audio.music('porte', { fade: 1.2 });
  const camera = d.to(rig.cine, { mix: 1 }, 2);
  await d.wait(0.9);
  player.facing = Math.sign(door.x - player.x) || 1;
  player.setFlipX(player.facing < 0);
  player.pose = 'gaze';
  await camera;
  await d.wait(0.5);
  const tilt = d.to(rig.cine, { y: door.y - 106 }, 2.4);
  for (const rune of door.runes) {
    s.sparks.emitParticleAt(rune.x, rune.y, 10);
    d.sound('rune');
    await d.wait(0.55);
  }
  await tilt;
  door.setEye(2);
  d.sound('gong');
  rig.shake(4, 0.5);
  await d.wait(1.7);
  d.sound('grind');
  rig.shake(2.4, 5);
  let dust = 0;
  await d.run(5, (t) => {
    door.sink(t);
    if (++dust % 9 === 0 && t < 1) s.puffs.emitParticleAt(door.x - 40 + Math.random() * 80, door.y - 2, 5);
  }, 'in');
  d.sound('land');
  rig.shake(3, 0.4);
  await d.wait(0.6);
  player.pose = null;
  await d.to(rig.cine, { mix: 0 }, 1.5);
  if (d.skipping) rig.shake(0, 0);
  player.script = null;
};

/** Eon entre dans la lumière. */
export const crossDoor = (s) => async (d) => {
  const { player, rig, door } = s;
  player.script = {};
  Object.assign(rig.cine, { x: door.x, y: door.y - 80, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 2.4);
  player.pose = 'gaze';
  await d.wait(1.2);
  d.sound('whisper');
  await d.say('Derrière la porte, une voix très douce :', 2.4);
  const fade = d.run(3.2, (t) => { player.setAlpha(1 - t); s.eonGlow.setAlpha(1 - t); door.light.radius = 220 + t * 190; });
  await d.say('« Eon. Tu es en retard. »', 3.4);
  await Promise.all([camera, fade]);
  player.pose = null;
};

export const announce = (title, subtitle) => bus.emit('zone', { title, subtitle });
