/* The party of the jukebox (2026-12-27): the real DANCE and PARTY blocks out of index.html, on a
 * clock and a record of their own.
 *
 *     node test/fete.test.js
 *
 *   1. the songs: a grid that goes forward at a tempo one can dance to, a take-off ON a beat of it;
 *   2. the film: five shots in order, his line once, and the cut to the dance on the beat where the
 *      song takes off, at 60 or 20 frames a second, with a record that is slow to start, heard late
 *      (WebKit), refuses to be wound forward, or never comes at all;
 *   3. nothing of it stays behind, whenever it is stopped: everybody to the centimetre where they
 *      were, Simon on his chair with his coffee, the lamps, the daylight, what was on the table;
 *   4. another record in the middle of it: the beat never jumps; and one chosen at any moment of
 *      the film or of the dance (the song switch), by the page's own transport: the cuts stay on
 *      the beat, his line is not cut, the old song is heard until the new one is there;
 *   5. the dance: hands and feet at a pace a body has, a foot that is down stays where it is, nothing
 *      out of an arm's reach, and his shoes on the table through all eight phrases;
 *   6. the spots: an arm between two dancers, half a metre to any chair or stool;
 *   7. nobody wears a headset any more (Simon, the same day);
 *   8. reduced motion, or a visitor on his chair: the music, and no film.
 *
 * What it looks like: any headless Chrome with jbPlayTrack(n), and PARTY.S.t for the moment. Exit
 * code 0 means green.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..'), html = fs.readFileSync(process.env.VC_INDEX || path.join(root, 'index.html'), 'utf8');
const THREE = require(path.join(root, 'three.min.js'));
const span = (a, b) => { const i = html.indexOf(a); assert(i >= 0, a + ' not found'); const j = html.indexOf(b, i); assert(j > i, b + ' not found'); return html.slice(i, j + b.length); };
const line = (n) => { const m = new RegExp('^(const|let|function) ' + n + '[=(].*', 'm').exec(html); assert(m, n + ' not found'); return m[0]; };
const fn = (n) => { const l = line(n); return /\}\s*(\/\*.*)?$/.test(l) ? l : span('function ' + n + '(', '\n}'); };
let failed = 0;
const test = (name, f) => { try { const r = f(); console.log('ok   ' + name + (r ? '  (' + r + ')' : '')); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); } };

function room(opt) {
  opt = opt || {};
  const V = THREE.Vector3, log = [], vis = () => ({ visible: true, position: new V(), rotation: new THREE.Euler() });
  const rig = () => { const J = {}, root = new THREE.Group(); for (const k of ['pelvis', 'spine', 'chest', 'neck', 'head']) { J[k] = new THREE.Object3D(); root.add(J[k]); } return { real: true, root, J, restJ: { pelvis: [0, .86, 0] } }; };
  const who = (id, kind, x, z, yaw, more) => Object.assign({ id, kind, pos: { x, y: 0, z }, yaw, rootY: 0, speed: .6, active: false, walkTarget: null, gazeLock: null, shots: [], rig: rig(), prop: null, group: null }, more);
  const book = vis(), group = { members: [], speaker: null, laughing: 0 };
  const A = who('standA', 'stand', -2.42, -4.28, .01, { group }), B = who('standB', 'stand', -1.98, -3.55, -1.83, { group }), C = who('standC', 'stand', -2.95, -3.55, 2.09, { group }),
    W = who('worker', 'worker', 1.324, -2.735, 3.14, { rootY: -.01, prop: vis() }), D = who('drinker', 'drinker', -1.706, -1.809, -1.57, { rootY: -.01, prop: vis() });
  group.members.push(A, B, C);
  const guest = who('guest', 'guest', 3.1, 2.4, 0, { state: 'walk', active: true, mode: 'manual' });
  const agents = [A, B, C, who('barista', 'barista', .42, -4.3, 0), W, D, who('reader', 'reader', -1.71, -.81, -.25, { rootY: -.01, prop: book }), who('waiter', 'waiter', 2.2, -4.4, 0, { active: true, walkTarget: [1, 2], tray: { visible: false } }), guest];
  const els = [{ paused: true, readyState: 4, seeking: false, currentTime: 0 }], cls = new Set();
  const g = {
    THREE, Math, Float32Array, Map, Object, console, RM: !!opt.RM, closing: null, cafeClosed: false, STORY: { on: false }, CAFE: { ready: true }, TOP_SIMON: .802, Y_AXIS: new V(0, 1, 0), _hq: new THREE.Quaternion(),
    guest, agents, groups: [group], JB_DANCERS: [A, B, C, W, D], G_STAND: group, guestKeys: new Set(), TOUR: { item: null }, tourEnd() {}, stopPilot() {}, turnLeaf() {},
    JB: { els, cur: 0, playing: false, lag: opt.lag || 0, beat: 0, levelSlow: .5, gels: [new THREE.PointLight(), new THREE.PointLight()], sconceGels: [0, 1, 2].map((x) => { const l = new THREE.PointLight(0, 0, 3.6); l.position.set(x, 2.55, 3.3); return l; }) },
    simonRig: rig(), simon: new THREE.Group(), simonHead: new THREE.Object3D(), makeFoot: () => ({ x: 0, y: 0, z: 0, r: 0, lift: 0 }), legsReach() {}, seatPelvisY: () => .597,
    simonBody: { rig: null, pos: { x: 0, z: -1.08 }, yaw: 0, rootY: -.258, groundY: 0, cupRest: new V(.23, .857, .37), hands: { L: { want: 'free' }, R: { want: 'cup' } }, feet: { L: { x: -.10, y: 0, z: .40, r: .10, lift: 0, to: null }, R: { x: .12, y: 0, z: .22, r: .20, lift: 0, to: null } } }, SIMON_FREE: 'free', HOLD_CUP: 'cup',
    cup: vis(), saucer: vis(), plate: vis(), pen: vis(), paper: vis(), croissant: [vis(), vis()], steam: [vis()], paperLifted: false,
    speak: (t, k) => log.push(['speak', k, t]), stopSpeaking() {}, cueWho: '', DATA: { en: { speech: { party_call: 'Hey' } } }, lang: 'en', muted: true, lipCtx: null, FACE: { simon: { react() {} } }, castFace: () => ({ react() {} }), jit: (b, s) => b * (1 + s * (Math.random() - .5)),
    camera: Object.assign(new THREE.PerspectiveCamera(), { aspect: opt.aspect || 1.78 }), SHOTS: { party: { pos: [0, 0, 0], look: [0, 0, 0] } }, CAM: { pitch: .19, dist: 2.7 }, CARD: { value: 0 }, levelK: 0, cutTo() {}, updateFollowShot() {}, tableShot: () => 'duo',
    hemi: { intensity: .38 }, winDir: { intensity: 1.9 }, keySpot: new THREE.SpotLight(), dimLightMaps: (k) => { g.maps = k; }, maps: 1, renderer: { shadowMap: {} },
    document: { getElementById: () => ({ classList: { add() {}, remove() {} } }), body: { classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c) } } }, addEventListener() {} };
  g.simonBody.rig = g.simonRig; g.simon.position.set(0, -.10, -1.08); g.keySpot.position.set(0, 2.7, -.3); g.keySpot.target.position.set(0, .8, -.3); g.cup.position.copy(g.simonBody.cupRest);
  vm.createContext(g);
  vm.runInContext([line('smooth01'), line('clamp2'), line('clampN'), line('turnOf'), fn('damp'), fn('angleDamp'), 'const GRIP_OF=new Map(),FINGERS={};' + span('const MUSIC=[', '\n];'), fn('beatAt'), fn('beatRate'),
    span('const JB_HOME=', '}));'), span('const DANCE=(()=>{', '\n})();'), span('const PARTY=(()=>{', '\n})();'), 'Object.assign(globalThis,{MUSIC,beatAt,beatRate,DANCE,PARTY});'].join('\n').replace(/\b(cueWho|levelK|paperLifted)=/g, 'globalThis.$1='), g);
  const br = { x: 0 }, J = g.simonRig.J;
  /* the record: asked for at time 0, on the air after `slow` seconds, or never */
  g.cls = cls; g.log = log; g.time = 0; g.shots = [];
  g.play = (i) => { const tr = g.MUSIC[i], from = Math.max(0, tr.kick - g.PARTY.LEAD); g.tr = tr; g.from = opt.norange ? 0 : from; els[0].currentTime = g.from; els[0].paused = false; els[0].readyState = opt.slow || opt.dead ? 0 : 4; g.JB.playing = true; g.JB.beat = g.beatAt(tr, from); g.t0 = g.time; g.PARTY.start(tr); };
  g.step = (dt) => {
    g.time += dt; const el = els[0], e = g.time - g.t0 - (opt.slow || 0);
    if (g.JB.playing && !opt.dead && e > 0) { el.readyState = 4; el.currentTime = g.from + e; g.JB.beat = g.beatAt(g.tr, el.currentTime - g.JB.lag); }
    const was = g.PARTY.S.shot; g.PARTY.tick(dt); g.tick = (g.tick || 0) + dt; if (g.tick >= .1) { g.PARTY.crowd(g.tick); g.tick = 0; }
    if (g.PARTY.film) g.PARTY.direct(dt);
    if (g.PARTY.up) g.PARTY.body(g.simonBody, J, br.x, dt);
    if (g.PARTY.S.shot !== was) g.shots.push([g.PARTY.S.shot, g.PARTY.S.t, g.beatAt(g.tr, el.currentTime - g.JB.lag), g.time - g.t0]);
  };
  g.run = (s, dt) => { for (let t = 0; t < s - 1e-9; t += dt || 1 / 60) g.step(dt || 1 / 60); };
  const v3 = (p) => p.toArray().map((x) => +x.toFixed(4)).join();
  g.state = () => [agents.filter((a) => a !== guest).map((a) => [a.id, a.pos.x, a.pos.z, a.yaw, a.rootY, a.speed, a.active, String(a.walkTarget), !!a.gazeLock && a.kind !== 'x' ? 'gaze' : '', a.prop ? a.prop.visible : '-', a.group ? a.group.members.map((m) => m.id).sort().join('+') : '-', !!a.dn].join(' ')).join('\n'),
    [g.simonBody.pos.x, g.simonBody.pos.z, g.simonBody.yaw, g.simonBody.rootY, g.simonBody.groundY, g.simonBody.hands.L.want, g.simonBody.hands.R.want, JSON.stringify(g.simonBody.feet), !!g.simonBody.dn].join(' '),
    [g.cup, g.saucer, g.plate, g.pen, g.paper, ...g.croissant, ...g.steam].map((o) => o.visible).join(), v3(g.cup.position), v3(g.keySpot.position), v3(g.keySpot.target.position), g.hemi.intensity, g.winDir.intensity, g.maps, g.JB.gels.concat(g.JB.sconceGels).map((l) => v3(l.position) + '@' + l.distance).join(' '), g.CAM.pitch, [...cls].join()].join('\n');
  return g;
}
const G = room(), { MUSIC, DANCE, PARTY } = G;

test('every song: a grid that goes forward, a take-off on a beat', () => {
  assert.strictEqual(MUSIC.length, 4);
  return MUSIC.map((m) => {
    for (let i = 1; i < m.grid.length; i++) { const bpm = 48000 / (m.grid[i] - m.grid[i - 1]); assert(bpm > 68 && bpm < 98, m.key + ': ' + bpm.toFixed(0) + ' at figure ' + i); }
    const b = G.beatAt(m, m.kick), off = Math.abs(b - Math.round(b)); assert(off < .04, m.key + ' takes off at beat ' + b.toFixed(2)); assert(m.kick > PARTY.LEAD && m.kick < m.dur / 3, m.key + ': ' + m.kick);
    assert(m.grid[m.grid.length - 1] / 100 > m.dur - 14, m.key + ': the grid stops early'); return Math.round(b);
  }).join(', ');
});
for (const [name, opt, sync] of [['as it should be', {}, .06], ['half a second to come', { slow: .5 }, .06], ['heard .6 s late', { lag: .6 }, .06], ['that cannot be wound forward', { norange: 1 }], ['that never comes', { dead: 1 }]])
  test('the film, with a record ' + name, () => {
    let worst = 0, len = 0;
    for (let i = 0; i < 4; i++) for (const dt of [1 / 60, 1 / 20]) {
      const g = room(opt); g.play(i); g.shots.push([g.PARTY.S.shot, 0, 0, 0]); let n = 0; while (g.PARTY.film && n++ < 2000) g.step(dt);
      assert.deepStrictEqual(g.shots.map((s) => s[0]), ['call', 'shoes', 'wide', 'hero', 'faces', ''], g.shots.map((s) => s[0]).join());
      assert.deepStrictEqual(g.log.map((l) => l[1]), ['party_call'], 'his line');
      assert(g.PARTY.on && g.PARTY.dancing && g.simonBody.rootY === .802 && g.agents.every((a) => a.dn), 'they are not dancing');
      if (sync) for (const s of g.shots.slice(2)) { const e = (s[2] - g.PARTY.S.kick), off = Math.abs(e - Math.round(e / 4) * 4) * g.PARTY.S.bt; worst = Math.max(worst, off); assert(off < sync + dt, 'the cut to « ' + s[0] + ' » is ' + (off * 1000).toFixed(0) + ' ms off the beat'); }
      len = Math.max(len, g.shots[5][3]); assert(len < 18, len + ' s');
    }
    return (sync ? 'cuts within ' + (worst * 1000).toFixed(0) + ' ms of the beat, ' : '') + len.toFixed(1) + ' s at most';
  });
test('stopped at any moment, everything is back where it was', () => {
  let n = 0;
  for (const at of [0, .2, .5, 1.3, 2.6, 3.7, 4.4, 5.1, 5.3, 8, 12, 15, 25]) for (const how of ['end', 'over', 'skip']) {
    const g = room(), was = g.state(); g.play(n % 4); g.run(at); if (how === 'skip') { g.PARTY.skip(); assert(!g.PARTY.film && g.PARTY.on); g.run(.6); assert(g.agents.every((a) => a.dn)); g.PARTY.end(); } else g.PARTY[how]();
    g.JB.playing = false; g.run(.5); assert(!g.PARTY.on && !g.PARTY.up, how + ' at ' + at + ' s: still on'); assert.strictEqual(g.state(), was, how + ' at ' + at + ' s'); assert.strictEqual(g.guest.active, true, 'the visitor cannot walk'); n++;
  }
  return n + ' ways';
});
test('another record: the beat never jumps', () => {
  const g = room(); g.play(0); g.run(20); let most = 0;
  for (const i of [1, 2, 3]) { const tr = g.MUSIC[i]; g.tr = tr; g.from = 0; g.t0 = g.time; g.PARTY.song(tr); for (let k = 0; k < 400; k++) { const b = g.PARTY.beat; g.step(1 / 60); const d = g.PARTY.beat - b; assert(d > 0, 'it goes back'); most = Math.max(most, d); } const e = g.JB.beat - g.PARTY.beat; assert(Math.abs(e - Math.round(e)) < .02, 'off the beat by ' + (e - Math.round(e)).toFixed(2)); }
  assert(most < .07, most); return 'at most ' + (most * 60).toFixed(1) + ' beats a second';
});
/* the transport itself (jbPlayTrack, jbSeek, jbBeat, the crossfade) on two records that take `late` seconds to land */
function deck(late) {
  const g = room(), els = [0, 1].map(() => ({ src: '', paused: true, readyState: 0, seeking: false, volume: 1, land: 0, on: [], at: 0,
    get currentTime() { return this.at; }, set currentTime(v) { this.at = v; if (this.readyState) { this.seeking = true; this.sk = .03; } },
    addEventListener(n, f) { if (n === 'loadedmetadata') this.on.push(f); }, pause() { this.paused = true; },
    play() { if (!this.readyState) this.land = late; this.paused = false; return null; } }));
  for (const el of els) { let src = ''; Object.defineProperty(el, 'src', { get: () => src, set(v) { src = v; el.at = 0; el.readyState = 0; } }); }
  const gain = () => ({ gain: { value: 0 } });
  Object.assign(g.JB, { els, cur: 0, idx: -1, playing: false, on: false, fade: null, exitFade: null, lagFrom: -1, join: false, nodes: { g: [gain(), gain()] } });
  Object.assign(g, { jbAudio: () => g.JB.nodes, jbYieldFloor() { g.log.push(['cut off']); }, TALKED: {}, jbEnterMode() { g.JB.on = true; }, jbRenderPanel() {}, jbSyncUI() {}, closeJukeboxPanel() {}, easeInOut: (k) => k });
  const fade = span('    if(JB.fade&&(JB.fade.k', 'JB.fade=null;}\n    }');
  vm.runInContext([fn('timeAt'), fn('jbPlayTrack'), fn('jbSeek'), fn('jbBeat'), 'function fadeStep(dt){const N=JB.nodes;' + fade + '}'].join('\n'), g);
  g.silent = 0; g.tick2 = (dt) => {
    for (const el of els) { if (el.paused) continue;
      if (!el.readyState) { if ((el.land -= dt) > 0) continue; el.readyState = 4; el.on.splice(0).forEach((f) => f()); continue; }
      if (el.seeking) { if ((el.sk -= dt) <= 0) el.seeking = false; continue; } el.at += dt; }
    g.time += dt; g.jbBeat(dt); if (els[g.JB.cur].readyState && g.JB.lagFrom >= 0) g.JB.lagFrom = -1; g.fadeStep(dt);
    const was = g.PARTY.S.shot; g.PARTY.tick(dt); if (g.PARTY.up) g.PARTY.body(g.simonBody, g.simonRig.J, 0, dt);
    if (g.heard && !els.some((el, i) => !el.paused && el.readyState && !el.seeking && g.JB.nodes.g[i].gain.value > .3)) g.silent += dt;
    if (g.PARTY.S.shot !== was) g.shots.push([g.PARTY.S.shot, g.song()]);
  };
  g.song = () => g.beatAt(g.MUSIC[g.JB.idx], els[g.JB.cur].at) - g.PARTY.S.kick;
  g.go = (s) => { for (let t = 0; t < s - 1e-9; t += 1 / 60) g.tick2(1 / 60); };
  return g;
}
test('another record, chosen at any moment: the picture stays on the beat', () => {
  let worst = 0, n = 0, silent = 0; const off = (x) => Math.abs(x - Math.round(x));
  for (const late of [.05, .35, .8]) for (const at of [.1, .6, 1.4, 2.6, 3.4, 4.1, 5.6, 7, 9.5, 12, 18]) for (const j of [1, 2, 3]) {
    const g = deck(late); g.jbPlayTrack(0); g.go(late + at); g.heard = true; const line = g.log.filter((l) => l[0] === 'cut off').length;
    g.jbPlayTrack(j); if (at === 2.6) { g.go(.1); g.jbPlayTrack(j + 1); g.go(.1); g.jbPlayTrack(j); }
    const film = g.PARTY.film, before = g.shots.length; g.go(24); n++;
    assert(!g.PARTY.film && g.PARTY.dancing && g.JB.idx === j, 'not dancing to it'); assert.deepStrictEqual(g.shots.map((s) => s[0]), ['shoes', 'wide', 'hero', 'faces', '']);
    if (film) { assert.strictEqual(g.log.filter((l) => l[0] === 'cut off').length, line, 'his line is cut'); assert.strictEqual(g.log.filter((l) => l[0] === 'speak').length, 1); }
    /* the cuts that come once it has landed, « shoes » apart (it is a third of a second before a beat, for his foot) */
    g.shots.slice(before).forEach((s, i) => { if (s[0] === 'shoes' || i === 0 && at > 3.3) return; const e = off(s[1]); worst = Math.max(worst, e); assert(e < .16, late + ' s late, at ' + at + ', song ' + j + ': « ' + s[0] + ' » at beat ' + s[1].toFixed(2)); });
    const e = off(g.song() - g.PARTY.beat); assert(e < .06, 'they dance ' + e.toFixed(2) + ' beat off'); silent = Math.max(silent, g.silent);
  }
  assert(silent < .25, silent.toFixed(2) + ' s of silence'); return n + ' changes, cuts within ' + worst.toFixed(2) + ' beat, ' + (silent * 1000).toFixed(0) + ' ms of silence at most';
});
test('the song switch: there during the film, and its taps and keys are its own', () => {
  assert(html.includes('near(".skip,.jsw")')); assert(!/body\.partying[^{]*\.jsw[^{]*\{[^}]*(hidden|none)/.test(html), 'the film hides it'); for (const i of ['jbSwitch', 'jswPrev', 'jswName', 'jswNext', 'jswList']) assert(html.includes('id="' + i + '"'), i);
});
test('the dance: a pace a body has, feet that stay down, nothing out of reach', () => {
  const { HR, HL, FR, FL, TURN } = DANCE; let hand = 0, foot = 0, reach = 0, slip = 0; const rate = 1.55, dt = 1 / 120;
  for (const o of [{ lead: true, amp: 1.1 }, ...[0, 1, 2, 3, 4].map((i) => ({ i, side: i % 2 ? 1 : -1, amp: 1.12 })), { i: 1, tight: true }]) {
    const d = DANCE.dancer(o); let q = null;
    for (let b = -8; b < 120; b += rate * dt) {
      DANCE.pose(d, b, 1, 1.15); const P = Array.from(d.P); assert(P.every(Number.isFinite), 'not a number at ' + b);
      for (const [k, s] of [[HR, 1], [HL, -1]]) reach = Math.max(reach, Math.hypot(P[k] - s * .17, P[k + 1] - 1.40, P[k + 2]));
      if (q) { for (const k of [HR, HL]) hand = Math.max(hand, Math.hypot(P[k] - q[k], P[k + 1] - q[k + 1], P[k + 2] - q[k + 2]) / dt);
        for (const k of [FR, FL]) { const v = Math.hypot(P[k] - q[k], P[k + 1] - q[k + 1]) / dt; foot = Math.max(foot, v); if (P[k + 3] < .001 && Math.abs(P[TURN] - q[TURN]) < 1e-6) slip = Math.max(slip, v); } }
      q = P;
    }
  }
  assert(hand < 7, 'a hand at ' + hand.toFixed(1) + ' m/s'); assert(foot < 3.2, 'a foot at ' + foot.toFixed(1) + ' m/s'); assert(slip < .75, 'a foot that is down slides at ' + slip.toFixed(2) + ' m/s'); assert(reach < .66, 'a hand ' + reach.toFixed(2) + ' m from its shoulder');
  return 'hands ' + hand.toFixed(1) + ' m/s, feet ' + foot.toFixed(1) + ', sliding ' + slip.toFixed(2) + ', reach ' + reach.toFixed(2) + ' m';
});
test('his shoes stay on the table, wherever he turns', () => {
  const d = DANCE.dancer({ lead: true, amp: 1.1 }), { FR, FL, TURN } = DANCE, [tx, tz] = PARTY.STAGE_AT; let far = 0;
  for (const yaw of [-1.9, -1, 0, 1, 1.9]) for (let b = 0; b < 64; b += .05) { DANCE.pose(d, b, 1, 1.17); const a = yaw + d.P[TURN], c = Math.cos(a), s = Math.sin(a);
    for (const [k, m] of [[FR, 1], [FL, -1]]) for (const q of [.17, -.07]) { const r = d.P[k + 2] * m, x = d.P[k] + Math.sin(r) * q, z = d.P[k + 1] + Math.cos(r) * q; far = Math.max(far, Math.hypot(tx + x * c + z * s, tz - x * s + z * c + .15)); } }
  assert(far < .70, 'a shoe ' + far.toFixed(3) + ' m from the middle of a table of .716'); return far.toFixed(3) + ' m of .716';
});
test('the spots: an arm apart, half a metre to any seat', () => {
  /* the model's own seats and tables (cafe.glb), the room's centre line */
  const seats = [[-.64, .52], [0, -1.08], [2.31, 1.92], [3.84, 1.70], [4.48, -.47], [6.01, -.68], [-.55, 2.55], [.97, 2.34], [-.79, -2.73], [-.16, -2.73], [1.32, -2.73], [1.96, -2.73], ...[-2.81, -1.81, -.81, .19, 1.19, 2.19].map((z) => [-1.71, z])], tables = [[0, -.15, .716], [3.07, 1.81, .45], [5.24, -.57, .45], [.21, 2.45, .45]];
  const all = [PARTY.FLOOR].concat(PARTY.SPOTS), five = all.slice(0, 6); let near = 9, seat = 9;
  five.forEach((p, i) => five.slice(i + 1).forEach((q) => { near = Math.min(near, Math.hypot(p[0] - q[0], p[1] - q[1])); }));
  for (const p of all) { for (const s of seats) seat = Math.min(seat, Math.hypot(p[0] - s[0], p[1] - s[1])); for (const t of tables) assert(Math.hypot(p[0] - t[0], p[1] - t[1]) > t[2] + .25, p + ' is in a table'); }
  assert(near > .9 && seat > .55, near + ' ' + seat); return near.toFixed(2) + ' m apart, ' + seat.toFixed(2) + ' m to a seat';
});
test('no headset left', () => { for (const w of ['jbHeadset', 'jbDon', 'jbHs', 'JB_HS_', 'jbRack', 'Silent disco<']) assert(!html.includes(w), w); });
test('reduced motion, a visitor on his chair, closing time: no film', () => {
  assert(!room({ RM: true }).PARTY.can()); const g = room(); assert(g.PARTY.can()); g.guest.state = 'seated'; assert(!g.PARTY.can()); g.guest.state = 'walk'; g.closing = {}; assert(!g.PARTY.can());
  assert(html.includes('party=!auto&&(!PARTY.on||PARTY.S.out>0)&&PARTY.can()')); assert(html.includes('function startPilot(){\n  if(PARTY.on)jbExitMode();'), 'going to his table has to end it');
});
console.log('\n' + (failed ? failed + ' failed' : 'all green')); process.exit(failed ? 1 : 0);
