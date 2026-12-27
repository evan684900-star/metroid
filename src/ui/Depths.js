import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { culprit } from '../data/blame.js';
import { roomOf } from '../data/pit/rooms.js';
import { BOSSES } from '../data/bosses.js';
import { Pit } from '../systems/Pit.js';
import { h, badge, formatTime, plural } from './dom.js';
import { signs } from './Trials.js';

/** Tout ce qu'on porte, en petits signes : pouvoirs, armes, talismans, malédictions. */
const pack = ({ abilities, weapons, sewn, trials }) => h('div', { class: 'tokens pack' }, ...[...abilities, ...weapons, ...sewn].map((id) => badge(id)), ...signs(trials));

/** Le Puits sans fond, vu du menu : ce que c'est, jusqu'où on est allé, et la descente en cours. */
export class PitMenu {
  constructor(root) { this.root = root; this.record = root.querySelector('.record'); this.go = root.querySelector('[data-action=descend]'); this.anew = root.querySelector('[data-action=dive]'); this.kit = root.querySelector('.kit'); }

  refresh() {
    const { best, running } = Pit;
    this.record.textContent = best ? `Le plus bas où tu sois allé : étage ${best}.` : 'Personne n’en a jamais vu le fond. Toi non plus.';
    this.go.hidden = !running;
    this.go.textContent = running ? `Reprendre à l’étage ${running.pit.depth}` : '';
    this.anew.textContent = running ? 'Recommencer du bord' : 'Descendre';
    this.kit.replaceChildren(...(running ? [pack(running)] : []));
  }
}

/** Trois cartes. On en prend une. */
export class Boon {
  constructor(root) { this.root = root; this.cards = root.querySelector('.fates'); }

  show({ title, note, cards, woe }, pick) {
    this.root.querySelector('h2').textContent = title;
    this.root.querySelector('.note').textContent = note;
    this.root.classList.toggle('woe', !!woe);
    let chosen = false;
    const choose = (card, el) => {
      if (chosen) return;
      chosen = true;
      audio.play(woe ? 'glas' : 'cristal');
      this.cards.classList.add('done');
      el.classList.add('taken');
      setTimeout(() => pick(card), 380);
    };
    this.cards.classList.remove('done');
    this.cards.replaceChildren(...cards.map((c, i) => h('button', { type: 'button', class: `fate ${c.kind}`, 'data-card': c.id, style: `--i:${i}`, onclick: (e) => choose(c, e.currentTarget) },
      h('small', {}, c.label), badge(c.sign), h('strong', {}, c.name), h('span', {}, c.text))));
  }
}

/** Remonté sans remonter : jusqu'où, qui, et avec quoi. */
export class PitResult {
  constructor(root) { this.root = root; this.stone = root.querySelector('.stone'); }

  show(told) {
    const { depth, before, by, time, kills, room, guarded } = told, fresh = depth > before;
    this.stone.replaceChildren(
      badge('puits'), h('h2', {}, `Étage ${depth}`),
      h('p', { class: 'by' }, by === null ? 'Tu as lâché la corde' : culprit(by)),
      h('p', {}, `${guarded ? 'Devant un gardien' : roomOf(room).title}, après ${formatTime(time)} et ${kills ? plural(kills, 'créature') : 'pas une créature'}.`),
      pack(told),
    );
    this.root.querySelector('.record').textContent = !before ? 'Première descente. Le Puits a retenu ton nom.' : fresh ? `Nouveau record. L’ancien s’arrêtait à l’étage ${before}.` : `Ton record tient toujours : étage ${before}.`;
  }
}

/** Pendant le jeu : l'étage, ses vagues, et ce qu'il demande. */
export class Floor {
  constructor(root) {
    this.root = root;
    this.box = root.querySelector('.floor');
    bus.on('pit', (told) => this.#show(told));
    bus.on('entered', () => { if (!Pit.here) this.#hide(); });
  }

  #hide() { this.box.hidden = true; this.root.classList.remove('deep'); }

  #show({ depth, halt, waves, at, left, clean }) {
    this.box.hidden = false;
    this.root.classList.add('deep');
    this.box.replaceChildren(
      h('b', {}, halt ? `Halte, sous l’étage ${depth}` : `Étage ${depth}`),
      ...(waves ? [h('span', { class: 'waves' }, ...Array.from({ length: waves }, (_, i) => h('i', { class: i < at - 1 ? 'past' : i === at - 1 ? 'now' : '' })))] : []),
      ...(left !== null ? [h('small', { class: left < 10 ? 'late' : '' }, left ? `${left} s` : 'Trop tard')] : []),
      ...(clean !== null ? [h('small', { class: clean ? '' : 'late' }, clean ? 'Sans une égratignure' : 'Égratigné')] : []),
    );
  }
}

/** Ce que dit la pause, au fond : où l'on est, et ce qu'on a ramassé. */
export function standing(data) {
  const { pit } = data;
  return [
    h('strong', {}, pit.halt ? 'La Halte' : `Étage ${pit.depth}`),
    h('p', { class: 'goal' }, pit.halt ? 'Souffle. Achète. Descends.' : 'Tiens bon jusqu’à ce que le sol cède.'),
    pack(data),
    h('p', { class: 'note' }, `${plural(data.kills, 'créature')}, ${formatTime(data.playTime)}. Record : étage ${Pit.best || pit.depth}.`),
    h('p', { class: 'note' }, 'Tu peux fermer le jeu : la descente t’attend à cet étage.'),
  ];
}
