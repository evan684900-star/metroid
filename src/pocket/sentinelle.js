// La sentinelle : un petit gardien que le navigateur garde éveillé à côté du jeu (un « service
// worker »). Quand le jeu a été rangé sur l'appareil (voir offline.js), c'est elle qui sert les
// fichiers, avec ou sans réseau. Tant que rien n'est rangé, elle laisse tout passer.
//
// Le rangement, dans un seul cache :
//   rangement/ici        la liste de la version que l'on joue
//   rangement/suivante   celle qui est entièrement arrivée, et qui prendra la place au prochain lancement
//   rangement/f/<sceau>  les fichiers, nommés par leur contenu : une mise à jour ne reprend que ce qui a changé
const HOME = new URL('./', self.location).href, at = (name) => `${HOME}rangement/${name}`;
const shelf = () => caches.open('netherion');
const index = (list) => list && new Map(list.files.map(([path, seal]) => [path, seal]));
let here = null;                // la liste en cours, gardée en tête

async function read(name) { const found = await (await shelf()).match(at(name)); return found ? found.json() : null; }
async function kept(map, path) { const seal = map?.get(path); return seal ? (await shelf()).match(at(`f/${seal}`)) : undefined; }

/** On ouvre le jeu : c'est le seul moment où une nouvelle version peut remplacer l'ancienne sans les mélanger. */
async function enter(request) {
  const next = await read('suivante');
  if (next) {
    const cache = await shelf();
    await cache.put(at('ici'), new Response(JSON.stringify(next)));
    await cache.delete(at('suivante'));
    here = index(next);
  }
  return serve(request, 'index.html');
}

async function serve(request, path) {
  here ??= index(await read('ici'));
  const mine = await kept(here, path);
  if (mine) return mine;
  try { return await fetch(request); } catch (error) {
    // Plus de réseau juste après le tout premier rangement : la version « suivante » est celle que l'on joue.
    const late = await kept(index(await read('suivante')), path);
    if (late) return late;
    throw error;
  }
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const { request } = event, { origin, pathname, href } = new URL(request.url);
  // Le jeu qui vient chercher du neuf doit voir le vrai site, pas ce qui est déjà rangé.
  if (request.method !== 'GET' || origin !== self.location.origin || !href.startsWith(HOME) || request.headers.has('x-rangement')) return;
  const path = decodeURIComponent(pathname.slice(new URL(HOME).pathname.length));
  if (request.mode === 'navigate') { if (path === '' || path === 'index.html') event.respondWith(enter(request)); return; }
  event.respondWith(serve(request, path));
});
