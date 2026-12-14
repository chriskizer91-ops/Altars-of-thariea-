// Bogmire Fen's part of the journey (Dec 14, 2026), checked in node with no page: Mirrormere -> Bogmire Fen -> the
// Heartwood. game/shared/journey.js (read only) runs here with a stand-in for the browser's storage and address, and the
// fen's rules as its page builds them (tools/bogmire/rules_plugin.mjs). What Mirrormere hands on (its whole run played
// through: tools/bogmire/arrive.mjs) must arrive in the fen as the same state as the baked arrival (bog_arrive.json), by
// storage and by the address; the fen's own steps (rite, great altar) then give level 8; what it hands on to the Heartwood
// must be what it has; and the chapter card names Chapter III.
//     node tests/bogmire/journey_test.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { bogPlugin } from '../../tools/bogmire/rules_plugin.mjs';
import { mirrormereDone } from '../../tools/bogmire/arrive.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/bogmire/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const store = new Map();
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.sessionStorage = { getItem: () => null, setItem: () => { } };
globalThis.location = { hash: '', search: '' };
globalThis.window = globalThis;
const entry = path.join(TMP, 'journey-entry.js'), out = path.join(TMP, 'journey-rules.mjs');
fs.writeFileSync(entry, [`export * as A from '${path.join(REPO, 'game/shared/altar_rules.js')}';`, `export * as J from '${path.join(REPO, 'game/shared/journey.js')}';`,
  `export { tripOf } from '${path.join(REPO, 'game/bogmire/bog_trip.js')}';`].join('\n'));
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...bogPlugin(EA)], logLevel: 'warning' });
const { A, J, tripOf } = await import(out + '?' + Date.now());
const { Journey, LAND, next } = J;
const ARR = JSON.parse(fs.readFileSync(path.join(REPO, 'game/bogmire/bog_arrive.json'), 'utf8'));
const checks = [];
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); };

// 0. the journey's own table
ok("journey.js has Bogmire Fen as Chapter III, 'Lamps of the Black Fen', levels 6 and 7, and the Heartwood after it", LAND.bogmire && LAND.bogmire.title === 'Lamps of the Black Fen' && JSON.stringify(LAND.bogmire.levels) === '[6,7]' && next('bogmire') && next('bogmire').id === 'heartwood', LAND.bogmire, null);

// 1. leaving Mirrormere (mere_growth.js carriedOut: the rules save, the lands, minutes; its False Moon not counted here)
const { st: mst } = await mirrormereDone();
const mereSave = A.save(mst);
let c = { rules: mereSave, beaten: { 'home-isle': 'medium' }, lowest: 'medium', lands: ['home-isle'], t: 52.1, from: 'mirrormere' };
c = { ...c, lands: [...c.lands, 'mirrormere'] };
const shown = Journey.leave('bogmire', c);
ok("on Mirrormere's own page, leaving keeps the carried save for the fen (the ship's card shows)", shown === false && JSON.parse(store.get('altarsOfThariea.journey')).to === 'bogmire', shown, false);
const got = Journey.read('bogmire');
ok("the fen's page reads it back from storage", !!got && JSON.stringify(got.rules) === JSON.stringify(mereSave), !!got, true);
ok('the Heartwood does not read it (it was meant for the fen)', Journey.read('heartwood') === null, Journey.read('heartwood'), null);
const st = A.load(got.rules).st, base = A.load(JSON.parse(JSON.stringify(ARR.save))).st;
ok("arriving from it under the fen's tables gives the same state as the baked arrival: level 6, 620 XP, the same altar", st.level === 6 && st.xp === 620 && JSON.stringify(A.save(st)) === JSON.stringify(A.save(base)), [st.level, st.xp], [6, 620]);
ok('the trip fingerprint (bog_trip.js) tells two different carried saves apart and the same one alike', tripOf(got) === tripOf(JSON.parse(JSON.stringify(got))) && tripOf(got) !== tripOf({ ...got, t: got.t + 1 }), tripOf(got), null);

// 2. the whole game: the trip travels in the address
let opened = null; globalThis.__ALTARS_GAME = { go: (to, j) => { opened = { to, j }; } };
const inGame = Journey.leave('bogmire', c); delete globalThis.__ALTARS_GAME;
store.clear(); location.hash = '#go=bogmire&j=' + opened.j;
const viaAddress = Journey.read('bogmire');
ok('in the whole game, the fen opens and reads the same carried save from the address alone', inGame === true && opened.to === 'bogmire' && JSON.stringify(viaAddress.rules) === JSON.stringify(mereSave) && viaAddress.lowest === 'medium', [inGame, opened && opened.to], [true, 'bogmire']);
location.hash = '';

// 3. the fen played (no creatures): every camp altar and place, the rite, the great altar: level 8
const s2 = A.load(JSON.parse(JSON.stringify(got.rules))).st;
for (let i = 0; i < 7; i++) A.gain(s2, 'lightAltar');
for (let i = 0; i < 7; i++) A.gain(s2, 'findPlace');
s2.rites.push('rushlights'); A.gain(s2, 'solveRite');
const lit = A.lightGreat(s2, 'bogmire', { rites: s2.rites });
ok('the fen played through without creatures: level 7, then the great altar lit, level 8', lit.ok && s2.level === 8 && s2.great.bogmire, [lit.ok, s2.level], [true, 8]);

// 4. leaving the fen for the Heartwood (bog_growth.js carriedOut: the lands gain Bogmire; the cap travels on)
let o = { ...got, rules: A.save(s2), beaten: { ...got.beaten }, lands: [...got.lands, 'bogmire'], t: got.t + 28.4, from: 'bogmire' };
Journey.leave('heartwood', o);
const hw = Journey.read('heartwood');
ok("the Heartwood reads what the fen hands on: level 8, the fen's great altar lit, the Rite of the Rush-Lights, three lands done", hw && A.load(hw.rules).st.level === 8 && A.load(hw.rules).st.great.bogmire && hw.rules.rites.includes('rushlights') && hw.lands.join() === 'home-isle,mirrormere,bogmire', hw && [A.load(hw.rules).st.level, hw.lands], [8, ['home-isle', 'mirrormere', 'bogmire']]);
ok('the fen no longer reads a carried save once they have gone on', Journey.read('bogmire') === null, Journey.read('bogmire'), null);
ok('the cap from earlier gate bosses travels on unchanged (the Lantern Choir, step 4, would add its own)', hw.lowest === 'medium' && hw.beaten['home-isle'] === 'medium', hw.beaten, { 'home-isle': 'medium' });

const res = { when: new Date().toISOString(), checks };
fs.writeFileSync(path.join(HERE, 'results-journey-node.json'), JSON.stringify(res, null, 1));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
