// The Stormwall, step 3 (Dec 14, 2026): the state Io and Kore arrive in when nothing is saved (a fresh start on the
// Stormwall's own page). Copied from Harvest Downs' tools/harvest/arrive.mjs (read only; its header says how it is built:
// from Mirrormere's played arrival and every earlier land's finds, rites and great altars) and changed only for the
// Stormwall: Harvest Downs is one more land before it, the arrival is level 13 (Harvest Downs' great altar gives it), the
// rules are the Stormwall's (tools/stormwall/rules_plugin.mjs, with the Stormwall's own entries), and the file it writes
// is game/stormwall/storm_arrive.json.
//   node tools/stormwall/arrive.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { REPO } from '../home-isle/growth_plugin.mjs';
import { stormRulesPlugin } from './rules_plugin.mjs';

const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/stormwall/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
// the lands before Harvest Downs, in the journey's order: [id, finds file, levels file, tables file]
export const BEFORE = [
  ['mirrormere', 'game/mirrormere/mere_finds.json', 'game/mirrormere/mere_levels.json', 'game/mirrormere/mere_tables.json'],
  ['bogmire', 'game/bogmire/bog_finds.json', 'game/bogmire/bog_levels.json', 'game/bogmire/bog_tables.json'],
  ['heartwood', 'game/heartwood/hw_finds.json', 'game/heartwood/hw_levels.json', 'game/heartwood/hw_tables.json'],
  ['northwood', 'game/northwood/north_finds.json', 'game/northwood/north_levels.json', 'game/northwood/north_tables.json'],
  ['harvest', 'game/harvest/harvest_finds.json', 'game/harvest/harvest_levels.json', 'game/harvest/harvest_tables.json'],
];
export const ARRIVE = { level: 13, at: 'harvest' };

export async function rules() {
  const entry = path.join(TMP, 'rules-entry.js'), out = path.join(TMP, 'rules.mjs');
  fs.writeFileSync(entry, `export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\n`);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...stormRulesPlugin(EA)], logLevel: 'warning' });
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
  // the altar at level 13: the first 15 carried pieces, thirteen candles as the game plans them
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
    _about: "The Stormwall, step 3 (Dec 14, 2026): the state Io and Kore arrive in, with nothing saved. Made by tools/stormwall/arrive.mjs (from Harvest Downs' tool) from Mirrormere's own arrival (played from Home Isle), everything the lands before give where their finds files are there (summary.lands says which), their rites done and the rite spells learned (Thistledown among them, Harvest Downs'), the six great altars before the Stormwall lit, level 13 and the altar set at level 13. A save carried in on the journey is used instead whenever there is one. Do not edit by hand: run the tool again.",
    summary, save: A.save(st),
  };
  const out = path.join(REPO, 'game', 'stormwall', 'storm_arrive.json');
  fs.writeFileSync(out, JSON.stringify(file, null, 1) + '\n');
  console.log('wrote', out); console.log(JSON.stringify(summary, null, 1));
}
