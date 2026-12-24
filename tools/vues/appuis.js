/* WHAT EVERYBODY LEANS ON, one hold at a time: the six ways of standing, the
   drinker's sip, the laptop, a customer at a table. The room shows them one
   by one over minutes; this forces them all in ten seconds. Look at the
   hands, the elbows and the soles. The numbers are in test/appuis.test.js.

     SCRIPT=tools/vues/appuis.js DUMP=/tmp/appuis node tools/vues/vues.mjs /tmp/appuis day none

   Needs the contact layer (2026-12-23): it does not run on an older REF. */
(()=>{window.__dump=[];const R=renderer,out=[];const A=n=>agents.find(a=>a.id===n);
const step=(n)=>{for(let i=0;i<n;i++)animateAgents(1/60);};
const cam=(a,ang,d,h,ty,fov)=>{const y=a.yaw+ang*Math.PI/180,x=a.pos.x,z=a.pos.z;window.__cam=[[x+Math.sin(y)*d,h,z+Math.cos(y)*d],[x+Math.sin(a.yaw)*.12,ty,z+Math.cos(a.yaw)*.12],fov];};
const shot=(name,a,ang,d,h,ty,fov,ar)=>{cam(a,ang,d,h,ty,fov);animate();const src=R.domElement,cw=Math.min(src.width,Math.round(src.height*ar)),c=document.createElement('canvas');c.height=760;c.width=Math.round(760*ar);
 c.getContext('2d').drawImage(src,(src.width-cw)/2,0,cw,src.height,0,0,c.width,c.height);window.__dump.push({name:name+'.jpg',b64:c.toDataURL('image/jpeg',.9).split(',')[1]});};
const freeze=()=>{for(const a of agents){a.shots.length=0;a.postureT=a.stT=a.stNext=a.seT=a.selfT=a.sipT=a.nodT=a.gestureT=1e6;if(a.kind==='worker'){a.modeDur=1e6;}}G_STAND.turnDur=1e6;G_STAND.turnT=0;G_STAND.laughT=1e6;G_STAND.laughing=0;};
/* the six ways of standing, the brown sweater out in the open */
{const a=A('standA'),old=STANCE_OF.standA;a.pos.set(2.6,0,.6);a.yaw=.5;a.group=null;G_STAND.members=G_STAND.members.filter(m=>m!==a);
for(let i=0;i<STANCES.length;i++){STANCE_OF.standA=[i];a.stI=0;a.stDrop=true;freeze();step(200);shot('debout'+i+'-face',a,8,2.35,1.15,.92,46,.5);shot('debout'+i+'-profil',a,80,2.35,1.15,.92,46,.5);}
STANCE_OF.standA=old;}
/* the drinker: three ways of sitting, then a sip held at five moments */
{const d=A('drinker');for(let i=0;i<SITS.drinker.length;i++){d.seI=i;freeze();step(230);shot('dame'+i,d,62,1.55,1.5,1.05,46,.75);shot('dame'+i+'-cote',d,-95,1.3,1.35,.95,46,.75);}
d.seI=0;step(150);for(const k of[.12,.3,.46,.6,.8]){for(let q=0;q<50;q++){d.sip=k;step(1);}d.sip=k;shot('gorgee'+Math.round(k*100),d,58,1.25,1.5,1.25,42,.75);}d.sip=null;}
/* the laptop: typing, thinking, stretching */
{const w=A('worker');freeze();step(60);shot('portable-tape',w,60,1.5,1.62,1.15,46,.75);
for(const [n,m] of[['pense',WK.THINK],['etire',WK.STRETCH]]){setMode(w,m,1e6);w.typing=false;step(170);shot('portable-'+n,w,m===WK.THINK?60:150,1.7,1.6,1.25,48,.75);}}
/* a customer at a table, each way */
{const k=agents.find(a=>a.kind==='sitter'),s=SIT_SEATS[2];k.seat=s;reskin(k);k.rig.root.visible=true;k.blob.visible=true;sitterSeat(k,s);k.st='sat';k.stT=1e9;
for(let i=0;i<SITS.sitter.length;i++){k.seI=i;freeze();step(200);shot('table'+i,k,-48,1.9,1.5,.75,52,.75);}}

window.__cam=null;return out.join('\n')||'ok '+window.__dump.length;})()
