// Les cinématiques jouées dans le monde. Chacune reçoit la scène de jeu et
// renvoie un script pour le metteur en scène (voir Director.js).
import { Curtain } from './Curtain.js';
import { DEPTH, TILE } from '../data/constants.js';
import { WEAPONS } from '../data/weapons.js';
import { POWERS } from '../data/powers.js';
import { WELCOME, OBJECTS, CHARMS, KEEPERS, KEEPER_ORDER } from '../data/story.js';
import { letters } from '../data/acts.js';
import { spell } from './hours.js';
import { place } from '../art/kit.js';
import { charmImage } from '../art/charms.js';
import { TALISMANS } from '../data/talismans.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { Choir } from '../life/Choir.js';
import { HUE } from '../data/hues.js';

export const NIGHT = [4, 5, 16];

/** Où poser Eon en `x` : sur la marche d'à côté s'il y en a une, et jamais dans la pierre ni dans le vide. */
function footing({ player, terrain: { grid } }, x) {
  const feet = Math.round(player.y / TILE), sides = (at) => [at - 6, at + 6].map((v) => Math.floor(v / TILE));
  const clear = (at, row) => sides(at).every((c) => [1, 2].every((n) => !grid.solid(c, row - n))), floor = (at, row) => sides(at).some((c) => grid.at(c, row) >= 0);
  const step = [0, -1, 1, -2, 2, 3].find((n) => clear(x, feet + n) && floor(x, feet + n));
  if (step) return [x, (feet + step) * TILE];
  return step === 0 || (clear(x, feet) && !floor(player.x, feet)) ? [x, player.y] : [player.x, player.y];      // sur une nacelle, le plan ne sait pas ce qui porte Eon
}

/** Eon marche jusqu'à `x`, s'arrête et se tourne vers `facing`. */
export async function stand(s, d, x, facing, seconds = 1.1) {
  const { player } = s, goal = Math.round(x);
  player.script = {};
  await d.run(seconds, () => {
    const gap = goal - player.x;
    player.script.axis = Math.abs(gap) > 5 ? Math.sign(gap) : 0;
  });
  player.script = {};
  player.placeAt(...footing(s, goal));
  player.face(facing);
}

/** Rend la main au joueur, quoi qu'il se soit passé. */
export function release(s) {
  s.player.pose = null;
  s.player.script = null;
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
  player.face(1);
  player.script = { axis: 1 };
  d.sound('jump');
  await d.wait(0.62);
  player.script = {};
  await d.to(rig.cine, { mix: 0 }, 1.4);
  release(s);
};

/** L'épée ancienne quitte la pierre. */
export const drawSword = (s, relic) => async (d) => {
  const { player, rig, effects } = s;
  Object.assign(rig.cine, { x: relic.x, y: relic.y - 44, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 1.2);
  const side = player.x > relic.x ? 1 : -1;
  await stand(s, d, relic.x + side * 25, -side);
  player.pose = 'reach';
  await camera;
  await d.wait(0.5);
  // La lame résiste, puis cède.
  for (const pull of [2, 5]) {
    d.sound('hit-fer');
    rig.shake(pull * 0.5, 0.2);
    effects.puffs.emitParticleAt(relic.x, relic.y - 18, 6);
    await d.to(relic.item, { y: relic.item.y - pull }, 0.45, 'out');
    await d.wait(0.3);
  }
  audio.duck(5, 0.4);
  relic.empty();
  effects.sparks.emitParticleAt(relic.x, relic.y - 26, 40);
  effects.ring(relic.x, relic.y - 30, 'glow-warm', 2.2);
  effects.spell('colonne', relic.x, relic.y, 'or', { scale: 1.5 });
  await present(s, d, 'epee-plantee', {
    icon: 'epee', title: WEAPONS.epee.name, text: 'Elle a oublié ton nom. Tes mains, non.',
    keys: [['attack', 'Frapper, jusqu’à trois fois'], ['up+attack', 'Vers le haut'], ['down+attack', 'En l’air : rebondir sur l’ennemi'], ['attack…', 'Coup chargé'], ['run!', 'Esquiver']],
  });
  await d.to(rig.cine, { mix: 0 }, 0.7);
  release(s);
};

/** Un pouvoir se donne, ou une lettre. */
export const receive = (s, relic) => async (d) => {
  const { player, rig, effects } = s, { power: id, charm, object } = relic.data, gift = id ? POWERS[id] : charm ? CHARMS[charm] : OBJECTS[object];
  Object.assign(rig.cine, { x: relic.x, y: relic.y - 50, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 1.3);
  await stand(s, d, relic.x + (player.x > relic.x ? 33 : -33), player.x > relic.x ? -1 : 1);
  player.pose = 'kneel';
  await camera;
  d.sound('whisper');
  const { item } = relic;
  relic.float = null;
  // La relique tourne autour de lui, puis entre dans le cadran brisé.
  const from = { x: item.x, y: item.y };
  await d.run(1.5, (t) => {
    const a = t * Math.PI * 2.5, r = 34 * (1 - t);
    item.setPosition(from.x + (player.x - from.x) * t + Math.cos(a) * r - 34 * (1 - t), from.y + (player.y - 34 - from.y) * t + Math.sin(a) * r * 0.5);
    item.setAlpha(1 - Math.max(0, t - 0.8) * 5);
    if (Math.random() < 0.5) effects.wisps.emitParticleAt(item.x, item.y, 1);
  }, 'linear');
  relic.empty();
  effects.ring(player.x, player.y - 28, 'glow-cold', 3);
  effects.spell('etoile', player.x, player.y - 28, 'echo', { scale: 1.4 });
  effects.spell('sceau', player.x, player.y - 28, 'echo', { scale: 2, back: true });
  effects.wisps.emitParticleAt(player.x, player.y - 28, 40);
  rig.shake(2, 0.4);
  audio.duck(6, 0.25);
  const keys = {
    onde: [['onde', 'Lancer l’onde'], ['interact…', 'Changer l’Echo en vie, même en combat']],
    gerbe: [['up+onde', 'Lancer l’onde vers le ciel']],
    glas: [['down+onde', 'En l’air : tomber comme une cloche']],
    faille: [['down+griffe', 'Laisser une déchirure'], ['down+griffe', 'Y revenir, d’un trait']],
    ricochet: [['interact…', 'Viser, en l’air'], ['up', 'Choisir où partir, et lâcher']],
    dash: [['run!', 'Filer droit devant, au sol ou en l’air']],
    saut: [['jump', 'Encore une fois, en l’air']],
    griffe: [['griffe', 'Déchirer']],
    vision: [['vision', 'Se souvenir']],
    essor: [['jump…', 'Garder le saut appuyé, en tombant']],
    suspens: [['suspens', 'Retenir le temps']],
    double: [['double', 'Commencer la scène'], ['double', 'La couper, et la rejouer à deux']],
    filin: [['interact', 'Près d’un anneau : s’accrocher'], ['jump', 'Se lâcher, dans l’élan']],
    plongee: [['run!', 'Contre le schiste : plonger dedans']],
    autrefois: [['bascule', 'Changer d’époque']],
    canari: [['canari', 'L’envoyer devant'], ['canari', 'Le rappeler']],
    envers: [['bascule', 'Mettre le monde à l’envers']],
  }[id];
  await present(s, d, null, { icon: id ?? gift.icon ?? relic.icon, title: gift.name, text: gift.text, keys });
  const keeper = KEEPER_ORDER.find((k) => KEEPERS[k].letter === object);
  if (keeper) await d.say(KEEPERS[keeper].found, 3.4);
  if (keeper && letters().length === 4) await spell(s, d);
  await d.to(rig.cine, { mix: 0 }, 0.7);
  release(s);
};

/** Un coffre s'ouvre. */
export const openChest = (s, relic) => async (d) => {
  const { player, rig, effects } = s, { weapon, gain, object, talisman } = relic.data, charm = TALISMANS[talisman];
  Object.assign(rig.cine, { x: relic.x, y: relic.y - 34, mix: 0 });
  const camera = d.to(rig.cine, { mix: 0.8 }, 0.9);
  const side = player.x > relic.x ? 1 : -1;
  await stand(s, d, relic.x + side * 26, -side, 0.6);
  player.pose = 'reach';
  await d.wait(0.35);
  relic.empty();
  d.sound('coffre');
  effects.sparks.emitParticleAt(relic.x, relic.y - 16, 22);
  await camera;
  const w = WEAPONS[weapon];
  await present(s, d, relic.icon, w
    ? { icon: weapon, title: w.name, text: w.text, keys: [['swap', 'Changer d’arme'], ...(save.data.weapons.length > 1 ? [['swap', 'En plein enchaînement : elle arrive déjà lancée']] : [])] }
    : charm ? { icon: talisman, title: charm.name, text: `${charm.text} ${charm.does}.`, keys: [['bag', 'Le coudre dans ton manteau']] }
    : object ? { icon: relic.icon, title: OBJECTS[object].name, text: OBJECTS[object].text }
      : gain === 'vie' ? { icon: 'eclat-vie', title: 'Éclat de vie', text: 'Quelqu’un l’avait mis de côté pour toi. Ta vie maximale augmente.' }
      : { icon: 'eclat-echo', title: 'Éclat d’Echo', text: 'Il chante encore un peu. Ton Echo maximal augmente.' });
  if (gain) player.vitals.fill();
  await d.to(rig.cine, { mix: 0 }, 0.6);
  release(s);
};

/** Eon lève sa trouvaille pendant que la carte s'affiche. */
export async function present(s, d, key, card) {
  const { player } = s;
  player.pose = 'receive';
  const held = key && (key.startsWith('talisman-') ? charmImage(s, key.slice(9), player.x, player.y - 58, DEPTH.fx) : place(s, key, player.x, player.y - 58, DEPTH.fx));
  if (held) held.setAlpha(0);
  d.sound('relique');
  if (held) await d.run(0.5, (t) => held.setAlpha(t).setY(player.y - 50 - 10 * t));
  await d.card(card, 3.8 + (card.keys?.length ?? 0) * 0.9);
  if (held) await d.run(0.25, (t) => held.setAlpha(1 - t));
  held?.destroy();
  player.pose = null;
}

/** Une lanterne se rallume, et la salle se souvient. */
export const kindle = (s, lantern, count, total, doorWaits) => async (d) => {
  const { player, rig, effects, story: { door } } = s;
  player.script = {};
  Object.assign(rig.cine, { x: lantern.x, y: lantern.y - 62, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 1.5);
  const side = player.x > lantern.x ? 1 : -1;
  await stand(s, d, lantern.x + (side > 0 ? 37 : -21), -side);
  player.pose = 'reach';
  await d.wait(0.7);
  lantern.ignite();
  effects.sparks.emitParticleAt(lantern.fire.x, lantern.fire.y, 44);
  effects.spell('colonne', lantern.x, lantern.y, 'or', { scale: 1.1, back: true });
  audio.duck(6.5);
  d.sound('ignite');
  rig.shake(1.5, 0.35);
  if (doorWaits) door.setLit(count);
  await camera;
  const choir = new Choir(s, s.terrain.grid, lantern.x, lantern.y);
  s.fading = choir;
  d.sound('choir');
  const memory = d.run(1.6, (t) => choir.show(t));
  await d.say(lantern.verse, 3.1);
  await memory;
  await d.run(0.9, (t) => choir.show(1 - t));
  choir.destroy();
  player.pose = null;

  if (count === total && doorWaits) {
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
  release(s);
};

/** Un instant de repos : la vie revient, celle des autres aussi. */
export const rest = (s, lantern) => async (d) => {
  const { player, effects } = s, side = player.x > lantern.x ? 1 : -1;
  await stand(s, d, lantern.x + (side > 0 ? 37 : -21), -side, 0.45);
  player.pose = 'kneel';
  d.sound('repos');
  const cam = s.cameras.main;
  await d.wait(0.7);
  if (!d.skipping) { cam.fadeOut(420, ...NIGHT); await d.wait(0.5); }
  player.vitals.fill();
  player.vitals.gain(999);
  s.populate();
  s.breakables.mend();
  if (!d.skipping) cam.fadeIn(520, ...NIGHT); else cam.resetFX();
  effects.sparks.emitParticleAt(lantern.fire.x, lantern.fire.y, 14);
  await d.wait(0.6);
  release(s);
};

/** La Grande Porte s'ouvre. */
export const openDoor = (s) => async (d) => {
  const { player, rig, effects, story: { door } } = s;
  player.script = {};
  Object.assign(rig.cine, { x: door.x, y: door.y - 66, mix: 0 });
  audio.music('porte', { fade: 1.2 });
  const camera = d.to(rig.cine, { mix: 1 }, 2);
  await d.wait(0.9);
  player.face(Math.sign(door.x - player.x) || 1);
  player.pose = 'gaze';
  await camera;
  await d.wait(0.5);
  const tilt = d.to(rig.cine, { y: door.y - 106 }, 2.4);
  for (const rune of door.runes) {
    effects.sparks.emitParticleAt(rune.x, rune.y, 10);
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
    if (++dust % 9 === 0 && t < 1) effects.puffs.emitParticleAt(door.x - 40 + Math.random() * 80, door.y - 2, 5);
  }, 'in');
  d.sound('land');
  rig.shake(3, 0.4);
  await d.wait(0.6);
  player.pose = null;
  await d.to(rig.cine, { mix: 0 }, 1.5);
  if (d.skipping) rig.shake(0, 0);
  release(s);
};

/** Eon entre dans la lumière, pour la première fois. */
export const crossDoor = (s) => async (d) => {
  const { player, rig, story: { door } } = s;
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
  if (!d.skipping) { s.cameras.main.fadeOut(500, 255, 226, 176); await d.wait(0.55); }
  player.pose = null;
};

/** Passage de porte ordinaire. */
export const stepThrough = (s) => async (d) => {
  const { player } = s;
  player.script = {};
  s.cameras.main.fadeOut(380, 255, 226, 176);
  await d.run(0.42, (t) => { player.setAlpha(1 - t); s.eonGlow.setAlpha(1 - t); });
};

/** Eon sort par un bord de la salle ; `side` : -1, 0 (en haut ou en bas) ou 1. */
export const leave = (s, side) => async (d) => {
  s.player.script = { axis: side, run: Math.abs(s.player.body.velocity.x) > 110 };
  if (!side) { s.cameras.main.fadeOut(300, ...NIGHT); await d.wait(0.36); return; }
  const curtain = new Curtain(s, side);
  const { body } = s.player, { width } = s.physics.world.bounds;
  await d.run(0.4, (t) => {
    curtain.close(t);
    if (body.center.x < -14 || body.center.x > width + 14) body.moves = false;      // hors du décor, il n'y a plus de sol
  });
};

/** De l'autre côté. La première fois, on prend le temps de regarder. */
export const arrive = (s, { by, face, first }) => async (d) => {
  const { player, rig, room } = s, light = by === 'porte' ? [255, 226, 176] : ['rêve', 'rideau'].includes(by) ? [46, 6, 18] : NIGHT, words = WELCOME[room.id];
  player.face(face);
  rig.snap();
  player.script = {};
  if (by === 'lanterne') { await emerge(s, d); release(s); return; }
  if (by === 'passage' && !(first && words)) {
    const curtain = new Curtain(s, face);
    player.script = { axis: face };
    d.run(0.42, (t) => curtain.open(t)).then(() => curtain.destroy(), () => {});       // salle quittée entre-temps
    await d.wait(0.28);
    release(s);
    return;
  }
  s.cameras.main.fadeIn(first ? 1600 : 420, ...light);
  if (!first || !words) {
    await d.wait(0.3);
    release(s);
    return;
  }
  const [dx, dy] = words.look;
  player.pose = 'gaze';
  Object.assign(rig.cine, { x: player.x + dx * 6, y: player.y - 70, mix: 1 });
  await d.wait(1.2);
  const pan = d.to(rig.cine, { x: player.x + dx * 16, y: player.y - 70 + dy * 16 }, 1.6 + words.lines.length * 2.2);
  for (const line of words.lines) { d.sound('whisper'); await d.say(line, 2.2 + line.length * 0.018); }
  await pan;
  player.pose = null;
  await d.to(rig.cine, { mix: 0 }, 1.4);
  if (d.skipping) s.cameras.main.resetFX();
  release(s);
};

/** Eon se confie à la flamme : elle l'emporte vers une autre lanterne. */
export const embark = (s, lantern) => async (d) => {
  const { player, rig, effects } = s, { x, y } = lantern.fire;
  Object.assign(rig.cine, { x: lantern.x, y: lantern.y - 46, mix: 0 });
  d.to(rig.cine, { mix: 0.8 }, 0.8);
  await stand(s, d, lantern.x - 18, 1, 0.35);
  player.pose = 'reach';
  d.sound('voyage');
  await d.wait(0.3);
  const from = { x: player.x, y: player.y - 18 };
  s.cameras.main.fadeOut(1000, 255, 190, 96);
  await d.run(0.95, (t) => {
    player.setAlpha(1 - t); s.eonGlow.setAlpha(1 - t); s.companion.setAlpha(1 - t);
    effects.sparks.emitParticleAt(from.x + (x - from.x) * t + (Math.random() - 0.5) * 22 * (1 - t), from.y + (y - from.y) * t + (Math.random() - 0.5) * 30 * (1 - t), 2);
    lantern.light.radius = lantern.glow + t * 120;
  }, 'in');
  player.pose = null;
};

/** Loin de toute lanterne, il souffle sur sa propre braise : elle le ramène à une flamme sœur. */
export const kindred = (s) => async (d) => {
  const { player, rig, effects, lighting } = s, x = player.x + player.facing * 9, y = player.y - 25;
  player.script = {};
  Object.assign(rig.cine, { x: player.x, y: player.y - 40, mix: 0 });
  d.to(rig.cine, { mix: 0.7 }, 0.8);
  player.pose = 'kneel';
  const ember = s.add.image(x, y, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(0.05);
  const light = lighting.add({ x, y, radius: 30, power: 0, hue: HUE.or, mist: 1 });
  d.sound('voyage');
  await d.run(0.55, (t) => { ember.setScale(0.05 + t * 0.35); light.power = t; light.radius = 30 + t * 70; effects.sparks.emitParticleAt(x + (Math.random() - 0.5) * 26, y + 16 - Math.random() * 8, 1); }, 'out');
  s.cameras.main.fadeOut(900, 255, 190, 96);
  effects.ring(x, y, 'glow-warm', 2.2);
  await d.run(0.85, (t) => {
    player.setAlpha(1 - t); s.eonGlow.setAlpha(1 - t); s.companion.setAlpha(1 - t);
    ember.setScale(0.4 + t * 0.9);
    light.radius = 100 + t * 120;
    const a = Math.random() * Math.PI * 2, far = 30 * (1 - t);
    effects.sparks.emitParticleAt(x + Math.cos(a) * far, y + Math.sin(a) * far, 2);
  }, 'in');
  player.pose = null;
};

/** Il ressort de la flamme, un peu tiède. */
const emerge = (s, d) => {
  const { player, effects } = s;
  s.cameras.main.fadeIn(700, 255, 190, 96);
  player.pose = 'kneel';
  effects.ring(player.x + 21, player.y - 40, 'glow-warm', 2.4);
  return d.run(0.75, (t) => { player.setAlpha(t); s.companion.setAlpha(t); effects.sparks.emitParticleAt(player.x + 20 * (1 - t) + (Math.random() - 0.5) * 24, player.y - 6 - Math.random() * 34, 1); });
};

/** Retour près de la dernière lanterne. */
export const reborn = (s) => async (d) => {
  const { player, effects } = s;
  s.cameras.main.fadeIn(900, ...NIGHT);
  player.script = {};
  player.pose = 'kneel';
  d.sound('respawn');
  effects.sparks.emitParticleAt(player.x, player.y - 14, 24);
  await d.wait(0.9);
  release(s);
};

/** Le trône vide. `missing` : éclats qu'il reste à retrouver. */
export const finale = (s, throne, missing) => async (d) => {
  const { player, rig, effects } = s;
  audio.music('trone', { fade: 1.5 });
  Object.assign(rig.cine, { x: throne.x, y: throne.y - 60, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 2.6);
  await stand(s, d, throne.x - 44, 1, 1.4);
  player.pose = 'gaze';
  await camera;
  await d.say('Un trône. Personne dessus depuis le Grand Silence.', 3.4);
  await d.wait(0.6);
  await d.say('La poussière a gardé la forme de celui qui s’y asseyait.', 3.6);
  const up = d.to(rig.cine, { y: throne.halo.y + 24 }, 3);
  await d.wait(0.8);
  d.sound('rune');
  await d.run(2.4, (t) => {
    throne.wake(t);
    s.eonLight.radius = 112 + 70 * t;
    if (Math.random() < 0.3) effects.sparks.emitParticleAt(throne.halo.x + (Math.random() - 0.5) * 50, throne.halo.y + (Math.random() - 0.5) * 30, 1);
  });
  await up;
  await d.say('Au-dessus, un cadran d’or, brisé.', 3);
  player.pose = 'reach';
  const back = d.to(rig.cine, { x: player.x + 10, y: player.y - 40 }, 2.6);
  await d.wait(1.2);
  await d.say('Le même que le tien.', 3.2);
  await back;
  d.sound('gong');
  rig.shake(3, 0.6);
  effects.ring(player.x, player.y - 34, 'glow-warm', 3);
  await d.wait(0.9);
  d.sound('whisper');
  await d.say('« Assieds-toi, Eon. Tu as assez dormi. »', 3.6);
  await d.say(missing > 0 ? 'Le trône ne bouge pas. Il lui manque encore quelqu’un.' : 'Quatre encoches s’allument. Le trône attend.', 3);
  player.pose = null;
  await d.run(1.2, (t) => { throne.wake(1 - t * 0.6); s.eonLight.radius = 182 - 70 * t; });
  await d.to(rig.cine, { mix: 0 }, 0.8);
  audio.music(s.room.music, { fade: 3 });
  release(s);
};
