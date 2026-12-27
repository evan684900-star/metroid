// Les scènes de Là-haut et de la chanson entière : les trois coups, l'aube, les lampes,
// la porte, et le quatorzième. Les textes suivent docs/SAGA.md.
import { DEPTH } from '../data/constants.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { HUE } from '../data/hues.js';
import { place, FOE_SHEETS, EON } from '../art/kit.js';
import { stand, release, present } from './cutscenes.js';

export const DAY = [255, 236, 190];
const ADD = Phaser.BlendModes.ADD;
const sheetOf = (key) => (key === 'ghost' ? EON : FOE_SHEETS[key]);

/** Quelqu'un, en chair ou en lumière (`tint`). */
const figure = (s, key, anim, x, y, tint = null) => {
  const sheet = sheetOf(key), sprite = s.add.sprite(x, y + 1, key).setOrigin(sheet.ox / sheet.width, sheet.oy / sheet.height).setDepth(DEPTH.propsFront - 10).setAlpha(0).play(`${key}-${anim}`);
  return tint === null ? sprite : sprite.setDepth(DEPTH.glow).setBlendMode(ADD).setTint(tint);
};
/** Les fondateurs : treize silhouettes, une par lampe. */
const walker = (s, n, x, y, tint = 0xffd08a) => figure(s, 'marcheurs', `m${n}`, x, y, tint);

/** Trois coups, une pause. `far` : très loin. */
async function knocks(d, { far = false, gap = 0.42, sound = 'toc' } = {}) { for (let i = 0; i < 3; i++) { if (!d.skipping) audio.play(sound, { near: far ? 0.35 : 1, rate: far ? 0.86 : 1 }); await d.wait(gap); } }

// --- Là-haut --------------------------------------------------------------------------------

/** Le mur creux, derrière le dessin. Eon frappe ; on lui répond. */
export const hollow = (s, wall) => async (d) => {
  const { player, rig, effects } = s, side = player.x > wall.x ? 1 : -1;
  audio.music(null, { fade: 0.8 });
  Object.assign(rig.cine, { x: wall.x + side * 30, y: player.y - 46, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 1.4);
  await stand(s, d, wall.x + side * 26, -side, 0.5);
  player.pose = 'reach';
  await camera;
  await d.say('Trois coups. Une pause. C’est comme ça qu’on frappe, dans ce royaume, quand on veut une réponse.', 4.4);
  player.pose = 'gaze';
  await d.wait(1.6);
  await d.say('Rien.', 1.6);
  await d.wait(1.8);
  await knocks(d, { far: true, sound: 'treize', gap: 0.62 });
  effects.puffs.emitParticleAt(wall.x + side * 6, wall.bottom - 60, 8);
  rig.shake(0.8, 0.5);
  await d.say('Trois coups. De l’autre côté, et de très haut.', 3.2);
  const child = figure(s, 'enfant', 'idle', player.x + side * 46, player.y).setFlipX(side > 0), glow = s.lighting.add({ x: child.x, y: child.y - 22, radius: 80, power: 0, hue: HUE.sorts });
  await d.run(0.9, (t) => { child.setAlpha(t); glow.power = 0.8 * t; });
  player.face(side);
  await d.say('« C’est son jeu », dit l’Enfant. « Elle le faisait avec moi, quand je la portais. »', 3.8);
  await d.say('« On frappe. Et si on répond, c’est qu’on n’est pas tout seul. »', 3.6);
  player.face(-side);
  player.pose = 'reach';
  await d.wait(0.5);
  await knocks(d, { gap: 0.36 });
  player.pose = null;
  d.to(player, { x: player.x + side * 14 }, 0.4);
  wall.crumble(effects);
  await d.wait(1.5);
  await d.say('Derrière, il n’y a pas d’escalier. Il y a un courant d’air, qui sent le charbon et la pluie.', 4);
  await d.say('Eon ne connaît pas la pluie.', 2.6);
  await d.run(0.8, (t) => { child.setAlpha(1 - t); glow.power = 0.8 * (1 - t); });
  child.destroy();
  await d.to(rig.cine, { mix: 0 }, 0.9);
  s.score.stage(null);
  release(s);
};

/** Le mur du quartier. Celui-là, on sait qui est derrière. */
export const mortar = (s, wall) => async (d) => {
  const { player, rig, effects } = s, side = player.x > wall.x ? 1 : -1;
  audio.duck(12, 0.2);
  Object.assign(rig.cine, { x: wall.x + side * 30, y: player.y - 46, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 1.4);
  await stand(s, d, wall.x + side * 26, -side, 0.5);
  player.pose = 'gaze';
  await camera;
  await d.say('Du beau travail. Les joints sont droits. Celui qui l’a monté a pris son temps, pour ne pas penser.', 4.6);
  await d.wait(0.6);
  await knocks(d, { far: true });
  await d.say('Trois coups. De ce côté-ci du silence, personne n’a jamais répondu.', 3.8);
  player.pose = 'reach';
  await knocks(d, { gap: 0.4 });
  await d.wait(1.2);
  await d.say('Un temps. Puis, derrière les briques, quelqu’un se met à taper n’importe comment, très vite, avec tout ce qu’il a sous la main.', 5);
  player.pose = null;
  d.to(player, { x: player.x + side * 14 }, 0.4);
  wall.crumble(effects);
  await d.wait(1.6);
  await d.say('Sur la dernière brique, de l’autre côté, il y a la marque d’une main. À plat. Elle n’avait pas poussé.', 4.6);
  await d.to(rig.cine, { mix: 0 }, 0.9);
  release(s);
};

/** Aube. Elle a cent sept ans. Il en a toujours quarante. */
export const dawn = (s, arena) => async (d) => {
  const { player, rig, effects, lighting } = s, { boss, field } = arena, cam = s.cameras.main, floor = field.floor;
  audio.music(null, { fade: 2.4 });
  player.script = {};
  Object.assign(rig.cine, { x: boss.x, y: floor - 56, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 2);
  if (!player.grounded) await d.wait(0.5);
  await camera;
  await d.run(1.6, (t) => { boss.setAlpha(1 - t); if (Math.random() < 0.7) effects.release(boss.x, floor - 40, [0xffe2a0, 0xffffff, 0x8a90b8], 2, 40); });
  await d.say(arena.sheet.falls[0], 3.6);
  await d.say(arena.sheet.falls[1], 4);
  player.vitals.fill();
  const side = player.x > (field.left + field.right) / 2 ? -1 : 1, x = Phaser.Math.Clamp(player.x + side * 86, field.left + 50, field.right - 50), way = Math.sign(player.x - x) || 1;
  const aube = figure(s, 'aube', 'idle', x, floor).setFlipX(way < 0), lamp = lighting.add({ x, y: floor - 28, radius: 110, power: 0, hue: HUE.or, mist: 1 });
  await stand(s, d, x + way * 46, -way, 1.4);
  Object.assign(rig.cine, { x: x + way * 22 });
  player.pose = 'gaze';
  d.sound('fer');
  await d.run(1.8, (t) => { aube.setAlpha(t); lamp.power = 0.9 * t; });
  await d.wait(0.8);
  await d.say('Derrière la corde, il y a une vieille dame. Toute petite. Elle a les mains abîmées au même endroit que la corde.', 5);
  await d.say('Elle a cent sept ans. Il en a quarante. C’est lui qui est en retard.', 4.4);
  await d.wait(1);
  await d.say('Eon ouvre la bouche. Il a cent ans de phrases, et elles arrivent toutes en même temps, et aucune ne passe.', 5);
  aube.play('aube-talk');
  await d.say('« Mm », dit Aube.', 3);
  await d.wait(0.8);
  await d.say('Et puis elle rit, parce que ça fait cent ans qu’elle prépare celle-là.', 4);
  aube.play('aube-reach');
  player.pose = 'kneel';
  await d.say('« Je te l’avais dit, que je redescendrais dire bonne nuit. J’ai eu un empêchement. »', 4.4);
  // La chanson, avec ses paroles
  aube.play('aube-sing');
  audio.music('aube', { fade: 2.5 });
  await d.wait(1.6);
  await d.say('« Au clair de la lune… »', 3.6);
  await d.say('C’est la berceuse. Celle qu’on fredonnait partout, en bas. Personne ne savait plus qu’elle avait des paroles.', 5);
  await d.say('« Ma chandelle est morte, je n’ai plus de feu… »', 4.4);
  await d.say('« Ouvre-moi ta porte… »', 4.2);
  await d.wait(1.6);
  // Le jour
  const dark = lighting.alpha, sun = s.add.image(x - way * 150, floor - 60, 'glow-warm').setBlendMode(ADD).setDepth(DEPTH.glow).setScale(3).setAlpha(0);
  const rise = d.run(9, (t) => {
    lighting.alpha = dark * (1 - 0.96 * t);
    sun.setY(floor - 40 - 150 * t).setAlpha(0.9 * t).setScale(3 + 7 * t);
    rig.cine.y = floor - 56 - 44 * t;
    if (Math.random() < 0.5) effects.release(x + (Math.random() - 0.5) * 300, floor - 80 - Math.random() * 120, [0xffe9a0, 0xffffff, 0xffc870], 1, 20);
  });
  await d.say('Le jaune arrive. Il ne fait pas de bruit. Il prend toute la place, et il ne demande pas pardon.', 5);
  player.pose = 'gaze';
  await d.say('« Ah », dit Eon.', 3);
  await d.say('C’est son premier mot. Aube fait semblant de ne pas pleurer. Elle est très mauvaise à ça, il se souvient.', 5);
  await rise;
  await d.say('À la lumière, cent ans le rattrapent. Sans se presser. Une mèche blanche, puis deux.', 4.4);
  aube.play('aube-talk');
  await d.say('« Tu ne peux pas rester. Pas aujourd’hui. À midi tu serais plus vieux que moi, et ça, je ne te le pardonnerais pas. »', 5.4);
  // Le soir
  await d.run(4, (t) => { lighting.alpha = dark * (0.04 + 0.8 * t); sun.setAlpha(0.9 * (1 - t)); });
  sun.destroy();
  await d.say('Le soir, elle se suspend à la corde. Trois coups. Une pause. C’est l’heure.', 4);
  aube.play('aube-idle');
  await knocks(d, { sound: 'treize', gap: 0.7 });
  await d.wait(1.4);
  await knocks(d, { far: true, gap: 0.55 });
  await d.say('Trois coups répondent. En dessous. Tout au fond.', 3.6);
  aube.play('aube-talk');
  await d.say('« Tous les soirs, depuis que je suis ici. J’ai cru que c’était toi. »', 4.2);
  await d.say('« Ce n’était pas toi. Il y a encore du monde derrière un mur, papa. »', 4.4);
  aube.play('aube-reach');
  await d.say('« Va les chercher. Moi, on m’a déjà trouvée. »', 4.6);
  save.data.flags.mure = true;
  save.commit();
  player.pose = null;
  if (!d.skipping) { cam.fadeOut(2600, ...DAY); await d.wait(2.7); }
};

// --- Les lampes et les jetons ---------------------------------------------------------------

/** Une lampe de fondateur : celui qui la portait raconte un jour de la marche. */
export const founder = (s, relic, lamp, count) => async (d) => {
  const { player, rig, effects, vision } = s, floor = relic.y, side = player.x > relic.x ? 1 : -1;
  Object.assign(rig.cine, { x: relic.x, y: floor - 44, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 1.4);
  await stand(s, d, relic.x + side * 34, -side, 0.8);
  player.pose = 'kneel';
  audio.duck(16, 0.3);
  await camera;
  d.sound('ignite');
  const who = walker(s, lamp.who, relic.x - side * 18, floor).setFlipX(side < 0);
  await d.run(1.4, (t) => { who.setAlpha(t * 0.95); vision.dream = t * 0.16; });
  for (const line of lamp.lines) { await d.say(line, 2.6 + line.length * 0.042); }
  relic.empty();
  effects.release(relic.x, floor - 26, [0xffe2b0, 0xffb060, 0xffffff], 24, 16);
  await d.run(1.2, (t) => { who.setAlpha(0.95 * (1 - t)); vision.dream = 0.16 * (1 - t); });
  who.destroy();
  await present(s, d, 'objet-lampe', { icon: 'objet-lampe', title: lamp.title, text: count < 13 ? `${count === 1 ? 'Une lampe' : `${count} lampes`} sur treize. Aube a un râtelier, là-haut, avec des crochets vides.` : 'Treize sur treize. Aube les attend, là-haut, au râtelier.' });
  await d.to(rig.cine, { mix: 0 }, 0.7);
  release(s);
};

/** Les douze jetons rendus au râtelier de la fosse. */
export const tokens = (s, rack) => async (d) => {
  const { player, rig, effects } = s;
  Object.assign(rig.cine, { x: rack.x, y: rack.y - 50, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 1.2);
  await stand(s, d, rack.x + (player.x > rack.x ? 34 : -34), player.x > rack.x ? -1 : 1, 0.7);
  player.pose = 'reach';
  await camera;
  await d.say('Un jeton par crochet. Chaque soir, on reprenait le sien, et le gardien rayait un numéro.', 4);
  for (let i = 0; i < 12; i++) {
    d.sound('fer');
    effects.sparks.emitParticleAt(rack.x - 33 + (i % 6) * 13, rack.y - 58 + Math.floor(i / 6) * 18, 4);
    await d.wait(0.26);
  }
  player.pose = 'gaze';
  const back = Array.from({ length: 6 }, (_, i) => walker(s, i * 2, rack.x - 100 + i * 40, rack.y, 0xffd8a0).setFlipX(i > 2));
  d.sound('choir');
  await d.run(1.6, (t) => back.forEach((b) => b.setAlpha(t * 0.8)));
  await d.say('Quelqu’un, derrière toi, soupire : « Bon. C’est pas tout ça. » Quelqu’un d’autre rit.', 4.2);
  await d.run(1.4, (t) => back.forEach((b, i) => { b.setAlpha(0.8 * (1 - t)); b.y -= 0.6 + i * 0.05; }));
  back.forEach((b) => b.destroy());
  await d.say('Ils sont remontés. Il n’y avait que leurs jetons qui ne le savaient pas.', 4);
  await d.to(rig.cine, { mix: 0 }, 0.8);
  release(s);
};

// --- La porte ---------------------------------------------------------------------------------

/** Le Grand Silence n'est plus qu'une porte. Il suffisait de l'ouvrir. */
export const threshold = (s, arena, all) => async (d) => {
  const { player, rig, effects, lighting } = s, { boss, field, sheet } = arena, cam = s.cameras.main, floor = field.floor, x = Phaser.Math.Clamp(boss.x, field.left + 110, field.right - 110);
  audio.music(null, { fade: 1.8 });
  player.script = {};
  Object.assign(rig.cine, { x: boss.x, y: floor - 70, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 1.8);
  if (!player.grounded) await d.wait(0.6);
  await camera;
  const door = place(s, 'porte-seule', x, floor + 1, DEPTH.propsFront - 12).setAlpha(0);
  await d.run(1.8, (t) => { boss.setAlpha(1 - t); door.setAlpha(t); if (Math.random() < 0.7) effects.release(boss.x, floor - 60, boss.stats.ichor, 2, 90); });
  const side = player.x > x ? 1 : -1;
  await stand(s, d, x + side * 40, -side, 1.6);
  rig.cine.x = x;
  player.vitals.fill();
  player.pose = 'gaze';
  for (const line of sheet.falls) await d.say(line, 2.6 + line.length * 0.04);
  await d.say('Un roi a fermé une porte. Avant lui, trois messieurs avaient fermé la même. Avant eux, il y en avait sûrement d’autres.', 5.4);
  player.pose = 'reach';
  await d.say('Eon pose la main sur la poignée. Elle est froide. Elle est faite pour une main plus petite.', 4.6);
  await d.wait(0.8);
  d.sound('porte');
  door.destroy();
  const open = place(s, 'porte-ouverte', x, floor + 1, DEPTH.propsFront - 12), sun = s.add.image(x, floor - 50, 'glow-warm').setBlendMode(ADD).setDepth(DEPTH.glow).setAlpha(0), day = lighting.add({ x, y: floor - 44, radius: 60, power: 0, hue: HUE.or, mist: 1.6 }), dark = lighting.alpha;
  audio.music('fin-entiere', { fade: 2 });
  await d.run(2.4, (t) => { sun.setAlpha(t).setScale(1 + 5 * t); day.radius = 60 + 340 * t; day.power = 1.2 * t; lighting.alpha = dark * (1 - 0.7 * t); });
  player.pose = null;
  d.to(player, { x: x + side * 66 }, 1.2);
  player.face(-side);
  await d.say('En bas, quelqu’un dit : « Il y a du jaune. » Et tout le monde se met à parler en même temps.', 4.4);
  // Ils passent, un par un
  const crowd = [], march = async (key, anim, tint, i) => {
    const from = x - side * (150 + (i % 3) * 14), who = tint === null ? figure(s, key, anim, from, floor) : figure(s, key, anim, from, floor, tint);
    crowd.push(who.setFlipX(side < 0));
    await d.run(2.6, (t) => { who.setX(from + (x - from) * t).setAlpha(Math.min(1, t * 5) * Math.min(1, (1 - t) * 6)); }, 'linear');
  };
  const parade = (async () => { for (let i = 0; i < 13; i++) { march('marcheurs', `m${i}`, null, i); await d.wait(0.9); } })();
  await d.say('Ils montent en se tenant par la manche. Par habitude. Il n’y a plus besoin.', 4.2);
  await d.say('Le Porion compte. « Un. Deux. Trois. » Il a une très belle voix, quand il compte dans ce sens-là.', 4.8);
  await parade;
  await d.say('Tout en bas, ceux qui restent chantent la question. Tout en haut, Aube chante la réponse. C’était ça, le deuxième couplet.', 5.4);
  await d.wait(1.4);
  player.pose = 'kneel';
  await d.say('Quand le dernier est passé, Eon ne ferme pas la porte. Il s’assoit à côté.', 4.4);
  await d.say(all ? 'Il a treize lampes à raccrocher.' : 'Il manque encore des lampes au râtelier. Tant qu’il en manque une, on cherche.', 4.6);
  crowd.forEach((c) => c.destroy());
  save.data.flags.portes = true;
  save.commit();
  if (!d.skipping) { cam.fadeOut(3000, ...DAY); await d.wait(3.1); }
  open.destroy();
};

/** Treize lampes, quatorze crochets. */
export const fourteenth = (s, rack) => async (d) => {
  const { player, rig, effects, lighting, story } = s, cam = s.cameras.main, floor = rack.y, dark = lighting.alpha;
  const aube = story.people.find((p) => p.who === 'aube');
  audio.music(null, { fade: 1.6 });
  player.script = {};
  Object.assign(rig.cine, { x: rack.x, y: floor - 54, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 1.6);
  await stand(s, d, rack.x + 40, -1, 1.2);
  player.pose = 'reach';
  await camera;
  await d.say('Eon accroche les lampes. Une par crochet. Il dit un numéro à chaque fois, avec les doigts.', 4.2);
  const flames = [];
  for (let i = 0; i < 13; i++) {
    const at = rack.hook(i), flame = s.add.image(at.x, at.y, 'glow-warm').setBlendMode(ADD).setDepth(DEPTH.glow).setScale(0.16).setAlpha(0);
    flames.push(flame, lighting.add({ x: at.x, y: at.y, radius: 46, power: 0.42, hue: HUE.flamme, flicker: 0.1 }));
    d.sound(i === 12 ? 'ignite' : 'fer');
    await d.run(0.34, (t) => flame.setAlpha(t));
  }
  player.pose = 'gaze';
  await d.say('« Treize », dit Aube. « Recompte. »', 3.2);
  await d.say('Il recompte. Treize lampes. Quatorze crochets.', 3.4);
  await d.wait(1.4);
  await d.run(1.2, (t) => { lighting.alpha = dark + (0.62 - dark) * t; });
  await knocks(d, { far: true, gap: 0.62 });
  await d.wait(1);
  await d.say('Trois coups. Plus bas que le quartier muré. Plus bas que l’Envers. Plus bas que tout.', 4.4);
  await d.say('Ils sont maladroits. C’est la première fois qu’il frappe. D’habitude, c’est lui qui répond.', 4.6);
  await d.wait(0.8);
  await d.say('On l’appelait l’Abîme. On avait mis un royaume entier par-dessus, et une chanson pour qu’il dorme. Personne ne s’était demandé s’il était enfermé.', 6.2);
  player.pose = 'reach';
  await d.say('Quelqu’un pose la main au sol, et répond.', 3);
  await knocks(d, { gap: 0.5 });
  player.pose = 'gaze';
  await d.wait(1.8);
  audio.music('fin-entiere', { fade: 3 });
  const x = rack.x + 118, child = figure(s, 'enfant', 'idle', x, floor).setFlipX(true), cold = lighting.add({ x, y: floor - 22, radius: 90, power: 0, hue: HUE.sorts, mist: 1 });
  player.face(1);
  const over = d.to(rig.cine, { x: rack.x + 66 }, 1.6);
  await d.run(2.2, (t) => { child.setAlpha(t); cold.power = 0.9 * t; });
  await over;
  await d.say('L’Enfant est en haut de l’échelle. Il a les deux mains sur les yeux.', 3.8);
  await d.say('« Est-ce qu’il y a encore du noir, après ? »', 3.4);
  await d.say('« Il y en a la moitié du temps », dit Aube. « On appelle ça la nuit. On t’en gardera. »', 4.8);
  await d.wait(1);
  await d.say('Il écarte deux doigts.', 2.4);
  const sun = s.add.image(rack.x + 66, floor - 40, 'glow-warm').setBlendMode(ADD).setDepth(DEPTH.glow).setAlpha(0).setScale(3);
  const rise = d.run(7, (t) => { lighting.alpha = 0.62 * (1 - t) + 0.02; sun.setAlpha(0.85 * t).setScale(3 + 8 * t).setY(floor - 40 - 130 * t); rig.cine.y = floor - 54 - 30 * t; if (Math.random() < 0.6) effects.release(rack.x + 66 + (Math.random() - 0.5) * 320, floor - 60 - Math.random() * 140, [0xffe9a0, 0xffffff, 0xaef5e6], 1, 20); });
  await d.say('« Ah », dit l’Enfant.', 3.4);
  await rise;
  await d.say('Quatorze.', 3);
  await d.say('Il a demandé s’il pouvait avoir un prénom, maintenant. Un court, qu’on puisse crier dans un escalier.', 4.8);
  const { name } = save.data;
  if (name) {                                            // celui du joueur, prêté au tout début
    await d.say('Il en a déjà essayé un. On le lui avait prêté, il y a très longtemps, au tout début. Il l’a gardé au chaud. Il demande s’il faut le rendre.', 6.4);
    await d.say(`Aube regarde derrière les yeux de son père. « Je crois que non. »`, 4.2);
    await d.wait(0.8);
    await d.say('Le lendemain matin, à l’appel, le Porion dit un prénom de plus.', 4.2);
    await d.say(`« ${name}. »`, 3.4);
    await d.say('« Présent », dit l’Enfant.', 3.6);
  } else await d.say('Il l’a dit à l’oreille d’Aube. Elle a ri. Les autres l’ont su le lendemain matin, à l’appel.', 5);
  if (aube) aube.speak(true);
  await d.say('« Et maintenant ? » demande quelqu’un.', 3);
  await d.say('Eon regarde le jour. Il a des cheveux blancs. Il n’a pas l’air pressé.', 4);
  await d.say('« Mm », dit-il. Et cette fois, il écoute la réponse.', 5);
  save.data.flags.quatorze = true;
  save.commit();
  if (!d.skipping) { cam.fadeOut(4200, ...DAY); await d.wait(4.4); }
  for (const f of flames) f.destroy?.();
  child.destroy(); sun.destroy();
};
