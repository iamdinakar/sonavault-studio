// Test-only diagnostic copy of the real browser release gate. All assertions retained;
// emit ordinal fixture checkpoints to local CI logs to localize a page/process closure.
// Run in an isolated browser test page,
// never in a user's project. Playwright is Apache-2.0 and a dev-only dependency.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{chromium,webkit}=require('playwright');
(async()=>{
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../packs/library.json'),'utf8'));
 const kind=process.argv[2]||'webkit';const target=process.argv[3]||path.join(__dirname,'../index.html');
 const mem=()=>{try{return {current:fs.readFileSync('/sys/fs/cgroup/memory.current','utf8').trim(),events:fs.readFileSync('/sys/fs/cgroup/memory.events','utf8').trim().replace(/\n/g,',')}}catch{return null}};
 const checkpoint=(phase,data={})=>console.log(JSON.stringify({probe:'release-crash',phase,engine:kind,fixture:path.basename(target),...data,cgroup:mem()}));
 checkpoint('start');assert.ok(['chromium','webkit'].includes(kind)); const browser=await (kind==='webkit'?webkit:chromium).launch(kind==='chromium'&&process.env.CHROMIUM?{headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}:{headless:true});
 browser.on('disconnected',()=>checkpoint('browser-disconnected'));
 try{
  const page=await browser.newPage({viewport:{width:1160,height:780}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('crash',()=>checkpoint('page-crash'));page.on('close',()=>checkpoint('page-close'));page.on('console',m=>{const s=m.text();if(s.startsWith('release-probe:'))checkpoint('fixture',{step:s.slice(14)})});await page.route(/^https?:\/\//,route=>route.abort());await page.goto(pathToFileURL(path.resolve(target)).href+'?demo=1');
  const weeks=[...new Set([manifest.releases[0].week,...manifest.releases.slice(-2).map(x=>x.week),new Date(Date.parse(manifest.releases.at(-1).week)+604800000).toISOString().slice(0,10)])];
  const result=await page.evaluate(async({weeks,manifest})=>{
   const mark=step=>console.log('release-probe:'+step);mark('evaluate-start');const fail=(cond,msg)=>{if(!cond)throw new Error(msg)}, stats=b=>{let peak=0,sum=0,n=0,hash=2166136261;for(let ch=0;ch<b.numberOfChannels;ch++)for(let x of b.getChannelData(ch)){if(!Number.isFinite(x))throw Error('Non-finite PCM');peak=Math.max(peak,Math.abs(x));sum+=x*x;n++;hash=Math.imul(hash^Math.round(x*32767),16777619)}return {peak,rms:Math.sqrt(sum/n),hash:hash>>>0}},check=(b,name)=>{const s=stats(b);fail(s.peak<1&&s.peak>.001&&s.rms>.00015,name+' silence or clipping '+JSON.stringify(s));return s};
   fail(validateLibraryManifest(manifest,manifest.releases.at(-1).week),'Invalid release manifest');let sounds=new Set(),nI=0,nE=0,nV=0;
   function itemProject(i){let p=structuredClone(P);p.seed=27439;p.bars=1;p.arr=[{section:'Pattern',variant:0,mask:defs.map((_,j)=>j===i)}];p.automation=flatAutomation(p);p.mix.forEach((m,j)=>{m.mute=j!==i;m.solo=false});p.pattern[0]=defs.map(()=>Array(16).fill(null));for(let s of [0,4,8,12])p.pattern[0][i][s]={degree:s/4,vel:.85,len:2,rolls:1,offset:0,voicing:0,edited:true};p.master.fx=normalizeMasterFX();return p}
   mark('dry-channel:start');const dry=check(await renderAudio(itemProject(6),6),'dry channel');mark('dry-channel:complete');mark('dry-master:start');const base=check(await renderAudio(itemProject(6)),'dry master');mark('dry-master:complete');
   for(let week of weeks){for(let x of makeLibraryBatch(week)){mark(week+':'+x.kind+':'+x.id+':start');
    if(x.kind==='instrument'){let i=x.patch.role==='pitched'?6:x.patch.role,p=itemProject(i);p.mix[i].patch=patchClean(x.patch,i);let c=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,88200,44100);patchSynthesis(c,c.destination,{i,t:.05,dur:.48,n:{vel:.83},notes:[60],s:0},p);const s=check(await c.startRendering(),x.name);fail(!sounds.has(s.hash),'Identical rendered sound '+x.name);sounds.add(s.hash);nI++}
    else if(x.kind==='channel'||x.kind==='master'){let p=itemProject(6);if(x.kind==='channel')Object.assign(p.mix[6],x.fx);else p.master.fx=normalizeMasterFX(x.fx);let b=await renderAudio(p,x.kind==='channel'?6:-1),s=check(b,x.name);fail(s.hash!==(x.kind==='channel'?dry.hash:base.hash),'No effect '+x.name);nE++}
    else {let cv=document.createElement('canvas');cv.width=320;cv.height=180;let g=cv.getContext('2d',{willReadFrequently:true}),v=normalizeDirector({...defaultViz,...x.viz}),sp=new Uint8Array(1024).fill(88),wave=new Uint8Array(2048).fill(128);renderScene(g,320,180,.7,sp,wave,.34,v.style,v.color,v.bg,v);let a=g.getImageData(0,0,320,180).data;sp.fill(170);renderScene(g,320,180,1.54,sp,wave,.66,v.style,v.color,v.bg,v);let b=g.getImageData(0,0,320,180).data,delta=0,nonuniform=0;for(let j=0;j<a.length;j+=4){if(Math.abs(a[j]-b[j])+Math.abs(a[j+1]-b[j+1])+Math.abs(a[j+2]-b[j+2])>12)delta++;if(Math.abs(a[j]-a[0])+Math.abs(a[j+1]-a[1])+Math.abs(a[j+2]-a[2])>12)nonuniform++}fail(delta>50&&nonuniform>100,'Blank or static visual '+x.name);nV++}
   mark(week+':'+x.kind+':'+x.id+':complete');}}
   // Real complete mix selected from library, including master automation.
   let p=structuredClone(P);p.bars=4;p.arr=p.arr.slice(0,4);p.automation.forEach(a=>Object.keys(a).forEach(k=>a[k]=a[k].slice(0,4)));const items=makeLibraryBatch(weeks.at(-1));for(let i of [4,6,9]){p.mix[i].patch=items[i-4].patch;p.mix[i].wave='auto'}p.master.fx=normalizeMasterFX(items.find(x=>x.kind==='master').fx);mark('full-mix:start');let mix=check(await renderAudio(p),'Full multi-channel mix');mark('full-mix:complete');let clone=migrate(JSON.parse(JSON.stringify(p)));fail(JSON.stringify(clone.mix[6].patch)===JSON.stringify(p.mix[6].patch),'Patch lost on import');return {instruments:nI,effects:nE,visuals:nV,mix}
  },{weeks,manifest});
  checkpoint('evaluate-complete',result);
  // Confirm the actual library UI can apply a patch without mutating unrelated tracks.
  await page.locator('#libraryDetails summary').click();
  const chosen=await page.evaluate(()=>libraryItems.find(x=>x.kind==='instrument'&&x.patch.role==='pitched').id);
  await page.locator('#libraryItem').selectOption(chosen);await page.locator('#libraryTarget').selectOption('6');
  await page.locator('#libraryApply').click();assert.equal(await page.evaluate(()=>P.mix[6].patch?.name),await page.evaluate(()=>libraryItems.find(x=>x.id===$('libraryItem').value).name));
  checkpoint('preview-start');await page.locator('#playPreview').click();await page.waitForFunction(()=>playing&&ctx?.state==='running',null,{timeout:180000});await page.locator('#stop').click();await page.waitForFunction(()=>!playing);assert.deepEqual(errors,[],'Browser runtime errors');console.log(JSON.stringify({kind,...result,transport:'playing and stop',errors:errors.length}));
 }finally{checkpoint('cleanup',{connected:browser.isConnected()});await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
