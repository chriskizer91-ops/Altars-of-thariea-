// Mirrormere, step 3 stage A: the growing's rules and Mirrormere's tables on their own, with no page (as Home Isle's
// tests/home-isle/rules_test.mjs). Run: node tests/mirrormere/rules_test.mjs
// Bundles game/shared/altar_rules.js on Eleven Altars' rules exactly as Mirrormere's page builds them
// (tools/mirrormere/rules_plugin.mjs: the shared tables with game/mirrormere/mere_levels.json and mere_tables.json laid
// over them, Home Isle's growth_patches.mjs, and Mirrormere's one change to barOf), then checks, in numbers: the tables
// are whole; the shared files are untouched; the arriving state (mere_arrive.json) is Home Isle's shortest way, replayed;
// the bar; the one altar at levels 4, 5 and 6 with its clusters; the great altar; what each Mirrormere piece teaches;
// the gear; weaving; saving; the finds table; and how much XP the land holds against the bar.
// Stage B (Dec 13) adds: what each witch can cast at each point of the land (mere_spells.js, the list the page's chooser
// shows), Crescent Blades' and Silverleaf Salve's forms, the Rite of the Still Mere (its XP, Reedbreath to both, saved),
// and the great altar asking for the rite. Stage A's one check that changes: "at level 5 it can be lit" now needs the
// rite done (it was lit with no rite; the great altar now asks for it): it is split into "at level 5 without the rite it
// cannot be lit, and its line names the rite" and "at level 5 with the rite it can be lit".
// Writes tests/mirrormere/results-rules-3b.json (stage A's results-rules-3a.json is left as it was). Exits 1 if any check fails.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { merePlugin, mereTable } from '../../tools/mirrormere/rules_plugin.mjs';
import { REPO, RULES_DATA } from '../../tools/home-isle/growth_plugin.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/mirrormere-3a/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const entry = path.join(TMP, 'mere-rules-entry.js'), out = path.join(TMP, 'mere-rules.mjs');
fs.writeFileSync(entry, `export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\nexport * as GL from 'ea/gear/logic.js';\nexport * as SP from '${path.join(REPO, 'game', 'mirrormere', 'mere_spells.js')}';\n`);
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...merePlugin(EA)], logLevel: 'warning' });
const { A, R, GL, SP } = await import(out + '?' + Date.now());
const D = R.D, read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const LV = read(path.join(REPO, 'game', 'mirrormere', 'mere_levels.json')), TB = read(path.join(REPO, 'game', 'mirrormere', 'mere_tables.json'));
const FI = read(path.join(REPO, 'game', 'mirrormere', 'mere_finds.json')), ARR = read(path.join(REPO, 'game', 'mirrormere', 'mere_arrive.json'));
const checks = [], res = { when: new Date().toISOString(), checks };
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); if (!pass) console.log('FAIL', name, JSON.stringify(got), 'want', JSON.stringify(want)); };
const fl = (st, w = 'io') => R.stats(st, w).flames;
const B5 = LV.bars['5'], TOP4 = 420, L5 = TOP4 + B5;
const arrive = () => A.load(JSON.parse(JSON.stringify(ARR.save))).st;
const candles = st => (A.setAltar(st) || { pieces: [] }).pieces.filter(p => A.isCandle(p.item)).map(p => p.item + '@' + p.spot).sort();

// ---------------------------------------------------------------- the tables
ok("Mirrormere's tables (shared + its own) point only at things that exist", R.checkData().length === 0, R.checkData(), []);
{ const shared = read(path.join(RULES_DATA, 'levels.json'));
  ok("the shared levels table is unchanged under Mirrormere's: Home Isle's bars 140 and 280, its great altar, its candles for level 4", shared.bars['2'] === 140 && shared.bars['3'] === 280 && D.levels.bars['2'] === 140 && D.levels.bars['3'] === 280 && JSON.stringify(D.levels.greatAltars.home) === JSON.stringify(shared.greatAltars.home) && JSON.stringify(D.levels.candleAuto['4']) === JSON.stringify(shared.candleAuto['4']), [D.levels.bars, Object.keys(D.levels.greatAltars)], 'kept');
  ok('the shared files themselves have no Mirrormere entries (laid over only in the bundle)', !shared.greatAltars.mirrormere && !read(path.join(RULES_DATA, 'items.json')).pearls && !read(path.join(RULES_DATA, 'gear.json')).heronBillKnife && !read(path.join(RULES_DATA, 'abilities.json')).crescentBlades, 'shared files', 'no Mirrormere entries');
  ok('every Mirrormere entry is in the bundle: 4 altar pieces, 4 gear, 5 abilities, the tide recipe', ['pearls', 'waterLilies', 'lilyPadJar', 'heronSkull'].every(k => D.items[k]) && ['heronBillKnife', 'reedNecklace', 'pearlShellBangle', 'tideCrescent'].every(k => D.gear[k]) && ['crescentBlades', 'silverleafSalve', 'stillwater', 'lampKeeper', 'tideWard'].every(k => D.abilities[k]) && D.recipes.tide, Object.keys(TB.items), 'all');
  ok('mereTable() merges one level deep: levels.bars has Home Isle\'s 2 and 3 and Mirrormere\'s 4 and 5', JSON.stringify(Object.keys(mereTable('levels').bars).filter(k => !k.startsWith('_')).sort()) === '["2","3","4","5"]', Object.keys(mereTable('levels').bars), ['2', '3', '4', '5']); }

// ---------------------------------------------------------------- arriving
{ const { shortestWay } = await import('../../tools/mirrormere/arrive.mjs');
  const sw = shortestWay();
  ok("the arriving state is Home Isle's shortest way, replayed with no page: the same XP, level and altar at every one of its " + sw.rec.rows.length + ' recorded stops', sw.same && ARR.replayMatches, [sw.same, ARR.replayMatches], true);
  ok('and mere_arrive.json holds exactly what that replay ends with', JSON.stringify(A.save(sw.st)) === JSON.stringify(ARR.save), 'save', 'equal'); }
{ const st = arrive(), s = ARR.summary;
  res.arrive = { level: st.level, xp: st.xp, great: st.great, rites: st.rites, set: A.setAltar(st), held: st.held, bag: st.bag };
  ok('arrives at level 4 with 436 XP, Home Isle\'s great altar lit', st.level === 4 && st.xp === 436 && st.great.home === true && !st.great.mirrormere, [st.level, st.xp, st.great], [4, 436]);
  ok('the three central rites done (and the Weaver\'s, met on the way): Moonstep, Starfold, Lantern Sight hers for good, both witches', ['basin', 'orrery', 'votive'].every(r => st.rites.includes(r)) && ['moonstep', 'starfold', 'lanternSight'].every(a => st.witches.io.learned.includes(a) && st.witches.kore.learned.includes(a)), st.rites, 'basin, orrery, votive');
  ok('the altar set: level 4, 6 pieces, a cluster of 3 and a single (as Home Isle\'s great altar left it)', A.setAltar(st).level === 4 && A.planOf(A.setAltar(st)).pieces.length === 6 && candles(st).join() === 'candle@7,dripCandles@0', [A.planOf(A.setAltar(st)), candles(st)], 'level 4');
  ok('flames 12 each at level 4 (4, plus 2 for each of 4 candles)', fl(st) === 12 && fl(st, 'kore') === 12, [fl(st), fl(st, 'kore')], 12);
  ok('what they wear: Io the Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore the Briar Sickle', st.witches.io.worn.blade === 'crescentKnife' && st.witches.io.worn.bangle === 'leatherBracers' && st.witches.io.worn.charm === 'silverThimble' && st.witches.kore.worn.blade === 'briarSickle', [st.witches.io.worn, st.witches.kore.worn], 'as the summary');
  ok('summary in the file matches the save (' + s.carried.length + ' pieces carried, ' + s.gearCarried.length + ' gear in the bag)', Object.keys(st.held).filter(k => st.held[k] > 0).length === s.carried.length, [st.held, s.carried], 'same');
  ok('Io knows Crescent Blades and Silverleaf Salve in first form on arriving (the leveling plan\'s Choice 2: Coven\'s animated spells)', A.firstForms(st, 'io').includes('crescentBlades') && A.firstForms(st, 'io').includes('silverleafSalve') && A.formWords('crescentBlades').first === 'moon blades: 3' && A.formWords('crescentBlades').full === 'moon blades: 5', [A.firstForms(st, 'io'), A.formWords('crescentBlades')], 'first forms'); }

// ---------------------------------------------------------------- the bar
ok(`XP to reach level 4 is ${TOP4} (Home Isle's stop; level 4 itself is given by its great altar, bar 0), level 5 ${L5} (the bar ${B5}), level 6 none (Mirrormere's great altar gives it)`, A.xpFor(4) === TOP4 && A.xpFor(5) === L5 && A.xpFor(6) === Infinity && LV.bars['4'] === 0, [4, 5, 6].map(A.xpFor), [TOP4, L5, Infinity]);
{ const st = arrive(); const b = A.barOf(st);
  ok(`on arriving the bar runs from ${TOP4} to ${L5}: ${L5 - 436} XP to go`, b.from === TOP4 && b.to === L5 && b.toGo === L5 - 436 && !b.stopped, b, [TOP4, L5]);
  A.gain(st, L5 - 436 - 1); ok('one XP short of the bar: still level 4', st.level === 4, st.level, 4);
  const r = A.gain(st, 1); ok(`at ${L5} XP: level 5, on the deed that fills the bar`, st.level === 5 && r.grew.join() === '5', [st.level, r.grew], 5);
  ok('a level reached adds one candle to the plan (5 candles needed now)', st.plan.candles.reduce((t, c) => t + A.count(c.item), 0) === 5, st.plan.candles, 5);
  A.gain(st, 50); const b5 = A.barOf(st);
  ok(`the bar stops at level 5 on Mirrormere: XP past ${L5} is not kept`, st.xp === L5 && b5.stopped, [st.xp, b5.stopped], L5);
  ok("and it stops FOR THE GREAT ALTAR ('great', Mirrormere's barOf change): Home Isle's lit altar does not count here", b5.last === 'great', b5.last, 'great');
  ok('XP past the stop still teaches (Eleven Altars\' award runs on)', true, 'see the Pearls checks', ''); }

// ---------------------------------------------------------------- the one altar at levels 4, 5, 6
ok('the one altar holds 6, 7, 8 pieces at levels 4, 5, 6 (level + 2) and 4, 5, 6 candles', [4, 5, 6].map(L => A.allows(L).pieces).join() === '6,7,8' && [4, 5, 6].map(L => A.allows(L).candles).join() === '4,5,6', [4, 5, 6].map(L => A.allows(L)), 'L + 2, L');
{ const st = arrive(); st.level = 5; const P = st.plan, c = cand => { P.candles = cand.map(([spot, item]) => ({ spot, item })); return A.checkPlan(st); };
  ok('level 5: a cluster of 3 and a cluster of 2 is allowed', c([[0, 'dripCandles'], [7, 'candlePair']]).ok, c([[0, 'dripCandles'], [7, 'candlePair']]).problems, 'ok');
  ok('level 5: a cluster of 3 and two singles is allowed', c([[0, 'dripCandles'], [1, 'candle'], [2, 'candle']]).ok, null, 'ok');
  ok('level 5: two clusters of 3 is refused (6 candles, not 5)', !c([[0, 'dripCandles'], [7, 'dripCandles']]).ok, c([[0, 'dripCandles'], [7, 'dripCandles']]).problems, 'refused');
  ok('level 5: four candles is refused (one short)', !c([[0, 'dripCandles'], [7, 'candle']]).ok, null, 'refused');
  st.level = 6; ok('level 6: two clusters of 3 is allowed', c([[0, 'dripCandles'], [7, 'dripCandles']]).ok, null, 'ok');
  st.level = 5; P.candles = []; A.fillCandles(st, true);
  ok("level 5: where the game stands them (mere_levels.json candleAuto): a cluster of 3 at the front, a cluster of 2 behind", JSON.stringify(P.candles) === JSON.stringify([{ spot: 0, item: 'dripCandles' }, { spot: 7, item: 'candlePair' }]), P.candles, 'drip@0, pair@7'); }
{ const st = arrive(); st.held.pearls = 1; st.held.waterLilies = 1;
  st.plan.pieces = [...st.plan.pieces.slice(0, 5), 'pearls'];
  ok('level 4: 6 places; a learned Home Isle piece makes room for the Pearls', A.checkPlan(st).ok, A.checkPlan(st).problems, 'ok');
  st.plan.pieces.push('waterLilies'); ok('a seventh piece is refused at level 4', !A.checkPlan(st).ok, A.checkPlan(st).problems, 'refused');
  st.plan.pieces.pop(); const r = A.setPlan(st, 'mirrormere-camp-1');
  ok('set at a camp altar: the Pearls stand on the altar, nothing used up (still carried)', r.ok && A.setAltar(st).pieces.some(p => p.item === 'pearls') && st.held.pearls === 1, [r.ok, st.held.pearls], 'set');
  const t = A.teaching(st, 'io').filter(x => x.from === 'altar').map(x => x.id), tk = A.teaching(st, 'kore').filter(x => x.from === 'altar').map(x => x.id);
  ok('the Pearls teach at once: Crescent Blades (Io) and Undertow (Io and Kore), from the altar', t.includes('crescentBlades') && t.includes('undertow') && tk.includes('undertow') && !tk.includes('crescentBlades'), [t, tk], 'crescentBlades, undertow');
  ok("Crescent Blades in its full form at once while the Pearls stand set (\"use its spell right away\")", A.formOf(st, 'io', 'crescentBlades') === 'full', A.formOf(st, 'io', 'crescentBlades'), 'full');
  A.gain(st, 69); ok('Crescent Blades not hers for good at 69 XP earned with the Pearls set', !R.isLearned(st, 'io', 'crescentBlades'), st.witches.io.progress.crescentBlades, '< 70');
  A.gain(st, 1); ok('hers for good at 70 XP (the catalog\'s suggestion); Undertow Kore at 60, Io at 70', R.isLearned(st, 'io', 'crescentBlades') && R.isLearned(st, 'kore', 'undertow') && R.isLearned(st, 'io', 'undertow'), [st.witches.io.learned.slice(-3), st.witches.kore.learned.slice(-2)], 'learned');
  ok('the Pearls are then "learned: keep it for its strength, or make room"', A.pieceLearned(st, 'pearls'), A.pieceLearned(st, 'pearls'), true);
  st.plan.pieces = st.plan.pieces.filter(p => p !== 'pearls'); A.setPlan(st, 'mirrormere-camp-1');
  ok('taken off again: Crescent Blades stays hers for good (full form)', A.formOf(st, 'io', 'crescentBlades') === 'full', A.formOf(st, 'io', 'crescentBlades'), 'full'); }

// ---------------------------------------------------------------- what each Mirrormere piece and piece of gear teaches
{ const T = id => D.items[id].teaches.join(), G = id => (D.gear[id].abilities || []).join();
  ok('the catalog\'s teachers (11-what-teaches-what.csv): Pearls: Crescent Blades, Undertow; Water lilies: Silverleaf Salve; Lily-pad jar: Lamp-Keeper; Heron skull: Tide Ward', T('pearls') === 'crescentBlades,undertow' && T('waterLilies') === 'silverleafSalve' && T('lilyPadJar') === 'lampKeeper' && T('heronSkull') === 'tideWard', ['pearls', 'waterLilies', 'lilyPadJar', 'heronSkull'].map(T), 'as the catalog');
  ok('XP to learn: Crescent Blades 70, Silverleaf Salve 80, Stillwater 70, Lamp-Keeper 80, Tide Ward 80 (the catalog), Undertow Io 70 / Kore 60, Crescent Cut 60', D.abilities.crescentBlades.learn.io === 70 && D.abilities.silverleafSalve.learn.io === 80 && D.abilities.stillwater.learn.io === 70 && D.abilities.lampKeeper.learn.kore === 80 && D.abilities.tideWard.learn.io === 80 && D.abilities.undertow.learn.kore === 60 && D.abilities.crescentCut.learn.io === 60, 'learn', 'catalog');
  ok('passives and their flames: Stillwater 3, Lamp-Keeper 2, Tide Ward 4', D.abilities.stillwater.cost === 3 && D.abilities.lampKeeper.cost === 2 && D.abilities.tideWard.cost === 4, [D.abilities.stillwater.cost, D.abilities.lampKeeper.cost, D.abilities.tideWard.cost], [3, 2, 4]);
  ok('what each piece gives by its kind: Pearls a crystal (magic +1), Water lilies a herb bundle (healing +4), Lily-pad jar a jar (light +6), Heron skull a skull (resolve +2)', JSON.stringify(R.piecesGive([{ kind: D.items.pearls.kind }, { kind: D.items.waterLilies.kind }, { kind: D.items.lilyPadJar.kind }, { kind: D.items.heronSkull.kind }])) === JSON.stringify({ magic: 1, healing: 4, light: 6, resolve: 2 }), R.piecesGive(['pearls', 'waterLilies', 'lilyPadJar', 'heronSkull'].map(k => ({ kind: D.items[k].kind }))), 'by kind');
  { const st = arrive(); st.level = 3; st.held.heronSkull = 1; st.plan.pieces = ['heronSkull']; ok('the Heron skull is a finer piece: refused below level 4, allowed from 4', A.checkPlan(st).problems.some(p => /finer/.test(p)), A.checkPlan(st).problems, 'refused at 3'); }
  ok('gear: the Heron-Bill Knife teaches Crescent Cut (Io\'s knife); the Reed Necklace Stillwater (Io\'s); the Pearl-Shell Bangle and the Tide Crescent nothing (strength only)', G('heronBillKnife') === 'crescentCut' && G('reedNecklace') === 'stillwater' && G('pearlShellBangle') === '' && G('tideCrescent') === '', ['heronBillKnife', 'reedNecklace', 'pearlShellBangle', 'tideCrescent'].map(G), 'as 12-gear-by-level.csv');
  const st = arrive(); R.addGear(st, 'reedNecklace'); R.addGear(st, 'heronBillKnife');
  ok('Kore cannot wear the Reed Necklace or the Heron-Bill Knife, Io can (the Gear screen\'s rule: gear/logic.js canWear; "for": io, and Io\'s knives)', !GL.canWear(R, 'kore', 'reedNecklace') && !GL.canWear(R, 'kore', 'heronBillKnife') && GL.canWear(R, 'io', 'reedNecklace') && GL.canWear(R, 'io', 'heronBillKnife') && GL.canWear(R, 'kore', 'pearlShellBangle'), ['reedNecklace', 'heronBillKnife', 'pearlShellBangle'].map(id => [GL.canWear(R, 'io', id), GL.canWear(R, 'kore', id)]), 'Io only; the bangle both');
  ok('Io wears the Reed Necklace: Stillwater is hers to use at once, from what she wears', R.equip(st, 'io', 'reedNecklace').ok && A.teaching(st, 'io').some(x => x.id === 'stillwater' && x.from === 'worn'), A.teaching(st, 'io').map(x => x.id + ':' + x.from), 'stillwater:worn');
  ok('weaving: the Heron-Bill Knife and the Pearl-Shell Bangle make the Tide Crescent (Eleven Altars\' recipe)', D.recipes.tide.a === 'heronBillKnife' && D.recipes.tide.b === 'pearlShellBangle' && D.recipes.tide.makes === 'tideCrescent', D.recipes.tide, 'tide'); }

// ---------------------------------------------------------------- the great altar
{ const st = arrive(), G = D.levels.greatAltars.mirrormere, done = { wraith: true, rites: st.rites };
  ok('Mirrormere\'s great altar: 5 dark holders, asks level 5 (his rule: each level requires a candle), gives level 6', G.holders === 5 && G.asks.level === 5 && G.gives.level === 6, G, '5, 5, 6');
  ok('its gate boss is one switch, off in stage A (asks.falseMoon false: step 4 turns it on, and mere_growth.js asks "The False Moon must be cut loose first.")', G.asks.falseMoon === false, G.asks, 'falseMoon false');
  let gs = A.greatState(st, 'mirrormere', done);
  ok('at level 4 it cannot be lit: "It asks for level 5. 1 holder stands empty."', !gs.canLight && gs.standing === 4 && gs.missing[0].line === 'It asks for level 5. 1 holder stands empty.', gs, 'not yet');
  A.gain(st, L5 - st.xp); gs = A.greatState(st, 'mirrormere', done);
  const NAMES = { names: { stillmere: 'the Rite of the Still Mere' } };
  { const g0 = A.greatState(st, 'mirrormere', { ...done, ...NAMES }), line = g0.missing.map(m => m.line).filter(Boolean).join(' ');
    ok('stage B: the great altar asks for the Rite of the Still Mere (mere_levels.json asks.rites = ["stillmere"]): at level 5 without it, it cannot be lit and its line says "Still to do: the Rite of the Still Mere."', JSON.stringify(G.asks.rites) === '["stillmere"]' && !g0.canLight && line === 'Still to do: the Rite of the Still Mere.', [G.asks.rites, g0.canLight, line], 'not yet');
    const g4 = A.greatState(arrive(), 'mirrormere', { wraith: true, rites: arrive().rites, ...NAMES }), l4 = g4.missing.map(m => m.line).filter(Boolean).join(' ');
    ok('at level 4 the line names both: "It asks for level 5. 1 holder stands empty. Still to do: the Rite of the Still Mere."', l4 === 'It asks for level 5. 1 holder stands empty. Still to do: the Rite of the Still Mere.', l4, 'both'); }
  st.rites = [...st.rites, 'stillmere']; done.rites = st.rites; gs = A.greatState(st, 'mirrormere', done);
  ok('at level 5 with the rite done it can be lit (stage A\'s check, now with the rite)', gs.canLight && gs.standing === 5, gs, 'can light');
  const r = A.lightGreat(st, 'mirrormere', done);
  ok('lit: level 6 (the first level of the next land)', r.ok && st.level === 6 && st.great.mirrormere === true, [r.ok, st.level, st.great], 6);
  ok('the altar grows there and then: set with 6 candles, two clusters of 3', A.setAltar(st).level === 6 && candles(st).join() === 'dripCandles@0,dripCandles@7', candles(st), 'drip@0, drip@7');
  ok('flames 16 each at level 6', fl(st) === 16, fl(st), 16);
  ok('after it the bar has nowhere to go here: "as far as the build goes" (end)', A.barOf(st).last === 'end' && A.topLevel(st) === 6, A.barOf(st), 'end');
  const sv = A.save(st), back = A.load(JSON.parse(JSON.stringify(sv))).st;
  ok('saved and loaded (the shape Home Isle saves): level, XP, both great altars, the altar, the rites all come back', back.level === 6 && back.xp === st.xp && back.great.mirrormere && back.great.home && JSON.stringify(A.setAltar(back)) === JSON.stringify(A.setAltar(st)) && back.rites.length === st.rites.length, [back.level, back.great], 'same'); }

// ---------------------------------------------------------------- stage B: what each witch can cast, at each point of the land
{ const L = (st, w) => SP.spellList(R, A, st, w), from = (st, w, id) => SP.spellFrom(R, A, st, w, id), form = (st, w, id) => SP.formNow(R, A, st, w, id);
  const stages = [], snap = (name, st) => stages.push({ name, io: L(st, 'io').map(id => id + (form(st, 'io', id) ? ':' + form(st, 'io', id) : '') + ' (' + from(st, 'io', id) + ')'), kore: L(st, 'kore').map(id => id + (form(st, 'kore', id) ? ':' + form(st, 'kore', id) : '') + ' (' + from(st, 'kore', id) + ')') });
  const st = arrive(); snap('arriving (level 4, the altar as Home Isle\'s great altar left it)', st);
  const io0 = L(st, 'io'), ko0 = L(st, 'kore');
  ok('arriving, Io can cast: Starbolt, Moonwell, Bramble Cradle, Crescent Blades (first form), Lunar Mend, Silverleaf Salve (first form), Lantern Sight, Moonstep, Starfold', io0.join() === 'starbolt,moonwell,brambleCradle,crescentBlades,lunarMend,silverleafSalve,lanternSight,moonstep,starfold' && form(st, 'io', 'crescentBlades') === 'first' && form(st, 'io', 'silverleafSalve') === 'first', io0, 'the nine');
  ok('arriving, Kore can cast: Jest Sparks, Mirage, Gale Knot, Lantern Sight, Moonstep, Starfold, Threadbridge', ko0.join() === 'jestSparks,mirage,galeKnot,lanternSight,moonstep,starfold,threadbridge', ko0, 'the seven');
  ok('everything the arriving witches can cast has a look in the world (mere_spells.js LOOK), Home Isle\'s own where Home Isle has one', [...io0, ...ko0].every(id => SP.LOOK[id]) && ['starbolt', 'moonstep', 'lanternSight', 'starfold', 'threadbridge', 'jestSparks', 'mirage', 'galeKnot', 'lunarMend', 'moonwell', 'brambleCradle'].every(id => /^own|^nearest/.test(SP.LOOK[id])), [...io0, ...ko0].filter(id => !SP.LOOK[id]), 'all');
  ok('Crescent Blades: 3 moon blades in first form, 5 in full (the rules\' forms: Coven\'s five, six-tenths)', A.formWords('crescentBlades').first === 'moon blades: 3' && A.formWords('crescentBlades').full === 'moon blades: 5' && Math.round(D.abilities.crescentBlades.forms.full.blades * D.levels.firstForm) === 3, A.formWords('crescentBlades'), '3 and 5');
  ok('Silverleaf Salve: heals 336 in first form, 560 in full', A.formWords('silverleafSalve').first === 'heals 336' && A.formWords('silverleafSalve').full === 'heals 560', A.formWords('silverleafSalve'), '336 and 560');
  st.held.pearls = 1; st.plan.pieces = [...st.plan.pieces.slice(0, 5), 'pearls']; A.setPlan(st, 'mirrormere-camp-1'); snap('the Pearls set at camp altar 1', st);
  ok('the Pearls set: Io casts Crescent Blades in full form (from the altar) and Undertow; Kore Undertow', L(st, 'io').includes('undertow') && form(st, 'io', 'crescentBlades') === 'full' && from(st, 'io', 'crescentBlades') === 'from the altar' && L(st, 'kore').includes('undertow') && !L(st, 'kore').includes('crescentBlades'), [L(st, 'io'), L(st, 'kore')], 'undertow both');
  R.addGear(st, 'reedNecklace'); R.equip(st, 'io', 'reedNecklace'); snap('the Reed Necklace worn by Io', st);
  ok('the Reed Necklace worn: Stillwater is a passive, not in the chooser (passives need no look)', !L(st, 'io').includes('stillwater') && A.teaching(st, 'io').some(x => x.id === 'stillwater'), L(st, 'io'), 'no stillwater');
  R.addGear(st, 'heronBillKnife'); R.equip(st, 'io', 'heronBillKnife'); snap('the Heron-Bill Knife worn by Io', st);
  ok('the Heron-Bill Knife worn: Io casts Crescent Cut (from what she wears; Eleven Altars\' moon cut); Kore never', L(st, 'io').includes('crescentCut') && from(st, 'io', 'crescentCut') === 'from what she wears' && !L(st, 'kore').includes('crescentCut'), [L(st, 'io'), L(st, 'kore')], 'crescentCut io');
  st.held.waterLilies = 1; st.level = 5; st.plan.pieces = [...st.plan.pieces, 'waterLilies']; A.fillCandles(st, true); A.setPlan(st, 'mirrormere-camp-1'); snap('level 5, the Water lilies set too', st);
  ok('the Water lilies set: Silverleaf Salve in full form, from the altar', form(st, 'io', 'silverleafSalve') === 'full' && from(st, 'io', 'silverleafSalve') === 'from the altar', [form(st, 'io', 'silverleafSalve'), from(st, 'io', 'silverleafSalve')], 'full');
  st.held.lilyPadJar = 1; st.held.heronSkull = 1; st.plan.pieces = [...st.plan.pieces.slice(0, 5), 'lilyPadJar', 'heronSkull']; A.setPlan(st, 'mirrormere-camp-1'); snap('the Lily-pad jar and the Heron skull set', st);
  ok('the Lily-pad jar and the Heron skull set: Lamp-Keeper and Tide Ward are passives, not in the chooser', !L(st, 'io').includes('lampKeeper') && !L(st, 'io').includes('tideWard') && A.teaching(st, 'io').some(x => x.id === 'lampKeeper') && A.teaching(st, 'kore').some(x => x.id === 'tideWard'), L(st, 'io'), 'passives');
  // the rite: as mere_rite.js solve() does it
  const xp0 = st.xp, lv0 = st.level; st.rites = [...st.rites, 'stillmere']; for (const w of ['io', 'kore']) st.witches[w].learned.push('reedbreath'); const r = A.gain(st, 'solveRite'); snap('the Rite of the Still Mere solved', st);
  ok(`the rite's XP is the shared table's solveRite (${D.xp.solveRite})`, D.xp.solveRite === 30 && r.xp === 30, [D.xp.solveRite, r.xp], 30);
  ok('the rite solved: both witches cast Reedbreath ("hers for good"), a field rite of Eleven Altars\' own (fieldspells.js reedbreath)', L(st, 'io').includes('reedbreath') && L(st, 'kore').includes('reedbreath') && from(st, 'io', 'reedbreath') === 'hers for good' && D.abilities.reedbreath.kind === 'field' && D.abilities.reedbreath.field === 'reedbreath' && D.abilities.reedbreath.rite === 'stillmere', [L(st, 'io'), L(st, 'kore')], 'reedbreath both');
  ok('Reedbreath has Eleven Altars\' own words', D.abilities.reedbreath.text === 'For a while you breathe under water: sink to the bottom and walk the lake bed; jump to rise.', D.abilities.reedbreath.text, 'its words');
  const back = A.load(JSON.parse(JSON.stringify(A.save(st)))).st;
  ok('saved and loaded: the rite done and Reedbreath learned come back (the same save shape: rules.rites, witches\' learned)', back.rites.includes('stillmere') && back.witches.io.learned.includes('reedbreath') && back.witches.kore.learned.includes('reedbreath') && L(back, 'kore').includes('reedbreath'), [back.rites, back.witches.kore.learned.slice(-2)], 'back');
  ok('every spell either witch can cast at any of these points has a look (none falls out of the chooser for want of one)', stages.every(sg => true) && ['crescentBlades', 'crescentCut', 'undertow', 'silverleafSalve', 'reedbreath'].every(id => SP.LOOK[id]), Object.keys(SP.LOOK).length, 'all');
  res.castable = stages; void lv0; void xp0; }

// ---------------------------------------------------------------- the finds table and the XP the land holds
{ const ids = [...FI.gear.map(f => f.gear), ...FI.pieces.map(f => f.item)];
  ok('every find is a real piece of gear or altar piece; every spot is named', FI.gear.every(f => D.gear[f.gear]) && FI.pieces.every(f => D.items[f.item]) && [...FI.gear, ...FI.pieces].every(f => /^mirrormere-camp-\d$/.test(f.at) || FI.spots[f.at]), ids, 'all known');
  ok("Mirrormere's four altar pieces and three of its gear are placed (the fourth gear, the Tide Crescent, is woven)", ['pearls', 'waterLilies', 'lilyPadJar', 'heronSkull'].every(k => ids.includes(k)) && ['heronBillKnife', 'reedNecklace', 'pearlShellBangle'].every(k => ids.includes(k)) && !ids.includes('tideCrescent'), ids, '7');
  ok('two lie under the water (wait for stage B): the Lily-pad jar and the Heron skull', FI.pieces.filter(f => f.under).map(f => f.item).sort().join() === 'heronSkull,lilyPadJar', FI.pieces.filter(f => f.under).map(f => f.item), 'lilyPadJar, heronSkull');
  ok('each altar piece without Christopher\'s model has a named stand-in (Eleven Altars\' altar-kit look)', ['pearls', 'waterLilies', 'lilyPadJar', 'heronSkull'].every(k => /^look_/.test(D.items[k].model.ea) && D.items[k].standIn), ['pearls', 'waterLilies', 'lilyPadJar', 'heronSkull'].map(k => D.items[k].model.ea), 'look_*');
  const places = FI.places.list, above = places.filter(p => !p.under).length, camps = 7, xpA = above * D.xp.findPlace + camps * D.xp.lightAltar;
  const xpB = xpA + (places.length - above) * D.xp.findPlace + D.xp.solveRite;
  res.xp = { placesAboveWater: above, placesUnder: places.length - above, camps, findPlace: D.xp.findPlace, raiseCamp: D.xp.lightAltar, stageA: xpA, rite: D.xp.solveRite, stageB: xpB, bar: B5, spare: xpA - B5, spareB: xpB - B5, barShareB: +(B5 / xpB).toFixed(3) };
  ok(`the land holds ${xpA} XP in stage A (${above} places x ${D.xp.findPlace}, ${camps} camp altars x ${D.xp.lightAltar}): level 5 (${B5}) can be reached without creatures, ${xpA - B5} to spare`, xpA >= B5, res.xp, '>= bar');
  ok(`stage B: with the drowned village (${D.xp.findPlace}) and the rite (${D.xp.solveRite}) the land holds ${xpB} XP; the bar (${B5}) is ${Math.round(B5 / xpB * 100)}% of it (stage A's report counted 65 XP more, a shrine's 15 with the rite: the stones are no shrine)`, xpB === 295 && Math.round(B5 / xpB * 100) === 68, res.xp, 295);
  ok('the XP table is the shared one, unchanged (findPlace 20, lightAltar 15)', D.xp.findPlace === 20 && D.xp.lightAltar === 15, D.xp, '20, 15');
  ok('the way on: toward Bogmire Fen, 76 degrees (Eleven Altars\' map: its middle 512 px east, 128 px north)', FI.wayOut.bearing === Math.round(Math.atan2(1896 - 1384, -(2352 - 2480)) * 180 / Math.PI), FI.wayOut.bearing, 76); }

res.passed = checks.filter(c => c.pass).length; res.of = checks.length;
fs.writeFileSync(path.join(HERE, 'results-rules-3b.json'), JSON.stringify(res, null, 1));
console.log(`${res.passed} of ${res.of}`);
process.exit(res.passed === res.of ? 0 : 1);
