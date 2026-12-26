// Le bouton « Télécharger » du site : /telecharger/windows ou /telecharger/linux (voir vercel.json).
// GitHub renvoie deux fois ailleurs avant de donner le fichier, et ces deux adresses citent le dépôt.
// On les suit ici, et le joueur ne reçoit que la dernière, valable quelques minutes.
import { REPO } from './_depot.js';

const FILES = { windows: 'Netherion-Setup.exe', linux: 'Netherion.AppImage' };
const say = (status, text) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function GET(request) {
  const pour = new URL(request.url).searchParams.get('pour'), file = Object.hasOwn(FILES, pour) && FILES[pour];
  if (!file) return say(404, 'Cette version n’existe pas.');
  try {
    let url = `https://github.com/${REPO}/releases/latest/download/${file}`;
    for (let hop = 0; hop < 4 && new URL(url).hostname === 'github.com'; hop++) {
      const next = (await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(5000) })).headers.get('location');
      if (!next) throw new Error('pas de fichier');
      url = new URL(next, url).href;
    }
    if (!new URL(url).hostname.endsWith('.githubusercontent.com')) throw new Error('adresse inattendue');
    return new Response(null, { status: 302, headers: { Location: url, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
  } catch (error) {
    console.error('Téléchargement impossible :', error.message);
    return say(502, 'Le téléchargement ne répond pas. Réessaie dans un instant.');
  }
}
export const HEAD = GET;
