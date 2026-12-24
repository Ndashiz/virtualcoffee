/* THE TWENTY OUTFITS, five in a row in front of the bar, each on somebody it is for
   ([outfit, woman, age, what they carry]). `Q='&rang=0'` to 3 picks the row.

     Q='&rang=1' SCRIPT=tools/vues/population.js CAMS='{"v":[[2.15,1.22,1.45],[2.15,0.93,-1.3],40]}' \
       node tools/vues/vues.mjs /tmp/tenues day

   Look for skin or a jumper through a coat, a belt outside a hoodie, a bag in a
   ribcage, two garments of one colour. Needs lot 10 of the characters audit. */
(async()=>{ await REAL.rack;const TWENTY=[
 [["mariniere", 1, 26, ["hoops"]], ["polo chino", 0, 48, ["watch"]], ["overshirt jeans", 0, 29, ["cap"]], ["hoodie jeans", 0, 22, []], ["coat and shirt", 0, 58, [["glasses", 2759700]]]],
 [["coat and jumper", 1, 44, [["shopping", 10124634]]], ["dress", 1, 30, ["bracelet"]], ["tee and skirt", 1, 24, ["studs"]], ["shirt and skirt", 1, 41, ["watch"]], ["jumper and skirt", 1, 66, [["glasses", 5909026]]]],
 [["checked shirt", 0, 35, ["beanie"]], ["striped shirt", 0, 62, ["watch"]], ["tee and shorts", 0, 27, [["pack", 3951172]]], ["polo and shorts", 0, 54, ["watch"]], ["tee and wide", 1, 32, [["tote", 13221284]]]],
 [["overshirt sailor", 1, 28, ["hoops"]], ["jumper chino", 0, 71, [["glasses", 1513499]]], ["shirt and wide", 1, 49, ["ring"]], ["coat and sailor", 1, 33, [["beanie", 8014394]]], ["coat and dress", 1, 60, ["watch"]]]]; 
const A=[standA,standB,worker,visitor,waiter];const T=TWENTY[+(/[?&]rang=([0-3])/.exec(location.search)||[0,0])[1]];
const ks=[];T.forEach((t,i)=>{const a=A[i],r=a.rig,o=OUTFITS.find(q=>q.n===t[0]),f=!!t[1];
 r.id="x"+i;r.opts.fem=f;r.age=t[2];const p=q=>q&&q[(t[4]||0)%q.length];
 r.look={n:o.n,top:o.top,outer:o.outer||null,bottom:o.bottom||null,pat:o.pat||null,pair:REAL_PAIR_POOL[p(o.pair)],outerC:p(o.outerC)||0,shirt:p(o.shirt),pants:p(o.pants),extra:t[3]||[]};
 r.opts.shirt=r.look.shirt;r.opts.pants=r.look.pants;r.outfit=null;r.traits=null;r.torso0=1;redress(r);ks.push(o.n+' '+r.outfit.hair+' '+r.traits.age);});
for(let i=0;i<3;i++)animate();
const place=()=>{A.forEach((a,i)=>{const r=a.rig;if(i>=T.length)return;r.root.visible=true;for(const j in r.J){if(!/pelvis/.test(j))r.J[j].rotation.set(0,0,0);}
 r.J.shoulderL.rotation.set(.05,0,-.07);r.J.shoulderR.rotation.set(.05,0,.07);r.J.elbowL.rotation.set(-.3,.42,0);r.J.elbowR.rotation.set(-.3,-.42,0);
 r.root.position.set(.91+i*.62,0,-1.3);r.root.rotation.set(0,window.__ry||0,0);r.root.updateMatrixWorld(true);});};
const R=renderer.render.bind(renderer);renderer.render=(s,c)=>{place();R(s,c);};place();return 'ok '+ks.join(' | ');})()
