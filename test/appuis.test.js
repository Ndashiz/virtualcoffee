/* Hands that rest on something, feet that stand on the floor.
 *
 *     node test/appuis.test.js
 *
 * It runs the REAL contact code out of index.html (from limbReach() to contactLayer()) on a bare
 * skeleton whose joints are people.bin's own, and measures what the characters audit asked of
 * lot 2, "postures et contacts" (2026-12-23):
 *
 *   1. an arm or a leg reaches what it is sent to, bends the way it should, and the hand arrives
 *      turned as asked;
 *   2. every hold is within reach of the smallest and the tallest body, elbow still bent;
 *   3. from the table to the lap and back, the hand goes round the edge of the table;
 *   4. a hand never leaps: any want, at any moment, taken back half way or not;
 *   5. standing, sitting and between the two, the soles are on the floor (a customer who sat down
 *      had his feet 30 cm under it);
 *   6. the two at the end of the window bar never let an arm hang inside it, lean on it only when
 *      they are there, and survive their group being dissolved (the jukebox's party does that).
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
const need = (i, what) => { assert(i >= 0, what + ' not found in index.html'); return i; };
/* a top-level function or one-line const, by name */
const grab = (name) => {
  const f = new RegExp('^function ' + name + '\\(', 'm').exec(html);
  if (f) return html.slice(f.index, html.indexOf('\n', f.index + 1) > 0 && /\}\s*$/.test(html.slice(f.index, html.indexOf('\n', f.index)))
    ? html.indexOf('\n', f.index) : html.indexOf('\n}', f.index) + 2);
  const c = new RegExp('^const ' + name + '=.*;', 'm').exec(html);
  assert(c, name + ' not found in index.html');
  return c[0];
};
const from = html.lastIndexOf('\nconst _lM=', need(html.indexOf('function limbReach('), 'limbReach'));
const block = html.slice(need(from, 'the contact block'), need(html.indexOf('/* past EYE_FAR the lids go'), 'the end of the contact block'));

// ---- people.bin's joints ----------------------------------------------------------------------
const buf = fs.readFileSync(path.join(root, 'people.bin'));
const hdr = JSON.parse(new TextDecoder().decode(buf.subarray(8, 8 + buf.readUInt32LE(4))));
const RJ = hdr.joints;
/* and its body, dressed the plain way (a top, trousers from the legs' own bones, shoes): since lot 9
   the hands measure the outline they go round, and the feet the sole they stand on */
const arr = (k) => { const c = hdr.chunks[k], T = { i2: Int16Array, u1: Uint8Array }[c.t]; return new T(new Uint8Array(buf.subarray(8 + buf.readUInt32LE(4) + c.off, 8 + buf.readUInt32LE(4) + c.off + c.n * T.BYTES_PER_ELEMENT)).buffer); };
const BP = Float32Array.from(arr('body.pos'), (v, i) => hdr.chunks['body.pos'].lo[i % 3] + (v + 32768) / 65535 * hdr.chunks['body.pos'].span[i % 3]);
const BI = arr('body.skinIndex'), BW = arr('body.skinWeight');
const BK = Float32Array.from({ length: BP.length / 3 }, (_, i) => { let l = 0; for (let k = 0; k < 4; k++) if (/^(hip|knee|ankle)/.test(hdr.bones[BI[i * 4 + k]])) l += BW[i * 4 + k];
  return BP[i * 3 + 1] < .10 ? 4 : BP[i * 3 + 1] > 1.46 ? 0 : l > 127 ? 3 : 1; });
const BODY = { geometry: { attributes: { position: { array: BP }, kind: { array: BK }, skinIndex: { array: BI }, skinWeight: { array: BW } } } };

const box = { console, Math, performance, setTimeout, RJ, BODY, REAL: { hdr } };
box.window = box; box.self = box;
vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(root, 'three.min.js'), 'utf8'), box);
vm.runInContext(`
var RM=false,HEAVY=0,FEM=false;
const traitsFor=()=>({heavy:HEAVY,fem:FEM});
const zLip=()=>.105,WK={TYPE:0,THINK:1,SIP:2,STRETCH:3};
const FING0=17;
${grab('TOE0')}
${['clamp2', 'clampN', 'damp', 'easeInOut', 'pulse', 'jit'].map(grab).join('\n')}
const POSE={};
function addPose(buf,p,k){for(const j in p)for(const x in p[j]){const o=buf[j]||(buf[j]={x:0,y:0,z:0});o[x]+=p[j][x]*k;}}
${block}
const seatPelvisY=r=>.855*r.root.scale.y-.26;
${grab('sitterSeat')}
/* a bare skeleton in the shape the page gives its people */
function skeleton(scale,arm){
  const J={},rest={},PAR={pelvis:null,spine:'pelvis',chest:'spine',neck:'chest',head:'neck'};
  for(const S of['L','R'])Object.assign(PAR,{['shoulder'+S]:'chest',['elbow'+S]:'shoulder'+S,['wrist'+S]:'elbow'+S,['hip'+S]:'pelvis',['knee'+S]:'hip'+S,['ankle'+S]:'knee'+S});
  const abs=n=>{const m=/^(.*)L$/.exec(n);if(RJ[n])return RJ[n].slice(0,3);const p=RJ[m[1]+'R'];return [-p[0],p[1],p[2]];};
  const root=new THREE.Group();
  for(const n in PAR){
    const o=J[n]=new THREE.Object3D(),p=PAR[n]?abs(PAR[n]):[0,0,0],a=abs(n);
    rest[n]=[a[0]-p[0],a[1]-p[1],a[2]-p[2]];if(/^(elbow|wrist)/.test(n))rest[n]=rest[n].map(v=>v*arm);
    o.position.set(...rest[n]);(PAR[n]?J[PAR[n]]:root).add(o);
  }
  root.scale.setScalar(scale);
  return {real:true,root:root,J:J,restJ:Object.fromEntries(Object.keys(PAR).map(n=>[n,abs(n)])),body:BODY};
}
this.api={THREE,skeleton,limbReach,handQuat,HOLDS,HOLD_CUP,HOLD_KEYS,SITS,STANCES,STANCE_OF,BAR_AT,contactLayer,stanceLayer,seatLayer,sitterSeat,set:(h,f)=>{HEAVY=h;FEM=f;}};
`, box);
const { THREE, skeleton, limbReach, handQuat, HOLDS, HOLD_CUP, SITS, STANCES, STANCE_OF, BAR_AT, contactLayer, stanceLayer, seatLayer, sitterSeat } = box.api;

let failed = 0;
const test = (name, f) => {
  try { const r = f(); console.log('ok   ' + name + (r ? '  (' + r + ')' : '')); }
  catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); }
};
const cm = (v) => (v * 100).toFixed(1) + ' cm';
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const V = (x, y, z) => new THREE.Vector3(x, y, z), DT = 1 / 60;
const at = (o) => o.getWorldPosition(V());
const SEAT = -.26;                                  /* a chair, for a body of scale 1 */
const agent = (o) => Object.assign({ id: 'x', kind: 'sitter', rig: skeleton(o.scale || 1, o.arm || 1), pos: V(0, 0, 0), yaw: 0, rootY: 0,
  walkK: 0, shots: [], mode: 0, sip: null, clock: 0 }, o);
/* one frame of the page's loop, without the layers that are not under test */
const frame = (a) => {
  const J = a.rig.J, b = {};
  a.clock += DT;
  /* the seated pose, as much of it as the walk leaves: that takes a third of a second */
  const w = 1 - a.walkK; a.walkK = a.walkK > .02 ? a.walkK * .88 : 0;
  if (a.rootY < 0) for (const S of ['L', 'R']) { b['hip' + S] = { x: -1.45 * w, y: 0, z: 0 }; b['knee' + S] = { x: 1.4 * w, y: 0, z: 0 }; }
  seatLayer(a, b, DT); stanceLayer(a, b, DT);
  for (const n in J) { const q = b[n]; J[n].rotation.set(q ? q.x : 0, q ? q.y : 0, q ? q.z : 0); }
  a.rig.root.position.set(a.pos.x, a.rootY * (a.sitE < 1 && a.rootY < 0 ? a.sitE : 1), a.pos.z);
  a.rig.root.rotation.y = a.yaw;
  contactLayer(a, a.clock, DT);
  a.rig.root.updateWorldMatrix(true, true);
};
const run = (a, s, f) => { for (let i = 0; i < s / DT; i++) { frame(a); if (f) f(i * DT); } };

test('an arm reaches, bends at the elbow, and brings the hand turned as asked', () => {
  const r = skeleton(1.03, 1), J = r.J; let worst = 0, turn = 0;
  r.root.rotation.y = 1.1; J.chest.rotation.set(.2, .3, -.1); r.root.updateWorldMatrix(true, true);
  for (let i = 0; i < 400; i++) for (const S of ['L', 'R']) {
    const p = at(J['shoulder' + S]), W = p.clone().add(V(rnd() - .5, -rnd() * .8, rnd() - .5).normalize().multiplyScalar(.16 + rnd() * .31));
    const Q = handQuat(S, V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), new THREE.Quaternion()).clone();
    limbReach(J['shoulder' + S], J['elbow' + S], J['wrist' + S], W, V(.3, -1, -.4), Q, 1, -1, .55);
    r.root.updateWorldMatrix(true, true);
    worst = Math.max(worst, at(J['wrist' + S]).distanceTo(W));
    turn = Math.max(turn, J['wrist' + S].getWorldQuaternion(new THREE.Quaternion()).angleTo(Q));
    assert(J['elbow' + S].rotation.x <= .02, 'an elbow bent backwards: ' + J['elbow' + S].rotation.x.toFixed(2));
  }
  assert(worst < .002, 'the wrist is ' + cm(worst) + ' from its target');
  assert(turn < .01, 'the hand is turned ' + turn.toFixed(3) + ' rad off');
  return 'worst ' + cm(worst);
});

const BODIES = [['small', { scale: .97, arm: .92 }], ['middle', {}], ['tall', { scale: 1.05, arm: 1 }]];
test('every way of sitting is within reach, elbow bent', () => {
  let worst = 0, where = '';
  for (const [n, o] of BODIES) for (const kind of ['sitter', 'drinker']) SITS[kind].forEach((p, i) => {
    const a = agent({ ...o, kind, rootY: SEAT, seI: i, seT: 1e9 });
    if (kind === 'drinker') return;                   /* her cup and her bar are measured in the room, not on a chair */
    run(a, 3);
    for (const S of ['L', 'R']) {
      const h = a.hands[S], d = at(a.rig.J['wrist' + S]).distanceTo(h.W);
      if (d > worst) { worst = d; where = n + ' ' + p[S]; }
      assert(a.rig.J['elbow' + S].rotation.x < -.12, n + ': arm locked straight on ' + p[S]);
    }
  });
  assert(worst < .03, 'a hand stops ' + cm(worst) + ' short (' + where + ')');
  return 'worst ' + cm(worst) + ', ' + where;
});

test('table to lap and back: round the edge, never through the wood', () => {
  let n = 0;
  for (const [name, o] of BODIES) {
    const a = agent({ ...o, rootY: SEAT, seI: 0, seT: 1e9 });
    run(a, 3);
    for (const i of [1, 0, 2, 0]) {
      a.seI = i;
      run(a, 1.6, () => { for (const S of ['L', 'R']) {
        const p = a.rig.J['wrist' + S].localToWorld(V(0, -.10, 0)); n++;      /* the knuckles go first */
        assert(!(p.z > .33 && p.y < .80 && p.y > .74), name + ': a hand in the table at ' + p.toArray().map((v) => v.toFixed(3)));
      } });
    }
  }
  return n + ' positions';
});

test('a hand never leaps, whatever it is asked and whenever', () => {
  let worst = 0, what = '';
  for (const st of [false, true]) {
    const a = agent({ id: 'standA', kind: st ? 'stand' : 'sitter', rootY: st ? 0 : SEAT, seT: 1e9 });
    run(a, 2);
    const w = {}, names = STANCE_OF.standA.length;
    for (let s = 0; s < 240; s++) {
      if (st) { a.stNext = 1e9; a.stI = Math.floor(rnd() * names); a.shots = rnd() < .4 ? [{}] : []; }
      else a.seI = Math.floor(rnd() * SITS.sitter.length);
      run(a, .1 + rnd() * 1.2, () => { for (const S of ['L', 'R']) {
        const p = at(a.rig.J['wrist' + S]);
        if (w[S]) { const d = p.distanceTo(w[S]); if (d > worst) { worst = d; what = (st ? 'standing ' : 'sitting ') + S; } }
        w[S] = p;
      } });
    }
  }
  assert(worst < .06, 'a wrist moved ' + cm(worst) + ' in one frame (' + what + ')');
  return 'fastest ' + cm(worst) + ' a frame';
});

const sole = (a, S) => { const k = a.rig.J['ankle' + S]; return Math.min(k.localToWorld(V(0, -.070, .13)).y, k.localToWorld(V(0, -.070, -.03)).y); };
test('soles on the floor: standing, sitting down, seated, getting up', () => {
  let low = 0, high = 0;
  const see = (a) => () => { for (const S of ['L', 'R']) { const y = sole(a, S); low = Math.min(low, y); high = Math.max(high, y); } };
  for (const [, o] of BODIES) {
    const b = agent({ ...o, id: 'standA', kind: 'stand' });
    run(b, 3); STANCES.forEach((_, i) => { b.stI = i % STANCE_OF.standA.length; b.stNext = 1e9; run(b, 2, see(b)); });
    /* what tickSitter does, the walk still in the legs */
    const seat = { pos: [0, 0], yaw: 0 }, a = agent({ ...o, seat, seT: 1e9 });
    run(a, .1); a.walkK = .9; sitterSeat(a, seat); a.sitIn = 0; a.sitFrom = [.1, -.1, .9];
    run(a, 3, see(a)); a.sitUp = true; run(a, 1.2, see(a));
  }
  assert(low > -.012, 'a sole ' + cm(-low) + ' under the floor');
  assert(high < .12, 'a foot ' + cm(high) + ' up in the air');
  return 'lowest ' + cm(low) + ', highest step ' + cm(high);
});

test('the pair at the window bar: no arm in the wood, no arm stretched to it from afar', () => {
  const POS = { standB: [-1.98, -3.55, -1.95], standC: [-2.95, -3.55, 2.08] };
  for (const id of ['standB', 'standC']) {
    const own = id === 'standB' ? 'R' : 'L';
    for (const i of STANCE_OF[id]) if (typeof i === 'number') assert(STANCES[i][own], id + ' lets the arm on the bar side hang (stance ' + i + ')');
    const [x, z, yaw] = POS[id], a = agent({ id, kind: 'stand', pos: V(x, 0, z), yaw, group: null });
    run(a, 2);
    for (let i = 0; i < STANCE_OF[id].length * 2; i++) {
      a.stI = i % STANCE_OF[id].length; a.stNext = 1e9; a.shots = i % 3 ? [] : [{}];
      run(a, 1.7, () => { const p = at(a.rig.J['wrist' + own]);
        assert(!(p.x < -2.03 && p.z > -3.35 && p.y < 1.113 && p.y > 1.02), id + ' has a wrist in the bar at ' + p.toArray().map((v) => v.toFixed(3))); });
    }
    a.pos.set(3, 0, 1); a.stI = 0; a.shots = []; run(a, 1.5);
    assert(Math.abs(at(a.rig.J['wrist' + own]).y - at(a.rig.J['hip' + own]).y) < .25, id + ' reaches for the bar from the dance floor');
    assert(BAR_AT[id], id + ' has no place on the bar');
  }
});

console.log(failed ? '\n' + failed + ' failed' : '\nall green');
process.exit(failed ? 1 : 0);
