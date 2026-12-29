/* Everybody else (characters audit, lot 10, 2026-12-24): twenty outfits, ages, walks, what people
 * carry, and what it all may weigh.
 *
 *     node test/population.test.js
 *
 * It runs the REAL picking code out of index.html (pickOutfit, pickHair, pickSkin, streetExtras) on
 * a room of eight walk-ons, a few thousand times, and reads tenues.bin itself. What it guards:
 *
 *   1. an outfit is worn by one person at a time, and so is a hair style in a colour; nor are two
 *      people seen in the same garment in the same colour (12 dE), the layer on top being what counts;
 *   2. there is something for a man and a woman of every age;
 *   3. a skirt, a dress and a long coat stay on their feet: on a chair the thigh comes through;
 *   4. the guest is never in a tan, nobody is in a colour darker than what the cast wears;
 *   5. a dark skin never gets fair hair, nobody has grey eyes, grey hair comes with the years;
 *   6. four ways of walking beside the plain one, each a walk (test/marche.test.js has the feet);
 *   7. what is carried is known to adorn(), one hat of a kind at a time;
 *   8. tenues.bin: seven garments, light, no picture of its own, asked for after the room is open;
 *      without it everybody still has clothes;
 *   9. a phone: the light bodies, small irises, nothing new to upload.
 *
 * No dependencies, no runner. Exit code 0 means green.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..'), html = fs.readFileSync(process.env.VC_INDEX || path.join(root, 'index.html'), 'utf8');
/* a top-level function or const, up to the first line that closes it */
const grab = (n) => {
  const m = new RegExp('^(?:function ' + n + '\\(|const ' + n + '=).*$', 'm').exec(html); assert(m, n + ' not found in index.html');
  const whole = (t) => { try { new vm.Script(t); return true; } catch (e) { return false; } };
  let e = m.index + m[0].length, t = html.slice(m.index, e);
  while (!whole(t)) { const q = html.indexOf('\n', e + 1); assert(q > 0 && q - m.index < 20000, n + ' never ends'); e = q; t = html.slice(m.index, e); }
  return t.replace(new RegExp('^const ' + n + '='), 'var ' + n + '=');
};
const N = ['clampN', 'smooth01', 'KIN', 'REAL_PAIR_POOL', 'REAL_SKIN_POOL', 'REAL_SKIN_HAIR', 'REAL_SKIN_EYE', 'REAL_HAIR_POOL', 'REAL_SHOES', 'REAL_TOPS', 'REAL_TRAITS', 'REAL_CUT', 'REAL_EXTRA', 'HATS', 'AGES', 'rollAge',
  'shownLab', 'colourGap', 'wornColours', 'pickDistinct', 'OUTFITS', 'TANS', 'ONCHAIR', 'shownTop', 'pickOutfit', 'pickHair', 'GREY_HAIR', 'pickSkin', 'pickOf', 'extrasFor', 'streetExtras', 'WALKS', 'PAT'];
const box = { Math, console, agents: [], THREE: {} }; vm.createContext(box);
for (const n of N) vm.runInContext(grab(n), box);
const run = (s) => vm.runInContext(s, box), OUTFITS = run('OUTFITS'), KIN = run('KIN');
const BASE = ['tee', 'sweater', 'shirt', 'trousers', 'blazer'];
let bad = 0; const check = (n, f) => { try { const r = f(); console.log('  ok  ' + n + (r ? ' — ' + r : '')); } catch (e) { bad++; console.log('FAIL  ' + n + '\n      ' + e.message); } };
const lum = (h) => (h >> 16 & 255) * .3 + (h >> 8 & 255) * .5 + (h & 255) * .2;

/* the room: three passers, the visitor, two at the window tables, the guest */
const KINDS = ['passer', 'passer', 'passer', 'visitor', 'sitter', 'sitter', 'guest'];
const room = () => { box.agents = KINDS.map((k, i) => ({ id: k + i, kind: k, rig: { id: k + i, opts: {} } })); run('0'); return box.agents; };
const dress = (a) => {
  box.A = a; const fem = Math.random() < .5, age = run('rollAge()'), out = a.kind === 'passer' || a.kind === 'visitor';
  box.F = fem; box.G = age; box.U = out;
  const k = a.rig.look = run('pickOutfit(A,F,G,U)'); a.rig.opts = { fem, shirt: k.shirt, pants: k.pants }; a.rig.age = age; a.rig.outfit = null;
  const sk = run('pickSkin(A.rig)'), grey = Math.random() < run('smooth01(42,68,G)'); box.S = sk; box.Y = grey;
  const H = run('pickHair(A.rig,F?(G>55?["bob","bun","bob"]:["bob","long","pony","bun"]):G>50?["short","buzz"]:["short","fade","buzz"],Y?GREY_HAIR:REAL_SKIN_HAIR[S].map(i=>REAL_HAIR_POOL[i]).filter(c=>c!==0x6a645e))');
  a.rig.outfit = { hair: H[0], hairC: H[1], skin: run('REAL_SKIN_POOL[S]') }; a.sk = sk; a.grey = grey;
  if (a.kind === 'passer') { a.walk = 'calm'; k.extra = run('streetExtras(A,A.rig.look,G)'); }
  return a;
};

check('twenty outfits, each of pieces that exist', () => {
  assert.strictEqual(OUTFITS.length, 20); assert.strictEqual(new Set(OUTFITS.map((o) => o.n)).size, 20);
  for (const o of OUTFITS) {
    for (const g of [o.top, o.outer, o.bottom]) assert(!g || BASE.includes(g) || KIN[g], o.n + ': no such piece as ' + g);
    assert(o.top && (o.bottom || o.top === 'dress'), o.n + ' has nothing on its legs');
    assert(o.shirt.length && o.pants.length && o.pair.every((i) => run('REAL_PAIR_POOL')[i]), o.n);
    assert(!o.outer || o.outerC.length, o.n + ': a coat of no colour');
    assert(!o.pat || run('PAT')[o.pat[0]], o.n + ': no such pattern as ' + (o.pat || [])[0]);
  }
});
check('something for everybody, at every age', () => {
  let least = 99;
  for (const sex of 'wm') for (let a = 19; a <= 76; a++) for (const chair of [0, 1]) {
    const n = OUTFITS.filter((o) => o.for.includes(sex) && a >= o.age[0] && a <= o.age[1] && !(chair && (o.out || run('STANDING')(o)))).length;
    assert(n >= (a > 70 ? 1 : 2), 'a ' + (sex === 'w' ? 'woman' : 'man') + ' of ' + a + (chair ? ' on a chair' : '') + ' has ' + n); least = Math.min(least, n);
  }
  return 'at least ' + least;
});
check('no two alike among those one sees together', () => {
  let n = 0, near = 0, twins = 0, hair = 0;
  for (let r = 0; r < 60; r++) {
    const A = room(); A.forEach(dress);
    for (let q = 0; q < 40; q++) {
      const a = dress(A[(Math.random() * A.length) | 0]); n++;
      for (const b of A) if (b !== a) {
        if (b.rig.look.n === a.rig.look.n) twins++;
        if (b.rig.outfit.hair === a.rig.outfit.hair && b.rig.outfit.hairC === a.rig.outfit.hairC) hair++;
        const p = a.rig.look, q = b.rig.look, cut = (k) => (k.outer || k.top) + (k.pat ? k.pat[0] : '');
        if (cut(p) === cut(q) && run('colourGap')(run('shownTop')(a.rig), run('shownTop')(b.rig)) < 12) near++;
      }
    }
  }
  assert.strictEqual(twins, 0, twins + ' times two people in the same outfit'); assert(hair / n < .10, 'the same hair twice, ' + (100 * hair / n).toFixed(0) + ' % of the time');
  assert(near / n < .10, 'the same thing in the same colour, ' + (100 * near / n).toFixed(0) + ' % of the time');
  return n + ' changes, same hair ' + (100 * hair / n).toFixed(1) + ' %, same garment, same colour ' + (100 * near / n).toFixed(0) + ' %';
});
check('skirts, dresses and long coats stay on their feet; the guest is not in a tan', () => {
  const A = room(), T = run('TANS');
  for (let q = 0; q < 1500; q++) for (const a of A) { dress(a); const k = a.rig.look;
    if (a.kind === 'sitter' || a.kind === 'guest') assert(k.bottom !== 'skirt' && k.top !== 'dress' && k.outer !== 'coat', a.kind + ' in ' + k.n);
    if (a.kind === 'guest') assert(!T.has(k.shirt), 'the guest in 0x' + k.shirt.toString(16)); }
});
check('hair, skin and years go together', () => {
  const A = room(), skins = new Array(7).fill(0); let old = 0, oldGrey = 0, young = 0;
  for (let q = 0; q < 900; q++) for (const a of A) { dress(a); skins[a.sk]++; if (a.sk >= 5 && !a.grey) assert(lum(a.rig.outfit.hairC) < 40, 'fair hair on a dark skin');
    if (a.rig.age > 66) { old++; oldGrey += a.grey; } if (a.rig.age < 40) young += a.grey; }
  assert.strictEqual(young, 0, 'grey at thirty'); assert(oldGrey / old > .85, 'one old person in ' + (old / (old - oldGrey)).toFixed(0) + ' has kept his colour');
  assert(Math.min(...skins) / Math.max(...skins) > .4, 'the skins are not spread: ' + skins);
  for (const l of run('REAL_SKIN_EYE')) for (const c of l) { const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255; assert(Math.max(r, g, b) - Math.min(r, g, b) > 14, 'grey eyes: ' + c.toString(16)); }
});
check('light clothes, as Simon keeps them', () => {
  for (const o of OUTFITS) for (const c of o.shirt.concat(o.outerC || [])) assert(lum(c) >= 38, o.n + ' is darker than the cast: 0x' + c.toString(16));
});
check('seven ways of walking, two of them the ice man\'s', () => {
  const W = run('WALKS'); assert.deepStrictEqual(Object.keys(W), ['calm', 'pressed', 'stroll', 'aged', 'loaded', 'porter', 'eased']);
  assert(W.pressed.pace > 1.2 && W.stroll.pace < .85 && W.aged.step < .8 && W.loaded.load); assert(Object.keys(W.calm).length === 0, 'the plain walk is the one lot 9 measured');
  assert(W.porter.arm === 0 && W.porter.low > 1 && W.porter.lean > 0 && W.porter.side > W.eased.side, 'ten kilos a hand, and he walks as if there were none');
  for (const k in W) assert(Math.abs(W[k].lean || 0) < .08 && (W[k].side || 1) < 1.5, k + ' would fall over');
});
check('nothing carried that adorn() cannot lay on somebody, one hat of a kind', () => {
  const src = html.slice(html.indexOf('function adorn('), html.indexOf('const pickOf=')), name = (e) => Array.isArray(e) ? e[0] : e;
  const known = new Set([...src.matchAll(/^    (\w+):\(/gm)].map((m) => m[1])); assert(known.size >= 12, 'only ' + [...known]);
  for (const id in run('REAL_EXTRA')) for (const e of run('REAL_EXTRA')[id]) assert(known.has(name(e)), id + ' would carry ' + name(e));
  const A = room(); A.forEach(dress);
  for (let q = 0; q < 1500; q++) { dress(A[q % 3]); const all = A.filter((a) => a.kind === 'passer').flatMap((a) => (a.rig.look.extra || []).map(name));
    for (const e of all) assert(known.has(e), 'nobody knows how to wear ' + e); for (const h of Object.keys(run('HATS'))) assert(all.filter((e) => e === h).length < 2, 'two in a ' + h); }
  return known.size + ' things';
});
check('tenues.bin: seven garments, light, after the room; without it, clothes all the same', () => {
  const b = fs.readFileSync(path.join(root, 'tenues.bin')); assert.strictEqual(b.readUInt32LE(0), 0x31564356); const h = JSON.parse(b.subarray(8, 8 + b.readUInt32LE(4)).toString());
  const g = Object.keys(h.garments).sort(); assert.deepStrictEqual(g, ['coat', 'dress', 'hoodie', 'over', 'polo', 'shorts', 'wide']); assert(b.length < 2.1e6, 'too heavy: ' + b.length);
  for (const k of g) { assert(KIN[k], k + ' borrows nobody\'s folds'); assert(h.garments[k].tris[0] < 11000 && h.garments[k].tris[1] < 4600, k + ': ' + h.garments[k].tris); }
  const boot = html.indexOf('bootSet("people","ok")'), ask = html.indexOf('fetchBin("tenues.bin")'); assert(boot > 0 && ask > boot, 'the room waits for the rack'); assert(/tenues\.bin failed/.test(html));
  assert(!/tenues\.(webp|jpg|png)/.test(html), 'a picture for the rack: the phone has no room for it');
  return (b.length / 1024 | 0) + ' KB';
});
check('in turns, and lightly', () => {
  const i = html.indexOf('const wake=a=>'), j = html.indexOf('REAL.street=new Promise'); assert(i > 0 && html.slice(i, j).indexOf('realizeSimon()') < html.slice(i, j).indexOf('wake(a);'), 'Simon first');
  assert(/simonIris\(hex,\.44,TOUCH\?128:512\)/.test(html), 'the irises of a phone'); assert(/\/\^passer\/\.test\(rig\.id\)/.test(html), 'a passer-by carries a body nobody sees');
  assert(/partSkins\(one\)/.test(html) && /PART:p/.test(html), 'one program for skin, cloth and hair again');
});
console.log(bad ? bad + ' failed' : 'all green'); process.exit(bad ? 1 : 0);
