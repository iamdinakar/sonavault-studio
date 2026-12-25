// Side-by-side actual Web Audio performance and audio-equivalence release gate.
// Baselines are immutable git revisions; fixtures and all measurement stay local.
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const kind=process.argv[2],old=process.argv[3],previous=process.argv[4],current='index.html';
assert.ok(['chromium','webkit'].includes(kind)&&old&&previous,'Usage: node tests/browser-performance.cjs chromium|webkit dots.html v35.html');
const pages={dots:fs.readFileSync(old),previous:fs.readFileSync(previous),candidate:fs.readFileSync(current)};
(async()=>{
 const srv=http.createServer((req,res)=>{const key=new URL(req.url,'http://localhost').pathname.slice(1);res.setHeader('content-type','text/html; charset=utf-8');res.end(pages[key]||'404')});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+srv.address().port;
 const browser=await (kind==='webkit'?webkit:chromium).launch({headless:true});
 try{
  async function bench(version,fixture){
   const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
   try{
    await page.route(/^https?:\/\//,r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await page.goto(origin+'/'+version+'?demo=1');
    const result=await page.evaluate(async({fixture,version})=>{
     // Stop idle warming: measure true cold startup. The worker is still available on demand.
     if(version==='candidate'){clearTimeout(prewarmTimer);if(modelPrepJob)modelPrepJob.finish(false)}
     P=init();Object.assign(P,{bars:fixture.bars,bpm:120,seed:13234,complexity:fixture.dense?90:70,genre:fixture.dense?'Jazz Fusion':'Hip Hop'});
     generatePatterns();generateProgression();arrange();presetMix();P.master.fx=masterFXPreset('Analog warmth');
     if(fixture.dense){P.mix[5].voice='Celesta';P.mix[8].voice='Nylon guitar';P.mix[9].voice='Wurlitzer';let patches=makeLibraryBatch('2026-12-21');P.mix[6].patch=patches[0].patch;P.mix[7].patch=patches[3].patch;P.mix[6].wave=P.mix[7].wave='auto'}
     const originalTimeout=window.setTimeout.bind(window),realReport=reportStatus,timeline={};
     if(fixture.throttle)window.setTimeout=(fn,ms,...args)=>originalTimeout(fn,ms===0?200:ms,...args);
     let start=performance.now();reportStatus=msg=>{if(msg.startsWith('Preparing instruments')&&timeline.first===undefined)timeline.first=performance.now()-start;if(msg.startsWith('Rendering audio'))timeline.preparation=performance.now()-start;realReport(msg)};
     // Test-only measurement of the native renderer; restore before warm/cache checks.
     // No DSP, timing, sample-rate, patch, or production-source changes.
     const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
     const nativeStart=Offline.prototype.startRendering;
     Offline.prototype.startRendering=function(...args){
      timeline.nativeStart=performance.now()-start;
      return nativeStart.apply(this,args).then(buffer=>{timeline.nativeEnd=performance.now()-start;return buffer});
     };
     busy=true;let b;try{b=await getMix()}finally{Offline.prototype.startRendering=nativeStart;busy=false;window.setTimeout=originalTimeout;reportStatus=realReport}
     const total=performance.now()-start,stats=measure(b),pcm=[];for(let ch=0;ch<b.numberOfChannels;ch++){let a=b.getChannelData(ch);for(let j=0;j<4096;j++)pcm.push(a[Math.floor((j+.5)*a.length/4096)])}
     let warmStart=performance.now(),warm=await getMix(),cachedMs=performance.now()-warmStart;
     let cacheRetained=false,editInvalidated=false,previewReuse=false,worker=null;
     if(version==='candidate'){
      P.name='Renamed fixture';P.viz.color='#aabbcc';changed();cacheRetained=(await getMix())===b;
      let p=structuredClone(P);p.bars=4;p.arr=p.arr.slice(0,4);p.automation.forEach(x=>Object.keys(x).forEach(k=>x[k]=x[k].slice(0,4)));let preview=await getPreview(p);previewReuse=(await getPreview(p))===preview;
      P.master.gain*=.9;changed();editInvalidated=renderCache===null;
      clearTimeout(prewarmTimer);worker={available:typeof Worker!=='undefined',failed:modelWorkerFailed,cacheBytes:instrumentCacheBytes};
     }
     return {total,preparation:timeline.preparation??total,graphAndPreparationMs:timeline.nativeStart,nativeRenderMs:timeline.nativeEnd-timeline.nativeStart,postRenderMs:total-timeline.nativeEnd,peak:stats.peak,rms:stats.rms,sampleRate:b.sampleRate,channels:b.numberOfChannels,length:b.length,pcm,cachedMs,cacheHit:warm===b,cacheRetained,editInvalidated,previewReuse,worker};
    },{fixture,version});
    assert.deepEqual(errors,[],'Unexpected browser errors');
    for(const phase of ['graphAndPreparationMs','nativeRenderMs','postRenderMs'])assert.ok(Number.isFinite(result[phase])&&result[phase]>=0,phase+' not measured');
    assert.ok(Math.abs(result.graphAndPreparationMs+result.nativeRenderMs+result.postRenderMs-result.total)<1,'Render phase times inconsistent');
    assert.ok(result.peak>.01&&result.peak<1&&result.rms>.001,'Silent or clipped output');assert.equal(result.sampleRate,44100);assert.equal(result.channels,2);assert.ok(result.cacheHit&&result.cachedMs<1000);
    const {pcm,...summary}=result;console.log(JSON.stringify({kind,version,fixture,...summary}));return result
   }finally{await page.close()}
  }
  function compare(a,b,label){
   assert.equal(a.length,b.length,label+' duration');assert.equal(a.pcm.length,b.pcm.length);let max=0,sq=0,energy=0;for(let i=0;i<a.pcm.length;i++){let d=a.pcm[i]-b.pcm[i];max=Math.max(max,Math.abs(d));sq+=d*d;energy+=a.pcm[i]*a.pcm[i]}
   const relative=Math.sqrt(sq/Math.max(1e-12,energy));assert.ok(relative<.005&&max<.02,label+' PCM difference '+JSON.stringify({relative,max}));assert.ok(Math.abs(a.rms-b.rms)<.001&&Math.abs(a.peak-b.peak)<.005,label+' peak/RMS match');console.log(JSON.stringify({kind,label,relativePCMError:relative,maxSampleDelta:max,oldMs:a.total,newMs:b.total,speedup:a.total/b.total}))
  }
  const regular={bars:32,dense:false,throttle:false},stress={bars:64,dense:true,throttle:true};
  const dots=await bench('dots',regular),before=await bench('previous',regular),after=await bench('candidate',regular);
  compare(dots,after,'Dots vs optimized unpatched');compare(before,after,'3.5 vs optimized regular');
  assert.ok(after.total<=Math.max(dots.total,before.total)*1.15+1500,'Regular render performance regressed');assert.ok(after.total<45000,'32-bar startup exceeded 45 seconds');
  const slow=await bench('previous',stress),fast=await bench('candidate',stress);compare(slow,fast,'64-bar dense throttled with library patches');
  assert.ok(fast.total<slow.total*.85+1000,'Dense throttled render failed to improve by 15%');assert.ok(fast.total<90000,'Dense 64-bar render exceeded 90 seconds');assert.ok(after.cacheRetained&&after.editInvalidated&&after.previewReuse&&fast.cacheRetained&&fast.editInvalidated&&fast.previewReuse,'Cache consistency failed');
  console.log(JSON.stringify({kind,gate:'PASS',standardSpeedup:before.total/after.total,stressSpeedup:slow.total/fast.total}));
 }finally{await browser.close();await new Promise(r=>srv.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
