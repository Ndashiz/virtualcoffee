/* Nobody in front of the lens while Simon and the visitor talk.
 *
 *     node test/champ.test.js
 *
 * It runs the REAL line of sight out of index.html (inSight, sightClear, seatOpen, freeSeat) on the
 * real routes and the real interview shot, and checks (dialogue audit, lot 1, 2026-12-24):
 *
 *   1. at the table, the two chairs beside the lens are shut and the other two are open, whatever the
 *      screen: phone, tablet, 16:9, very wide;
 *   2. they shut early enough for somebody on his way to turn round, and open again once the
 *      visitor is across the room;
 *   3. no other route of the room comes into the picture: Florence's round, the courier, the
 *      stroller. If one of these fails, a waypoint has moved into the shot;
 *   4. the round's and the stance's clocks are two names. They were one for two days, and the waiter stood
 *      in front of the camera for up to twelve seconds per cup.
 *
 * Forty minutes of the whole cast are in tools/vues/champ.js.
 *
 * No dependencies, no runner. Exit code 0 means green.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(process.env.VC_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8');
const need = (i, what) => { assert(i >= 0, what + ' not found in index.html'); return i; };
const span = (a, b) => { const i = need(html.indexOf(a), a), j = need(html.indexOf(b, i + 1), b); return html.slice(i, j); };
const line = (a) => { const i = need(html.indexOf('\n' + a), a) + 1; return html.slice(i, html.indexOf(';', i) + 1); };

/* the shot applyStaging() installs, on a wide frame and on a phone */
const st = span('function applyStaging(){', '\nstagingReady=true');
const pick = (re) => { const m = re.exec(st); assert(m, re + ' not found in applyStaging'); return m; };
const cam = pick(/camBase\.set\(0,portrait\?([\d.]+):([\d.]+),portrait\?([\d.]+):([\d.]+)\)/).slice(1).map(Number);
const aim = pick(/camTarget\.set\(portrait\?0:(-?[\d.]+),portrait\?([\d.]+):([\d.]+),(-?[\d.]+)\)/).slice(1).map(Number);
const side = +pick(/pos=\[portrait\?0:([\d.]+),/)[1], fov = pick(/fov=portrait\?(\d+):(\d+)/).slice(1).map(Number);
const shot = (p) => p ? { pos: [0, cam[0], cam[2]], look: [0, aim[1], aim[3]], fov: fov[0] } : { pos: [side, cam[1], cam[3]], look: [aim[0], aim[2], aim[3]], fov: fov[1] };

/* and the five of the exchange (lots 2 and 3), opened as applyStaging() opens them on a narrow frame */
const TWO = {};
for (const n of ['duo', 'overV', 'overS', 'soloV', 'soloS']) {
  const m = new RegExp('\\n  ' + n + ':\\s*\\{two:1,pos:\\[([^\\]]+)\\],\\s*look:\\[([^\\]]+)\\],\\s*lens:(\\d+),fov:\\d+,fit:([\\d.]+)').exec(html); assert(m, n + ' not found in SHOTS');
  TWO[n] = { pos: m[1].split(',').map(Number), look: m[2].split(',').map(Number), lens: +m[3], fit: +m[4] };
}
const shots = (k) => { const o = { gameplay: shot(k < .75) }; for (const n in TWO) o[n] = Object.assign({ fov: Math.atan(Math.tan(TWO[n].lens * Math.PI / 360) * Math.max(1, TWO[n].fit / k)) * 360 / Math.PI }, TWO[n]); return o; };

const box = { console, Math, speaking: false, ACT: null, camera: { aspect: 16 / 9 }, SHOTS: shots(16 / 9), sitters: [],
  STORY: { on: false },
  guest: { state: 'off', mode: 'manual', pos: { x: 0, z: 0 } }, readerMakeRoom() { box.moved = true; }, moved: false };
vm.createContext(box);
vm.runInContext([line('const GUEST_SEAT='), line('const SIT_LANE='),
  span('const SIGHTS=', 'const _lh='), span('const SIT_SEATS=[', '/* A cup belongs'), span('const SEAT_SERVE=[', 'const SIT_ROOTY'),
  span('function freeSeat(a){', '\nfunction sitterSeat'), line('const BARISTA_HOME='), line('const WAITER_HOME='), line('const WAITER_BACK='), line('const BACK_OUT='), line('const BACK_IN ='), line('const WAITER_LANE='),
  line('const VISIT_PATH='), line('const ICE_CARRY='), line('const ICE_OUT=')].join('\n').replace(/^const /gm, 'var '), box);

let failed = 0;
const test = (name, fn) => { try { const r = fn(); console.log('ok   ' + name + (r ? '  (' + r + ')' : '')); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); } };
const SCREENS = { phone: 390 / 844, tablet: 3 / 4, 'laptop 16:10': 1.6, '16:9': 16 / 9, '21:9': 21 / 9, '32:9': 32 / 9 };
const each = (fn) => { for (const k in SCREENS) { box.camera.aspect = SCREENS[k]; box.SHOTS = shots(SCREENS[k]); fn(k); } };
const open = () => Array.from(box.SIT_SEATS, (s) => box.seatOpen(s) ? 'open' : 'shut').join(' ');
const ALL = 'open open open open', SHUT = 'open open shut shut';

test('at the table: the chairs beside the lens are shut, the others are open, on every screen', () => {
  box.guest.state = 'seated';
  each((k) => assert.strictEqual(open(), SHUT, k + ': ' + open()));
  for (let i = 0; i < 200; i++) assert.strictEqual(box.freeSeat({}).table, 0);
  return Object.keys(SCREENS).length + ' screens';
});

test('nobody at the table, or the visitor across the room: every chair is open', () => {
  box.guest.state = 'off'; assert.strictEqual(open(), ALL);
  box.guest.state = 'walk'; box.guest.mode = 'manual'; box.guest.pos = { x: 5.2, z: .9 };
  assert.strictEqual(open(), ALL);
});

test('they shut before he sits: three seconds on foot, or as soon as he is walked there', () => {
  box.guest.pos = { x: 5.2, z: .9 }; box.guest.mode = 'auto'; assert.strictEqual(open(), SHUT);
  box.guest.mode = 'manual'; box.guest.pos = { x: box.GUEST_SEAT.x + 3.4, z: box.GUEST_SEAT.z }; assert.strictEqual(open(), SHUT);
  const s = box.TABLE_NEAR / 1.2; assert(s > 2.7, 'only ' + s.toFixed(1) + ' s');
  box.moved = false; box.talkTick(.1); assert(box.moved, 'the reader is not told');
  return s.toFixed(1) + ' s';
});

test('a line stays on air over the breath between two clips, and only at the table', () => {
  box.guest.state = 'seated'; box.speaking = true; box.talkTick(.1); assert(box.onAir());
  box.speaking = false; for (let i = 0; i < 10; i++) box.talkTick(.1); assert(box.onAir(), 'cut after a second');
  for (let i = 0; i < 4; i++) box.talkTick(.1); assert(!box.onAir(), 'never ends');
  box.guest.state = 'walk'; box.speaking = true; box.talkTick(.1); assert(!box.onAir(), 'the welcome is not a conversation'); box.speaking = false;
});

test('no other route comes into the picture', () => {
  box.guest.state = 'seated';
  const R = { florence: [box.BARISTA_HOME, box.WAITER_BACK].concat(box.BACK_OUT, box.WAITER_LANE), 'florence, back': box.WAITER_LANE.slice().reverse().concat(box.BACK_IN, [box.WAITER_BACK, box.BARISTA_HOME]),
    trunk: box.SIT_LANE, stroller: box.VISIT_PATH, courier: box.ICE_CARRY, 'courier, out': box.ICE_OUT };
  each((k) => { for (const n in R) assert(box.sightClear(R[n]), n + ' crosses the shot on ' + k); });
  return Object.keys(R).length + ' routes';
});

test('Florence serves: the tray is hers, her round ends at her post, and nobody stands in her aisle', () => {
  assert(/\n  barista\.tray=tray;/.test(html), 'the tray is not hers'); assert(!/waiter\.tray/.test(html), 'the waiter still has one');
  const P = vm.runInContext(span('function servicePlan(j){', '\nfunction serviceAct') + '\nservicePlan', box);
  for (const mode of ['serve', 'clear']) for (let seat = 0; seat < 4; seat++) {
    const p = P({ mode, seat, t: box.SIT_SEATS[seat].table });
    assert.strictEqual(p[p.length - 1].legs[0], box.BARISTA_HOME); assert.strictEqual(p[1].legs[p[1].legs.length - 1], box.SEAT_SERVE[seat].stand);
  }
  /* two people cannot pass behind the counter (.61 m): the till is on the other side of her */
  assert(box.WAITER_HOME[0] < box.BARISTA_HOME[0] - .9, 'he is ' + (box.BARISTA_HOME[0] - box.WAITER_HOME[0]).toFixed(2) + ' m west of her');
});

test('her round has its own clock', () => {
  const s = span('function stanceLayer(', '\nfunction ');
  assert(!/a\.stT\b/.test(s), 'stanceLayer() winds a.stT, the state clock of the round, the courier and the sitters');
});

console.log(failed ? '\n' + failed + ' failed' : '\nall green');
process.exit(failed ? 1 : 0);
