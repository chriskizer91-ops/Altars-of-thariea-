// node check: the Stormwall's land builds, and its heights (node tests/stormwall/heights.mjs)
import path from 'path';
import fs from 'fs';
import './node_env.mjs';
import { bundle } from './bundle_node.mjs';
const out = await bundle(path.join(path.dirname(new URL(import.meta.url).pathname), 'land_entry.js'), '/home/claude/work/stormwall/scratch/land_node.mjs');
const L = await import(out + '?' + Date.now());
const t0 = Date.now();
const W = await L.buildLand({ far: process.argv.includes('--far') });
console.log('built in', ((Date.now() - t0) / 1000).toFixed(1), 's; N', W.N, 'step', W.STEP.toFixed(2), 'HALF', W.HALF);
let lo = 1e9, hi = -1e9, wet = 0; for (let i = 0; i < W.HM.length; i++) { lo = Math.min(lo, W.HM[i]); hi = Math.max(hi, W.HM[i]); }
console.log('heights', lo.toFixed(1), 'to', hi.toFixed(1), 'WL', W.WL, 'spawn', JSON.stringify(W.SPAWN), 'h', W.h(W.SPAWN.x, W.SPAWN.z).toFixed(2), 'sd', W.shoreAt(W.SPAWN.x, W.SPAWN.z).toFixed(1));
console.log('grown', JSON.stringify(W.lookGrown));
// the land as a grid for a picture (tools/stormwall/land_picture.py): heights, water, inside the border
const G = 400, H = new Float32Array(G * G), WET = new Uint8Array(G * G), IN = new Uint8Array(G * G);
for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const x = -W.HALF + (i + 0.5) / G * W.SIZE, z = -W.HALF + (j + 0.5) / G * W.SIZE, k = j * G + i;
  H[k] = W.h(x, z); WET[k] = H[k] < W.wlAt(x, z) ? 1 : 0; IN[k] = W.wallDist(x, z) > 0 ? 1 : 0; }
const marks = fs.existsSync('/home/claude/work/stormwall/scratch/marks.json') ? JSON.parse(fs.readFileSync('/home/claude/work/stormwall/scratch/marks.json', 'utf8')) : [];
fs.writeFileSync('/home/claude/work/stormwall/scratch/land.json', JSON.stringify({ G, half: W.HALF, wl: W.WL, h: Array.from(H, v => +v.toFixed(1)), wet: Array.from(WET), inside: Array.from(IN), border: W.D.border, spawn: W.SPAWN, marks }));
console.log('wrote land.json');
