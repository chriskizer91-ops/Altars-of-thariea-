// opens Christopher's Tidemark map in node (see page.mjs) and gives AETHER back. const {A,p,settle} = await openTide({w,h})
import fs from 'fs'; import { openPage } from './page.mjs';
const F='/home/claude/chriskizer91-ops/thariea-system-maps/playable/Aethermoor-Tidemark.html', T='/home/claude/work/tide/tide.run.html';
if(!fs.existsSync(T)){ let s=fs.readFileSync(F,'utf8'); const i=s.lastIndexOf('<script type="module">'), j=s.indexOf('</script>',i), b=s.slice(i+22,j), m=/base64,([A-Za-z0-9+/=]+)/.exec(b); fs.writeFileSync('/home/claude/work/tide/three.tide.mjs',Buffer.from(m[1],'base64')); s=s.slice(0,i)+s.slice(j+9); s=s.replace(/application\/octet-stream/g,'text/plain'); fs.writeFileSync(T,s); }
export async function openTide({w=960,h=600,quality='high'}={}){
  const p=await openPage(T,{query:'',w,h}); const THREE=await import('/home/claude/work/tide/three.tide.mjs');
  const t0=Date.now(); if (p.errors.length) p.restore(), console.log(p.errors.slice(0,5));
  if(quality!=='high'){ const st=AetherEngine.start; AetherEngine.start=(T,o)=>st(T,{...o,quality}); }
  openWorld(THREE); for(;;){ await new Promise(r=>setTimeout(r,20)); __raf(); if(globalThis.AETHER?.ready||p.errors.some(e=>/thrown|rejected|console/.test(e))||Date.now()-t0>170000)break; }
  const A=globalThis.AETHER; const settle=async(n=400,ms=50000)=>{ const t=Date.now(); let i=0,still=0; for(;i<n&&Date.now()-t<ms;i++){ __raf(); await new Promise(r=>setTimeout(r,0)); still=A.pending?0:still+1; if(i>20&&still>8)break; } return [i,A.pending,Date.now()-t]; };
  return {A,p,THREE,settle,load:(Date.now()-t0)/1000};
}
