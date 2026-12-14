// The Heartisle, step 3 (Dec 14, 2026): which spells are in a witch's chooser on the Heartisle, and where each comes
// from. Mirrormere's mere_spells.js (read its header) with the Heartisle's one castable new spell added: Heartfire Cut
// (Io's blade art, from the First Crescent), cast from the chooser as Mirrormere's Crescent Cut is. Final Bow (Kore's
// blade art) is for the Witching Hour only (the catalog), so it waits for the fights (step 4). The passives are not cast.
// Plain rules, no drawing: used by the page (heart_cast.js) and by the rules test (tests/heartisle/rules_test.mjs).
import { CASTABLE as HOME_CASTABLE, LOOK as HOME_LOOK } from '../home-isle/spell_list.js';

// Home Isle's castable kinds, and 'blade' for Crescent Cut only (CUT_IN_WORLD): Home Isle has no blade move in its
// chooser (its blade is the Blade button near a cursed animal); Crescent Cut has Eleven Altars' own world look (its
// "moon cut", a flying crescent of moonlight), so on Mirrormere it is cast from the chooser like a spell (a call he can
// overrule: the report's "Calls he can overrule")
export const CASTABLE = new Set([...HOME_CASTABLE]);
export const CUT_IN_WORLD = new Set(['crescentCut', 'heartfireCut']);      // Altars (Heartisle): and Heartfire Cut
// which look each castable spell uses here (mere_cast.js draws them), for the report and the tests: Home Isle's, and these
export const LOOK = {
  ...HOME_LOOK,
  crescentBlades: "own (Coven of the Moon Faire's Crescent Blades: moon blades rise round her and fly; 3 in first form, 5 in full)",
  crescentCut: "own (Eleven Altars' moon cut: a crescent of moonlight thrown ahead)",
  undertow: 'nearest: a bolt in Tide (as Home Isle gives Tidewhisper), and the water drawn in where it lands',
  silverleafSalve: "nearest: Io's ring, heal colour (as Home Isle gives Lunar Mend), with silver leaves; one ring in first form, two in full",
  reedbreath: "own (Eleven Altars' Reedbreath: a ring of green light at her feet; under the water, bubbles rise from both witches)",
  heartfireCut: "own (Eleven Altars' moon cut in the First Crescent's ember colours, and a ring of embers at both witches' feet as their light comes back)",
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
// the form she casts it in now: 'first' or 'full' (only for spells whose rules have two forms), else null
export function formNow(R, A, s, who, id) { const a = R.D.abilities[id]; return a && a.forms ? (A.formOf(s, who, id) === 'first' ? 'first' : 'full') : null; }
