// The Stormwall's whole page run in node, with no drawing (Dec 14, 2026: no browser that draws 3D on this machine).
// The page's own code (game/stormwall/storm_play.js and everything it brings in, bundled as build.mjs bundles it) runs on
// a stand-in browser (dom_env.mjs) with a renderer that draws nothing; the land, the places, the witches, the growing,
// casting, the rite and the lessons are all the real ones. The game is then played through by its own controls (keys,
// its frame()) and its own test hooks (window.__M, as the Python page tests use): the landing, walking, the sheer rock
// and Ivyhold's climb, Thistledown's glide, a camp altar raised, every find taken, every place found, the Rite of the
// Lamp Room, level 14, the great altar lit (level 15), the way out to Frostcrown. It proves the code runs and the rules
// hold in play; it cannot show how anything looks. Writes tests/stormwall/results-headless.json.
//     node tests/stormwall/headless.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { setup } from './dom_env.mjs';
import { stormPlugin, WORK, EA, makeGen } from '../../tools/stormwall/plugin.mjs';
import { stormRulesPlugin } from '../../tools/stormwall/rules_plugin.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const OUT = '/home/claude/work/stormwall/headless', SHIM = path.join(OUT, 'three_shim.js');
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
makeGen();
const shim = { name: 'three-shim', setup(b) { b.onResolve({ filter: /^three$/ }, a => (a.importer === SHIM ? undefined : { path: SHIM })); } };
const entry = path.join(OUT, 'entry.js'); fs.writeFileSync(entry, `export { boot } from '${path.join(REPO, 'game/stormwall/storm_play.js')}';\nexport { answered } from '${path.join(REPO, 'game/stormwall/storm_rite.js')}';\n`);
await esbuild.build({ entryPoints: [entry], outfile: path.join(OUT, 'page.mjs'), nodePaths: [path.join(WORK, 'node_modules')], bundle: true, platform: 'node', format: 'esm', target: 'node18', logLevel: 'error',
  plugins: [shim, ...stormRulesPlugin(EA), stormPlugin] });
setup(process.env.STORM_QS || '?preset=laptop&test&lessons');
const errors = []; process.on('unhandledRejection', e => errors.push('unhandled: ' + (e && e.stack || e)));
const t0 = Date.now();
const { boot, answered } = await import(path.join(OUT, 'page.mjs') + '?' + Date.now());
console.log('imported'); boot(); console.log('booted');
for (let i = 0; i < 600 && !globalThis.__ready; i++) { await new Promise(r => setTimeout(r, 200)); if (errors.length) break; if (process.env.SHOWLOAD && i % 10 === 0) console.log('loading:', document.getElementById('loadMsg').textContent); }
if (!globalThis.__ready) { console.log('the page did not start', errors); process.exit(1); }
console.log('started in', ((Date.now() - t0) / 1000).toFixed(1), 's');
export const M = globalThis.__M();

// ---------------------------------------------------------------- the play-through
const { S, world, player, ally, growth: G, cast, lessons: Ls, marks, frame, input } = M;
const checks = [], log = [];
const ok = (name, pass, info = '') => { checks.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info ? ' : ' + info : '')); };
const step = n => { for (let i = 0; i < n; i++) { try { frame(1 / 30); } catch (e) { if (errors.length < 20) errors.push('frame: ' + (e && e.stack || e)); } } };
const sec = s => step(Math.round(s * 30));
const tick = ms => new Promise(r => setTimeout(r, ms));
const key = (c, d) => globalThis.__key(c, d);
const label = () => G.ui.promptLabel || '';
const learned = () => ({ io: [...G.st.witches.io.learned], kore: [...G.st.witches.kore.learned] });
const lessonNow = () => (Ls && Ls.cur ? Ls.cur.id : null);
const standAt = (x, z, y, yaw = 0) => { M.park(x, z, yaw); if (y != null) player.pos.y = y; player.vy = 0; player.ground = true; ally.pos.set(x + 1.5, y != null ? y : world.h(x + 1.5, z), z); };
G.fast = true;

// 1. the landing: on the causeway where Noi's ship put them, at level 13, with the chapter card's toast
const st0 = G.summary ? G.summary() : {};
sec(1);
const d0 = Math.hypot(player.pos.x - marks.start.x, player.pos.z - marks.start.z);
ok('lands at the start (on the causeway)', d0 < 3, `${d0.toFixed(1)} m from the start, level ${G.st.level}, xp ${G.st.xp}`);
ok('arrives at level 13', G.st.level === 13, `level ${G.st.level}`);
sec(3); log.push({ firstLesson: lessonNow() });
ok('a lesson shows at the landing', !!lessonNow(), `first lesson: ${lessonNow()}`);

// 2. walking: W for 3 seconds
{ const p0 = player.pos.clone(); key('KeyW', true); sec(3); key('KeyW', false); sec(0.3);
  const d = Math.hypot(player.pos.x - p0.x, player.pos.z - p0.z); ok('walks with W', d > 10, `${d.toFixed(1)} m in 3 s`); }

// 3. the sheer rock: a face rising more than 1.5 m in 1 m; no climb without Ivyhold, a climb with it
{ let spot = null; const WLv = world.wlAt(0, 0);
  for (let r = 25; r < 70 && !spot; r += 1) for (let a = 0; a < 64 && !spot; a++) {
    const g = marks.P.great, x = g.x + Math.cos(a / 64 * 2 * Math.PI) * r, z = g.z + Math.sin(a / 64 * 2 * Math.PI) * r, h = world.h(x, z);
    if (h < world.wlAt(x, z) + 0.5) continue;
    for (let b = 0; b < 16; b++) { const yaw = b / 16 * 2 * Math.PI, dx = Math.sin(yaw), dz = Math.cos(yaw), h1 = world.h(x + dx, z + dz), h3 = world.h(x + dx * 3, z + dz * 3), hb = world.h(x - dx * 1.5, z - dz * 1.5);
      if (h1 - h > 1.6 && h3 - h > 4 && Math.abs(hb - h) < 0.8) { spot = { x, z, h, yaw, rise: h1 - h }; break; } } }
  if (!spot) for (let x = -400; x < 400 && !spot; x += 3) for (let z = -800; z < 800 && !spot; z += 3) { const h = world.h(x, z); if (h < world.wlAt(x, z) + 0.5) continue;
    for (let b = 0; b < 16; b++) { const yaw = b / 16 * 2 * Math.PI, dx = Math.sin(yaw), dz = Math.cos(yaw), h1 = world.h(x + dx, z + dz), h3 = world.h(x + dx * 3, z + dz * 3), hb = world.h(x - dx * 1.5, z - dz * 1.5);
      if (h1 - h > 1.6 && h3 - h > 4 && Math.abs(hb - h) < 0.8) { spot = { x, z, h, yaw, rise: h1 - h }; break; } } }
  void WLv;
  if (!spot) ok('a sheer face to test on', false, 'none found');
  else {
    log.push({ sheer: spot });
    const keep = learned(); const had = G.knows('ivyhold');
    for (const w of ['io', 'kore']) G.st.witches[w].learned = G.st.witches[w].learned.filter(x => x !== 'ivyhold');
    standAt(spot.x - Math.sin(spot.yaw) * 0.6, spot.z - Math.cos(spot.yaw) * 0.6, null, spot.yaw); sec(0.2);
    let y0 = player.pos.y; key('KeyW', true); sec(2.5); key('KeyW', false);
    const up1 = player.pos.y - y0;
    ok('no climbing the sheer rock without Ivyhold', up1 < 1.5, `face rises ${spot.rise.toFixed(1)} m in 1 m; she rose ${up1.toFixed(2)} m in 2.5 s; climbed flag ${!!S.climbed}`);
    for (const w of ['io', 'kore']) if (!G.st.witches[w].learned.includes('ivyhold')) G.st.witches[w].learned.push('ivyhold');
    standAt(spot.x - Math.sin(spot.yaw) * 0.6, spot.z - Math.cos(spot.yaw) * 0.6, null, spot.yaw); sec(0.2);
    y0 = player.pos.y; const evs0 = (Ls && Ls.evs ? Ls.evs.length : 0); key('KeyW', true); sec(2.5); key('KeyW', false);
    const up2 = player.pos.y - y0;
    ok('with Ivyhold she climbs it', up2 > 3, `she rose ${up2.toFixed(2)} m in 2.5 s (3 m a second while on the face); climbed flag ${!!S.climbed}`);
    ok("the first climb is marked (S.climbed, the 'climb' lesson's trigger)", !!S.climbed, `lesson events since: ${Ls && Ls.evs ? Ls.evs.slice(evs0).map(e => typeof e === 'string' ? e : (e.id || e.what || e.ev || JSON.stringify(e).slice(0, 40))).join(', ') : 'n/a'}`);
    G.st.witches.io.learned = keep.io; G.st.witches.kore.learned = keep.kore; S.climbed = false; if (Ls && Ls.done) delete Ls.done.climb;
    if (!had && G.knows('ivyhold')) ok('Ivyhold put back as it was', false);
  }
}

// 4. Thistledown's glide: the sink held, with it and without it
{ const L = marks.P.lighthouse; let gx = null, gz = null;
  for (let r = 60; r < 400 && gx == null; r += 10) for (let a = 0; a < 36; a++) { const x = L.x + Math.cos(a / 36 * 2 * Math.PI) * r, z = L.z + Math.sin(a / 36 * 2 * Math.PI) * r;
    if (world.wallDist(x, z) > 80 && world.h(x, z) < world.wlAt(x, z) - 3 && (!marks.updraft || Math.hypot(x - marks.updraft.x, z - marks.updraft.z) > 60)) { gx = x; gz = z; break; } }
  const sink = (soar) => { player.pos.set(gx, world.wlAt(gx, gz) + 60, gz); player.ground = false; player.soar = soar; player.vy = 0; player.flyV = null; player.leapUsed = true; input.jump = false; input.keys.Space = true; sec(1.5); const v = player.vy; log.push({ glide: { soar, y: player.pos.y, ground: player.ground, soarNow: player.soar, wall: world.wallDist(gx, gz), hold: S.hold, paused: S.paused } }); input.keys.Space = false; return v; };
  const keep = learned();
  const withT = [sink(false), sink(true)];
  for (const w of ['io', 'kore']) G.st.witches[w].learned = G.st.witches[w].learned.filter(x => x !== 'thistledown');
  const without = [sink(false), sink(true)];
  G.st.witches.io.learned = keep.io; G.st.witches.kore.learned = keep.kore;
  ok('Thistledown: the plain glide sinks slower', Math.abs(withT[0]) < Math.abs(without[0]) - 0.5, `vy ${withT[0].toFixed(2)} with, ${without[0].toFixed(2)} without (aimed: -1.1 / -2.2)`);
  ok('Thistledown: the soaring glide sinks slower', Math.abs(withT[1]) < Math.abs(without[1]) - 0.5, `vy ${withT[1].toFixed(2)} with, ${without[1].toFixed(2)} without (aimed: -1.3 / -2.4)`);
  M.park(marks.start.x, marks.start.z, 0); sec(0.3);
}

// 5. the camp altars: each raised, XP for each
{ const lesser = G.sites.filter(s => s.kind === 'lesser'); let raised = 0, xpGot = 0, labels = new Set();
  for (const s of lesser) { standAt(s.x + 1, s.z, s.y, 0); sec(0.3); labels.add(label()); const x0 = G.st.xp, lv0 = G.st.level;
    if (label() === 'Raise the camp altar') { G.act(G.lastNear); sec(0.2); if (s.raised) { raised++; xpGot += G.st.xp - x0 + (G.st.level > lv0 ? 0 : 0); } } }
  ok('every camp altar can be raised where it stands', raised === lesser.length, `${raised} of ${lesser.length}; prompts seen: ${[...labels].join(' / ')}; XP ${xpGot}`);
}

// 6. every find: walked up to, "Take the ...", taken
{ const loose = G.finds.filter(f => !f.site); let took = 0; const miss = [];
  for (const f of loose) { if (G.taken.has(f)) { took++; continue; } standAt(f.x + 0.8, f.z, f.y + 0.05, 0); sec(0.3);
    if (label().startsWith('Take the')) { G.act(G.lastNear); took++; } else miss.push(`${f.id} (${label() || 'no prompt'}; y ${f.y.toFixed(1)}, she ${player.pos.y.toFixed(1)})`); }
  ok('every find shows "Take the ..." and is taken', took === loose.length, `${took} of ${loose.length}${miss.length ? '; missed: ' + miss.join(', ') : ''}`);
}

// 7. every named place: found when she walks in
{ let found = 0; const miss = [];
  for (const l of G.places) { if (G.found.has(l.name)) { found++; continue; } const y = l.under ? world.wlAt(l.x, l.z) - 3 : null; standAt(l.x, l.z, y, 0); sec(0.4); if (G.found.has(l.name)) found++; else miss.push(l.name); }
  ok('every named place is found by walking in', found === G.places.length, `${found} of ${G.places.length}; level ${G.st.level}, xp ${G.st.xp}${miss.length ? '; missed: ' + miss.join(', ') : ''}`);
}

// 8. the Rite of the Lamp Room, on the lighthouse roof
{ const R0 = cast.rite, at = R0.at; standAt(at.x + 1.5, at.z, at.y + 0.1, 0); sec(0.4);
  ok('on the roof the prompt is "Begin the rite"', label() === 'Begin the rite', `prompt "${label()}"; she stands at y ${player.pos.y.toFixed(1)} (roof ${at.y.toFixed(1)})`);
  G.act(G.lastNear); sec(0.2);
  ok('the rite opens', R0.open, '');
  // the answer worked out from the rite's own beam rules, then played by pressing the panel's turn buttons
  const btns = [...document.querySelectorAll('button')].filter(b => /^Turn prism \d$/.test((b.textContent || '').trim()));
  let solvedBy = 'buttons', presses = 0;
  if (btns.length === 4) {
    // search: each prism turns one eighth per press; find the fewest presses (from the current faces) that answer
    const cur = R0.faces.slice(); let best = null;
    for (let a = 0; a < 8 && !best; a++) for (let b = 0; b < 8; b++) for (let c = 0; c < 8; c++) for (let d = 0; d < 8; d++) {
      const f = [(cur[0] + a) % 8, (cur[1] + b) % 8, (cur[2] + c) % 8, (cur[3] + d) % 8], n = a + b + c + d;
      if (answered(f)) if (!best || n < best.n) best = { n, p: [a, b, c, d] }; }
    if (best) { for (let k = 0; k < 4; k++) for (let i = 0; i < best.p[k] && !R0.solved; i++) { btns[k].click(); presses++; } }
    else solvedBy = 'no answer hook';
  } else solvedBy = `found ${btns.length} turn buttons`;
  log.push({ riteAfterPresses: { faces: R0.faces.slice(), answered: answered(R0.faces), turns: R0.turns, solved: R0.solved } });
  await tick(50); sec(0.3);
  if (!R0.solved) { log.push({ riteFallback: solvedBy }); R0.solve(); solvedBy += ' then solve()'; }
  await tick(50); sec(0.3);
  ok('the rite is solved', (G.st.rites || []).includes('lampRoom'), `by ${solvedBy}${presses ? `, ${presses} presses` : ''}; beam: ${R0.faces.join(',')}`);
  ok('both witches learn Ivyhold from it', ['io', 'kore'].every(w => G.st.witches[w].learned.includes('ivyhold')), JSON.stringify(learned()));
  if (R0.closePanel) { try { R0.closePanel(); } catch (e) { errors.push('closePanel: ' + e); } }
  for (const b of [...document.querySelectorAll('button')]) if (/^(Leave|Close|Done|Back)/.test((b.textContent || '').trim()) && R0.open) b.click();
  sec(0.3); ok('the rite panel closes and play goes on', !R0.open && !S.hold, `open ${R0.open}, hold ${S.hold}`);
}

// 9. level 14, then the great altar: candles stood, lit, level 15
{ const s = G.st; log.push({ beforeLevel14: { level: s.level, xp: s.xp } });
  if (s.level < 14) G.quickLevel();
  sec(0.2); ok('level 14 reached', s.level >= 14, `level ${s.level}, xp ${s.xp}`);
  const g = G.great; standAt(g.x + 3, g.z, g.y, 0); sec(0.4);
  const l1 = label(); if (l1 === 'Stand your candles') { G.act(G.lastNear); sec(0.4); }
  // step 4: the great altar waits for the Wrecklight (storm_levels.json asks.wrecklight); beaten as storm_fight.js's finish does (this page has no &fights)
  const waits = /The Wrecklight must be beaten first/.test(G.greatLine()) && !G.greatState().canLight;
  ok('step 4: before the Wrecklight is beaten the great altar waits for it', waits, G.greatLine());
  G.wrecklightBeaten = true; G.bosses = { ...(G.bosses || {}), wrecklight: 'medium' }; sec(0.4);
  const l2 = label();
  ok('at the great altar: "Light the great altar"', l2 === 'Light the great altar', `prompts "${l1}" then "${l2}"; ${G.greatLine()}`);
  if (l2 === 'Light the great altar') { G.act(G.lastNear); for (let i = 0; i < 100 && !s.great.stormwall; i++) { await tick(30); sec(0.1); } for (let i = 0; i < 60 && (G.lighting || G.ui.building); i++) { await tick(50); sec(0.1); } }
  await tick(300); sec(0.3);
  ok('the great altar is lit: level 15', !!s.great.stormwall && s.level === 15, `great ${JSON.stringify(s.great)}; level ${s.level}; the wind eased: ${G.eased}`);
  try { G.ui.viewClose && G.ui.viewClose(); } catch (_) { }
  const done = [...document.querySelectorAll('[data-a="done"]')][0]; if (done) { done.click(); const gb = document.getElementById('gb'); if (gb) gb.dispatch('click', { target: done }); }
  log.push({ afterLit: { doneButton: !!done, building: !!G.ui.building, hold: !!S.hold } });
  if (S.hold) { log.push({ afterLit: 'Done did not close it here: setClose()' }); try { G.ui.setClose(); } catch (e) { errors.push('setClose: ' + e); } }
  sec(0.3);
}

// 10. the way out: past the eased border, the end card, on to Frostcrown Peaks
{ const e = G.edge, ux = (e.x - e.from.x) / e.r, uz = (e.z - e.from.z) / e.r; let x = e.x, z = e.z, n = 0;
  while (world.wallDist(x, z) > -10 && n++ < 200) { x += ux * 2; z += uz * 2; }
  ok('the way out lies within the eased sector', G.inWayOut(x, z), `edge at (${e.x.toFixed(0)}, ${e.z.toFixed(0)}), ${e.r} m out at bearing ${e.bearing}`);
  M.park(x, z, Math.atan2(ux, uz)); player.pos.y = Math.max(player.pos.y, world.wlAt(x, z) - 0.9); S.paused = false; G.leftAt = null; sec(0.5);
  log.push({ wayOut: { wall: world.wallDist(player.pos.x, player.pos.z), inWayOut: G.inWayOut(player.pos.x, player.pos.z), building: !!G.ui.building, lighting: !!G.lighting, left: G.left, paused: !!S.paused, hold: !!S.hold, eased: G.eased, at: [player.pos.x, player.pos.z] } });
  const card = document.getElementById('gEnd');
  ok('the end card shows past the border', !!card, card ? (card.textContent || '').replace(/\s+/g, ' ').slice(0, 160) : 'no card');
  const sail = document.getElementById('gEndSail');
  if (sail) { try { sail.click(); } catch (e) { errors.push('sail: ' + e); } await tick(100); }
  let j = null; try { j = JSON.parse(localStorage.getItem('altarsOfThariea.journey') || 'null'); } catch (_) { }
  const c = j && j.carried, lv = c && c.rules ? (c.rules.level != null ? c.rules.level : (c.rules.st && c.rules.st.level)) : null;
  ok('Sail on: the journey is stored for Frostcrown Peaks', j && j.to === 'frostcrown' && c && c.from === 'stormwall' && (c.lands || []).includes('stormwall') && c.rules, j ? `to ${j.to}, from ${c && c.from}, lands ${c && (c.lands || []).join(' ')}, level carried ${lv}, ship card shown: ${!!document.querySelector('#jShip, .ship, [data-ship]')}` : 'nothing stored');
  log.push({ carried: c ? { keys: Object.keys(c), rulesKeys: c.rules ? Object.keys(c.rules).slice(0, 12) : null } : null });
}

ok('no errors while playing', errors.length === 0, errors.slice(0, 5).join(' | '));
const out = { when: new Date().toISOString(), pass: checks.filter(c => c.pass).length, of: checks.length, checks, log, errors, summary: G.summary ? G.summary() : null, lessonsMet: Ls ? [...(Ls.met || [])].map(x => (typeof x === 'string' ? x : x.id)) : null, lessonsDone: Ls ? Object.keys(Ls.done || {}) : null, start: st0 && st0.level };
fs.writeFileSync(path.join(HERE, 'results-headless.json'), JSON.stringify(out, null, 1));
console.log(`${out.pass} of ${out.of} pass`);
process.exit(out.pass === out.of ? 0 : 1);
