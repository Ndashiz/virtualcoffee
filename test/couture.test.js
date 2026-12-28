/* The sewing room: people are dressed in a worker, and come out the same.
 *
 *     node test/couture.test.js
 *
 * index.html hands its own text, from "people:begin" to "people:end", to a Web Worker (SEW). This
 * runs the REAL sewStart(), sewAhead() and seamstress() on the real files, the worker played by a
 * second context that has nothing but what a worker has, and checks that:
 *
 *   1. the people code asks for nothing the page does not lend it (a new loan fails by name);
 *   2. whoever is sewn in the worker is, byte for byte, whoever the page would have dressed itself,
 *      both levels of detail, the regulars, the street, and Simon's own body;
 *   3. what is ready is taken once, and a parcel for clothes that have changed since is not worn;
 *   4. a worker that dies leaves nobody waiting: they are dressed on the spot.
 *
 * The face is painted on a canvas, which node does not have: tools/perf/couture.mjs compares it in
 * a real browser. No dependencies, no runner. Exit code 0 means green.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(process.env.VC_INDEX || path.join(root, 'index.html'), 'utf8');
const three = fs.readFileSync(path.join(root, 'three.min.js'), 'utf8');
const file = (n) => { const b = fs.readFileSync(path.join(root, n)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const cut = (from, to) => {
  const a = html.indexOf(from), b = html.indexOf(to, a + 1);
  assert(a > 0 && b > a, 'block not found in index.html: ' + from);
  return html.slice(a, b);
};
const fn = (name) => {
  const a = html.indexOf('\nfunction ' + name + '('), b = html.indexOf('\n}\n', a), one = html.indexOf('\n', a + 1);
  assert(a > 0, name + ' is gone');
  return html.slice(one - 1, one) === '}' ? html.slice(a, one) : html.slice(a, b + 2);
};
const common = { console: { log: console.log, warn: (...a) => warned.push(a.join(' ')), error: console.error }, performance, TextDecoder, structuredClone, setTimeout, clearTimeout, URL };
const warned = [];

// ---- a worker: its own globals, messages copied across -------------------------------------------
let made = 0, workerSource = '';
function FakeWorker(url) {
  made++;
  const me = this, box = Object.assign({}, common, { OffscreenCanvas: function () { this.getContext = () => null; } });
  vm.createContext(box);
  box.self = box; box.importScripts = () => vm.runInContext(three, box);
  box.postMessage = (m, moved) => { const c = structuredClone(m, { transfer: (moved || []).filter((x) => x instanceof ArrayBuffer || x.constructor.name === 'ArrayBuffer') }); setTimeout(() => me.onmessage && me.onmessage({ data: c }), 0); };
  workerSource = url.text; vm.runInContext(url.text, box);
  me.box = box;
  me.postMessage = (m) => { const c = structuredClone(m); setTimeout(() => !me.dead && box.onmessage({ data: c }), 0); };
  me.terminate = () => { me.dead = true; };
}

// ---- the page, cut down to its people --------------------------------------------------------------
const page = Object.assign({}, common, {
  Worker: FakeWorker, Blob: function (t) { this.text = t.join(''); }, TOUCH: false, RM: false, DEG: Math.PI / 180, QUALITY: { name: 'high' }, agents: [], guest: {}, SONDE: {}, SONDE_GLSL: '', glv3: () => '',
  renderer: { capabilities: { isWebGL2: true, getMaxAnisotropy: () => 1 } }, location: { search: '', href: 'https://example.test/' }, document: { createElement: () => ({ getContext: () => null }) },
  speaking: false, guestKeys: new Set(), navigator: { hardwareConcurrency: 8 }, FILE: (n) => n,
});
vm.createContext(page);
page.window = page; page.URL = { createObjectURL: (b) => b }; vm.runInContext(three, page);
page.URL = Object.assign(function (u, b) { return new URL(u, b); }, { createObjectURL: (b) => b });
page.vcScene = { toString: () => html };
vm.runInContext(cut('"people:begin";', 'const IRIS_CACHE=new Map();') + ['clampN', 'rng', 'parseSimon', 'simonGeometry', 'colourGap', 'shownLab'].map(fn).join('\n') +
  '\nthis.api={REAL,SEW,sewStart,sewStop,sewAll,sewOne,sewAhead,sewLods,dressGeometry,fitOut,traitsFor,parsePeople,parseHeads,parseHair,parseWardrobe,parseHands,parseRack,parseSimon,simonGeometry};', page);
const api = page.api, REAL = api.REAL;

const same = (a, b, who) => {
  assert(a && b, who + ': nothing came');
  assert.deepStrictEqual(Object.keys(a.attributes).sort(), Object.keys(b.attributes).sort(), who);
  for (const k in a.attributes) {
    const x = a.attributes[k], y = b.attributes[k];
    assert(x.array.constructor.name === y.array.constructor.name && x.array.length === y.array.length && x.itemSize === y.itemSize && x.normalized === y.normalized, who + ': ' + k + ' has another shape');
    let n = 0; for (let i = 0; i < x.array.length; i++) if (x.array[i] !== y.array[i]) n++;
    assert(!n, who + ': ' + k + ' differs in ' + n + ' places');
  }
  let n = 0; for (let i = 0; i < b.index.array.length; i++) if (a.index.array[i] !== b.index.array[i]) n++;
  assert(!n && a.index.array.length === b.index.array.length, who + ': other triangles');
  assert.strictEqual(JSON.stringify(a.groups), JSON.stringify(b.groups), who + ': groups');
  assert.strictEqual(JSON.stringify(a.userData), JSON.stringify(b.userData), who + ': userData');
  assert(Math.abs(a.boundingSphere.radius - b.boundingSphere.radius) < 1e-9, who + ': bounding sphere');
};

let failed = 0;
const check = async (name, f) => { try { await f(); console.log('  ok  ' + name); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + e.message); } };
const person = (id, extra) => Object.assign({ id, opts: { shirt: 0x445566, pants: 0x222831, skin: 0xdcb08d, hair: 0x2a1c14, eye: 0x4a3322, fem: false }, split: true }, extra);

(async () => {
  const got = [file('people.bin'), file('coiffures.bin'), file('tetes.bin'), null, [file('vetements.bin'), null], [file('mains.bin'), null]];
  api.sewStart(got);
  api.parsePeople(got[0]); api.parseHeads(got[2]); api.parseHair(got[1]); api.parseWardrobe(got[4][0], null); api.parseHands(got[5][0], null); REAL.ready = true;
  const rack = file('tenues.bin'); api.sewAll({ t: 'rack', buf: rack }); api.parseRack(rack);

  await check('the page opens two sewing rooms while it fills, with its own text', () => {
    assert.strictEqual(made, 2, warned.join(' / '));
    assert(/function dressGeometry\(/.test(workerSource) && !/function animate\(/.test(workerSource), 'not the people code, or too much of it');
  });
  await check('the regulars and the walk-ons come out as the page would dress them', async () => {
    for (const p of [person('barista', { opts: { shirt: 0x31553f, pants: 0x222831, skin: 0xdcb08d, hair: 0x2a1c14, fem: true } }), person('waiter'), person('reader'), person('courier'), person('passer0')]) {
      assert(await api.sewAhead(p), p.id + ': ' + warned.join(' / '));
      const s = p.sewn, eye = JSON.stringify(p.eyeAt); p.sewn = null;
      for (const l of api.sewLods(p)) same(s[l], api.dressGeometry(p, l), p.id + ', level ' + l);
      assert.strictEqual(JSON.stringify(p.eyeAt), eye, p.id + ': the eyes');
    }
  });
  await check('and so does Simon, in his own body', async () => {
    const p = person('simon', { split: undefined }), buf = file('simon.bin');
    assert(await api.sewAhead(p, buf), warned.join(' / '));
    const own = p.sewn.own; p.sewn = null; p.wear = true;
    same(own, api.simonGeometry(api.parseSimon(buf), api.dressGeometry(p, 0)), 'simon');
  });
  await check('what is ready is taken once, and an old parcel is not worn', async () => {
    const p = person('waiter');
    const a = api.sewAhead(p), b = api.sewAhead(p);
    assert.deepStrictEqual([await a, await b], [false, true], 'the first parcel was for other clothes');
    const g = p.sewn[1]; assert(api.dressGeometry(p, 1) === g && p.sewn[1] === null && api.dressGeometry(p, 1) !== g);
  });
  await check('and keeps one after', async () => {
    api.sewOne(); assert.strictEqual(api.SEW.pool.length, 1);
    const p = person('standB'); assert(await api.sewAhead(p)); same(p.sewn[1], api.dressGeometry(Object.assign({}, p, { sewn: null }), 1), 'standB');
  });
  await check('a sewing room that closes leaves nobody waiting', async () => {
    const p = person('standA'), w = api.sewAhead(p); api.sewStop();
    assert.strictEqual(await w, false); assert(!p.sewn && api.dressGeometry(p, 1).attributes.position.count > 1000);
    assert.strictEqual(await api.sewAhead(p), false);
  });
  assert.deepStrictEqual(warned, [], 'warnings');
  console.log(failed ? '\n' + failed + ' failed' : '\nall good');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.log('  FAIL ' + e.stack); process.exit(1); });
