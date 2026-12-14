// The Heartisle, step 3 (Dec 14, 2026): the state Io and Kore arrive in on the Heartisle with nothing saved.
//   node tools/heartisle/arrive.mjs        writes game/heartisle/heart_arrive.json
//
// The Heartisle is level 20, the last land; lands 3 to 10 (Bogmire Fen to the Glass Desert) are not built, so a real
// run to it cannot be played yet. This save is made BY HAND from what is built, in plain steps (each a PROPOSAL until
// those lands exist, listed in docs/heartisle/REPORT.md):
//   1. Mirrormere's own arrival (game/mirrormere/mere_arrive.json: Home Isle's pace model's shortest way, level 4).
//   2. Mirrormere done: everything it holds found (its four altar pieces carried, its three pieces of gear in the bag),
//      the Rite of the Still Mere done (Reedbreath hers for good), its great altar lit, and its spells learned for good
//      by every witch who can learn them (a player who finished Mirrormere and eight more lands would have).
//   3. Level 20, given by the Glass Desert's great altar (as Mirrormere's level 6 is), at 620 XP: the bars of lands 3
//      to 10 are 0 until they are built (heart_levels.json).
//   4. The altar planned for level 20: every carried piece that fits (22 places), the twenty candles the game stands
//      for level 20 (heart_levels.json candleAuto), set as it stood when the Glass Desert's great altar was lit.
// Nothing from lands 3 to 10 is carried: they have no tables yet (a gap). Run it again when they do.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { heartPlugin } from './rules_plugin.mjs';
import { REPO } from '../home-isle/growth_plugin.mjs';

const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/heartisle/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };

export async function rules() {
  const entry = path.join(TMP, 'rules-entry.js'), out = path.join(TMP, 'rules.mjs');
  fs.writeFileSync(entry, `export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\n`);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...heartPlugin(EA)], logLevel: 'warning' });
  return import(out + '?' + Date.now());
}

export function arrival(A, R) {
  const D = R.D, MERE = JSON.parse(fs.readFileSync(path.join(REPO, 'game', 'mirrormere', 'mere_arrive.json'), 'utf8'));
  const MT = JSON.parse(fs.readFileSync(path.join(REPO, 'game', 'mirrormere', 'mere_tables.json'), 'utf8'));
  const r = A.load(MERE.save), st = r.st, steps = [];
  // 2. Mirrormere done
  for (const id of Object.keys(MT.items)) st.held[id] = Math.max(1, st.held[id] || 0);
  for (const id of ['heronBillKnife', 'reedNecklace', 'pearlShellBangle']) R.addGear(st, id);
  st.rites = [...new Set([...(st.rites || []), 'stillmere'])];
  st.great = { ...st.great, mirrormere: true };
  for (const [id, a] of Object.entries(MT.abilities)) for (const w of ['io', 'kore']) {
    const can = a.kind === 'field' ? true : a.learn && a.learn[w] != null;
    if (can && !st.witches[w].learned.includes(id)) st.witches[w].learned.push(id);
  }
  steps.push('Mirrormere done: its pieces carried, its gear in the bag, the Rite of the Still Mere done, its great altar lit, its spells learned');
  // 3. level 20
  st.level = 20; st.xp = A.xpFor(20);
  steps.push(`level 20 at ${st.xp} XP (bars of lands 3 to 10 are 0)`);
  // 4. the altar for level 20
  const allow = A.allows(20), carried = Object.keys(st.held).filter(id => st.held[id] > 0 && D.items[id] && !A.isCandle(id));
  st.plan = { pieces: carried.slice(0, allow.pieces), candles: [] };
  A.fillCandles(st, true);
  const set = A.setPlan(st, 'glassdesert');
  if (!set.ok) throw new Error('the level-20 altar does not check: ' + set.problems.join(' '));
  steps.push(`the altar set: ${st.plan.pieces.length} pieces of ${allow.pieces}, ${st.plan.candles.reduce((t, c) => t + A.count(c.item), 0)} candles`);
  return { st, steps, problems: r.problems };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { A, R } = await rules();
  const { st, steps, problems } = arrival(A, R);
  const D = R.D, al = A.setAltar(st), nm = id => (D.items[id] || D.gear[id] || D.abilities[id] || {}).name || id;
  const summary = {
    level: st.level, xp: st.xp, greatLit: st.great, rites: st.rites,
    altarSet: { at: al.at, level: al.level, pieces: al.pieces.filter(p => !A.isCandle(p.item)).map(p => nm(p.item)), candles: al.pieces.filter(p => A.isCandle(p.item)).map(p => `${nm(p.item)} (${A.count(p.item)}) at spot ${p.spot}`) },
    carried: Object.entries(st.held).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    gearCarried: Object.entries(st.bag || {}).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    worn: { io: Object.values(st.witches.io.worn).filter(Boolean).map(nm), kore: Object.values(st.witches.kore.worn).filter(Boolean).map(nm) },
    hersForGood: { io: st.witches.io.learned.map(nm), kore: st.witches.kore.learned.map(nm) },
    flames: { io: R.stats(st, 'io').flames, kore: R.stats(st, 'kore').flames },
    light: { io: R.stats(st, 'io').light, kore: R.stats(st, 'kore').light },
  };
  const file = {
    _about: "The Heartisle, step 3 (Dec 14, 2026): the state Io and Kore arrive in with nothing saved. Made by tools/heartisle/arrive.mjs BY HAND from what is built (lands 3 to 10 are not built, so no real run to level 20 can be played): Mirrormere's own arrival, Mirrormere done, level 20 at 620 XP, the altar set for level 20 with every carried piece and the game's twenty candles. A PROPOSAL until those lands are built; 'steps' says each step. 'save' is in the shape every land saves (game/shared/altar_rules.js save()); the page loads it with load(). Do not edit by hand: run the tool again.",
    steps, loadProblems: problems || [], summary, save: A.save(st),
  };
  fs.writeFileSync(path.join(REPO, 'game', 'heartisle', 'heart_arrive.json'), JSON.stringify(file, null, 1) + '\n');
  console.log(JSON.stringify(summary, null, 1));
}
