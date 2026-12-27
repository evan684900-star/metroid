import { audio } from '../../core/audio.js';
import { MapScreen } from '../MapScreen.js';
import { QuestPage } from './QuestPage.js';
import { StoryPage } from './StoryPage.js';
import { BagPage } from './BagPage.js';
import { ArmsPage } from './ArmsPage.js';
import { PowersPage } from './PowersPage.js';
import { CharmsPage } from './CharmsPage.js';
import { WardrobePage } from './WardrobePage.js';
import { LorePage } from './LorePage.js';
import { BestiaryPage } from './BestiaryPage.js';
import { FeatsPage } from './FeatsPage.js';
import { save } from '../../core/save.js';
import { h, badge } from '../dom.js';

const PAGES = [['map', 'Carte', 'carte'], ['quests', 'Quêtes', 'quetes'], ['story', 'Histoire', 'recit'], ['bag', 'Inventaire', 'sac'], ['arms', 'Armes', 'epee'], ['powers', 'Pouvoirs', 'onde'], ['charms', 'Talismans', 'fil'], ['wardrobe', 'Garde-robe', 'habit'], ['lore', 'Mémoire', 'memoire'], ['bestiary', 'Bestiaire', 'bestiaire'], ['feats', 'Exploits', 'laurier']];
export const NOTEBOOK = PAGES.map(([name]) => name);
const AWAY = ['map', 'quests', 'story', 'lore', 'bestiary', 'feats'];         // au fond du Puits, ces pages-là n'ont rien à dire
const pages = () => NOTEBOOK.filter((name) => !save.data.pit || !AWAY.includes(name));

/** Le carnet d'Eon : onze pages, des onglets en haut, et on tourne avec les gâchettes ou les touches voisines. */
export class Notebook {
  constructor(screens, bar, open, where, voyage, night) {
    this.screens = screens;
    this.bar = bar;
    this.where = where;
    this.shown = 'quests';
    this.map = new MapScreen(screens.get('map'), voyage);
    this.pages = { quests: new QuestPage(screens.get('quests')), story: new StoryPage(screens.get('story')), bag: new BagPage(screens.get('bag')), arms: new ArmsPage(screens.get('arms')), powers: new PowersPage(screens.get('powers')),
      charms: new CharmsPage(screens.get('charms'), () => where().dueling), wardrobe: new WardrobePage(screens.get('wardrobe')), lore: new LorePage(screens.get('lore')), bestiary: new BestiaryPage(screens.get('bestiary')), feats: new FeatsPage(screens.get('feats'), night) };
    this.tabs = new Map(PAGES.map(([name, label, sign]) => [name, h('button', { type: 'button', 'data-tab': name, onclick: () => { if (this.name !== name) { audio.play('page'); open(name); } } }, badge(sign), h('span', {}, label))]));
    bar.querySelector('div').append(...this.tabs.values());
    this.flip = (step) => { const all = pages(), i = all.indexOf(this.name); audio.play('page'); open(all[(i + step + all.length) % all.length]); };
    for (const b of bar.querySelectorAll('[data-flip]')) b.addEventListener('click', () => this.flip(Number(b.dataset.flip)));
  }

  /** La dernière page lue, si elle existe ici. */
  get last() { const all = pages(); return all.includes(this.shown) ? this.shown : all.includes('quests') ? 'quests' : 'powers'; }

  /** Montre la page `name`, ou range le carnet. */
  turn(name) {
    const mine = NOTEBOOK.includes(name);
    if (this.name && this.name !== name) this.pages[this.name]?.leave();
    this.name = mine ? name : null;
    this.bar.hidden = !mine;
    if (name === 'map') this.map.show(this.where()); else this.map.hide();
    if (!mine) return;
    if (name !== 'map') this.shown = name;
    const all = pages();
    for (const [key, tab] of this.tabs) { tab.hidden = !all.includes(key); tab.setAttribute('aria-selected', String(key === name)); if (key === name) tab.scrollIntoView({ block: 'nearest', inline: 'center' }); }
    this.pages[name]?.refresh();
  }

  /** Ligne à choisir en arrivant. */
  get first() { return this.name === 'map' ? this.map.first : this.pages[this.name]?.first ?? null; }
}
