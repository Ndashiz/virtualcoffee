/* The two of them talk: the script, and the small stage manager that plays it.
 *
 *     node test/scene.test.js
 *
 * It takes SCENES and the REAL conversation code out of index.html (playSection, playScene, speak,
 * endSpeech, the watchdog) and plays a scene on a clock of its own (dialogue audit, lot 2, 2026-12-24):
 *
 *   1. every line has a clip made from the very words on the screen (test/talk-lines.json, written with
 *      the voices), an expression that exists, a silence in the range the ear takes for a conversation,
 *      and a shot that shows the face of whoever speaks, long enough to be looked at;
 *   2. the lines come in order, one at a time, with the written silence between them, the right mouth
 *      moves, the camera is on the speaker before the first word, and the menu waits .8 s after the last;
 *   3. a clip that ends twice (the event and the watchdog) moves the scene on by one line, not two;
 *   4. Skip, at any moment, silences included: nothing plays afterwards and the topic is not heard;
 *   5. asked again, he says so once the question is out;
 *   6. what a visitor answers changes from one time to the next, and the goodbye closes the café;
 *   7. all of it again with the lines played from memory, which is what a real browser does;
 *   8. ?solo is the monologues they were.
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
  then(ok) { if (this.bad) return this; const v = ok(this.v); return v instanceof Now ? v : new Now((r) => r(v)); }
  catch(no) { if (!this.bad) return this; no(this.v); return new Now((r) => r()); }
}
/* memory: the page has an AudioContext, the lines are played from memory (Take); else from elements, primed */
function stage(query, memory) {
  let now = 0, n = 0; const T = new Map(), log = [];
  const at = (f, ms, every) => { T.set(++n, { f, t: now + (ms || 0), every }); return n; };
  const el = () => ({ dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, appendChild() {}, insertBefore() {}, setAttribute() {}, addEventListener() {}, querySelector: () => null, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) });
  class Performer { constructor(id) { this.id = id; } start(t, s) { this.active = true; log.push([now, 'mouth', this.id, t, s.mood, s.look]); } stop() { this.active = false; } react(x) { log.push([now, 'react', this.id, x]); } mark() {} }
  const LEN = 1000;
  class Audio {
    constructor(f) { this.src = f; this.readyState = 4; this.duration = LEN / 1000; this.currentTime = 0; }
    play() { if (box.priming) { log.push([now, 'primed', this.src]); return Promise.resolve(); }
      this.on = true; log.push([now, 'play', this.src]); at(() => { if (!this.on) return; this.ended = true; log.push([now, 'end', this.src]); const f = () => this.onended && this.onended(); box.late ? at(f, 5) : f(); if (box.late) box.dog(); }, LEN); return Promise.resolve(); }
    pause() { this.on = false; } addEventListener() {}
  }
  const guest = { face: new Performer('guest'), rig: { opts: { fem: true } }, state: 'seated' };
  const box = { console, Math, Set, Map, Object, Promise, location: { search: query || '' }, log, guest, priming: false, late: false,
    setTimeout: (f, ms) => at(f, ms), clearTimeout: (i) => T.delete(i), setInterval: (f) => { box.dog = f; }, window: {}, document: { getElementById: el, createElement: el },
    Audio, FACE: { simon: new Performer('simon'), Performer }, castFace: (a) => a.face, RM: false, everSat: true, reading: false, current: null, speaking: false, audioEl: null, queue: [], lastKey: null, lang: 'en',
    muted: false, ttsInterrupt: false, speechGen: 0, ttsTimer: 0, ttsAt: 0, ttsCode: '', ttsVoice: null, audioRouted: false, lipAnalyser: null, cueWho: '', cueIdx: -1, cues: [], subsEl: el(), promptEl: el(), GUEST_SIT: { x: 0, z: 0 },
    attachAnalyser() {}, applyMute() {}, clearCues() {}, showCue() {}, buildCues: () => [], endReading() {}, setBeerMode() {}, drawResume() {}, saveVisit() {}, acrossOf: () => .5, startClosing() {}, PING: { tap() {} } };
  if (memory) {
    const ctx = { state: 'running', get currentTime() { return now / 1000; }, createGain: () => ({}), resume() {}, decodeAudioData(b, ok) { ok({ duration: LEN / 1000, f: b }); },
      createBufferSource() { const n = { connect() {}, start() { log.push([now, 'play', n.buffer.f]); n.t = at(() => { log.push([now, 'end', n.buffer.f]); n.onended(); if (box.late) { box.late = false; box.dog(); box.late = true; } }, LEN); }, stop() { T.delete(n.t); } }; return n; } };
    Object.assign(box, { lipCtx: ctx, Promise: Now, Error, clearInterval: (i) => T.delete(i), navigator: {} });
    box.setInterval = (f, ms) => { if (!ms || ms >= 400) box.dog = f; else return at(function again() { f(); }, ms); };
    box.window = { AudioContext: 1, fetch: 1 }; box.fetch = (f) => new Now((r) => r({ ok: !box.offline, arrayBuffer: () => f }));
  }
  vm.createContext(box);
  const src = [span('const DATA=', '\nconst AUDIO='), span('const AUDIO=', '/* ── The running order'), span('const TALK=', '/* ── The scenes'), span('const SCENES=', '/* Where the outro sends you'),
    span('const SPEECH=', 'function openTalk(){'), span('function ttsStart(text,gen){', '/* ---- keyboard: the dialogue box')].join('\n').replace(/^(const|let) /gm, 'var ');
  vm.runInContext(src, box);
  const prime = box.primeClips; box.primeClips = (k) => { box.priming = true; prime(k); box.priming = false; };
  box.talkOpen = true; box.renderTalk = () => { log.push([now, 'menu']); }; box.flyAsk = () => {};
  const run = (ms) => { const end = now + ms; for (;;) { let b = null; for (const [i, q] of T) if (q.t <= end && (!b || q.t < b[1].t)) b = [i, q]; if (!b) break; T.delete(b[0]); now = b[1].t; b[1].f(); } now = end; };
  return { box, log, run, LEN, now: () => now, plays: () => log.filter((q) => q[1] === 'play').map((q) => q[2].replace(/^.*\/|\.mp3.*$/g, '')) };
}

let failed = 0;
const test = (name, fn) => { try { const r = fn(); console.log('ok   ' + name + (r ? '  (' + r + ')' : '')); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); } };
const crypto = require('crypto');
const S = stage().box, KEYS = Object.keys(S.SCENES), MADE = JSON.parse(fs.readFileSync(path.join(root, 'test/talk-lines.json'), 'utf8'));
const flat = (k) => Array.from(S.SCENES[k]).flatMap((l) => l.pick ? Array.from(l.pick).flatMap((p) => Array.from(p)) : [l]);
/* one way through a topic: the nth answer */
const path1 = (k, n) => Array.from(S.SCENES[k]).flatMap((l) => l.pick ? Array.from(l.pick[n]) : [l]);
const FACE_OF = { soloV: 'v', overS: 'v', soloS: 's', overV: 's' }, file = (l, g) => S.AUDIO.en[l.key].replace('{g}', g).replace(/\?.*$/, '');

test('the script: every line can be played, filmed and felt, and is said in its own words', () => {
  const EXPR = span('const EXPR={', '/* THE VISEMES'), sights = /const SIGHTS=\[([^\]]+)\]/.exec(html)[1]; let n = 0;
  assert.deepStrictEqual(KEYS, Array.from(S.TALK.tier1).concat(Array.from(S.TALK.tier2), [S.TALK.outro]).map((o) => o[0]), 'a topic of the menu has no scene');
  for (const k of KEYS) {
    const L = flat(k);
    assert(L[0].who === 'v' && L[L.length - 1].who === 's', k + ': the visitor opens, Simon has the last word');
    for (const l of L) {
      n++;
      assert(/^[vs]$/.test(l.who) && l.text, l.key);
      const M = MADE[l.key], G = l.who === 'v' ? ['m', 'f'] : ['s'];
      assert(M && M.text === l.text && M.who === l.who, l.key + ' was recorded with other words: make its clip again');
      for (const g of G) { const f = path.join(root, file(l, g)); assert(fs.existsSync(f), file(l, g) + ' is missing'); assert.strictEqual(crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 10), M.sha[g], file(l, g) + ' is not the clip that was made for it'); }
      assert.strictEqual(FACE_OF[l.cam], l.who, l.key + ': ' + l.cam + ' does not show the face of who speaks');
      assert(new RegExp('\\n  ' + l.cam + ':\\s*\\{two:1,').test(html) && sights.includes('"' + l.cam + '"'), l.cam + ' is not a shot of the table, or not in SIGHTS: somebody can walk in front of it');
      for (const m of Array.from(l.mood).concat(l.take || [])) assert(new RegExp('[\\s{]' + m + ':\\{').test(EXPR), l.key + ': no expression called ' + m);
      assert.strictEqual(l.mood.length, l.text.split(/(?<=[.?!])\s+/).length, l.key + ': one intention per sentence');
      if (l !== L[0]) assert(l.gap >= .2 && l.gap <= 1.2, l.key + ': a silence of ' + l.gap + ' s');
      if (l.who === 'v') { assert(l.text.length <= 70, l.key + ' is a speech, not a question'); assert(l.hand >= 0 && l.hand <= 1); }
      else assert(Math.max(...l.text.split(/(?<=[.?!])\s+/).map((s) => s.split(' ').length)) <= 17, l.key + ': a sentence nobody would say in one breath');
    }
  }
  const kept = new Set(KEYS.flatMap(flat).flatMap((l) => (l.who === 'v' ? ['m', 'f'] : ['s']).map((g) => file(l, g))));
  for (const d of ['talk', 'visitor/m', 'visitor/f']) for (const f of fs.readdirSync(path.join(root, 'audio/en', d))) assert(kept.has('audio/en/' + d + '/' + f), 'audio/en/' + d + '/' + f + ' is said by nobody');
  assert.deepStrictEqual(Object.keys(MADE).sort(), KEYS.flatMap(flat).map((l) => l.key).sort());
  return KEYS.length + ' topics, ' + n + ' lines';
});

test('the length of things: no shot too short to be read, no speech, a visitor who talks', () => {
  const cut = (l) => Math.min(S.CUT_AT, l.gap / 2); let min = 9, who = '', long = 0, tot = [];
  for (const k of KEYS) for (let n = 0; n < 3; n++) for (const g of ['m', 'f']) {
    const L = path1(k, n), D = L.map((l) => MADE[l.key].s[l.who === 'v' ? g : 's'] - S.CLIP_AIR);
    L.forEach((l, i) => { const t = (i ? l.gap - cut(l) : 0) + D[i] + (L[i + 1] ? cut(L[i + 1]) : S.SCENE_END); if (t < min) { min = t; who = l.key; } if (l.who === 's') long = Math.max(long, D[i]); });
    const all = D.reduce((a, b) => a + b, 0), v = D.filter((d, i) => L[i].who === 'v').reduce((a, b) => a + b, 0), T = all + L.reduce((a, l) => a + (l.gap || 0), 0); tot.push(T);
    assert(v / all > .15 && v / all < .45, k + ': the visitor has ' + (100 * v / all).toFixed(0) + '% of the talking'); assert(T < 65, k + ' lasts ' + T.toFixed(0) + ' s');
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
      if (i) assert(Math.abs(P[i][0] - E[i - 1][0] - Math.max(0, l.gap - s.box.CLIP_AIR) * 1000) < 1, l.key + ': silence of ' + (P[i][0] - E[i - 1][0]));
    });
    assert.strictEqual(s.log.filter((q) => q[1] === 'primed').length, L.length - 1, 'WebKit: a line that was not played inside the click is refused');
    assert(s.box.heard.has(k) && !s.box.busy());
    const back = s.log.filter((q) => q[1] === 'menu').pop()[0] - E[E.length - 1][0]; assert.strictEqual(back, 800);
    return 'menu back after ' + back + ' ms';
  });
  test(k + ': a clip that ends twice moves on by one line', () => {
    const s = first(stage()); s.box.late = true; s.box.playSection(k); s.run(60000);
    assert.deepStrictEqual(s.plays(), L.map((l) => l.key));
  });
  test(k + ': Skip at any moment, silences included, and nothing speaks afterwards', () => {
    let n = 0;
    for (let t = 50; t < L.length * 1700; t += 170) {
      const s = first(stage()); s.box.playSection(k); s.run(t); if (!s.box.busy()) break;
      const p = s.plays().length; s.box.abortChain(); s.box.stopSpeaking(); s.run(60000); n++;
      assert.strictEqual(s.plays().length, p, 'a line came back after Skip at ' + t); assert(!s.box.heard.has(k) && !s.box.busy());
    }
    return n + ' moments';
  });
  test(k + ': asked again, he says so after the question', () => {
    const s = stage(); s.box.heard.add(k); s.box.playSection(k); s.run(80000);
    assert.deepStrictEqual(s.plays().slice(0, 3), [L[0].key, 'reclick', L[1].key]);
  });
}

test('from memory (every browser with an AudioContext): same order, same silences, nothing after Skip, nothing kept', () => {
  let n = 0;
  for (const k of KEYS) for (const late of [false, true]) {
    const L = path1(k, 0), s = stage('', true); s.box.PICKED[k] = 2; s.box.late = late; s.box.playSection(k); s.run(60000);
    assert.deepStrictEqual(s.plays(), L.map((l) => l.key)); assert.strictEqual(s.log.filter((q) => q[1] === 'primed').length, 0);
    const P = s.log.filter((q) => q[1] === 'play'), E = s.log.filter((q) => q[1] === 'end');
    L.forEach((l, i) => { if (i) assert(Math.abs(P[i][0] - E[i - 1][0] - Math.max(0, l.gap - s.box.CLIP_AIR) * 1000) < 1, l.key + ': silence of ' + (P[i][0] - E[i - 1][0])); });
    assert(s.box.heard.has(k) && !s.box.busy() && s.box.TAKES.size === 0, s.box.TAKES.size + ' lines still in memory'); n++;
  }
  for (let t = 50; t < 14000; t += 170) {
    const s = stage('', true); s.box.playSection('ai'); s.run(t); const p = s.plays().length; s.box.abortChain(); s.box.stopSpeaking(); s.run(60000);
    assert.strictEqual(s.plays().length, p, 'a line came back after Skip at ' + t); n++;
  }
  return n + ' runs';
});

test('what the visitor answers: three ways, never the same twice in a row; the goodbye closes the café', () => {
  const s = stage(), seen = []; let shut = 0; s.box.startClosing = () => { shut++; };
  for (let i = 0; i < 4; i++) { s.box.heard.clear(); s.box.playSection('banking'); s.run(60000); seen.push(s.plays().filter((p) => /_c\dq$/.test(p)).pop()); }
  assert.strictEqual(new Set(seen.slice(0, 3)).size, 3, seen.join(' ')); assert.strictEqual(seen[3], seen[0]); assert.strictEqual(shut, 0);
  s.box.playSection('outro'); s.run(1000); s.box.abortChain(); s.box.stopSpeaking(); s.run(60000); assert.strictEqual(shut, 0, 'Skip is not a goodbye');
  s.box.playSection('outro'); s.run(60000); assert.strictEqual(shut, 1); assert(s.box.outroSeen);
});

test('?solo: one voice, one clip after the other', () => {
  const a = stage('?solo'); a.box.playSection(KEYS[0]); a.run(60000); assert.deepStrictEqual(a.plays(), ['experience_open_a', 'experience_body']);
  const b = stage('?solo'); b.box.late = true; b.box.heard.add('education'); b.box.playSection('experience'); b.run(60000);
  assert.deepStrictEqual(b.plays(), ['experience_open_b', 'experience_body']); assert(b.box.heard.has('experience'));
});

console.log(failed ? '\n' + failed + ' failed' : '\nall green');
process.exit(failed ? 1 : 0);
