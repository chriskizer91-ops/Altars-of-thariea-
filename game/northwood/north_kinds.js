// Northwood, step 4 (Dec 14, 2026): Northwood's own animals for Eleven Altars' shared chapter code (chapter/beasts.js
// takes a place's own kinds, o.kinds, in the same shape as its KINDS table; the Heartwood's are chapter/heartwood/kinds.js).
// Eleven Altars has no Northwood chapter yet, so these rows are new. The models are the creatures session's own
// (creatures2 catalog.js, '5. Northwood': lynx, pinewolf, raven, nightwing, boar_north, marten_north), not changed.
// Every number is a PROPOSAL, sized from the Heartwood's rows (the land before; the witches arrive at level 10):
//   - the pine wolf: a little more than the Heartwood's red deer (it hunts in packs: 'the pack comes all at once')
//   - the lynx: hits like a stag, quick to pounce ('it pounces out of the dark between the trunks')
//   - the raven: the tawny owl's numbers, on the ground ('walking the forest floor'; 'a tumbling pair')
//   - the wild boar and the pine marten: the Heartwood's own rows (the same models, the catalog says 'reuse')
//   - Nightwing, the great owl: the Elder Hart's size of curse ('the great beast: she sweeps silently out of the dark and is
//     never hurt. Dodge the swoop, hold her, calm her'); she stays near the frozen waterfall (leash)
// The freed lines are the catalog's own words (its 'thanks') where it has them.
export const NORTH_KINDS = {
  pinewolf: { name: 'pine wolf', R: 0.4, L: 1.0, top: 0.9, walk: 1.8, run: 9.0, sight: 36, fov: 2.4, reach: 2.8, windup: 0.5, dash: 14, dashT: 0.4, dmg: 14, curse: 80, ground: 'land' },
  lynx: { name: 'lynx', R: 0.35, L: 0.9, top: 0.75, walk: 1.5, run: 8.5, sight: 32, fov: 2.6, reach: 4.2, windup: 0.45, dash: 16, dashT: 0.45, dmg: 20, curse: 110, ground: 'land' },
  raven: { name: 'raven', R: 0.18, L: 0.35, top: 0.4, walk: 1.2, run: 8.5, sight: 28, fov: 3.4, reach: 4.0, windup: 0.4, dash: 14, dashT: 0.4, dmg: 8, curse: 40, ground: 'land' },
  boar_north: { name: 'wild boar', R: 0.45, L: 1.0, top: 0.95, walk: 1.5, run: 8.5, sight: 30, fov: 2.2, reach: 3.0, windup: 0.6, dash: 15, dashT: 0.5, dmg: 16, curse: 85, ground: 'land' },
  marten_north: { name: 'pine marten', R: 0.15, L: 0.45, top: 0.35, walk: 2, run: 10, sight: 24, fov: 2.6, reach: 2.0, windup: 0.3, dash: 13, dashT: 0.3, dmg: 8, curse: 45, ground: 'land' },
  nightwing: { name: 'Nightwing, the great owl', great: true, R: 1.6, L: 2.4, top: 6.5, walk: 1.2, run: 5, sight: 54, fov: 3.2, reach: 7, windup: 0.85, dash: 14, dashT: 0.7, dmg: 24, curse: 900, ground: 'land', leash: 28,
    freedLine: 'Nightwing is herself again. She opens her wings like a cloak and bows her great head.' },
};
