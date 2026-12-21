// Mirrormere, step 3 stage A (Dec 13, 2026): the state Io and Kore arrive in from Home Isle, worked out (not guessed).
//   node tools/mirrormere/arrive.mjs        writes game/mirrormere/mere_arrive.json
//
// Home Isle's own pace model (tests/home-isle/pace_policy.js, the "standard player") is played again here, with no page,
// on Home Isle's real stops as its last run recorded them (tests/home-isle/results-pace-step4.json, "forKits": every
// shrine, rite, landmark, camp altar, find and animal on the island, the random fights as an expected count, what each
// rite gives) and with Home Isle's own rules as its page builds them (game/shared/rules/*.json, unchanged). The shortest
// way: she goes for the great altar as soon as the bar stops at level 3 and the three central rites (Glasswater, the
// Star Orrery, Borrowed Flame) and the Blight Wraith are done, lights it (level 4) and goes out over the eased edge.
// What she has at the end of that run is what a player who left Home Isle by the shortest way arrives with: the save
// below (the same shape Home Isle saves, altar_rules.js save()), and a plain summary of it for the report.
// Nothing here changes Home Isle: its files are only read.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { growthPlugin, REPO } from '../home-isle/growth_plugin.mjs';

const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/mirrormere-3a/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const entry = path.join(TMP, 'arrive-entry.js'), out = path.join(TMP, 'arrive-rules.mjs');
fs.writeFileSync(entry, `export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\n`);
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, growthPlugin(EA)], logLevel: 'warning' });
const { A, R } = await import(out + '?' + Date.now());
const require = createRequire(import.meta.url);
const { pacePath } = require(path.join(REPO, 'tests', 'home-isle', 'pace_policy.js'));

export function shortestWay() {
  const res = JSON.parse(fs.readFileSync(path.join(REPO, 'tests', 'home-isle', 'results-pace-step4.json'), 'utf8'));
  const K = res.forKits; let st = null;
  const run = pacePath(A, R, K.stops, K.start, { everything: false, riteGives: K.riteGives, meet: 25, fights: K.fights, snap: (name, s) => { st = s; } });
  // the recorded run, to check this replay is the same run (its rows: xp and level at every stop)
  const tag = Object.keys(res.runs).find(k => k.startsWith('as now'));
  const rec = res.runs[tag].shortest;
  // (Dec 21, the thirteen spells that grow: which pieces she sets differs, since they teach other things now; the stops, the XP and the levels do not)
  const same = rec.rows.length === run.rows.length && rec.rows.every((r, i) => r.xp === run.rows[i].xp && r.level === run.rows[i].level && r.name === run.rows[i].name);
  return { st, run, rec, same, tag };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { st, run, rec, same, tag } = shortestWay();
  const D = R.D, al = A.setAltar(st), nm = id => (D.items[id] || D.gear[id] || D.abilities[id] || {}).name || id;
  const summary = {
    level: st.level, xp: st.xp, minutes: run.minutes, greatLit: st.great, rites: st.rites,
    altarSet: al ? { at: al.at, level: al.level, pieces: al.pieces.filter(p => !A.isCandle(p.item)).map(p => nm(p.item)), candles: al.pieces.filter(p => A.isCandle(p.item)).map(p => `${nm(p.item)} (${A.count(p.item)}) at spot ${p.spot}`) } : null,
    carried: Object.entries(st.held).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    gearCarried: Object.entries(st.bag || {}).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    worn: { io: Object.values(st.witches.io.worn).filter(Boolean).map(nm), kore: Object.values(st.witches.kore.worn).filter(Boolean).map(nm) },
    hersForGood: { io: st.witches.io.learned.map(nm), kore: st.witches.kore.learned.map(nm) },
    passivesLit: { io: st.witches.io.passives.map(nm), kore: st.witches.kore.passives.map(nm) },
    flames: { io: R.stats(st, 'io').flames, kore: R.stats(st, 'kore').flames },
    light: { io: R.stats(st, 'io').light, kore: R.stats(st, 'kore').light },
    fightsOnTheWay: run.fights, animalsCalmed: run.calmed,
  };
  const file = {
    _about: "Mirrormere, step 3 stage A (Dec 13, 2026): the state Io and Kore arrive in, with nothing saved. Made by tools/mirrormere/arrive.mjs: Home Isle's own pace model (tests/home-isle/pace_policy.js) played again with no page on Home Isle's real stops as recorded in tests/home-isle/results-pace-step4.json (" + tag + ", 'forKits'), with Home Isle's rules unchanged; the shortest way (great altar as soon as the bar stops at level 3 with the three central rites and the Blight Wraith done; lit; out over the eased edge). 'save' is that player's game in the shape Home Isle saves it (game/shared/altar_rules.js save()); the page loads it with load(). 'replayMatches' says this replay gave the same XP, level and altar at every one of the run's stops as the recorded run. Do not edit by hand: run the tool again.",
    replayMatches: same, recordedStops: rec.rows.length,
    summary,
    save: A.save(st),
  };
  fs.writeFileSync(path.join(REPO, 'game', 'mirrormere', 'mere_arrive.json'), JSON.stringify(file, null, 1) + '\n');
  console.log(JSON.stringify({ same, ...summary }, null, 1));
}
