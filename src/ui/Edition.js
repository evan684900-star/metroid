import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { pc } from '../core/platform.js';
import { settings } from '../core/settings.js';
import { storage } from '../core/storage.js';
import { DOWNLOADS, RELEASES } from '../data/releases.js';
import { h } from './dom.js';

const PERKS = [
  ['Il s’installe et se tient à jour', 'Les nouveautés se téléchargent pendant que tu joues.'],
  ['Plus beau', 'De vraies lumières, avec leurs ombres, et une image nette jusqu’en 4K.'],
  ['Tes parties sont à l’abri', 'De vrais fichiers sur ton disque, copiés tous les jours.'],
  ['Sans navigateur ni connexion', 'Plein écran, photos avec F12, et la manette partout.'],
];
const SITE = 'https://netherion.vercel.app';

/** Sur quoi on lit cette page : 'windows', 'linux', 'mac', ou 'mobile'. */
export function machine() {
  const name = `${navigator.userAgentData?.platform ?? ''} ${navigator.platform ?? ''} ${navigator.userAgent}`;
  if (/android|iphone|ipad|ipod/i.test(name) || (/mac/i.test(name) && navigator.maxTouchPoints > 1)) return 'mobile';
  return /win/i.test(name) ? 'windows' : /mac/i.test(name) ? 'mac' : 'linux';
}

/** La page « Télécharger le jeu » du site. */
export class Download {
  constructor(root) {
    this.root = root;
    const on = machine(), get = (id, label, small) => h('a', { href: DOWNLOADS[id], target: '_blank', rel: 'noopener', 'data-get': id }, label, h('small', {}, small));
    const windows = get('windows', on === 'windows' ? 'Télécharger' : 'Pour Windows', 'Windows 10 ou 11, 64 bits'), linux = get('linux', on === 'linux' ? 'Télécharger' : 'Pour Linux', 'Un seul fichier, Steam Deck compris');
    root.querySelector('.perks').replaceChildren(...PERKS.map(([title, text]) => h('li', {}, h('strong', {}, title), h('span', {}, text))));
    root.querySelector('nav').prepend(...(on === 'mobile' ? [this.#share()] : on === 'linux' ? [linux, windows] : [windows, linux]));
    this.note = root.querySelector('.note');
    this.note.textContent = {
      windows: 'Windows affichera « Windows a protégé votre ordinateur », parce que le jeu n’est pas signé : « Informations complémentaires », puis « Exécuter quand même ».',
      linux: 'Rends le fichier exécutable, puis double-clique dessus.',
      mac: 'Il n’y a pas de version Mac pour l’instant. Ici, dans le navigateur, le jeu est complet.',
      mobile: 'Ça se télécharge depuis un ordinateur. Envoie-toi l’adresse, et retrouve ta partie là-bas avec « Emporter ».',
    }[on];
  }

  #share() {
    return h('button', { type: 'button', onclick: async () => {
      try {
        if (navigator.share) await navigator.share({ title: 'Nétherion', url: SITE });
        else { await navigator.clipboard.writeText(SITE); this.note.textContent = 'Adresse copiée.'; }
      } catch (e) { if (e.name !== 'AbortError') this.note.textContent = `L’adresse : ${SITE}`; }
    } }, 'Envoyer l’adresse à mon PC', h('small', {}, SITE.replace('https://', '')));
  }
}

const about = (s) => ({
  repos: 'Le jeu cherchera une mise à jour dans un instant.',
  absente: 'Cette copie du jeu ne se met pas à jour toute seule.',
  cherche: 'Recherche d’une mise à jour…',
  trouvee: `La version ${s.next} est sortie.`,
  arrive: `La version ${s.next} arrive : ${s.done} %.`,
  prete: `La version ${s.next} est prête. Elle s’installera quand tu quitteras le jeu.`,
  ajour: 'Tu as la dernière version.',
  echec: 'Impossible de chercher une mise à jour. Le jeu réessaiera plus tard.',
}[s.step] ?? '');

/** Les mises à jour de la version PC : l'écran « Nouveautés », et la ligne du menu qui y mène. */
export class Updates {
  constructor(root, button, ui) {
    Object.assign(this, { root, button, ui });
    const automatic = () => settings.is('updates', 'auto');
    this.state = pc.updates.state(automatic());
    this.status = root.querySelector('.status');
    this.bar = root.querySelector('.bar');
    this.go = root.querySelector('[data-update]');
    this.go.addEventListener('click', () => { const { step } = this.state; if (step === 'prete') this.#install(); else { audio.play('select'); pc.updates[step === 'trouvee' ? 'fetch' : 'check'](); } });
    root.querySelector('.releases').replaceChildren(...RELEASES.map((r) => h('article', {}, h('h3', {}, r.title, h('small', {}, r.version)), h('ul', {}, ...r.news.map((line) => h('li', {}, line))))));
    pc.updates.onChange((state) => { this.state = state; this.refresh(); });
    bus.on('settings', ({ key }) => { if (key === 'updates') { this.state = pc.updates.state(automatic()); this.refresh(); } });
    this.refresh();
    button.hidden = false;
  }

  /** Vrai une seule fois, au premier lancement qui suit une mise à jour. */
  get fresh() {
    const before = storage.read('version'), now = this.state.current;
    if (before !== now) storage.write('version', now);
    return !!before && before !== now;
  }

  refresh() {
    const { state: s } = this, busy = ['cherche', 'arrive', 'absente'].includes(s.step), had = document.activeElement === this.go;
    this.status.textContent = about(s);
    this.root.querySelector('.current').textContent = `Tu joues à la version ${s.current}.`;
    this.bar.hidden = s.step !== 'arrive';
    this.bar.style.setProperty('--done', s.done / 100);
    this.go.textContent = { prete: 'Installer et redémarrer', trouvee: 'Télécharger' }[s.step] ?? 'Chercher une mise à jour';
    this.go.disabled = busy;
    if (had && busy) this.root.querySelector('[data-back]').focus();
    this.button.replaceChildren(s.step === 'prete' ? 'Installer la mise à jour' : 'Nouveautés', h('small', {}, s.step === 'arrive' ? `${s.next} arrive, ${s.done} %` : s.step === 'prete' ? `Version ${s.next}, prête` : s.step === 'trouvee' ? `Version ${s.next} disponible` : `Version ${s.current}`));
  }

  #install() {
    this.ui.ask({ title: 'Installer maintenant ?', text: 'Le jeu se ferme, s’installe et revient tout seul. Tes parties ne bougent pas.', no: 'Plus tard', yes: 'Installer' }, () => pc.updates.install());
  }
}
