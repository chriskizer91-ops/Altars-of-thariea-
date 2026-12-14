// The Stormwall, step 3 (Dec 14, 2026): which spells are in a witch's chooser on the Stormwall, and where each comes from.
// Plain rules, no drawing (storm_cast.js and tests/stormwall/rules_test.mjs). Mirrormere's list (game/mirrormere/
// mere_spells.js, read only) is the start, as it was Home Isle's: the same kinds are castable, in the same order, with the
// same words. The Stormwall adds the looks of the spells it teaches. Spells taught in the lands between (Bogmire Fen to
// Harvest Downs) that have no look here are left out of the chooser (they are still learned and kept): step 5 makes one
// shared list for every land (a gap for the report). Thistledown and Ivyhold are always on, never cast: not in the list.
import { CASTABLE, CUT_IN_WORLD, LOOK as MERE_LOOK } from '../mirrormere/mere_spells.js';
export { CASTABLE, CUT_IN_WORLD };
export const LOOK = {
  ...MERE_LOOK,
  spindrift: 'nearest: a bolt in Tide (as Home Isle gives Tidewhisper), and a spray where it lands',
  squall: "nearest: Kore's ring in Gale colour (a burst of wind round her)",
};
const castable = (a, id) => a && (CASTABLE.has(a.kind) || (a.kind === 'blade' && CUT_IN_WORLD.has(id))) && !a.always;
export function spellList(R, A, s, who) {
  const out = [];
  for (const id of [...R.available(s, who), ...A.firstForms(s, who)]) { const a = R.D.abilities[id]; if (castable(a, id) && LOOK[id] && !out.includes(id)) out.push(id); }
  const order = id => { const X = R.D.abilities[id]; return id === 'starbolt' || id === 'jestSparks' ? 0 : X.innate ? 1 : X.kind === 'field' ? 3 : 2; };
  return out.sort((a, b) => order(a) - order(b) || R.D.abilities[a].name.localeCompare(R.D.abilities[b].name));
}
export function spellFrom(R, A, s, who, id) {
  if (A.formOf(s, who, id) === 'first') return 'first form';
  if (R.isLearned(s, who, id)) return 'hers for good';
  const t = A.teaching(s, who).find(x => x.id === id); return t && t.from === 'altar' ? 'from the altar' : 'from what she wears';
}
export function formNow(R, A, s, who, id) { const a = R.D.abilities[id]; return a && a.forms ? (A.formOf(s, who, id) === 'first' ? 'first' : 'full') : null; }
// always-on movement abilities (Thistledown, carried from Harvest Downs; Ivyhold, the Lamp Room's), and Skylark's glide
export const knows = (s, id) => ['io', 'kore'].some(w => (s.witches[w].learned || []).includes(id));
