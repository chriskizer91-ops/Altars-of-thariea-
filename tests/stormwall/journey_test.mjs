// The journey from Harvest Downs to the Stormwall and on to Frostcrown Peaks (Dec 14, 2026), checked in node with no page
// (as Mirrormere's tests/mirrormere/journey_test.mjs). game/shared/journey.js (read only) is run here with a stand-in for
// the browser's storage and address, with the Stormwall's rules as its page builds them (tools/stormwall/rules_plugin.mjs).
// What Harvest Downs hands on (here: the baked arrival's save, storm_arrive.json, the shape Harvest's carriedOut makes)
// must arrive in the Stormwall as that state, by storage (a land's own page) and by the address (the whole game); the cap
// on the gate boss's setting must travel; and what the Stormwall hands on to Frostcrown must be what it has.
//     node tests/stormwall/journey_test.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { stormRulesPlugin } from '../../tools/stormwall/rules_plugin.mjs';
import { REPO } from '../../tools/home-isle/growth_plugin.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/stormwall/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const store = new Map();
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.sessionStorage = { getItem: () => null, setItem: () => { } };
globalThis.location = { hash: '', search: '' };
globalThis.window = globalThis;
const entry = path.join(TMP, 'journey-entry.js'), out = path.join(TMP, 'journey-rules.mjs');
fs.writeFileSync(entry, [`export * as A from '${path.join(REPO, 'game/shared/altar_rules.js')}';`, `export * as J from '${path.join(REPO, 'game/shared/journey.js')}';`,
  `export * as BR from '${path.join(REPO, 'game/shared/boss_rules.js')}';`, `export { tripOf } from '${path.join(REPO, 'game/stormwall/storm_trip.js')}';`].join('\n'));
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...stormRulesPlugin(EA)], logLevel: 'warning' });
const { A, J, BR, tripOf } = await import(out + '?' + Date.now());
const { Journey, LAND, next } = J;
const ARR = JSON.parse(fs.readFileSync(path.join(REPO, 'game/stormwall/storm_arrive.json'), 'utf8'));
const checks = [];
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); };

ok('journey.js knows the Stormwall: Chapter VII, "Cliffs of the Wrecklight", levels 13 and 14, after Harvest Downs, before Frostcrown Peaks', LAND.stormwall && LAND.stormwall.roman === 'VII' && LAND.stormwall.title === 'Cliffs of the Wrecklight' && next('harvest').id === 'stormwall' && next('stormwall').id === 'frostcrown', LAND.stormwall, 'VII');
// 1. leaving Harvest Downs (the earlier lands' carriedOut: the rules save, the gate bosses' settings, minutes played)
const harvestSave = JSON.parse(JSON.stringify(ARR.save));
let c = { rules: harvestSave, beaten: { 'home-isle': 'hard', mirrormere: 'medium' }, lowest: 'medium', lands: ['home-isle', 'mirrormere', 'bogmire', 'heartwood', 'northwood', 'harvest'], t: 180, from: 'harvest' };
const shown = Journey.leave('stormwall', c);
ok("on Harvest Downs' own page, leaving keeps the carried save for the Stormwall (the ship's card shows)", shown === false && JSON.parse(store.get('altarsOfThariea.journey')).to === 'stormwall', shown, false);
const got = Journey.read('stormwall');
ok("the Stormwall's page reads it back from storage (storm_growth.js: Journey.read('stormwall'))", !!got && JSON.stringify(got.rules) === JSON.stringify(harvestSave), !!got, true);
ok('another land does not read it (it was meant for the Stormwall)', Journey.read('frostcrown') === null, Journey.read('frostcrown'), null);
const st = A.load(got.rules).st;
ok('arriving from it under the Stormwall\'s tables: level 13, 1230 XP, Harvest Downs\' great altar lit, nothing lost in loading', st.level === 13 && st.xp === 1230 && st.great.harvest && A.load(got.rules).problems.length === 0, [st.level, st.xp, A.load(got.rules).problems], [13, 1210]);
// 2. the whole game: the trip travels in the address
let opened = null; globalThis.__ALTARS_GAME = { go: (to, j) => { opened = { to, j }; } };
const inGame = Journey.leave('stormwall', c); delete globalThis.__ALTARS_GAME;
store.clear(); location.hash = '#go=stormwall&j=' + opened.j;
const viaAddress = Journey.read('stormwall');
ok('in the whole game, the Stormwall opens and reads the same carried save from the address alone', inGame === true && opened.to === 'stormwall' && JSON.stringify(viaAddress.rules) === JSON.stringify(harvestSave) && viaAddress.lowest === 'medium', [inGame, opened && opened.to], [true, 'stormwall']);
location.hash = '';
// 3. the cap for the Wrecklight's pick (step 4: storm_growth.js beatenEarlier -> boss_rules.js bossChoices)
const choices = BR.bossChoices(Object.entries(got.beaten).filter(([k]) => k !== 'stormwall').map(([, v]) => v));
ok('earlier gate bosses beaten on Medium at the lowest: the Wrecklight may be Easy or Medium', choices.map(x => x.ok).join() === 'true,true,false,false' && Journey.ceiling(got) === 'medium', choices.map(x => x.id + ':' + x.ok), 'easy,medium');
// 4. the save's trip
ok('a save knows its trip (storm_trip.js): the same carried save gives the same fingerprint, another trip a different one', tripOf(got) === tripOf(JSON.parse(JSON.stringify(got))) && tripOf(got) !== tripOf({ ...got, t: 181 }), [tripOf(got)], 'same, then different');
// 5. leaving for Frostcrown Peaks (storm_growth.js carriedOut, after the great altar is lit: level 15)
A.gain(st, A.xpFor(14) - st.xp); st.rites = [...st.rites, 'lampRoom']; for (const w of ['io', 'kore']) st.witches[w].learned.push('ivyhold');
const lit = A.lightGreat(st, 'stormwall', { wraith: true, rites: st.rites });
let o = { beaten: { ...got.beaten }, lowest: got.lowest, lands: [...got.lands], t: got.t + 40, rules: A.save(st), from: 'stormwall' };
Journey.leave('frostcrown', o);
const fr = Journey.read('frostcrown');
ok('Frostcrown reads what the Stormwall carried: level 15, the Stormwall\'s great altar lit, the Lamp Room done, Ivyhold both witches\' (Frostcrown needs it: "the ice walls")', lit.ok && !!fr && A.load(fr.rules).st.level === 15 && A.load(fr.rules).st.great.stormwall && A.load(fr.rules).st.rites.includes('lampRoom') && ['io', 'kore'].every(w => A.load(fr.rules).st.witches[w].learned.includes('ivyhold')), fr && A.load(fr.rules).st.level, 15);
ok('the cap still Medium and the lands done carried on', fr.lowest === 'medium' && fr.lands.includes('harvest'), [fr.lowest, fr.lands], 'medium');
ok('the Stormwall no longer reads a carried save once they have gone on', Journey.read('stormwall') === null, Journey.read('stormwall'), null);
const src = fs.readFileSync(path.join(REPO, 'game/stormwall/storm_growth.js'), 'utf8'), play = fs.readFileSync(path.join(REPO, 'game/stormwall/storm_play.js'), 'utf8');
ok("the page's own calls: Journey.read(LAND) with LAND 'stormwall', Journey.leave('frostcrown', ...), Journey.card('stormwall')", /const LAND = 'stormwall'/.test(src) && /Journey\.read\(LAND\)/.test(src) && /Journey\.leave\('frostcrown', this\.sailed\)/.test(src) && /Journey\.card\('stormwall'\)/.test(play) && /from: LAND/.test(src), 'calls', 'all');

const res = { when: new Date().toISOString(), checks };
fs.writeFileSync(path.join(HERE, 'results-journey.json'), JSON.stringify(res, null, 1));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
