// Home Isle, step 3: the growth rules on their own, with no page. Run: node tests/home-isle/rules_test.mjs
// Bundles Eleven Altars' own rules twice: as this game builds them (this game's tables in game/shared/rules/ and the
// changes in game/shared/growth_patches.mjs), and untouched with Eleven Altars' own tables. Then checks, in numbers:
// the XP each level needs, what altars of 3, 4 and 5 pieces can give, learning for good (from an altar piece and from a
// worn piece), flames and passives, carried pieces, weaving; and that the shared parts match Eleven Altars' own rules.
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

async function bundle(name, plugins) {
  const out = path.join(TMP, name + '.mjs');
  await esbuild.build({ entryPoints: [path.join(EA, 'rules', 'index.js')], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins, logLevel: 'warning' });
  return import(out + '?' + Date.now());
}
const R = await bundle('rules-altars', [growthPlugin(EA)]);       // this game's
const E = await bundle('rules-ea', []);                            // Eleven Altars' own, untouched

const checks = [], out = { when: new Date().toISOString(), checks };
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); if (!pass) console.log('FAIL', name, JSON.stringify(got), 'want', JSON.stringify(want)); };
const clone = o => JSON.parse(JSON.stringify(o));
const learnedOf = (st, who) => [...st.witches[who].learned].sort();

// ---------------------------------------------------------------- the tables are whole
ok('this game\'s tables point only at things that exist', R.checkData().length === 0, R.checkData(), []);

// ---------------------------------------------------------------- levels and XP
const lv = [1, 2, 3, 4, 5].map(L => ({ level: L, xp: R.xpFor(L), eaXp: E.xpFor(L), altar: R.altarAllows(L), eaAltar: E.altarAllows(L) }));
out.levels = lv;
ok('XP to reach levels 1 to 3 is 0, 60, 180', lv.slice(0, 3).map(l => l.xp).join() === '0,60,180', lv.map(l => l.xp), [0, 60, 180]);
ok('XP for every level is the same as Eleven Altars', lv.every(l => l.xp === l.eaXp), lv.map(l => [l.xp, l.eaXp]), 'equal');
ok('altars of levels 1, 2, 3 hold 3, 4, 5 pieces', lv.slice(0, 3).map(l => l.altar.pieces).join() === '3,4,5', lv.map(l => l.altar.pieces), [3, 4, 5]);
ok('candle holders on levels 1, 2, 3 are 1, 2, 2', lv.slice(0, 3).map(l => l.altar.candles).join() === '1,2,2', lv.map(l => l.altar.candles), [1, 2, 2]);
ok('altar sizes and candle holders are the same as Eleven Altars', lv.every(l => JSON.stringify(l.altar) === JSON.stringify(l.eaAltar)), lv.map(l => [l.altar, l.eaAltar]), 'equal');
ok('finer pieces are not allowed on Home Isle (from level 4, as Eleven Altars)', !R.altarAllows(3).fine && R.altarAllows(4).fine, [R.altarAllows(3).fine, R.altarAllows(4).fine], [false, true]);

// ---------------------------------------------------------------- the start
{ const st = R.newGame();
  out.start = { level: st.level, xp: st.xp, worn: { io: st.witches.io.worn, kore: st.witches.kore.worn }, flames: { io: R.stats(st, 'io').flames, kore: R.stats(st, 'kore').flames }, knows: { io: R.available(st, 'io'), kore: R.available(st, 'kore') }, next: R.nextLevel(st) };
  ok('the witches start before their first altar (level 0, 0 XP)', st.level === 0 && st.xp === 0, [st.level, st.xp], [0, 0]);
  ok("level 1's altar can be built at once (0 XP needed)", R.levelReady(st) && R.nextLevel(st).altar.pieces === 3, R.nextLevel(st), { ready: true, pieces: 3 });
  ok('Io starts with the Crescent Herb Knife, Kore with the Moon Sickle', st.witches.io.worn.blade === 'crescentKnife' && st.witches.kore.worn.blade === 'sickle', [st.witches.io.worn.blade, st.witches.kore.worn.blade], ['crescentKnife', 'sickle']);
  const known = [...R.available(st, 'io'), ...R.available(st, 'kore')];
  ok('12 things are known from the start (the catalog\'s list; Unquiet Tongue is both witches\')', new Set(known).size === 10 && known.length === 11, known, '10 different, Unquiet Tongue twice; the 2 Witching Hour forms (full prayer, Curtain Call) come with the Witching Hour');
  ok('each witch starts with 4 flames (Eleven Altars: the little altar they keep at home)', out.start.flames.io === 4 && out.start.flames.kore === 4, out.start.flames, { io: 4, kore: 4 });
}

// ---------------------------------------------------------------- what an altar can give
// every kind of piece allowed on Home Isle (not the finer ones), and what a whole altar of one kind gives
const kinds = Object.keys(R.D.pieces).filter(k => !R.D.pieces[k].fine);
out.altarGives = {};
for (const L of [1, 2, 3]) { const n = R.altarAllows(L).pieces, c = R.altarAllows(L).candles; out.altarGives['level ' + L] = { pieces: n, candleHolders: c, mostFlames: c * R.D.pieces.candle.gives.flames,
  allOfOneKind: Object.fromEntries(kinds.filter(k => k !== 'candle').map(k => [R.D.pieces[k].name, R.piecesGive(Array(n).fill({ kind: k }))])) }; }
ok('a level 3 altar of five crystals gives +5 magic (Eleven Altars: crystal +1)', R.piecesGive(Array(5).fill({ kind: 'crystal' })).magic === 5 && E.piecesGive(Array(5).fill({ kind: 'crystal' })).magic === 5, R.piecesGive(Array(5).fill({ kind: 'crystal' })), { magic: 5 });
ok('what each kind gives is the same as Eleven Altars', kinds.every(k => JSON.stringify(R.piecesGive([{ kind: k }])) === JSON.stringify(E.piecesGive([{ kind: k }]))), kinds, 'equal');

// ---------------------------------------------------------------- building needs carried pieces, and uses them up
{ const st = R.newGame();
  const c1 = R.checkAltar(st, [{ kind: 'blade', item: 'briarCrowns' }]);
  ok('a piece that is not carried cannot be placed', !c1.ok && /not carried/.test(c1.problems.join(' ')), c1.problems, 'Briar crowns is not carried.');
  st.held.briarCrowns = 1; st.held.crystalCluster = 1; st.held.moonstones = 1;
  const c2 = R.checkAltar(st, [{ kind: 'candle', item: 'candle' }, { kind: 'candle', item: 'candle' }]);
  ok('level 1\'s altar takes one candle, not two', !c2.ok && /candle holders/.test(c2.problems.join(' ')), c2.problems, '1 candle holder');
  const c3 = R.checkAltar(st, [{ kind: 'blade', item: 'briarCrowns' }, { kind: 'crystal', item: 'crystalCluster' }, { kind: 'crystal', item: 'moonstones' }, { kind: 'candle', item: 'candle' }]);
  ok('level 1\'s altar takes three pieces, not four', !c3.ok && /holds 3 pieces/.test(c3.problems.join(' ')), c3.problems, 'holds 3');
  const b = R.buildAltar(st, [{ kind: 'blade', item: 'briarCrowns' }, { kind: 'crystal', item: 'crystalCluster' }, { kind: 'crystal', item: 'moonstones' }]);
  ok('building level 1\'s altar raises the level to 1 and uses the pieces up', b.ok && st.level === 1 && !st.held.briarCrowns && !st.held.crystalCluster, { ok: b.ok, level: st.level, held: st.held }, { level: 1, held: {} });
  ok('what it gives: +1 strength, +2 magic, for both witches', b.gives.strength === 1 && b.gives.magic === 2 && R.stats(st, 'io').magic === R.D.witches.io.stats.magic + 2 && R.stats(st, 'kore').strength === R.D.witches.kore.stats.strength + 1, b.gives, { strength: 1, magic: 2 });
  out.buildL1 = { gives: b.gives, io: R.stats(st, 'io'), kore: R.stats(st, 'kore') };

  // ---------------------------------------------------------------- learning for good from altar pieces
  // the pieces now on the altar teach: Emberleaf (Io 40), Gale Knot (Kore 50), Long Reach (both 30)
  const trail = [];
  for (const deed of ['findPlace', 'lightAltar', 'lightAltar', 'findPlace']) { const r = R.award(st, deed); trail.push({ deed, xp: st.xp, learnedNow: r.learned, io: R.learning(st, 'io').map(a => `${a.name} ${a.have}/${a.need}`), kore: R.learning(st, 'kore').map(a => `${a.name} ${a.have}/${a.need}`) }); }
  out.learnFromAltar = trail;
  ok('Long Reach (30 XP) is learned by both after 35 XP on the altar', trail[1].learnedNow.io.includes('longReach') && trail[1].learnedNow.kore.includes('longReach'), trail[1].learnedNow, 'longReach for both at 35 XP');
  ok('Emberleaf (Io, 40 XP) is learned at 50 XP, not before', !trail[1].learnedNow.io.includes('emberleaf') && trail[2].learnedNow.io.includes('emberleaf'), [trail[1].learnedNow.io, trail[2].learnedNow.io], 'at the third deed (50 XP)');
  ok('Gale Knot (Kore, 50 XP) is learned at 50 XP', trail[2].learnedNow.kore.includes('galeKnot'), trail[2].learnedNow.kore, ['galeKnot']);
  ok('Kore cannot learn Emberleaf (Io only), Io cannot learn Gale Knot', !learnedOf(st, 'kore').includes('emberleaf') && !learnedOf(st, 'io').includes('galeKnot'), { io: learnedOf(st, 'io'), kore: learnedOf(st, 'kore') }, 'each her own');
  // the same numbers in Eleven Altars: Long Reach on its Rabbit's Tooth, learned when 30 XP has been earned while worn
  { const e = E.newGame(); E.addGear(e, 'rabbitTooth'); E.equip(e, 'io', 'rabbitTooth'); const r1 = E.award(e, 20), r2 = E.award(e, 15);
    ok('Eleven Altars learns Long Reach at the same 30 XP (worn there, on the altar here)', !r1.learned.io.includes('longReach') && r2.learned.io.includes('longReach'), [r1.learned.io, r2.learned.io], 'at 35, not at 20'); }

  // ---------------------------------------------------------------- learning for good from a worn piece
  R.addGear(st, 'briarSickle'); R.addGear(st, 'leatherBracers'); R.addGear(st, 'silverThimble');
  R.equip(st, 'kore', 'briarSickle'); R.equip(st, 'io', 'leatherBracers');
  const w1 = R.award(st, 60);
  ok('Bramble Cradle (Io, 50 XP) is learned from the Leather Bracers worn', w1.learned.io.includes('brambleCradle'), w1.learned.io, ['brambleCradle']);
  ok('Thorn Waltz (Kore, 70 XP) is still being learned at 60', !w1.learned.kore.includes('thornWaltz') && R.learning(st, 'kore').find(a => a.id === 'thornWaltz').have === 60, R.learning(st, 'kore'), 'Thorn Waltz 60/70');
  // take the sickle off before it is learned: she can no longer use Thorn Waltz, but keeps what she earned towards it
  R.equip(st, 'kore', 'sickle');
  ok('taking the Briar Sickle off before it is learned takes Thorn Waltz away', !R.available(st, 'kore').includes('thornWaltz') && st.witches.kore.progress.thornWaltz === 60, { avail: R.available(st, 'kore'), progress: st.witches.kore.progress }, 'gone; 60 kept');
  R.equip(st, 'kore', 'briarSickle'); const w2 = R.award(st, 15);
  ok('wearing it again, it is learned for good at 70', w2.learned.kore.includes('thornWaltz'), w2.learned.kore, ['thornWaltz']);
  R.equip(st, 'kore', 'sickle');
  ok('learned for good: she keeps Thorn Waltz with the sickle back in her hand', R.available(st, 'kore').includes('thornWaltz'), R.available(st, 'kore'), 'includes thornWaltz');
  // Eager Hands (from the thimble) doubles what is learned from then on: worn, and once learned and lit
  R.equip(st, 'kore', 'silverThimble'); R.award(st, 60);
  ok('Eager Hands is learned from the Silver Thimble at 60 XP', learnedOf(st, 'kore').includes('eagerHands'), learnedOf(st, 'kore'), 'includes eagerHands');

  // ---------------------------------------------------------------- flames and passives
  const f0 = R.candles(st, 'kore');
  const p1 = R.setPassive(st, 'kore', 'longReach', true), p2 = R.setPassive(st, 'kore', 'hushWard', true);
  out.passives = { flames: f0, longReach: p1, unquietTongue: p2 };
  ok('Long Reach (2 flames) lights with 4 flames', p1.ok && p1.candles.used === 2, p1, { used: 2, have: 4 });
  ok('Unquiet Tongue (5 flames) is refused with only 2 free', !p2.ok && /needs 5 flames; only 2 are free/.test(p2.problems[0]), p2.problems, 'needs 5 flames; only 2 are free');
  { const e = E.newGame(), r = E.setPassive(e, 'kore', 'hushWard', true);   // in Eleven Altars her veil teaches it; 4 flames
    ok("the refusal is Eleven Altars' own rule and words", !r.ok && /needs 5 flames; only 4 are free/.test(r.problems[0]), r.problems, 'needs 5 flames; only 4 are free'); }
}

// ---------------------------------------------------------------- candles give flames
{ const st = R.newGame(); st.held.dripCandles = 1;
  R.buildAltar(st, [{ kind: 'candle', item: 'dripCandles' }]);
  ok('a candle on level 1\'s altar gives each witch 2 more flames (4 to 6)', R.stats(st, 'io').flames === 6 && R.stats(st, 'kore').flames === 6, [R.stats(st, 'io').flames, R.stats(st, 'kore').flames], [6, 6]);
  R.award(st, 60); const b2 = R.buildAltar(st, [{ kind: 'candle', item: 'candle' }, { kind: 'candle', item: 'candle' }]);
  ok('the witches\' own candles are always to hand: two on level 2\'s altar give 10 flames', b2.ok && R.stats(st, 'io').flames === 10, [b2.ok, R.stats(st, 'io').flames], [true, 10]);
  const q = R.setPassive(st, 'io', 'greenHands', true), q2 = R.setPassive(st, 'io', 'hushWard', true), q3 = R.setPassive(st, 'io', 'hushWard', true);
  ok('with 10 flames Io lights Green Hands (3) and Unquiet Tongue (5): 8 of 10', q.ok && q2.ok && R.candles(st, 'io').used === 8, R.candles(st, 'io'), { used: 8, have: 10 });
}

// ---------------------------------------------------------------- weaving (Eleven Altars' recipes for Home Isle's two woven blades)
{ const st = R.newGame(); R.addGear(st, 'emberBangle'); R.addGear(st, 'moonsilverKnife'); R.equip(st, 'io', 'moonsilverKnife');
  const w = R.weave(st, 'cinder');
  ok('the Crescent Herb Knife and the Ember Bangle weave into the Cinder Crescent', w.ok && st.bag.cinderCrescent === 1 && !st.bag.crescentKnife && !st.bag.emberBangle, { ok: w.ok, bag: st.bag }, { cinderCrescent: 1 });
}

const failed = checks.filter(c => !c.pass).length;
out.summary = `${checks.length - failed} of ${checks.length} checks pass`;
fs.writeFileSync(path.join(HERE, 'results-rules.json'), JSON.stringify(out, null, 1) + '\n');
console.log(out.summary);
process.exit(failed ? 1 : 0);
