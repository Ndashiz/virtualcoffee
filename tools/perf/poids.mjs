/* WHAT A FIRST VISIT DOWNLOADS, AGAINST A BUDGET (fluidity, 2026-12-28).

     node tools/perf/poids.mjs [dist]

   Run by .github/workflows/pages.yml before anything goes online: over one of these lines, the
   site stays as it was. The lines are what the build weighed the day they were written, plus a
   tenth. Raising one is a decision, taken here and in the open; the commit says what for.
   Timings are not checked there: that machine has no graphics card. See visite.mjs. */
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const OUT = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '../../dist'));
const KB = { page: 450, three: 170, 'room and people': 3650, 'room and people, phone': 2200, pictures: 2900, 'pictures, phone': 1800,
  /* the street's cars and vans, asked for once the café is open: nobody waits for them (2026-12-29) */
  vehicles: 2600, 'vehicles, phone': 900,
  /* Charles and Léa: only ?reveillon asks for them, no visitor carries them (2026-12-30). Goes with reveillon.js */
  /* asked for by ?reveillon alone, one evening: about 90 KB a person; 350 and 180 until Floriane and Remy came, 520 and 280 until Nicolas (2026-12-31) */
  "New Year's Eve": 620, "New Year's Eve, phone": 320 };

const s = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8'), m = /window\.VC_FILES=(\{.*?\}),window\.VC_SIZE=/.exec(s);
if (!m) { console.log('no VC_FILES in ' + OUT + '/index.html: is it a build?'); process.exit(1); }
const MAP = JSON.parse(m[1]), at = (u) => fs.readFileSync(path.join(OUT, u.split('?')[0]));
const gz = (b) => zlib.gzipSync(b, { level: 6 }).length, wire = (u) => /\.(bin|js)$/.test(u.split('?')[0]) ? gz(at(u)) : at(u).length;
/* the file a phone asks for: NAME@phone, or the -1k picture, or the same */
const phone = (n) => MAP[n + '@phone'] || MAP[n.replace(/\.webp$/, '-1k.webp')] || MAP[n];
/* not the phone's versions (counted by phone()), nor the light of the closed café, asked for when it closes */
const own = Object.keys(MAP).filter((n) => !/@phone$|-1k\.webp$|^sw\.js$|\/tel\/|^gi\/nuit\//.test(n));
const sum = (re, f) => own.filter((n) => re.test(n)).reduce((t, n) => t + wire(f(n)), 0);
const bins = /^(?!(vehicules|charles|lea|amis)\.).*(\.bin|\.obj\.txt)$/, cars = /^vehicules\.bin$/, eve = /^(charles|lea|amis)\.bin$/, pics = /\.(jpg|png|webp)$/, is = {
  page: gz(Buffer.from(s)), three: wire(MAP['three.min.js']),
  'room and people': sum(bins, (n) => MAP[n]), 'room and people, phone': sum(bins, phone),
  pictures: sum(pics, (n) => MAP[n]), 'pictures, phone': sum(pics, phone),
  vehicles: sum(cars, (n) => MAP[n]), 'vehicles, phone': sum(cars, phone),
  "New Year's Eve": sum(eve, (n) => MAP[n]), "New Year's Eve, phone": sum(eve, phone) };
let over = 0;
for (const k in KB) { const v = Math.round(is[k] / 1024), bad = v > KB[k]; if (bad) over++; console.log((bad ? '  OVER ' : '  ok   ') + k.padEnd(24) + String(v).padStart(6) + ' KB   budget ' + KB[k]); }
if (over) console.log('\n' + over + ' over budget: nothing goes online. Lighten it, or raise the line in tools/perf/poids.mjs and say why.');
process.exit(over ? 1 : 0);
