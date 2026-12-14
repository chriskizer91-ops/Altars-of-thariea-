// Frostcrown Peaks, step 3: the growing's rules and Frostcrown's tables on their own, with no page (as the Stormwall's
// tests/stormwall/rules_test.mjs). Run: node tests/frostcrown/rules_test.mjs
// Bundles game/shared/altar_rules.js on Eleven Altars' rules exactly as Frostcrown's page builds them
// (tools/frostcrown/rules_plugin.mjs: the shared tables, every earlier land's own laid over them, then Frostcrown's), then
// checks in numbers: the tables are whole and the shared files untouched; the arriving state (frost_arrive.json); the bar
// (stopped at 15 from the start, as Northwood's one level); the one altar at 15 and 16; the Rite of the Frozen Rings (as
// frost_rite.js solve() does it) and Ember-in-Hand; the great altar's asks and gift; what each Frostcrown piece and gear
// teaches; what each witch can cast; the finds; saving. Writes tests/frostcrown/results-rules.json. Exits 1 on a failure.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { frostRulesPlugin, frostTable, LAYERS_USED } from '../../tools/frostcrown/rules_plugin.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const RULES_DATA = path.join(REPO, 'game', 'shared', 'rules');
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/frostcrown/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const entry = path.join(TMP, 'frost-rules-entry.js'), out = path.join(TMP, 'frost-rules.mjs');
fs.writeFileSync(entry, `export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\nexport * as GL from 'ea/gear/logic.js';\nexport * as SP from '${path.join(REPO, 'game', 'frostcrown', 'frost_spells.js')}';\n`);
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...frostRulesPlugin(EA)], logLevel: 'error' });
const { A, R, GL, SP } = await import(out + '?' + Date.now());
const D = R.D, read = f => JSON.parse(fs.readFileSync(f, 'utf8')), G_ = f => read(path.join(REPO, 'game', 'frostcrown', f));
const LV = G_('frost_levels.json'), TB = G_('frost_tables.json'), FI = G_('frost_finds.json'), ARR = G_('frost_arrive.json');
const checks = [], res = { when: new Date().toISOString(), layers: LAYERS_USED, checks };
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); };
const fl = (st, w = 'io') => R.stats(st, w).flames;
const arrive = () => A.load(JSON.parse(JSON.stringify(ARR.save))).st;
const ncand = st => (A.setAltar(st) || { pieces: [] }).pieces.filter(p => A.isCandle(p.item)).reduce((t, p) => t + A.count(p.item), 0);
const done = st => ({ wraith: true, rites: st.rites || [], names: { frozenRings: 'the Rite of the Frozen Rings' } });
const keys = o => Object.keys(o).filter(k => !k.startsWith('_'));
const F_ITEMS = keys(TB.items), F_GEAR = keys(TB.gear), F_AB = keys(TB.abilities);
const EARLIER = ['home', 'mirrormere', 'bogmire', 'heartwood', 'northwood', 'harvest', 'stormwall'];

// ---------------------------------------------------------------- the tables
ok("Frostcrown's tables (shared + every earlier land's + its own) point only at things that exist", R.checkData().length === 0, R.checkData(), []);
ok("every earlier land's files were laid over in order (Mirrormere to the Stormwall), then Frostcrown's", JSON.stringify(Object.keys(LAYERS_USED)) === '["mirrormere","bogmire","heartwood","northwood","harvest","stormwall","frostcrown"]', Object.keys(LAYERS_USED), 'in order');
{ const shared = read(path.join(RULES_DATA, 'levels.json')), it = read(path.join(RULES_DATA, 'items.json')), ge = read(path.join(RULES_DATA, 'gear.json')), ab = read(path.join(RULES_DATA, 'abilities.json'));
  ok('the shared files themselves have no Frostcrown entries (laid over only in the bundle)', !(shared.greatAltars || {}).frostcrown && F_ITEMS.every(k => !it[k]) && F_GEAR.every(k => !ge[k]) && F_AB.every(k => !ab[k]), 'shared', 'none');
  ok(`every Frostcrown entry is in the bundle: ${F_ITEMS.length} altar pieces, ${F_GEAR.length} gear, ${F_AB.length} abilities`, F_ITEMS.every(k => D.items[k]) && F_GEAR.every(k => D.gear[k]) && F_AB.every(k => D.abilities[k]), [F_ITEMS, F_GEAR, F_AB], 'all'); }
{ const used = frostTable('levels')._standInsUsed || {};
  ok('the bars from 2 to 14 are set (by a land\'s own file, or by the stand-ins where none is: listed)', [...Array(13).keys()].map(i => i + 2).every(L => D.levels.bars[L] !== undefined), { bars: D.levels.bars, standInsUsed: used }, '2..14');
  res.standInsUsed = used; }

// ---------------------------------------------------------------- arriving
{ const st = arrive();
  res.arrive = { level: st.level, xp: st.xp, great: st.great, rites: st.rites };
  ok('arrives at level 15 with every earlier great altar lit (Home Isle to the Stormwall) and Frostcrown\'s dark', st.level === 15 && EARLIER.every(k => st.great[k]) && !st.great.frostcrown, [st.level, st.great], 15);
  ok('the earlier rites done (the Stormwall\'s Lamp Room among them): Thistledown and Ivyhold both witches\' for good', st.rites.includes('lampRoom') && ['io', 'kore'].every(w => ['thistledown', 'ivyhold'].every(a => st.witches[w].learned.includes(a))), st.rites, 'lampRoom');
  ok('the altar set: level 15, 17 pieces, 15 candles', A.setAltar(st).level === 15 && A.planOf(A.setAltar(st)).pieces.length === 17 && ncand(st) === 15, [A.setAltar(st).level, A.planOf(A.setAltar(st)).pieces.length, ncand(st)], [15, 17, 15]);
  ok(`flames on arriving: Io ${fl(st)}, Kore ${fl(st, 'kore')}`, fl(st) >= 15 && fl(st, 'kore') >= 15, [fl(st), fl(st, 'kore')], '>= 15');
  ok('nothing in the arriving state is unknown to the tables (no problems on load)', A.load(JSON.parse(JSON.stringify(ARR.save))).problems.length === 0, A.load(JSON.parse(JSON.stringify(ARR.save))).problems, []); }

// ---------------------------------------------------------------- the bar
{ const st = arrive(), b = A.barOf(st);
  ok('the bar is stopped from the start, for THIS land\'s great altar ("great"): XP can raise no level here', b.stopped && b.last === 'great' && A.xpFor(16) === Infinity && A.topLevel(st) === 15, b, 'stopped, great');
  const xp0 = st.xp, r = A.gain(st, 'findPlace');
  ok(`a place found: ${D.xp.findPlace} XP earned (it teaches), the bar's XP stays at ${xp0}, level 15`, r.xp === D.xp.findPlace && st.xp === xp0 && st.level === 15, [r.xp, st.xp, st.level], [D.xp.findPlace, xp0, 15]); }

// ---------------------------------------------------------------- the one altar
ok('the one altar holds 17 and 18 pieces, 15 and 16 candles at levels 15 and 16', [15, 16].map(L => A.allows(L).pieces).join() === '17,18' && [15, 16].map(L => A.allows(L).candles).join() === '15,16', [15, 16].map(L => A.allows(L)), '17,18 / 15,16');
for (const L of [15, 16]) { const st = arrive(); st.level = L; st.plan.candles = []; A.fillCandles(st, true); const n = st.plan.candles.reduce((t, c) => t + A.count(c.item), 0);
  ok(`level ${L}: the game stands ${L} candles (frost_levels.json candleAuto) and the plan passes`, n === L && JSON.stringify(st.plan.candles) === JSON.stringify(LV.candleAuto[L].map(([spot, item]) => ({ spot, item }))) && !A.checkPlan(st).problems.some(p => /candle/i.test(p)), [n, st.plan.candles, A.checkPlan(st).problems], L); }

// ---------------------------------------------------------------- what each piece and gear teaches
{ const T = id => (D.items[id].teaches || []).join(), G = id => (D.gear[id].abilities || []).join();
  ok('the pieces teach (the catalog, and the report\'s calls): Ice candles (candles, 3), Ring of icicles (none), Rime crystals: Rimebite, Ox skull: Ember Ward, White heather: Echo', D.items.iceCandles.kind === 'candle' && A.count('iceCandles') === 3 && T('ringOfIcicles') === '' && T('rimeCrystals') === 'rimebite' && T('oxSkull') === 'emberWard' && T('whiteHeather') === 'echo', F_ITEMS.map(k => [k, T(k)]), 'as listed');
  ok('the gear: the Frost Scythe (Kore\'s blade, no spell), the Hoarfrost Bell (a charm: Toll)', D.gear.frostScythe.slot === 'blade' || D.gear.frostScythe.kind === 'blade' ? G('frostScythe') === '' && G('hoarfrostBell') === 'toll' : G('hoarfrostBell') === 'toll', [D.gear.frostScythe, D.gear.hoarfrostBell], 'as listed');
  ok('the Frost Scythe is written as the earlier lands\' blades are (slot blade, for Kore, attack 28: above the Antler Scythe\'s 27 and the Reaper\'s Scythe\'s 23; the attack is for the fights, step 4)', D.gear.frostScythe.slot === 'blade' && D.gear.frostScythe.for === 'kore' && D.gear.frostScythe.attack === 28 && D.gear.reapersScythe && D.gear.reapersScythe.for === 'kore', D.gear.frostScythe, 'blade, kore, 28');
  const st = arrive(); for (const k of ['rimeCrystals', 'oxSkull', 'whiteHeather', 'ringOfIcicles']) st.held[k] = 1;
  st.plan.pieces = [...st.plan.pieces.slice(0, 13), 'rimeCrystals', 'oxSkull', 'whiteHeather', 'ringOfIcicles']; A.fillCandles(st, true); const r = A.setPlan(st, 'frostcrown-camp-1');
  ok('level 15: 17 places; the Rime crystals, Ox skull, White heather and Ring of icicles set at camp altar 1', r.ok && ['rimeCrystals', 'oxSkull', 'whiteHeather', 'ringOfIcicles'].every(k => A.setAltar(st).pieces.some(p => p.item === k)), [r.ok, A.checkPlan(st).problems], 'set');
  const ti = A.teaching(st, 'io').map(x => x.id), tk = A.teaching(st, 'kore').map(x => x.id);
  ok('set: Rimebite, Ember Ward and Echo are being taught from the altar', ['rimebite', 'emberWard'].every(a => ti.includes(a) || tk.includes(a)) && (ti.includes('echo') || tk.includes('echo')), { io: ti.filter(x => ['rimebite', 'emberWard', 'echo'].includes(x)), kore: tk.filter(x => ['rimebite', 'emberWard', 'echo'].includes(x)) }, 'all three');
  ok('Rimebite in the chooser (a first form at once, as the other lands\' new spells) with a look in the world (frost_spells.js)', (SP.spellList(R, A, st, 'io').includes('rimebite') || SP.spellList(R, A, st, 'kore').includes('rimebite')) && SP.LOOK.rimebite, [SP.spellList(R, A, st, 'io'), SP.spellList(R, A, st, 'kore')], 'rimebite');
  R.addGear(st, 'hoarfrostBell'); const wearer = GL.canWear(R, 'io', 'hoarfrostBell') ? 'io' : 'kore'; R.equip(st, wearer, 'hoarfrostBell');
  ok(`${wearer === 'io' ? 'Io' : 'Kore'} wears the Hoarfrost Bell: Toll in her chooser, with a look (a ring of frost and the bell's note)`, SP.spellList(R, A, st, wearer).includes('toll') && SP.LOOK.toll, SP.spellList(R, A, st, wearer), 'toll');
  ok('every spell either witch can cast here has a look in the world', [...SP.spellList(R, A, st, 'io'), ...SP.spellList(R, A, st, 'kore')].every(id => SP.LOOK[id]), [...SP.spellList(R, A, st, 'io'), ...SP.spellList(R, A, st, 'kore')].filter(id => !SP.LOOK[id]), 'none missing'); }

// ---------------------------------------------------------------- the rite and the great altar
{ const st = arrive(), G = D.levels.greatAltars.frostcrown;
  ok('the great altar: 15 holders, asks level 15 and the Rite of the Frozen Rings, gives level 16 (the Red Mesas\' first); its gate boss switch (rimeOrrery) off until step 4', G.holders === 15 && G.asks.level === 15 && JSON.stringify(G.asks.rites) === '["frozenRings"]' && G.asks.rimeOrrery === false && G.gives.level === 16, G, 'as listed');
  let gs = A.greatState(st, 'frostcrown', done(st)), line = gs.missing.map(m => m.line).filter(Boolean).join(' ');
  ok('on arriving (level 15) it cannot be lit and its line names the rite: "Still to do: the Rite of the Frozen Rings."', !gs.canLight && line === 'Still to do: the Rite of the Frozen Rings.', line, 'the rite');
  // the rite: as frost_rite.js solve() does it (the rite's puzzle itself: tests/frostcrown/rite_test.mjs)
  st.rites = [...new Set([...st.rites, 'frozenRings'])]; for (const w of ['io', 'kore']) if (!st.witches[w].learned.includes('emberInHand')) st.witches[w].learned.push('emberInHand');
  const xr = A.gain(st, 'solveRite');
  ok(`the rite's XP is the shared solveRite (${D.xp.solveRite}), earned though the bar is stopped`, xr.xp === D.xp.solveRite, xr.xp, D.xp.solveRite);
  ok('Ember-in-Hand both witches\' for good: a field gift of the Frozen Rings, cast from the chooser (field: emberInHand)', D.abilities.emberInHand.kind === 'field' && D.abilities.emberInHand.rite === 'frozenRings' && ['io', 'kore'].every(w => st.witches[w].learned.includes('emberInHand')) && SP.spellList(R, A, st, 'io').includes('emberInHand') && SP.LOOK.emberInHand, [D.abilities.emberInHand, SP.spellList(R, A, st, 'io')], 'field');
  gs = A.greatState(st, 'frostcrown', done(st));
  ok('at level 15 with the rite it can be lit (the Rime Orrery not yet asked: step 4)', gs.canLight, gs, 'can light');
  const r = A.lightGreat(st, 'frostcrown', done(st));
  ok('lit: level 16, the first level of the Red Mesas', r.ok && st.level === 16 && st.great.frostcrown === true, [r.ok, st.level], 16);
  ok('the altar grows there and then: 16 candles (frost_levels.json candleAuto 16)', A.setAltar(st).level === 16 && ncand(st) === 16, ncand(st), 16);
  ok('after it the bar has nowhere to go here ("end")', A.barOf(st).last === 'end' && A.topLevel(st) === 16, A.barOf(st), 'end');
  const back = A.load(JSON.parse(JSON.stringify(A.save(st)))).st;
  ok('saved and loaded: level 16, Frostcrown lit, the rite and Ember-in-Hand come back', back.level === 16 && back.great.frostcrown && back.rites.includes('frozenRings') && back.witches.kore.learned.includes('emberInHand'), [back.level, back.great.frostcrown], 'all'); }

// ---------------------------------------------------------------- the finds
{ const ids = [...FI.gear.map(f => f.gear), ...FI.pieces.map(f => f.item)];
  ok('every find is a real piece of gear or altar piece; every spot is named', FI.gear.every(f => D.gear[f.gear]) && FI.pieces.every(f => D.items[f.item]) && [...FI.gear, ...FI.pieces].every(f => /^frostcrown-camp-\d$/.test(f.at) || FI.spots[f.at]), ids, 'all real');
  ok(`every Frostcrown piece and gear is placed (${F_ITEMS.length} pieces, ${F_GEAR.length} gear)`, F_ITEMS.every(k => ids.includes(k)) && F_GEAR.every(k => ids.includes(k)), ids, 'all');
  ok('every find is for level 15 (the only level here)', [...FI.gear, ...FI.pieces].every(f => !f.level || f.level === 15), [...FI.gear, ...FI.pieces].map(f => f.level), 15);
  const places = (FI.places.list || FI.places);
  ok('seven places, each with its own line (from the lore)', (Array.isArray(places) ? places.length : Object.keys(places).filter(k => !k.startsWith('_')).length) === 7, Array.isArray(places) ? places.map(p => p.name) : Object.keys(places), 7);
  ok('the way on: toward the Red Mesas, 153 degrees', Math.round(FI.wayOut.bearing) === 153, FI.wayOut.bearing, 153); }

res.passed = checks.filter(c => c.pass).length; res.of = checks.length;
fs.writeFileSync(path.join(HERE, 'results-rules.json'), JSON.stringify(res, null, 1));
console.log(`${res.passed} of ${res.of}`);
process.exit(res.passed === res.of ? 0 : 1);
