/* THE VISITOR UNDER THE ARROWS, the way somebody plays: keys held and let go, at
   sixty frames a second whatever the machine. A picture every `every` frames, and
   what the camera and the feet did, in figures. Look for a camera that turns by
   itself, feet that cross, a body that sinks.

     SCRIPT=tools/vues/visite.js DUMP=/tmp/visite node tools/vues/vues.mjs /tmp/visite day none
     REF=origin/main SCRIPT=... the same, on an older page

   EVAL='window.__play=[["ArrowDown",3],["",.5]]' plays something else: key, seconds. */
(async()=>{await REAL.rack;window.__dump=[];const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;clock.getDelta=()=>1/60;
let T=clock.elapsedTime;const every=window.__every||10;
startEntrance("look");for(let i=0;i<40;i++)animate();
const play=window.__play||[["ArrowUp",.8],["ArrowDown",4],["ArrowUp",.6],["ArrowLeft",.8],["ArrowRight",.8],["ArrowLeft",.8],["ArrowRight",.8],["ArrowLeft",.8]];
const key=(t,c)=>dispatchEvent(new KeyboardEvent(t,{code:c,key:c,bubbles:true})),out=[];let n=0;
const V=()=>new THREE.Vector3();
for(const [k,sec] of play){const y0=CAM.yaw;let turn=0,last=CAM.yaw,cross=9,drop=0,crossed=0,m=0;
  const codes=k?k.split("+"):[];codes.forEach(c=>key("keydown",c));
  for(let i=0;i<sec*60;i++){animate();n++;m++;turn+=Math.abs(CAM.yaw-last);last=CAM.yaw;
    const G=guest.gait,J=guest.rig.J;if(G){const L=J.ankleL.getWorldPosition(V()),R=J.ankleR.getWorldPosition(V()),lat=(R.x-L.x)*Math.cos(guest.yaw)-(R.z-L.z)*Math.sin(guest.yaw);cross=Math.min(cross,lat);if(lat<0)crossed++;drop=Math.max(drop,G.drop);}
    if(n%every===0){const s=renderer.domElement,h=s.height,w=Math.round(h*.95),c=document.createElement("canvas");c.height=460;c.width=Math.round(460*.95);
      c.getContext("2d").drawImage(s,(s.width-w)/2,0,w,h,0,0,c.width,c.height);window.__dump.push({name:String(n).padStart(4,"0")+".jpg",b64:c.toDataURL("image/jpeg",.9).split(",")[1]});}}
  codes.forEach(c=>key("keyup",c));
  out.push((k||"rien").replace(/Arrow/g,"").padEnd(6)+sec+" s: camera "+(turn*57.3).toFixed(0)+"°, pieds au plus pres "+(cross*100).toFixed(0)+" cm, croises "+(100*crossed/m).toFixed(0)+" %, bassin -"+(drop*100).toFixed(0)+" cm");}
window.requestAnimationFrame=raf;return out.join("\n");})()
