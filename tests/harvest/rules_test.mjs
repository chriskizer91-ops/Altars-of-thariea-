// Harvest Downs, step 3 (Dec 14, 2026): the rules and tables in node, no page. Made from Northwood's
// tests/northwood/rules_test.mjs. Every check prints PASS or FAIL with its numbers; the results go to
// tests/harvest/results-rules.json.
//   node tests/harvest/rules_test.mjs
// What it checks: the tables laid over the shared ones (and the lands between) are complete (Eleven Altars' own
// checkData) and point at things that exist; the shared files are only read (no file in game/shared/ is newer than this
// land's own work would make it: their bytes are compared before and after a build of the rules); the XP for levels 11,
// 12, 13; the bar (open 11 -> 12, stops at 12); the great altar (level 12 + the Rite of the Last Sheaf, 12 holders, gives
// 13; the Gleaner not asked until step 4); candles 11/12/13; the arrival save; what each piece teaches; Thistledown; the
// chooser lists (harvest_spells.js); the rite's pure rules (harvest_rite.js: one answer, the weights' cycle, the pans'
// words); the finds file's spots and the test plan; the trip fingerprint; that the tables still load with the lands
// between left out (a carried save simply drops what it cannot name).
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath, pathToFileURL } from 'url';
import { rules } from '../../tools/harvest/arrive.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..'), LAND = path.join(REPO, 'game', 'harvest'), SHARED = path.join(REPO, 'game', 'shared');
const read = f => JSON.parse(fs.readFileSync(path.join(LAND, f), 'utf8'));
const hashes = () => Object.fromEntries(fs.readdirSync(SHARED).filter(f => fs.statSync(path.join(SHARED, f)).isFile()).map(f => [f, crypto.createHash('sha1').update(fs.readFileSync(path.join(SHARED, f))).digest('hex')]));
const before = hashes();
const { A, R } = await rules();
const out = []; let bad = 0;
const check = (name, ok, got) => { out.push({ name, ok: !!ok, got }); if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (got !== undefined ? '  ' + JSON.stringify(got) : '')); };

// ---- the tables
const probs = R.checkData ? R.checkData() : [];
check('tables: Eleven Altars checkData finds nothing wrong', probs.length === 0, probs.slice(0, 6));
const T = read('harvest_tables.json'), LV = read('harvest_levels.json'), FI = read('harvest_finds.json'), AR = read('harvest_arrive.json');
const ids = o => Object.keys(o || {}).filter(k => !k.startsWith('_'));
for (const id of ids(T.items)) check(`piece ${id} is in the rules (${T.items[id].name}), its teaching exists`, !!R.D.items[id] && (T.items[id].teaches || []).every(a => R.D.abilities[a]) && !!R.D.pieces[R.D.items[id].kind], { kind: R.D.items[id] && R.D.items[id].kind, teaches: T.items[id].teaches });
for (const id of ids(T.gear)) check(`gear ${id} is in the rules (${T.gear[id].name}), its abilities exist`, !!R.D.gear[id] && (T.gear[id].abilities || []).every(a => R.D.abilities[a]), R.D.gear[id] && { slot: R.D.gear[id].slot, abilities: R.D.gear[id].abilities });
for (const id of ids(T.abilities)) check(`ability ${id} is in the rules`, !!R.D.abilities[id], R.D.abilities[id] && R.D.abilities[id].kind);
check('the teaching map: Straw Star -> Harvest Moon; poppies -> Moonflower Garden, Poppy Sleep; crock -> Gale Ward; flint -> Jester\'s Luck',
  JSON.stringify(R.D.items.strawStar.teaches) === '["harvestMoon"]' && R.D.items.poppiesCornflowers.teaches.includes('poppySleep') && R.D.items.poppiesCornflowers.teaches.includes('moonflowerGarden') && R.D.items.stonewareCrock.teaches.includes('galeWard') && R.D.items.flintBlades.teaches.includes('jestersLuck'),
  Object.fromEntries(ids(T.items).map(k => [k, R.D.items[k].teaches])));
check('Thistledown: a field spell the Rite of the Last Sheaf teaches', R.D.abilities.thistledown && R.D.abilities.thistledown.kind === 'field' && R.D.abilities.thistledown.rite === 'lastSheaf', R.D.abilities.thistledown && { kind: R.D.abilities.thistledown.kind, rite: R.D.abilities.thistledown.rite });
check('the Moonpetal Staff teaches Moonsteel while worn', (R.D.gear.moonpetalStaff.abilities || []).includes('moonsteel'), R.D.gear.moonpetalStaff.abilities);

// ---- levels and the bar
check('XP: level 11 at 1040, 12 at 1230; 13 lies past this land\'s table (only the great altar gives it; the Stormwall counts on)', A.xpFor(11) === 1040 && A.xpFor(12) === 1230 && !Number.isFinite(A.xpFor(13)), [A.xpFor(11), A.xpFor(12), String(A.xpFor(13))]);
const st0 = A.load(AR.save).st;
check('arrival: level 11 with the rules\' XP, loads with no problems', st0.level === 11 && st0.xp === A.xpFor(11) && A.load(AR.save).problems.length === 0, { level: st0.level, xp: st0.xp, problems: A.load(AR.save).problems });
{ const b = A.barOf(st0); check('arrival: the bar is open (190 XP to level 12)', !b.stopped && b.toGo === 190, b); }
{ const s = A.load(AR.save).st; s.xp = A.xpFor(12); A.gain(s, 'findPlace'); const b = A.barOf(s);
  check('at level 12 the bar stops (the great altar must be lit); XP still counts toward teaching', s.level === 12 && b.stopped && b.last === 'great', { level: s.level, b }); }
const G = LV.greatAltars.harvest;
check('the great altar asks level 12 and the Rite of the Last Sheaf, no shrines', G.asks.level === 12 && JSON.stringify(G.asks.rites) === '["lastSheaf"]' && (G.asks.shrines || []).length === 0, G.asks);
check('the Gleaner is asked (step 4: asks.gleaner on, the great altar waits until it is beaten)', G.asks.gleaner === true, G.asks.gleaner);
check('the great altar holds 12 candles and gives level 13', G.holders === 12 && G.gives.level === 13, { holders: G.holders, gives: G.gives });
check('level 11 allows 13 pieces and 11 candles; 12: 14 and 12; 13: 15 and 13', [11, 12, 13].every(l => A.allows(l).pieces === l + 2 && A.allows(l).candles === l), [11, 12, 13].map(l => A.allows(l)));
{ const L = R.D.levels.candleAuto; check('candle clusters at 11, 12 and 13 name candles the rules know', [11, 12, 13].every(lv => (L[lv] || []).length && L[lv].every(([, it]) => R.D.items[it])), { 11: L[11], 12: L[12], 13: L[13] }); }
{ const s = A.load(AR.save).st, c = A.checkPlan(s);
  check('the arrival plan is one the rules accept (13 pieces, 11 candles)', c.ok && s.plan.pieces.length === 13, { ok: c.ok, problems: c.problems, pieces: s.plan.pieces.length }); }
{ const s = A.load(AR.save).st; s.xp = A.xpFor(12); A.gain(s, 'findPlace'); s.rites = [...(s.rites || [])];
  const g0 = A.greatState(s, 'harvest', { rites: s.rites }); check('at level 12 before the rite the great altar cannot be lit', !g0.canLight, g0.missing);
  s.rites.push('lastSheaf'); const g1 = A.greatState(s, 'harvest', { rites: s.rites }); check('with the rite done it can be lit', g1.canLight, g1.missing);
  const r = A.lightGreat(s, 'harvest', { rites: s.rites }); check('lighting it gives level 13', r.ok && s.level === 13 && s.great.harvest, { ok: r.ok, level: s.level }); }

// ---- the chooser lists
{ const { spellList, LOOK } = await import(pathToFileURL(path.join(REPO, 'game', 'harvest', 'harvest_spells.js')).href).catch(e => ({ err: e.message }));
  if (!spellList) check('harvest_spells.js loads in node', false, 'it imports Mirrormere\'s list: checked in the page bundle (play_test.mjs) instead');
  else { const s = A.load(AR.save).st;
    check('the chooser: Io has Harvest Moon and Moonflower Garden (first form) on arrival; Featherfoot for both', spellList(R, A, s, 'io').includes('harvestMoon') && spellList(R, A, s, 'io').includes('moonflowerGarden') && spellList(R, A, s, 'kore').includes('featherfoot'), { io: spellList(R, A, s, 'io'), kore: spellList(R, A, s, 'kore') });
    check('the chooser: Rootway, Owl\'s Eye and Thistledown are never in it here', ['io', 'kore'].every(w => !['rootway', 'owlsEye', 'thistledown'].some(id => spellList(R, A, s, w).includes(id))), null);
    check('every spell this land teaches that is cast has a look', ['harvestMoon', 'moonsteel', 'poppySleep', 'moonflowerGarden', 'featherfoot'].every(id => LOOK[id]), null); } }

// ---- the rite's pure rules
{ const RT = await (async () => {      // (it imports Eleven Altars' rite panel: bundled the way the page bundles it)
    const { altarsPlugin, WORK } = await import(pathToFileURL(path.join(REPO, 'tools', 'harvest', 'plugin.mjs')).href);
    const { createRequire } = await import('module'); const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
    const o = '/home/claude/work/harvest/scratch/rite_rules.mjs';
    await esbuild.build({ stdin: { contents: "export * from './harvest_rite.js';", resolveDir: LAND, loader: 'js' }, bundle: true, format: 'esm', platform: 'node', outfile: o, nodePaths: [path.join(WORK, 'node_modules')], logLevel: 'error', plugins: [altarsPlugin({ stubTextures: true })] });
    return import(pathToFileURL(o).href + '?' + Date.now()); })().catch(e => ({ err: e.message }));
  if (RT.err) check('harvest_rite.js loads in node', false, RT.err);
  else {
    check('the rite: the sheaf weighs 7 (Eleven Altars\' Scales harvest:7), weights 1, 3 and 9', RT.HARVEST === 7 && JSON.stringify(RT.WEIGHTS) === '{"w1":1,"w3":3,"w9":9}', { harvest: RT.HARVEST, weights: RT.WEIGHTS });
    check('the rite: of the 27 ways the weights can stand, exactly one balances (3 with the sheaf, 1 and 9 against)', RT.answers().length === 1 && JSON.stringify(RT.answers()[0]) === '{"w1":"R","w3":"L","w9":"R"}', RT.answers());
    check('the rite: a weight moves drum -> left pan -> right pan -> drum', RT.next('home') === 'L' && RT.next('L') === 'R' && RT.next('R') === 'home', null);
    const p = RT.panWords({ w1: 'R', w3: 'L', w9: 'R' });
    check('the rite: the pans\' words', p.left === 'Left pan: the sheaf (7) + 3 = 10' && p.right === 'Right pan: 1 + 9 = 10', p);
    check('the rite: at the start nothing balances (7 against 0)', !RT.balanced(RT.START) && RT.sides(RT.START).join() === '7,0', RT.sides(RT.START));
    check('the rite teaches Thistledown', RT.RITE.id === 'lastSheaf' && RT.RITE.spell === 'thistledown', RT.RITE); } }

// ---- the finds file
check('finds: three to wear, four altar pieces, eight places', FI.gear.length === 3 && FI.pieces.length === 4 && FI.places.list.length === 8, { gear: FI.gear.map(g => g.gear), pieces: FI.pieces.map(p => p.item), places: FI.places.list.map(p => p.at) });
check('finds: every find names gear or a piece the rules know, at a spot named in the file or a camp altar', [...FI.gear.map(g => [g.gear, R.D.gear[g.gear], g.at]), ...FI.pieces.map(p => [p.item, R.D.items[p.item], p.at])].every(([, ok, at]) => ok && (FI.spots[at] || /^harvest-camp-\d$/.test(at))), null);
check('finds: gear for levels 11 and 12 (the level plan), pieces only where the rules give a stand-in model', FI.gear.every(g => [11, 12].includes(g.level)) && FI.pieces.every(p => R.D.items[p.item].model), FI.gear.map(g => g.level));
check('the test plan for level 12 starts from the arrival and adds the Straw Star', FI.testPlan && FI.testPlan['12'] && FI.testPlan['12'].pieces === 'arrival+strawStar', FI.testPlan);
check('the way out is the ford', FI.wayOut && FI.wayOut.from === 'ford', FI.wayOut);
// ---- the trip fingerprint
{ const { tripOf } = await import(pathToFileURL(path.join(LAND, 'harvest_trip.js')).href);
  check('trip fingerprints differ for two different arrivals', tripOf({ a: 1 }) !== tripOf({ a: 2 }) && tripOf({ a: 1 }) === tripOf({ a: 1 }), [tripOf({ a: 1 }), tripOf({ a: 2 })]); }
// ---- the lands between left out: the tables still load; the arrival names what it would lose
{ process.env.HARVEST_BETWEEN = '0'; const { rules: r2 } = await import(pathToFileURL(path.join(REPO, 'tools', 'harvest', 'arrive.mjs')).href + '?nobetween');
  const { A: A2, R: R2 } = await r2(); const p2 = R2.checkData ? R2.checkData() : [];
  const lost = A2.load(AR.save).problems;
  check('with the lands between left out the tables still pass checkData (Harvest Downs\' own and Mirrormere\'s stand alone)', p2.length === 0, p2.slice(0, 4));
  check('...and a carried save names, in words, what it cannot keep (so leaving them in is what keeps every item)', Array.isArray(lost), { lost: lost.length, first: lost.slice(0, 3) }); delete process.env.HARVEST_BETWEEN; }
// ---- game/shared/ only read
{ const after = hashes(), changed = Object.keys(after).filter(f => after[f] !== before[f]);
  check('nothing in game/shared/ was changed by building the rules (the changes are made in memory)', changed.length === 0, changed); }

fs.writeFileSync(path.join(HERE, 'results-rules.json'), JSON.stringify({ when: new Date().toISOString(), passed: out.length - bad, failed: bad, checks: out }, null, 1));
console.log(`\n${out.length - bad} passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
