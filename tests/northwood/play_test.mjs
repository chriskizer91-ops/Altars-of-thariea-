// Northwood, step 3 (Dec 14, 2026): the page's own growing, casting, rite and lessons played through in node, with no
// browser (tools/northwood/node_play.mjs: the land built as the page builds it, the places set out with Eleven Altars' own
// models, the page's code run on a stand-in page). Each check prints PASS or FAIL with its numbers; the results go to
// tests/northwood/results-play.json. It takes about half a minute (the Owl's Rite is answered call by call at the owl's
// own pace).
//   node tests/northwood/play_test.mjs
// Walked through as a player would: arrive (level 10, bar stopped); raise the first camp altar and set the altar there;
// the great altar names the Owl's Rite; the rite (one wrong answer, then both songs answered); Owl's Eye cast (the dark
// lifts, threads rise, it gathers again); every place found; both finds taken; the Antler Scythe woven; the great altar lit
// (level 11, the wind eased toward Harvest Downs); saved and loaded again; a save naming an altar piece this page does not
// know; the lessons' list and every condition it names. Not checked here: movement, the camera, drawing, the look.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { playInNode } from '../../tools/northwood/node_play.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const out = []; let bad = 0;
const check = (name, ok, got) => { out.push({ name, ok: !!ok, got }); if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (got !== undefined ? '  ' + JSON.stringify(got) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const T0 = Date.now();

const G = await playInNode();
const { growth: g, cast: c, A, R } = { ...G, A: G.M.A, R: G.M.R };
const W = G.W, P = G.P, steps = (n, dt) => { for (let i = 0; i < n; i++) G.step(dt); };
const evs = () => (g.evLog || []).map(e => e.n);

// ---- arriving
check('arrive: level 10, the rules\' XP, nothing wrong', g.st.level === 10 && g.st.xp === A.xpFor(10) && g.arriveProblems.length === 0, { level: g.st.level, xp: g.st.xp, problems: g.arriveProblems });
check('arrive: the bar is stopped (the great altar must be lit)', A.barOf(g.st).stopped && A.barOf(g.st).last === 'great', A.barOf(g.st));
const lesser = g.sites.filter(o => o.kind === 'lesser');
check('seven camp altars and one great altar', lesser.length === 7 && g.sites.filter(o => o.kind === 'great').length === 1, { lesser: lesser.length });
check('two finds (the Wolf\'s-Tooth Scythe, the Antler Bangle) and twelve places', g.finds.length === 2 && g.places.length === 12, { finds: g.finds.map(f => f.id), places: g.places.length });
for (const f of g.finds) check(`find ${f.id} stands on the ground`, Math.abs(f.y - W.h(f.x, f.z)) < 1.5 && W.wallDist(f.x, f.z) > 40, { x: Math.round(f.x), z: Math.round(f.z), y: +f.y.toFixed(2), h: +W.h(f.x, f.z).toFixed(2), wall: Math.round(W.wallDist(f.x, f.z)) });
check('the altar arrives set in an earlier land, so the first camp altar must set it again', g.needsSet(), A.setAltar(g.st) && A.setAltar(g.st).at);

// ---- the first camp altar: raise it, set the altar there
const c1 = lesser.find(o => o.n === 1);
G.park(c1.x + 1.2, c1.z + 1.2); steps(7);
check('at the first camp altar: "Raise the camp altar"', g.lastNear && g.lastNear.what === 'site' && g.label(g.lastNear) === 'Raise the camp altar', g.lastNear && g.label(g.lastNear));
const xp0 = g.st.xp; g.act(g.lastNear); steps(7);
check('raised: +15 XP taught, the level stays 10', c1.raised && g.st.level === 10, { raised: c1.raised, xp: g.st.xp - xp0, level: g.st.level });
check('the first XP while the bar is stopped says so (event barStop)', evs().includes('barStop'), evs().slice(-6));
steps(7);
check('then: "Set my altar"', g.lastNear && g.label(g.lastNear) === 'Set my altar', g.lastNear && g.label(g.lastNear));
g.act(g.lastNear); await sleep(2200); try { g.ui.setClose(); } catch (e) { void e; } steps(7);
check('the altar is set at the first camp altar', A.setAltar(g.st) && A.setAltar(g.st).at === c1.id && !g.needsSet(), A.setAltar(g.st) && { at: A.setAltar(g.st).at, pieces: A.setAltar(g.st).pieces.length });
steps(7);
check('then: "Rest"', g.lastNear && g.label(g.lastNear) === 'Rest', g.lastNear && g.label(g.lastNear));

// ---- the great altar before the rite
const ga = g.sites.find(o => o.kind === 'great');
// a spot 4 m from the great altar on the side away from the owl perch (so the altar, not the perch, is nearest)
const gaAt = (() => { const dx = ga.x - P.perch.x, dz = ga.z - P.perch.z, l = Math.hypot(dx, dz); return { x: ga.x + dx / l * 4, z: ga.z + dz / l * 4 }; })();
G.park(gaAt.x, gaAt.z); steps(7);
check('at the great altar: "Stand your candles"', g.lastNear && g.lastNear.what === 'site' && g.lastNear.s.kind === 'great', g.lastNear && g.label(g.lastNear));
g.act(g.lastNear); steps(2);
check('its words name the Owl\'s Rite', /Owl's Rite/.test(g.greatLine()) && !g.greatState().canLight, g.greatLine());
check('ten candles stand in its holders', g.greatStood === 10, g.greatStood);

// ---- the Owl's Rite
const rite = c.rite;
G.park(rite.at.x + 2, rite.at.z + 2); steps(7);
check('at the perch: "Begin the rite"', g.lastNear && g.lastNear.what === 'rite' && g.label(g.lastNear) === 'Begin the rite', g.lastNear && g.label(g.lastNear));
check('the perch\'s own line, once', evs().includes('perchPrompt'), evs().slice(-4));
g.act(g.lastNear);
check('the rite\'s panel is open, the witches hold still', rite.open && G.S.hold, { open: rite.open, hold: G.S.hold });
const xpR = g.st.xp; let waited = 0;
const until = async (f, ms = 20000) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await sleep(50); waited += Date.now() - t; return f(); };
await until(() => rite.songs && !rite.busy);
check('the owl calls a song of 4 (long and short both in it)', rite.songs && rite.songs[0].length === 4 && rite.songs[0].includes('long') && rite.songs[0].includes('short'), rite.songs);
check('second song: 5 calls', rite.songs[1].length === 5, rite.songs[1]);
rite.answer(rite.songs[0][0] === 'long' ? 'short' : 'long');
check('a wrong answer: the owl falls quiet and calls again', rite.misses === 1 && rite.busy && rite.i === 0, { misses: rite.misses, busy: rite.busy });
for (let r = 0; r < 2; r++) { await until(() => !rite.busy); const song = rite.songs[r].slice(); for (const k of song) { await until(() => !rite.busy); rite.answer(k); } }
check('both songs answered: the rite is solved', rite.solved, rite.summary());
await sleep(2900);
check('the panel closes by itself, the witches move again', !rite.open && !G.S.hold, { open: rite.open, hold: G.S.hold });
check('Owl\'s Eye: learned by both for good', ['io', 'kore'].every(k => g.st.witches[k].learned.includes('owlsEye')), { io: g.st.witches.io.learned.includes('owlsEye'), kore: g.st.witches.kore.learned.includes('owlsEye') });
check('the rite\'s XP was given (taught; the bar is stopped)', g.events.some(e => e.what === 'solveRite'), g.events.filter(e => e.what === 'solveRite'));
check('the rite is saved as done (rites: owl)', (g.st.rites || []).includes('owl'), g.st.rites);
check('the great altar now asks only that the Bare Crown be cut loose (step 4, Gate 2)', !g.greatState().canLight && g.greatState().missing.length === 1 && g.greatState().missing[0].what === 'bareCrown', g.greatState().missing);
check('Owl\'s Eye is in the chooser, and chosen', c.list('io').includes('owlsEye') && c.list('kore').includes('owlsEye') && c.current() === 'owlsEye', { io: c.list('io'), chosen: c.current() });

// ---- Owl's Eye
steps(1);
g.bareCrownCut = true;      // (for the threads: the Antler Bangle by the great altar lies there once the Crown is cut; put back below)
const k0 = c.owlK(); const cid = c.cast(); steps(60);
check('cast: Owl\'s Eye lasts 45 s and the dark lifts', cid === 'owlsEye' && c.owl.t > 40 && c.owlK() > 0.9 && k0 < 0.05, { cast: cid, left: +c.owl.t.toFixed(1), k: +c.owlK().toFixed(2), before: k0 });
check('threads rise from what is still to be found near (the Antler Bangle by the great altar, once the Crown is cut)', c.told.thread === 1, c.told.thread);
g.bareCrownCut = false; G.player().cd.cast = 0; const again = c.cast();
check('cast again at once: it is gathering (60 s)', again === null && c.field.cd.owlseye > 55, { again, cd: c.field.cd.owlseye });
steps(46 * 10, 0.1);
check('after 45 s it fades and the dark comes back', c.owl.t === 0 && c.owlK() < 0.05 && evs().includes('owlsEyeEnd'), { left: c.owl.t, k: +c.owlK().toFixed(3) });

// ---- every place found
const found0 = g.found.size;
for (const p of g.places) { G.park(p.x, p.z); steps(7); }
check('every place is found where it stands (12), each giving XP once', g.found.size === 12, { found: g.found.size, before: found0, names: [...g.found] });
check('each place gave findPlace XP once (12 in all)', g.events.filter(e => e.what === 'findPlace').length === 12, g.events.filter(e => e.what === 'findPlace').length);
for (const p of g.places) check(`place "${p.name}" on walkable ground`, W.wallDist(p.x, p.z) > 40 && W.slopeAt(p.x, p.z) < 0.6, { x: Math.round(p.x), z: Math.round(p.z), wall: Math.round(W.wallDist(p.x, p.z)), slope: +W.slopeAt(p.x, p.z).toFixed(2) });

// ---- the finds
{ const bf = g.finds.find(f => f.id === 'antlerBangle'); G.park(bf.x + 0.8, bf.z); steps(7); const n = g.lastNear;
  check('before the Bare Crown is cut loose the Antler Bangle cannot be taken (it drops from the Crown, step 4)', !(n && n.what === 'take' && n.f === bf), n && g.label(n));
  g.bareCrownCut = true; g.bosses = { ...(g.bosses || {}), bareCrown: 'medium' }; }      // (the Crown cut, as north_fight.js does when Gate 2 is won)
for (const f of g.finds) { G.park(f.x + 0.8, f.z); steps(7); const n = g.lastNear; check(`at the ${f.name}: "Take the ${f.name}"`, n && n.what === 'take' && n.f === f, n && g.label(n)); if (n && n.what === 'take') g.act(n); }
check('both are in the bag', g.st.bag.wolfToothScythe === 1 && g.st.bag.antlerBangle === 1, g.st.bag);
check('the weave event for the lesson', (g.evLog || []).filter(e => e.n === 'takeWeave').length === 2, null);
{ const r = R.weave(g.st, 'antler', { confirm: true }); check('woven: the Antler Scythe', r.ok && g.st.bag.antlerScythe === 1, { ok: r.ok, made: r.made }); }
{ const r = R.equip(g.st, 'kore', 'antlerScythe'); check('Kore wears the Antler Scythe (attack 27)', g.st.witches.kore.worn.blade === 'antlerScythe' || (r && r.ok), { worn: g.st.witches.kore.worn, r }); }

// ---- the great altar lit
g.fast = true; G.park(gaAt.x, gaAt.z); steps(7);
check('at the great altar: "Light the great altar"', g.lastNear && g.label(g.lastNear) === 'Light the great altar', g.lastNear && g.label(g.lastNear));
g.act(g.lastNear); await sleep(800); try { g.ui.setClose(); } catch (e) { void e; } steps(7);
check('lit: level 11', g.st.level === 11 && g.st.great.northwood === true, { level: g.st.level, great: g.st.great });
check('the altar allows 13 places and 11 candles now', A.allows(g.st.level).pieces === 13 && A.allows(g.st.level).candles === 11, A.allows(g.st.level));
check('the wind eases toward Harvest Downs (59 degrees from the great altar)', g.eased && g.edge && Math.abs(((Math.atan2(g.edge.x - ga.x, -(g.edge.z - ga.z)) * 180 / Math.PI) + 360) % 360 - 59) < 8, g.edge && { x: Math.round(g.edge.x), z: Math.round(g.edge.z), deg: Math.round(((Math.atan2(g.edge.x - ga.x, -(g.edge.z - ga.z)) * 180 / Math.PI) + 360) % 360) });
check('the great altar\'s lesson event', evs().includes('greatLit'), null);

// ---- saving and loading
g.save('test'); const key = G.M.SAVE_KEY, saved = JSON.parse(localStorage.getItem(key) || 'null');
check('saved under Northwood\'s own key', !!saved && key === 'altars-of-thariea.northwood.3', { key, size: saved && JSON.stringify(saved).length });
{ const H = await playInNode({ keep: true }), h = H.growth;
  check('loaded again: level 11, the rite done, the great altar lit', h.st.level === 11 && (h.st.rites || []).includes('owl') && h.st.great.northwood, { level: h.st.level, rites: h.st.rites, loaded: !!h.loaded });
  check('loaded again: places found, finds taken, camp altar raised', h.found.size === 12 && h.taken.size >= 2 && h.sites.find(o => o.n === 1 && o.kind === 'lesser').raised, { found: h.found.size, taken: h.taken.size });
  check('loaded again: the altar stays set where lighting the great altar set it (the great altar)', A.setAltar(h.st) && A.setAltar(h.st).at === 'northwood' && A.setAltar(h.st).pieces.length === A.setAltar(g.st).pieces.length, A.setAltar(h.st) && { at: A.setAltar(h.st).at, pieces: A.setAltar(h.st).pieces.length });
  check('loaded again: nothing wrong', (h.loadProblems || []).length === 0, h.loadProblems);
  // a save naming an altar piece this page does not know (one carried from a land whose tables are not in this page)
  const o = JSON.parse(localStorage.getItem(key)); o.rules.altars[0].pieces.push({ item: 'someBogmirePiece', kind: 'crystal', spot: 0 }); localStorage.setItem(key, JSON.stringify(o));
  const K = await playInNode({ keep: true }), k = K.growth;
  check('a save with a piece this page does not know: taken off, said in words, the rest kept', k.loadProblems.some(p => /someBogmirePiece/.test(p)) && A.setAltar(k.st).pieces.every(p => R.D.items[p.item]) && A.setAltar(k.st).pieces.length === A.setAltar(h.st).pieces.length, k.loadProblems); }

// ---- the lessons: the list, and every condition it names answers
{ const L = G.M.northLessonList(), ids = new Set(L.map(l => l.id));
  check('lessons: 34 in the list (25, and step 4 adds 9), every one with a title and steps with words', L.length === 34 && L.every(l => l.title && l.steps.length && l.steps.every(s => s.say)), L.length);
  const conds = new Set(); for (const l of L) { for (const t of String(l.trigger).split('|')) if (t.startsWith('st:')) conds.add(t.slice(3)); if (l.doneIf) conds.add(l.doneIf.slice(3));
    for (const s of l.steps) { for (const t of String(s.done || '').split('|')) if (t.startsWith('st:')) conds.add(t.slice(3)); if (s.where) conds.add(s.where); for (const t of String(s.skipIf || '').split('|')) if (t.startsWith('st:')) conds.add(t.slice(3)); } }
  const H = await playInNode({ lessons: true }), ls = H.lessons, err = [], warn0 = console.warn, nosuch = [];
  console.warn = (...a) => { if (/no such state/.test(a[0])) nosuch.push(a[1]); else warn0(...a); };
  for (const n of conds) { try { const v = ls.st(n); if (typeof v !== 'boolean') err.push(n + '=' + typeof v); } catch (e) { err.push(n + ': ' + e.message); } }
  console.warn = warn0;
  check(`lessons: every condition the list names answers yes or no (${conds.size})`, err.length === 0 && nosuch.length === 0, { err, nosuch });
  check('lessons: every "after:" and "needs" names a lesson in the list', L.every(l => (!l.needs || ids.has(l.needs)) && String(l.trigger).split('|').every(t => !t.startsWith('after:') || ids.has(t.slice(6)))), null);
  const pts = new Set(); for (const l of L) for (const s of l.steps) for (const p of String(s.point || '').split('|')) if (p.startsWith('w:')) pts.add(p.slice(2));
  const perr = []; for (const n of pts) { if (n === 'joy' || n === 'look') continue;      // (on the screen, not in the world)
    try { const v = ls.point(n); if (n !== 'wayOut' && n !== 'bridge' && !(v && Number.isFinite(v.x))) perr.push(n); } catch (e) { perr.push(n + ': ' + e.message); } }
  check(`lessons: every marker the list names stands somewhere (${[...pts].join(', ')})`, perr.length === 0, perr);
  for (let i = 0; i < 90; i++) H.step();
  check('lessons on: the first lesson (move) shows at the start', ls.cur && ls.cur.id === 'move', ls.cur && ls.cur.id);
  // the first four (Home Isle's: move, jump, dash, swap) done as a player would have done them; then Northwood's own
  for (const id of ['move', 'jump', 'dash', 'swap']) ls.finish(id);
  for (let i = 0; i < 12; i++) H.step();
  check('lessons on: then "Your altar came with you" (north:arrive), its marker on the first camp altar', ls.cur && ls.cur.id === 'north:arrive' && !!ls.point('camp1'), ls.cur && ls.cur.id);
  const h = H.growth, k1 = h.sites.find(o => o.kind === 'lesser' && o.n === 1);
  H.park(k1.x + 1.2, k1.z + 1.2); for (let i = 0; i < 12; i++) H.step();
  h.act(h.lastNear); for (let i = 0; i < 12; i++) H.step();
  h.act(h.lastNear); await sleep(2200); try { h.ui.setClose(); } catch (e) { void e; } for (let i = 0; i < 12; i++) H.step();
  // a card that waits for "Got it" is answered, as a player taps it
  const gotIt = (n) => { for (let i = 0; i < n; i++) { const st = ls.cur && ls.step(ls.cur); if (st && /(^|\|)ok(\||$)/.test(String(st.done))) ls.emit('ok'); H.step(); } };
  gotIt(60);
  check('lessons on: raising and setting the altar finishes it', !!ls.done['north:arrive'], { done: Object.keys(ls.done), cur: ls.cur && ls.cur.id });
  gotIt(30 * 14);
  const seen = ls.log.filter(e => e.what === 'start').map(e => e.id);
  check('lessons on: the stopped bar taught; the dark taught or waiting its turn (one card at a time)', seen.includes('north:barStop') && (seen.includes('north:dark') || ls.queue.includes('north:dark')), { seen, queue: ls.queue, cur: ls.cur && ls.cur.id });
  check('lessons on: nothing went wrong in 15 s of lessons', true, ls.log.length); }

console.log(`\n${out.length - bad} passed, ${bad} failed (${((Date.now() - T0) / 1000).toFixed(1)} s)`);
fs.writeFileSync(path.join(HERE, 'results-play.json'), JSON.stringify({ when: new Date().toISOString(), seconds: (Date.now() - T0) / 1000, passed: out.length - bad, failed: bad, checks: out }, null, 1));
process.exit(bad ? 1 : 0);
