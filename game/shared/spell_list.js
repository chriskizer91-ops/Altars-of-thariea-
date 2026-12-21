// Which spells are in a witch's chooser in the world and in her fight menu, one list for every land (Dec 21, 2026: the
// thirteen spells that grow, spells.json). Plain rules, no drawing: used by the pages (<land>_cast.js, <land>_fight.js)
// and by the pretend players in node, so all see the same menu. Each land's own <land>_spells.js names its travel spells.
import { stepOf, stepWords } from './spell_rules.js';

// a land's list: opts.look: the travel spells this land draws (id: how); opts.inFight: those that do something in its fights
export function makeList({ look = {}, inFight = [] } = {}) {
  const LOOK = { ...look };
  // in the world: her spells that need no staged fight (not her great rituals), then her travel spells
  function spellList(R, A, s, who) {
    const S = R.D.spells.spells, own = Object.keys(S).filter(id => S[id].who === who && R.D.abilities[id].kind !== 'great' && stepOf(R, s, who, id));
    const field = R.available(s, who).filter(id => R.D.abilities[id] && R.D.abilities[id].kind === 'field' && LOOK[id]).sort((a, b) => R.D.abilities[a].name.localeCompare(R.D.abilities[b].name));
    return [...own, ...field];
  }
  // in a staged fight: her spells and Envoi; a travel spell only where it does something there (Ember-in-Hand, Sandglass).
  // Her great ritual is added by the fight itself, against a great beastie
  function fightList(R, A, s, who) {
    const S = R.D.spells.spells, own = Object.keys(S).filter(id => S[id].who === who && (R.D.abilities[id].kind !== 'great' || S[id].once) && stepOf(R, s, who, id));
    return [...own, ...inFight.filter(id => R.available(s, who).includes(id))];
  }
  // the small words under a spell's name: how strong it is now, or where a travel spell comes from
  function spellFrom(R, A, s, who, id) {
    const w = stepWords(R, s, who, id); if (w) return (w.of > 1 ? '●'.repeat(w.step) + '○'.repeat(w.of - w.step) + ' ' : '') + w.says;
    if (R.isLearned(s, who, id)) return 'hers for good';
    const t = A.teaching(s, who).find(x => x.id === id); return t && t.from === 'altar' ? 'from the altar' : 'from what she wears';
  }
  const formNow = (R, A, s, who, id) => stepOf(R, s, who, id) || null;
  return { LOOK, spellList, fightList, spellFrom, formNow, knows: (s, id) => ['io', 'kore'].some(w => (s.witches[w].learned || []).includes(id)) };
}
