// The Red Mesas, step 3 (Dec 14, 2026): which spells are in a witch's chooser here, and where each comes from. Plain
// rules, no drawing: used by the page (mesas_cast.js) and by the rules test in node (tests/mesas/rules_test.mjs). Mirrormere's
// list (game/mirrormere/mere_spells.js, copied here as it was on Dec 14, so later work on Mirrormere cannot change the Red
// Mesas; itself on Home Isle's spell_list.js, imported and not changed) is the start, so the spells the witches carry from
// there keep their looks; the Red Mesas add the looks of the spells this land teaches.
import { CASTABLE as HOME_CASTABLE, LOOK as HOME_LOOK } from '../home-isle/spell_list.js';
// (Mirrormere's) Home Isle's castable kinds, and 'blade' for Crescent Cut only (its world look: a crescent of moonlight)
export const CASTABLE = new Set([...HOME_CASTABLE]);
export const CUT_IN_WORLD = new Set(['crescentCut']);
const MERE_LOOK = {
  ...HOME_LOOK,
  crescentBlades: "own (Coven of the Moon Faire's Crescent Blades: moon blades rise round her and fly; 3 in first form, 5 in full)",
  crescentCut: "own (Eleven Altars' moon cut: a crescent of moonlight thrown ahead)",
  undertow: 'nearest: a bolt in Tide (as Home Isle gives Tidewhisper), and the water drawn in where it lands',
  silverleafSalve: "nearest: Io's ring, heal colour (as Home Isle gives Lunar Mend), with silver leaves; one ring in first form, two in full",
  reedbreath: "own (Eleven Altars' Reedbreath: a ring of green light at her feet; under the water, bubbles rise from both witches)",
};
export const LOOK = {
  ...MERE_LOOK,
  brassFlare: "own: a burst of sunlight all round her (the catalog: 'A burst of sunlight that hits all around her'): two rings in Ember's colours and a shower of sparks",
  hollowmark: "nearest: a bolt in Hollow (as Home Isle gives a spell with no world look of its own)",
  stonesong: "own (new here: Eleven Altars has no Stonesong): a stair of stone ledges steps out of the cliff she faces, for 40 seconds",
};
const castable = (a, id) => a && (CASTABLE.has(a.kind) || (a.kind === 'blade' && CUT_IN_WORLD.has(id)));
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
