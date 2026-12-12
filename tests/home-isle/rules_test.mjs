// Home Isle, step 3b (stage A): the rules of the ONE altar on their own, with no page. Run: node tests/home-isle/rules_test.mjs
// Bundles game/shared/altar_rules.js (on top of Eleven Altars' own rules as this game builds them: this game's tables in
// game/shared/rules/ and the changes in game/shared/growth_patches.mjs), and Eleven Altars' rules untouched with its own
// tables. Then checks, in numbers: the bars, what the one altar holds at each level, planning and setting (nothing used
// up, only this altar counts), learning for good (from the altar and from worn gear), the bar stop, the great altar,
// flames, saving and loading, weaving; and that the shared parts match Eleven Altars' own rules.
// Writes tests/home-isle/results-rules.json. Exits 1 if any check fails.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { growthPlugin, REPO } from '../../tools/home-isle/growth_plugin.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = path.join(WORK, 'gen'); fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
async function bundle(name, entry, plugins) {
  const out = path.join(TMP, name + '.mjs');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins, logLevel: 'warning' });
  return import(out + '?' + Date.now());
}
// one bundle: the altar rules and Eleven Altars' rules they sit on (the same copy, so both see the same state)
export async function rules3b() {
  fs.writeFileSync(path.join(TMP, 'rules-3b-entry.js'), `export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\nexport * as BR from '${path.join(REPO, 'game', 'shared', 'boss_rules.js')}';\n`);
  return bundle('rules-3b', path.join(TMP, 'rules-3b-entry.js'), [eaPath, growthPlugin(EA)]);
}
const { A, R, BR } = await rules3b();
const E = await bundle('rules-ea', path.join(EA, 'rules', 'index.js'), []);       // Eleven Altars' own, untouched

const checks = [], out = { when: new Date().toISOString(), checks };
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); if (!pass) console.log('FAIL', name, JSON.stringify(got), 'want', JSON.stringify(want)); };
const D = R.D, fl = (st, w = 'io') => R.stats(st, w).flames;
const carry = (st, ...ids) => { for (const id of ids) st.held[id] = (st.held[id] || 0) + 1; };

// ---------------------------------------------------------------- the tables are whole
ok("this game's tables point only at things that exist", R.checkData().length === 0, R.checkData(), []);

// ---------------------------------------------------------------- levels: a bar each
out.levels = [1, 2, 3, 4, 5].map(L => ({ level: L, xp: A.xpFor(L), altar: A.allows(L) }));
// (Dec 11: the bars are this game's own, read from levels.json; until then they were Eleven Altars' 60 and 120, and these
// checks named those numbers. Now they check the file's bars, and that Eleven Altars' are recorded beside them.)
const B2 = D.levels.bars['2'], B3 = D.levels.bars['3'], TOP = B2 + B3;
ok(`XP to reach levels 1, 2, 3: 0, ${B2}, ${TOP} (the bars in levels.json: ${B2} and ${B3})`, typeof B2 === 'number' && typeof B3 === 'number' && [1, 2, 3].map(A.xpFor).join() === [0, B2, TOP].join(), out.levels.map(l => l.xp), [0, B2, TOP]);
ok("Eleven Altars' own bars are recorded beside them as where they came from (levels.json bars._from: " + JSON.stringify(D.levels.bars._from && [D.levels.bars._from['2'], D.levels.bars._from['3']]) + ", and they are Eleven Altars' XP for those levels)", D.levels.bars._from && D.levels.bars._from['2'] === E.xpFor(2) - E.xpFor(1) && D.levels.bars._from['3'] === E.xpFor(3) - E.xpFor(2), [D.levels.bars._from, [1, 2, 3].map(E.xpFor)], 'recorded');
ok('the one altar holds 3, 4, 5, 6 pieces at levels 1 to 4 (level + 2)', [1, 2, 3, 4].map(L => A.allows(L).pieces).join() === '3,4,5,6', [1, 2, 3, 4].map(L => A.allows(L).pieces), [3, 4, 5, 6]);
ok('and exactly 1, 2, 3, 4 candles (level 20: 20)', [1, 2, 3, 4].map(L => A.allows(L).candles).join() === '1,2,3,4' && A.allows(20).candles === 20, [1, 2, 3, 4, 20].map(L => A.allows(L).candles), [1, 2, 3, 4, 20]);
ok('a candle gives 2 flames (altar-pieces.json, a proposal; Eleven Altars: 2 as well)', D.pieces.candle.gives.flames === 2 && E.D.pieces.candle.gives.flames === 2, [D.pieces.candle.gives, E.D.pieces.candle.gives], 2);
ok('the land rule is gone (no lands in levels.json)', !D.levels.lands, D.levels.lands, undefined);

// ---------------------------------------------------------------- the start
{ const st = A.newGame();
  out.start = { level: st.level, xp: st.xp, plan: st.plan, altars: st.altars, flames: fl(st) };
  ok("the witches start at level 1 with 0 XP, no altar set, the plan holding level 1's one candle", st.level === 1 && st.xp === 0 && !st.altars.length && st.plan.candles.length === 1 && !st.plan.pieces.length, out.start, 'level 1');
  ok("4 flames before any altar is set (Eleven Altars: the little altar they keep at home)", fl(st) === 4 && fl(st, 'kore') === 4, fl(st), 4);
  ok('Io starts with the Crescent Herb Knife, Kore with the Moon Sickle', st.witches.io.worn.blade === 'crescentKnife' && st.witches.kore.worn.blade === 'sickle', [st.witches.io.worn.blade, st.witches.kore.worn.blade], 'as step 3');
  ok('the plan differs from what is set (nothing is set): the Gear mark shows', A.planDiffers(st), A.planDiffers(st), true);
}

// ---------------------------------------------------------------- planning: what the one altar takes
{ const st = A.newGame(), P = st.plan;
  P.pieces = ['briarCrowns']; let c = A.checkPlan(st);
  ok('a piece that is not carried cannot be planned in: "Briar crowns is not carried."', !c.ok && c.problems.includes('Briar crowns is not carried.'), c.problems, 'not carried');
  carry(st, 'briarCrowns', 'crystalCluster', 'moonstones', 'galaxyPot');
  P.pieces = ['briarCrowns', 'crystalCluster', 'moonstones']; c = A.checkPlan(st);
  ok('3 carried pieces and its 1 candle: fine at level 1 (the candle takes no piece place)', c.ok, c.problems, 'ok');
  P.pieces.push('galaxyPot'); c = A.checkPlan(st);
  ok('a fourth piece does not fit at level 1: "At level 1 the altar holds 3 pieces; 4 are on it."', !c.ok && c.problems[0] === 'At level 1 the altar holds 3 pieces; 4 are on it.', c.problems, 'holds 3');
  P.pieces.pop(); P.candles = []; c = A.checkPlan(st);
  ok('without its candle: "Level 1 takes 1 candle; 0 are on it."', !c.ok && c.problems.includes('Level 1 takes 1 candle; 0 are on it.'), c.problems, '0 candles refused');
  P.candles = [{ spot: 0, item: 'candle' }, { spot: 1, item: 'candle' }]; c = A.checkPlan(st);
  ok("with 2 candles at level 1: refused (exactly the level's candles)", !c.ok && c.problems.includes('Level 1 takes 1 candle; 2 are on it.'), c.problems, '2 refused');
  P.candles = [{ spot: 0, item: 'candlePair' }]; st.level = 2; c = A.checkPlan(st);
  ok('a cluster of 2 at level 2: refused ("clusters can be set from level 4")', !c.ok && /Two candles is a cluster of 2 candles; clusters can be set from level 4/.test(c.problems.join(' ')), c.problems, 'refused');
  st.level = 1; P.candles = [{ spot: 0, item: 'candle' }]; P.pieces = ['briarCrowns', 'candle'];
  c = A.checkPlan(st); ok('a candle cannot stand on the table among the pieces', !c.ok && /stands in a candle spot/.test(c.problems.join(' ')), c.problems, 'refused');
  P.pieces = []; c = A.checkPlan(st); ok('an altar of its candle alone is allowed (no land rule any more)', c.ok, c.problems, 'ok');
}

// ---------------------------------------------------------------- setting: only this altar counts; nothing is used up
{ const st = A.newGame(); carry(st, 'lilacBlossom', 'crystalCluster', 'moonstones');
  st.plan.pieces = ['crystalCluster', 'moonstones'];
  const r1 = A.setPlan(st, 'home-lesser-1');
  ok('set: one altar; +2 magic, +2 flames (two crystals and the candle)', r1.ok && st.altars.length === 1 && r1.gives.magic === 2 && r1.gives.flames === 2, [r1.ok, st.altars.length, r1.gives], 'one altar');
  ok('nothing is used up: both crystals still carried', st.held.crystalCluster === 1 && st.held.moonstones === 1, st.held, 'carried');
  ok('flames 6, magic 4 + 2 = 6 for Io', fl(st) === 6 && R.stats(st, 'io').magic === 6, [fl(st), R.stats(st, 'io').magic], [6, 6]);
  st.plan.pieces = ['lilacBlossom']; const r2 = A.setPlan(st, 'home-lesser-6');
  ok("set again with only the Lilac blossom: still ONE altar, the crystals' magic is gone (old altars do not add up)", r2.ok && st.altars.length === 1 && R.stats(st, 'io').magic === 4, [st.altars.length, R.stats(st, 'io').magic], 'magic 4');
  ok('the altar records where it was set', st.altars[0].at === 'home-lesser-6', st.altars[0].at, 'home-lesser-6');
  ok('once set, the plan no longer differs', !A.planDiffers(st), A.planDiffers(st), false);
}

// ---------------------------------------------------------------- learning: from the altar, at once; for good
{ const st = A.newGame(); carry(st, 'lilacBlossom', 'crystalCluster'); R.addGear(st, 'leatherBracers'); R.equip(st, 'io', 'leatherBracers');
  st.plan.pieces = ['lilacBlossom']; A.setPlan(st, 'c1');
  ok("a set piece's spell counts as hers at once: Lunar Mend is among what Io can use", R.available(st, 'io').includes('lunarMend'), R.available(st, 'io'), 'lunarMend');
  const t0 = A.teaching(st, 'io');
  ok('the learning list says where each comes from: Lunar Mend from the altar, Bramble Cradle from what she wears', t0.find(x => x.id === 'lunarMend').from === 'altar' && t0.find(x => x.id === 'brambleCradle').from === 'worn', t0, 'altar / worn');
  A.gain(st, 'findPlace');
  ok('20 XP: Lunar Mend 20 of 40', st.witches.io.progress.lunarMend === 20, st.witches.io.progress, 20);
  st.plan.pieces = ['crystalCluster']; A.setPlan(st, 'c1');
  ok('taken off half-learned: no longer hers, but the 20 XP toward it is kept', !R.available(st, 'io').includes('lunarMend') && st.witches.io.progress.lunarMend === 20, [R.available(st, 'io').includes('lunarMend'), st.witches.io.progress], 'kept 20');
  st.plan.pieces = ['lilacBlossom', 'crystalCluster']; A.setPlan(st, 'c1'); const r = A.gain(st, 'findPlace');
  ok('put back: learned for good at 40 of 40 (Emberleaf 20 of 40 from the crystal)', r.learned.io.includes('lunarMend') && st.witches.io.progress.emberleaf === 20, [r.learned, st.witches.io.progress], 'lunarMend learned');
  ok('the Lilac blossom is now "learned: keep it for its strength, or make room"; the Crystal cluster is not', A.pieceLearned(st, 'lilacBlossom') && !A.pieceLearned(st, 'crystalCluster'), [A.pieceLearned(st, 'lilacBlossom'), A.pieceLearned(st, 'crystalCluster')], [true, false]);
  st.plan.pieces = ['crystalCluster']; A.setPlan(st, 'c1');
  ok('learned for good: Lunar Mend stays with the Lilac blossom off the altar', R.available(st, 'io').includes('lunarMend'), R.available(st, 'io'), 'kept');
  ok('Kore cannot learn Lunar Mend (Io only)', !st.witches.kore.learned.includes('lunarMend'), st.witches.kore.learned, 'not Kore');
  ok('Bramble Cradle (Io, 50) is learned from the Leather Bracers worn, alongside', !st.witches.io.learned.includes('brambleCradle') && A.gain(st, 10).learned.io.includes('brambleCradle'), st.witches.io.learned, 'at 50');
}

// ---------------------------------------------------------------- levels on the spot; the candle counts from the next set
{ const st = A.newGame(); carry(st, 'lilacBlossom'); st.plan.pieces = ['lilacBlossom']; A.setPlan(st, 'c1');
  const trail = [];
  // (deeds of 20 and 15 XP, one after another, until the bar is full)
  for (let k = 0; k < 40 && st.level < 2; k++) { const d = k % 2 ? 'lightAltar' : 'findPlace', r = A.gain(st, d); trail.push({ d, xp: st.xp, level: st.level, grew: r.grew, candles: st.plan.candles.length, flames: fl(st), differs: A.planDiffers(st) }); }
  out.levelTrail = trail;
  const last = trail.length - 1;
  trail[3] = trail[last]; trail[2] = trail[last - 1];      // (the deed that fills the bar, and the one before it)
  ok(`level 2 is theirs the moment the bar fills: ${trail[2].xp} XP, then ${trail[3].xp} (the bar is ${B2}), level 2 on that deed`, trail[2].level === 1 && trail[2].xp < B2 && trail[3].xp >= B2 && trail[3].level === 2 && trail[3].grew.join() === '2', trail.slice(-2), 'level 2 when the bar fills');
  ok('the plan gets its second candle; flames stay 6 until it is set (counts from the next set)', trail[3].candles === 2 && trail[3].flames === 6 && trail[3].differs, trail[3], { candles: 2, flames: 6 });
  A.setPlan(st, 'c2'); ok('set: flames 8', fl(st) === 8, fl(st), 8);
  ok("the new candle stands in a free spot (the data's order: spot 1 after spot 0)", st.plan.candles.map(c => c.spot).join() === '0,1', st.plan.candles, [0, 1]);
}

// ---------------------------------------------------------------- the bar stops at level 3; XP past it teaches but is not kept
{ const st = A.newGame(); R.addGear(st, 'silverThimble'); R.equip(st, 'kore', 'silverThimble');
  A.gain(st, TOP - 10); const r = A.gain(st, 30);
  ok(`${TOP + 20} XP in all: level 3, the bar stops at ${TOP} (XP past the stop is not kept)`, st.level === 3 && st.xp === TOP && r.stopped && r.kept === 10, [st.level, st.xp, r.kept], [3, TOP, 10]);
  ok('the bar reads that the great altar must be lit', A.barOf(st).last === 'great', A.barOf(st), 'great');
  ok(`but all ${TOP + 20} XP taught: Eager Hands (Kore, 60) learned from the thimble`, st.witches.kore.learned.includes('eagerHands'), st.witches.kore.learned, 'eagerHands');
  R.addGear(st, 'briarSickle'); R.equip(st, 'kore', 'briarSickle'); A.gain(st, 25);
  // (Eager Hands, now learned but not lit, does not change how fast she learns)
  ok(`at the stop, 25 XP more still teaches (Thorn Waltz 25 of 70) and ${TOP} is kept`, st.witches.kore.progress.thornWaltz === 25 && st.xp === TOP, [st.witches.kore.progress, st.xp], [25, TOP]);
}

// ---------------------------------------------------------------- the great altar
{ const st = A.newGame(); carry(st, 'lilacBlossom', 'briarCrowns'); st.plan.pieces = ['lilacBlossom', 'briarCrowns']; A.setPlan(st, 'c1');
  A.gain(st, B2); A.setPlan(st, 'c1');
  const g2 = A.greatState(st, 'home');
  out.greatAtLevel2 = g2;
  ok('at level 2: two candles stand, one holder empty; one line: "It asks for level 3. 1 holder stands empty."', g2.standing === 2 && g2.holders === 3 && !g2.canLight && g2.missing[0].line === 'It asks for level 3. 1 holder stands empty.', g2, 'one empty');
  ok('lighting at level 2 is refused (even with the three rites)', !A.lightGreat(st, 'home', { rites: ['basin', 'orrery', 'votive'] }).ok, A.lightGreat(st, 'home'), 'refused');
  A.gain(st, B3); A.setPlan(st, 'c1');
  // stage B: it also asks three rites (levels.json, a proposal)
  const names = { basin: 'the Rite of Glasswater', orrery: 'the Rite of the Star Orrery', votive: 'the Rite of Borrowed Flame' };
  const g3 = A.greatState(st, 'home', { rites: ['basin'], names });
  out.greatAtLevel3OneRite = g3;
  ok('stage B: at level 3 with one rite of three done it is refused, and says in plain words what is left: "' + g3.missing.map(m => m.line).filter(Boolean).join(' ') + '"', !g3.canLight && g3.missing.filter(m => m.what === 'rite').length === 2 && g3.missing.map(m => m.line).join(' ').includes('Still to do: the Rite of the Star Orrery and the Rite of Borrowed Flame.') && !A.lightGreat(st, 'home', { rites: ['basin'] }).ok, g3.missing, 'two rites left');
  st.rites = ['basin', 'orrery', 'votive'];
  // step 4 (Dec 10): the great altar also asks for the Blight Wraith cut loose (levels.json asks.wraith)
  { const gw = A.greatState(st, 'home', { rites: st.rites }); ok('step 4: with the three rites done but the Blight Wraith still standing it is refused, and says so: "' + gw.missing.map(m => m.line).join(' ') + '"', !gw.canLight && gw.missing.some(m => m.what === 'wraith'), gw.missing, 'wraith asked'); }
  ok('at level 3, 3 candles set, the three rites done and the wraith cut loose: flames 10; the great altar can be lit', fl(st) === 10 && A.greatState(st, 'home', { rites: st.rites, wraith: true }).canLight, [fl(st), A.greatState(st, 'home', { rites: st.rites, wraith: true })], 10);
  const L = A.lightGreat(st, 'home', { rites: st.rites, wraith: true });
  out.greatLit = { level: st.level, plan: st.plan, set: st.altars[0], flames: fl(st) };
  ok('lit: level 4, and the altar grows there and then: set with a cluster of 3 (the Drip candles) and a single', L.ok && st.level === 4 && st.altars[0].pieces.filter(p => A.isCandle(p.item)).map(p => p.item).sort().join() === 'candle,dripCandles' && st.altars[0].at === 'home', out.greatLit, 'level 4');
  ok('flames 12 at level 4 (6, 8, 10, 12 at levels 1 to 4)', fl(st) === 12, fl(st), 12);
  ok('6 places at level 4 (the pieces kept: 2 of 6)', A.allows(st.level).pieces === 6 && st.altars[0].pieces.filter(p => !A.isCandle(p.item)).length === 2, st.altars[0], 6);
  ok('the bar: level 4 is as far as the build goes', A.barOf(st).last === 'end', A.barOf(st), 'end');
  ok('lit once only', !A.lightGreat(st, 'home', { rites: st.rites, wraith: true }).ok, A.lightGreat(st, 'home', { rites: st.rites, wraith: true }), 'refused');
  // the asks are a small table able to hold "level", "these rites", "these shrines"
  D.levels.greatAltars.__test = { asks: { level: 1, rites: ['a rite'], shrines: ['a shrine'] }, holders: 3, gives: { level: 4 } };
  const gt = A.greatState(A.newGame(), '__test'); delete D.levels.greatAltars.__test;
  ok('the asks table can hold rites and shrines too (a test row): both listed as missing', gt.missing.map(m => m.what).join() === 'rite,shrine' && !gt.canLight, gt.missing, ['rite', 'shrine']);
}

// ---------------------------------------------------------------- first and full forms (stage B)
{ const st = A.newGame(); carry(st, 'lilacBlossom', 'crystalCluster');
  const w = A.formWords('lunarMend'), b = A.formWords('brambleCradle');
  out.forms = { lunarMend: w, brambleCradle: b };
  ok('Lunar Mend in words: "first form: ' + w.first + '. Full form: ' + w.full + '" (six-tenths of Coven\'s 380)', w.first === 'heals 228' && w.full === 'heals 380', w, ['heals 228', 'heals 380']);
  ok('Bramble Cradle: first form sends back 20% as thorns, full 33% (Coven\'s a third)', b.first === 'sends back as thorns 20%' && b.full === 'sends back as thorns 33%', b, '20% / 33%');
  ok('at the start Io has Lunar Mend and Bramble Cradle in first form; Kore has neither (they are Io\'s)', A.formOf(st, 'io', 'lunarMend') === 'first' && A.formOf(st, 'io', 'brambleCradle') === 'first' && A.formOf(st, 'kore', 'lunarMend') === null && A.firstForms(st, 'io').sort().join() === 'brambleCradle,lunarMend', [A.firstForms(st, 'io'), A.firstForms(st, 'kore')], 'Io: both');
  st.plan.pieces = ['lilacBlossom']; A.setPlan(st, 'c1');
  ok('its teacher set on the altar: the full form at once', A.formOf(st, 'io', 'lunarMend') === 'full', A.formOf(st, 'io', 'lunarMend'), 'full');
  A.gain(st, 20); st.plan.pieces = ['crystalCluster']; A.setPlan(st, 'c1');
  ok('taken off at 20 of 40 XP: back to the first form (the 20 XP kept)', A.formOf(st, 'io', 'lunarMend') === 'first' && st.witches.io.progress.lunarMend === 20, [A.formOf(st, 'io', 'lunarMend'), st.witches.io.progress], 'first');
  st.plan.pieces = ['lilacBlossom']; A.setPlan(st, 'c1'); A.gain(st, 20); st.plan.pieces = []; A.setPlan(st, 'c1');
  ok('set again to 40 of 40: the full form is hers for good, with the piece off', A.formOf(st, 'io', 'lunarMend') === 'full' && R.isLearned(st, 'io', 'lunarMend'), A.formOf(st, 'io', 'lunarMend'), 'full');
}

// ---------------------------------------------------------------- Dec 9: the bridge of thread is Kore's alone
{ const tb = D.abilities.threadbridge;
  ok("Threadbridge: no rite teaches it; only Kore can learn it (from the Basket of yarn, 60 XP); Io never", !tb.rite && tb.learn.kore === 60 && tb.learn.io == null && D.items.basketOfYarn.teaches.includes('threadbridge'), tb, 'Kore only');
  const st = A.newGame(); st.held.basketOfYarn = 1; st.plan.pieces = ['basketOfYarn']; A.setPlan(st, 'c1');
  ok('the basket set: Kore can cast it at once, Io cannot', R.available(st, 'kore').includes('threadbridge') && !R.available(st, 'io').includes('threadbridge'), [R.available(st, 'io'), R.available(st, 'kore')], 'Kore only');
  ok('proposals in the data: Windcall and Vinecall rise only from the land (not from a bridge); the bridge waits 4 s (Eleven Altars 16) and is not spun after a lift (Dec 10)', D.abilities.windcall.fromGround === 'land' && D.abilities.vinecall.fromGround === 'land' && tb.wait === 4 && tb.notAfterLift === true, [D.abilities.windcall.fromGround, D.abilities.vinecall.fromGround, tb.wait, tb.notAfterLift], ['land', 'land', 4, true]);
}

// ---------------------------------------------------------------- flames and passives
{ const st = A.newGame(); A.setPlan(st, 'c1');
  const p1 = R.setPassive(st, 'io', 'greenHands', true), p2 = R.setPassive(st, 'io', 'hushWard', true);
  ok("with 6 flames at level 1, Io lights Green Hands (3) but not Unquiet Tongue (5) as well (Eleven Altars' words)", p1.ok && !p2.ok && /needs 5 flames; only 3 are free/.test(p2.problems[0]), [p1.ok, p2.problems], 'refused');
}

// ---------------------------------------------------------------- saving and loading
{ const st = A.newGame(); carry(st, 'lilacBlossom', 'moonstones'); st.plan.pieces = ['lilacBlossom']; A.setPlan(st, 'c1'); A.gain(st, 'findPlace');
  st.plan.pieces.push('moonstones'); R.addGear(st, 'rabbitTooth'); R.equip(st, 'io', 'rabbitTooth');
  const saved = JSON.parse(JSON.stringify(A.save(st))), back = A.load(saved).st;
  ok('save and load keep: level, XP, carried pieces, the set altar, the plan (changed, not set), progress, worn gear', back.level === st.level && back.xp === st.xp && back.held.moonstones === 1 && JSON.stringify(back.altars) === JSON.stringify(st.altars) && JSON.stringify(back.plan) === JSON.stringify(st.plan) && back.witches.io.progress.lunarMend === 20 && back.witches.io.worn.charm === 'rabbitTooth' && A.planDiffers(back), { level: back.level, xp: back.xp, plan: back.plan, progress: back.witches.io.progress }, 'the same');
  out.saveSize = JSON.stringify(saved).length;
  ok('a save is small: ' + out.saveSize + ' characters', out.saveSize < 4000, out.saveSize, '< 4000');
  ok('loading nothing starts a new game at level 1', A.load(null).st.level === 1, A.load(null).st.level, 1);
}

// ---------------------------------------------------------------- weaving (Eleven Altars' recipes, unchanged)
{ const st = A.newGame(); R.addGear(st, 'emberBangle'); R.addGear(st, 'moonsilverKnife'); R.equip(st, 'io', 'moonsilverKnife');
  const w = R.weave(st, 'cinder');
  ok('the Crescent Herb Knife and the Ember Bangle weave into the Cinder Crescent', w.ok && st.bag.cinderCrescent === 1 && !st.bag.crescentKnife && !st.bag.emberBangle, { ok: w.ok, bag: st.bag }, { cinderCrescent: 1 });
}
// ---------------------------------------------------------------- the same as Eleven Altars where shared
{ const kinds = Object.keys(D.pieces).filter(k => E.D.pieces[k]);
  ok("what each kind of piece gives is Eleven Altars' own (the candle too, now: 2 flames; the tall candle stays this game's 2)", kinds.filter(k => k !== 'tallCandle').every(k => JSON.stringify(R.piecesGive([{ kind: k }])) === JSON.stringify(E.piecesGive([{ kind: k }]))), kinds.map(k => [k, R.piecesGive([{ kind: k }]), E.piecesGive([{ kind: k }])]), 'equal');
}

// ---------------------------------------------------------------- gate bosses: which settings she may pick (Dec 11)
{ const open = b => BR.bossChoices(b).filter(c => c.ok).map(c => c.id).join(',');
  ok('gate bosses: four settings, in order (bosses.json)', BR.BOSSES.settings.join() === 'easy,medium,hard,crazy', BR.BOSSES.settings, 'easy,medium,hard,crazy');
  ok('the first gate boss: all four open', open([]) === 'easy,medium,hard,crazy', open([]), 'all four');
  ok('an earlier boss beaten on Easy: only Easy after', open(['easy']) === 'easy', open(['easy']), 'easy');
  ok('beaten on Hard: Hard, Medium, Easy', open(['hard']) === 'easy,medium,hard', open(['hard']), 'easy,medium,hard');
  ok('beaten on Hard, then Medium: Medium and Easy', open(['hard', 'medium']) === 'easy,medium', open(['hard', 'medium']), 'easy,medium');
  ok('beaten on Crazy, then Crazy: all four', open(['crazy', 'crazy']) === 'easy,medium,hard,crazy', open(['crazy', 'crazy']), 'all four');
  const why = BR.bossChoices(['medium']).find(c => c.id === 'hard');
  ok('a setting she cannot pick says why: "' + why.why + '"', !why.ok && /Medium or easier/.test(why.why), why, 'why');
  const why2 = BR.bossChoices(['easy']).find(c => c.id === 'medium');
  ok('beaten on Easy, the why says "' + why2.why + '"', !why2.ok && /Easy only\./.test(why2.why), why2, 'Easy only');
  ok('every setting has its one plain line, and the Blight Wraith has numbers for each', BR.BOSSES.settings.every(s => BR.BOSSES.lines[s] && BR.bossSetting('wraith', s) && BR.bossSetting('wraith', s).hit > 0), BR.BOSSES.settings.map(s => BR.bossSetting('wraith', s)), 'all set');
}
const failed = checks.filter(c => !c.pass).length;
out.summary = `${checks.length - failed} of ${checks.length} checks pass`;
fs.writeFileSync(path.join(HERE, 'results-rules.json'), JSON.stringify(out, null, 1) + '\n');
console.log(out.summary);
process.exit(failed ? 1 : 0);
