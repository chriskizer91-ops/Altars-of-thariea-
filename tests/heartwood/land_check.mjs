// The Heartwood (Dec 14, 2026): the land checked in node, with no browser. The page's own land code (HeartWorld on Eleven
// Altars' RegionWorld, hw_place.js, hw_layout.js, the cut in hw_data.js) is bundled exactly as the page bundles it
// (tools/heartwood/plugin.mjs), and the land is built in node with only its drawing left out (sky, ground mesh, water
// sheet, grass, fireflies, the far land's picture: what needs a screen). Then every place the witches use is checked:
// on dry ground, not too steep, inside the wall, not inside a ruined house, at a sensible height, and the start can walk to
// each (a coarse walk over dry, not-too-steep ground).
//   node tests/heartwood/land_check.mjs            (writes tests/heartwood/results-land.json)
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const P = await import(path.join(REPO, 'tools', 'heartwood', 'plugin.mjs'));
P.makeGenerated();
const OUT = path.join('/home/claude/work/heartwood/gen', 'land_check.bundle.mjs');

// a screenless stand-in for the few browser things the land code touches while it builds
const ENTRY = `
import * as THREE from 'three';
import { HeartWorld } from './hw_world.js';
import { heartPlace } from './hw_place.js';
import DATA from './hw_data.js';
import { RULE, NUDGES } from './hw_layout.js';
export { THREE, HeartWorld, heartPlace, DATA, RULE, NUDGES };
`;
const fake = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'length' ? 0 : fake()), apply: () => fake(), construct: () => fake() });
const canvas = () => ({ width: 1, height: 1, style: {}, getContext: () => fake(), addEventListener() {}, toDataURL: () => '' });
globalThis.window = globalThis; globalThis.self = globalThis;
globalThis.location = { search: '', hash: '', href: 'file:///heartwood.html' };
globalThis.document = { createElement: canvas, createElementNS: canvas, addEventListener() {}, body: { appendChild() {} }, head: { appendChild() {} }, getElementById: () => null, querySelector: () => null };
globalThis.addEventListener = () => {}; globalThis.requestAnimationFrame = () => 0;
if (!globalThis.navigator) globalThis.navigator = { userAgent: 'node' };
globalThis.Image = class { set src(v) { this._s = v; } addEventListener() {} };

const r = await P.esbuild.build({
  stdin: { contents: ENTRY, resolveDir: P.LAND, loader: 'js' }, nodePaths: [path.join(P.WORK, 'node_modules')],
  bundle: true, format: 'esm', platform: 'neutral', write: false, target: 'es2020', logLevel: 'error',
  plugins: [P.altarsPlugin({ items: path.join(HERE, 'stub_items.js'), noCreatures: true })], mainFields: ['module', 'main'],
});
fs.writeFileSync(OUT, r.outputFiles[0].text);
const M = await import(pathToFileURL(OUT).href + '?t=' + Date.now());
const { THREE, HeartWorld, heartPlace, DATA } = M;

// the drawing that needs a screen, left out (the land's numbers do not depend on it)
for (const k of ['makeSky', 'makeTerrain', 'makeWater', 'makeFireflies', 'makeGrass']) HeartWorld.prototype[k] = function () {};
HeartWorld.prototype.farLand = async function () {};
// the page's Laptop setting (hw_play.js PRESETS.laptop, as Mirrormere's)
const Q = { terrainSeg: 1023, grassNear: 6500, grassFar: 1200, grassR0: 38, grassR1: 125, flowers: 280, flowerR: 70, treeD: [55, 200, 540], smallD: 70, fireflies: 2200, caps: [2500, 14000, 32000], detail: { leaves: 160, strands: 360, whorls: 13, needles: 10, capRings: 18, capSeg: 44, fernLeaflets: 10, bushLeaves: 220 }, bloom: true, pr: 1, fog: 0.0021 };
const scene = new THREE.Scene();
const t0 = Date.now();
// (for trying the search's numbers without changing the file: HW_RULE='{"lesserSlope":0.25}')
if (process.env.HW_RULE) Object.assign(M.RULE, JSON.parse(process.env.HW_RULE));
const W = new HeartWorld(scene, Q, DATA, heartPlace(DATA, Q));
await W.build(async () => {});
W.chunks = [];      // (the ground's mesh pieces: not made here, so the pads under the camp altars change only the heights)
const S = await W.chapterLand(async () => {}, 'laptop');
const buildS = (Date.now() - t0) / 1000;

// ---------------------------------------------------------------- the checks
const out = { when: new Date().toISOString(), buildSeconds: +buildS.toFixed(1), frame: W.SIZE, half: W.HALF, sites: W.sites.map(s => ({ name: s.name, x: +s.x.toFixed(1), z: +s.z.toFixed(1), r: s.r, h: +W.h(s.x, s.z).toFixed(2) })), places: [], fails: [] };
const slope = (x, z, d = 2) => Math.max(Math.abs(W.h(x + d, z) - W.h(x - d, z)), Math.abs(W.h(x, z + d) - W.h(x, z - d))) / (2 * d);
// a spot the ruins' walls push a witch more than a metre off (the place's own collide, as the page's world.collide calls it;
// the trees' trunks are left out of the 4 m walk: a witch slides round a trunk)
const inHouse = (x, z) => { const p = { x, y: W.h(x, z), z }; W.place.collide(W, p, 0.35); return Math.hypot(p.x - x, p.z - z) > 1; };
const wall = (x, z) => W.wallDist(x, z);
const dry = (x, z) => W.h(x, z) - W.wlAt(x, z);
function check(name, p, o = {}) {
  if (!p) { out.fails.push(name + ': not found'); out.places.push({ name, found: false }); return; }
  const h = W.h(p.x, p.z), rec = { name, x: +p.x.toFixed(1), z: +p.z.toFixed(1), h: +h.toFixed(2), aboveWater: +dry(p.x, p.z).toFixed(2), slope: +slope(p.x, p.z).toFixed(3), wallIn: +wall(p.x, p.z).toFixed(1), inHouse: inHouse(p.x, p.z) };
  const why = [];
  if (!(o.water) && rec.aboveWater < (o.dry ?? 0.4)) why.push(`under or at the water (${rec.aboveWater} m above it)`);
  if (rec.slope > (o.slope ?? 0.45)) why.push(`steep (${rec.slope})`);
  if (rec.wallIn < (o.wall ?? 20)) why.push(`too near the wall (${rec.wallIn} m)`);
  if (!o.house && rec.inHouse) why.push('inside a ruin wall or a trunk');
  if (!(h > -30 && h < 140)) why.push(`odd height ${h}`);
  rec.ok = !why.length; if (why.length) { rec.why = why; out.fails.push(name + ': ' + why.join(', ')); }
  out.places.push(rec);
}
check('start (the witches, by the landing)', W.SPAWN);
check('landing (Noi\'s airship)', S.landing);
check('great altar', S.great);
check('the oldest oak', S.oak, { slope: 0.6 });
check('the cut trunk (Rite of the Rings)', S.rings);
check('the town gate', S.gate, { slope: 0.6, house: true });
check('the hollow giant', S.hollow, { slope: 0.6 });
check('the fallen belfry (the Knell\'s spot, step 4)', S.knellSpot);
check('the root arch (outside foot)', S.arch && S.arch.foot, { slope: 0.6 });
check('the root arch (inside)', S.arch && S.arch.inner);
if (S.bridge) { check('root bridge end a', S.bridge.a, { slope: 0.8 }); check('root bridge end b', S.bridge.b, { slope: 0.8 }); }
(S.trees || []).forEach((t, i) => check(`Rootway tree ${i + 1}`, t, { slope: 0.6 }));
(S.lesser || []).forEach((l, i) => check(`camp altar ${i + 1} (${l.id})`, l, { slope: 0.25 }));
out.lesserCount = (S.lesser || []).length; out.landPool = S.landPool;
// Altars (step 4): where the beasts live (hw_layout.js, Eleven Altars' own search at a third): each spot on dry ground inside the wall
out.beasts = {};
for (const k of ['herds', 'owls', 'badgers', 'boars', 'sapwights', 'calm']) { out.beasts[k] = (S[k] || []).length; (S[k] || []).forEach((p, i) => check(`beasts: ${k} ${i + 1}`, p, { slope: 0.6, wall: 15 })); }
check('beasts: the old grey badger', S.oldBadger, { slope: 0.6, house: true });
check('beasts: the Elder Hart (inside the ring)', S.hart);
// two places must not sit on each other
const named = [['great altar', S.great], ['the cut trunk', S.rings], ['the oldest oak', S.oak], ['the hollow giant', S.hollow], ['landing', S.landing], ...(S.lesser || []).map((l, i) => [`camp altar ${i + 1}`, l])];
for (let i = 0; i < named.length; i++) for (let j = i + 1; j < named.length; j++) { const a = named[i][1], b = named[j][1]; if (!a || !b) continue; const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < 6) out.fails.push(`${named[i][0]} and ${named[j][0]} are ${d.toFixed(1)} m apart`); }
// the ring of the oldest trees keeps out of the walled town and the chapel
if (S.ring) for (const s of W.sites) if (!/belfry/i.test(s.name)) { const d = Math.hypot(S.ring.x - s.x, S.ring.z - s.z); out.places.push({ name: `ring to ${s.name}`, metres: +d.toFixed(1), needs: S.ring.r + s.r }); if (d < S.ring.r + s.r * 0.6) out.fails.push(`the ring of the oldest trees runs into ${s.name} (${d.toFixed(1)} m between centres)`); }
// can the start walk to each place: a coarse walk (4 m steps) inside the wall, over dry ground or water shallow enough to wade
// (the page's stepWitch: a witch on her feet does not walk into water deeper than 0.9 m; she climbs any slope). A second
// walk keeps off ground steeper than 1.2 (50 degrees: hw_layout.js GENTLE), to say how much of the land is reached without a scramble; it is
// reported, not a failure. The ring of the oldest trees is not in this walk (its inside is entered by the root arch).
{
  const G = 4, N = Math.ceil(W.SIZE / G), H0 = W.HALF, idx = (x, z) => Math.floor((z + H0) / G) * N + Math.floor((x + H0) / G);
  const walk = (gentle) => {
    const ok = new Uint8Array(N * N); let nOk = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -H0 + (i + 0.5) * G, z = -H0 + (j + 0.5) * G; if (wall(x, z) > 4 && dry(x, z) > -0.9 && (!gentle || slope(x, z, 2) < 1.2) && !inHouse(x, z)) { ok[j * N + i] = 1; nOk++; } }
    const seen = new Uint8Array(N * N), q = [idx(W.SPAWN.x, W.SPAWN.z)]; seen[q[0]] = 1;
    while (q.length) { const k = q.pop(), i = k % N, j = (k / N) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N || b >= N) continue; const kk = b * N + a; if (!seen[kk] && ok[kk]) { seen[kk] = 1; q.push(kk); } } }
    let nSeen = 0; for (const v of seen) nSeen += v;
    return { seen, cells: nOk, reached: nSeen, share: +(nSeen / Math.max(1, nOk)).toFixed(3) };
  };
  const A = walk(false), B = walk(true);
  out.walk = { cells: A.cells, reached: A.reached, share: A.share, gentle: { cells: B.cells, reached: B.reached, share: B.share } };
  const at = (seen, p) => { const i0 = Math.floor((p.x + H0) / G), j0 = Math.floor((p.z + H0) / G); for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const a = i0 + di, b = j0 + dj; if (a >= 0 && b >= 0 && a < N && b < N && seen[b * N + a]) return true; } return false; };
  for (const p of out.places) if (p.x != null) { p.walkable = at(A.seen, p); p.gentle = at(B.seen, p); if (!p.walkable && !p.inRing) out.fails.push(`${p.name}: the start cannot walk there`); }
}
out.ok = out.fails.length === 0;
out.ruins = W.ruins ? { houses: (W.ruins.houses || []).length, walls: (W.ruins.walls || []).length } : null;
out.wall = { tris: W.stats && W.stats.wall };
out.knell = S.knellSpot;
out.S = JSON.parse(JSON.stringify({ landing: S.landing, great: S.great, rings: S.rings, oak: S.oak, gate: S.gate, hollow: S.hollow, ring: S.ring, arch: S.arch, trees: S.trees, lesser: S.lesser, bridge: S.bridge, knell: S.knellSpot, hart: S.hart, herds: S.herds, owls: S.owls, badgers: S.badgers, boars: S.boars, sapwights: S.sapwights, oldBadger: S.oldBadger, calm: S.calm }, (k, v) => (typeof v === 'number' ? +v.toFixed(2) : v)));
fs.writeFileSync(path.join(HERE, 'results-land.json'), JSON.stringify(out, null, 1));
for (const p of out.places) console.log((p.ok === false ? 'FAIL ' : '  ok ') + p.name + (p.h != null ? `  h ${p.h} above water ${p.aboveWater} slope ${p.slope} wall ${p.wallIn}${p.walkable === false ? ' NOT WALKABLE' : p.gentle === false ? ' (only by a scramble)' : ''}` : p.metres != null ? `  ${p.metres} m (ring + site ${p.needs})` : ''));
console.log('walk', out.walk, 'camp altars', out.lesserCount, 'build', out.buildSeconds, 's');
console.log(out.ok ? 'LAND OK' : 'LAND FAILS:\n  ' + out.fails.join('\n  '));
process.exit(out.ok ? 0 : 1);
