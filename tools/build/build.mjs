/* THE SITE, BUILT (fluidity, 2026-12-28).

     node --expose-internals tools/build/build.mjs [dist]

   The repo stays what it was: index.html opened from any static server is the café, and
   nothing here is needed to work on it. What goes online is made from it, by
   .github/workflows/pages.yml at every push to main:

     index.html      without its comments (strip.mjs), fonts.css inside it, and VC_FILES,
                     the list of what each file has become;
     p/NAME.HASH.bin the .bin files packed for the wire, the room as a binary, and the
                     lighter ones of a phone (pack.mjs);
     NAME?v=HASH     the pictures and three.js: the same file, an address that changes with it;
     sw.js           keeps those on the visitor's side.

   Every file keeps its old name too, as it is in the repo: a page still open, or kept for ten
   minutes by a browser, goes on finding what it asks for. No dependency. */
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import zlib from 'zlib';
import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
import { pack, room, light } from './pack.mjs'; import { html, canStrip } from './strip.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), OUT = path.resolve(process.argv[2] || path.join(ROOT, 'dist'));
const hash = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 8), read = (n) => fs.readFileSync(path.join(ROOT, n));
const gz = (b) => zlib.gzipSync(b, { level: 6 }).length, kb = (n) => Math.round(n / 1024) + ' KB';
/* the repo's own files, not whatever lies about; and not what only serves to make them */
const NOT = /^(\.github|\.claude|\.gitignore|test|tools|people|vehicules)(\/|$)|\.(py|md)$/;
const files = execFileSync('git', ['-C', ROOT, 'ls-files', '-z', '--cached', '--others', '--exclude-standard']).toString().split('\0').filter((f) => f && !NOT.test(f) && fs.existsSync(path.join(ROOT, f)));
if (fs.existsSync(OUT) && !fs.existsSync(path.join(OUT, 'sw.js'))) throw new Error(OUT + ' is not a build of this site: not emptying it');
fs.rmSync(OUT, { recursive: true, force: true });
const put = (n, b) => { const f = path.join(OUT, n); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); };
for (const f of files) put(f, read(f));

const MAP = {}, SIZE = {};
const packed = (n, key, raw) => { const p = pack(raw), u = 'p/' + path.basename(n).replace(/\.(bin|obj\.txt)$/, '') + (key === n ? '' : '-phone') + '.' + hash(p) + '.bin'; put(u, p); MAP[key] = u; SIZE[u] = p.length; return gz(p); };
let was = 0, now = 0, phone = 0;
for (const n of files.filter((f) => /^[^/]+\.bin$/.test(f))) {
  const raw = read(n), l = light(n, raw), w = packed(n, n, raw); was += gz(raw); now += w; phone += l ? packed(n, n + '@phone', l) : w;
}
{ const t = read('cafe.obj.txt'), w = packed('cafe.obj.txt', 'cafe.obj.txt', room(t.toString())); was += gz(t); now += w; phone += w; }
for (const n of files) if (n === 'three.min.js' || /^[^/]+\.(webp|jpg)$/.test(n) && n !== 'og.jpg' || /^(tex|gi|fonts)\/.*\.(jpg|png|webp|woff2)$/.test(n)) MAP[n] = n + '?v=' + hash(read(n));
for (const n of files) { const m = /^(tex\/scan\/)tel\/(.+)$/.exec(n); if (m) MAP[m[1] + m[2] + '@phone'] = MAP[n]; }      /* surfaces at the size a phone paints them */
const sw = fs.readFileSync(path.join(ROOT, 'tools/build/sw.js')); put('sw.js', sw); MAP['sw.js'] = 'sw.js?v=' + hash(sw);

/* the page. Each of these must be found, once: a page that has moved on fails here, not online */
let s = read('index.html').toString();
const once = (a, b) => { if (s.split(a).length !== 2) throw new Error('not found once in index.html: ' + a); s = s.replace(a, () => b); };
const fonts = (t) => t.replace(/fonts\/[\w.-]+\.woff2/g, (n) => MAP[n] || n);
once('window.VC_FILES={},window.VC_SIZE={};', 'window.VC_FILES=' + JSON.stringify(MAP) + ',window.VC_SIZE=' + JSON.stringify(SIZE) + ';');
once('<script src="three.min.js"></script>', '<script src="' + MAP['three.min.js'] + '"></script>');
once('<link rel="preload" href="three.min.js" as="script"/>', '<link rel="preload" href="' + MAP['three.min.js'] + '" as="script"/>');
once('<link rel="stylesheet" href="fonts.css"/>', '<style>' + fonts(read('fonts.css').toString()) + '</style>');
s = s.replace(/<link rel="preload" href="(fonts\/[^"]+)"/g, (m, n) => m.replace(n, MAP[n]));
const before = gz(Buffer.from(s)); s = html(s); put('index.html', s);
if (!canStrip()) console.log('WARNING: acorn is not there (node --expose-internals), the page keeps its comments');
console.log(`page ${kb(before)} -> ${kb(gz(Buffer.from(s)))}, room and people ${kb(was)} -> ${kb(now)}, on a phone ${kb(phone)} (gzip)\n${Object.keys(MAP).length} files with a hash, in ${OUT}`);
