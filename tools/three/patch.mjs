/* What is changed in the vendored three.min.js (r134), and how to redo it.
 *
 *     node tools/three/patch.mjs             # patches ../../three.min.js in place, once
 *     node tools/three/patch.mjs --check     # says whether it is patched, exit code 1 if not
 *
 * r134 asks each program how it went the moment it is linked (getProgramInfoLog, getShaderInfoLog,
 * LINK_STATUS, then its uniforms). Every one of those questions waits for the GPU's compiler: a
 * hundred and sixty programs were compiled one after the other, on a page that could do nothing
 * else meanwhile. 2.7 to 6.5 s of the load in WebKit, measured on 2026-12-27.
 *
 * This is what later versions of three do (compileAsync, r158), brought back to this one: a program
 * is only LAUNCHED when a material asks for it; the questions are put at its first use. So a
 * hundred programs launched together are compiled together, on the compiler's own threads, and the
 * page asks KHR_parallel_shader_compile when they are done (programsReady() in index.html). Drawing
 * with a program that is not done still works: it waits, as before.
 *
 * And three recognises a program by the key its material gives (customProgramCacheKey), so eleven
 * street materials with the same shader made eleven programs. When the key is new, the finished
 * text is compared too: a program that exists already is not compiled again.
 *
 * The errors are still reported, with the same words: at first use instead of at once.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'three.min.js');
const MARK = '/* vc: programs are launched, asked later (tools/three/patch.mjs) */\n';
let s = fs.readFileSync(FILE, 'utf8');
if (process.argv.includes('--check')) { const ok = s.includes(MARK); console.log(ok ? 'patched' : 'NOT patched'); process.exit(ok ? 0 : 1); }
if (s.includes(MARK)) { console.log('already patched'); process.exit(0); }
if (!/REVISION="134"|"134"/.test(s)) throw new Error('not r134: read the comment above and redo the patch by hand');
const sub = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error(c + ' times, not ' + n + ': ' + a); s = s.split(a).join(b); };

// the questions, and the throwing away of the two shaders, move into Q(): once, at first use
sub('a.linkProgram(x),t.debug.checkShaderErrors){const t=a.getProgramInfoLog(x).trim()',
  'a.linkProgram(x),1);const Q=()=>{if(t.debug.checkShaderErrors){const t=a.getProgramInfoLog(x).trim()');
sub('fragmentShader:{log:n,prefix:M}})}let A,L;return a.deleteShader(S),a.deleteShader(E),this.getUniforms=function(){return void 0===A&&(A=new as(a,x)),A}',
  'fragmentShader:{log:n,prefix:M}})}a.deleteShader(S),a.deleteShader(E)};let A,L;return this.getUniforms=function(){return void 0===A&&(Q(),A=new as(a,x)),A}');
// a material's list of uniforms, read off the program, is made at first use too
sub('const d=h.getUniforms(),p=as.seqWithValue(d.seq,u);return i.currentProgram=h,i.uniformsList=p,h}',
  'return i.currentProgram=h,i.uniformsList=null,h}');
sub('as.upload(xt,f.uniformsList,S,et)', 'as.upload(xt,f.uniformsList||(f.uniformsList=as.seqWithValue(w.seq,f.uniforms)),S,et)', 2);

// compile(scene,camera,part): the scene's lights, the part's materials (what r158 calls targetScene)
sub('this.compile=function(t,e){m=ht.get(t)', 'this.compile=function(t,e,V){m=ht.get(t)');
sub('m.setupLights(v.physicallyCorrectLights),t.traverse((function(e){const n=e.material;', 'm.setupLights(v.physicallyCorrectLights),(V||t).traverse((function(e){const n=e.material;');
// two materials whose shaders end up being the same text share one program, whatever key each gave itself
sub('return void 0===i&&(i=new Es(t,n,e,s),o.push(i)),i},releaseProgram:',
  'if(void 0===i){const a=String(e.customProgramCacheKey).length,h=n.slice(0,n.length-a)+St(e.vertexShader)+":"+St(e.fragmentShader)+":"+e.vertexShader.length+":"+e.fragmentShader.length;' +
  'for(const t of o)if(t.vcText===h){i=t,++i.usedTimes;break}void 0===i&&(i=new Es(t,n,e,s),i.vcText=h,o.push(i))}return i},releaseProgram:');

s = s.replace(' */\n', ' */\n' + MARK);
fs.writeFileSync(FILE, s);
console.log('patched');
