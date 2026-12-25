// Une partie sous forme de texte, pour la porter d'un appareil à l'autre (et, plus
// tard, vers la version PC) : la sauvegarde compressée, scellée, puis écrite en lettres.
import { normalize } from './save.js';
import { tame } from './legacy.js';
import { pack, print, same, toBytes, unpack } from './seal.js';

// 2 et 3 : sous scellés, compressée ou non. 1 et 0 : les mêmes, d'avant les scellés.
const MARK = { packed: 'NETH2.', plain: 'NETH3.', oldPacked: 'NETH1.', oldPlain: 'NETH0.' };

const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

export async function encode(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data)), stamp = print(bytes);
  try { return MARK.packed + pack(stamp, await through(bytes, new CompressionStream('deflate-raw'))); }
  catch { return MARK.plain + pack(stamp, bytes); }                 // navigateur sans compression
}

/** La partie contenue dans ce texte, ou `null` s'il est abîmé ou modifié. */
export async function decode(text) {
  const code = text.replace(/\s+/g, '');
  try {
    const [kind] = Object.entries(MARK).find(([, mark]) => code.startsWith(mark)) ?? [], body = code.slice(MARK.packed.length);
    if (!kind) return null;
    const old = kind.startsWith('old');
    let { stamp, bytes } = old ? { bytes: toBytes(body) } : unpack(body);
    if (/packed/i.test(kind)) bytes = await through(bytes, new DecompressionStream('deflate-raw'));
    if (!old && !same(print(bytes), stamp)) return null;
    const data = JSON.parse(new TextDecoder().decode(bytes));
    return normalize(old ? tame(data) : data);
  } catch { return null; }
}
