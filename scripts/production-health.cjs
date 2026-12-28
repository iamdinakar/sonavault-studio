// Bounded, read-only HTTP smoke for the public studio and the two manifest URLs it uses.
// No credentials, browser project data, external code execution, or audio rendering.
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const STUDIO='https://sonavault-studio.netly.workers.dev/';
const RAW='https://raw.githubusercontent.com/iamdinakar/sonavault-studio/main/packs/';
const assets=[
 {name:'studio',url:STUDIO,type:/^text\/html(?:;|$)/i,max:4*1024*1024},
 {name:'catalog',url:RAW+'catalog.json',type:/^(?:text\/plain|application\/json)(?:;|$)/i,max:512*1024},
 {name:'library',url:RAW+'library.json',type:/^(?:text\/plain|application\/json)(?:;|$)/i,max:512*1024}
];
const DAY_MS=86400000,WEEK_MS=7*DAY_MS;
const week=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x&&new Date(x).getUTCDay()===1;
function validate(name,body){
 if(name==='studio'){
  assert.match(body,/<title>[^<]*SONAVAULT[^<]*<\/title>/i,'studio title missing');
  for(const id of ['play','stop','playPreview','nativeAudio','storageWarning','libraryDetails'])
   assert.ok(body.includes('id="'+id+'"'),'studio control missing: '+id);
  return {};
 }
 let data;try{data=JSON.parse(body)}catch{throw Error(name+' returned invalid JSON')}
 assert.ok(data?.schema===1&&data.license==='MIT',name+' schema/license invalid');
 if(name==='catalog'){
  assert.ok(week(data.week)&&Array.isArray(data.packs)&&data.packs.length===8&&data.packs.every(x=>typeof x?.id==='string'&&x.id.startsWith(data.week+'-')), 'catalog week/packs invalid');
  return {week:data.week,items:data.packs.length};
 }
 assert.ok(data.engine==='original-procedural-v1'&&Array.isArray(data.releases)&&data.releases.length>0&&data.releases.length<=260,'library release schema invalid');
 assert.ok(data.releases.every((r,i)=>r&&week(r.week)&&/^[a-f0-9]{8}$/.test(r.digest)&&r.instruments===10&&r.effects===6&&r.visuals===6&&(!i||r.week>data.releases[i-1].week)),'library release data invalid');
 // Dates have already been validated as strictly increasing UTC Mondays.
 const first=data.releases[0].week,last=data.releases.at(-1).week;
 const skippedWeeks=(Date.parse(last)-Date.parse(first))/WEEK_MS-(data.releases.length-1);
 return {week:last,releases:data.releases.length,skippedWeeks};
}
async function check(fetcher=fetch){
 // Parallel, independent bounded GETs; no retries or redirected requests.
 const results=await Promise.allSettled(assets.map(async a=>{
  let response;try{response=await fetcher(a.url,{method:'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000)})}catch{throw Error(a.name+' network/timeout/redirect failure')}
  if(response.status!==200){await response.body?.cancel();throw Error(a.name+' HTTP '+response.status)}
  if(!a.type.test(response.headers.get('content-type')||'')){await response.body?.cancel();throw Error(a.name+' unexpected content type')}
  if(!response.body)throw Error(a.name+' empty body');
  let size=0;const parts=[];const reader=response.body.getReader();
  try{for(;;){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>a.max)throw Error(a.name+' body exceeds limit');parts.push(Buffer.from(part.value));}}
  catch(e){await reader.cancel().catch(()=>{});if(e.message===a.name+' body exceeds limit')throw e;throw Error(a.name+' interrupted body')}
  finally{reader.releaseLock()}
  const body=Buffer.concat(parts);
  return {name:a.name,status:200,bytes:size,sha256:createHash('sha256').update(body).digest('hex'),...validate(a.name,body.toString('utf8'))};
 }));
 const errors=results.filter(x=>x.status==='rejected').map(x=>x.reason.message);
 if(errors.length)throw Error(errors.join('; '));
 return results.map(x=>x.value);
}
function publicationFreshness(results,now=new Date()){
 const monday=new Date(now);
 monday.setUTCHours(0,0,0,0);
 monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
 const lag=name=>(monday.getTime()-Date.parse(results.find(r=>r.name===name).week))/WEEK_MS;
 return {expectedWeek:monday.toISOString().slice(0,10),catalogWeeksBehind:lag('catalog'),libraryWeeksBehind:lag('library')};
}
if(require.main===module)check().then(results=>{
 const now=new Date();
 console.log(JSON.stringify({checkedAt:now.toISOString(),production:results,publication:publicationFreshness(results,now)}));
}).catch(e=>{console.error('Production HTTP smoke failed: '+e.message);process.exitCode=1});
module.exports={check,validate,assets,publicationFreshness};
