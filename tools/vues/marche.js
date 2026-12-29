/* ONE WHOLE STRIDE IN EIGHT PICTURES, from the side and from the front, for two
   people (EVAL='window.__list=[["barista",[-1.2,-1.55],[4.5,-1.55]]]' takes
   others: who, from, towards). Look for a hand in a hip, a knee through an
   apron, a sole off the floor, hair or a scarf in a neck. The numbers are in
   test/marche.test.js.

     SCRIPT=tools/vues/marche.js DUMP=/tmp/marche node tools/vues/vues.mjs /tmp/marche day none

   Needs the walk of 2026-12-24: it does not run on an older REF. */
(()=>{window.__dump=[];const near0=camera.near;camera.near=1.8;camera.updateProjectionMatrix();const R=renderer,raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;const DT=1/60;
const LIST=window.__list||[["visitor",[-1.2,-1.55],[4.5,-1.55]],["waiter",[-1.2,-1.55],[4.5,-1.55]]];
for(const [id,A,B] of LIST){const a=agents.find(x=>x.id===id);
 const others=agents.filter(b=>b!==a&&b.rig.root.visible);for(const b of others)b.rig.root.visible=false;
 if(a.tray)a.tray.visible=false;a.collide=null;a.vPauseT=0;a.group=null;a.rootY=0;a.groundY=0;a.sit=null;a.feet=null;a.hop=null;a.gait=null;a.seK=0;a.rig.root.visible=true;a.shots.length=0;a.waveT=0;
 const yaw=Math.atan2(B[0]-A[0],B[1]-A[1]);a.pos.set(A[0],0,A[1]);a.yaw=yaw;a.active=true;a.walkTarget=[A[0]+Math.sin(yaw)*30,A[1]+Math.cos(yaw)*30];a.walkK=0;a.goT=0;a.gaze=null;a.gazeT=1e6;
 if(a.rig.lod){a.rig.lod.autoUpdate=false;a.rig.body.visible=true;a.rig.bodyLo.visible=false;}
 for(let i=0;i<75;i++)animateAgents(DT);
 const p0=a.walkPhase;let k=0;const N=8;
 const shot=(name,az,d,h,ty,fov)=>{const y=a.yaw+az*Math.PI/180;window.__cam=[[a.pos.x+Math.sin(y)*d,h,a.pos.z+Math.cos(y)*d],[a.pos.x,ty,a.pos.z],fov];
  if(typeof restOdd!=='undefined')restOdd=true;      /* at rest the page draws one picture in two: never the one skipped */
  animate();
  const src=R.domElement,cw=Math.round(src.height*.56),c=document.createElement('canvas');c.height=620;c.width=Math.round(620*.56);c.getContext('2d').drawImage(src,(src.width-cw)/2,0,cw,src.height,0,0,c.width,c.height);window.__dump.push({name:name+'.jpg',b64:c.toDataURL('image/jpeg',.9).split(',')[1]});};
 for(let i=0;i<2000&&k<N;i++){animateAgents(DT);if(a.walkPhase-p0>=k*Math.PI*2/N){shot(id+'-c'+k,90,2.5,.95,.90,44);k++;}}
 k=0;const p1=a.walkPhase;for(let i=0;i<2000&&k<N;i++){animateAgents(DT);if(a.walkPhase-p1>=k*Math.PI*2/N){shot(id+'-f'+k,8,2.5,1.0,.90,44);k++;}}
 for(const b of others)b.rig.root.visible=true;a.rig.root.visible=false;}
camera.near=near0;camera.updateProjectionMatrix();window.__cam=null;window.requestAnimationFrame=raf;return 'ok '+window.__dump.length;})()
