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
 let arrangements=0,eventCount=0;
 for(let genre of Object.keys(genres))for(let scale of ['minor','major','pentatonic'])for(let bars of [4,8,16,24,32,48,64])for(let form of forms.map(x=>x[0])){
   P=init();Object.assign(P,{genre,scale,bars,form,seed:12345,complexity:85,bpm:genres[genre].bpm,palette:['genre','organic','hybrid','electronic'][arrangements%4]});generatePatterns();generateProgression();arrange();presetMix();
   assert(validate(P),'Invalid project');assert.equal(P.arr.length,bars);assert(P.arr.every(x=>x.mask.length===12));
   assert(P.arr.every((_,i)=>barRoot(P,i)>=0&&barRoot(P,i)<scales[scale].length));
   let climax=P.arr.filter(a=>/Finale|Drop II|Climax/.test(a.section)).length;
   if(bars>=16)assert(climax>=2,'Finale too short: '+[genre,scale,bars,form,climax]);
   const ev=events(P);
   assert(ev.length>0&&ev.every(e=>Number.isFinite(e.t)&&e.t>=0&&Number.isFinite(e.dur)&&e.dur>0&&e.notes.every(n=>Number.isFinite(n)&&n>=0&&n<=119)));
   if(arrangements%13===0)for(let mode of ['beat','bar','melody','smart']){let v={...P.viz,director:mode};let d=directorTimeline(P,v);assert(d.cues.length&&d.cues.every((e,i)=>Number.isFinite(e.t)&&(!i||e.t>d.cues[i-1].t)))}
   if(arrangements%100===0)assert.equal(JSON.stringify(events(P)),JSON.stringify(ev));
   eventCount+=ev.length;arrangements++;
 }
 const v={...defaultViz,detail:50};for(let style of vizStyles)renderScene(document.getElementById('visualizer').getContext('2d'),1280,720,1.2,new Uint8Array(1024).fill(100),new Uint8Array(1024).fill(140),.55,style,v.color,v.bg,v);
 console.log({arrangements,eventCount,genres:Object.keys(genres).length,visuals:vizStyles.length});
`,ctx,{timeout:180000});
function param(){return {value:0,setValueAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t))},linearRampToValueAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t))},exponentialRampToValueAtTime(v,t){assert(v>0&&Number.isFinite(t))},setTargetAtTime:noop}}
function node(){return {connect:noop,start:noop,stop:noop,setPeriodicWave:noop,gain:param(),frequency:param(),Q:param(),detune:param(),delayTime:param(),pan:param()}}
function mockContext(){return {sampleRate:44100,createBuffer(ch,len,sr){let ar=Array.from({length:ch},()=>new Float32Array(len));return {length:len,duration:len/sr,getChannelData:i=>ar[i]}},createOscillator:node,createGain:node,createBiquadFilter:node,createBufferSource:node,createPeriodicWave:(r,i)=>{assert(r.length===i.length);return {r,i}}}}
ctx.c=mockContext();ctx.c2=mockContext();
vm.runInContext(`
 P=init();generatePatterns();generateProgression();arrange();presetMix();let nbuf=makeNoise(c,1),instrumentTests=0;
 for(let voice of Object.keys(advancedVoices)){P.mix[6]={...P.mix[6],voice};for(let note of [48,60,72,84]){let e={i:6,t:0,b:0,s:0,n:{vel:.84,rolls:1},dur:.25,notes:[note]};synth(c,c.createGain(),nbuf,e,P);let pr=advancedVoices[voice];if(pr.kind==='strike'||pr.kind==='pluck'){let b=modelBuffer(c,voice,note,.84,P.seed),a=b.getChannelData(0);assert(a.every(x=>Number.isFinite(x))&&a.some(x=>Math.abs(x)>.1));assert.equal(b,modelBuffer(c2,voice,note,.84,P.seed));}instrumentTests++}
 }
 assert(instrumentCacheBytes<=MAX_INSTRUMENT_CACHE);
 console.log({instrumentTests,cacheMiB:Math.round(instrumentCacheBytes/1024/1024)});
`,ctx,{timeout:120000});
// A demo browser session must never read or write the saved studio project.
let demoAccesses=0;
const demo=vm.createContext({...ctx,location:{search:'?demo=1',pathname:'/'},URLSearchParams,localStorage:{getItem(){demoAccesses++;return null},setItem(){demoAccesses++}}});
vm.runInContext(src,demo,{timeout:10000});
vm.runInContext("P.genre='Rock';generatePatterns();generateProgression();arrange();presetMix();save();save(false);",demo,{timeout:10000});
assert.equal(demoAccesses,0);
console.log({validCanvasCalls:calls,demoStorageAccesses:demoAccesses});
// Transport status must agree with stopped audio, without hiding cancellation or idle errors.
vm.runInContext(`
 const player=$('nativeAudio');player.paused=true;player.pause=function(){this.paused=true};player.currentTime=0;
 let stopped=0;playing=true;source={stop(){stopped++}};reportStatus('Playing four-bar preview.');stop();
 assert.equal(stopped,1);assert.equal(playing,false);assert.equal(source,null);
 assert.equal($('status').textContent,'Playback stopped.');
 assert.equal($('transportStatus').textContent,'Playback stopped.');
 assert.equal($('clock').textContent,'01:01:01');
 reportStatus('Render failed: fixture');stop();assert.equal($('status').textContent,'Render failed: fixture');
 activePreparation={cancelled:false};stop();assert.equal(activePreparation.cancelled,true);assert.equal($('status').textContent,'Cancelling preparation…');activePreparation=null;
 player.paused=false;player.currentTime=3;\$('nativeStatus').textContent='Native audio is playing.';stop();
 assert.equal(player.paused,true);assert.equal(player.currentTime,0);assert.equal($('nativeStatus').textContent,'Native playback stopped. Press Listen to replay.');
 ctx={state:'running',currentTime:0,createBufferSource:()=>({connect(){},start(){},stop(){}})};
 graph={gain:{}};begin({duration:2},false,P);reportStatus('Playing four-bar preview.');source.onended();
 assert.equal(playing,false);assert.equal(source,null);assert.equal($('status').textContent,'Playback finished.');assert.equal($('transportStatus').textContent,'Playback finished.');
 let recordedStops=0;recorder={state:'recording',stop(){recordedStops++;this.state='inactive'}};playing=true;source={stop(){}};reportStatus('Recording video…');stop();assert.equal(recordedStops,1);assert.equal($('status').textContent,'Recording video…');recorder=null;
`,ctx,{timeout:10000});
console.log('Transport stop, finish, native status and cancellation fixtures passed.');
