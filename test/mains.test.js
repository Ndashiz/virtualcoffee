/* Hands with nails and three bones a finger, laid on what they touch.
 *
 *     node test/mains.test.js
 *
 * It runs the REAL code out of index.html (parseHeads and parseHands, fingerFK, layHand, wrapHand,
 * the grip of the cup) on the real people.bin, tetes.bin and mains.bin, bends the real skin with the
 * angles that code finds, and measures what lot 8 of the characters audit asked for, "les mains"
 * (2026-12-24): the cup, the book and the keyboard held with no gap and nothing going through.
 *
 *   1. mains.bin is what the page expects: triangle counts, five nails, three shapes, weights;
 *   2. the new hand is joined to the old arm: its last skin lies ON the arm and turns with the same
 *      bones, the old hand is gone, nothing of the arm hangs under the cut;
 *   3. a hand laid on a table touches it with every finger and does not go into it, whatever the
 *      height and the tilt of the wrist;
 *   4. a cup, both of them, on the wood and at the lips, in a man's, a woman's and Simon's hand:
 *      thumb and fingers on the china, none in it, the thumb under the rim;
 *   5. fingers closed on a thigh stop on the cloth;
 *   6. every pose has twenty angles a joint can take, and every hold that names one finds it;
 *   7. without the files, the old hands.
 *
 * What only a picture shows is in people/mains/README.md. No dependencies, no runner. Exit code 0
 * means green.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(process.env.VC_INDEX || path.join(root, 'index.html'), 'utf8');
const cut = (from, to) => { const a = html.indexOf(from), b = html.indexOf(to, a + from.length); assert(a > 0 && b > a, 'block not found in index.html: ' + from); return html.slice(a, b); };
const line = (from) => cut('\n' + from, '\n');
const file = (n) => { const b = fs.readFileSync(path.join(root, n)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
let failed = 0;
const check = (name, f) => { try { const r = f(); console.log('ok   ' + name + (r ? '  (' + r + ')' : '')); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); } };
const mm = (v) => (v * 1000).toFixed(1) + ' mm';

// ---- the page's own code ----------------------------------------------------------------------
const box = { Math, Map, DataView, performance, TextDecoder, console, TOUCH: false, renderer: { capabilities: { getMaxAnisotropy: () => 4 } } };
box.window = box; box.self = box;
vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(root, 'three.min.js'), 'utf8'), box);
vm.runInContext('var REAL={};\n' + cut('function parsePeople(buf){', '\nfunction outfitFor(rig){') + line('const smooth01=') + '\n' + /^(function clamp2\(.*|.*\bclamp2=.*)$/m.exec(html)[0] +
  '\nvar RM=false;const HOLDS={},SIMON_FREE={};const SIMON=0;' + cut('\nconst _fk=', '\nfunction fingerWorld(') +
  line('const CUP_CLIMB=') + line('const CUP_GRIP=') + cut('const FINGERS={', '\nconst _fi=new') + cut('const cupAt=', '\nconst GRIP_OF=') +
  '\nObject.assign(this,{REAL,parsePeople,parseHeads,parseHands,FING0,handBone,FINGERS,fingerFK,touchAt,boneGap,layHand,wrapHand,cupAt,cupThumb,gripOf,cupFingers,CUP_CLIMB,CUP_GRIP,GRIP_TO});', box);
box.parsePeople(file('people.bin'));
box.parseHeads(file('tetes.bin'));
box.parseHands(file('mains.bin'), null);
const { REAL, FINGERS } = box, H = REAL.hands, c = H.c, HB = REAL.hdr.bones, W = REAL.hdr.joints.wristR;
const WHO = ['M', 'F', 'S'];

// ---- a right hand, bent -----------------------------------------------------------------------
const rigOf = (s) => {
  if (s !== 'S') return H.rig(s === 'F' ? 1 : 0);
  const r = H.h.rig.S; return { J: [1, 2, 3, 4, 5].map((f) => ['f' + f + '1', 'f' + f + '2', 'f' + f + '3', 't' + f].map((n) => r.J[n])), ax: r.ax, pad: r.pad };
};
const RIG = Object.fromEntries(WHO.map((s) => [s, rigOf(s)]));
/* the skin of the fingers with these twenty angles, in the wrist's frame, and whose it is: 1 to 5, 0 the palm */
function skin(s, a) {
  const F = RIG[s], n = c[s].length / 3, P = new Float64Array(n * 3), who = new Uint8Array(n), M = [];
  for (let f = 0; f < 5; f++) { const o = box.fingerFK(F.J, F.ax[f], f, a[f * 4], a[f * 4 + 1], a[f * 4 + 2], a[f * 4 + 3]); for (let k = 0; k < 3; k++) M.push([Array.from(o.R[k]), o.P[k].slice(), F.J[f][k]]); }
  for (let i = 0; i < n; i++) {
    const p = [0, 1, 2].map((k) => H.at(s, i * 3 + k)); let most = 0;
    for (let k = 0; k < 4; k++) {
      const w = c.sw[i * 4 + k] / 255, b = c.si[i * 4 + k]; if (!w) continue;
      const m = b > 1 && M[b - 2]; if (w > most) { most = w; who[i] = m ? 1 + Math.floor((b - 2) / 3) : 0; }
      if (!m) { for (let j = 0; j < 3; j++) P[i * 3 + j] += w * p[j]; continue; }
      const [R, at, J] = m, q = p.map((v, j) => v - J[j]);
      for (let j = 0; j < 3; j++) P[i * 3 + j] += w * (at[j] + R[j * 3] * q[0] + R[j * 3 + 1] * q[1] + R[j * 3 + 2] * q[2]);
    }
  }
  return { P, who, n };
}
/* the least distance to the thing, finger by finger */
const least = (q, v, keep) => { const L = [9, 9, 9, 9, 9, 9]; for (let i = 0; i < q.n; i++) { const p = [q.P[i * 3], q.P[i * 3 + 1], q.P[i * 3 + 2]]; if (keep && !keep(p)) continue; L[q.who[i]] = Math.min(L[q.who[i]], box.touchAt(v, p)); } return L; };

const SIMON_CUP = (() => { const m = /cupRest:cup\.position\.clone\(\),grip:(\{[^}]*\})/.exec(html); assert(m, "Simon's cup not found"); return vm.runInContext('(' + m[1] + ')', box); })();
if (process.env.PROBE) { eval(fs.readFileSync(process.env.PROBE, 'utf8')); process.exit(0); }

// ---- 1. the file ------------------------------------------------------------------------------
check('mains.bin: a hand of 2 900 triangles near, 720 far, in three shapes, five nails each', () => {
  const near = c.index.length / 3, far = c['index@1'].length / 3;
  assert(near > 2400 && near < 3100, near + ' triangles near'); assert(far > 500 && far < 800, far + ' far');
  for (const s of ['M', 'F', 'S', 'M@1', 'F@1']) assert.strictEqual(c[s].length / 3, c[s.includes('@') ? 'ao@1' : 'ao'].length, s + ' has not as many points as the rest');
  for (const l of ['', '@1']) {
    const n = c['ao' + l].length; for (const v of c['index' + l]) assert(v < n);
    for (let i = 0; i < n; i++) { let t = 0; for (let k = 0; k < 4; k++) t += c['sw' + l][i * 4 + k]; assert(Math.abs(t - 255) < 2, 'weights of point ' + i + l + ' add up to ' + t); }
  }
  /* a nail: |u| < 1, 0 < v < 1 in its own map */
  const tips = new Set(); for (let i = 0; i < c.ao.length; i++) if (Math.abs(c.nail[i * 2]) < 60 && c.nail[i * 2 + 1] > 3 && c.nail[i * 2 + 1] < 60) tips.add(skinWho(i));
  assert.strictEqual([...tips].filter(Boolean).length, 5, 'nails on fingers ' + [...tips]);
  for (const s of WHO) for (const f of RIG[s].J) for (let k = 0; k < 3; k++) { const l = Math.hypot(...[0, 1, 2].map((j) => f[k + 1][j] - f[k][j])); assert(l > .012 && l < .075, s + ': a phalanx of ' + mm(l)); }
  return near + ' and ' + far;
});
function skinWho(i) { let b = 0, w = 0; for (let k = 0; k < 4; k++) if (c.sw[i * 4 + k] > w) { w = c.sw[i * 4 + k]; b = c.si[i * 4 + k]; } return b > 1 ? 1 + Math.floor((b - 2) / 3) : 0; }

// ---- 2. the join ------------------------------------------------------------------------------
check('the hand is joined to the arm: on its skin, turning with the same bones, and the old hand is gone', () => {
  let worst = 0, turn = 0;
  for (const l of ['', '@1']) {
    const m = H.part[l], b = H.body[l], o = REAL.heads.body[l], P = o.pos; assert(m && b, 'no hands on the body' + l);
    for (const v of m.pos) assert(Number.isFinite(v));
    for (const v of b.idx) assert(!(b.arm[v] === 2), 'a face of the old hand is still there, at ' + P[v * 3 + 1].toFixed(3) + ' m');
    const tri = []; for (let f = 0; f < o.idx.length; f += 3) { const t = [o.idx[f], o.idx[f + 1], o.idx[f + 2]]; if (t.every((v) => b.arm[v]) && P[t[0] * 3 + 1] > W[1] - .07 && P[t[0] * 3 + 1] < W[1] + .16) tri.push(t.map((v) => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]])); }
    const T = tri.map((t) => new box.THREE.Triangle(...t.map((p) => new box.THREE.Vector3(...p)))), p = new box.THREE.Vector3(), q = new box.THREE.Vector3();
    const n = m.pos.length / 3; let on = 0;
    for (let v = 0; v < n; v++) {
      const y = m.pos[v * 3 + 1] - W[1]; let s = 0; for (let k = 0; k < 4; k++) s += m.sw[v * 4 + k]; assert.strictEqual(s, 255, 'weights of ' + v + l);
      if (y < .006 || y > .06) continue; p.set(m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]); let d = 9; for (const t of T) { t.closestPointToPoint(p, q); d = Math.min(d, q.distanceTo(p)); }
      worst = Math.max(worst, d); on++; const e = m.near[v]; assert(e >= 0);
      /* the share of the wrist's bone, against the arm's right there */
      const share = (si, sw, i) => { let w = 0; for (let k = 0; k < 4; k++) if (/^wrist/.test(HB[si[i * 4 + k]])) w += sw[i * 4 + k] / 255; return w; };
      const near = [...o.idx.keys()].length && share(o.si, o.sw, e); turn = Math.max(turn, Math.abs(share(m.si, m.sw, v) - near));
      assert(m.sink[v] >= .0003 && m.sink[v] < .005, 'sink ' + m.sink[v]);
    }
    assert(on > 30, 'only ' + on + ' points on the arm' + l);
  }
  assert(worst < .0006, 'the hand stands ' + mm(worst) + ' off the arm'); assert(turn < .45, 'the wrist turns the two skins ' + turn.toFixed(2) + ' apart');
  return 'at most ' + mm(worst) + ' off it';
});
check('fingers are bones 17 to 46, right hand first, and no other bone is in the way', () => {
  assert.strictEqual(HB.length, box.FING0, 'people.bin has ' + HB.length + ' bones: the fingers would sit on one of them');
  const all = new Set(); for (const S of ['R', 'L']) for (let f = 1; f < 6; f++) for (let k = 1; k < 4; k++) all.add(box.handBone(S, f, k));
  assert.strictEqual(all.size, 30); assert.strictEqual(Math.min(...all), 17); assert.strictEqual(Math.max(...all), 46);
});

// ---- 3. on a table ----------------------------------------------------------------------------
check('laid on a table every finger touches it, and none goes in', () => {
  let gap = 0, deep = 0, n = 0;
  for (const s of WHO) for (const pose of ['flat', 'keys']) for (const h of [.030, .036, .042]) for (const tilt of [0, .12]) {
    /* in the right hand's own frame the fingers point down -y and the palm faces -x: the wood is on that side */
    const v = [0, Math.cos(tilt), Math.sin(tilt), 0, h + Math.sin(tilt) * .10], q = skin(s, box.layHand(RIG[s], v, FINGERS[pose], new Float32Array(20))), L = least(q, v);
    for (let f = pose === 'keys' ? 2 : 1; f < 6; f++) { const w = [s, pose, mm(h), tilt, 'finger ' + f].join(' '); gap = Math.max(gap, L[f]); deep = Math.max(deep, -L[f]); n++; assert(L[f] < .005, w + ' hangs ' + mm(L[f]) + ' over it'); assert(L[f] > -.0035, w + ' goes ' + mm(-L[f]) + ' into it'); }
  }
  return n + ' fingers, at most ' + mm(gap) + ' over it and ' + mm(deep) + ' pressed in';
});

// ---- 4. a cup ---------------------------------------------------------------------------------
check('a cup is held: thumb and fingers on the china, none in it, the thumb under the rim', () => {
  let deep = 0, slow = 0; const out = [];
  for (const [s, name, g, scale] of [['M', 'the café', box.CUP_GRIP, 1], ['M', 'the café', box.CUP_GRIP, 1.05], ['F', 'the café', box.CUP_GRIP, .94], ['F', 'the café', box.CUP_GRIP, 1], ['S', 'Simon', SIMON_CUP, 1]]) {
    const F = Object.assign({ solved: {} }, RIG[s]), a = { grip: g, rig: { fing: F, root: { scale: { y: scale } } }, hands: { R: { u: 0 } } }, t0 = Date.now(), G = box.gripOf(a);
    assert.strictEqual(box.gripOf(a), G, 'solved again at every frame');
    for (const u of [0, 1]) {
      a.hands.R.u = u; const A = Float32Array.from(box.cupFingers(a, 'R')), v = box.cupAt(G, scale, box.CUP_CLIMB * u), q = skin(s, A), w = s + ' x' + scale + ', cup of ' + name + (u ? ' at the lips' : ' on the wood');
      const up = (p) => (p[2] - v[3]) * v[8] - (p[1] - v[2]) * v[7], L = least(q, v, (p) => Math.abs(up(p)) < v[6] / 2);
      for (let f = 0; f < 6; f++) { if (L[f] < 9) deep = Math.max(deep, -L[f]); assert(L[f] > -.0040, w + ': ' + (f ? 'finger ' + f : 'the palm') + ' is ' + mm(-L[f]) + ' in the china'); }
      const touch = [2, 3, 4, 5].filter((f) => L[f] < .003).length; assert(touch >= 2, w + ': ' + touch + ' fingers on it, ' + L.map(mm)); assert(L[1] < .0045, w + ': the thumb is ' + mm(L[1]) + ' off');
      const o = box.fingerFK(F.J, F.ax[0], 0, A[0], A[1], A[2], A[3]), tip = up(o.P[3]) - v[6] / 2; assert(tip < .004, w + ': the thumb stands ' + mm(tip) + ' over the rim'); out.push(touch);
      for (let f = 1; f < 5; f++) for (let k = 1; k < 4; k++) assert(A[f * 4 + k] > (k === 1 ? -.30 : -.02), w + ': joint ' + k + ' of finger ' + (f + 1) + ' bent backwards, ' + A[f * 4 + k].toFixed(2));
    }
    slow = Math.max(slow, Date.now() - t0);
  }
  assert(slow < 250, 'finding the grip takes ' + slow + ' ms');
  return Math.min(...out) + ' to ' + Math.max(...out) + ' fingers besides the thumb, ' + mm(deep) + ' pressed in at most';
});

// ---- 5. a thigh -------------------------------------------------------------------------------
check('fingers closed on a thigh stop on the cloth', () => {
  let deep = 0;
  for (const s of WHO) for (const y of [-.075, -.095]) {
    const v = [1, 1, -.100, y, -.25, -.094, y - .02, .25, .078, .068], q = skin(s, box.wrapHand(RIG[s], v, FINGERS.drape, new Float32Array(20), .55)), L = least(q, v);
    let on = 0; for (let f = 1; f < 6; f++) { deep = Math.max(deep, -L[f]); assert(L[f] > -.004, s + ': finger ' + f + ' is ' + mm(-L[f]) + ' in the leg'); if (L[f] < .004) on++; } assert(on >= 3, s + ': only ' + on + ' fingers on it');
  }
  return mm(deep) + ' pressed in at most';
});

// ---- 6. the poses -----------------------------------------------------------------------------
check('every pose has five fingers of four angles, none bent the wrong way', () => {
  const N = Object.keys(FINGERS); for (const k of ['rest', 'keys', 'flat', 'board', 'drape', 'pocket', 'wave', 'tray', 'chin', 'fist', 'pinch']) assert(N.includes(k), 'no pose "' + k + '"');
  for (const k of N) { assert.strictEqual(FINGERS[k].length, 5, k); FINGERS[k].forEach((f, i) => { assert.strictEqual(f.length, 4, k); for (let j = 1; j < 4; j++) assert(f[j] >= -.13 && f[j] <= 1.6, k + ', finger ' + (i + 1) + ': ' + f[j]); if (i) assert(Math.abs(f[0]) <= .26, k + ': finger ' + (i + 1) + ' spread by ' + f[0]); }); }
  /* at rest a hand is no board: each finger a little more bent than the one before it */
  const b = FINGERS.rest.slice(1).map((f) => f[1] + f[2] + f[3]); for (let i = 1; i < 4; i++) assert(b[i] > b[i - 1], 'a resting hand with straight fingers');
  const m = /const GRIP_OF=new Map\((\[\[.*?\]\])\.map/.exec(html); assert(m); for (const [, p] of vm.runInContext(m[1], box)) assert(FINGERS[p], 'GRIP_OF names "' + p + '"');
  return N.length + ' poses';
});

// ---- 7. without them --------------------------------------------------------------------------
check('without the files: the old hands; and it all stays light', () => {
  assert(/\[\?&\]\(mains\|tetes\)=anciennes\\b/.test(html) && /mains\.bin failed/.test(html) && /mains\.bin unread/.test(html), 'the fallback is gone');
  assert(/const handsOf=rig=>!!\(REAL\.hands&&REAL\.heads&&/.test(html), 'hands without the head they were cut for');
  const kb = (f) => fs.statSync(path.join(root, f)).size / 1000, b = kb('mains.bin'), j = kb('mains.jpg'); assert(b < 120 && j < 100, b + ' + ' + j + ' KB'); return Math.round(b) + ' + ' + Math.round(j) + ' KB';
});

console.log(failed ? '\n' + failed + ' failed' : '\nall green');
process.exit(failed ? 1 : 0);
