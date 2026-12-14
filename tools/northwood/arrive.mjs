// Northwood, step 3 (Dec 14, 2026): the state Io and Kore arrive in when nothing is saved (a fresh start on Northwood's own
// page, as Mirrormere's mere_arrive.json is for Mirrormere's).
//   node tools/northwood/arrive.mjs        writes game/northwood/north_arrive.json
//
// Bogmire Fen and the Heartwood are being built now, by other builders, so no player can be played through them yet (as
// tools/mirrormere/arrive.mjs plays Home Isle through). So this is built, not played, from what is settled:
//   - Mirrormere's own arrival (game/mirrormere/mere_arrive.json: Home Isle's shortest way, played), read only
//   - everything Mirrormere gives (game/mirrormere/mere_finds.json: its three pieces of gear and four altar pieces; the
//     Tide Crescent woven from two of them, as its recipe says), its rite done (the Rite of the Still Mere) and Reedbreath
//     learned for good, as Mirrormere's rite gives it
//   - the great altars of Home Isle, Mirrormere, Bogmire Fen and the Heartwood lit (each lit to leave its land)
//   - level 10 (the Heartwood's great altar gives it), and the XP the rules count for level 10 (north_levels.json bars)
//   - the witches' altar set at level 10 as the rules allow: 12 pieces (Home Isle's eight and Mirrormere's four, all
//     carried) and 10 candles (north_levels.json candleAuto 10)
// Nothing from Bogmire Fen or the Heartwood is in it (their finds are not settled). A save carried in on the real journey
// (game/shared/journey.js) is used instead of this whenever there is one.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { REPO } from '../home-isle/growth_plugin.mjs';
import { northPlugin } from './rules_plugin.mjs';

const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/northwood/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };

export async function rules() {
  const entry = path.join(TMP, 'rules-entry.js'), out = path.join(TMP, 'rules.mjs');
  fs.writeFileSync(entry, `export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\n`);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...northPlugin(EA)], logLevel: 'warning' });
  return import(out + '?' + Date.now());
}

export async function arrival() {
  const { A, R } = await rules();
  const read = f => JSON.parse(fs.readFileSync(path.join(REPO, f), 'utf8'));
  const M = read('game/mirrormere/mere_arrive.json'), F = read('game/mirrormere/mere_finds.json'), MT = read('game/mirrormere/mere_tables.json');
  const st = A.load(JSON.parse(JSON.stringify(M.save))).st;
  // what Mirrormere gives
  for (const p of F.pieces) st.held[p.item] = (st.held[p.item] || 0) + 1;
  st.bag = st.bag || {}; for (const g of F.gear) st.bag[g.gear] = (st.bag[g.gear] || 0) + 1;
  for (const r of Object.values(MT.recipes || {})) if (st.bag[r.a] && st.bag[r.b]) { st.bag[r.a]--; st.bag[r.b]--; st.bag[r.makes] = (st.bag[r.makes] || 0) + 1; }
  for (const k of Object.keys(st.bag)) if (!st.bag[k]) delete st.bag[k];
  st.rites = [...new Set([...(st.rites || []), 'stillmere'])];
  for (const w of ['io', 'kore']) if (!st.witches[w].learned.includes('reedbreath')) st.witches[w].learned.push('reedbreath');
  st.great = { home: true, mirrormere: true, bogmire: true, heartwood: true };
  st.level = 10; st.xp = A.xpFor(10);
  // the altar at level 10: every carried piece (12 = the level's 12 places), ten candles
  st.plan = { pieces: Object.keys(st.held).filter(id => !A.isCandle(id)).slice(0, A.allows(10).pieces), candles: [] };
  A.fillCandles(st, true);
  const set = A.setPlan(st, 'heartwood');
  if (!set.ok) throw new Error('the arriving altar does not set: ' + set.problems.join(' '));
  return { A, R, st, set };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { A, R, st } = await arrival();
  const D = R.D, al = A.setAltar(st), nm = id => (D.items[id] || D.gear[id] || D.abilities[id] || {}).name || id;
  const summary = {
    level: st.level, xp: st.xp, greatLit: st.great, rites: st.rites,
    altarSet: { at: al.at, level: al.level, pieces: al.pieces.filter(p => !A.isCandle(p.item)).map(p => nm(p.item)), candles: al.pieces.filter(p => A.isCandle(p.item)).map(p => `${nm(p.item)} (${A.count(p.item)}) at spot ${p.spot}`) },
    carried: Object.entries(st.held).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    gearCarried: Object.entries(st.bag || {}).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    worn: { io: Object.values(st.witches.io.worn).filter(Boolean).map(nm), kore: Object.values(st.witches.kore.worn).filter(Boolean).map(nm) },
    hersForGood: { io: st.witches.io.learned.map(nm), kore: st.witches.kore.learned.map(nm) },
    flames: { io: R.stats(st, 'io').flames, kore: R.stats(st, 'kore').flames },
  };
  const file = {
    _about: "Northwood, step 3 (Dec 14, 2026): the state Io and Kore arrive in, with nothing saved. Made by tools/northwood/arrive.mjs from Mirrormere's own arrival (played from Home Isle), everything Mirrormere gives, the four great altars before Northwood lit, level 10 and the altar set at level 10 (12 pieces, 10 candles). Nothing from Bogmire Fen or the Heartwood (not settled yet). A save carried in on the journey is used instead whenever there is one. Do not edit by hand: run the tool again.",
    summary, save: A.save(st),
  };
  const out = path.join(REPO, 'game', 'northwood', 'north_arrive.json');
  fs.writeFileSync(out, JSON.stringify(file, null, 1) + '\n');
  console.log('wrote', out); console.log(JSON.stringify(summary, null, 1));
}
