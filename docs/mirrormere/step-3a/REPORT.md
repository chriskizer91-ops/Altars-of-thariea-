# Mirrormere, step 3 stage A: the growing (Dec 13, 2026)

Written by the Opus 5.5 helper (high effort) that built it, for the coordinator to check and save. Christopher's words for this step: "It looks good on the laptop and the phone lets continue" (Dec 13).

Stage B (casting in the world, Moonstep on the lake, the Rite of the Still Mere, Reedbreath and the dive) and stage C (the lessons) are not started.

Home Isle's page did not change: same bytes, sha256 starts 131a4096444d08f4. Eleven Altars, Coven and The Cast of Five were only read.

(The helper handed this text back in its message; the coordinator saved it here unchanged. The coordinator's own check is at the end.)

## Look at these first
- **`sheet.jpg`** (1080 wide, for the phone): the map with every camp altar, find and place, then a close-up of the start and the first camp altar. After that, the walk on the Laptop setting in the order a player meets things, Kore swimming beside Io, and four Phone pictures.
- **`map.png`**: the map on its own.
- **`screenshots/`**: `laptop-01` to `laptop-18` (1280 x 720), `kore-swimming-beside-io.jpg` (Laptop), and `phone-01` to `phone-11` (412 x 915, touch).
- **`build/mirrormere.html`**: the page. One file of 20.4 MB (20,383,695 bytes) that needs no internet.

## What a player can now do, in order
1. **Arrive** at level 4, with the altar as Home Isle's great altar left it (see "The arriving state" below). A line says once: "Your altar came with you. Raise a camp altar to set it here: one sleeps in the ground near the landing."
2. **Walk to camp altar 1** on the bluff above the lodge: 85 m and about 11 seconds from the start. It sleeps in the ground.
   - "Raise the camp altar": it rises and gives +15 XP.
   - The **Pearls** waiting on it are theirs.
3. **Plan and set the altar with the Pearls.**
   - Open Gear, then "Your altar". Take a learned Home Isle piece off and put the Pearls on (level 4 has 6 places).
   - Back at the camp altar, tap **"Set my altar"**. The card shows what grew, and that Io begins to learn Crescent Blades and both witches begin to learn Undertow.
   - Crescent Blades is in its full form at once: 5 moon blades, not 3.
4. **Find things round the lake:**
   - the **Reed Necklace** in the lodge (wear it from Gear and Io begins to learn Stillwater)
   - the **Water lilies** at the long jetty's last post
   - the **Pearl-Shell Bangle** at the Pearl Spring
   - the **Heron-Bill Knife** in the Heron Queen's nest

   Every place reached the first time gives 20 XP. Every camp altar raised gives 15.
5. **Swim to the great altar** on the drowned island. It has five dark candle holders.
   - "Stand your candles": four of them take a candle.
   - The line: "The great altar stands dark. It asks for level 5. 1 holder stands empty."
6. **Level 5** comes when the bar fills: 620 XP in all, 184 more than on arriving.
   - The line: "Level 5. One more candle and one more place are yours: set your altar at a camp altar. The bar stops here on Mirrormere: the great altar must be lit to grow."
   - Set it at any raised camp altar: 7 places, and 5 candles as a cluster of 3 and a cluster of 2.
7. **Two pieces lie under the water:** the Lily-pad jar under the great altar's water, and the Heron skull in the drowned village.
   - Swimming over them: "Something glints far down under the water. You would need to breathe down there."
   - They wait for Reedbreath (stage B).
8. **Light the great altar** at level 5.
   - The five candles kindle one by one and the altar wakes.
   - **Level 6**, "the first level of the next land": 8 places, and 6 candles in two clusters of 3.
   - The line: "The wind eases on the crater's east rim, toward Bogmire Fen."
9. **Walk out over the east rim** where the wind eased. One plain end card appears (level, pieces found, places found, camp altars raised, time played) with a "Back to the lake" button.
10. **Saving:** the game saves in the browser when a camp altar is raised, a thing is taken, the altar is set, the witches rest at a camp altar, the great altar is lit, and on leaving. Opening the page again says "Welcome back. Level 6." and everything is as it was.
11. **Kore follows into the water** and swims beside Io.

## The arriving state, and where it comes from
This is worked out, not guessed. `tools/mirrormere/arrive.mjs` plays Home Isle's own pace model again (`tests/home-isle/pace_policy.js`, the standard player), with no page:
- on Home Isle's real stops, as its last run recorded them (`tests/home-isle/results-pace-step4.json`, "forKits")
- with Home Isle's rules unchanged

It plays the shortest way. She goes for the great altar as soon as the bar stops at level 3 and the three central rites and the Blight Wraith are done. She lights it and goes out.

The replay gives the same XP, level and altar at every one of the run's 31 stops as the recorded run (checked). What she has at the end is `game/mirrormere/mere_arrive.json`, the save in Home Isle's own shape:

| | |
|---|---|
| Level, XP | 4, 436 XP. The bar from level 4 starts at 420, so 16 XP are already on it, from a snarl fight after the lighting |
| The altar, as set at Home Isle's great altar | Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom; Drip candles (a cluster of 3) and one single |
| Altar pieces carried | the six above, and Moonstones, Basket of yarn |
| Gear | worn: Io the Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore the Briar Sickle. In the bag: Moon Locket, Rabbit's Tooth, Moon Sickle, Moonsilver Knife |
| Rites done | Borrowed Flame, the Star Orrery, Glasswater (the three central ones) and the Weaver's (met on the way) |
| Hers for good | Io: Lunar Mend, Evergreen, Long Reach, Lantern Sight, Starfold, Eager Hands, Moonstep, Bramble Cradle, Moon's Tithe, Hearthheart. Kore: Gale Knot, Threadbridge, Evergreen, Long Reach, Lantern Sight, Starfold, Thorn Waltz, Moonstep, Moon's Tithe, Hearthheart |
| First forms | Io knows Crescent Blades (3 moon blades of 5) and Silverleaf Salve (heals 336 of 560) in their first form (the leveling plan's Choice 2: Coven's animated spells) |
| Flames | 12 each |

## The camp altars
There are seven, as step 2's rule chose them; camp 1 is moved near the start (the coordinator's call). Each is Eleven Altars' lesser altar in Mirrormere's own look, asleep until raised. Ferns are cleared 8 m round each, trees and rocks 11 m. That is Eleven Altars' own clearing for its lesser altars, with its own 3 m more for trees.

| Camp altar | Where | From the start (straight) | Height | What waits on it |
|---|---|---|---|---|
| 1 | The bluff above the lodge, on the landing's point of land | 81 m (85 m walked, 11 s) | 27 m (14 m above the start) | Pearls |
| 2 | West, behind the standing stones | 565 m | 65 m | nothing |
| 3 | South rim, by the south lookout | 447 m | 67 m | nothing |
| 4 | North-east, by the east lookout | 284 m | 61 m | nothing |
| 5 | South shore, above the lake | 236 m | 25 m | nothing |
| 6 | South-east | 382 m | 68 m | nothing |
| 7 | South-west | 412 m | 99 m | nothing |

**Camp 1, moved.** Step 2's camp 1 was 199 m off and 94 m up the east slope. The new spot follows a rule (`mere_layout.js`, `FIRST` and `moveFirstCamp`). It must be:
- 60 to 90 m from the start as she walks, on a straight walk over dry ground with no step steeper than 1 in 1
- at least 16.7 m from every place, and 5.3 m from the water
- out of the wind, and dry within 3 m
- at least 100 m from the other camp altars

Of the spots that pass, it takes the flattest. The point of land is a knoll with steep sides. The flattest spot is on the bluff above the lodge, 29 m from it; the lodge is its nearest place.

**Ground shaped:** the ground there is levelled 3.5 m round to the middle's height (26.8 m), eased out to 7 m, as step 2 did at the start. Before, it rose and fell 2.2 m within 3.5 m. Now its slope is 0.054 over 4 m, within the rule's 0.16.

Camps 2 to 7 stand exactly where step 2 put them (checked: `places.py` gives the same spots).

## Every find
| What | Kind | Where | Level | Model | Reachable now? |
|---|---|---|---|---|---|
| Pearls | altar piece (crystal: magic +1); teaches Crescent Blades and Undertow | on camp altar 1 | 4 | **stand-in**: Eleven Altars' "Pearls in a mussel shell" | yes |
| Water lilies | altar piece (herb: heals +4%); teaches Silverleaf Salve | the long (south) jetty's last post, on its deck | 5 | **stand-in**: Eleven Altars' "Water lilies" | yes |
| Lily-pad jar | altar piece (jar: light +6); teaches Lamp-Keeper | under the great altar's water: on the line from the stones through the island, where it is 5 m deep (it lies 5.6 m under) | 5 | **stand-in**: Eleven Altars' "Lily-pad jar" | **after stage B** (Reedbreath) |
| Heron skull | altar piece (skull: resolve +2); teaches Tide Ward | the drowned village, 4.5 m under | 5 | **stand-in**: Eleven Altars' "Heron skull" | **after stage B** (Reedbreath) |
| Reed Necklace | Io's necklace; teaches Stillwater | on the lodge's floor, 1.2 m from its middle (Eleven Altars: "hung on a peg in the lodge") | 4 | his model (`10-reed-necklace.glb`) | yes (in by the lodge's fallen end, its north side) |
| Heron-Bill Knife | Io's knife (attack 13); teaches Crescent Cut | the Heron Queen's nest | 4 | none shown (a gold glimmer, like Home Isle's gear) | yes |
| Pearl-Shell Bangle | bangle for both (ward +1, resolve +1, resists Tide); teaches nothing | the Pearl Spring | 5 | none shown (a gold glimmer) | yes |
| Tide Crescent | Io's blade (attack 17, Tide) | woven from the knife and the bangle at a camp altar (Rest) | 5 | none | yes, by weaving |

The four altar pieces have no model of Christopher's yet. Each is shown by Eleven Altars' own altar-kit look for it (`props/altar-looks/looks.js`), as Home Isle did before its 17 models. **They are stand-ins waiting on his four pictures** (`docs/catalog/9-pictures-needed.csv`).

The gear's spots are Eleven Altars' own (its Mirrormere chapter).

Not placed: Eleven Altars' Coven leaf, fisher's tally, Moon-Watchers' Log and memory crystal. They are lore pages, and this game has no Grimoire yet.

## The numbers
- **The bar:** level 4 to level 5 is **200 XP** (620 in all). Level 4 needs no bar: Home Isle's great altar gives it, so the bar starts where Home Isle's stopped (420). The number lives in `game/mirrormere/mere_levels.json` (`bars`). It is laid over the shared table only when Mirrormere's page is built, so Home Isle's page is unchanged.
- **XP in stage A:** a place reached the first time gives 20 (Eleven Altars' own eight Mirrormere places, one of them under the water). A camp altar raised gives 15.
- **The land holds 245 XP above the water:** 7 places x 20 = 140, and 7 camp altars x 15 = 105. That is 45 more than the bar, so **level 5 can be reached without creatures**. I checked this twice by playing it through (Laptop and Phone). Stage B adds the drowned village (20) and the rite.
- **Why 200** (the reasoning Home Isle's bars used on Dec 11; a proposal). I played it Home Isle's pace-model way (`tests/mirrormere/pace.py`): nearest first, 7 m/s on land, 4.2 m/s swimming, the same seconds for each thing done, on Mirrormere's real stops:

  | Bar | Level 5 at minute | After | Great altar lit at minute |
  |---|---|---|---|
  | 140 | 3.4 | 7 of the 14 things that give XP | 4.7 |
  | 180 | 4.5 | 10 of 14 | 6.2 |
  | **200** | **5.2** | **11 of 14** | **6.6** |
  | 240 | 6.3 | 13 of 14 | 8.0 |

  - Everything above the water takes 7.1 minutes.
  - With stage B's village and rite in (65 XP more), 200 is 65% of the land's XP before creatures. That matches Home Isle's "about two thirds".
  - Home Isle's later level (280 XP) took 7.5 minutes of the same model **with its animals and fights**. When step 4 brings Mirrormere's creatures, this bar should be looked at again, as Home Isle's were.
- **In the page test** (the test's own route, which includes a swim to the great altar at level 4): level 5 came after 7.2 minutes of play; the whole land and the way out took 14.5 minutes.

## What the great altar asks and gives
- **Asks:** level 5. It has five dark holders in an arc in front of it (his rule "each level requires a candle"). Below level 5, "Stand your candles" puts in as many candles as the level, and the line names what is missing.
- **The gate boss:** one switch for step 4, `mere_levels.json` `greatAltars.mirrormere.asks.falseMoon` (false now). When it is turned on, the great altar adds "The False Moon must be cut loose first." until `growth.falseMoonCut` is true (see `greatState()` in `mere_growth.js`). It is saved (the save's `falseMoon`).
- **Gives:** level 6, "the first level of the next land". The altar grows there and then: 8 places, 6 candles as two clusters of 3, and 16 flames.
- **The way on:** the wind eases on the crater's east rim, 25 degrees either side of the bearing toward Bogmire Fen. That bearing is 76 degrees: on Eleven Altars' map of Aethermoor, Bogmire's middle lies 512 px east and 128 px north of Mirrormere's. Going 4 m past the wind's line there ends the build with one plain card.

## Laptop first: the measures
Triangles drawn per frame. I measured them as before: `measure.py` (a 640 x 400 window, 120 views), then `measure_altars.py` beside each camp altar and the great altar, with everything raised and set.

| | Laptop, look pass 3 | **Laptop, now** | Phone, look pass 3 | **Phone, now** |
|---|---:|---:|---:|---:|
| Average of 120 views | 2.26 M | **2.26 M** | 1.70 M | **1.70 M** |
| Heaviest of the 120 | 2.70 M | **2.71 M** | 1.88 M | **1.88 M** |
| Start view | 1.88 M | **1.88 M** | 1.68 M | **1.68 M** |
| Heaviest beside a camp altar (all raised, the level 5 altar set) | | **2.70 M** | | **1.88 M** |
| Average beside the camp altars | | **2.39 M** | | **1.78 M** |
| At the great altar, lit (from 9 m; on the dais) | | **1.76 M; 1.78 M** | | **1.67 M; 1.72 M** |
| Average at the places (22 views) | 1.96 M (step 2) | **1.93 M** | 1.62 M (step 2) | **1.59 M** |
| From the air | 1.64 M | **1.64 M** | 1.61 M | **1.61 M** |
| Draw calls, average | 167 | **169** | 152 | **153** |
| The altar view (Gear, Your altar) | | **58,108** | | **58,108** |

- **The exact figures:** Laptop average 2,263,484 (look pass 3: 2,261,186, +0.1%) and heaviest 2,708,179 (look pass 3: 2,703,835, +0.2%). Phone average 1,702,576 (look pass 3: 1,701,892) and heaviest 1,876,550 (look pass 3: 1,876,706). The Phone stays under its 2.1 M limit everywhere measured.
- **What the growing adds:**
  - A sleeping camp altar adds 4,114 triangles to the Laptop's start view. It adds none on the Phone: the Phone draws camp altars within 140 m, and camp altar 1 is out of that view.
  - A raised camp altar is 15,148 triangles; the level 5 altar set on it adds 42,910 more (its pieces and candles).
  - The great altar's five candles are 19,730.
- **Page size:** 20.4 MB (was 16.8 MB). The increase is his item models the page now carries (1.7 MB: four Home Isle pieces and the Reed Necklace), his drip candles (1.2 MB), Eleven Altars' lesser altar, and the code.
- **Starting up on this machine:** about 8 s on both settings, as before.

## Checks
All of these can be rerun. Every run had 0 page errors and 0 requests to the internet.

- **`node tests/mirrormere/rules_test.mjs`** (`results-rules-3a.json`): **63 of 63**. It checks:
  - the tables are whole, and the shared files are untouched
  - the arriving state is the replayed shortest way
  - the bar: one XP short stays at level 4; level 5 comes on the deed that fills it; the bar stops at 620, and it stops "for the great altar"
  - 6, 7, 8 places and 4, 5, 6 candles at levels 4, 5, 6
  - clusters: 3+2 and 3+1+1 are allowed at level 5, 3+3 is refused at 5 and allowed at 6
  - the Pearls teach at once and are learned at 70 XP; every teacher and XP figure matches the catalog
  - the Heron skull is refused below level 4; Kore cannot wear Io's necklace or knife; weaving works
  - the great altar: not at level 4, lit at 5, gives level 6, two clusters of 3, 16 flames
  - saving and loading; the finds table; the 245 XP against the bar
- **`python3 -I tests/mirrormere/growth.py laptop`** (`results-growth-laptop-3a.json`): **68 of 68**. **`growth.py phone`** (`results-growth-phone-3a.json`): **68 of 68**.
  - Each plays the whole of "What a player can now do" above, by the game's own moving and the page's own buttons.
  - Then it loads the saved game in a fresh page, and checks that `?fresh` forgets it.
  - Every walk reached its spot. The last one, out over the rim, ends in the card, which pauses the game.
- **`python3 -I tests/mirrormere/kore_swim.py`** (`results-kore-swim-3a.json`): **9 of 9**. It repeats the coordinator's 16 crossings.
  - Kore is at most 4.2 m behind at the end of every crossing (step 1: 34 to 40 m in 3 of 16).
  - She is never more than 7.8 m behind once Io has swum for 6 s.
  - 14 s after Io swims off from the start, Kore is swimming 5.9 m behind (step 1: still on the shore).
- **`python3 -I tests/mirrormere/switches.py`** (`results-switches-3a.json`): **6 of 6**.
  - `?level=4`: 436 XP.
  - `?level=5`: 620 XP, the level 5 altar set with the Pearls.
  - `?level=6`: the great altar lit, the wind eased.
  - `?xp=500`, and `?have=all` (every camp altar raised, all 7 finds carried).
  - A page opened with a switch is not saved.
- **Also run:** `pace.py` (`results-pace-3a.json`), `measure_altars.py` (`results-measure-altars-3a.json`), `shots_3a.py` (`results-shots-3a.json`).
- **Older checks, unchanged, on the new page.** Each run is saved under a name ending `-3a`; the older results files are left as they were.
  - `checks.py` (`results-checks-3a.json`): identical to look pass 3, apart from the load time and the date.
  - `places.py` (`results-places-3a.json`): every place as before, and the camp spots all flat, dry, clear and apart (closest pair 193.5 m). The only differences are camp 1 (moved) and no trees within 8 m of any camp altar now.
  - `measure.py` (`results-measure-3a.json`): the figures above.
  - `smoke.py` (`results-smoke-3a.json`): Phone, Laptop and 10M View all open, with the Gear button showing. 10M View's start view is 2.18 M.
  - `talk_camera.py mirrormere` (`results-talk-camera-3a.json`): PASS on all three screens, identical numbers.
  - `coordinator_check_look1.py` (`results-coordinator-check-look1-3a.json`): identical (4 of 160 views within 3 m).
  - Home Isle: `node tools/home-isle/build.mjs` writes the same page (131a4096444d08f4); `rules_test.mjs` 77 of 77 (`results-rules.json` put back byte for byte); `playtest.mjs --check` 122 of 122.
- **Pictures:** I looked at every one.

## Calls he can overrule
1. **The arriving state** is the end of Home Isle's pace model's shortest way: level 4, 436 XP. That way includes Home Isle's animals and snarl fights, and the Weaver's Rite it meets on the way.
2. **The bar is 200 XP** from level 4 to 5 (reasoning above).
3. **Raising a camp altar gives 15 XP** on Mirrormere. That is Eleven Altars' "light an altar". On Home Isle raising gives nothing and kindling a shrine gives 15; Mirrormere has no shrines.
4. **Camp altar 1 stands on the bluff above the lodge,** 85 m walk and 14 m up from the start, with 3.5 m of ground levelled.
5. **Where the four altar pieces wait.** The catalog gives no spots, so:
   - the Pearls on camp altar 1: the one piece "that waits for this land" at level 4, in the leveling plan
   - the Water lilies at the long jetty's last post: Eleven Altars' spot for its fisher's tally
   - the Lily-pad jar and the Heron skull where Eleven Altars' Drowned Moon Coin and Mist-Silk Robe lay, because they took over those two set-aside pieces' spells (Lamp-Keeper, Tide Ward)
6. **The Heron skull is a "skull":** resolve +2, the finer piece of its group, allowed from level 4. The other three are the plain kinds (crystal, herb bundle, jar).
7. **The Reed Necklace** is Io's and has no strength numbers (the catalog gives none).
8. **Crescent Blades and Silverleaf Salve** are Io's first-form spells from arriving (the leveling plan's Choice 2). Their powers, 11 and 9, are proposals from Coven's numbers: five blades of 88, and a heal of 560 against Lunar Mend's 380.
9. **Candles at level 5:** if the player has not moved them, the game stands a cluster of 3 and a cluster of 2 (his rule: "a cluster of 3 candles or a cluster of 2"). At level 6, two clusters of 3.
10. **The way on is the east rim,** toward Bogmire Fen (from Eleven Altars' map).
11. **The places that give XP** are Eleven Altars' own eight, with its own words. The three lookouts are named by where they stand: west, east, south.
12. **A find lying in the world shows its model** where the page carries one (the four stand-ins and the Reed Necklace). The knife and the bangle show only the gold glimmer, as Home Isle's gear does.
13. **The great altar's five holders** stand 3 m out in front of it, 30 degrees apart. This extends Home Isle's three.
14. **Kore hops into deep water** after Io, using the same jump. She also hops when she is held at a shelf's lip.
15. **The words:** the opening line and "The wind off the ridge has eased here." are new. "Something glints far down under the water..." and the drowned island's line are Eleven Altars' own.

## Rough
- **The set card's camera** (Home Isle's own) shows little of the altar on the Laptop: the card covers it.
- **Getting round the lodge:**
  - Its inside can only be reached through its fallen end, on its north side.
  - Between the north jetty and the south one, the lodge and its cut bank stand in the way, so the way round is over the bluff by camp altar 1.
  - A player can find this; a test walking in straight lines could not.
- **The great altar's centre stone and pillars are solid.** The altar's front faces the standing stones, to the west. Swimming straight at that front from the east bumps into the dais.
- **Camp altar 1 stands on a levelled patch** on a steep bluff; the patch reads as a small flat terrace.
- **The Reed Necklace** lies small and dark on the lodge's floor (true to its size).
- **The end card's backdrop** is whatever was last drawn, because the game pauses under it.
- **The candle pair** (the cluster of 2) stands behind the altar (spot 7), so it is hidden from the front.
- **The page is 20.4 MB.**
- **The map's land picture** is step 2's sampling of the land, from before the look passes and camp 1's levelling. Where things stand on it is read from the page.

## Not checked
- Nothing was run on a real laptop or phone. This machine draws in software at 1 to 5 frames a second, so smoothness, touch, and how the prompt and Gear feel are untested.
- 10M View was only opened.
- Kore was checked only on the 16 crossings and the start-to-island swim, not in other water (for example jumping off the jetties, or at the dais).
- The test walks follow chosen ways (straight lines, with a few waypoints round the lodge and to the altar's front), not a person finding their own way.
- Sound.

## For step 5 (one game across two lands)
- **Copied from `game/home-isle/isle_growth.js` into `game/mirrormere/mere_growth.js`** (each marked "(isle_growth.js)"):
  - the holder model and `CANDLE_RING`
  - slots, pieceObject, candleObject, candleSpots, dress, showSet; menuView
  - siteView, witchesAt (changed: the great altar's floor comes from the solids), ritual, restPulse
  - holders and standGreat (the number of holders comes from the data)
  - greatLine and lightGreat (they take the land's id)
  - wayOut and easeEdge (centred on the island, not on 0,0)
  - deed (Mirrormere's words, and the clusters at a new level)
  - nearest, label, act (no shrines or rites; raising gives XP)
  - give, openGear, endCard, watch, update
  - storage, snapshot, save, forget, load (the same shape, plus `land` and `falseMoon`)
  - startOver, testSwitches, haveAll, quickLevel, panelBox, summary
- **What should become shared:** one growth class that a land hands its sites, places, finds, words and way-out centre to. Home Isle's shrines and rites become one more kind of thing it can hold.
- **Shared files changed only in Mirrormere's copy, at build time** (`tools/mirrormere/rules_plugin.mjs`; each change must be found exactly once or the build stops):
  - three sentences in `growth_ui.js` that name Home Isle ("on Mirrormere", "the lake's old places")
  - one line of `altar_rules.js` barOf: the bar stops for THIS land's great altar, named by `levels.land`

  For step 5 these become words and a land id that the page hands in.
- **Tables:** Mirrormere's numbers and pieces are laid over the shared tables at build time (`mere_levels.json`, `mere_tables.json`). In one game they join the shared tables: the bars 4 and 5, the Mirrormere great altar, the candle layouts for levels 5 and 6, the four pieces, four gear, five abilities and the tide recipe.
- **The save:** the same shape as Home Isle's (key `altars-of-thariea.mirrormere.3a`). `mere_arrive.json` is what a Home Isle save would carry across.
- **Item models:** `tools/mirrormere/slim_items_mere.py` packs Home Isle's four pieces and the Reed Necklace with Home Isle's own packer. One game needs one packed file of every item.
- **Kore's water following** is in `mere_play.js` (allyStep) only.

## For stage B (left ready)
- **Reedbreath:** `canDive()` in `mere_growth.js` asks `this.cast.diving()`. While it is true:
  - the two pieces under the water can be taken (their spots, depth and prompt are in place)
  - the drowned village counts as found when a witch is 1.4 m under (Eleven Altars' rule, in `mere_finds.json` places)
- **Casting:** `growth.cast` and `growth.lessons` are empty slots, as Home Isle's were before its stage B.
  - `this.ev()` sends what happens (raised, take, set, level, barStop, greatStand, greatLit, eased) for the lessons.
  - Moonstep, Starfold, Lantern Sight and Threadbridge are already the witches' (from Home Isle).
  - Crescent Blades and Silverleaf Salve are in first form, and full while their pieces are set.
- **The rite:** `mere_levels.json` `greatAltars.mirrormere.asks.rites` (empty now) can name the Rite of the Still Mere, and the great altar will then ask for it.
- **XP:** `solveRite` and `lightAltar` are in the shared XP table. The drowned village gives its 20 once it can be reached.

## Questions
1. **The bar (200 XP)** is set without creatures. When Mirrormere's animals and fights come in step 4, should it grow as Home Isle's did, so level 5 still comes after about two thirds of the land?
2. **Should the great altar also ask for the Rite of the Still Mere?** The level plan has the rite closing the land, as Home Isle's great altar asks for its three central rites. Stage B can add it with one line.
3. **The Heron skull:** in the drowned village (where the Mist-Silk Robe's Tide Ward was), as built, or in the Heron Queen's nest, by its name?
4. **Eleven Altars' Mirrormere lore pages** (a Coven leaf behind the stones, the fisher's tally on the jetty post, the Moon-Watchers' Log, a memory crystal on the island): do they come across, and where would he read them?
5. **Four pictures** for the Pearls, the Water lilies, the Lily-pad jar and the Heron skull, when he wants them modelled.

## The coordinator's check (Dec 13, 2026)

Done by the coordinator (Fable 5.2, high) itself on the Laptop setting (1280 x 720): the script is
`tests/mirrormere/coordinator_check_3a.py`, its numbers `tests/mirrormere/results-coordinator-check-3a.json`, its
pictures in `coordinator/`. I also looked at all 18 of the helper's Laptop pictures and the swimming one. On this
machine; nothing on a real laptop or phone.

**What I confirmed**
- Only Mirrormere's own files changed; nothing under `game/shared/`, `game/home-isle/` or `tests/home-isle/` differs;
  the other games' copies have 0 changed files; Home Isle's page is still 131a4096444d08f4.
- **A fresh player's first minute, by key presses** (not the test's taps): arrives at level 4 with 436 XP; forward held
  reaches camp altar 1 in 10.8 s; the prompt there reads "Raise the camp altar"; pressing E raises it and gives 15 XP
  (451); pressing G opens Gear, which says "Level 4 | 451 XP · 169 XP more to level 5."
- **The saved game opens again** in a new page: level 4, 451 XP, one camp altar raised.
- **Kore in other water** (the helper checked only the 16 crossings): Io jumps off the north jetty and swims; 10 s
  later Kore is in the water 4.3 m behind; Io reaches the island in 52 s and Kore stands 4.2 m from her there.
- 0 page errors in each run.

**One thing I chased and could not make happen again**
- The helper's picture of the level 5 "Your altar is set" card (`laptop-14`) is the card over a **black screen**. I
  gave every camp altar and the great altar the card's own camera and pictured each: none is black (the camera stands
  1.35 to 1.99 m above the ground at every camp). I then set the altar through the real buttons (Gear, Your altar, a
  piece off, Back, close, "Set my altar") at camp altar 1 and at camp altar 2, where the helper's black picture was
  taken: both times the card showed the altar and both witches behind it. So I take the black picture for a fault of
  that one test picture, but I could not find its cause. If he ever sees the card over a black screen, that is this.

**What looks or plays weak to me**
1. The set card sits over the altar it is about (the helper's first "Rough" item): the player sees the card, not
   what changed on the altar. Home Isle's is the same.
2. The four altar pieces are Eleven Altars' simple stand-ins, plainer than his own 17 item models beside them.
3. Nothing yet tells a player how to cross the water or that two pieces wait under it; that is stage C's (the
   lessons) and stage B's (Reedbreath).

**Calls I am making for stage B from the helper's questions** (his Dec 10 rule; all his to overrule)
- The great altar also asks for the Rite of the Still Mere (the level plan has the rite closing the land, as Home
  Isle's great altar asks for its three central rites).
- The Heron skull stays in the drowned village, where the spell it took over (Tide Ward) was found.
- Eleven Altars' lore pages wait until the game has a place to read them.
- The bar is looked at again when step 4 brings the creatures.

**Not checked by me:** the helper's own tests were not rerun (I read their results files); the Phone setting was not
driven by me; nothing on a real laptop or phone.
