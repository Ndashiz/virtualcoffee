/* THE PAGE WITHOUT ITS COMMENTS (fluidity, 2026-12-28). index.html is written to be read: four
   lines in ten are comments, 280 KB on the wire that no visitor reads. They stay in the repo and
   stay behind when the site is built. Only comments and indentation go: names, strings, shaders
   and the order of everything are untouched.

   The JavaScript is cut by a real parser, acorn, which node carries for itself (hence
   --expose-internals): no guessing at what is a comment and what is a regular expression. The
   result is parsed again and the two trees compared; if they differ in anything but positions,
   or if acorn is not there, the text is published as it is written. */
import { createRequire } from 'module';
let acorn = null;
try { acorn = createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn'); } catch (e) { /* run without --expose-internals */ }
export const canStrip = () => !!acorn;
const OPT = { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true };
const bare = (k, v) => (k === 'start' || k === 'end' ? undefined : typeof v === 'bigint' ? String(v) : v);
export function js(code) {
  if (!acorn) return code;
  const T = [], tree = acorn.parse(code, Object.assign({ onToken: (t) => T.push([t.start, t.end]) }, OPT));
  const out = []; let at = 0;
  for (const [a, b] of T) {
    if (b <= a) continue;                                   /* the end of the file, an empty piece of a template */
    const gap = code.slice(at, a);
    if (gap) {
      const p = at ? code[at - 1] : '{', n = code[a];
      if (gap.includes('\n')) { if (!'{;,(['.includes(p)) out.push('\n'); } else if (!'(){}[],;:'.includes(p) && !'(){}[],;:'.includes(n)) out.push(' ');
    }
    out.push(code.slice(a, b)); at = b;
  }
  const s = '\n' + out.join('') + '\n';
  if (JSON.stringify(acorn.parse(s, OPT), bare) !== JSON.stringify(tree, bare)) throw new Error('the stripped script is not the same script');
  return s;
}
export function css(s) {
  return s.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\/\*[\s\S]*?\*\//g, (m) => (m[1] === '*' ? '' : m)).replace(/\n\s+/g, '\n').replace(/\n+/g, '\n');
}
export function html(s) {
  let out = '', at = 0;
  const plainHtml = (t) => t.replace(/\n\s*\n/g, '\n');
  const next = /<!--[\s\S]*?-->|<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/g;
  for (let m; (m = next.exec(s));) {
    out += plainHtml(s.slice(at, m.index)); at = next.lastIndex;
    if (!m[1]) continue;
    const plain = m[1] === 'style' || !m[2].trim();
    out += `<${m[1]}${m[2]}>` + (!plain || !m[3].trim() ? m[3] : m[1] === 'style' ? css(m[3]) : js(m[3])) + `</${m[1]}>`;
  }
  return out + plainHtml(s.slice(at));
}
