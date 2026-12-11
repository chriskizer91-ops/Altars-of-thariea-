// Home Isle (Dec 11, 2026): which spells are in her chooser and her fight menu, and where each comes from. Plain rules, no
// drawing: used by the page (isle_cast.js, isle_fight.js) and by the virtual play testers in node, so both see the same menu.
export const CASTABLE = new Set(['spell', 'heal', 'action', 'field']);
// which look each castable spell uses here (isle_cast.js draws them), for the report and the tests
export const LOOK = { starbolt: 'own (Starbolt)', jestSparks: 'own (Jest Sparks)', mirage: "own (Kore's special)", lanternSight: 'own', windcall: 'own', moonstep: 'own', threadbridge: 'own', starfold: 'own', vinecall: 'own',
  emberleaf: 'nearest: a bolt in Ember', tidewhisper: 'nearest: a bolt in Tide', rootsnare: 'nearest: a bolt in Root', galeKnot: 'nearest: a bolt in Gale', moonwell: "nearest: Io's ring, heal colour", lunarMend: "nearest: Io's ring, heal colour", brambleCradle: "nearest: Io's ring, leaf colour" };
export function spellList(R, A, s, who) {
  const out = [];
  for (const id of [...R.available(s, who), ...A.firstForms(s, who)]) { const a = R.D.abilities[id]; if (a && CASTABLE.has(a.kind) && LOOK[id] && !out.includes(id)) out.push(id); }
  const order = id => { const X = R.D.abilities[id]; return id === 'starbolt' || id === 'jestSparks' ? 0 : X.innate ? 1 : X.kind === 'field' ? 3 : 2; };   // her own bolt first
  return out.sort((a, b) => order(a) - order(b) || R.D.abilities[a].name.localeCompare(R.D.abilities[b].name));
}
export function spellFrom(R, A, s, who, id) {     // where it comes from: for good, from the altar, from what she wears
  if (A.formOf(s, who, id) === 'first') return 'first form';
  if (R.isLearned(s, who, id)) return 'hers for good';
  const t = A.teaching(s, who).find(x => x.id === id); return t && t.from === 'altar' ? 'from the altar' : 'from what she wears';
}
