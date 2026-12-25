// Le sceau : une partie rangée hors du jeu est brouillée et porte une empreinte. Un seul
// caractère changé à la main, et l'empreinte ne tombe plus juste : la partie est refusée.
// Ce n'est pas un coffre-fort (la clé voyage avec le jeu), mais il ne suffit plus d'ouvrir F12.

const KEY = Uint8Array.of(0x4e, 0xb1, 0x07, 0xe3, 0x5c, 0x92, 0x2d, 0xf8, 0x13, 0xa6, 0x7b, 0x40, 0xd9, 0x64, 0x0e, 0xbf, 0x85, 0x3a, 0xc7, 0x11, 0x6e, 0x58, 0x99, 0x24, 0xfd, 0x02, 0xb6, 0x73, 0x4a, 0xe0, 0x1f, 0xc5);
const MARK = 'SCEAU1.', PRINT = 16;

// --- SHA-256, sans attendre : les sauvegardes s'écrivent aussi pendant que la page se ferme ----

const primes = []; for (let n = 2; primes.length < 64; n++) if (primes.every((p) => n % p)) primes.push(n);
const part = (x) => ((x - Math.floor(x)) * 2 ** 32) | 0;
const K = Int32Array.from(primes, (p) => part(Math.cbrt(p))), H = primes.slice(0, 8).map((p) => part(Math.sqrt(p)));
const W = new Int32Array(64);

function sha256(bytes) {
  const size = ((bytes.length + 8) >> 6) * 64 + 64, block = new Uint8Array(size), view = new DataView(block.buffer), h = Int32Array.from(H);
  block.set(bytes); block[bytes.length] = 0x80;
  view.setUint32(size - 8, Math.floor(bytes.length / 2 ** 29)); view.setUint32(size - 4, bytes.length << 3);
  for (let at = 0; at < size; at += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getInt32(at + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = W[i - 15], b = W[i - 2];
      W[i] = (W[i - 16] + W[i - 7] + ((a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ a >>> 3) + ((b >>> 17 | b << 15) ^ (b >>> 19 | b << 13) ^ b >>> 10)) | 0;
    }
    let [a, b, c, d, e, f, g, z] = h;
    for (let i = 0; i < 64; i++) {
      const t = (z + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + K[i] + W[i]) | 0;
      const u = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c)) | 0;
      z = g; g = f; f = e; e = (d + t) | 0; d = c; c = b; b = a; a = (t + u) | 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += z;
  }
  const out = new Uint8Array(32), told = new DataView(out.buffer);
  h.forEach((v, i) => told.setInt32(i * 4, v));
  return out;
}

const join = (...lists) => { const out = new Uint8Array(lists.reduce((n, l) => n + l.length, 0)); let at = 0; for (const l of lists) { out.set(l, at); at += l.length; } return out; };
const keyed = (mask, ...rest) => sha256(join(KEY.map((b) => b ^ mask), new Uint8Array(32).fill(mask), ...rest));

// --- L'empreinte et le brouillage ------------------------------------------------------------

/** L'empreinte de ces octets : seize octets que seul le jeu sait calculer. */
export const print = (bytes) => keyed(0x5c, keyed(0x36, bytes)).slice(0, PRINT);
export const same = (a, b) => a.length === b.length && !a.reduce((n, v, i) => n | (v ^ b[i]), 0);

/** Brouille des octets, ou les débrouille : c'est la même opération. */
export function veil(bytes, stamp) {
  const seed = new DataView(keyed(0x71, stamp).buffer), out = new Uint8Array(bytes.length);
  let a = seed.getInt32(0), b = seed.getInt32(4), c = seed.getInt32(8), d = seed.getInt32(12);
  for (let i = -16; i < bytes.length; i++) {
    const t = (a + b + d) | 0; d = (d + 1) | 0; a = b ^ b >>> 9; b = (c + (c << 3)) | 0; c = ((c << 21 | c >>> 11) + t) | 0;
    if (i >= 0) out[i] = bytes[i] ^ t >>> 24;
  }
  return out;
}

// --- Des octets aux lettres ----------------------------------------------------------------

export const toText = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const toBytes = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/** Met une partie sous scellés : un texte illisible, à ranger tel quel. */
export function seal(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data)), stamp = print(bytes);
  return MARK + toText(join(stamp, veil(bytes, stamp)));
}

/** La partie sous ce sceau, ou `null` s'il est brisé. */
export function unseal(text) {
  try {
    if (!text.startsWith(MARK)) return null;
    const all = toBytes(text.slice(MARK.length)), stamp = all.slice(0, PRINT), bytes = veil(all.subarray(PRINT), stamp);
    return same(print(bytes), stamp) ? JSON.parse(new TextDecoder().decode(bytes)) : null;
  } catch { return null; }
}

export const pack = (stamp, bytes) => toText(join(stamp, veil(bytes, stamp)));
export const unpack = (text) => { const all = toBytes(text), stamp = all.slice(0, PRINT); return { stamp, bytes: veil(all.subarray(PRINT), stamp) }; };
