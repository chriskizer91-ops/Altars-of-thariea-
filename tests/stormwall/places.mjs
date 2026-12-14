// node check: every place of the Stormwall on its land (node tests/stormwall/places.mjs). Writes results-places.json and
// the spots for the land's picture (work/stormwall/scratch/marks.json).
import path from 'path';
import fs from 'fs';
import './node_env.mjs';
import { bundle } from './bundle_node.mjs';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const out = await bundle(path.join(HERE, 'land_entry.js'), '/home/claude/work/stormwall/scratch/land_node.mjs');
const L = await import(out); const W = await L.buildLand();
const { P, camps, shaped } = await L.layPlaces(W);
const r1 = v => +v.toFixed(1), WL = W.WL, res = { shaped, checks: [] };
const check = (name, ok, got) => { res.checks.push({ name, ok: !!ok, got }); console.log((ok ? 'PASS ' : 'FAIL ') + name + '  ' + JSON.stringify(got)); };
const C = P.causeway, along = t => ({ x: C.a.x + Math.sin(C.yaw) * t, z: C.a.z + Math.cos(C.yaw) * t });
// the start: on the causeway, dry, level
{ const s = P.start, h = W.h(s.x, s.z); check('start stands on the dry causeway (0.3 to 1.2 m over the water)', h - WL > 0.3 && h - WL < 1.2, { x: r1(s.x), z: r1(s.z), h: r1(h), over: r1(h - WL) }); }
// the causeway: dry all along but its break; the break under the water
{ let dryN = 0, n = 0, gapLo = 1e9; for (let t = 0; t <= C.len; t += 1) { const p = along(t), h = W.h(p.x, p.z); const g = Math.abs(t - C.gap.at); if (g < C.gap.len / 2 - 1.5) gapLo = Math.min(gapLo, h - WL); else if (g > C.gap.len / 2 + 1) { n++; if (h > WL + 0.3) dryN++; } }   // (the break's ramps, 2.5 m either end, are neither)
  check('causeway dry but for its break', dryN === n, { len: r1(C.len), dry: dryN, of: n }); check('the break is under the water (wade)', gapLo < -0.2 && gapLo > -1.4, { gapDepth: r1(-gapLo) }); }
// the lighthouse's footing level and dry
{ const Lh = P.lighthouse; let lo = 1e9, hi = -1e9; for (let a = 0; a < 6.28; a += 0.3) for (const r of [0, 3, 6.9]) { const h = W.h(Lh.x + Math.sin(a) * r, Lh.z + Math.cos(a) * r); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  check('lighthouse footing level (within 0.3 m over its 6.9 m disc) and dry', hi - lo < 0.3 && lo > WL + 1, { x: r1(Lh.x), z: r1(Lh.z), y: r1(Lh.y), spread: r1(hi - lo), top: r1(Lh.y + 22.2) }); }
// the great altar's stack: level top, sheer, in the water, its spur broken
{ const G = P.great; let lo = 1e9, hi = -1e9; for (let a = 0; a < 6.28; a += 0.3) for (const r of [0, 4.7, 7.2]) { const h = W.h(G.x + Math.sin(a) * r, G.z + Math.cos(a) * r); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  check('great altar stack top level (dais 4.7 m round and more)', hi - lo < 0.2, { x: r1(G.x), z: r1(G.z), top: r1(G.base), over: r1(G.base - WL), spread: r1(hi - lo) });
  let foot = 0; for (let a = 0; a < 6.28; a += 0.2) { const h = W.h(G.x + Math.sin(a) * 15, G.z + Math.cos(a) * 15); if (h < WL) foot++; }
  check('stack stands in the sea (water round most of it 15 m out)', foot > 18, { wetOf32: foot, cliffAt: r1(Math.hypot(G.cliff.x - G.x, G.cliff.z - G.z)) });
  const ux = Math.sin(G.toCliff), uz = Math.cos(G.toCliff), gapMid = 9 + 4; const hg = W.h(G.x + ux * gapMid, G.z + uz * gapMid), hs = W.h(G.x + ux * (9 + 8 + 3), G.z + uz * (9 + 8 + 3));
  check('the arch is broken next to the stack (its gap well under the top)', hg < G.base - 8, { gapGround: r1(hg), spurGround: r1(hs), top: r1(G.base) }); }
// hamlets level, dry
for (const H of P.hamlets) { let lo = 1e9, hi = -1e9; for (let a = 0; a < 6.28; a += 0.3) for (const r of [0, 6, 11]) { const h = W.h(H.x + Math.sin(a) * r, H.z + Math.cos(a) * r); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  check(H.key + ' ground level and dry', hi - lo < 0.3 && lo > WL + 0.8, { x: r1(H.x), z: r1(H.z), y: r1(H.y), spread: r1(hi - lo) }); }
// the wreck in the shallows; the cave's floor; the ledge level; the road
{ const w = P.wreck, d = W.wlAt(w.x, w.z) - W.h(w.x, w.z); check('wreck spot in the shallows (0.3 to 1.3 m deep)', d >= 0.3 && d <= 1.3, { x: r1(w.x), z: r1(w.z), depth: r1(d) }); }
{ const c = P.cave, ux = Math.sin(c.yaw), uz = Math.cos(c.yaw), back = W.h(c.x + ux * (c.deep - 2), c.z + uz * (c.deep - 2)), side = W.h(c.x + ux * (c.deep - 2) + uz * 8, c.z + uz * (c.deep - 2) - ux * 8);
  check('sea cave: a cleft (its back low, its sides high)', back < WL + 1.5 && side > back + 8, { x: r1(c.x), z: r1(c.z), back: r1(back), side: r1(side) }); }
if (P.ledge) { const l = P.ledge; let lo = 1e9, hi = -1e9; for (let a = 0; a < 6.28; a += 0.3) for (const r of [0, 2.5]) { const h = W.h(l.x + Math.sin(a) * r, l.z + Math.cos(a) * r); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  check('puffin ledge: a level shelf 40 to 70 m up', hi - lo < 0.25 && l.y > 40 && l.y < 70, { x: r1(l.x), z: r1(l.z), y: r1(l.y), spread: r1(hi - lo) }); } else check('puffin ledge found', false, null);
{ const p = P.road.pts; let worst = 0; for (let i = 1; i < p.length; i++) worst = Math.max(worst, Math.abs(W.h(p[i].x, p[i].z) - W.h(p[i - 1].x, p[i - 1].z)) / Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z));
  check('cliff road no steeper than 1 in 2 along it', worst < 0.5, { steepest: +worst.toFixed(2), from: r1(p[0].h), to: r1(p[p.length - 1].h) }); }
check('Horncliff\'s ledge (step 4) found', !!P.horncliff, P.horncliff && { x: r1(P.horncliff.x), z: r1(P.horncliff.z), y: r1(P.horncliff.y) });
// camp altars
check('camp altars: 3 to 7, 100 m apart', camps.spots.length >= 3 && camps.spots.every(s => s.nearest >= 99), { n: camps.spots.length, spots: camps.spots.map(s => [s.id.slice(-1), r1(s.x), r1(s.z), r1(s.y), Math.round(s.nearest)]), first: camps.spots[0] && camps.spots[0].first ? { walk: r1(camps.spots[0].first.walk) } : 'not moved' });
res.P = { start: P.start, lighthouse: P.lighthouse, great: { x: P.great.x, z: P.great.z, base: P.great.base }, hamlets: P.hamlets, wreck: P.wreck, cave: P.cave, ledge: P.ledge, horncliff: P.horncliff, wrecklight: P.wrecklight, road: { from: P.road.pts[0], to: P.road.pts[P.road.pts.length - 1] } };
res.camps = camps.spots;
fs.writeFileSync(path.join(HERE, 'results-places.json'), JSON.stringify(res, null, 1));
const m = [['lighthouse', P.lighthouse.x, P.lighthouse.z], ['great altar', P.great.x, P.great.z], ...P.hamlets.map(h => ['hamlet', h.x, h.z]), ['wreck', P.wreck.x, P.wreck.z], ['cave', P.cave.x, P.cave.z], ...(P.ledge ? [['ledge', P.ledge.x, P.ledge.z]] : []), ['Horncliff', P.horncliff.x, P.horncliff.z], ['road', P.road.pts[0].x, P.road.pts[0].z], ...camps.spots.map(s => ['camp ' + s.id.slice(-1), s.x, s.z])];
fs.writeFileSync('/home/claude/work/stormwall/scratch/marks.json', JSON.stringify(m));
console.log(res.checks.filter(c => c.ok).length + ' of ' + res.checks.length + ' pass');
