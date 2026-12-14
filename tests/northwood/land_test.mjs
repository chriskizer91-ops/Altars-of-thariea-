// Northwood, steps 1 and 2 (Dec 14, 2026): the land and its places in node, no page (tools/northwood/node_land.mjs builds
// the land exactly as the page builds it, without drawing). Each check prints PASS or FAIL with its numbers; the results go
// to tests/northwood/results-land.json.
//   node tests/northwood/land_test.mjs
// What it checks: the land builds; the start (where Noi's ship lands: "on the ridge where the trees stop") is inside the
// wall, flat, open and high; every place (the hunting lodge, the logging town and its sawmill, Eldergrove and its great
// altar, the owl perch, the Bare Crown's spot, the frozen waterfall, the charcoal clearings) and every camp altar stands
// on walkable ground well inside the wall at a sensible height; the camp altars are spread out, the first near the start;
// the great altar is far from the start; the layout comes out the same every time (no chance in it).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { landInNode } from '../../tools/northwood/node_land.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const out = []; let bad = 0;
const check = (name, ok, got) => { out.push({ name, ok: !!ok, got }); if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (got !== undefined ? '  ' + JSON.stringify(got) : '')); };
const r1 = v => Math.round(v * 10) / 10;

const L = await landInNode(), { W, P, camps } = L;
check('the land builds', W.h && Number.isFinite(W.h(0, 0)), { ms: L.tBuild });
{ let lo = 1e9, hi = -1e9; for (let x = -540; x <= 540; x += 12) for (let z = -540; z <= 540; z += 12) { if (W.wallDist(x, z) < 0) continue; const h = W.h(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  check('heights inside the wall are a wood\'s, not a mountain\'s (under 100 m apart)', hi - lo < 100 && hi - lo > 15, { lo: r1(lo), hi: r1(hi) }); }
const where = p => ({ x: r1(p.x), z: r1(p.z), h: r1(W.h(p.x, p.z)), wall: Math.round(W.wallDist(p.x, p.z)), slope: +W.slopeAt(p.x, p.z).toFixed(2) });
const S = P.start;
check('start: inside the wall (over 60 m in)', W.wallDist(S.x, S.z) > 60, where(S));
check('start: flat (slope under 0.1)', W.slopeAt(S.x, S.z) < 0.1, where(S));
check('start: high (in the top third of the land: "the ridge where the trees stop")', (() => { const hs = []; for (let x = -540; x <= 540; x += 12) for (let z = -540; z <= 540; z += 12) if (W.wallDist(x, z) > 0) hs.push(W.h(x, z)); hs.sort((a, b) => a - b); return W.h(S.x, S.z) >= hs[Math.floor(hs.length * 0.66)]; })(), where(S));
check('start: the spawn is the start', Math.hypot(W.SPAWN.x - S.x, W.SPAWN.z - S.z) < 0.5, W.SPAWN);
for (const k of ['lodge', 'town', 'sawmill', 'great', 'perch', 'crown']) check(`${k}: walkable, well inside the wall`, W.wallDist(P[k].x, P[k].z) > 40 && W.slopeAt(P[k].x, P[k].z) < 0.45, where(P[k]));
check('falls: found, a drop of 5 m or more, inside the wall', P.falls && P.falls.drop >= 5 && W.wallDist(P.falls.x, P.falls.z) > 40, P.falls && { ...where(P.falls), drop: r1(P.falls.drop) });
check('seven charcoal clearings, each inside the wall', P.clearings.length === 7 && P.clearings.every(c => W.wallDist(c.x, c.z) > 40), P.clearings.map(c => ({ n: c.n, ...where(c), r: r1(c.r) })));
check('the great altar is far from the start (over 400 m: Eldergrove is deep in the wood)', Math.hypot(P.great.x - S.x, P.great.z - S.z) > 400, Math.round(Math.hypot(P.great.x - S.x, P.great.z - S.z)));
check('the logging town is on the south side of the wood (z > 0 is south)', P.town.z > 100, where(P.town));
check('the hunting lodge is near the middle (within 200 m of it)', Math.hypot(P.lodge.x - W.middle.x, P.lodge.z - W.middle.z) < 200, { ...where(P.lodge), middle: [r1(W.middle.x), r1(W.middle.z)] });
check('the owl perch stands beside the great altar (within 10 m)', Math.hypot(P.perch.x - P.great.x, P.perch.z - P.great.z) < 10, r1(Math.hypot(P.perch.x - P.great.x, P.perch.z - P.great.z)));
check('the Bare Crown\'s spot is in the ring, in front of the altar (within 15 m)', Math.hypot(P.crown.x - P.great.x, P.crown.z - P.great.z) < 15, r1(Math.hypot(P.crown.x - P.great.x, P.crown.z - P.great.z)));
const C = camps.spots;
check('seven camp altars', C.length === 7, C.length);
check('the first camp altar is near the start (under 30 m)', C[0] && C[0].fromStart < 30, C[0] && r1(C[0].fromStart));
for (const c of C) check(`${c.id}: flat, dry, inside the wall`, W.slopeAt(c.x, c.z) < 0.2 && W.wallDist(c.x, c.z) > 50 && Math.abs(c.y - W.h(c.x, c.z)) < 0.5, where(c));
{ let near = 1e9; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) near = Math.min(near, Math.hypot(C[i].x - C[j].x, C[i].z - C[j].z));
  check('the camp altars are spread out (no two within 100 m)', near >= 100, Math.round(near)); }
{ const L2 = await landInNode(); const same = JSON.stringify(L2.P.great) === JSON.stringify(P.great) && JSON.stringify(L2.camps.spots) === JSON.stringify(C) && JSON.stringify(L2.P.clearings) === JSON.stringify(P.clearings);
  check('the layout is the same every time', same, null); }

fs.writeFileSync(path.join(HERE, 'results-land.json'), JSON.stringify({ when: new Date().toISOString(), passed: out.length - bad, failed: bad, checks: out }, null, 1));
console.log(`\n${out.length - bad} passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
