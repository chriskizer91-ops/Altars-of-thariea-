# Plan for the second land: Mirrormere (a proposal, Dec 11, 2026, night)

Written by the coordinator of the fresh session Christopher started after the handoff. **Nothing is built from this
until he says so.** Everything here is a proposal except where his words are quoted in `docs/decisions.md`. Facts about
Mirrormere are from Eleven Altars' own notes (`docs/lore/2-chapters.md`, `3-places.md`, `5-encounters.md`) and files,
read at commit `a04b5ed`; the coordinator read the notes and file lists, and did not open each model.

## Why Mirrormere is next

It is land 2 in the level plan (`docs/catalog/10-level-plan.csv`): levels 4 and 5, and **the first gate** ("Gate 1: two
sub-bosses, then a boss") falls at its end. Home Isle's great altar already gives level 4, "the first level of the next
land". In Eleven Altars' story it is the land that went dark most recently (about fifty years), so it is the gentlest
after home.

## What Mirrormere is (facts from Eleven Altars)

A round lake in a pine-ringed crater on the mainland, so still it was called the Mirror. The great altar stands half
sunk on an island in the middle: the dais under a hand's depth of water, the arch out of the lake, pale green stone,
water lilies, shell and pearl. A fishing village and a moon-watchers' lodge stood on the shore; the lodge's jetties
still reach into the water. The lake holds two moons: Auros, and one that is not in the sky.

Eleven Altars already has all of this built and played as its Chapter II, "Moonlight in the Mere":

| What | In Eleven Altars | Model |
|---|---|---|
| The land | the crater and lake cut from his map (`regions/mirrormere.js`), 3.7 km square at true size | yes |
| Places | the moon-watchers' lodge, the long jetties, the drowned village, the rim's lookout cairns, the Pearl Spring, the Heron Queen's nest | yes, each baked from a detailed sculpt and painted from his photos |
| The drowned island and great altar | `chapter/mirrormere/island.js` | yes |
| Animals to calm | grey heron, otter, lake elk (cow and bull), pike, dragonfly | yes, each with a cursed and a freed look |
| Great beast | Stillwater, the Heron Queen (calmed, never hurt) | yes |
| Beasties (the Gnaw) | snarls wearing fishing floats and lures; mirrorlings (the heron's, the otter's) | yes |
| Great beastie | the False Moon: a second moon in the lake; it pulls every beast on the shore toward the water; it is cut loose in three parts | yes |
| The rite | the Rite of the Still Mere: turn three standing stones on the shore until their reflections spell the star on the dais | yes |
| What the rite teaches | Reedbreath: breathe and swim under water (the drowned village) | yes |

From this game's catalog, for levels 4 and 5: gear Heron-Bill Knife, Reed Necklace, Pearl-Shell Bangle, Tide Crescent
(all four have models); seven spells and abilities to learn (Crescent Blades, Crescent Cut, Stillwater, Undertow,
Lamp-Keeper, Silverleaf Salve, Tide Ward). The altar holds 6 and then 7 pieces, with 4 and then 5 candles: the first
candle clusters (his 2 and 3 drip-candle models are already in the page's files).

**Not modeled:** Mirrormere's four named altar pieces (Pearls, Water lilies, Lily-pad jar, Heron skull). Each needs a
picture from him first (`docs/catalog/9-pictures-needed.csv`).

## The steps (each ends in one page to test on the Pixel and the MSI, as Home Isle's did)

1. **The land to walk.** The crater, the lake and the island cut from his map at one third, with Home Isle's look
   (Look A trees, half grass, one wind), water to wade and swim, the wind as its wall. Opus 5.5, high effort.
2. **The places, full size.** The lodge, the jetties (solid to walk on), the drowned island with the great altar, the
   three standing stones, the cairns, the Pearl Spring, the nest, the drowned village. Opus 5.5, high effort.
3. **Growing.** Levels 4 and 5 by XP inside the land; camp altars and shrines; where the gear and pieces are found; the
   first candle clusters; walking on the water with Moonstep; a lesson the first time for each new thing. The great
   altar's holders and what it asks. Opus 5.5, high effort; Fable 5.2 checks the balance.
4. **Creatures and fights.** The animals calmed in real time, with the False Moon's pull; Stillwater calmed; snarls and
   mirrorlings as random staged fights; Gate 1 with the four settings; the virtual play testers extended to every
   Mirrormere fight before he plays it. Opus 5.5, high effort.
5. **One game across two lands.** Leaving Home Isle arrives at Mirrormere; one save carries the altar, the level and
   the setting beaten at; the way back to Home Isle for the rites left open. This turns `isle_play.js` into the game's
   shared page (`docs/how-it-is-built.md`, "What a later land reuses"). Opus 5.5, high effort.

Steps 1 and 2 need no new lore and no answers. Steps 3 to 5 wait on the questions below.

## Calls the coordinator would make from the lore, unless he says otherwise (his Dec 10 rule)

- **Gate 1's boss is the False Moon,** cut loose in three parts as Eleven Altars has it, with Easy, Medium, Hard and
  Crazy.
- **The great altar cannot be lit until the False Moon is cut loose** (as the Blight Wraith on Home Isle).
- **Stillwater, the Heron Queen, is calmed and never fought** (his Dec 7 rule: cursed animals are never killed).
- **Moonstep (Home Isle's Glasswater rite) is what gets the witches to the island,** so the rite he made central on
  Home Isle is used at once.

## Questions only Christopher can answer

- **How do Io and Kore get from Home Isle to Mirrormere?** Home Isle is an island and Mirrormere is on the mainland. In
  Eleven Altars, Noi brings them by airship and lands on the lodge jetty. (He said on Dec 7 that air travel is the
  airship combat game, and Noi and the airship are still open.)
- **Gate 1's two sub-bosses: who are they?** From what is modeled, the nearest fit is the heron's mirrorling and the
  otter's mirrorling, each as one hard staged fight. A proposal only.
- **Is Stillwater Io's first spirit here,** as in Eleven Altars (freed, she can be called in a fight), beside Envoi?
- **Does Reedbreath come across,** with the dive to the drowned village?
- **The fishing village and the lodge: ruins, as in Eleven Altars, or lived in?** (Dec 7: "some NPCs and some populated
  towns, still with ruins".)
- **Four pictures** for Mirrormere's altar pieces, when he wants them modeled.
- **Do the names stand** (Mirrormere, Stillwater, the False Moon, mirrorlings, the Rite of the Still Mere, Reedbreath)?

## Or first: more of Home Isle

Home Isle plays in about 20 to 35 minutes by the model, against his hour. What it still lacks is all waiting on his
answers: one Blight Wraith or three; the Hollow Star and the Starfall; the island's people and town; how the game
starts and ends (`docs/HANDOFF.md`, section 6). Either order works; steps 1 and 2 of Mirrormere can be built while he
thinks about those.
