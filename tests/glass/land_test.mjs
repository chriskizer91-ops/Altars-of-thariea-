// The Glass Desert, steps 1 to 3 (Dec 14, 2026): the land and its places in node, with no page (no 3D browser here).
//     node tests/glass/land_test.mjs            (writes tests/glass/results-land.json)
// The land is built as the page builds it (tools/glass/node_land.mjs marksInNode: Eleven Altars' world from glass_data.js
// and glass_place.js, the places' ground levelled by glass_marks.js), nothing drawn. Every spot the page uses is then
// read: on walkable ground (inside the sandstorm, not steep, above the old sea's floor), and at the height the page puts it.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { marksInNode } from '../../tools/glass/node_land.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), G = path.join(HERE, '..', '..', 'game', 'glass');
const FINDS = JSON.parse(fs.readFileSync(path.join(G, 'glass_finds.json'), 'utf8'));
const LV = JSON.parse(fs.readFileSync(path.join(G, 'glass_levels.json'), 'utf8'));
const L = await marksInNode();
const { W, P, marks } = L;
const checks = [], spots = {};
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); };
const r2 = v => Math.round(v * 100) / 100;
// walkable: inside the wall by `inside` m, slope under `slope`, ground above the land's lowest (7 m)
const walk = (name, x, z, { inside = 20, slope = 0.35, y = null, dy = 0.05 } = {}) => {
  const h = W.h(x, z), s = W.slopeAt(x, z), wd = W.wallDist(x, z);
  spots[name] = { x: r2(x), z: r2(z), h: r2(h), slope: r2(s), wall: r2(wd) };
  ok(`${name}: inside the sandstorm (${r2(wd)} m in), slope ${r2(s)}, ground ${r2(h)} m`, W.inside(x, z) && wd >= inside && s <= slope && h > 5 && h < 110, spots[name], { inside, slope });
  if (y != null) ok(`  ${name} stands on the ground (page's y ${r2(y)} vs ground ${r2(h)})`, Math.abs(y - h) <= dy, [y, h], dy);
};

ok(`the land builds in node (${L.ms} ms), ${W.N}x${W.N} cells, ${W.SIZE} m across`, W.SIZE > 1000 && L.ms < 60000, [W.SIZE, L.ms], 'built');
let lo = 1e9, hi = -1e9; for (let z = -W.HALF; z <= W.HALF; z += 10) for (let x = -W.HALF; x <= W.HALF; x += 10) if (W.inside(x, z)) { const h = W.h(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); }
ok(`inside the wall the ground runs ${r2(lo)} to ${r2(hi)} m (no holes, no towers)`, lo > 0 && hi < 120, [lo, hi], '0..120');

// ---------------------------------------------------------------- the start and the places
walk('start (where Noi\'s ship lands)', marks.start.x, marks.start.z, { y: marks.start.y, slope: 0.05 });
ok('the start is 42 m out from the caravan town, on the far side from the oasis', Math.abs(Math.hypot(marks.start.x - P.town.x, marks.start.z - P.town.z) - 42) < 6, r2(Math.hypot(marks.start.x - P.town.x, marks.start.z - P.town.z)), '~42');
walk('caravan town square', P.town.x, P.town.z, { slope: 0.08 });
walk('great altar (dry oasis)', P.altar.x, P.altar.z, { y: marks.great.y, slope: 0.02, inside: 40 });
walk('rite table of the two hourglasses', marks.tableAt.x, marks.tableAt.z, { y: marks.tableAt.y, slope: 0.02 });
ok('the rite table is 9.5 m out in front of the great altar and 4 m to the side (glass_layout.js OASIS), on the same flat oasis ground', Math.abs(Math.hypot(marks.tableAt.x - P.altar.x, marks.tableAt.z - P.altar.z) - Math.hypot(9.5, 4)) < 0.3 && Math.abs(marks.tableAt.y - marks.great.y) < 0.05, r2(Math.hypot(marks.tableAt.x - P.altar.x, marks.tableAt.z - P.altar.z)), r2(Math.hypot(9.5, 4)));
walk('the Old Burn (step 4: the Hourglass is marked on its floor)', P.burn.x, P.burn.z, { slope: 0.5 });
walk('the glass fields', P.fields.x, P.fields.z, { inside: 60 });
walk('the buried caravan', P.buried.x, P.buried.z, { inside: 60, slope: 0.15 });

// ---------------------------------------------------------------- the camp altars
const camps = marks.camps.spots;
ok(`${camps.length} camp altars (Eleven Altars' spreading at a third)`, camps.length === 7, camps.length, 7);
for (const c of camps) walk(c.id, c.x, c.z, { y: c.y, inside: 50, slope: 0.08, dy: 0.1 });
const near = Math.min(...camps.map(c => Math.hypot(c.x - marks.start.x, c.z - marks.start.z)));
ok(`the first camp altar is ${r2(near)} m from the landing (a short walk, as Home Isle)`, near > 30 && near < 120, near, '30..120');
let gap = 1e9; for (const a of camps) for (const b of [...camps, { x: P.altar.x, z: P.altar.z }]) if (a !== b) gap = Math.min(gap, Math.hypot(a.x - b.x, a.z - b.z));
ok(`no two altars closer than ${r2(gap)} m`, gap > 60, gap, '> 60');

// ---------------------------------------------------------------- the finds (as glass_growth.js placeAt)
const spotOf = k => (k === 'table' ? marks.tableAt : P[k]);
for (const f of [...FINDS.pieces, ...FINDS.gear]) {
  const id = f.item || f.gear;
  if (/^glass-camp-/.test(f.at)) { ok(`${id} lies on ${f.at}, which exists`, camps.some(c => c.id === f.at), f.at, 'a camp'); continue; }
  const S = FINDS.spots[f.at], q = spotOf(S.from); let x = q.x, z = q.z; const o = S.toward || S.away;
  if (o && S.out) { const t = spotOf(o), l = Math.hypot(t.x - x, t.z - z) || 1, k = (S.toward ? 1 : -1) * S.out / l; x += (t.x - x) * k; z += (t.z - z) * k; }
  walk(`${id} (${f.at})`, x, z, { slope: 0.6, inside: 30 });
}

// ---------------------------------------------------------------- the great altar's ring of holders and the witches' spots
{ const g = marks.great, n = LV.greatAltars.glass.holders, r = 7.5 - 1.4; let worst = 0;
  for (let i = 0; i < n; i++) { const d = (40 + (320 - 40) * i / (n - 1)) * Math.PI / 180, a = g.face + d; worst = Math.max(worst, Math.abs(W.h(g.x + Math.sin(a) * r, g.z + Math.cos(a) * r) - g.y)); }
  ok(`the ${n} candle holders' ring (r ${r} m) is on flat ground: worst ${r2(worst)} m from the altar's floor`, worst < 0.05, worst, '< 0.05');
  let wst = 0; for (const s of [-1, 1]) { const x = g.x + Math.sin(g.face) * 4.6 + Math.cos(g.face) * s * 1, z = g.z + Math.cos(g.face) * 4.6 - Math.sin(g.face) * s * 1; wst = Math.max(wst, Math.abs(W.h(x, z) - g.y)); }
  ok(`the witches' spots in front of the great altar are flat (${r2(wst)} m)`, wst < 0.05, wst, '< 0.05'); }

// ---------------------------------------------------------------- the way on (north-west, toward the Heartisle)
{ const g = marks.great, b = FINDS.wayOut.bearing * Math.PI / 180, dx = Math.sin(b), dz = -Math.cos(b); let d = 0, steep = 0, prev = W.h(g.x, g.z);
  while (d < 2000 && W.inside(g.x + dx * d, g.z + dz * d)) { d += 5; const h = W.h(g.x + dx * d, g.z + dz * d); steep = Math.max(steep, Math.abs(h - prev) / 5); prev = h; }
  ok(`walking the way on (bearing ${FINDS.wayOut.bearing}) from the great altar reaches the sandstorm in ${d} m`, d < 2000 && d > 20, d, '< 2000');
  ok(`  and the way is walkable (steepest ${r2(steep)} per metre)`, steep < 1.3, steep, '< 1.3 (Dec 21: the map\'s own slopes; tools/headless/walk.mjs walks it)'); }

// ---------------------------------------------------------------- the places don't stand in each other
{ const pl = [['town', P.town, 50], ['oasis', P.oasis, 30], ['burn', { x: P.burn.x, z: P.burn.z }, P.burn.r], ['fields', P.fields, 40], ['buried', P.buried, 12]];
  let clash = []; for (let i = 0; i < pl.length; i++) for (let j = i + 1; j < pl.length; j++) { const [a, A, ra] = pl[i], [b, B, rb] = pl[j]; if (Math.hypot(A.x - B.x, A.z - B.z) < ra + rb) clash.push(a + '/' + b); }
  ok('the five places do not overlap', clash.length === 0, clash, []); }
ok(`the places' models together stay modest: ${marks.tris} triangles (town, great altar, table, buried roof)`, marks.tris > 50000 && marks.tris < 200000, marks.tris, '< 200k');

const pass = checks.filter(c => c.pass).length;
fs.writeFileSync(path.join(HERE, 'results-land.json'), JSON.stringify({ when: new Date().toISOString(), pass, of: checks.length, spots, checks }, null, 1));
console.log(`\n${pass} of ${checks.length} passed`);
process.exit(pass === checks.length ? 0 : 1);
