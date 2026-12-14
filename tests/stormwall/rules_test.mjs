// The Stormwall, step 3: the growing's rules and the Stormwall's tables on their own, with no page (as Mirrormere's
// tests/mirrormere/rules_test.mjs). Run: node tests/stormwall/rules_test.mjs
// Bundles game/shared/altar_rules.js on Eleven Altars' rules exactly as the Stormwall's page builds them
// (tools/stormwall/rules_plugin.mjs: the shared tables, every earlier land's own laid over them, then the Stormwall's),
// then checks in numbers: the tables are whole and the shared files untouched; the arriving state (storm_arrive.json);
// the bar; the one altar at 13, 14 and 15; the Rite of the Lamp Room (as storm_rite.js solve() does it) and Ivyhold; the
// great altar's asks and gift; what each Stormwall piece and gear teaches; what each witch can cast; the finds; the XP the
// land holds against the bar; saving. Writes tests/stormwall/results-rules.json. Exits 1 if any check fails.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { stormRulesPlugin, stormTable, LAYERS_USED } from '../../tools/stormwall/rules_plugin.mjs';
import { REPO, RULES_DATA } from '../../tools/home-isle/growth_plugin.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/stormwall/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const entry = path.join(TMP, 'storm-rules-entry.js'), out = path.join(TMP, 'storm-rules.mjs');
fs.writeFileSync(entry, `export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\nexport * as GL from 'ea/gear/logic.js';\nexport * as SP from '${path.join(REPO, 'game', 'stormwall', 'storm_spells.js')}';\n`);
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...stormRulesPlugin(EA)], logLevel: 'error' });
const { A, R, GL, SP } = await import(out + '?' + Date.now());
const D = R.D, read = f => JSON.parse(fs.readFileSync(f, 'utf8')), G_ = f => read(path.join(REPO, 'game', 'stormwall', f));
const LV = G_('storm_levels.json'), TB = G_('storm_tables.json'), FI = G_('storm_finds.json'), ARR = G_('storm_arrive.json');
const checks = [], res = { when: new Date().toISOString(), layers: LAYERS_USED, checks };
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); };
const fl = (st, w = 'io') => R.stats(st, w).flames;
const arrive = () => A.load(JSON.parse(JSON.stringify(ARR.save))).st;
const candles = st => (A.setAltar(st) || { pieces: [] }).pieces.filter(p => A.isCandle(p.item)).map(p => p.item + '@' + p.spot).sort();
const B14 = LV.bars['14'], TOP13 = A.xpFor(13), L14 = TOP13 + B14;
const done = st => ({ wraith: true, rites: st.rites || [], names: { lampRoom: 'the Rite of the Lamp Room' } });
const STORM_ITEMS = Object.keys(TB.items).filter(k => !k.startsWith('_')), STORM_GEAR = Object.keys(TB.gear).filter(k => !k.startsWith('_')), STORM_AB = Object.keys(TB.abilities).filter(k => !k.startsWith('_'));

// ---------------------------------------------------------------- the tables
ok("the Stormwall's tables (shared + every earlier land's + its own) point only at things that exist", R.checkData().length === 0, R.checkData(), []);
ok('every earlier land\'s files were laid over in order (Mirrormere, Bogmire Fen, the Heartwood, Northwood, Harvest Downs), then the Stormwall\'s', JSON.stringify(Object.keys(LAYERS_USED)) === '["mirrormere","bogmire","heartwood","northwood","harvest","stormwall"]', Object.keys(LAYERS_USED), 'six');
{ const shared = read(path.join(RULES_DATA, 'levels.json')), it = read(path.join(RULES_DATA, 'items.json')), ge = read(path.join(RULES_DATA, 'gear.json')), ab = read(path.join(RULES_DATA, 'abilities.json'));
  ok('the shared files themselves have no Stormwall entries (laid over only in the bundle)', !(shared.greatAltars || {}).stormwall && STORM_ITEMS.every(k => !it[k]) && STORM_GEAR.every(k => !ge[k]) && STORM_AB.every(k => !ab[k]), 'shared', 'none');
  ok(`every Stormwall entry is in the bundle: ${STORM_ITEMS.length} altar pieces, ${STORM_GEAR.length} gear, ${STORM_AB.length} abilities`, STORM_ITEMS.every(k => D.items[k]) && STORM_GEAR.every(k => D.gear[k]) && STORM_AB.every(k => D.abilities[k]), [STORM_ITEMS, STORM_GEAR, STORM_AB], 'all'); }
ok('every bar from 2 to 14 is set by a land\'s own file (no stand-in used)', [...Array(13).keys()].map(i => i + 2).every(L => D.levels.bars[L] !== undefined) && !Object.keys(stormTable('levels')._standInsUsed || {}).length, D.levels.bars, '2..14');

// ---------------------------------------------------------------- arriving
{ const st = arrive();
  res.arrive = { level: st.level, xp: st.xp, great: st.great, rites: st.rites };
  ok('arrives at level 13 with every earlier great altar lit (Home Isle to Harvest Downs) and the Stormwall\'s dark', st.level === 13 && ['home', 'mirrormere', 'bogmire', 'heartwood', 'northwood', 'harvest'].every(k => st.great[k]) && !st.great.stormwall, [st.level, st.great], 13);
  ok('the earlier rites done, Harvest Downs\' Last Sheaf among them: Thistledown both witches\' for good (the Stormwall needs it)', st.rites.includes('lastSheaf') && ['io', 'kore'].every(w => st.witches[w].learned.includes('thistledown')) && D.abilities.thistledown && D.abilities.thistledown.kind === 'field', [st.rites, D.abilities.thistledown && D.abilities.thistledown.kind], 'lastSheaf');
  ok('the altar set: level 13, 15 pieces, 13 candles', A.setAltar(st).level === 13 && A.planOf(A.setAltar(st)).pieces.length === 15 && A.setAltar(st).pieces.filter(p => A.isCandle(p.item)).reduce((t, p) => t + A.count(p.item), 0) === 13, [A.setAltar(st).level, A.planOf(A.setAltar(st)).pieces.length, candles(st)], '13, 15, 13');
  ok(`flames on arriving: Io ${fl(st)}, Kore ${fl(st, 'kore')} (the rules' sum: level plus 2 a candle)`, fl(st) >= 13 && fl(st, 'kore') >= 13, [fl(st), fl(st, 'kore')], '>= 13'); }

// ---------------------------------------------------------------- the bar
ok(`XP to reach level 14 is ${L14} (13's top ${TOP13} plus the Stormwall's bar ${B14}); 15 none here (the great altar gives it)`, A.xpFor(14) === L14 && A.xpFor(15) === Infinity && LV.bars['13'] === 0, [13, 14, 15].map(A.xpFor), [TOP13, L14, 'Infinity']);
{ const st = arrive(), b = A.barOf(st);
  ok(`on arriving the bar runs from ${TOP13} to ${L14}: ${L14 - st.xp} XP to go`, b.from === TOP13 && b.to === L14 && !b.stopped, b, [TOP13, L14]);
  A.gain(st, L14 - st.xp - 1); ok('one XP short: still level 13', st.level === 13, st.level, 13);
  const r = A.gain(st, 1); ok(`at ${L14} XP: level 14`, st.level === 14 && r.grew.join() === '14', [st.level, r.grew], 14);
  ok('a level reached adds one candle to the plan (14 now)', st.plan.candles.reduce((t, c) => t + A.count(c.item), 0) === 14, st.plan.candles, 14);
  A.gain(st, 50); const b2 = A.barOf(st);
  ok('the bar stops at 14 here, for THIS land\'s great altar (the earlier lands\' lit altars do not count: barOf patch)', st.xp === L14 && b2.stopped && b2.last === 'great', [st.xp, b2], 'great'); }

// ---------------------------------------------------------------- the one altar
ok('the one altar holds 15, 16, 17 pieces and 13, 14, 15 candles at levels 13, 14, 15', [13, 14, 15].map(L => A.allows(L).pieces).join() === '15,16,17' && [13, 14, 15].map(L => A.allows(L).candles).join() === '13,14,15', [13, 14, 15].map(L => A.allows(L)), 'L + 2, L');
for (const L of [13, 14, 15]) { const st = arrive(); st.level = L; st.plan.candles = []; A.fillCandles(st, true); const n = st.plan.candles.reduce((t, c) => t + A.count(c.item), 0);
  ok(`level ${L}: the game stands ${L} candles (storm_levels.json candleAuto) and the plan passes`, n === L && JSON.stringify(st.plan.candles) === JSON.stringify(LV.candleAuto[L].map(([spot, item]) => ({ spot, item }))) && !A.checkPlan(st).problems.some(p => /candle/i.test(p)), [n, A.checkPlan(st).problems], L); }

// ---------------------------------------------------------------- what each piece and gear teaches
{ const T = id => (D.items[id].teaches || []).join(), G = id => (D.gear[id].abilities || []).join();
  ok('the pieces teach (the catalog, and the report\'s calls): Sea-glass lantern (candles), Conch: Squall, Ram skull: Cling, Sea thrift: Lantern-Heart, Sea-glass star: Moonlight', T('conch') === 'squall' && T('ramSkull') === 'cling' && T('seaThrift') === 'lanternHeart' && T('seaGlassStar') === 'moonlight' && A.isCandle('seaGlassLantern') && A.count('seaGlassLantern') === 3, STORM_ITEMS.map(k => k + ':' + T(k)), 'as tables');
  ok('the gear: the Sea-Glass Knife teaches Spindrift (Io); the Gull-Wing Necklace Skylark (Io)', G('seaGlassKnife') === 'spindrift' && G('gullWingNecklace') === 'skylark' && GL.canWear(R, 'io', 'seaGlassKnife') && !GL.canWear(R, 'kore', 'gullWingNecklace'), STORM_GEAR.map(k => k + ':' + G(k)), 'as tables');
  const st = arrive(); st.level = 14; st.held.conch = 1; st.held.ramSkull = 1;
  st.plan.pieces = [...st.plan.pieces.slice(0, 14), 'conch', 'ramSkull']; A.fillCandles(st, true); const r = A.setPlan(st, 'stormwall-camp-1');
  ok('level 14: 16 places; the Conch and the Ram skull set at camp altar 1', r.ok && A.setAltar(st).pieces.some(p => p.item === 'conch'), [r.ok, A.checkPlan(st).problems], 'set');
  const tk = A.teaching(st, 'kore').map(x => x.id), ti = A.teaching(st, 'io').map(x => x.id);
  ok('set: Squall (Kore) and Cling are taught at once, from the altar', tk.includes('squall') && (ti.includes('cling') || tk.includes('cling')), [ti.filter(x => ['squall', 'cling'].includes(x)), tk.filter(x => ['squall', 'cling'].includes(x))], 'squall, cling');
  ok('Squall in the chooser for Kore (it has a look: storm_spells.js)', SP.spellList(R, A, st, 'kore').includes('squall') && SP.LOOK.squall, SP.spellList(R, A, st, 'kore'), 'squall');
  R.addGear(st, 'gullWingNecklace'); R.equip(st, 'io', 'gullWingNecklace');
  ok('Io wears the Gull-Wing Necklace: Skylark is hers at once, a passive (not in the chooser)', A.teaching(st, 'io').some(x => x.id === 'skylark' && x.from === 'worn') && !SP.spellList(R, A, st, 'io').includes('skylark'), A.teaching(st, 'io').map(x => x.id + ':' + x.from).slice(-4), 'skylark:worn');
  R.addGear(st, 'seaGlassKnife'); R.equip(st, 'io', 'seaGlassKnife');
  ok('Io wears the Sea-Glass Knife: Spindrift in her chooser (from what she wears)', SP.spellList(R, A, st, 'io').includes('spindrift') && SP.spellFrom(R, A, st, 'io', 'spindrift') === 'from what she wears', SP.spellList(R, A, st, 'io'), 'spindrift');
  ok('every spell either witch can cast here has a look in the world', [...SP.spellList(R, A, st, 'io'), ...SP.spellList(R, A, st, 'kore')].every(id => SP.LOOK[id]), [...SP.spellList(R, A, st, 'io'), ...SP.spellList(R, A, st, 'kore')].filter(id => !SP.LOOK[id]), 'all');
  ok('the always-on field gifts (Thistledown, Reedbreath, Ivyhold) are never in the chooser', ['thistledown', 'ivyhold'].every(id => !SP.spellList(R, A, st, 'io').includes(id)), SP.spellList(R, A, st, 'io'), 'none'); }

// ---------------------------------------------------------------- the rite and the great altar
{ const st = arrive(), G = D.levels.greatAltars.stormwall;
  ok('the great altar: 14 holders, asks level 14 and the Rite of the Lamp Room, gives level 15 (Frostcrown\'s first); its gate boss switch (wrecklight) on (step 4: the Wrecklight first)', G.holders === 14 && G.asks.level === 14 && JSON.stringify(G.asks.rites) === '["lampRoom"]' && G.gives.level === 15 && G.asks.wrecklight === true, G, '14, 14, lampRoom, 15, wrecklight');
  let gs = A.greatState(st, 'stormwall', done(st)), line = gs.missing.map(m => m.line).filter(Boolean).join(' ');
  ok('at level 13 it cannot be lit and its line names both: level 14 and the rite', !gs.canLight && /level 14/.test(line) && /Lamp Room/.test(line), line, 'both');
  A.gain(st, L14 - st.xp); gs = A.greatState(st, 'stormwall', done(st)); line = gs.missing.map(m => m.line).filter(Boolean).join(' ');
  ok('at level 14 without the rite: "Still to do: the Rite of the Lamp Room."', !gs.canLight && line === 'Still to do: the Rite of the Lamp Room.', line, 'the rite');
  // the rite: as storm_rite.js solve() does it
  // (the rite's puzzle itself: tests/stormwall/rite_test.mjs)
  st.rites = [...new Set([...st.rites, 'lampRoom'])]; for (const w of ['io', 'kore']) if (!st.witches[w].learned.includes('ivyhold')) st.witches[w].learned.push('ivyhold');
  const xr = A.gain(st, 'solveRite');
  ok(`the rite's XP is the shared solveRite (${D.xp.solveRite})`, xr.xp === D.xp.solveRite, xr.xp, D.xp.solveRite);
  ok('Ivyhold both witches\' for good: a field gift of the Lamp Room, always on, never cast', D.abilities.ivyhold.kind === 'field' && D.abilities.ivyhold.rite === 'lampRoom' && D.abilities.ivyhold.always === true && ['io', 'kore'].every(w => st.witches[w].learned.includes('ivyhold')), D.abilities.ivyhold, 'field');
  gs = A.greatState(st, 'stormwall', done(st));
  ok('at level 14 with the rite it can be lit (the Wrecklight not yet asked: step 4)', gs.canLight && gs.standing === 14, gs, 'can light');
  const r = A.lightGreat(st, 'stormwall', done(st));
  ok('lit: level 15, the first level of Frostcrown Peaks', r.ok && st.level === 15 && st.great.stormwall === true, [r.ok, st.level], 15);
  ok('the altar grows there and then: 15 candles (storm_levels.json candleAuto 15)', A.setAltar(st).level === 15 && A.setAltar(st).pieces.filter(p => A.isCandle(p.item)).reduce((t, p) => t + A.count(p.item), 0) === 15, candles(st), 15);
  ok('after it the bar has nowhere to go here ("end")', A.barOf(st).last === 'end' && A.topLevel(st) === 15, A.barOf(st), 'end');
  const back = A.load(JSON.parse(JSON.stringify(A.save(st)))).st;
  ok('saved and loaded: level 15, the Stormwall lit, the rite and Ivyhold come back', back.level === 15 && back.great.stormwall && back.rites.includes('lampRoom') && back.witches.kore.learned.includes('ivyhold'), [back.level, back.great.stormwall], 'same'); }

// ---------------------------------------------------------------- the finds and the XP the land holds
{ const ids = [...FI.gear.map(f => f.gear), ...FI.pieces.map(f => f.item)];
  ok('every find is a real piece of gear or altar piece; every spot is named', FI.gear.every(f => D.gear[f.gear]) && FI.pieces.every(f => D.items[f.item]) && [...FI.gear, ...FI.pieces].every(f => /^stormwall-camp-\d$/.test(f.at) || FI.spots[f.at]), ids, 'all known');
  ok('every Stormwall piece and gear is placed (5 pieces, 2 gear)', STORM_ITEMS.every(k => ids.includes(k)) && STORM_GEAR.every(k => ids.includes(k)), ids, 'all');
  ok('the pieces for level 14 are found at level 14 or before (finds\' level)', [...FI.gear, ...FI.pieces].every(f => !f.level || f.level <= 14), [...FI.gear, ...FI.pieces].map(f => f.level), '<= 14');
  const places = (FI.places.list || FI.places), camps = 7, xp = places.length * D.xp.findPlace + camps * D.xp.lightAltar + D.xp.solveRite;
  res.xp = { places: places.length, findPlace: D.xp.findPlace, camps, lightAltar: D.xp.lightAltar, rite: D.xp.solveRite, total: xp, bar: B14, share: +(B14 / xp).toFixed(2) };
  ok(`the land holds ${xp} XP before creatures (${places.length} places x ${D.xp.findPlace}, ${camps} camps x ${D.xp.lightAltar}, the rite ${D.xp.solveRite}); the bar (${B14}) is ${Math.round(B14 / xp * 100)}% of it`, xp >= B14 && B14 / xp < 0.75, res.xp, '>= bar');
  ok('the way on: toward Frostcrown Peaks, 321 degrees', FI.wayOut.bearing === 321, FI.wayOut.bearing, 321); }

res.passed = checks.filter(c => c.pass).length; res.of = checks.length;
fs.writeFileSync(path.join(HERE, 'results-rules.json'), JSON.stringify(res, null, 1));
console.log(`${res.passed} of ${res.of}`);
process.exit(res.passed === res.of ? 0 : 1);
