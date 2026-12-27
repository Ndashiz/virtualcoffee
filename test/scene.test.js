/* The two of them talk: the script, and the small stage manager that plays it.
 *
 *     node test/scene.test.js
 *
 * It takes SCENES and the REAL conversation code out of index.html (playSection, playScene, speak,
 * endSpeech, the watchdog) and plays a scene on a clock of its own (dialogue audit, lot 2, 2026-12-24):
 *
 *   1. every line has a clip made from the very words on the screen (test/talk-lines.json, written with
 *      the voices), the moment each of its sentences begins, an expression that exists, a gesture on a
 *      word that is said, a silence in the range the ear takes for a conversation, and a shot that
 *      shows the face of whoever speaks, long enough to be looked at;
 *   2. the lines come in order, one at a time, with the written silence between them, the right mouth
 *      moves, the camera is on the speaker before the first word, and the menu waits a second after the last;
 *   3. a clip that ends twice (the event and the watchdog) moves the scene on by one line, not two;
 *   4. Stop, at any moment, silences included: nothing plays afterwards; a topic counts once it has been
 *      told, and one cut before that can be taken up where it was; Next goes one line further;
 *   5. asked again, he says so once the question is out;
 *   6. the visitor's turn: he takes an answer, or his character gives one after a while, never the same
 *      twice in a row; the goodbye closes the café; the menu never asks more than three things at once;
 *      a page out of sight waits;
 *   7. all of it again with the lines played from memory, which is what a real browser does;
 *   8. no network, no sound: the exchange goes on in silence, subtitles at the pace of speech, and
 *      the browser's own voice never sits at the table;
 *   9. ?solo is the monologues they were.
 *
 * What it looks and sounds like is tools/vues/scene.mjs. No dependencies. Exit code 0 means green.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(process.env.VC_INDEX || path.join(root, 'index.html'), 'utf8');
const span = (a, b) => { const i = html.indexOf(a); assert(i >= 0, a + ' not found'); const j = html.indexOf(b, i + 1); assert(j > 0, b + ' not found'); return html.slice(i, j); };

/* promises that answer at once: the clock below is ours, nothing may wait outside of it */
class Now {
  constructor(f) { this.v = undefined; this.bad = false; f((v) => { this.v = v; }, (e) => { this.v = e; this.bad = true; }); }
  then(ok) { if (this.bad) return this; let v; try { v = ok(this.v); } catch (e) { if (!/^audio\//.test(e.message)) throw e; return new Now((r, no) => no(e)); } return v instanceof Now ? v : new Now((r) => r(v)); }
  catch(no) { if (!this.bad) return this; no(this.v); return new Now((r) => r()); }
}
Now.resolve = (v) => new Now((r) => r(v));
/* memory: the page has an AudioContext, the lines are played from memory (Take); else from elements, primed */
function stage(query, memory) {
  let now = 0, n = 0; const T = new Map(), log = [];
  const at = (f, ms, every) => { T.set(++n, { f, t: now + (ms || 0), every }); return n; };
  const el = () => ({ dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, appendChild() {}, insertBefore() {}, setAttribute() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], matches: () => false, contains: () => false, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) });
  class Performer { constructor(id) { this.id = id; } start(t, s) { this.active = true; log.push([now, 'mouth', this.id, t, s.mood, s.look]); } stop() { this.active = false; } react(x) { log.push([now, 'react', this.id, x]); } mark() {} inhale() {} beat() {} }
  const LEN = 1000;
  class Audio {
    constructor(f) { this.src = f; this.readyState = 4; this.duration = LEN / 1000; this.currentTime = 0; }
    play() { if (box.priming) { log.push([now, 'primed', this.src]); return Promise.resolve(); }
      this.on = true; log.push([now, 'play', this.src]); at(() => { if (!this.on) return; this.ended = true; log.push([now, 'end', this.src]); const f = () => this.onended && this.onended(); box.late ? at(f, 5) : f(); if (box.late) box.dog(); }, LEN); return Promise.resolve(); }
    pause() { this.on = false; } addEventListener() {}
  }
  const guest = { face: new Performer('guest'), rig: { opts: { fem: true } }, state: 'seated' };
  const box = { console, Math, Set, Map, Object, Promise, location: { search: query || '' }, log, guest, priming: false, late: false,
    setTimeout: (f, ms) => at(f, ms), clearTimeout: (i) => T.delete(i), setInterval: (f) => { box.dog = f; }, window: {}, document: { body: { classList: { contains: () => false } }, getElementById: el, createElement: el, hidden: false, addEventListener(n, f) { if (n === 'visibilitychange') box.seen = f; } }, TOUCH: false, entered: true, cafeClosed: false, closing: null, beerMode: false, JB: {}, PARTY: { on: false, film: false }, cvDlEl: { click() { log.push([now, 'cv']); } },
    Audio, FACE: { simon: new Performer('simon'), Performer }, castFace: (a) => a.face, RM: false, everSat: true, reading: false, current: null, speaking: false, audioEl: null, queue: [], lastKey: null, lang: 'en',
    muted: false, ttsInterrupt: false, speechGen: 0, ttsTimer: 0, ttsAt: 0, ttsCode: '', ttsVoice: null, audioRouted: false, lipAnalyser: null, cueWho: '', cueIdx: -1, cues: [], subsEl: el(), promptEl: el(), GUEST_SIT: { x: 0, z: 0 },
    simonBody: null, clock: { get elapsedTime() { return now / 1000; } }, performance: { now: () => now }, attachAnalyser() {}, sideOf() {}, applyMute() {}, clearCues() {}, showCue() {}, buildCues: (t, d, at) => { log.push([now, 'cues', t, d, at]); return []; }, endReading() {}, setBeerMode() {}, drawResume() {}, saveVisit() {}, acrossOf: () => .5, startClosing() {}, PING: { tap() {} } };
  if (memory) {
    const ctx = { state: 'running', get currentTime() { return now / 1000; }, createGain: () => ({ gain: {}, connect() {}, disconnect() {} }), resume() {}, decodeAudioData(b, ok) { ok({ duration: LEN / 1000, f: b }); },
      createBufferSource() { const n = { connect() {}, start() { log.push([now, 'play', n.buffer.f]); n.t = at(() => { log.push([now, 'end', n.buffer.f]); n.onended(); if (box.late) { box.late = false; box.dog(); box.late = true; } }, LEN); }, stop() { T.delete(n.t); } }; return n; } };
    Object.assign(box, { lipCtx: ctx, Promise: Now, Error, clearInterval: (i) => T.delete(i), navigator: {} });
    box.setInterval = (f, ms) => { if (!ms || ms >= 400) box.dog = f; else return at(function again() { f(); }, ms); };
    box.window = { AudioContext: 1, fetch: 1 }; box.fetch = (f) => new Now((r) => r({ ok: !box.offline, arrayBuffer: () => f }));
  }
  vm.createContext(box);
  const src = [span('const DATA=', '\nconst AUDIO='), span('const AUDIO=', '/* ── The running order'), span('const TALK=', '/* ── The scenes'), span('const SCENES=', '/* Where the outro sends you'),
    span('const SPEECH=', 'function openTalk(){'), span('function hello(){', 'function endReading(){'), span('function ttsStart(text,gen){', '/* ---- keyboard: the dialogue box')].join('\n').replace(/^(const|let) /gm, 'var ');
  vm.runInContext(src, box);
  const prime = box.primeClips; box.primeClips = (k) => { box.priming = true; prime(k); box.priming = false; };
  box.talkOpen = true; box.openTalk = box.renderTalk = () => { log.push([now, 'menu']); }; box.flyAsk = () => {};
  const run = (ms) => { const end = now + ms; for (;;) { let b = null; for (const [i, q] of T) if (q.t <= end && (!b || q.t < b[1].t)) b = [i, q]; if (!b) break; T.delete(b[0]); now = b[1].t; b[1].f(); } now = end; };
  return { box, log, run, LEN, now: () => now, plays: () => log.filter((q) => q[1] === 'play').map((q) => q[2].replace(/^.*\/|\.mp3.*$/g, '')) };
}

let failed = 0;
const test = (name, fn) => { try { const r = fn(); console.log('ok   ' + name + (r ? '  (' + r + ')' : '')); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); } };
const crypto = require('crypto');
const S = stage().box, KEYS = Object.keys(S.SCENES), MADE = JSON.parse(fs.readFileSync(path.join(root, 'test/talk-lines.json'), 'utf8'));
const flat = (k) => Array.from(S.SCENES[k]).flatMap((l) => l.pick ? Array.from(l.pick).flatMap((p) => Array.from(p)) : [l]);
/* one way through a topic: the nth answer; the goodbye's own, when nobody chooses, is the last */
const path1 = (k, n) => Array.from(S.sceneLines(k)).flatMap((l) => l.pick ? Array.from(l.pick[k === 'outro' ? 2 : n]) : [l]);
const TURN = (k, l) => /_c\dq$|_bye_q$/.test(l.key);          /* the line that waited for the visitor */
const MORE = Object.keys(S.MORE).flatMap((k) => Object.values(S.MORE[k]).flatMap((p) => Array.from(p))), BITS = Object.values(S.BITS), EVERY = KEYS.flatMap(flat).concat(MORE, BITS);
const FACE_OF = { soloV: 'v', overS: 'v', soloS: 's', overV: 's' }, file = (l, g) => S.AUDIO.en[l.key].replace('{g}', g).replace(/\?.*$/, '');

test('the script: every line can be played, filmed and felt, and is said in its own words', () => {
  const EXPR = span('const EXPR={', '/* THE VISEMES'), sights = /const SIGHTS=\[([^\]]+)\]/.exec(html)[1]; let n = 0;
  assert.deepStrictEqual(KEYS, Array.from(S.TALK.tier1).concat(Array.from(S.TALK.tier2), [S.TALK.outro]).map((o) => o[0]), 'a topic of the menu has no scene');
  const HANDS = span('const HANDS={', '};'), told = (t) => t.split(/(?<=[.?!])\s+/).length;
  for (const L of KEYS.map(flat).concat(Object.keys(S.MORE).flatMap((k) => Object.values(S.MORE[k]).map((p) => Array.from(p))), [BITS])) {
    const k = L[0].key;
    if (L !== BITS && L[0].key !== BITS[0].key) assert(L[0].who === 'v' && L[L.length - 1].who === 's', k + ': the visitor opens, Simon has the last word');
    for (const l of L) {
      n++;
      assert(/^[vs]$/.test(l.who) && l.text, l.key);
      const M = MADE[l.key], G = l.who === 'v' ? ['m', 'f'] : ['s'];
      assert(M && M.text === l.text && M.who === l.who, l.key + ' was recorded with other words: make its clip again');
      for (const g of G) { const f = path.join(root, file(l, g)); assert(fs.existsSync(f), file(l, g) + ' is missing'); assert.strictEqual(crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 10), M.sha[g], file(l, g) + ' is not the clip that was made for it'); }
      assert.strictEqual(FACE_OF[l.cam], l.who, l.key + ': ' + l.cam + ' does not show the face of who speaks');
      assert(new RegExp('\\n  ' + l.cam + ':\\s*\\{two:1,').test(html) && sights.includes('"' + l.cam + '"'), l.cam + ' is not a shot of the table, or not in SIGHTS: somebody can walk in front of it');
      for (const m of Array.from(l.mood).concat(l.take || [])) assert(new RegExp('[\\s{]' + m + ':\\{').test(EXPR), l.key + ': no expression called ' + m);
      assert.strictEqual(l.mood.length, told(l.text), l.key + ': one intention per sentence');
      for (const g of G) if (told(l.text) > 1) {
        const at = l.who === 'v' ? S.TIMES[l.key][g] : S.TIMES[l.key];
        assert.deepStrictEqual(Array.from(at), M.at[g], l.key + ': the page does not have the times of this recording'); assert(at.length === told(l.text) && at.every((t, i) => t > (i ? at[i - 1] + .3 : 0) && t < M.s[g] - .2), l.key + ': ' + at);
      }
      for (const [h, w] of l.do || []) assert(l.who === 's' && HANDS.includes('\n  ' + h + ':') && new RegExp('\\b' + w + '\\b').test(l.text), l.key + ': the hand waits for "' + w + '" to do "' + h + '"');
      assert(!l.rx || /^(smile|laugh|surprise)$/.test(l.rx), l.key); assert(!l.see || l.do.some((d) => d[0] === l.see), l.key + ': shown, but not pointed at');
      if (l !== L[0]) assert(l.gap >= -.1 && l.gap <= 1.2, l.key + ': a silence of ' + l.gap + ' s');
      if (l.who === 'v') { assert(l.text.length <= 70, l.key + ' is a speech, not a question'); assert(l.hand >= 0 && l.hand <= 1); }
      else assert(Math.max(...l.text.split(/(?<=[.?!])\s+/).map((s) => s.split(' ').length)) <= 17, l.key + ': a sentence nobody would say in one breath');
    }
  }
  const kept = new Set(EVERY.flatMap((l) => (l.who === 'v' ? ['m', 'f'] : ['s']).map((g) => file(l, g))));
  for (const d of ['talk', 'visitor/m', 'visitor/f']) for (const f of fs.readdirSync(path.join(root, 'audio/en', d))) assert(kept.has('audio/en/' + d + '/' + f), 'audio/en/' + d + '/' + f + ' is said by nobody');
  assert.deepStrictEqual(Object.keys(MADE).sort(), EVERY.map((l) => l.key).sort());
  return KEYS.length + ' topics, ' + n + ' lines';
});

test('the length of things: no shot too short to be read, no speech, a visitor who talks', () => {
  const cut = (l) => Math.min(S.CUT_AT, l.gap / 2); let min = 9, who = '', long = 0, tot = [];
  for (const k of KEYS) for (let n = 0; n < 3; n++) for (const g of ['m', 'f']) {
    const L = path1(k, n), D = L.map((l) => MADE[l.key].s[l.who === 'v' ? g : 's'] - S.CLIP_AIR);
    L.forEach((l, i) => { const t = (i ? l.gap - cut(l) : 0) + D[i] + (L[i + 1] ? cut(L[i + 1]) : S.SCENE_END); if (t < min) { min = t; who = l.key; } if (l.who === 's') long = Math.max(long, D[i]); });
    const all = D.reduce((a, b) => a + b, 0), v = D.filter((d, i) => L[i].who === 'v').reduce((a, b) => a + b, 0), T = all + L.reduce((a, l) => a + (l.gap || 0), 0); tot.push(T);
    assert(v / all > .15 && v / all < .45, k + ': the visitor has ' + (100 * v / all).toFixed(0) + '% of the talking'); assert(T < 67, k + ' lasts ' + T.toFixed(0) + ' s');
  }
  assert(min >= 1, 'a shot of ' + min.toFixed(2) + ' s (' + who + ')'); assert(long < 13, 'a speech of ' + long.toFixed(1) + ' s');
  return 'shortest shot ' + min.toFixed(2) + ' s (' + who + '), longest line ' + long.toFixed(1) + ' s, a topic ' + Math.min(...tot).toFixed(0) + ' to ' + Math.max(...tot).toFixed(0) + ' s';
});

for (const k of KEYS) {
  const L = path1(k, 0), first = (s) => { s.box.PICKED[k] = 2; return s; };      /* the next one is the first answer */
  test(k + ': in order, one at a time, with the written silences, by the right mouth', () => {
    const s = first(stage()); const cam = []; s.box.playSection(k); assert.strictEqual(s.plays().length, 1, 'the first line is not in the click'); for (let t = 0; t < 60000; t += 10) { s.run(10); const A = s.box.ACT; if (A && (!cam.length || cam[cam.length - 1][2] !== A.i || cam[cam.length - 1][1] !== A.cam)) cam.push([s.now(), A.cam, A.i, A.who]); }
    assert.deepStrictEqual(s.plays(), L.map((l) => l.key));
    const P = s.log.filter((q) => q[1] === 'play'), E = s.log.filter((q) => q[1] === 'end'), M = s.log.filter((q) => q[1] === 'mouth');
    L.forEach((l, i) => {
      assert.strictEqual(M[i][2], l.who === 'v' ? 'guest' : 'simon', l.key + ': wrong mouth'); assert.strictEqual(String(M[i][4]), String(l.mood));
      const c = cam.find((q) => q[1] === l.cam && q[2] === i && q[3] === l.who); assert(c && c[0] <= P[i][0] + 10, l.key + ': the camera is not on ' + l.who + ' at the first word');
      if (i) assert(c[0] >= E[i - 1][0], l.key + ': the camera leaves before the last word');
      if (i) assert(Math.abs(P[i][0] - E[i - 1][0] - Math.max(0, l.gap - s.box.CLIP_AIR) * 1000 - (TURN(k, l) ? s.box.CHOICE * 1000 : 0)) < 1, l.key + ': silence of ' + (P[i][0] - E[i - 1][0]));
    });
    assert.strictEqual(s.log.filter((q) => q[1] === 'primed').length, Array.from(s.box.sceneLines(k)).flatMap((l) => l.pick ? Array.from(l.pick).flat() : [l]).length - 1, 'WebKit: a line that was not played inside the click is refused');
    assert(s.box.heard.has(k) && !s.box.busy());
    const back = s.log.filter((q) => q[1] === 'menu').pop()[0] - E[E.length - 1][0]; assert.strictEqual(back, 1100);
    return 'menu back after ' + back + ' ms';
  });
  test(k + ': a clip that ends twice moves on by one line', () => {
    const s = first(stage()); s.box.late = true; s.box.playSection(k); s.run(60000);
    assert.deepStrictEqual(s.plays(), L.map((l) => l.key));
  });
  test(k + ': Stop at any moment, silences included: nothing speaks afterwards, what was told counts, the rest can be taken up', () => {
    let n = 0, again = 0; const core = L.findIndex((l) => TURN(k, l));
    for (let t = 50; t < L.length * 1700 + 8000; t += 170) {
      const s = first(stage()); s.box.playSection(k); s.run(t); if (!s.box.busy()) break;
      const p = s.plays().length, told = k !== 'outro' && !!(s.box.ACT.wait || s.box.ACT.past), i = s.box.ACT.i; s.box.hush(); s.run(60000); n++;
      assert.strictEqual(s.plays().length, p, 'a line came back after Stop at ' + t); assert(s.box.heard.has(k) === told && !s.box.busy());
      const c = s.box.TALKED.cut; assert.strictEqual(!!c, !told && k !== 'outro' && i > 0, 'at line ' + i);
      if (c && n % 5 === 0) { assert(L[c.i].who === 's' && c.i <= i); s.box.PICKED[k] = 2; s.box.playRest(); s.run(60000); again++;
        assert.deepStrictEqual(s.plays().slice(p), ['x_go_q', 'x_go_a'].concat(L.slice(c.i).map((l) => l.key))); assert(s.box.heard.has(k) && !s.box.TALKED.cut && core > 0); }
    }
    return n + ' moments, ' + again + ' taken up again';
  });
  test(k + ': Next, all the way: every line once, none twice', () => {
    const s = first(stage()); s.box.playSection(k); for (let i = 0; i < 40 && s.box.busy(); i++) { s.run(i % 3 ? 400 : 1100); s.box.nextLine(); } s.run(9000);
    assert.deepStrictEqual(s.plays(), L.map((l) => l.key)); assert(s.box.heard.has(k) && !s.box.busy());
  });
  test(k + ': asked again, he says so after the question', () => {
    const s = stage(); s.box.heard.add(k); s.box.playSection(k); s.run(80000);
    assert.deepStrictEqual(s.plays().slice(0, 3), [L[0].key, 'reclick', L[1].key]);
    s.box.playSection(k); s.run(4000); assert.strictEqual(s.plays().slice(-2)[0] === 'x_again1' || s.plays().slice(-2)[1] === 'x_again1' || s.plays().includes('x_again1'), true, 'the same words the second time');
  });
}

test('from memory (every browser with an AudioContext): same order, same silences, nothing after Skip, nothing kept', () => {
  let n = 0;
  for (const k of KEYS) for (const late of [false, true]) {
    const L = path1(k, 0), s = stage('', true); s.box.PICKED[k] = 2; s.box.late = late; s.box.playSection(k); s.run(60000);
    assert.deepStrictEqual(s.plays(), L.map((l) => l.key)); assert.strictEqual(s.log.filter((q) => q[1] === 'primed').length, 0);
    const P = s.log.filter((q) => q[1] === 'play'), E = s.log.filter((q) => q[1] === 'end');
    L.forEach((l, i) => { if (i) assert(Math.abs(P[i][0] - E[i - 1][0] - (l.gap - s.box.CLIP_AIR) * 1000 - (TURN(k, l) ? s.box.CHOICE * 1000 : 0)) < 1, l.key + ': silence of ' + (P[i][0] - E[i - 1][0])); });
    assert(s.box.heard.has(k) && !s.box.busy() && [...s.box.TAKES.keys()].every((f) => /x_mm\d|_c\d[qa]|x_cv|x_li/.test(f)), [...s.box.TAKES.keys()].join(' ') + ' still in memory');      /* what he did not answer, and the small words of whoever listens: let go when the menu is back (readyAsks) */ n++;
  }
  for (let t = 50; t < 14000; t += 170) {
    const s = stage('', true); s.box.playSection('ai'); s.run(t); const p = s.plays().length; s.box.hush(); s.run(60000);
    assert.strictEqual(s.plays().length, p, 'a line came back after Stop at ' + t); n++;
  }
  return n + ' runs';
});

test('what the visitor answers: three ways, never the same twice in a row; the goodbye closes the café', () => {
  const s = stage(), seen = []; let shut = 0; s.box.startClosing = () => { shut++; };
  for (let i = 0; i < 4; i++) { s.box.heard.clear(); s.box.playSection('banking'); s.run(60000); seen.push(s.plays().filter((p) => /_c\dq$/.test(p)).pop()); }
  assert.strictEqual(new Set(seen.slice(0, 3)).size, 3, seen.join(' ')); assert.strictEqual(seen[3], seen[0]); assert.strictEqual(shut, 0);
  s.box.playSection('outro'); s.run(1000); s.box.hush(); s.run(60000); assert.strictEqual(shut, 0, 'Stop is not a goodbye');
  s.box.playSection('outro'); s.run(60000); assert.strictEqual(shut, 1); assert(s.box.outroSeen);
});

test('his turn: the answer he takes is the one that is said, at once; a pointer moving over them holds the clock, one lying there does not', () => {
  const s = stage(); s.box.playSection('banking'); while (!s.box.ACT.wait) s.run(50); const p = s.plays().length; s.run(1500); assert.strictEqual(s.plays().length, p, 'nobody waits for him');
  s.box.choose(s.box.ACT, 1, true); assert.strictEqual(s.plays().pop(), 'banking_c2q', 'not in the click'); s.run(30000); assert.strictEqual(s.plays().pop(), 'banking_c2a');
  const h = stage(); h.box.playSection('banking'); while (!h.box.ACT.wait) h.run(50); const q = h.plays().length; for (let i = 0; i < 8; i++) { h.box.ACT.mull = h.now(); h.run(5000); } assert.strictEqual(h.plays().length, q); h.run(8600); assert(/_c\dq$/.test(h.plays()[q]), 'a mouse nobody touches stopped the scene');
  const o = stage(); o.box.playSection('outro'); while (!o.box.ACT.wait) o.run(50); o.box.choose(o.box.ACT, 0, true); assert(o.log.some((x) => x[1] === 'cv'), 'he takes the resume and gets none');
});

test('the first minute: two lines each, what brings him here, and the order of the questions follows', () => {
  for (const [n, k] of [[0, 'experience'], [1, 'skills'], [2, 'experience']]) {
    const s = stage(); s.box.hello(); while (!s.box.ACT.wait) s.run(50); assert.deepStrictEqual(s.plays(), ['x_sit', 'x_nice', 'x_looks']); assert(s.now() < 16000);
    s.box.choose(s.box.ACT, n, true); s.run(20000); assert(!s.box.busy() && s.box.TALKED.who === ['hire', 'field', 'curious'][n]); assert.strictEqual(s.box.nextAsks()[0], k); assert(!s.box.heard.size, 'hello is not a topic');
  }
});

test('the menu: three questions at most, never one already had, all ten topics reached, then nothing but the goodbye', () => {
  for (const who of [null, 'hire', 'field', 'curious']) {
    const s = stage(), b = s.box; b.TALKED.who = who; let asked = 0; const seen = new Set();
    for (let i = 0; i < 80; i++) {
      b.tier2 = b.unlocked(); const L = Array.from(b.nextAsks()); assert(L.length <= 3 && new Set(L).size === L.length, L.join());
      if (!L.length) break;
      for (const id of L) { assert(!seen.has(id) && b.firstOf(id), id); if (b.SCENES[id] && !b.tier2) assert(b.TALK.tier1.some((o) => o[0] === id), id + ' too early'); }
      if (b.tier2 && b.heard.size < 6) assert(L.some((id) => b.TALK.tier2.some((o) => o[0] === id.split('_')[0])) || L.length < 3 || !L.some((id) => b.SCENES[id]), 'the resume three times over: ' + L);
      const id = L[i % L.length]; seen.add(id); asked++; if (b.SCENES[id]) b.playSection(id); else b.playMore(id); s.run(90000); assert(!b.busy(), id);
    }
    assert.strictEqual(b.heard.size, 9, who + ': ' + [...b.heard]); assert(asked > 10, asked);
  }
});

test('one more question: its answer, sometimes a word to close, and it is not asked twice', () => {
  const s = stage(), n = []; s.box.heard.add('ai'); s.box.TALKED.last = 'ai';
  for (const id of ['ai_p1', 'ai_p2', 'ai_p3']) { const p = s.plays().length; s.box.playMore(id); s.run(30000); n.push(s.plays().slice(p)); assert(s.box.TALKED.asked.has(id) && !s.box.busy()); }
  assert.deepStrictEqual(n.map((q) => q.slice(0, 2)), [1, 2, 3].map((i) => ['ai_p' + i + 'q', 'ai_p' + i + 'a'])); const end = n.map((q) => q[2]).filter(Boolean); assert(end.length === 2 && end[0] !== end[1], end.join());
});

test('a page out of sight waits, and the line is said again from its beginning', () => {
  const s = stage(); s.box.Date = { now: s.now }; s.box.playSection('ai'); while (s.box.ACT.i < 3 || !s.box.speaking) s.run(50); s.run(400);
  const hide = (v) => { s.box.document.hidden = v; s.box.seen(); }, at = s.plays().pop(), p = s.plays().length;
  hide(true); s.run(3000); assert.strictEqual(s.plays().length, p); hide(false); assert.deepStrictEqual(s.plays().slice(p), [at]);
  s.run(300); hide(true); s.run(60000); hide(false); assert.strictEqual(s.plays().pop(), 'x_back'); s.run(1500); assert.strictEqual(s.plays().pop(), at); s.run(60000); assert(s.box.heard.has('ai'));
});

test('no sound to be had: the exchange goes on in silence, at the pace of speech, never in the browser\'s voice', () => {
  const s = stage('', true); let robot = 0; s.box.offline = true; s.box.ttsStart = () => { robot++; }; s.box.PICKED.ai = 2; s.box.playSection('ai'); s.run(120000);
  const L = path1('ai', 0), C = s.log.filter((q) => q[1] === 'cues'); assert.strictEqual(robot, 0); assert.strictEqual(s.plays().length, 0);
  assert.deepStrictEqual([...new Set(C.map((q) => q[2]))], L.map((l) => l.text)); assert(s.box.heard.has('ai') && !s.box.busy());
  C.forEach((q) => { const M = MADE[L.find((l) => l.text === q[2]).key], real = M.s[M.s.s ? 's' : 'f']; assert(q[3] > real * .7 && q[3] < real * 1.45 + .5, q[2] + ': ' + q[3].toFixed(1) + ' s of silence for ' + real + ' s of speech'); });
});

test('?solo: one voice, one clip after the other', () => {
  const a = stage('?solo'); a.box.playSection(KEYS[0]); a.run(60000); assert.deepStrictEqual(a.plays(), ['experience_open_a', 'experience_body']);
  const b = stage('?solo'); b.box.late = true; b.box.heard.add('education'); b.box.playSection('experience'); b.run(60000);
  assert.deepStrictEqual(b.plays(), ['experience_open_b', 'experience_body']); assert(b.box.heard.has('experience'));
});

console.log(failed ? '\n' + failed + ' failed' : '\nall green');
process.exit(failed ? 1 : 0);
