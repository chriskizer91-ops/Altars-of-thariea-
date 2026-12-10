# Home Isle, step 3e (stages A and B, the Dec 9 changes, and Dec 10: lessons, three bridges, the glow): the rules as built

One page. What each rule is, the number it uses, and the file where that number lives. Numbers marked
*proposal* are mine, not yet Christopher's.

## The one altar

| Rule | Number | Where it lives |
|---|---|---|
| The witches have one altar. Only the altar as it was last set counts. | | `game/shared/altar_rules.js` |
| At level L it holds L + 2 pieces. | `piecesPlus` 2 | `game/shared/rules/levels.json` |
| At level L it takes exactly L candles. They stand in their own spots and take no piece place. | `candlesPerLevel` 1 | `levels.json` |
| A candle gives 2 flames, so flames are 6, 8, 10, 12 at levels 1 to 4 (the witches' own 4, plus 2 per candle). *proposal* | `candle.gives.flames` 2 | `game/shared/rules/altar-pieces.json` |
| Clusters of candles can stand from level 4, in clusters of 2 or 3. | `clustersFrom` 4, `clusterSizes` [2, 3] | `levels.json` |
| The cluster of 3 is his Drip candles in lilac wax. It is always to hand and never found. | `dripCandles` | `game/shared/rules/items.json` |
| Which of his candle models stands for a single, a pair and three. | `candleModel` | `items.json` |
| Where the game stands candles for you: one more single each level, and a cluster of 3 plus a single at level 4. | `candleAuto`, `candleFill` | `levels.json` |
| The altar is planned in Gear ("Your altar") and set at a raised camp altar ("Set my altar"). Nothing is used up by being set. | | `altar_rules.js`, `game/shared/growth_ui.js` |
| A set piece's spell can be used at once. It is hers for good once enough XP has been earned while the piece stands set. XP already earned toward a spell is kept if the piece comes off. | each spell's `learn` | `game/shared/rules/abilities.json` |
| What each piece teaches. | `teaches` | `items.json` |

## Levels and XP

| Rule | Number | Where it lives |
|---|---|---|
| The witches start at level 1. | `startLevel` 1 | `levels.json` |
| A bar for each level: level 2 at 60 XP, level 3 at 120 more (180 in all). The level is theirs at once. Its candle and its place count from the next time the altar is set. *proposal (kept from step 3)* | `bars` {2: 60, 3: 120} | `levels.json` |
| On Home Isle the bar stops at level 3. XP still teaches. XP past the stop is not kept. *proposal* | `barStop` 3 | `levels.json` |
| Finding a landmark gives 20 XP; kindling a shrine 15; solving a rite 30 more. Home Isle holds 525 XP (9 landmarks 180, 11 shrines 165, 6 rites 180). The bar still stops at 180: rite XP past it teaches but is not kept. | `findPlace` 20, `lightAltar` 15, `solveRite` 30 | `game/shared/rules/xp.json` |

## The great altar

| Rule | Number | Where it lives |
|---|---|---|
| It asks for level 3 and three rites: Glasswater, the Star Orrery and Borrowed Flame (the three on the north side). *proposal* Its line names what is still to do. | `greatAltars.home.asks` | `levels.json` |
| It has three dark candle holders. Below level 3 the witches stand the candles they have; the rest stay empty. | `holders` 3 | `levels.json` |
| Lit, it gives level 4. *proposal* The altar grows there and then: 6 places and 4 candles (a cluster of 3 and a single). After that it works as a camp altar. | `gives.level` 4 | `levels.json` |
| His candles in the holders are shown 3 times their size (72.5 cm). Ground candles are shown 2 times (48 cm). *proposal* | `CANDLE_RING.great` 3, `.k` 2 | `game/home-isle/isle_growth.js` |

## Casting and rites (stage B)

| Rule | Number | Where it lives |
|---|---|---|
| A witch can cast what she has now: known for good, lent by a set piece or a worn thing, the rite spells she has learned, and her first-form spells. One Cast button, one chooser. | | `game/home-isle/isle_cast.js` |
| A bolt that strikes a sleeping shrine kindles it (Eleven Altars' rule). A shrine with a rite only says so. | | `isle_cast.js` |
| Each rite spell's look, sound and wait are Eleven Altars' own. | waits: Lantern Sight 6 s, Windcall 14, Moonstep 30, Threadbridge 16, Starfold 3, Vinecall 9 | Eleven Altars' `fieldspells.js` (read only) |
| Six shrines hold a rite. Solving it kindles the shrine and teaches its spell to both witches, for good; the Weaver's Rite instead gives the Basket of yarn (Christopher, Dec 9). | | `abilities.json` (`rite`), `finds.json` `riteGives` |
| The Basket of yarn, given by the Weaver's Rite, lends Kore Threadbridge while set; hers for good at 60 XP. Io can never cast it. | `threadbridge.learn.kore` 60 | `items.json`, `abilities.json` |
| Threadbridge waits 4 s between bridges (each holds 14 s). *proposal*: Eleven Altars' 16 s is longer than its bridge lasts, so bridges could not make a stair. | `threadbridge.wait` 4 | `abilities.json` |
| Windcall rises only from the land under her feet: not in the air, and not from one of Kore's bridges (Dec 10). *proposal*: Eleven Altars lets it be cast in the air, again at the top of each column, which climbs without end; from a bridge it would let Kore skip a bridge. | `windcall.fromGround` "land" | `abilities.json` |
| Vinecall rises only from the land under her feet, the same way (Dec 10). *proposal*: Eleven Altars lets it be cast once in the air, and lets her Moonleap again after it (about 35 m more for Io). Its words now say "from the land under your feet" (were "Once in the air"). | `vinecall.fromGround` "land" | `abilities.json` |
| A bridge of thread is spun only from a leap off her own feet (the land or a bridge), not while an updraft, Windcall or Vinecall has carried her since she last stood (Dec 10). *proposal*: otherwise the garden's well or Windcall would save a bridge on the way to the highest island. | `threadbridge.notAfterLift` | `abilities.json` |

## The Drift's fifth island (Dec 9, and Dec 10: three bridges, a glow)

| Rule | Number | Where it lives |
|---|---|---|
| Lifted 97 m, to 175.1 m (from 78.1), above the Sky Garden (90.1 m). Only Kore's bridge of thread reaches it, in three bridges from the garden. *proposal height* (Christopher, Dec 10: "getting up to the highest island should take three Bridges"; it was 220.1 m and five bridges) | `driftLift.up` 97 | `game/home-isle/finds.json` |
| Io's highest anywhere: 160.5 m (the rim's top, 108.1 m: Windcall, Moonleap; Vinecall is refused in the air; 325 m away). Her highest near it: 143.2 m (Windcall on the garden, ride it, Moonleap). The island is 14.6 m above her best anywhere, 31.9 m above her best near it. | | tests/home-isle/kore.py |
| Kore's way: from the garden (90.8 m), bridges at 113.5, 136.2 and 158.9 m (leap, bridge, stand, wait for the Cast button to brighten, leap...), then a leap onto it: three bridges, about 20 s (22 s in the first-time walk). With two bridges, the best leap (from the second, 136.2 m) tops out about 159 m: 16 m short. | | kore.py, walk.py |
| Her shortcuts, each tried and refused: the garden's updraft well then a bridge (at 131.9 m); Windcall on the garden then a bridge (at 142.8 m); Vinecall on the garden then a bridge; Windcall or Vinecall standing on a bridge. | | kore.py |
| The glow (Dec 10, *proposal*, no new object and no light): the fifth island's own lilac veins run wider (Eleven Altars' island, its vein test widened from 0.988 to 0.94: about four times as much of its underside), and the Splintered shards' own gold glimmer is seen from up to 700 m (every other find: 45 m), in motes 2.6 m across (others: 0.22 m), spilling over the island's rim and drifting down under it, so it shows from below. It stops once the shards are taken. | `driftGlow`: `veins` 0.94, `shine` 700, `shineSize` 2.6 | `finds.json` |
| The fourth island is raised 5 m (68.1 to 73.1 m), the smallest move so the Drift still climbs from the Moonstair to the Sky Garden without the fifth. | `driftStep.up` 5 | `finds.json` |
| Waiting there: the Splintered shards (they teach Kore's Last Laugh), moved from camp altar 3, which now holds nothing. *proposal* | `pieces` | `finds.json` |

## First and full forms (stage B)

| Rule | Number | Where it lives |
|---|---|---|
| Lunar Mend and Bramble Cradle are Io's from the start in a first form. *proposal* | `firstForm: true` | `abilities.json` |
| A first form is six-tenths of the full form: Lunar Mend heals 228, full 380; Bramble Cradle sends back 20% as thorns, full 33%. | `firstForm` 0.6; `forms.full` (Coven's numbers) | `levels.json`, `abilities.json` |
| Its teacher set or worn gives the full form at once; enough XP makes the full form hers for good. | each spell's `learn` | `abilities.json` |

## The way out

| Rule | Number | Where it lives |
|---|---|---|
| Once the great altar is lit, the wind eases on the north-east edge, toward the mainland. *proposal* | `bearing` 45, `half` 25 | `game/home-isle/finds.json` `wayOut` |
| The plants round that shore move 1.6 times as much before and 0.15 times as much after. | `before` 0.6, `after` -0.85, `calm` 110 m | `finds.json` `wayOut` |
| Going out 4 m past the island's border there ends the build with one card. | `leaveAt` 4 | `finds.json` `wayOut` |
| The sea past the shore is too deep to walk into (Eleven Altars' rule: she walks only where the water is shallow): the way out is a Moonleap from the shore and a glide (or a jump in, then swimming). Its lesson says so. | | `isle_play.js` |

## The lessons (Dec 10)

| Rule | Number | Where it lives |
|---|---|---|
| Christopher: "the game should walk a player through with instructions, at least the first time you encounter a new mechanic or a new part of the game." 32 lessons, 83 steps, each listed with its exact words in `lessons.md`. *proposal words* | | `game/home-isle/lessons.json` |
| A lesson starts by itself the first time its trigger happens. One shows at a time; others wait in line. | | `game/home-isle/isle_lessons.js` |
| One small card near the top: the lesson's name, "1 of 3", one sentence, Skip (and "Got it" on a step that only tells). Text 13 px or more. It keeps clear of the button or marker it points at, of a screen's own heading, of the spell list, and on the play screen of the lower part where the thumbs and the witches are. Toasts move to just under it. | | `isle_lessons.js` (its CSS) |
| A pulsing gold ring round the real control; or a gold marker over the thing in the world (an arrow at the edge when it is off screen). Some rings show only at the right moment (in the air; coming down; near the top of a Moonleap). | `when` | `lessons.json` |
| A step moves on only when the player does it. A step about a place she is not at waits with no card and comes back when she is there; a step that only sends her somewhere gives way to a lesson about what she comes to. Some steps go back a step when she misses (lands without Moonleaping; falls off the bridge). | `where`, `travel`, `back` | `lessons.json` |
| The island step turns the camera up at the island from just behind her while it shows (her own camera cannot look that high). | `glance` | `lessons.json` |
| The Moonleap and updraft toasts and the opening tip are not given when lessons are on (the lessons teach those). | | `isle_play.js`, `isle_growth.js` |
| The practice climb starts 42 m from the Drift's first island, on dry ground, as near the way from the start as can be, with no updraft well within 8 m of the line to the island (the Moonstair's well stands on the straight way). | 42 m, 8 m | `isle_lessons.js` `practiceSpot` |
| Each lesson is shown once and saved with the game. Gear's first page ends with "How to play": every lesson met; tap one to see it again. `?fresh` and "Start over" bring them all back. | | `isle_lessons.js`, `isle_growth.js` (save) |
| A save from before the lessons (stage A, B or 3d): lessons for what the save shows was already done are counted done and not shown (judged from the save: altar set, shrines kindled, rites solved, spells cast, things taken and worn, rested, level, the great altar, the island). Walking, Jump, Dash and switching witch count as done for anyone with a save. | `oldSave` | `lessons.json` |
| In the tests (`?test`) lessons are off unless `&lessons` is in the address, so the earlier tests run as before. | | `isle_play.js` |

## Saving

The game saves into the browser when the altar is set, when a camp altar is raised or rested at, when the great
altar is lit, and when a lesson ends (step 3e: the lessons met and done are part of the save). It loads when the page opens, with the witches at the altar they last used. `?fresh` and the test panel's
"Start over" forget it. Any other test switch starts an unsaved game. (`isle_growth.js`, key
`altars-of-thariea.home-isle.3b`.)

## Which numbers to turn for pace

- **How soon a bar fills:** `bars` in `levels.json`. Bigger bars mean fewer level-ups, so fewer trips to camp for the
  new candle and place.
- **How long a piece keeps teaching:** each spell's `learn` in `abilities.json`. Bigger numbers mean a piece stays on the
  altar longer before "learned: keep it or make room" shows.
- **How much XP the island holds:** `findPlace` and `lightAltar` in `xp.json`.
- **Where the bar stops:** `barStop` in `levels.json`. Today the bar stops at 180 XP, about half of the island's 345.
- **How much room there is:** `piecesPlus` in `levels.json`. More room means fewer swaps.
- **Where pieces wait:** `pieces` in `finds.json`. Pieces found together mean several swaps at one camp.
- **How many rites before leaving:** `greatAltars.home.asks.rites` in `levels.json` (three today; each puzzle takes a
  first-time player about a minute).
