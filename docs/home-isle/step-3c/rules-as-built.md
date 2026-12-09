# Home Isle, step 3b (stages A and B): the rules as built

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
| It asks for level 3 and three rites: the Briar Bell, the Star Orrery and Borrowed Flame. *proposal* Its line names what is still to do. | `greatAltars.home.asks` | `levels.json` |
| It has three dark candle holders. Below level 3 the witches stand the candles they have; the rest stay empty. | `holders` 3 | `levels.json` |
| Lit, it gives level 4. *proposal* The altar grows there and then: 6 places and 4 candles (a cluster of 3 and a single). After that it works as a camp altar. | `gives.level` 4 | `levels.json` |
| His candles in the holders are shown 3 times their size (72.5 cm). Ground candles are shown 2 times (48 cm). *proposal* | `CANDLE_RING.great` 3, `.k` 2 | `game/home-isle/isle_growth.js` |

## Casting and rites (stage B)

| Rule | Number | Where it lives |
|---|---|---|
| A witch can cast what she has now: known for good, lent by a set piece or a worn thing, the rite spells she has learned, and her first-form spells. One Cast button, one chooser. | | `game/home-isle/isle_cast.js` |
| A bolt that strikes a sleeping shrine kindles it (Eleven Altars' rule). A shrine with a rite only says so. | | `isle_cast.js` |
| Each rite spell's look, sound and wait are Eleven Altars' own. | waits: Lantern Sight 6 s, Windcall 14, Moonstep 30, Threadbridge 16, Starfold 3, Vinecall 9 | Eleven Altars' `fieldspells.js` (read only) |
| Six shrines hold a rite. Solving it kindles the shrine and teaches its spell to both witches, for good. | | `abilities.json` (`kind: field`, `rite`) |
| The Basket of yarn, found at Thimble Cottage, lends Kore Threadbridge while set; hers for good at 60 XP. Io cannot learn it from the basket. *proposal* | `threadbridge.learn.kore` 60 | `items.json`, `abilities.json`, `finds.json` |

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

## Saving

The game saves into the browser when the altar is set, when a camp altar is raised or rested at, and when the great
altar is lit. It loads when the page opens, with the witches at the altar they last used. `?fresh` and the test panel's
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
