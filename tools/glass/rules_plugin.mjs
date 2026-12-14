// The Glass Desert, step 3 (Dec 14, 2026; copied from tools/mirrormere/rules_plugin.mjs, which is not changed): how the desert's page (build.mjs) and its rules test (tests/glass/
// rules_test.mjs) bring in the growing rules WITHOUT changing anything Home Isle's page bundles.
//   - Eleven Altars' rules read their tables as './data/<name>.json' (Home Isle's growth_plugin.mjs points them at
//     game/shared/rules/). Here each table is the shared one with the desert's own entries laid over it, made in memory
//     while bundling: levels.json + game/glass/glass_levels.json; items, gear, abilities, recipes +
//     game/glass/glass_tables.json. The shared files are only read.
//   - Home Isle's changes to Eleven Altars' growth files (game/shared/growth_patches.mjs) are applied as there (its plugin,
//     used unchanged after this one).
//   - A few words in the shared screens name Home Isle (growth_ui.js). In the desert's copy only they are changed, each
//     found exactly once or the build stops (GLASS_WORDS below). For step 5 these become words the land hands in.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { growthPlugin, REPO, RULES_DATA } from '../home-isle/growth_plugin.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LAND = path.join(REPO, 'game', 'glass');
export const OVERLAY = { levels: ['glass_levels.json', null], items: ['glass_tables.json', 'items'], gear: ['glass_tables.json', 'gear'], abilities: ['glass_tables.json', 'abilities'], recipes: ['glass_tables.json', 'recipes'], foes: ['glass_tables.json', 'foes'] };
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
// The lands before the desert (the level plan's order), whose own items, gear, spells and weavings a save carried in by
// Noi's ship may hold: each one's table is READ (never changed) and only the keys the shared table does not have are added,
// so a carried save keeps them (A.load drops ids it does not know). A land whose table is missing or does not parse is
// passed over (EARLIER_SEEN says which were used, for the report). The desert's own entries come last and win.
export const EARLIER = [['mirrormere', 'mere_tables.json'], ['bogmire', 'bog_tables.json'], ['heartwood', 'hw_tables.json'], ['northwood', 'north_tables.json'], ['harvest', 'harvest_tables.json'], ['stormwall', 'storm_tables.json'], ['frostcrown', 'frost_tables.json'], ['mesas', 'mesas_tables.json']];
export const EARLIER_SEEN = {};
function earlier(name, out) {
  if (!['items', 'gear', 'abilities', 'recipes'].includes(name)) return;
  for (const [land, file] of EARLIER) {
    const f = path.join(REPO, 'game', land, file); let t = null;
    try { t = read(f); } catch (_) { EARLIER_SEEN[land] = EARLIER_SEEN[land] || 'not used (missing or does not parse)'; continue; }
    const add = t[name] || {}; let n = 0;
    for (const [k, v] of Object.entries(add)) if (!k.startsWith('_') && !(k in out)) { out[k] = v; n++; }
    EARLIER_SEEN[land] = { ...(typeof EARLIER_SEEN[land] === 'object' ? EARLIER_SEEN[land] : {}), [name]: n };
  }
}
// a shared table with the desert's entries over it: a key here replaces the same key there; objects are merged one level deep
export function glassTable(name) {
  const base = read(path.join(RULES_DATA, name + '.json')), o = OVERLAY[name]; if (!o) return base;
  let add = read(path.join(LAND, o[0])); if (o[1]) add = add[o[1]] || {};
  const out = { ...base };
  earlier(name, out);
  for (const [k, v] of Object.entries(add)) {
    if (k === '_about' && o[1] === null) { out._glass = v; continue; }
    if (k.startsWith('_') && o[1]) continue;
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) ? { ...base[k], ...v } : v;
  }
  return out;
}
// the desert's words for the shared screens (growth_ui.js), each found exactly once
export const GLASS_WORDS = [
  ['growth_ui.js', 'The bar stops at level ${s.level} on Home Isle: the great altar must be lit to grow. XP still teaches.', 'The bar stops at level ${s.level} on the Glass Desert: the great altar must be lit to grow. XP still teaches.'],
  ['growth_ui.js', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the island\'s old places.</p>', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the desert\'s old places.</p>'],
  ['growth_ui.js', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the island\'s old places.</p>', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the desert\'s old places.</p>'],
];
// and one change to the shared rules file (altar_rules.js barOf), in the desert's copy only (as Mirrormere's): the bar 'stops for the great
// altar' while THIS land's great altar is unlit (levels.json 'land', from glass_levels.json), not while no great altar at
// all is lit (on Mirrormere Home Isle's is already lit, so its copy would read 'as far as the build goes' at level 5)
export const GLASS_RULES = [
  ['altar_rules.js', "last: stopped && !Object.values(st.great || {}).some(Boolean) ? 'great' : stopped ? 'end' : null };",
    "last: stopped && !(st.great || {})[L_().land || 'home'] ? 'great' : stopped ? 'end' : null };   // Altars (Mirrormere, and the Glass Desert's copy): this land's great altar"],
];
export function glassPlugin(EA) {
  const inner = growthPlugin(EA);
  const rel = p => path.relative(EA, p).split(path.sep).join('/');
  return [{
    name: 'altars-glass-rules',
    setup(b) {
      b.onResolve({ filter: /^\.\/data\/[A-Za-z0-9-]+\.json$/ }, (a) => {
        if (rel(a.importer) !== 'rules/data.js') return undefined;
        const name = path.basename(a.path, '.json');
        if (!fs.existsSync(path.join(RULES_DATA, name + '.json'))) throw new Error('missing rules table ' + name);
        return { path: name, namespace: 'glass-rules' };
      });
      b.onLoad({ filter: /.*/, namespace: 'glass-rules' }, (a) => ({ contents: JSON.stringify(glassTable(a.path)), loader: 'json' }));
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]growth_ui\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [f, from, to] of GLASS_WORDS) { if (f !== 'growth_ui.js') continue; const n = s.split(from).length - 1; if (n !== 1) throw new Error('growth_ui.js: expected once, found ' + n + ': ' + from.slice(0, 60)); s = s.replace(from, () => to); }
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]altar_rules\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [, from, to] of GLASS_RULES) { const n = s.split(from).length - 1; if (n !== 1) throw new Error('altar_rules.js: expected once, found ' + n + ': ' + from.slice(0, 60)); s = s.replace(from, () => to); }
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
    },
  }, inner];
}
void HERE;
