/* THE GREY CHART (environment audit, point 14). Run it through the bench:

     EVAL="$(cat tools/vues/albedo.js)" CAMS='{"charte":[[0.9,1.5,0.6],[0,1.15,-0.35],40]}' \
       node tools/vues/vues.mjs OUT day

   Prints the mean albedo (linear, map x colour) of every material of the
   room that is not a metal, a glass or a lamp, and flags what no real
   surface does: under .03 (soot) or over .85 (fresh snow). And stands six
   greys of known albedo on Simon's table, .03 .09 .18 .36 .59 .85, to read a
   render against. */
(function(){
  const lin=function(v){v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);};
  const mean=function(t){
    const im=t&&t.image;if(!im||!im.width)return null;
    const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");
    try{x.drawImage(im,0,0,64,64);const d=x.getImageData(0,0,64,64).data,s=[0,0,0];
      for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++)s[k]+=t.encoding===THREE.sRGBEncoding?lin(d[i+k]):d[i+k]/255;
      return s.map(function(v){return v/4096;});}catch(e){return null;}
  };
  const bad=[],ok=[];
  Object.keys(CAFE.mats).forEach(function(k){
    const m=CAFE.mats[k];if(!m.isMeshStandardMaterial||m.metalness>.4||m.transparent||m.emissiveIntensity>1&&m.emissive.getHex())return;
    const t=mean(m.map)||[1,1,1],y=.2126*t[0]*m.color.r+.7152*t[1]*m.color.g+.0722*t[2]*m.color.b;
    (y<.03||y>.85?bad:ok).push(k+" "+y.toFixed(3));
  });
  [.03,.09,.18,.36,.59,.85].forEach(function(a,i){
    const b=new THREE.Mesh(new THREE.BoxGeometry(.11,.16,.02),new THREE.MeshStandardMaterial({color:new THREE.Color(a,a,a),roughness:1,envMapIntensity:.6}));
    b.position.set(-.3+i*.12,.9,-.1);b.rotation.set(-.25,.5,0);scene.add(b);
  });
  return "albedo out of .03-.85: "+(bad.join(", ")||"none")+"\nin range: "+ok.join(", ");
})()
