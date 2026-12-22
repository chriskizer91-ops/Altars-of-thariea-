// The Glass Desert: which spells are in a witch's chooser and her fight menu here (Dec 21, 2026: one list for every land,
// game/shared/spell_list.js; the thirteen spells that grow). What this land adds: the travel spells it draws, and how,
// and which of them does something in its staged fights.
import { makeList } from '../shared/spell_list.js';
export const { LOOK, spellList, fightList, spellFrom, formNow, knows } = makeList({ look: {
  lanternSight: "own",
  windcall: "own",
  moonstep: "own",
  threadbridge: "own",
  starfold: "own",
  vinecall: "own",
  sandglass: "own: a ring of gold sand that falls upward round her; for 6 seconds (9 with Starwise) the wind, the sand and the hourglasses run at a third",
}, inFight: ['sandglass'] });
