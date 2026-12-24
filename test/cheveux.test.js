/* Hair made of locks (characters audit, lot 5): coiffures.bin, and what the page makes of it.
 *
 *   node test/cheveux.test.js
 *
 *   1. SIMON IS NOT IN IT: his curly shell, his brows, his goatee are his own (2026-12-23);
 *   2. every style the page can deal out is in the file, and without the file the shells are there;
 *   3. every lock starts on the scalp, inside the hairline, and none hangs over the face or goes
 *      through the throat; the hairline is the same table in the page and in the generator;
 *   4. nothing stands where the silent disco's headset goes;
 *   5. the page's own parseHair: strips that face outward, weights that add up to 255, a far level
 *      of less than half the triangles; a lock on the skull moves with the head alone;
 *   6. a crop has nothing left at the ear, and the three short cuts are three different things;
 *   7. the shader cuts locks by whole strands, and stops doing it when they are finer than a pixel.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), gen = fs.readFileSync(path.join(ROOT, 'people/coiffures/coiffures.py'), 'utf8');
let bad = 0;
const check = (n, f) => { try { const r = f(); console.log('  ok  ' + n + (r ? ' — ' + r : '')); } catch (e) { bad++; console.log('FAIL  ' + n + '\n      ' + e.message); } };
const raw = fs.readFileSync(path.join(ROOT, 'coiffures.bin')), buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
const pb = fs.readFileSync(path.join(ROOT, 'people.bin')), pn = pb.readUInt32LE(4), P = JSON.parse(pb.slice(8, 8 + pn).toString());
const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); assert(i > 0 && j > i, 'not found in index.html: ' + a); return html.slice(i, j); };
const box = { Math, DataView, Uint8Array, Int8Array, Int16Array, Uint16Array, Float32Array, Int32Array, TextDecoder, JSON, REAL: { hdr: P }, console };
vm.createContext(box);
vm.runInContext('const smooth01=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};' + cut('const HL_AZ=[', 'function dressGeometry(').replace(/^/, 'const DEG0=0;') + cut('const PONY_AT=', '\n}') + '\n}\n' + cut('const HAIR_LO_WIDE=', '/* how far each hair vertex') +
  '\nthis.parseHair=parseHair;this.hairline2El=hairline2El;this.hairDensity=hairDensity;this.HL2_AZ=HL2_AZ;this.HL2_EL=HL2_EL;', box);
box.parseHair(buf);
const L = box.REAL.locks, near = Object.keys(L).filter((k) => !k.endsWith('@1')), hair = near.filter((k) => !/brow|beard/.test(k)), C = [0, 1.665, .012];
const polar = (x, y, z) => { const d = [x - C[0], y - C[1], z - C[2]]; return [Math.atan2(d[0], d[2]) * 180 / Math.PI, Math.asin(d[1] / Math.hypot(...d)) * 180 / Math.PI]; };
const obj = (name) => { const m = new RegExp('const ' + name + '=(\\{[^}]*\\})').exec(html); assert(m, name); return vm.runInNewContext('(' + m[1] + ')'); };
/* the locks of a style: lists of [centre] rows, near level */
const locks = (st) => { const m = L[st], out = []; let cur = null, last = 256; for (let i = 0; i < m.pos.length / 3; i += 2) { const v = m.uva[i * 4 + 1]; if (v === 0 || v < last && last !== 256 || !cur) { cur = []; out.push(cur); } last = v; cur.push([0, 1, 2].map((k) => (m.pos[i * 3 + k] + m.pos[i * 3 + 3 + k]) / 2).concat(m.uva[i * 4 + 2])); } return out; };

check('Simon is not in it: his hair, brows and goatee stay his', () => {
  assert.strictEqual(obj('REAL_HAIR').simon, 'curly'); assert(!L.curly && !/["']?curly["']?\s*=/.test(gen), 'somebody made locks for the curly shell: that is Simon\'s hair');
  assert(/const own=rig\.id==="simon"/.test(html) && /if\(own\)for\(const s of\[-1,1\]\)/.test(html), 'his brows no longer have their own branch');
  assert(/if\(locks&&!lod&&rig\.id!=="simon"\)for\(const n of\[/.test(html), 'the brow and beard reliefs are no longer kept off him');
  assert(P.hair.includes('curly') && /M\["hair_"\+out\.hair\]/.test(html), 'the shells are no longer the fallback');
});
check('every style the page deals out is there, near and far', () => {
  const pools = [...html.matchAll(/hair:"(\w+)"/g)].map((m) => m[1]).concat(Object.values(obj('REAL_HAIR')));
  for (const s of new Set(pools)) if (s !== 'curly') assert(L[s] && L[s + '@1'], 'no locks for "' + s + '"');
  for (const s of P.hair) if (s !== 'curly') assert(L[s], s + ' is a shell with no locks');
  return hair.map((s) => s + ' ' + L[s].idx.length / 3).join(', ') + ' triangles; ' + Math.round(raw.length / 1000) + ' KB';
});
check('one hairline: the page and the generator have the same table', () => {
  const t = (n) => JSON.parse('[' + new RegExp('^' + n + ' = \\[([^\\]]*)\\]', 'm').exec(gen)[1] + ']');
  assert.deepStrictEqual([...box.HL2_AZ], t('HL_AZ')); assert.deepStrictEqual([...box.HL2_EL], t('HL_EL'));
});
check('every lock is rooted inside the hairline', () => {
  for (const s of hair) for (const k of locks(s)) { const r = k[0]; if (r[1] < 1.52 || /bun|pony/.test(s) && r[2] < -.05) continue; const [az, el] = polar(r[0], r[1], r[2]); assert(el > box.hairline2El(az) - 5, s + ': a root ' + (box.hairline2El(az) - el).toFixed(0) + '° outside the hairline, at ' + az.toFixed(0) + '°'); }
});
check('no lock hangs over the face or goes through the throat', () => {
  for (const s of hair) { let n = 0; for (const k of locks(s)) for (const q of k) { if (q[2] > .07 && Math.abs(q[0]) < .045 && q[1] < 1.695 && q[1] > 1.535) n++; if (q[1] < 1.53 && q[1] > 1.40 && (q[0] / .050) ** 2 + ((q[2] - .004) / .054) ** 2 < 1) n++; } assert.strictEqual(n, 0, s + ': ' + n + ' rows'); }
});
check('the headset fits: nothing under its band, nothing through its cups', () => {
  /* jbHeadset on the head joint: band r .185 / tube .017, scale (.5,.62,.6) at (0,-.025,-.004); cups at x .181 */
  const J = P.joints.head, top = J[1] - .025 + (.185 - .017) * .62, side = (.181 - .02) * .5 + .0205;
  for (const s of hair) for (const k of locks(s)) for (const q of k) {
    if (Math.abs(q[2] - J[2]) < .012 && Math.abs(q[0]) < .03) assert(q[1] < top + .012, s + ': hair at ' + q[1].toFixed(3) + ' m under a band at ' + top.toFixed(3));
    if (Math.abs(q[2] - J[2]) < .025 && Math.abs(q[1] - (J[1] - .028)) < .025) assert(Math.abs(q[0]) < side, s + ': ' + (Math.abs(q[0]) * 1000).toFixed(0) + ' mm out, through a cup');
  }
});
check('the page\'s strips: outward, weighted to 255, lighter far away', () => {
  const HB = P.bones.indexOf('head');
  for (const s of near) { const m = L[s]; if (!m.pos.length) continue;
    let out = 0, all = 0;
    for (let i = 0; i < m.sw.length; i += 4) { assert.strictEqual(m.sw[i] + m.sw[i + 1] + m.sw[i + 2] + m.sw[i + 3], 255, s + ': weights'); const y = m.pos[i / 4 * 3 + 1], z = m.pos[i / 4 * 3 + 2]; if (y > 1.68) assert(m.si[i] === HB && m.sw[i] === 255, s + ': hair on the skull that does not follow the head'); }
    for (let v = 0; v < m.pos.length; v += 3) if (m.pos[v + 1] > 1.70 && m.pos[v + 2] > -.05) { all++; if (m.nrm[v] * (m.pos[v] - C[0]) + m.nrm[v + 1] * (m.pos[v + 1] - C[1]) + m.nrm[v + 2] * (m.pos[v + 2] - C[2]) > 0) out++; }
    if (all > 50) assert(out / all > .97, s + ': ' + (100 - out / all * 100).toFixed(0) + ' % of the crown faces the skull');
    /* the first triangle of each strip turns the way its normal points: single-sided locks were invisible once */
    let ok = 0, n = 0; for (let f = 0; f < m.idx.length; f += 3) { const [a, b, c] = [m.idx[f] * 3, m.idx[f + 1] * 3, m.idx[f + 2] * 3], u = [0, 1, 2].map((k) => m.pos[b + k] - m.pos[a + k]), w = [0, 1, 2].map((k) => m.pos[c + k] - m.pos[a + k]); const g = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; n++; if (g[0] * m.nrm[a] + g[1] * m.nrm[a + 1] + g[2] * m.nrm[a + 2] > 0) ok++; }
    assert(ok / n >= .49, s + ': only ' + (ok / n * 100).toFixed(0) + ' % of the triangles face outward');
    const far = L[s + '@1']; if (n > 3000) assert(far.idx.length < m.idx.length * .5, s + ': the far level has ' + (far.idx.length / m.idx.length * 100).toFixed(0) + ' % of the near one');
  }
});
check('three short cuts, three shapes: a crop, a fade, a shave', () => {
  assert.strictEqual(L.buzz.idx.length, 0, 'the shave has locks'); assert(L.short.idx.length > L.fade.idx.length * 1.5, 'the crop and the fade are alike');
  const low = (s) => Math.min(...locks(s).filter((k) => Math.abs(polar(k[0][0], k[0][1], k[0][2])[0]) > 60).map((k) => k[0][1]));
  assert(low('fade') > 1.70 && low('short') < 1.62, 'fade starts at ' + low('fade').toFixed(3) + ', crop at ' + low('short').toFixed(3));
  const ear = (s) => box.hairDensity(.074, 1.664, .002, s), crown = (s) => box.hairDensity(0, 1.76, 0, s);
  assert(ear('fade') < .05 && ear('buzz') < ear('long') && crown('fade') > .95 && crown('buzz') > .95, 'the density at the ear: fade ' + ear('fade').toFixed(2) + ', buzz ' + ear('buzz').toFixed(2));
  assert.strictEqual(box.hairDensity(0, 1.66, .11, 'long'), 0, 'hair between the brows');
});
check('the shader cuts strands, and stops when they are finer than a pixel', () => {
  const sh = cut('}else if(K(11)){', '}else if(K(6)){');
  assert(/hk=1\.-smoothstep\([^)]*vcPx\)/.test(sh) && (sh.match(/discard/g) || []).length >= 3 && sh.split('discard')[2].includes('hk'), 'a strand narrower than a pixel is still cut out: it would crawl');
  assert(/"  if\(K\(11\)\)\{\\n"/.test(html) && /a1=dot/.test(html) && /a2=dot/.test(html), 'the two lobes of sheen are gone');
  assert(!html.match(/[^=]===6\)continue/g), 'something that skips hair does not know the locks (kind 11)');
});
console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
