# The item catalog (second draft, December 7, 2026: first trim)

Everything that exists today across Eleven Altars, Cast of Five and Coven of the Moon Faire, in one place, sorted by
what it would be in Altars of Thariea. The same tables are in a sheet in Claude that Christopher can sort and edit
("Altars of Thariea: item catalog"). If the two ever differ, ask him which is newer.

**This is an organized list, not a set of decisions.** The "Verdict (suggested)" column is Claude's proposal: keep, join
or set aside. Nothing is deleted from the list. His decisions are in `docs/decisions.md`.

| File | Rows | What it holds |
|---|---|---|
| `1-gear.csv` | 109 | Everything worn. 25 built in Eleven Altars' tested rules, 50 planned in its lore notes, 34 Cast of Five pictures (16 of them made for heroes who are not playable here). |
| `2-altar-items.csv` | 79 | Altar pieces in eight groups: 33 built in Eleven Altars' workshop, 46 looks planned for the lands. |
| `3-spells.csv` | 113 | Every spell and ability in one list: 28 built and 44 planned in Eleven Altars, 22 Coven moves (3 of them the same as an Eleven Altars one, joined), 22 named only on Cast of Five pieces. |
| `4-things-you-use-up.csv` | 20 | Coven's 6 herbs and Cast of Five's 14 pictured items. |
| `5-key-items.csv` | 23 | Story items and each land's rite. |
| `6-weaving.csv` | 14 | Two fully learned pieces make a new one: 6 built, 2 planned, 6 from Cast of Five. |
| `7-lore-to-find.csv` | 40 | Pages, books and memory crystals, by land (Eleven Altars' lore proposal). |
| `8-open-questions.csv` | 16 | What needs Christopher's call before the catalog can be final. |
| `9-pictures-needed.csv` | 61 | Kept items with no picture and no 3D model: 12 pieces of gear, 44 altar looks, 5 herbs (only if wanted). |
| `altars-of-thariea-item-catalog.xlsx` | | All of the above in one workbook. |

## How his answers were applied

- Hats and robes are not gear any more. Each old hat or robe is listed with a suggested new kind: **hats become
  necklaces, robes become rings**, so there are still five things to wear (blade, bangle, ring, charm, necklace) and
  Eleven Altars' tested five-slot rules carry over with only the names changed. This is a suggestion; see question 1.
- The four costume pieces (Wide-Brim Hat, Mourning Veil, Crimson Robe, Motley) are marked "Costume (fixed)".
- "Altar items teach most": the Spells table has a column "Suggested teacher in the new game". Under that suggestion
  61 spells are taught by altar items, 20 by something worn, 10 are always known, and 22 have no rules yet.

## How it was made

`source/build.py` reads the two source repos and writes the CSV files; `source/to_xlsx.py` makes the workbook.
Sources read: Eleven Altars `game/src/rules/data/*.json` and `docs/lore/4-things-to-find.md`; Cast of Five
`assets/2d/` and `docs/gear-items-growth.md`; Coven `game/battle/rules.js`. The Coven and Cast of Five lists were
typed in by hand from those files.

## The first trim (December 7, late morning)

He asked to shrink the list: "join the near items and then we decide which to remove leaning on the ones already
modeled", with Claude "using logic to balance it". `source/trim.py` adds a verdict and a reason to every row of five
tables. Its rules:

- **Gear, 109 rows:** 41 kept (23 ready, 12 need a model, 6 are modeled but need spells), 3 joined, 55 set aside, 10 are
  costume and not gear.
  - Built, tested and modeled in Eleven Altars: keep.
  - Each land's blade: keep, even if not modeled yet (the blades are the spine of the fighting).
  - Old hats and robes: kept as a necklace or ring only if they teach a spell that something worn should teach under the
    group rule; otherwise set aside, and the spell moves to an altar item of that land.
  - Planned bangles and charms: the same test.
  - Cast of Five pieces for Io and Kore: all are already modeled, so they stay. Three take over a spell from an unmodeled
    piece (Bell Bangle: Bellringer; Silver Thimble: Eager Hands; Moth Brooch: Second Wind). Three join an Eleven Altars
    piece that is the same thing (Herb Boline, Rusted Sickle, Last Act).
- **Spells, 113 rows:** 42 kept now (built in Eleven Altars or animated in Coven), 3 joined, 44 "later, with its land"
  (planned only), 22 set aside (named on a Cast of Five piece, no rules), 2 open (Kore's taunts).
- **Use-up items:** 11 kept, 4 joined, 2 set aside, 3 open. **Key items:** 18 kept, 1 set aside, 4 open.
  **Weaving:** 7 kept, 7 set aside.

The second pass, still to do: spread what is kept across 20 levels and balance it. That waits on which lands are in the game.

## The second pass (Dec 8, 2026): the level plan

Christopher asked for the kept items and spells to be spread across the 20 levels and 11 lands, with the balance worked
out by logic and the lore ("I think which spells and which items we keep come down to you using logic to balance it";
"Yes 11 lands in with 20 levels. Spread across them."). `source/level_plan.py` does it and writes four more lists. All of
it is Claude's proposal; nothing in it is decided.

- `10-level-plan.csv`: the 20 levels. Home Isle 1 to 3, Mirrormere 4 to 5, Bogmire Fen 6 to 7, Heartwood 8 to 9,
  Northwood 10, Harvest Downs 11 to 12, Stormwall 13 to 14, Frostcrown 15, Red Mesas 16 to 17, Glass Desert 18 to 19,
  Heartisle 20. Gates at 5, 10, 15 and 20. For each level: the gear found, the spells to learn, how many pieces the
  altar holds (the level plus two), and the flames the passives so far would cost.
- `11-what-teaches-what.csv`: each of the 88 kept spells with its level, land and teacher. The teacher follows the group
  rule he chose (crystals teach element spells, herbs teach heals, and so on); a blade art stays on its blade; summons
  come from their spirit bells at gates 2 and 3.
- `12-gear-by-level.csv`: the 41 kept pieces of gear in the order they are found, and what each still teaches.
- `13-balance-notes.csv`: ten findings that need his call. The main ones: 15 spells sit in a land with no named altar
  piece of the right group; 18 of the 41 pieces of gear teach nothing under the group rule; the one-level lands are
  crowded; six things are learned at level 20; Kore has far fewer spells of her own than Io and no new blade between
  levels 15 and 20.

To change the plan, edit the two tables at the top of `source/level_plan.py` (which spell is learned where and from
what; which gear is found at which level) and run it again from this folder.

## Changes on Dec 9, 2026 (after Home Isle's altar was built and its balance checked)

Christopher: "Yes, you can put all three to work." and, on candles, "we need to add room so that when someone is
building their altar, like setting it up how they want, they can have a bunch of candles."

- **Long Reach (Briar crowns) moved from level 1 to level 2**, so level 1 has three teaching pieces for its altar of
  three.
- **Candles stand beside the pieces, and each level requires as many as its number** ("each level requires a candle.
  So level 1, you have 1 candle ... level 20 is 20 candles"): singles on levels 1 to 3, clusters of 2 or 3 from level 4.
  What a candle gives (1 flame) is Claude's proposal: he has not said what candles count as.
- **A level's altar needs a named altar piece of its own land** (the Level plan's "The altar needs" column), so a land
  cannot be out-levelled.

