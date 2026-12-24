/* HANDS, 45 CM AWAY, on everything they hold: cup, keyboard, book, table, an
   arm, the other hand, Simon's two. Look for air under a finger, a finger in
   the china, a join at a bare wrist, a cuff with skin through it. The numbers
   are in test/mains.test.js.

     SCRIPT=tools/vues/mains.js DUMP=/tmp/mains node tools/vues/vues.mjs /tmp/mains day none

   Needs the finger layer (2026-12-24): it does not run on an older REF. */
(()=>{window.__dump=[];const R=renderer,out=[];const A=n=>agents.find(a=>a.id===n);
const step=(n)=>{for(let i=0;i<n;i++)animateAgents(1/60);};
const main=(name,a,S,az,el,d,fov,keep,o)=>{const p=new THREE.Vector3(o?o[0]:0,o?o[1]:-.09,o?o[2]:0);a.rig.J["wrist"+S].updateWorldMatrix(true,false);p.applyMatrix4(a.rig.J["wrist"+S].matrixWorld);
 const y=a.yaw+az*Math.PI/180,e=el*Math.PI/180;window.__cam=[[p.x+Math.sin(y)*Math.cos(e)*d,p.y+Math.sin(e)*d,p.z+Math.cos(y)*Math.cos(e)*d],[p.x,p.y,p.z],fov||34];
 const hid=keep?[]:agents.map(b=>b.rig).concat([simonRig]).filter(r=>r&&r!==a.rig&&r.root.visible);for(const h of hid)h.root.visible=false;if(a.rig.lod){a.rig.lod.autoUpdate=false;a.rig.body.visible=true;a.rig.bodyLo.visible=false;}
 const orig=R.render;const dt0=animateAgents;try{animate();}finally{R.render=orig;}for(const h of hid)h.root.visible=true;if(a.rig.lod)a.rig.lod.autoUpdate=true;
 const src=R.domElement,ar=1.25,cw=Math.min(src.width,Math.round(src.height*ar)),c=document.createElement('canvas');c.height=640;c.width=Math.round(640*ar);
 c.getContext('2d').drawImage(src,(src.width-cw)/2,0,cw,src.height,0,0,c.width,c.height);window.__dump.push({name:name+'.jpg',b64:c.toDataURL('image/jpeg',.9).split(',')[1]});};
const freeze=()=>{for(const a of agents){a.shots.length=0;a.postureT=a.stT=a.stNext=a.seT=a.selfT=a.sipT=a.nodT=a.gestureT=1e6;if(a.kind==='worker'){a.modeDur=1e6;}}G_STAND.turnDur=1e6;G_STAND.turnT=0;G_STAND.laughT=1e6;G_STAND.laughing=0;};
/* a cup on the wood, then the free hand on the table */
{const a=A('drinker');freeze();a.seI=0;step(200);main('cupR',a,'R',30,25,.42);main('cupR2',a,'R',-60,20,.42);main('cupTop',a,'R',0,70,.42);main('cupIn',a,'R',-120,25,.42);
a.seI=1;freeze();step(200);main('barL',a,'L',20,30,.42);a.seI=2;freeze();step(200);}
/* the same cup at the lips */
{const a=A('drinker');freeze();a.seI=0;step(200);a.sipWant=true;step(30);for(let i=0;i<400&&(a.sip===null||a.sip<.42);i++)step(1);main('sip',a,'R',55,5,.5);main('sip2',a,'R',-50,10,.5);main('sip3',a,'R',10,20,.5);}
/* the keyboard */
{const a=A('worker');a.mode=WK.TYPE;a.typing=true;freeze();step(200);main('keysR',a,'R',60,35,.45);main('keysL',a,'L',-60,35,.45);main('keysF',a,'R',150,55,.5);main('keysP',a,'L',-85,8,.4);
a.mode=WK.THINK;a.typing=false;freeze();step(200);main('chinR',a,'R',30,10,.5);main('think',a,'L',-30,40,.5);a.mode=WK.SIP;freeze();step(200);main('wcup',a,'L',-40,25,.42);main('wcup2',a,'L',80,30,.42);a.mode=WK.STRETCH;freeze();step(120);main('up',a,'R',20,0,.6);}
/* the book, and the page being turned */
{const a=A('reader');freeze();step(120);main('bookR',a,'R',60,-10,.45);main('bookR2',a,'R',150,40,.5);main('bookL',a,'L',-60,-10,.45);main('bookU',a,'R',10,-45,.5);a.turn=.3;for(let i=0;i<40;i++){a.turn=.3;step(1);}a.turn=.3;main('leaf',a,'L',-150,60,.55);main('leaf2',a,'L',0,70,.55);a.turn=0;}
/* Simon's two hands */
{const a=simonBody;for(let i=0;i<120;i++){animate();}const m=(n,S,z,e,d)=>{main(n,a,S,z,e,d);};m('s-cup','R',30,25,.42);m('s-cup2','R',-50,30,.42);m('s-cup3','R',-120,25,.45);m('s-cup4','R',0,75,.45);m('s-lib','L',10,35,.42);m('s-lib2','L',-60,25,.42);}
/* the ways of standing */
{const a=A('standA'),old=STANCE_OF.standA;a.pos.set(2.6,0,.6);a.yaw=.5;a.group=null;G_STAND.members=G_STAND.members.filter(m=>m!==a);
const N={0:[['R',60,5],['L',-70,5],['R',180,5]],1:[['R',0,15],['L',30,0]],3:[['R',10,15]],4:[['R',35,5],['L',0,0]],5:[['R',180,15],['L',150,0]]};
for(const i in N){STANCE_OF.standA=[+i];a.stI=0;a.stDrop=true;freeze();step(200);for(const q of N[i])main('d'+i+q[0],a,q[0],q[1],q[2],i==4&&q[0]=='R'?.7:.5);}STANCE_OF.standA=old;}
window.__cam=null;return out.join('\n')||'ok '+window.__dump.length;})()
