#!/usr/bin/env node
/* THE CAMERA BEHIND THE VISITOR, UNDER THE ARROWS. (Simon, 2026-12-24: "the camera spins like mad".)
 *
 * The page's own guestCtl(), lensRoom(), recentre() and the lines of updateFollowShot() that turn the lens,
 * with a visitor reduced to a point that turns and walks:
 *   1. an arrow held, whichever, whatever way the camera looks: it never goes round and round;
 *   2. he goes where he was sent, straight, whatever the camera does meanwhile;
 *   3. left, right, left in the middle of the room moves nothing;
 *   4. its back to a wall it goes round, instead of climbing over his head;
 *   5. sent somewhere by a tap, it does come behind him, unhurried;
 *   6. a hand on the camera has the last word, and turns his way too.
 *
 *   node test/camera.test.js        VC_INDEX=/path/to/index.html for another page
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const html = fs.readFileSync(process.env.VC_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8');
const span = (a, b) => { const i = html.indexOf(a); assert(i >= 0, a + ' not found'); const j = html.indexOf(b, i); assert(j > i, b + ' not found'); return html.slice(i, j); };
const line = (n) => { const m = new RegExp('^(const|function) ' + n + '[=(].*', 'm').exec(html); assert(m, n + ' not found'); return m[0]; };
const box = { Math, PARTY: { film: false } }; vm.createContext(box);
vm.runInContext([line('smooth01'), line('clampN'), line('turnOf'), span('function damp(', '\n}') + '\n}', span('const GUEST_KEYMAP=', 'const guestKeys'), 'const guestKeys=new Set(),guest={state:"walk",pos:{x:0,z:0},yaw:0,walkK:0,ctl:null};',
  span('function guestCtl(){', '\n}') + '\n}', span('const CAM={', '\n};') + '\n};', span('function lensRoom(yaw){', 'function updateFollowShot(dt){'),
  'function lens(dt){' + span('  const moving=guest.walkK>.35;', '  /* --- inertia') + '}', 'this.api={CAM,guest,guestKeys,guestCtl,lens,lensRoom,turnOf};'].join('\n'), box);
const { CAM, guest, guestKeys, guestCtl, lens, lensRoom, turnOf } = box.api, DEG = 180 / Math.PI;

let failed = 0;
const test = (name, f) => { try { const r = f(); console.log('ok   ' + name + (r ? '  (' + r + ')' : '')); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); } };
const start = (x, z, yaw, cam) => { Object.assign(guest, { yaw, walkK: 0, ctl: null }); guest.pos.x = x; guest.pos.z = z; guestKeys.clear(); Object.assign(CAM, { yaw: cam, idle: 5, turn: 0, auto: 0, keys: 0, steady: 0, off: 0 }); };
/* what the page does in a frame, for somebody who weighs nothing */
const step = (dt, to) => {
  guest.ctl = to ? null : guestCtl(); const c = to ? [to[0] - guest.pos.x, to[1] - guest.pos.z] : guest.ctl, l = c ? Math.hypot(c[0], c[1]) : 0;
  if (l > .05) {
    guest.yaw += Math.max(-7 * dt, Math.min(7 * dt, turnOf(Math.atan2(c[0], c[1]), guest.yaw))); guest.walkK = Math.min(1, guest.walkK + dt * 6);
    guest.pos.x = Math.max(-2.6, Math.min(6.7, guest.pos.x + c[0] / l * 1.2 * dt)); guest.pos.z = Math.max(-2.4, Math.min(3.5, guest.pos.z + c[1] / l * 1.2 * dt));
  } else guest.walkK = 0;
  const y = CAM.yaw; lens(dt); return Math.abs(CAM.yaw - y);
};
const hold = (keys, sec, dt = 1 / 60, see) => { guestKeys.clear(); keys.forEach((k) => guestKeys.add(k)); let turned = 0, fast = 0; for (let t = 0; t < sec; t += dt) { const d = step(dt); turned += d; fast = Math.max(fast, d / dt); if (see) see(t); } return [turned, fast]; };
const U = 'ArrowUp', D = 'ArrowDown', L = 'ArrowLeft', R = 'ArrowRight', WAYS = [[U], [D], [L], [R], [U, L], [U, R], [D, L], [D, R]];

test('an arrow held ten seconds never sends the camera round and round', () => {
  let most = 0, fast = 0, who = '';
  for (const dt of [1 / 60, 1 / 30]) for (const cam of [0, .8, 1.57, 2.6, 3.14, -1.57, -.7]) for (const [x, z] of [[2, 0], [5.8, .3], [0, 3], [-2, -1]]) for (const w of WAYS) {
    start(x, z, cam + Math.PI, cam); const [t, f] = hold(w, 10, dt); if (t > most) { most = t; who = w.join('+') + ' from ' + x + ', ' + z; } fast = Math.max(fast, f);
  }
  assert(most < 1.25 * Math.PI, (most * DEG).toFixed(0) + '° in ten seconds: ' + who); assert(fast < 1.6, 'at ' + (fast * DEG).toFixed(0) + '° a second');
  return 'at most ' + (most * DEG).toFixed(0) + '°, ' + who;
});
test('he goes straight, whatever the camera does meanwhile', () => {
  for (const w of WAYS) for (const cam of [0, 1.2, 3]) { start(2, 0, cam + Math.PI, cam); let y = null, off = 0; hold(w, 8, 1 / 60, (t) => { if (t < .6) return; const h = Math.atan2(guest.ctl[0], guest.ctl[1]); if (y === null) y = h; off = Math.max(off, Math.abs(turnOf(h, y))); });
    assert(off < 1e-6, w.join('+') + ' bent his way by ' + (off * DEG).toFixed(1) + '°'); }
});
test('left, right, left in the middle of the room: the camera keeps still', () => {
  start(2, -.3, 0, Math.PI); let t = 0; for (let i = 0; i < 12; i++) t += hold([i % 2 ? L : R], .7)[0]; assert(t < .02, 'it turned ' + (t * DEG).toFixed(1) + '°');
});
test('its back to a wall, it goes round to where there is room', () => {
  for (const [x, z, cam, k] of [[4.5, .3, Math.PI / 2, D], [1, 2, 0, D], [0, 0, -Math.PI / 2, D]]) { start(x, z, cam + Math.PI, cam); const before = lensRoom(CAM.yaw); hold([k], 7);
    assert(lensRoom(CAM.yaw) > .35, 'from ' + x + ', ' + z + ' the lens is still ' + lensRoom(CAM.yaw).toFixed(2) + ' m from the wall (' + before.toFixed(2) + ' at first)'); }
});
test('sent somewhere, it comes round behind him, unhurried', () => {
  start(5, 0, -Math.PI / 2, -Math.PI / 2); let fast = 0; for (let t = 0; t < 5; t += 1 / 60) fast = Math.max(fast, step(1 / 60, [-2.5, 0]) * 60);
  const off = Math.abs(turnOf(guest.yaw + Math.PI, CAM.yaw)); assert(off < .12, 'it stopped ' + (off * DEG).toFixed(0) + '° from his back'); assert(fast < 1.6, 'at ' + (fast * DEG).toFixed(0) + '° a second');
});
test('a hand on the camera has the last word, and turns his way with it', () => {
  start(2, 0, Math.PI, 0); hold([U], 1); const h = Math.atan2(guest.ctl[0], guest.ctl[1]); CAM.yaw += .7; CAM.idle = 0; const [t] = hold([U], .8);
  assert(t < 1e-9, 'it turned against the hand'); assert(Math.abs(turnOf(Math.atan2(guest.ctl[0], guest.ctl[1]), h) - .7) < .01, 'his way did not follow');
});

console.log(failed ? '\n' + failed + ' failed' : '\nall green');
process.exit(failed ? 1 : 0);
