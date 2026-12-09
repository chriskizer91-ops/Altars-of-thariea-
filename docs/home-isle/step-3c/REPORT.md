# Home Isle, step 3b, stage B: casting, the six rites, Kore's own way, first and full forms (Dec 9, 2026)

Written by the Opus 5.5 helper (high effort) that built it; saved here by the coordinator, whose own check is at the
end. Christopher, after stage A: "Yes, please start sage B. Now." Stage A's report is in `docs/home-isle/step-3b/`.

There are two honest limits, both set out below: Kore's problem is not a true gate (Io can still get there another
way), and the difference between a spell's first and full form cannot be seen yet.

## Look at these first
1. `home-isle-3c-sheet.jpg` (1080 x 5,354): setting a piece at camp, then casting on the way; a shrine kindled by a
   cast; the six rite puzzles on the phone; what each rite's spell does in the world; Kore's way in four pictures; the
   great altar's line with rites missing; the Gear screen with forms; the pace table and the numbers.
2. `rules-as-built.md`, updated.
3. `screenshots/` (31 pictures) and the rebuilt `build/home-isle.html`.

## What was built, and from what

**1. Casting in the world** (`game/home-isle/isle_cast.js`)
- **What she can cast.** Each witch can cast what she has right now: what she knows for good; what a set piece or a
  worn thing lends her; the rite spells she has learned; her first-form spells.
- **The controls.** One Cast button, above Jump. One chooser, a small pill beside it: tap it for a short list, and each
  spell says where it comes from ("hers for good", "from the altar", "from what she wears", "first form"). A spell lost
  by changing the altar leaves the list at once. On a keyboard: F casts, V picks the next spell, 1 to 9 pick from the
  list. Nothing else is new on the play screen.
- **Eleven Altars' own world looks:** Starbolt (Io, one homing bolt) and Jest Sparks (Kore, three sparks fanned out);
  Mirage (Kore's special: a burst and a quick step); the six rite spells, with their own looks, chimes and waits, from
  `fieldspells.js`, unchanged.
- **What a cast does here.** A bolt that strikes a sleeping shrine kindles it ("kindled by the spell", +15 XP). The
  walk-up prompt is still there. A shrine that holds a rite only says so (Eleven Altars' rule).
- **Spells with no world look in Eleven Altars** (they are fight-only there). Each got the nearest existing look of its
  element: Emberleaf, Tidewhisper, Rootsnare and Gale Knot use the Starbolt bolt in their element's colour (Eleven
  Altars' own colours); Moonwell and Lunar Mend use Io's special ring in the heal colour; Bramble Cradle uses the same
  ring in leaf green. These are seen and heard and kindle shrines. Nothing else, because there are no creatures.
- **Sound.** Eleven Altars' bolts have no sound of their own; the rite spells chime as they do there.
- **First cast.** The first time each spell is cast, one line says what it is and what it does.

**2. The six rites** (Eleven Altars' `rites.js` puzzles, on their six shrines)
- At a rite's shrine the prompt is "Begin the rite" and opens Eleven Altars' own puzzle panel.
- Solving it kindles the shrine, gives 30 XP for the rite and 15 for the shrine, and makes the rite's spell **both
  witches' for good**. The other five shrines kindle as before.
- The great altar now asks for **level 3 and three rites**. Its line names what is left in plain words, for example:
  "The great altar stands dark. Still to do: the Rite of the Star Orrery and the Rite of Borrowed Flame."
- **The three central rites (a proposal):** Briar Bell (teaches Windcall), near the start; Star Orrery (Starfold), in
  the north; Borrowed Flame (Lantern Sight), in the north. They were chosen so one sits near the start and two sit
  north, toward the great altar and the north-east way out; Lantern Sight points to unfinished places, which helps on
  the way. **The pace model shows this choice is not the shortest:** it backtracks about two minutes to the Briar Bell.
  Glasswater in its place might be shorter (not measured). The model also does not show the player using these spells
  on the way. The three can be changed in `levels.json` (`greatAltars.home.asks.rites`).
- **The three optional rites, and the reason to come back** (not tested as routes, except the vine's lift):
  - **Moonstep** (Glasswater): she walks the lake at full speed and stands on it. The Islet sits in the lake's middle,
    but swimming already gets there, so this is a faster way, not a new place.
  - **Threadbridge** (Weaver's): gives Io Kore's way of climbing with the bridge.
  - **Vinecall** (Alderroot): a measured lift of 12.5 m from the ground. With a Moonleap after it, it should reach the
    Drift's lower islands and high places without the Moonstair.
- **XP.** The bar still stops at 180 XP (level 3). Rite XP past that still teaches but is not kept. The island now
  holds **525 XP**: 9 landmarks 180, 11 shrines 165, 6 rites 180 (it was 345).

**3. Kore's own way**
- **The piece:** Eleven Altars' "Basket of yarn". It is built in Eleven Altars' workshop, and the catalog's "cloth,
  books, bells, threads" group taught nothing. It is found at Thimble Cottage, 105 m from the start.
- **What it does:** set on the altar, it lends **Kore Threadbridge** (thread is hers). It becomes hers for good at 60
  XP. Io cannot learn it from the basket.
- **The problem:** the Drift's first floating island. Its top is 32 m above the ground.
  - As Io, from beside it: jump, Moonleap and glide top out at 29.6 m against a top at 38.1 m. She cannot land on it.
  - As Kore: Moonleap, cast Threadbridge while still rising, stand on the bridge in the air, leap again. She lands on
    the island.
- **Honest limit: this is not a true gate.**
  - This page already gives both witches walkable ground everywhere, Moonleap (about 24 m), gliding, four updraft
    wells and swimming.
  - Io can still reach that island by the Moonstair's stair and a glide, or by the Sky Garden's updraft.
  - The helper found no existing place on Home Isle that is closed to Io.
  - A real Kore-only problem needs his decision: for example a high place with no stair or updraft, or a rule that
    stops Io. Nothing was invented.
  - Also, the Weaver's Rite near the start teaches Threadbridge to both witches. On the shortest path that happens at
    minute 1.8, so Kore's edge does not last long unless that rite's reward changes. He decides.

**4. First and full forms** (in the rules, the data and the Gear screen)
- Lunar Mend and Bramble Cradle are Io's from the start in a first form at six-tenths strength (`levels.json`
  `firstForm` 0.6).
- Its teacher set or worn gives the full form at once; enough XP makes the full form hers for good. Taking the teacher
  off before then drops her back to the first form, and her XP toward it is kept.
- The numbers come from Coven's `battle/rules.js`: Lunar Mend heals 228 in first form and 380 in full; Bramble Cradle
  sends back 20% as thorns in first form and 33% in full.
- The Gear screen's new "First and full forms" section says this in plain words and numbers.
- **The visible difference waits for fights.** Their real animations are Coven's staged fight moves, which are not in
  this page. Their world look here is borrowed, so making a smaller version of it would be faking. Making it visible
  needs fights on this page with Coven's Lunar Mend and Bramble Cradle moves, each with one tweak for the first form
  (a smaller ring or fewer thorns).

**5. Kept and saved**
- Everything from stage A and from steps 1 and 2 is kept.
- The save now carries: rites done, rite spells learned, shrines kindled, and the spell chosen in the chooser. A stage
  A save still loads: no rites, and the chooser starts on her bolt.

## The pace: the shortest sensible path to leaving
Real distances, running at 7 m a second, straight lines (a lower bound). Puzzle times are the helper's guesses for a
first-time player: Borrowed Flame 45 s, Briar Bell 60, Glasswater 90, Weaver's 45, Star Orrery 60, Alderroot 60.

| min | XP | Lv | where | what happened | altar (pieces, candles) |
|---|---|---|---|---|---|
| 0.6 | 15 | 1 | camp altar 1 | Lilac blossom | **SET: found something to try** 1, 1 |
| 1.8 | 80 | 2 | Weaver's shrine | rite (Threadbridge); Lunar Mend learned; level 2 | 1, 1 |
| 2.0 | 100 | 2 | Thimble Cottage | Potion bottle, Rabbit's Tooth, Basket of yarn | 1, 1 |
| 3.1 | 100 | 2 | camp altar 7 | Moonstones | **SET, 3 changed: a bar filled and new pieces** 4, 2 |
| 4.4 | 115 | 2 | camp altar 5 | Briar crowns | **SET: found something to try** 4, 2 |
| 6.0 | 180 | 3 | Borrowed Flame (central) | level 3, the bar stops | 4, 2 |
| 7.3 / 9.2 | 180 | 3 | Star Orrery, Briar Bell (central) | rites | 4, 2 |
| 10.2 | 180 | 4 | the great altar | lit, the altar set there | 5, 4 |
| 11.2 | 180 | 4 | out over the north-east edge | the end card | |

- **Shortest:** 10.2 minutes to light the great altar, 11.2 to the end card, 1,361 m, 3 sets of the altar.
- **Doing everything:** 21.7 minutes (the great altar at 20.7), 2,477 m, 9 sets. Seven were for new pieces found, one
  for a bar filling (level 3, at 6.6 minutes), and one for both (3.1 minutes).
- **Returns to camp:** the model never turns back for camp. It sets the altar when it passes a camp altar, and each
  set above is labelled with why.
- **Against his aim of 60 to 90 minutes a land:** this page is about 11 to 22 minutes at running speed. Real play
  (paths, looking around, reading) might double that, which is still short. What would have to grow: creatures and
  fights (Eleven Altars' valley counts about 800 XP of deeds); the Hollow Star; lore to find; more reasons to explore.
  Padding the island would not fix this.

## The numbers
- Heaviest phone view: **2.00 M** triangles (aim under 2.1 M). Average: 1.76 M.
- Page size: **15.7 MB**, 37 KB more than stage A. The casting and puzzles are Eleven Altars' code; the puzzles'
  painted roundels are drawn in code.
- Thinking time per frame on this machine (no graphics chip): 6.7 ms with no spells, **8.2 ms with spells in the air**
  (a Windcall column, a bridge, a Lantern Sight trail and six Starbolts).
- The test panel's thinking time: 7.9 ms standing, 14.9 ms gliding. Stage A read 8.2 and 12.4; gliding moves around
  between runs on this machine.

## Checks (all with 0 page errors and 0 requests to the internet)
- `rules_test.mjs` 64 of 64 (now with forms, the rites the great altar asks for, and saving).
- New: `cast_rites.py` 22 of 22 (a cast kindles a shrine; a rite shrine refuses a bolt; all six rites solved through
  the panel; each spell's look; the great altar refusing, then lighting); `kore.py` 8 of 8; `gear_forms.py` 5 of 5;
  `cast_think.py` ran.
- `save_load.py` 11 of 11, with stage B's state and with a stage A save.
- `growth.py` 53 of 53 on the phone and on the laptop (the three central rites are done there by the rules' own steps;
  the panels themselves are proven in `cast_rites.py`).
- `switches.py` 12 of 12. `weave.py` 9 of 9.
- Steps 1 and 2: `checks.py` and `landmarks.py` show no errors; the coast still holds the witches in, and the Drift and
  Sky Garden routes still land. `pace.py` and `balance.mjs` updated.

## Calls he can overrule
- Which three rites are central, and that it is three.
- The Basket of yarn as Kore's piece, its place at Thimble Cottage, Threadbridge for Kore at 60 XP, and the new "cloth"
  piece kind that gives no strength.
- The Weaver's Rite teaching Threadbridge to both witches.
- The borrowed looks for the elemental spells and heals.
- First form at 0.6, applied only to Lunar Mend and Bramble Cradle on Home Isle.
- Rite XP past the bar's stop is not kept.
- The puzzle-time guesses in the pace model.
- Where the Cast button and the chooser sit.

## What is rough
- Kore's problem has the other ways up described above.
- In the "Io at the foot" picture, Io is small and partly behind the buttons.
- The rite panel covers the lower screen while it is open (Eleven Altars' own panel).
- The spell pictures share the scene with earlier casts.
- The heal ring's particles are large on the phone.

## What could not be checked here
- The Pixel 7a itself: frame rate and how the thumb buttons feel. Sound.
- The optional spells' routes (the Islet, the Drift's lower islands, Elderhollow's treetop), beyond the vine's lift.

## What the next step (creatures and fights) will need
- Things for a bolt to strike: Eleven Altars' targeting and hit code is ready to borrow.
- Fight numbers for the elemental spells (Eleven Altars' `fight.js`).
- Coven's staged moves for Lunar Mend and Bramble Cradle, so the forms can be seen.
- Mirage's decoy (needs foes). Kore's taunts.
- XP from calming beasts, and how it sits with the bar's stop.

## Files
- **Added:** `game/home-isle/isle_cast.js`; `tools/home-isle/make_sheet3c.py`; `tests/home-isle/cast_rites.py`,
  `kore.py`, `gear_forms.py`, `cast_think.py` and their results; this folder.
- **Changed:** `game/home-isle/isle_growth.js` (rites, shrine kindling, what the great altar asks, saving the chooser,
  test switches doing the rites), `isle_play.js` (casting wired in, Moonstep's floor), `finds.json` (the basket);
  `game/shared/altar_rules.js` (rites asked, forms, saving rites), `growth_ui.js` (forms on the Gear screen);
  `game/shared/rules/abilities.json`, `levels.json`, `items.json`, `altar-pieces.json`; `tests/home-isle/rules_test.mjs`,
  `growth.py`, `switches.py`, `save_load.py`, `balance.mjs`, `pace_policy.js`, `pace.py`, `measure.py` and their
  results; `build/home-isle.html`.

## The coordinator's check (Dec 9, 2026)

- **Looked at the sheet:** the casting pictures, all six rite panels on the phone, what each rite's spell does, Kore's
  way in four pictures, the great altar's line, the Gear screen with forms.
- **Ran the rules test myself:** 64 of 64.
- **Opened the page myself** in a phone-shaped window on the Phone setting, fresh: 0 page errors, 0 requests to the
  internet. The play screen now has seven buttons: Gear, the witch's name, Talk, Dash, Jump, Cast, and the chooser.
  Cast is 76 pixels across; the chooser is 68 by 44.
- **The chooser as Io at the start** lists Starbolt and Moonwell ("hers for good") and Bramble Cradle and Lunar Mend
  ("first form").
- **Cast a bolt at a shrine myself:** I walked Io to 12 m from the Moon Circle shrine, where there is no walk-up
  prompt yet, and tapped Cast. The shrine kindled: XP went from 0 to 15.
- **The changed files match the helper's list**; the other four repos have no changed files.
- **Not re-run by the coordinator:** the six rites solved through their panels, Kore's climb, saving and loading, the
  53-step walks, the pace model, the measure. Those are the helper's results.

**What the coordinator wants Christopher to know:**

- **Kore's problem is real to do, but it is not hers alone.** She can climb to the Drift's first island on a bridge of
  thread from beside it, where Io's best leap falls 8.5 m short. But Io can still get there by the Moonstair or an
  updraft, and the Weaver's Rite, two minutes in, teaches the same bridge to both witches. Whether Kore keeps the
  bridge to herself, and whether there should be a place only it can reach, are his decisions.
- **The upgrade from first to full form cannot be seen on this page.** The rule and the numbers are in, and the Gear
  screen shows them. Seeing it needs fights.
- **The island is still short:** about 11 minutes on the shortest path and about 22 doing everything, at a run in
  straight lines. His aim is about an hour a land. The helper's view, which I share: the time has to come from creatures,
  fights and things to find, not from making the bars bigger.
- **The three central rites send the player back** about two minutes to the Briar Bell near the start. Glasswater in
  its place may read better on the map. One line in a table changes it.
