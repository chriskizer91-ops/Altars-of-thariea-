// Mirrormere, step 3 stage A (Dec 13, 2026): how Mirrormere's page (build.mjs) and its rules test (tests/mirrormere/
// rules_test.mjs) bring in the growing rules WITHOUT changing anything Home Isle's page bundles.
//   - Eleven Altars' rules read their tables as './data/<name>.json' (Home Isle's growth_plugin.mjs points them at
//     game/shared/rules/). Here each table is the shared one with Mirrormere's own entries laid over it, made in memory
//     while bundling: levels.json + game/mirrormere/mere_levels.json; items, gear, abilities, recipes +
//     game/mirrormere/mere_tables.json. The shared files are only read.
//   - Home Isle's changes to Eleven Altars' growth files (game/shared/growth_patches.mjs) are applied as there (its plugin,
//     used unchanged after this one).
//   - A few words in the shared screens name Home Isle (growth_ui.js). In Mirrormere's copy only they are changed, each
//     found exactly once or the build stops (MERE_WORDS below). For step 5 these become words the land hands in.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { growthPlugin, REPO, RULES_DATA } from '../home-isle/growth_plugin.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LAND = path.join(REPO, 'game', 'mirrormere');
export const OVERLAY = { levels: ['mere_levels.json', null], items: ['mere_tables.json', 'items'], gear: ['mere_tables.json', 'gear'], abilities: ['mere_tables.json', 'abilities'], recipes: ['mere_tables.json', 'recipes'], foes: ['mere_tables.json', 'foes'] };
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
// a shared table with Mirrormere's entries over it: a key here replaces the same key there; objects are merged one level deep
export function mereTable(name) {
  const base = read(path.join(RULES_DATA, name + '.json')), o = OVERLAY[name]; if (!o) return base;
  let add = read(path.join(LAND, o[0])); if (o[1]) add = add[o[1]] || {};
  const out = { ...base };
  for (const [k, v] of Object.entries(add)) {
    if (k === '_about' && o[1] === null) { out._mirrormere = v; continue; }
    if (k.startsWith('_') && o[1]) continue;
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) ? { ...base[k], ...v } : v;
  }
  return out;
}
// Mirrormere's words for the shared screens (growth_ui.js), each found exactly once
export const MERE_WORDS = [
  ['growth_ui.js', 'The bar stops at level ${s.level} on Home Isle: the great altar must be lit to grow. XP still teaches.', 'The bar stops at level ${s.level} on Mirrormere: the great altar must be lit to grow. XP still teaches.'],
  ['growth_ui.js', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the island\'s old places.</p>', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the lake\'s old places.</p>'],
  ['growth_ui.js', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the island\'s old places.</p>', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the lake\'s old places.</p>'],
];
// and one change to the shared rules file (altar_rules.js barOf), in Mirrormere's copy only: the bar 'stops for the great
// altar' while THIS land's great altar is unlit (levels.json 'land', from mere_levels.json), not while no great altar at
// all is lit (on Mirrormere Home Isle's is already lit, so its copy would read 'as far as the build goes' at level 5)
export const MERE_RULES = [
  ['altar_rules.js', "last: stopped && !Object.values(st.great || {}).some(Boolean) ? 'great' : stopped ? 'end' : null };",
    "last: stopped && !(st.great || {})[L_().land || 'home'] ? 'great' : stopped ? 'end' : null };   // Altars (Mirrormere): this land's great altar"],
];
export function merePlugin(EA) {
  const inner = growthPlugin(EA);
  const rel = p => path.relative(EA, p).split(path.sep).join('/');
  return [{
    name: 'altars-mirrormere-rules',
    setup(b) {
      b.onResolve({ filter: /^\.\/data\/[A-Za-z0-9-]+\.json$/ }, (a) => {
        if (rel(a.importer) !== 'rules/data.js') return undefined;
        const name = path.basename(a.path, '.json');
        if (!fs.existsSync(path.join(RULES_DATA, name + '.json'))) throw new Error('missing rules table ' + name);
        return { path: name, namespace: 'mere-rules' };
      });
      b.onLoad({ filter: /.*/, namespace: 'mere-rules' }, (a) => ({ contents: JSON.stringify(mereTable(a.path)), loader: 'json' }));
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]growth_ui\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [f, from, to] of MERE_WORDS) { if (f !== 'growth_ui.js') continue; const n = s.split(from).length - 1; if (n !== 1) throw new Error('growth_ui.js: expected once, found ' + n + ': ' + from.slice(0, 60)); s = s.replace(from, () => to); }
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]altar_rules\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [, from, to] of MERE_RULES) { const n = s.split(from).length - 1; if (n !== 1) throw new Error('altar_rules.js: expected once, found ' + n + ': ' + from.slice(0, 60)); s = s.replace(from, () => to); }
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
    },
  }, inner];
}
void HERE;
