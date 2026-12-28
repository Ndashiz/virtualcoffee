/* DRESSED IN THE WORKER OR ON THE PAGE: THE SAME PERSON (fluidity, 2026-12-28).

     node tools/perf/couture.mjs

   test/couture.test.js compares the bodies in node, byte for byte. This does it in a real
   browser, for everybody in the room and once more in other clothes, and compares what node
   cannot draw: the painted face. One pixel in the face may differ by a level or two (the two
   canvases do not round alike); a body may not differ at all. Exit code 1 otherwise. */
import { ROOT, serve, chrome, sleep } from './banc.mjs';
const s = await serve(ROOT), c = await chrome({ dpr: 1 }); let bad = 0;
const CHECK = `(async()=>{const out=[];
  const same=(a,b)=>{const r=[];if(!a||!b)return['missing'];for(const k of new Set([...Object.keys(a.attributes),...Object.keys(b.attributes)])){const x=a.attributes[k],y=b.attributes[k];
      if(!x||!y||x.array.length!==y.array.length||x.array.constructor!==y.array.constructor||x.itemSize!==y.itemSize||x.normalized!==y.normalized){r.push(k+' of another shape');continue;}
      let n=0;for(let i=0;i<x.array.length;i++)if(x.array[i]!==y.array[i])n++;if(n)r.push(k+' '+n+' values');}
    let n=0;for(let i=0;i<a.index.array.length;i++)if(a.index.array[i]!==b.index.array[i])n++;if(n||a.index.array.length!==b.index.array.length)r.push('index '+n);
    if(JSON.stringify(a.groups)!==JSON.stringify(b.groups))r.push('groups');return r;};
  for(const a of agents){const rig=a.rig;for(let k=0;k<2;k++){if(k){if(!/passer|visitor|sitter/.test(a.kind))break;reskin(a);}
    rig.sewn=null;await sewAhead(rig);const w=rig.sewn;rig.sewn=null;if(!w){out.push([a.id,['not sewn']]);continue;}
    const e=[];for(const l of sewLods(rig))for(const d of same(w[l],dressGeometry(rig,l)))e.push('level '+l+', '+d);
    if(w.face){const v=document.createElement('canvas'),W=v.width=rig.faceCv.width,H=v.height=rig.faceCv.height,q=v.getContext('2d');q.drawImage(w.face,0,0);
      const A=q.getImageData(0,0,W,H).data.slice();paintFace(rig);const B=rig.faceCv.getContext('2d').getImageData(0,0,W,H).data;let m=0;for(let i=0;i<A.length;i++)m=Math.max(m,Math.abs(A[i]-B[i]));if(m>4)e.push('face, up to '+m+' of 255');}
    out.push([a.id+(k?', other clothes':''),e]);}}
  return out;})()`;
try {
  await c.cmd('Page.navigate', { url: s.url });
  for (let i = 0; i < 300; i++) { await sleep(100); if (await c.scene('CAFE.ready&&REAL.all&&!bootWait&&!launchT').catch(() => 0)) break; }
  await sleep(4000);
  if (!await c.scene('!!SEW.w')) { bad++; console.log('  FAIL there is no worker: everybody is dressed on the page'); }
  for (const [who, e] of await c.page(`__ev(${JSON.stringify(CHECK)})`)) { if (e.length) bad++; console.log((e.length ? '  FAIL ' : '  ok   ') + who + (e.length ? ': ' + e.join('; ') : '')); }
  if (c.errors.length) { bad++; console.log('  FAIL ' + c.errors[0]); }
} catch (e) { bad++; console.log('  FAIL ' + e.message); }
await c.close(); s.close(); console.log(bad ? '\n' + bad + ' FAILED' : '\nall green'); process.exit(bad ? 1 : 0);
