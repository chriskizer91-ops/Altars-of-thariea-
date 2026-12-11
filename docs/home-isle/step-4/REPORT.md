# Home Isle, step 4, part 1 of 4: the animals in the world (Dec 10, 2026)

Written by the Opus 5.5 helper (high effort) that built it; saved here by the coordinator, whose own check is at the
end. Christopher, Dec 10, 21:43: "Yes if that makes sense. I think at this point everything that I've given you go with
what is the most logical thing out of the lore and the story that we've built ... So let's continue on". Step 4 is
creatures and fights; it is being built in four parts: the animals (this part), staged fights with the Gnaw's snarls,
the Blight Wraith, then the pace and the level bars.

## Look at these first
1. `home-isle-4-sheet.jpg` (1080 x 4,046): each animal cursed and calmed on the phone, a first calming step by step,
   Blade and the two forms, the numbers.
2. `rules-as-built.md`, `lessons.md` (the four new lessons' words), `screenshots/`, and the rebuilt
   `build/home-isle.html`.

## What was built (animals calmed in real time, never killed)
- **The five animals:** Eleven Altars' home-valley five, using its own creature code (`game/src/creatures.js` and
  `m7.js`): the Rot-Stag, Thornhound, Wickstoat and Glowcap (Christopher's M7 models) and the Gloam Moth. They wander
  and graze, see a witch, spark, chase and lunge. Their numbers are Eleven Altars' own, and the curse values match
  `foes.json`. Four small build-time changes to Eleven Altars' file (in `ea_patches.mjs`) fit it to this island's water,
  wall and collision; the other repo is untouched.
- **Where they live** (`game/home-isle/beasts.json`, a proposal): Eleven Altars' own placing (its `populate`), moved
  onto this island.
  - 4 calm ones and a cursed Thornhound and Rot-Stag near the start, at Eleven Altars' own distances.
  - 4 round each of the three Spires' places (Ember, Hollow, Tide), with Thornhounds first, as Eleven Altars has it.
    The lore says the Gnaw pin the Hollow Star at the Spires; the Spires themselves are not built.
  - 10 scattered, 55% cursed.
  - That makes 28 animals, 22 cursed. Eleven Altars has about 140 on a valley nine times this island's land.
- **Calming:**
  - **Spells:** every bolt she can cast calms, including what the altar lends and what she wears. The strength goes
    through the rules (her Magic against the animal's Ward and element). In Io's casts that came to 30 to 35 per
    Starbolt; each of Kore's sparks did 10.
  - **Blade:** Eleven Altars' gentle combo, of which a beast takes 0.3, and it pushes the animal back 2 m. The button
    shows only while a cursed animal is within 12 m.
  - **Kore helps:** as in Eleven Altars, about once a second.
  - **When it is calmed:** "The Rot-Stag is itself again", +10 XP (`xp.json` calmBeast), and +12 light to both
    witches. Then the thank-you: it walks to the witch who calmed it and bows (a moth hops), then goes back to the wild.
- **Hurt:** a lunge takes light through the rules (a Thornhound took 10 of Io's 100 at level 2). At no light the screen
  fades and both witches wake at the nearest raised camp altar, light full. A small light bar shows only while an animal
  is near or she is hurt.
- **First and full forms, now visible:**
  - **Bramble Cradle shows the difference best:** for 8 s, a lunge sends back thorns that calm the animal: 20% in first
    form, 33% in full (Leather Bracers worn). The curse bar drops when it lunges.
  - **Lunar Mend** heals 228 in first form and 380 in full, but the witches' light at level 2 is only 100 and 140, so
    both forms fill them completely. The difference will only show later in the game.
- **Lessons:** four new ones, with the same card, ring and "moves on when done": a cursed animal (tap Cast, keep
  casting), calmed (the thank-you), Blade, and her light. There are now 36 lessons with 88 steps.
- **"Look around"** (the coordinator's note from step 3e): now finishes after half the turning it needed before.
- **Saving:** calmed animals are saved and stay calmed after a reload or a rest.
- **Tests:** animals are off in tests unless the address has `&creatures`.

## Numbers
- **Page:** 19,488,577 bytes (it was 15.74 MB). The four M7 models with their painted pictures add 3.7 MB; the build
  used to leave them out.
- **Phone triangles,** 120 views with animals on: heaviest 2,017,268 (limit 2.1 M; 2,014,896 before), mean 1.77 M.
- **Animals awake at once:** at most 5 on the phone, and only those in view are drawn. Each animal is 17,000 to 31,000
  triangles. Worst case by arithmetic: five Rot-Stags all in the heaviest view would be about 2.17 M. That was never
  seen in any measured view, but it is possible.
- **Frames per second:** cannot be measured honestly here (this machine draws in software). The thinking per frame is
  7.6 ms with five animals awake against 7.4 ms without.
- **Calming by touch** (taps on Cast; Kore's bolts beside):

| Animal | Taps | Kore's bolts | Time |
|---|---|---|---|
| Thornhound | 2 | 9 | 4 s |
| Rot-Stag | 3 | 3 | 6 s |
| Wickstoat | 2 | 0 | 4 s |
| Glowcap | 1 | 9 | 6 s |
| Gloam Moth | 2 | 7 | 5 s |

## Checks (0 page errors and 0 internet requests throughout)

| New test | Result | What it covers |
|---|---|---|
| `beasts.py` | 13 of 13 | each of the five calmed by touch, with its thank-you and XP; a lunge; Blade; both forms; the number awake |
| `beasts_walk.py` | 7 of 7 | fresh start with lessons on: a first-time player following only the cards calmed the Thornhound; after a reload it is still calmed and the lessons don't repeat |
| `beasts_time.py`, `measure.py` | measure only | thinking time per frame; triangles with animals on |

Earlier tests, run one at a time (animals off by default): rules 67 of 67; lesson_pics 42 of 42; reload_lessons 10 of
10; kore 17 of 17; cast_rites 21 of 21; basket 3 of 3; gear_forms 5 of 5; switches 12 of 12; weave 9 of 9; growth 53 of
53 on the phone and on the laptop; landmarks (the Drift still lands); checks (0 errors); save_load 12 of 12; the 3e
walk 15 of 15.

## Calls he can overrule
1. Where the animals live and how many, following Eleven Altars' placing scaled to the island.
2. Only 5 awake at once on the phone (Eleven Altars: 16), to stay under 2.1 M triangles.
3. A calmed animal stays calmed for good. Eleven Altars has no rule: its valley is made fresh every time it opens. The
   lore says a calmed beast goes back to its wild life.
4. The thank-you is a bow, or a hop for the moth (from the lore's list).
5. Bramble Cradle's thorns last 8 s.
6. The Blade button shows only near an animal. Its numbers are Eleven Altars' own, plus the meadow's push-back.

## Rough
- In some "cursed" pictures the animal is small or partly behind Io. The Glowcap and Moth are hard to see on the sheet.
- The first-cast line still says "Here it kindles a shrine it strikes" even when the bolt hits an animal.
- Kore helps a lot, so Io's taps are few.
- Lunar Mend's two forms look the same at level 2.

## Not checked
The laptop with animals; several animals lunging at once; being overwhelmed and waking up (built, not watched in a
test); the worst case for triangles.

## The helper's question before part 2 (staged fights)
The proven way is the test meadow's: carry its arena page (8.06 MB) inside this page. That takes the page from 19.5 MB
to about 27.5 MB, mostly because the arena carries its own second copy of both full-size witches.
- (A) Carry the arena as it is: about 27.5 MB; proven; quickest.
- (B) Build the staged fight inside this page, reusing the full-size witches already loaded, Coven's battle rules and
  screen, and Eleven Altars' snarl knot: about 20 to 21 MB; more work; needs its own camera work.
- (C) The arena with Coven's lighter witches: about 22 to 23 MB; breaks "use the full size model". Not recommended.

## The coordinator's check (Dec 10, 2026, late evening)

- **Looked at the sheet.** The calmed animals and the lesson cards read well. The cursed pictures show a violet glow
  and sparks more than the animal.
- **Ran the rules test myself:** 67 of 67. Nothing was left running; the changed files match the helper's list; the
  four other repos have no changed files.
- **Opened the page myself** on the Phone setting with animals on: 28 animals, 22 cursed, all five kinds; 0 page
  errors; 0 requests to the internet.
- **Calmed a cursed Rot-Stag with the page's own Cast button:** 2 taps, XP 60 to 70, "The Rot-Stag is itself again.
  +10 XP" on the screen, and it came to Io for its thank-you. The Blade button appeared beside Dash only while the
  cursed stag was near, and was gone after. Picture: `coordinator-rot-stag-check.jpg` (calm, cursed, thank-you).
- **One thing I found: the cursed animal cannot be seen.** Once it has noticed Io, the cursed Rot-Stag is wholly
  hidden inside a solid violet ball about as tall as she is. In Eleven Altars' own pictures a cursed beast is the
  animal itself with violet over its coat. The helper is asked to compare with Eleven Altars' page and mend it in the
  next part.
- **Not re-run by the coordinator:** the other four animals, the lunge and waking at camp, the first-time walk with the
  new lessons, saving, and the earlier tests. Those are the helper's results.

**The coordinator's choice on the question: (B), the fight inside this page.** One copy of the witches means the phone
holds half as much in memory during a fight (the test meadow's fights ran at 10 to 12 frames a second on the Pixel),
the download stays near 20 MB, and the full-size models are kept. It is a building choice, not lore; Christopher can
overrule it.

**Words for Christopher to confirm:** the first new lesson says "A cursed animal: a snarl is gnawing its light." That
takes the names *snarl* and *the Gnaw* from Eleven Altars' lore; whether those names stand in this game was an open
question of his.

---

# Home Isle, step 4, part 2 of 4: staged fights, and the mends to part 1 (Dec 11, 2026)

The helper's report, saved by the coordinator, whose own check is at the end. The machine restarted during this run
and stopped the helper for about six and a half hours; it picked up from its notes.

## Look at these first
- `home-isle-4-sheet.jpg` (now 1080 x 5,582). Section 1: the five cursed animals before the mend (inside a solid
  violet ball), now (the animal in its cursed colours), and calmed. Sections 2 to 5: a first calming by the cards, a
  staged fight step by step, the fight lesson cards, and a first look at the wraith.
- `build/home-isle.html`: 19.56 MB (15.74 MB before step 4), one file, 0 internet requests.
- `rules-as-built.md` (now with the drawing cap, the aura, the staged fights and the Blight Wraith); `lessons.md` (38
  lessons, 93 steps).

## Part 2: staged fights inside the page (the coordinator's choice B)
- **How a fight starts:** walking can start a fight with snarls at random. The night closes in like an iris, and the
  fight is staged where the witches stand. Both full-size witches stand side by side, facing 1 to 3 snarls (25% / 50% /
  25%). Each snarl wears his drip candle; the lore's candle stub has no model.
- **How turns work:** Coven's turn rule, wait mode. Each has a bar that fills: Io in 3.2 s, Kore in 3.0 s, a snarl in
  4.2 s. When her bar is full, the fight waits and her menu opens.
- **What she can choose:** every spell she has, plus Blade and Run (Run works one try in two). Travel spells are shown
  dimmed.
- **Snarl numbers:** 120 points of curse; it hits for 9. Starbolt takes off about 36 to 54; Jest Sparks about 156 over
  three hits.
- **Winning and losing:** cutting a snarl loose gives 8 XP (new deed `cutSnarl` in `xp.json`). A win puts them back at
  the exact same spot (0.000 m) and saves. A loss wakes them at a camp altar.
- **The camera**, following his Dec 7 words: a wide shot from behind and above takes in the whole fight; when a witch
  casts, the camera looks at her from her side and a little in front, so she is never seen side-on; the witches always
  face the foes.
- **Where fights cannot start:** within 45 m of a camp altar, 30 m of a shrine, 60 m of the great altar and 60 m of
  the start; never during a shrine rite, a lesson, a talk or another fight. After a fight there is a calm stretch of
  250 m (300 m before the first fight). The rate is one number: `fights.json` `encounter.perMetre` = 0.0012, about one
  fight every 830 m walked.
- **The fight lesson:** 4 cards. Step 3 is skipped when there is only one snarl to aim at.

## The mends to part 1
1. **The violet ball:** the shell is no longer drawn; the animal shows in its cursed colours (`beasts.json`
   `aura.shown: false`).
2. **The first-cast line** "Here it kindles a shrine it strikes" shows only when the bolt hits an altar or shrine.
3. **Blade:** pictures retaken in the open.
4. **Overwhelmed** 30 m from a camp altar: they wake at that camp altar. **Three animals lunging at once:** tested.
   **Worst case for triangles** (five Rot-Stags in the heaviest view): 2.17 M with nothing done. New rule: on the
   Phone, animals are drawn nearest first, and only while the picture stays under 2.1 M (`beasts.json` `drawCap`).
   With the rule that view is 2.08 M (2 drawn, 3 held back).

## Why the rules test said 62 of 67 after the restart
The new switch `levels.json` `greatAltars.home.asks.wraith: true`: the great altar now refuses while the wraith
stands, so the old checks that lit it were refused. Those checks now pass "wraith beaten" when they light the altar,
and a new check confirms the altar refuses while the wraith stands. No check was weakened. Now 68 of 68.

## Two test changes to know about
1. **A bug the helper made and fixed:** one edit switched off the button for talking to things nearby. Six earlier
   tests caught it; fixed; everything rerun.
2. **A test rate raised:** in `fights.py` the walking check raises the encounter rate for the test only, from 15 times
   to 40 times (at 15 times a 141 m walk with no fight happens about 8% of the time by chance, and it did once). The
   game's own rate is unchanged. That test's triangle count had read 0.00 M (read before a frame was drawn); it now
   reads at most 1.83 M. A separate measure, `fight_tris.py`: 3 snarls at 5 places, wide view and while casting, at
   most 1.77 M; the wraith fight 1.74 M.

## Tests (all on the final build, one at a time)
New: fights 12 of 12; beasts 13 of 13; beasts_mend 9 of 9; beasts_walk (first-time walk: calming, then a random fight,
save, reload) 8 of 8; lesson_pics 44 of 44.
Earlier: rules 68 of 68; reload 10 of 10; kore 17 of 17; cast_rites 21 of 21; basket 3 of 3; gear 5 of 5; switches 12
of 12; weave 9 of 9; growth 53 of 53 on the phone and the laptop; save_load 12 of 12; walk3e 15 of 15; landmarks (the
Drift lands); checks (0 errors). Creatures and fights stay off in tests unless the address asks (`&creatures`,
`&fights`, `&encounters`).

## Numbers
Phone triangles out walking: heaviest view 2.02 M, average 1.77 M (120 views, animals on). In fights: at most 1.83 M.
Frames per second cannot be measured here (software drawing, about 5 in the pictures); thinking time 7.6 ms a frame
with animals, 7.4 ms without. Card text at least 13 px.

## Calls he can overrule
Snarl 120 points of curse and 8 XP each; the bar times; the fight camera; not drawing the aura shell; the drawing cap;
staging fights where the witches stand; the snarl wearing his drip candle; travel spells dimmed in fights.

## Built, waiting for part 3's check: the Blight Wraith
At the Ember Spire's place, in the south-east. It rises when the witches come within 40 m and starts a staged fight; in
the test it was won in 13 taps, about 68 s, cutting 4 threads. It stays beaten after a reload. `levels.json`
`asks.wraith: true` means it must be beaten before the great altar can be lit. The place and the switch are proposals.

## Rough
- Grass and trees partly hide the Glowcap in its "now" and "calmed" pictures.
- The candle on a snarl is small and hard to see.
- On the first fight card, the "itself again +10 XP" line from the calming just before overlaps the card.
- In the first fight a player has about 4 turns with no lesson card.
- After a loss the witches wake at a far camp, so the wraith should not start again at once; if they are somehow still
  near it, it could.
- Not checked: a real Pixel 7a; real frames per second.

## The coordinator's check (Dec 11, 2026)

- **Looked at the sheet.** The before-and-after row is clear: each cursed animal is now his model in violet, not a
  ball. The fight screens are uncluttered: names of the foes at the top, one menu, two bars at the bottom.
- **Ran the rules test myself:** 68 of 68, and read how the helper changed it: the old lighting checks now say "wraith
  beaten", and one new check confirms the altar refuses while the wraith stands. Nothing was weakened.
- **Nothing was left running;** the changed files match the helper's list; the four other repos have no changed files.
- **Opened the page myself** on the Phone setting. Looked at a cursed Rot-Stag from the side: the animal reads, violet
  over its coat. Started a fight with two snarls where Io stood and won it with the page's own menu: 5 taps, both
  witches cast, XP 60 to 76 (8 for each snarl), back 0.0 m from where it began, "The snarls are gone. The island is
  quiet a while." 0 page errors, 0 requests to the internet. Smallest menu text 13 px. Picture:
  `coordinator-part2-check.jpg`.
- **One thing I found: the fight camera can end up inside a tree.** My fight began beside a tree, and the wide view was
  filled with leaves; neither snarl could be seen in the wide view or while Io cast, and Io was cut off at the edge of
  the screen. Fights are staged where the witches stand, so this will happen in any wood. The helper is asked to mend
  it before the wraith.
- **One thing to weigh in part 5:** in my fight Io ended at 99 light of 100 and Kore at 100. Two snarls did no harm
  worth the name. That is a pace question, with the level bars.
- **Not re-run by the coordinator:** the random start while walking, Run, losing and waking at camp, the wraith fight,
  the first-time walk through a calming and a fight, saving, and the earlier tests. Those are the helper's results.
