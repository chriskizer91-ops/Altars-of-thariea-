// Harvest Downs, step 3 (Dec 14, 2026): the page's own growing, casting, rite and lessons played through in node, with no
// browser (tools/harvest/node_play.mjs: the land built as the page builds it, the places set out with Eleven Altars' own
// models, the page's code run on a stand-in page). Made from Northwood's tests/northwood/play_test.mjs. Each check prints
// PASS or FAIL with its numbers; the results go to tests/harvest/results-play.json.
//   node tests/harvest/play_test.mjs
// Walked through as a player would: arrive (level 11, the bar open to 12); raise the first camp altar (the Straw Star on
// it) and set the altar there; the great altar names level 12 and the Rite of the Last Sheaf; the rite at the brass scales
// in the great barn (a wrong balance first, then the one answer, weight by weight, settled by Eleven Altars' own scales);
// Thistledown learned; every place found, every camp altar raised (level 12, then the bar stops); every find taken; the
// great altar lit (level 13, the wind eased at the ford toward the Stormwall); saved and loaded; a save naming an altar
// piece this page does not know; a journey save carried in from Northwood; the lessons' list and every condition it
// names; the lessons played through the arrival. Not checked here: movement, the camera, drawing, the look.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { playInNode } from '../../tools/harvest/node_play.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const out = []; let bad = 0;
const check = (name, ok, got) => { out.push({ name, ok: !!ok, got }); if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (got !== undefined ? '  ' + JSON.stringify(got) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const T0 = Date.now();
const deg = (from, to) => Math.round(((Math.atan2(to.x - from.x, -(to.z - from.z)) * 180 / Math.PI) + 360) % 360);

const G = await playInNode();
const { growth: g, cast: c } = G, A = G.M.A, R = G.M.R, RITE = G.M.RITE;
const W = G.W, P = G.P, steps = (n, dt) => { for (let i = 0; i < n; i++) G.step(dt); };
const evs = () => (g.evLog || []).map(e => e.n);
const near = () => g.lastNear && g.label(g.lastNear);

// ---- arriving
check('arrive: level 11, the rules\' XP, nothing wrong', g.st.level === 11 && g.st.xp === A.xpFor(11) && g.arriveProblems.length === 0, { level: g.st.level, xp: g.st.xp, problems: g.arriveProblems });
{ const b = A.barOf(g.st); check('arrive: the bar is open to level 12 (190 XP to go)', !b.stopped && b.toGo === 190 && A.xpFor(12) === 1230, b); }
check('arrive: the five great altars before are lit, and eight rites done', ['home', 'mirrormere', 'bogmire', 'heartwood', 'northwood'].every(k => g.st.great[k]) && (g.st.rites || []).length === 8, { great: g.st.great, rites: g.st.rites });
const lesser = g.sites.filter(o => o.kind === 'lesser');
check('seven camp altars and one great altar', lesser.length === 7 && g.sites.filter(o => o.kind === 'great').length === 1, { lesser: lesser.length });
check('seven finds (three to wear, four altar pieces; the Straw Star on the first camp altar) and eight places', g.finds.length === 7 && g.finds.filter(f => f.kind === 'gear').length === 3 && g.finds.filter(f => f.site).length === 1 && g.places.length === 8, { finds: g.finds.map(f => f.id), places: g.places.map(p => p.name) });
for (const f of g.finds.filter(f => !f.site)) check(`find ${f.id} lies on the ground, inside the river`, Math.abs(f.y - W.h(f.x, f.z)) < 1.5 && W.wallDist(f.x, f.z) > 40 && W.h(f.x, f.z) > W.wlAt(f.x, f.z), { x: Math.round(f.x), z: Math.round(f.z), y: +f.y.toFixed(2), h: +W.h(f.x, f.z).toFixed(2), wall: Math.round(W.wallDist(f.x, f.z)) });
check('the altar arrives set in Northwood, so the first camp altar must set it again', g.needsSet() && A.setAltar(g.st).at === 'northwood', A.setAltar(g.st) && A.setAltar(g.st).at);

// ---- the first camp altar: raise it (the Straw Star on it), set the altar there
const c1 = lesser.find(o => o.n === 1);
check('the first camp altar is near where Noi sets them down (under 40 m)', Math.hypot(c1.x - W.SPAWN.x, c1.z - W.SPAWN.z) < 40, Math.round(Math.hypot(c1.x - W.SPAWN.x, c1.z - W.SPAWN.z)));
G.park(c1.x + 1.2, c1.z + 1.2); steps(7);
check('at the first camp altar: "Raise the camp altar"', near() === 'Raise the camp altar', near());
const xp0 = g.st.xp; g.act(g.lastNear); steps(7);
check('raised: +15 XP, the Straw Star given', c1.raised && g.st.xp - xp0 === 15 && g.st.held.strawStar === 1, { raised: c1.raised, xp: g.st.xp - xp0, straw: g.st.held.strawStar });
steps(7);
check('then: "Set my altar"', near() === 'Set my altar', near());
g.act(g.lastNear); await sleep(2200); try { g.ui.setClose(); } catch (e) { void e; } steps(7);
check('the altar is set at the first camp altar', A.setAltar(g.st) && A.setAltar(g.st).at === c1.id && !g.needsSet(), A.setAltar(g.st) && { at: A.setAltar(g.st).at, pieces: A.setAltar(g.st).pieces.length });
steps(7);
check('then: "Rest"', near() === 'Rest', near());
// the Straw Star on the altar (take a piece off first: 13 places at level 11), set again
{ const pl = g.st.plan; pl.pieces = [...pl.pieces.slice(0, 12), 'strawStar']; const k = A.checkPlan(g.st);
  check('the Straw Star planned in place of the 13th piece: the plan is good', k.ok, k.problems); }
steps(7); check('the plan differs from what stands: "Set my altar" again', near() === 'Set my altar', near());
g.act(g.lastNear); await sleep(2200); try { g.ui.setClose(); } catch (e) { void e; } steps(7);
check('set: the Straw Star stands on the altar, Harvest Moon in its full form for Io', A.setAltar(g.st).pieces.some(p => p.item === 'strawStar') && c.form('io', 'harvestMoon') === 'full', { form: c.form('io', 'harvestMoon') });

// ---- the great altar before the rite
const ga = g.sites.find(o => o.kind === 'great');
check('the great altar stands in the chalk horse\'s eye', Math.hypot(ga.x - P.horse.eye.x, ga.z - P.horse.eye.z) < P.horse.eye.r + 1, { great: { x: Math.round(ga.x), z: Math.round(ga.z) }, eye: { x: Math.round(P.horse.eye.x), z: Math.round(P.horse.eye.z), r: P.horse.eye.r } });
G.park(ga.x + 4, ga.z); steps(7);
check('at the great altar: "Stand your candles"', g.lastNear && g.lastNear.what === 'site' && g.lastNear.s.kind === 'great' && near() === 'Stand your candles', near());
g.act(g.lastNear); steps(2);
check('its words name level 12 and the Rite of the Last Sheaf', /level 12/.test(g.greatLine()) && /Rite of the Last Sheaf/.test(g.greatLine()) && !g.greatState().canLight, g.greatLine());
check('eleven candles stand in its twelve holders', g.greatStood === 11 && ga.holders.length === 12, { stood: g.greatStood, holders: ga.holders.length });
{ G.scene.updateMatrixWorld(true); const V = new G.M.THREE.Vector3(), fl = g.great.model.floor || {}, ds = ga.holders.map(h => { h.grp.getWorldPosition(V); return { d: +Math.hypot(V.x - ga.x, V.z - ga.z).toFixed(2), y: +(V.y - ga.y).toFixed(2) }; });
  check('the twelve holders stand in a ring on the dais floor, inside its edge, the same distance out', ds.every(o => o.d > 1.5 && o.d < (fl.r || 5)) && Math.max(...ds.map(o => o.d)) - Math.min(...ds.map(o => o.d)) < 0.01, { floorR: fl.r, d: ds[0].d, y: ds.map(o => o.y) }); }

// ---- the Rite of the Last Sheaf
const rite = c.rite, at = rite.at;
check('the scales stand inside the great barn, on its floor', Math.hypot(at.x - at.barn.x, at.z - at.barn.z) < 7 * at.barn.s && Math.abs(at.y - W.h(at.x, at.z)) < 1.2, { at: { x: +at.x.toFixed(1), z: +at.z.toFixed(1), y: +at.y.toFixed(2) }, ground: +W.h(at.x, at.z).toFixed(2), barn: at.barn });
check('the rite has exactly one answer: 7 + 3 = 1 + 9', RITE.answers().length === 1 && JSON.stringify(RITE.answers()[0]) === JSON.stringify({ w1: 'R', w3: 'L', w9: 'R' }), RITE.answers());
G.park(at.x + Math.sin(at.yaw + Math.PI / 2) * 2, at.z + Math.cos(at.yaw + Math.PI / 2) * 2); steps(7);
check('at the scales: "Begin the rite"', g.lastNear && g.lastNear.what === 'rite' && near() === 'Begin the rite', near());
check('the scales\' own line, once (event scalesPrompt)', evs().includes('scalesPrompt'), evs().slice(-4));
g.act(g.lastNear);
check('the rite\'s panel is open, the witches hold still', rite.open && G.S.hold, { open: rite.open, hold: G.S.hold });
const xpR = g.st.xp;
// a wrong balance first: all three in the right pan (7 against 13)
for (const w of ['w1', 'w3', 'w9']) { rite.move(w); rite.move(w); }
steps(90);
check('a wrong balance (all three weights in the right pan, 7 against 13): not solved', !rite.solved && RITE.sides(rite.where).join(' : ') === '7 : 13', rite.summary().where);
// then the answer: the 3 back round to the left (R -> home -> L)
rite.move('w3'); rite.move('w3');
check('then the 3 in the left pan: 10 against 10', RITE.balanced(rite.where) && RITE.sides(rite.where).join(' : ') === '10 : 10', rite.where);
let t = 0; while (!rite.solved && t < 600) { G.step(1 / 30); t++; }
check('the beam settles level and the rite is solved (Eleven Altars\' own scales)', rite.solved, { frames: t, summary: rite.summary() });
await sleep(2900); steps(3);
check('the panel closes by itself, the witches move again', !rite.open && !G.S.hold, { open: rite.open, hold: G.S.hold });
check('Thistledown: learned by both for good', ['io', 'kore'].every(k => g.st.witches[k].learned.includes('thistledown')), null);
check('the rite\'s XP (+30)', g.st.xp - xpR === 30, g.st.xp - xpR);
check('the rite is saved as done (rites: lastSheaf)', (g.st.rites || []).includes('lastSheaf'), g.st.rites);
check('Thistledown is never in the chooser (always on)', !c.list('io').includes('thistledown') && !c.list('kore').includes('thistledown'), null);
check('the great altar now asks for level 12 and the Gleaner (step 4)', !g.greatState().canLight && g.greatState().missing.map(m => m.what).join() === 'level,gleaner', g.greatState().missing);

// ---- casting what the land teaches
for (const [who, id] of [['io', 'harvestMoon'], ['io', 'moonflowerGarden'], ['io', 'featherfoot']]) {
  if (G.player().kind !== who) G.swap(); c.pick(id); G.player().cd.cast = 0; for (const k of Object.keys(c.field.cd || {})) c.field.cd[k] = 0;
  const got = c.cast(); steps(30);
  check(`cast ${id} as ${who === 'io' ? 'Io' : 'Kore'}`, got === id && evs().includes('cast:' + id), { got }); }

// ---- every place found, every camp altar raised: level 12, then the bar stops
for (const p of g.places) { G.park(p.x, p.z); steps(7); }
check('every place is found where it stands (8), each giving XP once', g.found.size === 8 && g.events.filter(e => e.what === 'findPlace').length === 8, { found: [...g.found] });
for (const o of lesser.filter(o => !o.raised)) { G.park(o.x + 1.2, o.z + 1.2); steps(7); if (g.lastNear && near() === 'Raise the camp altar') g.act(g.lastNear); steps(7); }
check('every camp altar is raised (7)', lesser.every(o => o.raised), lesser.filter(o => !o.raised).map(o => o.id));
check('level 12, and the bar stops there (the great altar must be lit)', g.st.level === 12 && A.barOf(g.st).stopped, A.barOf(g.st));
check('the stopped bar was said (event barStop)', evs().includes('barStop'), null);
check('at level 12 the great altar still waits for the Gleaner (step 4)', !g.greatState().canLight && g.greatState().missing.map(m => m.what).join() === 'gleaner', g.greatState().missing);
g.gleanerBeaten = true; g.bosses = { ...(g.bosses || {}), gleaner: 'medium' };      // (as beating it would: tests/harvest/fight_page_test.mjs plays the fight itself)
check('the Gleaner beaten: the great altar can now be lit', g.greatState().canLight, g.greatState().missing);

// ---- the finds
for (const f of g.finds.filter(f => !f.site)) { G.park(f.x + 0.8, f.z); steps(7); const n = g.lastNear; check(`at the ${f.name}: "Take the ${f.name}"`, n && n.what === 'take' && n.f === f, n && g.label(n)); if (n && n.what === 'take') g.act(n); }
check('the three to wear are in the bag', g.st.bag.reapersScythe === 1 && g.st.bag.moonpetalStaff === 1 && g.st.bag.mothBrooch === 1, g.st.bag);
check('the three altar pieces are held', ['poppiesCornflowers', 'stonewareCrock', 'flintBlades'].every(id => g.st.held[id] === 1), g.st.held);
{ const r = R.equip(g.st, 'io', 'moonpetalStaff'); check('Io holds the Moonpetal Staff: Moonsteel is hers while she does', (r && r.ok !== false) && c.list('io').includes('moonsteel'), { r: r && r.ok, list: c.list('io') }); }

// ---- the great altar lit
g.fast = true; G.park(ga.x + 4, ga.z); steps(7);
check('at the great altar: "Light the great altar"', near() === 'Light the great altar', near());
g.act(g.lastNear); await sleep(800); try { g.ui.setClose(); } catch (e) { void e; } steps(7);
check('lit: level 13', g.st.level === 13 && g.st.great.harvest === true, { level: g.st.level, great: g.st.great });
check('the altar allows 15 places and 13 candles now', A.allows(g.st.level).pieces === 15 && A.allows(g.st.level).candles === 13, A.allows(g.st.level));
check('the wind eases at the ford (toward the Stormwall)', g.eased && g.edge && g.edge.ford && Math.hypot(g.edge.shore.x - P.ford.x, g.edge.shore.z - P.ford.z) < 40, g.edge && { edge: { x: Math.round(g.edge.x), z: Math.round(g.edge.z) }, deg: deg(W.middle || { x: 0, z: 0 }, g.edge), ford: { x: Math.round(P.ford.x), z: Math.round(P.ford.z) } });
check('the great altar\'s lesson event', evs().includes('greatLit'), null);
// ---- going out over the ford, where the wind has eased: the end card ("Sail on to the Stormwall")
{ const LEAVE = JSON.parse(fs.readFileSync(path.join(HERE, '..', '..', 'game', 'harvest', 'harvest_finds.json'), 'utf8')).wayOut.leaveAt;
  const e = g.edge, ux = (e.x - e.from.x) / e.r, uz = (e.z - e.from.z) / e.r;
  G.park(e.from.x + ux * (e.r - 30), e.from.z + uz * (e.r - 30)); steps(3);
  check('near the ford, before going out: no end card yet', !g.left, { wallDist: +W.wallDist(G.player().pos.x, G.player().pos.z).toFixed(1) });
  let r = e.r - 40, out = null; while (r < e.r + 300) { const x = e.from.x + ux * r, z = e.from.z + uz * r; if (W.wallDist(x, z) < -LEAVE - 2) { out = { x, z }; break; } r += 2; }
  if (out) { G.park(out.x, out.z); steps(7); }
  check('past the wall\'s line at the ford, the end card comes (the build is left, and saved)', !!out && g.left === true && g.events.some(o => o.what === 'left'), { leaveAt: LEAVE, out: out && { x: Math.round(out.x), z: Math.round(out.z) }, left: g.left });
  G.S.paused = false; g.left = false; G.park(ga.x + 4, ga.z); steps(2); }

// ---- saving and loading
g.save('test'); const key = G.M.SAVE_KEY, saved = JSON.parse(localStorage.getItem(key) || 'null');
check('saved under Harvest Downs\' own key', !!saved && key === 'altars-of-thariea.harvest.1', { key, size: saved && JSON.stringify(saved).length });
{ const H = await playInNode({ keep: true }), h = H.growth;
  check('loaded again: level 13, the rite done, the great altar lit', h.st.level === 13 && (h.st.rites || []).includes('lastSheaf') && h.st.great.harvest, { level: h.st.level, rites: h.st.rites, loaded: !!h.loaded });
  check('loaded again: places found, finds taken, every camp altar raised', h.found.size === 8 && h.taken.size >= 7 && h.sites.filter(o => o.kind === 'lesser').every(o => o.raised), { found: h.found.size, taken: h.taken.size });
  check('loaded again: the scales stand balanced as they were left', RITE.balanced(H.cast.rite.where), H.cast.rite.where);
  check('loaded again: nothing wrong', (h.loadProblems || []).length === 0, h.loadProblems);
  const o = JSON.parse(localStorage.getItem(key)); o.rules.altars[0].pieces.push({ item: 'someStormwallPiece', kind: 'crystal', spot: 0 }); localStorage.setItem(key, JSON.stringify(o));
  const K = await playInNode({ keep: true }), k = K.growth;
  check('a save with a piece this page does not know: taken off, said in words, the rest kept', k.loadProblems.some(p => /someStormwallPiece/.test(p)) && A.setAltar(k.st).pieces.every(p => R.D.items[p.item]) && A.setAltar(k.st).pieces.length === A.setAltar(h.st).pieces.length, k.loadProblems); }

// ---- the journey: what Harvest Downs carries on to the Stormwall, and a save carried in from Northwood
{ const J = G.M.JLAND.harvest; check('the journey knows Harvest Downs: Chapter VI, The Reaping, levels 11 and 12, on to the Stormwall', J && J.roman === 'VI' && J.title === 'The Reaping' && JSON.stringify(J.levels) === '[11,12]', J);
  const carried = g.carriedOut ? g.carriedOut() : null;
  check('what the witches carry on to the Stormwall: the rules save at level 13', !!carried && carried.rules && carried.rules.level === 13, carried && { level: carried.rules && carried.rules.level, keys: Object.keys(carried) }); }

{ const AR = JSON.parse(fs.readFileSync(path.join(HERE, '..', '..', 'game', 'harvest', 'harvest_arrive.json'), 'utf8'));
  const rules = { ...JSON.parse(JSON.stringify(AR.save)), xp: 900 };      // (a save carried from Northwood, counted by an earlier table: under 1040 (Dec 15: one bar table for the game))
  const J = await playInNode({ saves: { 'altarsOfThariea.journey': { to: 'harvest', when: 1, carried: { rules, from: 'northwood', lands: ['home-isle', 'mirrormere', 'bogmire', 'heartwood'], t: 3600, beaten: { mirrormere: 'medium' }, lowest: 'medium' } } } }), j = J.growth;
  check('carried in from Northwood by the journey: used instead of the built arrival', j.arrived && j.arrived.by === 'journey' && j.st.level === 11, j.arrived);
  check('carried XP under this land\'s count for level 11 is lifted to it (900 to 1040), the level kept', j.st.xp === 1040 && j.arrived.xpCarried === 900, { xp: j.st.xp, carried: j.arrived.xpCarried });
  check('what travels on is kept: the lands done, the time, the settings beaten at', j.journey.lands.includes('heartwood') && j.journey.t === 3600 && j.journey.beaten.mirrormere === 'medium' && j.journey.lowest === 'medium', j.journey); }

// ---- the lessons: the list, and every condition it names answers
{ const L = G.M.harvestLessonList(), ids = new Set(L.map(l => l.id));
  check(`lessons: ${L.length} in the list, every one with a title and steps with words`, L.length >= 25 && L.every(l => l.title && l.steps.length && l.steps.every(s => s.say)), L.length);
  const conds = new Set(); for (const l of L) { for (const t of String(l.trigger).split('|')) if (t.startsWith('st:')) conds.add(t.slice(3)); if (l.doneIf) conds.add(l.doneIf.slice(3));
    for (const s of l.steps) { for (const t of String(s.done || '').split('|')) if (t.startsWith('st:')) conds.add(t.slice(3)); if (s.where) conds.add(s.where); for (const t of String(s.skipIf || '').split('|')) if (t.startsWith('st:')) conds.add(t.slice(3)); } }
  const H = await playInNode({ lessons: true }), ls = H.lessons, err = [], warn0 = console.warn, nosuch = [];
  console.warn = (...a) => { if (/no such state/.test(a[0])) nosuch.push(a[1]); else warn0(...a); };
  for (const n of conds) { try { const v = ls.st(n); if (typeof v !== 'boolean') err.push(n + '=' + typeof v); } catch (e) { err.push(n + ': ' + e.message); } }
  console.warn = warn0;
  check(`lessons: every condition the list names answers yes or no (${conds.size})`, err.length === 0 && nosuch.length === 0, { err, nosuch });
  check('lessons: every "after:", "needs" and "known" names a lesson (here or on an earlier land)', L.every(l => (!l.needs || ids.has(l.needs)) && String(l.trigger).split('|').every(t => !t.startsWith('after:') || ids.has(t.slice(6)))), null);
  const pts = new Set(); for (const l of L) for (const s of l.steps) for (const p of String(s.point || '').split('|')) if (p.startsWith('w:')) pts.add(p.slice(2));
  const perr = []; for (const n of pts) { if (n === 'joy' || n === 'look') continue;
    try { const v = ls.point(n); if (n !== 'wayOut' && !(v && Number.isFinite(v.x))) perr.push(n); } catch (e) { perr.push(n + ': ' + e.message); } }
  check(`lessons: every marker the list names stands somewhere (${[...pts].join(', ')})`, perr.length === 0, perr);
  for (let i = 0; i < 90; i++) H.step();
  check('lessons on: the first lesson (move) shows at the start', ls.cur && ls.cur.id === 'move', ls.cur && ls.cur.id);
  for (const id of ['move', 'jump', 'dash', 'swap']) ls.finish(id);
  for (let i = 0; i < 12; i++) H.step();
  check('lessons on: then "Your altar came with you" (harvest:arrive), its marker on the first camp altar', ls.cur && ls.cur.id === 'harvest:arrive' && !!ls.point('camp1'), ls.cur && ls.cur.id);
  const h = H.growth, k1 = h.sites.find(o => o.kind === 'lesser' && o.n === 1);
  H.park(k1.x + 1.2, k1.z + 1.2); for (let i = 0; i < 12; i++) H.step();
  h.act(h.lastNear); for (let i = 0; i < 12; i++) H.step();
  h.act(h.lastNear); await sleep(2200); try { h.ui.setClose(); } catch (e) { void e; } for (let i = 0; i < 12; i++) H.step();
  const gotIt = (n) => { for (let i = 0; i < n; i++) { const st = ls.cur && ls.step(ls.cur); if (st && /(^|\|)ok(\||$)/.test(String(st.done))) ls.emit('ok'); H.step(); } };
  gotIt(60);
  check('lessons on: raising and setting the altar finishes it', !!ls.done['harvest:arrive'], { done: Object.keys(ls.done), cur: ls.cur && ls.cur.id });
  gotIt(30 * 10);
  const seen = ls.log.filter(e => e.what === 'start').map(e => e.id);
  check('lessons on: the Straw Star lesson starts (it was on the first camp altar)', seen.includes('harvest:straw') || ls.queue.includes('harvest:straw'), { seen, queue: ls.queue, cur: ls.cur && ls.cur.id });
  // a player who did lessons on earlier lands in this browser is not taught them again
  const E = await playInNode({ lessons: true, saves: { 'altars-of-thariea.northwood.3': { v: 1, lessons: { done: { move: 1, jump: 1, dash: 1, swap: 1, chooser: 1, take: 1 }, met: ['move', 'jump', 'dash', 'swap', 'chooser', 'take'] } }, 'altars-of-thariea.bogmire.3': { v: 1, lessons: { done: { 'bog:featherfoot': 1 } } } } });
  check('lessons from earlier lands are kept (Northwood\'s move .. take; Bogmire Fen\'s Featherfoot makes harvest:featherfoot known)', ['move', 'jump', 'dash', 'swap', 'chooser', 'take', 'bog:featherfoot'].every(id => E.lessons.done[id]), Object.keys(E.lessons.done)); }

console.log(`\n${out.length - bad} passed, ${bad} failed (${((Date.now() - T0) / 1000).toFixed(1)} s)`);
fs.writeFileSync(path.join(HERE, 'results-play.json'), JSON.stringify({ when: new Date().toISOString(), seconds: (Date.now() - T0) / 1000, passed: out.length - bad, failed: bad, checks: out }, null, 1));
process.exit(bad ? 1 : 0);
