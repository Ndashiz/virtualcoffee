/* The two of them talk: the script, and the small stage manager that plays it.
 *
 *     node test/scene.test.js
 *
 * It takes SCENES and the REAL conversation code out of index.html (playSection, playScene, speak,
 * endSpeech, the watchdog) and plays a scene on a clock of its own (dialogue audit, lot 2, 2026-12-24):
 *
 *   1. what Simon says in a scene is his recording, word for word; every line has a clip, a shot that
 *      exists, an expression that exists, a silence in the range the ear takes for a conversation;
 *   2. the lines come in order, one at a time, with the written silence between them, the right mouth
 *      moves, and the menu waits .8 s after the last word;
 *   3. a clip that ends twice (the event and the watchdog) moves the scene on by one line, not two;
 *   4. Skip, at any moment, silences included: nothing plays afterwards and the topic is not heard;
 *   5. asked again, he says so once the question is out;
 *   6. ?solo, and the topics without a scene, are the monologues they were.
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

function stage(query) {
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
    muted: false, ttsInterrupt: false, speechGen: 0, ttsTimer: 0, ttsAt: 0, ttsCode: '', ttsVoice: null, audioRouted: false, lipAnalyser: null, cueWho: '', subsEl: el(), promptEl: el(), GUEST_SIT: { x: 0, z: 0 },
    attachAnalyser() {}, applyMute() {}, clearCues() {}, showCue() {}, buildCues: () => [], endReading() {}, setBeerMode() {}, drawResume() {}, saveVisit() {}, acrossOf: () => .5, startClosing() {}, PING: { tap() {} } };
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
const S = stage().box, KEYS = Object.keys(S.SCENES);

test('the script: his words are the recording, every line can be played, filmed and felt', () => {
  const EXPR = span('const EXPR={', '/* THE VISEMES'); let n = 0;
  for (const k of KEYS) {
    const L = Array.from(S.SCENES[k]);
    assert.strictEqual(L.filter((l) => l.who === 's').map((l) => l.text).join(' '), S.DATA.en.speech[k], k + ': Simon does not say his own words');
    assert.strictEqual(L[0].who, 'v', k + ': the first line is the question on the button');
    L.forEach((l, i) => {
      n++;
      assert(/^[vs]$/.test(l.who) && l.text, l.key);
      assert(S.AUDIO.en[l.key], l.key + ' has no clip');
      if (l.who === 's') assert(fs.existsSync(path.join(root, S.AUDIO.en[l.key])), S.AUDIO.en[l.key] + ' is missing');
      assert(new RegExp('\\n  ' + l.cam + ':\\s*\\{two:1,').test(html), l.key + ': no two-shot called ' + l.cam);
      for (const m of Array.from(l.mood).concat(l.take || [])) assert(new RegExp('[\\s{]' + m + ':\\{').test(EXPR), l.key + ': no expression called ' + m);
      if (i) assert(l.gap >= .2 && l.gap <= 1.2, l.key + ': a silence of ' + l.gap + ' s');
      if (l.who === 'v') { assert(l.text.length <= 70, l.key + ' is a speech, not a question'); assert(l.hand >= 0 && l.hand <= 1); }
    });
    const sights = /const SIGHTS=\[([^\]]+)\]/.exec(html)[1];
    for (const c of new Set(L.map((l) => l.cam))) assert(sights.includes('"' + c + '"'), c + ' is not in SIGHTS: somebody can walk in front of it');
  }
  const V = KEYS.flatMap((k) => Array.from(S.SCENES[k])).filter((l) => l.who === 'v'), gone = V.flatMap((l) => ['m', 'f'].map((g) => S.AUDIO.en[l.key].replace('{g}', g))).filter((f) => !fs.existsSync(path.join(root, f)));
  if (gone.length) console.log('NOT READY TO GO LIVE: ' + gone.length + ' visitor clips are missing, the browser would read them (' + gone[0] + '…)');
  return KEYS.length + ' scene, ' + n + ' lines';
});

for (const k of KEYS) {
  const L = Array.from(S.SCENES[k]);
  test(k + ': in order, one at a time, with the written silences, by the right mouth', () => {
    const s = stage(); s.box.playSection(k); assert.strictEqual(s.plays().length, 1, 'the first line is not in the click'); s.run(60000);
    assert.deepStrictEqual(s.plays(), L.map((l) => l.key));
    const P = s.log.filter((q) => q[1] === 'play'), E = s.log.filter((q) => q[1] === 'end'), M = s.log.filter((q) => q[1] === 'mouth');
    L.forEach((l, i) => {
      assert.strictEqual(M[i][2], l.who === 'v' ? 'guest' : 'simon', l.key + ': wrong mouth'); assert.strictEqual(String(M[i][4]), String(l.mood));
      if (i) assert(Math.abs(P[i][0] - E[i - 1][0] - Math.max(0, l.gap - s.box.CLIP_AIR) * 1000) < 1, l.key + ': silence of ' + (P[i][0] - E[i - 1][0]));
    });
    assert.strictEqual(s.log.filter((q) => q[1] === 'primed').length, L.length - 1, 'WebKit: a line that was not played inside the click is refused');
    assert(s.box.heard.has(k) && !s.box.busy());
    const back = s.log.filter((q) => q[1] === 'menu').pop()[0] - E[E.length - 1][0]; assert.strictEqual(back, 800);
    return 'menu back after ' + back + ' ms';
  });
  test(k + ': a clip that ends twice moves on by one line', () => {
    const s = stage(); s.box.late = true; s.box.playSection(k); s.run(60000);
    assert.deepStrictEqual(s.plays(), L.map((l) => l.key));
  });
  test(k + ': Skip at any moment, silences included, and nothing speaks afterwards', () => {
    let n = 0;
    for (let t = 50; t < L.length * 1700; t += 130) {
      const s = stage(); s.box.playSection(k); s.run(t); if (!s.box.busy()) break;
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

test('?solo and the other topics: one voice, one clip after the other', () => {
  const a = stage('?solo'); a.box.playSection(KEYS[0]); a.run(60000); assert.deepStrictEqual(a.plays(), [KEYS[0]]);
  const b = stage(); b.box.late = true; b.box.playSection('experience'); b.run(60000);
  assert.deepStrictEqual(b.plays(), ['experience_open_a', 'experience_body']); assert(b.box.heard.has('experience'));
});

console.log(failed ? '\n' + failed + ' failed' : '\nall green');
process.exit(failed ? 1 : 0);
