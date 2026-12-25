// Le journal de quêtes. Une quête lit la sauvegarde et répond : qui la donne, où elle
// en est, ce qu'il reste. Rien n'est stocké deux fois : `save.data.quests` retient
// seulement ce qui a déjà été annoncé au joueur.
import { save } from '../core/save.js';
import { ROOMS } from './rooms/index.js';
import { WEAPONS, FOUND } from './weapons.js';
import { TALISMANS, TALISMAN_ORDER } from './talismans.js';
import { WARDROBE, SLOTS, FINERY } from './wardrobe.js';
import { DOCKS } from './dialogues.js';
import { QUEST, SHARDS, SHARD_ORDER, TRAILS, OBJECTS, has, can, beaten } from './story.js';

export const RELICS = Object.values(ROOMS).flatMap((r) => (r.relics ?? []).map((x) => ({ ...x, room: r })));
export const VERSES = Object.values(ROOMS).flatMap((r) => (r.inscriptions ?? []).map((x) => ({ ...x, room: r })));
export const TOTAL = { vie: RELICS.filter((r) => r.gain === 'vie').length + 1, echo: RELICS.filter((r) => r.gain === 'echo').length };      // + 1 : le cadeau du Scribe

const told = (id) => save.data.talks.includes(id);
const visited = () => Object.values(ROOMS).filter((r) => save.data.explored[r.id]?.length);
const tally = (list, done) => [list.filter(done).length, list.length];

const WHERE = {
  epee: 'Une épée attendait dans la pierre, au Seuil.',
  spectrale: 'On parle d’une lame trop légère, enterrée sous le Reliquaire, plus bas que la crypte.',
  lance: 'Un mineur jurait avoir vu une lance briller derrière les étais.',
  faux: 'La dernière dort là où il faut se souvenir d’un sol pour marcher dessus.',
};
const MEETINGS = [
  ['enfant-1', 'Au Seuil, il soufflait sur tes paupières.'], ['enfant-2', 'Au clocher du Reliquaire, il comptait ses doigts.'], ['enfant-3', 'Dans la Forêt, il répétait ton nom avec les arbres.'],
  ['enfant-4', 'Au fond des Mines, il jouait à frapper trois coups.'], ['enfant-5', 'Dans la Cathédrale, il chantait tout doucement.'], ['enfant-6', 'Au bord du Cœur, il t’attendait.'],
];

/** `steps` : { text, done, count? }. `loud` : chaque étape franchie s'annonce, pas seulement le début et la fin. */
const QUESTS = [
  {
    id: 'silence', title: 'Le Grand Silence', main: true, loud: true, hook: 'Quelqu’un t’a appelé par ton nom. Personne d’autre ici n’en a un.',
    when: () => true,
    steps() {
      const now = QUEST.findIndex((q) => !q.done());
      return QUEST.slice(0, now + 1).map((q, i) => ({ text: q.text, done: i < now || i === QUEST.length - 1, count: i === now ? q.count?.() : undefined }));
    },
    over: () => beaten('coeur'),
  },
  {
    id: 'cadran', title: 'Le cadran brisé', loud: true, hook: 'Ton auréole a une encoche. Quatre personnes en gardent chacune un morceau.',
    when: () => can('dash') || SHARD_ORDER.some(beaten),
    steps: () => SHARD_ORDER.map((id) => ({ text: beaten(id) ? `${SHARDS[id].name}, retrouvé.` : TRAILS[id], done: beaten(id) })),
  },
  {
    id: 'scribe', title: 'Six objets, six histoires', loud: true, hook: 'Le Scribe donnerait cher pour des objets qui ont quelque chose à dire. Il les lit comme des lettres.',
    when: () => told('scribe-1') || RELICS.some((r) => r.object && has(r.id)),
    steps: () => [
      ...RELICS.filter((r) => r.object).map((r) => ({ text: !has(r.id) ? 'Un objet attend encore dans un coffre.' : told(`lu-${r.object}`) ? `${OBJECTS[r.object].name}, lu par le Scribe.` : `${OBJECTS[r.object].name}, à montrer au Scribe.`, done: told(`lu-${r.object}`) })).sort((a, b) => b.done - a.done),
      { text: told('scribe-don') ? 'Son marque-page brillait. Il te l’a donné.' : 'Revenir le voir quand il aura tout lu.', done: told('scribe-don') },
    ],
    count: () => tally(RELICS.filter((r) => r.object), (r) => told(`lu-${r.object}`)),
    over: () => told('scribe-don'),
  },
  {
    id: 'enfant', title: 'L’enfant sans prénom', loud: true, hook: 'Il apparaît, il pose une question, il n’est plus là. Il a l’air de te connaître.',
    when: () => MEETINGS.some(([id]) => told(id)),
    steps: () => [...MEETINGS.filter(([id]) => told(id)).map(([, text]) => ({ text, done: true })), ...(MEETINGS.every(([id]) => told(id)) ? [] : [{ text: 'Il est ailleurs. Il est toujours ailleurs.', done: false }])],
    count: () => tally(MEETINGS, ([id]) => told(id)),
  },
  {
    id: 'passeur', title: 'Vous paierez au retour', hook: 'Toutes les eaux de Nétherion communiquent, dit le Passeur. Sa barque retourne à chaque quai où tu l’as croisé.',
    when: () => save.data.docks.length > 0,
    steps: () => Object.entries(DOCKS).map(([id, dock]) => (save.data.docks.includes(id) ? { text: `${dock.name}, un quai connu.`, done: true } : { text: 'Il parle d’un autre quai, sans dire où.', done: false })).sort((a, b) => b.done - a.done),
  },
  {
    id: 'lames', title: 'Les lames perdues', loud: true, hook: 'Quatre armes ont survécu au royaume. Aucune n’est restée au même endroit.',
    when: () => save.data.weapons.length > 0,
    steps: () => FOUND.map((id) => { const mine = save.data.weapons.includes(id); return { text: mine ? `${WEAPONS[id].name}, à toi.` : WHERE[id], done: mine }; }),
  },
  {
    id: 'doublure', title: 'Tout ce qui tient dans une doublure', hook: 'Des sorts minuscules, cousus à l’envers du manteau. Dame Mitaine en vend, le royaume en cache.',
    when: () => save.data.charms.length > 0,
    steps: () => [['Achetés chez Dame Mitaine', (t) => t.price], ['Trouvés dans un coffre', (t) => !t.price]].map(([text, test]) => { const count = tally(TALISMAN_ORDER.filter((id) => test(TALISMANS[id])), (id) => save.data.charms.includes(id)); return { text, count, done: count[0] === count[1] }; }),
    count: () => [save.data.charms.length, TALISMAN_ORDER.length],
  },
  {
    id: 'garderobe', title: 'Sur mesure', hook: 'Le royaume est désert, il fait noir, et tu tiens à être bien habillé. Dame Mitaine trouve ça très sain.',
    when: () => save.data.owned.length > 0,
    steps: () => SLOTS.map((slot) => { const { name, items, start } = WARDROBE[slot], count = tally(Object.keys(items).filter((id) => id !== start), (id) => save.data.owned.includes(`${slot}:${id}`)); return { text: name, count, done: count[0] === count[1] }; }),
    count: () => [save.data.owned.length, FINERY.length],
  },
  {
    id: 'lanternes', title: 'Rallumer le royaume', hook: 'Chaque flamme rallumée est un endroit où tu peux revenir.',
    when: () => save.data.lanterns.length > 0,
    steps: () => visited().map((r) => { const count = tally(r.lanterns, (l) => save.data.lanterns.includes(l.id)); return { text: r.title, count, done: count[0] === count[1] }; }),
    count: () => tally(Object.values(ROOMS).flatMap((r) => r.lanterns), (l) => save.data.lanterns.includes(l.id)),
  },
  {
    id: 'souvenirs', title: 'Ce qui n’a pas été oublié', hook: 'Des lueurs au ras du sol. Quand tu les touches, quelqu’un d’autre se souvient à ta place.',
    when: () => RELICS.some((r) => r.type === 'souvenir' && has(r.id)),
    steps: () => visited().map((r) => [r, tally((r.relics ?? []).filter((x) => x.type === 'souvenir'), (x) => has(x.id))]).filter(([, c]) => c[1]).map(([r, count]) => ({ text: r.title, count, done: count[0] === count[1] })),
    count: () => tally(RELICS.filter((r) => r.type === 'souvenir'), (r) => has(r.id)),
  },
  {
    id: 'eclats', title: 'Éclats de vie, éclats d’Echo', hook: 'Le royaume a laissé tomber des morceaux de lui-même. Ils te vont bien.',
    when: () => save.data.vessels.vie + save.data.vessels.echo > 0,
    steps: () => [['vie', 'Ta vie maximale'], ['echo', 'Ton Echo maximal']].map(([k, text]) => ({ text, count: [save.data.vessels[k], TOTAL[k]], done: save.data.vessels[k] >= TOTAL[k] })),
    count: () => [save.data.vessels.vie + save.data.vessels.echo, TOTAL.vie + TOTAL.echo],
  },
];

/** Les quêtes connues d'Eon, avec leur avancement : { id, title, main, hook, steps, count, finished, step }. */
export function journal() {
  return QUESTS.filter((q) => q.when()).map((q) => {
    const steps = q.steps(), made = steps.filter((s) => s.done).length, count = q.count?.() ?? (q.main ? null : [made, steps.length]);
    return { id: q.id, title: q.title, main: !!q.main, loud: !!q.loud, hook: q.hook, steps, made, count, finished: q.over ? q.over() : count[0] >= count[1], next: steps.find((s) => !s.done) ?? steps.at(-1) };
  });
}
