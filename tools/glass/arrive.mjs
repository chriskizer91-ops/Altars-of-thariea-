// The Glass Desert, step 3 (Dec 14, 2026): the state Io and Kore arrive in when nothing was carried by Noi's ship.
//   node tools/glass/arrive.mjs        writes game/glass/glass_arrive.json
//
// The lands between Mirrormere and the Glass Desert (Bogmire Fen to the Red Mesas) are not built yet, so no pace model can
// play a player through them. What is worked out here, from what IS built, and nothing guessed past it:
//   - everything a player who left Home Isle by the shortest way carries, wears and knows: Mirrormere's own arrival
//     (game/mirrormere/mere_arrive.json, made by Home Isle's pace model; read only), loaded with the desert's rules
//   - the level the level plan gives on arriving here (docs/catalog/10-level-plan.csv: 18, given by the Red Mesas' great
//     altar) and exactly the XP that level needs under the desert's bars (glass_levels.json, with its placeholders for the
//     lands not built: xpFor(18))
//   - the great altars lit on the way that this page knows (Home Isle's; the others are not in its tables)
//   - the one piece of gear the level plan hands on from the Red Mesas for the desert's weaving: the Sun-Bronze Knife
//     (12-gear-by-level.csv, level 16; 6-weaving.csv: Sun-Bronze Knife + Glass Knife = Noon Crescent)
//   - the candles planned as the game plans them at level 18 (glass_levels.json candleAuto: six clusters of three)
// What it cannot hold: the altar pieces, gear and spells found in the eight lands in between (no pace model plays them yet;
// their tables, where their builders have made them, are known to this page: rules_plugin.mjs EARLIER).
// That is a gap for the whole game (the report), not for this land.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { REPO } from '../home-isle/growth_plugin.mjs';
import { glassPlugin } from './rules_plugin.mjs';

const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/glass/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };

export async function glassRules() {
  const entry = path.join(TMP, 'rules-entry.js'), out = path.join(TMP, 'rules.mjs');
  fs.writeFileSync(entry, `export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\n`);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...glassPlugin(EA)], logLevel: 'warning' });
  return import(out + '?' + Date.now());
}
export const ARRIVE_LEVEL = 18, CARRIED_GEAR = ['sunBronzeKnife'];

export async function arriveState() {
  const { A, R } = await glassRules();
  const mere = JSON.parse(fs.readFileSync(path.join(REPO, 'game', 'mirrormere', 'mere_arrive.json'), 'utf8'));
  const r = A.load(mere.save), st = r.st;
  st.level = ARRIVE_LEVEL; st.xp = A.xpFor(ARRIVE_LEVEL);
  for (const g of CARRIED_GEAR) R.addGear(st, g);
  A.fillCandles(st, true);
  return { A, R, st, problems: r.problems, from: mere.summary };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { A, R, st, problems, from } = await arriveState();
  const D = R.D, nm = id => (D.items[id] || D.gear[id] || D.abilities[id] || {}).name || id;
  const summary = {
    level: st.level, xp: st.xp, bar: A.barOf(st), greatLit: st.great, rites: st.rites,
    plan: { pieces: st.plan.pieces.map(nm), candles: st.plan.candles.map(c => `${nm(c.item)} (${A.count(c.item)}) at spot ${c.spot}`) }, check: A.checkPlan(st),
    carried: Object.entries(st.held).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    gearCarried: Object.entries(st.bag || {}).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    worn: { io: Object.values(st.witches.io.worn).filter(Boolean).map(nm), kore: Object.values(st.witches.kore.worn).filter(Boolean).map(nm) },
    hersForGood: { io: st.witches.io.learned.map(nm), kore: st.witches.kore.learned.map(nm) },
    loadProblems: problems, fromHomeIsle: { level: from.level, xp: from.xp },
  };
  const file = {
    _about: "The Glass Desert, step 3 (Dec 14, 2026): the state Io and Kore arrive in when nothing was carried by Noi's ship (a player who comes by the journey brings their own). Made by tools/glass/arrive.mjs: Mirrormere's arrival (a player who left Home Isle by the shortest way, from Home Isle's own pace model) loaded with the desert's rules, at the level the level plan gives here (18) with exactly the XP that level needs (glass_levels.json bars, with placeholders for the lands not built), with the Sun-Bronze Knife from the Red Mesas (for the weaving) and the candles the game plans at 18. The pieces, gear and spells of the lands in between cannot be carried yet (their tables do not exist). Do not edit by hand: run the tool again.",
    summary, save: A.save(st),
  };
  fs.writeFileSync(path.join(REPO, 'game', 'glass', 'glass_arrive.json'), JSON.stringify(file, null, 1) + '\n');
  console.log(JSON.stringify(summary, null, 1));
}
