// The journey from Home Isle to Mirrormere and on to Bogmire Fen (Dec 14, 2026), checked in node with no page.
// game/shared/journey.js (read only) is run here with a stand-in for the browser's storage and address, with the two
// lands' rules as their pages build them (Home Isle: tools/home-isle/growth_plugin.mjs; Mirrormere: tools/mirrormere/
// rules_plugin.mjs). What a player who leaves Home Isle by the shortest way carries (tools/mirrormere/arrive.mjs replays
// Home Isle's pace model) must arrive in Mirrormere as the same state as the baked arrival (mere_arrive.json), by storage
// (a land's own page) and by the address (the whole game); the cap on the gate boss's setting must travel; and what
// Mirrormere hands on to Bogmire Fen must be what it has.
//     node tests/mirrormere/journey_test.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { merePlugin } from '../../tools/mirrormere/rules_plugin.mjs';
import { REPO } from '../../tools/home-isle/growth_plugin.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/mirrormere-4'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
// a stand-in browser: storage, the address, base64
const store = new Map();
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.sessionStorage = { getItem: () => null, setItem: () => { } };
globalThis.location = { hash: '', search: '' };
globalThis.window = globalThis;
const entry = path.join(TMP, 'journey-entry.js'), out = path.join(TMP, 'journey-rules.mjs');
fs.writeFileSync(entry, [`export * as A from '${path.join(REPO, 'game/shared/altar_rules.js')}';`, `export * as J from '${path.join(REPO, 'game/shared/journey.js')}';`,
  `export * as BR from '${path.join(REPO, 'game/shared/boss_rules.js')}';`, `export { tripOf } from '${path.join(REPO, 'game/mirrormere/mere_trip.js')}';`].join('\n'));
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...merePlugin(EA)], logLevel: 'warning' });
const { A, J, BR, tripOf } = await import(out + '?' + Date.now());
const { Journey } = J;
const { shortestWay } = await import('../../tools/mirrormere/arrive.mjs');
const ARR = JSON.parse(fs.readFileSync(path.join(REPO, 'game/mirrormere/mere_arrive.json'), 'utf8'));
const checks = [];
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); };

// 1. leaving Home Isle (isle_growth.js carried(): the rules save, the Blight Wraith's setting, minutes played)
const sw = shortestWay(), homeSave = JSON.parse(JSON.stringify(ARR.save));      // (Home Isle's A.save of that run: rules_test proves they are the same)
let c = { rules: homeSave, beaten: {}, lands: [], t: 20.4, from: 'home-isle' }; c = Journey.beat(c, 'home-isle', 'medium');
ok("Home Isle's carried save: the Blight Wraith beaten on Medium sets the cap to Medium", c.lowest === 'medium' && c.beaten['home-isle'] === 'medium', c.beaten, { 'home-isle': 'medium' });
const shown = Journey.leave('mirrormere', c);
ok("on Home Isle's own page, leaving keeps the carried save for Mirrormere and does not open a land (the ship's card shows)", shown === false && JSON.parse(store.get('altarsOfThariea.journey')).to === 'mirrormere', shown, false);
const got = Journey.read('mirrormere');
ok("Mirrormere's page reads it back from storage", !!got && JSON.stringify(got.rules) === JSON.stringify(homeSave), !!got, true);
ok("the lands done now name Home Isle", JSON.stringify(got.lands) === '["home-isle"]', got.lands, ['home-isle']);
ok('another land does not read it (it was meant for Mirrormere)', Journey.read('bogmire') === null, Journey.read('bogmire'), null);
const st = A.load(got.rules).st, base = A.load(JSON.parse(JSON.stringify(ARR.save))).st;
ok('arriving from it under Mirrormere\'s tables gives the same state as the baked arrival: level 4, 436 XP, the same altar', st.level === 4 && st.xp === 436 && JSON.stringify(A.save(st)) === JSON.stringify(A.save(base)), [st.level, st.xp], [4, 436]);
ok('the replayed Home Isle run (arrive.mjs) ends where mere_arrive.json says', sw.st.level === 4 && sw.st.xp === 436, [sw.st.level, sw.st.xp], [4, 436]);

// 2. the whole game: the trip travels in the address
let opened = null; globalThis.__ALTARS_GAME = { go: (to, j) => { opened = { to, j }; } };
const inGame = Journey.leave('mirrormere', c); delete globalThis.__ALTARS_GAME;
store.clear(); location.hash = '#go=mirrormere&j=' + opened.j;
const viaAddress = Journey.read('mirrormere');
ok('in the whole game, the next land opens and reads the same carried save from the address alone (no storage)', inGame === true && opened.to === 'mirrormere' && JSON.stringify(viaAddress.rules) === JSON.stringify(homeSave) && viaAddress.lowest === 'medium', [inGame, opened && opened.to], [true, 'mirrormere']);
location.hash = '';

// 3. the gate boss's pick on Mirrormere (the cap from Home Isle): mere_growth.js beatenEarlier() -> boss_rules.js bossChoices
const earlier = Object.entries(got.beaten).filter(([k]) => k !== 'mirrormere').map(([, v]) => v);
const choices = BR.bossChoices(earlier);
ok("beaten on Medium at Home Isle: the False Moon may be Easy or Medium, not Hard or Crazy", choices.map(x => x.ok).join() === 'true,true,false,false' && Journey.ceiling(got) === 'medium', choices.map(x => x.id + ':' + x.ok), 'easy,medium');
ok('with nothing carried (the baked arrival), all four settings are open', BR.bossChoices([]).every(x => x.ok) && Journey.ceiling(null) === 'crazy', BR.bossChoices([]).map(x => x.ok), 'all');

// 4. which save Mirrormere keeps: one trip's fingerprint
const t1 = tripOf(got), t2 = tripOf({ ...got, t: 31 });
ok('a save knows its trip: the same carried save gives the same fingerprint, another trip a different one', t1 === tripOf(JSON.parse(JSON.stringify(got))) && t1 !== t2, [t1, t2], 'same, then different');

// 5. leaving Mirrormere for Bogmire Fen (mere_growth.js carriedOut(): the False Moon beaten on Easy lowers the cap)
const J0 = { beaten: { ...got.beaten }, lowest: got.lowest, lands: [...got.lands], t: got.t };
let o = { ...J0, rules: A.save(st), beaten: { ...J0.beaten }, lands: [...J0.lands], t: J0.t + 31.2, from: 'mirrormere' }; o = Journey.beat(o, 'mirrormere', 'easy');
Journey.leave('bogmire', o);
const bog = Journey.read('bogmire');
ok("Bogmire Fen reads what Mirrormere carried: its rules, both gate bosses' settings, the cap now Easy, both lands done", !!bog && bog.lowest === 'easy' && bog.beaten['home-isle'] === 'medium' && bog.beaten.mirrormere === 'easy' && JSON.stringify(bog.lands) === '["home-isle","mirrormere"]' && A.load(bog.rules).st.level === 4, bog && [bog.lowest, bog.beaten, bog.lands], ['easy']);
ok('Mirrormere no longer reads a carried save once they have gone on (it was for Bogmire)', Journey.read('mirrormere') === null, Journey.read('mirrormere'), null);
const o2 = Journey.beat({ beaten: { 'home-isle': 'easy' }, lowest: 'easy' }, 'mirrormere', 'hard');
ok('beating a later boss on a harder setting never raises the cap (it was picked within it anyway)', o2.lowest === 'easy', o2.lowest, 'easy');

const res = { when: new Date().toISOString(), checks };
fs.writeFileSync(path.join(HERE, 'results-journey-node.json'), JSON.stringify(res, null, 1));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
