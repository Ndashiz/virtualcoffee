/* THE PEOPLE'S REFERENCE SHEET: every regular on the same spot of floor, from
   the front, the back and close to the face, in the café's own light. Shoot it
   before and after any change to a mesh, a cloth, a skin or a head of hair.

     N=tools/vues/vues.mjs; export SCRIPT=tools/vues/personnages.js
     DUMP=/tmp/apres node $N /tmp/apres day none
     REF=origin/main DUMP=/tmp/avant node $N /tmp/avant day none

   `none` skips the room's own views. Out come <who>-front, -back, -face,
   -profile (.jpg), and two lines per face, on the spot and where the person
   is: the mean colour, the share burnt out (a channel over 235) and lost in
   black (all three under 12). Since lot 1 of the characters audit
   (2026-12-23) no face is over 1 % burnt, in the window's sun included; the
   drinker's went up to 68 % when she looked out, Simon's stood at 23 %.

   Shorten WHO, on the script's first line, for fewer people. */
(()=>{
const WHO=["simon","standA","standB","standC","barista","worker","drinker","reader","waiter","courier"];
const R=renderer,orig=R.render,out=[],V=()=>new THREE.Vector3();
window.__dump=[];
/* name, joint that turns to the camera, by how much, distance, lift, fov, width/height.
   The camera and the light stay put, the PERSON turns: two runs are comparable
   whatever each of them was looking at. */
const SHOTS=[["front","pelvis",12,2.5,.15,46,.5],["back","pelvis",192,2.5,.15,46,.5],
  ["face","head",25,.8,.02,30,.8],["profile","head",90,.8,.02,30,.8],
  ["there","head",0,.8,.02,30,.8]];      /* measured only, where they are: the window's sun on the drinker */
for(const id of WHO){
  const rig=id==="simon"?simonRig:(agents.find(a=>a.rig&&a.rig.id===id)||{}).rig;
  if(!rig){out.push(id+": not in the room");continue;}
  for(const [name,joint,ang,dist,lift,fov,ar] of SHOTS){
    const root=rig.root;
    window.__cam=[[3,1.3,3],[3,1,1],fov];
    R.render=function(sc,c){
      if(c!==camera||sc!==scene)return orig.apply(R,arguments);
      const op=root.position.clone(),oe=root.rotation.clone(),ov=root.visible,p=V(),q=new THREE.Quaternion();
      root.visible=true;if(name!=="there"){root.position.x=1.9;root.position.z=1.0;root.rotation.set(0,0,0);}
      root.updateMatrix();root.updateWorldMatrix(true,true);
      rig.J[joint].getWorldQuaternion(q);const f=V().set(0,0,1).applyQuaternion(q);
      if(name!=="there")root.rotation.y=ang*Math.PI/180-Math.atan2(f.x,f.z);
      root.updateMatrix();root.updateWorldMatrix(true,true);
      rig.J[joint].getWorldPosition(p);
      if(joint==="pelvis")p.y=op.y<-.02?.75:.88;
      else{rig.J.head.getWorldQuaternion(q);p.add(V().set(0,-.01,.06).applyQuaternion(q));}
      if(name==="there"){const d=V().set(0,0,1).applyQuaternion(q);camera.position.copy(p).addScaledVector(d,dist);}
      else camera.position.set(p.x,p.y+lift,p.z+dist);camera.lookAt(p);camera.updateMatrixWorld(true);
      if(rig.lod){rig.lod.autoUpdate=false;rig.body.visible=true;rig.bodyLo.visible=false;}
      /* in place, the neighbours step out: the camera often stands inside one */
      const hid=name==="there"?agents.map(a=>a.rig).concat([simonRig]).filter(r=>r&&r!==rig&&r.root.visible):[];for(const h of hid)h.root.visible=false;
      const r=orig.apply(R,arguments);
      for(const h of hid)h.root.visible=true;
      if(rig.lod)rig.lod.autoUpdate=true;
      root.position.copy(op);root.rotation.copy(oe);      /* the angles, not the quaternion: past 90 degrees
         it comes back as another triplet, and the room reads rotation.y */
      root.visible=ov;root.updateMatrix();root.updateWorldMatrix(true,true);
      return r;
    };
    if(typeof restOdd!=='undefined')restOdd=true;      /* at rest the page draws one picture in two: never the one skipped */
    try{animate();}finally{R.render=orig;}
    const src=R.domElement,cw=Math.min(src.width,Math.round(src.height*ar)),c=document.createElement("canvas");
    c.height=900;c.width=Math.round(900*ar);
    const x=c.getContext("2d");x.drawImage(src,(src.width-cw)/2,0,cw,src.height,0,0,c.width,c.height);
    if(name!=="there")window.__dump.push({name:id+"-"+name+".jpg",b64:c.toDataURL("image/jpeg",.92).split(",")[1]});
    if(name==="face"||name==="there"){               /* the middle of the picture: brows to mouth */
      const d=x.getImageData(c.width*.38,c.height*.38,c.width*.24,c.height*.24).data,n=d.length/4;
      let r=0,g=0,b=0,hot=0,black=0;
      for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];
        if(Math.max(d[i],d[i+1],d[i+2])>235)hot++;if(Math.max(d[i],d[i+1],d[i+2])<12)black++;}
      out.push(id.padEnd(9)+(name==="there"?"in place ":"on the spot ").padEnd(12)+"mean "+[r,g,b].map(v=>Math.round(v/n)).join("/")+"  burnt "+(hot/n*100).toFixed(1)+" %  black "+(black/n*100).toFixed(1)+" %");
    }
  }
}
window.__cam=null;return out.join("\n");})()
