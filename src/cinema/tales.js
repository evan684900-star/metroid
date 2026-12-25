// Les scènes où l'on raconte : souvenirs, rencontres, la descente du trône et les deux fins.
import { DEPTH } from '../data/constants.js';
import { PEOPLE, spoken } from '../data/dialogues.js';
import { NAMING } from '../data/replies.js';
import { save, tidy } from '../core/save.js';
import { audio } from '../core/audio.js';
import { view } from '../core/viewport.js';
import { Choir } from '../life/Choir.js';
import { SHARD_ORDER } from '../data/story.js';
import { place } from '../art/kit.js';
import { stand, release, NIGHT } from './cutscenes.js';

/** Un souvenir : le présent pâlit, ceux d'avant reprennent leur place. */
export const remember = (s, relic, memory) => async (d) => {
  const { player, rig, effects, vision } = s;
  Object.assign(rig.cine, { x: relic.x, y: relic.y - 30, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 1.4);
  await stand(s, d, relic.x + (player.x > relic.x ? 16 : -16), player.x > relic.x ? -1 : 1, 0.6);
  player.pose = 'reach';
  audio.duck(9, 0.45);
  d.sound('vision');
  effects.ring(relic.x, relic.y, 'glow-warm', 2.6);
  effects.sparks.emitParticleAt(relic.x, relic.y, 30);
  relic.empty();
  await camera;
  player.pose = 'gaze';
  const choir = new Choir(s, s.terrain.grid, relic.x, relic.ground ?? relic.y);
  s.fading = choir;
  const veil = d.run(1.4, (t) => { choir.show(t); vision.dream = t * 0.2; });
  for (const [i, line] of memory.lines.entries()) { if (i) d.sound('whisper'); await d.say(line, 2.2 + line.length * 0.034); }
  await veil;
  await d.run(1, (t) => { choir.show(1 - t); vision.dream = 0.2 * (1 - t); });
  choir.destroy();
  player.pose = null;
  await d.to(rig.cine, { mix: 0 }, 0.8);
  release(s);
};

/** Hauteur de caméra qui place les pieds au milieu de l'écran, au-dessus de la boîte de dialogue. */
const aboveTalk = (feet) => feet + view.height * 0.02;

/** Une rencontre. `offers` : destinations du Passeur, ou scènes du Souffleur ; `stay` : façon de refuser. */
export const meet = (s, person, talk, offers, choose, stay = 'Rester ici') => async (d) => {
  const { player, rig } = s, side = player.x > person.x ? 1 : -1, name = PEOPLE[person.who].name;
  Object.assign(rig.cine, { x: person.x + side * 12, y: aboveTalk(person.y), mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 0.9);
  await stand(s, d, person.x + side * 26, -side, 0.45);
  await camera;
  person.speak(true);
  audio.duck(1, 0.6);
  const base = { who: person.who, speaker: name }, choices = offers.length ? [...offers, stay] : null;
  let { lines, replies } = talk;
  if (talk.asks) {                                       // l'Enfant demande le prénom de celui qui joue
    const given = tidy(await d.talk({ ...base, lines: [...lines, ...NAMING[talk.asks]], entry: { label: 'Ton prénom', yes: 'Le lui dire', no: 'Garder le secret' } }));
    save.data.name = given;
    save.commit();
    lines = spoken(given ? NAMING.given : NAMING.kept);
    replies = given ? NAMING.lend : null;
  }
  if (replies) {
    const i = await d.talk({ ...base, lines, choices: replies.map(([gesture]) => gesture) });
    if (talk.id && !talk.asks) save.data.said[talk.id] = i;
    lines = spoken(replies[i].slice(1));
  }
  const pick = await d.talk({ ...base, lines, choices });
  person.speak(false);
  if (choices && pick !== null) choose(pick);
  await d.to(rig.cine, { mix: 0 }, 0.6);
  release(s);
};

/** Les quatre éclats reprennent leur place, et le trône s'enfonce. */
export const sink = (s, throne) => async (d) => {
  const { player, rig, effects } = s;
  audio.music('trone', { fade: 1.2 });
  Object.assign(rig.cine, { x: throne.x, y: throne.y - 80, mix: 0 });
  const camera = d.to(rig.cine, { mix: 1 }, 1.8);
  await stand(s, d, throne.x, 1, 1.2);
  player.pose = 'gaze';
  await camera;
  const pieces = SHARD_ORDER.map((id, i) => place(s, `cadran-${id}`, player.x, player.y - 30, DEPTH.fx + 1).setAlpha(0).setData('angle', -2.4 + i * 1.6));
  for (const [i, piece] of pieces.entries()) {
    const a = piece.getData('angle');
    d.sound('rune');
    await d.run(0.7, (t) => piece.setAlpha(Math.min(1, t * 2)).setPosition(player.x + Math.cos(a) * 60 * Math.sin(t * Math.PI) + (throne.halo.x - player.x) * t, player.y - 30 + (throne.halo.y - player.y + 30) * t));
    effects.sparks.emitParticleAt(throne.halo.x, throne.halo.y, 14);
    throne.wake((i + 1) / 4);
  }
  d.sound('gong');
  rig.shake(4, 0.6);
  effects.ring(throne.halo.x, throne.halo.y, 'glow-warm', 3);
  for (const p of pieces) p.destroy();
  await d.say('Le cadran est entier. Il ne lui manque que l’aiguille.', 3.2);
  player.pose = 'sleep';
  d.sound('whisper');
  await d.say('« Voilà. Maintenant, descends me chercher. »', 3);
  d.sound('grind');
  rig.shake(2.6, 5);
  s.cameras.main.fadeOut(3000, ...NIGHT);
  await d.run(3, (t) => {
    throne.shift(t * 90);
    player.setAlpha(1 - Math.max(0, t - 0.6) * 2.5);
    if (Math.random() < 0.4) effects.puffs.emitParticleAt(throne.x + (Math.random() - 0.5) * 80, throne.y - 2, 3);
  }, 'in');
  player.pose = null;
};

/** Le trône fait la navette ; `way` : 1 descend, -1 remonte. */
export const ride = (s, throne, way) => async (d) => {
  const { player, rig } = s;
  await stand(s, d, throne.x, 1, 0.5);
  player.pose = 'sleep';
  d.sound('grind');
  rig.shake(1.6, 1);
  s.cameras.main.fadeOut(900, ...NIGHT);
  await d.run(0.95, (t) => throne.shift(way * t * 40), 'in');
  player.pose = null;
};

// --- Le choix, au fond de l'Abîme ---------------------------------------------------------

/** La Voix se tient devant lui. `note` : Eon a retrouvé la dernière note. */
export const choice = (s, note, choose) => async (d) => {
  const { player, rig, effects, arena } = s, voice = arena?.voice;
  const x = voice?.x ?? player.x + 60, y = voice?.y ?? player.y - 30;
  audio.music('trone', { fade: 3 });
  Object.assign(rig.cine, { x: (player.x + x) / 2, y: aboveTalk(player.y), mix: 0 });
  await Promise.all([d.to(rig.cine, { mix: 1 }, 2), stand(s, d, x + (player.x > x ? 58 : -58), player.x > x ? -1 : 1, 1.4)]);
  player.pose = 'gaze';
  effects.release(x, y, [0xffe2b0, 0xffffff, 0xffc45a], 24, 40);
  const pick = await d.talk({
    who: 'voix', speaker: 'La Voix',
    lines: [
      'Tu m’as fait mal. Ce n’est pas grave. Je crois que je t’ai fait mal aussi, et que j’ai commencé.',
      'Quand ils chantaient, je ne dormais pas. Je les écoutais. J’ai appris toutes leurs chansons, et un soir j’ai voulu leur en rendre une.',
      'Tu as eu si peur que tu as jeté ta voix dans le noir pour me faire taire. Elle est tombée dans mes mains. Elle est là.',
      'Je peux te la rendre. Ou tu peux remonter t’asseoir, et tout redeviendra calme. Tu es roi. C’est toi qui donnes l’heure.',
    ],
    choices: [note ? 'Chanter avec elle' : { text: 'Chanter avec elle', locked: 'Il te manque une note. Quelqu’un l’a avalée, sous le Lac des Âmes.' }, 'Se taire'],
  });
  choose(pick === 0 && note ? 'chanter' : 'taire');
};

/** Il chante. Le Silence se casse. */
export const sing = (s) => async (d) => {
  const { player, rig, effects, arena, lighting } = s, voice = arena?.voice, cam = s.cameras.main;
  const x = voice?.x ?? player.x + 60, y = voice?.y ?? player.y - 30;
  player.pose = 'reach';
  await d.say('Eon ouvre la bouche. Il a oublié comment on fait.', 3);
  d.sound('cristal');
  const dark = lighting.alpha;
  audio.music('fin', { fade: 2 });
  await d.run(3, (t) => {
    lighting.alpha = dark * (1 - 0.7 * t);
    s.eonLight.radius = 112 + 240 * t;
    if (Math.random() < 0.6) effects.release(x + (player.x - x) * Math.random(), y - Math.random() * 40, [0xffe2b0, 0xffffff, 0x7fe3d8], 2, 30);
  });
  await d.say('La première note est fausse. Elle éclate de rire. C’est la première fois.', 3.6);
  player.pose = 'gaze';
  const choir = new Choir(s, s.terrain.grid, player.x, player.y);
  s.fading = choir;
  const from = rig.cine.y, rise = d.run(5, (t) => { choir.show(t); rig.cine.y = from + (player.y - 96 - from) * t; });
  await d.say('Dans la mine, trois coups. Dans la forêt, une chaise qu’on tire. Au fond du lac, un petit garçon qui récite, et qui n’oublie personne.', 6);
  await rise;
  d.sound('gong');
  await d.say('Très haut, une cloche répond. Cette fois, il y a une autre cloche.', 4);
  if (!d.skipping) { cam.fadeOut(3200, 255, 240, 214); await d.wait(3.3); }
  await d.say('Le royaume ne s’est pas relevé. Mais il s’est réveillé.', 3.6);
  await d.say('Et quand Eon rentre enfin, quelqu’un lui demande son prénom. Il le dit.', 4.4);
  choir.destroy();
  player.pose = null;
};

/** Il se tait. L'heure recommence. */
export const hush = (s) => async (d) => {
  const { player, rig, effects, arena, lighting } = s, voice = arena?.voice, cam = s.cameras.main;
  player.pose = 'kneel';
  await d.say('Eon pose un doigt sur ses lèvres.', 2.8);
  await d.say('« Ah », dit-elle. Et elle comprend, parce qu’elle a toujours tout compris.', 3.8);
  const dark = lighting.alpha;
  audio.music(null, { fade: 4 });
  if (voice) effects.release(voice.x, voice.y, [0xaef5e6, 0xffffff], 40, 40);
  await d.run(3, (t) => { lighting.alpha = dark + (0.92 - dark) * t; if (voice) voice.setAlpha(1 - t); s.eonLight.radius = 112 - 50 * t; });
  player.pose = 'gaze';
  await d.to(rig.cine, { x: player.x, y: player.y - 30 }, 2);
  await d.say('Tout en haut, un trône remonte. La poussière retrouve la forme de quelqu’un.', 4);
  if (!d.skipping) { cam.fadeOut(2600, ...NIGHT); await d.wait(2.7); }
  await d.say('Le royaume est sauvé. Il n’y a personne pour le dire.', 3.8);
  d.sound('whisper');
  await d.say('« Eon… »', 2.4);
  await d.say('Il ne se réveille pas. Pas encore.', 3);
  player.pose = null;
};
