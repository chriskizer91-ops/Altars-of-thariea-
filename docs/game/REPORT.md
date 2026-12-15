# The whole game, start to finish (December 15, 2026)

**What it is.** `build/altars-of-thariea.html` is the whole game in one file: a start screen, then all eleven lands in
order, Home Isle to the Heartisle, joined by Noi's ship. Each land's "Sail on" button carries the witches' level, XP,
finds, spells and beaten bosses into the next land. The Heartisle ends with four cards (the numbers, Noi's deck, the
flight home, the star) and "Play again", which clears every save and opens the Home Isle at level 1.

Build it with `python3 tools/game/build_game.py`. It is 99.5 MB, so it is not kept in git (GitHub refuses files over
100 MB); the eleven single-land pages in `build/` are.

## What was checked

`tests/game/journey.py laptop|phone` opens the file in the test browser, presses Begin, and in each land uses the land's
own test shortcut to climb the levels and count the gate boss beaten at Medium (walking eleven lands in a browser that
draws about one frame a second would take days; each land's walking, rites and fights are checked by its own tests in
`tests/<land>/`). Then it opens the land's end card and presses "Sail on".

| | Laptop (1366 × 768) | Phone (412 × 915) |
|---|---|---|
| Lands opened from the one file | 11 of 11 | 11 of 11 |
| Arrived carrying the last land's save | 10 of 10 | 10 of 10 |
| Page errors | 0 | 0 |
| Ending cards and Play again | all 4 cards, back to Home Isle at level 1 | the same |
| Time for the whole run | 9.3 min | 7.3 min |

Level on arrival (one level table for the whole game): Home Isle 1, Mirrormere 4, Bogmire 6, Heartwood 8, Northwood 10,
Harvest Downs 11, the Stormwall 13, Frostcrown 15, the Red Mesas 16, the Glass Desert 18, the Heartisle 20.

Pictures: `docs/game/pictures/<laptop|phone>-NN-<land>-arrive.jpg` and `-end.jpg`, and the ending cards.

## Calls Christopher can overrule

- **One level table for the whole game** (`tools/game/bars.json`): each land used to set its own XP bars, so a witch
  could arrive past a land's first bar. Now every land reads one table.
- **The start screen**: Begin (or Carry on, when there is a save) and a Chapters list that opens any land.
- **The one file is 99.5 MB.** It loads in about 30 seconds on the laptop in the test browser. Splitting it back into
  eleven files would make each land faster to open.
- **Play again clears every land's save**, then opens the Home Isle.

## Known small things

- Northwood's end card shows "Pieces found 0 of 0" (Northwood has no pieces of its own to find).
- In the test run, end cards show "Time played 0 min 00 s", because the test skips the walking.
