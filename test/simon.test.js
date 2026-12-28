/* Simon's own body (characters audit, lot 4).
 *
 *     node test/simon.test.js
 *
 * He alone does not wear the cast's body: simon.bin and two pictures, built by people/simon/. This
 * reads the file as the page does and holds what nothing else would notice breaking:
 *
 *   1. the first seventeen bones are the cast's, by name and by height, or every pose misses;
 *   2. the file is whole: weights add up, bones exist, every number is a number;
 *   3. his moustache, goatee and hair are HIS (2026-12-23: the first try lost all three and the
 *      face was nobody's), and his eyes are brown;
 *   4. no finger of the hand that holds the cup is in the cup;
 *   5. what a visitor downloads stays under the audit's caps, and a visit without it still works.
 *
 * No dependencies, no runner. Exit code 0 means green.
 */
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(process.env.VC_INDEX || path.join(root, 'index.html'), 'utf8');
let failed = 0;
const check = (name, f) => { try { const s = f(); console.log('  ok  ' + name + (s ? '  (' + s + ')' : '')); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + e.message); } };

const read = (file, magic) => {
  const b = fs.readFileSync(path.join(root, file)), n = b.readUInt32LE(4);
  if (magic) assert.strictEqual(b.readUInt32LE(0), magic, file + ': bad magic');
  return { b, h: JSON.parse(b.subarray(8, 8 + n).toString('utf8')), at: 8 + n };
};
const S = read('simon.bin', 0x31534356), h = S.h, P = {};
const T = { i1: Int8Array, u1: Uint8Array, i2: Int16Array, u2: Uint16Array, u4: Uint32Array };
for (const k in h.chunks) { const c = h.chunks[k], A = T[c.t]; P[k] = new A(new Uint8Array(S.b.subarray(S.at + c.off, S.at + c.off + c.n * A.BYTES_PER_ELEMENT)).slice().buffer); }
const n = P.kind.length, y = (i) => h.lo[1] + (P.pos[i * 3 + 1] + 32768) / 65535 * h.span[1];

console.log('his skeleton');
check("the cast's seventeen bones come first, and the poses still fit them", () => {
  const cast = ['pelvis', 'spine', 'chest', 'neck', 'head', 'shoulderL', 'elbowL', 'wristL', 'shoulderR', 'elbowR', 'wristR', 'hipL', 'kneeL', 'ankleL', 'hipR', 'kneeR', 'ankleR'];
  assert.deepStrictEqual(h.bones.slice(0, 17), cast);
  for (const [k, v] of Object.entries({ hipR: .855, kneeR: .5025, elbowR: 1.133 })) assert(Math.abs(h.joints[k][1] - v) < .012, k + ' is at ' + h.joints[k][1]);
  assert(Math.abs(h.eye.y - 1.646) < .002, 'the eyes moved: ' + h.eye.y);
  for (const b of h.bones) assert(h.joints[b] || b.startsWith('fore'), 'no place for ' + b);
  return h.bones.length + ' bones';
});
console.log('the file');
check('weights add up to 255, on bones that exist; every triangle has its corners', () => {
  for (let i = 0; i < n; i++) {
    let s = 0; for (let k = 0; k < 4; k++) { s += P.sw[i * 4 + k]; assert(P.si[i * 4 + k] < h.bones.length, 'bone ' + P.si[i * 4 + k]); }
    assert.strictEqual(s, 255, 'vertex ' + i + ' weighs ' + s);
  }
  for (const v of P.index) assert(v < n);
  assert(JSON.stringify(h).indexOf('null') < 0, 'a hole in the header');
  return n + ' points, ' + P.index.length / 3 + ' triangles';
});
console.log('his looks');
check('he has his own hair back: the shell of locks, dark, on this skull', () => {
  let k = 0, lum = 0, top = 0; for (let i = 0; i < n; i++) if (P.kind[i] === 6) { k++; lum += P.col[i * 3] + P.col[i * 3 + 1] + P.col[i * 3 + 2]; top = Math.max(top, y(i)); }
  assert(h.parts.hair > 1000, 'no hair'); assert(lum / k / 3 < 60, 'hair at ' + (lum / k / 3).toFixed(0) + ' of 255: read in the wrong units it was white');
  assert(top > 1.76 && top < 1.86, 'the top of the hair is at ' + top.toFixed(3)); return 'top at ' + top.toFixed(3) + ' m';
});
check('the moustache covers the whole lip and the goatee the chin, both full', () => {
  const src = fs.readFileSync(path.join(root, 'people/simon/s2_peau.py'), 'utf8');
  const nums = (s) => s.match(/-?\d*\.?\d+/g).map(Number), grab = (a, b) => { const i = src.indexOf(a); assert(i >= 0, a); return src.slice(i, src.indexOf(b, i)); };
  const m = grab('def mous(', 'def goat('), X = nums(m.match(/X = \[(.*?)\]/)[1]), [lo, hi] = [...m.matchAll(/np\.interp\(x, X, \[(.*?)\]\)/g)].map((q) => nums(q[1]));
  assert(X[X.length - 1] >= .028, 'it stops short of the corner of the mouth'); assert(Math.max(...hi.map((v, i) => v - lo[i])) > .008, 'a pencil line');
  assert(+src.match(/bm \* \.(\d+)/)[1] >= 75, 'too thin to read across a table');
});
check('his eyes are brown', () => { const c = parseInt(html.match(/simonIris\(0x([0-9a-f]{6})/)[1], 16), r = c >> 16, g = c >> 8 & 255, b = c & 255; assert(r > g * 1.4 && g > b * 1.2, 'not a brown: ' + [r, g, b]); });
console.log('his hands');
check('the hand round the cup touches it and no finger is in the coffee', () => {
  const t = JSON.parse(fs.readFileSync(path.join(root, 'people/simon/tasse.json'), 'utf8')), C = t.cup.o, J = h.joints, W = J.wristR;
  const F = eval('(' + html.slice(html.indexOf('{', html.indexOf('const SIMON_FINGERS=')), html.indexOf('};', html.indexOf('const SIMON_FINGERS=')) + 1) + ')').R;
  const rig = { f1: .0100, f2: .0085, f3: .0088, f4: .0080, f5: .0070 }; let worst = 9;
  const mul = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), app = (A, v) => A.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const rot = (u, a) => { const l = Math.hypot(...u), [q, r, s] = u.map((v) => v / l), c = Math.cos(a), d = Math.sin(a), e = 1 - c; return [[c + q * q * e, q * r * e - s * d, q * s * e + r * d], [r * q * e + s * d, c + r * r * e, r * s * e - q * d], [s * q * e - r * d, s * r * e + q * d, c + s * s * e]]; };
  for (let f = 1; f < 6; f++) {
    let R = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], p = J['f' + f + '1R'].map((v, i) => v - W[i]);
    for (let k = 1; k < 4; k++) {
      R = mul(R, rot(h.flex['f' + f], F[f - 1][k - 1]));
      if (k === 3) break;
      const a = J['f' + f + k + 'R'], b = J['f' + f + (k + 1) + 'R'], q = app(R, b.map((v, i) => v - a[i])).map((v, i) => v + p[i]);
      for (const s of [.33, .67, 1]) {                     /* the cup is a cone 72 mm across at the foot, 100 at the rim */
        const x = p.map((v, i) => v + (q[i] - v) * s - C[i]); if (x[2] > .0395) continue;
        worst = Math.min(worst, Math.hypot(x[0], x[1]) - (.036 + (x[2] + .0575) / .097 * .0142) - rig['f' + f]);
      }
      p = q;
    }
  }
  assert(worst > -.004, 'a finger is ' + (-worst * 1000).toFixed(1) + ' mm inside the cup'); return 'closest ' + (worst * 1000).toFixed(1) + ' mm';
});
console.log('the visit');
check('light enough: under 8 MB on a computer, 3 MB on a phone', () => {
  const z = (f) => fs.statSync(path.join(root, f)).size, pc = z('simon.bin') + z('simon-peau.webp') + z('simon-relief.webp'), tel = z('simon.bin') + z('simon-peau-1k.webp') + z('simon-relief-1k.webp');
  assert(pc < 8e6 && tel < 3e6); return (pc / 1e6).toFixed(2) + ' MB, ' + (tel / 1e6).toFixed(2) + ' MB';
});
check('if the file does not come he keeps the shared body, and ?simon=ancien shows it', () => {
  const cut = (h) => { const i = html.indexOf(h); return html.slice(i, html.indexOf('\n}', i)); };
  assert(/simon=ancien/.test(cut('const SIMON_FILE=')), 'the switch'); assert(/!SIMON_FILE\)return/.test(cut('function simonOwnBody()')) && /\.catch\(/.test(cut('function simonOwnBody()')), 'the fallback');
});
check('his skin knows he is dressed before it is made: that is what folds his trousers', () => {
  const i = html.indexOf('function simonSkins('), t = html.slice(i, html.indexOf('\n}', i)), d = t.indexOf('rig.wear=true'), m = t.indexOf('realMaterial(rig)');
  assert(d > 0 && m > d, 'realMaterial() reads rig.wear: without it the program has no folds (lost once, 2026-12-28)');
});
console.log(failed ? '\n' + failed + ' FAILED' : '\nall green'); process.exit(failed ? 1 : 0);
