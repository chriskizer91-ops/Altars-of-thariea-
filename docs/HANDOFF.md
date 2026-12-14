# Altars of Thariea: handoff for a fresh session (written Dec 11, 2026, night)

> **Since this was written (the fresh session, Dec 11 night to Dec 13 night):** the workspace is set up as
> `docs/how-it-is-built.md` says ("On a fresh machine"). Christopher chose Mirrormere as the next land
> (`docs/plans/mirrormere.md`; his words in `docs/decisions.md`). **Built on Mirrormere:** step 1 (the land), step 2
> (every place of Eleven Altars' Mirrormere at full size), three look passes on the land (rock faces, haze, the lake
> as a mirror, a tree rule for the camera, the lodge's bank), and step 3 in stages: **stage A** (the growing: arriving
> at level 4, seven camp altars, the finds, level 5, the great altar gives level 6, saving, Kore swims with Io) and
> **stage B** (casting in the world, Moonstep on the lake, the Rite of the Still Mere at the standing stones, Reedbreath
> and the dive to the drowned village, a view under the water). `build/mirrormere.html` (20.4 MB), `game/mirrormere/`,
> `tools/mirrormere/`, `tests/mirrormere/`; reports, sheets and the coordinator's checks in `docs/mirrormere/step-1/`,
> `step-2/`, `look-1/`, `look-2/`, `look-3/`, `step-3a/`, `step-3b/`, `look-4/`. Home Isle's page changed once, for the Talk camera
> on an upright phone (its fingerprint now starts 131a4096444d08f4).
> **His standing words, Dec 12:** "our main focus is that it runs smoothly and looks great on the laptop" (Laptop
> first in every check, measure and picture), and, on passes that make something look better, "Always do that going
> forward as we finish this game" (do them without asking; show before and after). Reedbreath comes across. Dec 13:
> "It looks good on the laptop and the phone lets continue".
> **Watch for:** the server behind a session restarts without warning and stops a running helper (four times so far);
> its files survive and it can be resumed by a message to its id, so helpers must keep NOTES.md after every step.
> **Look pass 4 (Dec 13 night), built and checked:** the lake bed under the water has moving light, lake weed and
> stones; the Laptop chooser shows every spell; a shorter first-cast line (`docs/mirrormere/look-4/`). Known and left:
> she walks through the bed's stones, and the weed vanishes in one frame when a shallow dive ends.
> **PAUSED, Dec 14 morning, by Christopher:** "I think we come to a pause point I think working out every single story
> beat the way that I want it because I think the next AI model is about to come out and it can build all of this
> looking better fast". **Do not start building again until he says so.** The work now is deciding the story with him.
> **Parked:** step 3 stage C, the lessons. Its helper was stopped by a server restart when nearly done; its work is on
> the branch `wip/mirrormere-3c-lessons`, NOT checked by the coordinator (the helper's notes say: lesson walk Laptop
> 34 of 34, Phone 26 of 26, card pictures 41 of 41 on both, coming from Home Isle 13 of 13; not done: the older checks,
> the measures, the Home Isle check, the sheet, `lessons.md`, the report). `main` is the last checked game (look pass
> 4). **When building starts again:** finish and check stage C, then step 4 (creatures and fights; revisit the 200 XP bar),
> step 5 (one game across two lands). **Waiting on him:** the three questions at the end of stage B's report (should
> Moonstep bear Kore too; Crescent Cut in the chooser or only in fights; should the great altar's dais show from under
> the water), whether he wants fish in the drowned village (new models), four pictures for the Pearls, Water lilies,
> Lily-pad jar and Heron skull, who the nomadic people are, and where the old growth, the Colossus and his towers go.

For the next session that works on this game with Christopher. He asked for it on Dec 9: "I'm going to start a fresh
session for more building of the land. So you will write a handoff document after we have figured out the rules
situation and have it all locked in and decided." Read this, then `docs/decisions.md` (his words, newest first; where
anything here differs from it, his words win).

## 1. Who you are working with, and his house rules

Christopher (Chris) can't code. He builds by talking, and tests on a Pixel 7a phone and an MSI laptop in Edge.

- **Plain words.** No code talk unless he asks.
- **Prove every step** with screenshots and simple numbers, and always show him the result.
- **Keep phone screens uncluttered.**
- **Downloads are one self-contained HTML file.**
- **Ask before building anything big,** and ask which model and effort level to use for helpers. His standing choice
  (Dec 6): "fable 5.2 set to high to make each character model and Opus 5.5 set to high for the environment and most of
  the rest of the work with Fable 5.2 set to high as the coordinator. But let's do this once step at a time". Helpers
  that build 3D models: Opus 5.5 at high or extra-high effort.
- **His other repos are read only** unless he says otherwise. Never write to Coven of the Moon Faire, Eleven Altars,
  The Cast of Five, or his Fantasy Item Modeling Resource.
- **Final Fantasy 9 is a reference for feel and mechanics only.** Never its names, lore or look.
- **The witches' outfits come from costumes his wife designed.** Never redesign them; never change the witch models.
- **His world's lore is his.** Ask; do not invent names, people, places or canon. Something he has not confirmed is a
  proposal, not a decision. Record his decisions in `docs/decisions.md`, dated, in his words.
- **Where he has not said** (Dec 10): "go with what is the most logical thing out of the lore and the story that
  we've built ... and if that checks out then I think that's the direction". So: where a choice follows from the lore
  already built, make it, say so, and list it as a call he can overrule.
- **His model rule:** sculpt very detailed (a million triangles or more), bake onto a simpler game model, paint from
  pictures that already exist.
- **The spelling is Thariea** in this game's name.

## 2. What the game is

**Altars of Thariea** is his main game: Io and Kore, two witches, on the continent of Aethermoor, with Eleven Altars'
lore and mechanics and Coven of the Moon Faire's detailed witches and staged-fight feel. It is built from copies of both
older games at build time. Eleven lands, each with a great altar; the first is **Home Isle** (Eleven Altars' home
valley, the Moonwood). He aims for 10 to 15 hours for a standard playthrough and 25 to 30 exploring everything, and
expects Home Isle to be about an hour.

## 3. Where everything is

Repo `chriskizer91-ops/Altars-of-thariea-`, branch `main`.

| What | Where |
|---|---|
| His decisions, in his words | `docs/decisions.md` |
| **The playable page** (one file, 19.6 MB) | `build/home-isle.html` |
| **The rules as they are in the page today,** with where each number lives | `docs/home-isle/step-4/rules-as-built.md` |
| Every lesson's words | `docs/home-isle/step-4/lessons.md` (40 lessons, 97 steps) |
| Each step's report, picture sheets and the coordinator's checks | `docs/home-isle/step-1/` to `step-4/` (`REPORT.md` in each) |
| The balance report from the virtual play testers | `docs/balance/home-isle.md` (targets, changes and numbers beside it) |
| Every animal and beastie: which have a model | `docs/creatures-inventory.md` |
| How the page is put together, and how a later land reuses it | `docs/how-it-is-built.md` |
| The rules of growing as first proposed, with what he decided | `docs/plans/leveling-rules.md` |
| The item catalog and level plan | `docs/catalog/` (and a Sheet: https://claude.ai/artifact/JYdFiJizH7fsxUeJkRrS6e) |
| The game's parts | `game/home-isle/` (this land), `game/shared/` (every land), `game/shared/rules/*.json` (the numbers) |
| Build and tests | `tools/home-isle/`, `tests/home-isle/` |
| His drip candles as models | `assets/3d/candles/` |
| Side jobs for another session | `docs/side-jobs/HANDOFF.md` |

**To rebuild:** `sh tools/home-isle/setup.sh` once (it needs read-only clones of Eleven Altars, Coven and The Cast of
Five; see `docs/how-it-is-built.md`), then `node tools/home-isle/build.mjs` (about a second).

**Tests to run after every change,** one at a time: `node tests/home-isle/rules_test.mjs` (77 checks);
`node tests/home-isle/playtest.mjs --check` (the virtual play testers; 122 targets; 20 s); then the page tests in
`tests/home-isle/` (Python Playwright, slow: this kind of machine draws in software at about 1 to 5 frames a second).
The list is in `docs/how-it-is-built.md`. Animals, fights and lessons are off in tests unless the address asks:
`&creatures`, `&fights`, `&encounters`, `&lessons`. Other switches: `?fresh`, `?level=1..4`, `?xp=`, `?have=all`,
`?boss=easy|medium|hard|crazy`, `?bossBeaten=hard,medium`.

## 4. The rules he chose (all in `docs/decisions.md`)

- **One altar that grows with Io and Kore.** It holds level + 2 pieces and as many candles as the level. It is planned
  in Gear ("Your altar") and made real with "Set my altar" at a camp altar. A set piece's spell can be used at once;
  enough XP makes it "hers for good"; then keep the piece for its strength or make room. Nothing is used up.
- **Candles:** "each level requires a candle": singles on levels 1 to 3, clusters of 2 or 3 from level 4.
- **Great altars give levels.** Inside a land levels come from XP; the great altar (its empty candle holders show what
  is needed) gives the first level of the next land and eases the wind that walls the land in.
- **Names:** the eleven little altars are *shrines* ("kindle a shrine"); the lesser altars are *camp altars* ("set my
  altar at camp").
- **Home Isle asks less before leaving:** three rites are central (Glasswater, Star Orrery, Borrowed Flame: a
  proposal); the rest are reasons to come back.
- **Weaker starting spells where the upgrade can be seen.** Kore needs an early reason to be chosen.
- **The bridge of thread is Kore's alone,** lent by the Basket of yarn, which the Weaver's Rite gives. The Drift's top
  island is the place only the bridge reaches: three bridges, and it glows.
- **The game teaches each new mechanic the first time it is met.**
- **Two kinds of fighting** (Dec 7): cursed animals in the world are calmed in real time, never killed; beasties are
  random encounters that go to a staged fight, where both witches use their spells.
- **Fight balance matters, and there are virtual play testers** (Dec 11).
- **Gate bosses have four settings,** Easy, Medium, Hard, Crazy, picked at each land's gate boss; the pick can stay or
  go lower than the lowest setting an earlier gate boss was beaten at, never higher; "crazy is the hardest and virtually
  impossible to beat the final boss".
- **The final boss is the Gnaw's Cold Heart,** already modelled in Eleven Altars (not yet a fight in this game).

## 5. What is built on Home Isle (all in the page)

1. **The island and its landmarks at full size** (steps 1 and 2).
2. **Growing** (step 3): the one altar; levels by XP with bars of 140 and 280 on this island; the great altar's three
   holders, lit at level 3 for level 4; the wind easing and an end card on leaving; saving in the browser; casting in
   the world with a spell chooser; first and full forms of spells; Kore's bridge; 40 lessons that point at the real
   button and move on when the step is done, replayable from Gear ("How to play").
3. **Creatures and fights** (step 4):
   - **Animals:** Eleven Altars' home valley five (Rot-Stag, Thornhound, Wickstoat, Glowcap, Gloam Moth), 28 on the
     island, 22 cursed; calmed with spells or a gentle blade; a thank-you; saved.
   - **Staged fights with the Gnaw's snarls** (1 to 3, each round his drip candle), started at random while walking
     (about one every 250 m; none near altars, shrines or the start, or during a lesson), staged on the clearest ground
     nearby with every shot fitted so both witches and every foe are in view; back to the same spot.
   - **The gate boss: the Blight Wraith** at the Ember Spire's place in the south-east. Four threads: spells unweave
     the thread in front until it frays, then a Blade cut snaps it. It must be cut loose before the great altar can be
     lit. A "How hard?" card when it rises; the setting beaten at shows in Gear.
   - **The virtual play testers:** the staged fight's rules live in one file with no drawing
     (`game/home-isle/fight_rules.js`), used by the page and by a fast runner. Seven scripted players
     (`tests/home-isle/testers.js`) play every fight at four kits, 200 times each, against targets he can change
     (`docs/balance/home-isle-targets.json`). The page and the runner were proven to agree event by event.
4. **Pace, by the model:** shortest way about 20 minutes (level 3 at minute 14); everything about 35 minutes. The
   model's player never stops to read or look; real play is longer.

## 6. What is not done, and what is his to decide

**Never checked on a real Pixel 7a since step 1:** saving (if the browser refuses, the page says so, and the game would
need to be hosted at a web address), frames per second with animals and fights, the dark at a fight's start, whether a
person can follow the lessons and find the places between them. This is the most useful next thing he can do.

**Open questions that are his (lore and design):**
- One Blight Wraith or three (Eleven Altars' lore has three, at the Ember, Hollow and Tide Spires)?
- Do the Hollow Star and the Starfall happen on Home Isle? (Home Isle is short of his hour without them.)
- Do the names *snarl* and *the Gnaw* stand in this game? (The lessons use them.)
- Which foes are weak to which element? No foe on Home Isle is, so Gale Knot, Rootsnare, Tidewhisper and Emberleaf
  have no reason to be picked in a fight; Moonwell heals 24 against Lunar Mend's 228.
- A lone snarl is no threat (nobody loses more than 7% of their light). The coordinator proposed making a lone snarl
  hit harder; he has not answered.
- The island's people and town; Noi and the airship; whether the game begins on Home Isle; how it starts and ends.
- Still proposals from the leveling plan: 2 flames a candle; the herbs' numbers; whether worn things each teach; why
  camp altars stand where they do; why great altars are half set; why the wind holds and drops.
- Torches or oil fires for great altars need a picture from him.
- All the lesson words, the four settings' names, lines, numbers and default, and every "call he can overrule" listed
  at the end of each section of `docs/home-isle/step-4/REPORT.md`.

**Known faults and gaps:**
- The first-time walk still misses an animal's thank-you about 1 run in 8 (`beasts_walk.py`); one cause was found and
  fixed (a calmed animal fell asleep on its way); a second is not found. The test now saves what each calmed animal was
  doing when it fails.
- Calming animals in real time is not play tested by the virtual testers (the animals' behaviour runs inside the drawn
  scene and would need moving into a no-drawing file, as the fights were).
- The laptop has not been walked with lessons, animals and fights (only the growth walk and the picker's keys).
- The item catalog and its Sheet still mention a dropped rule ("a piece of its own land").
- Level bars 140 and 280 are the coordinator's proposal for this island.

**Next building, as he has said it:** more of the land. `docs/how-it-is-built.md` ("What a later land reuses") says
what a second land needs. The Cold Heart's three-part fight on each setting, and how Crazy grows land by land to
"virtually impossible", are written as proposals in `game/shared/rules/bosses.json` and `rules-as-built.md`.

## 7. How this session worked, and what to watch for

- A **coordinator** (Fable 5.2, high) talked with Christopher, wrote helpers' briefs, checked every hand-back itself on
  the Phone setting (412 x 915, touch), saved the helper's report with "The coordinator's check" under it, and did all
  git work. A **helper** (Opus 5.5, high) built and tested. Helpers never use git and never write in the other repos.
- **The machine restarts without warning** (four times on Dec 11). Helpers keep a `NOTES.md` with a line after every
  finished test, work in small saved steps, and run slow tests one at a time; after a restart, read the notes and the
  changed files before going on.
- **Say what was checked by whom.** The coordinator's own checks found real faults each time (a cursed animal hidden
  in a solid ball; the fight camera inside a tree; the hard fight won with four taps; an animal walking into a staged
  fight; a lesson card over the boss picker). Do not pass a helper's results on as your own.
- Commits end with the session's own trailer lines; push to `main`.
