/* ════════════════════════════════════════════════════════════════════
   NEW YEAR'S EVE ON THE TELEVISION (one evening: 31 December 2026)

   Simon, 2026-12-30: the café in the background on his TV, with Charles (at
   the card table, or outside smoking), Léa (always waiting for somebody to
   play), Santa passing through, a live countdown, and everybody celebrating
   at midnight.

   HOW TO RUN IT     .../virtualcoffee/?reveillon
   REHEARSE          ?reveillon=23:58:30      the evening as if it were that time
   KEYS              C next camera · S Santa now · M music · F full screen
   HOW TO REMOVE IT  delete this file, charles.bin and lea.bin, and `eve()` in the launcher at the very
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
    #nye .cd{position:absolute;right:3.2vw;bottom:4.6vh;text-align:right;transition:transform 6s ease-in-out,opacity .8s;text-shadow:0 .15vw .9vw rgba(0,0,0,.75)}
    #nye .cd small{display:block;font-size:1.15vw;font-weight:500;letter-spacing:.02em;opacity:.86;margin-bottom:.1vw}
    #nye .cd b{font-size:3.5vw;font-weight:600;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.01em;color:#ffd98a}
    #nye .say{position:absolute;left:3.2vw;bottom:4.8vh;max-width:46vw;font-size:1.55vw;font-weight:500;line-height:1.3;opacity:0;transition:opacity 1s;text-shadow:0 .1vw .8vw rgba(0,0,0,.85)}
    #nye .say.on{opacity:1}
    #nye .big{position:absolute;inset:0;box-sizing:border-box;padding:0 4vw 1vh 0;display:flex;align-items:flex-end;justify-content:flex-end;font-weight:700;font-size:38vh;line-height:1;color:#ffe3a3;text-shadow:0 .4vw 3vw rgba(0,0,0,.6);opacity:0;font-variant-numeric:tabular-nums}
    #nye .big.hit{animation:nyeHit 1s ease-out both}
    #nye .big.year{font-size:10.5vh;justify-content:center;padding:0 0 5vh;opacity:1;animation:nyeYear 1.1s cubic-bezier(.2,1.4,.4,1) both}
    #nye .big.year.off{opacity:0;animation:none;transition:opacity 2s}
    @keyframes nyeHit{0%{opacity:0;transform:scale(1.5)}14%{opacity:1;transform:scale(1)}72%{opacity:1}100%{opacity:0;transform:scale(.94)}}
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
  ui.innerHTML='<div class="dip"></div><div class="big" aria-hidden="true"></div><div class="say" role="status"></div><div class="cd"><small></small><b></b></div><div class="go"><div class="card"><h1></h1><p></p><button type="button"></button><small></small></div></div>';
  document.body.appendChild(ui);
  const $=s=>ui.querySelector(s),dipEl=$(".dip"),bigEl=$(".big"),sayEl=$(".say"),cdEl=$(".cd"),goEl=$(".go");
  $(".card h1").textContent=T("Le réveillon du Virtual Coffee","New Year’s Eve at Virtual Coffee");
  $(".card p").textContent=T("Charles, Léa et le père Noël sont là. Le compte à rebours suit l’heure de cet ordinateur.","Charles, Léa and Santa are in. The countdown follows this computer’s clock.");
  $(".card button").textContent=T("Lancer en plein écran","Start full screen");
  $(".card small").textContent=T("C : autre caméra · S : père Noël · M : musique · F : plein écran","C: next camera · S: Santa · M: music · F: full screen");
  let lock=null,idleT=0,music=false;
  const awake=()=>{try{if(navigator.wakeLock&&document.visibilityState==="visible")navigator.wakeLock.request("screen").then(l=>{lock=l;},()=>{});}catch(_){}};
  const full=()=>{const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen,on=document.fullscreenElement||document.webkitFullscreenElement;
    try{if(on)(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{const p=f&&f.call(e);if(p&&p.catch)p.catch(()=>{});}}catch(_){}};
  const begin=big=>{if(goEl.classList.contains("off"))return;goEl.classList.add("off");awake();if(big)full();};
  $(".card button").addEventListener("click",()=>begin(true));
  setTimeout(()=>begin(false),AT||navigator.webdriver?100:45000);      /* a television without a mouse starts by itself */
  addEventListener("visibilitychange",()=>awake());
  addEventListener("mousemove",()=>{document.body.classList.remove("idle");clearTimeout(idleT);idleT=setTimeout(()=>document.body.classList.add("idle"),2500);});
  /* the café's own keys and taps are for a visitor: there is none tonight */
  addEventListener("keydown",e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    e.stopImmediatePropagation();const k=e.key.toLowerCase();
    if(e.target&&e.target.closest&&e.target.closest("#nye button")&&(k==="enter"||k===" "))return;
    if(k==="f")full();else if(k==="c"||k==="arrowright")DIR.next(true);else if(k==="s")santaDue=0;else if(k==="m")tune();
  },true);
  for(const n of["pointerdown","pointerup","click","wheel","touchstart"])addEventListener(n,e=>{if(!(e.target&&e.target.closest&&e.target.closest("#nye")))e.stopImmediatePropagation();},true);
  /* eight hours is long: a lost graphics context starts the page again, where the clock is */
  renderer.domElement.addEventListener("webglcontextlost",()=>setTimeout(()=>location.reload(),1500));
  let sayT=0;const say=(s,d)=>{sayEl.textContent=s;sayEl.classList.add("on");sayT=d||9;};

  /* nobody sits opposite Simon, no story, no closing time */
  STORY.due=()=>false;dismissHowto();showSeatMarker(false);showSeatMarker=()=>{};
  guest.rig.root.visible=false;guest.blob.visible=false;guest.state="nye";guest.pos.set(3,0,1.6);     /* where Simon looks: tickSimon */
  startClosing=()=>{};seatOpen=s=>s.table===1;                          /* the other window table is the card table */
  courier.st="cab";courier.stT=1e9;
  if(AT){const real=window.Date,uc=updateClock;updateClock=()=>{window.Date=class extends real{constructor(...a){if(a.length)super(...a);else super(now());}};try{uc();}finally{window.Date=real;}};}

  /* ---------------- NIGHT OUTSIDE, EVENING INSIDE ---------------- */
  const EXTRA=new THREE.Group();scene.add(EXTRA);
  const K={amb:.42,hemi:.22,key:1.9,lamp:1.0};
  winDir.color.setHex(0x8fa6d8);BAY.value=0;
  STREET.night.value=1;skyMat.uniforms.uNight.value=1;
  skyMat.uniforms.uTop.value.setHex(0x05070c);skyMat.uniforms.uHor.value.setHex(0x121722);skyMat.uniforms.uGnd.value.setHex(0x0a0a0c);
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
  let lit=false;
  function firstLight(){
    lit=true;CAFE.mats.phare.emissiveIntensity=1.6;
    CAFE.outside.forEach(k=>{const m=CAFE.mats[k];if(m)m.envMapIntensity=.06;});
    if(LIFE.caust)LIFE.caust.visible=false;
    dimLightMaps(K.amb);captureProbe();
  }
  let flash=0,flashC=new THREE.Color(1,1,1);
  function light(dt,t){
    if(!lit&&CAFE.ready&&PROBE.taken>0)firstLight();
    const d=PARTY.on?PARTY.dim:0;
    hemi.intensity=K.hemi*(1-.45*d)+flash*.10;keySpot.intensity=K.key+fbm1(t,8.7,0)*.04;
    lampPts.forEach(p=>{p.intensity=K.lamp*(1-.5*d);});
    winDir.intensity=.05+flash*1.6;winDir.color.setHex(0x8fa6d8).lerp(flashC,Math.min(1,flash*2));flash=damp(flash,0,.05,dt);
    if(!PARTY.dancing)LAMPS.forEach((l,i)=>{l.color.setHex(PLACE[i].c);l.intensity=PLACE[i].k;});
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
  const HUES=[[2.6,1.35,.4],[2.5,.28,.2],[.35,1.6,.5],[.4,.75,2.6],[2.6,1.35,.4]];let twinkT=0;
  function twinkle(dt,t){
    if((twinkT-=dt)>0)return;twinkT=.12;
    const wild=phase()==="fete"&&left()<0;
    for(let i=0;i<bulbs.length;i++){const h=HUES[bulbs[i][3]%5],k=wild?(((i+Math.floor(t*4))%3)?.18:1.5):.72+.42*Math.sin(t*1.1+i*2.1);bulbI.setColorAt(i,_c.setRGB(h[0]*k,h[1]*k,h[2]*k));}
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
  Object.assign(REAL_HAIR,{charles:"short",lea:"long",santa:"short"});Object.assign(REAL_HAIRC,{charles:0x6f5b48,lea:0x82654c,santa:0xd8d4cc});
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
  REAL_HAIR_TIP.lea=0xb48a5e;REAL_BROWC.lea=0x4a3324;SKIN_OF.lea=["young",1];
  REAL_MOOD.lea={cornerL:.50,cornerR:.46,cheek:.5,wide:.15,browL:.05,browR:.1};
  FACE.EXPR.own_lea=REAL_MOOD.lea;FACE.EXPR.leaSmile={cornerL:.66,cornerR:.64,cheek:.9,wide:.5,upperUp:1.3,jaw:.10,squint:.2,browL:.15,browR:.2,eyeL:.3,eyeR:.3,dimpleL:.3,dimpleR:.3};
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
      for(const s of[-1,1])for(let k=0;k<=26;k++){const t=.03+.94*k/26,x=s*(.0115+.0440*t),y=1.6612+.0050*Math.exp(-(((t-.62)/.36)**2))-.0036*t;spot(x,y,zBrow(x),.0048*(1-.55*t)*(.75+.25*smooth01(0,.15,t)),"46,29,18",.44);}
      /* the lips: what is redder than the skin round it, taken toward berry */
      const p0=at(-.040,1.602,.118),p1=at(.040,1.548,.118),x0=p0[0]|0,y0=p0[1]|0,w=Math.ceil(p1[0]-x0),h=Math.ceil(p1[1]-y0),im=c.getImageData(x0,y0,w,h),D=im.data,sk=outfitFor(rig).skin,base=(sk>>16&255)/Math.max(1,sk>>8&255);
      for(let i=0;i<D.length;i+=4){
        const k=smooth01(1.10,1.34,D[i]/Math.max(1,D[i+1])/base)*.42;if(!k)continue;
        const l=(D[i]*.3+D[i+1]*.59+D[i+2]*.11)/128;D[i]+=(158*l-D[i])*k;D[i+1]+=(74*l-D[i+1])*k;D[i+2]+=(84*l-D[i+2])*k;}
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
  const cast=(id,kind,o)=>{const a=makeAgent(id,kind,o);a.scripted=true;a.active=false;a.rig.root.visible=false;a.blob.visible=false;a.nh={L:null,R:null};a.st="nye";a.speed=1;a.rateMul=1;return a;};
  const charles=cast("charles","sitter",{shirt:0x6b6f6e,pants:0x1c2a44,skin:0xe8b58c,hair:0x5a4030,eye:0x5c6b58});
  const lea=cast("lea","sitter",{shirt:0x98a3b3,pants:0x1b1b22,skin:0xe8c09c,hair:0x3d291d,eye:0x3a2314,fem:true});
  const santa=cast("santa","nye",{shirt:0x7d0a12,pants:0x7d0a12,skin:0xe8c09c,hair:0xd8d4cc,eye:0x2f5d8a});
  santa.speed=.86;santa.walk="aged";
  STANCE_OF.charles=STANCE_OF.lea=STANCE_OF.worker=STANCE_OF.drinker=STANCE_OF.santa=[0,2];
  const SEAT={lea:SIT_SEATS[1],charles:SIT_SEATS[0]};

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
    const rb=wrap("spine",.985,.058,.012,black,.006);
    const bk=mesh(new THREE.TorusGeometry(.036,.008,6,4),M.gold,[-Jr.spine[0],.985-Jr.spine[1],rb[10]+.026-Jr.spine[2]]);bk.rotation.z=Math.PI/4;J.spine.add(bk);
    /* the fur down the front, in two lengths: the back bends between them */
    for(const q of[["spine",1.012,1.16],["chest",1.16,1.44]]){
      const o=Jr[q[0]],pos=[],idx=[],n=10,X=[[-.031,-.006],[-.024,.016],[0,.021],[.024,.016],[.031,-.006]];
      for(let i=0;i<=n;i++){const y=mix(q[1],q[2],i/n),z=ring(y,40)[10];for(const c of X)pos.push(c[0]*(1+.05*Math.sin(i*2.3))-o[0],y-o[1],z+c[1]+.002-o[2]);}
      for(let i=0;i<n;i++)for(let k=0;k<4;k++){const a=i*5+k,b=a+5;idx.push(a,a+1,b,a+1,b+1,b);}
      const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();J[q[0]].add(mesh(g,fur));}
    const co=mesh(new THREE.TorusGeometry(.082,.024,10,34),fur,[0,-.035,.004]);co.rotation.x=Math.PI/2-.30;co.scale.y=1.12;J.neck.add(co);
    for(const S of["L","R"]){const c=mesh(new THREE.TorusGeometry(.040,.017,8,22),fur,[0,.012,0]);c.rotation.x=Math.PI/2;J["wrist"+S].add(c);}
    const sg=new THREE.SphereGeometry(.24,28,22),p=sg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.24,a=Math.atan2(p.getZ(i),p.getX(i)),k=(y>.2?1-.62*Math.pow((y-.2)/.8,1.3):1+.06*Math.sin(a*5+y*3))*(1+.02*Math.sin(a*11));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k*.8);p.setY(i,p.getY(i)*(y>.2?1.35:1));}sg.computeVertexNormals();
    const sack=mesh(sg,std(0x6b4a2c,.95),[-.06,-.04,-.33]);sack.rotation.set(-.12,0,-.32);J.chest.add(sack);
    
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
  function moreHats(){for(const r of [lea.rig,standC.rig,simonRig,barista.rig,standB.rig,charles.rig,worker.rig,reader.rig,standA.rig,drinker.rig]){if(hats.length>=hatsDue())return;giveHat(r);}}
  const reader=agents.find(a=>a.kind==="reader");

  /* ---- what the hands do ---- */
  const root=(w,f,n,p,o)=>Object.assign({at:"root",w,f,n,p},o||{});
  const H={
    fan:root([.095,.985,.315],[-.62,.62,.12],[.05,.30,-1],[.75,-1,-.2]),
    look:root([.05,1.10,.30],[-1,.16,.10],[.05,-.62,.78],[.8,-.9,.1]),          /* the watch, brought up */
    flute:root([.185,1.165,.305],[-.30,.12,.95],[-1,-.05,-.28],[.55,-1,-.35]),
    sack:root([.115,1.385,.150],[-.10,.55,-1],[-.25,-1,-.5],[.7,-1,.5]),
    drum:{arc:.03,fn:(a,S,h,ac)=>world(a,S,h,[.150,.842+.006*Math.max(0,Math.sin(ac*13)),.370],[-.55,-.05+.10*Math.sin(ac*13),.90],[-.1,-1,0],[.9,-.35,-.5])},
    toast:{dur:.5,arc:0,fn:(a,S,h,ac)=>world(a,S,h,[.20,1.60+.02*Math.sin(ac*7),.32],[-.20,.45,.90],[-1,-.05,-.22],[.7,-1,-.2])},
    smoke:{arc:.02,fn:(a,S,h,ac)=>{
      const m=S==="R"?1:-1,u=easeInOut(a.drag||0),J=a.rig.J;
      _hq.setFromAxisAngle(Y_AXIS,a.yaw);
      const W0=_a.set(m*.235,1.075+.012*Math.sin(ac*.9),.235).applyQuaternion(_hq);W0.x+=a.pos.x;W0.z+=a.pos.z;W0.y+=a.groundY||0;
      h.F.set(m*mix(-.35,-.42,u),mix(.42,1,u),mix(.9,.10,u)).normalize();h.N.set(m*mix(-1,-.12,u),mix(.1,.05,u),mix(-.35,-1,u)).normalize();h.P.set(m*.8,-1,mix(-.3,.1,u));
      h.F.applyQuaternion(_hq);h.N.applyQuaternion(_hq);h.P.applyQuaternion(_hq);
      const L=J.head.localToWorld(_b.set(m*.006,1.5745-1.685,zLip(0)+.040));L.addScaledVector(h.F,-.158);
      h.W.lerpVectors(W0,L,u);}},
    /* from her own fan to the middle of the table and down */
    lay:{dur:.55,arc:.02,fn:(a,S,h)=>{
      const m=S==="R"?1:-1,u=easeInOut(a.pl||0),fan=_a.set(-m*.03,1.05,.40),to=_b.set(m*.02,.905,.50);
      fan.lerp(to,u);fan.y+=.05*Math.sin(Math.PI*u);world(a,S,h,[fan.x*m,fan.y,fan.z-.08],[-.25,mix(.05,-.45,u),1],[-.75,mix(-.55,-1,u),0],[.9,-.6,-.4]);}},
    /* the overhand shuffle: one packet in the left, the right one drops the rest on it */
    packL:root([.055,.955,.325],[-.75,.18,.62],[-.10,1,.05],[.8,-.9,-.3]),
    packR:{dur:.6,arc:.02,fn:(a,S,h,ac)=>{const k=Math.max(0,Math.sin(ac*7.2));world(a,S,h,[.045,1.035+.045*k,.300],[-.72,-.28,.62],[-.15,-1,-.10],[.9,-.6,-.3]);}}
  };
  const _a=V3(0,0,0),_b=V3(0,0,0);
  function world(a,S,h,w,f,n,p){const m=S==="R"?1:-1;_hq.setFromAxisAngle(Y_AXIS,a.yaw);
    h.W.set(w[0]*m,w[1],w[2]).applyQuaternion(_hq);h.W.x+=a.pos.x;h.W.z+=a.pos.z;h.F.set(f[0]*m,f[1],f[2]).normalize().applyQuaternion(_hq);h.N.set(n[0]*m,n[1],n[2]).normalize().applyQuaternion(_hq);h.P.set(p[0]*m,p[1],p[2]).applyQuaternion(_hq);}
  [["fan","pinch"],["look","fist"],["flute","carry"],["toast","carry"],["sack","fist"],["smoke","talk"],["lay","pinch"],["packL","open"],["packR","pinch"],["drum","flat"]].forEach(q=>GRIP_OF.set(H[q[0]],FINGERS[q[1]]));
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
  for(const a of[lea,charles]){
    const g=new THREE.Group(),C=[];for(let i=0;i<5;i++){const p=new THREE.Group(),c=card(i*3+(a===lea?0:1));c.position.y=.058;p.add(c);p.rotation.z=(i-2)*-.21;p.position.z=(i-2)*.0011;g.add(p);C.push(p);}
    fans[a.id]={g,C,n:5};
    const h=hold(a,"L",g,()=>{palm(a,"L",g.position,.092,.016);g.position.y+=.012;_e.set(-.30,a.yaw,0,"YXZ");g.quaternion.setFromEuler(_e);});
    h.when=()=>fans[a.id].n>0&&a.hands&&a.hands.L.spec===H.fan&&a.hands.L.k>.6&&a.hands.L.t>.35;
  }
  const count=(a,n)=>{const f=fans[a.id];f.n=n;f.C.forEach((p,i)=>{p.visible=i<n;p.rotation.z=(i-(n-1)/2)*-.21;});};
  {                                                /* the two packets of the shuffle */
    const m=[edgeMat,edgeMat,edgeMat,edgeMat,backMat,backMat],l=new THREE.Mesh(deckGeo(.009),m),r=new THREE.Mesh(deckGeo(.007),m);
    const on=()=>lea.nh.R===H.packR&&lea.hands&&lea.hands.R.t>.8;
    hold(lea,"L",l,()=>{palm(lea,"L",l.position,.085,.026);l.rotation.set(-Math.PI/2,0,lea.yaw+1.2);}).when=on;
    hold(lea,"R",r,()=>{palm(lea,"R",r.position,.120,.030);r.rotation.set(-Math.PI/2,0,lea.yaw+1.2);}).when=on;
  }
  /* the cigarette: paper, filter, ember; and the smoke of it */
  const cig=new THREE.Group(),ember=new THREE.Mesh(new THREE.SphereGeometry(.0046,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(3,.7,.12)}));
  {const a=mesh(new THREE.CylinderGeometry(.0040,.0040,.056,10),M.white,[.036,0,0],false),b=mesh(new THREE.CylinderGeometry(.0041,.0041,.024,10),std(0xb8763a,.8),[-.004,0,0],false);a.rotation.z=b.rotation.z=Math.PI/2;ember.position.set(.065,0,0);cig.add(a,b,ember);}
  /* held across the fingers: its filter on the palm's side, which is where the mouth will be */
  hold(charles,"R",cig,()=>{const w=charles.rig.J.wristR;palm(charles,"R",cig.position,.158,.012);w.matrixWorld.decompose(_p,cig.quaternion,_s);}).when=()=>charles.nh.R===H.smoke&&charles.hands&&charles.hands.R.t>.6;
  const puffs=[],puffTex=canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,"rgba(255,255,255,.55)");g.addColorStop(.5,"rgba(255,255,255,.2)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);});
  for(let i=0;i<26;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:0xb9c0cc,transparent:true,depthWrite:false,opacity:0}));s.visible=false;EXTRA.add(s);puffs.push({s,t:9,d:1,v:V3(0,0,0),r:.05,o:.3});}
  function puff(p,v,r,d,o){const q=puffs.find(q=>q.t>=q.d)||puffs[0];q.s.position.copy(p);q.v.copy(v);q.r=r;q.d=d;q.o=o;q.t=0;q.s.visible=true;}
  let wispT=0;
  function smokeTick(dt){
    for(const q of puffs){if(q.t>=q.d)continue;q.t+=dt;const k=q.t/q.d;if(k>=1){q.s.visible=false;continue;}q.v.multiplyScalar(Math.exp(-dt*1.4));q.s.position.addScaledVector(q.v,dt);q.s.position.y+=dt*.10;q.s.scale.setScalar(q.r*(1+3.4*k));q.s.material.opacity=q.o*Math.sin(Math.PI*Math.min(1,k*1.0+.12))*(1-k*.4);}
    if(!cig.visible)return;
    if((wispT-=dt)<0){wispT=.34;ember.getWorldPosition(_p);puff(_p,_b.set(rnd(-.03,.03),.22,rnd(-.03,.03)),.022,2.2,.20);}
    ember.material.color.setRGB(3,.7,.12).multiplyScalar(charles.drag>.9?1.8:.8);
  }

  /* ---------------- THEIR EVENING ----------------
     Each of them is a generator that yields once a tick and is told how much time went by. */
  const wait=function*(s){while(s>0)s-=yield;};
  const until=function*(f,max){let s=max||30;while(!f()&&s>0)s-=yield;};
  const floorAt=x=>courierGround(x);
  const show=(a,on)=>{a.rig.root.visible=a.blob.visible=on;};
  function sit(a){const s=SEAT[a.id];a.seat=s;sitterSeat(a,s);a.sitIn=1;a.sitUp=false;a.gait=null;a.groundY=0;a.walkK=0;}
  function stand(a,x,z,yaw){a.pos.set(x,0,z);a.yaw=yaw;a.groundY=a.rootY=floorAt(x);a.active=false;a.walkTarget=null;a.gait=null;a.feet=null;a.feetHeld=false;a.walkK=0;a.stK=0;a.seK=0;a.sitUp=false;a.sitIn=1;a.snap=2;}
  const getUp=function*(a){a.nh.L=a.nh.R=null;a.sitUp=true;yield* wait(1.15);a.sitUp=false;a.sitIn=1;a.rootY=0;a.groundY=0;};
  const sitDown=function*(a){
    const x=a.pos.x,z=a.pos.z,y=a.yaw;sit(a);a.sitIn=0;a.sitFrom=[x-a.pos.x,z-a.pos.z,turnOf(y,a.yaw)];yield* wait(1.4);};
  const go=function*(a,P){
    a.gazeLock=null;a.active=true;
    for(const p of P){let s=0;while(!walkLeg(a,p)){s+=yield;a.groundY=a.rootY=floorAt(a.pos.x);if(Math.abs(a.pos.x-7)<1.1)openDoor();if(s>22){a.pos.x=p[0];a.pos.z=p[1];break;}}}
    a.active=false;a.walkTarget=null;};
  const face=function*(a,x,z){const y=Math.atan2(x-a.pos.x,z-a.pos.z);for(let s=0;s<2.5&&Math.abs(turnOf(y,a.yaw))>.04;){const d=yield;s+=d;a.yaw+=clampN(turnOf(y,a.yaw),1.9*d);}};
  const react=(a,m,s)=>{const f=castFace(a);if(f)f.react(a===lea&&m==="enthusiastic"?"leaSmile":m,s||2);};      /* she smiles with all her teeth */
  const headOf=a=>({obj:a.rig.J.head}),at=(x,y,z)=>({pos:[x,y,z]});

  /* THE GAME. A trick: one card each, then the winner draws them to their side */
  const won={lea:[],charles:[]},laid=[];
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
  function newDeal(){for(const a of[lea,charles])won[a.id].splice(0).forEach(c=>EXTRA.remove(c));laid.splice(0).forEach(c=>EXTRA.remove(c));count(lea,5);count(charles,5);deck.visible=true;}
  let smoking=false,playing=false,wantCharles=false;       /* wantCharles: near midnight he comes back and finishes the game at last */
  const SMOKE=[7.72,-.42],OUT=[[3.84,.98],[5.60,.92],[6.55,.72],[7.45,.62],SMOKE],BACK=[[7.45,.62],[6.55,.72],[5.60,.92],[3.84,.98],[3.84,1.42]];

  const charlesLife=function*(){
    let first=true;
    while(true){
      /* at the table */
      charles.nh.L=H.fan;charles.nh.R=HOLDS.table;playing=true;yield* wait(1.5);
      const tricks=wantCharles?99:first?3:4+Math.floor(Math.random()*4);first=false;
      for(let i=0;i<tricks;i++){
        if(fans.charles.n<1||fans.lea.n<1){yield* until(()=>fans.lea.n===5,20);}
        turn="lea";yield* until(()=>turn==="charles",16);
        /* he takes his time */
        charles.gazeLock=at(charles.pos.x-.36,.98,charles.pos.z+.05);yield* wait(rnd(2.5,6));
        yield* play(charles);charles.gazeLock=headOf(lea);yield* wait(1);
        const w=Math.random()<.66?lea:charles;react(w,"enthusiastic",2.4);if(w===lea)react(charles,"thinking",2);
        yield* collect(w);yield* wait(rnd(1.5,4));
        if(wantCharles===false&&i>=tricks-1)break;
      }
      /* and there he goes again, in the middle of the hand */
      turn="";charles.gazeLock=at(7.7,1.4,-.2);yield* wait(1.6);charles.gazeLock=headOf(lea);yield* wait(.8);
      playing=false;yield* getUp(charles);smoking=true;yield* go(charles,OUT);
      yield* face(charles,9.6,1.3);charles.nh.R=H.smoke;charles.nh.L=HOLDS.pocket;
      let s=rnd(60,100);
      while(s>0&&!wantCharles){
        charles.gazeLock=pick([at(12,1.4,3),at(14,2.4,-3),at(11,5,1),headOf(lea),at(10,1.2,-2)]);
        const w=rnd(4,8);yield* wait(w);
        charles.gazeLock=null;for(charles.drag=0;charles.drag<1;)charles.drag=Math.min(1,charles.drag+(yield)/.8);
        yield* wait(1.3);while(charles.drag>0)charles.drag=Math.max(0,charles.drag-(yield)/.9);
        const m=charles.rig.J.head.localToWorld(V3(0,-.11,.16)),d=V3(Math.sin(charles.yaw),.12,Math.cos(charles.yaw));
        for(let i=0;i<7;i++){puff(m.clone(),d.clone().multiplyScalar(rnd(.35,.65)).add(V3(rnd(-.05,.05),rnd(0,.1),rnd(-.05,.05))),.045,rnd(1.8,2.8),.34);yield* wait(.09);}
        s-=w+3.5;
      }
      charles.nh.L=charles.nh.R=null;charles.gazeLock=null;yield* wait(.8);yield* go(charles,BACK);yield* sitDown(charles);smoking=false;
    }};
  let turn="";
  /* she plays when it is her turn; otherwise she waits, in one of eight ways */
  const leaLife=function*(){
    lea.nh.L=H.fan;lea.nh.R=HOLDS.table;
    while(true){
      if(turn==="lea"){
        if(fans.lea.n<1){lea.gazeLock=at(TABLE[0],.85,TABLE[1]);newDeal();fans.lea.n=0;fans.charles.n=0;lea.nh.L=H.packL;lea.nh.R=H.packR;deck.visible=false;yield* wait(5);lea.nh.L=H.fan;lea.nh.R=HOLDS.table;newDeal();yield* wait(1.4);}
        yield* play(lea);lea.gazeLock=headOf(charles);turn="charles";yield* wait(1);continue;}
      if(playing){
        /* he is thinking. She is not known for her patience */
        if(turn==="charles"&&Math.random()<.35){lea.nh.R=H.drum;lea.gazeLock=headOf(charles);yield* until(()=>turn!=="charles",rnd(2,4));lea.nh.R=HOLDS.table;}
        yield* wait(.4);continue;}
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
  const idle=function*(s){while(s>0&&!playing)s-=yield;};

  /* SANTA. In by the door; a present for the tree, or a coffee at the bar; out again */
  let santaDue=75,santaIn=false,santaAt="";
  const IN=[[5.60,.95]],AWAY=[[5.60,.75],[6.55,.62],[7.6,.62],[8.6,-1.2],[8.6,-5.4]];
  const santaTrip=function*(kind){
    santaIn=true;stand(santa,8.6,-5.4,0);show(santa,true);santa.nh.L=H.sack;santa.nh.R=null;santaAt="street";
    yield* go(santa,[[8.6,-1.2],[7.6,.62]]);santaAt="door";say(kind==="tree"?T("Tiens, une livraison.","A delivery."):T("Il a aussi droit à une pause.","He gets a break too."),7);
    yield* go(santa,[[6.55,.72],[5.60,.95]]);santaAt="room";
    for(const a of[lea,standC,worker])a.lookNye=true;
    if(kind==="tree"){
      yield* go(santa,[[5.20,1.95],[5.12,2.55]]);yield* face(santa,TREE[0],TREE[1]);santaAt="tree";santa.gazeLock=at(TREE[0]-.5,.2,TREE[1]);santa.dipTo=-.13;yield* wait(1.8);
      const g=gifts.find(g=>!g.visible);if(g)g.visible=true;react(santa,"enthusiastic",3);yield* wait(1.6);santa.dipTo=0;
      yield* face(santa,lea.pos.x,lea.pos.z);santa.gazeLock=headOf(lea);yield* wait(.5);santa.waveT=2.4;lea.waveT=playing?0:2.4;react(lea,"laugh",3);yield* wait(3);
      yield* go(santa,[[5.20,1.75]]);
    }else{
      yield* go(santa,[[3.6,.35],[2.75,-1.2],[2.55,-2.45]]);yield* face(santa,2.4,-4.2);santaAt="bar";santa.gazeLock=headOf(barista);barista.gazeLock=headOf(santa);yield* wait(3);
      santa.nh.R=H.flute;give(santa);yield* wait(5);santa.nh.R=H.toast;react(santa,"laugh",3);yield* wait(3);santa.nh.R=H.flute;yield* wait(4);take(santa);santa.nh.R=null;barista.gazeLock=null;
      yield* face(santa,0,-.9);santa.gazeLock={obj:simonHead};santa.waveT=2.4;FACE.simon.react("enthusiastic",3);yield* wait(2.8);
      yield* go(santa,[[2.75,-1.2],[3.6,.35]]);
    }
    santaAt="leave";yield* go(santa,AWAY);show(santa,false);santaAt="";santaIn=false;};
  let santaRun=null,santaN=0;

  /* flutes */
  const glassM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.05,metalness:0,transparent:true,opacity:.28,envMapIntensity:2,side:THREE.DoubleSide,depthWrite:false}),wine=new THREE.MeshStandardMaterial({color:srgbL(0xe8b64a),roughness:.15,emissive:srgbL(0x6a4a10),emissiveIntensity:.5});
  const fluteG=new THREE.LatheGeometry([[.028,0],[.028,.002],[.004,.006],[.0035,.075],[.013,.095],[.0205,.13],[.0215,.17],[.019,.205]].map(p=>new THREE.Vector2(p[0],p[1])),20),wineG=new THREE.CylinderGeometry(.0195,.0115,.075,16);
  const flute=()=>{const g=new THREE.Group();g.add(mesh(fluteG,glassM,null,false),mesh(wineG,wine,[0,.135,0],false));return g;};
  function give(a){if(a.glass)return;const g=flute();a.glass=hold(a,"R",g,()=>{palm(a,"R",g.position,.088,.030);g.position.y-=.055;g.rotation.set(0,0,0);});}
  function take(a){if(!a.glass)return;drop(a.glass);EXTRA.remove(a.glass.o);a.glass=null;}
  const bar=new THREE.Group();{for(let i=0;i<9;i++){const f=flute();f.position.set((i%5)*.075-.15,.012,(i/5|0)*.085);bar.add(f);}bar.add(mesh(new THREE.CylinderGeometry(.27,.27,.010,36),std(0xb9bcc2,.25,1),[0,.006,.04]));
    for(const x of[.40,.53]){const b=mesh(new THREE.LatheGeometry([[0,0],[.043,0],[.044,.17],[.036,.215],[.0155,.26],[.0145,.315],[0,.317]].map(p=>new THREE.Vector2(p[0],p[1])),24),std(0x16321f,.2,.1),[x,0,.02]),c=mesh(new THREE.CylinderGeometry(.0165,.019,.075,16),M.gold,[x,.285,.02]);bar.add(b,c);}
    bar.position.set(-.85,1.219,-3.42);bar.visible=false;EXTRA.add(bar);}

  /* ---------------- OUTSIDE: snow, fireworks, a sleigh ---------------- */
  const dot=canvasTex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,"#fff");g.addColorStop(.25,"rgba(255,255,255,.75)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);});
  const SN=2400,snowP=new Float32Array(SN*3),snowV=[],BOXES=[[7.3,24,-13,13],[-22,-3.7,-13,13]];
  for(let i=0;i<SN;i++){const b=BOXES[i%5<3?0:1];snowP[i*3]=rnd(b[0],b[1]);snowP[i*3+1]=rnd(0,9);snowP[i*3+2]=rnd(b[2],b[3]);snowV.push([rnd(.5,1),rnd(0,6.3),b]);}
  const snowG=new THREE.BufferGeometry();snowG.setAttribute("position",new THREE.BufferAttribute(snowP,3));
  const snow=new THREE.Points(snowG,new THREE.PointsMaterial({map:dot,color:0xc9d2e2,size:.055,transparent:true,opacity:.8,depthWrite:false}));snow.frustumCulled=false;EXTRA.add(snow);
  function snowTick(dt,t){for(let i=0;i<SN;i++){const v=snowV[i],j=i*3;snowP[j+1]-=v[0]*dt;snowP[j]+=Math.sin(t*.7+v[1])*.22*dt;snowP[j+2]+=(.15+Math.cos(t*.5+v[1])*.2)*dt;if(snowP[j+1]<0)snowP[j+1]+=9;if(snowP[j+2]>v[2][3])snowP[j+2]=v[2][2];if(snowP[j]<v[2][0])snowP[j]=v[2][1];else if(snowP[j]>v[2][1])snowP[j]=v[2][0];}snowG.attributes.position.needsUpdate=true;}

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

  /* the sleigh: a dark cut-out against the sky with its lamps on, four reindeer and Rudolph */
  const sleigh=new THREE.Group();sleigh.visible=false;sleigh.scale.setScalar(1.25);EXTRA.add(sleigh);
  {
    const dark=new THREE.MeshBasicMaterial({color:0x343a50,side:THREE.DoubleSide,fog:false}),line=pts=>{const s=new THREE.Shape();pts.forEach((p,i)=>s[i?"lineTo":"moveTo"](p[0],p[1]));return s;};
    const ext=(s,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m||dark);o.position.set(x,y,z);sleigh.add(o);return o;};
    ext(line([[-1.5,.35],[-1.35,1.25],[-1.0,1.35],[-.75,.75],[.35,.7],[.75,1.05],[1.05,.95],[.8,.3],[.45,.1],[-1.2,.1]]),.7,0,0,-.35,new THREE.MeshBasicMaterial({color:0x3a060c,side:THREE.DoubleSide,fog:false}));
    ext(line([[-1.7,-.12],[1.1,-.12],[1.45,.1],[1.5,.4],[1.42,.4],[1.36,.14],[1.06,-.05],[-1.7,-.05]]),.05,0,0,-.4);ext(line([[-1.7,-.12],[1.1,-.12],[1.45,.1],[1.5,.4],[1.42,.4],[1.36,.14],[1.06,-.05],[-1.7,-.05]]),.05,0,0,.35);
    ext(line([[-1.25,.7],[-1.3,1.5],[-1.0,1.9],[-.6,1.6],[-.55,.8]]),.5,0,0,-.25,new THREE.MeshBasicMaterial({color:0x1f150b,fog:false}));
    ext(line([[-.45,.7],[-.42,1.35],[-.25,1.55],[-.32,1.75],[-.1,2.0],[.02,1.75],[-.02,1.5],[.3,1.2],[.55,1.15],[.55,1.05],[.15,1.05],[.15,.7]]),.34,0,0,-.17,new THREE.MeshBasicMaterial({color:0x5a070e,fog:false}));
    const deer=line([[0,.55],[-.12,.0],[-.06,0],[.12,.5],[.78,.52],[1.02,.12],[1.08,.16],[.92,.62],[1.05,1.0],[1.36,1.08],[1.38,1.18],[1.16,1.28],[1.22,1.62],[1.16,1.62],[1.08,1.40],[.96,1.62],[.9,1.6],[1.02,1.3],[.86,1.12],[.72,.86],[.1,.86],[-.1,.7]]);
    for(let i=0;i<5;i++)for(const z of i<4?[-.42,.3]:[-.06])ext(deer,.12,2.1+i*1.7,.35+i*.10,z);
    const lamp=(x,y,z,c,r)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),new THREE.MeshBasicMaterial({color:c,fog:false}));o.position.set(x,y,z);sleigh.add(o);};
    lamp(2.1+4*1.7+1.42,.35+.4+1.12,0,new THREE.Color(5,.4,.2),.10);for(let i=0;i<9;i++)lamp(-1.4+i*.27,.52,.38,new THREE.Color(3,1.9,.7),.035);
    for(let i=0;i<16;i++)lamp(1.2+i*.55,.95+i*.034,.02,new THREE.Color(2.4,1.6,.6),.022);
  }
  let fly=null,flyDue=240;
  function sleighTick(dt,t){
    if(!fly){if((flyDue-=dt)<0&&phase()==="soir")fly={t:0,d:17};else return;}
    fly.t+=dt;const k=fly.t/fly.d;if(k>=1){sleigh.visible=false;fly=null;flyDue=rnd(500,900);return;}
    sleigh.visible=true;sleigh.position.set(-9,mix(10.6,14,k)+Math.sin(k*9)*.35,mix(26,-30,k));sleigh.rotation.set(0,Math.PI/2,.06+Math.sin(k*9+1)*.05,"YXZ");
  }

  /* confetti: thrown at midnight, and they stay on the floor */
  const CN=1100,conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.022,.014),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.7}),CN),cf=[];
  conf.frustumCulled=false;conf.visible=false;EXTRA.add(conf);
  for(let i=0;i<CN;i++){cf.push({p:V3(0,-1,0),v:V3(0,0,0),r:rnd(0,6.3),w:rnd(4,11),a:rnd(0,6.3),down:true});conf.setColorAt(i,_c.setHex(pick([0xffc23a,0xff3b4e,0x38b6ff,0x4ad86a,0xffffff,0xd66bff])).convertSRGBToLinear());conf.setMatrixAt(i,_m.makeScale(0,0,0));}
  let confOn=false;
  function burst(n){conf.visible=confOn=true;let k=0;for(const c of cf){if(k>=n)break;if(!c.down)continue;k++;c.down=false;const l=Math.random()<.5;c.p.set(l?rnd(-2.4,-1.4):rnd(3.4,5.8),rnd(2.5,3.0),rnd(-2.6,2.8));if(Math.random()<.5)c.p.set(rnd(-2.4,6),rnd(2.7,3.1),rnd(-3,3));c.v.set(rnd(-1,1),rnd(0,.9),rnd(-1,1));}}
  function confTick(dt,t){
    if(!confOn)return;let any=false;
    for(let i=0;i<CN;i++){const c=cf[i];if(c.down)continue;any=true;
      c.v.x*=1-1.2*dt;c.v.z*=1-1.2*dt;c.v.y=Math.max(-.62,c.v.y-1.6*dt);c.p.addScaledVector(c.v,dt);c.p.x+=Math.sin(t*2.2+c.a)*.12*dt;c.r+=c.w*dt;
      if(c.p.y<.012){c.p.y=.006+i*2e-6;c.down=true;_e.set(-Math.PI/2,0,c.a);}else _e.set(c.r,c.a,c.r*.7);
      conf.setMatrixAt(i,_m.compose(c.p,_q.setFromEuler(_e),_s.set(1,1,1)));}
    conf.instanceMatrix.needsUpdate=true;if(!any)confOn=false;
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
  const both=()=>playing,alone=()=>!playing,smokes=()=>smoking&&charles.nh.R===H.smoke;
  const SH={
    room:A([[5.0,1.72,2.6],[4.6,1.68,2.3]],[-.6,1.14,-2.2],50,{w:2}),
    west:A([[3.2,1.6,.55],[2.9,1.58,.45]],[-6,1.62,-.7],46,{w:1.4}),
    door:A([[-2.3,1.78,.45],[-1.9,1.72,.5]],[4.5,1.08,1.5],50,{w:1.6}),
    cards:A([[2.75,1.42,.10],[2.98,1.38,.16]],[3.07,1.02,1.85],44,{w:2.4,when:both}),
    lea:A([[3.75,1.26,.80],[3.60,1.24,.86]],[2.36,1.07,1.90],32,{w:1.6}),
    charles:A([[2.42,1.26,.86],[2.56,1.25,.90]],[3.80,1.08,1.72],32,{w:1.4,when:both}),
    empty:A([[1.45,1.55,2.75],[1.55,1.5,2.65]],[5.6,1.05,.95],42,{w:2,when:alone}),
    smoke:A([[10.0,1.58,1.25],[9.7,1.56,1.05]],[7.7,1.32,-.45],34,{w:3,when:smokes}),
    front:A([[13.4,1.75,-1.6],[13.0,1.75,-1.2]],[5,1.75,.7],48,{w:1.3}),
    bar:A([[2.6,1.66,-1.1],[2.3,1.64,-1.2]],[-.4,1.28,-4.0],48,{w:1.6}),
    simon:A([[.5,1.32,2.3],[.36,1.32,2.2]],[-.25,1.12,-.95],38,{w:1.2}),
    tree:A([[4.35,1.35,.45],[4.45,1.32,.6]],[6.3,1.08,2.9],42,{w:1.2}),
    slate:A([[1.0,1.75,-.9],[1.15,1.78,-1.1]],[1.55,2.35,-4.7],40,{w:.6,d:[9,12]}),
    screen:A([[4.7,1.5,-2.4],[4.8,1.5,-2.5]],[5.95,1.6,-4.7],38,{w:.7,d:[8,11]}),
    /* only when asked for by name */
    sStreet:A([[9.75,1.62,1.75],[9.6,1.6,1.6]],[8.3,1.25,-2.6],46,{w:0}),sDoor:A([[2.6,1.6,.2],[2.9,1.55,.25]],[6.6,1.15,.75],40,{w:0}),sTree:A([[4.35,1.5,.40],[4.45,1.45,.55]],[5.45,1.08,2.6],46,{w:0}),sBar:A([[4.6,1.55,-.9],[4.3,1.5,-1.1]],[2.3,1.25,-3.1],40,{w:0}),
    sky:A([[17,1.5,-3],[17,1.5,-2.4]],[-6,8.6,.6],62,{w:0}),
    count:A([[2.3,2.1,3.2],[2.05,2.0,3.0]],[-.02,1.42,-.3],50,{w:0,d:[30,30]}),duo:A([[1.05,1.52,.75],[1.15,1.52,.62]],[2.62,1.47,.10],40,{w:0,d:[8,8]}),
    dance1:A([[4.3,1.85,2.0],[3.7,1.75,1.7]],[-.2,1.45,-.4],50,{w:0}),dance2:A([[-2.3,1.7,1.7],[-1.8,1.6,1.9]],[1.4,1.35,-.6],52,{w:0}),dance3:A([[2.9,1.5,-2.5],[2.6,1.45,-2.6]],[.2,1.5,.2],54,{w:0}),dance4:A([[.9,1.25,2.3],[.2,1.2,2.4]],[0,1.75,0],50,{w:0})
  };
  const DIR={cur:null,name:"",t:0,d:0,last:[],cut:null,forced:"",
    to(n,hard){const go=()=>{this.cur=SH[n];this.name=n;this.t=0;this.d=rnd(SH[n].d[0],SH[n].d[1]);this.last.unshift(n);this.last.length=Math.min(4,this.last.length);onCut();renderer.shadowMap.needsUpdate=true;};
      if(hard||!this.cur){clearTimeout(this.cut);this.cut=null;dipEl.classList.remove("on");go();return;}
      if(this.cut)return;dipEl.classList.add("on");this.cut=setTimeout(()=>{this.cut=null;go();dipEl.classList.remove("on");},320);},
    next(){
      const L=Object.keys(SH).filter(n=>SH[n].w>0&&!this.last.slice(0,3).includes(n)&&(!SH[n].when||SH[n].when()));let r=Math.random()*L.reduce((s,n)=>s+SH[n].w,0);
      if(phase()==="veille"){this.to(left()<14?"count":this.name==="dance1"?"duo":"dance2");return;}
      if(phase()==="fete"){this.to(pick(["dance1","dance2","dance3","dance4","sky","sky","front","dance1","dance2"].filter(n=>n!==this.name)));return;}
      for(const n of L)if((r-=SH[n].w)<=0){this.to(n);return;}this.to(L[0]);},
    want(){                                        /* what is worth seeing now */
      if(santaIn&&phase()==="soir")return {street:"sStreet",door:"sDoor",room:"sDoor",tree:"sTree",bar:"sBar",leave:"sDoor"}[santaAt]||"";
      if(fly&&fly.t<fly.d-3)return "sky";return "";},
    tick(dt){
      this.t+=dt;const w=this.want();if(phase()==="veille"&&left()<12.5&&this.name!=="count"){this.to("count");return;}
      if(w&&this.name!==w&&this.t>3.2&&this.forced!==w){this.forced=w;this.to(w);}
      else if(!w&&this.forced){this.forced="";this.next();}
      else if(!w&&this.t>this.d)this.next();
      else if(this.cur&&this.cur.when&&!this.cur.when()&&this.t>4)this.next();
    }};
  function onCut(){moreHats();bar.visible=left()<3600&&left()>-3*3600;}
  const _look=V3(0,0,0),lensOf=f=>Math.atan(Math.tan(f*Math.PI/360)*Math.max(1,1.6/camera.aspect))*360/Math.PI;
  function film(dt,t){
    const s=DIR.cur;if(!s)return;const k=smooth01(-.15,1.15,DIR.t/Math.max(1,DIR.d));
    camera.position.set(mix(s.p[0][0],s.p[1][0],k)+fbm1(t,.31,0)*.006,mix(s.p[0][1],s.p[1][1],k)+fbm1(t,.27,2)*.004,mix(s.p[0][2],s.p[1][2],k));
    if(camera.view&&camera.view.enabled)camera.clearViewOffset();
    const f=lensOf(s.f);if(Math.abs(camera.fov-f)>.01||DIR.t<dt*2){camera.fov=f;camera.updateProjectionMatrix();}
    camera.lookAt(_look.set(s.l[0],s.l[1],s.l[2]));
    dofMat.uniforms.uRange.value=14;dofMat.uniforms.uFocus.value=3.5;CARD.value=0;
  }

  /* ---------------- MIDNIGHT ---------------- */
  const FIVE=JB_DANCERS;let gathered=false,partied=false,ended=false,bang=false,fwT=0,confT=0,run={};
  function clearHands(){for(const a of agents){take(a);}}
  /* under a cut, everybody is on their feet round Simon's table, a glass in the hand */
  function gather(){
    gathered=true;playing=false;turn="";run={};santaRun=null;santaIn=false;santaAt="";santa.dipTo=santa.dip=0;
    G_STAND.members=[];G_STAND.speaker=null;
    FIVE.forEach((a,i)=>{const p=PARTY.SPOTS[i];a.scripted=true;a.group=null;a.shots.length=0;a.typing=false;a.sip=null;a.sipWant=false;if(a.cup&&a.cupRest){a.cup.position.copy(a.cupRest);a.cup.rotation.set(0,0,0);}
      a.rootY=0;stand(a,p[0],p[1],Math.atan2(-p[0],.12-p[1]));a.nh={L:null,R:H.flute};give(a);});
    [[charles,2.45,-.35],[lea,2.75,.55],[santa,2.15,-1.35]].forEach(q=>{const a=q[0];show(a,true);stand(a,q[1],q[2],Math.atan2(-q[1],.12-q[2]));a.nh.L=null;a.nh.R=H.flute;give(a);});
    for(const a of agents)if(a.nh||a===barista)a.gazeLock={obj:simonHead};
    DIR.to("dance1");
  }
  function dance(filmed){
    partied=true;const tr=MUSIC[0];
    if(music)jbPlayTrack(MUSIC.indexOf(tr),true),jbSeek(JB.els[JB.cur],Math.max(0,tr.kick-PARTY.LEAD));
    PARTY.start(tr);PARTY.S.cue=1;PARTY.S.free=true;PARTY.S.t=PARTY.LEAD-left();FACE.simon.react("enthusiastic",5);
    if(!filmed){PARTY.S.t=PARTY.LEAD;PARTY.S.cue=8;gatherParty();}
  }
  const gatherParty=()=>{PARTY.S.cue=4;};          /* its own cue 4 sets the floor; the film's other shots are skipped below */
  function strike(){                               /* 00:00:00 */
    bang=true;clearHands();for(const a of agents)if(a.nh){a.nh.L=a.nh.R=null;}
    YEAR[3].userData.go=1e-6;seven.visible=true;seven.scale.setScalar(.01);
    bigEl.className="big";void bigEl.offsetWidth;bigEl.textContent=T("Bonne année 2027 !","Happy New Year 2027!");bigEl.classList.add("year");setTimeout(()=>bigEl.classList.add("off"),14000);
    burst(CN);for(let i=0;i<5;i++)setTimeout(()=>shell(),i*300);giveAll();
  }
  const giveAll=()=>{for(const r of [lea,standC,barista,standB,charles,worker,reader,standA,drinker].map(a=>a.rig).concat(simonRig))giveHat(r);};
  function back(){                                 /* the dance is over: everybody where they were, and the cards again */
    ended=true;if(PARTY.on)PARTY.end();
    setTimeout(()=>{
      FIVE.forEach(a=>{a.scripted=false;a.nh=null;a.gazeLock=null;});dimLightMaps(K.amb);keySpotHome();
      show(santa,false);santaDue=rnd(200,400);newDeal();start();DIR.next();
    },420);
  }
  const keySpotHome=()=>{LAMPS.forEach((l,i)=>{l.position.fromArray(PLACE[i].p);l.distance=PLACE[i].r;});};
  function start(){
    show(lea,true);show(charles,true);sit(lea);sit(charles);lea.snap=charles.snap=2;charles.drag=0;smoking=false;turn="";
    run={charles:charlesLife(),lea:leaLife()};for(const k in run)run[k].next();
  }
  function tune(){
    music=!music;if(!music){if(JB.els)JB.els.forEach(e=>{try{e.pause();}catch(_){}});JB.playing=false;return;}
    jbPlayTrack(Math.floor(Math.random()*MUSIC.length),true);
  }

  /* what Simon looks at, now and then: the one place `guest` still has tonight */
  let lookT=0;
  function tickSimon(dt){
    if((lookT-=dt)>0||PARTY.on)return;lookT=rnd(3.5,8);
    const o=pick([lea,lea,charles,standC,worker,santaIn?santa:barista,null]);
    if(santaIn&&Math.random()<.6)guest.pos.copy(santa.pos);else if(o&&o.pos.z>-1.4)guest.pos.set(o.pos.x,0,o.pos.z);else guest.pos.set(rnd(-1,2),0,rnd(1,3));
    if(gathered&&!ended){const q=pick([lea,charles,santa]);guest.pos.copy(q.pos);}
    guest.rig.root.position.copy(guest.pos);guest.rig.root.updateMatrixWorld(true);
    if(Math.random()<.3)FACE.simon.react(pick(["enthusiastic","laugh"]),2.5);
  }

  /* ---------------- EVERY FRAME ---------------- */
  let ready=false,bigWas=-1,cdT=0,kit=false;
  function tick(dt,t){
    light(dt,t);twinkle(dt,t);snowTick(dt,t);fwTick(dt);confTick(dt,t);sleighTick(dt,t);smokeTick(dt);
    if(sayT>0&&(sayT-=dt)<=0)sayEl.classList.remove("on");
    if(!ready){
      if(!(CAFE.ready&&REAL.ready&&charles.rig.real&&lea.rig.real&&santa.rig.real))return;
      ready=true;dressSanta();count(lea,5);count(charles,5);start();DIR.to("room",true);warmPrograms();
    }
    const l=left(),ph=phase();
    tickSimon(dt);elsewhere();
    wantCharles=l<420&&l>0;
    for(const k in run)run[k].next(dt);
    if(ph==="soir"||ph==="apres"){
      if(!santaRun&&(santaDue-=dt)<=0&&l>150||santaRun){
        if(!santaRun){santaRun=santaTrip(santaN++%2?"bar":"tree");santaRun.next();}
        if(santaRun.next(dt).done){santaRun=null;santaDue=rnd(420,780);}
      }
      if(santaRun&&l<GATHER+20&&l>0&&santaAt!=="leave"){}      /* gather() takes him wherever he is */
    }
    santa.dip=damp(santa.dip||0,santa.dipTo||0,.06,dt);
    if(ph==="veille"&&!gathered)gather();
    if(ph==="fete"){
      if(!gathered)gather();
      if(!partied)dance(l>-2);
      if(l<=0&&!bang)strike();
      if(PARTY.S.film&&PARTY.S.cue>=7&&PARTY.S.cue<8){PARTY.S.cue=8;PARTY.S.shot="nye";DIR.to("sky",true);}
      if(bang){
        if((fwT-=dt)<0){fwT=l>-150?rnd(.35,1.1):rnd(4,10);shell();}
        if((confT-=dt)<0){confT=rnd(14,24);burst(260);}
      }
    }
    if(ph==="apres"&&partied&&!ended)back();
    if(YEAR[3].userData.go){gone=YEAR[3].userData.go+=dt;YEAR[3].position.y=2.62+gone*gone*.22;YEAR[3].position.x=-2.98+gone*.12;YEAR[3].rotation.z=Math.sin(gone*2)*.2;if(gone>2.2)YEAR[3].visible=false;seven.scale.setScalar(.62*easeInOut(clamp2(.01,1,(gone-.6)/.9)));}
    heldTick();
    if(PARTY.film&&/^(call|shoes|wide|hero|faces)$/.test(PARTY.S.shot))own(dt,t);else{DIR.tick(dt);film(dt,t);}
    clockUI(l,ph,dt);
  }
  const cam0=updateCamera,own=cam0;updateCamera=tick;
  function clockUI(l,ph,dt){
    const s=Math.ceil(l);
    if(ph==="fete"&&l<=0||ph==="apres"){cdEl.style.opacity=0;}
    else{
      cdEl.style.opacity=s<=10?0:1;$(".cd small").textContent=T("2027 dans","2027 in");const c=clockText(),b=$(".cd b");if(b.textContent!==c)b.textContent=c;
      if((cdT-=dt)<0){cdT=100;cdEl.style.transform=`translate(${rnd(-2.2,0).toFixed(1)}vw,${rnd(-2.4,0).toFixed(1)}vh)`;}      /* it never burns into the panel */
      if(s<=10&&s>0&&s!==bigWas){bigWas=s;bigEl.className="big";void bigEl.offsetWidth;bigEl.textContent=s;bigEl.classList.add("hit");}
    }
  }
  return {now,left,phase,charles,lea,santa,DIR,SH,HELD,H,K,PLACE,LAMPS,hats,gifts,shell,burst,say,get run(){return run;},get smoking(){return smoking;},get playing(){return playing;},get turn(){return turn;},get santaAt(){return santaAt;},
    set santaDue(v){santaDue=v;},set flyDue(v){flyDue=v;},get ready(){return ready;},giveAll};
})();
window.__nye=NYE;
