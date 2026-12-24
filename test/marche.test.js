/* A walk that is a walk: feet that stay where they are put, a hand that passes the hip, and what
 * hangs loose following behind.
 *
 *     node test/marche.test.js
 *
 * It runs the REAL walk out of index.html (walkLayer, gaitStep, gaitLegs, handsClear, the springs)
 * on people.bin's own skeleton and outline, and measures what lot 9 of the characters audit asked
 * for (2026-12-24):
 *
 *   1. the foot that carries does not move: less than a centimetre from the moment it lands to the
 *      moment it leaves, at 60 and at 30 images a second. It used to skate at half a metre a second;
 *   2. nobody goes through the floor and nobody floats: one shoe at least is always down;
 *   3. a hand that swings goes round the hip ("la main passe a travers sa hanche", Simon,
 *      2026-12-24). The same walk without handsClear() is asserted too, as the control: a test that
 *      cannot see the defect cannot guard against it;
 *   4. knees bend forward only, and they arrive where they were sent;
 *   5. the pelvis is lowest with both feet down and highest over one, and rolls toward the free leg;
 *   6. the springs: they lag, they come back to rest, they never blow up after a long frame, and
 *      somebody carried across the room is not whipped;
 *   7. only what hangs is loose: nothing at the root of a hair, nothing at an apron's waist; and at
 *      rest the shader adds nothing;
 *   8. fifteen ways to speak with the hands, each with its place in a sentence, and none that asks
 *      a joint for more than LIMITS gives.
 *
 * What only a picture shows is in tools/vues/marche.js.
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
const span = (a, b) => { const i = need(html.indexOf(a), a), j = need(html.indexOf(b, i), b); return html.slice(i, j); };
vm.runInContext(`
var RM=false,HEAVY=0,FEM=false,guest=null,CAM={},ACT=null,guestSays=()=>false;
const traitsFor=()=>({heavy:HEAVY,fem:FEM,head:1}),outfitFor=()=>({apronC:1}),steerAgents=(a,x,z)=>[x,z],steerAround=(a,x,z)=>[x,z],courierGround=()=>0;
const zLip=()=>.105,WK={TYPE:0,THINK:1,SIP:2,STRETCH:3},DEG=Math.PI/180,FING0=17;
${['TOE0', 'smooth01', 'clamp2', 'clampN', 'damp', 'angleDamp', 'easeInOut', 'pulse', 'jit', 'GO_LAG', 'TURN_MAX', 'paceUp', 'turnTo', 'facing', 'GUEST_ACC', 'pushOn', 'dragged', 'overFeet', 'walkLayer', 'MAX_RATE', 'FLEX_MAX',
    'makePoseBuffer', 'clearPose', 'addPose', 'applyPose', '_sw', 'spring3', 'swayLayer', 'PONY_AT', 'hairFree', 'clothFree', 'wardrobe', 'legsUnder', 'hk'].map(grab).join('\n')}
${span('\nconst JOINT_NAMES=', '\nfunction makePoseBuffer(')}
${span('\nconst LIMITS={', '\n};')}
};
const POSE={};
${block}
const seatPelvisY=r=>.855*r.root.scale.y-.26;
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
${span('const GESTURES=[', '\n];')}
];
this.api={THREE,skeleton,walkLayer,stanceLayer,contactLayer,swayLayer,legsUnder,spring3,hairFree,clothFree,shellAt,bodyShell,makePoseBuffer,clearPose,applyPose,HAND_PTS,GAIT,LIMITS,GESTURES,STANCE_OF};
`, box);
const P = box.api, { THREE } = P;

let failed = 0;
const test = (name, f) => {
  try { const r = f(); console.log('ok   ' + name + (r ? '  (' + r + ')' : '')); }
  catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); }
};
const mm = (v) => (v * 1000).toFixed(1) + ' mm', V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- somebody who walks -------------------------------------------------------------------------
const agent = (o) => {
  const rig = P.skeleton(o.scale || 1, o.arm || 1);
  rig.legLen = .783; rig.body = { geometry: BODY.geometry, material: { userData: { uSwayH: { value: V(0, 0, 0) }, uSwayC: { value: V(0, 0, 0) } } } };
  return Object.assign({ id: 'x', kind: 'visitor', rig, buf: P.makePoseBuffer(), pos: V(0, 0, 0), yaw: 0, rootY: 0, groundY: 0, speed: 1, seed: .4,
    walkK: 0, walkPhase: 0, shots: [], mode: 0, sip: null, clock: 0, active: false, walkTarget: null }, o);
};
/* one frame of animateAgents(), without the layers that are not under test */
const frame = (a, dt) => {
  a.clock += dt; P.clearPose(a.buf);
  P.walkLayer(a, a.buf, a.clock, dt); P.stanceLayer(a, a.buf, dt); P.applyPose(a.rig, a.buf, dt);
  const r = a.rig.root; r.position.set(a.pos.x, a.rootY - (a.gait ? a.gait.drop : 0), a.pos.z); r.rotation.y = a.yaw;
  P.contactLayer(a, a.clock, dt); r.updateWorldMatrix(true, true); P.swayLayer(a.rig, dt, true);
};
const walk = (a, to, sec, dt, see) => { a.active = !!to; a.walkTarget = to; for (let i = 0; i < sec / dt; i++) { frame(a, dt); if (see) see(); } };
const WHO = [['small', { scale: .95, arm: .95, speed: .9 }], ['middle', {}], ['tall', { scale: 1.05, speed: 1.1 }], ['shorter steps', { swingK: .8, speed: .8 }]];
/* off, three metres, a stop, a right angle, a stop, a half turn */
const TRIP = [[[0, 3], 5], [null, 1.5], [[2, 3], 4], [null, 1], [[-1, 3], 5], [null, 1.5]];
/* the sole under one ankle, as the shoe was measured: its lowest point now */
const SH = vm.runInContext('SHOE', box), HEEL = [0, -SH.h, -SH.heel], BALL = [0, -SH.h, SH.ball], TIP = SH.tip - SH.ball;
/* the tip of the shoe, folded at the ball: the last thing on the floor when the heel is high */
const tipOf = (a, S) => { const t = a.rig.toe ? a.rig.toe[S] : 0, c = Math.cos(t), d = Math.sin(t); return a.rig.J['ankle' + S].localToWorld(V(0, .012 - SH.h - .012 * c - TIP * d, SH.ball + TIP * c - .012 * d)); };
const under = (a, S) => { const k = a.rig.J['ankle' + S], h = k.localToWorld(V(...HEEL)), b = k.localToWorld(V(...BALL)); return h.y < b.y ? ['heel', h, b] : ['ball', b, h]; };

test('the foot that carries stays where it was put, to the centimetre', () => {
  let worst = 0, where = '', steps = 0, low = 0, air = 0;
  for (const [n, o] of WHO) for (const dt of [1 / 60, 1 / 30]) {
    const a = agent(o), at = {}; walk(a, null, 1, dt);
    for (const [to, sec] of TRIP) walk(a, to, sec, dt, () => {
      let down = 0;
      for (const S of ['L', 'R']) {
        const G = a.gait, u = under(a, S); low = Math.min(low, u[1].y);
        if (Math.min(u[1].y, tipOf(a, S).y) < .006) down++;
        if (!G || !G[S].on) { at[S] = null; continue; }
        /* flat, or turning on the heel, or on the ball: the point it turns on */
        const p = G[S].a > .02 ? 'ball' : 'heel', q = p === u[0] ? u[1] : u[2];
        if (!at[S] || at[S][0] !== p) { at[S] = [p, q]; if (p === 'heel') steps++; continue; }
        const d = Math.hypot(q.x - at[S][1].x, q.z - at[S][1].z);
        if (d > worst) { worst = d; where = n + ' ' + S + ' on the ' + p + ' at ' + (1 / dt).toFixed(0) + ' a second'; }
      }
      if (!down) air++;
    });
  }
  assert(steps > 60, 'only ' + steps + ' steps were seen'); assert(worst < .010, 'a foot slid ' + mm(worst) + ' (' + where + ')');
  assert(low > -.004, 'a sole ' + mm(-low) + ' under the floor'); assert(!air, air + ' frames with nobody on the floor');
  return steps + ' steps, worst ' + mm(worst) + ', ' + where + '; lowest ' + mm(low);
});

/* the visitor under the arrows (Simon, 2026-12-24): left, right, left, or anywhere. He did the splits, knelt, and
   his feet crossed by 80 cm: 40 to 60 % of the frames */
test('the visitor turns on his feet: they do not cross, he does not sink', () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, any = Array.from({ length: 80 }, () => rnd() * 6.283);
  const zig = (p) => (t) => [Math.floor(t / p) % 2 ? 1 : -1, 0], PLAY = [[zig(.3), 8], [zig(.5), 8], [zig(.8), 8], [zig(1.5), 9], [(t) => [[0, 1], [1, 0], [0, -1], [-1, 0]][Math.floor(t / .7) % 4], 8],
    [(t) => { const y = any[Math.floor(t / .45)]; return [Math.sin(y), Math.cos(y)]; }, 30]];
  let low = 0, near = 9, across = 0, n = 0, slid = 0;
  for (const dt of [1 / 60, 1 / 30]) for (const [ctl, sec] of PLAY) {
    const a = agent({ id: 'guest', kind: 'guest', speed: 1.2 }), at = {}; box.guest = a; for (let i = 0; i < 20; i++) frame(a, dt);
    for (let t = 0; t < sec; t += dt) {
      a.ctl = ctl(t); frame(a, dt); const G = a.gait; if (!G) continue; n++;
      const L = a.rig.J.ankleL.getWorldPosition(V(0, 0, 0)), R = a.rig.J.ankleR.getWorldPosition(V(0, 0, 0)), lat = (R.x - L.x) * Math.cos(a.yaw) - (R.z - L.z) * Math.sin(a.yaw);
      low = Math.max(low, G.drop); near = Math.min(near, lat); if (lat < 0) across++;
      for (const S of ['L', 'R']) { const b = G[S].on ? [G[S].x + Math.sin(G[S].r) * SH.ball, G[S].z + Math.cos(G[S].r) * SH.ball] : null; if (b && at[S]) slid = Math.max(slid, Math.hypot(b[0] - at[S][0], b[1] - at[S][1])); at[S] = b; }
    }
  }
  box.guest = null;
  assert(low < .065, 'the pelvis went down ' + mm(low)); assert(near > -.06, 'one foot was ' + mm(-near) + ' across the other'); assert(across / n < .02, (100 * across / n).toFixed(1) + ' % of the frames with the feet crossed');
  assert(slid < .045, 'a planted foot slid ' + mm(slid) + ' in a frame');
  return 'pelvis ' + mm(low) + ' down at most, feet across in ' + (100 * across / n).toFixed(1) + ' % of ' + n + ' frames, by ' + mm(Math.max(0, -near)) + ' at most';
});

/* how far the hand is out of the clothes, over a walk. `alone`: handsClear() sees no hand, the control */
const outOf = (a, alone) => {
  const R = a.rig.restJ, J = a.rig.J, O = P.bodyShell(a.rig), T = P.HAND_PTS.map((p) => p[3]), inv = new THREE.Matrix4(), v = V(0, 0, 0); let gap = 9, n = 0;
  const set = (off) => P.HAND_PTS.forEach((p, i) => { p[3] = off ? -9 : T[i]; });
  a.active = true; a.walkTarget = [0, 7];
  for (let f = 0; f < 360; f++) {
    set(alone); frame(a, 1 / 60); set(false); if (a.walkK < .9) continue;
    for (const S of ['L', 'R']) for (const [j, M, q] of [[J.pelvis, O.trunk, R.pelvis], [J['hip' + S], O.thigh, R['hip' + S]]]) {
      const m = S === 'R' ? 1 : -1; inv.copy(j.matrixWorld).invert();
      for (const p of P.HAND_PTS) {
        v.set(p[0] * m, p[1], p[2]).applyMatrix4(J['wrist' + S].matrixWorld).applyMatrix4(inv);
        const o = P.shellAt(M, v.y + q[1], v.z + q[2]); if (o > 0) { n++; gap = Math.min(gap, (v.x + q[0]) * m - o - p[3]); }
      }
    }
  }
  assert(n > 1500, 'the hands never come near the body: the test sees nothing (' + n + ')'); return gap;
};
test('a hand goes by the hip, not through it', () => {
  let least = 9, who = '';
  for (const [n, o] of WHO) for (const seed of [.05, .5, .95]) { const g = outOf(agent({ ...o, seed })); if (g < least) { least = g; who = n; } }
  assert(least > 0, 'a hand ' + mm(-least) + ' inside the hip (' + who + ')');
  const c = outOf(agent({}), true); assert(c < -.01, 'left alone, the hands clear the hip too (' + mm(c) + '): this test guards nothing');
  return 'closest ' + mm(least) + ' (' + who + '); left alone, ' + mm(-c) + ' inside';
});

test('knees bend forward only, and the feet arrive where the walk sends them', () => {
  let knee = 9, miss = 0;
  for (const [, o] of WHO) { const a = agent(o); walk(a, null, 1, 1 / 60);
    for (const [to, sec] of TRIP) walk(a, to, sec, 1 / 60, () => { if (!a.gait) return;
      for (const S of ['L', 'R']) { const f = a.gait[S], w = a.rig.J['ankle' + S].getWorldPosition(V(0, 0, 0)), q = a.rig.J['knee' + S].quaternion;
        knee = Math.min(knee, 2 * Math.atan2(q.x, q.w)); miss = Math.max(miss, Math.hypot(w.x - f.ax, w.y - f.ay, w.z - f.az)); } }); }
  assert(knee > -.01, 'a knee bent backwards: ' + knee.toFixed(2) + ' rad'); assert(miss < .004, 'an ankle ' + mm(miss) + ' from where it was sent');
  return 'straightest knee ' + knee.toFixed(2) + ' rad, worst ankle ' + mm(miss);
});

test('the pelvis: low on two feet, high on one, and it drops on the side of the leg that swings', () => {
  const a = agent({}); walk(a, null, 1, 1 / 60); walk(a, [0, 9], 3, 1 / 60); let two = [], one = [], roll = 0, n = 0, lo = 9, hi = 0;
  walk(a, [0, 9], 4, 1 / 60, () => { const G = a.gait, y = a.rig.root.position.y; lo = Math.min(lo, y); hi = Math.max(hi, y); (G.L.on && G.R.on ? two : one).push(y);
    if (G.L.on !== G.R.on) { const free = G.L.on ? 'R' : 'L', f = G[free]; if (f.q > .25 && f.q < .6) { n++; const h = (S) => a.rig.J['hip' + S].getWorldPosition(V(0, 0, 0)).y; if (h(free) < h(free === 'L' ? 'R' : 'L')) roll++; } } });
  const mean = (v) => v.reduce((p, q) => p + q, 0) / v.length;
  assert(mean(two) < mean(one) - .004, 'the pelvis does not come down between two steps'); assert(hi - lo > .015 && hi - lo < .06, 'it rises and falls by ' + mm(hi - lo));
  assert(n > 20 && roll / n > .9, 'the hip of the free leg is not the lower one: ' + roll + ' of ' + n);
  return 'rises and falls ' + mm(hi - lo);
});

test('two frames in the same instant change nothing', () => {
  const a = agent({}); walk(a, [2, 2], 1, 1 / 60); const x = a.pos.x, z = a.pos.z, y = a.yaw; frame(a, 0);
  assert(Math.abs(a.pos.x - x) + Math.abs(a.pos.z - z) + Math.abs(a.yaw - y) < 1e-9, 'he moved, or he is nowhere: ' + [a.pos.x, a.pos.z, a.yaw]);
  walk(a, [2, 2], 4, 1 / 60); a.rig.root.traverse((o) => assert(o.matrixWorld.elements.every(Number.isFinite), 'a joint is nowhere'));
  assert(Math.hypot(a.pos.x - 2, a.pos.z - 2) < .05, 'he never got there');
});

test('the springs lag, settle, and never blow up', () => {
  for (const dt of [1 / 120, 1 / 60, 1 / 30, .1]) {
    const q = {}; let far = 0; P.spring3(q, 0, 0, 0, dt, 1.75, .26, 1.3);
    for (let i = 0; i < 1 / dt; i++) { P.spring3(q, i * dt * 1.2, 0, 0, dt, 1.75, .26, 1.3); far = Math.max(far, q.X - q.x); }
    assert(far > .01 && far < .25, 'behind by ' + mm(far) + ' at ' + (1 / dt).toFixed(0) + ' a second');
    for (let i = 0; i < 5 / dt; i++) P.spring3(q, q.X, 0, 0, dt, 1.75, .26, 1.3);
    assert(Math.abs(q.X - q.x) < .001, 'still ' + mm(q.X - q.x) + ' off after five seconds');
  }
  const a = agent({}), u = a.rig.body.material.userData; let hair = 0, cloth = 0;
  walk(a, null, 1, 1 / 60); walk(a, [0, 4], 6, 1 / 60, () => { hair = Math.max(hair, u.uSwayH.value.length()); cloth = Math.max(cloth, u.uSwayC.value.length()); });
  assert(hair > .004 && hair <= .0501 && cloth > .004 && cloth <= .0551, 'walking, hair ' + mm(hair) + ', cloth ' + mm(cloth));
  walk(a, null, 5, 1 / 60); assert(u.uSwayH.value.length() < .004 && u.uSwayC.value.length() < .004, 'nothing comes to rest: ' + mm(u.uSwayH.value.length()) + ', ' + mm(u.uSwayC.value.length()));
  a.pos.set(5, 0, 5); a.gait = a.feet = null; frame(a, 1 / 60); assert(u.uSwayH.value.length() < .01, 'carried across the room, the hair is whipped: ' + mm(u.uSwayH.value.length()));
  P.swayLayer(a.rig, 1 / 60, false); assert.strictEqual(u.uSwayH.value.length() + u.uSwayC.value.x + u.uSwayC.value.z, 0, 'from afar something still moves');
  return 'walking, hair ' + mm(hair) + ', cloth ' + mm(cloth);
});

test('an apron is told where the legs are, whoever wears it', () => {
  const a = agent({ kind: 'waiter' }), u = a.rig.body.material.userData; u.uLeg = { value: [0, 1, 2, 3].map(() => V(0, 0, -9)) }; a.rig.id = 'waiter';
  box.REAL.wear = {}; let far = 0; walk(a, [0, 4], 3, 1 / 60, () => { P.legsUnder(a.rig); const L = u.uLeg.value; far = Math.max(far, L[1].z, L[3].z); });
  assert(u.uSwayC.value.y > .07, 'the cloth takes the legs for threads: nothing holds it in front of a knee');      /* it asked for a flag only Simon has */
  const [hl, kl, hr, kr] = u.uLeg.value; assert(hl.x < -.03 && hr.x > .03 && hl.y > .8 && far > .10 && kl.y < .6 && kr.y < .6, 'the legs are not where the body has them: ' + far);
  P.swayLayer(a.rig, 1 / 60, true); assert(u.uSwayC.value.y > .07, 'the spring wipes it out');
});

test('only what hangs is loose', () => {
  const tip = [0, 1.55, -.17], root = [0, 1.712, -.105];
  assert.strictEqual(P.hairFree('pony', root, root, tip), 0, 'the pony tail leaves its tie'); assert(P.hairFree('pony', root, tip, tip) > .8, 'its tip does not move');
  assert.strictEqual(P.hairFree('pony', [0, 1.80, .06], tip, tip), 0, 'the hair drawn back to the tie moves too');
  for (const st of ['long', 'bob']) { assert.strictEqual(P.hairFree(st, root, [0, 1.75, -.09], tip), 0, st + ' moves on the skull'); assert(P.hairFree(st, root, [0, 1.50, -.1], tip) > .5, st + ' has stiff ends'); }
  for (const st of ['short', 'crop', 'afro', 'bun', 'curly']) assert.strictEqual(P.hairFree(st, root, tip, tip), 0, st + ' moves');
  const pos = []; for (let y = .50; y < 1.3; y += .02) pos.push(0, y, .12);
  const ap = P.clothFree({ pos: Float32Array.from(pos) }, true), top = P.clothFree({ pos: Float32Array.from(pos) }, false);
  pos.filter((_, i) => i % 3 === 1).forEach((y, i) => { if (y > .94) assert(ap[i] <= 1, 'the apron moves at ' + y.toFixed(2) + ' m, above its waist');      /* 1 of 127 only marks it as an apron */
    if (y > .62) assert.strictEqual(top[i], 0, 'a top moves above its hem'); });
  assert(ap[0] > 60, 'an apron\'s hem is stiff'); assert(top[0] < 0 && top[0] > -127, 'a hem moves like an apron, or not at all: ' + top[0]);
  assert(/if\(wCloth&&hairT\.w!=0\.\)/.test(html) && /const NOSWAY=\{value:new THREE\.Vector3\(\)\}/.test(html), 'at rest the shader moves something');
});

test('fifteen ways to speak with the hands, each in its place, none past what a joint can do', () => {
  const G = P.GESTURES; assert.strictEqual(G.length, 15); for (const at of [0, 1, 2]) assert(G.filter((g) => g.at === at).length >= 3, 'too few for place ' + at);
  let least = 9;
  G.forEach((g, i) => { const b = P.makePoseBuffer(); let big = 0;
    for (const e of [0, 1]) { P.clearPose(b); g.fn(e, b); for (const n in b) for (const x of 'xyz') assert(Math.abs(b[n][x]) < .02, 'gesture ' + i + ' starts or ends with ' + n + ' at ' + b[n][x].toFixed(2)); }
    for (let k = 0; k <= 1; k += .02) { P.clearPose(b); g.fn(k, b); for (const n in b) { const L = P.LIMITS[n.replace(/[LR]$/, '')]; if (!L) continue; const v = b[n]; big = Math.max(big, Math.abs(v.x), Math.abs(v.z));
      assert(v.x >= L.x[0] - .02 && v.x <= L.x[1] + .02 && v.y >= L.y[0] - .02 && v.y <= L.y[1] + .02, 'gesture ' + i + ' asks ' + n + ' for ' + v.x.toFixed(2) + ', ' + v.y.toFixed(2)); } }
    least = Math.min(least, big); });
  assert(least > .15, 'a gesture nobody would see: ' + least.toFixed(2));
});

console.log(failed ? '\n' + failed + ' failed' : '\nall green');
process.exit(failed ? 1 : 0);
