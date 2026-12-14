// Harvest Downs, step 3 (Dec 14, 2026): how Harvest Downs' page (build.mjs) and its rules test (tests/harvest/rules_test.mjs)
// bring in the growing rules WITHOUT changing anything another land's page bundles. Copied from Mirrormere's
// (tools/mirrormere/rules_plugin.mjs) with Harvest Downs' names:
//   - Eleven Altars' rules read their tables as './data/<name>.json'. Here each table is the shared one (game/shared/rules/)
//     with Mirrormere's entries laid over it (game/mirrormere/mere_tables.json, read only: what a player carries here from
//     Mirrormere, such as the Reed Necklace, must still be known, or loading the carried save would drop it), then Harvest
//     Downs' own over both: levels.json + game/harvest/harvest_levels.json; items, gear, abilities, recipes +
//     game/harvest/harvest_tables.json. All made in memory while bundling; the shared and Mirrormere files are only read.
//     Bogmire Fen's, the Heartwood's and Northwood's tables (the lands between, built at the same time by others) are laid
//     between Mirrormere's and Harvest Downs' when they are there (BETWEEN), so a save carried in from Northwood keeps
//     what it names; Harvest Downs' own entries win where an id is the same.
//   - Home Isle's changes to Eleven Altars' growth files (game/shared/growth_patches.mjs) are applied as there.
//   - The few words in the shared screens that name a land (growth_ui.js) name Harvest Downs in this copy (HARVEST_WORDS),
//     and the bar's stop reads this land's great altar (HARVEST_RULES), as Mirrormere's copy does.
import fs from 'fs';
import path from 'path';
import { growthPlugin, REPO, RULES_DATA } from '../home-isle/growth_plugin.mjs';

const LAND = path.join(REPO, 'game', 'harvest'), MERE = path.join(REPO, 'game', 'mirrormere');
export const OVERLAY = { levels: ['harvest_levels.json', null], items: ['harvest_tables.json', 'items'], gear: ['harvest_tables.json', 'gear'], abilities: ['harvest_tables.json', 'abilities'], recipes: ['harvest_tables.json', 'recipes'], foes: ['harvest_tables.json', 'foes'] };      // (foes: step 4)
// Mirrormere's own entries (read only), under Harvest Downs': only the four tables a carried save can name
const MERE_OVERLAY = { items: 'items', gear: 'gear', abilities: 'abilities', recipes: 'recipes' };
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
// the lands between Mirrormere and Harvest Downs (being built at the same time by other builders; read only). Their
// entries are laid under Harvest Downs' own, so a save carried in from Northwood keeps what it names. HARVEST_BETWEEN=0
// leaves them out (the rules test checks the tables both ways)
export const BETWEEN = ['game/bogmire/bog_tables.json', 'game/heartwood/hw_tables.json', 'game/northwood/north_tables.json'];
export const USED = new Set();
function lay(out, base, add, aboutKey) {
  for (const [k, v] of Object.entries(add)) {
    if (k === '_about') { if (aboutKey) out[aboutKey] = v; continue; }
    if (k.startsWith('_')) continue;
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) ? { ...base[k], ...v } : v;
  }
  return out;
}
// a shared table with Mirrormere's and then Harvest Downs' entries over it (a key replaces the same key; objects merged one level deep)
export function harvestTable(name) {
  let out = read(path.join(RULES_DATA, name + '.json'));
  const m = MERE_OVERLAY[name]; if (m && fs.existsSync(path.join(MERE, 'mere_tables.json'))) out = lay({ ...out }, out, read(path.join(MERE, 'mere_tables.json'))[m] || {}, null);
  // the lands between (read only, each only if its table is there and reads): what a player carries in from them
  if (m && process.env.HARVEST_BETWEEN !== '0') for (const f of BETWEEN) { const p = path.join(REPO, f); let t = null; try { t = read(p); } catch (_) { t = null; } if (t && t[m]) { out = lay({ ...out }, out, t[m], null); USED.add(f); } }
  const o = OVERLAY[name]; if (!o) return out;
  let add = read(path.join(LAND, o[0])); if (o[1]) add = add[o[1]] || {};
  return lay({ ...out }, out, add, o[1] === null ? '_harvest' : null);
}
// Harvest Downs' words for the shared screens (growth_ui.js), each found exactly once
export const HARVEST_WORDS = [
  ['growth_ui.js', 'The bar stops at level ${s.level} on Home Isle: the great altar must be lit to grow. XP still teaches.', 'The bar stops at level ${s.level} on Harvest Downs: the great altar must be lit to grow. XP still teaches.'],
  ['growth_ui.js', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the island\'s old places.</p>', '<p class="gr-sub">None yet. Pieces wait at the camp altars and in the vale\'s old places.</p>'],
  ['growth_ui.js', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the island\'s old places.</p>', '<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the vale\'s old places.</p>'],
];
// Mirrormere's change to the shared rules file (altar_rules.js barOf), the same here: the bar stops for THIS land's great altar
export const HARVEST_RULES = [
  ['altar_rules.js', "last: stopped && !Object.values(st.great || {}).some(Boolean) ? 'great' : stopped ? 'end' : null };",
    "last: stopped && !(st.great || {})[L_().land || 'home'] ? 'great' : stopped ? 'end' : null };   // Altars (Harvest Downs, as Mirrormere): this land's great altar"],
];
const once = (s, from, to, f) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(f + ': expected once, found ' + n + ': ' + from.slice(0, 60)); return s.replace(from, () => to); };
export function harvestPlugin(EA) {
  const inner = growthPlugin(EA);
  const rel = p => path.relative(EA, p).split(path.sep).join('/');
  return [{
    name: 'altars-harvest-rules',
    setup(b) {
      b.onResolve({ filter: /^\.\/data\/[A-Za-z0-9-]+\.json$/ }, (a) => {
        if (rel(a.importer) !== 'rules/data.js') return undefined;
        const name = path.basename(a.path, '.json');
        if (!fs.existsSync(path.join(RULES_DATA, name + '.json'))) throw new Error('missing rules table ' + name);
        return { path: name, namespace: 'harvest-rules' };
      });
      b.onLoad({ filter: /.*/, namespace: 'harvest-rules' }, (a) => ({ contents: JSON.stringify(harvestTable(a.path)), loader: 'json' }));
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]growth_ui\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8'); for (const [, from, to] of HARVEST_WORDS) s = once(s, from, to, 'growth_ui.js');
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]altar_rules\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8'); for (const [, from, to] of HARVEST_RULES) s = once(s, from, to, 'altar_rules.js');
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
    },
  }, inner];
}
