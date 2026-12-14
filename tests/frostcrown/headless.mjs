// Frostcrown Peaks, step 3: the whole page played through in node, with no drawing (Dec 14, 2026: no browser that draws 3D
// on this machine). The page's own code runs (headless_boot.mjs: game/frostcrown/frost_play.js bundled as build.mjs bundles
// it, on a stand-in browser); the land, the places, the wall and the whiteout, the witches, the growing, casting, the rite
// and the lessons are all the real ones. The game is driven by its own controls (keys, its frame()) and its own test
// hooks (window.__M, as the Python page tests use): the landing and Noi's line, walking, the whiteout at the wall, every
// place found, every find taken, every camp altar raised, an ice wall and its line, the Rite of the Frozen Rings pressed
// through its own panel's buttons, Ember-in-Hand cast (the whiteout held off, an ice wall melted), the great altar lit
// (level 16), the way on toward the Red Mesas (no whiteout there) and the end card's "Sail on". It proves the code runs
// and the rules hold in play; it cannot show how anything looks or how fast it runs. Writes results-headless.json.
//     node tests/frostcrown/headless.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { start } from './headless_boot.mjs';
import { bundleForNode, REPO } from '../../tools/frostcrown/node_bundle.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const T0 = Date.now();
// the rite's own rules (frost_rite.js), to find the shortest way through it as a player would work it out
const riteFile = await bundleForNode(`export { press, answered, fresh, NAMES } from '${path.join(REPO, 'game/frostcrown/frost_rite.js')}';`, 'rite_rules_node.mjs');
const RR = await import(riteFile);
const realLog = console.log; console.warn = () => {}; console.log = (...a) => { if (!/skinning/.test(String(a[0]))) realLog(...a); };
const { M, errors, seconds } = await start('?preset=laptop&test&lessons');
const checks = [], res = { when: new Date().toISOString(), startSeconds: +seconds.toFixed(1), checks };
const ok = (name, pass, got) => { checks.push({ name, pass: !!pass, got }); realLog((pass ? 'PASS ' : 'FAIL ') + name + '  ' + JSON.stringify(got)); };
if (!M) { ok('the page starts', false, errors); fs.writeFileSync(path.join(HERE, 'results-headless.json'), JSON.stringify(res, null, 1)); process.exit(1); }
const { world: W, growth: G, cast: C, edge: E, marks, S, solids } = M, P = W.P;
// what the page says (its toast), every frame
const said = []; const toastEl = document.getElementById('toast');
const step = (sec, dt = 1 / 30) => { for (let i = 0; i < Math.round(sec / dt); i++) { M.frame(dt); const t = toastEl.textContent; if (t && said[said.length - 1] !== t) said.push(t); } };
const floorAt = (x, z, y0) => { const g = W.h(x, z), f = solids.floor(x, (y0 ?? g) + 6, z, 0.3, 30); return f !== null && f > g - 0.5 ? Math.max(f, g) : g; };
const stand = (x, z, yaw = 0, y) => { for (const w of [M.player, M.ally]) { const dx = w === M.player ? 0 : 1.6; w.pos.set(x + dx, y ?? floorAt(x + dx, z), z); w.vy = 0; w.ground = true; w.soar = false; w.flyV = null; w.yaw = yaw; } S.camYaw = yaw; S.snap = true; };
const near = () => G.nearest();
const sum = () => G.summary();
const xp0 = G.st.xp;

// ---------------------------------------------------------------- arriving
step(3.5);
{ const s = sum();
  ok('the page starts in node with no errors, at the landing below the snow line', !errors.length && Math.hypot(M.player.pos.x - P.landing.x, M.player.pos.z - P.landing.z) < 12, { errors: errors.length, at: [M.player.pos.x, M.player.pos.z].map(v => +v.toFixed(1)), landing: [P.landing.x, P.landing.z].map(v => +v.toFixed(1)), seconds: res.startSeconds });
  ok('arrives at level 15 with every earlier great altar lit and Frostcrown\'s dark; the bar stopped here for its great altar', s.level === 15 && ['home', 'mirrormere', 'bogmire', 'heartwood', 'northwood', 'harvest', 'stormwall'].every(k => s.greatLit[k]) && !s.greatLit.frostcrown && s.bar.stopped, { level: s.level, xp: s.xp, lit: Object.keys(s.greatLit).filter(k => s.greatLit[k]), bar: s.bar });
  ok('Noi\'s line is said on arriving ("Every lamp lit, so you can find your way down")', said.some(t => /Every lamp lit/.test(t)), said.slice(0, 4));
  ok('both witches carry Thistledown and Ivyhold from the lands before', ['io', 'kore'].every(w => s.learned[w].includes('thistledown') && s.learned[w].includes('ivyhold')), s.learned); }

// ---------------------------------------------------------------- walking
{ const p0 = M.player.pos.clone(); globalThis.__key('KeyW', true); step(3); globalThis.__key('KeyW', false); step(0.5);
  ok('walking: W carries her on over the snow', M.player.pos.distanceTo(p0) > 8, { moved: +M.player.pos.distanceTo(p0).toFixed(1) }); }

// ---------------------------------------------------------------- the way up: on foot from the landing to the ice town
{ // she walks (W held, the camera turned toward the town each step, as a player steers); the sheer rule and Ivyhold (carried
  // from the Stormwall) are the page's own. 642 m on the straight line; up to 200 s of game time
  stand(P.landing.x, P.landing.z); S.noDraw = true; globalThis.__key('KeyW', true); let t = 0, climbT = 0, best = 1e9;
  while (t < 200) { const p = M.player.pos, yaw = Math.atan2(P.town.x - p.x, P.town.z - p.z); S.camYaw = yaw; step(0.5); t += 0.5; if (M.player.climbing) climbT += 0.5; const d = Math.hypot(P.town.x - p.x, P.town.z - p.z); best = Math.min(best, d); if (d < 30) break; }
  globalThis.__key('KeyW', false); S.noDraw = false; step(0.3);
  ok('the way up: on foot (W, steering toward the town) from the landing she reaches the ice town', best < 30, { seconds: t, nearest: +best.toFixed(1), climbingSeconds: climbT, at: [M.player.pos.x, M.player.pos.z].map(v => +v.toFixed(1)) });
  res.wayUp = { seconds: t, nearest: best, climbingSeconds: climbT }; }

// ---------------------------------------------------------------- the whiteout at the wall
{ // a spot just inside the wall, south of the landing (edgeD about 0.95)
  let spot = null; for (let r = 0; r < 400 && !spot; r += 1) { const x = P.landing.x, z = P.landing.z + r; if (W.edgeD(x, z) > 0.95) spot = { x, z }; }
  stand(spot.x, spot.z, Math.PI); const e0 = W.edgeD(spot.x, spot.z); step(1.5);
  const storm = E.stormT, foot = E.footForce, e1 = W.edgeD(M.player.pos.x, M.player.pos.z);
  ok('near the wall the whiteout thickens the haze (stormT) and drives her back inward on foot', storm > 0.3 && e1 < e0, { at: [spot.x, spot.z].map(v => +v.toFixed(1)), edgeD: [+e0.toFixed(3), +e1.toFixed(3)], stormT: +storm.toFixed(2), footForce: +foot.toFixed(2) });
  ok('its line is said: "The whiteout drives you back." (or the whiteout lesson\'s)', said.some(t => /whiteout/i.test(t)), said.filter(t => /whiteout|wind/i.test(t)).slice(-3));
  res.whiteout = { at: spot, stormT: storm, footForce: foot }; }

// ---------------------------------------------------------------- every place found
{ const where = G.where(), before = G.st.xp;
  for (const l of where.places) { stand(l.x, l.z); step(0.6); }
  const s = sum();
  ok(`every place found (${where.places.length}): ${where.places.map(l => l.name).join(', ')}`, s.found.length === where.places.length && where.places.length === 7, s.found);
  const xp = G.events.filter(v => v.what === 'findPlace').reduce((t, v) => t + v.xp, 0);
  ok('each gives 20 XP, which teaches (as Northwood\'s); the bar stays stopped at 15 until the great altar', xp === 20 * where.places.length && G.st.xp === before && G.st.level === 15, { xpEarned: xp, barXp: G.st.xp - before, level: G.st.level }); }

// ---------------------------------------------------------------- an ice wall, before Ember-in-Hand
{ const K = W.kinds.icewall, cave = P.cave; let best = null;
  K.items.forEach((it, i) => { const d = Math.hypot(it[0] - P.landing.x, it[2] - P.landing.z); if (Math.hypot(it[0] - cave.x, it[2] - cave.z) > 20 && (!best || d < best.d)) best = { it, i, d }; });
  const [x, , z] = best.it; stand(x + 3, z + 3); step(1.2);
  ok('beside an ice wall, before the rite, its own line is told (the event now; the words when the queue reaches them, checked at the end)', (G.evLog || []).some(e => e.n === 'iceWall'), (G.evLog || []).filter(e => e.n === 'iceWall'));
  res.iceWall = { x, z, n: K.items.length }; }

// ---------------------------------------------------------------- every find taken, every camp altar raised
{ const where = G.where(); let taken = 0;
  // step 4: the Hoarfrost Bell lies in the ice town only once the Rime Orrery is cut loose (no fights on this run: the gate's
  // own check is tests/frostcrown/fight_page_test.mjs); it is first looked for and must not be there, then the gate is
  // counted won (as frost_fight.js finish does) and it is taken
  { const bf = where.finds.find(f => f.id === 'hoarfrostBell'), gf = G.finds.find(f => f.id === 'hoarfrostBell'); if (bf) { stand(bf.x, bf.z, 0, bf.y); step(0.2); const n = near();
    ok('step 4: before the Rime Orrery is cut loose, the Hoarfrost Bell is not there to take (no glimmer, no prompt)', !(n && n.what === 'take' && n.f.id === 'hoarfrostBell') && !(gf && gf.obj && gf.obj.visible), { near: n && n.what, shown: !!(gf && gf.obj && gf.obj.visible) });
    G.rimeOrreryBeaten = true; G.bosses = { ...(G.bosses || {}), rimeOrrery: 'medium' }; } }
  for (const f of where.finds.filter(f => !f.site)) {
    stand(f.x, f.z, 0, f.y); step(0.2); const n = near();
    if (n && n.what === 'take' && n.f.id === f.id) { G.act(n); taken++; } else realLog('  could not take', f.id, n && n.what, n && (n.f ? n.f.id : n.s && n.s.id)); }
  for (const c of where.camps) { stand(c.x + 1.2, c.z + 1.2); step(0.2); const n = near(); if (n && n.what === 'site' && !n.s.raised) G.act(n); }
  step(0.5); const s = sum(), ids = where.finds.map(f => f.id);
  ok(`every find taken: ${ids.join(', ')}`, ids.every(id => s.taken.includes(id)), { taken: s.taken, direct: taken });
  ok(`every camp altar raised (${where.camps.length})`, s.raised.length === where.camps.length, s.raised);
  ok('the gear is in the bag: the Frost Scythe and the Hoarfrost Bell', G.st.bag && (G.st.bag.frostScythe || 0) + (G.st.bag.hoarfrostBell || 0) >= 2, s.bag);
  ok('the altar pieces are held: ice candles, ring of icicles, rime crystals, ox skull, white heather', ['iceCandles', 'ringOfIcicles', 'rimeCrystals', 'oxSkull', 'whiteHeather'].every(k => s.held[k] > 0), s.held); }

// ---------------------------------------------------------------- the great altar before the rite
{ const g = G.where().great; stand(marks.O.door.x, marks.O.door.z); step(0.2);
  stand(g.x + Math.sin(marks.O.face) * 2.2, g.z + Math.cos(marks.O.face) * 2.2, 0, floorAt(g.x + Math.sin(marks.O.face) * 2.2, g.z + Math.cos(marks.O.face) * 2.2, g.y)); step(0.3);
  const n = near(); ok('at the great altar before the rite: it asks for its candles to be stood, and cannot be lit', n && n.what === 'site' && n.s.kind === 'great' && !G.greatState().canLight, { label: G.label(n), missing: G.greatState().missing });
  G.act(n); step(0.3); const line = G.greatLine();
  ok('its line names the rite still to do (the Rite of the Frozen Rings), and 15 candles stand in its holders', /Frozen Rings/.test(line) && G.greatStood === 15, { line, stood: G.greatStood }); }

// ---------------------------------------------------------------- the Rite of the Frozen Rings, through its own panel
{ const at = marks.ringAt; stand(at.x, at.z); step(0.3);
  const n = near(); ok('at the rings, "Begin the rite"', n && n.what === 'rite' && G.label(n) === 'Begin the rite', n && G.label(n));
  G.act(n); step(0.1);
  const btn = name => document.querySelectorAll('button').find(b => b.textContent === name);
  ok('the rite\'s panel opens with its three buttons (Outer ring, Middle ring, Inner ring)', C.rite.open && ['Outer ring', 'Middle ring', 'Inner ring'].every(btn), { open: C.rite.open });
  // the shortest way, as a player would find it (breadth first over the rite's own rules)
  const key = s => s.steps.join() + '|' + s.thawed.join(); const q = [[C.rite.s, []]], seen = new Set([key(C.rite.s)]); let way = null;
  while (q.length && !way) { const [s, p] = q.shift(); for (let k = 0; k < 3; k++) { const r = RR.press(s, k); const kk = key(r.s); if (seen.has(kk)) continue; seen.add(kk); const p2 = [...p, k]; if (RR.answered(r.s)) { way = p2; break; } q.push([r.s, p2]); } }
  for (const k of way) { C.rite.busyT = 0; btn(['Outer ring', 'Middle ring', 'Inner ring'][k]).click(); step(0.1); }
  const s = sum();
  ok(`solved in ${way.length} presses: the rite done, Ember-in-Hand both witches\' (a field gift, never in the chooser)`, C.rite.solved && s.rites.includes('frozenRings') && ['io', 'kore'].every(w => s.learned[w].includes('emberInHand')), { presses: C.rite.presses, way: way.map(k => RR.NAMES[k]).join(' '), rites: s.rites.slice(-2) });
  const leave = document.querySelectorAll('button').find(b => b.className === 'leave' || b.textContent === 'Leave the rite'); if (leave && leave.onclick) leave.onclick(); else if (C.rite.closePanel) C.rite.closePanel(); step(0.3);
  ok('the panel closes and the game goes on; the rings stand thawed and home', !C.rite.open && !S.hold && C.rite.rings.thawed.every(Boolean) && C.rite.rings.steps.every(v => v % 10 === 0), { open: C.rite.open, hold: S.hold, steps: C.rite.rings.steps, thawed: C.rite.rings.thawed }); }

// ---------------------------------------------------------------- Ember-in-Hand: the whiteout held off, an ice wall melted
{ const { x, z } = res.iceWall; stand(x + 2.5, z + 2.5); step(0.2);
  const cells = () => W.kinds.icewall.cells.reduce((t, a) => t + a.length, 0), before = cells();
  C.pick('emberInHand'); const cur = C.current(); C.cast(); step(1.5);
  const after = cells();
  ok('Ember-in-Hand in the chooser and cast: it glows (45 s) and holds the whiteout off (edge.hold)', cur === 'emberInHand' && C.ember > 40 && E.hold > 0.9, { current: cur, ember: +(C.ember || 0).toFixed(1), hold: +E.hold.toFixed(2) });
  ok('the ice wall beside her melts (taken from the land\'s cells: no longer drawn or solid)', after < before && C.melted > 0, { before, after, melted: C.melted });
  { const [x0, y0, z0] = [res.iceWall.x, 0, res.iceWall.z]; const p = { x: x0, y: W.h(x0, z0) + 1, z: z0 }; const q = M.player.pos.clone(); M.player.pos.set(p.x, p.y, p.z); W.collide(M.player.pos, 0.35);
    ok('where the ice wall stood she can now stand (nothing solid pushes her out)', Math.hypot(M.player.pos.x - x0, M.player.pos.z - z0) < 0.05, { moved: +Math.hypot(M.player.pos.x - x0, M.player.pos.z - z0).toFixed(2) }); M.player.pos.copy(q); }
  const w = res.whiteout.at; stand(w.x, w.z, Math.PI); step(1.0);
  ok('at the wall with Ember-in-Hand: no whiteout and no push', E.stormT < 0.05 && E.footForce < 0.05, { stormT: +E.stormT.toFixed(3), footForce: +E.footForce.toFixed(3) });
  C.ember = 0.05; step(1.0); stand(w.x, w.z, Math.PI); step(1.5);
  ok('when it fades the whiteout comes back', E.hold < 0.2 && E.stormT > 0.3, { hold: +E.hold.toFixed(2), stormT: +E.stormT.toFixed(2) }); }

// ---------------------------------------------------------------- the great altar lit: level 16
{ const g = G.where().great, gx = g.x + Math.sin(marks.O.face) * 2.2, gz = g.z + Math.cos(marks.O.face) * 2.2; stand(gx, gz, 0, floorAt(gx, gz, g.y)); step(0.3);
  const n = near(); ok('the great altar can be lit now (level 15, the rite, the Rime Orrery cut loose)', n && G.label(n) === 'Light the great altar', n && G.label(n));
  G.fast = true; G.act(n); for (let i = 0; i < 40 && G.st.level < 16; i++) { await new Promise(r => setTimeout(r, 50)); step(0.05); }
  await new Promise(r => setTimeout(r, 300)); step(0.2);
  const s = sum();
  ok('lit: level 16, the great altar of Frostcrown lit, the way on opened (eased)', s.level === 16 && s.greatLit.frostcrown && s.eased, { level: s.level, lit: !!s.greatLit.frostcrown, eased: s.eased });
  ok('the altar grows: 16 candles stood (frost_levels.json candleAuto 16)', s.set && s.set.level === 16, s.set); }

// ---------------------------------------------------------------- the way on, toward the Red Mesas
{ // the altar's growing view after the lighting: wait for its ritual, then "Done" (setClose), as the player presses it
  for (let i = 0; i < 100 && !(G.ui.setting && document.querySelectorAll('[data-a]').length); i++) { await new Promise(r => setTimeout(r, 50)); step(0.05); }
  const shown = G.ui.setting; if (G.ui.setting) G.ui.setClose(); step(0.3);
  ok('the altar\'s growing view shows after the lighting and closes with Done; the game goes on', shown && !G.ui.building && !S.hold && !S.paused, { shown, building: G.ui.building, hold: S.hold, paused: S.paused });
  const e = G.edge, k = (e.r - 15) / e.r, x = e.from.x + (e.x - e.from.x) * k, z = e.from.z + (e.z - e.from.z) * k;
  stand(x, z, 0); step(1.2);
  ok('on the way on (bearing 153, toward the Red Mesas) near the wall: no whiteout and no push', E.stormT === 0 && E.footForce === 0 && G.inWayOut(x, z), { at: [x, z].map(v => +v.toFixed(1)), stormT: E.stormT, footForce: E.footForce, edgeD: +W.edgeD(x, z).toFixed(3) });
  const k2 = (e.r + 40) / e.r; stand(e.from.x + (e.x - e.from.x) * k2, e.from.z + (e.z - e.from.z) * k2, 0); step(0.5);
  const card = document.getElementById('gEnd');
  res.leaving = { wallDist: +W.wallDist(M.player.pos.x, M.player.pos.z).toFixed(1), inWayOut: G.inWayOut(M.player.pos.x, M.player.pos.z), paused: S.paused, hold: S.hold, building: !!(G.ui && G.ui.building), viewing: !!(G.ui && G.ui.viewing), lighting: G.lighting, at: [M.player.pos.x, M.player.pos.z].map(v => +v.toFixed(1)) };
  ok('past the wall the end card shows ("Sail on to the Red Mesas")', G.left && card && document.getElementById('gEndSail'), { left: G.left });
  let went = null; const J = globalThis.location; const href0 = J.href;
  const sail = document.getElementById('gEndSail'); if (sail && sail.onclick) { try { sail.onclick(); } catch (err) { went = 'error: ' + err.message; } }
  const sv = G.sailed && G.sailed.rules && (G.sailed.rules.st || G.sailed.rules), ship = document.getElementById('journeyShip');
  ok('"Sail on" hands the carried save (level 16, from Frostcrown) to the journey for the Red Mesas; on this page alone Noi\'s ship card says where it goes', sv && sv.level === 16 && G.sailed.from === 'frostcrown' && (G.events || []).some(v => v.what === 'sail' && v.to === 'mesas') && ship && /Red Mesas|Mesas/.test(ship.innerHTML), { level: sv && sv.level, from: G.sailed && G.sailed.from, went, ship: ship ? (/On to ([^<]*)/.exec(ship.innerHTML) || [])[1] : null }); }

// ---------------------------------------------------------------- saved
{ const raw = globalThis.localStorage.getItem('altars-of-thariea.frostcrown.3'), o = raw && JSON.parse(raw);
  const st = o && o.rules && (o.rules.st || o.rules);
  ok('the game is saved under its own key, with level 16, the rite, the places, the rings and the Rime Orrery cut loose (on Medium)', st && st.level === 16 && (st.rites || []).includes('frozenRings') && (o.found || []).length === 7 && o.cast && o.cast.rings && o.rimeOrrery && o.bosses && o.bosses.rimeOrrery === 'medium', o ? { keys: Object.keys(o).slice(0, 12), level: st && st.level, found: (o.found || []).length, rings: o.cast && o.cast.rings, rimeOrrery: o.rimeOrrery } : null); }

ok('the ice wall\'s line was said during the run, or still waits its turn in the line queue ("A wall of old ice. Warmth held in the hand would melt it.")', said.some(t => /^A wall of old ice/.test(t)) || G.toastQ.some(([m]) => /^A wall of old ice/.test(m)), { said: said.some(t => /^A wall of old ice/.test(t)), queued: G.toastQ.length, queue: G.toastQ.map(([m]) => m.slice(0, 50)).slice(0, 6) });
{ const L = M.lessons, seen = [...Object.keys(L.done || {}), ...(L.cur ? [L.cur.id] : []), ...(L.queue || [])];
  res.lessons = { done: Object.keys(L.done || {}), cur: L.cur && L.cur.id, queue: L.queue };
  // (frost:arrive, "Your altar came with you", comes after Home Isle's swap lesson, as Mirrormere's mere:arrive: this quick
  // run never works through the first lessons, so it is not looked for here)
  const want = ['frost:whiteout', 'frost:iceWall', 'frost:rite', 'frost:ember', 'frost:greatLit', 'frost:wayOut'];
  ok('Frostcrown\'s own lessons are reached by what happened (each done, showing or waiting its turn)', want.every(id => seen.includes(id)), { missing: want.filter(id => !seen.includes(id)), ...res.lessons }); }
ok('no errors anywhere in the run', !errors.length, errors.slice(0, 3));
res.said = said; res.events = (G.evLog || []).map(e => e.n); res.seconds = +((Date.now() - T0) / 1000).toFixed(1);
res.passed = checks.filter(c => c.pass).length; res.of = checks.length;
fs.writeFileSync(path.join(HERE, 'results-headless.json'), JSON.stringify(res, null, 1));
realLog(`${res.passed} of ${res.of} (${res.seconds} s)`);
process.exit(res.passed === res.of ? 0 : 1);
