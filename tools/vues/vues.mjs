/* REFERENCE VIEWS of the café, by day and closed: the same cameras, the same
   random seed, before and after a change. See README.md beside this file.

     node tools/vues/vues.mjs OUT [day|night|phone] [view,view…]
     REF=origin/main node tools/vues/vues.mjs OUT day     # index.html of a commit

   Needs Chrome and node >= 22. Serves the repo on localhost itself, so no
   visit is ever counted on the live site. */
import http from 'http';import fs from 'fs';import path from 'path';import os from 'os';
import {spawn,execFileSync} from 'child_process';import {fileURLToPath} from 'url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const [,,OUT,MODE='day',ONLY]=process.argv;
if(!OUT){console.log('usage: node tools/vues/vues.mjs OUT [day|night|phone] [views]');process.exit(1);}
const PORT=+(process.env.PORT||8500+process.pid%400),DP=PORT+1000,REF=process.env.REF;
const PHONE=MODE==='phone',[W,H,DPR]=PHONE?[390,844,3]:[1600,900,+(process.env.DPR||1.5)];
const DAY={
  assis:null,sol:[[3.2,1.6,2.6],[3.2,0,.3],55],large:[[6.3,2.0,3.2],[0,1.1,-2.4],65],
  baie:[[2.2,1.5,.2],[-3.4,1.4,-.5],60],devanture:[[1.5,1.5,.3],[7,1.4,.4],60],
  'mur-avant':[[2,1.5,-2.2],[2,1.5,3.9],65],bar:[[1.2,1.5,.6],[1.2,1.35,-4],55],
  plafond:[[1,1.2,2.6],[3.5,3.2,-1.5],65],coin:[[-1.5,2.3,2.2],[-3.4,3.3,3.9],45],
  table:[[1.1,1.35,.7],[0,.8,-.4],45],'sous-table':[[0,.75,1.9],[0,.7,-.3],35],
  table2:[[5.2,1.05,-1.6],[5.2,.8,-2.3],42],vitrine:[[3.1,1.5,-2.0],[3.4,1.25,-4.3],55],
  'rue-ouest':[[-2.2,1.55,-.4],[-20,1.6,-3],60],arbres:[[-3.0,1.7,-1],[-14,6,-1.5],50],
  'rue-est':[[5.8,1.6,.2],[20,1.4,.6],60]};
const NIGHT={assis:null,large:DAY.large,baie:DAY.baie,devanture:DAY.devanture,rue:[[-2.2,1.55,-.4],[-20,3,-3],65]};
/* CAMS='{"name":[[from],[to],fov]}' replaces the list for one run */
const VIEWS=process.env.CAMS?JSON.parse(process.env.CAMS):MODE==='night'?NIGHT:PHONE?{assis:null}:DAY;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain'};
const page=()=>{
  const s=REF?execFileSync('git',['-C',ROOT,'show',REF+':index.html'],{maxBuffer:1e8}).toString():fs.readFileSync(ROOT+'/index.html','utf8');
  const i=s.lastIndexOf('\nanimate();\n}\n/* THE SCENE WAITS');
  if(i<0)throw new Error('injection point not found: the end of vcScene() moved');
  return s.slice(0,i)+'\nwindow.__ev=s=>eval(s);'+s.slice(i);
};
const srv=http.createServer((q,r)=>{
  let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';
  const f=path.join(ROOT,p);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end();}
  r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});
  r.end(p==='/index.html'?page():fs.readFileSync(f));
}).listen(PORT,'127.0.0.1');
const CHROME=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ud=fs.mkdtempSync(path.join(os.tmpdir(),'vc-vues-'));
const ch=spawn(CHROME,['--headless=new','--remote-debugging-port='+DP,'--user-data-dir='+ud,'--no-first-run','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio',`--window-size=${W},${H}`,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let code=0;
try{
  let tg;for(let i=0;i<60&&!tg;i++){await sleep(250);try{tg=(await(await fetch(`http://127.0.0.1:${DP}/json`)).json()).find(t=>t.type==='page');}catch(e){}}
  const ws=new WebSocket(tg.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pend={};
  ws.onmessage=m=>{const d=JSON.parse(m.data);
    if(d.id){pend[d.id](d);delete pend[d.id];}
    else if(d.method==='Runtime.exceptionThrown'){code=1;console.log('EXCEPTION',d.params.exceptionDetails.exception?.description?.slice(0,400));}
    else if(d.method==='Runtime.consoleAPICalled'&&/error|warn/.test(d.params.type))console.log(d.params.type,d.params.args.map(a=>a.value||a.description).join(' ').slice(0,900));};
  const cmd=(method,params={})=>new Promise(r=>{pend[++id]=r;ws.send(JSON.stringify({id,method,params}));});
  const ev=async s=>{const r=await cmd('Runtime.evaluate',{expression:s,awaitPromise:true,returnByValue:true});
    if(r.result?.exceptionDetails)throw new Error(r.result.exceptionDetails.exception?.description||'eval');return r.result?.result?.value;};
  const E=s=>ev(`__ev(${JSON.stringify(s)})`);
  await cmd('Runtime.enable');await cmd('Page.enable');
  await cmd('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:DPR,mobile:PHONE});
  if(PHONE)await cmd('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await cmd('Page.addScriptToEvaluateOnNewDocument',{source:'(()=>{let a=12345;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}})()'});
  await cmd('Page.navigate',{url:`http://127.0.0.1:${PORT}/?fullres${process.env.Q||""}`});
  let ok=false;
  for(let i=0;i<120&&!ok;i++){await sleep(500);ok=await ev('!!(window.__ev&&__ev("CAFE.ready&&(SCAN.failed||!SCAN.files.length||CAFE.mats.chene_sol.userData.scanned||/noscan/.test(location.search))&&PROBE.taken>0&&REAL.ready"))');}
  if(!ok)throw new Error('the room never finished loading');
  await sleep(2500);
  /* a camera of our own: straight frustum, no depth of field */
  await E('window.__cam=null;const __u=updateCamera;updateCamera=function(dt,t){if(!window.__cam)return __u(dt,t);const c=window.__cam;camera.position.set(...c[0]);if(camera.view&&camera.view.enabled)camera.clearViewOffset();camera.fov=c[2];camera.lookAt(...c[1]);camera.updateProjectionMatrix();dofMat.uniforms.uRange.value=99;dofMat.uniforms.uBg.value.z=0;};0');
  if(MODE==='night'){await E('closeCafe();0');await sleep(1500);}
  if(process.env.EVAL)console.log(await E(process.env.EVAL));
  if(process.env.SCRIPT){                    /* a file, run inside the scene; window.__dump goes to DUMP */
    console.log(await E(fs.readFileSync(process.env.SCRIPT,'utf8')));
    const D=process.env.DUMP,n=D?await ev('(window.__dump||[]).length'):0;if(n)fs.mkdirSync(D,{recursive:true});
    for(let i=0;i<n;i++){const it=await ev(`window.__dump[${i}]`);
      fs.writeFileSync(path.join(D,it.name),it.text!==undefined?it.text:Buffer.from(it.b64,'base64'));}
  }
  fs.mkdirSync(OUT,{recursive:true});
  for(const k of Object.keys(VIEWS)){
    if(ONLY&&!ONLY.split(',').includes(k))continue;
    await ev(`window.__cam=${JSON.stringify(VIEWS[k])};0`);await sleep(250);
    /* at rest the page draws one frame in two: this one must be drawn, a skipped canvas reads black */
    const r=JSON.parse(await E(`(()=>{if(typeof restOdd!=='undefined')restOdd=true;animate();const u=renderer.domElement.toDataURL('image/jpeg',.92),c=document.createElement('canvas'),w=480,h=Math.round(480*innerHeight/innerWidth);c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(renderer.domElement,0,0,w,h);const d=x.getImageData(0,0,w,h).data;let blk=0,dk=0,red=0,wh=0,S=0;for(let i=0;i<d.length;i+=4){const a=d[i],b=d[i+1],e=d[i+2],m=Math.max(a,b,e);if(m<6)blk++;if(m<60){dk++;if(a>2.2*Math.max(b,e,1)&&a>10)red++;}if(Math.min(a,b,e)>248)wh++;S+=.2126*a+.7152*b+.0722*e;}const n=w*h;return JSON.stringify({u,black:+(100*blk/n).toFixed(1),dark:+(100*dk/n).toFixed(1),redOfDark:+(100*red/Math.max(dk,1)).toFixed(1),white:+(100*wh/n).toFixed(2),mean:Math.round(S/n)});})()`));
    fs.writeFileSync(path.join(OUT,`${MODE}-${k}.jpg`),Buffer.from(r.u.split(',')[1],'base64'));delete r.u;
    console.log(`${MODE}-${k}`.padEnd(18),JSON.stringify(r));
  }
  ws.close();
}catch(e){code=1;console.log('ERROR',e.message);}
ch.kill();srv.close();await sleep(500);fs.rmSync(ud,{recursive:true,force:true});process.exit(code);
