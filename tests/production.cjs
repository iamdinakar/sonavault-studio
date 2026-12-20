// Run with Node.js: node tests/smoke.cjs
// No runtime dependencies. This exercises procedural events, schedules, instrument data and canvas geometry.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const src=html.split('<script>')[1].split('</script>')[0];
let calls=0;
const noop=()=>{},grad={addColorStop:noop},canvas=new Proxy({createRadialGradient:()=>grad,createLinearGradient:()=>grad,measureText:()=>({width:35})},{get(o,k){if(k in o)return o[k];return (...args)=>{for(let x of args)if(typeof x==='number')assert(Number.isFinite(x),'Non-finite canvas '+k);calls++}}});
const elements=new Map();
function el(k){if(!elements.has(k))elements.set(k,{value:'',style:{},classList:{add:noop,remove:noop,toggle:noop},querySelectorAll:()=>[],getContext:()=>canvas,width:1280,height:720,getAttribute:()=>''});return elements.get(k)}
const ctx=vm.createContext({console,assert,document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop},localStorage:{getItem:()=>null,setItem:noop},requestAnimationFrame:()=>0,cancelAnimationFrame:noop,performance:{now:()=>0},setTimeout:()=>0,clearTimeout:noop,structuredClone,TextEncoder,Blob,Math,Float32Array,Uint8Array,ArrayBuffer,DataView,Map,WeakMap,Set});
vm.runInContext(src,ctx,{timeout:10000});

vm.runInContext(`
let tested=0,total=0;
for(let genre of Object.keys(genres))for(let mode of ['studio','live','tight','classic'])for(let bars of [8,16,32]){
 P=init();Object.assign(P,{genre,bars,production:mode,seed:62319,bpm:genres[genre].bpm,swing:genres[genre].swing,complexity:85});
 generatePatterns();generateProgression();arrange();presetMix();
 assert(validate(P));let ev=events(P);assert(ev.length>0);assert(ev.every(e=>Number.isFinite(e.t)&&e.t>=0&&Number.isFinite(e.dur)&&e.dur>0&&e.notes.every(n=>Number.isInteger(n)&&n>=0&&n<=119)));
 if(tested%19===0){assert.equal(JSON.stringify(ev.filter(e=>e.i===10)),JSON.stringify(events(P,10)));assert.equal(JSON.stringify(ev),JSON.stringify(events(P)))}
 total+=ev.length;tested++;
}
const v={...defaultViz,detail:45};for(let style of vizStyles)renderScene(document.getElementById('visualizer').getContext('2d'),1280,720,1.2,new Uint8Array(1024).fill(100),new Uint8Array(1024).fill(140),.55,style,v.color,v.bg,v);
let old=init();delete old.production;delete old.master.mode;generatePatterns();assert.equal(migrate({...P,production:undefined,master:{...P.master,mode:undefined}}).production,'classic');
console.log({tested,total,visuals:vizStyles.length,voices:voices.length,genres:Object.keys(genres).length});
`,ctx,{timeout:120000});
if(process.argv[2]){
 let raw=fs.readFileSync(process.argv[2]);ctx.raw=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);
 vm.runInContext(`let bk=parseSF2(raw,'QA bank');assert(bk.presets.has('0:0'));assert(bk.presets.has('128:0'));assert(bk.presets.size>=100);console.log({samplePresets:bk.presets.size,pianoZones:bk.presets.get('0:0').zones.length,drumZones:bk.presets.get('128:0').zones.length});assert.throws(()=>parseSF2(new ArrayBuffer(32)));`,ctx,{timeout:10000});
}
vm.runInContext(`
const sr=44100,len=sr*3,channels=Array.from({length:2},()=>Float32Array.from({length:len},(_,i)=>.2*Math.sin(i*2*Math.PI*1000/sr)));let buffer={sampleRate:sr,numberOfChannels:2,length:len,getChannelData:i=>channels[i]};let before=kWeight(buffer);studioMaster(buffer,-14);let after=kWeight(buffer),m=measure(buffer);assert(Math.abs(after+14)<.25);assert(m.peak<=.87);console.log({syntheticLUFSBefore:before,syntheticLUFSAfter:after,peak:m.peak})
`,ctx,{timeout:10000});
