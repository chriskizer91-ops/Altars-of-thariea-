// Northwood, step 3 (Dec 14, 2026): how Northwood's page (build.mjs) and its rules test (tests/northwood/rules_test.mjs)
// bring in the growing rules WITHOUT changing anything another land's page bundles. Made from Mirrormere's
// tools/mirrormere/rules_plugin.mjs (copied, not shared):
//   - Eleven Altars' rules read their tables as './data/<name>.json' (Home Isle's growth_plugin.mjs points them at
//     game/shared/rules/). Here each table is the shared one, with the earlier lands' own entries laid over it (EARLIER:
//     Mirrormere's tables, so a save carried in keeps the gear and pieces found there), then Northwood's own
//     (north_levels.json for levels; north_tables.json for items, gear, abilities, recipes), made in memory while
//     bundling. All of those files are only read.
//     Bogmire Fen's and the Heartwood's tables are being made now by their own builders; once theirs are settled, one line
//     each in EARLIER brings them in (until then a save carried from them loses what only their tables name: the rules'
//     load() drops gear it does not know, north_growth.js drops altar pieces it does not know).
//   - Home Isle's changes to Eleven Altars' growth files (game/shared/growth_patches.mjs) are applied as there.
//   - A few words in the shared screens name Home Isle (growth_ui.js); in Northwood's copy only they are changed, each found
//     exactly once or the build stops (NORTH_WORDS), and the bar's one line about the great altar (NORTH_RULES), as Mirrormere's.
import fs from 'fs';
import path from 'path';
import { growthPlugin, REPO, RULES_DATA } from '../home-isle/growth_plugin.mjs';
import { addEarlier } from '../game/earlier_tables.mjs';      // (Dec 15: a carried save keeps every earlier land's items)

const LAND = path.join(REPO, 'game', 'northwood');
export const EARLIER = [path.join(REPO, 'game', 'mirrormere', 'mere_tables.json')];
const TABLES = { items: 'items', gear: 'gear', abilities: 'abilities', recipes: 'recipes', foes: 'foes' };      // (step 4: 'foes', Northwood's animals and Gnaw as the rules see them)
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
function lay(out, base, add, aboutKey) {
  for (const [k, v] of Object.entries(add)) {
    if (k === '_about') { if (aboutKey) out[aboutKey] = v; continue; }
    if (k.startsWith('_') && !aboutKey) continue;
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) ? { ...base[k], ...v } : v;
  }
  return out;
}
// a shared table with the earlier lands' entries and then Northwood's over it: a key replaces the same key; objects are
// merged one level deep
export function northTable(name) {
  const base = read(path.join(RULES_DATA, name + '.json'));
  if (name === 'levels') return lay({ ...base }, base, read(path.join(LAND, 'north_levels.json')), '_northwood');
  const key = TABLES[name]; if (!key) return base;
  let out = { ...base };
  for (const f of [...EARLIER, path.join(LAND, 'north_tables.json')]) out = lay(out, out, read(f)[key] || {}, null);
  return addEarlier(name, out, 'northwood');
}
export const NORTH_WORDS = [
  ['growth_ui.js', 'The bar stops at level ${s.level} on Home Isle: the great altar must be lit to grow. XP still teaches.', 'The bar stops at level ${s.level} in Northwood: the great altar must be lit to grow. XP still teaches.'],
  ['growth_ui.js', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the island\'s old places.</p>', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the wood\'s old places.</p>'],
  ['growth_ui.js', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the island\'s old places.</p>', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the wood\'s old places.</p>'],
];
export const NORTH_RULES = [
  ['altar_rules.js', "last: stopped && !Object.values(st.great || {}).some(Boolean) ? 'great' : stopped ? 'end' : null };",
    "last: stopped && !(st.great || {})[L_().land || 'home'] ? 'great' : stopped ? 'end' : null };   // Altars (Northwood, as Mirrormere): this land's great altar"],
];
const once = (s, from, to, f) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(f + ': expected once, found ' + n + ': ' + from.slice(0, 60)); return s.replace(from, () => to); };
export function northPlugin(EA) {
  const inner = growthPlugin(EA);
  const rel = p => path.relative(EA, p).split(path.sep).join('/');
  return [{
    name: 'altars-northwood-rules',
    setup(b) {
      b.onResolve({ filter: /^\.\/data\/[A-Za-z0-9-]+\.json$/ }, (a) => {
        if (rel(a.importer) !== 'rules/data.js') return undefined;
        const name = path.basename(a.path, '.json');
        if (!fs.existsSync(path.join(RULES_DATA, name + '.json'))) throw new Error('missing rules table ' + name);
        return { path: name, namespace: 'north-rules' };
      });
      b.onLoad({ filter: /.*/, namespace: 'north-rules' }, (a) => ({ contents: JSON.stringify(northTable(a.path)), loader: 'json' }));
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]growth_ui\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8'); for (const [, from, to] of NORTH_WORDS) s = once(s, from, to, 'growth_ui.js');
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]altar_rules\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8'); for (const [, from, to] of NORTH_RULES) s = once(s, from, to, 'altar_rules.js');
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
    },
  }, inner];
}
