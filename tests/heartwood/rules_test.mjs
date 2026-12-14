// The Heartwood, step 3 (Dec 14, 2026): the growing's rules and the Heartwood's tables on their own, with no page (made
// from Bogmire's tests/bogmire/rules_test.mjs). Run: node tests/heartwood/rules_test.mjs
// Bundles game/shared/altar_rules.js on Eleven Altars' rules exactly as the Heartwood's page builds them (tools/heartwood/
// rules_plugin.mjs: the shared tables, Mirrormere's, Bogmire's and then the Heartwood's laid over them), then checks, in
// numbers: the tables are whole; the arriving state (hw_arrive.json) is Bogmire's arrival played on through Bogmire,
// replayed now; the bar (stops at 9 until the great altar is lit); the one altar at levels 8, 9 and 10; the great altar
// (asks level 9 and the Rite of the Rings; gives level 10; the Knell not asked until step 4); what the rite gives; the gear,
// pieces and weavings of the finds table; the spells each witch can cast; saving; and the XP the wood holds against its bar.
// Writes tests/heartwood/results-rules-node.json. Exits 1 if any check fails.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { rulesInNode } from '../../tools/heartwood/rules_node.mjs';
import { bogmireDone } from '../../tools/heartwood/arrive.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const read = f => JSON.parse(fs.readFileSync(path.join(REPO, f), 'utf8'));
const { A, R, SP } = await rulesInNode('hw-rules-test');
const D = R.D, ARR = read('game/heartwood/hw_arrive.json'), FI = read('game/heartwood/hw_finds.json'), TB = read('game/heartwood/hw_tables.json');
const checks = [], nums = {};
const check = (name, ok, info) => { checks.push({ name, pass: !!ok, info: info === undefined ? null : info }); };
const fresh = () => A.load(JSON.parse(JSON.stringify(ARR.save))).st;
const RITE_NAMES = { rings: 'the Rite of the Rings' };
const own = o => Object.entries(o || {}).filter(([k]) => !k.startsWith('_'));

// 1. the tables
const bad = R.checkData(); check("Eleven Altars' checkData finds nothing wrong", !bad.length, bad);
const missing = [];
for (const [k, I] of own(TB.items)) { if (!D.items[k]) missing.push('item ' + k); for (const a of I.teaches || []) if (!D.abilities[a]) missing.push(k + ' teaches ' + a); }
for (const [k, G] of own(TB.gear)) { if (!D.gear[k]) missing.push('gear ' + k); for (const a of G.abilities || G.grants || []) if (!D.abilities[a]) missing.push(k + ' grants ' + a); }
for (const [k] of own(TB.abilities)) if (!D.abilities[k]) missing.push('ability ' + k);
for (const [k, r] of own(TB.recipes)) { if (!D.recipes[k]) missing.push('recipe ' + k); for (const g of [r.a, r.b, r.makes]) if (!D.gear[g]) missing.push(k + ' needs gear ' + g); }
check('every item, gear, ability and weaving in hw_tables.json is in the rules the page builds', !missing.length, missing);
check("Mirrormere's and Bogmire's own tables are still there under the wood's (Pearls, Reedbreath, Toad skull, Featherfoot)", D.items.pearls && D.abilities.reedbreath && D.items.toadSkull && D.abilities.featherfoot, null);
check('the Root Bangle is not in the Heartwood (the catalog does not have it: removed)', !TB.gear.rootBangle, Object.keys(TB.gear));

// 2. the arrival
const re = await bogmireDone(), replay = A.save(re.st);
check('hw_arrive.json is what Bogmire played through gives today (replayed)', JSON.stringify(replay) === JSON.stringify(ARR.save), { level: re.st.level, xp: re.st.xp });
const st0 = fresh(); nums.arrive = { level: st0.level, xp: st0.xp, great: st0.great, rites: st0.rites };
check('they arrive at level 8 with 820 XP, Home Isle, Mirrormere and Bogmire lit, Featherfoot theirs for good', st0.level === 8 && st0.xp === 820 && st0.great.home && st0.great.mirrormere && st0.great.bogmire && ['io', 'kore'].every(k => st0.witches[k].learned.includes('featherfoot')), nums.arrive);
check('they arrive without Vinecall (Home Isle\'s Alderroot Rite is off the shortest way)', ['io', 'kore'].every(k => !st0.witches[k].learned.includes('vinecall')), null);
const al0 = A.setAltar(st0), c0 = A.checkPlan(st0, A.planOf(al0));
check('the altar they arrive with is a whole level 8 altar', c0.ok && al0.level === 8, c0.problems);

// 3. the bar
nums.xpFor = { 8: A.xpFor(8), 9: A.xpFor(9), 10: A.xpFor(10) };
check('xpFor: level 8 at 820, level 9 at 1040, level 10 only by the great altar', A.xpFor(8) === 820 && A.xpFor(9) === 1040 && A.xpFor(10) === Infinity, nums.xpFor);
const b0 = A.barOf(st0); nums.bar8 = b0;
check('level 8 to 9 is a bar of 220 XP (hw_levels.json)', b0.to - b0.from === 220 && !b0.stopped, b0);
const st1 = fresh(); A.gain(st1, 1000); nums.barStop = { level: st1.level, xp: st1.xp, bar: A.barOf(st1) };
check('the bar stops at level 9 until the great altar is lit (1000 XP given: level 9, the rest not kept)', st1.level === 9 && A.barOf(st1).stopped && A.barOf(st1).last === 'great' && st1.xp === A.xpFor(9), nums.barStop);

// 4. the land's XP against the bar
const X = D.xp, places = FI.places.list.length, camps = 7, xpLand = places * X.findPlace + camps * X.lightAltar + X.solveRite;
nums.xpLand = { places, camps, findPlace: X.findPlace, lightAltar: X.lightAltar, solveRite: X.solveRite, total: xpLand, bar: 220, share: +(220 / xpLand).toFixed(2) };
check('the wood holds more XP before its creatures than its one bar (places, camp altars, the rite)', xpLand >= 220, nums.xpLand);
{ const st = fresh(); let at = null; const steps = [...Array(camps).keys()].map(i => ['lightAltar', 'camp ' + (i + 1)]).concat(FI.places.list.map(p => ['findPlace', p.name]));
  steps.forEach(([d], i) => { A.gain(st, d); if (st.level === 9 && at === null) at = i + 1; });
  nums.reach9 = { after: at, of: steps.length };
  check('level 9 is reached before every camp altar and place is done (no creatures needed)', at !== null && at < steps.length, nums.reach9); }

// 5. the altar at 8, 9 and 10
for (const L of [8, 9, 10]) nums['allows' + L] = A.allows(L);
check('the altar holds 10/11/12 pieces and 8/9/10 candles at levels 8/9/10', [8, 9, 10].every(L => A.allows(L).pieces === L + 2 && A.allows(L).candles === L), [nums.allows8, nums.allows9, nums.allows10]);
for (const L of ['8', '9']) { const st = fresh(); if (L === '9') A.gain(st, 1000);
  for (const id of FI.testPlan[L].pieces) st.held[id] = Math.max(1, st.held[id] || 0);
  st.plan.pieces = [...FI.testPlan[L].pieces]; A.fillCandles(st, true); const c = A.checkPlan(st);
  nums['plan' + L] = { pieces: st.plan.pieces.length, candles: st.plan.candles.map(c => c.item + '@' + c.spot), problems: c.problems };
  check(`the test plan at level ${L} (${FI.testPlan[L].pieces.length} pieces, the auto candles) is a whole altar`, c.ok, nums['plan' + L]);
  const set = A.setPlan(st, FI.testPlan[L].at); check(`it sets at ${FI.testPlan[L].at}`, set.ok, set.problems); }
check('the Beeswax taper is a single candle the game stands at levels 9 and 10', A.isCandle('beeswaxTaper') && A.count('beeswaxTaper') === 1, { count: A.isCandle('beeswaxTaper') && A.count('beeswaxTaper') });

// 6. the great altar
const gs8 = A.greatState(fresh(), 'heartwood', { rites: [], names: RITE_NAMES }); nums.great8 = gs8;
check('at level 8 the great altar asks for level 9 and the rite', !gs8.canLight && gs8.missing.some(m => m.what === 'level') && gs8.missing.some(m => m.what === 'rite' && m.id === 'rings'), gs8.missing);
{ const st = fresh(); A.gain(st, 1000); const g = A.greatState(st, 'heartwood', { rites: [], names: RITE_NAMES });
  check('at level 9 without the rite it cannot be lit, and its line names the rite', !g.canLight && g.missing.length === 1 && /Rings/.test(g.missing[0].line), g.missing);
  st.rites.push('rings'); const xr = st.xp; A.gain(st, 'solveRite');
  check('the rite\'s XP is not kept while the bar is stopped', st.xp === xr, { before: xr, after: st.xp });
  const g2 = A.greatState(st, 'heartwood', { rites: st.rites, names: RITE_NAMES });
  check('at level 9 with the rite it can be lit (the Knell not asked until step 4)', g2.canLight, g2.missing);
  const lit = A.lightGreat(st, 'heartwood', { rites: st.rites }); nums.lit = { ok: lit.ok, level: st.level, candles: st.plan.candles.map(c => c.item + '@' + c.spot), pieces: A.allows(st.level) };
  check('lighting it gives level 10 and sets the altar there with level 10 candles (three clusters of 3 and the taper)', lit.ok && st.level === 10 && A.setAltar(st).at === 'heartwood' && A.checkPlan(st).ok && st.plan.candles.some(c => c.item === 'beeswaxTaper'), nums.lit);
  const b10 = A.barOf(st); nums.bar10 = b10;
  check("after it the bar stops at 10 (the Heartwood gives no level past 10; Northwood's bars come with it)", b10.stopped, b10);
  const back = A.load(JSON.parse(JSON.stringify(A.save(st)))).st;
  check('a save and load keeps level, XP, the great altars, the rites and the set altar', back.level === 10 && back.xp === st.xp && back.great.heartwood && back.rites.includes('rings') && JSON.stringify(A.setAltar(back)) === JSON.stringify(A.setAltar(st)), null); }

// 7. what the rite gives, and what each new thing teaches
const rw = D.abilities.rootway; nums.rootway = rw;
check('Rootway is a field rite taught by the Rite of the Rings', rw && rw.kind === 'field' && rw.rite === 'rings', rw);
check('the rite gives Rootway only (no candle or piece)', Array.isArray(FI.riteGives.rings) && FI.riteGives.rings.length === 0, FI.riteGives);
check('the Acorns and oak leaves teach Rootbound Return', (D.items.acornsOakLeaves.teaches || []).includes('rootboundReturn'), D.items.acornsOakLeaves.teaches);
check('the Acorn Knife grants Rootsnare and Oakheart; the Oakleaf Ring Shepherd; the Bell Bangle Bellringer', ['rootsnare', 'oakheart'].every(a => JSON.stringify(D.gear.acornKnife).includes(a)) && JSON.stringify(D.gear.oakleafRing).includes('shepherd') && JSON.stringify(D.gear.bellBangle).includes('bellringer'), { knife: D.gear.acornKnife.abilities, ring: D.gear.oakleafRing.abilities, bangle: D.gear.bellBangle.abilities });
const orphan = own(TB.abilities).map(([a]) => a).filter(a => a !== 'rootway' && !Object.values(D.items).some(I => (I.teaches || []).includes(a)) && !Object.values(D.gear).some(G => JSON.stringify(G).includes('"' + a + '"')));
nums.orphan = orphan;
check('the one spell nothing teaches yet is the one listed as a question (Bramblewhip)', orphan.join() === 'bramblewhip', orphan);

// 8. the finds table and the weavings
const fbad = [];
for (const f of FI.gear) { if (!D.gear[f.gear]) fbad.push('gear ' + f.gear); if (!FI.spots[f.at]) fbad.push('spot ' + f.at); }
for (const f of FI.pieces) { if (!D.items[f.item]) fbad.push('piece ' + f.item); if (!f.at.startsWith('heartwood-camp-') && !FI.spots[f.at]) fbad.push('spot ' + f.at); }
for (const L of ['8', '9']) for (const id of FI.testPlan[L].pieces) if (!D.items[id]) fbad.push('test plan ' + id);
check('every find names gear or a piece the rules have, at a spot the land has', !fbad.length, fbad);
{ const st = fresh(); for (const f of FI.gear) R.addGear(st, f.gear);
  nums.gear = FI.gear.map(f => ({ id: f.gear, name: D.gear[f.gear].name, slot: D.gear[f.gear].slot }));
  check('the three gear finds go into the bag', FI.gear.every(f => (st.bag || {})[f.gear] > 0 || JSON.stringify(st).includes(f.gear)), nums.gear); }
check('weaving: Leather Bracers and the Bell Bangle make the Chiming Bracers', D.recipes.chime && D.recipes.chime.a === 'leatherBracers' && D.recipes.chime.b === 'bellBangle' && D.recipes.chime.makes === 'chimingBracers', D.recipes.chime);
check('weaving: the Crescent Herb Knife and the Thornwood Staff make the Sapwood Staff', D.recipes.sapwood && D.recipes.sapwood.a === 'crescentKnife' && D.recipes.sapwood.b === 'thornwoodStaff' && D.recipes.sapwood.makes === 'sapwoodStaff', D.recipes.sapwood);

// 9. what each can cast
{ const st = fresh(); const before = { io: SP.spellList(R, A, st, 'io'), kore: SP.spellList(R, A, st, 'kore') };
  for (const k of ['io', 'kore']) if (!st.witches[k].learned.includes('rootway')) st.witches[k].learned.push('rootway');
  const after = { io: SP.spellList(R, A, st, 'io'), kore: SP.spellList(R, A, st, 'kore') }; nums.spells = { before, after };
  check('both can cast Featherfoot on arriving, and Rootway once the rite is solved', ['io', 'kore'].every(k => before[k].includes('featherfoot') && !before[k].includes('rootway') && after[k].includes('rootway')), nums.spells); }

const res = { when: new Date().toISOString(), nums, checks };
fs.writeFileSync(path.join(HERE, 'results-rules-node.json'), JSON.stringify(res, null, 1));
for (const c of checks) console.log((c.pass ? 'ok   ' : 'FAIL ') + c.name + (c.pass ? '' : ': ' + JSON.stringify(c.info).slice(0, 400)));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
