// Harvest Downs, step 3 (Dec 14, 2026): the state Io and Kore arrive in when nothing is saved (a fresh start on Harvest
// Downs' own page, as Mirrormere's mere_arrive.json and Northwood's north_arrive.json are for theirs).
//   node tools/harvest/arrive.mjs        writes game/harvest/harvest_arrive.json
//
// Bogmire Fen, the Heartwood and Northwood are being built now, by other builders, so no player can be played through
// them yet. So this is built, not played, from what is there (as tools/northwood/arrive.mjs builds Northwood's):
//   - Mirrormere's own arrival (game/mirrormere/mere_arrive.json: Home Isle's shortest way, played), read only
//   - everything each land before Harvest Downs gives, from its own finds file where it has one (Mirrormere's, Bogmire
//     Fen's, the Heartwood's, Northwood's: their gear and altar pieces), and each recipe whose two parts are
//     carried woven, as Northwood's tool does with Mirrormere's
//   - each of those lands' rite done (its levels file: greatAltars.<land>.asks.rites) and the spell that rite teaches
//     learned for good by both witches (the ability whose 'rite' is that rite), as each rite gives it
//   - the great altars of Home Isle, Mirrormere, Bogmire Fen, the Heartwood and Northwood lit (each lit to leave its land)
//   - level 11 (Northwood's great altar gives it), and the XP the rules count for level 11 (harvest_levels.json bars)
//   - the witches' altar set at level 11 as the rules allow: 13 pieces (the first 13 carried, Home Isle's first) and 11
//     candles (harvest_levels.json candleAuto 11)
// A land's finds are left out when one of its ids is not in the tables (the report says so). A save carried in on the
// real journey (game/shared/journey.js) is used instead of this whenever there is one.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { REPO } from '../home-isle/growth_plugin.mjs';
import { harvestPlugin } from './rules_plugin.mjs';

const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/harvest/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
// the lands before Harvest Downs, in the journey's order: [id, finds file, levels file, tables file]
export const BEFORE = [
  ['mirrormere', 'game/mirrormere/mere_finds.json', 'game/mirrormere/mere_levels.json', 'game/mirrormere/mere_tables.json'],
  ['bogmire', 'game/bogmire/bog_finds.json', 'game/bogmire/bog_levels.json', 'game/bogmire/bog_tables.json'],
  ['heartwood', 'game/heartwood/hw_finds.json', 'game/heartwood/hw_levels.json', 'game/heartwood/hw_tables.json'],
  ['northwood', 'game/northwood/north_finds.json', 'game/northwood/north_levels.json', 'game/northwood/north_tables.json'],
];
export const ARRIVE = { level: 11, at: 'northwood' };

export async function rules() {
  const entry = path.join(TMP, 'rules-entry.js'), out = path.join(TMP, 'rules.mjs');
  fs.writeFileSync(entry, `export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\n`);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...harvestPlugin(EA)], logLevel: 'warning' });
  return import(out + '?' + Date.now());
}

export async function arrival() {
  const { A, R } = await rules();
  const D = R.D, read = f => { try { return JSON.parse(fs.readFileSync(path.join(REPO, f), 'utf8')); } catch (_) { return null; } };
  const M = read('game/mirrormere/mere_arrive.json');
  const st = A.load(JSON.parse(JSON.stringify(M.save))).st;
  const lands = [], left = [];
  st.great = { home: true };
  for (const [id, ff, lf, tf] of BEFORE) {
    const F = read(ff), Lv = read(lf), T = read(tf) || {};
    st.great[id] = true;
    const note = { land: id, finds: !!F, gear: [], pieces: [], rites: [], recipes: [] };
    if (F) {
      const gear = (F.gear || []).map(g => g.gear), pieces = (F.pieces || []).map(p => p.item);
      const unknown = [...gear.filter(g => !D.gear[g]), ...pieces.filter(p => !D.items[p])];
      if (unknown.length) left.push({ land: id, unknown });
      else {
        for (const p of pieces) st.held[p] = (st.held[p] || 0) + 1;
        st.bag = st.bag || {}; for (const g of gear) st.bag[g] = (st.bag[g] || 0) + 1;
        note.gear = gear; note.pieces = pieces;
        for (const r of Object.values(T.recipes || {})) if (r && r.a && st.bag[r.a] && st.bag[r.b] && D.gear[r.makes]) { st.bag[r.a]--; st.bag[r.b]--; st.bag[r.makes] = (st.bag[r.makes] || 0) + 1; note.recipes.push(r.makes); }
        for (const k of Object.keys(st.bag)) if (!st.bag[k]) delete st.bag[k];
      }
    }
    const rites = (((Lv || {}).greatAltars || {})[id] || {}).asks ? Lv.greatAltars[id].asks.rites || [] : [];
    for (const k of rites) {
      st.rites = [...new Set([...(st.rites || []), k])]; note.rites.push(k);
      const sp = Object.keys(D.abilities).find(a => D.abilities[a].rite === k);
      if (sp) for (const w of ['io', 'kore']) if (!st.witches[w].learned.includes(sp)) st.witches[w].learned.push(sp);
    }
    lands.push(note);
  }
  st.level = ARRIVE.level; st.xp = A.xpFor(ARRIVE.level);
  // the altar at level 11: the first 13 carried pieces, eleven candles as the game plans them
  st.plan = { pieces: Object.keys(st.held).filter(id => !A.isCandle(id) && st.held[id] > 0).slice(0, A.allows(st.level).pieces), candles: [] };
  A.fillCandles(st, true);
  const set = A.setPlan(st, ARRIVE.at);
  if (!set.ok) throw new Error('the arriving altar does not set: ' + set.problems.join(' '));
  return { A, R, st, set, lands, left };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { A, R, st, lands, left } = await arrival();
  const D = R.D, al = A.setAltar(st), nm = id => (D.items[id] || D.gear[id] || D.abilities[id] || {}).name || id;
  const summary = {
    level: st.level, xp: st.xp, greatLit: st.great, rites: st.rites, lands, leftOut: left,
    altarSet: { at: al.at, level: al.level, pieces: al.pieces.filter(p => !A.isCandle(p.item)).map(p => nm(p.item)), candles: al.pieces.filter(p => A.isCandle(p.item)).map(p => `${nm(p.item)} (${A.count(p.item)}) at spot ${p.spot}`) },
    carried: Object.entries(st.held).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    gearCarried: Object.entries(st.bag || {}).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    worn: { io: Object.values(st.witches.io.worn).filter(Boolean).map(nm), kore: Object.values(st.witches.kore.worn).filter(Boolean).map(nm) },
    hersForGood: { io: st.witches.io.learned.map(nm), kore: st.witches.kore.learned.map(nm) },
    flames: { io: R.stats(st, 'io').flames, kore: R.stats(st, 'kore').flames },
  };
  const file = {
    _about: "Harvest Downs, step 3 (Dec 14, 2026): the state Io and Kore arrive in, with nothing saved. Made by tools/harvest/arrive.mjs from Mirrormere's own arrival (played from Home Isle), everything the lands before give where their finds files are there (Mirrormere, Bogmire Fen, the Heartwood, Northwood), their rites done and the rite spells learned, the five great altars before Harvest Downs lit, level 11 and the altar set at level 11. A save carried in on the journey is used instead whenever there is one. Do not edit by hand: run the tool again.",
    summary, save: A.save(st),
  };
  const out = path.join(REPO, 'game', 'harvest', 'harvest_arrive.json');
  fs.writeFileSync(out, JSON.stringify(file, null, 1) + '\n');
  console.log('wrote', out); console.log(JSON.stringify(summary, null, 1));
}
