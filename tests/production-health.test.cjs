const {test}=require('node:test'),assert=require('node:assert/strict'),{check,assets,publicationFreshness}=require('../scripts/production-health.cjs');
const fixtures=[
 '<title>SONAVAULT Studio</title>'+['play','stop','playPreview','nativeAudio','storageWarning','libraryDetails'].map(x=>'<div id="'+x+'"></div>').join(''),
 JSON.stringify({schema:1,license:'MIT',week:'2026-12-21',packs:Array.from({length:8},(_,i)=>({id:'2026-12-21-'+i}))}),
 JSON.stringify({schema:1,license:'MIT',engine:'original-procedural-v1',releases:[{week:'2026-12-21',digest:'e81216f5',instruments:10,effects:6,visuals:6}]})
];
function fake(edit=()=>null){const calls=[];return {calls,fetch:async(url,init)=>{
 const i=assets.findIndex(a=>a.url===url);assert.ok(i>=0);assert.equal(init.method,'GET');assert.equal(init.redirect,'error');assert.equal(init.cache,'no-store');assert.equal(init.signal.aborted,false);calls.push(i);
 const extra=edit(i);if(extra instanceof Error)throw extra;
 return new Response(extra?.body??fixtures[i],{status:extra?.status??200,headers:{'content-type':extra?.type??(i===0?'text/html; charset=UTF-8':'text/plain; charset=utf-8')}})
}}}
test('healthy HTTP assets yield digest and actual manifest receipts',async()=>{const f=fake(),r=await check(f.fetch);assert.deepEqual(f.calls,[0,1,2]);assert.equal(r[0].status,200);assert.match(r[0].sha256,/^[a-f0-9]{64}$/);assert.equal(r[1].week,'2026-12-21');assert.equal(r[2].releases,1)});
test('maintenance page with successful status is not studio health',async()=>{await assert.rejects(check(fake(i=>i===0?{body:'<title>Maintenance</title>'}:null).fetch),/studio title missing/)});
test('missing transport control fails independently',async()=>{await assert.rejects(check(fake(i=>i===0?{body:fixtures[0].replace('id="play"','id="gone"')}:null).fetch),/studio control missing: play/)});
test('failed upstream status, redirect or wrong content type is not healthy',async()=>{await assert.rejects(check(fake(i=>i===2?{status:503}:null).fetch),/library HTTP 503/);await assert.rejects(check(fake(i=>i===1?new Error('redirect'):null).fetch),/catalog network\/timeout\/redirect failure/);await assert.rejects(check(fake(i=>i===2?{type:'text/html'}:null).fetch),/library unexpected content type/)});
test('malformed JSON and contradictory release dates fail',async()=>{await assert.rejects(check(fake(i=>i===1?{body:'{'}:null).fetch),/catalog returned invalid JSON/);const library=JSON.parse(fixtures[2]);library.releases.push({...library.releases[0]});await assert.rejects(check(fake(i=>i===2?{body:JSON.stringify(library)}:null).fetch),/library release data invalid/)});
test('oversized body is rejected before validation',async()=>{await assert.rejects(check(fake(i=>i===1?{body:'x'.repeat(assets[1].max+1)}:null).fetch),/catalog body exceeds limit/)});
function releases(...weeks){
 const data=JSON.parse(fixtures[2]);
 data.releases=weeks.map(week=>({...data.releases[0],week}));
 return fake(i=>i===2?{body:JSON.stringify(data)}:null).fetch;
}
test('a missed weekly publish does not invalidate the next verified release',async()=>{
 const results=await check(releases('2026-12-21','2027-01-04'));
 assert.equal(results[2].week,'2027-01-04');
 assert.equal(results[2].releases,2);
 assert.equal(results[2].skippedWeeks,1);
});
test('bad ordering and non-Monday release dates still fail',async()=>{
 await assert.rejects(check(releases('2027-01-04','2026-12-21')),/library release data invalid/);
 await assert.rejects(check(releases('2026-12-21','2026-12-29')),/library release data invalid/);
});

test('publication freshness is separate from asset health at the UTC week boundary',async()=>{
 const healthy=await check(fake().fetch);
 assert.equal(healthy[2].skippedWeeks,0);
 assert.deepEqual(publicationFreshness(healthy,new Date('2026-12-27T23:59:59Z')),
  {expectedWeek:'2026-12-21',catalogWeeksBehind:0,libraryWeeksBehind:0});
 assert.deepEqual(publicationFreshness(healthy,new Date('2026-12-28T00:00:00Z')),
  {expectedWeek:'2026-12-28',catalogWeeksBehind:1,libraryWeeksBehind:1});
 const recovered=await check(releases('2026-12-21','2027-01-04'));
 assert.deepEqual(publicationFreshness(recovered,new Date('2027-01-04T08:23:00Z')),
  {expectedWeek:'2027-01-04',catalogWeeksBehind:2,libraryWeeksBehind:0});
});
