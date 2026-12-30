/* New Year's Eve (?reveillon): the evening stays out of everybody's way, and can still be put in. */
const test=require("node:test"),assert=require("node:assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,".."),html=fs.readFileSync(path.join(root,"index.html"),"utf8"),file=path.join(root,"reveillon.js");
test("the file is asked for only with ?reveillon in the address",{skip:!fs.existsSync(file)},()=>{
  assert.equal(html.split("reveillon.js\")").length-1,1,"one fetch, in the launcher");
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
