// Range tout le jeu sur l'appareil, pour jouer sans réseau. Cela ne concerne que le jeu posé sur
// l'écran d'accueil : le site, lui, ne télécharge que ce qu'on traverse. Chaque fichier est vérifié
// contre son sceau avant d'être gardé, et un rangement interrompu reprend là où il en était.
import { pc } from '../core/platform.js';
import { bus } from '../core/bus.js';
import { wait } from '../ui/dom.js';

const LANES = 4;                // fichiers à la fois ; un seul pendant qu'on joue, pour ne rien ralentir
const TRIES = 3;
const PATIENCE = 90000;         // au-delà, un fichier qui n'arrive pas est redemandé
const PASS = { 'x-rangement': '1' };
const query = (q) => matchMedia(`(display-mode: ${q})`).matches;
const handheld = /android|iphone|ipad|ipod/i.test(navigator.userAgent) || navigator.maxTouchPoints > 1;

/** Le jeu a été ouvert depuis son icône, et non dans un onglet. */
export const homely = !pc && (navigator.standalone === true || query('standalone') || query('minimal-ui') || (handheld && query('fullscreen')));
/** Ici, on a le droit de ranger quelque chose (pas dans un cadre, ni sur une adresse non protégée). */
export const possible = !pc && window.top === window && 'serviceWorker' in navigator && 'caches' in window && !!globalThis.crypto?.subtle;

const at = (name) => new URL(`rangement/${name}`, document.baseURI).href;
const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

class Moved extends Error {}    // le site a changé pendant qu'on rangeait

class Offline {
  /** `step` : 'repos', 'range' (`done`, de 0 à 1), 'pret', 'neuf' (au prochain lancement), 'coupe', 'plein'. */
  state = { step: 'repos', done: 0 };
  /** Vrai quand rien ne presse ; branché par main.js. */
  calm = () => true;

  #tell(step, done = 0) { this.state = { step, done }; bus.emit('offline', this.state); }

  /** Au lancement : range le jeu, ou va voir s'il y en a un plus récent. */
  watch() {
    // Un onglet servi par la sentinelle (l'icône et le navigateur partagent tout, sur Android) doit lui aussi se tenir à jour.
    if (!possible || !(homely || navigator.serviceWorker.controller)) return;
    this.run();
    const again = () => { if (this.state.step === 'coupe' && document.visibilityState === 'visible') this.run(); };
    setInterval(again, 20000);
    window.addEventListener('online', again);
    document.addEventListener('visibilitychange', again);
  }

  async run() {
    if (this.running) return;
    this.running = true;
    let here = null;
    try {
      const cache = await caches.open('netherion'), read = async (name) => (await cache.match(at(name)))?.json() ?? null;
      here = await read('ici');
      this.#tell(here ? 'pret' : 'range');
      await navigator.serviceWorker.register('sentinelle.js');
      for (let turn = 0; ; turn++) {
        const list = await (await this.#get('rangement.json', 'no-store')).json(), next = await read('suivante');
        if (here?.id === list.id) { if (next) await cache.delete(at('suivante')); await this.#sweep(cache, [here]); break; }
        if (next?.id === list.id) { this.#tell(here ? 'neuf' : 'pret'); break; }
        navigator.storage?.persist?.().catch(() => {});
        try { await this.#store(cache, list, [here, next]); } catch (error) { if (error instanceof Moved && turn < 2) continue; throw error; }
        await cache.put(at('suivante'), new Response(JSON.stringify(list)));
        this.#tell(here ? 'neuf' : 'pret');
        break;
      }
    } catch (error) {
      // Sans réseau mais déjà rangé, tout va bien : on joue avec ce qu'on a.
      this.#tell(error.name === 'QuotaExceededError' ? 'plein' : here ? 'pret' : 'coupe');
    }
    this.running = false;
  }

  async #get(path, cache) {
    const answer = await fetch(path, { cache, headers: PASS, signal: AbortSignal.timeout(PATIENCE) });
    if (!answer.ok) throw new Error(`${path} : ${answer.status}`);
    return answer;
  }

  /** Jette les fichiers dont aucune de ces versions n'a plus besoin ; renvoie ceux qui restent. */
  async #sweep(cache, lists) {
    const used = new Set(lists.flatMap((l) => l?.files.map(([, seal]) => at(`f/${seal}`)) ?? [])), have = new Set();
    for (const { url } of await cache.keys()) {
      if (used.has(url)) have.add(url); else if (url.startsWith(at('f/'))) await cache.delete(url);
    }
    return have;
  }

  async #store(cache, list, others) {
    const have = await this.#sweep(cache, [list, ...others]);
    const queue = list.files.filter(([, seal]) => !have.has(at(`f/${seal}`))), whole = list.files.reduce((n, f) => n + f[2], 0);
    let done = whole - queue.reduce((n, f) => n + f[2], 0), broken = null;
    this.#tell('range', done / whole);
    await Promise.all(Array.from({ length: LANES }, async (_, lane) => {
      while (queue.length && !broken) {
        if (lane && !this.calm()) { await wait(800); continue; }
        const [path, seal, size] = queue.shift();
        try { await this.#keep(cache, path, seal); } catch (error) { broken ??= error; return; }
        done += size;
        this.#tell('range', done / whole);
      }
    }));
    if (broken) throw broken;
  }

  async #keep(cache, path, seal) {
    for (let n = 1; ; n++) {
      try {
        const answer = await this.#get(path, 'no-cache'), body = await answer.arrayBuffer();
        if (hex(await crypto.subtle.digest('SHA-256', body)) !== seal) throw new Moved(path);
        const headers = {};
        for (const name of ['content-type', 'content-security-policy', 'x-content-type-options']) if (answer.headers.has(name)) headers[name] = answer.headers.get(name);
        await cache.put(at(`f/${seal}`), new Response(body, { headers }));
        return;
      } catch (error) {
        if (n >= TRIES || error instanceof Moved || error.name === 'QuotaExceededError') throw error;
        await wait(600 * n);
      }
    }
  }
}

export const offline = new Offline();
