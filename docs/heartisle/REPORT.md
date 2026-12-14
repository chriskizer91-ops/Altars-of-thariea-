# The Heartisle, wave 1 (steps 1 to 3): report

Dec 14, 2026. For Christopher: "Ok altars of thariea I want to see if you can finish it completely". This wave builds
the Heartisle (Chapter XI, The Eleventh Altar, level 20) up to the fights. The page is `build/heartisle.html`, made by
`node tools/heartisle/build.mjs`.

## What you can do on the page now

- Land where Noi's ship sets you down, on the north shore at the foot of the drowned causeway. This is Eleven Altars' own
  start for the Heartisle.
- Walk the island. It is Eleven Altars' own map of the Heartisle at one third size. It has Home Isle's look: Look A
  trees, half grass, the one wind with its gusts and the dusk light.
- Wade and swim in the Hearthsea round it. Reedbreath takes you down to the sea bed.
- The sea is the wall. A strong current walks a swimmer back to the island, and nobody gets past it. Past the sea, the
  far shores stand on the horizon (Eleven Altars' own far land for the Heartisle).
- Walk the road up to Hearthstone Keep, at full size. It has the ring wall, the ten towers, the gate, the hall of hats
  and veils, the great hall with the greatest altar, and the keep tower.
- Take the stair at the great hall's south wall down to the room under the keep. The island's great root comes down
  through its roof. Take the stair back up.
- You arrive at level 20, with Mirrormere done and your altar set with 20 candles.
- Raise 7 camp altars. The first one gives the ten-pointed gold star, which teaches Half-Hour.
- Find 7 places for XP.
- Take the First Crescent (Io's blade, Heartfire Cut) in the hall of hats and veils.
- Take the Hollow Scythe (Kore's blade, Final Bow) in the room under the keep.
- Take the First Coven's ten-wick candle beside the first tower.
- Light the ten towers, one at each tower's foot, in any order. That is the Rite of Ten Roots. When all ten are lit,
  their beams meet on the star over the great hall.
- Then light the greatest altar. Its card says what grew. When you tap Done, the ending card says "The eleventh altar"
  and that the Cold Heart and the ending come next.
- A lesson card shows the first time you meet each new thing. There are 33 lessons. 17 are the Heartisle's own: the
  keep, a tower, the rite, the stair, the room, the current, the last level, Heartfire Cut, the Hollow Scythe, the star
  on your altar, and more. A player who already did a lesson on Home Isle or Mirrormere in the same browser is not
  taught it again.

## Files

- **The game** (`game/heartisle/`):
  - the land: `heart_data.js`, `heart_place.js`, `heart_world.js`, `heart_look.js`
  - the keep and the places: `heart_layout.js`, `heart_keep.js`, `heart_marks.js`
  - the growing: `heart_growth.js`, `heart_cast.js`, `heart_rite.js`, `heart_spells.js`, `heart_under.js`, `heart_trip.js`
  - the lessons: `heart_lessons.js` and `heart_lessons.json`
  - the tables: `heart_levels.json`, `heart_tables.json`, `heart_finds.json`, `heart_arrive.json`
  - the page: `heart_play.js` and `page.html`
- **Tools** (`tools/heartisle/`):
  - `cut_heartisle.py` (the map cut)
  - `slim_keep.py` (the keep's pieces made smaller)
  - `slim_items_heart.py` (the item models)
  - `rules_plugin.mjs` (the rules, laid over Mirrormere's)
  - `arrive.mjs` (the arriving state)
  - `plugin.mjs` and `build.mjs` (the page)
- **Tests** (`tests/heartisle/`):
  - node tests: `land_test.mjs`, `rules_test.mjs`, `lessons_test.mjs`, `play_test.mjs`, with `node_page.mjs` shared
  - browser tests: `drive.py` and `page_test.py`
- Work files go in `/home/claude/work/heartisle/gen/`: the slimmed keep, the items, and the test results.

## What was checked, and how

There is no browser on this machine, so every check here runs in node. The node checks build the land the same way the
page does, with no screen. The far land's height pictures are read for real.

| Test | Passed | What it checks |
|---|---|---|
| land_test | 18 of 18 | see below |
| rules_test | 24 of 24 | see below |
| lessons_test | 9 of 9 | see below |
| play_test | 18 of 18 | see below |

**land_test** checks the island and the keep:
- The island has 0.33 km² of land.
- The sea is reached in every direction, 236 to 332 m from the keep.
- The current is nothing over the island. It starts about 480 m out, is full by 530 m, and holds a swimmer at 534 m.
- The start is on dry land 18 m from the water.
- The road is dry from the gate down to the shore.
- The causeway lies about 1 m under the sea.
- The keep stands 40.7 m above the sea.
- There are 10 towers, every foot on dry ground.
- The room is 9 m under the hall, and the stair's foot is inside its wall.
- There are 7 camp altars, all dry and none in the keep, 151 m or more apart.
- The keep is 339,766 triangles.

**rules_test** checks the growing rules:
- You arrive at level 20 with 620 XP. That is 22 pieces and 20 candles, and the altar checks.
- The great altar asks for level 20 and the rite. It cannot be lit before the rite, and can be lit after.
- Level 20 stays the level.
- The star goes on the altar and teaches Half-Hour.
- At level 20 a deed's XP goes to learning.
- The XP on offer in this wave is 275, against 230 for one great spell.

**lessons_test** checks that every lesson can start and finish here. Every trigger, every marker and every event it
waits for exists, and there is one lesson for each new thing.

**play_test** plays the island with the page's own code:
- It raises a camp altar and finds a place.
- It lights all ten towers and the rite is done.
- It saves and loads back.
- It lights the greatest altar, taps Done, and the ending card shows.
- It goes down the stair, takes the Hollow Scythe, and comes back up.
- It takes the First Crescent.

The page: **21.7 MB** (under 26 MB). The Heartisle's own pieces come to **5.78 MB** (under about 6 MB): the slimmed keep
is 4.79 MB, and the rest is the far land, the two great blades and the code. The Home Isle pieces every land carries are
1.77 MB more. They are counted as shared, as on Mirrormere.

## Bugs the play test found, and their fixes

- The ten-wick candle stood right at the first tower's foot, and hid "Light the tower". It now stands 5 m to the side.
- Some screens said "The The First Coven's ten-wick candle", and one said "The the Stormwall tower burns". Both are fixed.
- At the first XP on the island, ten "…: learned" toasts came one after another. These were pieces you learned in the
  lands before. They are no longer announced.
- The ending card came up over the altar's own "Done" card. It now comes after you tap Done.

## Not checked (no browser here)

- How anything looks: the island, the keep, the room, the lights and the water.
- Frame rate and phone layout.
- The touch buttons and the lesson cards on screen.
- The chapter card.
- The camera inside the room.
- Whether the shaders compile.

`tests/heartisle/page_test.py` is written to check these on a machine with Chrome, using the same steps as Mirrormere's
tests. A few of its screen selectors are guesses: the lesson card and the chapter card.

## Calls you can overrule

1. The keep is full size, and mirrored so it faces the right way in this game's map. The road up to it is at one third.
2. The wall is the sea itself, with a current that walks you back.
3. The greatest altar:
   - It asks for level 20 and the Rite of Ten Roots, and has 20 candle holders. It gives no new level, because 20 is the
     last.
   - The witches stand on its north side.
   - The Cold Heart switch is there but off until the final fight is built.
4. The Rite of Ten Roots is one tap at each tower's foot, in any order, with no puzzle screen. Eleven Altars says only
   "light the ten towers so the beams meet on the star".
5. The rite asks only for itself. The lore also names Reedbreath, Ivyhold, Stonesong and Sandglass. Reedbreath you
   already have; the other three come from lands not built yet.
6. The arrival is made by hand: Mirrormere done, level 20, 620 XP. The XP bars of lands 3 to 10 are 0 until those lands
   exist.
7. The blade numbers are mine: the First Crescent has attack 34 and the Hollow Scythe has 36. The strongest blade
   before them has 17 in this game (Eleven Altars' highest is 31).
8. Stand-in models:
   - The star is Eleven Altars' witch staff with its star top.
   - The candle is Eleven Altars' pillar candle.
   - The Hollow Scythe is The Cast of Five's Last Act, as the catalog suggests. That model had no shading data, so it is
     worked out when packed, and its see-through edges become solid.
9. Final Bow is Witching Hour only, so it cannot be cast before the fights.
10. Where the finds are:
    - the First Crescent in the hall of hats and veils
    - the Hollow Scythe by the root under the keep
    - the star on the first camp altar
    - the candle beside the first tower
11. The stair down to the room is mine: at the great hall's south wall, with a fade to black. The room is a round
    undercroft 14 m across and 7 m high, made of existing pieces. Eleven Altars never built it.
12. The sea bed under the water is drawn within 420 m of the keep.
13. All the words of the places, the tower lines and the 17 new lessons are mine.
14. The ending card is a plain placeholder: "The eleventh altar … the Cold Heart and the ending come next."

## Questions only you can answer

1. How do the witches get down to the room under the keep? The stair is my guess.
2. What teaches Tenfold, Unseen and Watcher's Grace? The catalog marks them "NEEDS A PIECE".
3. Do you have pictures or models for the ten-pointed gold star and the ten-wick candle? Is Last Act right for the
   Hollow Scythe?
4. The lore finds (the "Keep them" leaf, the Book of Eleven, the memory crystal): where do they go, and what do they say?
5. Level 20 learning: 275 XP is on offer and a great spell costs 230. Your catalog already notes that level-20 learning
   comes "too late to use". Lower the cost, or give more XP?

## Where step 4 plugs in

These slots are marked in `heart_layout.js` `FIGHTS`:

- **The ten Blight Wraiths**: one at each tower's foot, inside the ring. The rite already asks whether a tower is
  guarded: `HeartRite.guard(k)`, which says yes for now. A wraith that stands would make the prompt read "The tower is
  guarded".
- **The last gate** (Easy, Medium, Hard or Crazy, then the Hearth Swan by the catalog): at the stair's head in the great
  hall.
- **The Cold Heart** (the final fight): in the room under the keep. When it is beaten, set `heart_levels.json`
  `asks.coldHeart` to true and `HeartGrowth.coldHeartCut` with it, and the greatest altar will wait for the fight.
- **The ending** begins the moment the eleventh altar is lit, in `HeartGrowth.ending()`. It is called when the altar's
  card is closed. Eleven Altars' lore has the cut-away from Noi's deck, then the flight home, and Hearthcall is taught
  after the end. Hearthcall's entry is in the tables, not taught yet.

## Shared files

Nothing in `game/shared/` was changed. My build only patches its own copies:
- the shared patch lists, as every land uses them
- Mirrormere's far-land reach and cloth floor, repeated
- one line of `altar_rules.js` (the bar now waits for this land's great altar)
- three short sentences in `growth_ui.js`, so they say "the keep" and "the Heartisle" in place of Home Isle's words

## One slip to own

Early in this wave I ran Mirrormere's build once. It rewrote `/home/claude/work/mirrormere-1/gen/bundle-parts.txt`
(another builder's work file) with the same content. No other land's file was touched after that.
