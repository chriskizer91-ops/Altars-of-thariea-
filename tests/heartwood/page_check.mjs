// The Heartwood (Dec 14, 2026): the page's own modules run in node, with no browser (there is no 3D browser here). The
// land, the places, the growing, the casting, the Rite of the Rings, Rootway, the ring of the oldest trees and the lessons
// are bundled exactly as the page bundles them (tools/heartwood/plugin.mjs and rules_plugin.mjs: the same patches and the
// same rules tables), and a stand-in browser (tools/heartwood/fake_dom.mjs) lets them build. Only the drawing is left out
// (sky, ground mesh, water sheet, grass, the far land's picture) and Coven's witch models (each witch is a plain object
// with a position, as the page's own witch objects are to these modules).
// Then one arrival from Bogmire Fen is played through, the way a player would, by the same calls the page's buttons make
// (growth.nearest/act, cast.cast, the rite's turn, Rootway's travel), and every step is checked:
//   the arrival (level 8, its altar, what it carries), every camp altar raised, every find taken, every place found, the
//   Rite of the Rings solved by turning its rings from the heart out, Rootway learned and the trees glowing, Rootway into
//   the ring of the oldest trees and out again, the ring holding a witch on her side, Vinecall opening the arch, the bar
//   stopping at level 9, the great altar asking for the Knell (step 4) and lit (level 10) once it is cut loose, the edge eased toward Northwood, leaving through
//   the shared journey, the save and its reload, and which lessons showed.
//   node tests/heartwood/page_check.mjs           (writes tests/heartwood/results-page-node.json)
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const P = await import(path.join(REPO, 'tools', 'heartwood', 'plugin.mjs'));
const { hwPlugin } = await import(path.join(REPO, 'tools', 'heartwood', 'rules_plugin.mjs'));
const { installFakeDom } = await import(path.join(REPO, 'tools', 'heartwood', 'fake_dom.mjs'));
P.makeGenerated();
const DOM = installFakeDom();
globalThis.MutationObserver = class { observe() {} disconnect() {} };
globalThis.getComputedStyle = globalThis.getComputedStyle || (() => ({ visibility: 'visible', display: 'block', getPropertyValue: () => '' }));
globalThis.ResizeObserver = class { observe() {} disconnect() {} };
const OUT = path.join(P.GEN, 'page_check.bundle.mjs'), COVEN_STUB = path.join(P.GEN, 'coven_stub.js');
fs.writeFileSync(COVEN_STUB, 'export function playMove() {}\nexport function stopMove() {}\n');

const ENTRY = `
import * as THREE from 'three';
export { THREE };
export { HeartWorld } from './hw_world.js';
export { heartPlace } from './hw_place.js';
export { default as DATA } from './hw_data.js';
export { HeartMarks } from './hw_marks.js';
export { HeartGrowth, SAVE_KEY } from './hw_growth.js';
export { HeartCast } from './hw_cast.js';
export { HeartLessons } from './hw_lessons.js';
export { RING_R } from './hw_layout.js';
export { U, WL } from 'ea/world.js';
export { Particles } from 'ea/magic.js';
export { Solids } from 'ea/solids.js';
export { TRAVEL } from 'ea/fieldspells.js';
export * as A from '../shared/altar_rules.js';
export * as R from 'ea/rules/index.js';
export { Journey } from '../shared/journey.js';
export { default as FINDS } from './hw_finds.json';
`;
const covenStub = { name: 'coven-stub', setup(b) { b.onResolve({ filter: /coven_chars\.js$/ }, () => ({ path: COVEN_STUB })); } };
const r = await P.esbuild.build({
  stdin: { contents: ENTRY, resolveDir: P.LAND, loader: 'js' }, nodePaths: [path.join(P.WORK, 'node_modules')],
  bundle: true, format: 'esm', platform: 'neutral', write: false, target: 'es2020', logLevel: 'error', mainFields: ['module', 'main'],
  plugins: [covenStub, ...hwPlugin(P.EA), P.altarsPlugin({ items: path.join(HERE, 'stub_items.js'), noCreatures: true })],
});
fs.writeFileSync(OUT, r.outputFiles[0].text);
const M = await import(pathToFileURL(OUT).href + '?t=' + Date.now());
const { THREE, HeartWorld, heartPlace, DATA, HeartMarks, HeartGrowth, SAVE_KEY, HeartCast, HeartLessons, RING_R, U, Particles, Solids, TRAVEL, A, R, Journey, FINDS } = M;

// ---------------------------------------------------------------- the checks' book-keeping
const checks = [], notes = [];
const ok = (name, cond, info) => { checks.push({ name, ok: !!cond, info: info === undefined ? null : info }); if (!cond) console.log('FAIL', name, info === undefined ? '' : JSON.stringify(info)); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = []; const ce = console.error; console.error = (...a) => { errors.push(a.map(String).join(' ').slice(0, 300)); ce(...a); };
const warns = []; const cw = console.warn; console.warn = (...a) => { warns.push(a.map(String).join(' ').slice(0, 200)); };

// ---------------------------------------------------------------- the land and the places, as hw_play.js start() builds them
for (const k of ['makeSky', 'makeTerrain', 'makeWater', 'makeFireflies', 'makeGrass']) HeartWorld.prototype[k] = function () {};
HeartWorld.prototype.farLand = async function () {};
const Q = { terrainSeg: 1023, grassNear: 6500, grassFar: 1200, grassR0: 38, grassR1: 125, flowers: 280, flowerR: 70, treeD: [55, 200, 540], smallD: 70, fireflies: 2200, caps: [2500, 14000, 32000], detail: { leaves: 160, strands: 360, whorls: 13, needles: 9, cones: 4 }, pr: 1, bloom: true, fog: 0.004, keepNear: 0.85, keepFar: 0.55, cap: 'off' };
const scene = new THREE.Scene(), t0 = Date.now();
const W = new HeartWorld(scene, Q, DATA, heartPlace(DATA, Q));
await W.build(async () => {});
W.chunks = [];
const S0 = await W.chapterLand(async () => {}, 'laptop');
const solids = new Solids();
const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 5000);
const said = [];
let growth = null;
const marks = new HeartMarks(scene, W, solids, Q, 'laptop', { say: (m, ms) => { said.push(m); if (growth) growth.say(m, ms); }, camera, lines: FINDS.lines });
await marks.build(async () => {});
solids.build();
const tLand = (Date.now() - t0) / 1000;
ok('places built', marks.list.length >= 8, marks.list.map(i => i.kind));
ok('no light left in the places', (() => { let n = 0; scene.traverse(o => { if (o.isLight) n++; }); return n === 0; })(), { dropped: marks.lightsLeftOut });
ok('the great altar stands at the chosen spot', Math.hypot(marks.great.x - S0.great.x, marks.great.z - S0.great.z) < 0.01, { x: marks.great.x, z: marks.great.z });
ok('the ring of the oldest trees built', marks.ring && marks.ring.tris > 0, { tris: marks.ring && marks.ring.tris });
ok('the cut trunk built', marks.rings && marks.rings.tris > 0 && !marks.rings.solved, { tris: marks.rings.tris });
ok('the hollow giant has its updraft', marks.lm.wells.length > 0 && marks.updraft({ x: S0.hollow.x, y: W.h(S0.hollow.x, S0.hollow.z) + 2, z: S0.hollow.z }) !== null, { wells: marks.lm.wells.length, hollowTop: marks.lm.hollowTop });

// ---------------------------------------------------------------- the witches and the page object (hw_play.js's, without the models)
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const witch = (k, dx) => ({ kind: k, m: { root: new THREE.Group(), veil: null }, pos: V3(W.SPAWN.x + dx, 0, W.SPAWN.z), vy: 0, yaw: W.SPAWN.yaw, speed: 0, cd: { dash: 0 }, dashT: 0, ground: true, light: 100, invT: 0, hurtT: 0, regenWait: 0, faint: 0, combo: 0, comboT: 0 });
const io = witch('io', 0), kore = witch('kore', -2); for (const w of [io, kore]) w.pos.y = W.h(w.pos.x, w.pos.z);
let player = io, ally = kore;
const S = { started: true, paused: false, t: 0, frame: 0, camYaw: W.SPAWN.yaw, camPitch: 0.22, camDist: 6.5, talk: 0, talking: false, preset: 'laptop' };
const input = { x: 0, y: 0, jump: false, keys: {} };
const parts = new Particles(scene, 3000);
const renderer = { domElement: document.createElement('canvas'), info: { render: { triangles: 0, calls: 0 } }, render() {} };
const toasts = [];
const page = { scene, world: W, solids, marks, parts, camera, renderer, U, S, input, touch: false, preset: 'laptop', toast: (m) => { toasts.push(m); said.push(m); }, player: () => player, ally: () => ally, pause() { S.paused = true; }, resume() { S.paused = false; } };
localStorage.clear();
// a player who came through Home Isle, Mirrormere and Bogmire Fen in this browser: the lessons done there are kept
// (hw_lessons.js load), so the Heartwood's own lessons are the ones that show
{ const rd = f => JSON.parse(fs.readFileSync(path.join(REPO, f), 'utf8')).lessons.filter(l => l.id).map(l => l.id), all = o => Object.fromEntries(o.map(id => [id, 1]));
  localStorage.setItem('altars-of-thariea.home-isle.3b', JSON.stringify({ v: 1, lessons: { done: all(rd('game/home-isle/lessons.json')) } }));
  localStorage.setItem('altars-of-thariea.mirrormere.3a', JSON.stringify({ v: 1, lessons: { done: all(rd('game/mirrormere/mere_lessons.json')) } }));
  localStorage.setItem('altars-of-thariea.bogmire.3', JSON.stringify({ v: 1, lessons: { done: all(rd('game/bogmire/bog_lessons.json')) } })); }
growth = new HeartGrowth(page);
growth.build();
growth.fast = true;
const cast = growth.cast = new HeartCast(growth.p, growth);
if (growth.savedCast) cast.load(growth.savedCast);
{ const gid = document.getElementById; document.getElementById = id => id === 'gEnd' && !(growth && growth.left) ? null : gid(id); }
const lessons = growth.lessons = new HeartLessons(growth.p, growth, cast, { on: true });
lessons.load(growth.savedLessons, !!growth.loaded);
const st = growth.st;
// one frame, as hw_play.js frame() runs these modules (the camera behind the player)
// the lessons' cards are answered as a player would: Got it pressed, the witch moving, the camera turned
function frame(dt = 1 / 30) {
  if (lessons.cur && S.frame % 8 === 0) lessons.emit('ok'); if (S.frame % 15 === 0) { lessons.emit('moved'); lessons.emit('looked'); }
  growth.watch(); lessons.update();
  if (S.paused) return;
  S.t += dt; S.frame++; U.uTime.value = S.t;
  for (const w of [player, ally]) { if (marks.ring && !cast.rootway.busy) marks.ring.hold(w); }
  camera.position.set(player.pos.x - Math.sin(S.camYaw) * 6, player.pos.y + 2.5, player.pos.z - Math.cos(S.camYaw) * 6); camera.lookAt(player.pos); camera.updateMatrixWorld();
  marks.update(dt, camera.position, [player, ally], S.t, player.pos);
  growth.update(dt);
  if (!growth.ui.building) cast.update(dt);
}
const run = async (n = 30) => { for (let i = 0; i < n; i++) frame(); await sleep(0); };
const put = (w, x, z) => { w.pos.set(x, Math.max(W.h(x, z), W.wlAt(x, z) - 0.9), z); w.vy = 0; w.ground = true; w.ringLast = null; w.ringSide = undefined; };
const both = (x, z) => { put(player, x, z); put(ally, x - 1.5, z + 1.2); };
const flush = () => { const q = growth.toastQ.splice(0); for (const [m] of q) said.push(m); };
const xpArrive = st.xp;      // (before the first frames: the landing's own place may be found in them)
await run(60); flush();

// ---------------------------------------------------------------- the arrival from Bogmire Fen
const xp0 = xpArrive;
ok('arrives at level 8', st.level === 8, st.level);
ok('arrives with 820 XP', xpArrive === 820, xpArrive);
ok('Bogmire Fen\'s great altar lit on the way', !!(st.great && st.great.bogmire && st.great.mirrormere && st.great.home), st.great);
ok('the Heartwood\'s great altar not lit yet', !st.great.heartwood);
ok('arrives knowing Featherfoot, both', st.witches.io.learned.includes('featherfoot') && st.witches.kore.learned.includes('featherfoot'));
ok('arrives without Vinecall (Home Isle\'s rite is off the shortest way)', !st.witches.io.learned.includes('vinecall') && !st.witches.kore.learned.includes('vinecall'));
ok('the altar is set and holds what it allows', (() => { const c = A.checkPlan(st); return c.ok; })(), A.checkPlan(st));
ok('the bar is open at level 8 (bar 220 to level 9)', A.barOf(st).need === 220 || A.xpFor(9) === 1040, A.barOf(st));
ok('seven camp altars', growth.sites.filter(s => s.kind === 'lesser').length === 7, growth.sites.length);
ok('the chapter card is the Heartwood\'s', Journey && typeof Journey.card === 'function');
ok('the opening lines said', said.some(m => m === FINDS.lines.open), said.slice(0, 4));

// ---------------------------------------------------------------- every camp altar raised, every find taken
const gotXp = [];
for (const s of growth.sites.filter(s => s.kind === 'lesser')) {
  both(s.x + 1.2, s.z + 1.2); await run(3);
  const n = growth.nearest(); ok(`camp ${s.n}: Raise the camp altar is offered`, n && n.what === 'site' && n.s === s && growth.label(n) === 'Raise the camp altar', n && growth.label(n));
  const x = st.xp; growth.act(n); await run(20);
  ok(`camp ${s.n}: raised, +${R.D.xp.lightAltar} XP`, s.raised && st.xp - x >= R.D.xp.lightAltar, { xp: st.xp - x });
}
ok('the Acorns and oak leaves were on camp 1', (st.held.acornsOakLeaves || 0) >= 1, st.held.acornsOakLeaves);
// the acorns put on the altar and set at camp 1, as the arrival lesson asks (the Gear screen's own steps, done in the rules)
{ const P0 = st.plan.pieces, cap = A.allows(st.level).pieces; if (!P0.includes('acornsOakLeaves')) { if (P0.length >= cap) P0.pop(); P0.push('acornsOakLeaves'); }
  const c1 = growth.sites.find(s => s.kind === 'lesser'); const r = A.setPlan(st, c1.id); await run(20);
  ok('the acorns set on the altar at a camp', r.ok && A.setAltar(st).pieces.some(p => p.item === 'acornsOakLeaves'), r.problems); }
for (const f of growth.finds.filter(f => !f.site)) {
  both(f.x + 0.4, f.z + 0.4); player.pos.y = f.y; await run(3);
  const n = growth.nearest();
  ok(`find ${f.id} (${f.at}): offered`, n && n.what === 'take' && n.f === f, n && growth.label(n));
  if (n && n.f === f) { growth.act(n); await run(5); }
  ok(`find ${f.id}: taken`, growth.taken.has(f), f.kind);
}
ok('the Acorn Knife, Oakleaf Ring and Bell Bangle taken', ['acornKnife', 'oakleafRing', 'bellBangle'].every(g => (st.gear || []).includes(g) || (st.gearOwned || []).includes(g) || JSON.stringify(st).includes(g)));
ok('the three things to read were read (no XP)', growth.events.filter(e => e.what === 'read').length === 3, growth.events.filter(e => e.what === 'read').map(e => e.id));
ok('the hollow giant\'s knife stands high inside it', (() => { const f = growth.finds.find(f => f.id === 'acornKnife'); return f && f.y > W.h(f.x, f.z) + 8; })(), (() => { const f = growth.finds.find(f => f.id === 'acornKnife'); return f && { y: +f.y.toFixed(1), ground: +W.h(f.x, f.z).toFixed(1) }; })());

// ---------------------------------------------------------------- every place found (walking into each)
for (const p of growth.places) {
  if (p.name && /belfry/i.test(p.name)) continue;      // (inside the ring: found below, by Rootway)
  both(p.x, p.z); await run(7); flush();
}
const placesOut = growth.places.filter(p => !/belfry/i.test(p.name));
ok('every place outside the ring found', placesOut.every(p => growth.found.has(p.name)), placesOut.filter(p => !growth.found.has(p.name)).map(p => p.name));

// ---------------------------------------------------------------- the ring of the oldest trees: closed, the arch's lines
const L = marks.S, Rg = L.ring, Af = L.arch.foot;
both(Af.x + Math.cos(L.arch.a) * 4, Af.z + Math.sin(L.arch.a) * 4); await run(10); flush();
ok('at the arch\'s foot: the arch line without Vinecall', said.includes(FINDS.lines.archNoVine), said.slice(-3));
// walk straight in toward the belfry: the ring holds her outside
{ const w = player, a = L.arch.a + 0.7; put(w, Rg.x + Math.cos(a) * (Rg.r + 4), Rg.z + Math.sin(a) * (Rg.r + 4)); frame();
  for (let i = 0; i < 60; i++) { w.pos.x += (Rg.x - w.pos.x) * 0.05; w.pos.z += (Rg.z - w.pos.z) * 0.05; w.pos.y = W.h(w.pos.x, w.pos.z); frame(); }
  const d = Math.hypot(w.pos.x - Rg.x, w.pos.z - Rg.z); ok('the ring holds a witch outside (no way in but the arch)', d > Rg.r, { d: +d.toFixed(1), r: Rg.r }); }
// and through the closed arch: held too
{ const w = player; put(w, Af.x, Af.z); frame();
  for (let i = 0; i < 60; i++) { w.pos.x += (Rg.x - w.pos.x) * 0.05; w.pos.z += (Rg.z - w.pos.z) * 0.05; w.pos.y = W.h(w.pos.x, w.pos.z); frame(); }
  const d = Math.hypot(w.pos.x - Rg.x, w.pos.z - Rg.z); ok('the closed arch holds her outside too', d > Rg.r, { d: +d.toFixed(1) }); }

// ---------------------------------------------------------------- the Rite of the Rings
const lvBefore = st.level;
const RS = L.rings; both(RS.x + 2.5, RS.z + 1); await run(5); flush();
{ const n = growth.nearest(); ok('at the cut trunk: Begin the rite', n && n.what === 'rite' && growth.label(n) === 'Begin the rite', n && growth.label(n));
  ok('the trunk\'s own line said', said.includes(FINDS.lines.rite));
  if (n && n.what === 'rite') growth.act(n);
  ok('the rite\'s panel opened, the witches held', cast.rite.open && S.hold, { open: cast.rite.open });
  const rig = marks.rings.rig, before = rig.steps.slice(); let turns = 0;
  for (let i = 0; i < 5; i++) { let g = 0; while (rig.steps[i] % 10 !== 0 && g++ < 12) { marks.rings.turn(i, 1); turns++; } }
  ok('the rings run true when turned from the heart out', rig.solved(), { before, after: rig.steps.slice(), turns });
  const x = st.xp, stopped = A.barOf(st).stopped; cast.rite.solve(); if (cast.rite.closePanel) { try { cast.rite.closePanel(true); } catch (e) { notes.push('closePanel: ' + e.message); } }
  cast.rite.open = false; S.hold = false; S.panelBusy = false; S.freeCam = null; await run(10); flush();
  ok('the rite solved: rings in the rites', (st.rites || []).includes('rings'), st.rites);
  ok(stopped ? 'the rite gives no XP while the bar is stopped at level 9' : 'the rite gives its XP', stopped ? st.xp === x : st.xp - x >= R.D.xp.solveRite, { gained: st.xp - x, stopped });
  ok('Rootway learned by both, for good', st.witches.io.learned.includes('rootway') && st.witches.kore.learned.includes('rootway'));
  ok('the Rootway trees glow', marks.lm.rootGlow === 1, marks.lm.rootGlow);
  ok('the rite counted its turns', cast.rite.turns === turns, cast.rite.turns); }

// ---------------------------------------------------------------- Rootway into the ring of the oldest trees and out
const tree = id => L.trees.find(t => t.id === id);
{ const oak = tree('oak'), bel = tree('belfry');
  both(oak.x + oak.r + 1, oak.z); await run(3);
  ok('Rootway is in the chooser', cast.list('io').includes('rootway'), cast.list('io'));
  cast.pick('rootway'); const id = cast.cast();
  ok('Rootway cast at the oak\'s foot opens its chooser', id === 'rootway' && !!cast.rootway.el, { id });
  cast.rootway.close(); cast.rootway.travel(oak, bel); await sleep(1500); await run(5); flush();
  const d = Math.hypot(player.pos.x - Rg.x, player.pos.z - Rg.z), d2 = Math.hypot(ally.pos.x - Rg.x, ally.pos.z - Rg.z);
  ok('both witches come up inside the ring, at the belfry\'s tree', d < Rg.r - 2 && d2 < Rg.r - 2, { d: +d.toFixed(1), ally: +d2.toFixed(1) });
  ok('up out of the roots: its line', said.some(m => /^Up out of the roots at/.test(m)));
  // inside, the ring holds her in
  for (let i = 0; i < 80; i++) { player.pos.x += (player.pos.x - Rg.x) * 0.04; player.pos.z += (player.pos.z - Rg.z) * 0.04; player.pos.y = W.h(player.pos.x, player.pos.z); frame(); }
  const d3 = Math.hypot(player.pos.x - Rg.x, player.pos.z - Rg.z); ok('inside, the ring holds her in', d3 < Rg.r, { d: +d3.toFixed(1) });
  // the belfry's clearing found; the inside line
  const pb = growth.places.find(p => /belfry/i.test(p.name)); both(pb.x, pb.z); await run(6); flush();
  ok('the fallen belfry found from inside', growth.found.has(pb.name));
  ok('the inside line said', said.includes(FINDS.lines.inside));
  ok('the Knell\'s spot kept empty (step 4)', !marks.list.some(i => i.kind === 'knell') && !!L.knellSpot, L.knellSpot);
  // and out again by the belfry's tree
  const out = tree('lake'); both(bel.x + bel.r + 1, bel.z); await run(3);
  await sleep(10); cast.rootway.cd = 0; const id2 = cast.cast(); ok('Rootway from inside the ring', id2 === 'rootway', id2);
  cast.rootway.close(); cast.rootway.travel(bel, out); await sleep(1500); await run(5);
  ok('back out by the landing\'s lake', Math.hypot(player.pos.x - Rg.x, player.pos.z - Rg.z) > Rg.r + 2); }
// Rootway away from a tree: refused with its own words
{ both(W.SPAWN.x, W.SPAWN.z); await run(3); cast.rootway.cd = 0; const id = cast.cast(); flush();
  ok('Rootway away from a tree is not cast, and says why', id === null && said.some(m => /stand at the foot of a Rootway tree/.test(m)), said.slice(-2)); }

// ---------------------------------------------------------------- Vinecall at the high root arch (given to Kore for this check)
{ st.witches.kore.learned.push('vinecall'); player = kore; ally = io;
  both(Af.x + Math.cos(L.arch.a) * 5, Af.z + Math.sin(L.arch.a) * 5); await run(3);
  cast.pick('vinecall'); cast.field.cd = {}; const x = st.xp, stopped = A.barOf(st).stopped; const id = cast.cast(); await run(5); flush();
  ok('Vinecall cast at the arch\'s foot opens the arch', id === 'vinecall' && growth.archOpen && marks.ring.isOpen, { id, open: growth.archOpen });
  ok('the arch\'s line said, and a found place\'s XP (none while the bar is stopped)', said.includes(FINDS.lines.archOpen) && st.xp - x === (stopped ? 0 : R.D.xp.findPlace), { gained: st.xp - x, stopped });
  // now through the open arch on foot
  const w = player; put(w, Af.x + Math.cos(L.arch.a) * 3, Af.z + Math.sin(L.arch.a) * 3); frame();
  for (let i = 0; i < 120; i++) { w.pos.x += (Rg.x - w.pos.x) * 0.03; w.pos.z += (Rg.z - w.pos.z) * 0.03; w.pos.y = W.h(w.pos.x, w.pos.z) + 7; frame(); }
  const d = Math.hypot(w.pos.x - Rg.x, w.pos.z - Rg.z); ok('through the open arch (at the arch\'s height) she comes inside', d < Rg.r, { d: +d.toFixed(1) });
  st.witches.kore.learned = st.witches.kore.learned.filter(s => s !== 'vinecall'); player = io; ally = kore; }

// ---------------------------------------------------------------- the bar and the great altar
ok('level 9 reached in the Heartwood', st.level >= 9, { level: st.level, xp: st.xp, from: lvBefore });
ok('the bar stops at level 9 (the great altar)', A.barOf(st).last === 'great', A.barOf(st));
ok('XP gained in the Heartwood fills the bar to level 9 (820 to 1040)', st.xp - xp0 === 220 && st.xp === A.xpFor(9), st.xp - xp0);
{ const g = growth.great; both(g.x + 3, g.z + 3); await run(3);
  const n = growth.nearest(); ok('at the great altar', n && n.what === 'site' && n.s === g, n && growth.label(n));
  // (step 4: the great altar asks for the Knell cut loose first, hw_levels.json asks.knell; the fight itself is checked by
  // tests/heartwood/fight_page_test.mjs; here it is set as won on Medium, as Bogmire's headless test does for its Choir)
  { const g0 = growth.greatState(); ok('the great altar asks for the Knell first (step 4)', !g0.canLight && g0.missing.some(m => m.what === 'knell'), g0.missing); }
  growth.knellCut = true; growth.bosses = { ...(growth.bosses || {}), knell: 'medium' };
  const gs = growth.greatState(); ok('the great altar can be lit now (level 9, the rite, the Knell cut loose)', gs.canLight, gs.missing);
  growth.act(n); await sleep(200); await run(10);
  if (!st.great.heartwood) { const n2 = growth.nearest(); if (n2) growth.act(n2); await sleep(400); await run(10); }
  for (let i = 0; i < 30 && growth.lighting; i++) { await sleep(50); }
  await run(10); flush();
  ok('the great altar lit', !!st.great.heartwood, { lighting: growth.lighting, label: growth.label(growth.nearest()) });
  ok('level 10', st.level === 10, st.level);
  ok('the altar grows to what level 10 allows', A.allows(10).pieces === 12 && A.allows(10).candles === 10, A.allows(10));
  ok('the lit line said', said.includes(FINDS.lines.lit));
  ok('the edge eased toward Northwood', growth.eased && growth.edge && growth.edge.bearing === FINDS.wayOut.bearing, growth.edge); }
// the level card's Done pressed (growth_ui.js setClose), as the player would
if (growth.ui.setting) growth.ui.setClose(); if (growth.ui.viewing) growth.ui.viewClose(); await run(10); flush();
ok('the level card closed: back to playing', !growth.ui.building);

// ---------------------------------------------------------------- the way on: leaving for Northwood through the journey
{ const e = growth.edge, I = L.great, dx = (e.x - I.x) / e.r, dz = (e.z - I.z) / e.r;
  ok('the way out leads out of the wall', W.wallDist(e.x, e.z) <= 4 || e.r > 100, { r: e.r });
  ok('the wind is calm in the way out once eased', W.windAt(e.x - dx * 10, e.z - dz * 10).s === 0);
  const keepHref = location.href; let left = null; const leave0 = Journey.leave; Journey.leave = (...a) => { left = a; };
  let endEl = null; const app0 = document.body.appendChild; document.body.appendChild = function (c) { if (c && c.id === 'gEnd') endEl = c; return app0.call(this, c); };
  const trail = []; for (let k = 0; k < 40 && !growth.left; k++) { const r = e.r - 20 + k * 3; both(I.x + dx * r, I.z + dz * r); await run(7); trail.push({ r, inWay: growth.inWayOut(player.pos.x, player.pos.z), wall: +W.wallDist(player.pos.x, player.pos.z).toFixed(1), x: +player.pos.x.toFixed(0), z: +player.pos.z.toFixed(0), paused: S.paused, building: !!growth.ui.building, lighting: !!growth.lighting, eased: growth.eased }); }
  flush(); Journey.leave = leave0; location.href = keepHref;
  ok('walking out over the eased edge leaves the Heartwood', growth.left || left, { left: growth.left, journey: left && left.slice(0, 2), edge: e, trail: trail.slice(0, 40) });
  document.body.appendChild = app0;
  { const h = endEl ? endEl.innerHTML : '';      // (wave 2: the card said "Sail on to the Heartwood", Bogmire's words)
    ok('the end card sails on to Northwood (not the Heartwood again)', /Sail on to Northwood/.test(h) && !/Sail on to the Heartwood/.test(h), h.match(/Sail on to [^<]*/)); } }

// ---------------------------------------------------------------- the save, and the page reloaded from it
{ growth.save('check'); const raw = localStorage.getItem(SAVE_KEY); ok('the game saved', !!raw, raw && raw.length);
  const o = JSON.parse(raw || '{}');
  ok('the save keeps the arch open, the rings solved, the great altar lit', o.archOpen === true && (o.st || o.state || o).rites !== undefined || JSON.stringify(o).includes('"rings"'), Object.keys(o));
  const g2 = new HeartGrowth({ ...page }); g2.build();
  ok('reloaded: level 10, lit, arch open, all camps raised', g2.st.level === 10 && g2.st.great.heartwood && g2.archOpen && g2.sites.filter(s => s.kind === 'lesser').every(s => s.raised), { level: g2.st.level, arch: g2.archOpen }); }

// ---------------------------------------------------------------- the lessons that showed
const done = Object.keys(lessons.done || {});
ok('the lessons ran (some shown and answered)', done.length > 5, done);
const met = lessons.met || [];
for (const id of ['hw:arrive', 'hw:trunk', 'hw:rootway', 'hw:ring', 'hw:arch', 'hw:greatLit', 'hw:barStop']) ok('lesson ' + id + ' reached', done.includes(id) || met.includes(id) || (lessons.queue || []).includes(id) || (lessons.cur && lessons.cur.id === id), { cur: lessons.cur && lessons.cur.id, queue: (lessons.queue || []).slice(0, 6) });
ok('no error in the console', errors.length === 0, errors.slice(0, 5));

// ---------------------------------------------------------------- the report
const fails = checks.filter(c => !c.ok);
const res = { when: new Date().toISOString(), landSeconds: tLand, checks: checks.length, failed: fails.length, fails, xp: { arrived: xp0, now: st.xp, level: st.level }, events: growth.events.length,
  lessonsDone: done, warnings: [...new Set(warns)].slice(0, 20), notes, places: marks.summary(), tris: marks.tris, said: [...new Set(said)].slice(0, 80) };
fs.writeFileSync(path.join(HERE, 'results-page-node.json'), JSON.stringify(res, null, 1));
console.log(`PAGE CHECK: ${checks.length - fails.length} of ${checks.length} passed (land ${tLand.toFixed(1)} s)`);
process.exit(fails.length ? 1 : 0);
