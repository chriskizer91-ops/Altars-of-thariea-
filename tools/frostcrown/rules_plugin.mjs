// Frostcrown Peaks, step 3 (Dec 14, 2026): how Frostcrown's page (build.mjs), its arrival (arrive.mjs) and its rules tests
// (tests/frostcrown/rules_test.mjs) bring in the growing rules WITHOUT changing anything another land's page bundles.
// Copied from the Stormwall's tools/stormwall/rules_plugin.mjs (read only, not changed; made there from Bogmire's) and
// changed only for Frostcrown: the Stormwall is one more land before it, the words name Frostcrown Peaks.
//   - Each table is the shared one (game/shared/rules/), then each earlier land's own entries in the order the witches
//     came through them (they carry those lands' pieces, gear and learned abilities in), then Frostcrown's: levels.json
//     + each land's *_levels.json + frost_levels.json; items, gear, abilities, recipes, foes + each land's *_tables.json +
//     frost_tables.json. Made in memory while bundling; every other land's file is only read. The other lands are being
//     built at the same time as this one: a land's file that is not there (or not whole JSON) when the page is built is
//     left out, and the build says which (LAYERS_USED). frost_levels.json's _standIns fill a level's bar only where no
//     land's file sets it.
//   - Home Isle's changes to Eleven Altars' growth files (game/shared/growth_patches.mjs) are applied as there (its plugin,
//     used unchanged after this one).
//   - A few words in the shared screens name Home Isle (growth_ui.js): changed in Frostcrown's copy only, each found
//     exactly once or the build stops (FROST_WORDS), as the other lands do for their own.
//   - barOf in the shared altar_rules.js: Mirrormere's one change (the bar "stops for the great altar" while THIS land's
//     great altar is unlit), in Frostcrown's copy only.
import fs from 'fs';
import path from 'path';
import { growthPlugin, REPO, RULES_DATA } from '../home-isle/growth_plugin.mjs';

const G = d => path.join(REPO, 'game', d);
// the lands before Frostcrown, in order; each may have a levels file, a tables file, or both
export const EARLIER = [
  { land: 'mirrormere', dir: G('mirrormere'), levels: 'mere_levels.json', tables: 'mere_tables.json' },
  { land: 'bogmire', dir: G('bogmire'), levels: 'bog_levels.json', tables: 'bog_tables.json' },
  { land: 'heartwood', dir: G('heartwood'), levels: 'hw_levels.json', tables: 'hw_tables.json' },
  { land: 'northwood', dir: G('northwood'), levels: 'north_levels.json', tables: 'north_tables.json' },
  { land: 'harvest', dir: G('harvest'), levels: 'harvest_levels.json', tables: 'harvest_tables.json' },
  { land: 'stormwall', dir: G('stormwall'), levels: 'storm_levels.json', tables: 'storm_tables.json' },
];
export const FROST = { land: 'frostcrown', dir: G('frostcrown'), levels: 'frost_levels.json', tables: 'frost_tables.json' };
const TABLES = ['items', 'gear', 'abilities', 'recipes', 'foes'];
const tryRead = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return undefined; } };
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
export const LAYERS_USED = {};
export function layersNow(list = [...EARLIER, FROST]) {
  return list.map(L => { const lv = L.levels && tryRead(path.join(L.dir, L.levels)), tb = L.tables && tryRead(path.join(L.dir, L.tables));
    LAYERS_USED[L.land] = { levels: lv ? L.levels : null, tables: tb ? L.tables : null }; return { ...L, lv, tb }; });
}
const merge = (out, add, skip) => {
  for (const [k, v] of Object.entries(add || {})) {
    if (skip(k)) continue;
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k]) ? { ...out[k], ...v } : v;
  }
};
// a shared table with the lands' entries over it: a key there replaces the same key; objects are merged one level deep
export function frostTable(name, layers = layersNow()) {
  const out = read(path.join(RULES_DATA, name + '.json'));
  if (name !== 'levels' && !TABLES.includes(name)) return out;
  for (const L of layers) {
    if (name === 'levels') { if (!L.lv) continue; out['_' + L.land] = L.lv._about; merge(out, L.lv, k => k === '_about' || k === '_standIns'); }
    else if (L.tb) merge(out, L.tb[name], k => k.startsWith('_'));
  }
  if (name === 'levels') { const S = (layers.find(L => L.land === 'frostcrown') || {}).lv; const fill = S && S._standIns && S._standIns.bars;
    if (fill) { out._standInsUsed = []; for (const [k, v] of Object.entries(fill)) if (!k.startsWith('_') && typeof out.bars[k] !== 'number') { out.bars[k] = v; out._standInsUsed.push(k); } } }
  return out;
}
export const FROST_WORDS = [
  ['growth_ui.js', 'The bar stops at level ${s.level} on Home Isle: the great altar must be lit to grow. XP still teaches.', 'The bar stops at level ${s.level} on Frostcrown Peaks: the great altar must be lit to grow. XP still teaches.'],
  ['growth_ui.js', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the island\'s old places.</p>', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the peaks\' old places.</p>'],
  ['growth_ui.js', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the island\'s old places.</p>', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the peaks\' old places.</p>'],
];
export const FROST_RULES = [
  ['altar_rules.js', "last: stopped && !Object.values(st.great || {}).some(Boolean) ? 'great' : stopped ? 'end' : null };",
    "last: stopped && !(st.great || {})[L_().land || 'home'] ? 'great' : stopped ? 'end' : null };   // Altars (Frostcrown, as Mirrormere): this land's great altar"],
];
const once = (s, from, to, file) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(file + ': expected once, found ' + n + ': ' + from.slice(0, 60)); return s.replace(from, () => to); };
// opts.layers: which lands' files to lay over the shared tables (default: every earlier land's that is there, then
// Frostcrown's)
export function frostRulesPlugin(EA, opts = {}) {
  const inner = growthPlugin(EA);
  const rel = p => path.relative(EA, p).split(path.sep).join('/');
  let layers = null;
  return [{
    name: 'altars-frostcrown-rules',
    setup(b) {
      b.onStart(() => { layers = layersNow(opts.layers); });
      b.onResolve({ filter: /^\.\/data\/[A-Za-z0-9-]+\.json$/ }, (a) => {
        if (rel(a.importer) !== 'rules/data.js') return undefined;
        const name = path.basename(a.path, '.json');
        if (!fs.existsSync(path.join(RULES_DATA, name + '.json'))) throw new Error('missing rules table ' + name);
        return { path: name, namespace: 'frost-rules' };
      });
      b.onLoad({ filter: /.*/, namespace: 'frost-rules' }, (a) => ({ contents: JSON.stringify(frostTable(a.path, layers)), loader: 'json' }));
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]growth_ui\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [f, from, to] of FROST_WORDS) if (f === 'growth_ui.js') s = once(s, from, to, f);
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]altar_rules\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [f, from, to] of FROST_RULES) s = once(s, from, to, f);
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
    },
  }, inner];
}
