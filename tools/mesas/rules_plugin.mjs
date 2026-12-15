// The Red Mesas, step 3 (Dec 14, 2026): how the Red Mesas' page (build.mjs) and its rules test (tests/mesas/rules_test.mjs)
// bring in the growing rules WITHOUT changing anything another page bundles. Copied from tools/mirrormere/rules_plugin.mjs
// (Mirrormere's, not changed) with the Red Mesas' own tables:
//   - Eleven Altars' rules read their tables as './data/<name>.json'. Here each table is the shared one (game/shared/rules/,
//     read only) with the lands' own entries laid over it, in memory while bundling, in the order a player meets them:
//     Mirrormere's (game/mirrormere/mere_tables.json and mere_levels.json 'bars', READ ONLY: so what the witches carry from
//     Mirrormere is known here) and then the Red Mesas' own (game/mesas/mesas_tables.json, mesas_levels.json). Only the
//     Red Mesas' own levels file sets 'land', 'barStop', 'greatAltars' and 'candleAuto' (Mirrormere's great altar is not
//     this page's). The other lands' files are never written.
//   - Home Isle's changes to Eleven Altars' growth files (game/shared/growth_patches.mjs) are applied as there.
//   - A few words in the shared screens name Home Isle (growth_ui.js): in this copy only they name the Red Mesas
//     (MESAS_WORDS), each found exactly once or the build stops.
//   - One change to the shared rules file in this copy only (altar_rules.js barOf), the same one Mirrormere makes: the bar
//     'stops for the great altar' while THIS land's great altar is unlit (MESAS_RULES).
import fs from 'fs';
import path from 'path';
import { growthPlugin, REPO, RULES_DATA } from '../home-isle/growth_plugin.mjs';
import { addEarlier } from '../game/earlier_tables.mjs';      // (Dec 15: a carried save keeps every earlier land's items)

const LAND = path.join(REPO, 'game', 'mesas'), MERE = path.join(REPO, 'game', 'mirrormere');
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
// the overlays, in order: [file, key inside it (null: the whole file), which keys of a levels file to take (null: all)]
export const OVERLAY = {
  levels: [[path.join(MERE, 'mere_levels.json'), null, ['bars']], [path.join(LAND, 'mesas_levels.json'), null, null]],
  items: [[path.join(MERE, 'mere_tables.json'), 'items'], [path.join(LAND, 'mesas_tables.json'), 'items']],
  gear: [[path.join(MERE, 'mere_tables.json'), 'gear'], [path.join(LAND, 'mesas_tables.json'), 'gear']],
  abilities: [[path.join(MERE, 'mere_tables.json'), 'abilities'], [path.join(LAND, 'mesas_tables.json'), 'abilities']],
  recipes: [[path.join(MERE, 'mere_tables.json'), 'recipes'], [path.join(LAND, 'mesas_tables.json'), 'recipes']],
  // (step 4, wave 2) the foes of the Red Mesas' fights and its animals as the rules see them (mesas_tables.json 'foes')
  foes: [[path.join(LAND, 'mesas_tables.json'), 'foes']],
};
// a key here replaces the same key there; objects are merged one level deep (as Mirrormere's)
function lay(out, add, isLevels) {
  for (const [k, v] of Object.entries(add)) {
    if (k === '_about') { if (isLevels) out['_about_' + (add.land || 'overlay')] = v; continue; }
    if (k.startsWith('_') && !isLevels) continue;
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k]) ? { ...out[k], ...v } : v;
  }
}
export function mesasTable(name) {
  const out = { ...read(path.join(RULES_DATA, name + '.json')) };
  for (const [f, key, keep] of OVERLAY[name] || []) {
    if (!fs.existsSync(f)) continue;
    let add = read(f); if (key) add = add[key] || {};
    if (keep) add = Object.fromEntries(Object.entries(add).filter(([k]) => keep.includes(k)));
    lay(out, add, name === 'levels');
  }
  return addEarlier(name, out, 'mesas');
}
export const MESAS_WORDS = [
  ['growth_ui.js', 'The bar stops at level ${s.level} on Home Isle: the great altar must be lit to grow. XP still teaches.', 'The bar stops at level ${s.level} in the Red Mesas: the great altar must be lit to grow. XP still teaches.'],
  ['growth_ui.js', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the island\'s old places.</p>', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the mesas\' old places.</p>'],
  ['growth_ui.js', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the island\'s old places.</p>', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the mesas\' old places.</p>'],
];
export const MESAS_RULES = [
  ['altar_rules.js', "last: stopped && !Object.values(st.great || {}).some(Boolean) ? 'great' : stopped ? 'end' : null };",
    "last: stopped && !(st.great || {})[L_().land || 'home'] ? 'great' : stopped ? 'end' : null };   // Altars (Red Mesas, as Mirrormere): this land's great altar"],
];
const once = (s, from, to, f) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(f + ': expected once, found ' + n + ': ' + from.slice(0, 60)); return s.replace(from, () => to); };
export function mesasPlugin(EA) {
  const inner = growthPlugin(EA);
  const rel = p => path.relative(EA, p).split(path.sep).join('/');
  return [{
    name: 'altars-mesas-rules',
    setup(b) {
      b.onResolve({ filter: /^\.\/data\/[A-Za-z0-9-]+\.json$/ }, (a) => {
        if (rel(a.importer) !== 'rules/data.js') return undefined;
        const name = path.basename(a.path, '.json');
        if (!fs.existsSync(path.join(RULES_DATA, name + '.json'))) throw new Error('missing rules table ' + name);
        return { path: name, namespace: 'mesas-rules' };
      });
      b.onLoad({ filter: /.*/, namespace: 'mesas-rules' }, (a) => ({ contents: JSON.stringify(mesasTable(a.path)), loader: 'json' }));
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]growth_ui\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [, from, to] of MESAS_WORDS) s = once(s, from, to, 'growth_ui.js');
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]altar_rules\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [, from, to] of MESAS_RULES) s = once(s, from, to, 'altar_rules.js');
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
    },
  }, inner];
}
