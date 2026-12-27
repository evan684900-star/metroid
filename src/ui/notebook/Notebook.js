import { audio } from '../../core/audio.js';
import { MapScreen } from '../MapScreen.js';
import { QuestPage } from './QuestPage.js';
import { BagPage } from './BagPage.js';
import { ArmsPage } from './ArmsPage.js';
import { PowersPage } from './PowersPage.js';
import { CharmsPage } from './CharmsPage.js';
import { WardrobePage } from './WardrobePage.js';
import { LorePage } from './LorePage.js';
import { BestiaryPage } from './BestiaryPage.js';
import { FeatsPage } from './FeatsPage.js';
import { h, badge } from '../dom.js';

const PAGES = [['map', 'Carte', 'carte'], ['quests', 'Quêtes', 'quetes'], ['bag', 'Inventaire', 'sac'], ['arms', 'Armes', 'epee'], ['powers', 'Pouvoirs', 'onde'], ['charms', 'Talismans', 'fil'], ['wardrobe', 'Garde-robe', 'habit'], ['lore', 'Mémoire', 'memoire'], ['bestiary', 'Bestiaire', 'bestiaire'], ['feats', 'Exploits', 'laurier']];
export const NOTEBOOK = PAGES.map(([name]) => name);

/** Le carnet d'Eon : dix pages, des onglets en haut, et on tourne avec les gâchettes ou les touches voisines. */
export class Notebook {
  constructor(screens, bar, open, where, voyage, night) {
    this.screens = screens;
    this.bar = bar;
    this.where = where;
    this.last = 'quests';
    this.map = new MapScreen(screens.get('map'), voyage);
    this.pages = { quests: new QuestPage(screens.get('quests')), bag: new BagPage(screens.get('bag')), arms: new ArmsPage(screens.get('arms')), powers: new PowersPage(screens.get('powers')),
      charms: new CharmsPage(screens.get('charms'), () => where().dueling), wardrobe: new WardrobePage(screens.get('wardrobe')), lore: new LorePage(screens.get('lore')), bestiary: new BestiaryPage(screens.get('bestiary')), feats: new FeatsPage(screens.get('feats'), night) };
    this.tabs = new Map(PAGES.map(([name, label, sign]) => [name, h('button', { type: 'button', 'data-tab': name, onclick: () => { if (this.name !== name) { audio.play('page'); open(name); } } }, badge(sign), h('span', {}, label))]));
    bar.querySelector('div').append(...this.tabs.values());
    this.flip = (step) => { const i = NOTEBOOK.indexOf(this.name); audio.play('page'); open(NOTEBOOK[(i + step + NOTEBOOK.length) % NOTEBOOK.length]); };
    for (const b of bar.querySelectorAll('[data-flip]')) b.addEventListener('click', () => this.flip(Number(b.dataset.flip)));
  }

  /** Montre la page `name`, ou range le carnet. */
  turn(name) {
    const mine = NOTEBOOK.includes(name);
    if (this.name && this.name !== name) this.pages[this.name]?.leave();
    this.name = mine ? name : null;
    this.bar.hidden = !mine;
    if (name === 'map') this.map.show(this.where()); else this.map.hide();
    if (!mine) return;
    if (name !== 'map') this.last = name;
    for (const [key, tab] of this.tabs) { tab.setAttribute('aria-selected', String(key === name)); if (key === name) tab.scrollIntoView({ block: 'nearest', inline: 'center' }); }
    this.pages[name]?.refresh();
  }

  /** Ligne à choisir en arrivant. */
  get first() { return this.name === 'map' ? this.map.first : this.pages[this.name]?.first ?? null; }
}
