// The Heartwood, step 3 (Dec 14, 2026): which spells are in a witch's chooser in the Heartwood, and where each comes from.
// Made from Bogmire's bog_spells.js (read only, not changed), which is Mirrormere's mere_spells.js with the fen's spells:
// the same list, the same order, the same words, and the Heartwood's own looks below.
// Plain rules, no drawing: used by the page (hw_cast.js) and by the rules test in node (tests/heartwood/rules_test.mjs),
// so both see the same list.
import { CASTABLE as BOG_CASTABLE, CUT_IN_WORLD as BOG_CUT, LOOK as BOG_LOOK } from '../bogmire/bog_spells.js';

export const CASTABLE = new Set([...BOG_CASTABLE]);
export const CUT_IN_WORLD = new Set([...BOG_CUT]);
// which look each castable spell uses here (hw_cast.js draws them): Bogmire's, and these
export const LOOK = {
  ...BOG_LOOK,
  // the Heartwood's
  bramblewhip: 'nearest: a bolt in Root (as Home Isle gives a spell with no world look of its own)',
  rootboundReturn: "nearest: Io's ring, heal colour (as Home Isle gives Lunar Mend), with green roots; a fainted witch beside her gets up",
  rootway: "own (Eleven Altars' Rootway: at the foot of a glowing Rootway tree, choose where to come up; both witches go)",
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
