// Regenerate exactly one data file. Optional deterministic date: node scripts/refresh-catalog.cjs 2026-12-23
const fs=require('node:fs'),path=require('node:path'),{createEngine}=require('./content-engine.cjs');
const e=createEngine();e.ctx.requestDate=process.argv[2]||new Date().toISOString();
const text=e.run('(()=>{const c=makeCatalog(requestDate);if(!validateCatalog(c,c.week))throw Error("Invalid collection");return JSON.stringify(c,null,2)})()')+"\n";
const target=path.resolve(__dirname,'../packs/catalog.json');fs.mkdirSync(path.dirname(target),{recursive:true});
const prev=fs.existsSync(target)?fs.readFileSync(target,'utf8'):'';
if(prev!==text){const tmp=target+'.tmp';fs.writeFileSync(tmp,text);fs.renameSync(tmp,target);}
console.log(JSON.parse(text).week,JSON.parse(text).packs.length,'original song + visual collections',prev===text?'(unchanged)':'(updated)');
