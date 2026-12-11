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
