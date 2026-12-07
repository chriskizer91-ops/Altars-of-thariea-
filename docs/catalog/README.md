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
