// node check: where a witch can WALK on the Stormwall (no jumps, no glides), under the Stormwall's sheer-rock rule
// (storm_play.js SHEER: on foot she cannot go up ground steeper than SHEER.slope, 0.6 m ahead, until she has Ivyhold),
// and what the glides to the lamp room and the puffin ledge need. Walks a 1 m grid from the start (the causeway) over the
// ground she stands on (the land, or swimming depth in deep water), stepping up only where the rise is no steeper than
// the rule allows (down is always allowed; the wind band at the frame's edge is not entered).
// node tests/stormwall/reach.mjs        writes results-reach.json
import path from 'path';
import fs from 'fs';
import './node_env.mjs';
import { bundle } from './bundle_node.mjs';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const out = await bundle(path.join(HERE, 'land_entry.js'), '/home/claude/work/stormwall/scratch/land_node.mjs');
const L = await import(out); const W = await L.buildLand();
const { P, camps } = await L.layPlaces(W);
const PLAY = fs.readFileSync(path.join(HERE, '../../game/stormwall/storm_play.js'), 'utf8');
const SHEER = JSON.parse(/export const SHEER = (\{[^\n]*?\});/.exec(PLAY)[1].replace(/(\w+):/g, '"$1":').replace(/\/\/.*$/, ''));
const GLIDE = JSON.parse(/export const GLIDE_STORM = (\{[^\n]*?\});/.exec(PLAY)[1].replace(/(\w+):/g, '"$1":'));
const res = { SHEER, GLIDE, checks: [] }, r1 = v => +v.toFixed(1);
const check = (name, ok, got) => { res.checks.push({ name, ok: !!ok, got }); console.log((ok ? 'PASS ' : 'FAIL ') + name + '  ' + JSON.stringify(got)); };
const S = 1, H0 = W.HALF, N = Math.floor(2 * H0 / S), idx = (x, z) => Math.round((z + H0) / S) * N + Math.round((x + H0) / S);
const G = new Float32Array(N * N), windy = new Uint8Array(N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -H0 + i * S, z = -H0 + j * S, k = j * N + i; G[k] = Math.max(W.h(x, z), W.wlAt(x, z) - 0.9); windy[k] = W.windAt(x, z).s > 0.35 ? 1 : 0; }
function walk(slope, down = 1e9) {
  const seen = new Uint8Array(N * N), q = new Int32Array(N * N); let a = 0, b = 0; const s = idx(P.start.x, P.start.z); seen[s] = 1; q[b++] = s;
  while (a < b) { const k = q[a++], i = k % N, j = (k / N) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= N || jj >= N) continue; const kk = jj * N + ii; if (seen[kk] || windy[kk]) continue;
      const d = Math.hypot(di, dj) * S, rise = G[kk] - G[k]; if (rise > 0.5 * d && rise / d > slope) continue; if (-rise > 0.5 * d && -rise / d > down) continue; seen[kk] = 1; q[b++] = kk; } }
  return seen;
}
const free = walk(1e9), ruled = walk(SHEER.slope);
let land = 0, landFree = 0, landRuled = 0; for (let k = 0; k < N * N; k++) { if (windy[k]) continue; const i = k % N, j = (k / N) | 0; const x = -H0 + i * S, z = -H0 + j * S; if (W.h(x, z) <= W.wlAt(x, z)) continue; land++; if (free[k]) landFree++; if (ruled[k]) landRuled++; }
check('most dry land is still walkable under the sheer-rock rule', landRuled / landFree > 0.75, { landCells: land, walkableNoRule: landFree, walkableWithRule: landRuled, share: +(landRuled / landFree).toFixed(3) });
// what must be reached on foot before Ivyhold: every camp altar, the road's two ends, both hamlets, the wreck, the cave mouth
const near = (p, r = 3) => { for (let dz = -r; dz <= r; dz += S) for (let dx = -r; dx <= r; dx += S) if (ruled[idx(p.x + dx, p.z + dz)]) return true; return false; };
const want = [...camps.spots.map(c => ['camp ' + c.id.slice(-1), c]), ['road start', P.road.pts[0]], ['road end', P.road.end], ...P.hamlets.map(h => [h.key, h]), ['wreck', P.wreck], ['cave mouth', P.cave]];
const miss = want.filter(([, p]) => !near(p)).map(([n]) => n);
check('every camp altar, the road, the hamlets, the wreck and the cave reached on foot from the landing', !miss.length, { places: want.length, missing: miss });
// the glides: from walkable ground (Moonleap: up 22 m, then a soaring glide), with and without Thistledown
const reachGlide = (T, need, slopeOk) => { let best = null;
  for (let j = 0; j < N; j += 2) for (let i = 0; i < N; i += 2) { const k = j * N + i; if (!ruled[k]) continue; const x = -H0 + i * S, z = -H0 + j * S, d = Math.hypot(x - T.x, z - T.z); if (d > 600) continue;
    const top = G[k] + GLIDE.leapUp, ratioT = GLIDE.soar / GLIDE.sinkThistle, ratio0 = GLIDE.soar / GLIDE.sink0, arriveT = top - d / ratioT, arrive0 = top - d / ratio0;
    if (arriveT >= T.y + need && (!best || arriveT - T.y > best.spare)) best = { from: { x: r1(x), z: r1(z), y: r1(G[k]) }, dist: r1(d), spare: r1(arriveT - T.y), without: r1(arrive0 - T.y) }; }
  return best; };
const roof = { x: P.lighthouse.x, z: P.lighthouse.z, y: P.lighthouse.y + 22.2 };
const gR = reachGlide(roof, 1); check('the lamp room (the roof) can be glided to from ground she can walk to (Moonleap, then glide with Thistledown)', !!gR, gR);
if (P.ledge) { const gL = reachGlide(P.ledge, 1); check('the puffin ledge can be glided to from ground she can walk to', !!gL, gL); }
const careful = walk(SHEER.slope, SHEER.slope);      // (no drops either: walking only)
if (P.ledge) { let on = false; for (let dz = -1.5; dz <= 1.5; dz++) for (let dx = -1.5; dx <= 1.5; dx++) if (careful[idx(P.ledge.x + dx, P.ledge.z + dz)]) on = true;
  check('the puffin ledge cannot be walked to, up or down (a glide or a drop only, as the lore has it)', !on, { walkable: on }); }
// the nearest walkable launch for each glide, with Thistledown and without (how much the long glide matters here)
const nearest = (T, sink) => { let best = null; for (let j = 0; j < N; j += 2) for (let i = 0; i < N; i += 2) { const k = j * N + i; if (!careful[k]) continue; const x = -H0 + i * S, z = -H0 + j * S, d = Math.hypot(x - T.x, z - T.z);
  if (G[k] + GLIDE.leapUp - d / (GLIDE.soar / sink) >= T.y + 1 && (!best || d < best.dist)) best = { dist: r1(d), from: { x: r1(x), z: r1(z), y: r1(G[k]) } }; } return best; };
res.launch = { roof: { thistle: nearest(roof, GLIDE.sinkThistle), without: nearest(roof, GLIDE.sink0) }, ledge: P.ledge && { thistle: nearest(P.ledge, GLIDE.sinkThistle), without: nearest(P.ledge, GLIDE.sink0) } };
console.log('nearest launches', JSON.stringify(res.launch));
// the stack: its top not walkable from the shore (sheer), reached by leaping from the spur
const st = ruled[idx(P.great.x, P.great.z)];
check('the stack\'s top cannot be walked up to before Ivyhold (sheer)', !st, { walkable: !!st });
const spur = P.great.cliff, sp = near(spur, 6); check('the spur (the broken arch\'s cliff end) is walkable', sp, { x: r1(spur.x), z: r1(spur.z) });
fs.writeFileSync(path.join(HERE, 'results-reach.json'), JSON.stringify(res, null, 1));
console.log(res.checks.filter(c => c.ok).length + ' of ' + res.checks.length + ' pass');
