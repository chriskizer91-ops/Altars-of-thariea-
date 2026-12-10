# Home Isle, step 3d: the bridge of thread is Kore's alone, and a place only it reaches (Dec 9, 2026)

Written by the Opus 5.5 helper (high effort) that built it; saved here by the coordinator, whose own check is at the
end. Christopher, after stage B: "I think the bridge of thread is Kores yes home isle should have a place only the
bridge can reach." His two picks: lift the Drift's top island; the Weaver's Rite gives the Basket of yarn.

The server behind the session restarted partway through. Nothing was lost: the helper carried on from its notes. One
of its tests had crashed from its own mistake (fixed); one was slow, not stuck.

## Look at these first
1. `home-isle-3d-sheet.jpg` (1080 x 4,060): the Weaver's Rite solved and the basket given; the basket set and Kore's
   chooser; the island from the Sky Garden; Io's best try falling short; Kore's stair of thread; Kore on the island with
   the shards; the view down; Io's reach table, the pace table and the numbers.
2. `rules-as-built.md` (updated) and `screenshots/` (29 pictures).
3. `build/home-isle.html`, rebuilt: 15.70 MB, 2.4 KB more than stage B.

## What changed
- **The Weaver's Rite gives the Basket of yarn and teaches no spell.**
  - The rite panel's last line now reads "The shrine kindles. The Basket of yarn is yours."
  - When the panel closes, one line says: "The Basket of yarn: set it on your altar at a camp altar, then switch to
    Kore (the Io button) to cast its bridge of thread."
  - The basket no longer lies at Thimble Cottage. The rite still gives 45 XP (30 for the rite, 15 for the shrine). The
    gift is in data: `finds.json` `riteGives`.
- **Threadbridge is Kore's alone.** Only the basket teaches it, and only to Kore: she can cast it while it is set, and
  it is hers for good at 60 XP. Io can never cast it; her chooser never lists it, even in a test that hands her every
  other spell.
- **The opening minutes on the shortest path:** the opening tip at about 5 seconds; the first camp altar at 0.6
  minutes; the Weaver's shrine, about 70 m from the start, at 1.8 minutes ("Begin the rite"); the basket line when the
  rite panel closes; the basket set at camp altar 7 at 3.1 minutes; from then on Kore's chooser has the bridge.
  **Nothing tells the player where the island is yet.** They find it by going up to the Sky Garden and looking up.

## How high Io can get, with the working
Measured on the page with every spell Io can get here (the test gives her all five rite spells):
- **Highest place she can stand:** the south-west rim, 108.1 m. Near the island, the Sky Garden's highest floor, 90.7
  to 94.7 m.
- **Her lifts, from Eleven Altars' own numbers:** jump, 1.5 m; Moonleap, 22.2 m; Windcall's column, 30 m above where it
  is cast; Vinecall, 17.0 m, and it lets her Moonleap again in the air; Starfold in the air, 0.15 m each, twice.

| Io's attempt (all spells but the bridge) | From | Highest | Near the island |
|---|---|---|---|
| Jump, Moonleap, glide | the garden, 90.7 m | 113.8 m | 113.8 m |
| Updraft well, Moonleap, Vinecall, Moonleap, Starfold twice | the garden's well | 170.9 m | 170.9 m |
| Windcall, Moonleap, Vinecall, Moonleap, Starfold twice | the garden, 90.7 m | 181.6 m | **181.6 m** |
| Windcall cast in the air (refused) | the garden, 90.7 m | 113.8 m | 113.8 m |
| The same chain from the rim, then a glide | the rim | 198.9 m | 169.7 m |

**The island's surface is at 220.1 m.** That is 21 m above her best anywhere and 38 m above her best near it. None of
her attempts lands on it.

## Kore's climb
- From the Sky Garden, through the page's own touch controls (real touch events on the joystick, Jump and Cast): leap,
  cast the bridge while still rising, stand on it, leap again.
- She needs **5 bridges**, standing at 114, 136, 159, 182 and 204 m, then one leap and a glide onto the island:
  **about 32 seconds** from the garden.
- She stands still on each bridge while the Cast button is dim and gathering (4 seconds). A bridge holds 14 seconds, so
  there is time.
- The test turns her round on each bridge (as a look-drag would), so the stair zigzags up in one place.

## What waits there
- **The Splintered shards** (they teach Kore's Last Laugh), moved from camp altar 3. The test takes them there. They
  stand 3 m off the island's middle, because the middle has no floor to stand on.
- **Camp altar 3 now holds nothing.**

## The rest of the Drift
- With the fifth island gone, the step from the fourth island to the garden **failed**: the top of her leap was 91.8 m
  against the garden's 90.1 m, and she hit the garden's rock.
- **Smallest fix:** the fourth island is raised 5 m (68.1 m to 73.1 m), in `finds.json` `driftStep`. It still lands
  from the third island (whose leap tops out at 82 m).
- The whole stair now lands: the Moonstair's top, islands 1 to 4, the Sky Garden, in 38 seconds.

## The three central rites
- With the Briar Bell: the great altar lit at 10.1 minutes, 1,357 m. With Glasswater: 10.3 minutes, 1,238 m.
- **Glasswater was chosen.** It is 119 m shorter; the time is about the same, because its puzzle is guessed to take 30
  seconds longer. All three central rites (Glasswater, Star Orrery, Borrowed Flame) are now on the north side, on the
  way to the great altar and the way out. The Briar Bell joins the optional rites.

## Saves
Stage A and stage B saves both load. A stage B save where the Weaver's Rite had taught Threadbridge: Io loses it, Kore
keeps it, and the basket is given if the rite was done. All tested.

## The pace (the shortest path to leaving)

| min | XP | Lv | where | what | altar (pieces, candles) |
|---|---|---|---|---|---|
| 0.6 | 15 | 1 | camp altar 1 | Lilac blossom | **SET: found something to try** 1, 1 |
| 1.8 | 80 | 2 | Weaver's shrine | rite: the **Basket of yarn**; level 2 | 1, 1 |
| 3.1 | 100 | 2 | camp altar 7 | Moonstones | **SET, 3 changed: a bar filled and new pieces (basket on)** 4, 2 |
| 4.4 | 115 | 2 | camp altar 5 | Briar crowns | **SET: found something to try** 4, 2 |
| 6.0 | 180 | 3 | Borrowed Flame (central) | level 3, the bar stops; Kore's bridge hers for good | 4, 2 |
| 7.3 / 9.4 | 180 | 3 | Star Orrery, Glasswater (central) | rites | 4, 2 |
| 10.3 | 180 | 4 | the great altar | lit, the altar set there | 5, 4 |
| 11.4 | 180 | 4 | out over the north-east edge | the end card | |

- **Shortest:** 10.3 minutes to light the great altar, 11.4 to the end card, 1,238 m.
- **Doing everything:** 22.4 minutes, 2,811 m. The climb is in this path: the Sky Garden at 10.6 minutes, the shards on
  the lifted island at 11.0. The model counts the climb as a straight run (about 25 seconds); the real climb takes about
  32 seconds plus the four waits.

## The numbers
- Heaviest phone view: **2.01 M** triangles (aim under 2.1 M; stage B 2.00 M). Average 1.76 M.
- Page size: 15.70 MB, up 2.4 KB.
- Io's highest: 198.9 m anywhere, 181.6 m near the island. The island: 220.1 m. Kore: 5 casts, about 32 seconds.

## Checks (0 page errors, 0 requests to the internet)
- `rules_test.mjs` 67 of 67 (new: Threadbridge is Kore's only; the two proposals are in the data).
- `kore.py` 13 of 13 (Io's five named attempts; Kore by touch; the shards taken).
- `cast_rites.py` 21 of 21 (the Weaver's Rite gives the basket and no spell).
- `basket_pics.py` 3 of 3. `save_load.py` 12 of 12. `gear_forms.py` 5 of 5. `switches.py` 12 of 12. `weave.py` 9 of 9.
- `growth.py` 53 of 53 on the phone and on the laptop.
- `landmarks.py`: the Drift stair lands, the Sky Garden route lands. `checks.py` (steps 1 and 2): no errors; the coast
  still holds the witches in. `pace.py` and `measure.py` parts 0 and 1 ran.

## Calls he can overrule, and what each changes for the player
1. **Windcall rises only from the ground** (or from a bridge, which counts as ground). Eleven Altars lets it be cast in
   the air, and cast again at the top of each column, which climbs without end. With that, no height would be out of
   Io's reach. What a player who liked chaining it loses: casting it mid-leap to climb on and on. They can still ride it
   from any ground, including the Sky Garden and Kore's bridges. One data flag: `abilities.json` `windcall.fromGround`.
2. **Threadbridge's wait goes from 16 seconds to 4.** A bridge holds 14 seconds, so with 16 one bridge was gone before
   the next could be cast, and a stair could not be built. Does anything else become too easy? With a 4 second wait Kore
   can climb anything on the island by bridges, but nothing else here was closed to a climber: the only gate is this
   lifted island. Bridges still cannot get past the island's edge wind. One number: `abilities.json`
   `threadbridge.wait`.
3. **The island stands at 220.1 m**, 130 m above the Sky Garden. Kore's climb is 5 bridges and about 32 seconds.
   - **Fun or chore, honestly:** five repeats of the same leap, cast, stand and wait is on the edge of a chore on a
     phone. The 4 second wait on each bridge with the thumb off the joystick is the dull part.
   - **Can it be seen?** From the Sky Garden, looking up, the island is a dark shape high overhead. From the garden's
     middle it sits steeply above, so a player has to look up to notice it. Nothing on it shines from that far.
   - **If she falls partway:** she glides down holding Jump. A glide from the stair usually lands back on the garden,
     but she can drift off over the valley; then she has to climb back to the garden and start again.
   - **A lower island:** close one of Io's stacking tricks instead. If Vinecall stops letting her Moonleap again in the
     air, her best near the island drops to about 164 m (her best anywhere, from the rim, about 177 m), and an island at
     about 180 m needs 4 bridges. If Vinecall works only from the ground, her best near it is about 147 m, and an island
     at about 165 m needs 3 bridges. Height is one number: `finds.json` `driftLift.up`.
4. The fourth island is raised 5 m (`driftStep`).
5. Glasswater replaces the Briar Bell as a central rite.
6. The Splintered shards now wait on the island; camp altar 3 is empty.
7. Kore keeps Threadbridge if an old stage B save had it from the rite.

## What is rough
- The view from the garden shows the island against the sky, not the garden and the island together.
- In the climb test she is turned by setting the camera, not by a real finger drag.
- The pace model treats the climb as a straight run.
- The basket line names "the Io button" because that button shows the current witch's name.

## What could not be checked here
- A real Pixel 7a: whether the stair feels fair under a thumb.
- Falling partway and climbing again.
- The island's triangle cost from every far view. Only the usual 120 views were measured, and they stay under 2.1 M.

## Files
- **Added:** `tests/home-isle/basket_pics.py`, `island_pics.py`; `tools/home-isle/make_sheet3d.py`; this folder; results
  files ending `-step3d` and `results-basket.json`.
- **Changed:** `game/shared/rules/abilities.json` (Threadbridge: no rite, wait 4; Windcall: fromGround), `items.json`,
  `levels.json` (central rites); `game/home-isle/finds.json` (riteGives, driftLift, driftStep, the shards on the
  island, the basket no longer found), `isle_layout.js` (the island lifts), `isle_growth.js` (the rite's gift and lines,
  finds on Drift islands, loading old saves), `isle_cast.js` (Windcall from the ground, the bridge's wait);
  `tests/home-isle/kore.py` (rewritten), `cast_rites.py`, `save_load.py`, `rules_test.mjs`, `growth.py`, `landmarks.py`,
  `pace_policy.js`, `pace.py`, `balance.mjs` and their results; `build/home-isle.html`.

## The coordinator's check (Dec 9, 2026)

- **Looked at the sheet:** the Weaver's Rite and its new line, the basket on the altar ("Teaches Threadbridge (Kore 0
  of 60 XP)"), Kore's chooser with the bridge, the island from the garden, Io's best try, Kore's stair, the shards on
  the island, the tables.
- **Ran the rules test myself:** 67 of 67.
- **Opened the page myself** on the Phone setting at level 3 with every piece handed out: 0 page errors, 0 requests to
  the internet. Io's chooser listed Starbolt, Moonwell, Bramble Cradle, Lunar Mend and Tidewhisper: no bridge of
  thread. After the swap to Kore, hers listed Jest Sparks and Mirage: the bridge is not there until the basket is set on
  the altar, which is the rule.
- **Nothing was left running** after the restart. The changed files match the helper's list; the other four repos have
  no changed files.
- **Not re-run by the coordinator:** Io's five attempts, Kore's climb by touch, the rites, saving and loading, the
  walks, the Drift stair. Those are the helper's results.

**What the coordinator sees:**

- **The island is very hard to notice.** In the picture from the Sky Garden it is a small dark shape straight
  overhead, 130 m up. A player who does not look up will not know it is there, and nothing on the way tells them.
- **Five bridges is a long climb for one reward.** The helper calls it "on the edge of a chore", and I agree. Its own
  lower options are in call 3: 4 bridges at about 180 m, or 3 bridges at about 165 m, each by closing one of Io's
  tricks with the vine.
- **Two of Eleven Altars' numbers were changed to make this work** (Windcall from the ground; the bridge's wait from 16
  seconds to 4). Both are proposals in the data, and both change how those spells feel everywhere, not only here.
