// The Heartwood: which spells are in a witch's chooser and her fight menu here (Dec 21, 2026: one list for every land,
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
  featherfoot: "own (Eleven Altars' Featherfoot: a ring of pale light at her feet; while it lasts, pale motes where she steps)",
  rootway: "own (Eleven Altars' Rootway: at the foot of a glowing Rootway tree, choose where to come up; both witches go)",
} });
