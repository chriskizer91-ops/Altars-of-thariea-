# Frostcrown Peaks: the fights, as the virtual play testers found them

To make this report again (about 2 minutes): `node tests/frostcrown/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/frostcrown/playtest.mjs --check`.

Made 2026-12-22 00:34 UTC. 112 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 153 s through the same rules file the page uses (`game/frostcrown/fight_core.js`, Mirrormere's unchanged, with Frostcrown's additions `game/frostcrown/frost_fight_core.js` and the land's table `game/frostcrown/frost_fights.json`). **Targets: 136 of 137 met.**

## In plain words

- **Too easy:** 1 snarl at A15: even the Blade masher always wins and is at worst 6% down; 1 snarl at F15: even the Blade masher always wins and is at worst 0% down; 2 snarls at F15: even the Blade masher always wins and is at worst 6% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** none found: a player who plays the same way gets the same outcome almost every time.
- **Spells:** never cast by the card-follower or the careful player: Thornwake, Gale Knot. Better than her own bolt: none. (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only at the gate. No foe on Frostcrown is weak or strong to an element.)
- **Gate 3, stage by stage:** Gate 3, Easy at R15: the careful player gets past the first rime wraith 200, the wraith of the crown 200, the Rime Orrery 200 times of 200; the card-follower 200, 200, 200; Gate 3, Easy at F15: the careful player gets past the first rime wraith 200, the wraith of the crown 200, the Rime Orrery 200 times of 200; the card-follower 200, 200, 200; Gate 3, Medium at R15: the careful player gets past the first rime wraith 200, the wraith of the crown 200, the Rime Orrery 200 times of 200; the card-follower 200, 200, 200; Gate 3, Medium at F15: the careful player gets past the first rime wraith 200, the wraith of the crown 200, the Rime Orrery 200 times of 200; the card-follower 200, 200, 200; Gate 3, Hard at R15: the careful player gets past the first rime wraith 199, the wraith of the crown 189, the Rime Orrery 131 times of 200; the card-follower 12, 4, 3; Gate 3, Hard at F15: the careful player gets past the first rime wraith 193, the wraith of the crown 185, the Rime Orrery 171 times of 200; the card-follower 6, 3, 1; Gate 3, Crazy at R15: the careful player gets past the first rime wraith 111, the wraith of the crown 44, the Rime Orrery 0 times of 200; the card-follower 53, 1, 0; Gate 3, Crazy at F15: the careful player gets past the first rime wraith 113, the wraith of the crown 37, the Rime Orrery 24 times of 200; the card-follower 56, 1, 1.
- **Targets missed (1):**
  - Gate 3 on Crazy, everything the peaks give: the careful player wins rarely, about 1 to 8 in 100 (bosses.json crazyGrowth, land 8: 3.5 in 100). Gate 3, Crazy, F15, Careful player: wins 12%, wants at most 8%.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. Gate 3 is won only if all three of its fights are; light is carried from one to the next, with a breath between (each witch gets 15% of her light back).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A15**: arriving from the Stormwall: level 15, the altar the Stormwall left. Level 15, 1430 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, Toad skull, Acorns and oak leaves, A star of plaited straw, Poppies and cornflowers, 15 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Passives: Io none; Kore none. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle, Harvest Moon; Kore Jest Sparks, Gale Knot, Mirage, Foxfire Lure; great rituals (the gate only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **R15**: arriving, then the Rite of the Frozen Rings done (Ember-in-Hand both witches' for good): the least a player has when the Rime Orrery comes down. Level 15, 1430 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, Toad skull, Acorns and oak leaves, A star of plaited straw, Poppies and cornflowers, 15 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Passives: Io none; Kore none. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle, Harvest Moon, Ember-in-Hand; Kore Jest Sparks, Gale Knot, Mirage, Foxfire Lure, Ember-in-Hand; great rituals (the gate only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **F15**: every place, camp altar and find of Frostcrown, the rite done, at level 15 before the great altar: the Frost Scythe worn, the four pieces set at camp altar 1, their passives worn where they fit. Level 15, 1430 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, Rime crystals, White heather, Ox skull with frost, A ring of icicles, 15 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Frost Scythe. Passives: Io Echo; Kore none. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle, Harvest Moon, Ember-in-Hand; Kore Jest Sparks, Gale Knot, Mirage, Foxfire Lure, Ember-in-Hand; great rituals (the gate only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 8, Kore 7.

Random fights are played with A15 and F15; Gate 3 with R15 and F15 (the Rime Orrery comes down only once both witches know Ember-in-Hand).

## The testers (tests/frostcrown/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against a great beastie what the bar says its part takes (Blade, a spell or her great ritual, and her first spell while it gathers), and Blade when a thread frays; at a gate Lunar Mend when a witch is near half (under 60) or down, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Crescent Blades, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm and the size of its blows: Lunar Mend when a witch is under 55, down, or could fall to the next blow; before a sweep Bramble Cradle, and Mirage to draw the blows when a witch is low; against a great beastie what its part takes, with her strongest spell; keeps a mark, a flame and a moon going once she has them, and sends Envoi where it counts; Blade when a thread frays; in a pack the weakest foe first.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

## The foes (game/frostcrown/frost_fights.json)

- **Snarl** (`snarlFrost`): curse 420, blow 18, bar 3.6 s; Ward 2, Guard 1.
- **Rime wraith** (`rimeWraithBridge`): curse 1100, blow 28, 4 threads, bar 4 s; Ward 3, Guard 2.
- **Rime wraith** (`rimeWraith`): curse 1800, blow 50, 4 threads, bar 4 s; Ward 3, Guard 2.
- **Rime wraith of the crown** (`rimeWraithCrown`): curse 2000, blow 46, sweep 34 on both every 3 turns, 5 threads, bar 3.8 s; Ward 3, Guard 2.
- **The Rime Orrery** (`rimeOrrery`): frozen rings 1200 (takes ember), binding threads 1200 (takes blade), brass sun 900 (takes great), blow 56, sweep 40 on both every 3 turns, the Freeze every 5 turns, bar 3.6 s; Ward 3, Guard 2.

| Setting | Rime wraith | Rime wraith of the crown | The Rime Orrery |
|---|---|---|---|
| easy | curse 1200, hit 22, gauge 4.4 | curse 1400, hit 20, sweep 12, gauge 4.2 | hit 20, sweep 12, gauge 4.2, pullEvery 6 |
| medium | curse 1800, hit 50, gauge 4 | curse 2000, hit 46, sweep 34, gauge 3.8 | hit 56, sweep 40, gauge 3.6 |
| hard | curse 2550, hit 75, gauge 3.55, sweep 48, sweepEvery 3, sweepMove attack, retort true | curse 2750, hit 71, sweep 56, gauge 3.35, retort true | hit 89, sweep 69, sweepEvery 2, gauge 2.95, retort true, parts [object Object],[object Object],[object Object] |
| crazy | curse 2900, hit 85, gauge 3.1, sweep 55, sweepEvery 2, sweepMove attack, retort true | curse 3100, hit 80, sweep 66, sweepEvery 2, gauge 2.9, retort true | hit 112, sweep 88, sweepEvery 2, gauge 2.5, retort true |

## The targets (proposals: docs/balance/frostcrown-targets.json)

- MET (2 of 2): One snarl (level 15): the card-follower and the careful player always win, at worst 2 to 20% down.
- MET (2 of 2): Two snarls: always won, 10 to 35% down.
- MET (2 of 2): Three snarls: always won, 20 to 50% down.
- MET (2 of 2): A rime wraith by the bridges (the hardest random fight): the card-follower and the careful player win at least 19 in 20, at worst 20 to 60% down.
- MET (8 of 8): Every random fight with everything the peaks give: the card-follower and the careful player always win (the reward for exploring).
- MET (1 of 1): A rime wraith on arrival: the random tapper wins under half (it runs, or the wraith's threads outlast it).
- MET (1 of 1): A rime wraith: the one-spell player (who never cuts a frayed thread) does not win.
- MET (4 of 4): No random fight is unwinnable on arrival: the careful player wins each at least half the time.
- MET (2 of 2): Gate 3 on Easy (all three fights in a row): the careful player always wins, at worst about 15 to 60% down.
- MET (2 of 2): Gate 3 on Easy: the card-follower nearly always wins (at least 19 in 20), at worst about 25 to 70% down.
- MET (2 of 2): Gate 3 on Easy: the player who never heals wins most of the time.
- MET (2 of 2): Gate 3 on Medium: the careful player wins at least 9 in 10, at worst about 45 to 75% down.
- MET (2 of 2): Gate 3 on Medium: the card-follower wins at least about 3 in 5.
- MET (1 of 1): Gate 3 on Medium: the player who never heals mostly loses.
- MET (2 of 2): Gate 3 on Medium: the random tapper wins less than about 1 in 4.
- MET (1 of 1): Gate 3 on Hard: a real test: the careful player wins about 2 in 5 to 4 in 5 with the least kit.
- MET (1 of 1): (with everything the peaks give, at least half)
- MET (2 of 2): Gate 3 on Hard: the card-follower wins under half.
- MET (4 of 4): Gate 3 on Hard: the player who never heals and the random tapper essentially never win.
- MISSED (0 of 1): Gate 3 on Crazy, everything the peaks give: the careful player wins rarely, about 1 to 8 in 100 (bosses.json crazyGrowth, land 8: 3.5 in 100).
- MET (1 of 1): Gate 3 on Crazy, the least kit: the careful player wins under 5 in 100.
- MET (12 of 12): Gate 3 on Crazy: every other tester essentially never wins.
- MET (8 of 8): Gate 3, every setting: the Blade masher never wins (the Orrery's rings and heart barely feel a blade).
- MET (16 of 16): Gate 3, every setting: the one-spell player and the runner never win (a frayed thread wants a Blade; the rings want Ember-in-Hand; the heart a great ritual).
- MET (56 of 56): Gate 3, every setting: nobody wins its three fights in fewer than about 24 turns.

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a rime wraith | To the Rime Orrery (before its part's share) |
|---|---|---|---|---|---|---|
| A15 | Io | Crescent Blades | Moon | 95 | 78 | 79 |
| A15 | Io | Thornwake | Root | 58 | 48 | 47 |
| A15 | Io | Lunara's Answer | Moon | 941 | 913 | 928 |
| A15 | Kore | Jest Sparks | Hollow | 221 | 148 | 149 |
| A15 | Kore | Gale Knot | Gale | 189 | 129 | 128 |
| A15 | Kore | Foxfire Lure | Ember | 123 | 83 | 83 |
| A15 | Kore | Sealed Fate | Hollow | 1528 | 1521 | 1512 |
| R15 | Io | Crescent Blades | Moon | 92 | 78 | 77 |
| R15 | Io | Thornwake | Root | 59 | 48 | 49 |
| R15 | Io | Lunara's Answer | Moon | 956 | 929 | 919 |
| R15 | Kore | Jest Sparks | Hollow | 219 | 150 | 147 |
| R15 | Kore | Gale Knot | Gale | 191 | 128 | 129 |
| R15 | Kore | Foxfire Lure | Ember | 122 | 82 | 81 |
| R15 | Kore | Sealed Fate | Hollow | 1526 | 1510 | 1504 |
| F15 | Io | Crescent Blades | Moon | 105 | 87 | 87 |
| F15 | Io | Thornwake | Root | 65 | 53 | 53 |
| F15 | Io | Lunara's Answer | Moon | 1048 | 1028 | 1042 |
| F15 | Kore | Jest Sparks | Hollow | 249 | 169 | 166 |
| F15 | Kore | Gale Knot | Gale | 221 | 146 | 145 |
| F15 | Kore | Foxfire Lure | Ember | 140 | 95 | 94 |
| F15 | Kore | Sealed Fate | Hollow | 2363 | 2373 | 2350 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A15 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 29% |
| A15 | Blade masher | 200/200 | 0 | 0 | 3.3 | 3.3 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A15 | One-spell player | 200/200 | 0 | 0 | 3.2 | 3.2 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| A15 | Never heals, never guards | 200/200 | 0 | 0 | 3.2 | 3.2 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| A15 | Careful player | 200/200 | 0 | 0 | 3.2 | 3.2 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| A15 | Random tapper | 141/200 | 0 | 59 | 4.2 | 4.2 | 21 | 7% | 6% | 0% | 0.3 | 0.7 | 0 | 8 | Blade 25%, Jest Sparks 23%, Gale Knot 21% |
| A15 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| F15 | Card-follower | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| F15 | Blade masher | 200/200 | 0 | 0 | 1.4 | 1.4 | 5 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| F15 | One-spell player | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| F15 | Never heals, never guards | 200/200 | 0 | 0 | 3 | 3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 29% |
| F15 | Careful player | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 29% |
| F15 | Random tapper | 146/200 | 0 | 54 | 3.5 | 3.5 | 17 | 5% | 4% | 0% | 0.2 | 0.6 | 0 | 8 | Blade 29%, Jest Sparks 22%, Gale Knot 21% |
| F15 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A15 | Card-follower | 200/200 | 0 | 0 | 6.8 | 10 | 35 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 67%, Crescent Blades 33% |
| A15 | Blade masher | 200/200 | 0 | 0 | 7 | 10.2 | 27 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A15 | One-spell player | 200/200 | 0 | 0 | 6.8 | 10 | 35 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 67%, Crescent Blades 33% |
| A15 | Never heals, never guards | 200/200 | 0 | 0 | 6.8 | 10 | 34 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 67%, Crescent Blades 33% |
| A15 | Careful player | 200/200 | 0 | 0 | 6.9 | 10.1 | 35 | 22% | 22% | 0% | 0.1 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| A15 | Random tapper | 91/200 | 0 | 109 | 6.9 | 9.8 | 35 | 26% | 22% | 0% | 0.5 | 1.2 | 0 | 16 | Blade 28%, Gale Knot 21%, Jest Sparks 20% |
| A15 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 1% | 0 | 0 | 0 | - |  |
| F15 | Card-follower | 200/200 | 0 | 0 | 5.9 | 8.9 | 30 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| F15 | Blade masher | 200/200 | 0 | 0 | 3.3 | 4.7 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| F15 | One-spell player | 200/200 | 0 | 0 | 5.9 | 8.9 | 30 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| F15 | Never heals, never guards | 200/200 | 0 | 0 | 5.9 | 8.9 | 30 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| F15 | Careful player | 200/200 | 0 | 0 | 6 | 9 | 31 | 19% | 20% | 0% | 0.1 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| F15 | Random tapper | 109/200 | 0 | 91 | 6 | 8.4 | 31 | 19% | 17% | 0% | 0.4 | 1 | 0 | 16 | Blade 30%, Jest Sparks 22%, Gale Knot 19% |
| F15 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 1% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A15 | Card-follower | 200/200 | 0 | 0 | 10.3 | 17 | 54 | 46% | 46% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 65%, Crescent Blades 35% |
| A15 | Blade masher | 200/200 | 0 | 0 | 10.9 | 17.9 | 44 | 48% | 48% | 4% | 0 | 0 | 0 | 24 | Blade 100% |
| A15 | One-spell player | 200/200 | 0 | 0 | 10.4 | 17.2 | 54 | 46% | 46% | 3% | 0 | 0 | 0 | 24 | Jest Sparks 65%, Crescent Blades 35% |
| A15 | Never heals, never guards | 200/200 | 0 | 0 | 10.3 | 17.1 | 54 | 46% | 46% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 65%, Crescent Blades 35% |
| A15 | Careful player | 200/200 | 0 | 0 | 10.7 | 17.1 | 57 | 36% | 47% | 0% | 1 | 0 | 0 | 24 | Jest Sparks 72%, Crescent Blades 28% |
| A15 | Random tapper | 78/200 | 0 | 122 | 8.9 | 13.2 | 48 | 57% | 45% | 7% | 0.6 | 1.4 | 0 | 24 | Jest Sparks 23%, Blade 23%, Gale Knot 22% |
| A15 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| F15 | Card-follower | 200/200 | 0 | 0 | 8.9 | 14.8 | 47 | 40% | 40% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 70%, Crescent Blades 30% |
| F15 | Blade masher | 200/200 | 0 | 0 | 5.1 | 8.3 | 20 | 18% | 18% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| F15 | One-spell player | 200/200 | 0 | 0 | 9 | 14.9 | 47 | 39% | 39% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 70%, Crescent Blades 30% |
| F15 | Never heals, never guards | 200/200 | 0 | 0 | 8.9 | 14.8 | 47 | 39% | 39% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 70%, Crescent Blades 30% |
| F15 | Careful player | 200/200 | 0 | 0 | 9.6 | 15.4 | 51 | 34% | 43% | 0% | 0.9 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 27% |
| F15 | Random tapper | 86/200 | 0 | 114 | 8.1 | 11.7 | 43 | 40% | 36% | 1% | 0.6 | 1.3 | 0 | 24 | Blade 33%, Jest Sparks 22%, foxfireLure 18% |
| F15 | Runner | 0/200 | 0 | 200 | 2 | 2 | 7 | - | 7% | 0% | 0 | 0 | 0 | - |  |

## A rime wraith by the bridges

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A15 | Card-follower | 200/200 | 0 | 0 | 16.1 | 16.1 | 70 | 57% | 57% | 8% | 0 | 0 | 0 | 40 | Jest Sparks 69%, Crescent Blades 31%, Blade 0% |
| A15 | Blade masher | 0/200 | 200 | 0 | 27.1 | 27.1 | 104 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| A15 | One-spell player | 0/200 | 200 | 0 | 27.1 | 27.1 | 132 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Crescent Blades 33% |
| A15 | Never heals, never guards | 200/200 | 0 | 0 | 16.2 | 16.2 | 70 | 57% | 57% | 6% | 0 | 0 | 0 | 40 | Jest Sparks 70%, Crescent Blades 30%, Blade 0% |
| A15 | Careful player | 200/200 | 0 | 0 | 17.2 | 17.2 | 76 | 33% | 60% | 0% | 1.5 | 0 | 0 | 40 | Jest Sparks 71%, Crescent Blades 29%, Blade 0% |
| A15 | Random tapper | 12/200 | 1 | 187 | 12.4 | 12.4 | 56 | 61% | 31% | 2% | 0.8 | 2 | 0 | 40 | Jest Sparks 27%, foxfireLure 26%, Gale Knot 19% |
| A15 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| F15 | Card-follower | 200/200 | 0 | 0 | 15.9 | 15.9 | 69 | 55% | 55% | 9% | 0 | 0 | 0 | 40 | Jest Sparks 67%, Crescent Blades 33%, Blade 0% |
| F15 | Blade masher | 195/200 | 5 | 0 | 21 | 21 | 75 | 73% | 74% | 27% | 0 | 0 | 0 | 40 | Blade 100% |
| F15 | One-spell player | 0/200 | 200 | 0 | 27.1 | 27.1 | 132 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 66%, Crescent Blades 34% |
| F15 | Never heals, never guards | 200/200 | 0 | 0 | 15.8 | 15.8 | 68 | 55% | 55% | 6% | 0 | 0 | 0 | 40 | Jest Sparks 67%, Crescent Blades 33%, Blade 0% |
| F15 | Careful player | 200/200 | 0 | 0 | 16.9 | 16.9 | 75 | 33% | 59% | 0% | 1.5 | 0 | 0 | 40 | Jest Sparks 71%, Crescent Blades 29%, Blade 0% |
| F15 | Random tapper | 5/200 | 1 | 194 | 15.2 | 15.2 | 67 | 34% | 29% | 1% | 1 | 4.4 | 0 | 40 | Jest Sparks 24%, foxfireLure 23%, Gale Knot 19% |
| F15 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## Gate 3, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R15 | Card-follower | 200/200 | 0 | 0 | 56.1 | 56.1 | 245 | 40% | 131% | 0% | 2.8 | 7.1 | 1.2 | 200 | Jest Sparks 32%, Blade 20%, emberInHand 20% |
| R15 | Blade masher | 0/200 | 200 | 0 | 34.6 | 34.6 | 131 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R15 | One-spell player | 0/200 | 200 | 0 | 34.7 | 34.7 | 166 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 69%, Crescent Blades 31% |
| R15 | Never heals, never guards | 188/200 | 12 | 0 | 51.3 | 51.3 | 225 | 87% | 117% | 65% | 0 | 4 | 1.1 | 200 | Jest Sparks 32%, emberInHand 21%, Blade 20% |
| R15 | Careful player | 200/200 | 0 | 0 | 55.8 | 55.8 | 270 | 39% | 89% | 0% | 1.5 | 15.1 | 9.1 | 200 | Blade 20%, emberInHand 20%, Lunara's Answer 20% |
| R15 | Random tapper | 182/200 | 18 | 0 | 134.2 | 134.2 | 638 | 53% | 201% | 14% | 8.4 | 37.8 | 14.9 | 200 | Sealed Fate 31%, Lunara's Answer 21%, foxfireLure 11% |
| R15 | Runner | 0/200 | 200 | 0 | 34.5 | 34.5 | 165 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 69%, Crescent Blades 31% |
| F15 | Card-follower | 200/200 | 0 | 0 | 47.5 | 47.5 | 210 | 39% | 109% | 0% | 2.4 | 6.5 | 1 | 200 | Jest Sparks 32%, Blade 20%, emberInHand 20% |
| F15 | Blade masher | 0/200 | 200 | 0 | 42.6 | 42.6 | 162 | - | 115% | 100% | 0 | 0 | 0 | - | Blade 100% |
| F15 | One-spell player | 0/200 | 200 | 0 | 34.7 | 34.7 | 166 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Crescent Blades 33% |
| F15 | Never heals, never guards | 200/200 | 0 | 0 | 43.9 | 43.9 | 194 | 78% | 100% | 43% | 0 | 4 | 1 | 200 | Jest Sparks 31%, Blade 20%, emberInHand 20% |
| F15 | Careful player | 200/200 | 0 | 0 | 48.2 | 48.2 | 240 | 38% | 76% | 0% | 1.1 | 13 | 8.8 | 200 | Lunara's Answer 26%, Blade 20%, emberInHand 20% |
| F15 | Random tapper | 186/200 | 14 | 0 | 122.2 | 122.2 | 587 | 50% | 181% | 11% | 7.8 | 34.5 | 13.5 | 200 | Sealed Fate 28%, Lunara's Answer 19%, Blade 16% |
| F15 | Runner | 0/200 | 200 | 0 | 34.6 | 34.6 | 166 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Crescent Blades 33% |

## Gate 3, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R15 | Card-follower | 200/200 | 0 | 0 | 75.8 | 75.8 | 340 | 55% | 521% | 0% | 13.8 | 8.4 | 1 | 200 | Jest Sparks 41%, emberInHand 17%, Blade 17% |
| R15 | Blade masher | 0/200 | 200 | 0 | 17.2 | 17.2 | 68 | - | 101% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R15 | One-spell player | 0/200 | 200 | 0 | 16.9 | 16.9 | 86 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 66%, Crescent Blades 34% |
| R15 | Never heals, never guards | 0/200 | 200 | 0 | 17.2 | 17.2 | 84 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 69%, Crescent Blades 31% |
| R15 | Careful player | 200/200 | 0 | 0 | 66.2 | 66.2 | 327 | 53% | 295% | 0% | 6.4 | 19.1 | 10 | 200 | Lunara's Answer 27%, Sealed Fate 21%, emberInHand 17% |
| R15 | Random tapper | 1/200 | 199 | 0 | 44.4 | 44.4 | 224 | 79% | 184% | 100% | 2.4 | 12.7 | 4.7 | 200 | Sealed Fate 25%, Lunara's Answer 17%, foxfireLure 16% |
| R15 | Runner | 0/200 | 200 | 0 | 16.9 | 16.9 | 86 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 66%, Crescent Blades 34% |
| F15 | Card-follower | 200/200 | 0 | 0 | 61.9 | 61.9 | 280 | 53% | 399% | 0% | 11.3 | 6.9 | 1 | 200 | Jest Sparks 42%, Blade 17%, emberInHand 17% |
| F15 | Blade masher | 0/200 | 200 | 0 | 17.1 | 17.1 | 68 | - | 101% | 100% | 0 | 0 | 0 | - | Blade 100% |
| F15 | One-spell player | 0/200 | 200 | 0 | 16.8 | 16.8 | 85 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| F15 | Never heals, never guards | 0/200 | 200 | 0 | 17.1 | 17.1 | 83 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29%, Blade 0% |
| F15 | Careful player | 200/200 | 0 | 0 | 56.1 | 56.1 | 284 | 52% | 241% | 0% | 5.3 | 15.2 | 9.6 | 200 | Lunara's Answer 25%, Sealed Fate 20%, Blade 17% |
| F15 | Random tapper | 2/200 | 198 | 0 | 47 | 47 | 239 | 91% | 195% | 100% | 2.8 | 13.3 | 5.2 | 200 | Sealed Fate 23%, foxfireLure 15%, Lunara's Answer 15% |
| F15 | Runner | 0/200 | 200 | 0 | 17.3 | 17.3 | 87 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |

## Gate 3, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R15 | Card-follower | 3/200 | 197 | 0 | 18.7 | 18.7 | 93 | 88% | 264% | 100% | 4.8 | 1.8 | 0 | 200 | Jest Sparks 83%, Crescent Blades 7%, Bramble Cradle thorns 6% |
| R15 | Blade masher | 0/200 | 200 | 0 | 8.6 | 8.6 | 36 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R15 | One-spell player | 0/200 | 200 | 0 | 8.6 | 8.6 | 45 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| R15 | Never heals, never guards | 0/200 | 200 | 0 | 7.9 | 7.9 | 41 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| R15 | Careful player | 131/200 | 69 | 0 | 87.7 | 87.7 | 452 | 69% | 905% | 39% | 21.3 | 28.9 | 9.4 | 200 | Sealed Fate 38%, foxfireLure 18%, Lunara's Answer 15% |
| R15 | Random tapper | 0/200 | 200 | 0 | 15.9 | 15.9 | 89 | - | 132% | 100% | 1 | 4.5 | 1.8 | - | Sealed Fate 35%, Lunara's Answer 19%, foxfireLure 13% |
| R15 | Runner | 0/200 | 200 | 0 | 8.3 | 8.3 | 44 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| F15 | Card-follower | 1/200 | 199 | 0 | 17.2 | 17.2 | 86 | 97% | 239% | 100% | 4.1 | 1.8 | 0 | 200 | Jest Sparks 83%, Crescent Blades 8%, Bramble Cradle thorns 6% |
| F15 | Blade masher | 0/200 | 200 | 0 | 8.4 | 8.4 | 35 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| F15 | One-spell player | 0/200 | 200 | 0 | 8.6 | 8.6 | 46 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| F15 | Never heals, never guards | 0/200 | 200 | 0 | 7.6 | 7.6 | 40 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |
| F15 | Careful player | 171/200 | 29 | 0 | 75.3 | 75.3 | 392 | 69% | 767% | 18% | 18 | 23.3 | 9.5 | 200 | Sealed Fate 37%, foxfireLure 20%, Lunara's Answer 14% |
| F15 | Random tapper | 0/200 | 200 | 0 | 15.3 | 15.3 | 86 | - | 126% | 100% | 0.8 | 4.3 | 1.7 | - | Sealed Fate 25%, Lunara's Answer 21%, foxfireLure 13% |
| F15 | Runner | 0/200 | 200 | 0 | 8.4 | 8.4 | 45 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |

## Gate 3, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R15 | Card-follower | 0/200 | 200 | 0 | 32.6 | 32.6 | 159 | - | 595% | 100% | 13.2 | 0 | 0 | - | Jest Sparks 95%, Crescent Blades 4%, Blade 0% |
| R15 | Blade masher | 0/200 | 200 | 0 | 7 | 7 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R15 | One-spell player | 0/200 | 200 | 0 | 7.1 | 7.1 | 41 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| R15 | Never heals, never guards | 0/200 | 200 | 0 | 6.8 | 6.8 | 39 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| R15 | Careful player | 0/200 | 200 | 0 | 40.3 | 40.3 | 218 | - | 548% | 100% | 11.1 | 12.5 | 4.4 | - | Sealed Fate 60%, foxfireLure 26%, emberInHand 7% |
| R15 | Random tapper | 0/200 | 200 | 0 | 10.6 | 10.6 | 62 | - | 117% | 100% | 0.5 | 3 | 1.2 | - | Sealed Fate 32%, Lunara's Answer 24%, Gale Knot 11% |
| R15 | Runner | 0/200 | 200 | 0 | 6.9 | 6.9 | 40 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |
| F15 | Card-follower | 1/200 | 199 | 0 | 29.6 | 29.6 | 145 | 87% | 541% | 100% | 11.7 | 0.1 | 0 | 200 | Jest Sparks 94%, Crescent Blades 5%, Blade 0% |
| F15 | Blade masher | 0/200 | 200 | 0 | 7 | 7 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| F15 | One-spell player | 0/200 | 200 | 0 | 6.9 | 6.9 | 39 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 28% |
| F15 | Never heals, never guards | 0/200 | 200 | 0 | 6.9 | 6.9 | 39 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| F15 | Careful player | 24/200 | 176 | 0 | 39 | 39 | 214 | 75% | 533% | 93% | 10.9 | 11.8 | 4.5 | 200 | Sealed Fate 57%, foxfireLure 30%, emberInHand 6% |
| F15 | Random tapper | 0/200 | 200 | 0 | 10.8 | 10.8 | 64 | - | 121% | 100% | 0.6 | 3 | 1.2 | - | Sealed Fate 31%, Lunara's Answer 20%, Jest Sparks 12% |
| F15 | Runner | 0/200 | 200 | 0 | 7.1 | 7.1 | 41 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |

