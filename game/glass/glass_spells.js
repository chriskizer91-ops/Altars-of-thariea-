// The Glass Desert, step 3 (Dec 14, 2026): which spells are in a witch's chooser in the desert, and where each comes from.
// Plain rules, no drawing: used by the page (glass_cast.js) and by the rules test in node (tests/glass/rules_test.mjs), so
// both see the same list. Copied from Mirrormere's mere_spells.js (not changed), which starts from Home Isle's own list
// (game/home-isle/spell_list.js, read only): the same kinds are castable, the same order, the same words for where a spell
// comes from. The desert adds the looks of the spells it teaches or lends (LOOK below). (For step 5: one shared list.)
import { CASTABLE as HOME_CASTABLE, LOOK as HOME_LOOK } from '../home-isle/spell_list.js';

// Home Isle's castable kinds, and 'blade' for Shardstep (and Mirrormere's Crescent Cut) only (CUT_IN_WORLD), as Mirrormere casts its Crescent Cut from the
// chooser: Shardstep has a world look here (a dash through the air in a spray of glass), a call he can overrule
export const CASTABLE = new Set([...HOME_CASTABLE]);
export const CUT_IN_WORLD = new Set(['shardstep', 'crescentCut']);
export const LOOK = {
  ...HOME_LOOK,
  // Mirrormere's spells a carried save may hold, drawn as Mirrormere draws them (copied from mere_spells.js LOOK; glass_cast.js
  // copies their drawing). Reedbreath is left out: there is no water here to breathe under (a call he can overrule)
  crescentBlades: "own (Coven of the Moon Faire's Crescent Blades: moon blades rise round her and fly; 3 in first form, 5 in full)",
  crescentCut: "own (Eleven Altars' moon cut: a crescent of moonlight thrown ahead)",
  undertow: 'nearest: a bolt in Tide (as Home Isle gives Tidewhisper), and the dust drawn in where it lands',
  silverleafSalve: "nearest: Io's ring, heal colour (as Home Isle gives Lunar Mend), with silver leaves; one ring in first form, two in full",
  glasswind: "own: a cone of glass sand blown ahead of her (the catalog's 'a storm of glass sand in a cone'), in Gale colours",
  brassFlare: "nearest: Io's ring in Ember colours, a burst of sunlight round her (Eleven Altars: 'hits all around her')",
  shardstep: "own: a dash ahead through a spray of glass shards (Eleven Altars: 'a dash through a line of foes')",
  sandglass: "own: a ring of gold sand that falls upward round her; for 6 seconds (9 with Starwise) the wind, the sand and the hourglasses run at a third",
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
