/* The stories of the arrival: the real block out of index.html, on a clock of its own.
 *
 *     node test/stories.test.js
 *
 *   1. three stories, in Simon's order (move, open, talk), each with its cues in time and before its
 *      end, a title and a sentence that names the right gesture on a computer and on a phone;
 *   2. played alone they go to the front door by themselves, at every visit, the tenth as the first;
 *      they come with the room, even when the wake-up screen has given up on it, unless a hand is on a button;
 *      on a page reloaded in the middle of the conversation they end on the chair;
 *   3. nothing of a story stays behind, whenever it is left: no key held, no visitor in the room, no
 *      gold ring, the interview's shot back, and the stage is empty between two stories as well;
 *   4. a pause stops the clock and the picture; next, back, skip, the arrows and Escape do what they say;
 *   5. reduced motion gets one still picture and no clock;
 *   6. the café closing over a story does not open the front door behind it;
 *   7. the room knows it is only a story: the chair, the pilot, the chase, the reader and the nudge
 *      do not take this visitor for one.
 *
 * What it looks like: the page itself, or any headless Chrome with STORY.go(n). Exit code 0 means green.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(process.env.VC_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8');
const from = html.indexOf('const STORY=(()=>{'), to = html.indexOf('\n})();\n', from);
assert(from > 0 && to > from, 'the STORY block is not where it was');
const src = html.slice(from, to + 7) + '\nglobalThis.STORY=STORY;';

function el(tag) {
  const cls = new Set(), on = {};
  const e = { tagName: tag || 'DIV', style: {}, hidden: false, children: [], attr: {}, textContent: '', on,
    classList: { add: (...a) => a.forEach((c) => cls.add(c)), remove: (...a) => a.forEach((c) => cls.delete(c)), contains: (c) => cls.has(c),
      toggle: (c, f) => ((f === undefined ? !cls.has(c) : f) ? cls.add(c) : cls.delete(c)) },
    get className() { return [...cls].join(' '); }, set className(v) { cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach((c) => cls.add(c)); },
    set innerHTML(v) { e.html = v; e.children = (v.match(/<(i|em|span)>/g) || []).map(() => { const k = el(); k.firstChild = el(); return k; }); }, get innerHTML() { return e.html || ''; },
    querySelector: (q) => (e.q[q] = e.q[q] || el()), q: {},
    addEventListener: (n, f) => { on[n] = f; }, setAttribute: (k, v) => { e.attr[k] = v; }, focus() {}, setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 400, top: 40, width: 450, height: 800 }), clientWidth: 450, clientHeight: 800, offsetWidth: 1,
    getContext: () => ({ setTransform() {} }) };
  return e;
}

function room(opt) {
  opt = opt || {};
  const E = {}, store = opt.store || {}, W = {}, log = [];
  const V = class { set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } copy() { return this.set(0, 0, 0); } project() { return this; } };
  const face = () => ({ active: false, start(t) { this.active = true; log.push(t); }, stop() { this.active = false; } });
  const g = {
    THREE: { Vector3: V }, Math, setTimeout: () => 0, clearTimeout() {}, innerHeight: 900,
    RM: !!opt.RM, TOUCH: !!opt.touch, backToTable: null, cafeClosed: false, entering: false, howtoHideT: 0, camColliders: null, markerA: 0, walkPingA: 0,
    document: { getElementById: (id) => (E[id] = E[id] || el()), body: el() },
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } },
    addEventListener: (n, f, c) => { (W.all = W.all || []).push([n, f]); if (n !== 'keydown' || String(f).includes('S.on')) W[n] = f; }, navigator: { webdriver: !!opt.robot }, location: { search: opt.search || '' },
    renderer: { domElement: el() }, camera: {}, CARD: { value: 0 }, CAM: {},
    guest: { state: 'off', active: false, pos: { set(x, y, z) { this.x = x; this.z = z; } }, rig: { root: { visible: false, scale: { x: 1 } } }, blob: { visible: false }, sit: null },
    guestKeys: new Set(), GUEST_SPAWN: [3.95, -.85], GUEST_SEAT: { x: -.64, z: .52, yaw: 2.7 }, GUEST_SIT: { x: -.6, z: .45, yaw: 2.7 },
    seatPelvisY: () => .5, tapTarget: (x, z) => [x, z], showWalkMarker() { g.walkPingA = 1; },
    showSeatMarker(on) { g.marker = on; }, seatMarker: { userData: { label: { visible: true }, want: 0 } },
    READABLES: [{ key: 'nagelmackers', card: true, w: 420, h: 560, redraw() {}, mesh: { localToWorld: (v) => v } }],
    SHOTS: { story: {}, soloV: { pos: [1, 1, 1], look: [0, 1, 0] }, soloS: { pos: [1, 1, 1], look: [0, 1, 0] } },
    SCENES: { experience: [{ text: 'So, what do you do?', mood: ['warm'] }, { text: 'I am a manager. These days, a bank.' }], education: [{ text: 'Why?' }], skills: [{ text: 'Good at?' }] },
    FACE: { simon: face() }, cutTo(n) { g.shot = n; }, updateFollowShot() {}, dressGuest() { g.dressed = (g.dressed || 0) + 1; },
    renderHowto(m) { g.how = m; }, showHowto() { g.door = (g.door || 0) + 1; }, cvPanelOpen: () => !!g.cv
  };
  const mate = face(); g.castFace = () => mate; g.mate = mate;
  E.boot = opt.boot || null; g.document.getElementById = (id) => (id === 'boot' ? E.boot : (E[id] = E[id] || el()));
  E.stCur = el(); Object.defineProperty(E.stCur, 'lastElementChild', { get: () => (E.tip = E.tip || el()) });
  E.stKeys = el(); E.stKeys.children = ['ArrowUp', 'ArrowLeft'].map(() => el());
  const ctx = vm.createContext(g); vm.runInContext(src, ctx);
  g.run = (s) => { for (let t = 0; t < s; t += 1 / 60) { if (g.STORY.on && !g.STORY.frozen()) g.STORY.tick(1 / 60); g.STORY.direct && g.STORY.on && g.STORY.direct(1 / 60); } };
  g.E = E; g.store = store; g.log = log; g.touch = (n, e) => W.all.forEach((q) => { if (q[0] === n && !String(q[1]).includes('S.on')) q[1](e || { target: { closest: () => null } }); });
  g.key = (k, tag) => { const e = { key: k, target: { tagName: tag || 'BODY' }, d: 0, s: 0, preventDefault() { e.d = 1; }, stopImmediatePropagation() { e.s = 1; } }; W.keydown(e); return e; };
  return g;
}
const empty = (g, why) => {
  assert.strictEqual(g.STORY.on, false, why);
  assert.strictEqual(g.guest.state, 'off', why); assert(!g.guest.active && !g.guest.rig.root.visible && !g.guest.blob.visible, why + ': somebody is still there');
  assert(!g.guest.sit && !g.guest.moveTo, why + ': still sitting, or still going somewhere');
  assert.strictEqual(g.guestKeys.size, 0, why + ': a key is still down'); assert(!g.marker && g.markerA === 0, why + ': the gold ring stayed');
  assert(g.seatMarker.userData.label.visible, why + ': the sign over the chair is gone'); assert.strictEqual(g.shot, 'gameplay', why); assert.strictEqual(g.CARD.value, 0, why);
  assert(!g.FACE.simon.active && !g.mate.active, why + ': a mouth is still moving'); assert(!g.document.body.classList.contains('storying'), why);
};

/* 1 */
for (const touch of [false, true]) {
  const L = room({ touch }).STORY.LIST;
  assert.strictEqual(L.map((s) => s.key).join(), 'walk,open,talk');
  for (const s of L) {
    let t = 0; for (const c of s.cues) { assert(c[0] >= t, s.key + ': cues out of order at ' + c[0]); t = c[0]; }
    assert(t < s.len, s.key + ' ends before its last cue'); assert(s.len <= 13, s.key + ' is too long for a story');
    assert(s.title && s.text.length < 110, s.key + ': more than two or three lines');
  }
  assert(touch ? /Tap the floor/.test(L[0].text) && !/arrow|click/i.test(L[0].text) : /arrow keys/.test(L[0].text) && !/tap/i.test(L[0].text));
  assert(new RegExp(touch ? 'tap it' : 'click it').test(L[1].text));
  /* a finger is not a mouse: no word of one in the stories of the other, and two fingers only where there are fingers */
  assert(!L.some((s) => (touch ? /click|arrow|\bkeys?\b|hold and drag/i : /\btap\b|finger|slide/i).test(s.title + ' ' + s.text)), 'the words of the other machine');
  assert.strictEqual(/one finger.*two/.test(L[0].text), touch);
  const g = room({ touch }); let names = new Set(), near = 0; g.STORY.open();
  for (let t = 0; t < L[0].len - .1; t += 1 / 60) { g.run(1 / 60); if (g.E.tip.classList.contains('on')) names.add(g.E.tip.textContent); if (g.STORY.S.zoom) near = 1; }
  assert.strictEqual([...names].sort().join(), touch ? 'Slide,Tap' : 'Click,Hold and drag', 'the gesture is named'); assert.strictEqual(!!near, touch, 'the zoom of two fingers');
  g.STORY.go(1); assert(!g.STORY.S.zoom && !g.E.stPinch.classList.contains('on') && !g.E.tip.classList.contains('on'), 'a gesture stayed on the next story');
}

/* 2 */
{
  const g = room({ boot: el() });
  assert(g.STORY.booting() && g.STORY.due()); g.STORY.open(true); g.run(3);
  assert.strictEqual(g.STORY.S.t, 0, 'it played behind the wake-up screen');
  g.E.boot = null; const T = g.STORY.LIST.reduce((a, s) => a + s.len, 0);
  g.run(T - 1); assert(g.STORY.on); g.run(2);
  empty(g, 'played to its end'); assert.strictEqual(g.door, 1, 'the front door'); assert.strictEqual(g.how, 'welcome');
  assert.strictEqual(g.log.length, 3, 'the question, and two sentences of the answer');
  assert.strictEqual(g.dressed, 1); assert.deepStrictEqual(g.store, {}, 'something is remembered'); assert(room({ store: g.store }).STORY.due(), 'the next visit does not get them');
}

/* 2 again, on a page reloaded in the middle of the conversation: they end on the chair, not on the front door */
for (const how of ['alone', 'skip']) {
  const g = room(); let back = 0; g.backToTable = () => { back++; g.backToTable = null; assert(!g.STORY.on && g.guest.state === 'off', 'seated under a story'); assert(!g.guest.walkTarget && !g.guest.moveTo, 'they get up from the chair to finish the walk of the story'); };
  g.STORY.open(true); g.run(2); assert(g.STORY.on && !back); g.guest.walkTarget = [1.7, 1.9]; if (how === 'skip') g.STORY.close(); else g.run(g.STORY.LIST.reduce((a, s) => a + s.len, 0));
  assert(!g.STORY.on); assert.strictEqual(back, 1, how + ': not taken back to the chair'); assert.strictEqual(g.door || 0, 0, how + ': the front door');
}

/* 2 again, on a slow line: the wake-up screen has gone before the room is there */
{
  let g = room(); assert(!g.STORY.booting() && g.STORY.due(), 'a first visitor on a slow line does not get them'); g.STORY.open(true); g.run(1); assert(g.STORY.S.t > .9);
  const onButton = { target: { closest: (q) => /button/.test(q) } };
  g = room(); g.touch('pointerdown', onButton); assert(!g.STORY.due(), 'taken from under a hand'); g = room(); g.touch('keydown', onButton); assert(!g.STORY.due()); g = room(); g.touch('keydown', { key: 'Tab' }); assert(!g.STORY.due());
  g = room(); g.touch('pointerdown'); g.touch('keydown'); assert(g.STORY.due(), 'lost for a tap on nothing');
  g = room({ boot: el() }); g.touch('pointerdown', onButton); assert(g.STORY.due(), 'a tap on the wake-up screen is not an answer');
  assert(room({ store: { 'vc:stories': '1' } }).STORY.due(), 'whoever saw them before the 27th does not get them'); assert(!room({ robot: true }).STORY.due() && !room({ search: '?fullres' }).STORY.due());
}

/* 3: left at every cue, and one frame after */
for (const touch of [false, true]) {
  const n = room({ touch }).STORY.LIST.length;
  for (let i = 0; i < n; i++) {
    const cues = room({ touch }).STORY.LIST[i].cues.map((c) => c[0]);
    for (const t of [0].concat(cues)) {
      const g = room({ touch }); g.STORY.open(); g.STORY.go(i); g.run(t + .05); g.STORY.close(); empty(g, 'story ' + i + ' left at ' + t);
      const h = room({ touch }); h.STORY.open(); h.STORY.go(i); h.run(t + .05); h.STORY.go((i + 1) % n);
      assert.strictEqual(h.guestKeys.size, 0); assert(!h.mate.active && !h.FACE.simon.active, 'speaking into the next story');
      assert(h.guest.rig.root.visible || (i + 1) % n === 2);
    }
  }
}

/* 4 */
{
  const g = room(); g.STORY.open(); g.run(1);
  g.E.stHold.on.click(); assert(g.STORY.frozen()); let t = g.STORY.S.t; g.run(2); assert.strictEqual(g.STORY.S.t, t);
  g.E.stHold.on.click(); g.run(1); assert(g.STORY.S.t > t);
  g.cv = true; assert(g.STORY.frozen(), 'the resume is open over it'); g.cv = false;
  g.E.stNext.on.click(); assert.strictEqual(g.STORY.S.i, 1); g.E.stPrev.on.click(); assert.strictEqual(g.STORY.S.i, 0); assert(g.E.stPrev.hidden);
  let e = g.key('ArrowRight'); assert(e.d && e.s, 'the arrow reached the room'); assert.strictEqual(g.STORY.S.i, 1);
  g.key('ArrowLeft'); g.key('ArrowLeft'); assert.strictEqual(g.STORY.S.i, 0, 'before the first there is nothing');
  g.key(' '); assert(g.STORY.S.held); g.key(' '); assert(!g.STORY.S.held);
  e = g.key(' ', 'BUTTON'); assert(!g.STORY.S.held && !e.d && e.s, 'space on a button is that button'); e = g.key('Tab'); assert(!e.d && !e.s);
  const z = g.E.stZone.on, p = (x, ms) => { z.pointerdown({ timeStamp: 0, clientX: x, pointerId: 1 }); z.pointerup({ timeStamp: ms, clientX: x }); };
  p(700, 80); assert.strictEqual(g.STORY.S.i, 1); p(430, 80); assert.strictEqual(g.STORY.S.i, 0); p(700, 900); assert.strictEqual(g.STORY.S.i, 0, 'a finger that stayed is a pause');
  z.pointerdown({ timeStamp: 0, clientX: 700, pointerId: 1 }); assert(g.STORY.frozen()); z.pointerup({ timeStamp: 200, clientX: 600 }); assert.strictEqual(g.STORY.S.i, 1, 'a swipe');
  g.key('Escape'); empty(g, 'Escape'); assert(!g.key('ArrowRight').s, 'and the arrows are the room\'s again');
  g.STORY.open(); assert(g.STORY.on, 'played again from the front door'); g.E.stSkip.on.click(); empty(g, 'Skip');
  g.entering = true; g.STORY.open(); assert(!g.STORY.on, 'not in the middle of a visit');
}

/* 5 */
{
  const g = room({ RM: true }); assert.strictEqual(g.STORY.LIST.length, 1); g.STORY.open(); g.run(30);
  assert(g.STORY.on && g.STORY.S.t === 0 && g.guest.state === 'seated'); assert(g.E.stAsk.classList.contains('on')); assert(g.E.stHold.hidden && !g.log.length);
  g.E.stNext.on.click(); empty(g, 'reduced motion'); assert.strictEqual(g.door, 1);
}

/* 6 */
{ const g = room(); g.STORY.open(); g.STORY.go(2); g.run(6); g.cafeClosed = true; g.STORY.leave(); empty(g, 'closing time'); assert(!g.door); g.STORY.open(); assert(!g.STORY.on); }

/* 7 */
const has = (a, why) => assert(html.includes(a), why);
has('if(STORY.on){STORY.direct(dt);return;}', 'the camera');
has('if(a.state==="walk"&&STORY.on){', 'the chair would take him: tickGuest');
has('function tableSoon(){\n  if(STORY.on)return false;', 'the reader would give up her stool');
has('if(STORY.on)return;                        /* the visitor of a story', 'the chase would count from here');
has('||cafeClosed||STORY.on||PARTY.film)return false;', 'the nudge and the drag: lookActive');
has('if(STORY.on)STORY.leave();\n  entering=true;', 'going in from under a story');
has('if(STORY.on)STORY.leave();\n  if(backToTable)backToTable();\n  if(entered||entering)return;', 'closing time, and nobody in the middle of a conversation is put out by it');
has('if(STORY.due())STORY.open(true);', 'they come with the room'); has('else if(backToTable)backToTable();', 'the chair without them: somebody is already on a button');

/* 8. Around the card there is nothing to see (Simon, 2026-12-26): the dark is solid, and the card takes the window */
const dark = /\.stdark\{[^}]*\}/.exec(html)[0];
assert(/0 0 0 200vmax #[0-9a-f]{6};/.test(dark), 'the room shows through around the card');
assert(!/\.stcard\{[^}]*aspect-ratio/.test(html) && /--cw:min\(94vw,/.test(html), 'the card is narrow again');

console.log('stories.test.js OK');
