// PNG indexé sans perte (256 couleurs au plus) : 3 à 5 fois plus léger que la sortie du navigateur.
import { deflateSync } from 'node:zlib';

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (buf) => { let c = ~0; for (const b of buf) c = TABLE[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc(body), body.length + 4);
  return out;
};

export function encodePng(rgba, w, h) {
  const px = new Uint32Array(rgba.buffer, rgba.byteOffset, w * h), colors = new Map([[0, 0]]);
  const rows = Buffer.alloc((w + 1) * h);
  for (let y = 0, i = 0, o = 0; y < h; y++) {
    rows[o++] = 0;
    for (let x = 0; x < w; x++, i++) {
      const v = px[i] >>> 24 ? px[i] : 0;
      let id = colors.get(v);
      if (id === undefined) { id = colors.size; colors.set(v, id); if (id > 255) throw new Error('Plus de 256 couleurs'); }
      rows[o++] = id;
    }
  }
  const plte = Buffer.alloc(colors.size * 3), trns = Buffer.alloc(colors.size);
  for (const [c, id] of colors) { plte[id * 3] = c & 255; plte[id * 3 + 1] = (c >> 8) & 255; plte[id * 3 + 2] = (c >> 16) & 255; trns[id] = c >>> 24; }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 3, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', plte), chunk('tRNS', trns), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
