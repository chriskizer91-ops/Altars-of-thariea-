// Harvest Downs, step 3 (Dec 14, 2026): which spells are in a witch's chooser on Harvest Downs, and where each comes from.
// Plain rules, no drawing: used by the page (harvest_cast.js) and by the rules test in node (tests/harvest/rules_test.mjs),
// so both see the same list. Mirrormere's list (game/mirrormere/mere_spells.js, read only, not changed) is the start: Home
// Isle's castable kinds and looks, Mirrormere's looks for the spells it teaches (they travel with the witches), the same
// order and the same words for where a spell comes from. Harvest Downs adds the looks of the spells it teaches (LOOK below)
// and Featherfoot, Bogmire Fen's rite spell (Eleven Altars' own field rite, which this page's FieldRites can cast).
// Not in the chooser here (no look on this land, a call he can overrule): Rootway (the Heartwood's linked trees) and Owl's
// Eye (Northwood's own); Thistledown is never cast: once learned it is always on (harvest_play.js THISTLE).
import { CASTABLE as MERE_CASTABLE, CUT_IN_WORLD, LOOK as MERE_LOOK } from '../mirrormere/mere_spells.js';

export const CASTABLE = new Set([...MERE_CASTABLE]);
export { CUT_IN_WORLD };
export const LOOK = {
  ...MERE_LOOK,
  featherfoot: "own (Eleven Altars' Featherfoot: its ring at her feet; soft ground bears her a while)",
  harvestMoon: "own (Coven of the Moon Faire's Harvest Moon: a low gold moon rises behind her and sheaves of light circle Kore; 3 moves in full form)",
  moonsteel: "nearest: Eleven Altars' moon cut (as Crescent Cut), silver, from Io's staff",
  poppySleep: 'nearest: a bolt in Moon (as Home Isle gives Starbolt), red poppy petals drifting down where it lands',
  moonflowerGarden: "nearest: Io's ring, heal colour (as Home Isle gives Lunar Mend), round both witches, with pale flowers opening at their feet; one ring in first form, two in full",
};
const castable = (a, id) => a && (CASTABLE.has(a.kind) || (a.kind === 'blade' && CUT_IN_WORLD.has(id)));
export function spellList(R, A, s, who) {
  const out = [];
  for (const id of [...R.available(s, who), ...A.firstForms(s, who)]) { const a = R.D.abilities[id]; if (castable(a, id) && LOOK[id] && !out.includes(id)) out.push(id); }
  const order = id => { const X = R.D.abilities[id]; return id === 'starbolt' || id === 'jestSparks' ? 0 : X.innate ? 1 : X.kind === 'field' ? 3 : 2; };   // her own bolt first (Home Isle's order)
  return out.sort((a, b) => order(a) - order(b) || R.D.abilities[a].name.localeCompare(R.D.abilities[b].name));
}
export function spellFrom(R, A, s, who, id) {     // where it comes from: for good, from the altar, from what she wears (Home Isle's words)
  if (A.formOf(s, who, id) === 'first') return 'first form';
  if (R.isLearned(s, who, id)) return 'hers for good';
  const t = A.teaching(s, who).find(x => x.id === id); return t && t.from === 'altar' ? 'from the altar' : 'from what she wears';
}
export function formNow(R, A, s, who, id) { const a = R.D.abilities[id]; return a && a.forms ? (A.formOf(s, who, id) === 'first' ? 'first' : 'full') : null; }
