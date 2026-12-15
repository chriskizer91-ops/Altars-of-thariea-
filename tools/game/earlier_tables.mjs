// earlier_tables.mjs (Dec 15, 2026): the whole game carries one save from land to land (game/shared/journey.js), and the
// shared rules drop any item, gear, spell or weaving id their tables don't know (altar_rules.js load). So each land's page
// must know every earlier land's own entries. This adds them to a table, READ ONLY, and only where the key is missing:
// the land's own entries always win. Used by the rules plugins of lands that did not already do this (Northwood, the Red
// Mesas, the Heartisle); Glass's own rules_plugin.mjs does the same thing its own way.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const ORDER = [['mirrormere', 'mere_tables.json'], ['bogmire', 'bog_tables.json'], ['heartwood', 'hw_tables.json'], ['northwood', 'north_tables.json'], ['harvest', 'harvest_tables.json'], ['stormwall', 'storm_tables.json'], ['frostcrown', 'frost_tables.json'], ['mesas', 'mesas_tables.json'], ['glass', 'glass_tables.json'], ['heartisle', 'heart_tables.json']];
const KINDS = ['items', 'gear', 'abilities', 'recipes'];
export function addEarlier(name, out, land) {
  if (!KINDS.includes(name)) return out;
  for (const [l, file] of ORDER) {
    if (l === land) break;
    let t; try { t = JSON.parse(fs.readFileSync(path.join(REPO, 'game', l, file), 'utf8')); } catch (_) { continue; }
    for (const [k, v] of Object.entries(t[name] || {})) if (!k.startsWith('_') && !(k in out)) out[k] = v;
  }
  return out;
}
