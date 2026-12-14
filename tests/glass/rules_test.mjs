// The Glass Desert, step 3 (Dec 14, 2026): every rule, table and sum of the desert checked in node with no page.
//     node tests/glass/rules_test.mjs            (writes tests/glass/results-rules.json)
// The rules are bundled exactly as the page bundles them (tools/glass/rules_plugin.mjs over the shared tables, read only);
// the journey (game/shared/journey.js, read only) runs with a stand-in for the browser's storage and address.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { glassPlugin, EARLIER_SEEN } from '../../tools/glass/rules_plugin.mjs';
import { REPO } from '../../tools/home-isle/growth_plugin.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/glass/node'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const store = new Map();
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.sessionStorage = { getItem: () => null, setItem: () => { } };
globalThis.location = { hash: '', search: '' };
globalThis.window = globalThis;
const G = path.join(REPO, 'game', 'glass');
const entry = path.join(TMP, 'rules-test-entry.js'), out = path.join(TMP, 'rules-test.mjs');
fs.writeFileSync(entry, [`export * as A from '${path.join(REPO, 'game/shared/altar_rules.js')}';`, `export * as R from 'ea/rules/index.js';`, `export * as J from '${path.join(REPO, 'game/shared/journey.js')}';`,
  `export * as CLOCK from '${G}/glass_clock.js';`, `export * as SP from '${G}/glass_spells.js';`, `export { tripOf } from '${G}/glass_trip.js';`, `export { BY_ID } from 'ea/workshop/pieces.js';`].join('\n'));
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...glassPlugin(EA)], logLevel: 'error', nodePaths: [path.join(WORK, 'node_modules')] });
const { A, R, J, CLOCK, SP, tripOf, BY_ID } = await import(out + '?' + Date.now());
const D = R.D, LV = D.levels, { Journey } = J;
const read = f => JSON.parse(fs.readFileSync(path.join(G, f), 'utf8'));
const ARR = read('glass_arrive.json'), FINDS = read('glass_finds.json'), TABLES = read('glass_tables.json');
const checks = [];
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); };
const clone = o => JSON.parse(JSON.stringify(o));
const fresh = () => A.load(clone(ARR.save)).st;

// ---------------------------------------------------------------- 1. the tables
ok("levels.json is the desert's: land 'glass', the bar stops at 19", LV.land === 'glass' && LV.barStop === 19, [LV.land, LV.barStop], ['glass', 19]);
ok('every bar from 2 to 19 is set, so XP for 18 and 19 is finite', Number.isFinite(A.xpFor(18)) && Number.isFinite(A.xpFor(19)) && A.xpFor(20) === Infinity, [A.xpFor(18), A.xpFor(19), A.xpFor(20)], 'finite, finite, Infinity');
ok("level 18 to 19 is one bar of 160 XP", A.xpFor(19) - A.xpFor(18) === 160, A.xpFor(19) - A.xpFor(18), 160);
const GA = LV.greatAltars.glass;
ok("the great altar asks level 19 and the Rite of the Glass, 19 holders, gives level 20; the Hourglass switch is on (step 4: it must be cut loose first)", GA.asks.level === 19 && JSON.stringify(GA.asks.rites) === '["glass"]' && GA.holders === 19 && GA.gives.level === 20 && GA.asks.hourglass === true, GA, 'as written');
for (const L of [18, 19, 20]) { const st = fresh(); st.level = L; st.plan.candles = []; A.fillCandles(st, true); const n = st.plan.candles.reduce((t, c) => t + A.count(c.item), 0);
  ok(`at level ${L} the game's own candles are ${A.allows(L).candles}, in clusters it allows, and the plan checks`, n === A.allows(L).candles && A.checkPlan({ ...st, plan: { pieces: [], candles: st.plan.candles } }).ok, n, A.allows(L).candles); }
for (const [id, it] of Object.entries(TABLES.items).filter(([k]) => !k.startsWith('_'))) {
  const I = D.items[id], m = I && I.model;
  ok(`altar piece ${it.name}: in the page's tables, its kind known, its stand-in model (${m && m.ea}) is one of Eleven Altars' workshop pieces`, !!I && !!D.pieces[I.kind] && !!(m && BY_ID[m.ea]), [!!I, I && I.kind, m && m.ea], 'known');
  for (const a of I.teaches || []) ok(`  ${it.name} teaches ${a}, a spell in the tables`, !!D.abilities[a], a, 'known'); }
for (const id of ['glassKnife', 'astrolabeBangle', 'sunBronzeKnife', 'noonCrescent']) ok(`gear ${id} is in the tables with a slot`, !!(D.gear[id] && D.gear[id].slot), D.gear[id] && D.gear[id].slot, 'a slot');
const rec = Object.entries(D.recipes).find(([, r]) => r.makes === 'noonCrescent');
ok('the Noon Crescent is woven from the Sun-Bronze Knife and the Glass Knife (the catalog)', !!rec && [rec[1].a, rec[1].b].sort().join() === 'glassKnife,sunBronzeKnife', rec && rec[1], 'sunBronzeKnife + glassKnife');
ok("the earlier lands' own tables are known to the page (read only), so a carried save keeps their pieces", Object.values(EARLIER_SEEN).filter(v => typeof v === 'object').length >= 1, EARLIER_SEEN, 'some');

// ---------------------------------------------------------------- 2. arriving
{ const r = A.load(clone(ARR.save)), st = r.st;
  ok('the baked arrival loads with no problems: level 18, exactly the XP of level 18, the bar 160 from 19', r.problems.length === 0 && st.level === 18 && st.xp === A.xpFor(18) && A.barOf(st).toGo === 160, [r.problems, st.level, st.xp, A.barOf(st).toGo], [[], 18, A.xpFor(18), 160]);
  ok('it carries the Sun-Bronze Knife for the weaving', (st.bag.sunBronzeKnife || 0) > 0 || Object.values(st.witches.io.worn).includes('sunBronzeKnife'), st.bag, 'sunBronzeKnife');
  ok('its altar plan checks (pieces and the game\'s candles for level 18)', A.checkPlan(st).ok, A.checkPlan(st).problems, []);
  ok("Home Isle's great altar is lit, this land's is not: the bar does not say 'great' yet", st.great.home === true && !st.great.glass && A.barOf(st).last === null, [st.great, A.barOf(st).last], [{ home: true }, null]); }
{ const save = clone(ARR.save); save.held = { ...save.held, pearls: 1 }; const st = A.load(save).st;
  ok("a carried save holding Mirrormere's Pearls keeps them here (the earlier lands' tables)", (st.held.pearls || 0) === 1, st.held.pearls, 1); }

// ---------------------------------------------------------------- 3. growing to 19, the rite, the great altar, 20
{ const st = fresh(); const r1 = A.gain(st, 160);
  ok('160 XP takes them from 18 to 19, and the bar stops there for the great altar', r1.grew.join() === '19' && st.level === 19 && A.barOf(st).stopped && A.barOf(st).last === 'great', [r1.grew, A.barOf(st)], 'level 19, stopped, great');
  const more = A.gain(st, 500); ok('more XP is not kept past 19 while the great altar is dark', st.level === 19 && st.xp === A.xpFor(19), [st.level, st.xp], [19, A.xpFor(19)]);
  let gs = A.greatState(st, 'glass', { rites: st.rites, names: { glass: 'the Rite of the Glass' } });
  ok('at 19 without the rite the great altar names it and cannot be lit', !gs.canLight && gs.missing.some(m => m.what === 'rite' && /Rite of the Glass/.test(m.line)), gs.missing, 'the rite');
  st.rites = [...st.rites, 'glass']; for (const w of ['io', 'kore']) st.witches[w].learned.push('sandglass'); A.gain(st, 'solveRite');
  gs = A.greatState(st, 'glass', { rites: st.rites }); ok('with the rite done the rules let it be lit (the Hourglass is asked by the page: glass_growth.js greatState, checked in fight_page_test and the browser)', gs.canLight, gs.missing, []);
  const lit = A.lightGreat(st, 'glass', { rites: st.rites });
  ok('lighting it gives level 20, sets the altar with 20 candles, and the bar ends', lit.ok && st.level === 20 && A.setAltar(st).pieces.filter(p => A.isCandle(p.item)).reduce((t, p) => t + A.count(p.item), 0) === 20 && A.barOf(st).last === 'end', [lit.ok, st.level, lit.set.problems], [true, 20]);
  void more; }
{ const st = fresh(); st.level = 17; ok('below 19 the great altar asks the level first', A.greatState(st, 'glass', {}).missing[0].what === 'level', A.greatState(st, 'glass', {}).missing[0], 'level'); }

// ---------------------------------------------------------------- 4. what teaches what, and the chooser
{ const st = fresh(); st.held.sunGlass = 1; st.plan.pieces = [...st.plan.pieces.slice(0, A.allows(18).pieces - 1), 'sunGlass'];
  const s = A.setPlan(st, 'glass-camp-1'); const t = A.teaching(st, 'kore').find(x => x.id === 'glasswind');
  ok('the Sun-glass set on the altar teaches Glasswind to Kore, from the altar', s.ok && !!t && t.from === 'altar', [s.ok, t], 'from the altar');
  ok("Glasswind is in Kore's chooser while the Sun-glass is set", SP.spellList(R, A, st, 'kore').includes('glasswind'), SP.spellList(R, A, st, 'kore'), 'glasswind');
  R.addGear(st, 'glassKnife'); const e = R.equip(st, 'io', 'glassKnife');
  ok("the Glass Knife worn by Io gives her Shardstep, and it is castable from her chooser", e.ok && R.available(st, 'io').includes('shardstep') && SP.spellList(R, A, st, 'io').includes('shardstep'), [e.ok, SP.spellList(R, A, st, 'io')], 'shardstep');
  R.addGear(st, 'astrolabeBangle'); const e2 = R.equip(st, 'kore', 'astrolabeBangle');
  ok('the Astrolabe Bangle worn teaches Starwise (a passive, not in the chooser)', e2.ok && R.available(st, 'kore').includes('starwise') && !SP.spellList(R, A, st, 'kore').includes('starwise'), [e2.ok, R.available(st, 'kore')], 'starwise');
  ok('Sandglass is not in the chooser before the rite', !SP.spellList(R, A, st, 'io').includes('sandglass'), SP.spellList(R, A, st, 'io'), 'no sandglass');
  for (const w of ['io', 'kore']) st.witches[w].learned.push('sandglass');
  ok('after the rite Sandglass is in both choosers, hers for good', ['io', 'kore'].every(w => SP.spellList(R, A, st, w).includes('sandglass') && SP.spellFrom(R, A, st, w, 'sandglass') === 'hers for good'), ['io', 'kore'].map(w => SP.spellList(R, A, st, w)), 'sandglass');
  ok('every castable spell in a chooser has a look (glass_spells.js LOOK)', ['io', 'kore'].every(w => SP.spellList(R, A, st, w).every(id => SP.LOOK[id])), null, 'all');
  ok('Reedbreath is never in the chooser here (no water)', !SP.LOOK.reedbreath, !!SP.LOOK.reedbreath, false);
  const fs2 = fresh(); R.addGear(fs2, 'glassKnife'); const w1 = R.weave(fs2, rec[0], { confirm: true });
  ok('weaving: with both knives in the bag the Noon Crescent can be woven', w1.ok && (fs2.bag.noonCrescent || 0) === 1, [w1.ok, w1.problems], true); }

// ---------------------------------------------------------------- 5. the Rite of the Glass's sums
{ const C = new CLOCK.GlassClock(); const r = CLOCK.play(C, CLOCK.ONE_WAY);
  ok('one way through: turn both; at 4 turn the four; at 7 turn the seven; at 8 turn the seven; at 9: answered', r.ok && r.t === 9, r, { ok: true, t: 9 });
  const C2 = new CLOCK.GlassClock(); C2.turn('g7'); C2.turn('g4'); C2.wait(); const a2 = C2.answer();
  ok('answering at 4 minutes is wrong', !a2.ok && a2.t === 4, a2, { ok: false, t: 4 });
  const C3 = new CLOCK.GlassClock(); ok('waiting with no sand running does nothing', C3.wait().ran === 0 && C3.t === null, C3.state(), 'unchanged');
  ok('answering before any turn is wrong', !new CLOCK.GlassClock().answer().ok, null, false);
  const C4 = new CLOCK.GlassClock(); C4.turn('g4'); C4.turn('g4');
  ok('turning a glass twice puts the sand back below (nothing runs)', C4.g.g4.top === 0 && C4.next() === null, C4.state(), 'top 0');
  // every way of pressing the buttons, up to 9 presses: the answer is right exactly when 9 minutes have passed, and the
  // shortest right answers are found
  let tried = 0, right = 0, shortest = 99, wrongRight = 0;
  const steps = ['turn g7', 'turn g4', 'wait'];
  const walk = (seq) => { if (seq.length) { tried++; const c = new CLOCK.GlassClock(); for (const s of seq) { if (s === 'wait') c.wait(); else c.turn(s.split(' ')[1]); } const t = c.t, a = c.answer(); if (a.ok) { right++; shortest = Math.min(shortest, seq.length); } if (a.ok !== (t === 9)) wrongRight++; }
    if (seq.length < 9) for (const s of steps) walk([...seq, s]); };
  walk([]);
  ok(`every way of pressing (${tried} tried up to 9 presses): "Nine minutes now" is right exactly when nine minutes have passed`, wrongRight === 0 && right > 0, { tried, right, shortest }, 'no mistakes');
  ok('the shortest answer takes 9 presses before "Nine minutes now" (the one way the lessons show)', shortest === 9 && CLOCK.ONE_WAY.length === 10, shortest, 9); }

// ---------------------------------------------------------------- 6. the journey: arriving from the Red Mesas, leaving for the Heartisle
{ const L = J.LAND.glass;
  ok("the journey's table: the Glass Desert is Chapter X, The Hourglass, levels 18 and 19; the next land is the Heartisle", L.roman === 'X' && L.title === 'The Hourglass' && L.levels.join() === '18,19' && J.next('glass').id === 'heartisle', [L, J.next('glass').id], 'X, heartisle');
  const st = fresh(); let c = { rules: A.save(st), beaten: { 'home-isle': 'medium' }, lowest: 'medium', lands: ['home-isle', 'mirrormere'], t: 300, from: 'mesas' };
  Journey.leave('glass', c);
  const got = Journey.read('glass');
  ok("the desert's page reads what the Red Mesas carried, from storage", !!got && JSON.stringify(got.rules) === JSON.stringify(c.rules) && got.lands.includes('mesas'), !!got, true);
  const st2 = A.load(got.rules).st; ok('arriving from it gives the same state as the baked arrival', JSON.stringify(A.save(st2)) === JSON.stringify(A.save(st)), st2.level, 18);
  ok('a trip has a fingerprint (glass_trip.js): the same carried save the same, another trip another', tripOf(got) === tripOf(clone(got)) && tripOf(got) !== tripOf({ ...got, t: 301 }), tripOf(got), 'stable');
  // leaving: glass_growth.js carriedOut(), then Journey.leave('heartisle')
  st2.rites = ['glass']; let o = { beaten: { ...got.beaten }, lowest: got.lowest, lands: [...got.lands], t: got.t + 40, rules: A.save(st2), from: 'glass' };
  Journey.leave('heartisle', o); const h = Journey.read('heartisle');
  ok("the Heartisle reads what the desert carried: its rules (the Rite of the Glass done), the lands done now name the desert, the cap kept", !!h && h.lands.includes('glass') && A.load(h.rules).st.rites.includes('glass') && h.lowest === 'medium', h && [h.lands, h.lowest], 'glass in lands');
  ok("the desert no longer reads a carried save once they have gone on", Journey.read('glass') === null, Journey.read('glass'), null);
  let opened = null; globalThis.__ALTARS_GAME = { go: (to, j) => { opened = { to, j }; } }; Journey.leave('heartisle', o); delete globalThis.__ALTARS_GAME;
  store.clear(); location.hash = '#go=heartisle&j=' + opened.j; const viaAddr = Journey.read('heartisle'); location.hash = '';
  ok('in the whole game the Heartisle opens and reads the same from the address alone', opened.to === 'heartisle' && !!viaAddr && JSON.stringify(viaAddr.rules) === JSON.stringify(o.rules), opened && opened.to, 'heartisle'); }

// ---------------------------------------------------------------- 7. the finds' table
{ const items = FINDS.pieces.map(p => p.item), gear = FINDS.gear.map(g => g.gear);
  ok('the five altar pieces and two pieces of gear are each placed once', new Set(items).size === 5 && new Set(gear).size === 2, [items, gear], 'once each');
  ok('every find names a spot that exists, or a camp altar', [...FINDS.pieces, ...FINDS.gear].every(f => FINDS.spots[f.at] || /^glass-camp-\d$/.test(f.at)), null, 'all');
  ok('the test plan for 19 is a plan the rules accept (7 pieces at 19)', FINDS.testPlan['19'].pieces.length <= A.allows(19).pieces, [FINDS.testPlan['19'].pieces.length, A.allows(19).pieces], '<=');
  ok('the way on lies to the north-west (bearing 305, toward the Heartisle)', FINDS.wayOut.bearing === 305, FINDS.wayOut.bearing, 305); }

const pass = checks.filter(c => c.pass).length;
fs.writeFileSync(path.join(HERE, 'results-rules.json'), JSON.stringify({ when: new Date().toISOString(), pass, of: checks.length, checks }, null, 1));
console.log(`\n${pass} of ${checks.length} passed`);
process.exit(pass === checks.length ? 0 : 1);
