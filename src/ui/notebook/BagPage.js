import { Folio, section } from './Folio.js';
import { save } from '../../core/save.js';
import { PLAYER as P } from '../../data/player.js';
import { SHARDS, SHARD_ORDER, OBJECTS, CHARMS, beaten, has } from '../../data/story.js';
import { ROOMS } from '../../data/rooms/index.js';
import { RELICS, total } from '../../data/quests.js';
import { known, late } from '../../data/acts.js';
import { VOICES, VOICE_COUNT } from '../../data/treize/voices.js';
import { h, icon, badge, formatTime, plural } from '../dom.js';

/** L'inventaire : tout ce qu'Eon a ramassé, case par case. Une case vide est une promesse. */
export class BagPage extends Folio {
  refresh() {
    this.entries.clear();
    const { data } = save, { vessels } = data;
    const slot = (mine, entry) => (mine
      ? this.choice(entry, [(entry.emblem ? badge : icon)(entry.picture), entry.amount !== undefined ? h('small', {}, String(entry.amount)) : null], { 'aria-label': entry.title })
      : h('button', { type: 'button', disabled: true, 'aria-label': 'Case vide' }));
    const row = (slots) => h('div', { class: 'slots' }, ...slots);
    const objects = known(RELICS).filter((r) => r.object), voices = Object.keys(VOICES).filter(has).length;
    this.fill([
      section('Le cadran', [SHARD_ORDER.filter(beaten).length, SHARD_ORDER.length]),
      row(SHARD_ORDER.map((id) => slot(beaten(id), { title: SHARDS[id].name, picture: `cadran-${id}`, lines: [SHARDS[id].text] }))),
      section('Objets', [objects.filter((r) => has(r.id)).length, objects.length]),
      row(objects.map((r) => slot(has(r.id), { title: OBJECTS[r.object].name, picture: `objet-${r.object}`, lines: [OBJECTS[r.object].text], where: r.room.title }))),
      section('Bourse, éclats et relique'),
      row([
        slot(true, { title: 'Grelots', emblem: true, picture: 'grelot', amount: data.grelots, lines: ['La monnaie du royaume. On l’avait interdite, elle sonnait.', 'Les créatures en ont plein les poches. Si tu tombes, une partie reste sur place : reviens la chercher.'], where: data.bundle ? `${data.bundle.amount} t’attendent quelque part : ${ROOMS[data.bundle.room].title}` : null }),
        slot(vessels.vie > 0, { title: 'Éclats de vie', picture: 'eclat-vie', amount: vessels.vie, lines: [`Chacun ajoute ${P.healthStep} à ta vie maximale. Ton écharpe s’allonge d’autant.`], where: `${vessels.vie} sur ${total('vie')} dans le royaume` }),
        slot(vessels.echo > 0, { title: 'Éclats d’Echo', picture: 'eclat-echo', amount: vessels.echo, lines: [`Chacun ajoute ${P.echoStep} à ton Echo maximal. Tes pouvoirs portent plus longtemps.`], where: `${vessels.echo} sur ${total('echo')} dans le royaume` }),
        slot(has('derniere-note'), { title: CHARMS.note.name, picture: CHARMS.note.icon, lines: [CHARMS.note.text] }),
        late() ? slot(voices > 0, { title: 'Petites voix', picture: 'bocal', amount: voices, lines: ['Un bocal vide, encore tiède. Elles rentrent toutes seules à la Cathédrale, en se tenant par la main.', 'Le Maître de chœur sait les compter.'], where: `${voices} sur ${VOICE_COUNT}` }) : null,
      ]),
      h('p', { class: 'tally' }, `Vie ${P.health + P.healthStep * vessels.vie}, Echo ${P.echo + P.echoStep * vessels.echo}. ${plural(data.kills, 'créature')} vaincue${data.kills > 1 ? 's' : ''}, ${data.deaths ? plural(data.deaths, 'chute') : 'aucune chute'}, ${formatTime(data.playTime)}.`),
    ], null, 'Tes poches sont vides. Le royaume, lui, est plein de coffres.');
  }

  show(entry) {
    return [(entry.emblem ? badge : icon)(entry.picture), h('strong', {}, entry.title), ...entry.lines.map((l) => h('p', {}, l)), entry.where ? h('small', {}, entry.where) : null];
  }
}
