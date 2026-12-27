// Real browser-engine QA. No project data, audio files, or network access required.
// Usage: node tests/browser-playback.cjs chromium|webkit [index.html]
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const kind=process.argv[2]||'chromium';assert.ok(['chromium','webkit'].includes(kind));
 const opts=kind==='chromium'&&process.env.CHROMIUM?{headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}:{headless:true};
 const browser=await (kind==='webkit'?webkit:chromium).launch(opts);
 const page=await browser.newPage({viewport:{width:1440,height:960}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  // Simulate a browser without the optional recording node, which must not prevent listening.
  await page.addInitScript(()=>{let C=window.AudioContext||window.webkitAudioContext;window.__captureAttempts=0;if(C){window.__nativeCapture=C.prototype.createMediaStreamDestination;C.prototype.createMediaStreamDestination=function(){window.__captureAttempts++;throw Error('Capture unsupported in this fixture')}}});
  await page.route(/^https?:\/\//,route=>route.abort());
  await page.goto(pathToFileURL(path.resolve(process.argv[3]||'index.html')).href+'?demo=1');
  async function setup(bars,master){await page.evaluate(({bars,master})=>{P=init();Object.assign(P,{bars,bpm:120,seed:13234});generatePatterns();generateProgression();arrange();presetMix();if(typeof applyFullMix==='function')applyFullMix(P);if(master)P.master.fx=masterFXPreset('Analog Warmth');changed();show(3)},{bars,master})}
  async function verify(button,preview,bars=4){let started=Date.now();await page.locator(button).click();await page.waitForFunction(()=>playing&&ctx?.state==='running',null,{timeout:180000});let result=await page.evaluate(async()=>{let max=0,a=new Float32Array(2048);for(let i=0;i<20;i++){graph.analyser.getFloatTimeDomainData(a);for(let v of a)max=Math.max(max,Math.abs(v));await new Promise(r=>setTimeout(r,35))}let b=source.buffer,stats=measure(b),header=new Uint8Array(await wav(b).slice(0,12).arrayBuffer());return {bars:playProject.bars,projectBars:P.bars,peak:max,rms:stats.rms,bufferPeak:stats.peak,duration:b.duration,wav:String.fromCharCode(...header),recordingNode:!!graph.recDest,clock:$('clock').textContent}});assert.equal(result.bars,preview?4:bars);assert.equal(result.projectBars,bars);assert.ok(result.duration>=result.bars*2);assert.ok(result.peak>.00001&&result.rms>.00001&&result.bufferPeak>0);assert.ok(result.wav.startsWith('RIFF')&&result.wav.endsWith('WAVE'));assert.equal(result.recordingNode,false);assert.notEqual(result.clock,'01:01:01');await page.locator('#stop').click();await page.waitForFunction(()=>!playing&&source===null);assert.equal(await page.locator('#status').textContent(),'Playback stopped.');assert.equal(await page.locator('#transportStatus').textContent(),'Playback stopped.');assert.equal(await page.locator('#clock').textContent(),'01:01:01');console.log(JSON.stringify({kind,preview,seconds:(Date.now()-started)/1000,...result}));}
  await setup(4,false);await verify('#play',false);
  await setup(8,true);await verify('#playPreview',true,8);
  await page.locator('#audioHelp summary').click();
  await page.locator('#speakerTone').click();
  await page.locator('#nativePlay').click();
  await page.waitForFunction(()=>{let a=$('nativeAudio');return !a.paused&&a.currentTime>.15&&a.duration>1.9},null,{timeout:15000});
  await page.locator('#stop').click();
  await page.waitForFunction(()=>$('nativeAudio').paused&&!playing);assert.equal(await page.locator('#nativeStatus').textContent(),'Native playback stopped. Press Listen to replay.');
  await page.locator('#nativePreview').click();
  await page.waitForFunction(()=>!$('nativePlay').disabled&&$('nativeAudio').readyState>=1,null,{timeout:180000});
  assert.equal(await page.evaluate(()=>P.bars),8);
  const nativeDur=await page.evaluate(()=>$('nativeAudio').duration);assert.ok(nativeDur>8&&nativeDur<15);
  await page.locator('#nativePlay').click();
  await page.waitForFunction(()=>{let a=$('nativeAudio');return !a.paused&&a.currentTime>.15},null,{timeout:15000});
  await page.locator('#stop').click();
  await page.waitForFunction(()=>$('nativeAudio').paused&&!playing);assert.equal(await page.locator('#nativeStatus').textContent(),'Native playback stopped. Press Listen to replay.');
  console.log(JSON.stringify({kind,nativeSpeakerTest:true,nativePreview:true,nativeDur,projectBars:await page.evaluate(()=>P.bars)}));
  await setup(32,true);await verify('#play',false,32);
  assert.equal(await page.evaluate(()=>window.__captureAttempts),0,'Ordinary playback must never request capture');
  const capture=await page.evaluate(()=>{if(ensureRecordingDestination())throw Error('Unsupported capture should fail safely');const attempted=window.__captureAttempts;const C=window.AudioContext||window.webkitAudioContext;C.prototype.createMediaStreamDestination=window.__nativeCapture;const supported=typeof window.__nativeCapture==='function',created=ensureRecordingDestination();let tracks=graph.recDest?.stream.getTracks()||[];releaseRecordingDestination();return {attempted,supported,created,cleaned:graph.recDest===null,ended:tracks.every(t=>t.readyState==='ended')}});
  assert.equal(capture.attempted,1);assert.equal(capture.cleaned,true);assert.equal(capture.ended,true);if(capture.supported)assert.equal(capture.created,true);
  console.log(JSON.stringify({kind,longPlayback:true,captureLazy:true,capture}));assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
