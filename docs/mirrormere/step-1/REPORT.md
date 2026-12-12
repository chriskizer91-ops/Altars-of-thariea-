# Mirrormere, step 1: the land to walk (Dec 11, 2026)

Written by the Opus 5.5 helper (high effort) that built it, for the coordinator to check and save. Christopher's go-ahead: "Yes let's begin" (Mirrormere next). On how Io and Kore arrive: "Yes noi's ship". Coven of the Moon Faire, Eleven Altars and The Cast of Five were only read. Home Isle's page was not changed (checked byte for byte, below).

(The helper handed this text back in its message; the coordinator saved it here unchanged. The coordinator's own check is at the end.)

## Look at these first
- `mirrormere-sheet.jpg`: one tall picture for the phone, 1080 x 6,491. It has:
  - where Mirrormere is on his map
  - the land as built, from above, with where each picture was taken
  - 13 views in the page (9 on the Phone setting, 4 on the Laptop setting)
  - the start screen and the test panel
  - the numbers beside Home Isle's
- `build/mirrormere.html` (at the top of the repo): the page. One file of 9.5 MB, no internet needed.
- `screenshots/`: each picture on its own. Also in this folder: `land-map.png` (the land from above) and `where-on-his-map.png`.

## What was built, and from what
- **The land:** Eleven Altars' own cut of Mirrormere from his map (its `regions/mirrormere.js`), built at ONE THIRD.
  - That cut is the crater and lake at atlas 1384, 2480. It has one height and one kind of ground every 40 m, and the crater's ridge line as the border.
  - Lengths are a third. Heights are a third too, measured from the lake, so the lake stays at Eleven Altars' own water level and every slope keeps its steepness.
  - Eleven Altars' region kit makes it playable, unchanged, as on Home Isle.
  - The lake is not round: it has two arms, joined west of a point of land that reaches in from the east.
- **Why Eleven Altars' cut and not Coven's map pictures:** Eleven Altars' chapter finds every one of its places from this very land when it loads (`sites.js`).
  - I ran it on the one-third land and it found them all: the landing, the lodge 83 m along the shore from it, the jetties, the three standing stones, Stillwater's bay and nest, the drowned village under the east shore, the Pearl Spring, and three rim cairns.
  - So step 2 can put the places where Eleven Altars puts them.
  - Coven's map pictures are the same map, so nothing is lost.
- **What Eleven Altars' chapter does to its land, done here the same way:**
  - The drowned island is raised in the middle of the lake (its `island.js`): a rocky shelf 15 m across at full size, a hand's depth under the water, knee-deep to wade on.
  - The trees are cleared round the landing.
  - There is no altar, dais, centre stone or broken pillars yet. Those are step 2's.
- **Past the ridge:** Eleven Altars' own "far land" for Mirrormere, at one third. It is the map all round the crater, at low detail, fading into the haze. The land just past the border sinks under it, as Eleven Altars' chapter does, so the ground never ends in a cut edge.
- **The wall:** the crater's ridges.
  - The wind turns the witches back at the border exactly as on Home Isle's page (the same lines). On foot it holds her about 40 m inside the ridge line; gliding at it, the same.
  - A line comes up on screen: "A strong wind off the ridge pushes you back."
  - The region kit's own wall of thick pines, rocks and brush stands along the border, with Look A firs for its pines.
- **The look:** Home Isle's.
  - Coven's dusk and his Coven ground textures.
  - Look A trees for Eleven Altars' pines, oaks and birches, and Eleven Altars' plants (willows, glowcaps, ferns, reeds, lilies).
  - Half the grass, and one wind with gusts. No corruption is placed.
  - Planting follows Eleven Altars' own rule for its regions (it has no special rule for Mirrormere), by the map's kinds of ground. So it is a lake among pines: about 13,300 firs, 420 birches, 1 oak and 1 willow.
- **The witches and moving:** Home Isle's page as it is today, with its later steps left off.
  - Both full-size witches: Io's hat, and Kore's veil (with Home Isle's Dec 8 walking veil) and cloth.
  - Swap, follow, walk, run, jump, glide, Moonleap, dash and Talk.
  - The three settings (Phone, Laptop, 10M View), "smooth 30" on the Phone, and the test panel behind the corner numbers.
  - Nothing new on the screen: the corner numbers, Io, Talk, Dash, Jump.
- **The start:** where Noi's airship sets down in Eleven Altars (`sites.js` "landing"). It is a flat bit of shore on the north side of the point of land that reaches into the lake from the east, north-east of the island and 185 m from it. There is no ship or jetty yet.
- **Left out on purpose (later steps):**
  - the lodge, the jetties and every other place
  - altars, shrines, candles, Gear, growing and lessons
  - animals, beasties and fights
  - saving, and any link to Home Isle's page

## For step 5 ("one game across two lands"): how the page was made
`game/mirrormere/mere_play.js` is a copy of **today's** Home Isle `isle_play.js`, not step 1's. So it has everything Home Isle has learned since: the walking veil, and the moving code that already knows about casting on water and updrafts.

What differs from Home Isle's page, and nothing else:
- **The land:** `MereWorld`, `merePlace` and `mere_data.js` instead of `IsleWorld`, `islePlace` and `isle_data.js`. There is no open sea.
- **The later parts are not started:** landmarks, growing, casting, lessons, animals and fights. Their slots are kept and left empty (`marks`, `growth`, `cast`, `lessons`, `beasts`, `fight`), with "if there is one" guards where the page calls them.
- **The words:** the title, "Mirrormere test" in the panel, "Mirrormere." on arrival, the wind's line, and no "E use · G gear" in the laptop hint.
- Every change is marked "Altars (Mirrormere):".

So folding the two pages into one means one shared page, with a land (its world, place, data and parts) chosen when it starts.

The other copies:
- `tools/mirrormere/build.mjs` is a copy of Home Isle's build without its growth rules and item models. It adds one marked change to a copy of Eleven Altars' far-land file: how far the far land reaches.
- `tests/mirrormere/drive.py` is a copy of Home Isle's.

## Sizes and times (at one third)
| | |
|---|---|
| The crater, inside the wind's line | 1.06 km west to east, 0.82 km north to south; 0.58 km² |
| The lake | about 600 m west to east, 400 m north to south; 0.15 km² of water |
| The ridge, above the lake | 51 to 150 m (middle 109 m). Home Isle's Moonwood rim: 53 to 100 m |
| The drowned island | 185 m from the start, in a straight line; knee-deep (0.44 m of water where she stood) |
| Round the lake on its outer shore, at a run | 254 s (about 4 minutes), 1.9 km point to point, 2.5 s of it swimming |
| From the start to the island | 38 s: 6 s to the deep water, a jump in, then 30 s swimming |
| A Moonleap from the start | rises 23 m, glides 178 m, lands in the lake |
| A glide off the north-west rim (114 m above the lake) | 523 m in 35 s: right across the crater |

## The numbers
Home Isle step 1's way of measuring: a 640 x 400 window, 30 spots on dry land each facing four ways (120 views).

| | Home Isle, Phone | Mirrormere, Phone | Home Isle, Laptop | Mirrormere, Laptop |
|---|---:|---:|---:|---:|
| Start view | 1.79 M | **1.64 M** | 2.51 M | **1.82 M** |
| Average of 120 views | 1.74 M | **1.70 M** | 2.24 M | **2.26 M** |
| Heaviest view | 1.91 M | **1.88 M** | 2.72 M | **2.71 M** |
| From the air | 1.03 M | **1.60 M** | 1.55 M | **1.64 M** |
| Draw calls, average | 171 | **143** | 187 | **157** |
| Page size | 9.5 MB | **9.5 MB** | | |
| Load time, this kind of machine | 11.8 s | **5.1 s** | 12.5 s | **4.8 s** |

- The heaviest Phone view is 1.88 million triangles, under the aim of 2.1 million. It is on the west rim, looking across the crater. The two full witches are 1.03 million of every view.
- 10M View loads with no errors, and its start view is 2.17 million triangles. It was not walked.
- Thinking time per frame on this machine, Phone setting, from the test panel's own run: 6.4 ms standing, 7.0 ms gliding. Home Isle step 1 was 7.4 and 13.4 on its machine. Posing the witches is most of it, as on Home Isle.
- Home Isle's "from the air" view had one witch out of the picture (0.69 M of witches). Here both were in it.
- Load times here were measured in this machine's test browser. Home Isle's were measured on Dec 8 on that session's machine, so they are only a rough comparison.

## Checks (all in `tests/mirrormere/`, each rerunnable, one Chrome at a time)
Every run: 0 page errors, 0 requests to the internet.

**`checks.py`** (`results-checks.json`), on the Phone setting:
- **The start:** both witches stand on dry ground at the landing, feet on the ground to the centimetre, on flat ground. The nearest tree or rock is 25 m away. They are still standing after a second.
- **Into the lake on foot:** she wades from 19 m out and stops where the water is 0.9 m deep. That is Eleven Altars' own rule, as on Home Isle. With one tap of Jump she goes in and swims from 43 m out.
- **To the island:** reached in 38 s (one jump, 30 s swimming). Standing there, she is on her feet and not swimming, in 0.44 m of water. The panel line says "The drowned island".
- **Round the lake:** 32 points on the outer shore, all reached, 254 s, never stuck.
- **The border:** walking straight at it for 20 s, the wind held her 40 m inside. A Moonleap and glide straight on out from there got no nearer than 38 m, and the wind's line came up.
- **Moves:** jump 1.4 m. Moonleap 23 m up, gliding down 2.4 m a second. The rim glide is in the table above.
- **Talk and swap:** Talk on (Kore's veil 0.5, the two 1.7 m apart) and off (veil back to 0.25). Swap to Kore and back.
- **The frame cap,** in the page's own loop on made-up screens: smooth 30 gives 60 frames from 180 refreshes of a 90-a-second screen, every one 33.33 ms apart. The Phone setting starts at smooth 30.

**`measure.py`** (`results-measure.json`): the numbers above, 120 views on each of Phone and Laptop.

**`panel_run.py`** (`results-panel.json`): the panel opens from the corner numbers and its frame cap switch shows Smooth 30. "Run the test" runs to the end, and every switch, the cap and where the witches stood are put back.

**`smoke.py`** (`results-smoke.json`): the page opened as a player opens it.
- Phone: from the start screen, tap "Phone" in an upright touch window. The screen shows the numbers, Io, Talk, Dash and Jump. The cap is 30, and the page runs its own loop for 20 s.
- Laptop: the same, clicking "Laptop". The screen shows Io and Talk, with no cap.
- 10M View: opened by address.

**`shots.py`:** the pictures. I looked at every one.
- The witches are in view, and on the ground or in the water where they should be.
- The water sits at its level.
- No trees stand in the lake or float.
- There is no seam or cut edge where the land meets the far land.
- Nothing is pitch dark or blown out.
- What I did not like is under "Rough".

**Map pictures:** `landmap.py` reads the land as built; `tools/mirrormere/land_picture.py` and `make_sheet.py` draw it.

**Home Isle unchanged:**
- `node tools/home-isle/build.mjs` wrote a `build/home-isle.html` identical byte for byte to the saved one (sha256 starts 147e4d13b5df29c1).
- `rules_test.mjs`: 77 of 77. `playtest.mjs --check`: 122 of 122.
- The one file they rewrite (`tests/home-isle/results-rules.json`, its "when" line) was put back as it was.

**Fixed along the way:**
- A boulder hung over the edge of a bank. Rocks and bushes whose ground drops away under them are no longer placed.
- The region kit's own sea sheet showed the frame's square edge in the far south-west, beside the far land's sea. That sea is now left to the far land.
- The cliff faces showed long streaks of the rock picture. It is now laid on them from the side too.
- The first start (Eleven Altars' "spawn", 9 m inland of the landing) stood at the foot of a steep bank, facing it. The start is now the landing itself.

## Calls he can overrule
1. **The land is Eleven Altars' own cut** (`regions/mirrormere.js`) at one third, for the reason above.
2. **Which way round:** the right way round for the map, so north is ahead when facing north. This is Home Isle's call 1. Eleven Altars' own 3D world shows its lands as a mirror image of its map.
3. **Heights a third, measured from the lake,** so the lake stays at 3 m and slopes keep their steepness. At one third the crater's shores are mostly low cliffs.
4. **The start is Eleven Altars' landing,** not a shore due north. It is on the north side of the point of land from the east, north-east of the island. The witches face along the longest stretch of open water from there (north-west, up the north arm), because toward the island a hill on the same point of land is in the way.
5. **The drowned island is as Eleven Altars' chapter shapes it:** under the water and knee-deep, so it cannot be seen from the shore until step 2 brings its arch and broken pillars. Its code also levels the ground in three low rings where the great altar's dais will stand. With no dais yet, that ground is just under the water.
6. **The far land past the ridge** is Eleven Altars' own for Mirrormere, at one third.
7. **The border is Eleven Altars' ridge line, and the wind is Home Isle's.** On foot and in the air it holds her about 40 m inside the line, so she never reaches the ridge's very crest. The line it shows is mine: "A strong wind off the ridge pushes you back."
8. **Planting** uses Eleven Altars' region rule in its own full-size numbers: pines on ground over 140 m up and within 140 m of the ridge at full size (here 49 m up and 47 m from the border). I made two changes:
   - Willows grow within 22 real metres of the water (not a third of that), but only on banks under 4 m above it. Otherwise they stood on the cliff tops. On these steep shores that leaves one willow.
   - Home Isle's rule that no rock or bush stands on a cliff face, plus none hanging over a ledge.
9. **The rock picture is laid on cliff faces from the side** (only in Mirrormere's page).
10. **Names in the panel's line,** only seen when the panel or Tab is open: "Mirrormere", "The Mirror" (the lake, as Eleven Altars' notes call it), "The drowned island", "The crater rim". The arrival line is "Mirrormere."
11. **The landing is cleared of trees** as Eleven Altars' chapter does: 20 m round it, and its willows 62 m round it.

## Rough
- **Few gentle shores.** At one third most of the lake's edge is a low cliff. The landing's point of land is the one real beach. Walking in, she stops at the deep water until a jump takes her in, as on Home Isle; a player may not guess that.
- **The cliff faces are big plain walls** of grey rock with the region kit's ledge stripes. The steep slopes above them read very pale under the dusk haze. On the upright phone, pines on the far slopes can look as if they hang in the haze.
- **The start looks across the north arm at a cliff wall,** not at the island. The island can't be seen from anywhere on the shore yet.
- **The grass is thin almost everywhere.** It is pine ground, which Eleven Altars' rule gives about half the grass of Home Isle's valley, and then the page halves it as on Home Isle. The ground mostly shows Coven's forest floor picture.
- **One willow and one oak** in the whole crater; it is nearly all firs.
- **The wind is hard to see in a still picture;** the line shows. Gusts were not pictured: `?gust=demo` works as on Home Isle, but I did not try it here.
- **Talk on an upright phone:** its close, side-on camera leaves both witches just off the sides of the screen. **Home Isle's page does the same.** I checked it on a 412 x 915 window: Io is at 1.76 and Kore at −1.91, where the screen runs from −1 to 1. It is the same code, so I left it. The Talk picture on the sheet is on the Laptop setting.
- The gliding sparkles are big blobs on the Phone setting, as on Home Isle.

## Not checked
- **Nothing was run on a real phone or laptop.** This machine has no graphics card and draws 1 to 5 frames a second. Real frame rates, how smooth 30 feels, motion and touch are for Christopher on the Pixel 7a and the MSI.
- The 10M View setting was only opened (start view, no errors). It was not walked or measured over 120 views.
- Only part of the crater was walked: the outer shore loop, the lines to the island and to the north border, and the north-west rim. The east and south ridges were not walked to the wind.
- What the camera sees with the witches under the water's surface, long play, and memory use on a phone were not checked.
- `sites.js` was only run, not looked at place by place. It found 1 camp-altar spot, not 7, because they must stand 300 m apart and at one third there is little room. That is step 2's to settle.

## What step 2 will need (questions)
1. **Places at full size on the one-third land.** Eleven Altars' `sites.js` measures in real metres. On this land it puts:
   - the lodge 83 m along the shore from the landing
   - the drowned village 136 m away, under the east shore
   - the Pearl Spring 316 m away
   - the standing stones and Stillwater's bay about 450 m away, on the west side

   Should step 2 take them as it finds them? It finds only one camp-altar spot of seven: fewer camp altars, or closer together?
2. **Talk on an upright phone** (both pages): change the Talk camera so both witches stay on the screen? That would change Home Isle's page too.
3. Is the start where he pictures Noi's ship setting down (on the point of land from the east), or should it be on a shore due north?

## How to rebuild
Run `sh tools/home-isle/setup.sh` once (the same work folder as Home Isle). Then `node tools/mirrormere/build.mjs` (about a second). The cut is only made again with `python3 -I tools/mirrormere/cut_mirrormere.py`.

Tests, one at a time:
- `python3 -I tests/mirrormere/checks.py`
- `measure.py phone 0`, then `phone 1`, `laptop 0`, `laptop 1`
- `panel_run.py`, `smoke.py`, `shots.py`

Then `landmap.py` and `python3 -I tools/mirrormere/make_sheet.py` for the sheet.

## The coordinator's check (Dec 11, 2026, night)

Done by the coordinator (Fable 5.2, high) itself, not by the helper: the page opened on the Phone setting, 412 x 915,
touch, with the game's clock stepped by hand. The script is `tests/mirrormere/coordinator_check.py`, its numbers
`tests/mirrormere/results-coordinator-check.json`, its pictures in `coordinator/`. On this machine (no graphics card);
nothing on a real phone.

**What I confirmed**
- Only new files were added: `git status` shows nothing of Home Isle's or of `game/shared/` changed, and the other
  games' copies have 0 changed files. Home Isle's page is still the saved one byte for byte (147e4d13b5df29c1).
- `node tools/mirrormere/build.mjs` writes the same `build/mirrormere.html` again, byte for byte (aa48b7fa3acff3fe).
- The page loaded in 5.0 s with 0 page errors and 0 requests to the internet.
- I looked at the helper's whole sheet. It shows what the report says.

**What I checked that the helper had not**
- **Getting out of the lake.** With most shores being low cliffs, could a swimmer be stuck in the water? From the
  drowned island I sent her to dry ground in 16 directions all round. **16 of 16 reached,** in 22 to 88 s, never stuck,
  with 1 to 3 taps of Jump each.
- **The border on all four sides** (the helper walked the north only): east, south, west and north, 20 s walking
  straight at it each. The wind held her 40 to 41 m inside every time, and its line came up.
- **What the player sees from the start in every direction** (`coordinator/start-four-ways.jpg`), and toward the
  island: a steep bank fills the screen behind and to the right; the island's direction is hidden by the hill, as the
  helper said.
- **Swimming out and looking back, and standing on the island looking four ways.**

**What I found (none of it stops him walking the land; all for step 2 or his eye)**
1. **Kore falls behind at the water.** When Io jumps in and swims, Kore is still on the shore 14 s later
   (`coordinator/toward-island-swimming-island.jpg`, third picture). At the end of 3 of the 16 crossings she was 34 to
   40 m behind; in the other 13, 3 to 16 m. It is Home Isle's follower, unchanged, but Mirrormere is mostly water, so it
   shows here.
2. **At the border the wall of pines fills the screen.** On the west side the camera sits inside a fir's branches
   (`coordinator/borders-east-south-west-north.jpg`, third picture). Home Isle's edge is open sea, so this is new here.
3. **A white glare on the water** fills the left of the screen when standing on the island facing one way (the same
   picture as 1, fourth). The other three ways are fine.
4. **The helper's "Rough" list is fair,** and I would put two of them first for his eye: the big plain grey cliff
   walls, and that the start looks at a cliff and a bank and not at the lake's best view.
5. The corner numbers read "210 fps" in my border pictures. That is my test walking with drawing switched off, not the
   page.

**Not checked by me:** the helper's `checks.py`, `measure.py`, `panel_run.py` and `smoke.py` were not rerun (I read
their results files; my own run covers loading, walking, swimming, the island and the border). Walking by thumb on the
touch joystick, the Laptop setting and 10M View were not driven by me. Nothing on a real phone.
