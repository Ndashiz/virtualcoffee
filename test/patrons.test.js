/* Clothes cut from patterns (characters audit, lot 7): vetements.bin, plis.webp, and what the page makes of them.
 *
 *   node test/patrons.test.js
 *
 *   1. the file: every garment in two weights, every weight sums to 255, every index in range;
 *   2. no web under a raised arm: no triangle ties a sleeve to a flank (the lighter mesh once read the wrong side);
 *   3. a cloth is clear of the body, and what is folded for a seat stays within what the file can say;
 *   4. the shirt goes in, the trousers give way under a tee and a sweater;
 *   5. shoes are shoes: a sole, a heel or a rubber wall, laces where there are laces, leather apart from canvas;
 *   6. the colours are nobody's business: no clothes colour changed since the lot, the scarf included;
 *   7. Simon keeps his own coat and shirt, and the old Simon is dressed as he always was;
 *   8. without the files the old clothes are worn; on a phone the small picture is read;
 *   9. what it weighs.
 */
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let bad = 0;
const check = (n, f) => { try { const r = f(); console.log('  ok  ' + n + (r ? ' — ' + r : '')); } catch (e) { bad++; console.log('FAIL  ' + n + '\n      ' + e.message); } };
const open = (f, magic) => {
  const b = fs.readFileSync(path.join(ROOT, f)), a = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), l = new DataView(a).getUint32(4, true);
  if (magic) assert.strictEqual(b.toString('latin1', 0, 4), magic);
  const h = JSON.parse(Buffer.from(a, 8, l).toString()), T = { i2: Int16Array, u2: Uint16Array, u1: Uint8Array, i1: Int8Array, f4: Float32Array };
  return { h, get: (k) => { const c = h.chunks[k]; assert(c, 'no ' + k); return new T[c.t](a.slice(8 + l + c.off, 8 + l + c.off + c.n * T[c.t].BYTES_PER_ELEMENT)); } };
};
const V = open('vetements.bin', 'VCV1'), P = open('people.bin'), BN = P.h.bones, G = V.h.garments, WHAT = Object.keys(G);
const at = (g, l) => { const q = V.get(g + '.' + l + '.pos'), o = G[g]; return Float32Array.from(q, (v, i) => o.lo[i % 3] + (v + 32768) / 65535 * o.span[i % 3]); };
const idx = (g, l) => V.get(Object.keys(V.h.chunks).find((k) => k.startsWith(g + '.' + l + '.') && /(idx|index|tri)$/.test(k)));
const TOPS = ['tee', 'sweater', 'shirt'], SHOES = ['sneaker', 'derby', 'boot', 'loafer'];
const arms = (g, l) => { const si = V.get(g + '.' + l + '.si'), sw = V.get(g + '.' + l + '.sw'), n = si.length / 4, a = new Float32Array(n);
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) if (/^(shoulder|elbow|wrist)/.test(BN[si[i * 4 + k]])) a[i] += sw[i * 4 + k] / 255; return a; };

check('ten garments, each in two weights, and they hold together', () => {
  assert.deepStrictEqual(WHAT.slice().sort(), ['apron', 'bib', 'boot', 'derby', 'loafer', 'shirt', 'sneaker', 'sweater', 'tee', 'trousers']);
  for (const g of WHAT) for (const l of [0, 1]) {
    const p = at(g, l), n = p.length / 3, sw = V.get(g + '.' + l + '.sw'), si = V.get(g + '.' + l + '.si'), t = idx(g, l);
    assert(n > 200 && t.length % 3 === 0 && t.length / 3 === G[g].tris[l], g + ' ' + l + ': ' + n + ' points, ' + t.length / 3 + ' triangles');
    for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < 4; k++) s += sw[i * 4 + k]; assert.strictEqual(s, 255, g + ' weights'); }
    for (const i of t) assert(i < n, g + ' index out of range');
    for (const b of si) assert(b < BN.length, g + ' bone out of range');
  }
});
check('no triangle ties a sleeve to a flank', () => {
  let most = 0;
  for (const g of TOPS) for (const l of [0, 1]) {
    const a = arms(g, l), t = idx(g, l), p = at(g, l); let n = 0;
    for (let f = 0; f < t.length; f += 3) { const q = [a[t[f]], a[t[f + 1]], a[t[f + 2]]]; if (Math.max(...q) - Math.min(...q) > .75 && Math.max(p[t[f] * 3 + 1], p[t[f + 1] * 3 + 1]) < 1.25) n++; }
    most = Math.max(most, n); assert(n <= 6, g + ' ' + l + ': ' + n + ' of them, a web under the raised arm');
  }
  return 'at most ' + most;
});
check('the trousers stand clear of the legs, and nothing is asked past what the file can say', () => {
  assert(V.h.dmax === .05);
  for (const g of [...TOPS, 'trousers']) { const d = V.get(g + '.0.d'); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); assert(m > 30, g + ' does not change when its wearer sits'); }
  const p = at('trousers', 0); let r = 0, n = 0;
  for (let i = 0; i < p.length; i += 3) if (p[i + 1] > .3 && p[i + 1] < .4 && p[i] > 0) { r = Math.max(r, p[i]); n++; }
  assert(n > 40 && r > .165, 'a leg as narrow as the calf: ' + r);
  return 'a leg ' + Math.round((r - .105) * 2000) + ' mm wide at the calf';
});
check('the shirt goes in, a tee and a sweater hang over', () => {
  const low = (g) => { const p = at(g, 0); let y = 9; for (let i = 1; i < p.length; i += 3) if (Math.abs(p[i - 1]) < .12) y = Math.min(y, p[i]); return y; };
  assert(low('shirt') > .93, 'a shirt tail below the belt: ' + low('shirt')); assert(low('tee') < .95 && low('sweater') < .95, 'a tee that stops at the belt');
  assert(V.get('trousers.0.inn').some((v) => v > 60), 'the waist does not give way');
  assert(/loose=!!WD&&!!M\[out\.top\]&&M\[out\.top\]\.worn&&out\.top!=="shirt"/.test(html));
});
check('four pairs: soles, laces, leather and canvas', () => {
  for (const g of SHOES) {
    const s = V.get(g + '.0.slot'), p = at(g, 0), u = V.get(g + '.0.sub'); let sole = 9, up = 0;
    s.forEach((k, i) => { if (k === 7) sole = Math.min(sole, p[i * 3 + 1]); else up = Math.max(up, p[i * 3 + 1]); });
    assert(sole < .02, g + ' floats: ' + sole); assert(up > .06, g + ' has no upper');
    assert.strictEqual(s.includes(9), g === 'sneaker' || g === 'derby', g + ' laces');
    assert(u.includes(g === 'sneaker' ? 5 : 4), g + ' is in the wrong stuff');
  }
  const pool = html.match(/const REAL_PAIR_POOL=(\[\[.*?\]\]);/)[1]; assert(new Set(eval(pool).map((q) => q[0])).size === 4, 'the passers-by wear fewer than four models');
});
check('no colour of clothes changed', () => {
  /* the barista is Florence since 2026-12-27: her oatmeal jumper, off her portrait, for the green tee;
     the worker is Weiyi since 2026-12-30: his black jacket, off his photo */
  const had = { standA: ['7d3b3b', '4a3b28'], standB: ['51606e', '17171b'], standC: ['9a7a22', '24282d'], barista: ['a39782', '18181b'], worker: ['0b0c0e', '3a3a30'], drinker: ['3d291f', '4b4440'], reader: ['9c7447', '1c2a44'] };
  for (const k in had) assert(html.includes('makeAgent("' + k + '",') && new RegExp('makeAgent\\("' + k + '","\\w+",\\{shirt:0x' + had[k][0] + ',pants:0x' + had[k][1]).test(html), k + ' was given another colour');
  assert(/shirt:0xbdbab3,pants:0x2b2e37/.test(html), 'Simon');
  assert(/FOLD_AO(?:\*wT)?\)\*\(K\(3\)\?1\.055:K\(1\)\?1\.09:1\.035\)/.test(html), 'the hollow of the folds is no longer made up for: the clothes come out 5 % darker');
});
check('Simon keeps his coat and shirt; the old one, everything', () => {
  assert(/mine=n=>!!\(WD&&WD\.g\[n\]&&\(rig\.id!=="simon"\|\|n===out\.bottom\|\|n===out\.shoes\)\)/.test(html), 'he was given somebody else\'s shirt');
  const i = html.indexOf('function adoptSimon('), j = html.indexOf('function simonOwnBody(');
  assert(i > 0 && html.slice(i, j).includes('rig.wear=true'), 'the new trousers must come with his own body');
  /* and nowhere else, but for the instant his skin is made, which has to know (fluidity, 2026-12-28) */
  const k = html.indexOf('function simonSkins('), skins = html.slice(k, i);
  assert(k > 0 && k < i && /rig\.wear=true;[\s\S]*realMaterial\(rig\);rig\.wear=was;/.test(skins) && html.split('rig.wear=true').length === 3, 'the trousers are said to be there before they are');
  assert(/simon=ancien/.test(html) && fs.existsSync(path.join(ROOT, 'people/simon/coiffure.npz')), 'the old Simon is gone');
  assert(/#ifdef SIMON2\n#define WORN 5\.5/.test(html), 'his coat is shaded like a cut garment');
});
check('without the files, the old clothes; on a phone, the small picture', () => {
  assert(/vetements\.bin failed/.test(html) && /vetements=anciens/.test(html)); assert(/plis-1k\.webp/.test(html) && /plis\.webp/.test(html));
});
check('what it weighs', () => {
  const k = (f) => fs.statSync(path.join(ROOT, f)).size / 1024, v = k('vetements.bin'), a = k('plis.webp'), b = k('plis-1k.webp');
  assert(v < 2000 && a < 260 && b < 110, [v, a, b].map(Math.round).join(', '));
  const near = G.shirt.tris[0] + G.trousers.tris[0] + G.derby.tris[0]; assert(near < 21000, near + ' triangles on one person');
  return Math.round(v) + ' KB of clothes, ' + Math.round(a) + ' of folds (' + Math.round(b) + ' on a phone), ' + near + ' triangles at most';
});
if (bad) { console.log('\n' + bad + ' failed'); process.exit(1); } else console.log('\nall good');
