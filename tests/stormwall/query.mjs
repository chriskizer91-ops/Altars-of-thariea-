// node: the land's numbers at given spots: node tests/stormwall/query.mjs x,z x,z ...   (or --scan x0,z0,x1,z1,step)
import './node_env.mjs';
import { bundle } from './bundle_node.mjs';
import path from 'path';
const out = await bundle(path.join(path.dirname(new URL(import.meta.url).pathname), 'land_entry.js'), '/home/claude/work/stormwall/scratch/land_node.mjs');
const L = await import(out); const W = await L.buildLand();
const row = (x, z) => `${x.toFixed(0)},${z.toFixed(0)}: h ${W.h(x, z).toFixed(1)} wl ${W.wlAt(x, z).toFixed(1)} sd ${W.shoreAt(x, z).toFixed(0)} wd ${W.wallDist(x, z).toFixed(0)} slope ${W.slopeAt(x, z).toFixed(2)}`;
const a = process.argv.slice(2);
if (a[0] === '--scan') { const [x0, z0, x1, z1, st] = a[1].split(',').map(Number);
  for (let z = z0; z <= z1; z += st) { let s = String(z).padStart(5) + ' '; for (let x = x0; x <= x1; x += st) { const h = W.h(x, z), wet = h < W.wlAt(x, z); s += wet ? (h > W.wlAt(x, z) - 1.5 ? ' ~~ ' : ' .. ') : String(Math.round(h)).padStart(3) + ' '; } console.log(s); }
  let s = '      '; for (let x = x0; x <= x1; x += st) s += String(x).padStart(4); console.log(s);
} else for (const p of a) { const [x, z] = p.split(',').map(Number); console.log(row(x, z)); }
