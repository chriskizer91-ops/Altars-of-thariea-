// The Red Mesas: which spells are in a witch's chooser and her fight menu here (Dec 21, 2026: one list for every land,
// game/shared/spell_list.js; the thirteen spells that grow). What this land adds: the travel spells it draws, and how.
import { makeList } from '../shared/spell_list.js';
export const { LOOK, spellList, fightList, spellFrom, formNow, knows } = makeList({ look: {
  lanternSight: "own",
  windcall: "own",
  moonstep: "own",
  threadbridge: "own",
  starfold: "own",
  vinecall: "own",
  reedbreath: "own (Eleven Altars' Reedbreath: a ring of green light at her feet; under the water, bubbles rise from both witches)",
  stonesong: "own (new here: Eleven Altars has no Stonesong): a stair of stone ledges steps out of the cliff she faces, for 40 seconds",
} });
