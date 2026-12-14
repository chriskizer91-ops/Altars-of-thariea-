// The Red Mesas, step 3 (Dec 14, 2026), the growing's rules checked in node with no page (no browser that draws 3D here).
// The page's own rules are bundled here as its build bundles them (tools/mesas/rules_plugin.mjs), with the layout found on
// the land in node (tools/mesas/node_land.mjs), and the rite's puzzle (game/mesas/mesas_rite.js, its plain functions).
//   - the tables load and Eleven Altars' own check finds nothing wrong
//   - the arrival (mesas_arrive.json) loads at level 16 with a set altar that checks
//   - all the XP the land gives (places, camp altars, the rite) takes her to level 17 and the bar then stops there
//   - the great altar asks for level 17 and the Rite of Echoes (the Third Sun's switch off), and gives level 18
//   - the turquoise and the cattle skull teach what the level plan says; the Sun-Bronze Knife exists
//   - the Rite of Echoes: the echo returns the last note first; singing Middle, Low, High solves it, and nothing else does
//     node tests/mesas/rules_test.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { mesasPlugin } from '../../tools/mesas/rules_plugin.mjs';
import { landInNode, bundle } from '../../tools/mesas/node_land.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/mesas/node'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const entry = path.join(TMP, 'rules-entry.js'), out = path.join(TMP, 'rules.mjs');
fs.writeFileSync(entry, `export * as A from '${path.join(REPO, 'game/shared/altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\n`);
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...mesasPlugin(EA)], logLevel: 'warning' });
const { A, R } = await import(out + '?' + Date.now());
const D = R.D, read = f => JSON.parse(fs.readFileSync(path.join(REPO, f), 'utf8'));
const LV = read('game/mesas/mesas_levels.json'), ARR = read('game/mesas/mesas_arrive.json'), FINDS = read('game/mesas/mesas_finds.json');
const checks = [];
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); };

// 1. the tables
const bad = R.checkData();
ok("Eleven Altars' check of the tables finds nothing wrong", bad.length === 0, bad, []);
for (const id of ['turquoise', 'cattleSkull']) ok(`the piece ${id} is in the tables, with a model named`, !!D.items[id] && !!D.items[id].model, D.items[id], 'an item');
ok('the Turquoise teaches Brass Flare and Hollowmark (the level plan, level 16)', JSON.stringify(D.items.turquoise.teaches) === '["brassFlare","hollowmark"]', D.items.turquoise.teaches, ['brassFlare', 'hollowmark']);
ok("the Cattle skull teaches Fate's Thread and Moon Ward (the level plan, level 17)", JSON.stringify(D.items.cattleSkull.teaches) === '["fatesThread","moonWard"]', D.items.cattleSkull.teaches, ['fatesThread', 'moonWard']);
ok('the Sun-Bronze Knife is gear (the level plan, level 16)', !!D.gear.sunBronzeKnife, D.gear.sunBronzeKnife, 'gear');
ok('Stonesong is a field spell taught by the Rite of Echoes', D.abilities.stonesong && D.abilities.stonesong.field === 'stonesong' && D.abilities.stonesong.rite === 'echoes', D.abilities.stonesong, 'field stonesong');
for (const f of [...FINDS.pieces, ...FINDS.gear]) ok(`${f.item || f.gear} lies at a spot the finds name (${f.at}) and is in the tables`, (!!FINDS.spots[f.at] || /^mesas-camp-\d+$/.test(f.at)) && !!(D.items[f.item] || D.gear[f.gear]), f.at, 'a spot');

// 2. the arrival
const st = A.load(JSON.parse(JSON.stringify(ARR.save))).st;
ok('the arrival loads at level 16 with the bar at its start', st.level === 16 && st.xp === A.xpFor(16), [st.level, st.xp, A.xpFor(16)], [16, A.xpFor(16)]);
const al = A.setAltar(st);
ok('the arrival has a set altar that checks', !!al && A.checkPlan(st).ok !== false, al && al.pieces.length, 'set');
ok('the arrival carries the Rite of the Still Mere and Reedbreath (Mirrormere)', st.rites.includes('stillmere') && st.witches.io.learned.includes('reedbreath'), st.rites, ['stillmere']);
ok('the Red Mesas\' great altar is not lit on arriving', !st.great.mesas, st.great.mesas, undefined);

// 3. the XP the land gives, from the layout on the land in node
const L = await landInNode(), places = L.LAYOUT.placesToFind(L.P), camps = L.LAYOUT.campSpots(L.W, L.P).spots;
const pool = places.length * D.xp.findPlace + camps.length * D.xp.lightAltar + D.xp.solveRite;
ok(`the land gives ${pool} XP: ${places.length} places, ${camps.length} camp altars, one rite (mesas_levels.json says 355)`, pool === 355, pool, 355);
ok('level 17 is two thirds of it or less', LV.bars['17'] <= pool * 2 / 3 + 1, LV.bars['17'], Math.round(pool * 2 / 3));
const g = A.load(JSON.parse(JSON.stringify(ARR.save))).st; let reached = [];
for (const p of places) reached.push(...A.gain(g, 'findPlace').grew);
for (const c of camps) reached.push(...A.gain(g, 'lightAltar').grew);
const beforeRite = g.level; reached.push(...A.gain(g, 'solveRite').grew); g.rites.push('echoes');
ok('all of it takes her to level 17', g.level === 17 && reached.includes(17), [g.level, reached], 17);
const b = A.barOf(g);
ok('the bar then stops at 17 and says the great altar is next', b.stopped && b.last === 'great', b, { stopped: true, last: 'great' });
ok('she reaches 17 before the rite too (the places and camp altars alone)', beforeRite === 17 || places.length * D.xp.findPlace + camps.length * D.xp.lightAltar >= LV.bars['17'], beforeRite, 17);

// 4. the great altar
const G = LV.greatAltars.mesas;
ok('the great altar asks for level 17 and the Rite of Echoes, with the Third Sun switched off', G.asks.level === 17 && JSON.stringify(G.asks.rites) === '["echoes"]' && G.asks.thirdSun === false, G.asks, { level: 17, rites: ['echoes'], thirdSun: false });
const g0 = A.load(JSON.parse(JSON.stringify(ARR.save))).st;
const gs0 = A.greatState(g0, 'mesas', { rites: g0.rites });
ok('on arriving it cannot be lit (level and rite missing)', gs0 && !gs0.canLight && gs0.missing.some(m => m.what === 'level') && gs0.missing.some(m => m.what === 'rite'), gs0 && gs0.missing.map(m => m.what), ['level', 'rite']);
const gs = A.greatState(g, 'mesas', { rites: g.rites });
ok('after the land\'s deeds and the rite it can be lit', gs && gs.canLight, gs && gs.missing, []);
const lit = A.lightGreat(g, 'mesas', { rites: g.rites });
ok('lighting it gives level 18', lit && lit.ok && g.level === 18, [lit && lit.ok, g.level], 18);
ok('17 candle holders, one for each level asked', G.holders === 17, G.holders, 17);
for (const L_ of ['16', '17', '18']) { const a = LV.candleAuto[L_], n = a.reduce((t, [, item]) => t + A.count(item), 0); ok(`the candles the game stands at level ${L_} make ${L_}`, n === +L_ && a.every(([, item]) => D.items[item]), n, +L_); }

// 5. the Rite of Echoes (its plain functions)
const RITE = await bundle(`export { echoOf, answers, SONG, NOTES } from '${path.join(REPO, 'game/mesas/mesas_rite.js')}';`, 'rite');
ok('the echo returns the last note first', JSON.stringify(RITE.echoOf([0, 1, 2])) === '[2,1,0]', RITE.echoOf([0, 1, 2]), [2, 1, 0]);
const all = []; for (let a = 0; a < 3; a++) for (let b2 = 0; b2 < 3; b2++) for (let c = 0; c < 3; c++) all.push([a, b2, c]);
const solve = all.filter(s => RITE.answers(s) === 3);
ok('of the 27 songs, only Middle, Low, High is answered with the carving (High, Low, Middle)', solve.length === 1 && JSON.stringify(solve[0]) === '[1,0,2]', solve.map(s => s.map(n => RITE.NOTES[n])), [['Middle', 'Low', 'High']]);
ok('singing the carving forwards is not enough (the puzzle is the echo)', RITE.answers(RITE.SONG) < 3, RITE.answers(RITE.SONG), '< 3');

const res = { when: new Date().toISOString(), pool, places: places.length, camps: camps.length, checks };
fs.writeFileSync(path.join(HERE, 'results-rules-node.json'), JSON.stringify(res, null, 1));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
