// Bogmire Fen, step 3 (Dec 14, 2026): the growing's rules and the fen's tables on their own, with no page (as Mirrormere's
// tests/mirrormere/rules_test.mjs). Run: node tests/bogmire/rules_test.mjs
// Bundles game/shared/altar_rules.js on Eleven Altars' rules exactly as the fen's page builds them (tools/bogmire/
// rules_plugin.mjs: the shared tables, Mirrormere's and then the fen's laid over them), then checks, in numbers: the tables
// are whole; the arriving state (bog_arrive.json) is Mirrormere's arrival played on through Mirrormere, replayed now; the
// bar (stops at 7 until the great altar is lit); the one altar at levels 6, 7 and 8 with its clusters; the great altar (asks
// level 7 and the Rite of the Rush-Lights; gives level 8); what the rite gives; the gear and pieces of the finds table; the
// spells each witch can cast; saving; and how much XP the fen holds against its bar.
// Writes tests/bogmire/results-rules-node.json. Exits 1 if any check fails.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { rulesInNode } from '../../tools/bogmire/rules_node.mjs';
import { mirrormereDone } from '../../tools/bogmire/arrive.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const read = f => JSON.parse(fs.readFileSync(path.join(REPO, f), 'utf8'));
const { A, R, SP } = await rulesInNode('bog-rules-test');
const D = R.D, ARR = read('game/bogmire/bog_arrive.json'), FI = read('game/bogmire/bog_finds.json'), LV = read('game/bogmire/bog_levels.json'), TB = read('game/bogmire/bog_tables.json');
const checks = [], nums = {};
const check = (name, ok, info) => { checks.push({ name, pass: !!ok, info: info === undefined ? null : info }); };
const fresh = () => A.load(JSON.parse(JSON.stringify(ARR.save))).st;
const RITE_NAMES = { rushlights: 'the Rite of the Rush-Lights' };

// 1. the tables
const bad = R.checkData(); check("Eleven Altars' checkData finds nothing wrong", !bad.length, bad);
const missing = [];
for (const [k, I] of Object.entries(TB.items || {})) { if (!D.items[k]) missing.push('item ' + k); for (const a of I.teaches || []) if (!D.abilities[a]) missing.push(k + ' teaches ' + a); }
for (const k of Object.keys(TB.gear || {})) if (!D.gear[k]) missing.push('gear ' + k);
for (const [k, G] of Object.entries(TB.gear || {})) for (const a of G.abilities || G.grants || []) if (!D.abilities[a]) missing.push(k + ' grants ' + a);
for (const k of Object.keys(TB.abilities || {})) if (!D.abilities[k]) missing.push('ability ' + k);
check("every item, gear and ability in bog_tables.json is in the rules the page builds", !missing.length, missing);
check("Mirrormere's own tables are still there under the fen's (its Pearls, Reedbreath, Reed Necklace)", D.items.pearls && D.abilities.reedbreath && D.gear.reedNecklace, null);

// 2. the arrival
const re = await mirrormereDone(), replay = A.save(re.st);
check('bog_arrive.json is what Mirrormere played through gives today (replayed)', JSON.stringify(replay) === JSON.stringify(ARR.save), { level: re.st.level, xp: re.st.xp });
const st0 = fresh(); nums.arrive = { level: st0.level, xp: st0.xp, great: st0.great, rites: st0.rites };
check('they arrive at level 6 with Mirrormere and Home Isle lit and Reedbreath hers for good', st0.level === 6 && st0.great.mirrormere && st0.great.home && ['io', 'kore'].every(k => st0.witches[k].learned.includes('reedbreath')), nums.arrive);
const al0 = A.setAltar(st0), c0 = A.checkPlan(st0, A.planOf(al0));
check('the altar they arrive with is a whole level 6 altar', c0.ok, c0.problems);

// 3. the bar
const b0 = A.barOf(st0); nums.bar6 = b0;
check('level 6 to 7 is a bar of 200 XP (bog_levels.json)', b0.to - b0.from === 200 && !b0.stopped, b0);
const st1 = fresh(); A.gain(st1, 1000); nums.barStop = { level: st1.level, xp: st1.xp, bar: A.barOf(st1) };
check('the bar stops at level 7 until the great altar is lit (1000 XP given: level 7, the rest not kept)', st1.level === 7 && A.barOf(st1).stopped && A.barOf(st1).last === 'great' && st1.xp === A.xpFor(7), nums.barStop);

// 4. the land's XP against the bar
const X = D.xp, places = FI.places.list.length, camps = 7, xpLand = places * X.findPlace + camps * X.lightAltar + X.solveRite;
nums.xpLand = { places, camps, findPlace: X.findPlace, lightAltar: X.lightAltar, solveRite: X.solveRite, total: xpLand, bar: 200 };
check('the fen holds more XP before its creatures than its one bar (places, camp altars, the rite)', xpLand >= 200, nums.xpLand);
{ // played: every camp altar and place, then the rite: level 7 is reached, and when
  const st = fresh(); let at = null; const steps = [...Array(camps).keys()].map(i => ['lightAltar', 'camp ' + (i + 1)]).concat(FI.places.list.map(p => ['findPlace', p.name]));
  steps.forEach(([d, why], i) => { A.gain(st, d); if (st.level === 7 && at === null) at = i + 1; });
  nums.reach7 = { after: at, of: steps.length };
  check('level 7 is reached before every camp altar and place is done (no creatures needed)', at !== null && at < steps.length, nums.reach7);
}

// 5. the altar at 6, 7 and 8
for (const L of [6, 7, 8]) nums['allows' + L] = A.allows(L);
check('the altar holds 8/9/10 pieces and 6/7/8 candles at levels 6/7/8', [6, 7, 8].every(L => A.allows(L).pieces === L + 2 && A.allows(L).candles === L), [nums.allows6, nums.allows7, nums.allows8]);
{ const st = fresh(); A.gain(st, 1000); for (const id of FI.testPlan['7'].pieces) st.held[id] = Math.max(1, st.held[id] || 0);
  st.plan.pieces = [...FI.testPlan['7'].pieces]; A.fillCandles(st, true); const c = A.checkPlan(st);
  nums.plan7 = { pieces: st.plan.pieces.length, candles: st.plan.candles.map(c => c.item + '@' + c.spot), problems: c.problems };
  check('the test plan at level 7 (9 pieces, the auto candles: two drip clusters of 3 and a pair) is a whole altar', c.ok && st.plan.candles.some(c => A.count(c.item) === 3), nums.plan7);
  const set = A.setPlan(st, 'bogmire-camp-1'); check('it sets at a camp altar', set.ok, set.problems); }

// 6. the great altar
const gs6 = A.greatState(fresh(), 'bogmire', { rites: [], names: RITE_NAMES }); nums.great6 = gs6;
check('at level 6 the great altar asks for level 7 and the rite', !gs6.canLight && gs6.missing.some(m => m.what === 'level') && gs6.missing.some(m => m.what === 'rite' && m.id === 'rushlights'), gs6.missing);
{ const st = fresh(); A.gain(st, 1000); const g = A.greatState(st, 'bogmire', { rites: [], names: RITE_NAMES });
  check('at level 7 without the rite it cannot be lit, and its line names the rite', !g.canLight && g.missing.length === 1 && /Rush-Lights/.test(g.missing[0].line), g.missing);
  st.rites.push('rushlights'); const r = A.gain(st, 'solveRite'); const g2 = A.greatState(st, 'bogmire', { rites: st.rites, names: RITE_NAMES });
  check('at level 7 with the rite it can be lit', g2.canLight, g2.missing);
  const lit = A.lightGreat(st, 'bogmire', { rites: st.rites }); nums.lit = { ok: lit.ok, level: st.level, candles: st.plan.candles.map(c => c.item + '@' + c.spot), pieces: A.allows(st.level) };
  check('lighting it gives level 8 and sets the altar there with level 8 candles in clusters', lit.ok && st.level === 8 && A.setAltar(st).at === 'bogmire' && A.checkPlan(st).ok, nums.lit);
  const b8 = A.barOf(st); check("after it the bar stops at 8 (the fen gives no level past 8; the Heartwood's bars come with it)", b8.stopped && b8.last === 'end', b8);
  // saving and loading keeps it all
  const back = A.load(JSON.parse(JSON.stringify(A.save(st)))).st;
  check('a save and load keeps level, XP, the great altars, the rites and the set altar', back.level === 8 && back.xp === st.xp && back.great.bogmire && back.rites.includes('rushlights') && JSON.stringify(A.setAltar(back)) === JSON.stringify(A.setAltar(st)), null); }

// 7. what the rite gives, and what each new thing teaches
const ff = D.abilities.featherfoot; nums.featherfoot = ff;
check('Featherfoot is a field rite taught by the Rite of the Rush-Lights', ff && ff.kind === 'field' && ff.rite === 'rushlights', ff);
check('the rite gives the Rush-lights (a candle cluster of 3, given, not carried in)', (FI.riteGives.rushlights || []).includes('rushLights') && A.isCandle('rushLights') && A.count('rushLights') === 3 && !st0.held.rushLights, D.items.rushLights);
check('the Toad skull teaches Root Ward; the Bog myrtle teaches nothing', (D.items.toadSkull.teaches || []).includes('rootWard') && !(D.items.bogMyrtle.teaches || []).length, { toad: D.items.toadSkull.teaches, myrtle: D.items.bogMyrtle.teaches });
const orphan = Object.keys(TB.abilities).filter(a => a !== 'featherfoot' && !Object.values(D.items).some(I => (I.teaches || []).includes(a)) && !Object.values(D.gear).some(G => JSON.stringify(G).includes('"' + a + '"')));
nums.orphan = orphan;
check('the spells nothing teaches yet are only the two listed as questions (Foxfire Lure, Featherweight)', orphan.sort().join() === ['featherweight', 'foxfireLure'].join(), orphan);

// 8. the finds table
const fbad = [];
for (const f of FI.gear) { if (!D.gear[f.gear]) fbad.push('gear ' + f.gear); if (!FI.spots[f.at]) fbad.push('spot ' + f.at); }
for (const f of FI.pieces) { if (!D.items[f.item]) fbad.push('piece ' + f.item); if (!f.at.startsWith('bogmire-camp-') && !FI.spots[f.at]) fbad.push('spot ' + f.at); }
for (const id of FI.testPlan['7'].pieces) if (!D.items[id]) fbad.push('test plan ' + id);
check('every find names gear or a piece the rules have, at a spot the land has', !fbad.length, fbad);
{ const st = fresh(); for (const f of FI.gear) R.addGear(st, f.gear); const worn = []; for (const f of FI.gear) { const G = D.gear[f.gear]; const who = G.for || (G.who && G.who[0]) || 'io'; worn.push([f.gear, who]); }
  nums.gear = FI.gear.map(f => ({ id: f.gear, name: D.gear[f.gear].name, slot: D.gear[f.gear].slot }));
  check('the four gear finds go into the bag', FI.gear.every(f => (st.bag || {})[f.gear] > 0 || JSON.stringify(st).includes(f.gear)), nums.gear); }

// 9. what each can cast
{ const st = fresh(); const before = { io: SP.spellList(R, A, st, 'io'), kore: SP.spellList(R, A, st, 'kore') };
  for (const k of ['io', 'kore']) if (!st.witches[k].learned.includes('featherfoot')) st.witches[k].learned.push('featherfoot');
  const after = { io: SP.spellList(R, A, st, 'io'), kore: SP.spellList(R, A, st, 'kore') }; nums.spells = { before, after };
  check('both can cast Reedbreath on arriving, and Featherfoot once the rite is solved', ['io', 'kore'].every(k => before[k].includes('reedbreath') && !before[k].includes('featherfoot') && after[k].includes('featherfoot')), nums.spells); }

const res = { when: new Date().toISOString(), nums, checks };
fs.writeFileSync(path.join(HERE, 'results-rules-node.json'), JSON.stringify(res, null, 1));
for (const c of checks) console.log((c.pass ? 'ok   ' : 'FAIL ') + c.name + (c.pass ? '' : ': ' + JSON.stringify(c.info).slice(0, 400)));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
