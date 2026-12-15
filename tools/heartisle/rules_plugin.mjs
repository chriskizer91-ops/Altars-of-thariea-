// The Heartisle, step 3 (Dec 14, 2026): how the Heartisle's page (build.mjs) and its rules test (tests/heartisle/
// rules_test.mjs) bring in the growing rules WITHOUT changing anything another land's page bundles. Made from Mirrormere's
// tools/mirrormere/rules_plugin.mjs, the same way:
//   - Eleven Altars' rules read their tables as './data/<name>.json'. Here each table is the shared one
//     (game/shared/rules/), then Mirrormere's entries laid over it (game/mirrormere/mere_levels.json, mere_tables.json:
//     only read, so the witches' Mirrormere pieces, gear and spells are known here and a carried save keeps them), then
//     the Heartisle's own (game/heartisle/heart_levels.json, heart_tables.json). A key replaces the same key; objects
//     are merged one level deep. Lands 3 to 10 have no tables yet (not built): what they would add is a gap in the report.
//   - Home Isle's changes to Eleven Altars' growth files (game/shared/growth_patches.mjs) are applied as there (its plugin).
//   - A few words in the shared screens name Home Isle (growth_ui.js); in the Heartisle's copy only they are changed, each
//     found exactly once or the build stops (HEART_WORDS). The same one change to altar_rules.js barOf as Mirrormere's
//     (the bar 'stops for the great altar' while THIS land's great altar is unlit).
import fs from 'fs';
import path from 'path';
import { growthPlugin, REPO, RULES_DATA } from '../home-isle/growth_plugin.mjs';
import { addEarlier } from '../game/earlier_tables.mjs';      // (Dec 15: a carried save keeps every earlier land's items)

const MERE = path.join(REPO, 'game', 'mirrormere'), HEART = path.join(REPO, 'game', 'heartisle');
// each table's layers over the shared one: [folder, file, key in the file (null: the whole file)]
export const OVERLAY = {
  levels: [[MERE, 'mere_levels.json', null], [HEART, 'heart_levels.json', null]],
  items: [[MERE, 'mere_tables.json', 'items'], [HEART, 'heart_tables.json', 'items']],
  gear: [[MERE, 'mere_tables.json', 'gear'], [HEART, 'heart_tables.json', 'gear']],
  abilities: [[MERE, 'mere_tables.json', 'abilities'], [HEART, 'heart_tables.json', 'abilities']],
  recipes: [[MERE, 'mere_tables.json', 'recipes'], [HEART, 'heart_tables.json', 'recipes']],
  foes: [[MERE, 'mere_tables.json', 'foes'], [HEART, 'heart_tables.json', 'foes']],
};
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const merge = (base, add, whole, tag) => {
  const out = { ...base };
  for (const [k, v] of Object.entries(add)) {
    if (k === '_about' && whole) { out['_' + tag] = v; continue; }
    if (k.startsWith('_') && !whole) continue;
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) ? { ...base[k], ...v } : v;
  }
  return out;
};
export function heartTable(name) {
  let out = read(path.join(RULES_DATA, name + '.json'));
  for (const [dir, file, key] of OVERLAY[name] || []) {
    const f = path.join(dir, file); if (!fs.existsSync(f)) continue;
    let add = read(f); if (key) add = add[key] || {};
    out = merge(out, add, key === null, path.basename(dir));
  }
  return addEarlier(name, out, 'heartisle');
}
export const HEART_WORDS = [
  ['growth_ui.js', 'The bar stops at level ${s.level} on Home Isle: the great altar must be lit to grow. XP still teaches.', 'The bar stops at level ${s.level} on the Heartisle: the greatest altar must be lit. XP still teaches.'],
  ['growth_ui.js', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the island\'s old places.</p>', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the keep.</p>'],
  ['growth_ui.js', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the island\'s old places.</p>', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the keep.</p>'],
];
export const HEART_RULES = [
  ['altar_rules.js', "last: stopped && !Object.values(st.great || {}).some(Boolean) ? 'great' : stopped ? 'end' : null };",
    "last: stopped && !(st.great || {})[L_().land || 'home'] ? 'great' : stopped ? 'end' : null };   // Altars (Heartisle): this land's great altar"],
];
const once = (s, from, to, file) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(file + ': expected once, found ' + n + ': ' + from.slice(0, 60)); return s.replace(from, () => to); };
export function heartPlugin(EA) {
  const inner = growthPlugin(EA);
  const rel = p => path.relative(EA, p).split(path.sep).join('/');
  return [{
    name: 'altars-heartisle-rules',
    setup(b) {
      b.onResolve({ filter: /^\.\/data\/[A-Za-z0-9-]+\.json$/ }, (a) => {
        if (rel(a.importer) !== 'rules/data.js') return undefined;
        const name = path.basename(a.path, '.json');
        if (!fs.existsSync(path.join(RULES_DATA, name + '.json'))) throw new Error('missing rules table ' + name);
        return { path: name, namespace: 'heart-rules' };
      });
      b.onLoad({ filter: /.*/, namespace: 'heart-rules' }, (a) => ({ contents: JSON.stringify(heartTable(a.path)), loader: 'json' }));
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]growth_ui\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [, from, to] of HEART_WORDS) s = once(s, from, to, 'growth_ui.js');
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]altar_rules\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [, from, to] of HEART_RULES) s = once(s, from, to, 'altar_rules.js');
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
    },
  }, inner];
}
void HEART;
