// node: where the Stormwall's animals live (storm_beasts.js sitesOf), on the land as the page lays it: every animal on
// ground its kind may stand on (Eleven Altars' Beasts.ok: 70 m inside the wind, land/shore/fly), none on a place.
// node tests/stormwall/beast_sites.mjs   (writes tests/stormwall/results-beast-sites.json)
import path from 'path';
import fs from 'fs';
import './node_env.mjs';
import { bundle } from './bundle_node.mjs';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const out = await bundle(path.join(HERE, 'beast_entry.js'), '/home/claude/work/stormwall/scratch/beast_node.mjs');
const L = await import(out); const W = await L.buildLand();
const { P, camps } = await L.layPlaces(W);
const res = { checks: [] }, r1 = v => +v.toFixed(1);
const check = (name, ok, got) => { res.checks.push({ name, ok: !!ok, got }); console.log((ok ? 'PASS ' : 'FAIL ') + name + '  ' + JSON.stringify(got).slice(0, 400)); };
for (const phone of [false, true]) {
  const S = L.sitesOf(W, P, phone), K = L.KINDS, all = S.all;
  const ok = (sp, x, z) => { const k = K[sp], h = W.h(x, z), wl = W.wlAt(x, z); if (W.wallDist(x, z) < 70) return false; if (k.ground === 'land') return h > wl - 0.25; if (k.ground === 'shore') return h > wl - 1.1; return true; };
  const bad = all.filter(a => !ok(a.sp, a.x, a.z));
  check(`${phone ? 'phone' : 'laptop'}: every animal on ground its kind may stand on`, !bad.length, { n: all.length, bad: bad.map(a => `${a.sp}@${Math.round(a.x)},${Math.round(a.z)}`) });
  const kinds = {}; for (const a of all) kinds[a.sp] = (kinds[a.sp] || 0) + 1;
  check(`${phone ? 'phone' : 'laptop'}: every kind of the Stormwall lives somewhere`, Object.keys(K).every(k => kinds[k]), kinds);
  check(`${phone ? 'phone' : 'laptop'}: Horncliff on his ledge (within 15 m of the north headland's highest ground, 72 m inside the wind)`, S.horncliff && Math.hypot(S.horncliff.x - P.horncliff.x, S.horncliff.z - P.horncliff.z) < 15, { at: S.horncliff, ledge: { x: P.horncliff.x, z: P.horncliff.z } });
  const camp = camps.spots, near = all.filter(a => !K[a.sp].great && camp.some(c => Math.hypot(a.x - c.x, a.z - c.z) < 12));
  check(`${phone ? 'phone' : 'laptop'}: none on a camp altar (12 m)`, !near.length, near.map(a => a.sp));
  if (!phone) res.sites = all.map(a => ({ sp: a.sp, x: r1(a.x), z: r1(a.z), cursed: a.cursed, where: a.where }));
}
fs.writeFileSync(path.join(HERE, 'results-beast-sites.json'), JSON.stringify(res, null, 1));
console.log(`${res.checks.filter(c => c.ok).length} of ${res.checks.length}`);
