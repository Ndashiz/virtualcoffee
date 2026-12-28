/* The files as they travel: packed, and lighter for a phone, they give the same café.
 *
 *     node test/paquets.test.js
 *
 * tools/build/pack.mjs rewrites the .bin files so that gzip finds more to say about them, makes a
 * binary of cafe.obj.txt, and leaves out of the phone's files what a phone never shows. This runs
 * the REAL unpack(), roomModel() and groupOBJ() of index.html and checks that:
 *
 *   1. every file comes out of its packet byte for byte;
 *   2. the room read from the binary is the room read from the text, number for number;
 *   3. dressed from the phone's files, the cast and forty strangers are, byte for byte, those of
 *      the full files: a piece of clothing a phone shows and does not get fails here.
 *
 * No dependencies, no runner. Exit code 0 means green.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const zlib = require('zlib');
const assert = require('assert');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(process.env.VC_INDEX || path.join(root, 'index.html'), 'utf8');
const three = fs.readFileSync(path.join(root, 'three.min.js'), 'utf8');
const raw = (n) => fs.readFileSync(path.join(root, n));
const ab = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
const cut = (from, to) => { const a = html.indexOf(from), b = html.indexOf(to, a + 1); assert(a > 0 && b > a, 'block not found in index.html: ' + from); return html.slice(a, b); };
const fn = (name) => {
  const m = new RegExp('\\n(async )?function ' + name + '\\(').exec(html); assert(m, name + ' is gone');
  const a = m.index, b = html.indexOf('\n}\n', a), one = html.indexOf('\n', a + 1);
  return html.slice(one - 1, one) === '}' ? html.slice(a, one) : html.slice(a, b + 2);
};
const FILES = ['people.bin', 'tetes.bin', 'coiffures.bin', 'vetements.bin', 'mains.bin', 'simon.bin', 'tenues.bin'];
const kb = (n) => Math.round(n / 1024) + ' KB', gz = (b) => zlib.gzipSync(b, { level: 6 }).length;

let failed = 0;
const check = async (name, f) => { try { const r = await f(); console.log('  ok  ' + name + (r ? '  (' + r + ')' : '')); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + e.message); } };

/* the page cut down to its people, with a telephone's files or the full ones */
function people(files) {
  const box = { console, performance, TextDecoder, setTimeout, clearTimeout, URL, TOUCH: true, RM: false, DEG: Math.PI / 180, QUALITY: { name: 'low' }, agents: [], guest: {}, SONDE: {}, SONDE_GLSL: '', glv3: () => '',
    renderer: { capabilities: { isWebGL2: true, getMaxAnisotropy: () => 1 } }, location: { search: '', href: 'https://example.test/' }, document: { createElement: () => ({ getContext: () => null }) }, speaking: false, guestKeys: new Set(), navigator: {} };
  vm.createContext(box); box.window = box; vm.runInContext(three, box);
  vm.runInContext('{let a=7;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}', box);
  vm.runInContext(cut('"people:begin";', 'const IRIS_CACHE=new Map();') + ['clampN', 'rng', 'parseSimon', 'simonGeometry', 'colourGap', 'shownLab'].map(fn).join('\n') +
    '\nthis.api={REAL,sewLods,dressGeometry,fitOut,traitsFor,parsePeople,parseHeads,parseHair,parseWardrobe,parseHands,parseRack,parseSimon,simonGeometry,OUTFITS};', box);
  const a = box.api, f = (n) => ab(files(n));
  a.parsePeople(f('people.bin')); a.parseHeads(f('tetes.bin')); a.parseHair(f('coiffures.bin')); a.parseWardrobe(f('vetements.bin'), null); a.parseHands(f('mains.bin'), null); a.parseRack(f('tenues.bin')); a.REAL.ready = true;
  return a;
}
function same(x, y, who) {
  assert.deepStrictEqual(Object.keys(x.attributes).sort(), Object.keys(y.attributes).sort(), who);
  for (const k in x.attributes) assert(Buffer.from(x.attributes[k].array.buffer).equals(Buffer.from(y.attributes[k].array.buffer)), who + ': ' + k + ' differs');
  assert(Buffer.from(x.index.array.buffer).equals(Buffer.from(y.index.array.buffer)), who + ': other triangles');
}

(async () => {
  const { pack, room, light } = await import('../tools/build/pack.mjs');
  const box = { performance, TextDecoder, setTimeout, console }; vm.createContext(box);
  vm.runInContext(['unpack', 'objModel', 'roomModel', 'groupOBJ'].map(fn).join('\n') + '\nthis.api={unpack,objModel,roomModel,groupOBJ};', box);
  const { unpack, objModel, roomModel, groupOBJ } = box.api, text = raw('cafe.obj.txt').toString();

  await check('every file comes out of its packet as it went in', async () => {
    let a = 0, b = 0;
    for (const n of FILES) { const src = raw(n), p = pack(src); a += gz(src); b += gz(p); assert(Buffer.from(await unpack(ab(p))).equals(src), n); }
    assert(b < a * .75, 'hardly lighter: ' + kb(a) + ' to ' + kb(b));
    return kb(a) + ' on the wire, ' + kb(b) + ' packed';
  });
  await check('a file that is not packed is taken as it is', async () => { const b = ab(raw('mains.bin')); assert.strictEqual(await unpack(b), b); });
  await check('the room is the same from its binary as from its text', async () => {
    const p = pack(room(text)), A = objModel(text), B = roomModel(await unpack(ab(p)));
    assert.strictEqual(JSON.stringify(A.objs), JSON.stringify(B.objs), 'objects');
    for (const k of ['v', 'vt', 'vn', 'fv', 'ft', 'fn']) { assert.strictEqual(A[k].length, B[k].length, k); for (let i = 0; i < A[k].length; i++) if (!Object.is(A[k][i], B[k][i])) assert.fail(k + ' ' + i + ': ' + A[k][i] + ', ' + B[k][i]); }
    const g = (m) => groupOBJ(m, (n, mtl) => (/^chaise/.test(n) ? null : mtl), null, (n) => (/^tasse/.test(n) ? [1, 2] : null)), a = g(A), b = g(B);
    a.forEach((x, k) => { for (const q of ['pos', 'nrm', 'uv']) assert(Buffer.from(x[q].buffer).equals(Buffer.from(b.get(k)[q].buffer)), k + ' ' + q); });
    return kb(gz(Buffer.from(text))) + ' on the wire, ' + kb(gz(p)) + ' packed';
  });
  await check('a phone gets everything it shows', () => {
    const L = {}; for (const n of FILES) L[n] = light(n, raw(n)) || raw(n);
    const A = people(raw), B = people((n) => L[n]);
    const cast = ['simon', 'barista', 'florence', 'waiter', 'reader', 'courier', 'worker', 'standA', 'standB', 'standC'], ids = cast.concat(Array.from({ length: 40 }, (_, i) => ['passer', 'sitter', 'visitor', 'guest'][i % 4] + i));
    let n = 0;
    ids.forEach((id, i) => {
      const who = () => ({ id, kind: id.replace(/\d+$/, ''), opts: { shirt: 0x445566, pants: 0x222831, skin: 0xdcb08d, hair: 0x2a1c14, eye: 0x4a3322, fem: i % 2 > 0 }, split: true }), p = who(), q = who();
      A.fitOut(p); B.fitOut(q); assert.strictEqual(JSON.stringify(p.outfit), JSON.stringify(q.outfit), id + ': other clothes');
      for (const l of A.sewLods(p)) { const g = A.dressGeometry(p, l); assert(g.index.array.length > 3000, id + ' is hardly there'); same(g, B.dressGeometry(q, l), id + ', level ' + l + ', ' + JSON.stringify(p.outfit).slice(0, 160)); n++; }
      if (id === 'simon') { p.wear = q.wear = true; const s = raw('simon.bin'); same(A.simonGeometry(A.parseSimon(ab(s)), A.dressGeometry(p, 0)), B.simonGeometry(B.parseSimon(ab(s)), B.dressGeometry(q, 0)), 'his own body'); }
    });
    const w = (f) => FILES.reduce((s, x) => s + gz(pack(f(x))), 0);
    return n + ' bodies compared, ' + kb(w(raw)) + ' packed, ' + kb(w((x) => L[x])) + ' for a phone';
  });
  console.log(failed ? '\n' + failed + ' failed' : '\nall good');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.log('  FAIL ' + e.stack); process.exit(1); });
