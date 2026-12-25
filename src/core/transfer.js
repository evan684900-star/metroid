// Une partie sous forme de texte, pour la porter d'un appareil à l'autre (et, plus
// tard, vers la version PC) : la sauvegarde compressée, puis écrite en lettres.
import { normalize } from './save.js';

const MARK = { packed: 'NETH1.', plain: 'NETH0.' };

const toText = (bytes) => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const toBytes = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

export async function encode(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  try { return MARK.packed + toText(await through(bytes, new CompressionStream('deflate-raw'))); }
  catch { return MARK.plain + toText(bytes); }                 // navigateur sans compression
}

/** La partie contenue dans ce texte, ou `null` s'il est abîmé. */
export async function decode(text) {
  const code = text.replace(/\s+/g, '');
  try {
    let bytes = toBytes(code.slice(MARK.packed.length));
    if (code.startsWith(MARK.packed)) bytes = await through(bytes, new DecompressionStream('deflate-raw'));
    else if (!code.startsWith(MARK.plain)) return null;
    return normalize(JSON.parse(new TextDecoder().decode(bytes)));
  } catch { return null; }
}
