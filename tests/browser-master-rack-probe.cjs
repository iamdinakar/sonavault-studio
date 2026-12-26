// Diagnostic only: pair cold renders with and without the master rack graph.
// Not an audio quality or production acceptance gate. No files or audio outputs.
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const kind=process.argv[2];assert.ok(['chromium','webkit'].includes(kind));
const html=fs.readFileSync('index.html');
(async()=>{
 const srv=http.createServer((req,res)=>{res.setHeader('content-type','text/html; charset=utf-8');res.end(html)});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+srv.address().port;
 const browser=await (kind==='webkit'?webkit:chromium).launch({headless:true});
 try{
  async function bench(bypass){
   const page=await browser.newPage({viewport:{width:1280,height:800}}), errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   try{
    await page.route(/^https?:\/\//,r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await page.goto(origin+'/?demo=1');
    const result=await page.evaluate(async bypass=>{
     clearTimeout(prewarmTimer);if(modelPrepJob)modelPrepJob.finish(false);
     P=init();Object.assign(P,{bars:64,bpm:120,seed:13234,complexity:90,genre:'Jazz Fusion'});
     generatePatterns();generateProgression();arrange();presetMix();P.master.fx=masterFXPreset('Analog warmth');
     P.mix[5].voice='Celesta';P.mix[8].voice='Nylon guitar';P.mix[9].voice='Wurlitzer';
     const patches=makeLibraryBatch('2026-12-21');P.mix[6].patch=patches[0].patch;P.mix[7].patch=patches[3].patch;P.mix[6].wave=P.mix[7].wave='auto';
     // Keep the actual project and tail unchanged, including downstream EQ, compression and limiting.
     if(!normalizeMasterFX(P.master.fx).enabled)throw Error('Expected enabled fixture rack');
     const start=performance.now(),timeline={},realReport=reportStatus,originalTimeout=window.setTimeout.bind(window);
     window.setTimeout=(fn,ms,...args)=>originalTimeout(fn,ms===0?200:ms,...args);
     reportStatus=msg=>{if(msg.startsWith('Rendering audio'))timeline.preparation=performance.now()-start;realReport(msg)};
     const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext, native=Offline.prototype.startRendering, realRack=buildMasterRack;
     let rackCalls=0, nativeCalls=0;
     buildMasterRack=function(c,input,p,duration){rackCalls++;return bypass?input:realRack(c,input,p,duration)};
     Offline.prototype.startRendering=function(...args){nativeCalls++;timeline.nativeStart=performance.now()-start;timeline.frames=this.length;timeline.sampleRate=this.sampleRate;return native.apply(this,args).then(buffer=>{timeline.nativeEnd=performance.now()-start;return buffer})};
     busy=true;let b;
     try{b=await getMix()}finally{buildMasterRack=realRack;Offline.prototype.startRendering=native;busy=false;window.setTimeout=originalTimeout;reportStatus=realReport;clearTimeout(prewarmTimer)}
     const total=performance.now()-start,stats=measure(b);
     return {bypass,total,preparation:timeline.preparation,graphAndPreparationMs:timeline.nativeStart,nativeRenderMs:timeline.nativeEnd-timeline.nativeStart,postRenderMs:total-timeline.nativeEnd,rackCalls,nativeCalls,frames:timeline.frames,sampleRate:b.sampleRate,contextSampleRate:timeline.sampleRate,channels:b.numberOfChannels,length:b.length,peak:stats.peak,rms:stats.rms};
    },bypass);
    assert.deepEqual(errors,[],'Unexpected browser errors');
    assert.equal(result.rackCalls,1);assert.equal(result.nativeCalls,1);assert.equal(result.frames,result.length);assert.equal(result.contextSampleRate,44100);assert.equal(result.sampleRate,44100);assert.equal(result.channels,2);
    for(const key of ['total','preparation','graphAndPreparationMs','nativeRenderMs','postRenderMs'])assert.ok(Number.isFinite(result[key])&&result[key]>=0,key+' not measured');
    assert.ok(result.peak>.01&&result.peak<1&&result.rms>.001,'Probe returned silent or clipped output');
    console.log(JSON.stringify({kind,probe:'master-rack',...result}));return result;
   }finally{await page.close()}
  }
  const orders=[[false,true],[true,false]], pairs=[];
  for(const order of orders){
   const first=await bench(order[0]),second=await bench(order[1]);
   const full=first.bypass?second:first, bypass=first.bypass?first:second;
   assert.equal(full.length,bypass.length);assert.equal(full.frames,bypass.frames);assert.equal(full.sampleRate,bypass.sampleRate);assert.equal(full.channels,bypass.channels);
   const pair={order,nativeFullMs:full.nativeRenderMs,nativeBypassMs:bypass.nativeRenderMs,nativeDeltaMs:full.nativeRenderMs-bypass.nativeRenderMs,nativeDeltaFraction:1-bypass.nativeRenderMs/full.nativeRenderMs,frames:full.frames};
   pairs.push(pair);console.log(JSON.stringify({kind,probe:'paired-result',...pair}));
  }
  console.log(JSON.stringify({kind,probe:'complete',pairs,note:'Diagnostic intentionally changes sound in one arm; not a release pass.'}));
 }finally{await browser.close();await new Promise(r=>srv.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
