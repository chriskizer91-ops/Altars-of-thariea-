# Home Isle, step 3e: the game teaches each new thing; the highest island in three bridges, with a glow (Dec 10, 2026)

Written by the Opus 5.5 helper (high effort) that built it; saved here by the coordinator, whose own check is at the
end. Christopher, after playing step 3d on his phone: "Yeah I am not even sure how to use vinecall or bridges", then "I
do think the game should walk a player through with instructions, at least the first time you encounter a new mechanic
or a new part of the game. I think that getting up to the highest island should take three Bridges with a glow and add
the teaching and then let's continue".

## Look at these first
1. `home-isle-3e-sheet.jpg` (1080 x 6,896): every lesson's first step on the phone; the chooser lesson and the practice
   climb step by step; the island's glow from the garden and from the valley; the numbers.
2. `lessons.md`: every lesson with its trigger and its words exactly as the card shows them. The words are proposals
   for him to mark up.
3. `rules-as-built.md`, `screenshots/`, and the rebuilt `build/home-isle.html` (15.7 MB, one file).

## What was built

**1. Lessons.** 32 lessons with 83 steps. All words, triggers, pointers and "done when" rules live in one data file,
`game/home-isle/lessons.json`. The engine is `game/home-isle/isle_lessons.js`.
- **When they show:** a lesson starts by itself the first time its trigger happens. One shows at a time and the rest
  wait in line.
- **The card:** one small card near the top with the title, "1 of N", one sentence, a Skip button, and "Got it" on
  steps that only tell. Text is at least 13 pixels.
- **What it avoids:** the card keeps clear of the thing it points at, of a screen's own heading, tabs and buttons, of
  the spell list, and of the lower part of the play screen (thumbs and witches). Other lines of text move to just under
  the card.
- **Pointing:** a pulsing gold ring goes round the real control, or a gold marker sits over the thing in the world (an
  edge arrow when it is off screen). Some rings show only at the right moment: in the air, coming down, or near the top
  of a Moonleap.
- **Moving on:** a step moves on only when the player does it. A step about a place waits with no card until she is
  there. Travel steps give way to a lesson about what she has just reached. Some steps go back one step when she misses
  (for example, falls off the bridge).
- **Saving and replay:** lessons are saved with the game. Gear's first page ends with "How to play": every lesson met,
  each one replayable. `?fresh` and "Start over" bring them all back.
- **In tests:** lessons are off unless the address has `&lessons`, so the earlier tests are unchanged.
- With lessons on, the old opening tip and the Moonleap and updraft lines are not given; the lessons teach those.

**The lessons, in the order a new player meets them:** walking and looking; Jump, Moonleap and gliding; Dash; Io and
Kore; your altar; Gear (your level and learning); things to find; shrines; choosing a spell, and Cast; kindling a
shrine from afar; rites; learned for good; a new level; the bar stops; resting; wearing things; flames and passives;
weaving; updrafts; the wind at the edge; each rite spell with one guided cast; the Basket of yarn and Kore's bridge;
climbing on bridges; the great altar; the island above the garden; the way out. The exact list and words are in
`lessons.md`.

**2. The highest island in three bridges.**
- The island stands at 175.1 m (`finds.json` `driftLift.up` 97).
- Vinecall rises only from the land, and so does Windcall now (`fromGround` "land").
- "From the ground" alone was not enough: Kore could save a bridge using the garden's updraft well (then a bridge at
  131.9 m), Windcall on the garden (a bridge at 142.8 m), Vinecall, or Windcall or Vinecall cast while standing on her
  bridge. So there is a second proposal: **a bridge is never spun while a well, Windcall or Vinecall has carried her
  since she last stood** (`threadbridge.notAfterLift`). All of these shortcuts were tested and are refused.
- **A bridge does not count as ground** for Windcall or Vinecall. If it did, Windcall from Kore's second bridge (136 +
  30 + 22 = 188 m) would skip the third. Io is unaffected either way, because she never has bridges.
- Vinecall's description now reads "...skyward, from the land under your feet." It used to say "Once in the air."

**3. The glow.** No new object and no light.
- The fifth island's own lilac veins run wider: about four times as much of its underside.
- The Splintered shards' own gold glimmer is seen from 700 m (other finds: 45 m), in motes 2.6 m across (others: 0.22
  m). The motes spill over the island's rim and drift down under it, so they show from below, and they stop once the
  shards are taken.
- Making the veins brighter showed no difference on the phone (they are already at full), so that was dropped.

## What the first-time walk found, and what was fixed
The walk is `tests/home-isle/walk.py` with `walker.py`. The test player knows nothing and does only what the card
points at, by touch, in a 412 x 915 window.

**Final run: 15 of 15.** From a fresh start it set the altar, kindled a shrine with a cast, solved the Weaver's Rite,
set the basket, walked Kore's bridge, did the practice climb, reached level 3, solved the three central rites, lit the
great altar, reached the Sky Garden, climbed to the island in 3 bridges (at 113.5, 136.2 and 158.9 m; 22 seconds) and
took the shards, then left through the eased wind. Nothing got stuck and nothing was skipped. 23 lessons and 60 steps
were shown.

**Two things the walk did not do as a player would:** it moved the witches straight to 9 far places (a shrine 20 m
off, the Weaver's shrine, Borrowed Flame, Glasswater, the nearest water's edge, the Star Orrery, the great altar, onto
the garden, and the north-east shore) to save hours of slow drawing on this machine; and the rite puzzles were solved by
test logic in Eleven Altars' own panels.

**Holes found and fixed:**
- In the altar view, the piece row was off the bottom of the screen. The thing pointed at now scrolls into view, and
  the card no longer covers the view's heading.
- The practice climb assumed she was Kore with Threadbridge already in hand. Two steps were added: "play as Kore" and
  "pick Threadbridge". Each passes by itself when already true.
- The straight path to the Drift's first island runs through the Moonstair's updraft well, which lifted her off her
  bridge on every try. The practice spot is now 42 m out and chosen clear of wells.
- Her follow camera cannot look up at the island. The island step now turns the camera up from behind her while it
  shows, then gives it back.
- The three-bridges step now stays up until she reaches the island (while she is within 120 m). It used to be the
  longest stretch with no guidance.
- **The way out:** the sea past the shore is too deep to walk into (an Eleven Altars rule). The lesson now says "from
  the shore, Jump, Jump again, and glide out over the sea". It starts near the shore; before, it waited until she was
  60 m from the island's border, out at sea, so it never showed. Lessons also now keep going after "Back to the
  island".
- The wind lesson closed by itself; it now needs "Got it".

**Longest stretch of play with no lesson under way:** 1.6 seconds (travel takes no play time, and the rite panels
pause the game).

## The numbers
- **Io's best:** 160.5 m anywhere (from the rim, 325 m away) and 143.2 m near the island: 14.6 m short of the island
  anywhere and 31.9 m short near it.
- **Kore:** from the garden at 90.8 m, three bridges by touch take about 20 seconds. With two bridges her best leap
  tops out about 159 m, 16 m short.
- **The bridge's wait:** standing on each bridge for Cast to light takes about 3.4 seconds, roughly a third of the
  climb. The 4 second wait is kept. 2.5 seconds (about 1.9 standing) is the option if it feels slow; it was not clearly
  better, so it was not changed.
- **The Drift's stair:** islands 1 to 4 and the Sky Garden all still land.
- **Phone triangles:** heaviest view 2.01 M (aim under 2.1 M), average 1.76 M, the same as step 3d. The glow views are
  1.52 M and 1.69 M.
- **Page:** 15,741,562 bytes, one file, 0 requests to the internet.
- **Thinking time with a card up:** the lessons take 0.00 ms in the middle case (0.10 ms at worst) of a 14 ms frame on
  this machine.

## Checks (0 page errors throughout)

| New test | Result |
|---|---|
| `walk.py` (the first-time walk) | 15 of 15 |
| `lesson_pics.py` (every lesson's first step: text at least 13 px, covers nothing it points at nor the witches; Skip; "How to play" lists 32 and replays; thinking time) | 38 of 38 |
| `step_pics.py` (the chooser and the climb step by step, by touch) | 4 of 4 |
| `reload_lessons.py` (no repeat after reload; old saves) | 10 of 10 |
| `glow_pics.py` | no errors |

Old saves are judged from the save itself (altar set, shrines kindled, rites, spells cast, things taken, a thing to
wear found, rested, level, great altar, island). Walking, jumping, Dash and switching witch count as done for any save.
A stage A save opens on the chooser lesson; a stage B save still teaches the basket; a step 3d save still teaches the
climb and the island.

Earlier tests, run one at a time: `rules_test.mjs` 67 of 67; `kore.py` 17 of 17 (now requires exactly 3 bridges and the
four refused shortcuts); `cast_rites.py` 21 of 21; `basket_pics.py` 3 of 3; `gear_forms.py` 5 of 5; `switches.py` 12 of
12; `weave.py` 9 of 9; `save_load.py` 12 of 12; `growth.py` 53 of 53 on the phone and on the laptop; `landmarks.py`
(the Drift lands); `checks.py` (no errors); `pace.py`; `measure.py`.

## Calls he can overrule
1. Windcall and Vinecall rise only from the land, and no bridge is spun after a lift. This is what keeps "three
   bridges" true by every route.
2. The island's height, 175.1 m.
3. The glow: wider veins, and the shards' gold glimmer seen from 700 m.
4. Vinecall's new words.
5. All the lesson words and their order (the chooser comes after the altar and Gear lessons), the practice spot, the
   camera's glance up, and the wording of the way out.
6. How old saves are judged.
7. The old Moonleap and updraft lines and the opening tip are dropped when lessons are on.
8. The 4 second bridge wait is kept.

## What is rough, and what was not checked
- Some lessons were shown only as first-step pictures and were never played through by the walk: the walk-up shrine,
  wearing, weaving, the updraft, the wind, and the guided Windcall and Vinecall casts. Moonstep's "at the water's edge"
  step shows no marker; the walk travelled there.
- The laptop's lesson flow (the cards name the key) was not walked.
- Some lines of text repeat what a card says, for example the basket's.
- Tapping Cast while it is dim shows "gathering again".
- The Laptop setting's look and a real Pixel 7a were not checked.
- Unsure: whether a player walking to the north-east shore will think to glide out (the lesson says it, but the deep
  water is Eleven Altars' rule); and the wording "a strong wind off the sea holds the witches on the island", which
  describes the existing mechanic and is not meant as lore.

## Files
- **Added:** `game/home-isle/lessons.json`, `isle_lessons.js`; `tests/home-isle/walk.py`, `walker.py`,
  `lesson_pics.py`, `step_pics.py`, `reload_lessons.py`, `glow_pics.py` and their results; `tools/home-isle/lessons_md.py`,
  `make_sheet3e.py`; this folder.
- **Changed:** `game/shared/rules/abilities.json`; `game/home-isle/finds.json` (the island's height, its glow);
  `game/shared/ea_patches.mjs` (the island's veins); `game/home-isle/isle_marks.js`, `isle_growth.js`, `isle_cast.js`,
  `isle_play.js`; `tests/home-isle/kore.py`, `rules_test.mjs`, `basket_pics.py`; `build/home-isle.html`.

## The coordinator's check (Dec 10, 2026)

- **Looked at the sheet:** the first step of the lessons on the phone, the chooser lesson in three steps, the practice
  climb in nine steps, and the island's glow from the garden and from the valley, with and without the glimmer. The
  cards sit at the top, clear of the buttons, and the gold ring is on the control each step names.
- **Ran the rules test myself:** 67 of 67.
- **Opened the page myself**, fresh, on the Phone setting with lessons on: 0 page errors, 0 requests to the internet.
  The first card read "Walking and looking, 1 of 2. Drag on the left side of the screen to walk." It is 340 pixels
  wide and 73 tall at the top of a 412 by 915 screen, and its smallest text is 13 pixels. The only new thing on the play
  screen is the card's Skip.
- **Did the first step with a real finger drag** on the left side: the card moved on to "2 of 2. Drag on the right
  side to look around."
- **One thing I found:** a short drag on the right (about a sixth of the screen's width) did not finish that step. The
  step waits until the view has turned about an eighth of a full turn in all. A player who looks only a little will see
  the card stay. It adds up across drags, so a second swipe finishes it; the amount is one number in the lessons' code
  and could be smaller.
- **Nothing was left running.** The changed files match the helper's list; the other four repos have no changed files.
- **Not re-run by the coordinator:** the 15-step first-time walk, the 38 lesson pictures, Io's attempts and Kore's
  three bridges, saving and loading, and the earlier tests. Those are the helper's results.

**What the coordinator wants Christopher to know:**

- **The proof of the teaching is still his own thumb.** The test player followed every card to the end, but it was
  carried to nine far places and did not solve the rite puzzles itself. Whether a person can find the Weaver's shrine,
  or the way up to the Sky Garden, from what the screen shows is the thing to watch when he plays.
- **Three spells now behave differently from Eleven Altars** so that three bridges stays true by every route: Windcall
  and Vinecall rise only from the land, and Kore cannot spin a bridge while a wind or a vine is carrying her.
