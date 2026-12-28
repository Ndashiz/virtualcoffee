/* HOW LONG THE CAFE TAKES TO OPEN, AND HOW IT RUNS (fluidity, 2026-12-28).

     node tools/perf/visite.mjs                 a visitor who comes back, on Chrome
     node tools/perf/visite.mjs --froid         a first visit: nothing compiled yet (banc.mjs)
     node tools/perf/visite.mjs --webkit        in WebKit: Safari, DuckDuckGo, every iPhone (a Mac)
     node tools/perf/visite.mjs --telephone     390 x 844, a touch screen, the files of a phone
     node tools/perf/visite.mjs --tout          the first two, on both engines: before a push
       DIR=dist   (default) the build; DIR=. the repo as it is; or another worktree
       N=3        visits; the middle one counts

   Exit code 1 when slower than the limits below. They are those of an Apple M4, a fifth above
   what was measured; another machine sets its own with LIMITE=1.5. The machine must be doing
   nothing else: a build beside it doubles everything.
   --webkit opens a window, all but its edge off the left of the screen: WebKit draws nothing in
   a window nobody can see. */
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
import { ROOT, serve, chrome, sleep } from './banc.mjs';
/* s before the room is on screen; ms of the longest stop once it is; programs asked for before the opening */
const LIMITS = {
  'chrome': { open: 3.3, stop: 200 }, 'chrome froid': { open: 7.6, stop: 500 },
  'webkit': { open: 4.6, stop: 200 }, 'webkit froid': { open: 8.6, stop: 500 },
  'chrome telephone': { open: 3.3, stop: 200 }, 'chrome telephone froid': { open: 7.6, stop: 500 } }, PROGRAMS = 98;
const has = (k) => process.argv.includes('--' + k), N = +(process.env.N || 3), SLACK = +(process.env.LIMITE || 1), DIR = path.resolve(ROOT, process.env.DIR || 'dist');
if (!fs.existsSync(path.join(DIR, 'index.html'))) { console.log('no page in ' + DIR + ': node --expose-internals tools/build/build.mjs'); process.exit(1); }
const mid = (L) => [...L].sort((a, b) => a - b)[L.length >> 1];
const READ = `JSON.stringify({t:VC.perf.t,fps:VC.perf.fps,gap:VC.perf.gap,programs:window.__atOpen||0})`;
const COUNT = `(()=>{const i=setInterval(()=>{try{if(VC.perf.t.open){window.__atOpen=__ev('renderer.info.programs.length');clearInterval(i)}}catch(e){}},10)})()`;

async function inChrome(cold, phone) {
  const s = await serve(DIR, { cold }), c = await chrome(phone ? { width: 390, height: 844, dpr: 3, phone } : {});
  try {
    await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: COUNT }); await c.cmd('Page.navigate', { url: s.url });
    for (let i = 0; i < 500; i++) { await sleep(100); if (await c.page('!!(window.VC&&VC.perf&&VC.perf.fps)').catch(() => 0)) break; }
    const r = JSON.parse(await c.page(READ)); r.errors = c.errors; return r;
  } finally { await c.close(); s.close(); }
}
let tool = '';
async function inWebKit(cold) {
  if (!tool) { tool = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'vc-webkit-')), 'visite'); execFileSync('swiftc', ['-O', path.join(path.dirname(fileURLToPath(import.meta.url)), 'webkit.swift'), '-o', tool], { stdio: ['ignore', 'ignore', 'inherit'] }); }
  const s = await serve(DIR, { cold });
  try { return JSON.parse(await new Promise((ok, no) => import('child_process').then(({ execFile }) => execFile(tool, [s.url, COUNT, READ], { timeout: 90000 }, (e, out) => e ? no(e) : ok(out))))); } finally { s.close(); }
}
let bad = 0;
async function round(webkit, cold, phone) {
  const name = (webkit ? 'webkit' : 'chrome') + (phone ? ' telephone' : '') + (cold ? ' froid' : ''), L = LIMITS[name], R = [];
  for (let i = 0; i < N; i++) { R.push(await (webkit ? inWebKit(cold) : inChrome(cold, phone))); await sleep(800); }
  const open = mid(R.map((r) => (r.t.open || 99000) / 1000)), stop = mid(R.map((r) => r.gap || 0)), fps = mid(R.map((r) => r.fps || 0)), prog = mid(R.map((r) => r.programs)), err = R.flatMap((r) => r.errors || []);
  const why = [open > L.open * SLACK && `opening over ${(L.open * SLACK).toFixed(1)} s`, stop > L.stop * SLACK && `a stop over ${Math.round(L.stop * SLACK)} ms`, prog > PROGRAMS && `more than ${PROGRAMS} programs before the opening`, err.length && 'errors: ' + err[0]].filter(Boolean);
  if (why.length) bad++;
  console.log((why.length ? '  SLOW ' : '  ok   ') + name.padEnd(24) + ` open ${open.toFixed(1)} s (${R.map((r) => ((r.t.open || 0) / 1000).toFixed(1)).join(' ')})   ${fps} images/s, longest stop ${stop} ms   ${prog} programs` + (why.length ? '   <- ' + why.join(', ') : ''));
}
if (has('tout')) { for (const cold of [false, true]) { await round(false, cold); if (process.platform === 'darwin') await round(true, cold); } } else await round(has('webkit'), has('froid'), has('telephone'));
process.exit(bad ? 1 : 0);
