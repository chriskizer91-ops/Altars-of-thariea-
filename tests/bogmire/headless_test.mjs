// Bogmire Fen, the page's own modules run in node with nothing drawn (Dec 14, 2026; there is no browser that draws 3D on
// this machine). The land is built as the page builds it (its drawing left out), then the fen's places (bog_marks.js:
// Eleven Altars' Landmarks, Heart and RushLights, the great altar), the growing (bog_growth.js), casting (bog_cast.js), the
// rite (bog_rite.js) and the lessons (bog_lessons.js) are made exactly as bog_play.js makes them, in a stand-in browser
// (tools/bogmire/fake_dom.mjs), and a player is walked through the whole fen frame by frame, 30 frames a second:
//   the opening lines; every camp altar raised; every place found; the black mire (slowed to a third); the drowned
//   thickets (held back at the surface); Reedbreath under them into the dark heart; the Rite of the Rush-Lights solved by
//   pressing its own buttons; Featherfoot over the mire; every find taken (the toad skull under the water in the stilt
//   town); level 7; the great altar lit (level 8, the web falls, the lamps warm); the edge eased toward the Heartwood;
//   saving and loading; the lessons that showed.
// Any error thrown in any frame fails the test. What it cannot show: anything seen (models, colours, the camera, the
// lesson cards' places on a screen), the witches' own movement code (bog_play.js stepWitch: here a plain walker), timing.
//     node tests/bogmire/headless_test.mjs          writes tests/bogmire/results-headless-node.json
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { installFakeDom, LABELS } from '../../tools/bogmire/fake_dom.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const PAGE_IDS = [...fs.readFileSync(path.join(REPO, 'game/bogmire/page.html'), 'utf8').matchAll(/id="([\w-]+)"/g)].map(m => m[1]);
const DOM = installFakeDom(PAGE_IDS);
const { altarsPlugin, bogPlugin, EA, WORK, BGEN } = await import('../../tools/bogmire/bundle_plugin.mjs');
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const G = path.join(REPO, 'game', 'bogmire'), TMP = '/home/claude/work/bogmire/node'; fs.mkdirSync(TMP, { recursive: true });
const out = path.join(TMP, 'headless.mjs');
await esbuild.build({
  stdin: { contents: [`export { BogWorld } from './bog_world.js';`, `export { bogPlace } from './bog_place.js';`, `export { default as DATA } from './bog_data.js';`,
    `export { BogMarks } from './bog_marks.js';`, `export { BogGrowth, SAVE_KEY } from './bog_growth.js';`, `export { BogCast } from './bog_cast.js';`, `export { BogLessons } from './bog_lessons.js';`,
    `export { Solids } from 'ea/solids.js';`, `export { Particles } from 'ea/magic.js';`, `export { U, WL } from 'ea/world.js';`, `export { TRAVEL } from 'ea/fieldspells.js';`,
    `export { HEART } from './bog_sites.js';`, `export * as THREE from 'three';`, `export { itemMesh, ITEM_MODELS } from '../shared/items3d.js';`].join('\n'), resolveDir: G, loader: 'js' },
  nodePaths: [path.join(WORK, 'node_modules')], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error',
  plugins: [...bogPlugin(EA), altarsPlugin({ covenStub: path.join(REPO, 'tools/bogmire/coven_stub.js') })],
});
const M = await import(out + '?' + Date.now());
const { THREE, U, TRAVEL, HEART } = M;
const checks = [], log = [], errors = [];
const check = (name, ok, info) => { checks.push({ name, pass: !!ok, info: info ?? null }); console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ': ' + JSON.stringify(info ?? null).slice(0, 300))); };
const r2 = v => Math.round(v * 100) / 100;

// ---------------------------------------------------------------- the page, as bog_play.js makes it (nothing drawn)
const Q = { terrainSeg: 511, grassNear: 2600, grassFar: 600, grassR0: 22, grassR1: 70, flowers: 140, flowerR: 45, treeD: [30, 110, 330], smallD: 40, fireflies: 900, caps: [800, 5000, 14000], detail: { leaves: 60, strands: 140, whorls: 9, needles: 6, capRings: 10, capSeg: 24, fernLeaflets: 6, bushLeaves: 90 }, bloom: false, pr: 0.75, fog: 0.0031, keepNear: 0.85, keepFar: 0.55, cap: '30' };
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 5000);
const world = new M.BogWorld(scene, Q, M.DATA, M.bogPlace(M.DATA, Q));
world.curse = () => 0;
for (const m of ['makeSky', 'makeTerrain', 'makeWater', 'makeFireflies', 'makeGrass', 'makeKinds', 'count']) world[m] = async function () { };
world.chunks = []; world.kinds = {}; world.stats = { world: 0 };
await world.build(async () => { });
try { await world.chapterLand(async () => { }, 'phone'); } catch (e) { errors.push({ at: 'chapterLand', e: String(e.stack || e).slice(0, 600) }); world.landSteps(); }
const solids = new M.Solids();
let growth = null;
const toasts = [];
const toast = (m) => toasts.push(m);
const marks = new M.BogMarks(scene, world, solids, Q, 'phone', { say: (m, ms) => (growth ? growth.say(m, ms) : toast(m, ms)), camera });
await marks.build(async () => { });
solids.build();
const parts = new M.Particles(scene, 3000);
const mkW = k => { const root = new THREE.Group(); scene.add(root); const sp = world.SPAWN; const w = { kind: k, m: { root, cast: 0, coven: { busy: false } }, pos: new THREE.Vector3(sp.x + (k === 'io' ? 0 : -2), 0, sp.z + (k === 'io' ? 0 : 2)), vy: 0, yaw: sp.yaw, speed: 0, cd: { dash: 0 }, dashT: 0, ground: true, light: 100, invT: 0, hurtT: 0, regenWait: 0, faint: 0, combo: 0, comboT: 0 }; w.pos.y = world.h(w.pos.x, w.pos.z); return w; };
let player = mkW('io'), ally = mkW('kore');
const S = { started: true, paused: false, t: 0, frame: 0, camYaw: 0, camPitch: 0.22, camDist: 6.5, talk: 0, talking: false };
const input = { x: 0, y: 0, jump: false, keys: {} };
const page = { scene, world, solids, marks, parts, camera, renderer: { domElement: document.createElement('canvas'), info: { render: { triangles: 0, calls: 0 } } }, U, S, input, touch: false, preset: 'phone',
  toast: (m, ms) => toast(m, ms), player: () => player, ally: () => ally, pause: () => { S.paused = true; }, resume: () => { S.paused = false; } };
// a player who came from Home Isle and Mirrormere in this browser: their lessons done there are kept (bog_lessons.js load)
{ const H = JSON.parse(fs.readFileSync(path.join(REPO, 'game/home-isle/lessons.json'), 'utf8')).lessons, MR = JSON.parse(fs.readFileSync(path.join(REPO, 'game/mirrormere/mere_lessons.json'), 'utf8')).lessons.filter(l => l.id);
  localStorage.setItem('altars-of-thariea.home-isle.3b', JSON.stringify({ v: 1, lessons: { done: Object.fromEntries(H.map(l => [l.id, 1])) } }));
  localStorage.setItem('altars-of-thariea.mirrormere.3a', JSON.stringify({ v: 1, lessons: { done: Object.fromEntries(MR.map(l => [l.id, 1])) } })); }
growth = new M.BogGrowth(page);
growth.build();
const cast = growth.cast = new M.BogCast(growth.p, growth);
const lessons = growth.lessons = new M.BogLessons(growth.p, growth, cast, { on: true });
lessons.load(null, false);
const P = marks.P, W = world, st = () => growth.st;
const evs = () => (growth.evLog || []).map(e => e.n);
const said = () => growth.toastQ ? growth.toastQ.map(q => q[0]) : [];
const SAID = [];

// ---------------------------------------------------------------- one frame (bog_play.js frame, with a plain walker for the witches)
let goal = null, hopT = 0;
function walk(w, dt, to, speed = 7) {
  const v = new THREE.Vector3(); if (to) { v.set(to.x - w.pos.x, 0, to.z - w.pos.z); const l = v.length(); if (l > 0.4) v.multiplyScalar(Math.min(speed, l * 3) / l); else v.set(0, 0, 0); }
  const wl = W.wlAt(w.pos.x, w.pos.z), swim = W.h(w.pos.x, w.pos.z) < wl - 0.9; if (swim) v.multiplyScalar(0.6);
  w.pos.x += v.x * dt; w.pos.z += v.z * dt; w.speed = v.length();
  W.holdInside(w.pos); W.current(w.pos, dt); W.collide(w.pos, 0.35); solids.push(w.pos, 0.35, 1.6);
  const sf = solids.floor(w.pos.x, w.pos.y, w.pos.z, 0.55);
  const g = Math.max(W.h(w.pos.x, w.pos.z), W.wlAt(w.pos.x, w.pos.z) - 0.9 - cast.sink(), sf ?? -1e9, cast.waterFloor(w));
  w.pos.y = g; w.ground = true; w.m.root.position.copy(w.pos);
}
const GOT = [];      // the lesson steps answered with "Got it" (a player reads a card a moment, then taps it)
function frame(dt = 1 / 30) {
  growth.watch(); lessons.update();
  if (lessons.cur) { const k = lessons.cur.id + ':' + (lessons.si[lessons.cur.id] || 0), stp = lessons.cur.steps[lessons.si[lessons.cur.id] || 0];
    if (stp && /(^|\|)ok($|\|)/.test(stp.done || '') && S.t - (lessons._seenAt && lessons._seenK === k ? lessons._seenAt : (lessons._seenK = k, lessons._seenAt = S.t)) > 1.5) { GOT.push(k); lessons.emit('ok'); lessons._seenK = null; } }
  if (S.paused) { S.t += dt; return; }
  S.t += dt; S.frame++; U.uTime.value = S.t;
  if (!S.hold) { walk(player, dt, goal); const side = new THREE.Vector3(-2, 0, 2); walk(ally, dt, { x: player.pos.x + side.x, z: player.pos.z + side.z }, 10); }
  for (const w of [player, ally]) { cast.mireStep(dt, w, w === player); const k = cast.mireSink(w); w.m.root.position.copy(w.pos); if (k > 0) w.m.root.position.y -= k; }
  parts.update(dt);
  camera.position.set(player.pos.x - 5, player.pos.y + 3, player.pos.z - 5); camera.lookAt(player.pos.x, player.pos.y + 1.5, player.pos.z); camera.updateMatrixWorld();
  cast.look();
  marks.update(dt, camera.position, [player, ally], S.t);
  W.updateWall(camera);
  growth.update(dt);
  if (!growth.ui.building) cast.update(dt);
  for (const q of growth.toastQ || []) if (!SAID.includes(q[0])) SAID.push(q[0]);
}
function run(sec, fn) { const n = Math.round(sec * 30); for (let i = 0; i < n; i++) { try { frame(); } catch (e) { errors.push({ at: 'frame ' + S.frame + ' t ' + r2(S.t), e: String(e.stack || e).slice(0, 700) }); if (errors.length > 5) throw new Error('too many errors: ' + JSON.stringify(errors, null, 1)); } if (fn && fn()) return true; } return false; }
// frames with real time passing between them (the page's own waits: the great altar's candles one by one, its level screen)
async function runAsync(sec, fn) { const n = Math.round(sec * 30); for (let i = 0; i < n; i++) { if (run(1 / 30, fn)) return true; if (i % 3 === 0) await new Promise(r => setTimeout(r, 4)); } return false; }
function put(x, z, who = player) { who.pos.set(x, Math.max(W.h(x, z), W.wlAt(x, z) - 0.9), z); who._mp = null; if (who === player) { ally.pos.set(x - 2, Math.max(W.h(x - 2, z + 2), W.wlAt(x - 2, z + 2) - 0.9), z + 2); ally._mp = null; } }
function go(to, sec = 60, near = 1.5) { goal = to; return run(sec, () => Math.hypot(player.pos.x - to.x, player.pos.z - to.z) < near); }
function act() { const n = growth.nearest(); if (n) growth.act(n); return n; }
function closeUi() { try { growth.ui.setClose(); } catch (_) { } S.paused = false; }      // (the level screen's Done)

// ---------------------------------------------------------------- the walk through the fen
run(3);
check('the land, its places and the growing build in node with no error', !errors.length, errors);
check('they arrive at level 6 with 620 XP (bog_arrive.json, baked: the test address)', st().level === 6 && st().xp === 620, { level: st().level, xp: st().xp, by: growth.arrived });
check("the fen's opening lines are said (Eleven Altars' 'open')", SAID.some(m => /Every dead lamp/.test(m)), SAID.slice(0, 4));
check('arriving from Mirrormere, the lessons done on Home Isle and Mirrormere are not taught again', lessons.fromHome && lessons.fromMere && lessons.done.move && lessons.done['mere:dive'], { fromHome: lessons.fromHome, fromMere: lessons.fromMere });
// the first camp altar
const camps = growth.sites.filter(s => s.kind === 'lesser').sort((a, b) => a.n - b.n);
check('seven camp altars stand on the land', camps.length === 7, camps.map(c => c.id));
go(camps[0], 30, 1.2); const n1 = act();
check('walking to the first camp altar and pressing Use raises it, and its Bog myrtle is given', n1 && camps[0].raised && st().held.bogMyrtle === 1, { near: n1 && n1.what, raised: camps[0].raised, myrtle: st().held.bogMyrtle });
run(2);
// the other camp altars and the places (walked to from a few metres off)
for (const c of camps.slice(1)) { put(c.x + 4, c.z + 4); go(c, 10, 1.2); act(); run(0.5); }
check('every camp altar is raised (7 x 15 XP)', camps.every(c => c.raised), camps.map(c => c.raised));
const places = growth.places;
for (const p of places) { if (p.r > 0) { put(p.x + p.r * 0.5, p.z); go({ x: p.x, z: p.z }, 6, Math.max(2, p.r * 0.3)); } else { put(P.mire.x + P.mire.r + 6, P.mire.z); go(P.mire, 6, 3); } run(1); }
check('every place is found (7 x 20 XP)', places.every(p => growth.found.has(p.name)), places.map(p => [p.name, growth.found.has(p.name)]));
// the black mire, without Featherfoot
put(P.mire.x + P.mire.r + 3, P.mire.z); goal = { x: P.mire.x - P.mire.r, z: P.mire.z }; run(0.4);
const x0 = player.pos.x; run(1.5); const slow = Math.abs(player.pos.x - x0) / 1.5;
check('in the black mire she goes at about a third of her pace and sinks (Eleven Altars\' rule)', slow < 7 * 0.45 && (player._mire || 0) > 0.3 && evs().includes('mireStuck'), { mPerSec: r2(slow), sink: r2(player._mire || 0) });
// the drowned thickets at the surface
const H = P.heart, toward = (r, a = 0.35) => ({ x: H.x + Math.cos(a) * r, z: H.z + Math.sin(a) * r });
put(toward(HEART.band[1] + 6).x, toward(HEART.band[1] + 6).z); go(toward(10), 12, 2);
const dS = Math.hypot(player.pos.x - H.x, player.pos.z - H.z);
check('at the surface the drowned thickets hold her outside the band', dS > HEART.band[1] - 0.5, { distance: r2(dS), band: HEART.band });
check('the thickets line is said, and the lesson on them comes', evs().includes('thickets') && SAID.some(m => /drowned thickets/.test(m)), evs().filter(e => /thick/.test(e)));
// Reedbreath under them
cast.pick('reedbreath'); const c1 = cast.cast(); run(2.5);
check('Reedbreath cast over the deep water takes both under', TRAVEL.breath > 0 && cast.diving(), { breath: r2(TRAVEL.breath), sink: r2(TRAVEL.sink), cast: c1 });
go(toward(HEART.band[0] - 6), 30, 2); run(1);
const dIn = Math.hypot(player.pos.x - H.x, player.pos.z - H.z);
check('walking on under the water she passes beneath the thickets into the dark heart', dIn < HEART.band[0] && evs().includes('beneathThickets') && evs().includes('intoHeart'), { distance: r2(dIn), ev: evs().filter(e => /eneath|Heart/.test(e)) });
run(45, () => TRAVEL.sink < 0.05);
// the rite
put(P.ring.x + 3, P.ring.z + 3); go(P.ring, 6, 2.5); run(0.5);
const nr = growth.nearest(); check('at the ring the button offers the rite', nr && nr.what === 'rite' && growth.label(nr) === 'Begin the rite', nr && growth.label(nr));
act(); run(0.2);
check('Begin the rite opens its panel and holds the witches', cast.rite.open && S.hold, cast.rite.summary());
// solve the ring as a player would: the fewest presses (each press flips a pole and its two neighbours)
const lit0 = cast.rite.flames(); let best = null;
for (let m = 0; m < 128; m++) { const l = lit0.slice(); for (let k = 0; k < 7; k++) if (m >> k & 1) for (const j of [k - 1, k, k + 1]) l[(j + 7) % 7] = !l[(j + 7) % 7]; if (l.every(Boolean)) { const n = [...Array(7).keys()].filter(k => m >> k & 1); if (!best || n.length < best.length) best = n; } }
check('the scrambled ring can be solved', !!best, { lit: lit0 });
for (const k of best || []) { const b = LABELS.get('Light pole ' + (k + 1)); if (b && b.onclick) b.onclick(); run(0.1); }
await new Promise(r => setTimeout(r, 2800)); run(0.5);
const ws = st().witches;
check('pressing its own buttons solves the Rite of the Rush-Lights: Featherfoot hers and Kore\'s for good, the Rush-lights given, +30 XP', st().rites.includes('rushlights') && ws.io.learned.includes('featherfoot') && ws.kore.learned.includes('featherfoot') && st().held.rushLights === 1, { presses: best, rites: st().rites, rush: st().held.rushLights });
check('the panel closes by itself and lets the witches go', !cast.rite.open && !S.hold, cast.rite.summary());
check('level 7 is reached by now (camp altars, places, the rite), the bar stopped', st().level === 7, { level: st().level, xp: st().xp });
// Featherfoot over the mire
put(P.mire.x + P.mire.r + 3, P.mire.z); run(0.2); cast.pick('featherfoot'); const cf = cast.cast(); run(0.3);
goal = { x: P.mire.x - P.mire.r, z: P.mire.z }; const x1 = player.pos.x; run(1.5); const fast = Math.abs(player.pos.x - x1) / 1.5;
check('with Featherfoot the mire bears her at her own pace', TRAVEL.feather > 0 && fast > 7 * 0.8 && evs().includes('mireFeather'), { mPerSec: r2(fast), feather: r2(TRAVEL.feather), cast: cf });
run(41);
// the finds
const finds = growth.finds.filter(f => !f.site), took = [];
for (const f of finds) {
  if (f.under) { for (let a = 0; a < 8; a++) { const ox = Math.cos(a * 0.785) * 6, oz = Math.sin(a * 0.785) * 6; put(f.x + ox, f.z + oz); run(0.3); cast.pick('reedbreath'); cast.field.cd = {}; cast.cast(); run(3); if (go(f, 10, 0.8)) { f.from = a; break; } run(45, () => TRAVEL.sink < 0.05); } run(0.5); }
  else { put(f.x + 1.5, f.z); go(f, 4, 0.6); }
  const n = growth.nearest(); if (n && n.what === 'take' && n.f === f) { act(); took.push(f.id); } else log.push({ find: f.id, at: [r2(player.pos.x), r2(player.pos.y), r2(player.pos.z)], f: [r2(f.x), r2(f.y), r2(f.z)], sink: r2(TRAVEL.sink), breath: r2(TRAVEL.breath), canDive: growth.canDive(), near: n && n.what });
  run(f.under ? 45 : 0.3, f.under ? () => TRAVEL.sink < 0.05 : null);
}
check('every find is taken where it lies (the toad skull under the water in the drowned town)', took.length === finds.length, { took, all: finds.map(f => [f.id, f.at, r2(f.x), r2(f.z), r2(f.y), f.under]) });
// the great altar
const ga = growth.sites.find(s => s.kind === 'great');
put(ga.x + 3, ga.z + 3); go(ga, 6, 1.5); run(0.3);
// (step 4, wave 2: the great altar asks for the Lantern Choir cut loose first, bog_levels.json asks.choir; the fight itself is
// tests/bogmire/fight_page_test.mjs: here it is cut loose as the won gate would, at Medium)
check('the great altar asks for the Lantern Choir first (step 4)', !growth.greatState().canLight && growth.greatState().missing.some(m => m.what === 'choir'), growth.greatState().missing);
growth.choirCut = true; growth.bosses = { ...(growth.bosses || {}), choir: 'medium' };
check('the great altar can be lit now (level 7, the rite, the Choir cut loose)', growth.greatState().canLight, growth.greatState().missing);
growth.fast = true; act(); await runAsync(6, () => st().great.bogmire && !growth.lighting); await runAsync(3); closeUi(); run(2);
check('lighting it gives level 8 and sets the altar there', st().level === 8 && st().great.bogmire && growth.A.setAltar(st()).at === 'bogmire', { level: st().level, at: growth.A.setAltar(st()).at });
check('the web over the dark heart falls and the lamps warm (Eleven Altars\' lit line)', marks.heart.web === false || marks.heart.webK < 1, { web: marks.heart.web, lit: SAID.some(m => /every lamp stands up straight/.test(m)) });
// the way out toward the Heartwood
const e = growth.edge; { const q = { x: e.from.x + (e.x - e.from.x) * 0.8, z: e.from.z + (e.z - e.from.z) * 0.8 }; log.push({ edgeStart: q, h: r2(W.h(q.x, q.z)), wl: r2(W.wlAt(q.x, q.z)), wall: r2(W.wallDist(q.x, q.z)), inSector: growth.inWayOut(q.x, q.z) }); } put(e.from.x + (e.x - e.from.x) * 0.8, e.from.z + (e.z - e.from.z) * 0.8); goal = { x: e.x + (e.x - e.from.x) * 0.1, z: e.z + (e.z - e.from.z) * 0.1 }; run(30, () => growth.left); log.push({ edgeEnd: [r2(player.pos.x), r2(player.pos.z)], goal });
check('the edge has eased toward the Heartwood and walking out through it ends the land (the end card)', growth.eased && evs().includes('eased') && growth.left, { eased: growth.eased, left: growth.left, at: [r2(player.pos.x), r2(player.pos.z)], wall: r2(W.wallDist(player.pos.x, player.pos.z)) });
const co = growth.carriedOut();
check('what is carried on to the Heartwood is level 8 with the fen\'s great altar lit and the rite', co.rules.level === 8 && co.rules.great.bogmire && co.rules.rites.includes('rushlights') && co.from === 'bogmire', { level: co.rules.level, lands: co.lands });
// saving and loading
growth.save('test'); const raw = localStorage.getItem(M.SAVE_KEY);
check('the game is saved in the fen\'s own place in storage', !!raw && JSON.parse(raw).v === 1, M.SAVE_KEY);
// the lessons
const done = Object.keys(lessons.done), own = done.filter(id => id.startsWith('bog:'));
check('the fen\'s own lessons met on the way are shown (or found already done) and none is stuck', own.length >= 6, { own, cur: lessons.cur && lessons.cur.id, si: lessons.cur && lessons.si[lessons.cur.id], queue: lessons.queue, log: lessons.log.slice(-12) });
check('no error in any frame', !errors.length, errors);
console.log(JSON.stringify(log));
const res = { when: new Date().toISOString(), gotIt: GOT, lessonLog: lessons.log, frames: S.frame, seconds: r2(S.t), summary: growth.summary ? (() => { try { return growth.summary(); } catch (e) { return String(e); } })() : null, lessonsDone: done, said: SAID, events: (growth.evLog || []).map(e => e.n), errors, checks };
fs.writeFileSync(path.join(HERE, 'results-headless-node.json'), JSON.stringify(res, null, 1));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}; ${S.frame} frames, ${r2(S.t)} s of play`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
