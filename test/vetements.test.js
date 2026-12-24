/* Clothes that end where they should, skins and hair that go together.
 *
 *     node test/vetements.test.js
 *
 * It runs the REAL parsePeople() out of index.html on the real people.bin (rigidSkull, the tidied
 * edges, the hem line, the lighter level included) and measures what the characters audit found by
 * eye on 2026-12-23 (lot 1, "réparations visibles"):
 *
 *   1. a top stops on one line. Tops ended anywhere from .84 to .96 m, sank into the trousers and
 *      came back out as torn strips; the cut is per pixel, so what is measured is the height at
 *      which it crosses each triangle, on both levels of detail (a clamped corner bends it);
 *   2. open edges do not zigzag: necklines, cuffs and trouser hems;
 *   3. an edge stands clear of the skin, and a collar still does when the head has turned;
 *   4. nothing at the belt follows a thigh, or the hem is pulled into a point on every stool;
 *   5. the trousers reach the shoe;
 *   6. the rewritten weights are still weights;
 *   7. no hard step in the height of a fold or of the cloth (white dashes along every sleeve);
 *   8. shoes are leather, not chalk; nobody has grey eyes (Simon's choice); a walk-on's hair and
 *      eyes go with their skin; no skin is so light that the window burns it out.
 *
 * Points 1 to 5 are asserted on the file as shipped too, the other way round: a test that cannot
 * see the defect cannot guard against it. A rebuild of people.bin brings every one of them back.
 *
 * What only a picture shows is in tools/vues/personnages.js.
 *
 * No dependencies, no runner. Exit code 0 means green.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(process.env.VC_INDEX || path.join(root, 'index.html'), 'utf8');
const cut = (from, to) => {
  const a = html.indexOf(from), b = html.indexOf(to, a);
  assert(a > 0 && b > a, 'block not found in index.html: ' + from);
  return html.slice(a, b);
};

// ---- the page's own code ----------------------------------------------------------------------
const buf = fs.readFileSync(path.join(root, 'people.bin'));
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
const smooth01 = /const smooth01=.*;/.exec(html);
assert(smooth01, 'smooth01 not found');
const code = cut('function parsePeople(buf){', '\nfunction outfitFor(rig){') + '\n' + smooth01[0];
const load = (tidy) => {
  const box = { REAL: {}, Math, Map, performance, TextDecoder, console };
  vm.createContext(box);
  vm.runInContext(code + (tidy ? '' : '\ntidyClothes=function(){};') +
    '\nthis.run=parsePeople;this.lines=typeof TOP_HEM==="undefined"?null:{TOP_HEM,HEM_RANGE,jacketHem};this.vertexGrid=vertexGrid;', box);
  box.run(ab.slice(0)); // a copy each: the skin weights are views on the file, rewritten in place
  return box;
};
assert(/function tidyClothes\(/.test(html), 'tidyClothes is gone from index.html: the clothes are the file\'s own again');
const page = load(true), file = load(false);
const M = page.REAL.meshes, F = file.REAL.meshes, B = page.REAL.hdr.bones;
const { TOP_HEM, HEM_RANGE, jacketHem } = page.lines;
const TOPS = ['tee', 'shirt', 'sweater'], LODS = ['', '@1'];

let failed = 0;
const test = (name, f) => {
  try { const r = f(); console.log('ok   ' + name + (r ? '  (' + r + ')' : '')); }
  catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); }
};
const mm = (v) => (v * 1000).toFixed(1) + ' mm';
const share = (m, i, re) => { let w = 0; for (let k = 0; k < 4; k++) if (re.test(B[m.si[i * 4 + k]])) w += m.sw[i * 4 + k]; return w / 255; };

// ---- open edges, as loops ----------------------------------------------------------------------
function loops(m) {
  const E = new Map(), I = m.idx, next = new Map();
  for (let f = 0; f < I.length; f += 3) for (let k = 0; k < 3; k++) {
    const a = I[f + k], b = I[f + (k + 1) % 3], q = Math.min(a, b) * 65536 + Math.max(a, b);
    E.set(q, (E.get(q) || 0) + 1);
  }
  E.forEach((c, q) => { if (c !== 1) return; const a = Math.floor(q / 65536), b = q % 65536;
    for (const [u, v] of [[a, b], [b, a]]) { if (!next.has(u)) next.set(u, []); next.get(u).push(v); } });
  return next;
}
/* how far each edge vertex stands off the middle of its two neighbours, against their distance */
function zigzag(m, keep) {
  let s = 0, n = 0;const P = m.pos;
  loops(m).forEach((v, i) => {
    if (v.length !== 2 || !keep(P[i * 3], P[i * 3 + 1], i)) return;
    const [a, b] = v, L = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
    if (L < 1e-4) return;
    s += Math.hypot(...[0, 1, 2].map((k) => (P[a * 3 + k] + P[b * 3 + k]) / 2 - P[i * 3 + k])) / L; n++;
  });
  return { v: s / n, n };
}
/* an edge vertex's height over the nearest skin, along the skin's own normal; null if clear of it */
function overSkin(skin, P, i) {
  const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
  let d2 = 4e-4, j = -1;
  skin.each(x, y, z, (v) => {
    const q = (skin.pos[v * 3] - x) ** 2 + (skin.pos[v * 3 + 1] - y) ** 2 + (skin.pos[v * 3 + 2] - z) ** 2;
    if (q < d2) { d2 = q; j = v; }
  });
  if (j < 0) return null;
  return { j, e: [x, y, z].reduce((a, c, k) => a + (c - skin.pos[j * 3 + k]) * skin.nor[j * 3 + k], 0) };
}
const isNeck = (x, y) => y > 1.38 && Math.abs(x) < 0.16;
if (process.env.PROBE) { eval(fs.readFileSync(process.env.PROBE, 'utf8')); process.exit(0); }

// ---- 1. one hem line ---------------------------------------------------------------------------
test('a top stops on one line, on both levels of detail', () => {
  let worst = 0;
  for (const g of [...TOPS, 'blazer']) for (const l of LODS) {
    const m = M[g + l], H = m.hem, P = m.pos, line = (z) => (g === 'blazer' ? jacketHem(z) : TOP_HEM);
    assert(H && H.length === P.length / 3, g + l + ': no hem distances');
    let n = 0;
    for (let f = 0; f < m.idx.length; f += 3) {
      assert(Math.max(H[m.idx[f]], H[m.idx[f + 1]], H[m.idx[f + 2]]) >= 0, g + l + ' draws a triangle wholly below its hem');
      for (let k = 0; k < 3; k++) {
        const a = m.idx[f + k], b = m.idx[f + (k + 1) % 3];
        if (!(H[a] < 0 && H[b] >= 0)) continue;
        const t = H[a] / (H[a] - H[b]), y = P[a * 3 + 1] + (P[b * 3 + 1] - P[a * 3 + 1]) * t, z = P[a * 3 + 2] + (P[b * 3 + 2] - P[a * 3 + 2]) * t;
        worst = Math.max(worst, Math.abs(y - line(z))); n++;
        assert(Math.abs(y - line(z)) < (g === 'blazer' ? 0.012 : 0.002), g + l + ': the cut is ' + mm(y - line(z)) + ' off its line');
      }
    }
    assert(n > 20, g + l + ': only ' + n + ' edges cross the hem');
  }
  // the control: the file's own hems wander over centimetres
  const y = [];loops(F.sweater).forEach((v, i) => { if (F.sweater.pos[i * 3 + 1] < 1 && share(F.sweater, i, /^(shoulder|elbow|wrist)/) < .1) y.push(F.sweater.pos[i * 3 + 1]); });
  assert(Math.max(...y) - Math.min(...y) > 0.05, 'the file has straight hems now: this test guards nothing');
  return 'at most ' + mm(worst);
});

// ---- 2. edges without teeth ---------------------------------------------------------------------
test('necklines, cuffs and trouser hems do not zigzag', () => {
  let worst = 0;
  for (const l of LODS) {
    for (const g of TOPS) {
      const v = zigzag(M[g + l], isNeck).v, c = zigzag(M[g + l], (x, y, i) => share(M[g + l], i, /^(shoulder|elbow|wrist)/) > 0.5).v;
      assert(v < (l ? 0.075 : 0.032), g + l + ': neckline ' + v.toFixed(3));
      assert(c < (l ? 0.1 : 0.065), g + l + ': cuff ' + c.toFixed(3));
      if (!l) worst = Math.max(worst, v);
    }
    const t = zigzag(M['trousers' + l], (x, y) => y < 0.2).v;
    assert(t < (l ? 0.08 : 0.045), 'trousers' + l + ': hem ' + t.toFixed(3));
  }
  const was = zigzag(F.sweater, isNeck).v;
  assert(was > 0.045, 'the file has a smooth neckline now: this test guards nothing');
  return 'neckline ' + worst.toFixed(3) + ', ' + was.toFixed(3) + ' in the file';
});

// ---- 3. clear of the skin -----------------------------------------------------------------------
test('a neckline stands clear of the skin, and moves with it', () => {
  let low = 1, off = 0, was = 1;
  for (const l of LODS) for (const g of TOPS) {
    const skin = page.vertexGrid(M['body' + l]), m = M[g + l];
    loops(m).forEach((v, i) => {
      if (m.pos[i * 3 + 1] < 1.38) return;
      const s = overSkin(skin, m.pos, i);if (!s) return;
      low = Math.min(low, s.e);
      if (m.pos[i * 3 + 1] > 1.4) off = Math.max(off, Math.abs(share(m, i, /^(neck|head)$/) - share(M['body' + l], s.j, /^(neck|head)$/)));
    });
    const fs0 = file.vertexGrid(F['body' + l]);
    loops(F[g + l]).forEach((v, i) => { if (F[g + l].pos[i * 3 + 1] < 1.38) return;const s = overSkin(fs0, F[g + l].pos, i);if (s) was = Math.min(was, s.e); });
  }
  assert(low > 0.0015, 'an edge is ' + mm(low) + ' from the skin');
  assert(off < 0.12, 'an edge and the skin under it differ by ' + off.toFixed(2) + ' in what the neck moves');
  assert(was < -0.005, 'the file keeps its edges off the skin now: this test guards nothing');
  return 'at least ' + mm(low) + ', ' + mm(was) + ' in the file';
});

// ---- 4 and 5. belt and trousers ------------------------------------------------------------------
test('nothing at the belt follows a thigh', () => {
  const most = (m) => { let t = 0;for (let i = 0; i < m.pos.length / 3; i++) if (m.pos[i * 3 + 1] > 0.95 && m.pos[i * 3 + 1] < 1.05) t = Math.max(t, share(m, i, /^hip/));return t; };
  for (const l of LODS) for (const g of [...TOPS, 'blazer', 'trousers']) assert(most(M[g + l]) < 0.02, g + l + ': ' + most(M[g + l]).toFixed(2));
  assert(most(F.shirt) > 0.3, 'the file does it already: this test guards nothing');
  return (most(F.shirt) * 100).toFixed(0) + ' % in the file';
});
test('the trousers reach the shoe', () => {
  const low = (m) => { let y = 1;for (let i = 1; i < m.pos.length; i += 3) y = Math.min(y, m.pos[i]);return y; };
  for (const l of LODS) assert(low(M['trousers' + l]) < 0.065, 'trousers' + l + ' stop at ' + mm(low(M['trousers' + l])));
  assert(low(F.trousers) > 0.075, 'the file does it already: this test guards nothing');
  return mm(low(M.trousers)) + ' from the floor, ' + mm(low(F.trousers)) + ' in the file';
});
test('no hip skin is left to show through the trousers', () => {
  for (const l of LODS) assert(M['body' + l].legs && M['body' + l].legs.some((v) => v), 'body' + l + ': no leg mask');
});

// ---- 6. weights ------------------------------------------------------------------------------------
test('the rewritten weights add up to 255', () => {
  for (const n in M) if (!/^hair/.test(n)) for (let i = 0; i < M[n].pos.length / 3; i++) {
    let s = 0;for (let k = 0; k < 4; k++) { s += M[n].sw[i * 4 + k];assert(M[n].si[i * 4 + k] < B.length, n + ': bone out of range'); }
    assert.strictEqual(s, 255, n + ' vertex ' + i + ': ' + s);
  }
});

// ---- 7. the shader -----------------------------------------------------------------------------------
test('no hard step in the height of the cloth', () => {
  // colours may step (a stitch, the shade under a chin); a height may not: its slope is taken on screen
  const src = cut('float hh=0.,bs=0.,fo9=', 'normal=normalize(abs(bDet)*normal-bGr)').replace(/\/\*[\s\S]*?\*\//g, '');
  const hard = src.match(/(^|[^h])step\([^)]*\)/g);
  assert(!hard, 'step() is back: ' + (hard || []).join(' '));
  assert(/if\(vEdge<0\.&&vKind>\.5&&!K\(6\)\)discard;/.test(html), 'the hem line is not cut any more');
});

// ---- 8. colours ----------------------------------------------------------------------------------------
const lin = (v) => { v /= 255;return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const ch = (h) => [h >> 16 & 255, h >> 8 & 255, h & 255];
const lum = (h) => { const [r, g, b] = ch(h).map(lin);return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const table = (name) => { const m = new RegExp('const ' + name + '=([\\[{][\\s\\S]*?[\\]}]);').exec(html);assert(m, name + ' not found');return vm.runInNewContext('(' + m[1] + ')'); };
test('shoes are leather, and linearised', () => {
  for (const [up, sole] of table('REAL_SHOES')) {
    assert(lum(up) < 0.09, 'a pale shoe: ' + up.toString(16));
    assert(lum(sole) < lum(up), 'a sole lighter than its shoe: ' + sole.toString(16));
  }
  assert(/UP=rgb\(lin\(SHOE\[0\]\)\)/.test(html) && /SHOE=PAIR\?PAIR\.slice\(1\):out\.shoe/.test(html), 'the shoes are handed over raw again: they come out three times too light');
});
test('nobody has grey eyes, and hair and eyes go with the skin', () => {
  const pool = table('REAL_SKIN_POOL'), hair = table('REAL_SKIN_HAIR'), eye = table('REAL_SKIN_EYE'), hp = table('REAL_HAIR_POOL');
  assert(hair.length === pool.length && eye.length === pool.length, 'one list of hair and one of eyes for each skin');
  const eyes = [].concat(...eye), own = html.match(/\beye:0x[0-9a-f]{6}/g) || [];
  assert(own.length >= 9, 'the regulars\' own eyes: ' + own.length);
  own.forEach((t) => eyes.push(parseInt(t.slice(6), 16)));
  for (const e of eyes) { const c = ch(e), s = (Math.max(...c) - Math.min(...c)) / Math.max(...c);assert(s > 0.3, 'grey eyes: ' + e.toString(16)); }
  pool.forEach((sk, i) => {
    hair[i].forEach((h) => assert(hp[h] !== undefined, 'no such hair: ' + h));
    if (lum(sk) > 0.3) return;
    eye[i].forEach((e) => assert(ch(e)[0] > ch(e)[2], 'blue eyes on ' + sk.toString(16)));
    if (lum(sk) < 0.15) hair[i].forEach((h) => assert(lum(hp[h]) < 0.02, 'light hair on ' + sk.toString(16)));
  });
});
test('no skin is light enough to burn out at the window', () => {
  const all = table('REAL_SKIN_POOL').concat(Object.values(table('REAL_SKIN')));
  const top = Math.max(...all.map(lum));
  assert(top < 0.58, 'the lightest skin is at ' + top.toFixed(2));
  return 'lightest ' + top.toFixed(2);
});

console.log(failed ? '\n' + failed + ' failed' : '\nall green');
process.exit(failed ? 1 : 0);
