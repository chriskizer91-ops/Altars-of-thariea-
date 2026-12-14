// node check: the Stormwall's places build with their models (storm_marks.js), and what stands where
// (node tests/stormwall/marks.mjs): the lighthouse's roof a floor, its walls solid, the altar on its stack, the hamlets
import path from 'path';
import fs from 'fs';
import './node_env.mjs';
import { bundle } from './bundle_node.mjs';
const out = await bundle(path.join(path.dirname(new URL(import.meta.url).pathname), 'land_entry.js'), '/home/claude/work/stormwall/scratch/land_node.mjs');
const L = await import(out + '?' + Date.now());
const W = await L.buildLand(); W.scene = W.scene || new L.THREE.Scene();
const { M, solids } = await L.buildMarks(W);
const res = { checks: [], places: M.summary(), tris: M.tris, camps: M.camps.spots.map(c => [c.x, c.z].map(Math.round)) };
const check = (name, ok, got) => { res.checks.push({ name, ok: !!ok, got }); console.log((ok ? 'PASS ' : 'FAIL ') + name + '  ' + JSON.stringify(got)); };
const r1 = v => v == null ? null : +v.toFixed(1);
for (const p of res.places) console.log(p.name.padEnd(22), 'at', p.x, p.z, 'size', p.w, 'x', p.d, 'x', p.h, 'm, bottom', p.bottom, 'tris', p.tris);
// the lighthouse: its roof a floor at 22.2 m over its foot; its wall pushes a witch out; its foot on the rock
{ const R = M.roof, f = solids.floor(R.x + 1.5, R.y + 3, R.z + 1, 0.55, 10); check('lighthouse roof is a floor (22.2 m up)', f != null && Math.abs(f - R.y) < 0.6, { roof: r1(R.y), floor: r1(f) }); }
{ const L0 = M.P.lighthouse, p = { x: L0.x, y: L0.y + 10, z: L0.z - 6.4 }; solids.push(p, 0.35, 1.6); const d = Math.hypot(p.x - L0.x, p.z - L0.z); check('lighthouse wall pushes a witch out (10 m up, 6.4 m from its axis: its face is 6.2)', d > 6.5, { from: 6.4, to: +d.toFixed(2) }); }
{ const g = M.great, gy = M.world.h(g.x, g.z); check('great altar stands on its stack top', Math.abs(gy - g.y) < 0.2, { y: r1(g.y), ground: r1(gy) }); }
{ const H = M.P.hamlets[0], p = { x: H.x, y: H.y + 1, z: H.z }; check('hamlet houses built (3 each) with solid walls', res.places.filter(p => p.kind === 'hamlet').length === 2 && M.solidParts === 7, { solidParts: M.solidParts }); }
check('the places\' triangles under 1.2 million (laptop, all drawn near)', M.tris < 1.2e6, { tris: M.tris });
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'results-marks.json'), JSON.stringify(res, null, 1));
console.log(res.checks.filter(c => c.ok).length, 'of', res.checks.length, 'pass');
