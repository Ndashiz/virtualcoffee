/* ════════════════════════════════════════════════════════════════════
   NEW YEAR'S EVE ON THE TELEVISION (one evening: 31 December 2026)

   Simon, 2026-12-30: the café in the background on his TV, with Charles (at
   the card table, or outside smoking), Léa (always waiting for somebody to
   play), Santa passing through, a live countdown, and everybody celebrating
   at midnight.

   HOW TO RUN IT     .../virtualcoffee/?reveillon
   REHEARSE          ?reveillon=23:58:30      the evening as if it were that time
   PLAY FIRST        arrows, WASD, click, space: the visitor is given back and nothing starts
                     (enterPlay). Thirty seconds without a command (IDLE; &idle=N to
                     rehearse) and the show is on again, as in a game left alone.
   SCENES            one at a time, in ORDER, by conduct(): the chase, the three outside
                     (Floriane falls), Gauthier's ice, Santa, the power cut (Remy), Charles
                     alone. The right arrow is the only way out of one: skip(), then settle()
                     puts everybody and everything back. &scene=cut starts with that one.
   THE ICE FIGHT     in the dance after midnight, at +32 s then every two or three minutes
                     (ICE; N or G brings it now): Gauthier's ice cubes, Weiyi, who falls now and
                     then, Floriane and Santa's chicken dance, Florence dancing with Simon.
   SANTA             he lands in the car park, has a
                     beer and flies off: VISIT = 180 s, sky to sky. At 23:50:00
                     he lands for good (HOME). S brings him now.
   KEYS              N next scene · P power cut · G ice · X chase · T Santa · J outside ·
                     C next camera · M music · F full screen · → skips a scene
   HOW TO REMOVE IT  delete this file, charles.bin, lea.bin and amis.bin, and `eve()` in the launcher at the very
                     end of index.html. Nothing else knows about it. It also
                     stops by itself: from 2 January 2027, noon, ?reveillon
                     opens the ordinary café (a rehearsal still runs).

   The launcher puts this text INSIDE vcScene(), just before the first frame:
   that is why it can use the café's own names (makeAgent, HOLDS, PARTY…). It
   changes nothing for anybody who has not asked for it in the address.
   No light is added (it would recompile every material): the jukebox's five
   are borrowed. No sound unless M is pressed.
   ════════════════════════════════════════════════════════════════════ */
const NYE=(function(){
  const PARAM=new URLSearchParams(location.search),AT=/^(\d{1,2}):(\d\d)(?::(\d\d))?$/.exec(PARAM.get("reveillon")||""),
    SPEED=+PARAM.get("vite")||1,START=Date.now();
  let base=START;
  if(AT)base=new Date(+AT[1]<12?2027:2026,+AT[1]<12?0:11,+AT[1]<12?1:31,+AT[1],+AT[2],+(AT[3]||0)).getTime();
  const MIDNIGHT=new Date(2027,0,1).getTime();
  const now=()=>base+(Date.now()-START)*SPEED,left=()=>(MIDNIGHT-now())/1000;
  if(!AT&&now()>new Date(2027,0,2,12).getTime())return null;
  const FR=lang==="fr"||/^fr/i.test(navigator.language||""),T=(fr,en)=>FR?fr:en;
  const rnd=(a,b)=>a+Math.random()*(b-a),pick=L=>L[Math.floor(Math.random()*L.length)],mix=(a,b,k)=>a+(b-a)*k,V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const PARTY_LEN=600,GATHER=48;                    /* seconds: how long they dance, and when they get up for it */
  const phase=()=>{const l=left();return l>GATHER?"soir":l>PARTY.LEAD?"veille":l>-PARTY_LEN?"fete":"apres";};

  /* ---------------- THE PAGE: nothing but the picture and the clock ---------------- */
  document.body.classList.add("nye");
  const css=document.createElement("style");css.textContent=`
    body.nye>*:not(#app):not(#nye):not(#boot):not(script):not(style){display:none!important}
    body.nye::before,body.nye::after{display:none!important}
    body.nye.idle,body.nye.idle *{cursor:none!important}
    #nye{position:fixed;inset:0;z-index:50;pointer-events:none;color:#fff6e6;font-family:'Space Grotesk',sans-serif;overflow:hidden}
    #nye .dip{position:absolute;inset:0;background:#050403;opacity:0;transition:opacity .28s linear}
    #nye .dip.on{opacity:1}
    #nye .dip.on~.cd,#nye .dip.on~.say{opacity:0!important}
    #nye .cd.top{bottom:auto;top:4.6vh}#nye .cd.left{right:auto;left:3.2vw;text-align:left}
    #nye .cd{position:absolute;right:3.2vw;bottom:4.6vh;text-align:right;transition:transform 6s ease-in-out,opacity .8s;text-shadow:0 .15vw .9vw rgba(0,0,0,.75)}
    #nye .cd.hour b{font-size:1.7vw;font-weight:500;color:#e9dcc0}
    #nye .cd small{display:block;font-size:1.15vw;font-weight:500;letter-spacing:.02em;opacity:.86;margin-bottom:.1vw}
    #nye .cd b{font-size:3.5vw;font-weight:600;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.01em;color:#ffd98a}
    #nye .say{position:absolute;left:3.2vw;bottom:4.8vh;max-width:52vw;padding:.55vw 1.1vw .65vw;border-radius:.7vw;background:rgba(14,10,8,.66);font-size:2.05vw;font-weight:500;line-height:1.3;opacity:0;transition:opacity 1s;text-shadow:0 .1vw .8vw rgba(0,0,0,.85)}
    #nye .say.on{opacity:1}
    #nye .back{position:absolute;left:50%;top:4vh;transform:translateX(-50%);background:rgba(23,18,14,.86);color:#ffd98a;border:1px solid rgba(255,217,138,.35);border-radius:999px;padding:10px 20px;font-size:17px;font-weight:500;font-variant-numeric:tabular-nums;opacity:0;transition:opacity .4s}
    #nye .back.on{opacity:1}
    body.nyeplay #nye .cd,body.nyeplay #nye .say{display:none}
    #nye .big{position:absolute;inset:0;box-sizing:border-box;padding:0 4vw 1vh 0;display:flex;align-items:flex-end;justify-content:flex-end;font-weight:700;font-size:38vh;line-height:1;color:#ffe3a3;text-shadow:0 .4vw 3vw rgba(0,0,0,.6);opacity:0;font-variant-numeric:tabular-nums}
    #nye .big.hit{animation:nyeHit 1s ease-out both}
    #nye .big.year{font-size:10.5vh;justify-content:center;padding:0 0 5vh;opacity:1;animation:nyeYear 1.1s cubic-bezier(.2,1.4,.4,1) both}
    #nye .big.year.low{transform-origin:0 100%;animation:nyeLow 1.4s cubic-bezier(.6,0,.2,1) both}
    #nye .big.year.low.off{animation:none;transform:translate(3.2vw,-1vh) scale(.42)}
    #nye .info{position:absolute;left:50%;top:3vh;transform:translateX(-50%);background:rgba(10,8,6,.82);color:#fff6e6;border-radius:10px;padding:10px 16px;font-size:18px;font-variant-numeric:tabular-nums;white-space:pre}#nye .info:empty{display:none}
    #nye .big.year.off{opacity:0;animation:none;transition:opacity 2s}
    @keyframes nyeHit{0%{opacity:0;transform:scale(1.5)}14%{opacity:1;transform:scale(1)}72%{opacity:1}100%{opacity:0;transform:scale(.94)}}
    @keyframes nyeLow{0%{transform:none}100%{transform:translate(3.2vw,-1vh) scale(.42)}}
    @keyframes nyeYear{0%{opacity:0;transform:translateY(9vh)}100%{opacity:1;transform:none}}
    #nye .go{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,7,5,.55);pointer-events:auto;transition:opacity .6s}
    #nye .go.off{opacity:0;pointer-events:none}
    #nye .card{background:#17120e;border:1px solid rgba(255,217,138,.35);border-radius:18px;padding:34px 40px;max-width:480px;text-align:center}
    #nye .card h1{font-family:'Caveat',cursive;font-size:46px;line-height:1;margin:0 0 12px;color:#ffd98a;font-weight:600}
    #nye .card p{font-size:16px;line-height:1.5;margin:0 0 20px;color:#e9ddca}
    #nye .card button{font:600 18px 'Space Grotesk',sans-serif;color:#1a120a;background:#ffd98a;border:0;border-radius:12px;padding:14px 26px;cursor:pointer}
    #nye .card button:focus-visible{outline:3px solid #fff;outline-offset:3px}
    #nye .card small{display:block;margin-top:18px;font-size:13.5px;color:#b9ab95}`;
  document.head.appendChild(css);
  const ui=document.createElement("div");ui.id="nye";
  ui.innerHTML='<div class="dip"></div><div class="big" aria-hidden="true"></div><div class="say" role="status"></div><div class="info"></div><div class="cd"><small></small><b></b></div><div class="go"><div class="card"><h1></h1><p></p><button type="button"></button><small></small></div></div>';
  document.body.appendChild(ui);
  const $=s=>ui.querySelector(s),dipEl=$(".dip"),bigEl=$(".big"),sayEl=$(".say"),cdEl=$(".cd"),goEl=$(".go");
  $(".card h1").textContent=T("Le réveillon du Virtual Coffee","New Year’s Eve at Virtual Coffee");
  $(".card p").textContent=T("Charles, Léa, Floriane et le père Noël sont là. Le compte à rebours suit l’heure de cet ordinateur.","Charles, Léa, Floriane and Santa are in. The countdown follows this computer’s clock.");
  $(".card button").textContent=T("Lancer en plein écran","Start full screen");
  $(".card small").textContent=T("Flèches ou clic : jouer · Flèche droite : passer une scène · N : scène suivante · C : caméra · M : musique · F : plein écran","Arrows or a click: play · Right arrow: skip a stage · N: next stage · C: camera · M: music · F: full screen");
  let lock=null,idleT=0,music=false;
  const awake=()=>{try{if(navigator.wakeLock&&document.visibilityState==="visible")navigator.wakeLock.request("screen").then(l=>{lock=l;},()=>{});}catch(_){}};
  setInterval(()=>{if(goEl.classList.contains("off")&&(!lock||lock.released))awake();},60000);      /* the Mac may take it back: asked again within the minute */
  const full=()=>{const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen,on=document.fullscreenElement||document.webkitFullscreenElement;
    try{if(on)(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{const p=f&&f.call(e);if(p&&p.catch)p.catch(()=>{});}}catch(_){}};
  const begin=big=>{if(goEl.classList.contains("off"))return;goEl.classList.add("off");awake();if(big)full();};
  $(".card button").addEventListener("click",()=>begin(true));
  setTimeout(()=>begin(false),AT||navigator.webdriver?100:45000);      /* a television without a mouse starts by itself */
  addEventListener("visibilitychange",()=>awake());
  addEventListener("mousemove",()=>{document.body.classList.remove("idle");clearTimeout(idleT);idleT=setTimeout(()=>document.body.classList.add("idle"),2500);});
  /* the café's own keys and taps are for a visitor: there is none tonight */
  const COMMAND=/^(arrow(up|down|left|right)|[wasdzq]|enter| |e)$/;
  addEventListener("keydown",e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(human){idle30=0;return;}                      /* he is playing: the keys are the café's */
    e.stopImmediatePropagation();const k=e.key.toLowerCase();
    if(e.target&&e.target.closest&&e.target.closest("#nye button")&&(k==="enter"||k===" "))return;
    if(stage){if(k==="arrowright")skip();else if(k==="f")full();else if(k==="m")tune();else if(k==="i")TVR.show();return;}
    const ask=n=>{if(phase()==="fete"){ICE.t=0;return;}force=n;gapT=0;};
    if(k==="f")full();else if(k==="i")TVR.show();else if(k==="c")DIR.next(true);else if(k==="n")gapT=0;else if(k==="p")ask("cut");else if(k==="g")ask("ice");else if(k==="x")ask("chase");else if(k==="t")ask("santa");else if(k==="j")ask("out");else if(k==="m")tune();
    else if(COMMAND.test(k)){e.preventDefault();enterPlay();}
  },true);
  addEventListener("mousemove",()=>{if(human)idle30=0;});
  for(const n of["pointerdown","pointerup","click","wheel","touchstart"])addEventListener(n,e=>{
    if(human){idle30=0;return;}if(e.target&&e.target.closest&&e.target.closest("#nye .card"))return;e.stopImmediatePropagation();if(n==="click"&&goEl.classList.contains("off"))enterPlay();},true);
  /* eight hours is long: a lost graphics context starts the page again, where the clock is */
  renderer.domElement.addEventListener("webglcontextlost",()=>setTimeout(()=>location.reload(),1500));
  /* no sentence explains a scene (Simon, 2026-12-31): the only one left is midnight somewhere else in the world */
  let sayT=0;const say=(s,d)=>{sayEl.textContent=s;sayEl.classList.add("on");sayT=(d||9)*1.35;};

  /* nobody sits opposite Simon, no story, no closing time */
  STORY.due=()=>false;dismissHowto();showSeatMarker(false);const showSeatMarker0=showSeatMarker;showSeatMarker=()=>{};CHASE.next=Infinity;CHASE.armed=2;
  guest.rig.root.visible=false;guest.blob.visible=false;guest.state="nye";guest.pos.set(3,0,1.6);     /* where Simon looks: tickSimon */
  startClosing=()=>{};seatOpen=s=>s.table===1;                          /* the other window table is the card table */
  courier.st="cab";courier.stT=1e9;
  if(AT){const real=window.Date,uc=updateClock;updateClock=()=>{window.Date=class extends real{constructor(...a){if(a.length)super(...a);else super(now());}};try{uc();}finally{window.Date=real;}};}

  /* ---------------- THE PICTURE, ON A TELEVISION (audit of 2026-12-30, lot 1) ----------------
     The café's own governor never goes under one pixel for one, and a 4K set at 100 % has just
     that: 35 pictures a second, all evening. Here the room is computed at about a full HD and a
     quarter whatever the set, and enlarged. It moves by a step only at a change of view, where
     nobody can see it: down when 52 a second are not held, up after a good minute, and a step
     that failed is not tried again. ?fullres and the harnesses leave it alone. */
  const TVR=(()=>{
    const K=[1,.92,.85,.78,.72,.66,.61,.56],PX=2.65e6,win=[];
    /* and a machine that cannot hold fifty at the smallest size is better off with thirty, all the same length, than
       with forty that limp: one picture in two, and another try a quarter of an hour later */
    let half=false,halfT=0,poor=0;const rest0=atRest;atRest=()=>half&&!human||rest0();
    let want=0,low=99,was=0,from=-1,good=0,floor=0,hold=4000,shown=false,last=0,lastAt="",worst=0,fps=0,sT=0,old=null,own=null;
    const pick0=()=>{const q=renderer.getDrawingBufferSize(new THREE.Vector2()),px=q.x*q.y;let i=0;while(i<K.length-1&&px*K[i]*K[i]>PX)i++;return i;};
    const on=RES.on;
    if(on){
      RES.L=K.map(k=>({s:k,fx:2,c:0})).concat([{s:.56,fx:1,c:0},{s:.52,fx:1,c:1},{s:.48,fx:1,c:1},{s:.44,fx:0,c:1}]);RES.nRes=RES.L.length;RES.lv=pick0();floor=Math.max(0,RES.lv-2);RES.pin=false;want=RES.lv;resApply();
      addEventListener("resize",()=>{RES.lv=want=pick0();floor=Math.max(0,want-2);resApply();});
      resTick=ms=>{
        if(ms>1000||!CAFE.ready)return;fps+=(ms-fps)*.05;
        if(performance.now()-start0>2000&&ms>45){last=performance.now();lastAt=Math.round(ms)+" ms, "+DIR.name;worst=Math.max(worst,ms);}
        if(shown&&(sT-=ms)<0){sT=500;paint();}
        if(RES.pin)return;if(hold>0){hold-=ms;return;}
        win.push(Math.min(ms,100));if(win.length<48)return;
        const a=win.reduce((x,y)=>x+y,0)/48;win.length=0;
        if(from>=0){const f=from;from=-1;if(a>was*.95){low=f;want=f;return;}}      /* it bought nothing: the picture back as it was, and no lower */
        if(a>1000/44&&RES.lv>=Math.min(low,RES.L.length-1)){if(++poor>5){half=true;halfT=900000;poor=0;}}else poor=0;
        if(a>1000/52){good=0;if(RES.lv>=low)return;was=a;floor=Math.max(floor,RES.lv+1);want=Math.min(RES.L.length-1,low,RES.lv+(a>1000/38?2:1));}
        else if(a<1000/58.5){if(++good>75&&RES.lv>floor){want=RES.lv-1;good=0;}}
        else good=0;};
    }
    const start0=performance.now();
    const paint=()=>{$(".info").textContent=Math.round(1000/Math.max(1,fps))+T(" images/s · calcul "," fps · computed at ")+RT_HDR.width+" × "+RT_HDR.height+T(" · dernier accroc : "," · last hitch: ")+(last?lastAt+", "+T("il y a ","")+Math.round((performance.now()-last)/1000)+T(" s"," s ago"):T("aucun","none"));};
    /* ONE PICTURE MELTS INTO THE NEXT. Eight dips to black a minute made a dark living room blink.
       What was on the glass is kept as it was, and leaves over the new view. */
    const fadeM=new THREE.ShaderMaterial({uniforms:{tOld:{value:null},uA:{value:0}},vertexShader:QUAD_VS,fragmentShader:"uniform sampler2D tOld;uniform float uA;varying vec2 vUv;void main(){gl_FragColor=vec4(texture2D(tOld,vUv).rgb,uA);}",transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,depthTest:false,depthWrite:false});
    let fT=1,fD=1,fresh=false;
    const blit0=blit;blit=function(m,t,a){blit0(m,t,a);if(m===presentMat&&!t){fresh=true;if(fT<1&&old){fadeM.uniforms.tOld.value=old.texture;fadeM.uniforms.uA.value=1-smooth01(0,1,fT);blit0(fadeM,null,true);}}};
    return {
      melt(d){                                       /* the last picture, copied from the pass that drew it */
        if(!fresh||RM)return;const q=renderer.getDrawingBufferSize(new THREE.Vector2());
        if(!old||old.width!==q.x||old.height!==q.y){if(old)old.dispose();old=makeRT(q.x,q.y,{type:THREE.UnsignedByteType});}
        if(fT<.6)return void(fD=Math.max(fD,d));     /* two cuts in a second: the first one goes on */
        blit0(presentMat,old);renderer.setRenderTarget(null);fT=0;fD=d;},
      tick(dt){if(half&&(halfT-=dt*1000)<0){half=false;win.length=0;hold=3000;}if(fT<1)fT=Math.min(1,fT+dt/fD);},
      cut(){if(on&&want!==RES.lv&&!RES.pin){from=want>RES.lv?RES.lv:-1;RES.lv=want;resApply();win.length=0;hold=1500;}},
      show(){shown=!shown;if(shown)paint();else $(".info").textContent="";},
      get fading(){return fT<1;},get easy(){return !half&&(!on||RES.pin||fps<17.4);},get half(){return half;},set half(v){half=v;halfT=9e5;},get state(){return {on,lv:RES.lv,want,floor,s:RES.s,last,lastAt,worst};}};
  })();

  /* ---------------- NIGHT OUTSIDE, EVENING INSIDE ---------------- */
  const EXTRA=new THREE.Group();scene.add(EXTRA);
  const K={amb:.42,hemi:.22,key:1.9,lamp:1.0};
  winDir.color.setHex(0x8fa6d8);BAY.value=0;
  STREET.night.value=1;skyMat.uniforms.uNight.value=1;
  skyMat.uniforms.uTop.value.setHex(0x05070c);skyMat.uniforms.uHor.value.setHex(0x121722);skyMat.uniforms.uGnd.value.setHex(0x0a0a0c);
  scene.background=srgbL(0x0c1019);              /* down the street there is no sky dome: it was still two in the afternoon there */
  STREET.haze.value.copy(srgbL(0x0a0e16));STREET.hazeK.value=1/150;
  STREET.mats.forEach(m=>{if(m.envMapIntensity!==undefined)m.envMapIntensity=Math.min(m.envMapIntensity,.08);});
  if(STREET.signMat)STREET.signMat.emissiveIntensity=1.1;
  if(STREET.carLamps)STREET.carLamps[1].emissiveIntensity=0;
  win.material.color.setHex(0x1b2331);
  hemi.color.setHex(0xffd9b0);hemi.groundColor.setHex(0x4a3020);
  Object.assign(GRADES.atelier,{slope:[1.03,1,.955],exposure:1.0,bloom:.26});applyGrade("atelier");
  /* the jukebox's five, moved: over the cards, over the smoker, by the tree, and two for the dark ends of the room */
  const LAMPS=JB.sconceGels.concat(JB.gels),PLACE=[
    {p:[3.07,1.86,1.81],r:3.4,k:1.5,c:0xffb46a},{p:[9.1,2.35,.35],r:5,k:2.0,c:0xffbd80},{p:[5.0,2.5,2.7],r:3.6,k:.8,c:0xffa860},
    {p:[-1.7,2.7,1.5],r:5,k:.7,c:0xffb47a},{p:[5.4,2.7,-1.6],r:5,k:.9,c:0xffb47a}];
  LAMPS.forEach((l,i)=>{l.position.fromArray(PLACE[i].p);l.distance=PLACE[i].r;});
  let glow=false;
  function firstLight(){
    glow=true;CAFE.mats.phare.emissiveIntensity=1.6;
    CAFE.outside.forEach(k=>{const m=CAFE.mats[k];if(m)m.envMapIntensity=.06;});
    if(LIFE.caust)LIFE.caust.visible=false;
    dimLightMaps(K.amb);captureProbe();
  }
  /* THE MAINS. 1 is the evening, 0 a power cut; whatever burns in the room goes with it: the lamps, the
     baked light, and every thing that glows (listed the first time it is needed, by looking for it). */
  const MAINS={k:1,was:1,wave:1,wv:1,phone:0,zap:0,help:0,list:null};      /* wave: how far across the room the light has come back, from the counter to the bay */
  function mainsTick(){
    const k=MAINS.k,w=MAINS.wave;if(k===MAINS.was&&w===MAINS.wv)return;MAINS.wv=w;const there=d=>w>=1?1:smooth01(d-.10,d+.10,w*1.2);
    if(!MAINS.list){
      const S=new Set(),B=new THREE.Box3(),q=V3(0,0,0),L=MAINS.list=[];
      scene.traverse(o=>{
        if(!o.isMesh&&!o.isSprite||o.isSkinnedMesh)return;let p=o,out=false;for(;p;p=p.parent)if(agents.some(a=>a.rig.root===p)||p===simonRig.root||p===team)out=true;if(out)return;
        B.setFromObject(o);B.getCenter(q);if(q.x>6.9||q.x<-3.7||q.z>4.4||q.z<-5||q.y>3.6)return;
        for(const m of[].concat(o.material)){if(!m||S.has(m))continue;
          if(m.emissive&&m.emissiveIntensity*(m.emissive.r+m.emissive.g+m.emissive.b)>.02){S.add(m);L.push({m,e:m.emissiveIntensity,d:clamp2(0,1,(q.z+4.8)/8.4)});}
          else if(m===FRIDGE_MAT||(m.isMeshBasicMaterial||m.isSpriteMaterial)&&(m.blending===THREE.AdditiveBlending||m.color.r+m.color.g+m.color.b>.5)&&m!==bulbI.material&&m!==ember.material){S.add(m);L.push({m,c:m.color.clone(),d:clamp2(0,1,(q.z+4.8)/8.4)});}}});
    }
    for(const q of MAINS.list){if(q.c)q.m.color.copy(q.c).multiplyScalar(Math.max(.012,k*there(q.d)));else{if(MAINS.was===1)q.e=q.m.emissiveIntensity;q.m.emissiveIntensity=q.e*k*there(q.d);}}
    bulbI.material.color.setScalar(Math.max(.02,k*smooth01(.45,.8,w)));dimLightMaps(K.amb*(.05+.95*k*w));MAINS.was=k;renderer.shadowMap.needsUpdate=true;
  }
  const COP={k:0,a:0},BEAM={t:0,next:20,off:false},_glow=new THREE.Color();
  let lampsOut=false,flash=0,flashC=new THREE.Color(1,1,1);
  function light(dt,t){
    if(!glow&&CAFE.ready&&PROBE.taken>0)firstLight();
    const d=PARTY.on?PARTY.dim:0;
    hemi.intensity=K.hemi*(1-.45*d)+flash*.10;keySpot.intensity=K.key+fbm1(t,8.7,0)*.04;
    lampPts.forEach(p=>{p.intensity=K.lamp*(1-.5*d);});
    winDir.intensity=.05+flash*1.6;winDir.color.setHex(0x8fa6d8).lerp(flashC,Math.min(1,flash*2));hemi.color.setHex(0xffd9b0).lerp(flashC,Math.min(.6,flash*.9));hemi.intensity+=flash*.34;flash=damp(flash,0,.05,dt);      /* a rocket outside is a colour on every face */
    let van=false;if(!PARTY.dancing){LAMPS.forEach((l,i)=>{l.color.setHex(PLACE[i].c);l.intensity=PLACE[i].k;});
      /* two of the room's lamps go out to the sleigh while the camera is outside with it */
      const out=ride.mode!=="gone"&&/^(sky|sSky|sLand|sWalk|sTake|lot)$/.test(DIR.name);
      if(out){const q=sleigh.position;LAMPS[3].position.set(q.x+.6,q.y+2.6,q.z-1.5);LAMPS[4].position.set(q.x+5.4,q.y+2.9,q.z-1.9);LAMPS[3].distance=LAMPS[4].distance=9;LAMPS[3].intensity=2.5;LAMPS[4].intensity=2.1;}
      /* the light of the window on Simon's face, while they are three out there */
      const by=!out&&together&&/^(trio|exit)/.test(DIR.name);
      if(by){LAMPS[1].position.set(8.75,2.5,.75);LAMPS[1].intensity=2.3;LAMPS[4].position.set(7.62,2.15,-.15);LAMPS[4].distance=4.5;LAMPS[4].intensity=1.5;}
      else if(lampsOut&&!out)keySpotHome();
      /* a chase in the car park: the lamps of the lot go with it, or it is a noise in the dark */
      const lot=CHASE.on&&CHASE.xB>0;if(lot){const z=CHASE.car.visible?(CHASE.bike.position.z*.6+CHASE.car.position.z*.4):CHASE.bike.position.z,x=CHASE.xB;LAMPS[3].position.set(x-2.4,3.4,clampN(z,22));LAMPS[4].position.set(x-3.4,3.0,clampN(z,22)-4*CHASE.dir);LAMPS[3].distance=LAMPS[4].distance=13;LAMPS[3].intensity=3.4;LAMPS[4].intensity=2.6;LAMPS[3].color.setHex(0xdfe6ff);}
      van=/^(cVan|cThief|cIce)$/.test(DIR.name);if(van){LAMPS[3].position.set(10.2,2.7,1.9);LAMPS[3].distance=9;LAMPS[3].intensity=3.6;LAMPS[4].position.set(14.2,2.7,3.4);LAMPS[4].distance=6;LAMPS[4].intensity=3.2;}
      lampsOut=out||by||lot||van;}
    const k=MAINS.k*MAINS.wave;
    if(k<1){                                       /* the mains are off: what is left is the window, and what somebody holds up */
      hemi.intensity*=.06+.94*k;keySpot.intensity*=k;lampPts.forEach(p=>{p.intensity*=k;});LAMPS.forEach((l,i)=>{if(!(lampsOut&&i>2))l.intensity*=MAINS.wave<1?MAINS.k*smooth01((l.position.z+4.8)/8.4-.1,(l.position.z+4.8)/8.4+.1,MAINS.wave*1.2):k;});winDir.intensity+=.35*(1-k);
      if(MAINS.phone>0&&!van){LAMPS[3].position.set(-2.34,1.50,-3.36);LAMPS[3].distance=1.5;LAMPS[3].color.setHex(0xa9c8ff);LAMPS[3].intensity=1.1*MAINS.phone;}
      const h=MAINS.help*(1-k);if(h>0){LAMPS[0].position.set(.95,1.95,-3.35);LAMPS[0].distance=6.5;LAMPS[0].color.setHex(0xffc58a);LAMPS[0].intensity=1.5*h;LAMPS[2].position.set(4.2,2.1,-3.2);LAMPS[2].distance=5.5;LAMPS[2].color.setHex(0xffd9ae);LAMPS[2].intensity=1.25*h;hemi.intensity+=.26*h;LAMPS[1].position.set(2.6,2.2,.55);LAMPS[1].distance=5;LAMPS[1].color.setHex(0xffc58a);LAMPS[1].intensity=3*h;if(!van){LAMPS[3].position.set(-1.3,2.3,-2.3);LAMPS[3].distance=5.5;LAMPS[3].color.setHex(0xffc58a);LAMPS[3].intensity=2.4*h;}}
      lampsOut=true;
    }
    /* through the glass: the police's blue, that goes round the room; the headlights of a car that parks, along the
       wall behind the cards. A lamp of the room is lent for it, taken when it is out and given back out. */
    if(COP.k>0&&!van){COP.a+=dt*8.2;const p=Math.pow(Math.max(0,Math.cos(COP.a)),3);LAMPS[3].position.set(-2.95,2.05,-1.9+2.6*Math.sin(COP.a*.5));LAMPS[3].distance=8.5;LAMPS[3].color.setHex(0x1238ff);LAMPS[3].intensity=5.5*p*COP.k;lampsOut=true;}
    else if(!lampsOut&&k>=1&&!PARTY.on){const B=BEAM;if((B.t+=dt)>B.next){B.t=0;B.next=rnd(26,70);}
      if(B.t<.6)LAMPS[4].intensity*=1-B.t/.6;
      else if(B.t<4){const u=(B.t-.6)/3.4;LAMPS[4].position.set(mix(6.2,1.0,u),1.55,2.85);LAMPS[4].distance=2.6;LAMPS[4].color.setHex(0xffe6c0);LAMPS[4].intensity=1.5*Math.sin(Math.PI*u);B.off=true;}
      else if(B.off){B.off=false;LAMPS[4].position.fromArray(PLACE[4].p);LAMPS[4].distance=PLACE[4].r;LAMPS[4].intensity=0;}
      else if(B.t<5)LAMPS[4].intensity*=B.t-4;
      LAMPS[2].color.lerp(_glow.setHSL((.04+.10*Math.sin(t*.11)+1)%1,.95,.62),.55);LAMPS[2].intensity*=1.25+.35*Math.sin(t*.45);}
    if(MAINS.zap>0){LAMPS[0].position.set(1.34,1.62,-3.05);LAMPS[0].distance=6;LAMPS[0].color.setHex(0x8fb4ff);LAMPS[0].intensity=Math.random()<.35?0:MAINS.zap*rnd(2,7);lampsOut=true;}
    mainsTick();
  }

  /* ---------------- THE ROOM, DRESSED ---------------- */
  const std=(c,r,m,o)=>new THREE.MeshStandardMaterial(Object.assign({color:srgbL(c),roughness:r,metalness:m||0},o||{}));
  const M={gold:std(0xd9a441,.24,1,{envMapIntensity:1.6}),red:std(0x9c1420,.8),white:std(0xeeeae2,.95),black:std(0x121114,.55),brown:std(0x5a3a24,.8),green:std(0x1e4a2c,.85)};
  const mesh=(g,m,p,sh)=>{const o=new THREE.Mesh(g,m);if(p)o.position.set(p[0],p[1],p[2]);o.castShadow=sh!==false;o.receiveShadow=true;return o;};
  const canvasTex=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=ANISO;return t;};
  const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=V3(0,0,0),_s=V3(1,1,1),_c=new THREE.Color();

  /* strings of bulbs: one instanced mesh, coloured a few times a second */
  const bulbs=[];
  function garland(a,b,sag,n){
    const P=[];for(let i=0;i<=24;i++){const k=i/24;P.push(V3(mix(a[0],b[0],k),mix(a[1],b[1],k)-sag*4*k*(1-k),mix(a[2],b[2],k)));}
    const C=new THREE.CatmullRomCurve3(P);EXTRA.add(mesh(new THREE.TubeGeometry(C,48,.004,4),M.black,null,false));
    for(let i=1;i<n;i++){const p=C.getPointAt(i/n);bulbs.push([p.x,p.y-.028,p.z,bulbs.length]);}
  }
  [[-4.5,-2.55],[-2.55,-.35],[1.25,3.65]].forEach(z=>garland([6.86,2.62,z[0]],[6.86,2.62,z[1]],.17,16));
  garland([-3.12,2.52,-3.3],[-3.12,2.52,-.3],.16,20);garland([-3.12,2.52,-.3],[-3.12,2.52,2.7],.16,20);
  garland([-1.7,1.13,-3.12],[.7,1.13,-3.12],.14,16);garland([.7,1.13,-3.12],[3.15,1.13,-3.12],.14,16);
  garland([7.42,2.75,-4.4],[7.42,2.75,.0],.22,26);garland([7.42,2.75,1.3],[7.42,2.75,3.7],.2,15);

  /* the tree, in the corner by the door: two thousand twigs, and presents that Santa brings */
  const TREE=[6.12,2.98],tree=new THREE.Group();tree.position.set(TREE[0],0,TREE[1]);EXTRA.add(tree);
  {
    const N=1700,g=new THREE.ConeGeometry(.017,.30,4);g.translate(0,.15,0);
    const I=new THREE.InstancedMesh(g,std(0x2c5a35,.9),N);I.castShadow=true;I.receiveShadow=true;
    for(let i=0;i<N;i++){
      const u=Math.pow(Math.random(),1.35),y=.32+u*1.72,lay=.78+.22*Math.abs(Math.sin(u*18)),R=(1-u)*.60*lay+.02,a=Math.random()*6.283,r=R*rnd(.35,1);
      _p.set(Math.cos(a)*r,y,Math.sin(a)*r);_e.set(0,-a,-(1.75-.75*u+rnd(-.3,.3)),"YXZ");_q.setFromEuler(_e);const k=rnd(.6,1)*(1-.45*u);_s.set(1,k,1);
      I.setMatrixAt(i,_m.compose(_p,_q,_s));I.setColorAt(i,_c.setHSL(.36+rnd(-.03,.02),.45,rnd(.55,1)));
    }
    tree.add(I,mesh(new THREE.ConeGeometry(.36,1.62,14),std(0x0f2416,1),[0,1.16,0],false),mesh(new THREE.CylinderGeometry(.035,.05,.5,10),M.brown,[0,.27,0]),mesh(new THREE.CylinderGeometry(.17,.13,.24,20),M.red,[0,.12,0]));
    const BL=[std(0xb01c2a,.2,.55),M.gold,std(0xdfe5ea,.18,.8)];
    for(let i=0;i<46;i++){const u=(i+.5)/46,y=.42+u*1.45,a=i*2.4,R=(1-u*.93)*.56+.02;tree.add(mesh(new THREE.SphereGeometry(rnd(.026,.04),14,10),BL[i%3],[Math.cos(a)*R,y,Math.sin(a)*R],false));}
    for(let i=0;i<95;i++){const u=i/95,y=.40+u*1.55,a=i*.62,R=(1-u*.94)*.60+.02;bulbs.push([TREE[0]+Math.cos(a)*R,y,TREE[1]+Math.sin(a)*R,i,.6]);}
    const S=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.05:.125;S[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r);}
    const star=new THREE.Mesh(new THREE.ExtrudeGeometry(S,{depth:.02,bevelEnabled:false}),new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,1.7,.55)}));star.position.set(0,2.13,0);star.rotation.y=-2.2;tree.add(star);
  }
  const gifts=[];
  [[-.55,.10,.26,.2,.22,0xb01c2a],[-.42,-.42,.2,.16,.2,0x1f5a3a],[-.72,-.22,.18,.26,.18,0xd8c9a4],[.02,-.62,.28,.14,.22,0x274a7a],[-.86,.14,.16,.14,.16,0xc98a2c],[-.28,-.76,.16,.22,.16,0x7a2350],[-.95,-.44,.24,.12,.18,0x9c1420],[.30,-.66,.2,.24,.18,0xe4ddcd]].forEach((q,i)=>{
    const g=new THREE.Group(),c=std(q[5],.6);g.add(mesh(new THREE.BoxGeometry(q[2],q[3],q[4]),c,[0,q[3]/2,0]),mesh(new THREE.BoxGeometry(q[2]+.004,q[3]+.004,.028),M.gold,[0,q[3]/2,0],false),mesh(new THREE.BoxGeometry(.028,q[3]+.004,q[4]+.004),M.gold,[0,q[3]/2,0],false));
    for(const s of[-1,1]){const b=mesh(new THREE.TorusGeometry(.03,.007,6,14),M.gold,[s*.028,q[3]+.02,0],false);b.rotation.z=s*.5;b.scale.y=.7;g.add(b);}
    g.position.set(q[0],0,q[1]);g.rotation.y=rnd(-.6,.6);g.visible=i<2;tree.add(g);gifts.push(g);
  });
  const bulbI=new THREE.InstancedMesh(new THREE.SphereGeometry(.017,8,6),new THREE.MeshBasicMaterial(),bulbs.length);
  bulbs.forEach((b,i)=>{const k=b[4]||1;bulbI.setMatrixAt(i,_m.makeScale(k,k*1.25,k).setPosition(b[0],b[1],b[2]));bulbI.setColorAt(i,_c.setRGB(1,1,1));});
  bulbI.frustumCulled=false;EXTRA.add(bulbI);
  const HUES=[[2.6,1.35,.4],[2.5,.28,.2],[.35,1.6,.5],[.4,.75,2.6],[2.6,1.35,.4]];let twinkT=0,thrill=0;
  function twinkle(dt,t){
    if(thrill>0)thrill-=dt;if((twinkT-=dt)>0)return;twinkT=thrill>0?.04:.08;
    const wild=phase()==="fete"&&left()<0,late=left()<3600,every=thrill>0?1.6:late?11:20,u=(t%every)/(thrill>0?1.4:late?3.2:5),wv=u<1?(thrill>0?2.2:1.2):0,front=mix(9.5,30,u),glee=late?1.22:1+.16*clamp2(0,1,1-(left()-3600)/14400);      /* a wave of light goes through them every twenty seconds, faster in the last hour; and before something happens */
    for(let i=0;i<bulbs.length;i++){const h=HUES[bulbs[i][3]%5],k=wild?(((i+Math.floor(t*4))%3)?.18:1.5):(.72+.42*Math.sin(t*1.1+i*2.1))*glee+wv*Math.pow(Math.max(0,1-Math.abs(((bulbs[i][0]*.5+bulbs[i][2]+20)-front)/1.5)),2);bulbI.setColorAt(i,_c.setRGB(h[0]*k,h[1]*k,h[2]*k));}
    bulbI.instanceColor.needsUpdate=true;
  }

  /* the year in balloons over the bay: its last figure changes at midnight, and the old one leaves by the ceiling */
  const FIG={2:[[.06,.76],[.13,.93],[.30,1],[.46,.93],[.52,.76],[.44,.56],[.26,.34],[.05,.05],[.2,.03],[.52,.04]],0:[[.28,1],[.10,.88],[.04,.5],[.10,.12],[.28,0],[.46,.12],[.52,.5],[.46,.88]],
    6:[[.46,.94],[.26,.98],[.10,.76],[.04,.42],[.10,.10],[.28,0],[.47,.10],[.52,.30],[.44,.50],[.28,.55],[.12,.46],[.06,.32]],7:[[.04,.96],[.28,.97],[.53,.96],[.46,.74],[.32,.42],[.22,.03]]};
  const foil=M.gold.clone();foil.envMapIntensity=2.2;
  function figure(n){const g=new THREE.Group(),C=new THREE.CatmullRomCurve3(FIG[n].map(p=>V3(p[0]-.28,p[1]-.5,0)),n===0,"catmullrom",.45),b=mesh(new THREE.TubeGeometry(C,70,.085,12,n===0),foil);
    g.add(b);if(n!==0)for(const k of[0,1]){const e=mesh(new THREE.SphereGeometry(.085,12,10),foil);e.position.copy(C.getPoint(k));g.add(e);}
    g.scale.setScalar(.62);return g;}
  const YEAR=[2,0,2,6].map((n,i)=>{const g=figure(n);g.position.set(-2.98,2.62,.75-i*.44);g.rotation.y=Math.PI/2;EXTRA.add(g);return g;}),seven=figure(7);
  seven.position.set(-2.98,2.62,.75-3*.44);seven.rotation.y=Math.PI/2;seven.visible=false;EXTRA.add(seven);
  let gone=0;

  /* the lamp over the cards */
  {
    const g=new THREE.Group();g.position.set(3.07,0,1.81);
    const sh=new THREE.Mesh(new THREE.CylinderGeometry(.06,.21,.15,28,1,true),std(0x1f3a2c,.5,.2,{side:THREE.DoubleSide}));sh.position.y=2.03;sh.castShadow=true;
    const b=new THREE.Mesh(new THREE.SphereGeometry(.045,14,10),new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.9,.9)}));b.position.y=1.985;
    g.add(sh,b,mesh(new THREE.CylinderGeometry(.004,.004,.95,6),M.black,[0,2.58,0],false));EXTRA.add(g);
  }

  /* CARDS. One sheet for the backs, one for a few faces */
  const TABLE=[3.07,1.81],TOP=.8035,CW=.062,CH=.088;
  const backTex=canvasTex(128,180,(x,w,h)=>{/* the pack on the photo: green, a yellow band across, and its two points */
    x.fillStyle="#f6f3ea";x.fillRect(0,0,w,h);x.save();x.beginPath();x.rect(9,9,w-18,h-18);x.clip();x.fillStyle="#0c5a38";x.fillRect(0,0,w,h);x.fillStyle="#f2cf1d";
    for(const s of[0,1]){x.save();if(s){x.translate(w,h);x.rotate(Math.PI);}x.beginPath();x.moveTo(0,58);x.lineTo(w,58);x.lineTo(w,84);x.lineTo(w*.5,h*.5);x.lineTo(0,h*.5);x.closePath();x.fill();x.restore();}
    x.restore();});
  const faceMats=[["A","♠"],["K","♥"],["10","♦"],["Q","♣"],["7","♥"],["J","♠"],["9","♦"],["2","♣"]].map(q=>new THREE.MeshStandardMaterial({roughness:.6,map:canvasTex(128,180,(x,w,h)=>{
    x.fillStyle="#fbf8f0";x.fillRect(0,0,w,h);x.fillStyle=/[♥♦]/.test(q[1])?"#b3182a":"#17171b";x.textAlign="center";x.font="600 34px 'Space Grotesk',sans-serif";
    for(const r of[0,1]){x.save();if(r){x.translate(w,h);x.rotate(Math.PI);}x.fillText(q[0],25,38);x.font="30px serif";x.fillText(q[1],25,68);x.restore();x.font="600 34px 'Space Grotesk',sans-serif";}
    x.font="74px serif";x.fillText(q[1],w/2,h/2+26);})}));
  const backMat=new THREE.MeshStandardMaterial({map:backTex,roughness:.6}),edgeMat=std(0xe9e3d4,.8),cardGeo=new THREE.BoxGeometry(CW,CH,.0006),deckGeo=h=>new THREE.BoxGeometry(CW,CH,h);
  /* local +z is the back of the card, -z its face */
  const card=i=>{const m=new THREE.Mesh(cardGeo,[edgeMat,edgeMat,edgeMat,edgeMat,backMat,faceMats[i%faceMats.length]]);m.castShadow=true;return m;};
  const flat=(o,x,y,z,yaw,up)=>{o.position.set(x,y,z);o.rotation.set(up?Math.PI/2:-Math.PI/2,0,yaw||0);};
  const deck=new THREE.Mesh(deckGeo(.014),[edgeMat,edgeMat,edgeMat,edgeMat,backMat,backMat]);deck.castShadow=true;flat(deck,TABLE[0]+.02,TOP+.007,TABLE[1]+.17,.2);EXTRA.add(deck);
  /* FOUR AT THE TABLE (Nicolas, 2026-12-31): the round top was cut for two. A longer one is laid over it, towards the bay:
     Léa and Charles keep their chairs, Floriane sits 35 cm further down, Nicolas between her and Léa. */
  {
    const hw=.446,z0=TABLE[1],z1=2.625,q=.31,sh=new THREE.Shape(),X=TABLE[0];      /* shape: x, and z the other way up */
    sh.moveTo(hw,0);sh.absarc(0,0,hw,0,Math.PI,false);sh.lineTo(-hw,-(z1-z0)+q);sh.absarc(-hw+q,-(z1-z0)+q,q,Math.PI,Math.PI*1.5,false);sh.lineTo(hw-q,-(z1-z0));sh.absarc(hw-q,-(z1-z0)+q,q,Math.PI*1.5,Math.PI*2,false);sh.lineTo(hw,0);
    const g=new THREE.ExtrudeGeometry(sh,{depth:.026,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelOffset:-.003,bevelSegments:3,curveSegments:40});g.rotateX(-Math.PI/2);
    const wood=canvasTex(1024,1024,(x,w,h)=>{x.fillStyle="#7a4f30";x.fillRect(0,0,w,h);for(let k=0;k<6;k++){x.fillStyle="rgba("+(k%2?"40,20,8":"176,122,78")+","+(.10+.05*(k%3))+")";x.fillRect(k*w/6,0,w/6,h);}
      for(let i=0;i<520;i++){const a=(i*97.3)%w,b=1+(i*7%5)*.5;x.strokeStyle=i%3?"rgba(44,22,10,.10)":"rgba(210,160,110,.08)";x.lineWidth=b;x.beginPath();x.moveTo(a,0);for(let y=0;y<=h;y+=64)x.lineTo(a+5*Math.sin(y*.006+i),y);x.stroke();}
      x.strokeStyle="rgba(24,11,4,.55)";x.lineWidth=2;for(let k=1;k<6;k++){x.beginPath();x.moveTo(k*w/6,0);x.lineTo(k*w/6,h);x.stroke();}});
    const uv=g.attributes.uv,P=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(P.getX(i)+.5)*1.0,(P.getZ(i)+.5)*.72);
    const top=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:wood,roughness:.42,envMapIntensity:.7}));top.position.set(X,TOP-.0298,z0);top.castShadow=top.receiveShadow=true;EXTRA.add(top);
    const K=std(0x17181a,.45,.4),leg=mesh(new THREE.CylinderGeometry(.028,.028,.75,18),K,[X,.39,2.36]),foot=mesh(new THREE.CylinderGeometry(.17,.19,.018,32),K,[X,.010,2.36]);EXTRA.add(leg,foot);
    BOARDS.push([.8035,X-hw,X+hw,z0,z1]);
  }
  /* the little sign Léa puts out */
  {
    const t=canvasTex(512,300,(x,w,h)=>{x.fillStyle="#f6f0e2";x.fillRect(0,0,w,h);x.strokeStyle="#8d1a28";x.lineWidth=8;x.strokeRect(16,16,w-32,h-32);x.fillStyle="#1c1a18";x.textAlign="center";x.font="600 86px 'Caveat',cursive";x.fillText(T("Qui joue avec moi ?","Who plays with me?"),w/2,140,w-70);x.fillStyle="#8d1a28";x.font="600 58px 'Caveat',cursive";x.fillText(T("(je gagne souvent)","(I often win)"),w/2,222);});
    const g=new THREE.Group(),mt=new THREE.MeshStandardMaterial({map:t,roughness:.8,side:THREE.DoubleSide});
    for(const s of[0,Math.PI]){const h=new THREE.Group(),p=new THREE.Mesh(new THREE.PlaneGeometry(.17,.10),mt);p.position.set(0,.048,.018);p.rotation.x=-.36;p.castShadow=true;h.add(p);h.rotation.y=s;g.add(h);}
    g.position.set(TABLE[0]+.05,TOP,TABLE[1]-.27);g.rotation.y=.1;EXTRA.add(g);
  }

  /* ---------------- THE THREE OF THEM ---------------- */
  /* CHARLES IS SOMEBODY (Simon, 2026-12-30, from a photo he gave): light brown curls falling on the
     forehead, pale low brows, grey-green eyes, a few days' beard, red ears; a grey tee with
     the Comets' logo (his word, the photo has another), and those green and yellow cards. His head and his hair are in
     charles.bin (people/reveillon/), which only this evening asks for; without it he keeps
     a face mixed from the café's own and short hair. */
  REAL_TRAITS.charles={heavy:.02,wide:.12,limb:-.12,age:30};REAL_TRAITS.lea={heavy:.34,wide:0,age:28,fem:1};REAL_TRAITS.santa={heavy:.95,belly:1,wide:.35,age:68};
  Object.assign(REAL_SKIN,{charles:0xd4a88b,lea:0xcb9a7b,santa:0xdfc1a7});
  Object.assign(REAL_HAIR,{charles:"short",lea:"long",santa:"short"});Object.assign(REAL_HAIRC,{charles:0x6f5b48,lea:0x906b4a,santa:0xd8d4cc});
  Object.assign(REAL_BEARD,{charles:.6,santa:0});REAL_BROWC.charles=0x94785b;SKIN_OF.charles=["young",1];
  REAL_MOOD.charles={furrow:.30,press:.10,browL:-.15,browR:-.05,cornerL:-.05,cornerR:.05};      /* he is thinking about his next card */
  Object.assign(REAL_PAIRS,{charles:["sneaker",0x55606e,0xe0dbd0,0xe9e6df],lea:["sneaker",0xd8d2c4,0xe9e4da,0xf2efe8],santa:["boot",0x17171a,0x0f0f11]});
  Object.assign(REAL_EXTRA,{charles:[],lea:["studs","bracelet"],santa:[]});
  Object.assign(REAL_CUT,{charles:{top:"tee",topC:0x6b6f6e,bottom:"trousers",pat:["print",1,0]},lea:{top:"tee",bottom:"trousers",pat:["fine",1,0x7f8b9c]},santa:{top:"tee",topC:0x6e0810,outer:"coat",outerC:0x7d0a12,bottom:"trousers"}});
  /* the logo on his chest (Simon gave the picture, 307 px wide): drawn again, in that picture's own
     pixels, so that it stays sharp in a close-up. Then WORN: laid on flat and full it was a sticker. The
     ink is thin and washed, the jersey's wales come through it, it has cracked where a chest bends and
     rubbed off in places. Between the star's points and the seams there is room: a print stops short of the arms. */
  const comets=(x,w)=>{
    const RED="#561519",GOLD="#ab8d55",EDGE="#cbcac3",P=t=>{const p=new Path2D();for(const l of t.split("|")){l.split(" ").forEach((q,i)=>{const a=q.split(",");i?p.lineTo(+a[0],+a[1]):p.moveTo(+a[0],+a[1]);});p.closePath();}return p;};
    const star=P("22.5,52 206,53 236,8.5 236,53 286.5,53 236,82 236,131 204.5,101.5 163.5,130.5 194,103 201,99 205,93 229,115 229,78.5 262,59 229,59 229,31 209.5,59");
    const word=["39,62 53,62 56.5,67 54,76 44,77.5 45.5,71 41.5,71 36,93 40,93 41.5,85 52,83.5 49,96 42.5,101 28.5,101 25,96 32,67",
      "68,62 83,62 86,67 79,96 73,101 58,101 55,96 62,67|71,71 75,71 70,93 66,93",
      "93.5,62 108.5,62 105.5,86 115.5,62 131,62 121,101 111.5,101 118.5,74 107,101 97,101 100,73 92.5,101 83,101",
      "136.5,62 158,62 155.5,71 144.5,71 143,76.5 153,76.5 150.5,85.5 140.5,85.5 139,92 150,92 147.5,101 126.5,101",
      "161,62 183,62 180.5,71.5 174.5,71.5 167,101 157,101 164,71.5 158.5,71.5",
      "192,62 206.5,62 210,67 208,73.5 198,75 199,71 195,71 194,74.5 206,82 202.5,96 196.5,101 182,101 178,96.5 180,88 191,86.5 189,93 193,93 194.5,87.5 182.5,79.5 186,67"].map(P);
    /* the small line above, letter by letter: strokes in a box, leaning */
    const L={V:"0,0 .36,1 1,0",E:"1,0 0,0 0,1 1,1|0,.5 .85,.5",L:"0,0 0,1 .9,1",M:"0,1 0,0 .5,.8 1,0 1,1",A:"0,1 .6,0 1,1|.25,.7 .9,.7","-":".1,.6 .8,.6"},small=new Path2D();
    [..."VELMA-ALMA"].forEach((c,i)=>{const at=[95,105.3,115.6,124.6,137.4,148.6,155.4,167.4,176.4,189.2][i],wd={M:8.6,A:7.8,"-":4,L:5.4}[c]||6.2;
      for(const l of L[c].split("|"))l.split(" ").forEach((q,k)=>{const[a,b]=q.split(",").map(Number),X=at+a*wd+(1-b)*2.4,Y=40.6+b*5.6;k?small.lineTo(X,Y):small.moveTo(X,Y);});});
    const k=w*.215/.276/264;x.translate(w/2,w*.225);x.scale(k,k);x.translate(-154.5,-70);x.lineJoin="miter";x.miterLimit=3;
    x.strokeStyle=EDGE;x.lineWidth=3;x.stroke(star);for(const l of word)x.stroke(l);
    x.fillStyle=GOLD;x.fill(star);
    x.lineWidth=2.6;for(const l of word)x.stroke(l);
    x.fillStyle=x.strokeStyle=RED;for(const l of word)x.fill(l,"evenodd");x.lineWidth=2;x.stroke(small);
  };
  WORN_PRINT.charles=(()=>{
    const n=1024,c=document.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d");comets(x,n);
    const I=x.getImageData(0,0,n,n).data,O=new Uint8Array(n*n*4),CLOTH=[169,173,172];
    const hash=(i,j)=>{let q=Math.imul(i,374761393)+Math.imul(j,668265263)|0;q=Math.imul(q^q>>>13,1274126177);return((q^q>>>16)>>>0)/4294967296;};
    const noise=(u,v)=>{const i=Math.floor(u),j=Math.floor(v),f=smooth01(0,1,u-i),g=smooth01(0,1,v-j),a=hash(i,j),b=hash(i+1,j),d=hash(i,j+1),e=hash(i+1,j+1);return a+(b-a)*f+(d-a)*g+(a-b-d+e)*f*g;};
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const s=(j*n+i)*4,o=((n-1-j)*n+i)*4,a=I[s+3]/255;               /* an array goes up as it is: bottom row first */
      /* where there is no ink there is cloth, not black: the edge of every letter had a dark thread round it */
      if(!a){O[o]=CLOTH[0];O[o+1]=CLOTH[1];O[o+2]=CLOTH[2];continue;}
      const rub=noise(i/150,j/110)*.6+noise(i/38+9,j/30)*.4,grit=noise(i/3.1,j/3.1+40);
      const wale=.5+.5*Math.sin(i*1.26+.7*Math.sin(j*.9)),knot=hash(i>>1,j>>1);
      const w1=Math.abs(noise(i/46+3,j/15+7)+.35*noise(i/11,j/6)-.67),crack=1-smooth01(.006,.030,w1);
      let k=.97-.17*wale-.08*knot;
      k*=1-.36*smooth01(.52,.80,rub+.22*(grit-.5));
      k*=1-.55*crack*smooth01(.35,.6,rub+.1);
      for(let q=0;q<3;q++)O[o+q]=I[s+q];
      O[o+3]=255*a*Math.max(0,k);
    }
    const t=new THREE.DataTexture(O,n,n,THREE.RGBAFormat);t.encoding=THREE.sRGBEncoding;t.anisotropy=ANISO;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;
  })();
  /* a face each, always the same one: two of the café's heads mixed, and not drawn at random */
  const FACES={charles:{a:"worker",b:"standC",w:.42},lea:{a:"reader",b:"barista",w:.45},santa:{a:"standA",b:"standC",w:.25}},head0=headFor;
  headFor=rig=>REAL.heads&&FACES[rig.id]?Object.assign({},FACES[rig.id]):head0(rig);
  /* his file goes in with everybody's just before he is dressed; and he is dressed here, not in
     the worker, which has not got it */
  let hisFile=null;
  const loadCharles=()=>hisFile||(hisFile=fetchBin("charles.bin").then(buf=>{
    const Q=REAL.heads,L=REAL.locks,S=REAL.scalp;if(!Q||!L)return;
    const n=new DataView(buf).getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n))),T={i2:Int16Array,u1:Uint8Array};
    const D={};for(const k of["d.charles","lid.charles","ao.charles"]){const c=h.chunks[k];D[k]=new T[c.t](buf,8+n+c.off,c.n);}
    if(D["d.charles"].length!==Q.mov.length*3||D["lid.charles"].length!==Q.lidv.length*2||D["ao.charles"].length!==Q.n)throw new Error("not made for this tetes.bin");
    try{parseHair(buf);Object.assign(L,REAL.locks);}finally{REAL.locks=L;REAL.scalp=S;}
    Object.assign(Q,D);Q.h.who.charles=h.who;
    FACES.charles={a:"charles",b:"charles",w:0};REAL_HAIR.charles="charles";
    charles.rig.outfit=null;charles.rig.traits=null;
  }).catch(e=>console.warn("[vc] charles.bin left out:",e)));
  const sew0=sewAhead;sewAhead=(rig,simon)=>rig.id==="charles"?loadCharles().then(()=>false):sew0(rig,simon);
  /* LEA IS SOMEBODY (Simon, 2026-12-30, from a photo he gave): long brown hair swept behind
     her ears and down her back, brown eyes, full dark brows, a sun-tanned skin, two beauty
     marks on her left cheek, berry lips and a wide smile; a grey-blue crinkled top, and three
     metal flowers hanging from each ear. Her head and her hair are in lea.bin
     (people/reveillon/), which only this evening asks for; without it she keeps a face mixed
     from the café's own and the café's long hair. */
  REAL_HAIR_TIP.lea=0xc89e68;REAL_BROWC.lea=0x78503a;SKIN_OF.lea=["young",1];
  REAL_MOOD.lea={cornerL:.56,cornerR:.52,cheek:.55,wide:.2,browL:.05,browR:.1,squint:.12,eyeL:.15,eyeR:.15};
  FACE.EXPR.own_lea=REAL_MOOD.lea;FACE.EXPR.leaSmile={cornerL:.7,cornerR:.68,cheek:.9,wide:.62,upperUp:1.8,jaw:.05,squint:.2,browL:.15,browR:.2,eyeL:.3,eyeR:.3,dimpleL:.3,dimpleR:.3};
  {
    const free0=hairFree;hairFree=(st,...q)=>free0(st==="longlea"?"long":st,...q);
    let herFile=null;
    const loadLea=()=>herFile||(herFile=fetchBin("lea.bin").then(buf=>{
      const Q=REAL.heads,L=REAL.locks,S=REAL.scalp;if(!Q||!L)return;
      const n=new DataView(buf).getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n))),T={i2:Int16Array,u1:Uint8Array},D={};
      for(const k of["d.lea","lid.lea","ao.lea"]){const c=h.chunks[k];D[k]=new T[c.t](buf,8+n+c.off,c.n);}
      if(D["d.lea"].length!==Q.mov.length*3||D["lid.lea"].length!==Q.lidv.length*2||D["ao.lea"].length!==Q.n)throw new Error("not made for this tetes.bin");
      try{parseHair(buf);Object.assign(L,REAL.locks);}finally{REAL.locks=L;REAL.scalp=S;}
      Object.assign(Q,D);Q.h.who.lea=h.who;
      FACES.lea={a:"lea",b:"lea",w:0};REAL_HAIR.lea="longlea";
      lea.rig.outfit=null;lea.rig.traits=null;
    }).catch(e=>console.warn("[vc] lea.bin left out:",e)));
    const sewL=sewAhead;sewAhead=(rig,simon)=>rig.id==="lea"?loadLea().then(()=>false):sewL(rig,simon);

    /* her make-up and her two beauty marks, over what every face gets */
    const paint0=paintFace;paintFace=rig=>{
      paint0(rig);if(rig.id!=="lea"||!rig.faceCv)return;
      const c=rig.faceCv.getContext("2d"),px=FACE_CH/FACE_YH,at=(x,y,z)=>faceUV(x,y,z);
      const spot=(x,y,z,r,col,a)=>{const p=at(x,y,z),g=c.createRadialGradient(p[0],p[1],0,p[0],p[1],r*px);g.addColorStop(0,"rgba("+col+","+a+")");g.addColorStop(.55,"rgba("+col+","+a*.8+")");g.addColorStop(1,"rgba("+col+",0)");c.fillStyle=g;c.beginPath();c.arc(p[0],p[1],r*px,0,7);c.fill();};
      for(const s of[-1,1]){spot(s*.054,1.612,.078,.028,"190,72,60",.07);spot(s*.040,1.622,.094,.016,"200,72,64",.08);}
      /* full brows, nearly straight: the hairs every face gets are laid on a denser ground */
      for(const s of[-1,1])for(let k=0;k<=26;k++){const t=.03+.94*k/26,x=s*(.0115+.0440*t),y=1.6612+.0050*Math.exp(-(((t-.62)/.36)**2))-.0036*t;spot(x,y,zBrow(x),.0048*(1-.55*t)*(.75+.25*smooth01(0,.15,t)),"98,68,46",.40);}
      /* the lips: what is redder than the skin round it, taken toward berry */
      const p0=at(-.040,1.602,.118),p1=at(.040,1.548,.118),x0=p0[0]|0,y0=p0[1]|0,w=Math.ceil(p1[0]-x0),h=Math.ceil(p1[1]-y0),im=c.getImageData(x0,y0,w,h),D=im.data,sk=outfitFor(rig).skin,base=(sk>>16&255)/Math.max(1,sk>>8&255);
      for(let i=0;i<D.length;i+=4){
        const k=smooth01(1.10,1.34,D[i]/Math.max(1,D[i+1])/base)*.42;if(!k)continue;
        const l=(D[i]*.3+D[i+1]*.59+D[i+2]*.11)/128;D[i]+=(158*l-D[i])*k;D[i+1]+=(82*l-D[i+1])*k;D[i+2]+=(88*l-D[i+2])*k;}
      c.putImageData(im,x0,y0);
      spot(.0800,1.5790,.0560,.0016,"58,32,24",.88);spot(.0815,1.6010,.0520,.0012,"72,42,32",.75);
      rig.faceTex.needsUpdate=true;
    };

    /* three flowers one under the other, and a small ring at the top of the left ear. The studs
       she is given say where her lobes are: the flowers take their place */
    const adorn0=adorn;adorn=(rig,out,lod,P,...q)=>{
      const X=adorn0(rig,out,lod,P,...q);if(rig.id!=="lea")return X;
      const HB=REAL.hdr.bones.indexOf("head"),C=new THREE.Color(),lobe=s=>{const m=[0,0,0];let n=0;for(let i=0;i<X.pos.length;i+=3)if(X.pos[i]*s>.05&&X.pos[i+1]>1.56){for(let k=0;k<3;k++)m[k]+=X.pos[i+k];n++;}return m.map(v=>v/(n||1));};
      const put=(G,hex,out0)=>{               /* rows of points, each a ring; outward from out0 */
        C.setHex(lin(hex));const v0=X.pos.length/3,n=G[0].length;let s=0;const F=[];
        for(const r of G)for(const p of r){X.pos.push(...p);X.si.push(HB,0,0,0);X.sw.push(255,0,0,0);X.kin.push(4);X.sub.push(9);X.col.push(C.r*255,C.g*255,C.b*255);}
        for(let j=0;j<G.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,d=a+n,e=b+n,A=G[j][i],B=G[j][(i+1)%n],E=G[j+1][i],u=B.map((v,k)=>v-A[k]),v=E.map((v,k)=>v-A[k]),o=out0(A,j);
          s+=(u[1]*v[2]-u[2]*v[1])*o[0]+(u[2]*v[0]-u[0]*v[2])*o[1]+(u[0]*v[1]-u[1]*v[0])*o[2];F.push([a,b,d],[b,e,d]);}
        for(const t of F)X.idx.push(v0+t[0],v0+t[s>0?1:2],v0+t[s>0?2:1]);
      };
      for(const s of[-1,1]){
        const L=lobe(s),A=s*.95,nx=[Math.sin(A),0,Math.cos(A)],ux=[Math.cos(A),0,-Math.sin(A)],n=lod?20:50;
        [[-.0035,.0072,0xe6c9a0,.2],[-.0165,.0080,0xeecb94,.75],[-.0305,.0086,0xf7c068,.45]].forEach(([dy,R,hex,ph])=>{
          const c=[L[0]+s*.0032,L[1]+dy,L[2]+.0010],pt=(r,z,a)=>{const x=Math.cos(a)*r,y=Math.sin(a)*r;return [c[0]+ux[0]*x+nx[0]*z,c[1]+y,c[2]+ux[2]*x+nx[2]*z];};
          const petal=a=>.50+.50*Math.pow(Math.abs(Math.cos((a+ph)*2.5)),.55),ring=(f,z,b)=>Array.from({length:n},(_,i)=>{const a=i/n*6.28319,q=petal(a);return pt(R*f*(f>.3?q:1),z+(b||0)*q*f*f,a);});
          put([ring(0,.0030),ring(.16,.0027),ring(.26,.0010),ring(.45,.0009,.002),ring(.75,.0010,.0024),ring(1,.0012,.0030),ring(1,.0004,.0030),ring(.6,-.0004,.0016),ring(0,-.0008)],hex,(p,j)=>j<5?nx:nx.map(v=>-v));
        });
      }
      let t=[.074,1.655,.004],b=0;for(let i=0;i<P.length;i+=3)if(P[i+1]>1.648&&P[i+1]<1.660&&Math.abs(P[i+2])<.03&&P[i]>b&&P[i]<.1){b=P[i];t=[P[i],P[i+1],P[i+2]];}
      const m=lod?8:14;put(Array.from({length:m+1},(_,j)=>{const a=j/m*6.28319,cx=t[0]-.0012+Math.cos(a)*.0036,cz=t[2]+Math.sin(a)*.0036;return Array.from({length:5},(_,i)=>{const q=i/5*6.28319,r=.0007*Math.cos(q);return [cx+Math.cos(a)*r,t[1]+.0007*Math.sin(q),cz+Math.sin(a)*r];});}),0xcfc6b4,(p)=>[p[0]-t[0]+.0012,0,p[2]-t[2]]);
      return X;
    };
  }
  /* FLORIANE AND REMY ARE SOMEBODY TOO (Simon, 2026-12-30, from photos he gave). Floriane, the third
     at the card table: dark brown waves to the shoulders parted on the side, light eyes, full brows,
     round cheeks, a wide smile, thin gold hoops, a red top with white dots. Remy, BravoReno's
     electrician: a long face under a black beanie, tired blue-grey eyes, a short brown beard, small
     rings in his ears, glasses, a tight sports tee with the firm's name on it and work shorts with his tools on them;
     her jeans have holes at the knees. Their heads and her hair are in
     amis.bin (people/reveillon/amis.py); without it they keep a face mixed from the café's own. */
  /* NICOLAS (Simon, 2026-12-31, from a photo he gave): the fourth at the cards. Short brown hair, dark straight brows, a
     two-day beard, a smile that goes up on one side, a black hooded sweatshirt. And a megaphone. His head is in amis.bin too. */
  Object.assign(REAL_TRAITS,{floriane:{heavy:.12,wide:0,age:30,fem:1},remy:{heavy:.05,wide:.22,age:30},nicolas:{heavy:.10,wide:.12,up:.97,age:28}});
  Object.assign(REAL_SKIN,{floriane:0xe0b79c,remy:0xd9b096,nicolas:0xdcb294});Object.assign(REAL_HAIR,{floriane:"long",remy:"fade",nicolas:"short"});Object.assign(REAL_HAIRC,{floriane:0x3b2920,remy:0x5d4631,nicolas:0x66513c});
  Object.assign(REAL_BEARD,{remy:.95,nicolas:.60});Object.assign(REAL_BROWC,{floriane:0x35241a,remy:0x5a4532,nicolas:0x5a4634});SKIN_OF.nicolas=["young",1];REAL_HAIR_TIP.floriane=0x5c4433;SKIN_OF.floriane=["young",1];SKIN_OF.remy=["young",1];
  REAL_MOOD.floriane={cornerL:.85,cornerR:.8,cheek:.8,wide:.5,upperUp:.15,browL:.2,browR:.15};REAL_MOOD.nicolas={cornerL:.78,cornerR:.48,cheek:.5,squint:.22,browL:.12,dimpleL:.5};REAL_MOOD.remy={cornerL:.04,cornerR:.10,cheek:.05,press:.12,furrow:.12,squint:.12};
  Object.assign(REAL_PAIRS,{floriane:["sneaker",0xd8d2c4,0xe9e4da,0xf2efe8],remy:["boot",0x4a3a2a,0x17171a],nicolas:["sneaker",0x2a2c30,0xe6e2d8,0xe9e6df]});
  Object.assign(REAL_EXTRA,{nicolas:[],floriane:["hoops","bracelet"],remy:[["beanie",0x101114],["hoops",0xd5d8dd],["glasses",0x15161a],["socks",0x55585e]]});
  Object.assign(REAL_CUT,{nicolas:{top:"hoodie",topC:0x15161a,bottom:"trousers"},floriane:{top:"tee",topC:0xa3121c,bottom:"trousers",pat:["print",1,1]},remy:{top:"tee",topC:0x1b1d22,snug:1,bottom:"shorts",sockC:0x55585e,pat:["print",1,1]}});
  Object.assign(FACE.EXPR,{
    angry:{furrow:1,browL:-.55,browR:-.55,browIn:-.2,squint:.3,cornerL:-.45,cornerR:-.42,jaw:.30,upperUp:.5,wide:.35,nose:.7,flare:.6},
    sorry:{browL:.75,browR:.72,browIn:1,furrow:.25,cornerL:-.35,cornerR:-.32,wide:.4,jaw:.10,press:.1},
    tipsy:{browL:.45,browR:.05,squint:.3,jaw:.16,cornerL:.35,cornerR:-.05,eyeL:.7,eyeR:.5,headZ:.10},
    drag:{squint:.85,browL:-.12,browR:-.05,furrow:.22,press:.18,cornerL:.05,cornerR:.05,cheek:.15},ko:{jaw:.34,browL:.30,browR:.12,eyeL:1,eyeR:1,cornerL:-.05,cornerR:.12},sly:{cornerL:.62,cornerR:.05,browL:.5,browR:-.2,squint:.3,dimpleL:.6}});
  {
    const from=f=>{const n=1024,c=document.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d");f(x,n);const I=x.getImageData(0,0,n,n).data,O=new Uint8Array(n*n*4);
      for(let j=0;j<n;j++)O.set(I.subarray(j*n*4,(j+1)*n*4),(n-1-j)*n*4);
      const t=new THREE.DataTexture(O,n,n,THREE.RGBAFormat);t.encoding=THREE.sRGBEncoding;t.anisotropy=ANISO;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;};
    WORN_PRINT.floriane=from((x,n)=>{x.fillStyle="rgba(163,18,28,0)";x.fillRect(0,0,n,n);x.fillStyle="#efe8df";const d=n/8;for(let j=0;j<9;j++)for(let i=0;i<9;i++){x.beginPath();x.arc((i+(j%2?.5:0)+.25)*d,(j+.5)*d*.97,n*.021,0,7);x.fill();}});
    WORN_PRINT.remy=from((x,n)=>{x.textAlign="center";x.fillStyle="#f28c1e";x.beginPath();[[.53,.16],[.43,.335],[.495,.335],[.465,.47],[.58,.275],[.51,.275]].forEach((p,i)=>x[i?"lineTo":"moveTo"](p[0]*n,p[1]*n));x.closePath();x.fill();
      x.fillStyle="#e9e7e2";x.font=`700 ${n*.135}px 'Space Grotesk',sans-serif`;x.fillText("BRAVORENO",n/2,n*.61,n*.94);x.fillStyle="#f28c1e";x.font=`600 ${n*.062}px 'Space Grotesk',sans-serif`;x.fillText(T("ÉLECTRICITÉ 24/7","ELECTRICITY 24/7"),n/2,n*.70);});
    Object.assign(FACES,{floriane:{a:"reader",b:"barista",w:.6},remy:{a:"standA",b:"courier",w:.5},nicolas:{a:"standC",b:"standA",w:.35}});
    let file=null;
    const loadAmis=()=>file||(file=fetchBin("amis.bin").then(buf=>{
      const Q=REAL.heads,L=REAL.locks,S=REAL.scalp;if(!Q||!L)return;
      const n=new DataView(buf).getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n))),T={i2:Int16Array,u1:Uint8Array},D={};
      for(const w of["floriane","remy","nicolas"]){for(const k of["d."+w,"lid."+w,"ao."+w]){const c=h.chunks[k];D[k]=new T[c.t](buf,8+n+c.off,c.n);}
        if(D["d."+w].length!==Q.mov.length*3||D["lid."+w].length!==Q.lidv.length*2||D["ao."+w].length!==Q.n)throw new Error("not made for this tetes.bin");}
      try{parseHair(buf);Object.assign(L,REAL.locks);}finally{REAL.locks=L;REAL.scalp=S;}
      Object.assign(Q,D);for(const w of["floriane","remy","nicolas"]){Q.h.who[w]=h.who[w];FACES[w]={a:w,b:w,w:0};}
      REAL_HAIR.floriane="longflo";REAL_HAIR.nicolas="nico";for(const a of[floriane,remy,nicolas]){a.rig.outfit=null;a.rig.traits=null;}
    }).catch(e=>console.warn("[vc] amis.bin left out:",e)));
    const sewA=sewAhead;sewAhead=(rig,simon)=>/^(floriane|remy|nicolas)$/.test(rig.id)?loadAmis().then(()=>false):sewA(rig,simon);
    /* her brows: full and dark, arched at two thirds; a little rose on the cheeks */
    const paintA=paintFace;paintFace=rig=>{
      paintA(rig);if(rig.id!=="floriane"||!rig.faceCv)return;const c=rig.faceCv.getContext("2d"),px=FACE_CH/FACE_YH;
      const spot=(x,y,z,r,col,a)=>{const p=faceUV(x,y,z),g=c.createRadialGradient(p[0],p[1],0,p[0],p[1],r*px);g.addColorStop(0,"rgba("+col+","+a+")");g.addColorStop(.55,"rgba("+col+","+a*.8+")");g.addColorStop(1,"rgba("+col+",0)");c.fillStyle=g;c.beginPath();c.arc(p[0],p[1],r*px,0,7);c.fill();};
      for(const s of[-1,1]){spot(s*.052,1.612,.080,.026,"205,84,72",.10);
        for(let k=0;k<=26;k++){const t=.03+.94*k/26,x=s*(.0125+.0430*t),y=1.6605+.0072*Math.exp(-(((t-.66)/.34)**2))-.0030*t;spot(x,y,zBrow(x),.0044*(1-.58*t)*(.75+.25*smooth01(0,.15,t)),"44,28,19",.42);}}
      rig.faceTex.needsUpdate=true;};
    /* THE HOLES in her jeans: both knees and one thigh, in the cloth's own shader. Skin behind, the white
       weft still across it, a frayed edge. A program of its own (customProgramCacheKey), for her alone. */
    const mat0=realMaterial;realMaterial=rig=>{
      const m=mat0(rig);if(rig.id!=="floriane")return m;
      m.onBeforeCompile=function(sh,r){realShader.call(this,sh,r);const k="if(K(3)&&wSub<3.5){",c=srgbL(REAL_SKIN.floriane);
        sh.fragmentShader=sh.fragmentShader.replace(k,`if(K(3)&&vRest.z>-.01){
      vec3 rR=vec3(vRest.x-.098,vRest.y-.505,1.),rL=vec3(vRest.x+.094,vRest.y-.520,1.),rT=vec3(vRest.x-.108,vRest.y-.690,1.);
      float rn=(vnoise(vRest*vec3(260.,120.,40.))-.5)*.34,e1=length(rR.xy/vec2(.044,.027))+rn,e2=length(rL.xy/vec2(.036,.017))+rn,e3=length(rT.xy/vec2(.026,.010))+rn,re=min(e1,min(e2,e3));
      float rh=1.-smoothstep(.86,1.,re),rf=(1.-smoothstep(1.,1.34,re))*(1.-rh);
      float rw=smoothstep(.55,.9,vnoise(vec3(vRest.x*60.,vRest.y*520.,3.)))*smoothstep(.25,.75,re)*.9+smoothstep(.80,.93,vnoise(vec3(vRest.x*24.,vRest.y*700.,9.)))*.7;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.72),rf*.62);
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(${[c.r,c.g,c.b].map(v=>(v*.92).toFixed(4)).join(",")}),vec3(.66,.69,.74),min(1.,rw)),rh);
    }
    `+k);};
      m.customProgramCacheKey=()=>"nye-floriane";return m;};
    const freeA=hairFree;hairFree=(st,...q)=>freeA(st==="longflo"?"florence":st==="nico"?"short":st,...q);
  }
  /* WHO IS TALLER THAN WHOM (Simon, 2026-12-31): Nicolas, Léa, Florence, Floriane and Remy the same, Charles, Simon, the ice
     man. Simon and the ice man keep the size the café gives them; between two others, 3 cm. `up` is counted in. The stools
     allow for it (sitterSeat). Florence is smaller for this evening only. */
  const SIZE={nicolas:.921,lea:.957,barista:.9755,floriane:.994,remy:.9644,charles:.982};
  barista.rig.root.scale.setScalar(SIZE.barista);
  const cast=(id,kind,o)=>{const a=makeAgent(id,kind,o);if(SIZE[id])a.rig.root.scale.setScalar(SIZE[id]);a.scripted=true;a.active=false;a.rig.root.visible=false;a.blob.visible=false;a.nh={L:null,R:null};a.st="nye";a.speed=1;a.rateMul=1;return a;};
  const charles=cast("charles","sitter",{shirt:0x6b6f6e,pants:0x1c2a44,skin:0xe8b58c,hair:0x5a4030,eye:0x5c6b58});
  const lea=cast("lea","sitter",{shirt:0x98a3b3,pants:0x1b1b22,skin:0xe8c09c,hair:0x3d291d,eye:0x5e4630,fem:true});
  const santa=cast("santa","sitter",{shirt:0x7d0a12,pants:0x7d0a12,skin:0xe8c09c,hair:0xd8d4cc,eye:0x2f5d8a});
  const floriane=cast("floriane","sitter",{shirt:0xa3121c,pants:0x2f4a72,skin:0xe8c09c,hair:0x3a261b,eye:0x5f7f86,fem:true});
  const nicolas=cast("nicolas","sitter",{shirt:0x15161a,pants:0x2b3846,skin:0xe8b58c,hair:0x553c29,eye:0x4a3626});
  const remy=cast("remy","sitter",{shirt:0x1a1b1f,pants:0x2a2c32,skin:0xe8b58c,hair:0x5d4631,eye:0x5b7488});remy.speed=1.22;
  /* his tools, on his joints: a belt round the hips with a hammer and a roll of tape, a holster on the right thigh */
  const toolsOn=(()=>{let on=false;const M=(c,r=.5,m=0)=>std(c,r,m);return ()=>{
    if(on||!remy.rig.real)return;on=true;const R=remy.rig.restJ,L=M(0x5a3a1e,.7),S=M(0xb9bec6,.3,.9),O=M(0xe8761a,.5),B=M(0x15161a,.7),Y=M(0xd9b51f,.5);
    const at=(j,x,y,z,g)=>{const p=R[j];g.position.set(x-p[0],y-p[1],z-p[2]);remy.rig.J[j].add(g);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;},bar=(r,h,m,p,rx=0,rz=0)=>{const o=mesh(new THREE.CylinderGeometry(r,r,h,10),m,p);o.rotation.x=rx;o.rotation.z=rz;return o;},box=(w,h,d,m,p)=>mesh(new THREE.BoxGeometry(w,h,d),m,p);
    /* round what he has there, measured on him */
    const P=remy.rig.body.geometry.attributes.base.array,N=48,r=new Float32Array(N),y0=.925;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]-y0)<.022&&Math.abs(P[i])<.20){const q=Math.hypot(P[i],P[i+2]+.005),k=Math.floor((Math.atan2(P[i],P[i+2]+.005)/Math.PI*.5+.5)*N)%N;if(q<.24)r[k]=Math.max(r[k],q);}
    for(let q=0;q<3;q++){const o=r.slice();for(let k=0;k<N;k++)r[k]=Math.max(o[k],(o[(k+1)%N]+o[(k+N-1)%N])/2);}
    const pos=[],ix=[];for(let j=0;j<4;j++)for(let k=0;k<=N;k++){const a=((k+.5)/N*2-1)*Math.PI,d=r[k%N]+[.001,.006,.006,.001][j];pos.push(Math.sin(a)*d,[-.024,-.022,.022,.024][j],Math.cos(a)*d-.005);if(j<3&&k<N){const u=j*(N+1)+k;ix.push(u,u+1,u+N+1,u+1,u+N+2,u+N+1);}}
    const bg=new THREE.BufferGeometry();bg.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));bg.setIndex(ix);bg.computeVertexNormals();const belt=new THREE.Mesh(bg,L);L.side=THREE.DoubleSide;at("pelvis",0,y0,0,belt);
    const rx=a=>r[Math.floor((a/Math.PI*.5+.5)*N)%N]+.008,on2=(a,y,g)=>{const d=rx(a);at("pelvis",Math.sin(a)*d,y,Math.cos(a)*d-.005,g);g.rotation.y=a;return g;};
    on2(0,y0,new THREE.Group().add(box(.050,.040,.006,S,[0,0,0])));
    on2(.75,.885,new THREE.Group().add(box(.075,.085,.030,L,[0,0,.016]),bar(.006,.12,Y,[-.02,.06,.018]),bar(.006,.12,O,[.004,.066,.016]),box(.014,.05,.012,B,[.024,.055,.018])));
    on2(-.8,.885,new THREE.Group().add(bar(.030,.022,B,[0,-.006,.016],Math.PI/2),bar(.013,.024,Y,[0,-.006,.016],Math.PI/2),box(.022,.05,.008,L,[0,.030,.006])));
    on2(-1.65,.80,new THREE.Group().add(bar(.011,.20,O,[0,0,.020]),bar(.012,.085,S,[0,.108,.020],0,Math.PI/2),box(.05,.03,.034,L,[0,.076,.016])));
    /* the pocket down the thigh: a screwdriver, pliers, a pencil */
    const h=new THREE.Group().add(box(.022,.135,.085,M(0x26282e,.85),[0,0,0]),box(.004,.03,.088,O,[.012,.055,0]),bar(.009,.06,O,[.004,.098,-.022]),bar(.003,.05,S,[.004,.060,-.022]),bar(.005,.075,B,[.002,.095,.008],0,.10),bar(.005,.075,B,[.006,.095,.020],.12,-.06),bar(.0035,.09,Y,[.002,.095,.034]));
    let b=0;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]-.70)<.03&&P[i]>.05&&P[i]<.26&&Math.abs(P[i+2])<.05)b=Math.max(b,P[i]);at("hipR",b+.008,.70,.004,h);};})();
  santa.speed=.86;santa.walk="aged";
  STANCE_OF.charles=STANCE_OF.nicolas=STANCE_OF.floriane=STANCE_OF.remy=STANCE_OF.lea=STANCE_OF.worker=STANCE_OF.drinker=STANCE_OF.santa=[0,2];
  const SEAT={santa:{pos:[13.05,-.47],yaw:Math.PI/2,table:-1},lea:SIT_SEATS[1],charles:SIT_SEATS[0],floriane:{pos:[3.10,2.95],yaw:Math.PI-.04,table:0},nicolas:{pos:[2.36,2.52],yaw:Math.atan2(.71,-.60),table:0}};

  /* what makes him Santa: hat, beard, belt, white trims, sack */
  function furBall(r,n){const g=new THREE.SphereGeometry(r,26,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.09*Math.sin(x*190+y*70)*Math.sin(y*170-z*90)*Math.sin(z*210+x*50);p.setXYZ(i,x*k,y*k,z*k);}g.computeVertexNormals();return g;}
  function santaHat(){
    const g=new THREE.Group(),P=[[0,0,0,.112],[0,.07,-.012,.094],[0,.135,-.035,.066],[.02,.175,-.075,.043],[.055,.165,-.115,.027],[.085,.12,-.135,.014]],n=20,pos=[],idx=[];
    const C=new THREE.CatmullRomCurve3(P.map(p=>V3(p[0],p[1],p[2]))),H=24;
    for(let i=0;i<=H;i++){const k=i/H,c=C.getPoint(k),t=C.getTangent(k),f=Math.min(P.length-1.001,k*(P.length-1)),j=Math.floor(f),r=mix(P[j][3],P[j+1][3],f-j)*(1+.03*Math.sin(k*21));
      const u=V3(1,0,0).addScaledVector(t,-t.x).normalize(),v=t.clone().cross(u);
      for(let s=0;s<=n;s++){const a=s/n*6.2832;pos.push(c.x+(u.x*Math.cos(a)+v.x*Math.sin(a))*r,c.y+(u.y*Math.cos(a)+v.y*Math.sin(a))*r,c.z+(u.z*Math.cos(a)+v.z*Math.sin(a))*r*1.12);}}
    for(let i=0;i<H;i++)for(let s=0;s<n;s++){const a=i*(n+1)+s,b=a+n+1;idx.push(a,b,a+1,b,b+1,a+1);}
    const q=new THREE.BufferGeometry();q.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));q.setIndex(idx);q.computeVertexNormals();
    const red=M.red.clone();red.side=THREE.DoubleSide;g.add(mesh(q,red));
    const rim=mesh(new THREE.TorusGeometry(.110,.025,10,36),M.white);rim.rotation.x=Math.PI/2;rim.scale.y=1.12;g.add(rim,mesh(furBall(.03),M.white,[.088,.105,-.137]));
    return g;
  }
  function beard(){                                 /* one soft mass from ear to ear, and a moustache over it */
    const g=new THREE.SphereGeometry(1,44,34),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const low=Math.max(0,-y);
      const ax=Math.abs(x),w=.093*(1-.44*low*low),d=.098*(1-.34*low*low),n=1+.035*Math.sin(x*22+Math.sin(y*9)*1.4)+.025*Math.sin(y*26+x*13);
      p.setXYZ(i,x*w*n,(y>0?y*(.022+.095*ax*ax):y*.150)*n,z*d*n);
    }
    g.computeVertexNormals();const b=new THREE.Group();b.add(mesh(g,M.white));
    for(const s of[-1,1]){const m=mesh(new THREE.SphereGeometry(1,20,14),M.white,[s*.026,.030,.092]);m.scale.set(.034,.0125,.017);m.rotation.z=-s*.36;b.add(m);}
    return b;
  }
  function dressSanta(){
    const J=santa.rig.J,R=santa.rig.restJ||{},hat=santaHat(),bd=beard();
    hat.position.set(0,.030,-.006);hat.rotation.x=-.16;J.head.add(hat);bd.position.set(0,-.122,.040);J.head.add(bd);
    /* belt and fur are cut on his own body: how far it goes out, all round, at a height */
    const geo=santa.rig.body.geometry,P=geo.attributes.position,I=geo.attributes.skinIndex,W=geo.attributes.skinWeight,BN=REAL.hdr.bones,trunk=/^(pelvis|spine|chest|hip[LR])$/,Jr=santa.rig.restJ;
    const main=i=>{let k=0,b=W.getX(i);[W.getY(i),W.getZ(i),W.getW(i)].forEach((v,j)=>{if(v>b){b=v;k=j+1;}});return BN[[I.getX(i),I.getY(i),I.getZ(i),I.getW(i)][k]]||"";};
    const ring=(y,n)=>{const r=new Array(n).fill(0);for(let i=0;i<P.count;i++){if(Math.abs(P.getY(i)-y)>.022||!trunk.test(main(i)))continue;const x=P.getX(i),z=P.getZ(i),a=Math.round((Math.atan2(z,x)/6.2832+1)*n)%n;r[a]=Math.max(r[a],Math.hypot(x,z));}
      for(let q=0;q<3;q++)for(let a=0;a<n;a++)r[a]=Math.max(r[a],(r[(a+1)%n]+r[(a+n-1)%n])/2);return r;};
    const wrap=(J0,y,h,t,m,out)=>{       /* a closed band of height h standing t proud of him, hung on a joint */
      const n=40,r=ring(y,n),pos=[],idx=[],o=Jr[J0],Q=[[0,-h/2],[t,-h/2+t*.6],[t,h/2-t*.6],[0,h/2]];
      for(let a=0;a<=n;a++)for(const q of Q){const R=r[a%n]+out+q[0],b=a/n*6.2832;pos.push(Math.cos(b)*R-o[0],y+q[1]-o[1],Math.sin(b)*R-o[2]);}
      for(let a=0;a<n;a++)for(let k=0;k<3;k++){const i=a*4+k,j=i+4;idx.push(i,i+1,j,i+1,j+1,j);}
      const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
      const b=mesh(g,m);J[J0].add(b);return r;};
    const black=M.black.clone(),fur=M.white.clone();black.side=fur.side=THREE.DoubleSide;
    const rb=wrap("spine",.985,.058,.012,black,.013);
    const bk=mesh(new THREE.TorusGeometry(.036,.008,6,4),M.gold,[-Jr.spine[0],.985-Jr.spine[1],rb[10]+.026-Jr.spine[2]]);bk.rotation.z=Math.PI/4;J.spine.add(bk);
    /* the fur down the front, in two lengths: the back bends between them */
    for(const q of[["spine",1.012,1.16],["chest",1.16,1.44]]){
      const o=Jr[q[0]],pos=[],idx=[],n=10,X=[[-.031,-.006],[-.024,.016],[0,.021],[.024,.016],[.031,-.006]];
      for(let i=0;i<=n;i++){const y=mix(q[1],q[2],i/n),z=ring(y,40)[10];for(const c of X)pos.push(c[0]*(1+.05*Math.sin(i*2.3))-o[0],y-o[1],z+c[1]+.002-o[2]);}
      for(let i=0;i<n;i++)for(let k=0;k<4;k++){const a=i*5+k,b=a+5;idx.push(a,a+1,b,a+1,b+1,b);}
      const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();J[q[0]].add(mesh(g,fur));}
    const co=mesh(new THREE.TorusGeometry(.082,.024,10,34),fur,[0,-.035,.004]);co.rotation.x=Math.PI/2+.34;co.scale.y=1.12;J.neck.add(co);
    for(const S of["L","R"]){const c=mesh(new THREE.TorusGeometry(.040,.017,8,22),fur,[0,.012,0]);c.rotation.x=Math.PI/2;J["wrist"+S].add(c);}
    const sg=new THREE.SphereGeometry(.24,28,22),p=sg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.24,a=Math.atan2(p.getZ(i),p.getX(i)),k=(y>.2?1-.62*Math.pow((y-.2)/.8,1.3):1+.06*Math.sin(a*5+y*3))*(1+.02*Math.sin(a*11));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k*.8);p.setY(i,p.getY(i)*(y>.2?1.35:1));}sg.computeVertexNormals();
    const sack=mesh(sg,std(0x6b4a2c,.95),[-.06,-.04,-.33]);sack.rotation.set(-.12,0,-.32);J.chest.add(sack);santa.sack=sack;
    
  }

  /* party hats: they come out one by one as the evening goes on */
  const hats=[],HAT_C=[[0xc22436,0xf2d58a],[0x1f6f8f,0xf4efe4],[0x3f7a3a,0xf2d58a],[0x7a3a8a,0xf4efe4],[0xd98a1e,0x8d1a28],[0x24408a,0xf2d58a]];
  function partyHat(i){
    const q=HAT_C[i%HAT_C.length],hx=c=>"#"+c.toString(16).padStart(6,"0"),t=canvasTex(256,128,(x,w,h)=>{x.fillStyle=hx(q[0]);x.fillRect(0,0,w,h);x.fillStyle=hx(q[1]);if(i%2)for(let k=0;k<8;k++){x.save();x.translate(k*32,0);x.transform(1,0,.25,1,0,0);x.fillRect(0,0,13,h);x.restore();}else for(let k=0;k<30;k++){x.beginPath();x.arc((k*53)%w,(k*37)%h,8,0,7);x.fill();}});
    const g=new THREE.Group();g.add(mesh(new THREE.ConeGeometry(.066,.165,24,1,true),new THREE.MeshStandardMaterial({map:t,roughness:.55,side:THREE.DoubleSide}),[0,.0825,0]),mesh(furBall(.02,2),std(q[1],.9),[0,.165,0]));
    return g;
  }
  function giveHat(rig){if(!rig||!rig.real||rig.hatNye)return false;const g=partyHat(hats.length);g.position.set(rnd(-.015,.015),.040,-.012);g.rotation.set(-.12,0,rnd(-.14,.14));g.scale.setScalar(1.12);rig.J.head.add(g);rig.hatNye=g;hats.push(g);return true;}
  const hatsDue=()=>{const l=left();return l<-6*3600?0:Math.round(12*smooth01(3.6*3600,1500,l));};      /* from twenty past eight to half past eleven */
  function moreHats(){for(const r of [lea.rig,standC.rig,simonRig,barista.rig,standB.rig,charles.rig,worker.rig,nicolas.rig,reader.rig,standA.rig,drinker.rig]){if(hats.length>=hatsDue())return;giveHat(r);}}
  const reader=agents.find(a=>a.kind==="reader");

  /* ---- what the hands do ---- */
  const root=(w,f,n,p,o)=>Object.assign({at:"root",w,f,n,p},o||{});
  const H={
    fan:root([.095,.985,.315],[-.62,.62,.12],[.05,.30,-1],[.75,-1,-.2]),
    look:root([.05,1.10,.30],[-1,.16,.10],[.05,-.62,.78],[.8,-.9,.1]),          /* the watch, brought up */
    flute:root([.185,1.165,.305],[-.30,.12,.95],[-1,-.05,-.28],[.55,-1,-.35]),
    sack:root([.115,1.385,.150],[-.10,.55,-1],[-.25,-1,-.5],[.7,-1,.5]),
    drum:{arc:.03,fn:(a,S,h,ac)=>world(a,S,h,[.150,.842+.006*Math.max(0,Math.sin(ac*13)),.370],[-.55,-.05+.10*Math.sin(ac*13),.90],[-.1,-1,0],[.9,-.35,-.5])},
    reins:root([.150,1.060,.400],[-.15,-.05,1],[-.35,-1,.05],[.8,-1,-.3]),
    /* the beer: in front of him, at his lips, and up */
    beer:root([.195,1.150,.300],[-.30,.10,.95],[-1,-.05,-.28],[.55,-1,-.35]),
    gulp:{dur:.8,arc:.02,fn:(a,S,h,ac)=>world(a,S,h,[.115,1.475,.235],[-.72,.34,.45],[-.55,-.05,-.85],[.9,-.75,.1])},
    toast:{dur:.5,arc:0,fn:(a,S,h,ac)=>world(a,S,h,[.20,1.60+.02*Math.sin(ac*7),.32],[-.20,.45,.90],[-1,-.05,-.22],[.7,-1,-.2])},
    smoke:{arc:.02,fn:(a,S,h,ac)=>{
      const m=S==="R"?1:-1,u=easeInOut(a.drag||0),J=a.rig.J;
      _hq.setFromAxisAngle(Y_AXIS,a.yaw);
      const W0=_a.set(m*.235,1.075+.012*Math.sin(ac*.9),.235).applyQuaternion(_hq);W0.x+=a.pos.x;W0.z+=a.pos.z;W0.y+=a.groundY||0;
      h.F.set(m*mix(-.35,-.42,u),mix(.42,1,u),mix(.9,.10,u)).normalize();h.N.set(m*mix(-1,-.12,u),mix(.1,.05,u),mix(-.35,-1,u)).normalize();h.P.set(m*.8,-1,mix(-.3,.1,u));
      h.F.applyQuaternion(_hq);h.N.applyQuaternion(_hq);h.P.applyQuaternion(_hq);
      const L=J.head.localToWorld(_b.set(m*.006,1.5745-1.685,zLip(0)+.040));L.addScaledVector(h.F,-.158);
      h.W.lerpVectors(W0,L,u);}},
    /* the joint goes round: two right hands meet half-way (a.meet, a point of the pavement) */
    give:{dur:.75,arc:.02,fn:(a,S,h)=>{const m=S==="R"?1:-1,x=a.meet.x-a.pos.x,z=a.meet.z-a.pos.z,l=Math.hypot(x,z)||1,fx=x/l,fz=z/l;
      h.W.set(a.meet.x-fx*.165,a.meet.y-.02,a.meet.z-fz*.165);h.F.set(fx,.10,fz).normalize();h.N.set(fz*m*.7,-.55,-fx*m*.7).normalize();h.P.set(-fz*m*.7-fx*.3,-1,fx*m*.7-fz*.3);}},
    belly:root([.045,1.055,.185],[-1,.10,-.30],[-.25,.05,-1],[.8,-.8,.1]),
    /* rolling: the grinder between two palms, a pinch over the paper, the paper between six fingers, and up to the lips */
    put:root([.085,.905,.345],[-.35,-.38,.88],[-.2,-1,-.2],[.9,-.5,-.4]),
    aside:root([.205,.842,.330],[-.25,-.05,1],[-.1,-1,0],[.9,-.35,-.5]),
    grindL:root([.078,.902,.335],[-.75,.04,.62],[0,1,0],[.8,-1,-.3]),
    grindR:{dur:.7,arc:.03,fn:(a,S,h,ac)=>{const k=.42*Math.sin(ac*5.2);world(a,S,h,[.078+.012*k,.972,.335-.02*k],[-.75+.45*k,-.05,.62+.5*k],[0,-1,0],[.9,-.5,-.3]);}},
    pinch:{dur:.7,arc:.03,fn:(a,S,h,ac)=>world(a,S,h,[.105+.026*Math.sin(ac*2.3),.948+.005*Math.sin(ac*9),.345],[-.62,-.50,.60],[-.35,-1,-.15],[.9,-.6,-.3])},
    roll:{dur:.7,arc:.02,fn:(a,S,h,ac)=>{const m=S==="R"?1:-1,u=easeInOut(a.lick||0),q=(1-u)*Math.sin(ac*6.4+(m>0?0:.9));
      world(a,S,h,[.152+m*u*.026*Math.sin((a.lickT||0)*2.2),mix(.955+.006*q,1.205,u),mix(.325+.006*Math.cos(ac*6.4),.245,u)],[-.92,.16,mix(.30,.26,u)],[-.25,.12,-1],[.9,-.9,-.2]);}},
    /* from her own fan to the middle of the table and down */
    lay:{dur:.55,arc:.02,fn:(a,S,h)=>{
      const m=S==="R"?1:-1,u=easeInOut(a.pl||0),fan=_a.set(-m*.03,1.05,.40),to=_b.set(m*.02,.905,.50);
      fan.lerp(to,u);fan.y+=.05*Math.sin(Math.PI*u);world(a,S,h,[fan.x*m,fan.y,fan.z-.08],[-.25,mix(.05,-.45,u),1],[-.75,mix(-.55,-1,u),0],[.9,-.6,-.4]);}},
    /* the overhand shuffle: one packet in the left, the right one drops the rest on it */
    packL:root([.055,.955,.325],[-.75,.18,.62],[-.10,1,.05],[.8,-.9,-.3]),
    packR:{dur:.6,arc:.02,fn:(a,S,h,ac)=>{const k=Math.max(0,Math.sin(ac*7.2));world(a,S,h,[.045,1.035+.045*k,.300],[-.72,-.28,.62],[-.15,-1,-.10],[.9,-.6,-.3]);}}
  };
  /* NICOLAS'S MEGAPHONE: at his lips, low at his side, behind his back; and the hands of whoever hears it: one cupped to an
     ear, then both over them. The hand goes where the grip is once the mouthpiece is on his lips. */
  Object.assign(H,{
    horn:{dur:.75,arc:.05,fn:(a,S,h,ac)=>{const m=S==="R"?1:-1;_hq.setFromAxisAngle(Y_AXIS,a.yaw);const L=a.rig.J.head.localToWorld(_b.set(0,1.5745-1.685,zLip(0)+.012));
      h.F.set(-.30*m,.12,.95).normalize().applyQuaternion(_hq);h.N.set(-m,-.05,-.28).normalize().applyQuaternion(_hq);h.P.set(.75*m,-1,-.25).applyQuaternion(_hq);
      h.W.copy(L).add(_a.set(0,-.070+.004*Math.sin(ac*11),.150).applyQuaternion(_hq)).addScaledVector(h.F,-.092).addScaledVector(h.N,-.030);}},
    hornLow:root([.215,1.00,.215],[-.15,-.30,.95],[-1,-.05,-.20],[.6,-1,-.5]),
    back:root([.125,1.02,-.150],[-.90,-.10,-.15],[-.10,.10,-1],[.9,-.2,-.9]),
    ear:{dur:.6,arc:.03,fn:(a,S,h)=>atEar(a,S,h,[-.10,.97,.16],[-.70,.05,.70],[1,-.7,-.1],.030)},
    cover:{dur:.28,arc:.02,fn:(a,S,h,ac)=>atEar(a,S,h,[-.16,.97,.05+.03*Math.sin(ac*23)],[-1,.02,.05],[1,-.45,.1],.012)}});
  function atEar(a,S,h,f,n,p,out){world(a,S,h,[0,0,0],f,n,p);a.rig.J.head.localToWorld(h.W.set((S==="R"?1:-1)*(.082+out),-.045,.006));h.W.addScaledVector(h.F,-.105);}      /* the palm on his ear, wherever his head is */
  const _a=V3(0,0,0),_b=V3(0,0,0);
  function world(a,S,h,w,f,n,p){const m=S==="R"?1:-1;_hq.setFromAxisAngle(Y_AXIS,a.yaw);
    h.W.set(w[0]*m,w[1],w[2]).applyQuaternion(_hq);h.W.x+=a.pos.x;h.W.z+=a.pos.z;h.F.set(f[0]*m,f[1],f[2]).normalize().applyQuaternion(_hq);h.N.set(n[0]*m,n[1],n[2]).normalize().applyQuaternion(_hq);h.P.set(p[0]*m,p[1],p[2]).applyQuaternion(_hq);}
  [["fan","pinch"],["look","fist"],["flute","carry"],["toast","carry"],["sack","fist"],["smoke","talk"],["lay","pinch"],["packL","open"],["packR","pinch"],["drum","flat"],["give","pinch"],["belly","drape"],["put","pinch"],["grindL","open"],["grindR","chin"],["pinch","pinch"],["roll","pinch"]].forEach(q=>GRIP_OF.set(H[q[0]],FINGERS[q[1]]));
  /* a fist shaken at somebody, two hands on a fuse box, a parcel carried off, hands that are sorry */
  Object.assign(H,{
    shake:{dur:.5,arc:.02,fn:(a,S,h,ac)=>world(a,S,h,[.27,1.44+.055*Math.sin(ac*10+a.seed),.30],[-.10,.92,.35+.2*Math.sin(ac*10+a.seed)],[-1,.05,-.2],[.8,-.8,-.3])},
    fix:{dur:.6,arc:.02,fn:(a,S,h,ac)=>world(a,S,h,[.10+.05*Math.sin(ac*1.7),1.43+.06*Math.sin(ac*2.3),.42],[-.25,.25,.95],[-.3,-1,.1],[.9,-.7,-.2])},
    fixL:root([.17,1.46,.40],[-.2,.3,.95],[-.9,-.1,-.2],[.9,-.7,-.2]),
    parcel:root([.150,1.045,.330],[-.45,.05,.88],[-.55,.75,.1],[.9,-.6,-.3]),
    sorry:{dur:.6,arc:.02,fn:(a,S,h,ac)=>world(a,S,h,[.24,1.12+.02*Math.sin(ac*3),.32],[.35,.45,.8],[-.2,1,-.3],[.9,-.8,-.3])}});
  /* two fists that dance; two hands that warm each other; one finger that has had enough of waiting; a phone held up */
  Object.assign(H,{
    cheer:{dur:.5,arc:.03,fn:(a,S,h,ac)=>{const q=Math.sin(ac*10.5+(S==="R"?0:Math.PI));world(a,S,h,[.27,1.50+.085*q,.26],[-.10,.98,.15],[-1,.05,-.25],[.85,-.7,-.2]);}},
    rub:{dur:.7,arc:.02,fn:(a,S,h,ac)=>{const q=Math.sin(ac*8.5)*(S==="R"?1:-1);world(a,S,h,[.050,1.165+(a.groundY||0)+.018*q,.255+.022*q],[-.30,.55,.80],[-1,.02,.12],[.9,-.8,-.2]);}},
    tap:{dur:.6,arc:.02,fn:(a,S,h,ac)=>{const q=Math.max(0,Math.sin(ac*5.2))*(Math.sin(ac*.9)>-.2?1:0);world(a,S,h,[.150,.845+.012*q,.365],[-.55,.02+.16*q,.90],[-.1,-1,0],[.9,-.35,-.5]);}},
    phone:{dur:.9,arc:.03,fn:(a,S,h,ac)=>world(a,S,h,[.10,1.27+.006*Math.sin(ac*1.3),.33],[-.22,.72,.55],[-.10,.30,-1],[.8,-1,-.2])}});
  Object.assign(H,{countR:{dur:.4,arc:.02,fn:(a,S,h)=>{const q=a.beat||0;world(a,S,h,[.20,1.36+.34*q+(a.dip||0),.34],[-.22,.35+.3*q,.92],[-1,-.05,-.24],[.6,-1,-.3]);}},
    countL:{dur:.4,arc:.03,fn:(a,S,h)=>{const q=a.beat||0;world(a,S,h,[.29,1.34+.46*q+(a.dip||0),.24],[-.10,.98,.15],[-1,.05,-.25],[.85,-.7,-.2]);}}});
  [["countR","carry"],["countL","fist"],["cheer","fist"],["rub","flat"],["tap","point"],["phone","carry"],["shake","fist"],["fix","pinch"],["fixL","flat"],["parcel","open"],["sorry","open"],["horn","carry"],["hornLow","carry"],["back","rest"],["ear","open"],["cover","flat"]].forEach(q=>GRIP_OF.set(H[q[0]],FINGERS[q[1]]));
  const wants0=handWants;
  handWants=function(a){
    wants0(a);if(!a.nh||a.dn)return;
    const h=a.hands;h.L.want=a.nh.L;h.R.want=a.waveT>0?HOLD_WAVE:a.nh.R;
  };

  /* things held: they live in the scene and are put in the hand once the hand is there */
  const HELD=[];
  const hold=(a,S,o,place)=>{const h={a,S,o,place};HELD.push(h);EXTRA.add(o);return h;};
  const drop=h=>{const i=HELD.indexOf(h);if(i>=0)HELD.splice(i,1);};
  const palm=(a,S,out,down,side,along)=>{const w=a.rig.J["wrist"+S];w.updateWorldMatrix(true,false);return w.localToWorld(out.set((S==="R"?-1:1)*side,-down,along||0));};
  function heldTick(){for(const h of HELD){h.o.visible=h.a.rig.root.visible&&(!h.when||h.when());if(h.o.visible)h.place(h);}}
  const fans={};
  const TRIO=[lea,charles,floriane,nicolas];      /* who plays, in the order of the table: three until Nicolas came */
  for(const a of TRIO){
    const g=new THREE.Group(),C=[];for(let i=0;i<5;i++){const p=new THREE.Group(),c=card(i*3+TRIO.indexOf(a));c.position.y=.058;p.add(c);p.rotation.z=(i-2)*-.21;p.position.z=(i-2)*.0011;g.add(p);C.push(p);}
    fans[a.id]={g,C,n:5};
    const h=hold(a,"L",g,()=>{palm(a,"L",g.position,.092,.016);g.position.y+=.012;_e.set(-.30,a.yaw,0,"YXZ");g.quaternion.setFromEuler(_e);});
    h.when=()=>{const f=fans[a.id],on=f.n>0&&a.hands&&a.hands.L.spec===H.fan&&a.hands.L.k>.6&&a.hands.L.t>.35;f.open=on?Math.min(1,(f.open||0)+.022):0;if(on)spread(f);return on;};      /* they open like a fan */
  }
  const count=(a,n)=>{const f=fans[a.id];f.n=n;f.C.forEach((p,i)=>{p.visible=i<n;});spread(f);},spread=f=>{const e=.10+.90*easeInOut(f.open===undefined?1:f.open);f.C.forEach((p,i)=>{p.rotation.z=(i-(f.n-1)/2)*-.21*e;});};
  {                                                /* the two packets of the shuffle */
    const m=[edgeMat,edgeMat,edgeMat,edgeMat,backMat,backMat],l=new THREE.Mesh(deckGeo(.009),m),r=new THREE.Mesh(deckGeo(.007),m);
    const on=()=>lea.nh.R===H.packR&&lea.hands&&lea.hands.R.t>.8;
    hold(lea,"L",l,()=>{palm(lea,"L",l.position,.085,.026);l.rotation.set(-Math.PI/2,0,lea.yaw+1.2);}).when=on;
    hold(lea,"R",r,()=>{palm(lea,"R",r.position,.120,.030);r.rotation.set(-Math.PI/2,0,lea.yaw+1.2);}).when=on;
  }
  /* the joint: a cone of paper on its filter, the ember; and the smoke of it. It belongs to
     whoever has it (joint.a), and slides from one hand to the next when it goes round */
  const cig=new THREE.Group(),ember=new THREE.Mesh(new THREE.SphereGeometry(.0052,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(3,.7,.12)}));let lit=false;
  {const a=mesh(new THREE.CylinderGeometry(.0038,.0060,.070,12),M.white,[.043,0,0],false),b=mesh(new THREE.CylinderGeometry(.0038,.0038,.020,10),std(0xc9a36a,.8),[-.002,0,0],false);a.rotation.z=b.rotation.z=Math.PI/2;ember.position.set(.079,0,0);cig.add(a,b,ember);}
  /* held across the fingers: its filter on the palm's side, which is where the mouth will be */
  const inFingers=(a,p,q)=>{palm(a,"R",p,.158,.012);a.rig.J.wristR.matrixWorld.decompose(_p,q,_s);},_jp=V3(0,0,0),_jq=new THREE.Quaternion();
  const joint=hold(charles,"R",cig,h=>{inFingers(h.a,cig.position,cig.quaternion);if(h.from&&h.k<1){inFingers(h.from,_jp,_jq);cig.position.lerp(_jp,1-h.k);cig.quaternion.slerp(_jq,1-h.k);}});joint.k=1;joint.from=null;
  joint.when=()=>{const a=joint.a,h=a.hands&&a.hands.R;return !!h&&(a.nh.R===H.give||a.nh.R===H.smoke&&(h.t>.6||joint.k<1||a.had));};
  const puffs=[],puffTex=canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,"rgba(255,255,255,.55)");g.addColorStop(.5,"rgba(255,255,255,.2)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);});
  for(let i=0;i<44;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:0xb9c0cc,transparent:true,depthWrite:false,opacity:0}));s.visible=false;EXTRA.add(s);puffs.push({s,t:9,d:1,v:V3(0,0,0),r:.05,o:.3});}
  function puff(p,v,r,d,o){const q=puffs.find(q=>q.t>=q.d)||puffs[0];q.s.position.copy(p);q.v.copy(v);q.r=r;q.d=d;q.o=o;q.t=0;q.s.visible=true;}
  let wispT=0;
  function smokeTick(dt){
    for(const q of puffs){if(q.t>=q.d)continue;q.t+=dt;const k=q.t/q.d;if(k>=1){q.s.visible=false;continue;}q.v.multiplyScalar(Math.exp(-dt*1.4));q.s.position.addScaledVector(q.v,dt);q.s.position.y+=dt*.10;q.s.scale.setScalar(q.r*(1+3.4*k));q.s.material.opacity=q.o*Math.sin(Math.PI*Math.min(1,k*1.0+.12))*(1-k*.4);}
    joint.k=Math.min(1,joint.k+dt/.3);ember.visible=lit;if(!cig.visible||!lit)return;
    if((wispT-=dt)<0){wispT=.34;ember.getWorldPosition(_p);puff(_p,_b.set(rnd(-.03,.03),.22,rnd(-.03,.03)),.022,2.2,.20);}
    ember.material.color.setRGB(3,.7,.12).multiplyScalar(joint.a.drag>.9?1.8:.8);
  }

  /* THE MEGAPHONE (Simon, 2026-12-31). Its own origin is the middle of the grip; the horn runs along z, seven centimetres
     and a half above. When it is up, its axis goes through his lips whatever his head does. The noise can be seen:
     rings that leave the bell. With the music on, it is heard too. */
  const horn=new THREE.Group(),HORN={up:0,upTo:0,loud:0,a:nicolas,h:null,d:V3(0,0,1),t:0,n:0},hornRings=[];
  {const W=std(0xf1eee6,.38),R=std(0xc4202c,.38),K=std(0x1a1b1e,.55),L=(P,m)=>{const g=new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(p[0],p[1])),40);g.rotateX(Math.PI/2);const o=mesh(g,m,[0,.075,-.135]);m.side=THREE.DoubleSide;return o;};
    horn.add(L([[0,.004],[.024,0],[.031,.006],[.033,.022],[.028,.034]],K),L([[.028,.030],[.036,.046],[.040,.060],[.041,.150],[.045,.176]],W),L([[.045,.174],[.058,.230],[.080,.282],[.098,.316],[.107,.326],[.108,.331],[.104,.332],[.094,.318],[.076,.284],[.052,.230],[.030,.200],[0,.196]],R),
      mesh(new THREE.BoxGeometry(.026,.112,.034),K,[0,-.002,0]),mesh(new THREE.BoxGeometry(.012,.030,.014),R,[0,.024,.022]));horn.visible=false;
    for(let i=0;i<7;i++){const o=new THREE.Mesh(new THREE.TorusGeometry(1,.024,8,56),new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1.25,.8),transparent:true,opacity:0,depthWrite:false,fog:false}));o.visible=false;EXTRA.add(o);hornRings.push({o,t:9,d:V3(0,0,1),p:V3(0,0,0)});}}
  const _hx=V3(0,0,0),_hy=V3(0,0,0),_hd2=V3(0,0,0),_hl=V3(0,0,0),_hm=new THREE.Matrix4();
  function hornPlace(){
    const a=HORN.a,k=easeInOut(HORN.up),g=horn.position;palm(a,"R",g,.092,.030);
    a.rig.J.head.localToWorld(_hl.set(0,1.5745-1.685,zLip(0)+.012));_hd2.copy(g);_hd2.y+=.075;_hd2.sub(_hl).normalize();      /* up: through the lips */
    _hx.set(Math.sin(a.yaw)*.75,HORN.high?.55:-.55,Math.cos(a.yaw)*.75).normalize();HORN.d.lerpVectors(_hx,_hd2,k).normalize();
    _hx.set(0,1,0).cross(HORN.d).normalize();_hy.copy(HORN.d).cross(_hx);_hm.makeBasis(_hx,_hy,HORN.d);horn.quaternion.setFromRotationMatrix(_hm);}
  const hornOut=()=>{if(!HORN.h)HORN.h=hold(HORN.a,"R",horn,hornPlace);horn.visible=true;},
    hornAway=()=>{if(HORN.h){drop(HORN.h);HORN.h=null;}horn.visible=false;HORN.up=HORN.upTo=HORN.loud=0;HORN.high=false;for(const q of hornRings){q.t=9;q.o.visible=false;}};
  function hornTick(dt){
    HORN.up=damp(HORN.up,HORN.upTo,.16,dt);
    if(HORN.h&&HORN.loud>0&&horn.visible&&(HORN.t-=dt)<0){HORN.t=.17;const q=hornRings[HORN.n++%hornRings.length];q.t=0;q.d.copy(HORN.d);q.p.copy(horn.position).addScaledVector(HORN.d,.20);q.p.y+=.075;q.o.quaternion.copy(horn.quaternion);q.o.visible=true;}
    for(const q of hornRings){if(q.t>=1)continue;q.t+=dt/.62;if(q.t>=1){q.o.visible=false;continue;}q.o.position.copy(q.p).addScaledVector(q.d,q.t*1.15);q.o.scale.setScalar(.09+.34*q.t);q.o.material.opacity=.62*(1-q.t)*Math.min(1,q.t*8);}}
  /* what comes out of it: the whistle of a microphone too close, then words nobody could write down */
  function blare(s){
    if(muted||!music||!lipCtx||lipCtx.state!=="running")return;
    try{const c=lipCtx,t=c.currentTime,g=c.createGain(),o=c.createOscillator(),b=c.createBiquadFilter(),w=c.createWaveShaper(),e=c.createOscillator(),k=c.createGain(),v=new Float32Array(257);for(let i=0;i<257;i++)v[i]=Math.tanh((i-128)/128*6);
      w.curve=v;b.type="bandpass";b.Q.value=2.4;o.type="sawtooth";g.gain.setValueAtTime(.0001,t);
      e.frequency.setValueAtTime(2300,t);e.frequency.exponentialRampToValueAtTime(3050,t+.35);k.gain.setValueAtTime(.0001,t);k.gain.exponentialRampToValueAtTime(.045,t+.06);k.gain.exponentialRampToValueAtTime(.0001,t+.42);e.connect(k);k.connect(c.destination);e.start(t);e.stop(t+.45);
      for(let q=.38;q<s;){const n=rnd(.12,.24),u=t+q;o.frequency.setValueAtTime(rnd(135,200),u);b.frequency.setValueAtTime(rnd(800,1400),u);b.frequency.linearRampToValueAtTime(rnd(1100,2300),u+n);g.gain.setValueAtTime(.0001,u);g.gain.exponentialRampToValueAtTime(.16,u+.025);g.gain.setValueAtTime(.16,u+n*.7);g.gain.exponentialRampToValueAtTime(.0001,u+n);q+=n+(Math.random()<.2?.14:.02);}
      o.connect(w);w.connect(b);b.connect(g);g.connect(c.destination);o.start(t);o.stop(t+s+.3);}catch(_){}}

  /* ---------------- THEIR EVENING ----------------
     Each of them is a generator that yields once a tick and is told how much time went by. */
  const wait=function*(s){while(s>0)s-=yield;};
  const until=function*(f,max){let s=max||30;while(!f()&&s>0)s-=yield;};
  const floorAt=x=>courierGround(x);
  const show=(a,on)=>{a.rig.root.visible=a.blob.visible=on;};
  function sit(a){const s=SEAT[a.id];a.seat=s;sitterSeat(a,s);a.sitIn=1;a.sitUp=false;a.gait=null;a.groundY=0;a.walkK=0;}
  function stand(a,x,z,yaw){a.pos.set(x,0,z);a.yaw=yaw;a.groundY=a.rootY=floorAt(x);a.active=false;a.walkTarget=null;a.gait=null;a.feet=null;a.feetHeld=false;a.walkK=0;a.stK=0;a.seK=0;a.sitUp=false;a.sitIn=1;a.snap=2;}
  /* nobody gets up at the same pace: Charles, both hands on the table; Léa in one go */
  const RISE={charles:1.65,lea:.74};
  const getUp=function*(a){const s=a.riseT=RISE[a.id]||1.05;a.palms=s>1.3;a.nh.L=a.nh.R=a.palms?HOLDS.table:null;a.sitUp=true;yield* wait(s*.55);a.nh.L=a.nh.R=null;yield* wait(s*.45+.08);a.palms=false;a.sitUp=false;a.sitIn=1;a.rootY=0;a.groundY=0;};
  const sitDown=function*(a){
    const x=a.pos.x,z=a.pos.z,y=a.yaw;sit(a);a.sitIn=0;a.sitFrom=[x-a.pos.x,z-a.pos.z,turnOf(y,a.yaw)];yield* wait(1.4);};
  const go=function*(a,P){
    a.gazeLock=null;a.active=true;
    for(let i=0;i<P.length;i++){const p=P[i],cut=P[i+1]&&Math.abs(p[0]-7)>.8?.36:0;let s=0;      /* a corner is cut, not turned on the spot. Never at the door */
      while(!walkLeg(a,p)&&!(cut&&Math.hypot(p[0]-a.pos.x,p[1]-a.pos.z)<cut)){s+=yield;a.groundY=a.rootY=floorAt(a.pos.x);if(Math.abs(a.pos.x-7)<1.1)openDoor();if(s>22){a.pos.x=p[0];a.pos.z=p[1];break;}}}
    a.active=false;a.walkTarget=null;};
  /* a turn starts with the eyes, gathers speed and slows down before it is over */
  const face=function*(a,x,z){const y=Math.atan2(x-a.pos.x,z-a.pos.z);if(Math.abs(turnOf(y,a.yaw))<.04)return;
    const own=!a.gazeLock,l=Math.hypot(x-a.pos.x,z-a.pos.z)||1,k=Math.max(1,1.5/l);if(own)a.gazeLock=at(a.pos.x+(x-a.pos.x)*k,(a.groundY||0)+1.4,a.pos.z+(z-a.pos.z)*k);const g=a.gazeLock;yield* wait(.18);let w=0;
    for(let s=0;s<3.2&&Math.abs(turnOf(y,a.yaw))>.03;){const d=yield,e=turnOf(y,a.yaw),A=Math.abs(e);s+=d;w=Math.min(w+8*d,2.7,.12+Math.sqrt(9*A));a.yaw+=Math.sign(e)*Math.min(A,w*d);}
    if(own&&a.gazeLock===g)a.gazeLock=null;};
  const react=(a,m,s)=>{const f=castFace(a);if(f)f.react(a===lea&&m==="enthusiastic"?"leaSmile":m,s||2);};      /* she smiles with all her teeth */
  const headOf=a=>({obj:a.rig.J.head}),at=(x,y,z)=>({pos:[x,y,z]});

  /* THE GAME. A trick: one card each, then the winner draws them to their side */
  const won={lea:[],charles:[],floriane:[],nicolas:[]},laid=[];
  const seatDir=a=>{const s=SEAT[a.id];return [Math.sin(s.yaw),Math.cos(s.yaw),s.pos[0],s.pos[1]];};
  const play=function*(a){
    const f=fans[a.id],d=seatDir(a),k=Math.floor(Math.random()*8);if(!f.n)return;
    a.gazeLock=at(a.pos.x+d[0]*.38,.98,a.pos.z+d[1]*.38);yield* wait(rnd(.7,1.4));
    a.pl=0;a.nh.R=H.lay;yield* wait(.75);
    const c=card(k),h=hold(a,"R",c,()=>{palm(a,"R",c.position,.172,.014);const u=easeInOut(a.pl);_e.set(mix(-.3,-Math.PI/2,u),a.yaw,0,"YXZ");c.quaternion.setFromEuler(_e);c.rotateY(Math.PI*u);});
    count(a,f.n-1);
    while(a.pl<1){const s=yield;a.pl=Math.min(1,a.pl+s/.85);}
    drop(h);const r=rnd(-.35,.35);flat(c,a.pos.x+d[0]*.66+rnd(-.02,.02),TOP+.001+laid.length*.0008,a.pos.z+d[1]*.66+rnd(-.02,.02),a.yaw+r,true);laid.push(c);
    a.nh.R=HOLDS.table;};
  const collect=function*(w){
    const d=seatDir(w),x=w.pos.x+d[0]*.44-d[1]*.17,z=w.pos.z+d[1]*.44+d[0]*.17,L=laid.splice(0),from=L.map(c=>c.position.clone());
    for(let k=0;k<1;){k=Math.min(1,k+(yield)/.7);const e=easeInOut(k);L.forEach((c,i)=>{c.position.set(mix(from[i].x,x,e),TOP+.002+(won[w.id].length+i)*.0008,mix(from[i].z,z,e));});}
    L.forEach(c=>won[w.id].push(c));};
  function newDeal(){for(const a of TRIO)won[a.id].splice(0).forEach(c=>EXTRA.remove(c));laid.splice(0).forEach(c=>EXTRA.remove(c));for(const a of TRIO)count(a,a.sat?5:0);deck.visible=true;}
  const clearTable=()=>{for(const a of TRIO){won[a.id].splice(0).forEach(c=>EXTRA.remove(c));count(a,0);}laid.splice(0).forEach(c=>EXTRA.remove(c));deck.visible=true;};
  /* wantCharles: near midnight he comes back and finishes the game at last.
     rolling: he is at it, at the table. together: the three of them are out, or on their way */
  let smoking=false,playing=false,wantCharles=false,rolling=false,together=false,breaks=0,firstTricks=2;

  /* SIMON GETS UP (Simon, 2026-12-30: "ils vont parfois dehors fumer des joints et simon les rejoint").
     He is no agent of the room: a body on a chair, driven by mapSimon. For the time of an outing
     that body is lent to one (`sim`), which walks and stands like everybody else, with his own
     face (FACE.simon) on it; then it is given back, sitting exactly as it was. The change of
     hands is a jump of half a metre: it waits until the camera is not looking at his chair. */
  const sim={id:"simonOut",kind:"sitter",rig:null,buf:makePoseBuffer(),pos:V3(.62,0,-1.02),yaw:0,rootY:0,groundY:0,clock:7,rateMul:1,seed:31,shots:[],gaze:null,gazeLock:null,gazeT:1,eyeY:0,eyeP:0,headY:0,headP:0,chestY:0,
    blinkT:2,blinkPhase:0,blinkQueue:false,nodT:9,postureIdx:0,postureK:1,postureT:9,gestureT:9,selfT:99,group:null,speed:1,walkPhase:0,walkK:0,mode:0,modeT:0,modeDur:0,onModeEnter:true,blob:new THREE.Object3D(),scripted:true,active:false,nh:{L:null,R:null},st:"nye"};
  STANCE_OF.simonOut=[0,2];
  let simOut=false,simFo=null,simWas=null;
  sim.face={get active(){return FACE.simon.active;},listening:false,tick:()=>simFo,start:(s,o)=>FACE.simon.start(s,o),stop:()=>FACE.simon.stop(),react:(m,d)=>FACE.simon.react(m,d)};
  /* his face is kept from the frame before he stands: without it his eyes had no angle on the first
     one, a NaN that never left, and WebKit drew the whole of him in shreds (Chrome did not) */
  const map0=mapSimon;mapSimon=function(fo,dt){simFo=fo;if(!simOut){map0(fo,dt);return;}simonRig.J.head.getWorldPosition(simonHead.position);PARTY.SI.head.copy(simonHead.position);};
  const fing0=fingersLayer;fingersLayer=function(a,ac,dt){fing0(a,ac,dt);if(a===sim&&simonOwn)simonOwn.follow();};      /* his skeleton is his own: its small bones follow the big ones */
  function simUp(){
    if(simOut||!simonRig||!simonRig.real)return;
    const J=simonRig.J;simWas=[];for(const n in J)simWas.push([J[n],J[n].position.clone(),J[n].quaternion.clone()]);
    simOut=true;sim.rig=simonRig;sim.mouth=simonMouth;sim.face.listening=false;sim.hands=null;sim.pelT=sim.legT=false;simonRig.prev=null;simonBody.sip=null;if(simonBody.cup&&simonBody.cupRest){simonBody.cup.position.copy(simonBody.cupRest);simonBody.cup.rotation.set(0,0,0);}
    simon.visible=false;scene.add(simonRig.root);simonRig.root.visible=sim.blob.visible=true;agents.push(sim);stand(sim,.66,-1.06,1.2);sim.nh.L=sim.nh.R=null;sim.faceO=null;sim.eyeY=sim.eyeP=0;
  }
  function simHome(){
    if(!simOut)return;
    sim.lay=null;sim.ko=false;sim.dip=0;sim.lean=0;sim.skidTo=sim.skidK=0;sim.hands=null;
    simOut=false;const i=agents.indexOf(sim);if(i>=0)agents.splice(i,1);
    simon.add(simonRig.root);simonRig.root.position.set(0,seatPelvisY(simonRig)-.855+.10,0);simonRig.root.rotation.set(0,0,0);simon.visible=true;
    for(const q of simWas){q[0].position.copy(q[1]);q[0].quaternion.copy(q[2]);}
    if(simonRig.toe)simonRig.toe.L=simonRig.toe.R=0;delete simonRig.shell;simonRig.prev=null;simonBody.snap=3;sim.there=false;sim.group=null;sim.gazeLock=null;
  }
  const _see=V3(0,0,0),seen=(x,y,z)=>{_see.set(x,y,z).project(camera);return Math.abs(_see.x)<1.15&&Math.abs(_see.y)<1.15&&_see.z<1&&camera.position.x<7.2;};

  /* where they stand outside: two with their backs to the window, Simon with his to the street,
     and Santa's way to the door left free */
  const CIRCLE=[8.40,-.36],SPOT={charles:[8.03,-.74],lea:[8.02,.02],simonOut:[8.96,-.36]};
  const SMOKE=[7.72,-.42],DOORWAY=[[3.84,.98],[5.60,.92],[6.55,.72],[7.45,.62]],OUT=DOORWAY.concat([SMOKE]),BACK=[[7.45,.62],[6.55,.72],[5.60,.92],[3.84,.98],[3.84,1.42]];
  const WAY={charles:DOORWAY.concat([[7.75,.10],SPOT.charles]),lea:[[2.31,1.05]].concat(DOORWAY,[SPOT.lea]),simonOut:[[1.5,-1.35],[2.75,-1.2],[3.6,.35],[5.60,.92],[6.55,.72],[7.45,.62],[8.75,.30],SPOT.simonOut]},
    HOMEWARD={lea:[[7.45,.62],[6.55,.72],[5.60,.92],[3.84,.98],[2.31,1.05],[2.31,1.55]],charles:[[7.75,.10]].concat(BACK),simonOut:[[8.75,.30],[7.45,.62],[6.55,.72],[5.60,.92],[3.6,.35],[2.75,-1.2],[1.5,-1.35],[.72,-1.10]]};

  /* one drag: up to the lips, held, down, and out it comes */
  const draw=function*(a){
    const g=a.gazeLock;a.gazeLock=null;for(a.drag=a.drag||0;a.drag<1;)a.drag=Math.min(1,a.drag+(yield)/.8);
    react(a,"drag",2.6);a.heaveTo=1;yield* wait(1.3);while(a.drag>0)a.drag=Math.max(0,a.drag-(yield)/.9);yield* wait(.35);a.gazeLock=g;a.heaveTo=0;
    const m=a.rig.J.head.localToWorld(V3(0,-.11,.16)),d=V3(Math.sin(a.yaw),.22,Math.cos(a.yaw));
    for(let i=0;i<7;i++){puff(m.clone(),d.clone().multiplyScalar(rnd(.35,.65)).add(V3(rnd(-.05,.05),rnd(0,.1),rnd(-.05,.05))),.045,rnd(1.8,2.8),.34);yield* wait(.09);}};

  /* THE THREE OF THEM. The joint goes round, one talks, and now and then nobody can stop laughing */
  const trioG={center:CIRCLE,rot:0,members:[charles,lea,sim],speaker:null,turnT:0,turnDur:9,laughT:99,laughing:0};
  const here=()=>[charles,lea,sim].filter(a=>a.there),REST={charles:()=>[HOLDS.pocket,HOLDS.pocket],lea:()=>[HOLDS.foldUnder,null],simonOut:()=>[HOLDS.foldUnder,HOLDS.foldOver]};
  const atEase=a=>{const r=REST[a.id]();a.nh.L=r[0];if(joint.a!==a||!lit)a.nh.R=r[1];};
  const listen=o=>{for(const a of here())a.gazeLock=headOf(a===o?pick(here().filter(b=>b!==a)):o);};
  const chat=function*(o,s){if(here().length>1){trioG.speaker=o;listen(o);}yield* wait(s);trioG.speaker=null;};
  const fit=function*(){                           /* a fit of laughter: it takes one, then the others */
    const L=here().sort(()=>Math.random()-.5);if(L.length<2)return;trioG.speaker=null;const seen1=DIR.glance(L[0]===sim?"trioSimon":L[0]===lea?"fitL":"fitC",3.6,2);if(!seen1)DIR.cue("trio",true);
    trioG.laughing=.12;for(const a of L)a.laughed=true;yield* wait(.15);      /* whoever was talking stops first. And faceLayer gives a group's laugh a second and a half: this one is longer */
    for(const a of L){a.gazeLock=headOf(pick(L.filter(b=>b!==a)));react(a,"laugh",rnd(5,6.5));{const f=castFace(a);if(f&&a!==sim)f.jawK=.66;}a.fouTo=pick([1,-.7,-.7,.5]);const w=rnd(.15,.6);for(let s=0;s<w;){const d=yield;s+=d;trioG.laughing=Math.min(1,trioG.laughing+d*2);}if(a.fouTo>0)a.nh.L=H.belly;}
    yield* wait(1.6);if(seen1)DIR.glance(pick(["trio","trioTwo","trioBack"]),9,2);yield* wait(rnd(1.2,2));const again=pick(L);react(again,"laugh",3.5);again.fouTo=again.fouTo>0?-.7:1;yield* wait(1.8);
    for(const a of L){a.fouTo=0;atEase(a);const f=castFace(a);if(f&&a!==sim)f.jawK=.42;}while(trioG.laughing>0)trioG.laughing=Math.max(0,trioG.laughing-(yield)/1.4);};
  const passTo=function*(a,b){
    a.meet=b.meet=V3((a.pos.x+b.pos.x)/2,(a.groundY||0)+1.13,(a.pos.z+b.pos.z)/2);a.gazeLock=b.gazeLock={obj:cig};a.had=true;
    a.nh.R=H.give;yield* wait(.3);b.nh.R=H.give;yield* wait(.85);
    joint.from=a;joint.a=b;joint.k=0;b.had=true;b.drag=0;yield* wait(.35);b.nh.R=H.smoke;yield* wait(.15);a.had=false;atEase(a);yield* wait(.5);};
  const outing=function*(){
    let s=rnd(85,110),k=0,since=0,met=false;const t0=()=>s-=0;
    joint.a=charles;joint.from=null;charles.drag=0;charles.had=false;charles.nh.R=H.smoke;charles.nh.L=HOLDS.pocket;yield* wait(1.2);
    lit=true;for(const a of[charles,lea,sim])a.group=trioG;
    const clock=function*(g){let r=g.next();while(!r.done){const d=yield;s-=d;r=g.next(d);}};
    yield* clock(draw(charles));
    while(s>0&&!wantCharles){
      const a=joint.a,L=here();
      if(sim.there&&!met){met=true;charles.gazeLock=lea.gazeLock=headOf(sim);sim.gazeLock=headOf(charles);react(charles,"enthusiastic",3);react(lea,"enthusiastic",3);react(sim,"enthusiastic",3);if(a!==lea)lea.waveT=1.8;yield* clock(wait(2));s=Math.max(s,55);}
      yield* clock(chat(pick(L.filter(b=>b!==a).concat(L.length<2?[a]:[])),rnd(2.5,4.5)));
      yield* clock(draw(a));
      since++;if(L.length>1&&(since>1||Math.random()<.6)&&!wantCharles){since=0;yield* clock(fit());}else yield* clock(chat(a,rnd(2,3.5)));
      const n=[charles,lea,sim],i=n.indexOf(a);let b=n[(i+1)%3];if(!b.there)b=n[(i+2)%3];
      if(b.there&&b!==a)yield* clock(passTo(a,b));
    }
    /* the last one steps on it */
    const a=joint.a;a.gazeLock=at(a.pos.x+Math.sin(a.yaw)*.3,.1,a.pos.z+Math.cos(a.yaw)*.3);a.had=false;a.nh.R=null;lit=false;yield* wait(1);
    for(const q of[charles,lea,sim]){q.group=null;q.gazeLock=null;q.nh.L=q.nh.R=null;q.fouTo=0;}trioG.laughing=0;};

  /* HE ROLLS ONE, at the table, over his cards. The paper is one sheet of 13 by 9 points whose
     width is bent round until it closes; everything else is where hands leave it */
  const kit=new THREE.Group();EXTRA.add(kit);kit.visible=false;
  const steel=std(0x4a4f57,.32,1),herbM=std(0x5d7038,.95),PW=.036,PL=.074;
  const paper=new THREE.Mesh(new THREE.PlaneGeometry(PL,PW,12,8),new THREE.MeshStandardMaterial({color:srgbL(0xf3efe4),roughness:.85,side:THREE.DoubleSide}));paper.castShadow=true;
  function curl(c){const p=paper.geometry.attributes.position,th=Math.max(.05,c*7.4),r=PW/th;for(let j=0,i=0;j<9;j++)for(let k=0;k<13;k++,i++){const u=k/12,a=(j/8-.5)*th,R=r*mix(1,1-.34*(1-u),c);p.setXYZ(i,(u-.5)*PL,R*(1-Math.cos(a))+Math.abs(j/8-.5)*.012*(1-c),R*Math.sin(a));}p.needsUpdate=true;paper.geometry.computeVertexNormals();}
  curl(.12);
  const herb=(()=>{const D=[];for(let i=0;i<34;i++){const g=new THREE.IcosahedronGeometry(rnd(.0014,.0030),0);g.applyMatrix4(new THREE.Matrix4().compose(V3(rnd(-.030,.030),.002+rnd(0,.003),rnd(-.005,.005)),new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(0,3),rnd(0,3),0)),V3(1.3,.8,1)));D.push(g.attributes.position.array);}
    const P=new Float32Array(D.reduce((n,a)=>n+a.length,0));let o=0;for(const a of D){P.set(a,o);o+=a.length;}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.computeVertexNormals();return new THREE.Mesh(g,herbM);})();
  const crumbs=new THREE.Mesh(herb.geometry,herbM),drum=(h,y)=>{const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.0255,.0255,h,30),steel,[0,y,0]),mesh(new THREE.CylinderGeometry(.0262,.0262,h*.5,30,1),std(0x33373e,.5,1),[0,y,0]));return g;};
  const mill=new THREE.Group(),millBase=drum(.017,-.0085),millTop=drum(.013,.0068);mill.add(millBase,millTop);
  const pack=mesh(new THREE.BoxGeometry(.076,.007,.026),std(0x2d5fa8,.6),null),tin=mesh(new THREE.CylinderGeometry(.027,.027,.016,28),std(0xb58a3c,.35,1),null),tip=mesh(new THREE.CylinderGeometry(.0034,.0034,.018,10),std(0xc9a36a,.8),null,false);tip.rotation.z=Math.PI/2;
  kit.add(paper,herb,crumbs,mill,pack,tin,tip);
  /* a point of the table in front of him: x to his right, z forward */
  const front=(o,x,y,z)=>{const c=Math.cos(charles.yaw),n=Math.sin(charles.yaw);return o.set(charles.pos.x-c*x+n*z,y,charles.pos.z+n*x+c*z);};
  let millIn=false,paperIn=false;
  function kitTick(){
    if(!kit.visible)return;const a=charles;
    if(millIn){palm(a,"L",mill.position,.092,.036);palm(a,"R",_b,.092,.030);mill.position.lerp(_b,.5);mill.rotation.set(0,a.yaw,0);millTop.rotation.y=.42*Math.sin(a.clock*5.2)*1.3;}
    if(paperIn){palm(a,"L",_a,.150,.016);palm(a,"R",_b,.150,.016);paper.position.addVectors(_a,_b).multiplyScalar(.5);paper.rotation.set(0,Math.atan2(-(_b.z-_a.z),_b.x-_a.x)+Math.PI,0);
      tip.position.copy(paper.position).addScaledVector(_b.sub(_a).normalize(),-PL/2+.004);tip.rotation.set(0,paper.rotation.y,Math.PI/2);herb.position.copy(paper.position);herb.rotation.y=paper.rotation.y;}
  }
  const rollOne=function*(){
    const a=charles,look=(x,y,z)=>{a.gazeLock={pos:front(V3(0,0,0),x,y,z).toArray()};};
    rolling=true;playing=false;turn="";look(0,.85,.46);a.nh.L=HOLDS.tableIn;a.nh.R=HOLDS.lap;yield* wait(1.5);
    a.nh.R=H.put;yield* wait(.95);
    kit.visible=true;clearTable();millIn=paperIn=false;paper.scale.setScalar(1);curl(.12);herb.scale.setScalar(.001);crumbs.scale.set(.75,.7,1.9);crumbs.visible=false;for(const o of[paper,herb,tip,mill,pack,tin])o.visible=true;
    front(paper.position,0,TOP+.0012,.45);paper.rotation.set(0,a.yaw,0);herb.position.copy(paper.position);herb.rotation.y=a.yaw;front(tip.position,-.055,TOP+.004,.43);tip.rotation.set(0,a.yaw+.5,Math.PI/2);
    front(pack.position,-.12,TOP+.0036,.47);pack.rotation.y=a.yaw+.35;front(tin.position,.14,TOP+.008,.48);front(mill.position,.09,TOP+.018,.50);front(crumbs.position,.055,TOP+.001,.515);crumbs.rotation.y=a.yaw+.7;yield* wait(.6);
    /* the grinder, between two palms */
    a.nh.L=H.grindL;a.nh.R=H.grindR;yield* wait(.65);millIn=true;look(0,.95,.42);yield* wait(5.2);
    /* open it, a pinch at a time on to the paper */
    millIn=false;a.nh.R=H.pinch;a.nh.L=H.aside;front(mill.position,.135,TOP+.018,.53);mill.rotation.set(0,a.yaw,0);millTop.position.set(.046,-.0105,.03);crumbs.visible=true;look(0,.82,.45);yield* wait(.6);
    for(let k=0;k<1;){k=Math.min(1,k+(yield)/5);herb.scale.set(mix(.5,1,k),k,mix(.6,1,k));}
    /* and round, and round */
    a.lick=0;a.nh.L=a.nh.R=H.roll;yield* wait(.65);paperIn=true;look(0,.97,.40);
    for(let k=0;k<1;){k=Math.min(1,k+(yield)/7.5);const e=smooth01(.12,.95,k)+.05*Math.sin(k*26)*(1-k);curl(mix(.12,.92,clamp2(0,1,e)));herb.scale.set(1,mix(1,.55,k),mix(1,.6,k));if(k>.8)herb.visible=false;}
    /* a lick along the edge */
    a.gazeLock=null;a.lickT=0;for(let k=0;k<1;){const d=yield;k=Math.min(1,k+d/.7);a.lick=k;}
    for(let q=0;q<2.6;){const d=yield;q+=d;a.lickT+=d;}for(let k=1;k>0;){k=Math.max(0,k-(yield)/.6);a.lick=k;}curl(1);yield* wait(1.4);
    /* there: look at that */
    paperIn=false;paper.visible=tip.visible=false;joint.a=a;joint.from=null;joint.k=1;lit=false;a.had=true;a.drag=0;a.nh.L=HOLDS.table;a.nh.R=H.smoke;a.gazeLock={obj:cig};yield* wait(1.6);a.gazeLock=headOf(lea);react(a,"enthusiastic",3);yield* wait(.8);react(lea,"laugh",3.2);lea.gazeLock={obj:cig};yield* wait(2.4);
    a.had=false;a.nh.R=HOLDS.lap;a.nh.L=HOLDS.lap;yield* wait(1.1);kit.visible=false;millTop.position.set(0,0,0);a.nh.L=a.nh.R=HOLDS.table;yield* wait(.5);rolling=false;};

  /* THE LOOP. Cards, then a break: he rolls one or he has one left, and out they go; one time in
     four he goes alone, and Léa is left waiting for somebody to play */
  /* THE GAME has a life of its own: whoever is seated plays, in turn, and each of them only answers
     when it is their turn. `hush`: finish this trick and stop (`resting`), somebody is going to need
     them. `job`: Charles is asked to go and smoke, with the others or alone. */
  let hush=false,resting=true,job=null,deals=0;
  /* THE END OF A GAME, about every ten minutes: Charles has lost, his cards go everywhere, and Léa dances on her chair */
  const fly=[];
  function flyTick(dt){for(const c of fly){if(c.down)continue;c.v.y-=7*dt;c.v.x*=1-1.1*dt;c.v.z*=1-1.1*dt;c.o.position.addScaledVector(c.v,dt);c.o.rotation.x+=c.w*dt;c.o.rotation.z+=c.w*.6*dt;
    const p=c.o.position,on=Math.hypot(p.x-TABLE[0],p.z-TABLE[1])<.46||Math.abs(p.x-TABLE[0])<.44&&p.z>TABLE[1]&&p.z<2.61,y=on?TOP+.0015+c.i*.0007:.006+c.i*.0007;if(p.y<y&&c.v.y<0&&(on?p.y>TOP-.12:true)){c.down=true;flat(c.o,p.x,y,p.z,c.a,c.i%2);}}}
  const sweep=()=>{for(const c of fly.splice(0))EXTRA.remove(c.o);};
  const finale=function*(){
    turn="";DIR.glance("cards",9,2);react(charles,"angry",3.5);lea.gazeLock=floriane.gazeLock=nicolas.gazeLock=headOf(charles);yield* wait(.7);if(hush)return;charles.nh.R=H.shake;yield* wait(.75);
    palm(charles,"R",_a,.12,.02);for(let i=0;i<11;i++){const o=card(i);o.position.copy(_a);o.position.x+=rnd(-.03,.03);EXTRA.add(o);fly.push({o,i,a:rnd(0,6),w:rnd(-13,13),v:V3(rnd(-1.5,-.1),rnd(1.1,2.5),rnd(-.7,.9)),down:false});}
    count(charles,0);charles.nh.L=HOLDS.table;yield* wait(.5);charles.nh.R=HOLDS.table;react(lea,"laugh",6);HAB.soon(.5,()=>react(floriane,"laugh",5));HAB.soon(.8,()=>react(nicolas,"laugh",5));lea.nh.L=lea.nh.R=H.cheer;lea.groove=1;lea.gazeLock=headOf(floriane);
    for(let s=5.2;s>0&&!hush;)s-=yield;react(charles,"laugh",2.5);lea.groove=0;lea.nh.L=H.fan;lea.nh.R=HOLDS.table;yield* wait(1.2);sweep();charles.nh.L=H.fan;};
  const gameLife=function*(){
    while(true){
      const P=TRIO.filter(a=>a.sat);
      if(hush||P.length<2){resting=true;turn="";yield;continue;}
      resting=false;playing=true;
      if(fans[P[0].id].n<1){if(++deals%4===0&&charles.sat&&!hush)yield* finale();turn="deal";yield* until(()=>turn!=="deal",14);if(turn==="deal"){turn="";newDeal();}yield* wait(.6);}
      let full=true;
      for(const p of P){if(!p.sat){full=false;break;}turn=p.id;yield* until(()=>turn!==p.id,24);if(turn===p.id)turn="";yield* wait(.5);}
      if(full){const r=Math.random(),LUCK=[[lea,.34],[floriane,.26],[nicolas,.24],[charles,.16]].filter(q=>P.includes(q[0]));let u=r*LUCK.reduce((n,q)=>n+q[1],0);const w=(LUCK.find(q=>(u-=q[1])<=0)||LUCK[0])[0];
        react(w,"enthusiastic",2.8);DIR.glance("faces",5.5);      /* the winner first, then the others, and Floriane when she has understood */
        for(const p of P)if(p!==w)HAB.soon(p===floriane?1.0:.3,()=>{p.gazeLock=headOf(w);react(p,p===charles?"thinking":"laugh",2.2);});
        if(w===floriane)HAB.soon(.7,()=>react(w,"laugh",2.4));
        yield* collect(w);yield* wait(rnd(1.2,3));}
    }};
  const charlesLife=function*(){
    charles.sat=true;charles.nh.L=H.fan;charles.nh.R=HOLDS.table;yield* wait(1.2);
    while(true){
      if(job){
        /* and there he goes again, in the middle of the hand */
        const alone=job.alone;
        if(job.roll){charles.gazeLock=headOf(lea);yield* wait(.8);yield* rollOne();}else{clearTable();}
        charles.gazeLock=at(7.7,1.4,-.2);yield* wait(1);if(alone){charles.gazeLock=headOf(lea);yield* wait(.8);}
        charles.sat=false;playing=false;if(!alone){together=true;DIR.cue("leave");}else hush=false;      /* the two others go on without him */
        yield* getUp(charles);smoking=true;
        if(alone){
          yield* go(charles,OUT);yield* face(charles,9.6,1.3);joint.a=charles;joint.from=null;charles.nh.R=H.smoke;charles.nh.L=HOLDS.pocket;charles.there=lit=true;
          let q=rnd(40,60);
          while(q>0&&!wantCharles){charles.gazeLock=pick([at(12,1.4,3),at(14,2.4,-3),at(11,5,1),headOf(lea),at(10,1.2,-2)]);const w=rnd(4,8);yield* wait(w);yield* draw(charles);q-=w+3.5;}
          lit=charles.there=false;charles.nh.L=charles.nh.R=null;charles.gazeLock=null;yield* wait(.8);hush=true;yield* go(charles,BACK);
        }else{
          charles.walk="heavy";yield* go(charles,WAY.charles);yield* face(charles,CIRCLE[0],CIRCLE[1]);charles.there=true;
          yield* outing();together=false;charles.there=false;DIR.cue("back");yield* wait(1.6);yield* go(charles,HOMEWARD.charles);
        }
        yield* sitDown(charles);smoking=false;yield* until(()=>lea.sat&&floriane.sat,40);charles.sat=true;charles.nh.L=H.fan;charles.nh.R=HOLDS.table;job=null;yield* wait(.6);continue;
      }
      if(turn==="charles"){                          /* he takes his time */
        charles.gazeLock=at(charles.pos.x-.36,.98,charles.pos.z+.05);yield* wait(rnd(2.2,5));
        yield* play(charles);charles.gazeLock=headOf(pick([lea,floriane,nicolas]));turn="";yield* wait(1);continue;}
      yield* wait(.25);
    }};
  let turn="";
  const simonLife=function*(){
    while(true){
      while(!together)yield;
      yield* wait(3.5);yield* until(()=>!seen(0,1.1,-1.08),9);if(!together||!simonRig||!simonRig.real)continue;
      simUp();sim.walk="eased";yield* go(sim,WAY.simonOut);yield* face(sim,CIRCLE[0],CIRCLE[1]);if(together){atEase(sim);sim.there=true;}      /* arms folded: hanging, they pull his coat back over its own lapels */
      while(together)yield;sim.there=false;sim.nh.L=sim.nh.R=null;yield* wait(2.6);sim.walk="stiff";yield* go(sim,HOMEWARD.simonOut);yield* until(()=>!seen(0,1.1,-1.08),8);simHome();
    }};
  /* she plays when it is her turn; otherwise she waits, in one of eight ways */
  const leaLife=function*(){
    lea.nh.L=H.fan;lea.nh.R=HOLDS.table;lea.sat=true;
    while(true){
      if(together){
        lea.sat=false;lea.nh.L=lea.nh.R=null;deck.visible=true;yield* wait(1.1);yield* getUp(lea);yield* go(lea,WAY.lea);yield* face(lea,CIRCLE[0],CIRCLE[1]);if(together){atEase(lea);lea.there=true;}
        while(together)yield;lea.there=false;lea.nh.L=lea.nh.R=null;yield* wait(.4);yield* go(lea,HOMEWARD.lea);yield* sitDown(lea);lea.sat=true;react(lea,"laugh",3);lea.gazeLock=headOf(floriane);lea.nh.L=HOLDS.tableIn;lea.nh.R=HOLDS.table;yield* wait(.6);continue;}
      if(turn==="deal"){lea.gazeLock=at(TABLE[0],.85,TABLE[1]);clearTable();lea.nh.L=H.packL;lea.nh.R=H.packR;deck.visible=false;yield* wait(5);lea.nh.L=H.fan;lea.nh.R=HOLDS.table;newDeal();turn="";yield* wait(1);continue;}
      if(turn==="lea"){yield* play(lea);lea.gazeLock=headOf(charles.sat?charles:floriane);turn="";yield* wait(1);continue;}
      if(playing){
        /* he is thinking. She is not known for her patience */
        if(turn==="charles"&&Math.random()<.35){lea.nh.R=H.drum;lea.gazeLock=headOf(charles);yield* until(()=>turn!=="charles",rnd(2,4));lea.nh.R=HOLDS.table;}
        yield* wait(.4);continue;}
      if(rolling){                                 /* she watches the craftsman, and keeps an eye on the door */
        lea.nh.L=HOLDS.tableIn;lea.nh.R=pick([HOLDS.chin,HOLDS.table]);lea.gazeLock=pick([{obj:mill},{obj:mill},headOf(charles),at(6.9,1.3,.7)]);if(Math.random()<.3)react(lea,"enthusiastic",2.5);yield* until(()=>!rolling||together,rnd(3,5));if(!rolling&&!together&&!playing)lea.nh.L=H.fan;continue;}
      const w=pick(["chin","watch","shuffle","drum","call","fan","ask","chin"]);
      if(w==="chin"){lea.nh.L=HOLDS.tableIn;lea.nh.R=HOLDS.chin;lea.gazeLock=smoking?headOf(charles):at(6.9,1.2,.7);yield* idle(rnd(9,16));}
      else if(w==="watch"){lea.nh.L=H.look;lea.nh.R=HOLDS.table;lea.gazeLock={obj:lea.rig.J.wristL};yield* idle(3);react(lea,"thinking",2.5);lea.nh.L=HOLDS.tableIn;lea.gazeLock=at(6.9,1.3,.7);yield* idle(5);}
      else if(w==="shuffle"){deck.visible=false;lea.nh.L=H.packL;lea.nh.R=H.packR;lea.gazeLock={obj:lea.rig.J.wristL};yield* idle(rnd(8,14));deck.visible=true;}
      else if(w==="drum"){lea.nh.L=HOLDS.tableIn;lea.nh.R=H.drum;lea.gazeLock=pick([at(6.9,1.2,.7),{obj:simonHead}]);yield* idle(rnd(5,8));}
      else if(w==="call"&&smoking){lea.nh.L=H.fan;lea.nh.R=HOLDS.table;lea.gazeLock=headOf(charles);lea.waveT=2.4;react(lea,"enthusiastic",3);yield* idle(5);}
      else if(w==="ask"){lea.nh.L=H.fan;lea.nh.R=HOLDS.table;const o=pick([standC,worker,standB,barista]);lea.gazeLock=headOf(o);yield* wait(1);lea.waveT=2.4;o.gazeLock=headOf(lea);react(lea,"enthusiastic",2.5);yield* idle(4.5);o.gazeLock=null;react(lea,"thinking",3);lea.gazeLock=at(TABLE[0],.85,TABLE[1]);yield* idle(3);}
      else{lea.nh.L=H.fan;lea.nh.R=HOLDS.table;lea.gazeLock=at(lea.pos.x+.38,.98,lea.pos.z-.05);yield* idle(rnd(6,10));}
      lea.nh.L=H.fan;lea.nh.R=HOLDS.table;yield* wait(.6);
    }};
  /* waiting is looking away and back, every two to four seconds */
  const idle=function*(s){const g=lea.gazeLock;let n=rnd(2,4),off=false;while(s>0&&!playing&&!together&&!rolling){const d=yield;s-=d;if((n-=d)<0&&g){off=!off;n=off?rnd(.8,1.7):rnd(2,4);lea.gazeLock=off?pick([at(6.9,1.35,.7),headOf(floriane),at(TABLE[0],.82,TABLE[1]),{obj:simonHead},headOf(standC)]):g;}}if(off)lea.gazeLock=g;};
  /* FLORIANE plays with them and never goes out. The smokers are hardly through the door when it all goes
     round: she slips off her stool and stays there, out cold, until they come back in (Simon, 2026-12-30). */
  let ko=false;
  const florianeLife=function*(){
    const f=floriane;f.sat=true;f.nh.L=H.fan;f.nh.R=HOLDS.table;yield* wait(1);
    while(true){
      if(together){
        f.sat=false;f.nh.L=HOLDS.tableIn;f.nh.R=HOLDS.chin;f.gazeLock=headOf(charles);yield* wait(2.6);f.nh.R=HOLDS.table;f.waveT=2.4;react(f,"enthusiastic",3);yield* wait(3);
        f.gazeLock=at(6.9,1.25,.7);yield* until(()=>!together||charles.there&&(lea.there||lea.pos.x>7.3),24);
        if(together){yield* wait(sim.there?1.5:4);if(together)yield* falls(f);}
        yield* until(()=>!together,400);
        if(ko){yield* until(()=>lea.pos.x<6.1&&charles.pos.x<6.6,30);for(const o of[lea,charles])o.gazeLock={obj:f.rig.J.head};yield* wakes(f);}
        f.sat=true;f.nh.L=H.fan;f.nh.R=HOLDS.table;f.gazeLock=headOf(lea);react(f,"laugh",3);yield* wait(1);continue;}
      if(turn==="floriane"){f.gazeLock=at(f.pos.x,.98,f.pos.z-.36);yield* wait(rnd(1,3));yield* play(f);f.gazeLock=headOf(pick([lea,nicolas,charles.sat?charles:lea]));turn="";yield* wait(1);continue;}
      if(rolling){f.nh.L=HOLDS.tableIn;f.nh.R=pick([HOLDS.chin,HOLDS.table]);f.gazeLock=pick([{obj:mill},headOf(charles),headOf(lea)]);yield* until(()=>!rolling||together,rnd(3,5));if(!rolling&&!together){f.nh.L=H.fan;f.nh.R=HOLDS.table;}continue;}
      if(playing&&f.nh.L!==H.fan){f.nh.L=H.fan;f.nh.R=HOLDS.table;}
      if(Math.random()<.02)react(f,"laugh",2.5);if(Math.random()<.03)f.gazeLock=headOf(pick([lea,charles.sat?charles:lea]));
      yield* wait(.3);
    }};
  /* NICOLAS plays with them, and stays with Floriane when the others go out: he is the one who sees her fall, and laughs */
  const nicolasLife=function*(){
    const n=nicolas;n.sat=true;n.nh.L=H.fan;n.nh.R=HOLDS.table;yield* wait(.8);
    while(true){
      if(n.away){while(n.away)yield;continue;}
      if(together){
        n.sat=false;n.nh.L=HOLDS.tableIn;n.nh.R=HOLDS.table;n.gazeLock=headOf(charles);yield* wait(3);let was=false;
        while(together||ko){
          if(ko&&!was){was=true;n.gazeLock={obj:floriane.rig.J.head};react(n,"surprised",1.6);yield* wait(1.8);react(n,"laugh",5);n.fouTo=.6;yield* wait(4);n.fouTo=0;continue;}
          n.nh.R=pick([HOLDS.chin,HOLDS.table,H.tap]);n.gazeLock=ko?pick([{obj:floriane.rig.J.head},{obj:floriane.rig.J.head},at(6.9,1.25,.7),{obj:simonHead}]):pick([headOf(floriane),at(6.9,1.25,.7),headOf(standC)]);if(Math.random()<.3)react(n,"laugh",2.5);
          const q=ko;yield* until(()=>!together&&!ko||ko!==q,rnd(3,6));}
        n.sat=true;n.nh.L=H.fan;n.nh.R=HOLDS.table;n.gazeLock=headOf(lea);yield* wait(1);continue;}
      if(turn==="nicolas"){n.gazeLock=at(n.pos.x+.27,.98,n.pos.z-.24);yield* wait(rnd(.8,2.4));if(Math.random()<.3)react(n,"sly",3);yield* play(n);n.gazeLock=headOf(pick([lea,floriane,charles.sat?charles:lea]));turn="";yield* wait(1);continue;}
      if(rolling){n.nh.L=HOLDS.tableIn;n.nh.R=pick([HOLDS.chin,HOLDS.table]);n.gazeLock=pick([{obj:mill},headOf(charles),headOf(floriane)]);yield* until(()=>!rolling||together,rnd(3,5));if(!rolling&&!together){n.nh.L=H.fan;n.nh.R=HOLDS.table;}continue;}
      if(playing&&n.nh.L!==H.fan){n.nh.L=H.fan;n.nh.R=HOLDS.table;}
      if(Math.random()<.02)react(n,"laugh",2.5);if(Math.random()<.03)n.gazeLock=headOf(pick([lea,floriane,charles.sat?charles:lea]));
      yield* wait(.3);
    }};
  /* THE FALL is not walked nor sat: her root is put where it goes (`lay`) and her joints are written
     here; feet, seat and hands are let go for as long as it lasts. A point of it: the pelvis (x,y,z), how far
     she is tipped to her left, how far she has rolled on her back, and one of the poses below. */
  const FLOOR={
    reel:{hipL:{x:-.10},hipR:{x:-.42},kneeR:{x:.55},spine:{x:-.12},chest:{x:-.16},neck:{x:-.12},head:{x:-.18},shoulderL:{x:-1.5,z:-.85},elbowL:{x:-.35},shoulderR:{x:-1.2,z:.95},elbowR:{x:-.3}},
    flat:{hipL:{x:-.06,z:-.14},kneeL:{x:.10},hipR:{x:-.80,z:.12},kneeR:{x:1.35},head:{y:.35,x:.04},neck:{y:.15},shoulderL:{x:-.05,z:-1.15},elbowL:{x:-.45},shoulderR:{x:.02,z:1.05},elbowR:{x:-.60}},
    sit:{hipL:{x:-1.45},hipR:{x:-1.45},kneeL:{x:1.3},kneeR:{x:1.3},spine:{x:.08},chest:{x:.11}},
    tip:{hipL:{x:-1.0},hipR:{x:-1.35},kneeL:{x:.9},kneeR:{x:.7},chest:{z:-.25,y:.2},neck:{z:-.25},shoulderL:{x:-.6,z:-.9},elbowL:{x:-.7},shoulderR:{x:-1.2,z:1.3},elbowR:{x:-.4}},
    lie:{hipL:{x:-.10,z:-.16},kneeL:{x:.14},hipR:{x:-.86,z:.10},kneeR:{x:1.42},spine:{x:-.03},chest:{x:-.05,y:.10},neck:{y:-.25,x:-.05},head:{y:-.40,z:-.12},shoulderL:{x:-.25,z:-1.25},elbowL:{x:-.75},shoulderR:{x:.06,z:.92},elbowR:{x:-.42}},
    arm:{hipL:{x:-.30,z:-.16},kneeL:{x:.34},hipR:{x:-.95,z:.10},kneeR:{x:1.35},spine:{x:-.03},chest:{x:-.05,y:.10},neck:{y:-.10,x:-.05},head:{y:-.15,z:-.05},shoulderL:{x:-.25,z:-1.15},elbowL:{x:-.75},shoulderR:{x:-1.45,z:.55},elbowR:{x:-.95}},
    up:{hipL:{x:-1.60,z:-.14},kneeL:{x:.10},hipR:{x:-2.12,z:.14},kneeR:{x:1.28},spine:{x:.16},chest:{x:.20},neck:{x:.10},head:{x:.16,z:.12},shoulderL:{x:.42,z:-.42},elbowL:{x:-.12},shoulderR:{x:-1.95,z:-.10},elbowR:{x:-1.95}}};
  const SEATED=()=>{const q=SEAT.floriane,y=seatPelvisY(floriane.rig);return {p:[q.pos[0],y,q.pos[1]],t:0,r:0,o:"sit"};},GROUND={p:[4.02,.118,3.11],t:Math.PI/2,r:1.32,o:"lie"},BUMP={p:[4.04,.172,3.11],t:Math.PI/2-.05,r:.80,o:"arm"},DOWN={p:[4.02,.118,3.11],t:Math.PI/2,r:1.32,o:"arm"},SAT={p:[4.02,.125,3.11],t:0,r:0,o:"up"};
  const _lq=new THREE.Quaternion(),_l1=new THREE.Quaternion(),_l2=new THREE.Quaternion(),_xa=V3(1,0,0),_za=V3(0,0,1),pq=(k,q)=>k.b!==undefined?q.copy(_e2q(k.y)).multiply(_l2.setFromAxisAngle(_xa,-k.b)):q.copy(_q.setFromAxisAngle(_xa,k.r)).multiply(_l2.setFromAxisAngle(_za,-k.t)).multiply(_e2q(SEAT.floriane.yaw));
  const _yq2=new THREE.Quaternion(),_e2q=y=>_yq2.setFromAxisAngle(Y_AXIS,y);
  function lay(a,A,B,k,ky){                          /* between two of those; ky: the height has its own pace, one falls */
    a.lay={A,B,k,ky:ky===undefined?k:ky};}
  const tween=function*(a,A,B,d,e,ey){for(let q=0;q<1;){q=Math.min(1,q+(yield)/d);lay(a,A,B,e(q),ey?ey(q):undefined);}};
  function lieDown(a){a.lay={A:SEATED(),B:SEATED(),k:0,ky:0};a.rootY=0;a.dip=1e-4;a.seK=0;a.sitIn=1;a.sitUp=false;a.nh.L=a.nh.R=null;a.hands=null;a.feet=null;}
  function letGo(a){if(!a.lay)return;a.lay=null;a.dip=0;a.ko=false;a.rig.root.rotation.set(0,a.yaw,0);a.hands=null;a.feet=null;sit(a);a.snap=2;}
  const falls=function*(f){
    look("fall");react(f,"tipsy",9);f.gazeLock=at(f.pos.x,1.9,f.pos.z-1.2);f.nh.L=HOLDS.tableIn;f.nh.R=HOLDS.table;f.sway=0;
    for(let q=0;q<5;){const d=yield;q+=d;f.sway=Math.min(1,q/3.6);if(q>2&&q-d<=2)f.gazeLock=at(f.pos.x+.5,.9,f.pos.z-.6);if(q>4.1&&f.nh.R){f.nh.R=null;react(f,"surprised",2);}}      /* the hand that held her slips off the wood */
    ko=true;f.ko=true;f.gazeLock=null;f.sway=0;lieDown(f);react(f,"ko",900);
    const S=SEATED(),mid={p:[3.62,.36,3.05],t:1.02,r:.12,o:"tip"},hit={p:[4.0,.128,3.11],t:Math.PI/2,r:.45,o:"tip"};
    yield* tween(f,S,mid,.52,q=>q*q*(1.6-.6*q),q=>q*q*q);yield* tween(f,mid,hit,.24,q=>q);
    for(let i=0;i<9;i++)puff(V3(rnd(3.3,4.7),.05,rnd(2.75,3.35)),V3(rnd(-.5,.5),.12,rnd(-.5,.5)),.10,1.4,.22);if(f.rig.hatNye){f.hatR=f.rig.hatNye.rotation.clone();f.rig.hatNye.rotation.z+=.55;f.rig.hatNye.position.x+=.03;}
    yield* tween(f,hit,BUMP,.20,q=>Math.sin(q*Math.PI/2));yield* tween(f,BUMP,DOWN,.30,q=>q*q);yield* wait(.45);yield* tween(f,DOWN,GROUND,.55,q=>q*q*(3-2*q));yield* wait(1.9);      /* the shoulder bounces; half a second later the arm gives up */look("koFace");yield* until(()=>DIR.name==="koFace"&&!DIR.cut,4);yield* wait(3.6);camAt="";};
  const wakes=function*(f){
    look("koWide");yield* until(()=>DIR.name==="koWide"&&!DIR.cut,4);yield* wait(1);f.ko=false;react(f,"tipsy",5);yield* tween(f,GROUND,SAT,1.7,q=>easeInOut(q));
    f.gazeLock=headOf(charles);react(charles,"laugh",4);react(lea,"laugh",4);yield* wait(3.2);camAt="cards";yield* until(()=>DIR.name==="cards"&&!DIR.cut,4);
    yield* tween(f,SAT,SEATED(),1.5,q=>easeInOut(q),q=>easeInOut(Math.min(1,q*1.25)));
    if(f.hatR&&f.rig.hatNye){f.rig.hatNye.rotation.copy(f.hatR);f.hatR=null;}letGo(f);ko=false;yield* wait(3);camAt="";};
  const contact0=contactLayer;contactLayer=function(a,ac,dt){
    const l=a.lay;if(!l){contact0(a,ac,dt);return;}
    const J=a.rig.J,ped=a.rig.restJ.pelvis,s=a.rig.root.scale.y;J.pelvis.position.set(ped[0],ped[1],ped[2]);
    pq(l.A,_lq);_l1.copy(_lq);pq(l.B,_lq);_l1.slerp(_lq,l.k);
    _p.set(mix(l.A.p[0],l.B.p[0],l.k),mix(l.A.p[1],l.B.p[1],l.ky),mix(l.A.p[2],l.B.p[2],l.k));
    a.rig.root.quaternion.copy(_l1);a.rig.root.position.copy(_p).sub(_a.set(0,ped[1]*s,0).applyQuaternion(_l1));a.rig.root.updateMatrixWorld(true);
    a.lx=_p.x;a.lz=_p.z;a.lx0=a.rig.root.position.x;a.ly0=a.rig.root.position.y;a.lz0=a.rig.root.position.z;
    if(!a.hands)a.hands={L:makeHand(),R:makeHand()};fingersLayer(a,ac,dt);};
  const sep0=separateAgents;separateAgents=function(dt){sep0(dt);for(const a of[floriane,worker,sim])if(a.lay){a.rig.root.position.set(a.lx0,a.ly0,a.lz0);a.blob.position.set(a.lx,.006,a.lz);}};
  const blink0=blinkLayer;blinkLayer=function(a,dt){blink0(a,dt);if(a.ko&&a.rig.real)for(const e of a.rig.eyes)e.lid.rotation.x=.95;};
  /* her stool: the table came with two chairs */
  const stool=new THREE.Group();{const W=std(0x6a4428,.6),D=std(0x23180f,.6);stool.add(mesh(new THREE.CylinderGeometry(.185,.175,.035,32),W,[0,.486,0]),mesh(new THREE.TorusGeometry(.125,.009,8,28),D,[0,.20,0]));stool.children[1].rotation.x=Math.PI/2;
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,l=mesh(new THREE.CylinderGeometry(.013,.011,.50,10),D,[Math.cos(a)*.135,.236,Math.sin(a)*.135]);l.rotation.set(Math.sin(a)*.13,0,-Math.cos(a)*.13);stool.add(l);}
    stool.position.set(3.10,0,2.97);EXTRA.add(stool);const n=stool.clone();n.position.set(2.35,0,2.53);n.rotation.y=.4;EXTRA.add(n);}
  /* a laugh that takes the whole body: bent over it (fou > 0), or the head thrown back (fou < 0) */
  const laugh0=laughLayer;laughLayer=function(a,buf,ac){
    if(a.lay){const l=a.lay;if(l.k<1)addPose(buf,FLOOR[l.A.o],1-l.k);if(l.k>0)addPose(buf,FLOOR[l.B.o],l.k);if(!a.ko&&l.B.o==="up")addPose(buf,{head:{z:.05*Math.sin(ac*2.3)}},1);
      if(a.ko){const b=Math.sin(ac*1.25),w=Math.pow(Math.max(0,Math.sin(ac*.37)),40);addPose(buf,{spine:{x:-.022*b},chest:{x:-.055*b},neck:{x:.02*b},head:{x:-.03*b},shoulderR:{z:.05*b},elbowR:{x:-.20*w*Math.sin(ac*13)},elbowL:{x:-.04*b}},1);}return;}      /* out cold, not dead: she breathes, and an arm twitches in a dream */
    HAB.pose(a,buf,ac);
    if(a.leanTo!==undefined){a.lean=damp(a.lean||0,a.leanTo,.09,1/60);const q=a.lean;if(Math.abs(q)>.004)addPose(buf,{spine:{x:.13*q},chest:{x:.16*q,y:.10*q},neck:{x:-.05*q,y:.16*q},head:{y:.20*q,z:.10*q}},1);}      /* an ear held out */
    if(a.lunge>0){const q=a.lunge;addPose(buf,{spine:{x:.26*q},chest:{x:.34*q},neck:{x:-.20*q},head:{x:-.15*q},shoulderR:{x:-1.25*q,z:.1*q},elbowR:{x:-.25*q},shoulderL:{x:.35*q,z:-.55*q}},1);}
    if(a.sway>0){const q=a.sway;addPose(buf,{spine:{z:.27*q*q*Math.sin(ac*1.9),x:.08*q},chest:{z:.32*q*Math.sin(ac*1.9-.5),x:.13*q},neck:{z:.20*q*Math.sin(ac*1.9-1.1),x:.18*q*Math.max(0,Math.sin(ac*1.3))},head:{z:.24*q*Math.sin(ac*1.9-1.5)}},1);}
    laugh0(a,buf,ac);if(a.fouTo===undefined&&!a.fou)return;a.fou=damp(a.fou||0,a.fouTo||0,.05,1/60);const f=a.fou;if(Math.abs(f)<.01)return;
    const b=Math.max(0,f),h=Math.max(0,-f),j=Math.sin(ac*15+a.seed)*Math.abs(f);
    addPose(buf,{spine:{x:.15*b-.07*h+.012*j},chest:{x:.20*b-.10*h+.022*j,y:.05*Math.sin(ac*2.1+a.seed)*b},neck:{x:.06*b-.14*h},head:{x:.10*b-.20*h+.02*j,z:.06*Math.sin(ac*1.7+a.seed)},shoulderL:{z:-.05*b},shoulderR:{z:.05*b}},1);};

  /* SANTA'S VISIT (Simon, 2026-12-30). He comes in the sleigh, parks it, has a beer in the café and
     flies off again: three minutes to the second, from the first glimpse of him in the sky to the last.
     At ten to midnight he lands for the night (`stay`), and the sleigh keeps its bay. */
  const VISIT=180,HOME=600;                        /* seconds: how long a visit is; how long before midnight he comes to stay */
  let santaIn=false,santaAt="",tripT=0,stay=false,santaRun=null,santaN=0,santaSpot="",santaKeep="";      /* santaKeep: a scene needs the rest of the room */
  const DOORSTEP=[[11.0,.50],[9.7,.64],[8.4,.66],[7.6,.62]],INSIDE=[[6.55,.72],[5.60,.95]],HOP=[[5.60,.75],[6.55,.62],[7.6,.62]],TOSLEIGH=[[8.4,.66],[9.7,.64],[11.0,.50],[12.85,.46]];
  const aboard=on=>{ride.on=on;if(on){sit(santa);santa.rootY=-.375;santa.snap=2;if(!santa.seatRide)santa.seatRide=Object.assign({},santa.seat2,{fL:null,feet:[[.10,0,.47,.10],[.13,0,.42,.16]]});santa.seatOwn=santa.seat2;santa.seat2=santa.seatRide;show(santa,true);santa.blob.visible=false;santa.nh.L=santa.nh.R=H.reins;santa.sack.visible=false;}
    else{if(santa.seatOwn)santa.seat2=santa.seatOwn;santa.rig.root.rotation.set(0,santa.yaw,0);santa.nh.L=santa.nh.R=null;}};
  const shot=n=>until(()=>DIR.name===n&&!DIR.cut||phase()!=="soir",3);
  /* what he does with a beer. Each place has the time it takes from there to be out of the sky */
  const OUTIN={bar:32,cards:30,simon:30.5},done=()=>!stay&&tripT>VISIT-OUTIN[santaSpot];
  const spell=function*(s){while(s>0&&!done())s-=yield;};
  const sipBeer=function*(){santa.nh.R=H.gulp;yield* wait(2.6);santa.nh.R=H.beer;yield* spell(1);};
  const TO={"bar>cards":[[2.75,-1.2],[3.6,.35],[4.72,1.05],[4.55,2.45]],"bar>simon":[[2.6,-1.2],[1.75,.10]],"cards>bar":[[4.72,1.05],[3.6,.35],[2.75,-1.2],[2.55,-2.45]],"simon>bar":[[2.6,-1.2],[2.55,-2.45]],
    "bar>out":[[2.75,-1.2],[3.6,.35]],"cards>out":[[4.75,1.2]],"simon>out":[[3.4,.45]]};
  const chill=function*(where){
    santaAt=santaSpot=where;const at0=where==="bar"?[2.4,-4.2]:where==="cards"?[TABLE[0],TABLE[1]]:[0,-.9];
    yield* face(santa,at0[0],at0[1]);santa.nh.R=H.beer;let first=true;
    while(!done()){
      const k=first?0:Math.floor(Math.random()*4);first=false;
      if(where==="bar"){const o=pick([barista,worker,standC]);santa.gazeLock=headOf(o);if(o===barista)barista.gazeLock=headOf(santa);yield* spell(rnd(3,5));if(k===0)react(santa,"laugh",3);yield* spell(2);barista.gazeLock=null;}
      else if(where==="cards"){santa.gazeLock=pick([at(TABLE[0],.8,TABLE[1]),headOf(lea),headOf(floriane),playing?headOf(charles):at(7.7,1.4,-.2)]);yield* spell(rnd(3,5));if(k<2){react(santa,"laugh",3);react(lea,"laugh",2.4);}yield* spell(2.5);}
      else{santa.gazeLock={obj:simonHead};yield* spell(rnd(3,5));if(k<2){react(santa,"laugh",3);FACE.simon.react("laugh",3);}yield* spell(2.5);}
      if(done())break;
      if(k===3){santa.nh.R=H.toast;react(santa,"enthusiastic",3);yield* spell(2.2);santa.nh.R=H.beer;yield* spell(.8);}
      yield* sipBeer();
      if(santaKeep&&santaKeep!==where||!santaKeep&&stay&&Math.random()<.10||!stay&&santaN%3&&where==="bar"&&tripT>78)break;      /* he goes round the room */
    }
    santa.gazeLock=null;barista.gazeLock=null;};
  const order=function*(){                         /* a beer, please */
    yield* go(santa,[[3.6,.35],[2.75,-1.2],[2.55,-2.45]]);yield* face(santa,2.4,-4.2);santaAt="beer";santa.gazeLock=headOf(barista);barista.gazeLock=headOf(santa);yield* wait(2.4);
    santa.nh.R=H.beer;giveBeer(santa);react(santa,"enthusiastic",3);react(barista,"enthusiastic",2.5);yield* wait(1.6);const W=[worker,standC].filter(a=>a.rig.root.visible&&!a.dn&&(!a.nh||a.festive));      /* and two of them have the same one, and raise it with him */
    for(const a of W){a.nh={L:null,R:a.festive?H.flute:H.beer};giveBeer(a);a.gazeLock=headOf(santa);}santa.gazeLock=headOf(W[0]||barista);yield* wait(W.length?1.1:.1);
    santa.nh.R=H.toast;for(const a of W){a.nh.R=H.toast;react(a,"laugh",3.5);}react(santa,"laugh",3.5);yield* wait(2.4);santa.nh.R=H.gulp;for(const a of W)a.nh.R=H.gulp;yield* wait(2.6);santa.nh.R=H.beer;for(const a of W)if(a.nh)a.nh.R=a.festive?H.flute:H.beer;yield* wait(1.4);for(const a of W)unhand(a);yield* spell(1);};
  const unhand=a=>{if(gathered&&!ended)return;a.gazeLock=null;if(a.festive)return;take(a);a.nh=null;};
  const evening=function*(){                       /* round the room, a beer in the hand, for as long as he stays */
    let w="bar";while(true){yield* chill(w);if(done())return w;const n=santaKeep?(w===santaKeep?w:w==="bar"?santaKeep:"bar"):w==="bar"&&(together||rolling)?"bar":w==="bar"?(santaN+(stay?Math.floor(Math.random()*2):0))%2?"cards":"simon":"bar";if(n===w)continue;santa.nh.R=H.beer;santaAt="stroll";santaSpot=n;yield* go(santa,TO[w+">"+n]);w=n;}};
  const santaStay=function*(){                     /* the page was opened late, or the dance is over: he is simply there */
    stay=santaIn=true;ride.park();aboard(false);show(santa,true);santa.sack.visible=false;stand(santa,2.55,-2.45,Math.PI);giveBeer(santa);yield* evening();};
  const santaTrip=function*(){
    santaIn=true;const gift=!stay&&santaN%2===0&&gifts.find(g=>!g.visible);
    santaAt="sky";yield* shot("sSky");tripT=0;aboard(true);ride.come();
    yield* until(()=>ride.left<4.6,20);santaAt="land";yield* until(()=>ride.mode==="parked",20);
    for(let i=0;i<8;i++)puff(_a.set(BAYX+rnd(-1.6,1.2),.12,BAYZ+pick([-.5,.5])),_b.set(rnd(-.5,.5),.1,rnd(-.9,.9)),.16,1.8,.3);
    
    yield* wait(1.5);santaAt="walk";yield* shot("sWalk");
    aboard(false);stand(santa,12.75,.46,-Math.PI/2);santa.sack.visible=!!gift;santa.nh.L=gift?H.sack:null;
    yield* go(santa,DOORSTEP);santaAt="door";yield* go(santa,INSIDE);
    if(gift){
      yield* go(santa,[[5.20,1.95],[5.12,2.55]]);yield* face(santa,TREE[0],TREE[1]);santaAt="tree";santa.gazeLock=at(TREE[0]-.5,.2,TREE[1]);santa.dipTo=-.13;yield* wait(1.8);
      gift.visible=true;santa.sack.visible=false;santa.nh.L=null;react(santa,"enthusiastic",3);yield* wait(1.4);santa.dipTo=0;yield* face(santa,lea.pos.x,lea.pos.z);santa.gazeLock=headOf(lea);santa.waveT=2.2;lea.waveT=playing||together||rolling?0:2.2;react(lea,"laugh",3);yield* wait(2.4);yield* go(santa,[[5.20,1.75]]);
    }else santaAt="in";
    yield* order();const w=yield* evening();
    /* and off again */
    take(santa);santa.nh.R=null;santa.waveT=2;yield* wait(1);yield* go(santa,TO[w+">out"]);santaAt="leave";yield* go(santa,HOP);santaAt="board";yield* go(santa,TOSLEIGH);
    santaAt="take";yield* shot("sTake");aboard(true);
    
    yield* until(()=>tripT>=VISIT-FLY_OUT,30);ride.go();yield* until(()=>ride.mode==="gone",20);
    ride.on=false;santa.rig.root.rotation.set(0,santa.yaw,0);show(santa,false);santaAt="";santaIn=false;tripLast=tripT;};
  let tripLast=0;

  /* flutes */
  const glassM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.05,metalness:0,transparent:true,opacity:.28,envMapIntensity:2,side:THREE.DoubleSide,depthWrite:false}),wine=new THREE.MeshStandardMaterial({color:srgbL(0xe8b64a),roughness:.15,emissive:srgbL(0x6a4a10),emissiveIntensity:.5});
  const fluteG=new THREE.LatheGeometry([[.028,0],[.028,.002],[.004,.006],[.0035,.075],[.013,.095],[.0205,.13],[.0215,.17],[.019,.205]].map(p=>new THREE.Vector2(p[0],p[1])),20),wineG=new THREE.CylinderGeometry(.0195,.0115,.075,16);
  const flute=()=>{const g=new THREE.Group();g.add(mesh(fluteG,glassM,null,false),mesh(wineG,wine,[0,.135,0],false));return g;};
  function give(a){if(a.glass)return;const g=flute();a.tilt=0;a.glass=hold(a,"R",g,()=>{palm(a,"R",g.position,.088,.030);const w=a.nh&&a.nh.R===H.gulp&&a.hands&&a.hands.R.t>.9?.85:0;a.tilt+=(w-a.tilt)*.07;g.position.y-=.055;_e.set(-a.tilt,a.tilt>.01?a.yaw:0,0,"YXZ");g.quaternion.setFromEuler(_e);});}
  const pintG=new THREE.LatheGeometry([[0,0],[.030,0],[.031,.012],[.034,.06],[.041,.115],[.0415,.160],[.0385,.160],[.038,.115],[.031,.06],[.028,.014],[0,.014]].map(p=>new THREE.Vector2(p[0],p[1])),26),beerG=new THREE.LatheGeometry([[0,.015],[.0275,.015],[.0305,.06],[.0365,.112],[.0372,.128],[0,.128]].map(p=>new THREE.Vector2(p[0],p[1])),24),foamG=new THREE.LatheGeometry([[0,.127],[.0374,.127],[.0384,.158],[.034,.170],[.018,.175],[0,.176]].map(p=>new THREE.Vector2(p[0],p[1])),24),
    pintM=Object.assign(glassM.clone(),{opacity:.13}),beerM=new THREE.MeshStandardMaterial({color:srgbL(0xa86400),roughness:.3,envMapIntensity:.15,emissive:srgbL(0x6a3c00),emissiveIntensity:.7});
  function giveBeer(a){if(a.glass)return;const g=new THREE.Group(),i=new THREE.Group();i.add(mesh(pintG,pintM,null,false),mesh(beerG,beerM,null,false),mesh(foamG,M.white,null,false));i.position.y=-.085;g.add(i);a.tilt=0;
    a.glass=hold(a,"R",g,()=>{palm(a,"R",g.position,.088,.043);const w=a.nh.R===H.gulp&&a.hands&&a.hands.R.t>.9?.95:0;a.tilt+=(w-a.tilt)*.07;_e.set(-a.tilt,a.yaw,0,"YXZ");g.quaternion.setFromEuler(_e);});}
  function take(a){if(!a.glass)return;drop(a.glass);EXTRA.remove(a.glass.o);a.glass=null;}
  const bar=new THREE.Group();{for(let i=0;i<9;i++){const f=flute();f.position.set((i%5)*.075-.15,.012,(i/5|0)*.085);bar.add(f);}bar.add(mesh(new THREE.CylinderGeometry(.27,.27,.010,36),std(0xb9bcc2,.25,1),[0,.006,.04]));
    for(const x of[.40,.53]){const b=mesh(new THREE.LatheGeometry([[0,0],[.043,0],[.044,.17],[.036,.215],[.0155,.26],[.0145,.315],[0,.317]].map(p=>new THREE.Vector2(p[0],p[1])),24),std(0x16321f,.2,.1),[x,0,.02]),c=mesh(new THREE.CylinderGeometry(.0165,.019,.075,16),M.gold,[x,.285,.02]);bar.add(b,c);}
    bar.position.set(-.85,1.219,-3.42);bar.visible=false;EXTRA.add(bar);}

  /* ---------------- OUTSIDE: snow, fireworks, the sleigh ---------------- */
  const dot=canvasTex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,"#fff");g.addColorStop(.25,"rgba(255,255,255,.75)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);});
  /* three sizes of it: fine and slow, the middle one, and a few big flakes near the glass that go by fast */
  const SN=2600,snowP=new Float32Array(SN*3),snowV=[],BOXES=[[7.3,24,-13,13],[-22,-3.7,-13,13],[7.4,10.4,-6,6]],FLAKES=[[0,1100,.034,.55,.62],[1100,2350,.058,.85,.80],[2350,SN,.076,1.35,.70]],snowGs=[];
  FLAKES.forEach((F,n)=>{for(let i=F[0];i<F[1];i++){const b=n===2&&i%4<3?BOXES[2]:BOXES[i%5<3?0:1];snowP[i*3]=rnd(b[0],b[1]);snowP[i*3+1]=rnd(0,9);snowP[i*3+2]=rnd(b[2],b[3]);snowV.push([rnd(.75,1.2)*F[3],rnd(0,6.3),b]);}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(snowP.subarray(F[0]*3,F[1]*3),3));const o=new THREE.Points(g,new THREE.PointsMaterial({map:dot,color:0xc9d2e2,size:F[2],transparent:true,opacity:F[4],depthWrite:false}));o.frustumCulled=false;EXTRA.add(o);snowGs.push(g);});
  function snowTick(dt,t){const gust=.15+.35*Math.max(0,Math.sin(t*.13)*Math.sin(t*.041+1));for(let i=0;i<SN;i++){const v=snowV[i],j=i*3;snowP[j+1]-=v[0]*dt;snowP[j]+=Math.sin(t*.7+v[1])*.22*dt;snowP[j+2]+=(gust+Math.cos(t*.5+v[1])*.2)*dt;if(snowP[j+1]<0)snowP[j+1]+=9;if(snowP[j+2]>v[2][3])snowP[j+2]=v[2][2];if(snowP[j]<v[2][0])snowP[j]=v[2][1];else if(snowP[j]>v[2][1])snowP[j]=v[2][0];}for(const g of snowGs)g.attributes.position.needsUpdate=true;}
  /* IT SETTLES (audit, point 91): on the roofs and bonnets of what is parked, on the sill and along the front of the
     café. The cars are one mesh: their upper faces are read from above on a grid, once, behind the curtain, and
     whatever is flat enough gets its layer, a centimetre at half past nine and five at midnight. */
  const LAID={m:null,k:{value:0},done:false};
  function snowLies(){
    if(LAID.done)return;LAID.done=true;const X0=11.2,Z0=-6.75,Q=.085,NX=80,NZ=184,h=new Float32Array(NX*NZ).fill(-1),v=[V3(0,0,0),V3(0,0,0),V3(0,0,0)];
    scene.updateMatrixWorld(true);
    scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.name!=="street:vehicle"||!o.visible||o.material.transparent)return;const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.min.x<11||b.max.x>18)return;
      for(let i=0;i<n;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(P,I?I.getX(i+k):i+k).applyMatrix4(o.matrixWorld);const[A,B,C]=v;if(Math.max(A.y,B.y,C.y)<.8)continue;const d=(B.x-A.x)*(C.z-A.z)-(C.x-A.x)*(B.z-A.z);if(Math.abs(d)<1e-9)continue;
        const x0=Math.max(0,Math.ceil((Math.min(A.x,B.x,C.x)-X0)/Q)),x1=Math.min(NX-1,Math.floor((Math.max(A.x,B.x,C.x)-X0)/Q)),z0=Math.max(0,Math.ceil((Math.min(A.z,B.z,C.z)-Z0)/Q)),z1=Math.min(NZ-1,Math.floor((Math.max(A.z,B.z,C.z)-Z0)/Q));
        for(let j=z0;j<=z1;j++)for(let q=x0;q<=x1;q++){const x=X0+q*Q-A.x,z=Z0+j*Q-A.z,u=(x*(C.z-A.z)-(C.x-A.x)*z)/d,w=((B.x-A.x)*z-x*(B.z-A.z))/d;if(u<-.001||w<-.001||u+w>1.001)continue;const y=A.y+u*(B.y-A.y)+w*(C.y-A.y),c=j*NX+q;if(y>h[c])h[c]=y;}}});
    const ok=new Uint8Array(NX*NZ),pos=[],up=[],idx=[],id=new Int32Array(NX*NZ).fill(-1);
    for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const c=j*NX+i,y=h[c];if(y<.85)continue;let m=0;for(const q of[c-1,c+1,c-NX,c+NX])m=Math.max(m,h[q]<0?9:Math.abs(h[q]-y));if(m<.040)ok[c]=1;}
    const has=(i,j)=>i>=0&&j>=0&&i<NX&&j<NZ&&ok[j*NX+i];
    const at0=(i,j)=>{const c=j*NX+i;if(id[c]<0){let n=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(has(i+a,j+b))n++;id[c]=pos.length/3;const f=clamp2(0,1,(n-9)/14);pos.push(X0+i*Q,h[c]+.004,Z0+j*Q);up.push(f*(.75+.25*Math.sin(i*1.7+j*.9)*Math.sin(j*1.3)));}return id[c];};
    for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++)if(ok[j*NX+i]&&ok[j*NX+i+1]&&ok[(j+1)*NX+i]&&ok[(j+1)*NX+i+1]){const a=at0(i,j),b=at0(i+1,j),c=at0(i,j+1),d=at0(i+1,j+1);idx.push(a,c,b,b,c,d);}
    /* the front of the café: the sill under the glass, and the top of the wall */
    const strip=(x,y,z0,z1,w)=>{const n=Math.round((z1-z0)/.12);for(let i=0;i<=n;i++){const z=mix(z0,z1,i/n),e=Math.min(1,Math.min(i,n-i)/2),b=pos.length/3;for(let k=0;k<4;k++){const u=k/3;pos.push(x+(u-.5)*w,y,z);up.push((k===0||k===3?0:1)*e*(.7+.3*Math.sin(i*1.9)*Math.sin(i*.7)));}if(i<n)for(let k=0;k<3;k++)idx.push(b+k,b+k+4,b+k+1,b+k+1,b+k+4,b+k+5);}};
    for(const q of SILLS)strip(q[0],q[1],q[2],q[3],q[4]);
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("up",new THREE.Float32BufferAttribute(up,1));g.setIndex(idx);g.computeVertexNormals();
    const m=std(0xdfe6f2,.95,0,{envMapIntensity:.25,emissive:srgbL(0x8fa0bd),emissiveIntensity:.10,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{sh.uniforms.uK=LAID.k;sh.vertexShader="attribute float up;uniform float uK;varying float vUp;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvUp=up;transformed.y+=up*uK;");
      sh.fragmentShader="varying float vUp;\n"+sh.fragmentShader.replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(dFdx(vUp),dFdy(vUp),0.)*2.2);if(vUp<.06)discard;");};
    m.customProgramCacheKey=()=>"nye-laid";LAID.m=new THREE.Mesh(g,m);LAID.m.receiveShadow=true;EXTRA.add(LAID.m);LAID.n=idx.length/3;}
  const SILLS=[[7.075,.665,-4.45,.05,.13],[7.075,.665,1.42,3.75,.13]];
  const settles=()=>{LAID.k.value=mix(.014,.055,clamp2(0,1,1-(left()+0)/(5*3600)));};
  /* breath on the glass: the lower corners of the big panes */
  {const mist=canvasTex(128,128,(x,w,h)=>{const g=x.createRadialGradient(0,h,4,0,h,w*.98);g.addColorStop(0,"rgba(214,224,238,.62)");g.addColorStop(.35,"rgba(206,217,232,.34)");g.addColorStop(1,"rgba(200,212,230,0)");x.fillStyle=g;x.fillRect(0,0,w,h);}),mm=new THREE.MeshBasicMaterial({map:mist,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide,color:0x9aa6b8}),mg=new THREE.PlaneGeometry(.95,.80);
    for(const q of[[-4.40,1],[-2.62,-1],[-2.48,1],[-.42,-1],[1.32,1],[3.58,-1]]){const o=new THREE.Mesh(mg,mm);o.position.set(6.975,1.08,q[0]+q[1]*.475);o.rotation.y=-Math.PI/2;o.scale.x=q[1];EXTRA.add(o);}}

  const FB=14,FN=170,fwP=new Float32Array(FB*FN*3),fwC=new Float32Array(FB*FN*3),fwV=new Float32Array(FB*FN*3),shells=[];
  const fwG=new THREE.BufferGeometry();fwG.setAttribute("position",new THREE.BufferAttribute(fwP,3));fwG.setAttribute("color",new THREE.BufferAttribute(fwC,3));
  const fwk=new THREE.Points(fwG,new THREE.PointsMaterial({map:dot,size:.95,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));fwk.frustumCulled=false;fwk.visible=false;EXTRA.add(fwk);
  for(let b=0;b<FB;b++)shells.push({t:99,c:new THREE.Color(),p:V3(0,0,0),up:0});
  const SKYS=[[-26,-15,20,31,-4,10]]      /* over the roofs behind the café, where the street leaves a gap */;
  function shell(side){
    const b=shells.findIndex(s=>s.t>5);if(b<0)return;const s=shells[b],q=SKYS[side||0],r=rnd(6,11);
    s.t=-1.1;s.p.set(rnd(q[0],q[1]),rnd(q[2],q[3]),rnd(q[4],q[5]));s.c.setHSL(pick([.11,.0,.58,.35,.83,.13]),1,.6);s.w=Math.random()<.4;
    for(let i=0;i<FN;i++){const u=rnd(-1,1),a=rnd(0,6.283),k=Math.sqrt(1-u*u),v=r*(s.w?rnd(.3,1):rnd(.86,1)),j=(b*FN+i)*3;fwV[j]=k*Math.cos(a)*v;fwV[j+1]=u*v;fwV[j+2]=k*Math.sin(a)*v;}
    fwk.visible=true;
  }
  function fwTick(dt){
    if(!fwk.visible)return;let any=false;
    shells.forEach((s,b)=>{
      if(s.t>5)return;const was=s.t;s.t+=dt;any=true;
      if(was<0&&s.t>=0){flash=Math.min(1,flash+.55);flashC.copy(s.c);}
      const up=s.t<0,e=up?0:(1-Math.exp(-2.1*s.t))/2.1*2.1,k=up?1:Math.max(0,1-s.t/3.6);
      for(let i=0;i<FN;i++){const j=(b*FN+i)*3,tw=up?(i<14?1-i/14:0):k*k*(s.t>1.6&&(i*7+Math.floor(s.t*18))%3===0?.2:1)*2.4;
        if(up){fwP[j]=s.p.x;fwP[j+1]=s.p.y+s.t*14-i*.22;fwP[j+2]=s.p.z;fwC[j]=1.4*tw;fwC[j+1]=.9*tw;fwC[j+2]=.4*tw;}
        else{fwP[j]=s.p.x+fwV[j]*e;fwP[j+1]=s.p.y+fwV[j+1]*e-1.5*s.t*s.t*.55;fwP[j+2]=s.p.z+fwV[j+2]*e;fwC[j]=s.c.r*tw;fwC[j+1]=s.c.g*tw;fwC[j+2]=s.c.b*tw;}}
    });
    fwG.attributes.position.needsUpdate=fwG.attributes.color.needsUpdate=true;if(!any)fwk.visible=false;
  }

  /* ---- THE SLEIGH (Simon, 2026-12-30: "en arrivant en traîneau et en le garant sur le parking") ----
     Four pairs of reindeer and Rudolph, in the one bay of the car park that is empty: right in front
     of the door, between the hatchback and the ICE CUBE van. It comes over the roof of the café and
     leaves over the street. Everything runs on two curves; each row of the team is on the same curve,
     further along, which is what makes them dive, flatten out and climb one after the other. */
  const bag=()=>{const P=[],N=[],C=[],I=[];return {add(g,c,m){const q=g.index?g:g.clone(),p=q.attributes.position,n=q.attributes.normal,o=P.length/3,fn=typeof c==="function",k=fn?new THREE.Color():srgbL(c),nm=m&&new THREE.Matrix3().getNormalMatrix(m),v=V3(0,0,0);
      for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(m)v.applyMatrix4(m);P.push(v.x,v.y,v.z);if(fn)c(v,k);v.fromBufferAttribute(n,i);if(m)v.applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(k.r,k.g,k.b);}
      if(q.index)for(let i=0;i<q.index.count;i++)I.push(q.index.getX(i)+o);else for(let i=0;i<p.count;i++)I.push(i+o);g.dispose();return this;},
    geo(){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g;}};};
  const mv=(x,y,z,rx,ry,rz,sx,sy,sz)=>new THREE.Matrix4().compose(V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),V3(sx||1,sy||sx||1,sz||sx||1));
  /* a skin over rings: Q = [x,y,z, half height, half width] */
  function loft(Q,n){
    const C=new THREE.CatmullRomCurve3(Q.map(q=>V3(q[0],q[1],q[2]))),H=(Q.length-1)*4,pos=[],idx=[];
    for(let i=0;i<=H;i++){const f=i/H*(Q.length-1),j=Math.min(Q.length-2,Math.floor(f)),k=f-j,c=C.getPoint(i/H),t=C.getTangent(i/H),w=V3(0,0,1);w.addScaledVector(t,-t.z).normalize();const u=w.clone().cross(t),a=mix(Q[j][3],Q[j+1][3],k),b=mix(Q[j][4],Q[j+1][4],k);
      for(let s=0;s<=n;s++){const e=s/n*6.2832,y=Math.cos(e)*a,z=Math.sin(e)*b;pos.push(c.x+u.x*y+w.x*z,c.y+u.y*y+w.y*z,c.z+u.z*y+w.z*z);}}
    for(let i=0;i<H;i++)for(let s=0;s<n;s++){const a=i*(n+1)+s,b=a+n+1;idx.push(a,a+1,b,b,a+1,b+1);}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;}
  const tube=(P,r,n)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>V3(p[0],p[1],p[2]))),n||28,r,8,false);
  const lampM=(r,g,b)=>new THREE.MeshBasicMaterial({color:new THREE.Color(r,g,b),fog:false});
  const team=new THREE.Group(),sleigh=new THREE.Group();team.visible=false;EXTRA.add(team);team.add(sleigh);
  {
    const red=std(0x8a0d16,.32,0,{envMapIntensity:.9,emissive:srgbL(0x3a0408),emissiveIntensity:.55,side:THREE.DoubleSide}),inside=std(0x4a1a12,.85,0,{side:THREE.DoubleSide}),gold=std(0xd9a441,.28,.9,{envMapIntensity:1.5,emissive:srgbL(0x6a4410),emissiveIntensity:.5});
    const TOPL=[[-1.16,1.36],[-.98,1.30],[-.70,1.08],[-.32,.86],[.10,.76],[.48,.80],[.80,.98],[1.06,1.20]],LOW=[[1.06,1.20],[1.13,.98],[1.02,.66],[.74,.42],[.2,.33],[-.5,.32],[-.92,.42],[-1.16,.78],[-1.20,1.14],[-1.16,1.36]];
    const sh=new THREE.Shape();sh.moveTo(TOPL[0][0],TOPL[0][1]);sh.splineThru(TOPL.slice(1).map(p=>new THREE.Vector2(p[0],p[1])));sh.splineThru(LOW.slice(1).map(p=>new THREE.Vector2(p[0],p[1])));
    for(const s of[-1,1])sleigh.add(mesh(new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:14}),red,[0,0,s*.50-.015]));
    const L=new THREE.CatmullRomCurve3(LOW.map(p=>V3(p[0],p[1],0))),pos=[],idx=[];for(let i=0;i<=48;i++){const p=L.getPoint(i/48);pos.push(p.x,p.y,-.5,p.x,p.y,.5);if(i<48)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
    const hg=new THREE.BufferGeometry();hg.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));hg.setIndex(idx);hg.computeVertexNormals();sleigh.add(mesh(hg,red));
    sleigh.add(mesh(new THREE.BoxGeometry(1.5,.03,.98),inside,[.05,.40,0]),mesh(new THREE.BoxGeometry(.50,.46,.96),inside,[-.16,.63,0]),mesh(new THREE.BoxGeometry(.10,.62,.96),inside,[-.44,.98,0]));
    const G=bag();
    for(const s of[-1,1]){
      G.add(tube(TOPL.map(p=>[p[0],p[1]+.012,s*.50]),.020,40),0xd9a441);
      G.add(tube([[1.06,1.20,s*.5],[1.16,1.30,s*.5],[1.27,1.25,s*.5],[1.27,1.13,s*.5],[1.18,1.10,s*.5],[1.17,1.18,s*.5]],.017,26),0xd9a441);
      G.add(tube([[-1.16,1.36,s*.5],[-1.24,1.47,s*.5],[-1.37,1.44,s*.5],[-1.38,1.32,s*.5],[-1.29,1.28,s*.5],[-1.27,1.36,s*.5]],.017,26),0xd9a441);
      G.add(tube([[-1.36,.05,s*.42],[-.7,.024,s*.42],[.2,.024,s*.42],[.95,.03,s*.42],[1.36,.13,s*.42],[1.56,.40,s*.42],[1.48,.68,s*.42],[1.30,.70,s*.42],[1.27,.56,s*.42]],.024,60),0xd9a441);
      for(const x of[-.85,-.05,.72])G.add(tube([[x-.10,.03,s*.42],[x-.03,.20,s*.44],[x,.42,s*.47]],.015,10),0xd9a441),G.add(tube([[x+.14,.03,s*.42],[x+.06,.20,s*.44],[x,.42,s*.47]],.015,10),0xd9a441);
      G.add(tube([[-.72,.62,s*.535],[-.45,.80,s*.535],[-.18,.62,s*.535],[-.42,.50,s*.535],[-.30,.62,s*.535]],.010,30),0xd9a441);G.add(tube([[.76,.64,s*.535],[.48,.72,s*.535],[.24,.56,s*.535],[.44,.46,s*.535],[.42,.58,s*.535]],.010,30),0xd9a441);
    }
    const gm=gold.clone();sleigh.add(mesh(G.geo(),gm));
    /* the sack of presents behind the seat, and three that would not fit */
    const sg=new THREE.SphereGeometry(.36,28,22),p=sg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.36,a=Math.atan2(p.getZ(i),p.getX(i)),k=(y>.35?1-.55*Math.pow((y-.35)/.65,1.2):1+.05*Math.sin(a*5+y*3))*(1+.02*Math.sin(a*11));p.setX(i,p.getX(i)*k*.86);p.setZ(i,p.getZ(i)*k*1.15);p.setY(i,p.getY(i)*(y>.3?1.3:1));}sg.computeVertexNormals();
    sleigh.add(mesh(sg,std(0x5f4229,.95,0,{emissive:srgbL(0x2a1a0c),emissiveIntensity:.35}),[-.78,.86,.02]));
    for(const q of[[0x1f5f8a,-.80,1.20,.30,.2],[0xb01c2a,-.86,1.22,-.28,-.3],[0x2f7a3e,-.62,1.24,-.06,.5]]){const b=mesh(new THREE.BoxGeometry(.2,.2,.2),std(q[0],.6,0,{emissive:srgbL(q[0]),emissiveIntensity:.12}),[q[1],q[2],q[3]]),r=mesh(new THREE.BoxGeometry(.206,.206,.04),gold),r2=mesh(new THREE.BoxGeometry(.04,.206,.206),gold);b.rotation.set(.2,q[4],.15);b.add(r,r2);sleigh.add(b);}
    /* lanterns on the dash, small bulbs along the sides */
    const B=bag();for(const s of[-1,1])for(let i=0;i<13;i++){const c=new THREE.SplineCurve(TOPL.map(p=>new THREE.Vector2(p[0],p[1]))).getPoint((i+.5)/13);B.add(new THREE.SphereGeometry(.016,8,6),0xffffff,mv(c.x,c.y-.045,s*.535));}
    sleigh.add(new THREE.Mesh(B.geo(),lampM(2.6,1.7,.7)));
    for(const s of[-1,1]){sleigh.add(mesh(new THREE.CylinderGeometry(.042,.042,.10,10),lampM(3.2,1.9,.75),[1.10,1.40,s*.42],false),mesh(new THREE.ConeGeometry(.062,.05,10),gold,[1.10,1.475,s*.42]),mesh(new THREE.CylinderGeometry(.052,.052,.02,10),gold,[1.10,1.34,s*.42]));}
  }
  /* a reindeer: one skin from the rump to the muzzle, two lengths of leg that swing */
  const deerG=(()=>{const D=bag(),coat=0x4b3728,bone=0x8f7a5c;
    /* the coat: brown on the back, darker under, a pale neck and mane, and never one flat colour */
    const cB=srgbL(0x4b3728),cD=srgbL(0x2e211a),cP=srgbL(0x9a8c78),fur=(v,k)=>{const n=.5+.5*Math.sin(v.x*41+Math.sin(v.y*33)*2.1)*Math.sin(v.y*57+v.z*49),q=smooth01(.24,.50,v.x+(v.y-1)*.25+.05*Math.sin(v.y*40+v.z*30));
      k.copy(cB).lerp(cD,clamp2(0,1,(.93-v.y)*3.2)).lerp(cP,q*.92).multiplyScalar(.80+.40*n);};
    D.add(loft([[-.64,.94,0,.05,.04],[-.57,.95,0,.17,.14],[-.36,.94,0,.215,.175],[-.02,.90,0,.225,.185],[.24,.92,0,.230,.18],[.42,.98,0,.205,.155],[.55,1.07,0,.165,.120],[.67,1.20,0,.125,.090],[.77,1.34,0,.095,.072],[.83,1.42,0,.080,.062]],20),fur);
    D.add(loft([[.76,1.42,0,.05,.045],[.82,1.44,0,.086,.068],[.92,1.42,0,.078,.058],[1.02,1.38,0,.058,.045],[1.10,1.35,0,.048,.040],[1.15,1.335,0,.03,.028],[1.165,1.33,0,.004,.004]],14),0x3d2c20);
    D.add(new THREE.SphereGeometry(.03,10,8),0x17120f,mv(1.152,1.352,0,0,0,0,.8,.8,1.1));D.add(new THREE.SphereGeometry(.07,10,8),0xb5aa98,mv(-.645,.99,0,0,0,.5,.7,1.2,.6));D.add(new THREE.SphereGeometry(.12,12,8),0xa3968a,mv(-.575,.93,0,0,0,0,.72,1.15,1.05));
    for(const s of[-1,1]){
      D.add(new THREE.SphereGeometry(.014,8,6),0x050404,mv(.895,1.455,s*.053));D.add(new THREE.SphereGeometry(.05,10,8),coat,mv(.765,1.475,s*.105,s*.5,s*.5,-.2,.65,.32,1.4));
      const T=(P,r0,r1)=>D.add(loft(P.map((p,i)=>{const r=mix(r0,r1,i/(P.length-1));return [p[0],p[1],s*p[2],r,r];}),7),bone);
      T([[.83,1.49,.035],[.74,1.63,.11],[.67,1.80,.19],[.72,1.98,.25],[.86,2.12,.24]],.017,.006);T([[.80,1.55,.06],[.92,1.63,.07],[1.02,1.74,.055]],.012,.005);T([[.685,1.76,.17],[.60,1.88,.17],[.59,1.99,.15]],.010,.005);T([[.69,1.90,.23],[.78,1.98,.30],[.80,2.09,.33]],.010,.004);T([[.76,2.03,.25],[.74,2.14,.22],[.78,2.22,.19]],.009,.004);
    }
    /* harness: collar, girth, bells */
    D.add(new THREE.TorusGeometry(.170,.020,8,26),0x8a0d16,mv(.50,1.02,0,0,Math.PI/2,.0,.88,1.12,1));D.add(new THREE.TorusGeometry(.212,.013,8,26),0x8a0d16,mv(.10,.905,0,0,Math.PI/2,0,.90,1.10,1));
    for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.42;D.add(new THREE.SphereGeometry(.020,8,6),0xf0b84a,mv(.535,1.02+Math.sin(a)*.195,Math.cos(a)*.155));}
    return D.geo();})();
  const legG=(l,a,b,c1,hoof)=>{const D=bag();D.add(new THREE.CylinderGeometry(a,b,l,9,1).translate(0,-l/2,0),c1);D.add(new THREE.SphereGeometry(b*1.12,8,6),c1,mv(0,-l,0));if(hoof)D.add(new THREE.CylinderGeometry(.030,.044,.06,9),0x17120f,mv(.012,-l+.008,0));return D.geo();};
  const DEER=[];for(let i=0;i<4;i++)for(const s of[-1,1])DEER.push([2.45+i*1.5,s*.41,rnd(0,6.3)]);DEER.push([2.45+6,0,rnd(0,6.3)]);
  const hide=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0,envMapIntensity:.5,emissive:srgbL(0x2a1c12),emissiveIntensity:.35}),inst=(g,m,n)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);team.add(o);return o;};
  const dBody=inst(deerG,hide,9),dUp=inst(legG(.38,.070,.036,0x402e22),hide,36),dLow=inst(legG(.40,.034,.024,0x5d4d3f,true),hide,36),rein=inst(new THREE.CylinderGeometry(.008,.008,1,5),std(0x7a1018,.6,0,{emissive:srgbL(0x3a0408),emissiveIntensity:.5}),18);
  const nose=mesh(new THREE.SphereGeometry(.036,12,10),lampM(5,.35,.18),null,false),noseGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color:0xff2a12,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));noseGlow.scale.setScalar(.36);team.add(nose,noseGlow);
  const shade=[];for(let i=0;i<6;i++){const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:dot,color:0,transparent:true,opacity:0,depthWrite:false}));o.scale.set(i?1.9:3.4,1,i&&i<5?1.7:i?1:1.8);o.renderOrder=1;team.add(o);shade.push(o);}

  team.traverse(o=>{if(o.material)o.material.fog=false;});       /* the haze swallowed it at fifty metres */

  /* gold dust behind it */
  const DN=260,duP=new Float32Array(DN*3).fill(-90),duC=new Float32Array(DN*3),du=[];let duI=0,duT=0;for(let i=0;i<DN;i++)du.push({t:9,v:V3(0,0,0)});
  const duG=new THREE.BufferGeometry();duG.setAttribute("position",new THREE.BufferAttribute(duP,3));duG.setAttribute("color",new THREE.BufferAttribute(duC,3));
  const dust=new THREE.Points(duG,new THREE.PointsMaterial({map:dot,size:.30,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));dust.frustumCulled=false;dust.visible=false;EXTRA.add(dust);

  const BAYX=13.05,BAYZ=-.47,GY=.064;
  const route=(P,x0)=>{const C=new THREE.CatmullRomCurve3(P.map(p=>V3(p[0],p[1]+GY,p[2])),false,"centripetal");C.arcLengthDivisions=900;const L=C.getLength();let a=0,b=1;for(let i=0;i<40;i++){const m=(a+b)/2;if(C.getPointAt(m).x<x0)a=m;else b=m;}return {C,L,s:a*L};};
  const COME=route([[-58,45,1],[-36,31,-.4],[-17,19.5,-1.1],[-4,11.2,-1.1],[4.4,5.9,-.6],[8.2,3.35,BAYZ],[10.7,1.05,BAYZ],[12.1,.14,BAYZ],[13.2,0,BAYZ],[16,0,BAYZ],[20,0,BAYZ],[24,0,BAYZ]],BAYX),
    LEAVE=route([[10,0,BAYZ],[13,0,BAYZ],[17,0,BAYZ],[21,.05,BAYZ],[24.5,1.1,BAYZ],[28.5,4.6,-.2],[33,10.5,.6],[38,18,2.5],[44,27,6],[52,38,12],[60,49,20]],BAYX);
  const V_IN=9.5,T_IN=3.4,FLY_IN=COME.s/V_IN+T_IN/2,A_OUT=2.3,V_OUT=12.5;      /* seconds from the first glimpse to the bay */
  const FLY_OUT=(()=>{const D=LEAVE.L-10-LEAVE.s,t=V_OUT/A_OUT;return t+(D-A_OUT*t*t/2)/V_OUT;})();
  const ride={mode:"gone",t:0,s:0,v:0,gait:0,on:false,
    come(){this.mode="in";this.t=0;team.visible=true;},
    park(){this.mode="parked";this.v=0;this.s=COME.s;team.visible=true;},
    go(){this.mode="out";this.t=0;this.s=LEAVE.s;this.v=0;},
    get left(){return this.mode==="in"?FLY_IN-this.t:0;}};
  const _rp=V3(0,0,0),_rt=V3(0,0,0),_re=new THREE.Euler(),_rq=new THREE.Quaternion(),_rm=new THREE.Matrix4(),_ra=new THREE.Matrix4(),_rs=V3(1,1,1),_ro=V3(0,0,0),_yq=new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),Math.PI/2),_up=V3(0,1,0);
  const pose=(R,s,wob,out,q)=>{const u=clamp2(0,1,s/R.L);R.C.getPointAt(u,out);R.C.getTangentAt(u,_rt);out.y+=wob;q.setFromEuler(_re.set(0,Math.atan2(-_rt.z,_rt.x),Math.asin(clamp2(-1,1,_rt.y)),"YZX"));return out;};
  const nodes=[];for(let i=0;i<12;i++)nodes.push(V3(0,0,0));
  function rideTick(dt,t){
    dustTick(dt);
    if(ride.mode==="gone")return;
    let R=COME;ride.t+=dt;
    if(ride.mode==="in"){const l=FLY_IN-ride.t,d=l<=0?0:l<T_IN?V_IN*l*l/(2*T_IN):V_IN*(l-T_IN/2),was=ride.s;ride.s=COME.s-d;ride.v=ride.t<dt*1.5?V_IN:(ride.s-was)/Math.max(dt,.001);if(l<=0)ride.park();}
    else if(ride.mode==="out"){R=LEAVE;ride.v=Math.min(V_OUT,A_OUT*ride.t);ride.s+=ride.v*dt;if(ride.s>LEAVE.L-10){ride.mode="gone";team.visible=false;return;}}
    ride.gait+=dt*(ride.v>.15?4.5+ride.v*.75:ride.going>.03?4.2:0);
    pose(R,ride.s,0,_rp,_rq);const air=clamp2(0,1,(_rp.y-GY-.25)/2);
    sleigh.position.copy(_rp);sleigh.position.y+=Math.sin(t*1.7)*.10*air;sleigh.quaternion.copy(_rq);sleigh.rotateX(Math.sin(t*1.1)*.05*air);sleigh.updateMatrixWorld(true);
    shade[0].position.set(_rp.x,GY+.012,_rp.z);shade[0].material.opacity=.75*(1-clamp2(0,1,(_rp.y-GY)/1.2));
    if(_rp.y-GY>.4){duT+=dt*70;while(duT>1){duT--;const i=duI++%DN,q=du[i];_ro.set(rnd(-1.6,-1.1),rnd(.1,1),rnd(-.5,.5));sleigh.localToWorld(_ro);duP[i*3]=_ro.x;duP[i*3+1]=_ro.y;duP[i*3+2]=_ro.z;q.t=0;q.d=rnd(1.2,2.6);q.v.set(rnd(-.3,.3),rnd(-.5,.1),rnd(-.3,.3));dust.visible=true;}}
    /* the team */
    const all=clamp2(0,1,ride.v/2.2);let n=0,going=0;if(ride.mode==="in"&&_rp.y-GY<.30&&ride.v>.9&&(ride.sp=(ride.sp||0)-dt)<0){ride.sp=.055;for(const z of[-.42,.42])puff(V3(_rp.x-.9+rnd(-.5,.5),GY+.05,_rp.z+z+rnd(-.1,.1)),V3(-ride.v*.10+rnd(-.3,.3),rnd(.5,1.2),rnd(-.7,.7)+z),.13,rnd(.7,1.1),.42);}
    DEER.forEach((d,i)=>{const run=d[3]=Math.max(all,(d[3]||0)-dt/(.45+.22*((i*5)%9)));going=Math.max(going,run);      /* the last one is still stamping when the first has long stopped */
      const row=i>>1,ph=ride.gait+d[2]*.35+row*.9;pose(R,ride.s+d[0],0,_rp,_rq);const ai=clamp2(0,1,(_rp.y-GY-.2)/2);
      if(i%2===0){const o=shade[row+1];o.position.set(_rp.x,GY+.012,_rp.z);o.material.opacity=.6*(1-clamp2(0,1,(_rp.y-GY)/1.2));}
      const nod=run*.07*Math.sin(ph)+(1-run)*.012*Math.sin(t*.9+d[2]*3),hop=run*.05*Math.abs(Math.sin(ph))+ai*.10*Math.sin(t*1.9+d[2]);
      _ro.set(0,hop,d[1]).applyQuaternion(_rq);_rp.add(_ro);_rq.multiply(_q.setFromEuler(_re.set(0,(1-run)*.05*Math.sin(t*.31+d[2]*2),nod,"YZX")));
      _rm.compose(_rp,_rq,_rs);dBody.setMatrixAt(i,_rm);
      if(i===8){nose.position.set(1.166,1.352,0).applyMatrix4(_rm);noseGlow.position.set(1.23,1.352,0).applyMatrix4(_rm);noseGlow.material.opacity=.34+.12*Math.sin(t*3);}
      nodes[i<8?2+i:10].set(.12,1.13,i<8?Math.sign(d[1])*.02:-.16).applyMatrix4(_rm);if(i===8)nodes[11].set(.12,1.13,.16).applyMatrix4(_rm);
      for(let k=0;k<4;k++){
        const fr=k<2,sd=k%2?1:-1,q=ph+(fr?0:2.5)+(sd>0?.55:0),stamp=!fr||i%3||run>.05?0:Math.max(0,Math.sin(t*.55+d[2]*4)-.94)*9;
        const a=(fr?.04:.20)+run*(fr?.62:.55)*Math.sin(q)+stamp*.5,b=(fr?-.03:-.36)-run*(fr?.95:.7)*Math.max(0,Math.sin(q+(fr?1.35:1.1)))-stamp;
        _ra.makeRotationZ(a);_ra.setPosition(fr?.34:-.42,fr?.82:.83,sd*(fr?.095:.105));_ra.premultiply(_rm);dUp.setMatrixAt(n,_ra);
        dLow.setMatrixAt(n++,_ra.multiply(_LZ.makeRotationZ(b).setPosition(0,-.38,0)));
      }
    });
    nodes[0].set(.92,1.12,-.16).applyMatrix4(sleigh.matrixWorld);nodes[1].set(.92,1.12,.16).applyMatrix4(sleigh.matrixWorld);
    for(let i=0;i<18;i++){const a=nodes[i<10?i:i-10],b=i<10?nodes[i+2]:null;
      if(b){_ro.subVectors(b,a);const l=_ro.length();_rq.setFromUnitVectors(_up,_ro.divideScalar(l||1));_rm.compose(_rt.addVectors(a,b).multiplyScalar(.5),_rq,_rs.set(1,l,1));_rs.set(1,1,1);}else _rm.makeScale(0,0,0);rein.setMatrixAt(i,_rm);}
    ride.going=going;for(const o of[dBody,dUp,dLow,rein])o.instanceMatrix.needsUpdate=true;
    if(ride.on){santa.rig.root.quaternion.copy(sleigh.quaternion).multiply(_yq);santa.rig.root.position.copy(sleigh.localToWorld(_ro.set(-.10,.395+santa.rootY,0)));santa.rig.root.updateMatrixWorld(true);}
    if(smoking&&ride.mode!=="parked")for(const a of[charles,lea,sim])if(a.there)a.gazeLock={obj:sleigh};
  }
  const _LZ=new THREE.Matrix4();
  function dustTick(dt){if(!dust.visible)return;let any=false;for(let i=0;i<DN;i++){const q=du[i];if(q.t>q.d)continue;q.t+=dt;any=true;const k=Math.max(0,1-q.t/q.d),w=k*k*((i*7+Math.floor(q.t*14))%4?1.9:.4);duP[i*3]+=q.v.x*dt;duP[i*3+1]+=q.v.y*dt;duP[i*3+2]+=q.v.z*dt;duC[i*3]=1.0*w;duC[i*3+1]=.66*w;duC[i*3+2]=.24*w;}duG.attributes.position.needsUpdate=duG.attributes.color.needsUpdate=true;if(!any)dust.visible=false;}

  /* confetti: thrown at midnight, and they stay on the floor */
  const CN=1100,conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.022,.014),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.7}),CN),cf=[];
  conf.frustumCulled=false;conf.visible=false;EXTRA.add(conf);
  for(let i=0;i<CN;i++){cf.push({p:V3(0,-1,0),v:V3(0,0,0),r:rnd(0,6.3),w:rnd(4,11),a:rnd(0,6.3),z:pick([.62,1,1,1.75]),down:true});conf.setColorAt(i,_c.setHex(pick([0xffc23a,0xff3b4e,0x38b6ff,0x4ad86a,0xffffff,0xd66bff])).convertSRGBToLinear());conf.setMatrixAt(i,_m.makeScale(0,0,0));}
  let confOn=false;
  function burst(n){conf.visible=confOn=true;let k=0;for(const c of cf){if(k>=n)break;if(!c.down)continue;k++;c.down=false;const l=Math.random()<.5;c.p.set(l?rnd(-2.4,-1.4):rnd(3.4,5.8),rnd(2.5,3.0),rnd(-2.6,2.8));if(Math.random()<.5)c.p.set(rnd(-2.4,6),rnd(2.7,3.1),rnd(-3,3));c.v.set(rnd(-1,1),rnd(0,.9),rnd(-1,1));}}
  function confTick(dt,t){
    if(!confOn)return;let any=false;
    for(let i=0;i<CN;i++){const c=cf[i];if(c.down)continue;any=true;
      c.v.x*=1-1.2*dt;c.v.z*=1-1.2*dt;c.v.y=Math.max(-.62,c.v.y-1.6*dt);c.p.addScaledVector(c.v,dt);c.p.x+=Math.sin(t*2.2+c.a)*.12*dt;{const x=c.p.x-1.4,z=c.p.z-.2,q=.34*Math.min(1,c.p.y)*dt;c.p.x-=z*q;c.p.z+=x*q;}c.r+=c.w*dt;      /* they turn round the room together */
      if(c.p.y<.012){c.p.y=.006+i*2e-6;c.down=true;_e.set(-Math.PI/2,0,c.a);}else _e.set(c.r,c.a,c.r*.7);
      conf.setMatrixAt(i,_m.compose(c.p,_q.setFromEuler(_e),_s.set(c.z,c.z,1)));}
    conf.instanceMatrix.needsUpdate=true;if(!any)confOn=false;
  }
  /* paper streamers: thrown over the table, they unroll as they come down */
  const RN=30,ribbon=(()=>{const n=44,P=[],I=[];for(let i=0;i<=n;i++){const u=i/n,a=u*26,q=.028+.018*u,y=-u*.62;P.push(Math.cos(a)*q,y,Math.sin(a)*q,Math.cos(a)*q,y-.013,Math.sin(a)*q);if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3);}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;})(),
    rib=new THREE.InstancedMesh(ribbon,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.75}),RN),rb=[];rib.frustumCulled=false;rib.visible=false;EXTRA.add(rib);
  for(let i=0;i<RN;i++){rb.push({t:99,p:V3(0,-3,0),v:V3(0,0,0),a:rnd(0,6.3),w:rnd(-3,3)});rib.setColorAt(i,_c.setHex([0xffc23a,0xff3b4e,0x38b6ff,0x4ad86a,0xffffff,0xd66bff][i%6]).convertSRGBToLinear());rib.setMatrixAt(i,_m.makeScale(0,0,0));}
  function streamers(n){rib.visible=true;let k=0;for(const c of rb){if(k>=n)break;if(c.t<14)continue;k++;const l=Math.random()<.5;c.t=-rnd(0,.8);c.p.set(l?rnd(-2.2,-1):rnd(2.6,4.2),rnd(1.7,2.1),rnd(-1.8,2.2));c.v.set((l?1:-1)*rnd(1.2,2.8),rnd(1.2,2.4),rnd(-.8,.8));}}
  function ribTick(dt){
    if(!rib.visible)return;let any=false;
    for(let i=0;i<RN;i++){const c=rb[i];if(c.t>=14)continue;any=true;c.t+=dt;if(c.t<0)continue;
      const long=smooth01(0,.9,c.t),end=1-smooth01(11,14,c.t),lie=c.p.y<=.03;
      if(!lie){c.v.x*=Math.exp(-dt*1.3);c.v.z*=Math.exp(-dt*1.3);c.v.y=Math.max(-.85,c.v.y-3.4*dt);c.p.addScaledVector(c.v,dt);c.a+=c.w*dt;if(c.p.y<.03)c.p.y=.03;}
      const f=smooth01(.60,.03,c.p.y);_e.set(f*1.45,c.a,.25*Math.sin(c.t*2.2+i)*(1-f));rib.setMatrixAt(i,_m.compose(c.p,_q.setFromEuler(_e),_s.set(end,Math.max(.02,long*end*(1-.25*f)),end)));}
    rib.instanceMatrix.needsUpdate=true;if(!any)rib.visible=false;
  }

  /* ---------------- THE SCREENS AND THE SLATE ---------------- */
  const RESO=FR?["Charles : arrêter de fumer (demain)","Léa : trouver quelqu’un qui finit une partie","Simon : dire non à un ticket. Un seul.","Florence : ne plus dessiner de cœurs dans la mousse","Le père Noël : télétravail le 24","Le livreur : un pantalon"]
    :["Charles: quit smoking (tomorrow)","Léa: find someone who finishes a game","Simon: say no to one ticket. Just one.","Florence: no more hearts in the foam","Santa: work from home on the 24th","The courier: trousers"];
  const pad=n=>String(n).padStart(2,"0"),clockText=()=>{const s=Math.max(0,Math.ceil(left())),h=Math.floor(s/3600);return (h?h+":"+pad(Math.floor(s/60)%60):Math.floor(s/60)%60)+":"+pad(s%60);};
  const tvC=TV.tex.image,tvX=TV.tex.image.getContext("2d"),tvTex=TV.tex;let tvSec=-1;
  drawTV=()=>{};updateTV=function(){
    const s=Math.ceil(left());if(s===tvSec)return;tvSec=s;
    if(TV.screenMats&&TV.screenMats[0].map!==tvTex)TV.screenMats.forEach(m=>{m.map=tvTex;m.needsUpdate=true;});
    const x=tvX,w=tvC.width,h=tvC.height,g=x.createLinearGradient(0,0,w,h),over=s<=0,hue=over?Math.floor((-s*47)%360):0;
    x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;g.addColorStop(0,over?`hsl(${hue},70%,26%)`:"#1a1030");g.addColorStop(1,over?`hsl(${(hue+90)%360},70%,16%)`:"#3a1420");x.fillStyle=g;x.fillRect(0,0,w,h);
    const R=rng(7);for(let i=0;i<70;i++){x.fillStyle=`rgba(255,${200+R()*50|0},${120+R()*120|0},${.15+.5*R()})`;x.beginPath();x.arc(R()*w,(R()*h+(over?-s*9:-s*2)%h+h)%h,1+R()*2.4,0,7);x.fill();}
    x.textAlign="center";x.fillStyle="#ffe2a0";
    if(over){x.font=`700 ${h*.40}px 'Space Grotesk',sans-serif`;x.fillText("2027",w/2,h*.60);x.font=`600 ${h*.12}px 'Caveat',cursive`;x.fillStyle="#fff";x.fillText(T("Bonne année !","Happy New Year!"),w/2,h*.80);}
    else{x.font=`600 ${h*.10}px 'Space Grotesk',sans-serif`;x.fillText(T("2027 DANS","2027 IN"),w/2,h*.27);x.fillStyle="#fff";const u=s<=60?String(s):clockText();x.font=`700 ${h*(s<=60?.52:.27)}px 'Space Grotesk',sans-serif`;x.fillText(u,w/2,h*(s<=60?.74:.60));}
    if(!over||s<-30){x.fillStyle="rgba(0,0,0,.45)";x.fillRect(0,h*.87,w,h*.13);x.fillStyle="#ffdca0";x.font=`500 ${h*.062}px 'Inter',sans-serif`;x.fillText(RESO[Math.floor(Math.abs(s)/12)%RESO.length],w/2,h*.955,w*.95);}
    tvTex.needsUpdate=true;
  };
  drawCarte=function(x){
    const L=FR?[["Champagne","2027 €"],["Huîtres (sans perle)","3,5 €"],["Une partie de cartes avec Léa","offert"],["Une partie de cartes avec Charles","si vous le trouvez"],["Café du 1er janvier, format seau","5 €"]]
      :[["Champagne","€ 2027"],["Oysters (no pearl)","€ 3.5"],["A game of cards with Léa","free"],["A game of cards with Charles","if you find him"],["1 January coffee, bucket size","€ 5"]];
    x.save();x.textAlign="center";x.fillStyle=MENU_INK;x.font="600 104px 'Caveat',cursive";x.fillText(T("Menu du réveillon","New Year’s Eve menu"),MENU_W/2,170);
    x.strokeStyle="rgba(202,168,124,.55)";x.lineWidth=3;x.beginPath();x.moveTo(MENU_W/2-300,205);x.lineTo(MENU_W/2+300,205);x.stroke();
    L.forEach((l,i)=>{const y=305+i*92;x.font="500 58px 'Space Grotesk',sans-serif";x.textAlign="left";x.fillStyle=MENU_INK;x.fillText(l[0],190,y);x.textAlign="right";x.fillStyle=MENU_GOLD;x.fillText(l[1],MENU_W-190,y);});
    x.restore();};
  drawMenu();if(VC.fontsReady&&VC.fontsReady.then)VC.fontsReady.then(()=>drawMenu());

  /* ---------------- MIDNIGHT SOMEWHERE ELSE ---------------- */
  const CITIES={11:["aux îles Kiribati","in Kiribati"],12:["à Auckland","in Auckland"],14:["à Sydney","in Sydney"],16:["à Tokyo","in Tokyo"],17:["à Hong Kong","in Hong Kong"],18:["à Bangkok","in Bangkok"],19:["à Dacca","in Dhaka"],21:["à Dubaï","in Dubai"],22:["à Moscou","in Moscow"],23:["à Athènes","in Athens"],1:["à Londres","in London"],2:["aux Açores","in the Azores"],4:["à Rio","in Rio"],6:["à New York","in New York"]};
  let hourWas=new Date(now()).getHours();
  function elsewhere(){
    const d=new Date(now()),h=d.getHours();if(h===hourWas)return;hourWas=h;const c=CITIES[h];
    if(!c||Math.abs(left())>86400)return;
    say(T("Il est minuit "+c[0]+". Bonne année là-bas !","It is midnight "+c[1]+". Happy New Year over there!"),16);
    for(let i=0;i<4;i++)setTimeout(()=>shell(),i*900);
    for(const a of[standA,standB,standC])react(a,"enthusiastic",4);
  }

  /* ---------------- THE CAMERAS ----------------
     A television nobody watches all the time: calm fixed frames that drift a hand's
     width, a dip to black between two of them, twelve to twenty seconds each. */
  const A=(p,l,f,o)=>Object.assign({p,l,f,d:[14,20],w:1},o||{});
  const both=()=>playing,alone=()=>!playing&&!rolling&&!together&&lea.sat,smokes=()=>smoking&&!together&&charles.nh.R===H.smoke,three=()=>together&&charles.there,rolls=()=>rolling;
  const SH={
    room:A([[5.0,1.72,2.6],[4.6,1.68,2.3]],[-.6,1.14,-2.2],50,{w:2}),
    west:A([[3.2,1.6,.55],[2.9,1.58,.45]],[-6,1.62,-.7],46,{w:1.4}),
    door:A([[-2.3,1.78,.45],[-1.9,1.72,.5]],[4.5,1.08,1.5],50,{w:1.6}),
    cards:A([[3.34,1.52,.00],[3.50,1.48,.08]],[2.98,1.02,1.98],46,{w:2.4,when:both}),
    lea:A([[3.75,1.26,.80],[3.60,1.24,.86]],[2.36,1.07,1.90],32,{w:1.6}),
    charles:A([[2.42,1.26,.86],[2.56,1.25,.90]],[3.80,1.08,1.72],32,{w:1.4,when:both}),
    empty:A([[1.36,2.02,3.22],[1.48,1.96,3.10]],[5.6,1.05,.95],42,{w:2,when:alone}),
    smoke:A([[10.0,1.58,1.25],[9.7,1.56,1.05]],[7.7,1.32,-.45],34,{w:3,when:smokes}),
    front:A([[11.7,1.66,-3.7],[11.0,1.62,-3.2]],[5.05,1.72,1.0],55,{w:1.3,e:1.5,g:.92,when:()=>ride.mode==="gone"}),
    lot:A([[20.6,2.5,-5.0],[20.0,2.4,-4.7]],[9.6,1.15,.15],48,{w:1.5,e:1.9,g:.8,when:()=>ride.mode==="parked"}),
    bar:A([[2.6,1.66,-1.1],[2.3,1.64,-1.2]],[-.4,1.28,-4.0],48,{w:1.6}),
    simon:A([[.5,1.32,2.3],[.36,1.32,2.2]],[-.25,1.12,-.95],38,{w:1.2,when:()=>!simOut}),
    tree:A([[4.35,1.35,.45],[4.45,1.32,.6]],[6.3,1.08,2.9],42,{w:1.2}),
    slate:A([[1.0,1.75,-.9],[1.15,1.78,-1.1]],[1.55,2.35,-4.7],40,{w:.6,d:[9,12]}),
    screen:A([[4.7,1.5,-2.4],[4.8,1.5,-2.5]],[5.95,1.6,-4.7],38,{w:.7,d:[8,11]}),
    over:A([[3.0,2.02,.98],[3.1,1.96,1.06]],[3.07,.84,1.84],36,{when:both}),
    roll:A([[2.72,1.40,.62],[2.84,1.36,.70]],[3.58,.98,1.72],36,{when:rolls}),rollHands:A([[2.98,1.20,1.30],[3.04,1.17,1.34]],[3.47,.90,1.76],24,{when:rolls}),rollFace:A([[2.62,1.30,1.30],[2.72,1.28,1.34]],[3.76,1.20,1.71],33,{when:rolls}),
    exit:A([[10.4,1.62,2.3],[10.1,1.6,2.0]],[7.5,1.2,.25],40,{when:()=>together}),
    trio:A([[9.95,1.60,1.55],[9.82,1.58,1.42]],[8.4,1.36,-.36],40,{when:three}),trioTwo:A([[9.28,1.53,1.12],[9.2,1.52,1.0]],[8.05,1.33,-.30],33,{when:three}),trioBack:A([[10.35,1.58,-2.0],[10.1,1.56,-1.85]],[8.3,1.22,-.25],40,{when:three}),
    trioSimon:A([[8.2,1.62,-1.75],[8.26,1.61,-1.68]],[8.96,1.53,-.36],37,{when:()=>three()&&sim.there}),trioIn:A([[5.5,1.52,-.9],[5.7,1.5,-.75]],[8.4,1.28,-.36],36,{when:three}),trioHands:A([[9.15,1.30,.95],[9.05,1.28,.88]],[8.3,1.16,-.32],25,{when:three}),
    /* only when asked for by name */
    sStreet:A([[9.75,1.62,1.75],[9.6,1.6,1.6]],[8.3,1.25,-2.6],46,{w:0}),sDoor:A([[3.05,1.62,-2.35],[3.35,1.58,-2.15]],[6.45,1.08,.95],46,{w:0}),sTreeFar:A([[2.05,1.55,.35],[2.3,1.52,.45]],[5.55,1.05,2.4],40,{w:0}),sTree:A([[4.35,1.5,.40],[4.45,1.45,.55]],[5.45,1.08,2.6],46,{w:0}),sBar:A([[4.05,1.52,-3.25],[3.95,1.5,-3.15]],[2.35,1.33,-2.35],46,{w:0}),
    sCards:A([[4.25,1.62,-.25],[4.0,1.6,-.1]],[3.1,1.16,2.3],42,{w:2.6,when:()=>santaAt==="cards"}),sBeer:A([[4.05,1.55,-3.0],[3.9,1.52,-3.1]],[2.4,1.36,-2.4],38,{w:2.6,when:()=>santaAt==="bar"}),sSimon:A([[-1.75,1.55,.85],[-1.6,1.52,1.0]],[1.0,1.24,-.35],42,{w:2.6,when:()=>santaAt==="simon"}),
    sSky:A([[17,1.5,-3],[17,1.5,-2.8]],[-10,14,-1],40,{e:1.35,g:.88,w:0,aim:[1,0,0]}),
    sLand:A([[21.4,1.9,-4.3],[21.2,1.8,-4.2]],[13,1,-.5],54,{e:1.9,g:.8,w:0,aim:[1.6,.75,0]}),sWalk:A([[8.45,1.62,-1.15],[8.5,1.6,-1.0]],[12.9,.95,.15],52,{w:0}),sTake:A([[9.7,1.55,-2.0],[9.8,1.5,-1.9]],[13,1,-.5],52,{e:1.9,g:.8,w:0,aim:[2.2,.9,0]}),
    cPour:A([[2.0,1.62,-2.0],[1.8,1.6,-2.15]],[.35,1.25,-4.2],40,{w:0}),cFlo:A([[3.9,1.62,-1.0],[3.6,1.6,-1.15]],[1.9,1.20,-2.8],48,{w:0}),cSpill:A([[2.55,1.66,-4.15],[2.45,1.64,-4.12]],[1.55,1.28,-2.75],50,{w:0}),cZap:A([[.62,1.80,-2.15],[.70,1.76,-2.25]],[1.40,1.24,-3.35],46,{w:0}),
    cAngry:A([[2.50,1.72,-4.35],[2.42,1.70,-4.25]],[1.55,1.20,-1.6],62,{w:0}),cRoom:A([[5.0,1.72,2.6],[4.6,1.68,2.3]],[-.2,1.14,-2.2],54,{w:0}),cVan:A([[9.3,1.62,1.2],[9.35,1.6,1.05]],[12.6,1.15,3.5],50,{e:1.9,g:.8,w:0}),cFix:A([[6.05,1.70,-3.25],[5.95,1.68,-3.35]],[4.80,1.38,-4.55],48,{w:0}),cBeer:A([[4.35,1.56,-3.15],[4.2,1.54,-3.2]],[2.35,1.24,-2.40],48,{w:0}),cFist:A([[1.75,1.52,.25],[1.85,1.5,.32]],[3.15,1.10,2.15],54,{w:0}),cCrowd:A([[1.9,1.62,-1.9],[1.75,1.62,-1.95]],[-1.4,1.25,-2.9],50,{w:0}),cThief:A([[8.35,1.62,-1.1],[8.4,1.6,-.95]],[11.8,1.0,2.6],50,{e:1.9,g:.8,w:0}),
    cWest:A([[-10.2,1.10,5.0],[-10.2,1.05,4.6]],[-15,1,-10],48,{e:1.9,g:.8,w:0,ride:1}),cEast:A([[24.6,1.15,2.0],[24.6,1.1,2.2]],[30,1,12],46,{e:1.9,g:.8,w:0,ride:1}),cEast2:A([[25.4,.85,-9.5],[25.4,.85,-9.7]],[29.9,.9,-4],54,{e:1.9,g:.8,w:0,ride:1}),cPane:A([[23.35,1.25,1.5],[23.35,1.2,1.3]],[25.9,1.0,-9],48,{e:1.9,g:.8,w:0,ride:1}),
    cIce:A([[9.2,1.45,.55],[9.3,1.44,.70]],[10.95,1.2,2.1],46,{e:1.9,g:.8,w:0}),cIceNear:A([[9.0,1.5,3.5],[9.15,1.48,3.4]],[10.9,1.15,2.0],44,{e:1.9,g:.8,w:0}),cIceFar:A([[8.6,1.65,-1.6],[8.75,1.63,-1.45]],[11.2,1.15,1.6],50,{e:1.9,g:.8,w:0}),cSlip:A([[5.95,1.42,-.25],[5.8,1.40,-.45]],[4.05,1.12,-2.35],48,{w:0}),cIceBar:A([[5.7,1.72,-1.0],[5.4,1.7,-1.2]],[3.5,.95,-4.0],50,{w:0}),
    fall:A([[5.5,1.12,1.25],[5.42,1.05,1.40]],[3.95,.66,2.97],50,{w:0}),koWide:A([[5.55,1.05,1.40],[5.35,.98,1.55]],[3.95,.25,3.05],42,{when:()=>ko}),koFace:A([[4.05,1.28,2.07],[4.15,1.22,2.15]],[4.72,.12,3.13],36,{when:()=>ko}),
    flo:A([[2.86,1.42,1.40],[2.94,1.40,1.46]],[3.10,1.10,2.95],36,{w:1.4,when:()=>floriane.sat}),nico:A([[3.38,1.34,1.52],[3.32,1.33,1.60]],[2.36,1.10,2.52],34,{w:1.4,when:()=>nicolas.sat}),
    nTalk:A([[1.44,1.56,2.70],[1.44,1.54,2.55]],[1.44,1.34,.5],38,{w:0}),nEar:A([[.62,1.64,1.10],[.68,1.63,1.06]],[1.82,1.50,.50],33,{w:0}),nHorn:A([[1.86,1.50,1.86],[1.80,1.50,1.78]],[1.36,1.42,.52],37,{w:0}),nFall:A([[1.18,1.16,2.76],[1.24,1.10,2.62]],[2.02,.76,.46],50,{w:0}),nDown:A([[2.95,1.30,1.22],[2.92,1.22,1.16]],[2.86,.16,.46],44,{w:0}),nLaugh:A([[2.10,1.50,.98],[2.04,1.50,.95]],[1.02,1.44,.50],32,{w:0}),
    iHorn:A([[1.10,1.50,3.30],[1.24,1.48,3.16]],[1.66,1.36,1.55],48,{w:0}),
    sky:A([[17,1.5,-3],[17,1.5,-2.4]],[-6,8.6,.6],62,{e:1.35,g:.88,w:0}),
    /* behind the counter: her hands and the machine, then her face. Three faces at the height of the cards, for a
       reaction. Over Charles's shoulder, the lens going from his cards to whoever plays (focus). The one who laughs first. */
    bHands:A([[-.30,1.66,-3.02],[-.18,1.62,-3.00]],[.38,1.33,-4.12],40,{w:0,when:()=>barista.st==="home"&&!barista.scripted}),bFace:A([[-.42,1.60,-3.34],[-.34,1.59,-3.30]],[.42,1.52,-4.28],32,{w:0,when:()=>barista.st==="home"&&!barista.scripted}),
    faces:A([[3.10,1.17,.52],[3.05,1.16,.62]],[3.08,1.09,2.2],62,{w:0,when:()=>lea.sat&&charles.sat&&floriane.sat}),
    pull:A([[4.42,1.33,1.98],[4.36,1.31,2.10]],[2.62,1.03,1.90],36,{w:0,focus:1,when:both}),pullB:A([[1.74,1.34,2.22],[1.80,1.32,2.30]],[3.62,1.04,1.86],36,{w:0,focus:1,when:both}),
    fitC:A([[8.96,1.56,.42],[8.92,1.55,.36]],[8.04,1.62,-.70],30,{w:0,when:three}),fitL:A([[9.02,1.54,-1.10],[8.98,1.53,-1.04]],[8.03,1.58,.0],30,{w:0,when:three}),
    /* the bay looks at them: five faces, and the light of the street on them */
    cTel:A([[-2.40,1.62,-2.30],[-2.44,1.60,-2.42]],[-2.46,1.46,-3.6],50,{w:0}),cWit:A([[-3.02,1.62,.10],[-2.94,1.60,-.02]],[-2.05,1.30,-2.6],54,{w:0}),
    read:A([[-.70,1.58,.52],[-.80,1.56,.60]],[-1.72,1.26,-.84],36,{w:0,when:()=>reader.rig.root.visible&&reader.rootY<0}),
    count:A([[2.3,2.1,3.2],[2.05,2.0,3.0]],[-.02,1.42,-.3],50,{w:0,d:[30,30]}),three:A([[.62,1.54,.62],[.74,1.53,.60]],[2.62,1.40,.56],52,{w:0,d:[8,8]}),
    dance1:A([[4.05,1.98,1.52],[3.62,1.94,1.30]],[-.2,1.52,-.4],50,{w:0}),dance2:A([[-2.3,1.7,1.7],[-1.8,1.6,1.9]],[1.4,1.35,-.6],52,{w:0}),dance3:A([[2.9,1.5,-2.5],[2.6,1.45,-2.6]],[.2,1.5,.2],54,{w:0}),dance4:A([[.9,1.25,2.3],[.2,1.2,2.4]],[0,1.75,0],50,{w:0}),
    iFight:A([[3.35,1.50,-3.75],[3.15,1.50,-3.70]],[2.45,1.12,-1.5],58,{w:0}),iHit:A([[2.72,1.62,-1.22],[2.62,1.60,-1.25]],[1.60,1.46,-1.75],38,{w:0}),iDown:A([[2.15,1.20,-1.02],[2.05,1.14,-1.07]],[.80,.40,-1.76],54,{w:0}),
    iDuo:A([[2.25,1.36,1.02],[2.15,1.36,.92]],[-.05,1.56,.66],62,{w:0}),iToast:A([[2.10,1.56,2.50],[2.28,1.54,2.36]],[3.24,1.26,.20],42,{w:0}),
    iCoin:A([[1.94,1.52,3.14],[2.07,1.51,2.98]],[2.18,1.47,1.60],44,{w:0}),iJug:A([[1.72,1.46,3.38],[1.90,1.46,3.28]],[2.30,1.48,1.10],48,{w:0}),iDuck:A([[1.55,1.50,3.35],[1.70,1.48,3.25]],[2.20,1.10,1.2],46,{w:0})
  };
  /* A LOOP OF EVENTS (Simon, 2026-12-30: "la caméra se concentre sur des évènements random… c'est
     une loop d'évènements"). The camera follows people, not places: it draws something that is
     happening now, and tells it in two or three shots. Each is [the shots it may be, seconds].
     One event in four is a breath: a single view of the room or the street. */
  const EV={
    cards:{w:3.4,when:both,s:[["cards pull pullB over",14],["lea charles flo nico",12]]},
    counter:{w:2.2,when:()=>can("bHands"),s:[["bHands",8],["bFace",9]]},
    crowd:{w:1.6,when:()=>!cutOn,s:[["cWit cCrowd bar",12]]},
    reader:{w:1.4,when:()=>can("read"),s:[["read",11]]},
    wait:{w:3,when:alone,s:[["lea",12],["empty",13]]},
    alone:{w:3,when:smokes,s:[["smoke",14],["trioIn empty",12]]},
    roll:{w:9,when:rolls,s:[["roll",11],["rollHands",14],["rollFace roll",11]]},
    leave:{w:0,when:()=>together,s:[["sDoor",11,()=>charles.pos.x>6.85],["exit",10]]},
    back:{w:0,when:()=>smoking&&!lea.sat,s:[["sDoor",9]]},
    trio:{w:9,when:three,s:[["trio trioBack",14],["trioTwo trioSimon",12],["koWide koFace",8],["trioHands trioSimon trioTwo",12],["trio trioIn trioBack",13],["koFace koWide",8]]},
    fall:{w:0,s:[["fall",9.5],["koFace",5]]},
    simon:{w:1.6,when:()=>!simOut,s:[["simon",13]]},
    santa:{w:3,when:()=>/^(cards|bar|simon)$/.test(santaAt),s:[["sCards sBeer sSimon",13]]},
    air:{w:0,s:[["room west door front lot bar tree slate screen",14]]}
  };
  /* the street is lit for somebody who sits in the dark in front of a screen, not for a living room: seen from
     outside, the picture is printed lighter (e: exposure, g: how far the shadows open). No lamp is added. */
  const graded=(e,g)=>{const u=compMat.uniforms,G=GRADES.atelier;u.uExposure.value=G.exposure*e;u.uPower.value.fromArray(G.power).multiplyScalar(g);};
  /* nobody cut in two at the edge of the card table: while somebody walks by, another view */
  const AT_CARDS=/^(cards|lea|charles|flo|nico|faces)$/,passing=()=>agents.some(a=>a.rig.root.visible&&!TRIO.includes(a)&&a.pos.x>1.5&&a.pos.x<4.9&&a.pos.z>-.9&&a.pos.z<1.5&&(a!==santa||a.walkK>.2));
  const can=n=>(!SH[n].when||SH[n].when())&&!(AT_CARDS.test(n)&&passing());
  /* a view asked for by a scene, and held: after this many seconds, another side of the same thing */
  const ALT={cIceFar:["cIce"],cIce:["cIceFar"],cIceNear:["cIceFar"],sTree:["sTreeFar"],sDoor:["door"],cBeer:["sBeer"],sSimon:["simon"],sBar:["sBeer"]},HELD_S=13;let heldW="",heldI=0,heldFrom=0;
  /* THREE WAYS OF MOVING (audit, point 16): round the subject, slowly back from it, or up from under. `sg`:
     which way round. The reach is a matter of distance: a third of a metre, or a tenth of the way. */
  const WAYS={room:"rise back",west:"back",door:"arc",cards:"arc back",lea:"arc back",charles:"arc back",flo:"arc",nico:"arc",over:"back",empty:"back",bar:"back rise",simon:"arc back",tree:"rise",smoke:"arc back",front:"back",lot:"rise",koWide:"rise",trio:"arc back",trioTwo:"arc",trioBack:"arc",read:"arc back",bFace:"arc",bHands:"rise",cCrowd:"arc back",dance1:"back",dance3:"arc"},
    FOLLOWS=/^(sDoor|door|exit|sWalk|sBar|sTree|sTreeFar|cVan|cThief|cFlo|cBeer|bar|cIceBar)$/,NERVES=/^(nHorn|cWest|cEast|cEast2|cPane|cZap|cSpill|iFight|iHit)$/;
  const outside=n=>SH[n].p[0][0]>7.1||SH[n].p[0][0]<-4,farther=n=>SH[n].f>=44;
  /* somebody is in the middle of a gesture the shot is about: it may finish (two seconds at most) */
  const midway=()=>AT_CARDS.test(DIR.name)||/^(cards|pull|pullB|faces)$/.test(DIR.name)?TRIO.some(a=>a.nh.R===H.lay):/^(trio|fit|smoke)/.test(DIR.name)?[charles,lea,sim].some(a=>a.nh.R===H.give||a.drag>.05):false;
  let atCut=null;                                    /* done in the black of the next cut: people change places there */
  const DIR={cur:null,name:"",ev:"",t:0,d:0,last:[],cut:null,forced:"",q:[],n:0,cued:"",
    to(n,hard,d){const go=()=>{if(atCut){const f=atCut;atCut=null;f();}this.was=this.name;this.cur=SH[n];this.name=n;this.t=0;this.end=null;this.mv=WAYS[n]?pick(WAYS[n].split(" ")):"";this.sg=Math.random()<.5?1:-1;walker=null;this.d=d||rnd(SH[n].d[0],SH[n].d[1]);this.last.unshift(n);this.last.length=Math.min(5,this.last.length);this.d=Math.max(this.d,3.4);handOff=.05;onCut();graded(this.cur.e||1,this.cur.g||1);renderer.shadowMap.needsUpdate=true;};
      if(hard||!this.cur){clearTimeout(this.cut);this.cut=null;dipEl.classList.remove("on");go();return;}
      if(this.cut)return;TVR.melt(camAt||santaIn?.8:1.25);go();TVR.cut();},
    /* the next shot of the event, if it still holds: a view just seen comes back only for want of another */
    step(){while(this.q.length){const q=this.q.shift(),L=q[0].split(" ").filter(can),F=L.filter(n=>!this.last.slice(0,this.ev==="air"?5:2).includes(n));if(L.length){const O=F.length?F:L,c=n=>!this.name?0:(outside(n)!==outside(this.name)?1:0)+(farther(n)!==farther(this.name)?.8:0)+rnd(0,1.3);let b=O[0],m=-1;for(const n of O){const v=c(n);if(v>m){m=v;b=n;}}      /* after the inside the street, after a wide one a close one */
      this.to(b,false,q[1]*rnd(.85,1.2));this.end=q[2]||null;return true;}}return false;},
    /* something worth a look, now, if nothing else has asked for the camera */
    glance(n,d,min){if(this.cut||this.want()||this.cued||!SH[n]||!can(n)||this.t<(min||3.2)||this.name===n||phase()!=="soir"&&phase()!=="apres")return false;this.to(n,false,d);return true;},
    begin(e){this.ev=e;this.n++;this.q=EV[e].s.map(q=>q.slice());return this.step();},
    next(){
      if(phase()==="veille"){this.to(left()<14?"count":this.name==="dance1"?"three":"dance2");return;}
      if(phase()==="fete"){this.to(pick(["dance1","dance2","dance3","dance4","sky","sky",ride.mode==="parked"?"lot":"front","dance1","dance2"].filter(n=>n!==this.name)));return;}
      if(this.cut||this.step())return;
      if(this.ev!=="air"&&this.n%3===2&&this.begin("air"))return;
      const all=Object.keys(EV).filter(e=>EV[e].w>0&&(!EV[e].when||EV[e].when())),L=all.length>1?all.filter(e=>e!==this.ev||EV[e].w>5):all;let r=Math.random()*L.reduce((s,e)=>s+EV[e].w,0);
      for(const e of L)if((r-=EV[e].w)<=0&&this.begin(e))return;
      if(!this.begin("air"))this.to("room");},
    /* something begins: the camera goes there as soon as the present shot has had its three seconds */
    cue(e,soft){if(phase()==="soir"||phase()==="apres")if(!soft||this.ev!==e)this.cued=e;},
    want(){
      const w=this.asked();if(w!==heldW){heldW=w;heldI=0;heldFrom=clock.elapsedTime;}
      if(!w||!ALT[w])return w;if(clock.elapsedTime-heldFrom>HELD_S){heldI++;heldFrom=clock.elapsedTime;}
      const n=heldI%(ALT[w].length+1);return n?ALT[w][n-1]:w;},
    asked(){                                       /* what is worth seeing now */
      if(camAt)return camAt;
      if(santaIn&&phase()==="soir")return {sky:"sSky",land:"sLand",walk:"sWalk",door:"sDoor",in:"sDoor",tree:"sTree",beer:"sBar",leave:"sDoor",board:"sWalk",take:"sTake"}[santaAt]||"";return "";},
    tick(dt){
      this.t+=dt;const w=this.want();if(phase()==="veille"&&left()<12.5&&this.name!=="count"){this.to("count");return;}
      if(w&&this.name!==w&&this.t>3.2&&this.forced!==w&&!this.cut){this.forced=w;this.q=[];this.to(w);}
      else if(w)return;
      else if(this.cued&&this.t>3.2&&!this.cut){const e=this.cued;this.cued="";this.forced="";if(!EV[e].when||EV[e].when())this.begin(e);}
      else if(this.forced){this.forced="";this.next();}
      else if(this.t>this.d&&(!midway()||this.t>this.d+2)||this.end&&this.t>3&&this.end())this.next();
      else if(this.cur&&this.cur.when&&!this.cur.when()&&this.t>4)this.next();
    }};
  /* the closer to midnight, the more of them have a glass, and they drink it */
  const FEST=[standC,standA,standB];
  function glasses(){const l=left(),n=l<3600?3:l<7200?2:l<10800?1:0;if(l<=HOME&&l>0&&gathered||l<=0||stage||human)return;FEST.slice(0,n).forEach(a=>{if(a.nh||a.glass||a.dn||!a.rig.root.visible)return;a.nh={L:null,R:H.flute};a.festive=true;give(a);a.sipT=rnd(5,16);});}
  function sips(dt){for(const a of FEST){if(!a.festive||!a.nh)continue;if((a.sipT-=dt)<0){if(a.nh.R===H.gulp){a.nh.R=H.flute;a.sipT=rnd(11,24);}else if(a.nh.R===H.flute){a.nh.R=H.gulp;a.sipT=2.5;}else a.sipT=2;}}}
  function onCut(){moreHats();glasses();settles();bar.visible=left()<7200&&left()>-3*3600;}
  const _look=V3(0,0,0),lensOf=f=>Math.atan(Math.tan(f*Math.PI/360)*Math.max(1,1.6/camera.aspect))*360/Math.PI;
  /* who goes by in front of the lens: their head pulls the picture after it, half a second late */
  let walker=null,focusOn=3;const _hd=V3(0,0,0),_ax=V3(0,0,0),headAt=(a,o)=>{const m=a.rig.J.head.matrixWorld.elements;return o.set(m[12],m[13],m[14]);};
  function followed(s){
    const ok=a=>{if(!a.rig.root.visible||a.walkK<.2||a===guest||a.kind==="passer")return 9;headAt(a,_hd);const d=_hd.distanceTo(camera.position);if(d<.9||d>9)return 9;return _hd.sub(camera.position).angleTo(_ax);};
    _ax.set(s.l[0],s.l[1],s.l[2]).sub(camera.position);if(walker&&ok(walker)<.42)return walker;
    walker=null;let b=.34;for(const a of agents){const v=ok(a);if(v<b){b=v;walker=a;}}return walker;}
  function film(dt,t){
    const s=DIR.cur;if(!s)return;const first=DIR.t<dt*2,u=DIR.t/Math.max(1,DIR.d),k=smooth01(-.06,1.06,u)*(DIR.d>11?1.7:1),e=smooth01(-.04,1.04,u),j=NERVES.test(DIR.name)?3.4:DIR.d>9?.45:1,P=camera.position,L=s.l;
    P.set(mix(s.p[0][0],s.p[1][0],k),mix(s.p[0][1],s.p[1][1],k),mix(s.p[0][2],s.p[1][2],k));
    if(DIR.mv){const x=P.x-L[0],z=P.z-L[2],r=Math.hypot(x,z);
      if(DIR.mv==="arc"){const a=(e-.5)*Math.min(.20,.46/r)*DIR.sg,c=Math.cos(a),n=Math.sin(a);P.x=L[0]+x*c+z*n;P.z=L[2]-x*n+z*c;}
      else if(DIR.mv==="back"){const q=(1-e)*Math.min(.42,r*.13)/r;P.x-=x*q;P.z-=z*q;}
      else P.y-=(1-e)*.30;}
    P.x+=fbm1(t,.31*(j>2?4:1),0)*.006*j;P.y+=fbm1(t,.27*(j>2?4:1),2)*.004*j;
    if(camera.view&&camera.view.enabled)camera.clearViewOffset();
    const f=lensOf(s.f);if(Math.abs(camera.fov-f)>.01||first){camera.fov=f;camera.updateProjectionMatrix();}
    if(DIR.name==="sSky"&&ride.mode==="gone")camera.lookAt(COME.C.getPointAt(clamp2(0,1,(COME.s-V_IN*(FLY_IN-T_IN/2))/COME.L),_look));
    else if(s.aim&&ride.mode!=="gone"){                  /* it follows the sleigh, a little late, like a hand would */
      _ro.set(sleigh.position.x+s.aim[0],sleigh.position.y+s.aim[1],sleigh.position.z);if(first)_look.copy(_ro);else _look.lerp(_ro,1-Math.exp(-dt*5));camera.lookAt(_look);
    }else if(s.ride&&CHASE.on){                    /* and the two of them, once they are there */
      const C=CHASE,z=C.alone?C.car.position.z:C.car.visible?C.bike.position.z*.45+C.car.position.z*.55:C.bike.position.z;_ro.set(C.xB,.95,clampN(z,DIR.name==="cEast2"?30:26));if(first)_look.copy(_ro);else _look.lerp(_ro,1-Math.exp(-dt*6));camera.lookAt(_look);
    }else if(!s.aim){
      _ro.set(L[0],L[1],L[2]);
      if(FOLLOWS.test(DIR.name)){const w=followed(s);if(w){headAt(w,_hd);_hd.y-=.18;_ro.lerp(_hd,.62);}if(first)_look.copy(_ro);else _look.lerp(_ro,1-Math.exp(-dt*2.1));}else _look.copy(_ro);
      camera.lookAt(_look);
    }else camera.lookAt(_look);
    if(j>2){camera.rotateZ(fbm1(t,1.9,5)*.010);camera.rotateX(fbm1(t,2.3,7)*.006);}
    const D=dofMat.uniforms;
    if(s.focus){                                       /* from the cards in front to the one who plays */
      const w=TRIO.find(a=>a.id===turn)||lea;headAt(w,_hd);camera.getWorldDirection(_ax);const z=_hd.sub(P).dot(_ax);focusOn=first?z:damp(focusOn,z,.055,dt);D.uRange.value=.62;D.uFocus.value=focusOn;
    }else{D.uRange.value=14;D.uFocus.value=3.5;}
    CARD.value=0;
  }

  /* ════════════════ THE SCENES (Simon, 2026-12-30) ════════════════
     One at a time, in an order that makes an evening of them; between two, the cards. A scene is a
     life like the others (a generator) with the room to itself: nobody else comes in, goes out or
     serves while it runs, so no two paths are ever walked together. */
  /* TWO SECONDS BEFORE, something says so (audit, point 32); and at the end somebody who saw it has the last word (33) */
  const omen=function*(x,y,z){thrill=2.6;for(const a of[standA,standC,reader,barista])if(!a.gazeLock&&!a.scripted){a.gazeLock=a.meetG=at(x,y,z);a.meetT=3.2;}yield* wait(2.1);};
  const witness=function*(L,m,s){for(const a of L){if(a.rig.root.visible)HAB.soon(rnd(0,.7),()=>react(a,Array.isArray(m)?pick(m):m,3.4));}const three=L.every(a=>TRIO.includes(a))&&L.every(a=>a.sat);if(L.some(a=>TRIO.includes(a))&&!three){camAt="";return;}camAt=three?"faces":"cWit";yield* until(()=>DIR.name===camAt&&!DIR.cut,4);yield* wait(s||3);camAt="";};
  const cards=()=>until(()=>resting,45),hush2=function*(){hush=true;yield* cards();},look=(n,hard)=>{camAt=n;if(hard)DIR.to(n,true,60);};
  let camAt="";
  /* ---- THE POWER CUT ---- */
  const WET=new THREE.Group();EXTRA.add(WET);WET.visible=false;
  const spilt=mesh(new THREE.CircleGeometry(.19,40),new THREE.MeshStandardMaterial({color:srgbL(0xb06f12),roughness:.08,transparent:true,opacity:.62,depthWrite:false,envMapIntensity:1.4}),[1.40,1.2245,-3.16],false);
  {const p=spilt.geometry.attributes.position;for(let i=1;i<p.count;i++){const a=Math.atan2(p.getY(i),p.getX(i)),k=1+.20*Math.sin(a*3+1)+.12*Math.sin(a*7);p.setXY(i,p.getX(i)*k*1.25,p.getY(i)*k*.8);}spilt.rotation.x=-Math.PI/2;}
  const flown=new THREE.Group();{const i=new THREE.Group();i.add(mesh(pintG,pintM,null,false));i.position.y=-.085;flown.add(i);const b=mesh(beerG,beerM,null,false),w=mesh(foamG,M.white,null,false);i.add(b,w);flown.beer=[b,w];}
  WET.add(spilt,flown);
  const ZN=240,zP=new Float32Array(ZN*3),zC=new Float32Array(ZN*3),zz=[],zG=new THREE.BufferGeometry();zG.setAttribute("position",new THREE.BufferAttribute(zP,3));zG.setAttribute("color",new THREE.BufferAttribute(zC,3));
  const sparks=new THREE.Points(zG,new THREE.PointsMaterial({map:dot,size:.035,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));sparks.frustumCulled=false;sparks.visible=false;EXTRA.add(sparks);
  for(let i=0;i<ZN;i++)zz.push({t:9,d:1,v:V3(0,0,0),b:0});
  let zI=0;const spark=(x,y,z,v,b)=>{const i=zI++%ZN,q=zz[i];q.t=0;q.d=b?rnd(.5,1.0):rnd(.35,1.1);q.b=b;zP[i*3]=x;zP[i*3+1]=y;zP[i*3+2]=z;q.v.copy(v);sparks.visible=true;};
  const BN2=7,BS=9,arcP=new Float32Array(BN2*(BS-1)*6),arcG=new THREE.BufferGeometry();arcG.setAttribute("position",new THREE.BufferAttribute(arcP,3));
  const arcs=new THREE.LineSegments(arcG,new THREE.LineBasicMaterial({color:new THREE.Color(2.2,3.2,6),fog:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));arcs.frustumCulled=false;arcs.visible=false;EXTRA.add(arcs);
  let arcT=0;
  function zapTick(dt){
    if(MAINS.zap>0){
      for(let k=0;k<MAINS.zap*4;k++)spark(1.32+rnd(-.15,.15),1.25,-3.25+rnd(-.1,.1),V3(rnd(-1.2,1.2),rnd(.8,3.2),rnd(-1,1.2)),0);
      if((arcT-=dt)<0){arcT=.045;arcs.visible=Math.random()<.85;let n=0;
        for(let b=0;b<BN2;b++){const x0=1.32+rnd(-.16,.16),z0=-3.25+rnd(-.12,.12),x1=x0+rnd(-.45,.45),y1=1.25+rnd(.10,.62),z1=z0+rnd(-.25,.35);let px=x0,py=1.24,pz=z0;
          for(let q=1;q<BS;q++){const u=q/(BS-1),j=.05*(1-u*.5),nx=mix(x0,x1,u)+rnd(-j,j),ny=mix(1.24,y1,u)+rnd(-j,j),nz=mix(z0,z1,u)+rnd(-j,j);arcP.set([px,py,pz,nx,ny,nz],n);n+=6;px=nx;py=ny;pz=nz;}}
        arcG.attributes.position.needsUpdate=true;}
    }else arcs.visible=false;
    if(!sparks.visible)return;let any=false;
    for(let i=0;i<ZN;i++){const q=zz[i];if(q.t>q.d){zC[i*3]=zC[i*3+1]=zC[i*3+2]=0;continue;}any=true;q.t+=dt;q.v.y-=6*dt;const j=i*3,k=Math.max(0,1-q.t/q.d);zP[j]+=q.v.x*dt;zP[j+1]=Math.max(.02,zP[j+1]+q.v.y*dt);zP[j+2]+=q.v.z*dt;
      if(q.b){zC[j]=.55*k;zC[j+1]=.34*k;zC[j+2]=.08*k;}else{zC[j]=1.5*k;zC[j+1]=1.7*k;zC[j+2]=2.6*k;}}
    zG.attributes.position.needsUpdate=zG.attributes.color.needsUpdate=true;if(!any)sparks.visible=false;
  }
  /* the laptop: her page, nothing, or the machine starting again */
  function laptopShows(w){const c=lazypoTex.userData.canvas,x=c.getContext("2d");x.setTransform(1,0,0,1,0,0);
    if(w==="on")drawLazypo(x,384,242);else{x.fillStyle="#000";x.fillRect(0,0,384,242);if(w==="boot"){x.fillStyle="#e9edf3";x.font="600 20px 'Space Grotesk',sans-serif";x.textAlign="center";x.fillText(T("Redémarrage…","Restarting…"),192,112);x.fillStyle="#38424f";x.fillRect(122,134,140,6);x.fillStyle="#69c46a";x.fillRect(122,134,84,6);x.textAlign="left";}}
    lazypoTex.needsUpdate=true;laptop.traverse(o=>{if(o.isPointLight)o.intensity=w==="on"?.3:w==="boot"?.12:0;});}
  /* the fuse box, between the fridge and the screen */
  const fuse=new THREE.Group(),fuseDoor=new THREE.Group();{const G=std(0xb9bcbd,.5,.3),D=std(0x2a2d31,.6),W=std(0xe9e7e0,.5);
    fuse.add(mesh(new THREE.BoxGeometry(.34,.44,.06),G,[0,0,.03]),mesh(new THREE.BoxGeometry(.30,.40,.004),D,[0,0,.061],false));
    for(let r=0;r<2;r++)for(let i=0;i<7;i++){fuse.add(mesh(new THREE.BoxGeometry(.030,.085,.018),W,[-.108+i*.036,.085-r*.16,.068],false),mesh(new THREE.BoxGeometry(.012,.028,.014),i===3&&!r?std(0xe8761a,.5):D,[-.108+i*.036,.085-r*.16,.082],false));}
    const d=mesh(new THREE.BoxGeometry(.33,.43,.012),G,[.165,0,0]),k=mesh(new THREE.BoxGeometry(.10,.10,.002),std(0xf2c21b,.5),[.165,.06,.008],false);k.rotation.z=Math.PI/4;fuseDoor.add(d,k);fuseDoor.position.set(-.165,0,.094);fuse.add(fuseDoor);fuse.position.set(4.92,1.50,-4.735);EXTRA.add(fuse);}
  /* his toolbox: at the end of his arm, or on the floor */
  const toolbox=()=>{const g=new THREE.Group(),O=std(0xe8761a,.45),B=std(0x17181b,.6);g.add(mesh(new THREE.BoxGeometry(.17,.13,.36),O,[0,.065,0]),mesh(new THREE.BoxGeometry(.175,.05,.365),B,[0,.150,0]),mesh(new THREE.BoxGeometry(.02,.02,.16),B,[0,.232,0]),mesh(new THREE.BoxGeometry(.02,.06,.02),B,[0,.20,.07]),mesh(new THREE.BoxGeometry(.02,.06,.02),B,[0,.20,-.07]));return g;};
  const boxHand=toolbox(),boxFloor=toolbox();boxHand.position.set(0,-.335,.01);boxHand.visible=boxFloor.visible=false;boxFloor.position.set(4.55,0,-4.15);boxFloor.rotation.y=.5;EXTRA.add(boxFloor);remy.rig.J.wristL.add(boxHand);
  let loot=null;
  const CREW=[worker,standA,standB,standC,reader,drinker,charles,lea,floriane,nicolas];
  const phones={};
  for(const a of[standB,standC]){const g=new THREE.Group(),b=mesh(new THREE.BoxGeometry(.070,.146,.008),M.black,null,false),k=new THREE.Mesh(new THREE.PlaneGeometry(.062,.134),new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1.8,2.3)})),h=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color:0x5f86c8,transparent:true,opacity:.40,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));k.position.z=.0045;h.position.set(0,.04,.10);h.scale.setScalar(.46);g.add(b,k,h);phones[a.id]=g;g.visible=false;EXTRA.add(g);}
  const lightUp=a=>{if(a.tel)return;const g=phones[a.id];a.tel=hold(a,"R",g,()=>{palm(a,"R",g.position,.105,.022);headAt(a,_hd);g.lookAt(_hd);});},dark=a=>{if(!a.tel)return;drop(a.tel);a.tel=null;phones[a.id].visible=false;};
  const unfest=a=>{if(a.festive){a.festive=false;take(a);a.nh=null;}};
  /* nobody takes it the same way: fists, the one who looks for her coat, the one who finds it funny */
  const angry=()=>{for(const a of CREW){if(a.ko)continue;react(a,"angry",12);a.gazeLock=headOf(barista);if(TRIO.includes(a)){a.nh.R=H.shake;continue;}if(a===standB){react(a,"laugh",11);continue;}if(a===reader){react(a,"surprised",4);a.gazeLock=at(a.pos.x+.7,.35,a.pos.z+.3);HAB.soon(3,()=>{if(cutOn)a.gazeLock=at(a.pos.x-.6,.3,a.pos.z+.6);});HAB.soon(6,()=>{if(cutOn)a.gazeLock=headOf(barista);});continue;}
    if(a===worker){a.nh={L:H.sorry,R:H.sorry};HAB.soon(3.4,()=>{if(cutOn&&a.nh)a.nh={L:null,R:H.shake};});continue;}
    if(/^stand/.test(a.id))HAB.soon(rnd(.1,1.6),()=>{if(cutOn&&!a.nh)a.nh={L:null,R:H.shake};});}FACE.simon.react("angry",9);};
  const calmDown=()=>{for(const a of CREW){a.gazeLock=null;if(TRIO.includes(a)){if(a.sat)a.nh.R=HOLDS.table;}else a.nh=null;}};
  let cutOn=false;
  const FLO_OUT=[[3.35,-4.62],[3.66,-3.05],[2.95,-2.15],[1.98,-2.10]],FLO_IN=[[2.95,-2.15],[3.66,-3.05],[3.35,-4.62],[.42,-4.3]],
    REMY_IN=[[13.4,3.40],[11.4,3.38],[10.35,2.30],[9.85,.95],[8.4,.66],[7.45,.62],[6.45,.75],[6.10,-.9],[5.35,-2.5],[4.92,-4.02]],
    REMY_OUT=[[5.20,1.75],[5.60,.78],[6.55,.62],[7.6,.62],[8.4,.66],[9.85,.95],[10.35,2.30],[11.4,3.38],[13.4,3.40],[15.9,3.40]];
  function floHome(){take(barista);barista.nh=null;barista.lunge=0;barista.gazeLock=null;const y=barista.yaw,by=Math.hypot(barista.pos.x-.42,barista.pos.z+4.3)<.3;stand(barista,.42,-4.3,.35);if(by){barista.yaw=y;barista.faceTo=.35;}barista.scripted=false;barista.st="home";barista.job=null;setMode(barista,BAR.IDLE,3);}
  const powerCut=function*(){
    const b=barista,w=worker;cutOn=true;yield* hush2();
    /* a lamp that hesitates: nobody pays attention */
    for(const k of[.62,1,.8,1])for(let q=0;q<.10;){MAINS.k=k;q+=yield;}MAINS.k=1;for(const a of[standB,worker])if(!a.gazeLock){a.gazeLock=a.meetG=at(a.pos.x+.3,3,a.pos.z+.6);a.meetT=2;}yield* wait(2);
    /* a pint for the man at the laptop */
    b.scripted=true;b.gazeLock=null;b.active=false;b.nh={L:null,R:null};look("cPour");yield* face(b,.1,-3.4);yield* wait(1.2);b.nh.R=H.beer;giveBeer(b);yield* wait(1.4);react(b,"enthusiastic",6);
    look("cFlo");yield* go(b,FLO_OUT);yield* face(b,1.40,-3.2);b.gazeLock=headOf(w);w.gazeLock=headOf(b);react(w,"enthusiastic",3);b.nh.R=H.toast;yield* wait(.9);
    /* and there it goes */
    look("cSpill");yield* until(()=>DIR.name==="cSpill"&&!DIR.cut,3);yield* wait(.9);react(b,"surprised",2.5);for(let q=0;q<1;){q=Math.min(1,q+(yield)/.28);b.lunge=easeInOut(q);}
    const from=b.glass?b.glass.o.position.clone():V3(1.7,1.4,-2.5);take(b);b.nh.R=null;b.nh.L=null;WET.visible=true;spilt.visible=false;flown.visible=true;flown.beer.forEach(o=>{o.visible=true;});
    for(let q=0;q<1;){q=Math.min(1,q+(yield)/.42);flown.position.set(mix(from.x,1.36,q),mix(from.y,1.285,q)+.30*4*q*(1-q)*.6,mix(from.z,-3.20,q));flown.rotation.set(-1.75*q,0,.5*q);if(q>.35)for(let i=0;i<4;i++)spark(flown.position.x,flown.position.y,flown.position.z,V3(rnd(-.7,.7),rnd(.2,1.6),rnd(-1,.3)),1);}
    for(let i=0;i<70;i++)spark(1.36+rnd(-.08,.08),1.27,-3.2,V3(rnd(-1.5,1.5),rnd(.6,2.6),rnd(-1.3,1.6)),1);
    flown.beer.forEach(o=>{o.visible=false;});flown.position.set(1.60,1.262,-3.12);flown.rotation.set(Math.PI/2,0,1.1);spilt.visible=true;spilt.scale.setScalar(.2);
    react(w,"surprised",3);w.gazeLock=at(1.32,1.3,-3.3);w.typing=false;w.nh={L:H.sorry,R:H.sorry};MAINS.zap=.45;
    for(let q=0;q<1;){q=Math.min(1,q+(yield)/.7);spilt.scale.setScalar(mix(.2,1,easeInOut(q)));b.lunge=1-easeInOut(q)*.7;}
    laptopShows("off");look("cZap",true);MAINS.zap=1;for(let q=0;q<1.7;){const d=yield;q+=d;MAINS.k=Math.random()<.4?rnd(.15,.7):1;}
    /* the whole bar */
    MAINS.k=0;MAINS.help=0;MAINS.zap=.5;yield* wait(.5);MAINS.zap=0;b.lunge=0;for(const a of[standA,standB,standC])unfest(a);
    for(let i=0;i<30;i++)HAB.soon(i*.40,()=>puff(V3(1.32+rnd(-.12,.12),1.28,-3.25),V3(rnd(-.08,.08),.55,rnd(-.05,.05)),.06,3.4,.30));      /* it smokes for twelve seconds */
    /* five seconds of nothing at all. Then two telephones */
    yield* wait(1.6);look("cTel",true);yield* wait(1.5);
    for(const a of[standB,standC]){a.nh={L:null,R:H.phone};a.gazeLock={obj:phones[a.id]};lightUp(a);yield* wait(.9);}
    for(let q=0;q<3.4;){const d=yield;q+=d;MAINS.phone=Math.min(1,MAINS.phone+d*3);}
    MAINS.phone=0;for(const a of[standB,standC]){dark(a);a.nh=null;a.gazeLock=null;}MAINS.help=1;b.nh.L=b.nh.R=H.sorry;react(b,"sorry",26);w.nh=null;angry();look("cAngry",true);yield* wait(1.2);b.gazeLock=headOf(w);yield* face(b,1.32,-2.7);yield* wait(3.4);
    look("cFist");b.gazeLock=headOf(charles);yield* until(()=>DIR.name==="cFist"&&!DIR.cut,4);yield* wait(4);look("cCrowd");b.gazeLock=headOf(standC);yield* until(()=>DIR.name==="cCrowd"&&!DIR.cut,4);yield* wait(3.6);
    /* luckily there is an electrician in the car park */
    const r=remy;show(r,true);stand(r,15.7,3.40,-Math.PI/2);r.nh.L=r.nh.R=null;boxHand.visible=true;look("cVan");yield* until(()=>DIR.name==="cVan"&&!DIR.cut,4);
    yield* go(r,REMY_IN.slice(0,4));look("sDoor");yield* go(r,REMY_IN.slice(4,8));look("cFix");calmDown();for(const a of CREW)a.gazeLock=headOf(r);b.gazeLock=headOf(r);yield* go(r,REMY_IN.slice(8));yield* face(r,4.92,-4.9);
    boxHand.visible=false;boxFloor.visible=true;yield* wait(.5);r.nh.L=H.fixL;r.gazeLock=at(4.92,1.5,-4.7);for(let q=0;q<1;){q=Math.min(1,q+(yield)/.7);fuseDoor.rotation.y=-1.9*easeInOut(q);}
    r.nh.R=H.fix;yield* wait(3.2);for(let i=0;i<14;i++)spark(4.92,1.55,-4.62,V3(rnd(-.8,.8),rnd(.2,1.4),rnd(.2,1.2)),0);
    /* the first try: one second of light, everybody has begun to shout, and no */
    for(const k of[.8,0,1])for(let q=0;q<.13;){MAINS.k=k;q+=yield;}for(const a of CREW)react(a,"enthusiastic",2);yield* wait(1.0);for(const k of[.3,.9,0])for(let q=0;q<.09;){MAINS.k=k;q+=yield;}
    for(let i=0;i<22;i++)spark(4.92,1.55,-4.62,V3(rnd(-1.2,1.2),rnd(.2,1.9),rnd(.2,1.6)),0);react(r,"surprised",1.6);for(const a of CREW)if(a!==standB)HAB.soon(rnd(.2,.9),()=>{if(cutOn)react(a,"angry",4);});yield* wait(2.0);react(r,"thinking",3);r.gazeLock=headOf(b);yield* wait(1.2);r.gazeLock=at(4.92,1.5,-4.7);yield* wait(1.8);
    /* the second: from the counter to the bay, like a wave */
    look("cRoom");yield* until(()=>DIR.name==="cRoom"&&!DIR.cut,4);yield* wait(.7);MAINS.wave=.001;MAINS.k=1;MAINS.help=0;keySpotHome();for(const a of CREW.concat(b))HAB.soon(.4+clamp2(0,1,(a.pos.z+4.8)/8.4)*1.9,()=>react(a,"enthusiastic",4));
    for(let q=0;q<1;){q=Math.min(1,q+(yield)/2.4);MAINS.wave=Math.max(.001,q);}MAINS.wave=1;laptopShows("boot");
    r.nh.L=r.nh.R=null;react(r,"enthusiastic",3);for(const a of CREW.concat(b))if(a.nh||a===b)a.waveT=0;FACE.simon.react("enthusiastic",4);
    for(let q=0;q<1;){q=Math.min(1,q+(yield)/.7);fuseDoor.rotation.y=-1.9*(1-easeInOut(q));}yield* wait(2.2);calmDown();b.nh=null;yield* go(b,FLO_IN);floHome();WET.visible=false;laptopShows("on");
    /* he stays for one. The box can wait on the floor */
    look("cBeer");yield* go(r,[[4.6,-3.2],[3.9,-2.55],[2.62,-2.40]]);yield* face(r,2.4,-4.2);r.gazeLock=headOf(b);b.gazeLock=headOf(r);yield* wait(1.4);r.nh.R=H.beer;giveBeer(r);react(b,"enthusiastic",3);react(r,"laugh",2.5);hush=false;yield* wait(2.6);b.gazeLock=null;
    const sips=function*(L,n){for(let i=0;i<n;i++){const o=pick(L);r.gazeLock=o===sim?{obj:simonHead}:headOf(o);yield* wait(rnd(2.5,4));if(Math.random()<.5)react(r,pick(["laugh","enthusiastic"]),2.6);yield* wait(rnd(1,2));r.nh.R=H.gulp;yield* wait(2.4);r.nh.R=H.beer;yield* wait(.8);}};
    yield* sips([b,w,standC],3);camAt="";yield* sips([b,w],1);
    if(santaSpot!=="simon"||!stay){look("sSimon");yield* go(r,[[2.75,-1.3],[1.75,.10]]);yield* face(r,0,-.9);yield* sips([sim],3);}
    /* and now, nobody is looking */
    camAt="";r.gazeLock=null;yield* go(r,[[3.4,.45]]);take(r);r.nh.R=null;look("sTree");yield* go(r,[[4.75,1.2],[5.15,1.95],[5.12,2.55]]);
    yield* face(r,4.2,-1);r.gazeLock=headOf(b);yield* wait(1.2);r.gazeLock=headOf(charles);yield* wait(1.1);react(r,"sly",12);yield* face(r,TREE[0],TREE[1]);r.gazeLock=at(TREE[0]-.55,.15,TREE[1]);r.dipTo=-.13;yield* wait(1.5);
    const L=gifts.filter(g=>g.visible);let g=L[L.length-1]||gifts[0];g.visible=false;loot=g.clone();loot.visible=true;r.dipTo=0;r.nh.L=r.nh.R=H.parcel;loot.scale.setScalar(1);r.loot=hold(r,"R",loot,()=>{palm(r,"L",_a,.10,.02);palm(r,"R",_b,.10,.02);loot.position.addVectors(_a,_b).multiplyScalar(.5);loot.position.y-=.05;loot.rotation.y=r.yaw;});yield* wait(1.0);
    r.gazeLock=headOf(lea);yield* wait(.8);r.gazeLock=null;const v=r.speed;r.speed=1.45;look("sDoor");yield* go(r,REMY_OUT.slice(0,4));look("cThief");yield* go(r,REMY_OUT.slice(4));r.speed=v;remyGone();if(lea.sat){lea.gazeLock=at(TREE[0]-.5,.2,TREE[1]);HAB.soon(1.6,()=>{lea.gazeLock=headOf(charles);});}yield* witness([lea,charles,floriane],["surprised","thinking"],3.6);
    cutOn=false;};
  function remyGone(){show(remy,false);take(remy);if(remy.loot){drop(remy.loot);EXTRA.remove(remy.loot.o);remy.loot=null;}remy.nh.L=remy.nh.R=null;remy.dip=remy.dipTo=0;remy.speed=1.22;remy.gazeLock=null;remy.active=false;remy.walkTarget=null;boxHand.visible=boxFloor.visible=false;fuseDoor.rotation.y=0;}
  /* ---- THE WHEELIE, AND THE POLICE BEHIND IT ----
     The café's own chase: once down the street behind the bay, then back the other way on the road past
     the car park, in front of everybody. Only this conductor starts it tonight. */
  const chase0=chaseStart;chaseStart=function(){
    chase0();const C=CHASE;if(!C.east)return;
    const d=C.dir=C.east;C.xB=d>0?25.9:29.9;C.xC=d>0?25.5:30.4;C.z0=-95*d;const so=z=>(z-C.z0)*d;C.vF=15.3;C.vS=6.4;C.sA=Math.min(so(-7),so(8));C.sB=Math.max(so(-7),so(8));C.gap=7.35/C.vS*1.06;chaseProfile(C);C.dropAt=so(40);
    const y=d>0?-Math.PI/2:Math.PI/2;C.bike.rotation.set(0,y,0);C.car.rotation.set(0,y,0);C.t=2.6;};
  /* at night the street is lit by nothing but its windows, and two black shapes went by: a light of their own,
     from above and in front, for the bike, its rider and the car; and what their lamps throw on the road. */
  const FOLLOW={value:0};let dressed=false;
  const pools=[0,1].map(i=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(i?8:6,i?4.6:3.2),new THREE.MeshBasicMaterial({map:dot,color:i?0x5a6a90:0x6a5a40,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));o.rotation.x=-Math.PI/2;o.visible=false;EXTRA.add(o);return o;});
  function lightThem(){
    if(dressed||!CHASE.rider)return;dressed=true;const S=new Set();
    for(const g of[CHASE.bike,CHASE.car])g.traverse(o=>{for(const m of o.isMesh?[].concat(o.material):[]){if(S.has(m)||!m.isMeshStandardMaterial)continue;S.add(m);
      const was=m.onBeforeCompile,key=m.customProgramCacheKey?m.customProgramCacheKey():String(was);
      m.onBeforeCompile=function(sh,r){was.call(this,sh,r);sh.uniforms.uFollow=FOLLOW;sh.fragmentShader="uniform float uFollow;\n"+sh.fragmentShader.replace("#include <aomap_fragment>","{vec3 fl=normalize((viewMatrix*vec4(-.45,.80,-.25,0.)).xyz);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.92,.96,1.08)*uFollow*(.22+.78*max(0.,dot(normal,fl))+.30*pow(1.-abs(normal.z),3.));}\n#include <aomap_fragment>");};
      m.customProgramCacheKey=()=>"nye-follow:"+key;m.needsUpdate=true;}});}
  /* He looks over his shoulder, a knee out; and the third time round the police are on their own */
  function riderTick(on){
    const C=CHASE,J=C.rider&&C.rider.J;if(!J)return;if(!C.at0)C.at0={h:J.head.rotation.y,c:J.chest.rotation.y,k:J.hipR.rotation.z,s:J.spine.rotation.z};const A=C.at0,p=on?Math.pow(Math.max(0,Math.sin(C.t*1.15-1)),.6):0,q=on?Math.sin(C.t*2.3):0;
    C.lk=damp(C.lk||0,p,.10,1/60);J.head.rotation.y=A.h+1.05*C.lk;J.chest.rotation.y=A.c+.22*C.lk;J.spine.rotation.z=A.s+.035*q;J.hipR.rotation.z=A.k+.16*C.lk;
    if(C.alone&&on){C.bike.visible=false;C.shB.visible=false;}else C.shB.visible=true;}
  let whirl=0;
  function chaseTick(){
    const C=CHASE,on=C.on&&!!C.rider;riderTick(on);
    if(on&&(whirl-=1/60)<0){whirl=.045;const y=C.xB<0?.04:.10;for(const q of[[C.bike.visible,C.xB,C.bike.position.z-C.dir*.7,.13],[C.car.visible,C.xC,C.car.position.z-C.dir*2.1,.20]])if(q[0]&&Math.abs(q[2])<26)puff(V3(q[1]+rnd(-.4,.4),y,q[2]),V3(rnd(-.8,.8),rnd(.4,1.1),C.dir*rnd(1.2,3)),q[3],rnd(.7,1.2),.34);}      /* the snow they lift */
FOLLOW.value=on?1.9:0;pools[0].visible=on&&C.bike.visible;pools[1].visible=on&&C.car.visible;if(!on)return;
    pools[0].position.set(C.xB,.075-.05*(C.xB<0),C.bike.position.z+C.dir*2.6);pools[1].position.set(C.xC,.08-.05*(C.xB<0),C.car.position.z+C.dir*4.6);for(const p of pools)p.rotation.z=Math.PI/2;}
  let chaseN=0,slipDue=false;
  const chaseScene=function*(){lightThem();
    const C=CHASE;yield* until(()=>C.rider&&!VEH.run,20);if(!C.rider)return;C.alone=false;
    /* blue on the walls first: they all turn to the bay, before there is anything to see */
    thrill=2.4;for(const a of[standA,standB,standC,reader,drinker])HAB.soon(rnd(.2,1.1),()=>{a.gazeLock=at(-14,1.2,rnd(-6,2));});look("cWit");for(let q=0;q<3.4;){const d=yield;q+=d;COP.k=Math.min(1,COP.k+d/2.2);}
    C.east=0;C.passes=(C.passes|1);C.passes++;chaseStart();yield* until(()=>!C.on||C.t>.3&&(C.bike.position.z-SH.cWest.p[0][2])*C.dir>-34,20);COP.k=0;look("cWest",true);yield* until(()=>!C.on||C.bike.position.z>34,30);
    if(C.on)yield* until(()=>!C.on||C.car.position.z>34,20);if(C.on)chaseEnd();
    look("cEast");yield* until(()=>DIR.name==="cEast"&&!DIR.cut,4);for(const a of[standA,standB,standC,reader,drinker])a.gazeLock=at(24,1.3,rnd(-4,4));C.east=-1;chaseStart();C.gap*=rnd(.80,1.05);yield* until(()=>!C.on||C.bike.visible&&C.bike.position.z<-3,30);look("cEast2",true);yield* until(()=>!C.on||C.car.position.z<-46,20);
    if(C.on)chaseEnd();C.east=1;look("cPane",true);chaseStart();C.alone=chaseN++%2===0;if(C.alone){C.gap*=.8;}
    yield* until(()=>!C.on||C.car.visible&&C.car.position.z>30,30);if(C.on)chaseEnd();C.east=0;C.alone=false;const five=[standA,standB,standC,reader,drinker];for(const a of five)a.gazeLock=headOf(pick(five.filter(b=>b!==a)));yield* witness(five,["laugh","surprised","laugh"],3.4);for(const a of five)a.gazeLock=null;};
  const lost=mesh(new THREE.BoxGeometry(.036,.032,.036),new THREE.MeshStandardMaterial({color:srgbL(0xdff0ff),roughness:.06,transparent:true,opacity:.78,envMapIntensity:1.6}),null,false);lost.visible=false;EXTRA.add(lost);
  const iceScene=function*(){                      /* Gauthier, as always */
    const c=courier;if(!c.rig.real)return;santaKeep="bar";c.stT=0;c.st="cab";yield* until(()=>c.st!=="cab",8);if(c.st==="cab")return;
    const V={toRear:"cIceFar",face:"cIceFar",open:"cIce",grab:"cIceNear",walkOut:"",pause:"",close:"",toCab:""};let s=0;
    let slip=slipDue||Math.random()<.36?1:0;slipDue=false;
    while(c.st!=="cab"&&s<150){const d=yield;s+=d;
      /* one time in three a cube stayed on the floor, and it is he who finds it */
      if(slip===1&&c.st==="walkOut"&&c.pos.x>3.8&&c.pos.x<4.9){slip=2;lost.visible=true;lost.position.set(c.pos.x,.018,c.pos.z);lost.v=V3(Math.sin(c.yaw)*3.1,0,Math.cos(c.yaw)*3.1+.5);c.vPauseT=1.7;c.skidTo=1;react(c,"surprised",1.4);HAB.soon(.90,()=>{c.skidTo=0;});HAB.soon(1.1,()=>{react(c,"laugh",3);for(const a of TRIO)if(a.sat)react(a,"laugh",3);});}
      if(slip===2){c.vPauseT=Math.max(0,c.vPauseT-d);lost.position.addScaledVector(lost.v,d);lost.v.multiplyScalar(Math.exp(-d*1.5));lost.rotation.y+=d*lost.v.length()*5;if(lost.position.x>6.7){lost.position.x=6.7;lost.v.x*=-.4;}if(lost.position.z<-3){lost.position.z=-3;lost.v.z*=-.4;}}
if(c.st==="carryIn"||c.st==="settle"||c.st==="drop"||c.st==="beat")camAt=c.pos.x>7.4?"cIceFar":c.pos.x>4.7&&c.pos.z>-1.4?"sDoor":"cIceBar";else camAt=slip&&c.st==="walkOut"&&c.pos.x<5.6?"cSlip":V[c.st]||"";}
    lost.visible=false;c.vPauseT=0;c.skidTo=0;c.stT=1e9;santaKeep="";};
  /* NICOLAS HAS SOMETHING TO SAY (Simon, 2026-12-31): he goes and tells Simon, who hears nothing of it; so he takes out his
     megaphone, and the noise of it puts Simon on the floor. Simon is lent to `sim`, as for the outings. */
  const HORN_AT=[.98,.50],SIM_AT=[1.90,.50],N_IN=[[1.72,2.44],[1.55,1.45],HORN_AT],N_BACK=[[1.55,1.45],[1.72,2.44],[2.02,2.50]],hornG={center:[1.4,.5],rot:0,members:[nicolas,sim],speaker:null,turnT:0,turnDur:9,laughT:99,laughing:0};
  const hornScene=function*(){
    const n=nicolas,m=sim;if(!simonRig||!simonRig.real)return;santaKeep="bar";yield* hush2();
    const at1=function*(w,s){yield* until(()=>DIR.name===w&&!DIR.cut,4.5);yield* wait(s||0);};
    n.away=true;n.sat=false;react(n,"sly",4);n.gazeLock={obj:simonHead};look("nico");yield* at1("nico",1.2);yield* until(()=>!seen(0,1.1,-1.08),6);
    simUp();m.walk="eased";m.gazeLock=null;HAB.soon(.1,()=>{});const up=go(m,[[1.20,-.86],[1.78,-.35],SIM_AT]);let upDone=false;const both2=function*(g){while(true){const d=yield;let a=false;if(!upDone){if(up.next(d).done)upDone=true;else a=true;}if(!g.next(d).done)a=true;if(!a)return;}};
    up.next();const come=(function*(){yield* getUp(n);yield* go(n,N_IN);})();come.next();yield* both2(come);
    const turn2=face(m,HORN_AT[0],HORN_AT[1]),turn1=face(n,SIM_AT[0],SIM_AT[1]);turn2.next();turn1.next();for(let a=0,b=0;!(a&&b);){const d=yield;if(!a&&turn1.next(d).done)a=1;if(!b&&turn2.next(d).done)b=1;}
    n.gazeLock=headOf(m);m.gazeLock=headOf(n);n.group=m.group=hornG;react(m,"enthusiastic",2.5);
    /* what he says cannot be heard: neither by Simon nor by anybody */
    look("nTalk");hornG.speaker=n;yield* at1("nTalk",3.4);
    hornG.speaker=null;m.nh.R=H.ear;m.leanTo=1;react(m,"thinking",4);yield* wait(.5);look("nEar");yield* at1("nEar",2.2);
    m.leanTo=.4;hornG.speaker=n;react(n,"enthusiastic",3);yield* wait(3);hornG.speaker=null;m.leanTo=1.35;react(m,"surprised",2);yield* wait(1.9);
    /* right. Behind his back, there it is */
    look("nTalk");react(n,"thinking",2);yield* at1("nTalk",.3);n.nh.R=H.back;react(n,"sly",4);yield* wait(1.0);hornOut();n.nh.R=H.hornLow;yield* wait(.9);
    look("nHorn");m.gazeLock={obj:horn};n.nh.R=H.horn;HORN.upTo=1;yield* at1("nHorn",.7);
    HORN.loud=1;blare(3.4);react(m,"surprised",3);m.leanTo=0;m.nh.L=m.nh.R=H.cover;m.skidTo=.55;for(const a of[lea,charles,floriane,standA,standB,standC,worker,barista])if(a.rig.root.visible&&(TRIO.includes(a)||!a.gazeLock)){a.gazeLock=a.meetG=headOf(n);a.meetT=6;HAB.soon(rnd(.1,.5),()=>react(a,"surprised",2));}
    yield* wait(1.25);look("nFall",true);m.skidTo=1;m.nh.L=m.nh.R=null;yield* wait(.55);
    /* and over he goes, on his back, the way the noise blows */
    m.skidTo=0;m.gazeLock=null;m.group=null;const y=m.yaw,sx=Math.sin(y),sz=Math.cos(y),h=m.rig.restJ.pelvis[1]*m.rig.root.scale.y,P=(k,py,b,o)=>({p:[m.pos.x-sx*k,py,m.pos.z-sz*k],y,b,o});
    const st=P(0,h,0,"reel"),mid=P(.38,h*.62,.85,"reel"),down=P(.62,.125,Math.PI/2,"flat"),sat=P(.62,.125,.05,"up");
    lieDown(m);lay(m,st,st,0);react(m,"ko",60);m.ko=true;yield* tween(m,st,mid,.40,q=>q*q*(1.6-.6*q),q=>q*q);yield* tween(m,mid,down,.22,q=>q);
    for(let i=0;i<9;i++)puff(V3(m.lx+rnd(-.6,.7),.05,m.lz+rnd(-.5,.4)),V3(rnd(-.5,.5),.12,rnd(-.5,.5)),.10,1.4,.22);
    yield* wait(.5);HORN.loud=0;yield* wait(.4);HORN.upTo=0;n.nh.R=H.hornLow;n.gazeLock={obj:m.rig.J.head};react(n,"surprised",2.2);yield* wait(1.2);
    look("nDown");yield* at1("nDown",2.4);for(const a of TRIO)if(a!==n)react(a,"laugh",5);look("faces");HAB.soon(1.2,()=>react(n,"laugh",6));yield* wait(4);
    look("nFall");yield* at1("nFall",.3);m.ko=false;react(m,"tipsy",5);yield* tween(m,down,sat,1.4,q=>easeInOut(q));m.gazeLock=headOf(n);yield* wait(2.0);
    /* he gets up behind another picture */
    look("nLaugh",true);m.lay=null;m.dip=0;m.rig.root.rotation.set(0,m.yaw,0);m.hands=null;m.feet=null;stand(m,m.pos.x,m.pos.z,y);m.snap=2;m.nh.L=null;m.nh.R=H.ear;m.gazeLock=headOf(n);react(m,"laugh",9);react(n,"laugh",9);n.nh.L=H.belly;yield* wait(3.4);
    look("nTalk");yield* at1("nTalk",2.6);n.nh.L=null;n.nh.R=H.back;yield* wait(.9);hornAway();n.nh.R=null;m.nh.R=null;yield* wait(.5);n.group=m.group=null;hornG.speaker=null;camAt="";
    const home=(function*(){yield* go(n,N_BACK);yield* sitDown(n);})(),chair=(function*(){yield* wait(1.2);m.walk="stiff";yield* go(m,[[1.78,-.35],[1.20,-.86],[.72,-1.10]]);yield* until(()=>!seen(0,1.1,-1.08),8);simHome();})();home.next();chair.next();
    for(let a=0,b=0;!(a&&b);){const d=yield;if(!a&&home.next(d).done)a=1;if(!b&&chair.next(d).done)b=1;}
    hornDone();n.sat=true;n.nh.L=H.fan;n.nh.R=HOLDS.table;santaKeep="";};
  function hornDone(){hornAway();nicolas.away=false;nicolas.group=sim.group=null;hornG.speaker=null;sim.leanTo=0;}
  const outScene=alone=>function*(){santaKeep="bar";yield* hush2();job={alone,roll:!alone};yield* until(()=>!job,320);hush=false;santaKeep="";};
  const santaScene=function*(){yield* omen(-9,7,-1);santaRun=santaTrip();santaRun.next();yield* until(()=>!santaRun,240);if(phase()==="soir"||phase()==="apres")yield* witness(playing&&TRIO.every(a=>a.sat)?TRIO:[standA,standB,standC],["laugh","enthusiastic"],3.2);};

  /* THE CONDUCTOR. `need`: the longest it can take; a scene is not begun if the clock would catch it */
  const SCENES={out:{need:290,run:outScene(false)},alone:{need:130,run:outScene(true)},ice:{need:110,run:iceScene},santa:{need:240,run:santaScene},chase:{need:110,run:chaseScene,easy:true},horn:{need:95,run:hornScene,easy:true},cut:{need:260,run:powerCut}},
    ORDER=["chase","out","horn","ice","santa","cut","alone","ice","horn","out","santa","chase","ice","out","santa","alone"],GAP=[28,48];
  /* the first round is the one above; after it, the same scenes in another order, never the same twice running nor two
     that happen in the street */
  const STREETS=/^(chase|santa)$/;
  function shuffle(){for(let k=0;k<400;k++){const L=ORDER.slice();for(let i=L.length;i-->1;){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]];}
    if(L[0]===ORDER[ORDER.length-1])continue;let ok=true;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];if(a===b||STREETS.test(a)&&STREETS.test(b)||/^(out|alone)$/.test(a)&&/^(out|alone)$/.test(b)){ok=false;break;}}if(ok){ORDER.splice(0,ORDER.length,...L);return;}}}
  let stage=null,sceneAt="",orderI=0,gapT=/^\w+$/.test(PARAM.get("scene")||"")?3:22,force=PARAM.get("scene")||"",waited=0,sceneN=0;
  const others=()=>{for(const s of sitters)if(s.st==="away"||s.st==="sat")s.stT=Math.max(s.stT,2);if(!visitor.active)visitor.vTimer=Math.max(visitor.vTimer,4);},
    doorFree=()=>!sitters.some(s=>s.st==="in"||s.st==="out")&&!visitor.active&&barista.st==="home"&&courier.st==="cab";
  const serve0=serviceStart;serviceStart=(a,m)=>stage||waited>0?false:serve0(a,m);
  function conduct(dt){
    const l=left();
    if(stage){others();if(stage.next(dt).done)endScene();return;}
    if(l<=HOME+FLY_IN+.6&&l>0||ko)return;
    if((gapT-=dt)>0)return;
    let n=SCENES[force]?force:ORDER[orderI%ORDER.length];if(!SCENES[force])force="";
    const S=SCENES[n],late=l>0&&l-S.need<HOME+FLY_IN+20,no=late||n==="santa"&&stay;
    if(no){if(force)force="";else orderI++;gapT=1;return;}
    waited+=dt;others();if(!S.easy&&!doorFree()&&waited<100)return;      /* the last visitor out first */
    if(rolling||together)return;
    if(!force){orderI++;if(orderI%ORDER.length===0)shuffle();}force="";waited=0;sceneN++;sceneAt=n;stage=S.run();stage.next();
  }
  function endScene(){stage=null;sceneAt="";camAt="";hush=false;santaKeep="";gapT=rnd(GAP[0],GAP[1]);waited=0;}
  /* EVERYTHING BACK WHERE IT GOES, whatever was going on: after the arrow, before midnight */
  function settle(){
    const was=sceneAt;endScene();cutOn=false;job=null;COP.k=MAINS.phone=0;MAINS.wave=1;lost.visible=false;courier.vPauseT=0;courier.skidTo=0;CHASE.alone=false;for(const a of[standB,standC])dark(a);for(const a of[standA,standB,standC,worker,drinker,reader])if(a.nh){take(a);a.nh=null;a.festive=false;a.gazeLock=null;}
    if(MAINS.k!==1||MAINS.zap||was==="cut"){MAINS.k=1;MAINS.zap=MAINS.help=0;mainsTick();keySpotHome();laptopShows("on");WET.visible=false;sparks.visible=arcs.visible=false;for(const a of CREW)if(!TRIO.includes(a)){take(a);a.nh=null;a.gazeLock=null;}remyGone();if(barista.scripted)floHome();}
    if(CHASE.on)chaseEnd();CHASE.east=0;
    if(courier.st!=="cab"){for(const b of courierBags)b.visible=false;courierHide(courier);courier.carry=false;courier.faceYaw=null;vanDoors(false);VAN.k=VAN.kb=0;vanApply();barista.gazeLock=null;}courierSt(courier,"cab",1e9);
    if(!stay&&(santaRun||santaIn)){santaRun=null;santaIn=false;santaAt="";take(santa);aboard(false);show(santa,false);santa.sack.visible=false;santa.dip=santa.dipTo=0;ride.mode="gone";team.visible=false;barista.gazeLock=null;}
    kit.visible=false;millIn=paperIn=false;rolling=together=smoking=playing=lit=false;trioG.speaker=null;trioG.laughing=0;joint.a=charles;joint.from=null;ko=false;
    hornDone();sweep();clearTable();start();
  }
  function skip(){                                 /* the right arrow: the only way out of a scene */
    if(!stage||DIR.cut||phase()!=="soir"&&phase()!=="apres")return;
    if(stay&&sceneAt==="santa")return;
    clearTimeout(DIR.cut);dipEl.classList.add("on");DIR.cut=setTimeout(()=>{DIR.cut=null;if(stage)settle();DIR.q=[];DIR.forced="";DIR.to("cards",true);dipEl.classList.remove("on");},330);
  }

  /* PLAY FIRST (Simon, 2026-12-30: "exactly the same stuff as GTA 5"). Any command between two scenes
     gives the visitor back: he walks, sits, talks to Simon, and nothing starts. Thirty seconds without one
     and he is gone, the camera is the evening's again and the next scene begins. During a scene there is
     nobody to move. */
  const IDLE=+PARAM.get("idle")||30;let human=false,idle30=0;
  const backEl=document.createElement("div");backEl.className="back";ui.appendChild(backEl);
  const seat0=showSeatMarker0;
  function enterPlay(){
    if(human||stage||!ready||phase()==="veille"||phase()==="fete"||DIR.cut)return;
    human=true;idle30=0;document.body.classList.remove("nye");document.body.classList.add("nyeplay");graded(1,1);sayEl.classList.remove("on");
    dressGuest();const g=guest;g.speed=1.2;g.active=true;g.vPauseT=0;g.walkK=0;g.walkPhase=0;g.prop=paper;g.sit=null;g.rootY=0;g.gazeLock=null;g.rig.root.visible=g.blob.visible=true;
    g.pos.set(GUEST_SPAWN[0],0,GUEST_SPAWN[1]);g.yaw=Math.atan2(GUEST_SEAT.x-GUEST_SPAWN[0],GUEST_SEAT.z-GUEST_SPAWN[1]);g.state="walk";g.mode="manual";g.moveTo=g.walkTarget=g.route=null;guestKeys.clear();entering=true;nudged=true;
    CAM.yaw=g.yaw+Math.PI;CAM.pitch=.19;CAM.yawV=0;CAM.idle=0;CAM.turn=CAM.auto=0;CAM.dist=CAM.distNow=2.7;CAM.sprint=false;CAM.sideNew=true;CAM.rayT=0;camColliders=null;
    showSeatMarker=seat0;showSeatMarker(true);promptEl.style.display="";cutTo("follow",true);renderer.shadowMap.needsUpdate=true;}
  function leavePlay(){
    if(!human)return;human=false;backEl.classList.remove("on");
    if(zoomItem)closeZoom(true);if(guest.state==="seated"||guest.state==="sit")leaveTable();closeTalk();abortChain();stopSpeaking();if(PARTY.on&&phase()==="soir")PARTY.end();
    showSeatMarker(false);showSeatMarker=()=>{};promptEl.style.display="none";guestKeys.clear();
    guest.moveTo=guest.walkTarget=guest.route=null;guest.sit=null;guest.rootY=0;guest.state="nye";guest.active=false;guest.rig.root.visible=guest.blob.visible=false;entered=false;
    document.body.classList.remove("nyeplay","band","two","seated","cine","talking");document.body.classList.add("nye");DIR.q=[];DIR.to("room",true);gapT=2.5;}
  const atWork=()=>speaking||!!ACT||reading||!!zoomItem||cvPanelOpen()||PARTY.on||guestKeys.size>0||!!guest.moveTo||guest.mode==="auto";
  function playTick(dt){
    if(atWork())idle30=0;else idle30+=dt;
    const r=Math.ceil(IDLE-idle30),on=r<=10;backEl.classList.toggle("on",on);if(on){const t=T("La soirée reprend dans ","The evening is back in ")+r;if(backEl.textContent!==t)backEl.textContent=t;}
    if(idle30>=IDLE)leavePlay();}
  GUEST_BLOCKERS.push([TREE[0],TREE[1],.80],[3.10,2.97,.36],[2.36,2.52,.36],[3.07,2.30,.52]);

  /* ---------------- MIDNIGHT ---------------- */
  const FIVE=JB_DANCERS;let skyDue=false,gathered=false,partied=false,ended=false,bang=false,fwT=0,confT=0,run={};
  function clearHands(){for(const a of agents){take(a);}}
  /* under a cut, everybody is on their feet round Simon's table, a glass in the hand */
  function gather(){
    leavePlay();letGo(floriane);if(!gathered)settle();gathered=true;hush=true;playing=rolling=together=smoking=false;simHome();clearTable();turn="";run={};santaRun=null;santaIn=stay=true;santaAt="";santa.dipTo=santa.dip=0;ride.park();aboard(false);santa.sack.visible=false;
    G_STAND.members=[];G_STAND.speaker=null;
    FIVE.forEach((a,i)=>{const p=PARTY.SPOTS[i];a.scripted=true;a.group=null;a.shots.length=0;a.typing=false;a.sip=null;a.sipWant=false;if(a.cup&&a.cupRest){a.cup.position.copy(a.cupRest);a.cup.rotation.set(0,0,0);}
      a.rootY=0;stand(a,p[0],p[1],Math.atan2(-p[0],.12-p[1]));a.nh={L:null,R:H.flute};give(a);});
    /* Floriane between the two others: Léa and Charles are friends, not a couple (Simon, 2026-12-31) */
    [[charles,2.45,-.35],[floriane,2.75,.55],[lea,2.62,1.45],[santa,2.15,-1.35],[nicolas,-.12,1.98]].forEach(q=>{const a=q[0];show(a,true);stand(a,q[1],q[2],Math.atan2(-q[1],.12-q[2]));a.nh.L=null;a.nh.R=H.flute;give(a);});
    for(const a of agents)if(a.nh||a===barista)a.gazeLock={obj:simonHead};
    DIR.to("dance1");
  }
  function dance(filmed){
    partied=true;const tr=MUSIC[0];
    if(music)jbPlayTrack(MUSIC.indexOf(tr),true),jbSeek(JB.els[JB.cur],Math.max(0,tr.kick-PARTY.LEAD));
    PARTY.start(tr);PARTY.S.cue=1;PARTY.S.free=true;PARTY.S.t=PARTY.LEAD-left();FACE.simon.react("enthusiastic",5);
    if(!filmed){PARTY.S.t=PARTY.LEAD;PARTY.S.cue=8;gatherParty();}
  }
  /* they hear the same song, not the same instant of it; and every now and then one of them has an idea */
  const IDEAS=[["twist","roof"],["disco","clap"],["monkey","sky"],["roof","disco"],["clap","twist"]];let ideaT=6;
  function own2(dt){
    const b=PARTY.S.beat||0;
    agents.forEach((a,i)=>{if(!a.dn)return;if(!a.dn.mine){a.dn.mine=1;a.dn.late=.03+.19*((i*37%10)/10);}
      if(a.idea>0&&(a.idea-=dt)<=0&&a.dn.act===a.ideaF)a.dn.actTo=0;
      const h=a.rig.hatNye;if(h){if(!h.r0)h.r0=h.rotation.clone();if(!a.lay&&!a.ko){h.rotation.z=h.r0.z+.13*Math.sin((b-a.dn.late)*Math.PI);h.rotation.x=h.r0.x+.07*Math.cos((b-a.dn.late)*Math.PI*2);}}});
    /* Nicolas dances with his megaphone, and talks into it (Simon, 2026-12-31) */
    if(!HORN.moved&&DIR.name==="sky"&&!ICE.on){HORN.moved=true;stand(nicolas,1.68,1.72,Math.atan2(-1.68,.12-1.72));}      /* out of the way of the last ten seconds; then, while everybody looks at the sky, in the middle */
    if(nicolas.dn&&!nicolas.lay){const d=nicolas.dn;if(!d.act){d.act=hornAct;d.actK=0;d.actTo=1;d.actQ=.06;d.body=false;}hornOut();const q=hornBar(b);HORN.high=true;HORN.upTo=q>.5?0:1;HORN.loud=q<.1&&HORN.up>.9?1:0;
      if((HORN.say=(HORN.say||0)-dt)<0){HORN.say=rnd(5,9);react(nicolas,pick(["enthusiastic","laugh"]),4);if(ICE.on&&DIR.name==="iHorn"||Math.random()<.25)blare(rnd(1.2,2.4));}}
    if((ideaT-=dt)<0){ideaT=rnd(2.5,5);if(ICE.on)return;const L=agents.filter(a=>a.dn&&!a.dn.seat&&!a.dn.tight&&!a.dn.body&&!a.dn.act&&a!==guest&&a.rig.root.visible),a=L.length&&pick(L);if(!a)return;
      const m=DANCE.moves[pick(IDEAS[agents.indexOf(a)%5])];if(!m)return;const sd=a.dn.side;a.ideaF=(o,q)=>m(o,q,sd,((q%8)+8)%8);a.dn.act=a.ideaF;a.dn.actK=0;a.dn.actTo=1;a.dn.actQ=.06;a.idea=rnd(4,7);react(a,"laugh",3);}}
  /* twelve beats at his lips, four over his head */
  const hornBar=b=>{if(HORN.keep)return 0;const q=((b%16)+16)%16;return smooth01(11.2,12,q)*(1-smooth01(15.2,16,q));};
  const hornAct=(o,b)=>{const k=hornBar(b),s=Math.sin(b*Math.PI),y=.022*Math.cos(b*Math.PI*2),m=(u,v)=>v+(u-v)*k;
    DANCE.T(o,1,.04*s,-.035+y,0,0,.08*s,.02*s,.02,0,-.03*s,m(-.06,-.02),.05*s,.02*s,m(-.10,.02),0,.05*s);
    DANCE.H(o,1,m(.24,.060),m(1.86,1.462)+y,m(.16,.190),m(-.10,-.30),m(.70,.12),m(.55,.95),-1,-.05,-.28,.8,-1,-.25);
    const p=Math.max(0,s);DANCE.H(o,-1,.30,1.36+.34*p,.24,-.10,.95,.20,-1,.05,-.2,1,-.8,-.2);stand2h(o);return "carry";},
    stand2h=o=>{for(const S of[1,-1])DANCE.F(o,S,1,0,[S*.16],[S>0?-.05:.06],.25);};
  const gatherParty=()=>{PARTY.S.cue=4;};          /* its own cue 4 sets the floor; the film's other shots are skipped below */
  function strike(){                               /* 00:00:00 */
    bang=true;clearHands();for(const a of agents){if(a.nh){a.nh.L=a.nh.R=null;}a.dip=a.dipTo=0;a.beat=0;}
    YEAR[3].userData.go=1e-6;seven.visible=true;seven.scale.setScalar(.01);
    bigEl.className="big";void bigEl.offsetWidth;bigEl.textContent=T("Bonne année 2027 !","Happy New Year 2027!");bigEl.classList.add("year");setTimeout(()=>bigEl.classList.add("low"),5000);setTimeout(()=>bigEl.classList.add("off"),16000);      /* out of the way of the people it is about */
    burst(CN);streamers(RN);for(let i=0;i<5;i++)setTimeout(()=>shell(),i*300);giveAll();
  }
  const giveAll=()=>{for(const r of [lea,floriane,standC,barista,standB,charles,nicolas,worker,reader,standA,drinker].map(a=>a.rig).concat(simonRig))giveHat(r);};
  /* Florence arrives and faces what she came for: a quarter turn, which the cafe takes in one picture. On a
     television it is a jump, so tonight she takes a third of a second over it */
  const service1=tickService;tickService=function(a,dt){
    const y=a.yaw,was=a.st;service1(a,dt);
    if(was==="walk"&&a.st!=="walk"){a.faceTo=a.yaw;a.yaw=y;}else if(a.st==="walk")a.faceTo=null;};      /* the staff think a few times a second only: the turn itself is in turns(), every picture */
  const turns=dt=>{for(const a of[barista,waiter])if(a.faceTo!=null){if(a.dn||a.scripted){a.faceTo=null;continue;}a.yaw=angleDamp(a.yaw,a.faceTo,.12,dt);if(Math.abs(Math.sin((a.yaw-a.faceTo)/2))<.004){a.yaw=a.faceTo;a.faceTo=null;}}};
  /* THE ICE FIGHT (Simon, 2026-12-30). One moment of the dance among others: half a minute after midnight,
     then every two or three minutes, never the same way twice. Gauthier throws his ice cubes, Weiyi gets them
     in the face and now and then goes down; Floriane has taught Santa the chicken dance; Florence dances with
     Simon, on his steps. They change places in the black of a cut. */
  const ICE=(()=>{
  const NP=DANCE.N,_dA=new Float32Array(NP),_dB=new Float32Array(NP),dpose0=DANCE.pose;
  DANCE.pose=function(d,b,w,amp){                  /* d.act: a move of one's own, over the party's, actK of it */
    dpose0(d,b,w,amp);const k=d.act?(d.actK||0)*w:0;if(k<.002)return;
    _dA.fill(0);const g=d.act(_dA,b),P=d.P;for(let i=0;i<NP;i++)P[i]+=(_dA[i]-P[i])*k;if(k>.4){d.g=g;d.fore="";}};
  const dance0=danceLayer;danceLayer=function(a,buf,dt){if(a.lay){a.jbW=0;a.jbDance=false;return;}dance0(a,buf,dt);};
  const stand2=(o,x)=>{for(const S of[1,-1])DANCE.F(o,S,1,0,[S*(x||.14)],[S>0?-.05:.06],.25);};
  /* a throw, by its own clock: the hand in the bucket, behind the ear, and out */
  const TH={t:9,n:0,out:false},KEY=[[-.06,1.31,.34, 0,-1,.25, 0,-.25,-1, 1,-.3,-.5],[.33,1.74,-.10, .05,.75,-.65, 0,.5,.85, 1,.05,-.3],[.10,1.60,.55, -.05,.05,1, 0,-1,.1, .8,-.5,.2]];
  const throwAct=(o,b)=>{
    const t=TH.t,u=smooth01(.45,.95,t),v=smooth01(1.02,1.20,t),r=smooth01(1.45,1.95,t),d=.5+.5*Math.cos(b*Math.PI*2),q=(i)=>{const a=mix(KEY[0][i],KEY[1][i],u);return mix(mix(a,KEY[2][i],v),KEY[0][i],r);},c=.42*u*(1-v)-.38*v*(1-r);
    DANCE.T(o,1,0,-.03-.02*d,.05*v*(1-r)-.03*u*(1-v), 0,c*.4,0, .02,c*.3,0, .04+.16*v*(1-r)-.10*u*(1-v),c,0, -.02,-c*.8,0);
    DANCE.H(o,1,q(0),q(1),q(2),q(3),q(4),q(5),q(6),q(7),q(8),q(9),q(10),q(11));DANCE.H(o,-1,.12,1.04,.33,.02,0,1,0,1,0,.55,-1,-.35);stand2(o,.17);return "tray";};
  const shieldAct=o=>{DANCE.T(o,1,-.03,-.07,-.05, -.05,.30,0, -.05,.14,0, -.06,.22,0, .22,.45,.10);for(const S of[1,-1])DANCE.H(o,S,.10,1.53,.25,-.30,.95,.05,0,.05,1,.85,-.9,.1);stand2(o);return "flat";};
  /* beaks, wings, down and up, clap: two beats of each */
  const DUCK=[
    (o,b)=>{const y=.03*Math.cos(b*Math.PI*4);DANCE.T(o,1,.03*Math.sin(b*Math.PI),-.04-y*.5,0,0,0,0,.02,0,0,.04,0,0,.06*Math.cos(b*Math.PI*2),0,.06*Math.sin(b*Math.PI));for(const S of[1,-1])DANCE.H(o,S,.19,1.37+y,.34,-.10,.10,1,-1,0,.05,1,-.6,-.2);stand2(o);return "pinch";},
    (o,b)=>{const f=Math.sin(b*Math.PI*4);DANCE.T(o,1,0,-.03+.02*f,0,0,0,0,.05,0,0,.08,0,0,-.05,0,.05*f);for(const S of[1,-1])DANCE.H(o,S,.17,1.27+.03*f,.13,-.55,-.65,.5,-1,0,-.2,1,.15+.75*f,-.25);stand2(o);return "fist";},
    (o,b)=>{const q=((b%2)+2)%2,D=Math.sin(Math.PI*q/2),v=Math.sin(b*Math.PI*4);DANCE.T(o,1,0,-.05-.16*D,-.03*D,.06*D,-.10*v,0,.08*D,.05*v,0,.10*D,.24*v,0,-.12*D,-.12*v,0);for(const S of[1,-1])DANCE.H(o,S,.27,1.07-.05*D,.22+.04*v*S,-.3,.2,.95,-.95,-.1,.2,.9,-.8,-.5);stand2(o,.18);return "fist";},
    (o,b)=>DANCE.moves.clap(o,b*2,1)];
  const duckAct=(o,b)=>{const n=Math.floor(b/2),k=smooth01(0,.35,b-n*2),m=i=>((i%4)+4)%4,g=DUCK[m(n)](o,b);if(k<1){_dB.fill(0);DUCK[m(n-1)](_dB,b);for(let i=0;i<NP;i++)o[i]=_dB[i]+(o[i]-_dB[i])*k;}return g;};
  /* the bucket, and what flies out of it */
  const iceG=new THREE.Group(),bucket=new THREE.Group(),cubes=[];
  {const Z=std(0xaab0b6,.32,.75),W=new THREE.MeshStandardMaterial({color:srgbL(0xdff0ff),roughness:.06,transparent:true,opacity:.78,envMapIntensity:1.6}),g=new THREE.BoxGeometry(.034,.030,.034);
    const b=mesh(new THREE.CylinderGeometry(.105,.080,.17,28,1,true),Z,[0,.085,0]);b.material.side=THREE.DoubleSide;const r=mesh(new THREE.TorusGeometry(.105,.005,8,32),Z,[0,.17,0]);r.rotation.x=Math.PI/2;bucket.add(b,r,mesh(new THREE.CylinderGeometry(.080,.080,.006,28),Z,[0,.003,0]));
    for(let i=0;i<16;i++){const a=i*2.4,q=.020*Math.sqrt(i)+.004,c=mesh(g,W,[Math.cos(a)*q,.145+.012*(i%3),Math.sin(a)*q],false);c.rotation.set(i,i*2,i*3);bucket.add(c);}
    for(let i=0;i<34;i++){const o=mesh(g,W,null,false);o.visible=false;iceG.add(o);cubes.push({o,t:99,T:0,hit:false,v:V3(0,0,0),w:V3(0,0,0)});}EXTRA.add(iceG);}
  let cubeN=0,bucketH=null,ice=null,iceT=32,iceN=0,downs=0,iceWas=null;
  /* his hat goes at the first handful. It is a copy that flies: his own waits to be given back */
  const lostHat={o:null,v:V3(0,0,0)};
  function hatOff(a,sx){const h=a.rig.hatNye;if(!h||!h.visible||lostHat.o)return;const o=lostHat.o=h.clone();h.updateWorldMatrix(true,false);h.matrixWorld.decompose(o.position,o.quaternion,o.scale);h.visible=false;lostHat.a=a;EXTRA.add(o);lostHat.v.set(sx*rnd(.7,1.2),1.5,rnd(-.6,.6));}
  function hatTick(dt){const o=lostHat.o;if(!o||o.position.y<=.035)return;const v=lostHat.v;v.y-=7.5*dt;o.position.addScaledVector(v,dt);o.rotation.x+=dt*5;o.rotation.z+=dt*4;if(o.position.y<.035){o.position.y=.035;o.rotation.set(Math.PI/2,0,1.1);}}
  function hatBack(){if(!lostHat.o)return;EXTRA.remove(lostHat.o);lostHat.o=null;lostHat.a.rig.hatNye.visible=true;}
  function throwIce(from,to){                      /* a handful: most of it in the face, the rest over the shoulder */
    from=from||courier;to=to||worker;const H=to.rig.J.head.getWorldPosition(_p).clone();H.y+=.09;palm(from,"R",_a,.12,.03);
    for(let i=0;i<6;i++){const c=cubes[cubeN++%cubes.length],T=rnd(.40,.50),hit=i<4,q=hit?.05:.28;c.o.position.copy(_a);c.o.position.x+=rnd(-.03,.03);c.o.position.y+=rnd(-.03,.03);c.o.scale.setScalar(rnd(.8,1.25));c.o.visible=true;c.t=0;c.T=T;c.hit=hit;
      const x=H.x+rnd(-q,q)+(hit?.10:-.05)*(to===worker?1:-1),y=H.y+rnd(-q,q),z=H.z+rnd(-q,q);c.v.set((x-c.o.position.x)/T,(y-c.o.position.y)/T+4.9*T,(z-c.o.position.z)/T);c.w.set(rnd(-14,14),rnd(-14,14),rnd(-14,14));}}
  function iceTick(dt){
    hatTick(dt);
    if(iceG.live){let any=false;for(const c of cubes){if(!c.o.visible)continue;any=true;c.t+=dt;const p=c.o.position;c.v.y-=9.8*dt;p.addScaledVector(c.v,dt);
        if(c.hit&&c.t>=c.T){c.hit=false;if(!TH.back)hatOff(worker,-1);c.v.set(rnd(.3,1.6)*(TH.back?-1:1),rnd(.2,1.7),rnd(-1,1));if(!TH.out){TH.out=true;TH.hits=(TH.hits||0)+1;for(let i=0;i<3;i++)puff(V3(p.x,p.y,p.z),V3(rnd(0,.6),rnd(0,.3),rnd(-.4,.4)),.05,.6,.35);}}
        if(p.y<.02){p.y=.02;c.v.y=Math.abs(c.v.y)*.32;c.v.x*=.7;c.v.z*=.7;c.w.multiplyScalar(.45);if(c.v.y<.25)c.v.y=0;}
        c.o.rotation.x+=c.w.x*dt;c.o.rotation.y+=c.w.y*dt;c.o.rotation.z+=c.w.z*dt;if(c.t>5){const k=c.o.scale.x-dt*.5;if(k<.05)c.o.visible=false;else c.o.scale.setScalar(k);}}
      if(!any)iceG.live=false;}
    TH.t+=dt;for(const a of agents)if(a.dn&&a.dn.act)a.dn.actK=damp(a.dn.actK||0,a.dn.actTo||0,a.dn.actQ||.10,dt);
    if(ice){if(ice.next(dt).done)iceOff();}
    else if(!human&&!DIR.cut&&PARTY.dancing&&worker.dn&&santa.dn&&floriane.dn&&barista.dn&&left()>-PARTY_LEN+75&&(iceT-=dt)<0){ice=iceDance();ice.next();}}
  const act=(a,f,q)=>{if(a.dn){a.dn.act=f;a.dn.actTo=f?1:0;a.dn.actK=0;a.dn.actQ=q;a.dn.body=false;}};
  /* whoever the music found between the two of them and the lens steps aside for the while */
  const inWay=()=>agents.filter(a=>a.dn&&!a.dn.seat&&a!==guest&&a.rig.root.visible&&![worker,santa,floriane,barista,standB,standC,lea,charles,courier].includes(a)&&a.pos.x>.9&&a.pos.x<4&&a.pos.z>-3.3&&a.pos.z<-.95);
  const homeOf=a=>{const w=(iceWas||[]).find(w=>w.a===a);if(w){upright(a);stand(a,w.x,w.z,w.yaw);a.lookT=0;if(a.dn){a.dn.act=null;a.dn.actK=a.dn.actTo=0;}}};
  function keepPlaces(){if(iceWas)return;iceWas=[worker,santa,floriane,barista,standB,standC,lea,charles].concat(inWay().filter(a=>a!==nicolas)).map(rowOf).concat([rowOf(nicolas)]);}
  const rowOf=a=>{const d=a.dn||{};return {a,x:a.pos.x,z:a.pos.z,yaw:a.yaw,d,side:d.side,lead:d.lead,tight:d.tight,body:d.body};};
  /* a piece of floor to itself: whoever dances there goes to one of the free corners until the cut back */
  function clearOut(x0,x1,z0,z1){const F=[[-1.55,1.75],[-1.85,.35],[-.75,2.15],[-1.75,-1.35],[.35,-1.95]].filter(q=>!agents.some(a=>a.dn&&a!==guest&&a.rig.root.visible&&Math.hypot(a.pos.x-q[0],a.pos.z-q[1])<.65));
    for(const a of agents){if(!a.dn||a.dn.seat||a===guest||(a===nicolas?HORN.keep:a.dn.act)||!a.rig.root.visible||a.pos.x<x0||a.pos.x>x1||a.pos.z<z0||a.pos.z>z1||a===barista)continue;const q=F.shift();if(!q)return;if(!iceWas.some(w=>w.a===a))iceWas.push(rowOf(a));goTo(a,q[0],q[1],0,.12);}}
  /* those of the moment before, home again, their glasses with them */
  const cleared=()=>{props();homeOf(lea);homeOf(charles);homeOf(nicolas);for(const a of toasters)take(a);};
  const goTo=(a,x,z,fx,fz)=>{upright(a);stand(a,x,z,Math.atan2(fx-x,fz-z));if(a.dn){a.dn.seat=false;a.dn.tight=false;}};
  function upright(a){if(!a.lay)return;a.lay=null;a.dip=0;a.ko=false;a.rig.root.rotation.set(0,a.yaw,0);a.hands=null;a.feet=null;a.snap=2;}
  function placesBack(){                           /* everybody where the dance had put them */
    props();
    if(bucketH){drop(bucketH);EXTRA.remove(bucket);bucketH=null;}if(courier.rig.root.visible){courier.dn=null;courier.jbW=0;courier.jbDance=false;courier.gazeLock=null;courierHide(courier);}
    for(const w of iceWas||[]){const a=w.a;upright(a);stand(a,w.x,w.z,w.yaw);a.lookT=0;if(a.dn){Object.assign(a.dn,{side:w.side,lead:w.lead,tight:w.tight,body:w.body,act:null,actK:0,actTo:0});}}
    for(const a of toasters)take(a);hatBack();TH.back=false;iceWas=null;for(const c of cubes)c.o.visible=false;guest.pos.set(PARTY.FLOOR[0],0,PARTY.FLOOR[1]);PARTY.S.lookT=0;}
  function iceOff(now){ice=null;camAt="";iceT=rnd(110,170);if(now){atCut=null;placesBack();}else atCut=placesBack;}
  const frame=function*(n,f){camAt=n;if(f)atCut=f;yield* until(()=>DIR.name===n&&!DIR.cut,6);};
  const fight=function*(){
    const falls=downs===0&&iceN>1||Math.random()<.45,n=falls?3:4;
    yield* frame("iFight",()=>{keepPlaces();cleared();homeOf(barista);homeOf(standB);homeOf(standC);iceWas.slice(8,11).filter(w=>w.a!==nicolas).concat(iceWas.filter(w=>(w.a===lea||w.a===charles)&&w.x>.9&&w.x<4&&w.z>-3.3&&w.z<-.95)).forEach((w,i)=>{const q=[[3.25,-.15],[3.40,.60],[1.65,.20]][i];if(q)goTo(w.a,q[0],q[1],0,.12);});goTo(santa,1.75,1.10,1.5,3.2);goTo(worker,1.60,-1.75,3.35,-1.45);show(courier,true);goTo(courier,3.35,-1.45,1.6,-1.75);courier.carry=false;courier.faceYaw=null;for(const b of courierBags)b.visible=false;bucketH=hold(courier,"L",bucket,()=>{palm(courier,"L",bucket.position,.085,.004);bucket.rotation.set(0,courier.yaw,0);});TH.t=9;TH.hits=0;});
    yield* until(()=>courier.dn&&worker.dn,2);if(!courier.dn||!worker.dn)return;act(courier,throwAct,.08);act(worker,shieldAct,.05);worker.dn.actTo=0;react(courier,"laugh",30);
    const eyes=()=>{courier.lookT=worker.lookT=3;courier.gazeLock=headOf(worker);worker.gazeLock=headOf(courier);};eyes();yield* wait(1.2);
    for(let i=0;i<n;i++){
      eyes();TH.t=0;TH.out=false;yield* until(()=>TH.t>=1.12,3);iceG.live=true;throwIce();const h=TH.hits;yield* until(()=>TH.hits>h,1);
      if(falls&&i===n-1)break;
      worker.dn.actTo=1;react(worker,"angry",2.4);if(i===0)camAt="iHit";yield* wait(rnd(.7,.95));worker.dn.actTo=0;yield* wait(rnd(.5,1.2));if(i===1)camAt="iFight";}
    if(falls){
      downs++;const a=worker,y=a.yaw,sx=Math.sin(y),sz=Math.cos(y),h=a.rig.restJ.pelvis[1]*a.rig.root.scale.y,P=(k,py,b,o)=>({p:[a.pos.x-sx*k,py,a.pos.z-sz*k],y,b,o});
      const up=P(0,h,0,"reel"),mid=P(.38,h*.62,.85,"reel"),down=P(.62,.125,Math.PI/2,"flat"),sat=P(.62,.125,.05,"up");
      a.gazeLock=null;a.lookT=60;lieDown(a);lay(a,up,up,0);react(a,"ko",60);a.ko=true;
      yield* tween(a,up,mid,.38,q=>q*q*(1.6-.6*q),q=>q*q);yield* tween(a,mid,down,.22,q=>q);for(let i=0;i<8;i++)puff(V3(rnd(.1,1.4),.05,rnd(-2.1,-1.4)),V3(rnd(-.5,.5),.12,rnd(-.5,.5)),.10,1.3,.22);
      yield* frame("iDown");yield* wait(3.2);a.ko=false;react(a,"tipsy",5);yield* tween(a,down,sat,1.3,q=>easeInOut(q));yield* wait(2.2);
    }else{                                          /* a hand to his cheek; he looks at it; there is some left in his collar */
      yield* wait(.4);react(worker,"thinking",2);act(worker,cheekAct,.07);yield* wait(1.7);react(worker,"sly",3);act(worker,throwAct,.08);act(courier,shieldAct,.05);courier.dn.actTo=0;TH.t=0;TH.out=false;TH.back=true;camAt="iFight";
      yield* until(()=>TH.t>=1.12,3);iceG.live=true;throwIce(worker,courier);courier.dn.actTo=1;react(courier,"surprised",1.5);react(worker,"laugh",6);yield* wait(1.4);courier.dn.actTo=0;react(courier,"laugh",5);TH.back=false;yield* wait(2);}
  };
  const cheekAct=o=>{DANCE.T(o,1,0,-.03,0,0,-.10,0,.04,-.05,0,.06,-.10,0,.14,-.12,.10);DANCE.H(o,1,.105,1.585,.115,-.12,.96,.05,-.9,.1,-.4,.9,-.9,.1);DANCE.H(o,-1,.20,.90,.10,0,-1,.2,-1,0,.1,.3,.1,-1);stand2(o);return "flat";};
  /* A TOAST (audit, point 83): three glasses that meet. There was a hug in front of it, Léa and Charles: they are
     friends, not a couple, and Simon does not want them dancing together (2026-12-31). They never share a moment */
  const toasters=[santa,floriane,barista];
  const clinkAct=(o,b)=>{const q=Math.pow(Math.max(0,Math.sin(b*Math.PI*.5)),3);DANCE.T(o,1,.02,-.03-.02*Math.cos(b*Math.PI*2),0,0,0,0,.02,0,0,.04+.03*q,.10,0,-.04,-.05,0);DANCE.H(o,1,.09,1.36+.10*q,.34+.07*q,-.20,.25,.95,-1,-.05,-.2,.7,-1,-.3);DANCE.H(o,-1,.22,.98,.12,0,-1,.3,-1,0,.1,.3,.1,-1);stand2(o);return "carry";};
  const toast=function*(){
    yield* frame("iToast",()=>{keepPlaces();cleared();for(const a of[worker,standB,standC])homeOf(a);
      goTo(santa,2.92,.14,3.10,.75);goTo(floriane,3.30,-.02,3.12,.75);goTo(barista,3.62,.36,3.10,.75);
      for(const a of toasters){act(a,clinkAct,.05);give(a);}clearOut(1.5,4.2,-.4,3);});      /* last: it leaves alone whoever has something to do */
    for(const a of toasters){a.lookT=20;a.gazeLock=null;react(a,"laugh",9);}for(let q=0;q<7.5;){q+=yield;const g=Math.floor(q/2.2);toasters.forEach((a,i)=>{a.gazeLock=headOf(toasters[(i+1+g%2)%3]);});}
    for(const a of toasters){if(a.dn)a.dn.actTo=0;a.lookT=0;}};
  /* FLORIANE AND HER COINTREAU (Simon, 2026-12-31): she dances for the lens, the bottle in her hand. Held by the neck,
     so that the label is seen; the square bottle, its amber glass and the orange label, drawn here */
  const coin=new THREE.Group();
  {const G=new THREE.MeshPhysicalMaterial({color:srgbL(0x8a3f10),roughness:.10,metalness:0,clearcoat:1,envMapIntensity:1.5}),K=std(0xc9a24a,.32,.8),q=.036,r=.010,sh=new THREE.Shape(),b=new THREE.Group();
    sh.moveTo(-q+r,-q);sh.lineTo(q-r,-q);sh.quadraticCurveTo(q,-q,q,-q+r);sh.lineTo(q,q-r);sh.quadraticCurveTo(q,q,q-r,q);sh.lineTo(-q+r,q);sh.quadraticCurveTo(-q,q,-q,q-r);sh.lineTo(-q,-q+r);sh.quadraticCurveTo(-q,-q,-q+r,-q);
    const body=new THREE.ExtrudeGeometry(sh,{depth:.158,bevelEnabled:true,bevelThickness:.006,bevelSize:.004,bevelSegments:3,curveSegments:6});body.rotateX(-Math.PI/2);body.translate(0,.006,0);
    const neck=new THREE.LatheGeometry([[.038,.160],[.034,.174],[.022,.188],[.0155,.200],[.0145,.240],[.0165,.243],[.0165,.250],[0,.250]].map(p=>new THREE.Vector2(p[0],p[1])),24);
    const paint=(g,w,h)=>{g.fillStyle="#e8701a";g.fillRect(0,0,w,h);g.strokeStyle="#f3d48c";g.lineWidth=9;g.strokeRect(14,14,w-28,h-28);g.fillStyle="#fff3dc";g.textAlign="center";g.textBaseline="middle";g.font="700 88px 'Space Grotesk',sans-serif";g.fillText("COINTREAU",w/2,h*.44,w-52);g.font="500 40px 'Space Grotesk',sans-serif";g.fillText("LIQUEUR D’ORANGE",w/2,h*.66,w-90);g.fillStyle="#a01c1c";g.fillRect(w/2-52,h*.80,104,20);};
    const lt=canvasTex(512,640,paint),L=new THREE.MeshStandardMaterial({map:lt,roughness:.55,emissive:new THREE.Color(.42,.42,.42),emissiveMap:lt}),f=new THREE.PlaneGeometry(.076,.108);
    b.add(mesh(body,G),mesh(neck,G),mesh(new THREE.CylinderGeometry(.0175,.0175,.030,20),K,[0,.262,0]));for(const z of[1,-1]){const o=mesh(f,L,[0,.086,z*.0412],false);if(z<0)o.rotation.y=Math.PI;b.add(o);}
    b.position.y=-.222;b.scale.setScalar(1.22);b.position.y*=1.22;coin.add(b);coin.visible=false;EXTRA.add(coin);}
  let coinH=null;const _cq=new THREE.Euler();
  const coinAct=(o,b)=>{const q=((b%8)+8)%8,k=smooth01(0,.7,q)*(1-smooth01(4,4.7,q)),s=Math.sin(b*Math.PI),y=.025*Math.cos(b*Math.PI*2),m=(u,v)=>v+(u-v)*k;      /* k: over her head; then towards the lens, for everybody to read */
    DANCE.T(o,1,.045*s,-.03+y,m(0,.03),0,.10*s,.03*s,m(-.03,.05),0,-.05*s,.02,m(-.10,.12),.07*s,-.03,.05*s,.10*s);
    DANCE.H(o,1,m(.22+.07*s,.13+.03*s),m(1.80,1.47)+y,m(.20,.44),m(-.25,-.55),m(.80,.25),m(.50,.80),-1,-.05,-.25,.9,-.7,-.3);
    DANCE.H(o,-1,.36,m(1.40,1.62)+.05*s,.20,-.10,.97,.20,-.5,0,.85,1,-.7,-.3);stand2(o,.15);return "carry";};
  const cointreau=function*(){
    yield* frame("iCoin",()=>{keepPlaces();cleared();for(const a of[worker,barista,standB,standC,santa])homeOf(a);goTo(floriane,2.22,1.60,2.02,3.3);act(floriane,coinAct,.06);coin.visible=true;
      coinH=hold(floriane,"R",coin,()=>{palm(floriane,"R",coin.position,.080,.022);const b=PARTY.S.beat||0;_cq.set(.10,floriane.yaw,.16*Math.sin(b*Math.PI),"YXZ");coin.quaternion.setFromEuler(_cq);});clearOut(1.2,4.2,.2,3.3);});
    floriane.lookT=20;floriane.gazeLock={obj:camera};react(floriane,"laugh",11);for(let q=0;q<10;)q+=yield;floriane.lookT=0;floriane.gazeLock=null;if(floriane.dn)floriane.dn.actTo=0;};
  /* RÉMI JUGGLES WITH LIT BULBS (Simon, 2026-12-31), he is the electrician. The cascade of three: each hand catches every C
     seconds and keeps what it caught for D, so a bulb flies for 1.5 C - D. In the hand it follows the real palm; in the
     air it ends on the palm it is going to, wherever that is by then. They shine by their own colour: no lamp is added */
  const JC=.92,JD=.50,JF=1.5*JC-JD,JH=9.81*JF*JF/8,bulbs=[];
  {const g=new THREE.LatheGeometry([[0,-.002],[.010,0],[.0135,.004],[.0135,.026],[.016,.032],[.027,.054],[.0325,.074],[.030,.094],[.019,.108],[0,.113]].map(p=>new THREE.Vector2(p[0],p[1])),22),c=new THREE.CylinderGeometry(.0142,.0125,.027,16),M=lampM(3.4,2.35,1.15),B=std(0xb9bcc0,.3,.85);
    for(let i=0;i<3;i++){const o=new THREE.Group(),n=new THREE.Group(),h=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color:0xffb45a,transparent:true,opacity:.34,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
      n.add(mesh(g,M,null,false),mesh(c,B,[0,.012,0],false));n.position.y=-.058;h.scale.setScalar(.42);o.add(n,h);o.scale.setScalar(1.22);o.visible=false;EXTRA.add(o);bulbs.push({o,p:V3(0,0,0),n:-1,held:false});}}
  let jugT=0,jugH=null;const _jb=V3(0,0,0);
  const jugAct=(o,b)=>{const y=.018*Math.cos(b*Math.PI*2);DANCE.T(o,1,.02*Math.sin(jugT*Math.PI*2/JC),-.03+y,0,0,0,0,.02,0,0,.02,0,0,-.16,.05*Math.sin(jugT*Math.PI*2/JC),0);
    for(const S of[1,-1]){const q=(((jugT/JC+(S>0?0:.5))%1)+1)%1,f=JD/JC,k=q<f?q/f:(q-f)/(1-f),e=easeInOut(k),x=q<f?.29-.15*e:.14+.15*e,h=q<f?1.12-.11*Math.sin(Math.PI*k)+.07*k*k:1.19-.07*e;DANCE.H(o,S,x,h,.35,0,.06,1,0,1,-.05,.55,-1,-.35);}
    stand2(o,.17);return "tray";};
  function jugTick(){
    bulbs.forEach((B,i)=>{const t=jugT/JC-i+3,q=t/1.5,n=Math.floor(q),u=(q-n)*1.5*JC,S=n%2?"L":"R",p=B.o.position;
      if(u<JD||B.n<0){palm(remy,S,p,.080,.020);p.y+=.062;B.p.copy(p);B.o.rotation.set(0,i,0);B.n=n;}
      else{const k=(u-JD)/JF;palm(remy,S==="R"?"L":"R",_jb,.080,.020);_jb.y+=.062;p.lerpVectors(B.p,_jb,k);p.y+=4*JH*k*(1-k);B.o.rotation.set(k*Math.PI*2,i,0);}});}
  const juggles=function*(){
    yield* frame("iJug",()=>{keepPlaces();cleared();for(const a of[worker,barista,standB,standC,santa,floriane])homeOf(a);show(remy,true);goTo(remy,2.30,1.10,1.86,3.3);clearOut(1.2,4.2,-.2,3.3);});
    yield* until(()=>remy.dn,2);if(!remy.dn)return;remy.dn.tight=remy.dn.seat=false;act(remy,jugAct,.02);remy.dn.actK=1;jugT=0;for(const B of bulbs){B.n=-1;B.o.visible=true;}
    jugH=hold(remy,"R",bulbs[0].o,jugTick);remy.lookT=30;react(remy,"enthusiastic",12);
    for(let q=0;q<11;){const d=yield;q+=d;jugT+=d;const a=remy,s=Math.sin(a.yaw),c=Math.cos(a.yaw);remy.gazeLock=at(a.pos.x+s*.55,1.92,a.pos.z+c*.55);}};
  /* what this moment put in their hands, away: at the next one's cut, or when they all go back */
  function props(){
    HORN.keep=false;
    if(coinH){drop(coinH);coinH=null;coin.visible=false;}
    if(jugH){drop(jugH);jugH=null;}for(const B of bulbs)B.o.visible=false;
    if(remy.rig.root.visible){remy.dn=null;remy.jbW=0;remy.jbDance=false;remyGone();}}
  /* NICOLAS AND HIS MEGAPHONE, two friends too close to it: hands over their ears each time he starts again */
  const coverAct=(o,b)=>{const y=.015*Math.cos(b*Math.PI*2);DANCE.T(o,1,0,-.05+y,-.02,-.03,.10,0,.05,.05,0,.10,.08,0,.14,.10,.08*Math.sin(b*Math.PI));for(const S of[1,-1])DANCE.H(o,S,.135,1.515+y,.045,-.10,.98,.08,-1,.02,.05,1,-.45,.1);stand2(o);return "flat";};
  const hailer=function*(){
    yield* frame("iHorn",()=>{keepPlaces();cleared();for(const a of[worker,barista,standB,standC,santa,floriane])homeOf(a);goTo(nicolas,1.70,1.66,1.34,3.4);goTo(floriane,2.36,1.22,1.5,3.3);goTo(lea,1.06,1.34,1.3,3.3);for(const a of[floriane,lea]){act(a,coverAct,.14);if(a.dn)a.dn.actTo=0;}HORN.keep=true;clearOut(.6,3.3,.3,3.3);});
    const n=nicolas,F=[floriane,lea];n.lookT=20;n.gazeLock={obj:camera};react(n,"enthusiastic",12);for(const a of F){a.lookT=20;a.gazeLock=headOf(n);}
    for(let i=0;i<3;i++){HORN.keep=true;blare(2);yield* wait(.35);for(const a of F){if(a.dn)a.dn.actTo=1;react(a,i?"laugh":"surprised",2.4);}yield* wait(2.1);for(const a of F)if(a.dn)a.dn.actTo=0;react(n,"laugh",2);yield* wait(1.0);}
    HORN.keep=false;n.lookT=0;n.gazeLock=null;for(const a of F){a.lookT=0;a.gazeLock=null;}};
  const duck=function*(){
    yield* frame("iDuck",()=>{keepPlaces();cleared();homeOf(worker);homeOf(barista);homeOf(standB);homeOf(standC);goTo(santa,1.72,1.12,1.62,3.3);goTo(floriane,2.62,1.18,2.2,3.3);goTo(lea,3.35,2.05,0,.12);goTo(nicolas,-.75,2.15,0,.12);act(santa,duckAct,.05);act(floriane,duckAct,.05);});
    for(const a of[santa,floriane]){a.lookT=20;react(a,"laugh",9);}for(let q=0;q<10.4;){q+=yield;const g=Math.floor(q/2.6)%2;santa.gazeLock=g?headOf(floriane):at(1.7,1.4,3.6);floriane.gazeLock=g?at(1.9,1.4,3.6):headOf(santa);}
    for(const a of[santa,floriane]){a.lookT=0;if(a.dn)a.dn.actTo=0;}};
  const duo=function*(){
    yield* frame("iDuo",()=>{keepPlaces();cleared();homeOf(worker);homeOf(santa);homeOf(floriane);goTo(floriane,3.45,2.05,0,.12);goTo(lea,3.35,.05,0,.12);goTo(standB,1.05,1.98,0,.12);goTo(standC,-1.12,1.78,0,.12);goTo(barista,-.10,1.28,0,.12);if(barista.dn){barista.dn.lead=true;barista.dn.side=-1;barista.dn.body=false;}guest.pos.set(-.10,0,1.28);clearOut(.15,2.6,.05,1.95);});
    const y0=barista.yaw;act(barista,turnAct,.10);barista.dn.actTo=0;
    barista.lookT=20;barista.gazeLock={obj:simonHead};react(barista,"laugh",10);FACE.simon.react("laugh",6);for(let q=0;q<12;){q+=yield;PARTY.S.lookT=2;PARTY.S.look=barista.rig.J.head;
      const u=q%6>3.2?clamp2(0,1,(q%6-3.2)/1.9):0;barista.dn.actTo=u>0&&u<1?1:0;barista.yaw=y0+Math.PI*2*easeInOut(u);}barista.yaw=y0;barista.dn.act=null;barista.lookT=0;};      /* twice, she goes round under her own arm */
  const turnAct=(o,b)=>{const y=.02*Math.cos(b*Math.PI*2);DANCE.T(o,1,0,-.015+y,0,0,0,.03,-.02,0,.02,-.04,0,.04,.02,0,.05);DANCE.H(o,1,.06,1.93,.06,-.2,.9,.2,0,-.2,1,.9,-.2,.1);DANCE.H(o,-1,.40,1.10,.10,-.9,-.1,.2,0,-1,.1,.4,-.6,-.7);DANCE.F(o,1,1,b*2,[.07,.13],[.03,-.03],.2);DANCE.F(o,-1,1,b*2,[-.13,-.07],[-.03,.03],.2);return "open";};
  const iceDance=function*(){
    iceN++;const more=[hailer,cointreau,juggles,duck,duo,toast].filter(()=>iceN===1||Math.random()<.5);if(Math.random()<.5)more.reverse();
    const L=iceN===1||Math.random()<.6?[fight].concat(more):more.concat(fight);for(const f of L)yield* f();};
  return {TH,tick:iceTick,off:iceOff,get on(){return !!(ice||iceWas);},get t(){return iceT;},set t(v){iceT=v;},set n(v){iceN=v;},set downs(v){downs=v;},bucket,cubes};})();
  function back(){                                 /* the dance is over: everybody where they were, and the cards again */
    if(ICE.on)ICE.off(true);ended=true;hornDone();if(PARTY.on)PARTY.end();
    setTimeout(()=>{
      FIVE.forEach(a=>{a.scripted=false;a.nh=null;a.gazeLock=null;});dimLightMaps(K.amb);keySpotHome();
      santaRun=santaStay();santaRun.next();newDeal();hush=false;start();gapT=40;DIR.next();
    },420);
  }
  const keySpotHome=()=>{LAMPS.forEach((l,i)=>{l.position.fromArray(PLACE[i].p);l.distance=PLACE[i].r;});};
  function start(){
    letGo(floriane);for(const a of TRIO){show(a,true);sit(a);a.snap=2;a.sat=true;a.there=a.had=false;a.group=null;a.fouTo=a.fou=0;a.sway=0;a.waveT=0;a.groove=a.heaveTo=a.turnTo=0;a.palms=false;a.fid=null;a.gazeLock=null;const f=castFace(a);if(f)f.jawK=.42;}
    charles.drag=0;sim.there=sim.had=false;sim.group=null;sim.fouTo=sim.fou=0;smoking=rolling=together=false;job=null;simHome();turn="";for(const a of TRIO)a.nh.L=a.nh.R=null;newDeal();
    run={game:gameLife(),charles:charlesLife(),lea:leaLife(),floriane:florianeLife(),nicolas:nicolasLife(),simon:simonLife()};for(const k in run)run[k].next();
  }
  function tune(){
    music=!music;if(!music){if(JB.els)JB.els.forEach(e=>{try{e.pause();}catch(_){}});JB.playing=false;return;}
    jbPlayTrack(Math.floor(Math.random()*MUSIC.length),true);
  }

  /* A HAND NEVER JUMPS (audit, point 35). A pose cut short by another moved a hand by half a metre from
     one picture to the next, about once a minute. The arm keeps the difference it had at that moment and
     gives it back in a third of a second. Not for whoever has just been put somewhere, nor under a cut. */
  const ARMS=[["shoulderL","elbowL","wristL"],["shoulderR","elbowR","wristR"]],_h=V3(0,0,0),_he=V3(0,0,0),_hq=new THREE.Quaternion(),_h1=new THREE.Quaternion();let handOff=0;
  function calmHands(dt){
    if(handOff>0)handOff-=dt;
    for(const a of agents){
      const J=a.rig.J;if(!a.rig.real||!a.rig.root.visible||!J.wristL){a.arms=null;continue;}
      const S=a.arms||(a.arms=ARMS.map(n=>({n,w:V3(0,0,0),e:V3(0,0,0),q:n.map(()=>new THREE.Quaternion()),o:n.map(()=>new THREE.Quaternion()),t:1,x:0,z:0,ok:false})));
      const moved=a.snap>0||handOff>0||a.lay||Math.abs(a.pos.x-S[0].x)+Math.abs(a.pos.z-S[0].z)>.3;S[0].x=a.pos.x;S[0].z=a.pos.z;
      a.rig.root.updateMatrixWorld(true);
      for(const s of S){
        J[s.n[2]].getWorldPosition(_h);a.rig.root.worldToLocal(_h);J[s.n[1]].getWorldPosition(_he);a.rig.root.worldToLocal(_he);
        if(s.ok&&!moved&&dt>0&&Math.max(_h.distanceTo(s.w),_he.distanceTo(s.e))>Math.max(.075,5*dt)){s.t=0;for(let i=0;i<3;i++)s.o[i].copy(s.q[i]).multiply(_hq.copy(J[s.n[i]].quaternion).invert());}
        s.w.copy(_h);s.e.copy(_he);s.ok=true;if(moved)s.t=1;
        if(s.t<1){s.t=Math.min(1,s.t+dt/.34);const k=1-smooth01(0,1,s.t);for(let i=0;i<3;i++){const q=J[s.n[i]].quaternion;q.premultiply(_h1.identity().slerp(s.o[i],k));}}
        for(let i=0;i<3;i++)s.q[i].copy(J[s.n[i]].quaternion);
      }}}
  const life0=updateLife;updateLife=function(dt){life0(dt);if(!human)calmHands(dt);};
  /* FROM THE SOFA (point 51): what a face does, half as much again when the camera is close to it. Only
     what it does: at rest it stays the one its owner has. */
  const LOUD=["cornerL","cornerR","browL","browR","cheek","wide","furrow","upperUp","jaw","press"],loudO={},apply0=FACE.applyRig;
  FACE.applyRig=function(rig,o){
    if(human||!o||!rig.J||!rig.J.head)return apply0.call(FACE,rig,o);
    const m=rig.J.head.matrixWorld.elements,d=Math.hypot(m[12]-camera.position.x,m[13]-camera.position.y,m[14]-camera.position.z);if(d>3.2)return apply0.call(FACE,rig,o);
    if(!rig.restFace){const a=agents.find(a=>a.rig===rig);rig.restFace=a&&FACE.EXPR["own_"+a.id]||{};}
    Object.assign(loudO,o);for(const p of LOUD)if(typeof o[p]==="number"){const r=Math.max(-1,Math.min(1,rig.restFace[p]||0));loudO[p]=Math.max(p==="cheek"||p==="wide"||p==="furrow"||p==="jaw"||p==="press"?0:-1,Math.min(p==="jaw"?Math.max(o[p],.75):p==="upperUp"?1.3:1,r+(o[p]-r)*(p==="jaw"?1.25:1.5)));}
    return apply0.call(FACE,rig,loudO);};

  /* WHAT BODIES DO WHEN THEY ARE NOT ASKED (audit, lot 3): the eyelid that goes with a turn of the head, the weight
     that changes side, somebody looked at as they go by, a hand that will not keep still, breath in the cold. */
  Object.assign(WALKS,{heavy:{pace:.90,step:.93,arm:.72,lean:.032,elbow:.04,side:1.28,low:1.7},skip:{pace:1.08,step:.92,arm:1.35,lean:-.012,elbow:-.38,side:.94,low:.5,bob:2.3},stiff:{pace:.82,step:.78,arm:.22,lean:-.040,elbow:.10,side:1.32,low:.6}});
  charles.walk="heavy";lea.walk="skip";charles.speed=.92;lea.speed=1.10;lea.rig.swing=floriane.rig.swing=1.7;STANCE_OF.barista=[0,2,3];STANCE_OF.waiter=[0,5,2];
  const HAB=(()=>{
    let T=0;const Q=[],SEATS=[charles,lea,floriane,nicolas,worker,drinker,reader];
    const outdoors=()=>[charles,lea,sim,santa,remy,courier].filter(a=>a.rig&&a.rig.root.visible&&a.pos.x>7.3&&!(a===santa&&ride.on));
    const near=a=>{const m=a.rig.J.head.matrixWorld.elements;return Math.hypot(m[12]-camera.position.x,m[13]-camera.position.y,m[14]-camera.position.z);};
    function meet(){                                 /* two people pass each other: the eyes first, a nod now and then */
      for(const a of agents){
        if(!a.rig.root.visible||a.walkK<.4||a.kind==="passer"||a===guest)continue;const sx=Math.sin(a.yaw),cz=Math.cos(a.yaw);
        for(const o of agents){if(o===a||o===guest||!o.rig.root.visible||o.kind==="passer"||o.ko||o.lay)continue;const x=o.pos.x-a.pos.x,z=o.pos.z-a.pos.z,d=Math.hypot(x,z);if(d>1.9||d<.3||(x*sx+z*cz)/d<.45)continue;
          for(const q of[[a,o],[o,a]]){const p=q[0];if(p.gazeLock||p.metWith===q[1]&&p.metT>0||p.kind==="courier"&&p.carry||p.dn)continue;p.metWith=q[1];p.metT=9;p.meetT=rnd(.8,1.5);p.gazeLock=p.meetG=headOf(q[1]);p.turnTo=.16*Math.sign(turnOf(Math.atan2(q[1].pos.x-p.pos.x,q[1].pos.z-p.pos.z),p.yaw));if(Math.random()<.4)react(p,"enthusiastic",1.8);}}}}
    function tick(dt){
      for(let i=Q.length;i--;)if((Q[i].t-=dt)<0){const f=Q.splice(i,1)[0].f;f();}
      flyTick(dt);
      for(const a of agents){if(!a.rig.root.visible)continue;
        if(a.gazeLock!==a.gz0){a.gz0=a.gazeLock;if(Math.random()<.7)a.blinkQueue=true;}
        if(a.metT>0)a.metT-=dt;if(a.meetT>0&&(a.meetT-=dt)<=0){if(a.gazeLock===a.meetG)a.gazeLock=null;a.turnTo=0;}
        if(a.turnTo!==undefined)a.turnK=damp(a.turnK||0,a.turnTo,.07,dt);
        if(a.heaveTo!==undefined)a.heave=damp(a.heave||0,a.heaveTo,a.heaveTo?.05:.12,dt);
        if(a.skidTo!==undefined)a.skidK=damp(a.skidK||0,a.skidTo,a.skidTo?.22:.09,dt);
        if(a.groove!==undefined)a.grooveK=damp(a.grooveK||0,a.groove,.08,dt);}
      if(PARTY.on)return;
      for(const a of SEATS){if(a.rootY>=0||a.lay)continue;if((a.shT=(a.shT===undefined?rnd(4,30):a.shT)-dt)<0){a.shT=rnd(24,52);a.shTo=[rnd(-.02,.075),rnd(-.075,.075),rnd(-.06,.06)];}
        const S=a.shift||(a.shift=[0,0,0]),W=a.shTo||S;for(let i=0;i<3;i++)S[i]=damp(S[i],W[i],.035,dt);}
      for(const a of TRIO){
        if(a.fid){if((a.fidT-=dt)<0||a.nh.R!==a.fid){if(a.nh.R===a.fid)a.nh.R=HOLDS.table;a.fid=null;a.fidT=rnd(5,13);}}
        else if(a.sat&&playing&&turn!==a.id&&a.nh.R===HOLDS.table&&(a.fidT=(a.fidT===undefined?rnd(3,10):a.fidT)-dt)<0){a.fid=pick(a===charles?[H.tap,HOLDS.chin]:[H.tap,H.drum,HOLDS.chin]);a.fidT=a.fid===HOLDS.chin?rnd(4,7):rnd(1.4,2.6);a.nh.R=a.fid;}}
      for(const a of outdoors()){                    /* it is January in three hours */
        if((a.brT=(a.brT||rnd(1,3))-dt)<0){a.brT=rnd(3.2,4.6);if(!(a.drag>.1)){const m=a.rig.J.head.localToWorld(V3(0,-.11,.15)),s=Math.sin(a.yaw),c=Math.cos(a.yaw);for(let i=0;i<2;i++)puff(m.clone(),V3(s*.32+rnd(-.04,.04),.05,c*.32+rnd(-.04,.04)),.030,1.25,.20);}}
        if(a.there&&(a===lea||a===charles)&&joint.a!==a){if(a.rubT>0){if((a.rubT-=dt)<=0&&a.nh.R===H.rub)atEase(a);}else if(a.nh.R!==H.give&&!a.fouTo&&Math.random()<dt*.07){a.rubT=rnd(2.2,3.6);a.nh.L=a.nh.R=H.rub;}}}
      if((T-=dt)>0)return;T=.2;meet();
      if(reader.pageT>19)reader.pageT=rnd(9,19);
      for(const a of[standA,standB,standC,worker,barista]){const f=castFace(a);if(f&&!a.laughed)f.jawK=near(a)<3.1?.62:.42;}}      /* read on the lips, from a sofa */
    function pose(a,buf,ac){
      if(a.shift&&a.rootY<0&&!a.dn)addPose(buf,{spine:{x:a.shift[0],z:a.shift[1]},chest:{z:-a.shift[1]*.55,y:a.shift[2]},pelvis:{z:a.shift[1]*.3},neck:{z:-a.shift[1]*.4}},1);
      if(a.turnK&&Math.abs(a.turnK)>.004)addPose(buf,{chest:{y:a.turnK},spine:{y:a.turnK*.5}},1);
      if(a.heave>.01)addPose(buf,{chest:{x:-.075*a.heave},spine:{x:-.03*a.heave},neck:{x:.03*a.heave},shoulderL:{z:-.09*a.heave},shoulderR:{z:.09*a.heave}},1);
      if(a.skidK>.01){const g=a.skidK,w=Math.sin(ac*17)*g;addPose(buf,{spine:{x:-.16*g,z:.10*w},chest:{x:-.20*g,z:.12*w},neck:{x:.22*g},head:{x:.12*g},shoulderL:{x:-.9*g,z:-1.15*g+.25*w},shoulderR:{x:-.7*g,z:1.25*g+.25*w},elbowL:{x:-.5*g},elbowR:{x:-.4*g}},1);}
      if(a.grooveK>.01){const g=a.grooveK,q=Math.sin(ac*10.5/2);addPose(buf,{pelvis:{z:.05*q*g},spine:{z:-.09*q*g,y:.06*q*g},chest:{z:.13*q*g,y:-.13*q*g,x:-.03*g},neck:{z:-.08*q*g},head:{x:.07*Math.abs(q)*g,z:-.06*q*g}},1);}
      if(a.there&&a!==sim&&!(a.fou>.1))addPose(buf,{spine:{x:.035},neck:{x:.05},shoulderL:{z:.05,x:-.03},shoulderR:{z:-.05,x:-.03}},1);}      /* the neck in the collar */
    return {tick,pose,soon(s,f){Q.push({t:s,f});},outdoors,near};
  })();

  /* what Simon looks at, now and then: the one place `guest` still has tonight */
  let lookT=0;
  function tickSimon(dt){
    if(human||(lookT-=dt)>0||PARTY.on||simOut)return;lookT=rnd(3.5,8);
    const o=pick([lea,floriane,nicolas,charles,standC,worker,santaIn?santa:barista,null].filter(a=>!a||!a.there));
    if(santaIn&&Math.random()<.6)guest.pos.copy(santa.pos);else if(o&&o.pos.z>-1.4)guest.pos.set(o.pos.x,0,o.pos.z);else guest.pos.set(rnd(-1,2),0,rnd(1,3));
    if(gathered&&!ended){const q=pick([lea,charles,santa]);guest.pos.copy(q.pos);}
    guest.rig.root.position.copy(guest.pos);guest.rig.root.updateMatrixWorld(true);
    if(Math.random()<.3)FACE.simon.react(pick(["enthusiastic","laugh"]),2.5);
  }

  /* THE REHEARSAL (audit, points 2 and 3). The first chase stopped WebKit for a quarter of a second: its paint
     was compiled and its shapes sent to the card as it came in. So everything the evening keeps hidden is
     drawn once, in the dark, before the curtain goes up. Never a light: their number is in every program. */
  let warmth=0,warmT0=0,warmW=0;
  function rehearse(){
    if(warmth===1){warmT0=performance.now();warmth=2;}
    const late=performance.now()-warmT0>7000;
    if(warmth===2){if(!CHASE.rider&&!late)return;lightThem();snowLies();settles();EXTRA.add(ICE.bucket);unveiled(()=>warmPrograms());warmth=3;return;}
    if(warmth===3){
      if(programsLeft()&&!late)return;
      const rt=renderer.getRenderTarget(),cull=[];
      unveiled(()=>{scene.traverse(o=>{if(o.frustumCulled){o.frustumCulled=false;cull.push(o);}});renderer.shadowMap.needsUpdate=true;renderer.setRenderTarget(RT_HDR);renderer.render(scene,camera);});
      for(const o of cull)o.frustumCulled=true;renderer.setRenderTarget(rt);renderer.shadowMap.needsUpdate=true;EXTRA.remove(ICE.bucket);warmth=4;warmW=6;return;}
    if(--warmW<0){warmth=0;dipEl.classList.remove("on");mark("rehearsed");}
  }
  function unveiled(f){
    const L=[],lit=o=>{let q=false;o.traverse(c=>{if(c.isLight)q=true;});return q;};
    scene.traverse(o=>{if(!o.visible&&!o.isLight&&o.name!=="far"&&!lit(o)){o.visible=true;L.push(o);}});
    try{f();}finally{for(const o of L)o.visible=false;}
  }

  /* ---------------- EVERY FRAME ---------------- */
  let tenWas=99,ready=false,bigWas=-1,cdT=0,cdN=0,cdQ=0,cdTop=0,cdSide=0,cdBusy=0;
  function tick(dt,t){
    TVR.tick(dt);turns(dt);light(dt,t);twinkle(dt,t);snowTick(dt,t);fwTick(dt);confTick(dt,t);ribTick(dt);smokeTick(dt);
    if(sayT>0&&(sayT-=dt)<=0)sayEl.classList.remove("on");
    if(!ready){
      if(!(CAFE.ready&&REAL.ready&&charles.rig.real&&lea.rig.real&&floriane.rig.real&&nicolas.rig.real&&remy.rig.real&&santa.rig.real))return;
      ready=true;dressSanta();toolsOn();start();DIR.to("room",true);warmth=1;dipEl.classList.add("on");
    }
    if(warmth)rehearse();
    if(!human&&DIR.cur&&DIR.cur.f<=40&&TVR.easy)renderer.shadowMap.needsUpdate=true;      /* a hand close to the lens: its shadow every picture */
    const l=left(),ph=phase();
    tickSimon(dt);elsewhere();
    wantCharles=l<420&&l>0;
    for(const k in run)run[k].next(dt);
    if(ph==="soir"||ph==="apres"&&!partied){
      const late=l<=HOME+FLY_IN+.6;                /* on the ground at 23:50:00 */
      if(late)stay=true;
      if(late&&!santaRun&&!stage){santaRun=l<HOME-20?santaStay():santaTrip();santaRun.next();}
      else if(santaRun){tripT+=dt;if(santaRun.next(dt).done){santaRun=null;santaN++;}}
    }else if(ph==="apres"&&santaRun)santaRun.next(dt);
    if(human)playTick(dt);else if(ph==="soir"||ph==="apres"&&ended)conduct(dt);
    for(const a of[santa,remy])a.dip=damp(a.dip||0,a.dipTo||0,.06,dt);
    if(ph==="veille"&&!gathered)gather();
    /* THE LAST TEN: an arm goes up with every figure; at three they all go down, and at nought they jump */
    if(gathered&&!bang&&l>0&&l<=10.4){const f=1-(l-Math.floor(l)),p=Math.exp(-f*4.5);for(const a of agents){if(!a.nh||a===barista)continue;a.beat=p;a.nh.R=H.countR;if(l<10)a.nh.L=(agents.indexOf(a)%3)?H.countL:null;a.dip=l<3.15?-.055*(4-Math.ceil(l))*smooth01(0,.35,f)-.055*(3-Math.ceil(l))*(1-smooth01(0,.35,f)):0;a.dipTo=a.dip;}
      if(Math.ceil(l)!==tenWas){tenWas=Math.ceil(l);for(const a of agents)if(a.nh&&Math.random()<.5)react(a,l<4?"surprised":"enthusiastic",1.1);FACE.simon.react(l<4?"laugh":"enthusiastic",1.1);}}
    if(ph==="fete"){
      if(!gathered)gather();
      if(!partied)dance(l>-2);
      if(l<=0&&!bang)strike();
      if(PARTY.S.film&&PARTY.S.cue>=7&&PARTY.S.cue<8){PARTY.S.cue=8;PARTY.S.shot="nye";DIR.to("sky",true);}
      if(bang){
        if((fwT-=dt)<0){const last=l<-118&&l>-142;fwT=last?rnd(.10,.24):l>-150?rnd(.35,1.1):rnd(4,10);shell();if(last&&DIR.name!=="sky"&&!skyDue&&!ICE.on){skyDue=true;DIR.to("sky",false,14);}}
        if((confT-=dt)<0){confT=rnd(14,24);burst(260);streamers(8);}
        ICE.tick(dt);own2(dt);
      }
    }
    if(ph==="apres"&&partied&&!ended)back();
    if(YEAR[3].userData.go){gone=YEAR[3].userData.go+=dt;YEAR[3].position.y=2.62+gone*gone*.22;YEAR[3].position.x=-2.98+gone*.12;YEAR[3].rotation.z=Math.sin(gone*2)*.2;if(gone>2.2)YEAR[3].visible=false;seven.scale.setScalar(.62*easeInOut(clamp2(.01,1,(gone-.6)/.9)));}
    HAB.tick(dt);if(!PARTY.on)sips(dt);rideTick(dt,t);heldTick();hornTick(dt);kitTick();zapTick(dt);chaseTick();
    if(human)own(dt,t);else if(PARTY.film&&/^(call|shoes|wide|hero|faces)$/.test(PARTY.S.shot))own(dt,t);else{DIR.tick(dt);film(dt,t);}
    clockUI(l,ph,dt);
  }
  const cam0=updateCamera,own=cam0;updateCamera=tick;
  function clockUI(l,ph,dt){
    const s=Math.ceil(l);
    if(l<=-900){                                     /* from a quarter past midnight: the time, small */
      if((cdT-=dt)<0){cdT=100;cdEl.style.transform=`translate(${(cdSide?1:-1)*rnd(0,2.2)}vw,${rnd(-2.4,0)*(cdTop?-1:1)}vh)`;}
      cdEl.classList.add("hour");cdEl.style.opacity=.5;const d=new Date(now()),c=d.getHours()+":"+pad(d.getMinutes()),b=$(".cd b");if(b.textContent!==c){b.textContent=c;$(".cd small").textContent="";}
    }else if(ph==="fete"&&l<=0||ph==="apres"){cdEl.style.opacity=0;}
    else{
      cdEl.style.opacity=s<=10||cdBusy?0:s<=300?1:.72;$(".cd small").textContent=T("2027 dans","2027 in");const c=clockText(),b=$(".cd b");if(b.textContent!==c)b.textContent=c;
      if((cdT-=dt)<0){cdT=100;cdN++;cdEl.style.transform=`translate(${(cdSide?1:-1)*rnd(0,2.2)}vw,${rnd(-2.4,0)*(cdTop?-1:1)}vh)`;}      /* it never burns into the panel: a step every hundred seconds, another corner every twenty minutes */
      if(cdN>=12&&s>90){cdN=0;cdEl.style.opacity=0;const q=[[0,0],[1,0],[1,1]][cdQ=(cdQ+1)%3];cdBusy=1;setTimeout(()=>{cdTop=q[0];cdSide=q[1];cdEl.classList.toggle("top",!!cdTop);cdEl.classList.toggle("left",!!cdSide);cdBusy=0;},900);}
      if(s<=10&&s>0&&s!==bigWas){bigWas=s;bigEl.className="big";void bigEl.offsetWidth;bigEl.textContent=s;bigEl.classList.add("hit");}
    }
  }
  return {now,left,phase,charles,lea,santa,floriane,nicolas,remy,horn,DIR,SH,HELD,H,K,PLACE,LAMPS,hats,gifts,shell,burst,streamers,say,get run(){return run;},get smoking(){return smoking;},get playing(){return playing;},get turn(){return turn;},get santaAt(){return santaAt;},get rolling(){return rolling;},get together(){return together;},get simOut(){return simOut;},get lit(){return lit;},sim,joint,kit,trioG,set breaks(v){breaks=v;},set first(v){firstTricks=v;},
    ask(n){force=n;gapT=0;ICE.t=0;},ICE,skip,settle,HAB,COP,BEAM,LAID,DIRW:WAYS,get human(){return human;},set deals(v){deals=v;},set slip(v){slipDue=v;},enterPlay,leavePlay,MAINS,SCENES,ORDER,get scene(){return sceneAt;},get gap(){return gapT;},set gap(v){gapT=v;},get play(){return human;},get idle(){return idle30;},get ko(){return ko;},get camAt(){return camAt;},TVR,get warm(){return warmth;},ride,get tripT(){return tripT;},get tripLast(){return tripLast;},get santaSpot(){return santaSpot;},get stay(){return stay;},set santaN(v){santaN=v;},get ready(){return ready;},giveAll};
})();
NYE.simonRig=simonRig;window.__nye=NYE;
