import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { save } from '../core/save.js';
import { homely, offline, possible } from '../pocket/offline.js';
import { machine } from './Edition.js';
import { badge, h } from './dom.js';

const STEPS = {
  iphone: [
    ['Touche « Partager »', 'Dans Safari, le carré avec une flèche. Il se cache parfois derrière les trois points.', 'partager'],
    ['« Sur l’écran d’accueil »', 'Plus bas dans la liste. Puis « Ajouter », en gardant l’option app web cochée.', 'ajouter'],
    ['Ouvre-le une fois en Wi-Fi', 'Le jeu se range dans l’appareil, environ 90 Mo. Ensuite, il marche même en avion.', 'avion'],
  ],
  android: [
    ['Ouvre le menu du navigateur', 'Les trois points, en haut à droite.', 'partager'],
    ['« Ajouter à l’écran d’accueil »', 'Ou « Installer l’application », selon le téléphone.', 'ajouter'],
    ['Ouvre-le une fois en Wi-Fi', 'Le jeu se range dans l’appareil, environ 90 Mo. Ensuite, il marche même en avion.', 'avion'],
  ],
  mac: [
    ['Dans Safari : Fichier, « Ajouter au Dock »', 'Dans Chrome, c’est la petite icône d’installation, au bout de l’adresse.', 'ajouter'],
    ['Ouvre-le une fois avec du réseau', 'Le jeu se range dans l’ordinateur, environ 90 Mo. Ensuite, plus besoin de connexion.', 'avion'],
  ],
};
const percent = (n) => `${Math.floor(n * 100)} %`;
const SAID = {
  repos: () => ['Un instant…', ''],
  range: ({ done }) => [`Le jeu se range ici : ${percent(done)}`, 'Tu peux jouer pendant ce temps. Garde seulement le réseau, et le jeu ouvert.'],
  pret: () => ['Tout est là', 'Le jeu entier est rangé dans l’appareil. Coupe le réseau si tu veux : il ne s’en apercevra pas.'],
  neuf: () => ['Une nouvelle version est arrivée', 'Elle prendra la place au prochain lancement, ou tout de suite si tu préfères. Tes parties ne bougent pas.'],
  coupe: () => ['Il manque un bout', 'Le réseau s’est coupé avant la fin. Le rangement reprendra tout seul, là où il en était.'],
  plein: () => ['L’appareil est plein', 'Il faut environ 90 Mo pour ranger le jeu. Fais un peu de place, puis réessaie.'],
};
const BRIEF = { repos: 'Jouer sans réseau', range: ({ done }) => `Le jeu se range : ${percent(done)}`, pret: 'Tout est là, même sans réseau', neuf: 'Prête, tes parties ne bougent pas', coupe: 'En attente de réseau', plein: 'L’appareil est plein' };

/** « Dans ta poche » : comment poser le jeu sur l'écran d'accueil, puis où en est son rangement. */
export class Pocket {
  constructor(root, button, web) {
    Object.assign(this, { root, button });
    const on = machine();
    if (!possible || (!homely && !['mobile', 'mac'].includes(on))) return;
    this.on = on === 'mac' ? 'mac' : /android/i.test(navigator.userAgent) ? 'android' : 'iphone';
    // Sur un téléphone, la version PC passe derrière celle-ci.
    button.hidden = false;
    web.hidden = true;
    root.querySelector('[data-open=download]').hidden = homely;
    this.go = root.querySelector('[data-pocket-go]');
    this.go.addEventListener('click', () => { audio.play('select'); this.#act(); });
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); this.offer = e; this.refresh(); });
    window.addEventListener('appinstalled', () => { this.offer = null; this.refresh(); });
    bus.on('offline', () => this.refresh());
    this.refresh();
  }

  async #act() {
    if (this.offer) { const { offer } = this; this.offer = null; await offer.prompt(); this.refresh(); return; }
    if (offline.state.step === 'neuf') location.reload(); else offline.run();
  }

  refresh() {
    if (!this.on) return;
    const { state } = offline, { root, button, go } = this, brief = BRIEF[state.step], had = document.activeElement === go;
    button.replaceChildren(homely ? (state.step === 'neuf' ? 'Installer la mise à jour' : 'Hors ligne') : this.on === 'mac' ? 'Installer sur ce Mac' : 'Installer sur ce téléphone', h('small', {}, homely ? (typeof brief === 'string' ? brief : brief(state)) : 'Avec son icône, et sans réseau'));
    const steps = root.querySelector('.gestures'), bar = root.querySelector('.bar'), [title, text] = SAID[state.step](state);
    root.querySelector('.keeping').hidden = !homely;
    root.querySelector('.keeping strong').textContent = title;
    root.querySelector('.keeping p').textContent = text;
    bar.hidden = state.step !== 'range';
    bar.style.setProperty('--done', state.done);
    steps.hidden = homely;
    if (!homely && !steps.children.length) steps.replaceChildren(...STEPS[this.on].map(([what, how, sign]) => h('li', {}, badge(sign), h('div', {}, h('strong', {}, what), h('span', {}, how)))));
    // Sur iPhone, l'icône et Safari ne se partagent rien : une partie déjà commencée doit faire le voyage à la main.
    for (const part of root.querySelectorAll('.luggage')) part.hidden = homely || this.on === 'android' || !save.any;
    go.hidden = homely ? !['neuf', 'coupe', 'plein'].includes(state.step) : !this.offer;
    go.textContent = homely ? (state.step === 'neuf' ? 'Relancer le jeu' : 'Réessayer') : 'Installer';
    if (had && go.hidden) root.querySelector('[data-back]').focus();
  }
}
