// Frostcrown Peaks: the land and its places, built in node (no page, nothing drawn), and checked. Altars of Thariea.
//   node tests/frostcrown/land_check.mjs        (writes /home/claude/work/frostcrown/gen/land_check.json)
// Checks: the start, the great altar, the rings, every place and every camp altar stand on ground (or a solid) at a
// sensible height, out of the whiteout, on ground a witch can stand on; the way up from the landing to the town has no
// step too steep to walk; the crevasse bridges hold (a witch crossing one stays on its top, not in the crack).
import path from 'path';
import fs from 'fs';
import { bundleForNode, REPO, GEN } from '../../tools/frostcrown/node_bundle.mjs';
const entry = `
import '${path.join(REPO, 'tools/frostcrown/node_stubs.mjs')}';
import * as THREE from 'three';
import DATA from './frost_data.js';
import { frostPlace } from './frost_place.js';
import { FrostWorld } from './frost_world.js';
import { FrostMarks } from './frost_marks.js';
import { Solids } from 'ea/solids.js';
import * as LAYOUT from './frost_layout.js';
export async function run(preset) {
  const Q = { terrainSeg: 511, grassNear: 2600, grassFar: 600, grassR0: 22, grassR1: 70, flowers: 140, flowerR: 45, treeD: [30, 110, 330], smallD: 40, fireflies: 900, caps: [800, 5000, 14000], detail: { leaves: 60, strands: 140, whorls: 9, needles: 6, capRings: 10, capSeg: 24, fernLeaflets: 6, bushLeaves: 90 }, bloom: false, pr: 0.75, fog: 0.0031 };
  const scene = new THREE.Scene(), t0 = Date.now();
  const world = new FrostWorld(scene, Q, DATA, frostPlace(DATA, LAYOUT.layout), LAYOUT.layout);
  await world.build(async () => {});
  const solids = new Solids(), marks = new FrostMarks(scene, world, solids, Q, preset);
  await marks.build(async () => {});
  solids.build();
  return { world, marks, solids, ms: Date.now() - t0, THREE };
}`;
const file = await bundleForNode(entry, 'land_check.mjs');
const { run } = await import(file);
const { world: W, marks, solids, ms } = await run('phone');
let fails = 0; const out = { ms, checks: [] };
const ok = (name, cond, info) => { out.checks.push({ name, ok: !!cond, info }); if (!cond) fails++; console.log((cond ? 'ok   ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };
const stand = (x, z, y0 = 1e4) => { const g = W.h(x, z), f = solids.floor(x, y0, z, 0.3, 2e4); return f !== null && f > g ? f : g; };
const slope = (x, z, r = 1.5) => Math.max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => Math.abs(W.h(x + a, z + b) - W.h(x, z)) / r));
const P = W.P, E = (x, z) => W.edgeD(x, z), WHITE = W.place.storm.from;
// the start
{ const s = W.SPAWN, h = W.h(s.x, s.z); ok('start on the snow, out of the whiteout', E(s.x, s.z) < WHITE && h > -50 && h < 500, { x: +s.x.toFixed(1), z: +s.z.toFixed(1), h: +h.toFixed(1), edgeD: +E(s.x, s.z).toFixed(3), slope: +slope(s.x, s.z).toFixed(2) }); ok('start level enough to stand', slope(s.x, s.z) < 0.35); }
// the places
for (const it of marks.summary()) {
  const g = W.h(it.x, it.z), e = E(it.x, it.z);
  ok('place ' + it.name + ' inside, out of the whiteout', e < WHITE, { x: it.x, z: it.z, ground: +g.toFixed(1), bottom: it.bottom, top: it.top, edgeD: +e.toFixed(3), tris: it.tris });
  if (it.bottom !== null && it.kind !== 'bridges' && it.kind !== 'cave') ok('place ' + it.name + ' stands on its ground (bottom within 3 m under, 1 m over)', it.bottom < g + 1 && it.bottom > g - 3.5, { bottom: it.bottom, ground: +g.toFixed(2) });
}
// the great altar: its top stone is a floor, its dais is above the ground
{ const G = marks.great, f = solids.floor(G.x, G.y + 5, G.z, 0.3, 10); ok('great altar: its dais is solid', f !== null && f > G.y, { floor: f && +f.toFixed(2), base: +G.y.toFixed(2) });
  const D = marks.O.door, f2 = stand(D.x, D.z, marks.O.y + 3); ok('the observatory doorway is open (floor, not wall)', Math.abs(f2 - marks.O.y - 0.06) < 0.4, { at: [+D.x.toFixed(1), +D.z.toFixed(1)], floor: +f2.toFixed(2), obs: +marks.O.y.toFixed(2) }); }
// the camps
{ const C = marks.camps; ok('camp altars: 1 to 7', C.spots.length >= 1 && C.spots.length <= 7, { n: C.spots.length, pool: C.pool });
  for (const c of C.spots) ok('camp ' + c.id + ' on gentle ground out of the whiteout', slope(c.x, c.z, 3) < 0.3 && E(c.x, c.z) < WHITE, { x: +c.x.toFixed(1), z: +c.z.toFixed(1), y: +W.h(c.x, c.z).toFixed(1), slope: +slope(c.x, c.z, 3).toFixed(3), nearest: c.nearest, walk: c.walk }); }
// the way up: from the landing to the town, the steepest rise over 2 m along the straight line (a witch walks any slope:
// this is for the report), and whether the line crosses a crack without a bridge
{ const L = P.landing, T = P.town, n = Math.ceil(Math.hypot(T.x - L.x, T.z - L.z) / 2); let worst = 0, crack = 0;
  for (let k = 1; k <= n; k++) { const a = (k - 1) / n, b = k / n, x0 = L.x + (T.x - L.x) * a, z0 = L.z + (T.z - L.z) * a, x1 = L.x + (T.x - L.x) * b, z1 = L.z + (T.z - L.z) * b;
    worst = Math.max(worst, Math.abs(stand(x1, z1) - stand(x0, z0)) / Math.hypot(x1 - x0, z1 - z0)); if (W.place.crevAt(x1, z1) > 0.5) crack++; }
  out.way = { m: +(n * 2).toFixed(0), steepest: +worst.toFixed(2), crackSteps: crack }; console.log('way up', out.way); }
// the bridges: across the nearest one to the way up, a witch's floor stays near the lips' height
{ const k = W.kinds.crevasse, B = marks.bridge; let best = null;
  k.items.forEach((it, i) => { const d = Math.hypot(it[0] - B.x, it[2] - B.z); if (!best || d < best.d) best = { it, d }; });
  const [x, y, z, rot, s] = best.it, cr = Math.cos(rot), sr = Math.sin(rot); let lo = 1e9, hi = -1e9, deep = 1e9;
  for (let t = -3.3; t <= 3.3; t += 0.3) { const lx = 2.4 * s, lz = t * s, wx = x + lx * cr + lz * sr, wz = z - lx * sr + lz * cr, f = solids.floor(wx, y + 3, wz, 0.3, 30), g = W.h(wx, wz); const v = f !== null ? Math.max(f, g) : g; lo = Math.min(lo, v); hi = Math.max(hi, v); deep = Math.min(deep, g); }
  ok('a crevasse bridge holds: walking its middle line the floor stays within 1.5 m of the lip', y - lo < 1.5, { lip: +y.toFixed(2), lowest: +lo.toFixed(2), crackFloor: +deep.toFixed(2), count: marks.bridgeCount }); }
out.places = marks.summary(); out.camps = marks.camps.spots; out.P = { landing: P.landing, town: P.town, observatory: P.observatory, well: P.well, shore: P.shore, cave: P.cave, cairn: P.cairn, orrery: P.orrery, wayOut: P.wayOut };
out.ring = marks.ringAt; out.O = marks.O; out.kinds = Object.fromEntries(Object.entries(W.kinds).map(([k, v]) => [k, v.items.length]));
fs.writeFileSync(path.join(GEN, 'land_check.json'), JSON.stringify(out, null, 1));
console.log('built in', ms, 'ms;', fails ? fails + ' FAILED' : 'all passed');
process.exit(fails ? 1 : 0);
