/* Skin, light and the shade people lay on the room.
 *
 *     node test/peau.test.js
 *
 * It runs the page's own code on the real people.bin and measures what the characters audit asked
 * of lot 3, "peau et lumière" (2026-12-23):
 *
 *   1. skinMarks(): the ears and the wings of the nose are thin, a forehead is flat, a finger is
 *      round, the inside of a collar is a hollow and its outside is not;
 *   2. handPrint(): the shade under a hand has the shape of a hand and dies before its square ends;
 *   3. every table top a hand can shade is where the room's own seats say it is;
 *   4. a hand's and a foot's shade go as they leave the surface, and two hands laid together share
 *      one shade (multiplied, it went black);
 *   5. colours are kept in 16 bits: in 8, a dark skin's shades rounded to red and yellow threads;
 *   6. the shader reads its dials from constants, and the light of the bay is held at both ends.
 *
 * How a face LOOKS is in tools/vues/personnages.js, which also prints how bright and how burnt.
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
const need = (i, what) => { assert(i >= 0, what + ' not found in index.html'); return i; };
const fn = (name) => { const i = need(html.indexOf('\nfunction ' + name + '('), name) + 1; return html.slice(i, html.indexOf('\n}', i) + 2); };
const line = (start) => { const i = need(html.indexOf('\n' + start), start) + 1; return html.slice(i, html.indexOf('\n', i)); };
let failed = 0;
const check = (name, f) => { try { f(); console.log('  ok  ' + name); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + e.message); } };

const box = { console, Math, performance, setTimeout };
box.window = box; box.self = box;
vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(root, 'three.min.js'), 'utf8'), box);

// ---- people.bin, as parsePeople() reads it ----------------------------------------------------
const buf = fs.readFileSync(path.join(root, 'people.bin'));
const jl = buf.readUInt32LE(4), hdr = JSON.parse(buf.subarray(8, 8 + jl).toString('utf8'));
const chunk = (k) => { const c = hdr.chunks[k]; assert(c, k + ' is not in people.bin'); return [c, new Uint8Array(buf.subarray(8 + jl + c.off)).slice().buffer]; };
function mesh(name) {
  let [c, b] = chunk(name + '.pos');
  const q = new Int16Array(b, 0, c.n), pos = new Float32Array(c.n);
  for (let i = 0; i < c.n; i++) pos[i] = c.lo[i % 3] + (q[i] + 32768) / 65535 * c.span[i % 3];
  [c, b] = chunk(name + '.index');
  const idx = new Uint16Array(b, 0, c.n);
  const [cs, si] = chunk(name + '.skinIndex'), [cw, sw] = chunk(name + '.skinWeight');
  assert(cs.t === 'u1' && cw.t === 'u1', 'the weights are no longer bytes');
  return { pos, idx, si: new Uint8Array(si, 0, cs.n), sw: new Uint8Array(sw, 0, cw.n) };
}
box.REAL = { hdr, meshes: {} };
const body = mesh('body'), tee = mesh('tee');
box.REAL.meshes.body = body;
vm.runInContext([line('const smooth01='), line('const FING0='), line('const TOE0='), fn('regionWeights'), fn('skinMarks'), line('const HAND_SQ='), fn('handPrint'),
  line('const TOUCH_N='), line('const BOARDS='), fn('boardUnder'),
  'let touchMesh=null;const _tm=new THREE.Matrix4(),_tp=new THREE.Vector3(),_tf=new THREE.Vector3(),_tz=new THREE.Vector3();',
  fn('touchPut'), fn('touchFeet'), fn('touchHands'),
  html.slice(need(html.indexOf('const SIT_SEATS=['), 'SIT_SEATS'), html.indexOf('];', html.indexOf('const SIT_SEATS=[')) + 2),
  `var api={skinMarks,handPrint,boardUnder,touchFeet,touchHands,BOARDS,SIT_SEATS,HAND_SQ,TOP_SIMON,
    fresh(){touchMesh={count:0,userData:{k:{array:new Float32Array(TOUCH_N)}},setMatrixAt(){}};return touchMesh;}};`].join('\n'), box);
const api = vm.runInContext('api', box), THREE = vm.runInContext('THREE', box);

function marks(m, kind) {
  const n = m.pos.length / 3, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3));
  g.setIndex(new THREE.BufferAttribute(m.idx, 1)); g.computeVertexNormals();
  const N = g.attributes.normal.array;
  return { N, out: api.skinMarks(N, m.pos, m.pos, new Uint8Array(n).fill(kind), m.idx, n, m.si, m.sw, null) };
}
const mean = (m, out, c, f) => { let s = 0, n = 0; for (let i = 0; i < m.pos.length / 3; i++) if (f(Math.abs(m.pos[i * 3]), m.pos[i * 3 + 1], m.pos[i * 3 + 2])) { s += out[i * 4 + c]; n++; } assert(n > 3, 'only ' + n + ' vertices there'); return s / n / 255; };

// ---- 1. what the skin is like, vertex by vertex ------------------------------------------------
const sk = marks(body, 0).out;
const forehead = (x, y, z) => x < .035 && y > 1.675 && y < 1.70 && z > .07;
check('the ears are thin, and nothing else on the head but the wings of the nose', () => {
  assert(mean(body, sk, 1, (x, y, z) => x > .083 && y > 1.60 && y < 1.66 && z < .005 && z > -.025) > .7, 'the ears no longer let the light through');
  assert(mean(body, sk, 1, forehead) === 0, 'the forehead lets the light through');
  assert(mean(body, sk, 1, (x, y, z) => x > .02 && x < .06 && y > 1.58 && y < 1.62 && z > .06) < .02, 'the cheeks let the light through');
});
check('a finger is round, a forehead is flat', () => {
  const f = mean(body, sk, 0, (x, y) => x > .15 && y < .74 && y > .60), h = mean(body, sk, 0, forehead);
  assert(f > .6 && h < .4 && f > 2 * h, 'finger ' + f.toFixed(2) + ', forehead ' + h.toFixed(2));
});
check('the inside of a collar is a hollow, its outside is not', () => {
  const { N, out } = marks(tee, 1); let inn = 0, bad = 0;
  for (let i = 0; i < out.length / 4; i++) {
    const x = tee.pos[i * 3], z = tee.pos[i * 3 + 2] + .02, d = (N[i * 3] * x + N[i * 3 + 2] * z) / (Math.hypot(x, z) || 1);
    if (Math.abs(x) > .15 || tee.pos[i * 3 + 1] < 1.44) continue;
    if (d < -.6 && out[i * 4 + 2] > 150) inn++;
    if (d > 0 && out[i * 4 + 2] > 0) bad++;
  }
  assert(inn > 20, 'only ' + inn + ' vertices are in the hollow of the collar'); assert(bad === 0, bad + ' vertices outside the collar are shaded');
});

// ---- 2, 3, 4. the shade on the room ------------------------------------------------------------
check('the shade under a hand is a hand: dark in the palm, fingers apart, nothing at the edge', () => {
  const t = api.handPrint(), d = t.image.data, N = t.image.width, at = (x, y) => d[(y * N + x) * 4];
  let peak = 0, area = 0, edge = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = at(x, y); peak = Math.max(peak, v); if (v > 90) area++; if (!x || !y || x === N - 1 || y === N - 1) edge = Math.max(edge, v); }
  const cm2 = area * Math.pow(api.HAND_SQ * 100 / N, 2);
  assert(peak > 220, 'the palm is ' + peak + ' of 255'); assert(edge === 0, 'the square shows: ' + edge + ' at its edge');
  assert(cm2 > 80 && cm2 < 230, 'the print covers ' + cm2.toFixed(0) + ' cm2');
});
check('every table top is where the seats round it are', () => {
  for (const s of api.SIT_SEATS) {
    const x = s.pos[0] + Math.sin(s.yaw) * .55, z = s.pos[1] + Math.cos(s.yaw) * .55;
    assert(Math.abs(api.boardUnder(x, z) - .802) < .002, 'no top 55 cm in front of the seat at ' + s.pos.join(', '));
    assert(api.boardUnder(s.pos[0], s.pos[1]) < 0, 'a top over the seat at ' + s.pos.join(', '));
  }
  assert(api.boardUnder(0, -.15) === api.TOP_SIMON && api.boardUnder(0, 1.2) < 0, "Simon's table has moved");
});
/* a joint at a place, the hand along -y of its bone, palm down */
const joint = (x, y, z, flat) => { const o = new THREE.Object3D(); o.position.set(x, y, z); if (flat) o.rotation.x = -Math.PI / 2; o.updateMatrixWorld(true); return o; };
const hands = (h, gap) => { const m = api.fresh(); api.touchHands({ J: { wristL: joint(-gap / 2, .83 + h, -.25, true), wristR: joint(gap / 2, .83 + h, -.25, true) } }); return Array.from(m.userData.k.array.slice(0, m.count)).map(Math.abs); };
check('a hand darkens the table it lies on, less as it rises, and two together share it', () => {
  const on = hands(0, .4), up = hands(.09, .4), off = hands(.3, .4), both = hands(0, .04);
  assert(on.length === 2 && on[0] > .65, 'a hand laid down gives ' + on); assert(up.every((k) => k < .12), 'at 9 cm it still gives ' + up);
  assert(off.length === 0, 'at 30 cm it still draws ' + off.length);
  assert((1 - both[0]) * (1 - both[1]) > .3, 'two hands together leave ' + ((1 - both[0]) * (1 - both[1])).toFixed(2) + ' of the light: black');
});
check('each foot has a heel and a ball, and lifting it takes them away', () => {
  const feet = (h) => { const m = api.fresh(); api.touchFeet({ J: { ankleL: joint(-.1, .0722 + h, 0), ankleR: joint(.1, .0722 + h, 0) } }, 0); return Array.from(m.userData.k.array.slice(0, m.count)); };
  const on = feet(0), up = feet(.10);
  assert(on.length === 4 && on.every((k) => k > .7), 'on the floor: ' + on); assert(up.every((k) => k < .03), 'at 10 cm: ' + up);
});

// ---- 5, 6. what the page writes ----------------------------------------------------------------
check('colours are worked out in full and stored in 16 bits, the flying suit too', () => {
  assert(/const col=new Float32Array\(nv\*3\)/.test(html) && /const col16=new Uint16Array\(col\.length\)/.test(html) && /setAttribute\("color",new THREE\.BufferAttribute\(col16,3,true\)\)/.test(html), 'dressGeometry is back to bytes');
  assert(/c\.r\*65535\|0,c\.g\*65535\|0,c\.b\*65535\|0/.test(fn('heroSuit')), "heroSuit writes bytes into 16-bit colours: a black suit");
  const dg = html.slice(html.indexOf('\nfunction dressGeometry('), html.indexOf('\nfunction skinMarks('));
  assert(!/col\[[^\]]+\]=[^;]*\|0;/.test(dg), 'a colour is still rounded down on its way');
});
check('the dials are constants, each defined once, and the bay is held at both ends', () => {
  for (const d of ['PORE_DARK', 'PORE_BUMP', 'HEAD_SHADE', 'HEAD_AO', 'SSS_FLAT', 'SSS_ROUND', 'THIN_GLOW', 'AMB_CLOTH', 'AMB_SKIN', 'AMB_DARK', 'HOLLOW', 'BAY_SIDE', 'SKIN_K0', 'SKIN_K1'])
    assert(html.split('#define ' + d + ' ').length === 2, d + ' is defined ' + (html.split('#define ' + d + ' ').length - 1) + ' times');
  assert(!/SKIN_DEV|\buK\[/.test(html), 'the tuning uniforms are still in the page');
  const m = /se\*=clamp\(1\.-BAY_SIDE.*,([\d.]+),([\d.]+)\);/.exec(html);
  assert(m && +m[1] >= .4 && +m[2] <= 1.25, 'who looks out of the bay burns, or who turns away goes black: ' + (m && m.slice(1)));
});
check('people take the lamps\' shadows, but the people on the television take nothing from the room', () => {
  assert(/#define getShadow\(a,b,c,d,e\) bodyShadow\(a,b,c,d,e,dot\(geometry\.normal,directLight\.direction\)\)/.test(html), 'the shadow map is no longer read through bodyShadow()');
  assert(/m\.userData\.uAmb=m\.userData\.uShade=null;/.test(html), 'the television presenters are lit by the room');
});

if (failed) { console.log('\n' + failed + ' failed'); process.exit(1); }
console.log('\nall green');
