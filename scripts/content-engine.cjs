// Node-only QA adapter for the same embedded browser engine. No runtime dependencies.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
function createEngine(){
 const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),src=html.split('<script>')[1].split('</script>')[0];
 let calls=0;
 const noop=()=>{},grad={addColorStop:noop},canvas=new Proxy({createRadialGradient:()=>grad,createLinearGradient:()=>grad,measureText:()=>({width:35})},{get(o,k){if(k in o)return o[k];return (...args)=>{for(let x of args)if(typeof x==='number')assert(Number.isFinite(x),'Non-finite canvas '+k);calls++}}});
 const elements=new Map();function el(k){if(!elements.has(k))elements.set(k,{value:'',style:{},classList:{add:noop,remove:noop,toggle:noop},querySelectorAll:()=>[],getContext:()=>canvas,width:1280,height:720,getAttribute:()=>''});return elements.get(k)}
 const ctx=vm.createContext({console,assert,document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop},localStorage:{getItem:()=>null,setItem:noop},requestAnimationFrame:()=>0,cancelAnimationFrame:noop,performance:{now:()=>0},setTimeout:()=>0,clearTimeout:noop,structuredClone,TextEncoder,Blob,Math,Float32Array,Uint8Array,ArrayBuffer,DataView,Map,WeakMap,Set,URLSearchParams});
 vm.runInContext(src,ctx,{timeout:10000});
 return {ctx,run:(code,timeout=120000)=>vm.runInContext(code,ctx,{timeout}),canvasCalls:()=>calls};
}
module.exports={createEngine};
