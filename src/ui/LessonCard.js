import { bus } from '../core/bus.js';
import { cap } from './caps.js';
import { h } from './dom.js';

/** La leçon en cours : son nom, les touches, et un point par geste réussi. */
export class LessonCard {
  constructor(root) {
    this.box = root.querySelector('.lesson');
    bus.on('lesson', (lesson) => {
      this.box.classList.toggle('show', !!lesson);
      if (!lesson) return;
      const { title, say, goal, done, step, total, praise } = lesson;
      this.box.classList.toggle('won', !!praise);
      this.box.replaceChildren(
        h('small', {}, `Leçon ${step} sur ${total}`), h('strong', {}, title),
        h('p', {}, ...(praise ? [praise] : say.map((part) => (part.key ? cap(part.key) : part)))),
        h('div', { 'aria-hidden': 'true' }, ...Array.from({ length: goal }, (_, i) => h('i', { class: i < done ? 'on' : '' }))),
      );
    });
  }
}
