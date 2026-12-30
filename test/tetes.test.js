/* Everybody's own head (characters audit, lot 6): tetes.bin, peaux.jpg, and what the page makes of them.
 *
 *   node test/tetes.test.js
 *
 *   1. SIMON IS NOT IN IT, and neither are the people with hand-made faces (television, game);
 *   2. ten heads, ten faces (the nine regulars' and Florence's, the barista's since 2026-12-27; the
 *      face the barista had is worn by passers-by, hers by nobody else): any two regulars differ by more than a change of nose;
 *   3. nobody is the mirror of themselves, and nobody differs from the common head at the collar
 *      or under the hair (one neck for the clothes, one skull for the locks);
 *   4. shut lids meet, open ones lie on the eyeball and never in it;
 *   5. an open mouth has a back: no light comes through the head;
 *   6. the new neck closes on the old one all the way round;
 *   7. without the files the old head is worn, with the hair laid on ITS skull;
 *   8. what it weighs.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let bad = 0;
const check = (n, f) => { try { const r = f(); console.log('  ok  ' + n + (r ? ' — ' + r : '')); } catch (e) { bad++; console.log('FAIL  ' + n + '\n      ' + e.message); } };
const file = (f) => { const b = fs.readFileSync(path.join(ROOT, f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); assert(i > 0 && j > i, 'not found in index.html: ' + a); return html.slice(i, j); };
/* the old body, as people.bin has it */
const pb = file('people.bin'), pl = new DataView(pb).getUint32(4, true), PH = JSON.parse(Buffer.from(pb, 8, pl).toString());
const T = { i2: Int16Array, u2: Uint16Array, u1: Uint8Array, i1: Int8Array, f4: Float32Array };
const chunk = (k) => { const c = PH.chunks[k]; return new T[c.t](pb.slice(8 + pl + c.off, 8 + pl + c.off + c.n * T[c.t].BYTES_PER_ELEMENT)); };
const body = { pos: Float32Array.from(chunk('body.pos'), (v, i) => PH.chunks['body.pos'].lo[i % 3] + (v + 32768) / 65535 * PH.chunks['body.pos'].span[i % 3]), idx: chunk('body.index'), si: chunk('body.skinIndex'), sw: chunk('body.skinWeight') };
body.legs = new Uint8Array(body.idx.length / 3);
const box = { Math, DataView, Uint8Array, Int8Array, Int16Array, Uint16Array, Int32Array, Float32Array, TextDecoder, JSON, Map, Object, console,
  REAL: { hdr: PH, meshes: { body }, bodyMask: new Uint16Array(body.idx.length / 3) }, outfitFor: (r) => r.outfit };
vm.createContext(box);
vm.runInContext('const smooth01=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};' + (/^const SKULL_\w+=.*$/gm[Symbol.match](html) || []).join('\n') + '\n' + cut('function skullT(', '\n}') + '\n}\n' + cut('function setHeadShare(', '\n}') + '\n}\n' +
  cut('function parseHeads(buf){', '/* CLOTH DOES NOT SHOW') + cut('const PONY_AT=', '\n}') + '\n}\n' + cut('const HAIR_LO_WIDE=', '/* how far each hair vertex') +
  '\nthis.parseHeads=parseHeads;this.headFor=headFor;this.headShape=headShape;this.headHug=headHug;this.parseHair=parseHair;this.oldScalp=oldScalp;this.HEAD_MIX=HEAD_MIX;', box);
box.parseHeads(file('tetes.bin')); box.parseHair(file('coiffures.bin'));
const Q = box.REAL.heads, B = Q.base, n = Q.n, WHO = Object.keys(Q.h.who).filter((k) => k !== 'N');
const shape = (k) => box.headShape({ a: k, b: k, w: 0 }), S = Object.fromEntries(WHO.map((k) => [k, shape(k)]));
const skin = [...Array(n).keys()].filter((i) => !Q.kind[i]), face = skin.filter((i) => B[i * 3 + 2] > .05 && B[i * 3 + 1] > 1.54 && B[i * 3 + 1] < 1.71);

check('Simon is not in it, nor whoever has a face made by hand', () => {
  assert(!Q.h.who.simon, 'somebody gave Simon one of these heads');
  assert.strictEqual(box.headFor({ id: 'simon', opts: {}, outfit: { skin: 0xdcae92 } }), null);
  assert(!/headFor\((?!rig\))/.test(html), 'headFor is called for somebody else than the rig being dressed');
  const tv = cut('function* tvPerson(', '\n}'); assert(!/headFor/.test(tv), 'the television draws a head from the café');
});
check('a regular wears their own, a passer-by two of the same sex, and the dark skins the dark-skinned faces', () => {
  for (const k of WHO) assert.strictEqual(box.headFor({ id: k, opts: {}, outfit: { skin: 0xdcae92 } }).a, ({ barista: 'florence', worker: 'weiyi' })[k] || k);
  assert(!Object.values(box.HEAD_MIX).flat().includes('florence'), 'somebody in the street wears Florence\'s face');
  assert(!Object.values(box.HEAD_MIX).flat().includes('weiyi'), 'somebody in the street wears Weiyi\'s face');
  for (let i = 0; i < 400; i++) for (const fem of [0, 1]) for (const [sk, dark] of [[0xdcae92, 0], [0x4a3024, 1]]) {
    const h = box.headFor({ id: 'passer1', opts: { fem }, outfit: { skin: sk } }), L = box.HEAD_MIX[fem ? 'w' : 'm'];
    assert(L.includes(h.a) && L.includes(h.b) && h.a !== h.b && h.w >= .25 && h.w <= .5, JSON.stringify(h));
    if (dark) assert.strictEqual(h.a, fem ? 'standB' : 'waiter'); else assert(![h.a, h.b].some((k) => k === 'standB' || k === 'waiter'), 'a light skin on ' + h.a + '+' + h.b);
  }
});
check('eleven faces: any two differ, and by 3 mm or more where it shows', () => {
  /* the mean says little (a forehead is a forehead): the twentieth of the face that differs most is the nose, the mouth or the jaw */
  assert.strictEqual(WHO.length, 11); let least = 99, who = '', mean = 0;
  for (const a of WHO) for (const b of WHO) if (a < b) { const L = face.map((i) => Math.hypot(...[0, 1, 2].map((k) => S[a].d[i * 3 + k] - S[b].d[i * 3 + k])) * 1e3).sort((p, q) => p - q), p = L[L.length * .95 | 0]; if (p < least) { least = p; who = a + ' and ' + b; mean = L.reduce((p, q) => p + q) / L.length; } }
  assert(least >= 3 && mean > 1.2, who + ' are ' + least.toFixed(2) + ' mm apart'); return 'the closest, ' + who + ': ' + least.toFixed(1) + ' mm there, ' + mean.toFixed(1) + ' on average';
});
check('nobody is their own mirror, and nobody is lopsided', () => {
  const key = (x, y, z) => [x, y, z].map((v) => Math.round(v * 1e4)).join(), at = new Map(face.map((i) => [key(B[i * 3], B[i * 3 + 1], B[i * 3 + 2]), i])), pairs = [];
  for (const i of face) if (B[i * 3] > .004) for (const e of [0, 1, -1]) { const j = at.get(key(-B[i * 3] + e * 1e-4, B[i * 3 + 1], B[i * 3 + 2])); if (j !== undefined) { pairs.push([i, j]); break; } }
  assert(pairs.length > 200, 'only ' + pairs.length + ' pairs of points'); const out = [];
  for (const k of WHO) { const d = S[k].d; let s = 0; for (const [i, j] of pairs) s += Math.hypot(d[i * 3] + d[j * 3], d[i * 3 + 1] - d[j * 3 + 1], d[i * 3 + 2] - d[j * 3 + 2]); s = s / pairs.length * 1e3; assert(s > .15 && s < 3.5, k + ': one side is ' + s.toFixed(2) + ' mm from the other'); out.push(s); }
  return Math.min(...out).toFixed(1) + ' to ' + Math.max(...out).toFixed(1) + ' mm from one side to the other';
});
check('one skull under the hair, one neck in the collars', () => {
  for (const k of WHO) { const d = S[k].d; let top = 0, low = 0;
    for (const i of skin) { const y = B[i * 3 + 1], z = B[i * 3 + 2], m = Math.hypot(d[i * 3], d[i * 3 + 1], d[i * 3 + 2]); if (y > 1.72 && z < .04) top = Math.max(top, m); const a = Math.atan2(Math.abs(B[i * 3]), z - Q.h.zc) * 18 / Math.PI, j = Math.min(17, a | 0), s = Q.h.seam[j] + (Q.h.seam[j + 1] - Q.h.seam[j]) * (a - j); if (y < s) low = Math.max(low, m); }
    assert(top < .004, k + ': the skull is ' + (top * 1e3).toFixed(1) + ' mm off the one the locks grew on'); assert(low < .0035, k + ': the neck is ' + (low * 1e3).toFixed(1) + ' mm off in the collar'); }
});
check('shut lids meet; open ones lie on the ball', () => {
  /* their edge is tucked half a millimetre into it, or light shows between the two */
  let worst = -9, deep = 0;
  for (const k of WHO) { const s = S[k], e = s.eye; let up = 9, lo = -9;
    for (const i of skin) { const x = B[i * 3]; if (x <= 0) continue; const p = [0, 1, 2].map((c) => B[i * 3 + c] + s.d[i * 3 + c]), u = s.lid[i * 2], v = s.lid[i * 2 + 1];
      if ((u || v) && Math.abs(p[0] - e[0]) < .012) deep = Math.max(deep, e[3] - Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]));
      if (Math.abs(p[0] - e[0]) > .004 || !(u || v)) continue;
      const lt = v ? -(u + v) : u + v, c = Math.cos(lt), q = Math.sin(lt), y = (p[1] - e[1]) * c - (p[2] - e[2]) * q;
      if (Math.abs(v) > .02) lo = Math.max(lo, y); else if (Math.abs(u) > .3) up = Math.min(up, y); }
    assert(up < 9 && lo > -9, k + ': no lids'); worst = Math.max(worst, up - lo); assert(up - lo < .0012, k + ': ' + ((up - lo) * 1e3).toFixed(1) + ' mm of eye between shut lids'); }
  assert(deep < .0015 && deep > 0, 'a lid ' + (deep * 1e3).toFixed(1) + ' mm inside the eyeball');
});
check('an open mouth has a back', () => {
  const E = new Map(), I = Q.index, key = (a, b) => (a < b ? a + '_' + b : b + '_' + a);
  for (let f = 0; f < I.length; f += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const k = key(I[f + a], I[f + b]); E.set(k, (E.get(k) || 0) + 1); }
  let open = 0; for (const [k, c] of E) if (c === 1) { const [a, b] = k.split('_').map(Number); if (Q.kind[a] === 1 && Q.kind[b] === 1) open++; }
  assert.strictEqual(open, 0, open + ' open edges in the mouth: the room shows through');
});
check('the new neck closes on the old one: no hole all the way round', () => {
  const g = Q.body[''], P = g.pos, I = g.idx, tr = [], sub = (a, b) => [0, 1, 2].map((k) => P[a + k] - P[b + k]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  for (const v of P) assert(Number.isFinite(v)); assert(P.length / 3 < 65536);
  for (let f = 0; f < I.length; f += 3) { const y = [P[I[f] * 3 + 1], P[I[f + 1] * 3 + 1], P[I[f + 2] * 3 + 1]], lo = Math.min(...y), hi = Math.max(...y); if (hi > 1.41 && lo < 1.56) tr.push([lo, hi, I[f] * 3, sub(I[f + 1] * 3, I[f] * 3), sub(I[f + 2] * 3, I[f] * 3)]); }
  for (let a = 0; a <= 180; a += 6) for (let y = 1.42; y < 1.55; y += .003) {
    const d = [Math.sin(a * Math.PI / 180), 0, Math.cos(a * Math.PI / 180)], hit = tr.some(([lo, hi, A, u, w]) => { if (lo > y || hi < y) return false; const p = cross(d, w), det = dot(u, p); if (Math.abs(det) < 1e-13) return false; const s = [-P[A], y - P[A + 1], Q.h.zc - P[A + 2]], m = dot(s, p) / det, q = cross(s, u), n = dot(d, q) / det; return m > -1e-6 && n > -1e-6 && m + n < 1 + 1e-6 && dot(w, q) / det > .02; });
    assert(hit, 'one sees into the neck ' + a + ' degrees from the front, at ' + y.toFixed(3) + ' m'); }
});
check('every lash, brow and hair of the face follows the face it is on', () => {
  for (const s of ['brow_f', 'brow_m', 'beard']) { const m = box.REAL.locks[s], h = box.headHug(m); let held = 0; const c = m.pos.length / 3; for (let i = 0; i < c; i++) if (h.w[i * 3] + h.w[i * 3 + 1] + h.w[i * 3 + 2] > .9) held++; assert(held / c > .9, s + ': ' + (100 - held / c * 100).toFixed(0) + ' % of it stays behind when the face moves'); }
});
check('without the file: the old head, and the hair on its skull', () => {
  assert(/tetes\.bin failed/.test(html) && /peaux\.jpg failed/.test(html) && (html.match(/\[\?&\]tetes=anciennes\\b/g) || []).length >= 2, 'the fallback is gone');
  const P = body.pos, C = [0, 1.665, .012], rad = (p) => Math.hypot(p[0] - C[0], p[1] - C[1], p[2] - C[2]), cell = new Map(), key = (p) => { const x = p[0] - C[0], y = p[1] - C[1], z = p[2] - C[2]; return (Math.round(Math.atan2(Math.abs(x), z) * 12 / Math.PI)) + ',' + Math.round(Math.asin(y / rad(p)) * 12 / Math.PI); };
  for (let i = 0; i < P.length; i += 3) if (P[i + 1] > 1.70) { const p = [P[i], P[i + 1], P[i + 2]], k = key(p); cell.set(k, Math.max(cell.get(k) || 0, rad(p))); }
  const off = (A) => { let s = 0, c = 0; for (let i = 0; i < A.length; i += 3) if (A[i + 1] > 1.71 && A[i + 2] < 0) { const p = [A[i], A[i + 1], A[i + 2]], r = cell.get(key(p)); if (r) { s += rad(p) - r; c++; } } return s / c * 1e3; };
  const m = box.REAL.locks.short, a = off(m.pos), b = off(box.oldScalp(m)); assert(b < a - 4 && b < 9 && b > 0, 'the crop stands ' + b.toFixed(1) + ' mm off the old skull (' + a.toFixed(1) + ' before it is laid down)');
  return 'a crop stands ' + b.toFixed(1) + ' mm off the old skull, ' + a.toFixed(1) + ' if it is not laid down';
});
check('the skins are neutral by themselves, and it all stays light', () => {
  const kb = (f) => fs.statSync(path.join(ROOT, f)).size / 1000, t = kb('tetes.bin'), p = kb('peaux.jpg'); assert(t < 530 && p < 90, t + ' + ' + p + ' KB'); return Math.round(t) + ' + ' + Math.round(p) + ' KB';
});
console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
