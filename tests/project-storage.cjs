// Synthetic, local-only saved project preservation checks for real browser engines.
const assert=require('node:assert/strict'), fs=require('node:fs'),http=require('node:http');
const {chromium,webkit}=require('playwright');
(async()=>{
 const kind=process.argv[2]||'chromium';assert.ok(['chromium','webkit'].includes(kind));
 const index=fs.readFileSync('index.html');
 const server=http.createServer((req,res)=>{res.setHeader('content-type','text/html; charset=utf-8');res.end(req.url.startsWith('/seed')?'<html><body>Fixture</body></html>':index)});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;const browser=await (kind==='webkit'?webkit:chromium).launch({headless:true});
 try{
  const seed=await browser.newPage();await seed.route(/^https?:\/\//,r=>r.request().url().startsWith(origin)?r.continue():r.abort());await seed.goto(origin+'/?demo=1');
  const fixtures=await seed.evaluate(()=>{let v=structuredClone(P);v.name='Synthetic saved project';v.extraNote='Preserve original whitespace';let v2=structuredClone(v);v2.version=2;v2.pattern=v2.pattern.slice(0,4).map(a=>a.slice(0,8));v2.mix=v2.mix.slice(0,8);v2.arr=v2.arr.map(a=>({...a,mask:a.mask.slice(0,8),variant:a.variant%4}));v2.progression=v2.progression.slice(0,4);if(!validate(v)||!validate(v2))throw Error('Fixture invalid');return [JSON.stringify(v,null,2)+'\n',JSON.stringify(v2,null,2)+'\n']});await seed.close();
  async function open(raw,path='/'){let p=await browser.newPage({acceptDownloads:true});await p.route(/^https?:\/\//,r=>r.request().url().startsWith(origin)?r.continue():r.abort());await p.goto(origin+'/seed');if(raw!==null)await p.evaluate(v=>localStorage.setItem('sonavault-v1',v),raw);await p.goto(origin+path);return p}
  const stored=p=>p.evaluate(()=>localStorage.getItem('sonavault-v1'));
  for(const raw of fixtures){const p=await open(raw);assert.equal(await p.locator('#projectName').inputValue(),'Synthetic saved project');assert.equal(await stored(p),raw);await p.locator('#save').click();let saved=JSON.parse(await stored(p));assert.equal(saved.version,3);assert.equal(saved.name,'Synthetic saved project');await p.close()}
  let p=await open(fixtures[0],'/?audio=1');assert.equal(await stored(p),fixtures[0]);await p.locator('#speakerTone').click();await p.locator('#nativePlay').click();await p.waitForFunction(()=>$('nativeAudio').currentTime>.15);await p.locator('#stop').click();assert.equal(await stored(p),fixtures[0]);await p.close();
  const bad='not-json\n  preserve this exact value';p=await open(bad,'/?audio=1');assert.equal(await stored(p),bad);assert.ok(await p.locator('#storageWarning').isVisible());assert.equal(await p.locator('#replaceSaved').isEnabled(),false);await p.locator('#speakerTone').click();await p.locator('#save').click();await p.locator('#projectName').fill('Temporary workspace');assert.equal(await stored(p),bad);
  let downloaded=p.waitForEvent('download');await p.locator('#recoverSaved').click();const artifact=await downloaded;assert.equal(fs.readFileSync(await artifact.path(),'utf8'),bad);assert.equal(await stored(p),bad);assert.ok(await p.locator('#replaceSaved').isEnabled());p.once('dialog',d=>d.dismiss());await p.locator('#replaceSaved').click();assert.equal(await stored(p),bad);p.once('dialog',d=>d.accept());await p.locator('#replaceSaved').click();assert.equal(JSON.parse(await stored(p)).name,'Temporary workspace');assert.equal(await p.locator('#storageWarning').isVisible(),false);await p.close();
  const invalid=JSON.stringify({version:99,name:'future-project'});p=await open(invalid);assert.equal(await stored(p),invalid);assert.ok(await p.locator('#storageWarning').isVisible());await p.close();
  p=await open(bad,'/?demo=1&audio=1');assert.equal(await stored(p),bad);await p.locator('#speakerTone').click();await p.locator('#projectName').fill('Demo edit');await p.locator('#save').click();assert.equal(await stored(p),bad);assert.equal(await p.locator('#storageWarning').isVisible(),false);await p.close();
  p=await open(null);assert.equal(await stored(p),null);await p.locator('#save').click();assert.ok(JSON.parse(await stored(p)).name);await p.close();
  p=await open(fixtures[0]);await p.evaluate(v=>localStorage.setItem('sonavault-v1',v),fixtures[1]);await p.locator('#projectName').fill('Conflicting edit');assert.equal(await stored(p),fixtures[1]);assert.ok(await p.locator('#storageWarning').isVisible());await p.close();
  console.log(JSON.stringify({kind,validV3:true,legacyV2:true,diagnosticNoWrite:true,malformedPreserved:true,unsupportedPreserved:true,recoveryOriginalExact:true,deliberateSave:true,demoNoWrite:true,conflictProtected:true}));
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
