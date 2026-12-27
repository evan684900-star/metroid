// Le journal de quêtes. Une quête lit la sauvegarde et répond : qui la donne, où elle
// en est, ce qu'il reste. Rien n'est stocké deux fois : `save.data.quests` retient
// seulement ce qui a déjà été annoncé au joueur.
import { save } from '../core/save.js';
import { ROOMS } from './rooms/index.js';
import { WEAPONS, FOUND } from './weapons.js';
import { TALISMANS, TALISMAN_ORDER } from './talismans.js';
import { WARDROBE, SLOTS, FINERY } from './wardrobe.js';
import { DOCKS } from './dialogues.js';
import { QUEST, HOUR, ABOVE, WHOLE, LAMPS, LAMP_IDS, TOKEN_IDS, SHARDS, SHARD_ORDER, TRAILS, OBJECTS, KEEPERS, KEEPER_ORDER, has, can, beaten } from './story.js';
import { late, known, listed, isLate, letters, rank, reached } from './acts.js';
import { VOICES } from './treize/voices.js';
import { MAIL, MAIL_ORDER } from './treize/mail.js';
import { ENCORES } from './treize/encores.js';
import { Mix } from '../systems/Mix.js';
import { PLACES } from './mix/places.js';
import { CHAMPIONS, CHAMPION_IDS, fallen, met } from './champions.js';

export const RELICS = Object.values(ROOMS).flatMap((r) => [...(r.relics ?? []), ...(r.envers?.relics ?? [])].map((x) => ({ ...x, room: r, late: x.late ?? (isLate(r) || x.type === 'bocal' || (x.type === 'lampe' && 4)) })))
  .concat({ id: 'o-couvert', type: 'don', object: 'couvert', room: ROOMS.corons, late: 3 });
export const VERSES = Object.values(ROOMS).flatMap((r) => (r.inscriptions ?? []).map((x) => ({ ...x, room: r, late: x.late ?? isLate(r) })));
/** Éclats que le royaume cache, cadeaux compris : le Scribe ; puis le Facteur, le Souffleur et le Maître de chœur. */
const GIFTS = { vie: 1, echo: 0 }, LATE_GIFTS = { vie: 3, echo: 1 };
export const total = (gain, data = save.data) => known(RELICS, data).filter((r) => r.gain === gain).length + (late(data) ? LATE_GIFTS : GIFTS)[gain];

const told = (id) => save.data.talks.includes(id);
const visited = () => Object.values(ROOMS).filter((r) => save.data.explored[r.id]?.length);
const tally = (list, done) => [list.filter(done).length, list.length];

const WHERE = {
  epee: 'Une épée attendait dans la pierre, au Seuil.',
  spectrale: 'On parle d’une lame trop légère, enterrée sous le Reliquaire, plus bas que la crypte.',
  lance: 'Un mineur jurait avoir vu une lance briller derrière les étais.',
  faux: 'Une faux dort là où il faut se souvenir d’un sol pour marcher dessus.',
  encensoir: 'À la Cathédrale, un encensoir se balance encore. Personne ne le pousse.',
  rivelaine: 'Dans les Mines, une galerie s’est refermée sur un mineur et sur son outil. La dalle est fendue, mais il faudrait tomber dessus de très haut.',
  arc: 'Dans la Forêt, une harpe a perdu son musicien. Les lucioles, tout en haut, savent où.',
  cadran: 'Le Grand Rouage a perdu une roue. Elle tournait trop vite pour qu’on la rattrape.',
  archet: 'Un violoniste du Théâtre a laissé son archet. Il s’en était déjà servi contre quelqu’un.',
};
const MEETINGS = [
  ['enfant-1', 'Au Seuil, il soufflait sur tes paupières.'], ['enfant-2', 'Au clocher du Reliquaire, il comptait ses doigts.'], ['enfant-3', 'Dans la Forêt, il répétait ton nom avec les arbres.'],
  ['enfant-4', 'Au fond des Mines, il jouait à frapper trois coups.'], ['enfant-5', 'Dans la Cathédrale, il chantait tout doucement.'], ['enfant-6', 'Au bord du Cœur, il t’attendait.'],
];
const DOUBTS = [
  ['enfant-t1', 'Dans les Hauts Vents, il a essayé des draps à sa taille.'], ['enfant-t2', 'Au Grand Rouage, quelqu’un lui a dit : « Elle comptait pareil. »'], ['enfant-t3', 'Dans la Ville sans Fenêtres, il a vu un œil derrière une brique.'],
  ['enfant-t4', 'Au Théâtre, on lui a donné un rôle qu’il savait déjà.'], ['enfant-t5', 'Devant la chambre, il n’a pas voulu entrer.'], ['enfant-t6', 'Il t’a dit où elle était partie. Vers le haut.'],
];
const objects = (when) => RELICS.filter((r) => r.object && r.type === 'coffre' && rank(r.late) === rank(when));
/** Où en sont les lectures du Scribe, pour une série d'objets. */
const readings = (list) => list.map((r) => ({ text: !has(r.id) ? 'Un objet attend encore dans un coffre.' : told(`lu-${r.object}`) ? `${OBJECTS[r.object].name}, lu par le Scribe.` : `${OBJECTS[r.object].name}, à montrer au Scribe.`, done: told(`lu-${r.object}`) }));

/** Les étapes d'une quête principale, jusqu'à celle du moment. */
const trail = (list) => { const now = list.findIndex((q) => !q.done()); return list.slice(0, now + 1).map((q, i) => ({ text: q.text, done: i < now || !!q.last, count: i === now ? q.count?.() : undefined })); };

/** `steps` : { text, done, count? }. `loud` : chaque étape franchie s'annonce, pas seulement le début et la fin. */
const QUESTS = [
  {
    id: 'silence', title: 'Le Grand Silence', main: true, loud: true, hook: 'Quelqu’un t’a appelé par ton nom. Personne d’autre ici n’en a un.',
    when: () => true,
    steps: () => trail(QUEST),
    over: () => beaten('coeur'),
  },
  {
    id: 'treize', title: 'La treizième heure', main: true, loud: true, hook: 'Douze coups, et puis un autre, tout petit. Le roi a caché une heure entière. On ne cache pas une heure vide.',
    when: () => late(),
    steps: () => trail(HOUR),
    over: () => !!save.data.flags.fosse,
  },
  {
    id: 'la-haut', title: 'Là-haut', main: true, loud: true, hook: 'Derrière le dessin, un puits. En haut du puits, du gris. Après le gris, quelqu’un qui sonne une cloche depuis cent ans.',
    when: () => reached(3),
    steps: () => trail(ABOVE),
    over: () => !!save.data.flags.mure,
  },
  {
    id: 'entiere', title: 'La chanson entière', main: true, loud: true, hook: 'Chaque soir, Aube sonne trois coups. Chaque soir, trois coups répondent, en dessous. Ce n’était pas toi.',
    when: () => reached(4),
    steps: () => trail(WHOLE),
    over: () => !!save.data.flags.quatorze,
  },
  {
    id: 'melange', title: 'Le Grand Mélange', get hook() { return `Tout a changé de place. Pour qu’un ami joue exactement la même partie, donne-lui ta graine : « ${save.data.mix.seed} ».`; },
    when: () => !!save.data.mix,
    steps: () => visited().map((r) => { const count = tally(PLACES.filter((p) => (p.room.past ?? p.room.id) === r.id), (p) => Mix.emptied(p.id)); return { text: `Cachettes vidées, ${r.title}`, count, done: count[0] === count[1] }; }).filter((s) => s.count[1]),
    count: () => tally(PLACES, (p) => Mix.emptied(p.id)),
  },
  {
    id: 'lampes', title: 'Tant qu’il en manque une', loud: true, hook: 'Treize personnes ont marché dans le noir en se tenant par la manche. Chacune a laissé sa lampe quelque part dans le royaume. Il faut les anciens pouvoirs, et les nouveaux.',
    when: () => reached(4),
    steps: () => RELICS.filter((r) => r.type === 'lampe').sort((a, b) => LAMP_IDS.indexOf(a.id) - LAMP_IDS.indexOf(b.id)).map((r) => ({ text: has(r.id) ? `${LAMPS[r.id].title}. ${r.room.title}.` : `Une lampe brûle quelque part, ${r.room.where ?? r.room.title}.`, done: has(r.id) })),
    count: () => tally(LAMP_IDS, has),
  },
  {
    id: 'jetons', title: 'Douze jetons', loud: true, hook: 'Chaque matin on laissait son jeton au râtelier, chaque soir on le reprenait. Il en reste douze dehors.',
    when: () => TOKEN_IDS.some(has),
    steps: () => [{ text: 'Des jetons de cuivre, perdus Là-haut.', count: tally(TOKEN_IDS, has), done: TOKEN_IDS.every(has) }, { text: 'Les raccrocher au râtelier, tout au fond de la Fosse 13.', done: told('jetons-rendus') }],
    count: () => tally(TOKEN_IDS, has),
    over: () => told('jetons-rendus'),
  },
  {
    id: 'soupe', title: 'Avant que ça refroidisse', loud: true, hook: 'Le Galibot a quatorze ans, un seul soulier, et il a promis de rentrer pour la soupe.',
    when: () => told('galibot-3') || told('mere-1'),
    steps: () => [
      { text: 'Parler au Galibot, au fond de la Fosse 13, une fois la grille ouverte.', done: told('galibot-3') },
      { text: 'Trouver la troisième porte, dans la rue du haut.', done: told('mere-1') },
      { text: 'Retrouver le soulier. Il l’a perdu en courant, le matin même.', done: has('o-godillot') },
      { text: 'Le rapporter à la bonne personne.', done: has('o-couvert') },
      { text: 'Rendre sa cuillère au Galibot. Il t’a suivi jusqu’au bout de la rue, il n’ose pas avancer.', done: told('galibot-4') },
    ],
    over: () => told('galibot-4'),
  },
  {
    id: 'lettres', title: 'Quatre lettres', loud: true, hook: 'Quatre personnes ont élevé quelqu’un, puis reçu l’ordre d’oublier. Chacune a gardé un petit bout de désobéissance.',
    when: () => late(),
    steps: () => KEEPER_ORDER.map((id) => { const k = KEEPERS[id], done = has(k.letter); return { text: done ? k.found : k.trail, done }; }),
    count: () => [letters().length, 4],
  },
  {
    id: 'cadran', title: 'Le cadran brisé', loud: true, hook: 'Ton auréole a une encoche. Quatre personnes en gardent chacune un morceau.',
    when: () => can('dash') || SHARD_ORDER.some(beaten),
    steps: () => SHARD_ORDER.map((id) => ({ text: beaten(id) ? `${SHARDS[id].name}, retrouvé.` : TRAILS[id], done: beaten(id) })),
  },
  {
    id: 'scribe', title: 'Six objets, six histoires', loud: true, hook: 'Le Scribe donnerait cher pour des objets qui ont quelque chose à dire. Il les lit comme des lettres.',
    when: () => told('scribe-1') || objects(false).some((r) => has(r.id)),
    steps: () => [...readings(objects(false)), { text: told('scribe-don') ? 'Son marque-page brillait. Il te l’a donné.' : 'Revenir le voir quand il aura tout lu.', done: told('scribe-don') }],
    count: () => tally(objects(false), (r) => told(`lu-${r.object}`)),
    over: () => told('scribe-don'),
  },
  {
    id: 'enfant', title: 'L’enfant sans prénom', loud: true, hook: 'Il apparaît, il pose une question, il n’est plus là. Il a l’air de te connaître.',
    when: () => MEETINGS.some(([id]) => told(id)),
    steps: () => [...MEETINGS.filter(([id]) => told(id)).map(([, text]) => ({ text, done: true })), ...(MEETINGS.every(([id]) => told(id)) ? [] : [{ text: 'Il est ailleurs. Il est toujours ailleurs.', done: false }])],
    count: () => tally(MEETINGS, ([id]) => told(id)),
  },
  {
    id: 'voix', title: 'Les petites voix', loud: true, hook: 'Le soir du Silence, on a mis chaque petit choriste dans un bocal, pour son bien. Puis on a oublié où.',
    when: () => late() && (told('chef-1') || Object.keys(VOICES).some(has)),
    steps: () => [
      ...visited().map((r) => [r, tally(Object.keys(VOICES).filter((id) => id.startsWith(`v-${r.id}-`)), has)]).filter(([, c]) => c[1]).map(([r, count]) => ({ text: r.title, count, done: count[0] === count[1] })),
      { text: told('chef-32') ? 'Ils ont chanté la berceuse. Vers le haut.' : 'Retourner écouter le Maître de chœur, à la Cathédrale.', done: told('chef-32') },
    ],
    count: () => tally(Object.keys(VOICES), has),
    over: () => told('chef-32'),
  },
  {
    id: 'courrier', title: 'Cent ans de retard', loud: true, hook: 'Le Facteur ne perd jamais une lettre. Il ne les donne pas toujours, mais il ne les perd jamais.',
    when: () => MAIL_ORDER.some((id) => told(`pli-${id}`)),
    steps: () => MAIL_ORDER.filter((id) => told(`pli-${id}`)).map((id) => { const done = id === 'eon' || told(`remis-${id}`); return { text: id === 'eon' ? 'À papa. C’était pour toi.' : `${MAIL[id].to}${done ? ', remise.' : ', à remettre en main propre.'}`, done }; }).concat(told('pli-eon') ? [] : [{ text: 'Il reste quelque chose, au fond du sac.', done: false }]),
    count: () => tally(MAIL_ORDER, (id) => (id === 'eon' ? told('pli-eon') : told(`remis-${id}`))),
  },
  {
    id: 'objets', title: 'À hauteur de genou', loud: true, hook: 'Quatre objets que personne n’a jetés, et que personne ne sait expliquer. Le Scribe s’est assis avant de demander à les voir.',
    when: () => objects(true).some((r) => has(r.id)),
    steps: () => [...readings(objects(true)), { text: told('scribe-don-2') ? 'Il a trouvé le trou dans ses livres.' : 'Revenir le voir quand il aura tout lu.', done: told('scribe-don-2') }],
    count: () => tally(objects(true), (r) => told(`lu-${r.object}`)),
    over: () => told('scribe-don-2'),
  },
  {
    id: 'doutes', title: 'Quelqu’un avant lui', loud: true, hook: 'L’Enfant a trouvé des affaires à sa taille. Elles ne sont pas à lui.',
    when: () => DOUBTS.some(([id]) => told(id)),
    steps: () => [...DOUBTS.filter(([id]) => told(id)).map(([, text]) => ({ text, done: true })), ...(DOUBTS.every(([id]) => told(id)) ? [] : [{ text: 'Il cherche, lui aussi. Il va plus vite que toi.', done: false }])],
    count: () => tally(DOUBTS, ([id]) => told(id)),
  },
  {
    id: 'memoire', title: 'De mémoire', hook: 'Le Souffleur connaît toutes les scènes, même celles que tu as gagnées. Il les joue plus fort que l’original.',
    when: () => told('souffleur-2'),
    steps: () => ENCORES.filter((e) => beaten(e.id)).map((e) => ({ text: e.title, done: save.data.encores.includes(e.id) })),
    count: () => [save.data.encores.length, ENCORES.length],
  },
  {
    id: 'champions', title: 'Ceux qui tiennent encore', loud: true, hook: 'Le royaume est tombé. Quelques-uns n’ont pas reçu la nouvelle, ou l’ont refusée.',
    when: () => CHAMPION_IDS.some((id) => save.data.flags[met(id)]),
    steps: () => CHAMPION_IDS.filter((id) => reached(CHAMPIONS[id].late) && (save.data.flags[met(id)] || save.data.explored[CHAMPIONS[id].room]?.length)).map((id) => { const c = CHAMPIONS[id], done = !!save.data.flags[fallen(id)]; return { text: done ? `${c.name}. ${c.farewell}` : c.trail, done }; }),
    count: () => tally(CHAMPION_IDS.filter((id) => reached(CHAMPIONS[id].late)), (id) => save.data.flags[fallen(id)]),
  },
  {
    id: 'passeur', title: 'Vous paierez au retour', hook: 'Toutes les eaux de Nétherion communiquent, dit le Passeur. Sa barque retourne à chaque quai où tu l’as croisé.',
    when: () => save.data.docks.length > 0,
    steps: () => Object.entries(DOCKS).map(([id, dock]) => (save.data.docks.includes(id) ? { text: `${dock.name}, un quai connu.`, done: true } : { text: 'Il parle d’un autre quai, sans dire où.', done: false })).sort((a, b) => b.done - a.done),
  },
  {
    id: 'lames', title: 'Les lames perdues', loud: true, hook: 'Des armes ont survécu au royaume. Aucune n’est restée au même endroit.',
    when: () => save.data.weapons.length > 0,
    steps: () => listed(FOUND, WEAPONS).map((id) => { const mine = save.data.weapons.includes(id); return { text: mine ? `${WEAPONS[id].name}, à toi.` : save.data.mix ? 'Une lame a changé de cachette.' : WHERE[id], done: mine }; }),
  },
  {
    id: 'doublure', title: 'Tout ce qui tient dans une doublure', hook: 'Des sorts minuscules, cousus à l’envers du manteau. Dame Mitaine en vend, le royaume en cache.',
    when: () => save.data.charms.length > 0,
    steps: () => [['Achetés chez Dame Mitaine', (t) => t.price], ['Trouvés dans un coffre', (t) => !t.price]].map(([text, test]) => { const count = tally(listed(TALISMAN_ORDER, TALISMANS).filter((id) => test(TALISMANS[id])), (id) => save.data.charms.includes(id)); return { text, count, done: count[0] === count[1] }; }),
    count: () => [save.data.charms.length, listed(TALISMAN_ORDER, TALISMANS).length],
  },
  {
    id: 'garderobe', title: 'Sur mesure', hook: 'Le royaume est désert, il fait noir, et tu tiens à être bien habillé. Dame Mitaine trouve ça très sain.',
    when: () => save.data.owned.length > 0,
    steps: () => SLOTS.map((slot) => { const { name, items, start } = WARDROBE[slot], count = tally(listed(Object.keys(items), items).filter((id) => id !== start), (id) => save.data.owned.includes(`${slot}:${id}`)); return { text: name, count, done: count[0] === count[1] }; }),
    count: () => [save.data.owned.length, FINERY.filter(([slot, id]) => reached(WARDROBE[slot].items[id].late)).length],
  },
  {
    id: 'lanternes', title: 'Rallumer le royaume', hook: 'Chaque flamme rallumée est un endroit où tu peux revenir.',
    when: () => save.data.lanterns.length > 0,
    steps: () => visited().map((r) => { const count = tally(r.lanterns, (l) => save.data.lanterns.includes(l.id)); return { text: r.title, count, done: count[0] === count[1] }; }),
    count: () => tally(Object.values(ROOMS).filter((r) => reached(isLate(r))).flatMap((r) => r.lanterns), (l) => save.data.lanterns.includes(l.id)),
  },
  {
    id: 'souvenirs', title: 'Ce qui n’a pas été oublié', hook: 'Des lueurs au ras du sol. Quand tu les touches, quelqu’un d’autre se souvient à ta place.',
    when: () => RELICS.some((r) => r.type === 'souvenir' && has(r.id)),
    steps: () => visited().map((r) => [r, tally((r.relics ?? []).filter((x) => x.type === 'souvenir'), (x) => has(x.id))]).filter(([, c]) => c[1]).map(([r, count]) => ({ text: r.title, count, done: count[0] === count[1] })),
    count: () => tally(known(RELICS).filter((r) => r.type === 'souvenir'), (r) => has(r.id)),
  },
  {
    id: 'eclats', title: 'Éclats de vie, éclats d’Echo', hook: 'Le royaume a laissé tomber des morceaux de lui-même. Ils te vont bien.',
    when: () => save.data.vessels.vie + save.data.vessels.echo > 0,
    steps: () => [['vie', 'Ta vie maximale'], ['echo', 'Ton Echo maximal']].map(([k, text]) => ({ text, count: [save.data.vessels[k], total(k)], done: save.data.vessels[k] >= total(k) })),
    count: () => [save.data.vessels.vie + save.data.vessels.echo, total('vie') + total('echo')],
  },
];

/** Les quêtes connues d'Eon, avec leur avancement : { id, title, main, hook, steps, count, finished, step }. */
export function journal() {
  return QUESTS.filter((q) => q.when()).map((q) => {
    const steps = q.steps(), made = steps.filter((s) => s.done).length, count = q.count?.() ?? (q.main ? null : [made, steps.length]);
    return { id: q.id, title: q.title, main: !!q.main, loud: !!q.loud, hook: q.hook, steps, made, count, finished: q.over ? q.over() : count[0] >= count[1], next: steps.find((s) => !s.done) ?? steps.at(-1) };
  });
}
