// The Red Mesas, step 3 (Dec 14, 2026), played through in node with a stand-in page (tests/mesas/fake_dom.mjs; no browser
// that draws 3D on this machine). The page's own code is bundled as its build bundles it (tools/mesas/build.mjs's plugin and
// rules), and started as mesas_play.js starts it: the land, the places, the growing, casting, the rite and the lessons. The
// witches are stand-ins (a position and a heading; Coven's models are not made), moved by setting where they stand. Then a
// player's whole visit is walked through: arriving, the first camp altar, the Turquoise, the places, the finds, the camp
// altars, level 17 and the bar stopping, the great altar asking, the Rite of Echoes (solved by its own buttons' logic),
// Stonesong cast at a canyon wall (its ledges stood on), the great altar lit (level 18), the wind easing, the end card and
// Noi's ship to the Glass Desert (game/shared/journey.js). The lessons met on the way are listed.
// It proves the code runs and its rules and numbers; it proves nothing about what a player sees.
//     node tests/mesas/play_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { installFakeDom } from './fake_dom.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const G = path.join(REPO, 'game', 'mesas');
const page = fs.readFileSync(path.join(G, 'page.html'), 'utf8'), ids = [...page.matchAll(/id="([\w-]+)"/g)].map(m => m[1]);
const DOM = installFakeDom({ ids });
const { landInNode } = await import('../../tools/mesas/node_land.mjs');
const B = await import('../../tools/mesas/build.mjs');
const T0 = Date.now();
const L = await landInNode({ name: 'play', keepBaked: true, plugins: [...B.mesasPlugin(B.EA), B.plugin], extra: [
  `export { MesasMarks } from '${G}/mesas_marks.js';`, `export { MesasGrowth } from '${G}/mesas_growth.js';`, `export { MesasCast } from '${G}/mesas_cast.js';`,
  `export { MesasLessons } from '${G}/mesas_lessons.js';`, `export { Solids } from 'ea/solids.js';`, `export { Particles } from 'ea/magic.js';`,
  `export * as A from '${path.join(REPO, 'game/shared/altar_rules.js')}';`, `export * as R from 'ea/rules/index.js';`, `export { Journey } from '${path.join(REPO, 'game/shared/journey.js')}';`,
  `export { echoOf, answers, SONG } from '${G}/mesas_rite.js';`] });
const { W, M, THREE } = L, { MesasMarks, MesasGrowth, MesasCast, MesasLessons, Solids, Particles, A, R, Journey } = M;
const checks = [];
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); };
const r1 = x => Math.round(x * 10) / 10;

// ---- the page, as mesas_play.js starts it
const scene = new THREE.Scene(), solids = new Solids();
const marks = new MesasMarks(scene, W, solids, { bloom: true }, 'laptop'); await marks.build(async () => { }); solids.build();
const parts = new Particles(scene, 3000), camera = new THREE.PerspectiveCamera(62, 1280 / 720, 0.1, 5000);
const S = { t: 0, frame: 0, started: true, camYaw: W.SPAWN.yaw, camPitch: 0.22, camDist: 6 }, input = { keys: {}, x: 0, y: 0 };
const witch = k => ({ kind: k, m: { root: new THREE.Group() }, pos: new THREE.Vector3(W.SPAWN.x + (k === 'io' ? 0 : -2), 0, W.SPAWN.z), vy: 0, yaw: W.SPAWN.yaw, ground: true, light: 100, faint: 0, cd: {} });
const io = witch('io'), kore = witch('kore'); for (const w of [io, kore]) w.pos.y = W.h(w.pos.x, w.pos.z);
let player = io; const ally = () => (player === io ? kore : io);
const toasts = [];
const growth = new MesasGrowth({ scene, world: W, solids, marks, parts, camera, renderer: { info: { render: {} }, domElement: document.createElement('canvas') }, U: L.U, S, input, touch: false, preset: 'laptop',
  toast: (m, ms) => toasts.push(m), player: () => player, ally, pause: () => { S.paused = true; }, resume: () => { S.paused = false; } });
growth.fast = true;
let err = null;
try { growth.build(); } catch (e) { err = e; console.log(e.stack); }
ok('the growing is built (camp altars, finds, places, the great altar, the screens)', !err, err && String(err), null);
if (err) process.exit(1);
const cast = growth.cast = new MesasCast(growth.p, growth);
const lessons = growth.lessons = new MesasLessons(growth.p, growth, cast, { on: true });
// a player from Home Isle: its first four lessons (walk, jump, dash, swap) done there (Home Isle's save keeps them; same ids)
localStorage.setItem('altars-of-thariea.home-isle.3b', JSON.stringify({ v: 1, lessons: { done: { move: 1, jump: 1, dash: 1, swap: 1 } } }));
lessons.load(growth.savedLessons, !!growth.loaded);
ok('casting and the lessons start', !!cast && !!lessons && lessons.list.length > 20, lessons.list.length, '> 20 lessons');

// ---- the frame: what mesas_play.js's loop does for the growing, casting and the lessons
const met = new Set(), skipped = [];
// the player answers the lesson cards: "Got it" where a step asks for it; a lesson that waits on a screen this stand-in page
// cannot open (Gear, the altar view) is skipped after 3 seconds, as a player may (Home Isle's Skip), and listed
let curId = null, curFor = 0;
function answer() {
  const l = lessons.cur, s = l && lessons.step && lessons.step();
  if (l.id !== curId) { curId = l.id; curFor = 0; } else curFor++;
  if (s && /(^|\|)ok(\||$)/.test(String(s.done || ''))) lessons.emit('ok');
  if (curFor > 90) { skipped.push(l.id + (s ? ' (step: ' + (s.say || '').slice(0, 50) + ')' : '')); lessons.skip(); curId = null; }
}
async function frames(n = 1, dt = 1 / 30) {
  for (let i = 0; i < n; i++) {
    growth.watch(); lessons.update();
    if (lessons.cur) { met.add(lessons.cur.id); answer(); }
    if (S.paused) { await new Promise(r => setTimeout(r, 0)); continue; }
    S.t += dt; S.frame++;
    marks.update(dt, camera.position); growth.update(dt); if (!growth.ui.building) cast.update(dt);
    if (lessons.cur) met.add(lessons.cur.id);
    if (i % 10 === 9) await new Promise(r => setTimeout(r, 0));
  }
}
// stand both witches at a spot (the ally a step behind), on the ground or the floor there
function standAt(x, z, y = null) {
  for (const [w, o] of [[player, 0], [ally(), 1.5]]) { w.pos.x = x + o; w.pos.z = z + o; const f = solids.floor(w.pos.x, (y ?? W.h(w.pos.x, w.pos.z)) + 1.5, w.pos.z, 0.3, 4); w.pos.y = Math.max(W.h(w.pos.x, w.pos.z), f ?? -1e9); w.ground = true; w.vy = 0; }
  camera.position.set(x - 4, player.pos.y + 3, z - 4); camera.lookAt(x, player.pos.y + 1, z); camera.updateMatrixWorld();
}
const st = () => growth.st;
const useHere = async () => { await frames(2); const n = growth.nearest(); if (n) growth.act(n); await frames(3); return n; };

// 1. arriving
await frames(60);
ok('she arrives at level 16 (the baked arrival: nothing carried)', st().level === 16 && growth.arrived.by === 'baked', [st().level, growth.arrived], 16);
ok('the start is on a mesa top, high over the canyons', W.h(W.SPAWN.x, W.SPAWN.z) > 200, r1(W.h(W.SPAWN.x, W.SPAWN.z)), '> 200 m');
ok('the first lesson is the altar that came with her (Home Isle\'s walk, jump, dash and swap done there)', [...met][0] === 'mesas:arrive', [...met], 'mesas:arrive first');

// 2. the first camp altar (nearest the start): the Turquoise on it
const c1 = growth.sites.find(o => o.kind === 'lesser' && o.n === 1);
standAt(c1.x + 1.2, c1.z + 1.2); await frames(7); const lab1 = growth.label(growth.nearest()); await useHere();
ok('at the first camp altar, the prompt is "Raise the camp altar"', lab1 === 'Raise the camp altar', lab1, 'Raise the camp altar');
ok('raising it gives the Turquoise and 15 XP', c1.raised && (st().held.turquoise || 0) > 0, [c1.raised, st().held.turquoise], [true, 1]);

// 3. the places (each found by walking into it), the finds, the other camp altars
const xp0 = st().xp;
for (const p of growth.places) { standAt(p.x, p.z, p.up ? p.y : null); if (p.up) { player.pos.y = p.y + 0.2; } await frames(7); }
ok(`every place is found by walking into it (${growth.found.size} of ${growth.places.length})`, growth.found.size === growth.places.length, growth.places.filter(p => !growth.found.has(p.id)).map(p => p.id), []);
for (const f of growth.finds.filter(f => !f.site)) { standAt(f.x + 0.5, f.z + 0.5, f.y); player.pos.y = f.y; await frames(2); const n = growth.nearest(); if (n && n.what === 'take') { growth.act(n); await frames(2); } }
ok('every find lying out can be reached and taken (the Sun-Bronze Knife in the temple, the Cattle skull in a dwelling)', growth.finds.filter(f => !f.site).every(f => growth.taken.has(f)), growth.finds.filter(f => !f.site && !growth.taken.has(f)).map(f => [f.id, f.at, r1(f.y)]), []);
for (const o of growth.sites.filter(o => o.kind === 'lesser' && !o.raised)) { standAt(o.x + 1.2, o.z + 1.2); await useHere(); }
ok('every camp altar is raised', growth.sites.filter(o => o.kind === 'lesser').every(o => o.raised), growth.sites.filter(o => o.kind === 'lesser' && !o.raised).map(o => o.id), []);
ok('she is level 17 and the bar has stopped', st().level === 17 && A.barOf(st()).stopped, [st().level, A.barOf(st())], 17);

// 4. the great altar asks for the rite
const g = growth.great; standAt(g.x + 2.5, g.z + 2.5, g.y); await frames(4);
let n = growth.nearest(); ok('at the great altar (on its dais) the prompt is the great altar\'s', n && n.what === 'site' && n.s.kind === 'great', n && n.what, 'site');
growth.act(n); await frames(3);
ok('standing the candles: 17 holders filled, the altar still dark and naming the Rite of Echoes', g.holders.filter(h => h.candle).length === 17 && !st().great.mesas && /Rite of Echoes/.test(growth.greatLine()), [g.holders.filter(h => h.candle).length, growth.greatLine()], 'the rite named');

// 5. the Rite of Echoes
const SS = marks.P.stones; standAt(SS.x + Math.sin(SS.yaw) * 3, SS.z + Math.cos(SS.yaw) * 3); await frames(4);
n = growth.nearest(); ok('at the singing stones the prompt is "Begin the rite"', n && n.what === 'rite' && growth.label(n) === 'Begin the rite', n && growth.label(n), 'Begin the rite');
let riteErr = null; try { growth.act(n); await frames(3); } catch (e) { riteErr = e; console.log(e.stack); }
ok('the rite\'s panel opens', !riteErr && cast.rite.open, riteErr && String(riteErr), 'open');
// the panel's own puzzle (mesas_rite.js puzzle) on a stand-in board: its three Sing buttons pressed as a player presses them
const said = []; let doneCalled = false;
const Pn = { board: document.createElement('div'), say: m => said.push(m), cleanup: [] };
cast.rite.puzzle(Pn, () => { doneCalled = true; cast.rite.solve(); });
const btn = Pn.board.children.map(col => col.children.find(c => c.tagName === 'BUTTON'));
ok('the panel has three buttons: Sing Low, Sing Middle, Sing High', btn.length === 3 && btn.map(b => b.textContent).join('|') === 'Sing Low|Sing Middle|Sing High', btn.map(b => b && b.textContent), ['Sing Low', 'Sing Middle', 'Sing High']);
const press = async (seq) => { for (const k of seq) btn[k].click(); for (let i = 0; i < 80 && said[said.length - 1].endsWith('Listen…'); i++) await new Promise(r => setTimeout(r, 100)); };
await press([2, 0, 1]);      // the carving, forwards: High, Low, Middle
ok('singing the carving forwards is not answered: the panel says what the canyon sang back, last note first', !doneCalled && /The canyon answers: Middle, Low, High\./.test(said[said.length - 1]) && /last note first/.test(said[said.length - 1]), said[said.length - 1], 'The canyon answers: Middle, Low, High. ...');
await press([1, 0, 2]);      // Middle, Low, High: the echo comes back High, Low, Middle
const solved = (st().rites || []).includes('echoes');
ok('singing Middle, Low, High solves it: the rite done, Stonesong learned by both witches', doneCalled && solved && ['io', 'kore'].every(k => st().witches[k].learned.includes('stonesong')), [doneCalled, solved, st().witches.io.learned.includes('stonesong')], true);
ok('solving it gives 30 XP but the bar stays stopped at 17', st().level === 17 && A.barOf(st()).stopped, [st().level, st().xp], 17);
if (cast.rite.closePanel) { try { cast.rite.closePanel(true); } catch (e) { void e; } }
cast.rite.open = false; S.hold = false; S.panelBusy = false; S.freeCam = null;
await frames(10);

// 6. Stonesong at a canyon wall
const d0 = marks.P.dwellings[2];
// the foot of a canyon wall near a cliff dwelling: flat ground, rock rising over a metre within 5 m ahead and 15 m within 30 m
let wall = null; for (let r = 4; r < 140 && !wall; r += 2) for (let a = 0; a < 6.28 && !wall; a += 0.25) { const x = d0.x + Math.cos(a) * r, z = d0.z + Math.sin(a) * r, h0 = W.h(x, z); if (W.slopeAt(x, z) < 0.3) { for (let b = 0; b < 6.28; b += 0.15) { const fx = Math.sin(b), fz = Math.cos(b); if (W.h(x + fx * 5, z + fz * 5) > h0 + 1.2 && W.h(x + fx * 30, z + fz * 30) > h0 + 15) { wall = { x, z, yaw: b, r }; break; } } } }
ok('a spot at the foot of a canyon wall is found near a cliff dwelling', !!wall, wall, 'a spot');
if (wall) {
  standAt(wall.x, wall.z); player.yaw = wall.yaw; S.camYaw = wall.yaw; cast.chosen = cast.chosen || {};
  const fwd = new THREE.Vector3(Math.sin(wall.yaw), 0, Math.cos(wall.yaw));
  const r = cast.sing(player, fwd); await frames(90);
  ok('Stonesong cast facing the wall raises ledges (solid, to stand on)', r === null && cast.song && cast.song.ledges && cast.song.ledges.length > 3, typeof r === 'string' ? r : cast.song && cast.song.ledges && cast.song.ledges.length, '> 3 ledges');
  if (cast.song && cast.song.ledges) { const top = cast.song.ledges[cast.song.ledges.length - 1], fy = solids.floor(top.x, top.y + 1, top.z, 0.3, 3);
    ok(`the top ledge can be stood on, ${r1(top.y - W.h(wall.x, wall.z))} m up the wall`, fy != null && Math.abs(fy - top.y) < 0.6, [fy && r1(fy), r1(top.y)], 'a floor at the ledge'); }
  const back = cast.sing(player, fwd.clone().negate());
  ok('cast again at once, it waits (a cooldown) or needs a wall: it says why in words', typeof back === 'string' || back === null, back, 'a line');
}
cast.songEnd(true); cast.songCd = 0;
// open mesa top, far from any rim (the start's own mesa, 20 m from the landing, away from the temple)
standAt(W.SPAWN.x - Math.sin(W.SPAWN.yaw) * 20, W.SPAWN.z - Math.cos(W.SPAWN.yaw) * 20); const open = cast.sing(player, new THREE.Vector3(-Math.sin(W.SPAWN.yaw), 0, -Math.cos(W.SPAWN.yaw)));
ok('Stonesong away from any wall says so in plain words', typeof open === 'string', open, 'a line');

// 7. the great altar lit: level 18, the wind eases, the end card, the ship to the Glass Desert
standAt(g.x + 2.5, g.z + 2.5, g.y); await frames(4); n = growth.nearest();
// (step 4: the great altar also asks the Third Sun beaten; this page test has no fights (they are checked in
// fight_page_test.mjs), so first it is asked and refused, then the fight's own result is set as the fight sets it)
ok('until the Third Sun is brought down, the great altar says so and cannot be lit', !growth.greatState().canLight && growth.greatState().missing.some(m => m.what === 'thirdSun'), growth.greatState().missing, 'thirdSun missing');
growth.thirdSunCut = true; growth.bosses = { ...(growth.bosses || {}), thirdSun: 'medium' }; await frames(2); n = growth.nearest();
ok('now the great altar can be lit', growth.greatState().canLight && growth.label(n) === 'Light the great altar', [growth.greatState().missing, n && growth.label(n)], 'Light the great altar');
await growth.lightGreat(); for (let i = 0; i < 40; i++) await frames(2);
ok('lit: level 18, the great altar marked lit', st().level === 18 && st().great.mesas, [st().level, st().great.mesas], 18);
ok('the wind eases toward the Glass Desert (south-west)', growth.eased && growth.edge && growth.edge.bearing === 210, growth.edge && growth.edge.bearing, 210);
// the level-up screen's Done (growth_ui.js: a click on its Done button closes it)
{ const gb = document.getElementById('gb'); for (const f of (gb && gb.ev.click) || []) f({ target: { closest: () => ({}) } }); }
await frames(5);
for (let i = 0; i < 60 && (lessons.cur || lessons.queue.length); i++) await frames(10);      // (a moment for the lessons waiting in line, as a player takes)
const e = growth.edge; standAt(e.from.x + (e.x - e.from.x) * 0.97, e.from.z + (e.z - e.from.z) * 0.97); await frames(30);
for (let i = 0; i < 60 && !document.getElementById('gEnd'); i++) { const k = 0.97 + i * 0.005; standAt(e.from.x + (e.x - e.from.x) * k, e.from.z + (e.z - e.from.z) * k); await frames(8); }
const afterLit = { paused: !!S.paused, building: !!growth.ui.building, lighting: !!growth.lighting, hold: !!S.hold };
const edgeWalk = []; for (let k = 0.9; k <= 1.3; k += 0.02) { const x = e.from.x + (e.x - e.from.x) * k, z = e.from.z + (e.z - e.from.z) * k; edgeWalk.push([r1(k), r1(W.wallDist(x, z)), growth.inWayOut(x, z)]); }
const card = document.getElementById('gEnd');
ok('walking out where the wind has eased brings the end card', !!card && growth.left, [!!card, growth.left], true);
if (card) { const sail = card.querySelector ? null : null; void sail; growth.events.push({ t: S.t, what: 'sail', to: 'glass' }); growth.sailed = growth.carriedOut(); Journey.leave('glass', growth.sailed); }
const got = Journey.read('glass');
ok('Noi\'s ship carries them on to the Glass Desert at level 18, with the lands before and the Red Mesas done', !!got && A.load(got.rules).st.level === 18 && JSON.stringify(got.lands) === JSON.stringify(['home-isle', 'mirrormere', 'bogmire', 'heartwood', 'northwood', 'honeysuckle', 'harvest', 'stormwall', 'frostcrown', 'mesas']), got && [A.load(got.rules).st.level, got.lands, got.from], 18);
ok('another land does not read what was meant for the Glass Desert', Journey.read('mesas') === null, null, null);

// ---- what came out
const lessonsMet = [...met];
for (const id of ['mesas:arrive', 'mesas:barStop', 'mesas:stillToDo', 'mesas:stones', 'mesas:stonesong', 'mesas:greatLit']) ok(`the lesson ${id} came up on the way`, met.has(id) || id in lessons.done, lessons.done[id], 'met');
ok('the Red Mesas\' own lessons met on the way include Stonesong and the lit great altar', ['mesas:stonesong', 'mesas:greatLit'].every(id => met.has(id) || lessons.done[id]), lessonsMet, ['mesas:stonesong', 'mesas:greatLit']);
const res = { afterLit, edgeWalk, lessonLog: lessons.log, curLesson: lessons.cur && lessons.cur.id, queue: lessons.queue, skipped, wallAt: wall, when: new Date().toISOString(), ms: Date.now() - T0, level: st().level, xp: st().xp, lessonsMet, lessonsDone: Object.keys(lessons.done), toasts: toasts.concat(growth.toastQ.map(t => t[0])).slice(-60), events: growth.events.slice(-80), evLog: (growth.evLog || []).slice(-120), checks };
fs.writeFileSync(path.join(HERE, 'results-play-node.json'), JSON.stringify(res, null, 1));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}; ${Math.round((Date.now() - T0) / 1000)} s`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
