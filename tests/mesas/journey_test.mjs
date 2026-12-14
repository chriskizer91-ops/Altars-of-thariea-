// The Red Mesas on the journey (Dec 14, 2026), checked in node with no page: arriving from Frostcrown Peaks and leaving for
// the Glass Desert through game/shared/journey.js (read only), with the Red Mesas' rules as its page builds them
// (tools/mesas/rules_plugin.mjs). Frostcrown's page is another builder's and its save is not known yet: what it carries is
// stood in for by the Red Mesas' own baked arrival (mesas_arrive.json, level 16), which is what Frostcrown should hand on.
// The whole walk through the land (raising, the rite, lighting, the end card and the ship) is in play_test.mjs.
//     node tests/mesas/journey_test.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { mesasPlugin } from '../../tools/mesas/rules_plugin.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/mesas/node'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const store = new Map();
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.sessionStorage = { getItem: () => null, setItem: () => { } };
globalThis.location = { hash: '', search: '' };
globalThis.window = globalThis;
const entry = path.join(TMP, 'journey-entry.js'), out = path.join(TMP, 'journey-rules.mjs');
fs.writeFileSync(entry, [`export * as A from '${path.join(REPO, 'game/shared/altar_rules.js')}';`, `export * as J from '${path.join(REPO, 'game/shared/journey.js')}';`,
  `export { tripOf } from '${path.join(REPO, 'game/mesas/mesas_trip.js')}';`].join('\n'));
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...mesasPlugin(EA)], logLevel: 'warning' });
const { A, J, tripOf } = await import(out + '?' + Date.now());
const { Journey, LAND, next } = J;
const ARR = JSON.parse(fs.readFileSync(path.join(REPO, 'game/mesas/mesas_arrive.json'), 'utf8'));
const checks = [];
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); };

// 0. the chapter
ok('the Red Mesas are Chapter IX, "The Third Sun", levels 16 and 17; after Frostcrown, before the Glass Desert', LAND.mesas.roman === 'IX' && LAND.mesas.title === 'The Third Sun' && next('frostcrown').id === 'mesas' && next('mesas').id === 'glass', LAND.mesas, 'IX The Third Sun');

// 1. arriving from Frostcrown Peaks (its page's own leave: storage)
const BEFORE = ['home-isle', 'mirrormere', 'bogmire', 'heartwood', 'northwood', 'harvest', 'stormwall'];
let c = { rules: JSON.parse(JSON.stringify(ARR.save)), beaten: { 'home-isle': 'medium' }, lowest: 'medium', lands: BEFORE, t: 300, from: 'frostcrown' };
c = Journey.beat(c, 'frostcrown', 'easy');
Journey.leave('mesas', c);
const got = Journey.read('mesas');
ok('the Red Mesas\' page reads what Frostcrown carried', !!got && got.from === 'frostcrown' && got.lowest === 'easy', got && [got.from, got.lowest], ['frostcrown', 'easy']);
ok('the lands done now include Frostcrown Peaks (eight)', got && got.lands.length === 8 && got.lands[7] === 'frostcrown', got && got.lands, [...BEFORE, 'frostcrown']);
const r = A.load(got.rules);
ok('under the Red Mesas\' tables it arrives at level 16 with nothing dropped', r.st.level === 16 && !(r.problems || []).length, [r.st.level, r.problems], [16, []]);
ok('another land does not read it', Journey.read('glass') === null && Journey.read('frostcrown') === null, null, null);
// a piece the Red Mesas' tables do not know (Frostcrown's own, once it is built) is not carried in, and the load says so
const odd = JSON.parse(JSON.stringify(ARR.save)); odd.held = { ...(odd.held || {}), someFrostcrownPiece: 1 };
const r2 = A.load(odd);
ok("a piece from a land whose tables this page lacks is left out and named (it does not stop the arrival)", r2.st.level === 16 && !(r2.st.held || {}).someFrostcrownPiece, [r2.problems, (r2.st.held || {}).someFrostcrownPiece], 'left out');

// 2. which save the Red Mesas keep: one trip's fingerprint
const t1 = tripOf(got), t2 = tripOf({ ...got, t: 301 });
ok('a save knows its trip: the same carried save, the same fingerprint; another trip, another', t1 === tripOf(JSON.parse(JSON.stringify(got))) && t1 !== t2, [t1, t2], 'same, then different');

// 3. leaving for the Glass Desert in the whole game (the address alone)
const st = r.st; st.level = 18; st.great = { ...st.great, mesas: true };
const o = { ...got, rules: A.save(st), t: got.t + 40, from: 'mesas' };
let opened = null; globalThis.__ALTARS_GAME = { go: (to, j) => { opened = { to, j }; } };
const inGame = Journey.leave('glass', o); delete globalThis.__ALTARS_GAME;
store.clear(); location.hash = '#go=glass&j=' + opened.j;
const glass = Journey.read('glass');
ok('in the whole game the Glass Desert opens and reads it from the address: level 18, nine lands done, the cap still Easy', inGame && opened.to === 'glass' && A.load(glass.rules).st.level === 18 && glass.lands.length === 9 && glass.lands[8] === 'mesas' && glass.lowest === 'easy', glass && [A.load(glass.rules).st.level, glass.lands.length, glass.lowest], [18, 9, 'easy']);
location.hash = '';

const res = { when: new Date().toISOString(), loadProblemsForAnUnknownPiece: r2.problems, checks };
fs.writeFileSync(path.join(HERE, 'results-journey-node.json'), JSON.stringify(res, null, 1));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
