/* NOBODY IN FRONT OF THE LENS (dialogue audit, lot 1): forty minutes at Simon's
   table, simulated without drawing them, and who came between the camera and
   the two faces, from the interview's own shot and from the ones being tried.
   Do it after touching a route, a seat, a station or a shot of the interview.

     SCRIPT=tools/vues/champ.js DUMP=/tmp/champ node tools/vues/vues.mjs /tmp/champ day none
     REF=origin/main SCRIPT=... the same, on an older page

   EVAL='window.__min=10' for ten minutes; __arrivees=0 skips the walk-ins;
   __cadres={name:[[from],[to],fov,"s"|"v"|"sv"]} tries other shots (s: Simon
   is the subject, v: the visitor, sv: both). __tous=1 names them all in SIGHTS,
   as an interview filmed from every one of them would. Simon talks forty seconds out of
   fifty. Zero second is the only pass mark for `devant`. */
(async()=>{await REAL.rack;window.__dump=[];const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;clock.getDelta=()=>{clock.elapsedTime+=1/20;return 1/20;};
const MIN=window.__min||40,WALKS=window.__arrivees===undefined?24:window.__arrivees,NEW=typeof onAir==="function";
const SH=window.__cadres||{actuel:null,
 /* tried for lot 2, placed so that no head of the room touches one of the two (the drinker and
    standC stay a head's width away in the two-shots, no better exists). `deux` is too near the
    waiter's way back: stepping round a customer at (2.5,.5) he brushes its lens, up to 1 s in
    forty minutes. Move it before filming from it. */
 deux:[[2.25,1.28,.40],[-.30,1.02,-.22],36,"sv"],serre:[[1.85,1.30,.18],[-.30,1.06,-.20],40,"sv"],
 epaule:[[.18,1.42,1.55],[.02,1.16,-1.08],34,"s"],contre:[[.95,1.40,-1.95],[-.52,1.10,.52],34,"v"],
 simon:[[.45,1.26,.35],[0,1.20,-1.08],30,"s"],visiteur:[[-.18,1.24,-.42],[-.64,1.14,.52],42,"v"]};
const V=new THREE.Vector3(),W=new THREE.Vector3(),Q0=new THREE.Quaternion(),draw=renderer.render,mute=()=>{renderer.render=function(){};},show=()=>{renderer.render=draw;};
const snap=(name)=>{show();animate();const s=renderer.domElement,c=document.createElement("canvas");c.width=1280;c.height=Math.round(1280*s.height/s.width);c.getContext("2d").drawImage(s,0,0,c.width,c.height);window.__dump.push({name:name+".jpg",b64:c.toDataURL("image/jpeg",.9).split(",")[1]});mute();};
const hush=()=>{abortChain();stopSpeaking();if(reading)endReading();};
/* the box of somebody on screen, and how near his nearest joint is */
const box=(a,c)=>{let x0=9,x1=-9,y0=9,y1=-9,near=99;for(const j in a.rig.J){const q=a.rig.J[j];if(!q||!q.getWorldPosition)continue;q.getWorldPosition(V);const d=V.distanceTo(c.position);V.project(c);if(V.z>1||V.z<-1)continue;near=Math.min(near,d);x0=Math.min(x0,V.x);x1=Math.max(x1,V.x);y0=Math.min(y0,V.y);y1=Math.max(y1,V.y);}
  return near>98||x1<-1||x0>1||y1<-1||y0>1?null:{x0,x1,near};};
const face=()=>[simonHead.getWorldPosition(new THREE.Vector3()),guest.rig.J.head.getWorldPosition(new THREE.Vector3())];
const reach=(k,c,F)=>{const m=SH[k]?SH[k][3]:"s",d=F.map(f=>f.distanceTo(c.position));return m==="s"?d[0]:m==="v"?d[1]:Math.max(d[0],d[1]);};
const inFront=(k,c,F)=>{const lim=reach(k,c,F)-.15,o=[];for(const a of agents){if(a===guest||!a.rig.root.visible||a.kind==="passer"||a.kind==="courier"&&!a.inShop)continue;const b=box(a,c);if(b&&b.near<lim)o.push(a);}return o;};
startEntrance("sit");let g=0;mute();while(guest.state!=="seated"&&g++<1200)animate();hush();for(let i=0;i<200;i++)animate();
const cams={};
for(const k in SH){window.__cam=SH[k]&&SH[k].slice(0,3);for(let i=0;i<6;i++)animate();snap(k);
  if(SH[k]){const c=cams[k]=new THREE.PerspectiveCamera(SH[k][2],16/9,.05,60);c.position.set(...SH[k][0]);c.lookAt(...SH[k][1]);c.updateMatrixWorld(true);c.updateProjectionMatrix();}else cams[k]=camera;}
window.__cam=null;for(let i=0;i<20;i++)animate();
if(NEW&&window.__tous)for(const k in SH)if(SH[k]){SHOTS["_"+k]={pos:SH[k][0],look:SH[k][1],fov:SH[k][2]};SIGHTS.push("_"+k);}
const out={minutes:MIN,cadres:{},pendant:{etirements:0,rires:0,livreur:0,poursuites:0,publicites:0,passantsEnsemble_s:0},arrivees:null};
for(const k in SH)out.cadres[k]={devant:0,qui:{},fixe_s:0,vus:0};
/* what STARTED while he was talking (the first half second of a line is still the silence before it) */
const was={},start=(k,a,t)=>{const n=!was[k]&&a&&t;was[k]=a;return n?1:0;};
const P=out.pendant;
for(let i=0;i<MIN*1200;i++){
  const talk=i%1000<800,said=talk&&i%1000>20;speaking=talk;animate();speaking=false;
  P.etirements+=start("e",worker.mode===3,said);P.rires+=start("r",G_STAND.laughing>.9,said);P.livreur+=start("l",courier.st==="grab",said);
  P.poursuites+=start("p",CHASE.on,said);
  if(said&&PASSERS.filter(p=>p.active&&Math.abs(p.pos.z)<4).length>1)P.passantsEnsemble_s+=.05;
  {const s=(clock.elapsedTime/TV_SEG)|0;if(s!==was.seg){was.seg=s;const st=NEW?tvStory(clock.elapsedTime):TV_STORIES[s%TV_STORIES.length];if(said&&st.art==="ad")P.publicites++;}}
  if(i%2)continue;
  const F=face();
  for(const k in cams){const c=cams[k],r=out.cadres[k],o=inFront(k,c,F);
    if(o.length){r.devant+=.1;for(const a of o)r.qui[a.id]=(r.qui[a.id]||0)+.1;}
    if(i%20)continue;
    /* who looks into the lens, and whose head touches one of the two */
    for(const a of agents){if(a===guest||a.kind==="passer"||!a.rig.root.visible)continue;
      const h=a.rig.J.head;h.getWorldPosition(V);W.copy(c.position).sub(V);const d=W.length();h.getWorldQuaternion(Q0);
      const f=new THREE.Vector3(0,0,1).applyQuaternion(Q0),p=V.clone().project(c);if(p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1)continue;
      /* the eyes are on the lens (a glance is a target; no target is straight ahead) */
      const g=a.gazeLock||a.gaze;if(g&&!g.ahead){if(g.obj)g.obj.getWorldPosition(f);else f.set(g.pos[0],g.pos[1],g.pos[2]);f.sub(V);}
      if(f.angleTo(W)<.14){r.fixe_s+=1;(r.fixe=r.fixe||{})[a.id]=(r.fixe[a.id]||0)+1;}
      F.forEach((q,n)=>{const m=SH[k]?SH[k][3]:"s";if(m.indexOf(n?"v":"s")<0)return;const s=q.clone().project(c),w=.22/q.distanceTo(c.position)/Math.tan(c.fov*Math.PI/360)/c.aspect;   /* a head's width on screen */
        if(Math.abs(p.x-s.x)<w&&Math.abs(p.y-s.y)<w*c.aspect){r.vus++;(r.tete=r.tete||{})[a.id]=(r.tete[a.id]||0)+1;}});}
  }}
/* WALK-INS: he gets up, wanders, comes back when it suits him. What crosses the
   picture in the first ten seconds of each. */
if(WALKS){const A=out.arrivees={fois:0,devant:0,pire:0,qui:{},sans:0};
  for(let w=0;w<WALKS;w++){
    leaveTable();let n=0;while(guest.state!=="walk"&&n++<200)animate();
    const to=[[5.2,.9],[4.6,-1.5],[2.9,-1.2],[5.6,2.2]][w%4];guest.moveTo=to.slice();
    for(let i=0,N=(14+Math.random()*50)*20;i<N;i++)animate();
    if(w%2)goToChair();else guest.moveTo=[GUEST_SEAT.x,GUEST_SEAT.z];
    n=0;while(guest.state!=="seated"&&n++<900)animate();if(n>=900){A.sans++;goToChair();n=0;while(guest.state!=="seated"&&n++<900)animate();}
    hush();let s=0;for(let i=0;i<200;i++){animate();const F=face();const o=inFront("actuel",camera,F);if(o.length){s+=.05;for(const a of o){const q=a.id+" "+a.st;A.qui[q]=+((A.qui[q]||0)+.05).toFixed(2);}}}
    A.fois++;A.devant+=s;A.pire=Math.max(A.pire,s);
  }
  A.devant=+A.devant.toFixed(1);A.pire=+A.pire.toFixed(1);}
show();window.requestAnimationFrame=raf;
for(const k in out.cadres){const r=out.cadres[k];r.devant=+r.devant.toFixed(1);for(const q in r.qui)r.qui[q]=+r.qui[q].toFixed(1);}
P.passantsEnsemble_s=+P.passantsEnsemble_s.toFixed(1);
return JSON.stringify(out,null,1).replace(/\n\s+(?="\w+": [\d.]+,?\n)/g," ")+"\n"+(Object.values(out.cadres).every(r=>!r.devant)?"CHAMP LIBRE sur tous les cadres":"QUELQU'UN DEVANT : "+Object.keys(out.cadres).filter(k=>out.cadres[k].devant).join(", "));})()
