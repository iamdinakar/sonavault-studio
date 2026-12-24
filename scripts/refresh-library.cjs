// Append a new immutable release marker. CI commits this candidate only after QA succeeds.
const fs=require('node:fs'),path=require('node:path'),{createEngine}=require('./content-engine.cjs');
const e=createEngine(),target=path.resolve(__dirname,'../packs/library.json');
e.ctx.previous=fs.existsSync(target)?JSON.parse(fs.readFileSync(target,'utf8')):null;
e.ctx.date=process.argv[2]||new Date().toISOString();
const result=e.run(`(()=>{let w=weekStart(date),p=previous;if(p&&!validateLibraryManifest(p,w))throw Error('Existing library invalid: refusing to replace');let weeks=p?p.releases.map(x=>x.week):[LIBRARY_START];if(validLibWeek(w)&&!weeks.includes(w))weeks.push(w);let next=makeLibraryManifest(weeks);if(!validateLibraryManifest(next,w))throw Error('Invalid candidate');return JSON.stringify(next,null,2)+'\\n'})()`);
if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==result){fs.writeFileSync(target+'.tmp',result);fs.renameSync(target+'.tmp',target)}
const m=JSON.parse(result);console.log(m.releases.length,'tested-release candidate weeks;',m.releases.length*22,'presets; latest',m.releases.at(-1).week);
