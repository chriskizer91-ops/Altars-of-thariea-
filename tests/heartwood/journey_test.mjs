// The Heartwood's part of the journey (Dec 14, 2026), checked in node with no page: Bogmire Fen -> the Heartwood ->
// Northwood. Made from Bogmire's tests/bogmire/journey_test.mjs. game/shared/journey.js (read only) runs here with a
// stand-in for the browser's storage and address, and the Heartwood's rules as its page builds them (tools/heartwood/
// rules_plugin.mjs). What Bogmire Fen hands on (its whole run played through: tools/heartwood/arrive.mjs) must arrive in
// the wood as the same state as the baked arrival (hw_arrive.json), by storage and by the address; the wood's own steps
// (rite, great altar) then give level 10; what it hands on to Northwood must be what it has; and the chapter card names
// Chapter IV.
//     node tests/heartwood/journey_test.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { hwPlugin } from '../../tools/heartwood/rules_plugin.mjs';
import { bogmireDone } from '../../tools/heartwood/arrive.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/heartwood/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const store = new Map();
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.sessionStorage = { getItem: () => null, setItem: () => { } };
globalThis.location = { hash: '', search: '' };
globalThis.window = globalThis;
const entry = path.join(TMP, 'journey-entry.js'), out = path.join(TMP, 'journey-rules.mjs');
fs.writeFileSync(entry, [`export * as A from '${path.join(REPO, 'game/shared/altar_rules.js')}';`, `export * as J from '${path.join(REPO, 'game/shared/journey.js')}';`,
  `export { tripOf } from '${path.join(REPO, 'game/heartwood/hw_trip.js')}';`].join('\n'));
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...hwPlugin(EA)], logLevel: 'warning' });
const { A, J, tripOf } = await import(out + '?' + Date.now());
const { Journey, LAND, next } = J;
const ARR = JSON.parse(fs.readFileSync(path.join(REPO, 'game/heartwood/hw_arrive.json'), 'utf8'));
const checks = [];
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); };

// 0. the journey's own table
ok("journey.js has the Heartwood as Chapter IV, 'The Tolling', levels 8 and 9, and Northwood after it", LAND.heartwood && LAND.heartwood.title === 'The Tolling' && LAND.heartwood.roman === 'IV' && JSON.stringify(LAND.heartwood.levels) === '[8,9]' && next('heartwood') && next('heartwood').id === 'northwood', LAND.heartwood, null);
ok('the Heartwood comes after Bogmire Fen', next('bogmire') && next('bogmire').id === 'heartwood', next('bogmire'), 'heartwood');

// 1. leaving Bogmire Fen (bog_growth.js carriedOut: the rules save, the lands, minutes; its Lantern Choir not counted here)
const re = await bogmireDone();
const bogSave = re.A.save(re.st);
const c = { rules: bogSave, beaten: { 'home-isle': 'medium' }, lowest: 'medium', lands: ['home-isle', 'mirrormere'], t: 80.5, from: 'bogmire' };
const shown = Journey.leave('heartwood', c);
ok("on Bogmire's own page, leaving keeps the carried save for the wood", shown === false && JSON.parse(store.get('altarsOfThariea.journey')).to === 'heartwood', shown, false);
const got = Journey.read('heartwood');
ok("the Heartwood's page reads it back from storage", !!got && JSON.stringify(got.rules) === JSON.stringify(bogSave), !!got, true);
ok('Northwood does not read it (it was meant for the wood)', Journey.read('northwood') === null, Journey.read('northwood'), null);
ok('the lands done on arriving: Home Isle, Mirrormere, Bogmire Fen', got.lands.join() === 'home-isle,mirrormere,bogmire', got.lands, ['home-isle', 'mirrormere', 'bogmire']);
const st = A.load(got.rules).st, base = A.load(JSON.parse(JSON.stringify(ARR.save))).st;
ok("arriving from it under the wood's tables gives the same state as the baked arrival: level 8, 820 XP, the same altar", st.level === 8 && st.xp === 820 && JSON.stringify(A.save(st)) === JSON.stringify(A.save(base)), [st.level, st.xp], [8, 820]);
ok('the trip fingerprint (hw_trip.js) tells two different carried saves apart and the same one alike', tripOf(got) === tripOf(JSON.parse(JSON.stringify(got))) && tripOf(got) !== tripOf({ ...got, t: got.t + 1 }), tripOf(got), null);

// 2. the whole game: the trip travels in the address
let opened = null; globalThis.__ALTARS_GAME = { go: (to, j) => { opened = { to, j }; } };
const inGame = Journey.leave('heartwood', c); delete globalThis.__ALTARS_GAME;
store.clear(); location.hash = '#go=heartwood&j=' + opened.j;
const viaAddress = Journey.read('heartwood');
ok('in the whole game, the wood opens and reads the same carried save from the address alone', inGame === true && opened.to === 'heartwood' && JSON.stringify(viaAddress.rules) === JSON.stringify(bogSave) && viaAddress.lowest === 'medium', [inGame, opened && opened.to], [true, 'heartwood']);
location.hash = '';

// 3. the wood played (no creatures): every camp altar and place, the rite, the great altar: level 10
const s2 = A.load(JSON.parse(JSON.stringify(got.rules))).st;
for (let i = 0; i < 7; i++) A.gain(s2, 'lightAltar');
for (let i = 0; i < 10; i++) A.gain(s2, 'findPlace');
ok('played through without creatures: level 9 and the bar stopped at the great altar', s2.level === 9 && A.barOf(s2).stopped, [s2.level, A.barOf(s2)], 9);
s2.rites.push('rings'); A.gain(s2, 'solveRite');
const lit = A.lightGreat(s2, 'heartwood', { rites: s2.rites });
ok('then the Rite of the Rings and the great altar lit: level 10', lit.ok && s2.level === 10 && s2.great.heartwood, [lit.ok, s2.level], [true, 10]);

// 4. leaving the wood for Northwood (hw_growth.js carriedOut: the lands gain the Heartwood; the cap travels on)
const o = { ...got, rules: A.save(s2), beaten: { ...got.beaten }, lands: [...got.lands], t: got.t + 31.2, from: 'heartwood' };
Journey.leave('northwood', o);
const nw = Journey.read('northwood');
ok("Northwood reads what the wood hands on: level 10, the wood's great altar lit, the Rite of the Rings, four lands done", nw && A.load(nw.rules).st.level === 10 && A.load(nw.rules).st.great.heartwood && nw.rules.rites.includes('rings') && nw.lands.join() === 'home-isle,mirrormere,bogmire,heartwood', nw && [A.load(nw.rules).st.level, nw.lands], [10, ['home-isle', 'mirrormere', 'bogmire', 'heartwood']]);
ok('the wood no longer reads a carried save once they have gone on', Journey.read('heartwood') === null, Journey.read('heartwood'), null);
ok('the cap from earlier gate bosses travels on unchanged (the Knell, step 4, would add its own)', nw.lowest === 'medium' && nw.beaten['home-isle'] === 'medium', nw.beaten, { 'home-isle': 'medium' });

const res = { when: new Date().toISOString(), checks };
fs.writeFileSync(path.join(HERE, 'results-journey-node.json'), JSON.stringify(res, null, 1));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
