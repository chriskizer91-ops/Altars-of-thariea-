// samples Christopher's Tidemark map (its own ground and water rules) over each land's frame: raw files in /home/claude/work/cut
import fs from 'fs'; const { openTide } = await import(process.env.TIDE_MJS || './open_map.mjs');
const {A,p}=await openTide({w:64,h:64}); p.restore(); if(!A?.ready){console.log(p.errors.slice(0,3));process.exit(1)}
const R='/home/claude/altars-of-thariea-/game/', DIR={'home-isle':'isle',mirrormere:'mere',bogmire:'bog',heartwood:'hw',northwood:'north',harvest:'harvest',stormwall:'storm',frostcrown:'frost',mesas:'mesas',glass:'glass',heartisle:'heart',honeysuckle:'honey'};
const only=process.argv[2]?.split(',');
for(const [L,f] of Object.entries(DIR)){ if(only&&!only.includes(L))continue; const s=fs.readFileSync(`${R}${L}/${f}_data.js`,'utf8'), D=JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1)); const [cx,cy]=D.atlas.centre;
  const DIV=3, st=40/3/DIV, half=D.size/2+2*40/3, n=Math.ceil(2*half/st)+1, x0=-half; const G=new Float32Array(n*n),W=new Float32Array(n*n),K=new Uint8Array(n*n); const t=Date.now();
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){ const X=cx*10+(x0+i*st)*3,Z=cy*10+(x0+j*st)*3,k=j*n+i; G[k]=A.groundY(X,Z,13.4); const w=A.waterY(X,Z); W[k]=Number.isFinite(w)?w:-9999; K[k]=A.kindAt(X,Z); }
  fs.writeFileSync(`/home/claude/work/cut/${L}.g.f32`,Buffer.from(G.buffer)); fs.writeFileSync(`/home/claude/work/cut/${L}.w.f32`,Buffer.from(W.buffer)); fs.writeFileSync(`/home/claude/work/cut/${L}.k.u8`,Buffer.from(K.buffer)); fs.writeFileSync(`/home/claude/work/cut/${L}.json`,JSON.stringify({n,st,x0,cx,cy,size:D.size}));
  let wet=0; for(let i=0;i<n*n;i++) if(W[i]>G[i]) wet++; console.log(L,n,st.toFixed(3),(Date.now()-t)+'ms','wet',(wet/n/n).toFixed(3)); }
process.exit(0);
