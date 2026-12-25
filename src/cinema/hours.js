// Les scènes de la treizième heure : le coup de trop, les quatre lettres, le dessin sur
// le lit, et les levers de rideau du Souffleur.
import { DEPTH } from '../data/constants.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { place, FOE_SHEETS, EON } from '../art/kit.js';
import { stand, release, present, NIGHT } from './cutscenes.js';
import { OBJECTS, KEEPERS, KEEPER_ORDER } from '../data/story.js';

const VELVET = [46, 6, 18];
const ADD = Phaser.BlendModes.ADD;

/** Douze coups. Puis un autre, tout petit, que personne n'attendait. */
export const thirteenth = (s) => async (d) => {
  const { player, rig, effects, lighting } = s, quiet = save.data.ending === 'taire';
  s.cameras.main.fadeIn(1400, ...NIGHT);
  player.script = {};
  player.pose = quiet ? 'sleep' : 'kneel';
  Object.assign(rig.cine, { x: player.x, y: player.y - 40, mix: 1 });
  audio.music(null, { fade: 1 });
  await d.wait(1.6);
  await d.say(quiet ? 'Tout est calme. Le roi dort, et plus rien ne doit le réveiller.' : 'Très haut, une horloge se remet en marche. On avait oublié qu’elle le faisait toute seule.', 3.6);
  const up = d.to(rig.cine, { y: player.y - 78 }, 6), dark = lighting.alpha;
  for (let i = 1; i <= 12 && !d.skipping; i++) {
    audio.play('gong', { rate: 0.94, near: 0.35 + i * 0.045 });
    rig.shake(0.6 + i * 0.12, 0.25);
    effects.ring(player.x, player.y - 30, 'glow-warm', 1.4 + i * 0.16);
    lighting.alpha = dark + (0.9 - dark) * 0.5 * (i / 12);
    await d.wait(0.74 - i * 0.022);
  }
  await up;
  await d.say('Douze.', 1.8);
  await d.wait(1.1);
  d.sound('treize');
  effects.ring(player.x, player.y - 34, 'glow-warm', 5);
  effects.sparks.emitParticleAt(player.x, player.y - 34, 40);
  rig.shake(1.4, 0.6);
  await d.run(1.4, (t) => { lighting.alpha = dark * (1 - 0.6 * Math.sin(t * Math.PI)); s.eonLight.radius = 112 + 150 * Math.sin(t * Math.PI); });
  await d.say('Treize.', 2.2);
  player.pose = quiet ? 'rise' : 'gaze';
  await d.say(quiet ? 'Un tout petit coup, timide, comme quelqu’un qui frappe avec un seul doigt. Le roi ouvre les yeux.' : 'Un tout petit coup, timide, comme quelqu’un qui frappe avec un seul doigt.', 4);
  await d.say('Eon recompte sur ses mains. Il n’a pas assez de doigts.', 3.2);
  await d.say('Dans les murs du royaume, des portes qu’on avait seulement peintes viennent de prendre de l’épaisseur.', 4.4);
  player.pose = null;
  await d.to(rig.cine, { mix: 0 }, 1.2);
  release(s);
};

/** Les quatre cubes, dans l'ordre. */
export const spell = async (s, d) => {
  const { player, effects, rig } = s, order = KEEPER_ORDER.map((id) => KEEPERS[id].letter);
  player.pose = 'kneel';
  audio.duck(10, 0.15);
  await d.say('Quatre cubes. Tu les poses par terre, l’un à côté de l’autre. Tes mains savent dans quel ordre.', 4);
  const cubes = order.map((id, i) => place(s, `objet-${id}`, player.x - 39 + i * 26, player.y - 62, DEPTH.fx).setAlpha(0).setAngle((i % 2 ? 5 : -5)));
  for (const cube of cubes) {
    d.sound('rune');
    const { y } = cube;
    await d.run(0.42, (t) => cube.setAlpha(t).setY(y - 26 * (1 - t)), 'in');
    effects.sparks.emitParticleAt(cube.x, cube.y, 8);
    await d.wait(0.35);
  }
  await d.wait(0.8);
  d.sound('whisper');
  await d.say('Aube.', 2.6);
  await d.say('C’est un prénom. Tu viens de le lire, et tu entends quelqu’un répondre : « Oui, papa ? »', 4.4);
  rig.shake(1, 0.8);
  effects.ring(player.x, player.y - 60, 'glow-warm', 5);
  await d.say('Le mur contre lequel tu t’es réveillé. Tu avais posé ton front dessus. Ce n’était pas un mur.', 4.6);
  await d.run(0.7, (t) => cubes.forEach((c) => c.setAlpha(1 - t)));
  cubes.forEach((c) => c.destroy());
  player.pose = null;
};

/** Quelqu'un d'autrefois, fait de lumière. */
const shade = (s, key, anim, x, y, tint) => {
  const sheet = key === 'ghost' ? EON : FOE_SHEETS[key];
  return s.add.sprite(x, y, key).setOrigin(sheet.ox / sheet.width, sheet.oy / sheet.height).setDepth(DEPTH.glow).setBlendMode(ADD).setTint(tint).setAlpha(0).play(anim);
};

/** Le dessin sur le lit, et ce que le roi n'avait pas écouté. */
export const drawing = (s, relic) => async (d) => {
  const { player, rig, effects, lighting } = s, cam = s.cameras.main, floor = relic.y;
  audio.music('trone', { fade: 2 });
  Object.assign(rig.cine, { x: relic.x + 14, y: floor - 46, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 2);
  await stand(s, d, relic.x + 36, -1, 1.2);
  await camera;
  player.pose = 'gaze';
  await d.say('Le lit est vide. On l’a fait avec soin, un peu de travers, comme quelqu’un de sept ans.', 4.2);
  player.pose = 'reach';
  await d.say('Il est encore tiède.', 2.8);
  // Le soir d'avant
  const king = shade(s, 'ghost', 'ghost-idle', relic.x + 88, floor, 0x9fc4ff).setFlipX(true), child = shade(s, 'enfant', 'enfant-idle', relic.x - 8, floor, 0xffd88a);
  d.sound('vision');
  await d.run(1.6, (t) => { king.setAlpha(t * 0.8); child.setAlpha(t); s.vision.dream = t * 0.2; });
  await d.say('« Papa. Je descends juste leur dire bonne nuit. »', 3.4);
  await d.run(1.5, (t) => { child.x = relic.x - 8 + t * 62; });
  await d.wait(0.9);
  await d.say('« Mm. »', 2.4);
  child.setFlipX(true);
  await d.run(2, (t) => { child.x = relic.x + 54 - t * 78; child.setAlpha(1 - Math.max(0, t - 0.6) * 2.5); if (Math.random() < 0.3) effects.sparks.emitParticleAt(child.x, floor - 12, 1); });
  await d.wait(0.6);
  await d.say('Une heure plus tard, le roi donna l’ordre de fermer tous les passages. Il ne savait pas. Il a crié un prénom jusqu’à ne plus avoir de voix.', 6.4);
  d.sound('gong');
  await d.say('C’était ça, le Grand Silence.', 3.4);
  await d.run(1.2, (t) => { king.setAlpha(0.8 * (1 - t)); s.vision.dream = 0.2 * (1 - t); });
  king.destroy(); child.destroy();
  // Le dessin
  relic.empty();
  effects.sparks.emitParticleAt(relic.x, relic.y - 50, 30);
  await present(s, d, 'objet-aube', { icon: 'objet-aube', title: OBJECTS.aube.name, text: OBJECTS.aube.text });
  player.pose = 'gaze';
  await d.say('Un escalier. Tout en haut, un rond jaune, et une toute petite personne qui fait signe.', 4.2);
  await d.say('Elle n’est pas restée en bas.', 3);
  audio.music('fin', { fade: 3 });
  const dark = lighting.alpha, rise = d.run(9, (t) => {
    rig.cine.y = floor - 46 - 74 * t;
    lighting.alpha = dark * (1 - 0.55 * t);
    s.eonLight.radius = 112 + 220 * t;
    if (Math.random() < 0.25) effects.release(player.x + (Math.random() - 0.5) * 160, floor - 120 - Math.random() * 60, [0xffe9a0, 0xffffff], 1, 20);
  });
  d.sound('treize');
  await d.say('Très loin au-dessus, là où il n’y a jamais rien eu, quelqu’un sonne une cloche.', 4.2);
  d.sound('treize');
  await d.say('Trois coups. Une pause. Elle attend la réponse.', 3.6);
  await rise;
  player.pose = null;
  await d.say('Eon remet son écharpe. Il laisse la lumière.', 3.6);
  if (!d.skipping) { cam.fadeOut(3000, 255, 236, 176); await d.wait(3.1); }
};

// --- Le Théâtre -----------------------------------------------------------------------------

/** Lever de rideau : `name` va rejouer sa scène. */
export const curtain = (s, name) => async (d) => {
  s.player.script = {};
  s.player.pose = 'gaze';
  await d.say(`« Silence dans la salle. ${name}. De mémoire. »`, 2.8);
  for (let i = 0; i < 3; i++) { d.sound('hit-fer'); s.rig.shake(1.2, 0.12); await d.wait(0.42); }
  s.cameras.main.fadeOut(600, ...VELVET);
  await d.wait(0.65);
};

const PRAISE = ['« Bravo. Un peu appuyé sur la fin. »', '« Bis ! … Non. Reposez-vous. »', '« Le public se lève. Enfin, je crois. Il fait noir. »', '« C’était mieux que la première fois. Ne le répétez pas à la première fois. »'];
const BLANKS = ['« Un trou de mémoire. Ça arrive aux meilleurs. »', '« Coupez. On la reprendra. »', '« Vous étiez très mort. C’était crédible. »', '« Ne mourez pas si vite, on n’a pas eu le temps de voir le costume. »'];
const any = (list) => list[Math.floor(Math.random() * list.length)];

export const bow = (s) => async (d) => {
  const { player, effects } = s;
  player.script = {};
  player.pose = 'gaze';
  d.sound('choir');
  for (let i = 0; i < 10; i++) effects.release(player.x + (Math.random() - 0.5) * 120, player.y - 60 - Math.random() * 40, [0xff6a80, 0xffd8a0, 0xffffff], 2, 16);
  await d.say(any(PRAISE), 3);
  s.cameras.main.fadeOut(600, ...VELVET);
  await d.wait(0.65);
};

export const blank = (s) => async (d) => {
  await d.say(any(BLANKS), 2.8);
  s.cameras.main.fadeOut(500, ...VELVET);
  await d.wait(0.55);
};
