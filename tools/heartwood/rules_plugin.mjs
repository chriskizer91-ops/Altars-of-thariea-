// The Heartwood, step 3 (Dec 14, 2026): how the Heartwood's page (build.mjs) and its rules tests (tests/heartwood/rules_test.mjs)
// bring in the growing rules WITHOUT changing anything another land's page bundles. Made from Bogmire's
// tools/bogmire/rules_plugin.mjs (read only, not changed), itself from Mirrormere's.
//   - Eleven Altars' rules read their tables as './data/<name>.json' (Home Isle's growth_plugin.mjs points them at
//     game/shared/rules/). Here each table is the shared one, with each earlier land's own entries laid over it in the order
//     the witches came through them (Mirrormere's, then Bogmire's: they carry those lands' pieces, gear and spells into the
//     wood), and then the Heartwood's: levels.json + mere_levels.json + bog_levels.json + game/heartwood/hw_levels.json;
//     items, gear, abilities, recipes, foes + mere_tables.json + bog_tables.json + hw_tables.json. Made in memory while
//     bundling; every other land's files are only read.
//   - Home Isle's changes to Eleven Altars' growth files (game/shared/growth_patches.mjs) are applied as there (its plugin,
//     used unchanged after this one).
//   - A few words in the shared screens name Home Isle (growth_ui.js). In the Heartwood's copy only they are changed, each
//     found exactly once or the build stops (HW_WORDS below), as Mirrormere and Bogmire do for their own.
//   - barOf in the shared altar_rules.js: Mirrormere's one change (the bar "stops for the great altar" while THIS land's
//     great altar is unlit), in the Heartwood's copy only.
import fs from 'fs';
import path from 'path';
import { growthPlugin, REPO, RULES_DATA } from '../home-isle/growth_plugin.mjs';

const G = path.join(REPO, 'game');
export const LAYERS = [
  { dir: path.join(G, 'mirrormere'), levels: 'mere_levels.json', tables: 'mere_tables.json', tag: '_mirrormere' },
  { dir: path.join(G, 'bogmire'), levels: 'bog_levels.json', tables: 'bog_tables.json', tag: '_bogmire' },
  { dir: path.join(G, 'heartwood'), levels: 'hw_levels.json', tables: 'hw_tables.json', tag: '_heartwood' },
];
const TABLES = ['items', 'gear', 'abilities', 'recipes', 'foes'];
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
// a shared table with the lands' entries over it: a key there replaces the same key; objects are merged one level deep
export function hwTable(name, layers = LAYERS) {
  const out = read(path.join(RULES_DATA, name + '.json'));
  if (name !== 'levels' && !TABLES.includes(name)) return out;
  for (const L of layers) {
    const add = name === 'levels' ? read(path.join(L.dir, L.levels)) : (read(path.join(L.dir, L.tables))[name] || {});
    if (Array.isArray(add)) continue;      // (an empty table written as [], as Bogmire's recipes)
    for (const [k, v] of Object.entries(add)) {
      if (k === '_about' && name === 'levels') { out[L.tag] = v; continue; }
      if (k.startsWith('_') && name !== 'levels') continue;
      out[k] = v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k]) ? { ...out[k], ...v } : v;
    }
  }
  return out;
}
// the Heartwood's words for the shared screens (growth_ui.js), each found exactly once
export const HW_WORDS = [
  ['growth_ui.js', 'The bar stops at level ${s.level} on Home Isle: the great altar must be lit to grow. XP still teaches.', 'The bar stops at level ${s.level} in the Heartwood: the great altar must be lit to grow. XP still teaches.'],
  ['growth_ui.js', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the island\'s old places.</p>', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the wood\'s old places.</p>'],
  ['growth_ui.js', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the island\'s old places.</p>', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the wood\'s old places.</p>'],
];
export const HW_RULES = [
  ['altar_rules.js', "last: stopped && !Object.values(st.great || {}).some(Boolean) ? 'great' : stopped ? 'end' : null };",
    "last: stopped && !(st.great || {})[L_().land || 'home'] ? 'great' : stopped ? 'end' : null };   // Altars (Heartwood, as Mirrormere): this land's great altar"],
];
const once = (s, from, to, file) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(file + ': expected once, found ' + n + ': ' + from.slice(0, 60)); return s.replace(from, () => to); };
// opts.layers: which lands' entries to lay over the shared tables (default all three; tools/heartwood/arrive.mjs plays
// Bogmire on with Mirrormere's and Bogmire's alone)
export function hwPlugin(EA, opts = {}) {
  const layers = opts.layers || LAYERS;
  const inner = growthPlugin(EA);
  const rel = p => path.relative(EA, p).split(path.sep).join('/');
  return [{
    name: 'altars-heartwood-rules',
    setup(b) {
      b.onResolve({ filter: /^\.\/data\/[A-Za-z0-9-]+\.json$/ }, (a) => {
        if (rel(a.importer) !== 'rules/data.js') return undefined;
        const name = path.basename(a.path, '.json');
        if (!fs.existsSync(path.join(RULES_DATA, name + '.json'))) throw new Error('missing rules table ' + name);
        return { path: name, namespace: 'hw-rules' };
      });
      b.onLoad({ filter: /.*/, namespace: 'hw-rules' }, (a) => ({ contents: JSON.stringify(hwTable(a.path, layers)), loader: 'json' }));
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]growth_ui\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [f, from, to] of HW_WORDS) if (f === 'growth_ui.js') s = once(s, from, to, f);
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]altar_rules\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [f, from, to] of HW_RULES) s = once(s, from, to, f);
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
    },
  }, inner];
}
