// Test master graph routing, preset safety, project compatibility, content generation and actual scene geometry.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createEngine}=require('../scripts/content-engine.cjs');
const e=createEngine();e.ctx.fileCatalog=JSON.parse(fs.readFileSync(path.join(__dirname,'../packs/catalog.json'),'utf8'));
e.run(`(()=>{
assert(validateCatalog(fileCatalog,fileCatalog.week),'Published catalog is malformed');
assert.equal(JSON.stringify(makeCatalog(fileCatalog.week)),JSON.stringify(fileCatalog),'Catalog is not reproducibly generated');
let invalid=structuredClone(fileCatalog);invalid.packs[0].visual.recipe.depth=999;assert(!validateCatalog(invalid,invalid.week));invalid=structuredClone(fileCatalog);invalid.packs[0].name='<script>';assert(!validateCatalog(invalid,invalid.week));assert(!validateCatalog(fileCatalog,'1970-01-05'));
let original=JSON.stringify(P),tested=0,notes=0,ids=new Set(),shapes=new Set();
const canvas=document.getElementById('visualizer').getContext('2d'),sp=new Uint8Array(1024).fill(90),wave=new Uint8Array(2048).fill(128);
const sampleWeeks=[...new Set([fileCatalog.week,...Array.from({length:16},(_,i)=>weekStart(new Date(Date.UTC(2026,0,5+i*7))))])];for(let week of sampleWeeks){
 const date=new Date(week),c=makeCatalog(date);assert(validateCatalog(c,c.week));assert.equal(JSON.stringify(c),JSON.stringify(makeCatalog(date)));assert.equal(JSON.stringify(P),original,'Content refresh must not change projects');
 for(let pack of c.packs){
  assert(!ids.has(pack.id));ids.add(pack.id);let old=P;
  P=init();for(let k of ['name','genre','seed','bpm','swing','key','scale','bars','complexity','form','palette','production'])P[k]=pack[k];generatePatterns();generateProgression();arrange();presetMix();assert(validate(P));
  const ev=events(P);assert(ev.length>0&&ev.every(x=>Number.isFinite(x.t)&&Number.isFinite(x.dur)&&x.dur>0&&x.notes.every(n=>n>=0&&n<=119)));notes+=ev.length;
  let v=normalizeDirector({...P.viz,...pack.visual}),d=directorTimeline(P,v);assert(d.cues.length>=2&&d.cues.every((x,i)=>i===0||x.t>d.cues[i-1].t));renderScene(canvas,1280,720,1.27,sp,wave,.55,v.style,v.color,v.bg,v);shapes.add(v.recipe.shape);P=old;tested++;
 }
}
assert.equal(shapes.size,6);assert.equal(JSON.stringify(P),original);
let migrated=migrate({...P,master:{...P.master,fx:undefined}});assert.equal(migrated.master.fx.enabled,false);
let malformed=normalizeMasterFX({enabled:true,cutoff:1e99,highpass:-1,drive:NaN,delay:-10,feedback:8,automation:'eval'});assert.equal(malformed.cutoff,22000);assert.equal(malformed.highpass,20);assert.equal(malformed.drive,0);assert.equal(malformed.feedback,.55);assert.equal(malformed.automation,'none');
let nodes=[],param=()=>({value:0,setValueAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t))},linearRampToValueAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t))}}),node=type=>{let x={type,connections:[],gain:param(),frequency:param(),Q:param(),delayTime:param(),pan:param(),connect(x){this.connections.push(x);return x},start(t){assert(Number.isFinite(t))},stop(t){assert(Number.isFinite(t))}};nodes.push(x);return x},c={sampleRate:44100,createGain:()=>node('gain'),createBiquadFilter:()=>node('filter'),createWaveShaper:()=>node('drive'),createDelay:()=>node('delay'),createConvolver:()=>node('reverb'),createOscillator:()=>node('osc'),createStereoPanner:()=>node('pan'),createBuffer(ch,len,sr){let a=Array.from({length:ch},()=>new Float32Array(len));return {length:len,duration:len/sr,getChannelData:i=>a[i]}}};
let source=node('source');P.master.fx=normalizeMasterFX();assert.equal(buildMasterRack(c,source,P,64),source);assert.equal(source.connections.length,0);
let graphTests=0;for(let name of Object.keys(masterFXPresets)){P.master.fx=masterFXPreset(name);let p=masterRackPlan(P);assert(p.points.every((x,i)=>Number.isFinite(x.time)&&x.cutoff>=180&&x.cutoff<=22000&&x.reverb>=0&&x.reverb<=.45&&x.delay>=0&&x.delay<=.4&&(!i||x.time>p.points[i-1].time)));let root=node('source');let out=buildMasterRack(c,root,P,64);if(name==='Clean')assert.equal(out,root);else{assert.notEqual(root,out);let seen=new Set(),queue=[root];while(queue.length){let x=queue.shift();if(seen.has(x))continue;seen.add(x);queue.push(...(x.connections||[]))}assert(seen.has(out),'Master rack must have a complete dry signal path')}graphTests++}
console.log(JSON.stringify({catalogues:sampleWeeks.length,packs:tested,events:notes,atlasGeometries:shapes.size,masterPresets:graphTests,compatibility:'pass'}));
})()`);
console.log('Finite Canvas calls:',e.canvasCalls());
