/* New Year's Eve (?reveillon): the evening stays out of everybody's way, and can still be put in. */
const test=require("node:test"),assert=require("node:assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,".."),html=fs.readFileSync(path.join(root,"index.html"),"utf8"),file=path.join(root,"reveillon.js");
test("the file is asked for only with ?reveillon in the address",{skip:!fs.existsSync(file)},()=>{
  assert.equal(html.split("fetch(\"reveillon.js?v=\"").length-1,1,"one fetch, in the launcher");
  assert.match(html,/if\(\/\[\?&\]reveillon\\b\/\.test\(location\.search\)\)eve\(\); else vcScene\(\);/);
});
test("there is one place in the scene to put it, and the two make a function",{skip:!fs.existsSync(file)},()=>{
  const a=html.indexOf("\nfunction vcScene(){"),b=html.indexOf("\nanimate();\n}\n",a);assert.ok(a>0&&b>a);
  const scene=html.slice(a,b+14),end='mark("built");';
  assert.equal(scene.split(end).length,2,"the launcher cuts there");
  const js=fs.readFileSync(file,"utf8");
  assert.doesNotThrow(()=>new Function("return ("+scene.replace(end,()=>end+"\n"+js+"\n").trim()+")"));
  assert.doesNotMatch(js.replace(/\/\*[\s\S]*?\*\//g,""),/new THREE\.(Point|Spot|Directional|Hemisphere|RectArea)Light/,"no light is added: every material would be compiled again");
});
test("Charles is asked for by the evening alone, and fits the heads of the site",{skip:!fs.existsSync(path.join(root,"charles.bin"))},()=>{
  assert.ok(!html.includes("charles.bin"),"not in the page everybody opens");
  assert.equal(fs.readFileSync(file,"utf8").split('fetchBin("charles.bin")').length,2);
  const head=n=>{const b=fs.readFileSync(path.join(root,n));return JSON.parse(b.subarray(8,8+b.readUInt32LE(4)).toString());},T=head("tetes.bin"),C=head("charles.bin");
  assert.equal(C.chunks["d.charles"].n,T.chunks.mov.n*3);assert.equal(C.chunks["lid.charles"].n,T.chunks.lidv.n*2);assert.equal(C.chunks["ao.charles"].n,T.n);
  assert.ok(!("charles" in T.who)&&!("charles" in head("coiffures.bin").styles),"and not in their files");
});
test("Léa is asked for by the evening alone, and fits the heads of the site",()=>{
  assert.ok(!html.includes("lea.bin"),"not in the page everybody opens");
  const head=n=>{const b=fs.readFileSync(path.join(root,n));return JSON.parse(b.subarray(8,8+b.readUInt32LE(4)).toString());},T=head("tetes.bin"),C=head("lea.bin");
  assert.equal(C.chunks["d.lea"].n,T.chunks.mov.n*3);assert.equal(C.chunks["lid.lea"].n,T.chunks.lidv.n*2);assert.equal(C.chunks["ao.lea"].n,T.n);
  assert.ok(C.styles.longlea&&!("lea" in T.who),"her hair is in it, and she is not in everybody's file");
});
test("Floriane, Remy and Nicolas are asked for by the evening alone, and fit the heads of the site",{skip:!fs.existsSync(path.join(root,"amis.bin"))},()=>{
  assert.ok(!html.includes("amis.bin"),"not in the page everybody opens");
  assert.equal(fs.readFileSync(file,"utf8").split('fetchBin("amis.bin")').length,2);
  const head=n=>{const b=fs.readFileSync(path.join(root,n));return JSON.parse(b.subarray(8,8+b.readUInt32LE(4)).toString());},T=head("tetes.bin"),C=head("amis.bin");
  for(const w of["floriane","remy","nicolas"]){assert.equal(C.chunks["d."+w].n,T.chunks.mov.n*3);assert.equal(C.chunks["lid."+w].n,T.chunks.lidv.n*2);assert.equal(C.chunks["ao."+w].n,T.n);assert.ok(!(w in T.who));}
  assert.ok(C.styles.longflo&&C.styles.nico,"their hair is in it");
});
test("every scene of the evening's order exists, and none follows itself",{skip:!fs.existsSync(file)},()=>{
  const js=fs.readFileSync(file,"utf8"),order=JSON.parse(/ORDER=(\[[^\]]+\])/.exec(js)[1]),at=js.indexOf("SCENES={"),body=js.slice(at,at+2500);
  assert.ok(at>0);for(const n of new Set(order))assert.match(body,new RegExp("\\b"+n+":\\{"),n);
  order.forEach((n,i)=>assert.notEqual(n,order[(i+1)%order.length],"twice in a row: "+n));
});
