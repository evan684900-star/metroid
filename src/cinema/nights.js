// S'endormir, enchaîner, se réveiller : ce qui relie les combats d'une nuit.
import { NIGHTS } from '../data/nights.js';

const DUSK = [10, 8, 34];
const LULLS = ['Au suivant.', 'Il n’a pas fini de tomber que l’autre se lève.', 'Respire. Voilà. C’était ça, la pause.', 'Quelqu’un tourne la page trop vite.', 'Encore un. La nuit est grande.', 'Tu reconnais ses pas.'];
const MORNINGS = ['Le jour. Enfin, une lanterne. Mais ça y ressemble.', 'Tu ouvres les yeux. Ils sont tous partis. Aucun ne t’en veut.'];
const STARTS = ['Tu te réveilles d’un coup, la main sur la garde. Ce n’était qu’un rêve.', 'Le rêve s’arrête là. Il recommencera, si tu veux.'];
const any = (list) => list[Math.floor(Math.random() * list.length)];

/** `name` : celui qui vient. La première fois, Eon s'endort ; ensuite, on n'a plus le temps. */
export const nightfall = (s, { kind, at, list }, name) => async (d) => {
  const { player, effects, rig } = s;
  player.script = {};
  player.pose = at ? 'gaze' : 'kneel';
  effects.spell('rosace', player.x, player.y - 20, 'lune', { scale: 2.2, back: true, alpha: 0.6 });
  d.sound(at ? 'glas' : 'suspens');
  if (!at) { Object.assign(rig.cine, { x: player.x, y: player.y - 30, mix: 1 }); await d.say(`${NIGHTS[kind].name}. Ils sont ${list.length} à t’attendre. ${name} ouvre la marche.`, 3.2); }
  else await d.say(`${any(LULLS)} ${name}, ${at + 1} sur ${list.length}.`, 1.9);
  s.cameras.main.fadeOut(450, ...DUSK);
  await d.wait(0.5);
};

export const dawn = (s, won) => async (d) => {
  const { player } = s;
  if (won) { player.script = {}; player.pose = 'gaze'; d.sound('choir'); s.effects.spell('aurore', player.x, player.y - 30, 'or', { scale: 2, back: true }); }
  await d.say(any(won ? MORNINGS : STARTS), 2.8);
  s.cameras.main.fadeOut(600, ...(won ? [240, 226, 190] : DUSK));
  await d.wait(0.65);
};
