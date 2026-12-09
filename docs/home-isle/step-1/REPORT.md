# Home Isle, step 1: the island to walk (Dec 8, 2026)

Written by the Opus 5.5 helper (high effort) that built it; saved here by the coordinator, whose own check is at the
end. Christopher's go-ahead: "let's continue to step one of home aisle and this is my go-ahead". And: "Yes I like a
smooth 30 as a setting for the phone". Coven of the Moon Faire, Eleven Altars and the test meadow were only read.

## Look at these first
- `home-isle-sheet.jpg`: one tall picture for the phone, 1080 x 6,489. Where the island is, what came from where, the
  landmark map, 17 views in the page and the numbers.
- `build/home-isle.html` (at the top of the repo): the page. One file of 9.5 MB, no internet needed.
- `screenshots/`: each picture on its own. Also here: `landmark-map.png`, `what-came-from-where.png`,
  `where-on-his-map.png`.

## What was built, and from what
- **The island:** cut from his map of Aethermoor (Coven's map pictures) at atlas spot 420, 2732, at one third. The
  outline, heights and kinds of ground are his. About 1.7 km east to west and 0.96 km north to south; 0.85 km² of land.
- **The Moonwood valley:** worked out inside the page from Eleven Altars' own valley code, at one third. It keeps the
  ten-sided rim, the lake, the ponds, the gorge and falls, the mesas, the hills, and the levelled spots where its
  landmarks and altars stand. 647 m across the rim. The crest stands 53 to 100 m up; the valley floor is about 4 to 9 m
  up, the lake lies at 3 m and the sea at 2 m.
- **The join** (the only part made up; pink on the sheet): past the crest, the rim's outer slope falls away the way
  Eleven Altars' own map edit has it. Where his map's ground is higher, the map's ground stays, rising from the crest
  over 40 m. North and south of the valley this adds land where his map had sea; Eleven Altars' map edit does the same.
  Everything else is his map.
- **The look:** Coven's dusk and his Coven ground textures, as in the test meadow. No corruption is placed. The
  colour-change system is still in the page, set to a spot far outside the world.
- **What grows:** Eleven Altars' plants, as in the meadow. Inside the rim, Eleven Altars' own rule for its valley: its
  forest pattern, firs on the rim, willows by its lake, giant glowcaps in its glades, oaks and birches elsewhere. The
  four Look A trees stand in for Eleven Altars' own oaks, pines and birches. Outside the rim, the woods follow his map.
  Half the grass, one wind with gusts.
- **The witches and moving:** exactly as on the meadow's last page: both full-size witches (Io's 58 cm hat; Kore's face
  veil and new cloth), swap, follow, walk, run, jump, glide in the flying pose, Moonleap, dash and Talk. The test panel
  is hidden behind the corner numbers.
- **Left out, as the plan says:** the deer, fights, the arena, altars, towers, buildings and items.

## Sizes and times
| | |
|---|---|
| Island (land) | 1.7 km x 0.96 km; 0.85 km² |
| The Moonwood | 647 m across its rim |
| Walkable, out to where the current turns her | 1.45 km² including the near sea; 0.85 km² of land |
| A loop of the valley at a run (8 points, 190 m out) | 165 s |
| From the start, over the rim, to the south-east beach | 47 s |
| Across the island, east to west, at a run | about 4 minutes |
| A Moonleap off the south crest | glides 454 m right across the valley, 31 s in the air |

## The numbers
The meadow's own way of measuring: a 640 x 400 window, 30 spots each facing four ways, 120 views.

| | Meadow, Phone | Isle, Phone | Meadow, Laptop | Isle, Laptop |
|---|---:|---:|---:|---:|
| Start view | 1.69 M | **1.79 M** | 2.11 M | **2.51 M** |
| Average of 120 views | 1.80 M | **1.74 M** | 2.51 M | **2.24 M** |
| Heaviest view | 2.05 M | **1.91 M** | 2.92 M | **2.72 M** |
| From the air | 0.95 M | **1.03 M** | 1.26 M | **1.55 M** |
| Draw calls, average | 173 | **171** | 191 | **187** |
| Page size | 20.8 MB | **9.5 MB** | | |

- The heaviest Phone view is 1.91 million triangles, under the aim of 2.1 million. It looks across the western woods.
- The two full witches are about 1.03 million of the 1.79 million at the start.
- Thinking time per frame on this machine, Phone setting, read by the test panel: 7.4 ms standing (the meadow's is about
  6 to 7) and 13.4 ms gliding. The land itself costs almost nothing; posing the witches is most of it.
- The page is smaller than the meadow's because it does not carry the arena, the deer or the altars.

## Smooth 30 (the frame cap)
- **The Phone setting is smooth 30 by default.** The start screen has one small row under the three buttons: "Phone
  frame rate: Smooth 30 / Up to 60". The choice is remembered on that device. Laptop and 10M View have no cap.
- **The test panel has a Frame cap switch:** Smooth 30, Up to 60, No cap. "Run the test" turns the cap off while it
  runs, so its numbers can be compared with the meadow's, and puts it back afterwards.
- **How it works:** the screen gives the page a chance to draw at each refresh, 60 times a second (90 on the Pixel 7a's
  smooth display). Smooth 30 draws on every 2nd refresh of 60 or every 3rd of 90, so the frames come evenly spaced and
  the phone does about half the work.
- **How the pacing was checked** (this machine draws about one frame a second): the page's own loop was driven with a
  made-up screen and every frame counted with its time. On a made-up 90-a-second screen, 180 refreshes gave 60 frames,
  every one 33.33 ms apart; on a 60 screen, 120 refreshes gave 60 frames, 33.33 ms apart. "Up to 60" on a 60 screen
  drew 120 of 120; no cap on a 90 screen drew 180 of 180. With a little wobble added to the refresh times it stayed at
  30.0 on 60, 90 and 120 screens, frames never more than 0.4 ms off even. On a 144 screen it draws every 5th refresh,
  28.8 a second, still evenly. Whether it feels smooth on the Pixel is Christopher's to judge.

## Checks
All are kept in `tests/home-isle/`. Every run had 0 page errors, and the page asked nothing of the internet.
- **`checks.py`** (`results-checks.json`): a loop of the valley on foot (8 points, all reached, never stuck); to the
  coast over the rim (47 s, 52.8 m up at the highest point); trying to leave by swimming (48 m from dry land, then the
  current held her); trying to leave by gliding north off the cliffs (the wind held her about 150 m past the coast); a
  jump is 1.4 m; a Moonleap rises to 23 m and glides 155 m, falling 2.4 m a second; a glide off the rim, 454 m across
  the valley; Talk on and off; swap to Kore and back; the frame cap in the page.
- **`panel_run.py`:** the panel opens from the corner numbers and the Frame cap switch shows Smooth 30. "Run the test"
  runs to the end (75 s here, with shortened waits). Every switch, the cap and where the witches stood are put back.
- **`pacer_test.mjs`:** the pacing on made-up screens (`results-pacer.txt`).
- **`shots.py`:** every picture was looked at. No holes or seams in the ground, no trees in the sea, no floating
  trunks, water where it belongs, and the witches start in the open.
- **Fixed along the way:** the trees first came out in Eleven Altars' lilac and teal (the colour change was set to
  cover everywhere); lily pads and reeds grew along the sea (now only at the valley's lake and ponds); boulders stuck
  out of the sea cliffs; the current turned her back while she still stood on the beach (the edge moved from 70 m to
  100 m out to sea).
- **`measure.py`:** the numbers table (`results-measure.json`).

## Calls made (Christopher can overrule any of them)
1. **Which way round the valley lies.** It is laid out the way Eleven Altars' own map, minimap and words have it: the
   lake in the north-west, Elderhollow in the north, the Moonstair in the south. Eleven Altars' 3D world was drawn as a
   mirror image of its own minimap, so walking it here, east and west are swapped compared with how it felt in Eleven
   Altars. One setting in the cutter (`flipZ`) turns it the other way.
2. **The sea is the edge.** On foot, the shore stops her (Eleven Altars' own rule: you can't walk into deep water). If
   she jumps in, she can swim about 40 to 50 m out before the current carries her back. In the air, Eleven Altars' edge
   wind pushes her back. The edge lies 100 m out from the coast.
3. **The join,** as described above.
4. **The ten-sided rim is kept** as Eleven Altars has it. Whether to keep it is still his open question in the plan.
5. **The start:** Eleven Altars' own start in the valley, by the Moon Circle Altar's spot, facing north.
6. **Thorny trees on the windy coast:** about half the trees within 45 m of the sea.
7. **Lily pads and reeds** only at the valley's lake and ponds.
8. **The landmark spots** have no trees, rocks, bushes, ferns or mushrooms on them. Grass still grows there.
9. **Other land near the edge of the ground sinks under the sea** (the mainland's tip and part of the next island to
   the north-west), so the ground never ends in a cut face. The north-west island can be seen but not reached.
10. **Smooth 30** as described above.
11. **The test hooks were renamed for the game:** `ISLE.gust()` (and `?gust=demo` still works), `ISLE.pause()`,
    `ISLE.resume()`, `ISLE.setCap()`; `?cap=30|60|off` sets the cap for one visit.
12. **The repo layout:** `game/shared/`, `game/home-isle/`, `tools/home-isle/`, `tests/home-isle/` and
    `build/home-isle.html`. The build still reads the two older games from their clones; bringing those files in for
    good is his decision.

## What is rough
- At one third, most of his map's coast is steep. There are few gentle shores: the south-east one in the pictures and
  the north shore under the rim. In the west, a narrow sea inlet runs between tall walls.
- Steep ground shows the region kit's ledge stripes, and the mossy rock reads a little lavender at dusk.
- The landmark spots are empty clearings until step 2.
- In a still picture, a gust is only a small lean. It shows better moving, with `?gust=demo`.
- Gliding costs more thinking than standing: 13.4 ms against 7.4 ms here.
- Some leftover styling for the meadow's Cure and Blade buttons is still in the page. It does nothing.

## What could not be checked here
This machine has no graphics card and draws about one frame a second. Real frame rates, how smooth 30 feels, motion and
touch are for Christopher to judge on the Pixel 7a and the MSI.

## What step 2 will need
- **The landmark models at their spots** (on the landmark map): the Moonstair, the Wellstair, Elderhollow, the Sky
  Garden and the Drift, the Starfall Observatory, the Hidden Library behind the falls, Thimble Cottage, the Lantern Mesa
  beacon, the Windneedle and its updraft wells, and the eleven little altars (the Thornroot Altar is one of them).
- **A size decision from him.** The land is at one third, but the witches and trees are full size. The meadow's
  Windneedle was full size, 64 m; here that would stand above the rim (53 m), and at one third it would be 21 m. The
  Sky Garden floats 98 m up in Eleven Altars; at one third that is 33 m, lower than the rim. Each structure needs a
  size before it goes in.
- **Their solid shapes and the updrafts.** The page's part for solid shapes is in place, ready and empty.
- **His answers to the plan's open questions:** the rim, which landmarks stay, and where the Gnaw's corruption sits.

## How to rebuild
Run `sh tools/home-isle/setup.sh` once, then `node tools/home-isle/build.mjs`. Details: `docs/how-it-is-built.md`.

## The coordinator's check (Dec 8, 2026)

- Looked at the sheet and at `05-valley-from-rim` and `07-beach` at full size: the valley, its rim, the woods and the
  sea are there and read as one place.
- Opened the page in a phone-shaped window on the Phone setting and opened the test panel: no page errors, no requests
  to the internet. The screen shows the corner numbers, Io, Talk, Dash and Jump.
- Coven of the Moon Faire, Eleven Altars and the test meadow's repo have no changed files.
- Things I noticed in the pictures: far-off trees look paler than near ones from the rim; the place name at the beach
  still reads "Home Isle. The Moonwood." although the beach is outside the valley; in my own phone-shaped picture the
  nearest oak's crown shows faint level lines, which may only be this machine's drawing.
- Not re-run by the coordinator: the 120-view measure, the walking and edge checks, the pacing test. Those are the
  helper's results.

## Added the same night: Kore's walking veil

Christopher, after walking the island: "I think that it should be a little more visible underneath her veil. Walking
around the visibility while talking is perfect".

- Her veil setting runs from 0 (closed) to 1 (open). Talk is 0.5 and was left alone. Walking was 0 and is now 0.25.
- `veil-walking-sheet.jpg` shows her face from the front at 0, 0.15, 0.25, 0.35 and in Talk.
- Adding `&walkveil=0.35` (any number from 0 to 1) to the page's address tries another walking amount for one visit.
- Checked on the phone setting: starts at 0.25, goes to 0.5 in Talk, back to 0.25 after, stays 0.25 through a change of
  witch detail. 0 page errors, 0 outside requests.
