/* A SCENE, PLAYED (dialogue audit, lot 2): the real page in a real Chrome, real
   clicks, the real clips, at the speed a visitor gets them. Says when each line
   started and ended, the silence between two lines against the one the script
   asks for (SCENES[…].gap), which shot was on screen, whose mouth moved and how
   far, what the subtitle said; and takes the page, interface included, in the
   middle of every line.

     node tools/vues/scene.mjs OUT [topic] [WxH]
     SKIP=2 …   presses Skip during line 2: what is left standing afterwards
     TWICE=1 …  asks a second time
     RM=1 …     reduced motion
     WHO=f …    the visitor is a woman, or a man (m), with that voice; else drawn, as in life
     HEARD=1 …  the five topics of the resume are behind him: the other five can be asked
     PICK=0 …   he takes the first answer when it is his turn; else his character does, after CHOICE seconds
     Q=solo …   anything for the address bar

   Needs Chrome and node >= 22, like vues.mjs. Unwanted silence between two
   lines (what is heard minus what is written) should stay under 50 ms. */
import http from 'http';import fs from 'fs';import path from 'path';import os from 'os';
import {spawn} from 'child_process';import {fileURLToPath} from 'url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const [,,OUT,TOPIC='languages',SIZE='1440x810']=process.argv;
if(!OUT){console.log('usage: node tools/vues/scene.mjs OUT [topic] [WxH]');process.exit(1);}
const [W,H]=SIZE.split('x').map(Number),PORT=8900+process.pid%90,DP=PORT+1000,PHONE=W<600;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const miss=[];
const srv=http.createServer((q,r)=>{
  let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';
  const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){miss.push(p);r.writeHead(404);return r.end();}
  let b=fs.readFileSync(f);
  if(p==='/index.html'){const s=b.toString(),i=s.lastIndexOf('\nanimate();\n}\n/* THE SCENE WAITS');if(i<0)throw new Error('injection point not found');b=Buffer.from(s.slice(0,i)+'\nwindow.__ev=s=>eval(s);'+s.slice(i));}
  const h={'content-type':T[path.extname(f)]||'application/octet-stream','accept-ranges':'bytes'},m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');
  if(m){const a=+m[1],z=m[2]?+m[2]:b.length-1;r.writeHead(206,{...h,'content-range':`bytes ${a}-${z}/${b.length}`,'content-length':z-a+1});return r.end(b.subarray(a,z+1));}
  r.writeHead(200,{...h,'content-length':b.length});r.end(b);
}).listen(PORT,'127.0.0.1');
const ud=fs.mkdtempSync(path.join(os.tmpdir(),'vc-scene-'));
const ch=spawn(process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port='+DP,'--user-data-dir='+ud,'--no-first-run','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio',`--window-size=${W},${H}`,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let code=0;
try{
  let tg;for(let i=0;i<60&&!tg;i++){await sleep(250);try{tg=(await(await fetch(`http://127.0.0.1:${DP}/json`)).json()).find(t=>t.type==='page');}catch(e){}}
  const ws=new WebSocket(tg.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pend={};
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){pend[d.id](d);delete pend[d.id];}
    else if(d.method==='Runtime.exceptionThrown'){code=1;console.log('EXCEPTION',d.params.exceptionDetails.exception?.description?.slice(0,400));}
    else if(d.method==='Runtime.consoleAPICalled'&&/error|warn/.test(d.params.type))console.log(d.params.type,d.params.args.map(a=>a.value||a.description).join(' ').slice(0,400));};
  const cmd=(method,params={})=>new Promise(r=>{pend[++id]=r;ws.send(JSON.stringify({id,method,params}));});
  const ev=async s=>{const r=await cmd('Runtime.evaluate',{expression:s,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails)throw new Error(r.result.exceptionDetails.exception?.description||'eval');return r.result?.result?.value;};
  const E=s=>ev(`__ev(${JSON.stringify(s)})`),until=async(s,ms,what)=>{for(let i=0;i<ms/100;i++){if(await E(s))return true;await sleep(100);}throw new Error('never: '+what);};
  const click=async sel=>{const b=await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width];})()`);if(!b||!b[2])throw new Error(sel+' is not on screen');
    for(const type of['mouseMoved','mousePressed','mouseReleased'])await cmd('Input.dispatchMouseEvent',{type,x:b[0],y:b[1],button:type==='mouseMoved'?'none':'left',clickCount:1});};
  const shot=async n=>{const r=await cmd('Page.captureScreenshot',{format:'jpeg',quality:88});fs.writeFileSync(path.join(OUT,n+'.jpg'),Buffer.from(r.result.data,'base64'));};
  fs.mkdirSync(OUT,{recursive:true});
  await cmd('Runtime.enable');await cmd('Page.enable');
  await cmd('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:PHONE?3:1,mobile:PHONE});
  if(process.env.RM)await cmd('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await cmd('Page.addScriptToEvaluateOnNewDocument',{source:`try{localStorage.setItem('vc:stories','1')}catch(_){}window.__log=[];(()=>{const P=HTMLMediaElement.prototype,p0=P.play;P.play=function(){const n=this.src.split('/audio/en/')[1];if(n&&!this.__h){this.__h=1;for(const e of['playing','ended','error'])this.addEventListener(e,()=>__log.push([e,n,performance.now(),this.currentTime,this.duration]));}return p0.apply(this,arguments);};})()`});
  await cmd('Page.navigate',{url:`http://127.0.0.1:${PORT}/?`+(process.env.Q||'')});
  let ok=false;for(let i=0;i<120&&!ok;i++){await sleep(500);ok=await ev('!!(window.__ev&&__ev("CAFE.ready&&REAL.ready&&!!simonRig&&bootWait===0"))');}
  if(!ok)throw new Error('the room never finished loading');
  await sleep(2500);
  /* the lines of a scene come from memory (Take), not from an element: same log */
  await E(`{const p0=Take.prototype.play;Take.prototype.play=function(){const n=this.src.split('/en/')[1],end=this.onended;this.addEventListener('playing',()=>__log.push(['playing',n,performance.now(),0,this.duration]));this.onended=()=>{__log.push(['ended',n,performance.now(),this.currentTime,this.duration]);end();};const r=p0.call(this);r.catch(()=>__log.push(['error',n,performance.now(),0,0]));return r;};0}`);
  await click('#enterBtn');await until('guest.state==="seated"||reading',40000,'seated');await sleep(1500);
  if(process.env.WHO){await E(`reskin(guest,${process.env.WHO==='f'})`);await sleep(1500);}
  await click('#skipBtn');await until('talkOpen',5000,'the menu');if(process.env.HEARD)await E('TALK.tier1.forEach(o=>heard.add(o[0]));renderTalk();0');await sleep(2500);await shot('0-choix');
  const one=async pass=>{
    /* every frame of the scene */
    await E(`window.__f=[];window.__stop=false;(function f(){if(window.__stop)return;const A=ACT;window.__f.push([performance.now(),shotName,A?A.i:-1,speaking?(guestSays()?"v":"s"):"",guest.faceO?guest.faceO.jaw:0,jawOpen,guest.askW||0,simonBody.talk,subsEl.classList.contains("on")?(subsEl.dataset.who||"-")+"|"+subsEl.textContent:"",A&&A.lines[A.i]?A.lines[A.i].key:""]);requestAnimationFrame(f);})();__log.length=0;0`);
    const n=await E(`(sceneOf("${TOPIC}")||[]).length+(heard.has("${TOPIC}")?1:0)`);
    if(!await ev(`!!document.querySelector('[data-k="${TOPIC}"]')`)){await click('.topt.else');await sleep(500);}
    await click(`[data-k="${TOPIC}"]`);await sleep(180);await shot(pass+'1-vol');
    if(!n){await sleep(4000);await shot(pass+'monologue');console.log('monologue, shot '+await E('shotName'));await click('#skipBtn');await sleep(900);await shot(pass+'apres');return;}
    let last=-1,skipAt=process.env.SKIP;
    for(let i=0;i<3000;i++){const q=JSON.parse(await E('JSON.stringify({i:ACT?ACT.i:-1,s:speaking,a:!!ACT,w:!!(ACT&&ACT.wait)})'));if(!q.a)break;
      if(q.w&&q.i!==last){last=q.i;await sleep(900);await shot(pass+'2-choix');if(process.env.PICK)await click(`.topts.mine .topt:nth-child(${+process.env.PICK+1})`);last=-2;while(await E('!!(ACT&&ACT.wait)'))await sleep(60);continue;}
      if(q.s&&q.i!==last){last=q.i;await sleep(1100);await shot(pass+'2-ligne'+q.i);if(skipAt!==undefined&&+skipAt===q.i){await click('#skipBtn');await sleep(1200);await shot(pass+'saute');break;}}
      await sleep(40);}
    await sleep(900);await shot(pass+'3-fin');
    const r=JSON.parse(await E('window.__stop=true;JSON.stringify({f:window.__f,log:window.__log,lines:sceneLines("'+TOPIC+'").flatMap(l=>l.pick?l.pick.flat().map((q,i)=>[q.key,q.gap+(i%2?0:CHOICE),q.who]):[[l.key,l.gap||0,l.who]]),heard:[...heard],act:!!ACT,speaking,cls:document.body.className,shot:shotName,air:CLIP_AIR,primed:Object.keys(PRIMED).filter(k=>PRIMED[k].length)})'));
    const f=r.f,dt=f.slice(1).map((q,i)=>q[0]-f[i][0]).sort((a,b)=>a-b);
    console.log((pass||'')+`${f.length} frames, median ${dt[dt.length>>1].toFixed(1)} ms, p95 ${dt[dt.length*.95|0].toFixed(1)}, worst ${dt[dt.length-1].toFixed(0)}`);
    const ls=r.log.filter(q=>q[0]!=='playing'||q[3]<.2),short=n=>n.replace(/^.*\//,'').replace(/\.mp3.*/,'');
    let end=0;for(const [e,n,t,ct,D]of ls){if(e==='error'){console.log('ERROR '+n);code=1;}
      if(e==='playing'){const L=r.lines.find(l=>l[0]===short(n)),want=L?Math.max(0,L[1]-r.air)*1000:null,got=end?t-end:null;
        const A=f.filter(q=>q[9]===short(n)&&q[3]),mx=k=>Math.max(0,...A.map(q=>q[k])).toFixed(2);
        console.log(`${short(n).padEnd(16)} ${D.toFixed(2)} s  shot ${[...new Set(A.map(q=>q[1]))].join('>').padEnd(8)} jaw visitor ${mx(4)} Simon ${mx(5)}  hand ${mx(6)}  `+(got===null||want===null?'':`silence ${got.toFixed(0)} ms, written ${want.toFixed(0)}: ${(got-want)>=0?'+':''}${(got-want).toFixed(0)} ms`));
        for(const s of new Set(A.map(q=>q[8]).filter(Boolean)))console.log('                   '+s);}
      if(e==='ended')end=t;}
    const back=f.findIndex((q,i)=>i&&f[i-1][2]>=0&&q[2]<0);if(back>0&&end)console.log(`menu back ${(f[back][0]-end).toFixed(0)} ms after the last sound`);
    console.log(`after: shot ${r.shot}, heard [${r.heard}], scene ${r.act}, speaking ${r.speaking}, body "${r.cls}", left primed [${r.primed}]`);
  };
  await one('');
  if(process.env.TWICE)await one('bis-');
  if(miss.length)console.log('not found: '+[...new Set(miss)].join(', '));
  ws.close();
}catch(e){code=1;console.log('ERROR',e.message);}
ch.kill();srv.close();await sleep(500);fs.rmSync(ud,{recursive:true,force:true});process.exit(code);
