/* THE BENCH: the café on localhost, in a Chrome of its own (fluidity, 2026-12-28).
   Shared by visite.mjs and couture.mjs. Never the live site: no visit is counted.

   COLD. Compiled programs are kept by the system (macOS, Windows, the browser itself), for weeks
   and across profiles: a page timed twice on one machine is always timed with them, and shows
   the café as it is for somebody who comes back. A first visit was 20 s where every timing said
   4. So `cold` puts a number nobody has ever compiled into one constant of three.js, in the page
   as it is served: every program is new, and nothing is deleted on this machine. */
import http from 'http'; import fs from 'fs'; import os from 'os'; import path from 'path'; import zlib from 'zlib';
import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain', '.mp3': 'audio/mpeg' };
const NEW = '<script>if(window.THREE){var c=THREE.ShaderChunk,n="1.0"+String(Math.random()).slice(2,7)+"e-6",k=0;for(var q in c)if(c[q].indexOf("#define EPSILON 1e-6")>=0){c[q]=c[q].replace("#define EPSILON 1e-6","#define EPSILON "+n);k++}window.__cold=k}</script>';

/* dir: the repo, or a build of it. __ev(text) then runs inside the scene */
export function serve(dir, { cold = false } = {}) {
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
    const f = path.join(dir, p); if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    let b = fs.readFileSync(f); const h = { 'content-type': T[path.extname(f)] || 'application/octet-stream' };
    if (p === '/index.html') {
      let s = b.toString(); if (cold) s = s.replace(/<script src="three[^"]*"><\/script>/, (m) => m + NEW);
      const i = s.search(/\n?animate\(\);\n?\}\n?(\/\* THE SCENE WAITS|\(function\(\)\{\n?var ran=false)/); if (i < 0) throw new Error('the end of vcScene() moved');
      b = Buffer.from(s.slice(0, i) + '\nwindow.__ev=s=>eval(s);' + s.slice(i));
    }
    if (/\.(html|js|css|txt|bin)$/.test(p)) { b = zlib.gzipSync(b, { level: 6 }); h['content-encoding'] = 'gzip'; }
    h['content-length'] = b.length; r.writeHead(200, h); r.end(b);
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok({ url: 'http://127.0.0.1:' + srv.address().port + '/', close: () => srv.close() })));
}
/* AutomationControlled: the page skips its wake-up screen, its stories and its governor for a driven
   browser (navigator.webdriver), and those are part of what a visitor waits for */
export async function chrome({ width = 1440, height = 900, dpr = 2, phone = false } = {}) {
  const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'vc-banc-')), bin = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const ch = spawn(bin, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + ud, '--no-first-run', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--autoplay-policy=no-user-gesture-required',
    '--disable-blink-features=AutomationControlled', 'about:blank'], { stdio: 'ignore' });
  let port = 0, tg; for (let i = 0; i < 80 && !tg; i++) { await sleep(150); try { port = +fs.readFileSync(path.join(ud, 'DevToolsActivePort'), 'utf8').split('\n')[0]; tg = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch (e) {} }
  if (!tg) { ch.kill(); throw new Error('Chrome did not start (CHROME=path to use another one)'); }
  const ws = new WebSocket(tg.webSocketDebuggerUrl); await new Promise((r) => ws.onopen = r);
  let id = 0; const wait = {}, errors = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { wait[d.id](d); delete wait[d.id]; } else if (d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description || 'exception').slice(0, 300)); };
  const cmd = (method, params = {}) => new Promise((r) => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const page = async (s) => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'eval'); return r.result?.result?.value; };
  await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Emulation.setFocusEmulationEnabled', { enabled: true });
  await cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: phone }); if (phone) await cmd('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  return { cmd, page, errors, scene: (s) => page(`__ev(${JSON.stringify(s)})`),
    async close() { ws.close(); ch.kill(); await sleep(400); fs.rmSync(ud, { recursive: true, force: true }); } };
}
