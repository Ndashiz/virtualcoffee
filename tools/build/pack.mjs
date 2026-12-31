/* THE FILES AS THEY TRAVEL (fluidity, 2026-12-28).

   The .bin files of the repo are what the generators write and what every tool and test
   reads: plain numbers, one after the other. gzip, which is all GitHub Pages has, finds
   little to say about those: the high and the low byte of a position alternate, and two
   neighbours differ by their low byte only. Packed, each block is written as differences
   (from the vertex before, axis by axis), then all the low bytes, then all the high ones.
   Nothing is rounded and nothing is lost: unpack() in index.html gives back the very same
   bytes, and test/paquets.test.js compares them.

   pack(buf)        a .bin (VCP1, VCT1, ...: magic, header length, JSON header with
                    `chunks`, data) to a packed one (VCF1)
   room(text)       cafe.obj.txt to the same kind of .bin (VCR1), not packed yet
   light(name,buf)  a .bin without what a phone never shows

   VCF1: "VCF1", u32 length of the JSON, JSON {n, s:[[length, kind, stride], ...]}, data.
   kind 0 as it is, 1 bytes, 2 sixteen bits, 4 thirty-two bits. */
import zlib from 'zlib';
const SIZE = { i1: 1, u1: 1, i2: 2, u2: 2, i4: 4, u4: 4, f4: 4 };
export function head(buf) {
  const hl = buf.readUInt32LE(4);
  return { magic: buf.toString('latin1', 0, 4), base: 8 + hl, h: JSON.parse(buf.toString('utf8', 8, 8 + hl)) };
}
/* one block, as differences from `s` numbers before, split in byte planes */
export function filter(src, kind, s) {
  const n = src.length / kind, out = Buffer.alloc(src.length);
  const get = kind === 1 ? (i) => src[i] : kind === 2 ? (i) => src.readUInt16LE(i * 2) : (i) => src.readUInt32LE(i * 4);
  const bits = kind * 8, half = kind === 4 ? 0x80000000 : 1 << (bits - 1), mod = 2 ** bits;
  let o = 0;
  /* number by number of the vertex, so that one axis follows itself */
  for (let k = 0; k < s; k++) for (let i = k; i < n; i += s, o++) {
    let d = get(i) - (i >= s ? get(i - s) : 0); d = ((d % mod) + mod) % mod;
    const z = d < half ? d * 2 : (mod - d) * 2 - 1;           /* 0, -1, 1, -2, 2 ... : small either way */
    for (let b = 0; b < kind; b++) out[o + b * n] = Math.floor(z / 256 ** b) & 255;
  }
  return out;
}
const gz = (b) => zlib.deflateRawSync(b, { level: 9 }).length;
export function pack(buf) {
  const { base, h } = head(buf), cs = Object.values(h.chunks).filter((c) => c.n).sort((a, b) => a.off - b.off);
  const segs = [[base, 0, 0]], data = [buf.subarray(0, base)];
  let at = base;
  for (const c of cs) {
    const from = base + c.off, len = c.n * SIZE[c.t];
    if (from < at) throw new Error('two blocks overlap');
    if (from > at) { segs.push([from - at, 0, 0]); data.push(buf.subarray(at, from)); }
    const src = buf.subarray(from, from + len), kind = c.t === 'f4' ? 4 : SIZE[c.t];
    let best = src, how = [len, 0, 0], w = gz(src);
    for (const s of [1, 2, 3, 4, 6, 8, 9]) {
      if (s * kind > len) continue;
      const f = filter(src, kind, s), g = gz(f);
      if (g < w) { w = g; best = f; how = [len, kind, s]; }
    }
    segs.push(how); data.push(best); at = from + len;
  }
  if (at < buf.length) { segs.push([buf.length - at, 0, 0]); data.push(buf.subarray(at)); }
  const j = Buffer.from(JSON.stringify({ n: buf.length, s: segs })), top = Buffer.alloc(8);
  top.write('VCF1', 'latin1'); top.writeUInt32LE(j.length, 4);
  return Buffer.concat([top, j, ...data]);
}
/* a .bin from its header and its blocks {name: [type, numbers]} */
export function write(magic, h, blocks) {
  const chunks = {}, data = []; let off = 0;
  const T = { i1: Int8Array, u1: Uint8Array, i2: Int16Array, u2: Uint16Array, i4: Int32Array, u4: Uint32Array, f4: Float32Array };
  for (const k in blocks) {
    const [t, a] = blocks[k], b = Buffer.from(T[t].from(a).buffer), pad = -b.length & 3;
    chunks[k] = { t, n: a.length, off }; data.push(b, Buffer.alloc(pad)); off += b.length + pad;
  }
  let j = JSON.stringify(Object.assign({}, h, { chunks })); while ((Buffer.byteLength(j) + 8) & 3) j += ' ';
  const top = Buffer.alloc(8); top.write(magic, 'latin1'); top.writeUInt32LE(Buffer.byteLength(j), 4);
  return Buffer.concat([top, Buffer.from(j), ...data]);
}
/* THE ROOM: 5 MB of text the page spent a tenth of a second reading. Coordinates have four
   decimals at most and normals three: whole numbers, divided again on arrival, and
   n / 10000 is the very double the text gives. */
export function room(text) {
  const v = [], vt = [], vn = [], f = [[], [], []], objs = [];
  const whole = (s, k) => { const x = Math.round(+s * k); if (x / k !== +s) throw new Error('more decimals than expected: ' + s); return x; };
  for (const L of text.split('\n')) {
    if (L.length < 3 || L[0] === '#') continue;
    const t = L.split(' ');
    if (t[0] === 'v') v.push(whole(t[1], 1e4), whole(t[2], 1e4), whole(t[3], 1e4));
    else if (t[0] === 'vt') vt.push(whole(t[1], 1e4), whole(t[2], 1e4));
    else if (t[0] === 'vn') vn.push(whole(t[1], 1e3), whole(t[2], 1e3), whole(t[3], 1e3));
    else if (t[0] === 'o') objs.push([t[1], null, 0]);
    else if (t[0] === 'usemtl') { const o = objs[objs.length - 1]; if (o[1] !== null) throw new Error('two materials in ' + o[0]); o[1] = t[1]; }
    else if (t[0] === 'f') {
      if (t.length !== 4) throw new Error('not a triangle: ' + L);
      objs[objs.length - 1][2]++;
      for (let i = 1; i < 4; i++) { const a = t[i].split('/'); f[0].push(+a[0] - 1); f[1].push(a[1] ? +a[1] : 0); f[2].push(+a[2] - 1); }
    } else throw new Error('unknown line: ' + L);
  }
  return write('VCR1', { v: 1, objs }, { v: ['i4', v], vt: ['i4', vt], vn: ['i2', vn], fv: ['u2', f[0]], ft: ['u2', f[1]], fn: ['u2', f[2]] });
}
/* A PHONE shows the light body of everybody (sewLods in index.html), Simon excepted: the
   detailed clothes, hair and shells nobody wears there stay behind. What Simon wears is
   kept whole: he sits down in the shared body before his own has come.
   HIS: what fitOut() gives him; test/paquets.test.js dresses the whole cast from these files
   and from the full ones and compares, so a change of clothes shows there. */
const HIS = { people: ['body', 'shirt', 'blazer', 'trousers', 'shoes', 'hair_curly'], wear: ['trousers', 'derby'] };
function strip(buf, edit) {
  const { magic, base, h } = head(buf), T = { i1: Int8Array, u1: Uint8Array, i2: Int16Array, u2: Uint16Array, i4: Int32Array, u4: Uint32Array, f4: Float32Array };
  const blocks = {};
  for (const k in h.chunks) { const c = h.chunks[k], b = buf.subarray(base + c.off, base + c.off + c.n * SIZE[c.t]); blocks[k] = [c.t, new T[c.t](new Uint8Array(b).buffer), c]; }
  edit(h, blocks);
  const keep = {}; for (const k in blocks) keep[k] = blocks[k][2];      /* a block has a box, and more, of its own in the header */
  const out = write(magic, Object.assign({}, h, { chunks: undefined }), blocks), r = head(out);
  for (const k in r.h.chunks) r.h.chunks[k] = Object.assign({}, keep[k], r.h.chunks[k]);
  let j = JSON.stringify(r.h); while ((Buffer.byteLength(j) + 8) & 3) j += ' ';
  const top = Buffer.alloc(8); top.write(magic, 'latin1'); top.writeUInt32LE(Buffer.byteLength(j), 4);
  return Buffer.concat([top, Buffer.from(j), out.subarray(r.base)]);
}
export function light(name, buf) {
  /* a phone draws the lighter version of whatever has one */
  if (name === 'vehicules.bin') return strip(buf, (h, B) => {
    const has = new Set(h.pieces.map((p) => p.n)), out = (n) => has.has(n + '~');
    for (const k in B) if (out(k.slice(0, k.lastIndexOf(':')))) delete B[k];
    h.pieces = h.pieces.filter((p) => !out(p.n)); for (const m in h.models) if (h.models[m + '~']) delete h.models[m];
  });
  if (name === 'people.bin') return strip(buf, (h, B) => {
    for (const m in h.meshes) if (!m.endsWith('@1') && !HIS.people.includes(m)) { delete h.meshes[m]; for (const k in B) if (k.startsWith(m + '.')) delete B[k]; }
  });
  if (name === 'vetements.bin' || name === 'tenues.bin') return strip(buf, (h, B) => {
    for (const k in B) { const q = k.split('.'); if (q[1] === '0' && !HIS.wear.includes(q[0])) B[k][1] = B[k][1].slice(0, 0); }
  });
  if (name === 'coiffures.bin' || name === 'lea.bin' || name === 'charles.bin' || name === 'amis.bin') return strip(buf, (h, B) => {      /* the last three are New Year's Eve's (reveillon.js): the hair by the same rule, the head as it is */
    h.light = true;
    for (const st in h.styles) {
      const S = h.styles[st]; if (!S.cards) continue;
      if (/^(brow|beard)/.test(st)) { S.cards = 0; for (const k in B) if (k.startsWith(st + '.')) delete B[k]; continue; }      /* a relief seen near only */
      /* the cards parseHair() skips at that distance, by its own rule */
      const n = B[st + '.n'][1], seed = B[st + '.seed'][1], hd = B[st + '.head'][1], keep = /long|bob|florence/.test(st) ? 2 : 3, cards = [], rows = [], hung = [];
      let r = 0, g = 0;
      for (let c = 0; c < n.length; c++) { const m = n[c] & 127, skip = seed[c] && (c % keep || seed[c] > 200); if (!skip) cards.push(c); for (let i = 0; i < m; i++, r++) { if (!skip) rows.push(r); if (hd[r] < 255) { if (!skip) hung.push(g); g++; } } }
      const pick = (k, I, w) => { if (B[k]) { const a = B[k][1], o = new a.constructor(I.length * w); I.forEach((x, i) => { for (let e = 0; e < w; e++) o[i * w + e] = a[x * w + e]; }); B[k][1] = o; } };
      const by = { n: [cards, 1], seed: [cards, 1], axis: [rows, 3], half: [rows, 3], ao: [rows, 1], head: [rows, 1], bones: [hung, 4], share: [hung, 4] };
      for (const k in B) if (k.startsWith(st + '.')) { const q = by[k.slice(st.length + 1)]; if (!q) throw new Error('what is ' + k + '?'); pick(k, q[0], q[1]); }
      S.cards = cards.length; S.rows = rows.length;
    }
  });
  return null;
}
