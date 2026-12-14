// Harvest Downs: the land built in node, with no browser (Dec 14, 2026). The page's own land code (game/harvest/
// harvest_world.js, harvest_place.js, harvest_layout.js, and Eleven Altars' RegionWorld under them) is bundled the way the
// page bundles it (tools/harvest/plugin.mjs) and run here with the drawing left out (no WebGL: the pictures for the ground
// are not read, the far land is not built). Then every place is checked on the land's own height function:
//   - the start, the camp altars, the great altar, the barrows, the ford, the uncut field stand on walkable, dry ground
//     at sensible heights, inside the wall (and out of its wind where they must be)
//   - the camp altars follow the spreading rule (flat, dry, apart, the first near the start)
//   - the river: deep enough to swim, the ford knee deep; the current carries a swimmer back
// Writes tests/harvest/results-land-node.json and prints a summary; exits 1 on a failed check.
//   node tests/harvest/land_node.mjs [--keep]   (--keep: also write the land's heights for tools/harvest/land_picture.py)
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const { altarsPlugin, WORK, LAND } = await import(path.join(REPO, 'tools', 'harvest', 'plugin.mjs'));
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const SCR = '/home/claude/work/harvest/scratch'; fs.mkdirSync(SCR, { recursive: true });
const OUTJS = path.join(SCR, 'land_node.bundle.mjs');
await esbuild.build({
  stdin: { contents: "export * as THREE from 'three'; export { HarvestWorld, SHAPE, HWIND } from './harvest_world.js'; export { harvestPlace } from './harvest_place.js'; export { default as DATA } from './harvest_data.js'; export * as LAYOUT from './harvest_layout.js'; export { U, WL } from 'ea/world.js'; export { WALL, WIND } from 'ea/regions/region.js';", resolveDir: LAND, loader: 'js' },
  nodePaths: [path.join(WORK, 'node_modules')], bundle: true, format: 'esm', platform: 'node', write: true, outfile: OUTJS, logLevel: 'error',
  plugins: [altarsPlugin({ stubTextures: true })],
});
// the browser bits the land code touches while it is built (nothing is drawn)
globalThis.self = globalThis; globalThis.window = globalThis;
const ctx2d = () => new Proxy({ getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), measureText: () => ({ width: 10 }) }, { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {} })), set: () => true });
const el = () => ({ style: {}, width: 1, height: 1, getContext: () => ctx2d(), addEventListener() {}, appendChild() {}, setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} } });
globalThis.document = { createElement: el, createElementNS: el, querySelector: () => null, getElementById: () => null, body: el() };
globalThis.location = { search: '', hash: '', href: 'http://x/' }; globalThis.matchMedia = () => ({ matches: false });
globalThis.requestAnimationFrame = () => 0; globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.devicePixelRatio = 1;
const M = await import(pathToFileURL(OUTJS).href);
const { THREE, HarvestWorld, harvestPlace, DATA, LAYOUT, WALL, WIND } = M;
THREE.TextureLoader.prototype.load = function () { return new THREE.Texture(); };
const Q = { terrainSeg: 1023, grassNear: 6500, grassFar: 1200, grassR0: 38, grassR1: 125, flowers: 280, flowerR: 70, treeD: [55, 200, 540], smallD: 70, fireflies: 2200, caps: [2500, 14000, 32000], detail: { leaves: 160, strands: 360, whorls: 13, needles: 10, capRings: 18, capSeg: 44, fernLeaflets: 10, bushLeaves: 220 }, bloom: true, pr: 1, fog: 0.0021, keepNear: 0.85, keepFar: 0.55, cap: 'off' };
const t0 = Date.now(), scene = new THREE.Scene();
const world = new HarvestWorld(scene, Q, DATA, harvestPlace(DATA, Q));
world.farLand = async () => { world.farSkipped = true; };      // (needs the map's pictures decoded: browser only)
const steps = []; const prog = async (m) => { steps.push(m); };
await world.build(prog);
const P = await world.chapterLand(prog, 'laptop');
const buildS = (Date.now() - t0) / 1000;

// ---------------------------------------------------------------- the checks
const W = world, r1 = v => Math.round(v * 100) / 100, checks = [];
const check = (name, ok, got) => { checks.push({ name, ok: !!ok, got }); };
const slope = (x, z, r = 2) => Math.max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => Math.abs(W.h(x + a, z + b) - W.h(x, z)) / r));
const dry = (x, z, foot = 3) => { let lo = 1e9; for (let a = 0; a < 6.283; a += 0.785) for (const r of [0, foot]) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; lo = Math.min(lo, W.h(px, pz) - W.wlAt(px, pz)); } return lo; };
const hs = []; for (let z = -W.HALF; z < W.HALF; z += 8) for (let x = -W.HALF; x < W.HALF; x += 8) if (W.wallDist(x, z) > WALL.stop) hs.push(W.h(x, z));
hs.sort((a, b) => a - b); const inside = { lo: r1(hs[0]), hi: r1(hs[hs.length - 1]), mid: r1(hs[hs.length >> 1]) };
const spot = (name, p, o = {}) => {
  const h = W.h(p.x, p.z), wd = W.wallDist(p.x, p.z), s = slope(p.x, p.z), d = dry(p.x, p.z, o.foot ?? 3), wind = W.windAt(p.x, p.z).s;
  const got = { x: r1(p.x), z: r1(p.z), h: r1(h), wallDist: r1(wd), slope: r1(s), dryBy: r1(d), wind: r1(wind) };
  check(name + ': inside the wall', wd > WALL.stop + 1, got);
  check(name + ': dry ground (' + (o.foot ?? 3) + ' m round)', d > (o.dry ?? 0.5), got);
  check(name + ': walkable slope (under ' + (o.slope ?? 0.35) + ')', s < (o.slope ?? 0.35), got);
  check(name + ': height inside the vale\'s range', h >= inside.lo - 1 && h <= inside.hi + 3, got);
  if (o.calm !== false) check(name + ': out of the wall\'s wind', wind < 0.01, got);
  return got;
};
const at = {};
at.start = spot('start (Noi\'s ship)', P.start, { slope: 0.15 });
at.great = spot('great altar (the horse\'s eye)', P.great, { slope: 0.1, foot: 6 });
P.barrows.forEach((b, i) => { at['barrow' + (i + 1)] = spot('barrow ' + (i + 1), b, { slope: 0.6, foot: 0 }); });
if (P.uncut) at.uncut = spot('the uncut field (the Scythe; the Gleaner in step 4)', P.uncut, { slope: 0.3 });
check('the uncut field found (a wheat field of 2000 m2 or more)', !!P.uncut, P.uncut && { area: P.uncut.area });
check('the great altar is on the highest ground of the vale (top 5%)', W.h(P.great.x, P.great.z) >= hs[Math.floor(hs.length * 0.95)] - 0.5, { h: r1(W.h(P.great.x, P.great.z)), p95: r1(hs[Math.floor(hs.length * 0.95)]) });
check('the chalk horse fitted on the great altar\'s down', !!P.horse, P.horse && { scale: P.horse.scale, side: P.horse.side, w: r1(P.horse.w) });
if (P.horse) { let lo = 1e9, hi = 0, n = 0; for (const L of P.horse.strokes) for (const p of L) { n++; lo = Math.min(lo, W.h(p.x, p.z) - W.wlAt(p.x, p.z)); hi = Math.max(hi, slope(p.x, p.z)); }
  check('the chalk horse lies on dry open ground (every point of its strokes)', lo > 1, { points: n, lowestOverWater: r1(lo), steepest: r1(hi) }); }
check('three barrows on the high ground', P.barrows.length === 3, P.barrows.length);
// the camp altars (harvest_layout.js CAMP)
const C = W.camps, CR = LAYOUT.CAMP;
check('camp altars: between 3 and 7 found', C.spots.length >= 3 && C.spots.length <= 7, { n: C.spots.length, flatDryLand: C.land, keptOffPlaces: C.pool });
C.spots.forEach((s, i) => { at[s.id] = spot('camp altar ' + (i + 1), s, { slope: CR.slope + 0.04, foot: CR.foot, dry: CR.dry - 0.05 }); });
check('camp altars: the first within 60 m of the start', C.spots.length && C.spots[0].fromStart < 60, C.spots[0] && r1(C.spots[0].fromStart));
check('camp altars: at least ' + r1(CR.gap) + ' m apart', C.spots.every(s => s.nearest >= CR.gap - 0.01), C.spots.map(s => r1(s.nearest)));
// the river and the ford
let deepest = 0, wet = 0; for (let z = -W.HALF; z < W.HALF; z += 4) for (let x = -W.HALF; x < W.HALF; x += 4) { const d = W.wlAt(x, z) - W.h(x, z); if (d > 0) { wet++; deepest = Math.max(deepest, d); } }
check('water to swim: some of it deeper than 0.9 m (the swimming depth)', deepest > 0.9, { deepest: r1(deepest), wetSquares4m: wet });
if (P.ford) {
  let worst = 0, n = 0; const F = P.ford;
  for (let t = -F.span / 2; t <= F.span / 2; t += 0.5) { const x = F.x + F.out.x * t, z = F.z + F.out.z * t, d = W.wlAt(x, z) - W.h(x, z); n++; worst = Math.max(worst, d); }
  check('the ford: knee deep or shallower all the way across (under 0.9 m: walked, not swum)', worst < 0.9, { deepestOnTheLine: r1(worst), points: n, span: r1(F.span) });
  const dBear = Math.abs(((F.bearing - F.want) * 180 / Math.PI + 540) % 360 - 180);
  check('the ford: toward the Stormwall from the vale\'s middle (within 30 degrees)', dBear < 30, { offBy: r1(dBear) });
} else check('the ford found', false, null);
// the current: a swimmer in the river's deep water is carried back toward the vale
{ let best = null; find: for (let z = -W.HALF; z < W.HALF; z += 3) for (let x = -W.HALF; x < W.HALF; x += 3) { if (W.h(x, z) < W.wlAt(x, z) - 1.2 && W.shapeAt(x, z).water) { const d = W.edgeD(x, z); if (d > 0.91 && d < 0.96) { best = { x, z }; break find; } } }
  if (best) { const p = { ...best }, w0 = W.wallDist(p.x, p.z); let push = 0; for (let i = 0; i < 30; i++) push = Math.max(push, W.current(p, 1 / 30)); check('the river\'s current carries a swimmer back toward the vale', W.wallDist(p.x, p.z) > w0 && push > 0.5, { from: r1(w0), to: r1(W.wallDist(p.x, p.z)), push: r1(push) }); }
  else check('the river\'s current: a deep river spot found to test', false, null); }
// nothing grows on the places
{ let left = 0; for (const [n, K] of Object.entries(W.kinds)) { if (/^(barn|windmill|farmhouse|farmroof|yardwall|lily|reed)$/.test(n)) continue; for (const a of K.cells) for (const i of a) { const x = K.pos[i * 4], z = K.pos[i * 4 + 2]; if (W.keepOff(x, z)) left++; } }
  check('nothing grows on the places (trees, hedges, rocks off the great altar, barrows, ford, start, the horse)', left === 0, { left }); }
// the places apart from each other and from the farms
const pts = [['start', P.start], ['great', P.great], ...P.barrows.map((b, i) => ['barrow' + (i + 1), b]), ...C.spots.map(s => [s.id, s])];
let close = []; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const d = Math.hypot(pts[i][1].x - pts[j][1].x, pts[i][1].z - pts[j][1].z); if (d < 14) close.push([pts[i][0], pts[j][0], r1(d)]); }
check('no two places within 14 m of each other', close.length === 0, close);
const farmHit = pts.filter(([, p]) => W.sites.some(t => Math.hypot(p.x - t.x, p.z - t.z) < t.r));
check('no place on a farm\'s yard', farmHit.length === 0, farmHit.map(a => a[0]));

const ok = checks.every(c => c.ok);
const res = { when: new Date().toISOString(), buildSeconds: buildS, frame: r1(W.SIZE), deep: r1(W.deep), middle: { x: r1(W.middle.x), z: r1(W.middle.z) }, insideHeights: inside,
  places: W.summary(), shaped: Object.fromEntries(Object.entries(W.shaped).map(([k, v]) => [k, v])), at, kinds: Object.fromEntries(Object.entries(W.kinds).map(([k, K]) => [k, K.items.length])), checks, passed: checks.filter(c => c.ok).length, failed: checks.filter(c => !c.ok).length };
fs.writeFileSync(path.join(HERE, 'results-land-node.json'), JSON.stringify(res, null, 1));
if (process.argv.includes('--keep')) {
  const n = 512, a = new Float32Array(n * n * 3); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = -W.HALF + (i + 0.5) / n * W.SIZE, z = -W.HALF + (j + 0.5) / n * W.SIZE, k = (j * n + i) * 3; a[k] = W.h(x, z); a[k + 1] = W.wlAt(x, z); a[k + 2] = W.wallDist(x, z); }
  fs.writeFileSync(path.join(SCR, 'land.f32'), Buffer.from(a.buffer)); fs.writeFileSync(path.join(SCR, 'land.json'), JSON.stringify({ n, half: W.HALF, places: W.summary(), horse: P.horse && P.horse.strokes.map(L => L.map(p => [r1(p.x), r1(p.z)])), barrowsR: P.barrows.map(b => b.r) }));
}
for (const c of checks) if (!c.ok) console.log('FAILED', c.name, JSON.stringify(c.got));
console.log(`land built in ${buildS.toFixed(1)} s; ${res.passed} checks passed, ${res.failed} failed`);
console.log(JSON.stringify(W.summary(), null, 0).slice(0, 2500));
process.exit(ok ? 0 : 1);
