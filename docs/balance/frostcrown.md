# Frostcrown Peaks: the fights, as the virtual play testers found them

To make this report again (about 2 minutes): `node tests/frostcrown/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/frostcrown/playtest.mjs --check`.

Made 2026-12-14 20:47 UTC. 112 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 109 s through the same rules file the page uses (`game/frostcrown/fight_core.js`, Mirrormere's unchanged, with Frostcrown's additions `game/frostcrown/frost_fight_core.js` and the land's table `game/frostcrown/frost_fights.json`). **Targets: 137 of 137 met.**

## In plain words

- **Too easy:** 1 snarl at A15: even the Blade masher always wins and is at worst 7% down; 1 snarl at F15: even the Blade masher always wins and is at worst 0% down; 2 snarls at F15: even the Blade masher always wins and is at worst 6% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** none found: a player who plays the same way gets the same outcome almost every time.
- **Spells:** never cast by the card-follower or the careful player: Undertow, Gale Knot. Better than her own bolt: Io's Crescent Blades at A15 (110 to a snarl against Starbolt's 73); Io's Undertow at A15 (96 to a snarl against Starbolt's 73); Io's Crescent Blades at R15 (106 to a snarl against Starbolt's 72); Io's Undertow at R15 (96 to a snarl against Starbolt's 72); Io's Crescent Blades at F15 (121 to a snarl against Starbolt's 81); Io's Rimebite at F15 (176 to a snarl against Starbolt's 81); Io's Undertow at F15 (107 to a snarl against Starbolt's 81); Kore's Rimebite at F15 (365 to a snarl against Jest Sparks's 249). (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only at the gate. No foe on Frostcrown is weak or strong to an element.)
- **Gate 3, stage by stage:** Gate 3, Easy at R15: the careful player gets past the first rime wraith 200, the wraith of the crown 200, the Rime Orrery 200 times of 200; the card-follower 200, 200, 200; Gate 3, Easy at F15: the careful player gets past the first rime wraith 200, the wraith of the crown 200, the Rime Orrery 200 times of 200; the card-follower 200, 200, 200; Gate 3, Medium at R15: the careful player gets past the first rime wraith 200, the wraith of the crown 200, the Rime Orrery 200 times of 200; the card-follower 200, 185, 182; Gate 3, Medium at F15: the careful player gets past the first rime wraith 200, the wraith of the crown 200, the Rime Orrery 200 times of 200; the card-follower 200, 189, 189; Gate 3, Hard at R15: the careful player gets past the first rime wraith 190, the wraith of the crown 173, the Rime Orrery 110 times of 200; the card-follower 142, 0, 0; Gate 3, Hard at F15: the careful player gets past the first rime wraith 196, the wraith of the crown 189, the Rime Orrery 134 times of 200; the card-follower 152, 1, 1; Gate 3, Crazy at R15: the careful player gets past the first rime wraith 115, the wraith of the crown 40, the Rime Orrery 0 times of 200; the card-follower 0, 0, 0; Gate 3, Crazy at F15: the careful player gets past the first rime wraith 165, the wraith of the crown 78, the Rime Orrery 9 times of 200; the card-follower 0, 0, 0.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. Gate 3 is won only if all three of its fights are; light is carried from one to the next, with a breath between (each witch gets 15% of her light back).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A15**: arriving from the Stormwall: level 15, the altar the Stormwall left. Level 15, 1410 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, Toad skull, Acorns and oak leaves, A star of plaited straw, Poppies and cornflowers, 15 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Passives: Io none; Kore none. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the gate only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **R15**: arriving, then the Rite of the Frozen Rings done (Ember-in-Hand both witches' for good): the least a player has when the Rime Orrery comes down. Level 15, 1410 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, Toad skull, Acorns and oak leaves, A star of plaited straw, Poppies and cornflowers, 15 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Passives: Io none; Kore none. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Undertow, Ember-in-Hand; Kore Jest Sparks, Mirage, Gale Knot, Undertow, Ember-in-Hand; great rituals (the gate only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **F15**: every place, camp altar and find of Frostcrown, the rite done, at level 15 before the great altar: the Frost Scythe worn, the four pieces set at camp altar 1, their passives worn where they fit. Level 15, 1410 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, Rime crystals, White heather, Ox skull with frost, A ring of icicles, 15 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Frost Scythe. Passives: Io Echo, Ember Ward; Kore Ember Ward. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Rimebite, Silverleaf Salve, Undertow, Ember-in-Hand; Kore Jest Sparks, Mirage, Gale Knot, Rimebite, Undertow, Ember-in-Hand; great rituals (the gate only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 8, Kore 7.

Random fights are played with A15 and F15; Gate 3 with R15 and F15 (the Rime Orrery comes down only once both witches know Ember-in-Hand).

## The testers (tests/frostcrown/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe, Blade when a rime wraith's thread is frayed; against the Rime Orrery what the bar says its part takes (Ember-in-Hand for the frozen rings, Blade for the binding threads, her great ritual for the brass heart, and her first spell while it gathers); Lunar Mend or Silverleaf Salve when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up (gate fights only).
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, Blade on a frayed thread, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm (its sweeps, the Orrery's Freeze) and keeps the cold off with Ember-in-Hand (Kore, at a gate, once a witch is hurt and the warmth is gone), and the size of its blows (the numbers she has seen): heals when a witch is under 55, or when the next blow could take one to the ground (Silverleaf Salve for one low witch, Lunar Mend when both are down a lot); before a sweep Io raises Bramble Cradle if its thorns are not up, Kore Mirage if she is under 70; Blade on a frayed thread; against the Rime Orrery what its part takes, her strongest spell where a spell serves, and while her great ritual gathers at the heart she heals, guards or waits with Blade; otherwise her strongest spell at the weakest foe.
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
| hard | curse 2550, hit 72, gauge 3.55, sweep 46, sweepEvery 3, sweepMove attack, retort true | curse 2750, hit 68, sweep 54, gauge 3.35, retort true | hit 86, sweep 66, sweepEvery 2, gauge 2.95, retort true |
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
- MET (1 of 1): Gate 3 on Crazy, everything the peaks give: the careful player wins rarely, about 1 to 8 in 100 (bosses.json crazyGrowth, land 8: 3.5 in 100).
- MET (1 of 1): Gate 3 on Crazy, the least kit: the careful player wins under 5 in 100.
- MET (12 of 12): Gate 3 on Crazy: every other tester essentially never wins.
- MET (8 of 8): Gate 3, every setting: the Blade masher never wins (the Orrery's rings and heart barely feel a blade).
- MET (16 of 16): Gate 3, every setting: the one-spell player and the runner never win (a frayed thread wants a Blade; the rings want Ember-in-Hand; the heart a great ritual).
- MET (56 of 56): Gate 3, every setting: nobody wins its three fights in fewer than about 24 turns.

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a rime wraith | To the Rime Orrery (before its part's share) |
|---|---|---|---|---|---|---|
| A15 | Io | Starbolt | Moon | 73 | 60 | 59 |
| A15 | Io | Crescent Blades | Moon | 110 | 97 | 98 |
| A15 | Io | Undertow | Tide | 96 | 83 | 83 |
| A15 | Io | Lunara's Answer | Moon | 941 | 913 | 928 |
| A15 | Kore | Jest Sparks | Hollow | 221 | 148 | 149 |
| A15 | Kore | Gale Knot | Gale | 146 | 122 | 123 |
| A15 | Kore | Undertow | Tide | 197 | 171 | 170 |
| A15 | Kore | Sealed Fate | Hollow | 1528 | 1521 | 1512 |
| R15 | Io | Starbolt | Moon | 72 | 60 | 59 |
| R15 | Io | Crescent Blades | Moon | 106 | 97 | 95 |
| R15 | Io | Undertow | Tide | 96 | 83 | 83 |
| R15 | Io | Lunara's Answer | Moon | 956 | 929 | 919 |
| R15 | Kore | Jest Sparks | Hollow | 219 | 150 | 147 |
| R15 | Kore | Gale Knot | Gale | 146 | 121 | 124 |
| R15 | Kore | Undertow | Tide | 198 | 174 | 172 |
| R15 | Kore | Sealed Fate | Hollow | 1526 | 1510 | 1504 |
| F15 | Io | Starbolt | Moon | 81 | 67 | 67 |
| F15 | Io | Crescent Blades | Moon | 121 | 107 | 107 |
| F15 | Io | Rimebite | Tide | 176 | 159 | 162 |
| F15 | Io | Undertow | Tide | 107 | 95 | 96 |
| F15 | Io | Lunara's Answer | Moon | 1048 | 1028 | 1042 |
| F15 | Kore | Jest Sparks | Hollow | 249 | 169 | 166 |
| F15 | Kore | Gale Knot | Gale | 171 | 137 | 139 |
| F15 | Kore | Rimebite | Tide | 365 | 332 | 336 |
| F15 | Kore | Undertow | Tide | 224 | 195 | 195 |
| F15 | Kore | Sealed Fate | Hollow | 1750 | 1758 | 1740 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A15 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Starbolt 23% |
| A15 | Blade masher | 200/200 | 0 | 0 | 3.7 | 3.7 | 13 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A15 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Starbolt 22% |
| A15 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Starbolt 22% |
| A15 | Careful player | 200/200 | 0 | 0 | 3.1 | 3.1 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 68%, Crescent Blades 32% |
| A15 | Random tapper | 136/200 | 0 | 64 | 4.7 | 4.7 | 19 | 9% | 9% | 0% | 0.7 | 0.7 | 0 | 8 | Undertow 24%, Jest Sparks 24%, Blade 23% |
| A15 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| F15 | Card-follower | 200/200 | 0 | 0 | 3.1 | 3.1 | 14 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| F15 | Blade masher | 200/200 | 0 | 0 | 1.4 | 1.4 | 5 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| F15 | One-spell player | 200/200 | 0 | 0 | 3.2 | 3.2 | 14 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| F15 | Never heals, never guards | 200/200 | 0 | 0 | 3.2 | 3.2 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| F15 | Careful player | 200/200 | 0 | 0 | 2.4 | 2.4 | 10 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 60%, rimebite 40% |
| F15 | Random tapper | 160/200 | 0 | 40 | 3.4 | 3.4 | 14 | 5% | 5% | 0% | 0.4 | 0.5 | 0 | 8 | rimebite 25%, Blade 22%, Jest Sparks 18% |
| F15 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A15 | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| A15 | Blade masher | 200/200 | 0 | 0 | 7.5 | 11.1 | 28 | 24% | 24% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A15 | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| A15 | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.3 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| A15 | Careful player | 200/200 | 0 | 0 | 6.2 | 9.3 | 29 | 20% | 20% | 0% | 0.1 | 0 | 0 | 16 | Jest Sparks 66%, Crescent Blades 34% |
| A15 | Random tapper | 82/200 | 0 | 118 | 7.5 | 10.6 | 32 | 26% | 27% | 0% | 1.1 | 1.1 | 0 | 16 | Blade 26%, Undertow 25%, Jest Sparks 22% |
| A15 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 1% | 0 | 0 | 0 | - |  |
| F15 | Card-follower | 200/200 | 0 | 0 | 6.6 | 9.8 | 30 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Starbolt 28% |
| F15 | Blade masher | 200/200 | 0 | 0 | 3.3 | 4.7 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| F15 | One-spell player | 200/200 | 0 | 0 | 6.6 | 9.8 | 30 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Starbolt 28% |
| F15 | Never heals, never guards | 200/200 | 0 | 0 | 6.6 | 9.8 | 30 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Starbolt 28% |
| F15 | Careful player | 200/200 | 0 | 0 | 4.9 | 7.3 | 21 | 8% | 8% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 61%, rimebite 39% |
| F15 | Random tapper | 139/200 | 0 | 61 | 6.2 | 8.7 | 26 | 17% | 18% | 0% | 0.9 | 0.8 | 0 | 16 | rimebite 25%, Blade 24%, Undertow 16% |
| F15 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 1% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A15 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 53 | 49% | 49% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Starbolt 29% |
| A15 | Blade masher | 200/200 | 0 | 0 | 11.3 | 18.7 | 46 | 51% | 51% | 6% | 0 | 0 | 0 | 24 | Blade 100% |
| A15 | One-spell player | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 3% | 0 | 0 | 0 | 24 | Jest Sparks 72%, Starbolt 28% |
| A15 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 3% | 0 | 0 | 0 | 24 | Jest Sparks 72%, Starbolt 28% |
| A15 | Careful player | 200/200 | 0 | 0 | 9.9 | 15.9 | 48 | 35% | 44% | 0% | 0.9 | 0 | 0 | 24 | Jest Sparks 70%, Crescent Blades 30% |
| A15 | Random tapper | 62/200 | 4 | 134 | 10.2 | 15.3 | 48 | 51% | 57% | 7% | 1.6 | 1.5 | 0 | 24 | Undertow 26%, Jest Sparks 23%, Blade 21% |
| A15 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| F15 | Card-follower | 200/200 | 0 | 0 | 9.9 | 16.5 | 48 | 45% | 45% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Starbolt 29% |
| F15 | Blade masher | 200/200 | 0 | 0 | 5.1 | 8.3 | 20 | 18% | 18% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| F15 | One-spell player | 200/200 | 0 | 0 | 9.9 | 16.5 | 48 | 44% | 44% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Starbolt 29% |
| F15 | Never heals, never guards | 200/200 | 0 | 0 | 9.9 | 16.4 | 48 | 44% | 44% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Starbolt 29% |
| F15 | Careful player | 200/200 | 0 | 0 | 7.4 | 12.2 | 34 | 22% | 23% | 0% | 0.2 | 0 | 0 | 24 | Jest Sparks 62%, rimebite 38% |
| F15 | Random tapper | 108/200 | 0 | 92 | 8.2 | 12.3 | 37 | 34% | 38% | 2% | 1.2 | 0.9 | 0 | 24 | Blade 25%, rimebite 25%, Jest Sparks 18% |
| F15 | Runner | 0/200 | 0 | 200 | 2 | 2 | 7 | - | 7% | 0% | 0 | 0 | 0 | - |  |

## A rime wraith by the bridges

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A15 | Card-follower | 200/200 | 0 | 0 | 16.5 | 16.5 | 68 | 58% | 58% | 10% | 0 | 0 | 0 | 40 | Jest Sparks 76%, Starbolt 24%, Blade 0% |
| A15 | Blade masher | 0/200 | 200 | 0 | 27.1 | 27.1 | 104 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| A15 | One-spell player | 0/200 | 200 | 0 | 27.1 | 27.1 | 126 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |
| A15 | Never heals, never guards | 200/200 | 0 | 0 | 16.7 | 16.7 | 69 | 58% | 58% | 10% | 0 | 0 | 0 | 40 | Jest Sparks 75%, Starbolt 25%, Blade 0% |
| A15 | Careful player | 200/200 | 0 | 0 | 17.3 | 17.3 | 72 | 34% | 60% | 0% | 1.7 | 0 | 0 | 40 | Jest Sparks 68%, Crescent Blades 32%, Blade 0% |
| A15 | Random tapper | 6/200 | 0 | 194 | 14.4 | 14.4 | 55 | 41% | 43% | 1% | 2.3 | 2 | 0 | 40 | Undertow 36%, Jest Sparks 25%, Gale Knot 17% |
| A15 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| F15 | Card-follower | 200/200 | 0 | 0 | 16.2 | 16.2 | 67 | 57% | 57% | 11% | 0 | 0 | 0 | 40 | Jest Sparks 74%, Starbolt 26%, Blade 0% |
| F15 | Blade masher | 189/200 | 11 | 0 | 24 | 24 | 88 | 86% | 87% | 61% | 0 | 0 | 0 | 40 | Blade 100% |
| F15 | One-spell player | 0/200 | 200 | 0 | 27.1 | 27.1 | 126 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Starbolt 28% |
| F15 | Never heals, never guards | 200/200 | 0 | 0 | 16.1 | 16.1 | 66 | 56% | 56% | 8% | 0 | 0 | 0 | 40 | Jest Sparks 74%, Starbolt 26%, Blade 0% |
| F15 | Careful player | 200/200 | 0 | 0 | 12.4 | 12.4 | 48 | 22% | 24% | 0% | 0.4 | 0 | 0 | 40 | Jest Sparks 53%, rimebite 47%, Blade 0% |
| F15 | Random tapper | 8/200 | 1 | 191 | 16.5 | 16.5 | 64 | 34% | 37% | 1% | 2.3 | 3.5 | 0 | 40 | rimebite 30%, Undertow 24%, Gale Knot 14% |
| F15 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## Gate 3, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R15 | Card-follower | 200/200 | 0 | 0 | 60.3 | 60.3 | 244 | 51% | 138% | 0% | 2.8 | 9.2 | 1.2 | 200 | Jest Sparks 34%, Blade 20%, emberInHand 20% |
| R15 | Blade masher | 0/200 | 200 | 0 | 34.6 | 34.6 | 131 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R15 | One-spell player | 0/200 | 200 | 0 | 34.7 | 34.7 | 159 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| R15 | Never heals, never guards | 153/200 | 47 | 0 | 52.8 | 52.8 | 224 | 90% | 121% | 75% | 0 | 3.9 | 1 | 200 | Jest Sparks 36%, emberInHand 21%, Blade 21% |
| R15 | Careful player | 200/200 | 0 | 0 | 67.4 | 67.4 | 273 | 41% | 109% | 0% | 2.1 | 17.4 | 1.2 | 200 | Jest Sparks 25%, emberInHand 20%, Blade 20% |
| R15 | Random tapper | 195/200 | 5 | 0 | 152 | 152 | 636 | 39% | 261% | 4% | 22.3 | 37.4 | 15.3 | 200 | Sealed Fate 33%, Lunara's Answer 20%, Undertow 13% |
| R15 | Runner | 0/200 | 200 | 0 | 34.5 | 34.5 | 158 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| F15 | Card-follower | 200/200 | 0 | 0 | 51 | 51 | 207 | 51% | 118% | 0% | 2.4 | 8.6 | 1 | 200 | Jest Sparks 34%, Blade 20%, emberInHand 20% |
| F15 | Blade masher | 0/200 | 200 | 0 | 42.3 | 42.3 | 162 | - | 115% | 100% | 0 | 0 | 0 | - | Blade 100% |
| F15 | One-spell player | 0/200 | 200 | 0 | 34.7 | 34.7 | 159 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 28% |
| F15 | Never heals, never guards | 200/200 | 0 | 0 | 45.4 | 45.4 | 190 | 79% | 104% | 45% | 0 | 4 | 1 | 200 | Jest Sparks 33%, Blade 20%, emberInHand 20% |
| F15 | Careful player | 200/200 | 0 | 0 | 41 | 41 | 158 | 21% | 41% | 0% | 0.1 | 8.5 | 1 | 200 | rimebite 23%, Jest Sparks 21%, Blade 20% |
| F15 | Random tapper | 196/200 | 4 | 0 | 146 | 146 | 607 | 39% | 246% | 4% | 19.2 | 32.3 | 13.1 | 200 | Sealed Fate 27%, Lunara's Answer 16%, rimebite 14% |
| F15 | Runner | 0/200 | 200 | 0 | 34.6 | 34.6 | 159 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |

## Gate 3, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R15 | Card-follower | 182/200 | 18 | 0 | 79.9 | 79.9 | 338 | 67% | 560% | 23% | 14.1 | 12.3 | 1 | 200 | Jest Sparks 45%, emberInHand 16%, Blade 16% |
| R15 | Blade masher | 0/200 | 200 | 0 | 17.2 | 17.2 | 68 | - | 101% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R15 | One-spell player | 0/200 | 200 | 0 | 16.9 | 16.9 | 81 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Starbolt 28% |
| R15 | Never heals, never guards | 0/200 | 200 | 0 | 17.1 | 17.1 | 80 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| R15 | Careful player | 200/200 | 0 | 0 | 89 | 89 | 370 | 56% | 430% | 0% | 10.3 | 23.5 | 1.2 | 200 | Jest Sparks 33%, Crescent Blades 19%, emberInHand 17% |
| R15 | Random tapper | 9/200 | 191 | 0 | 60.9 | 60.9 | 269 | 72% | 291% | 97% | 8.4 | 15.2 | 6 | 200 | Sealed Fate 30%, Undertow 19%, Lunara's Answer 14% |
| R15 | Runner | 0/200 | 200 | 0 | 16.9 | 16.9 | 82 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Starbolt 28% |
| F15 | Card-follower | 189/200 | 11 | 0 | 66.5 | 66.5 | 280 | 64% | 436% | 15% | 11.1 | 11 | 0.9 | 200 | Jest Sparks 45%, Blade 16%, emberInHand 16% |
| F15 | Blade masher | 0/200 | 200 | 0 | 17.1 | 17.1 | 68 | - | 101% | 100% | 0 | 0 | 0 | - | Blade 100% |
| F15 | One-spell player | 0/200 | 200 | 0 | 16.8 | 16.8 | 81 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |
| F15 | Never heals, never guards | 0/200 | 200 | 0 | 17.1 | 17.1 | 79 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 25% |
| F15 | Careful player | 200/200 | 0 | 0 | 58.8 | 58.8 | 235 | 53% | 202% | 0% | 4.6 | 13.1 | 1 | 200 | Jest Sparks 27%, rimebite 26%, emberInHand 17% |
| F15 | Random tapper | 4/200 | 196 | 0 | 52.2 | 52.2 | 233 | 80% | 254% | 98% | 6.5 | 11.4 | 4.6 | 200 | rimebite 21%, Sealed Fate 20%, Undertow 16% |
| F15 | Runner | 0/200 | 200 | 0 | 17.3 | 17.3 | 82 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |

## Gate 3, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R15 | Card-follower | 0/200 | 200 | 0 | 54.2 | 54.2 | 279 | - | 892% | 100% | 20 | 9.1 | 0 | - | Jest Sparks 79%, Bramble Cradle thorns 15%, Starbolt 7% |
| R15 | Blade masher | 0/200 | 200 | 0 | 9.2 | 9.2 | 39 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R15 | One-spell player | 0/200 | 200 | 0 | 9.3 | 9.3 | 46 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |
| R15 | Never heals, never guards | 0/200 | 200 | 0 | 8.6 | 8.6 | 42 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |
| R15 | Careful player | 110/200 | 87 | 0 | 128 | 128 | 564 | 75% | 1311% | 54% | 32.1 | 40.4 | 0.6 | 200 | Jest Sparks 49%, Crescent Blades 14%, emberInHand 14% |
| R15 | Random tapper | 0/200 | 200 | 0 | 19.2 | 19.2 | 91 | - | 171% | 100% | 2.6 | 5 | 1.9 | - | Sealed Fate 34%, Lunara's Answer 17%, Undertow 17% |
| R15 | Runner | 0/200 | 200 | 0 | 9.3 | 9.3 | 46 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Starbolt 26% |
| F15 | Card-follower | 1/200 | 199 | 0 | 55.2 | 55.2 | 289 | 100% | 933% | 100% | 20.9 | 9.8 | 0 | 200 | Jest Sparks 78%, Bramble Cradle thorns 14%, Starbolt 7% |
| F15 | Blade masher | 0/200 | 200 | 0 | 9.1 | 9.1 | 39 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| F15 | One-spell player | 0/200 | 200 | 0 | 9.2 | 9.2 | 46 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| F15 | Never heals, never guards | 0/200 | 200 | 0 | 8.5 | 8.5 | 42 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Starbolt 26% |
| F15 | Careful player | 134/200 | 66 | 0 | 94 | 94 | 404 | 78% | 850% | 52% | 20.1 | 26.8 | 0.7 | 200 | Jest Sparks 41%, rimebite 22%, emberInHand 14% |
| F15 | Random tapper | 0/200 | 200 | 0 | 18.4 | 18.4 | 87 | - | 158% | 100% | 2.2 | 4.3 | 1.7 | - | rimebite 24%, Sealed Fate 17%, Undertow 14% |
| F15 | Runner | 0/200 | 200 | 0 | 9.3 | 9.3 | 46 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |

## Gate 3, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R15 | Card-follower | 0/200 | 200 | 0 | 10.3 | 10.3 | 50 | - | 176% | 100% | 1.8 | 1.6 | 0 | - | Jest Sparks 83%, Bramble Cradle thorns 10%, Starbolt 7% |
| R15 | Blade masher | 0/200 | 200 | 0 | 7 | 7 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R15 | One-spell player | 0/200 | 200 | 0 | 7.1 | 7.1 | 37 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 25% |
| R15 | Never heals, never guards | 0/200 | 200 | 0 | 7 | 7 | 37 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 25% |
| R15 | Careful player | 0/200 | 200 | 0 | 75 | 75 | 335 | - | 1063% | 100% | 24.8 | 18.9 | 0 | - | Jest Sparks 78%, Crescent Blades 10%, emberInHand 6% |
| R15 | Random tapper | 0/200 | 200 | 0 | 11 | 11 | 54 | - | 135% | 100% | 1.4 | 2.8 | 1.2 | - | Sealed Fate 37%, Lunara's Answer 21%, Undertow 14% |
| R15 | Runner | 0/200 | 200 | 0 | 6.9 | 6.9 | 36 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| F15 | Card-follower | 0/200 | 200 | 0 | 10.8 | 10.8 | 52 | - | 179% | 100% | 1.9 | 1.7 | 0 | - | Jest Sparks 85%, Bramble Cradle thorns 8%, Starbolt 7% |
| F15 | Blade masher | 0/200 | 200 | 0 | 7 | 7 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| F15 | One-spell player | 0/200 | 200 | 0 | 6.9 | 6.9 | 36 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| F15 | Never heals, never guards | 0/200 | 200 | 0 | 6.9 | 6.9 | 36 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 25% |
| F15 | Careful player | 9/200 | 191 | 0 | 85.1 | 85.1 | 376 | 74% | 1251% | 98% | 30 | 16.9 | 0 | 200 | Jest Sparks 72%, rimebite 12%, emberInHand 8% |
| F15 | Random tapper | 0/200 | 200 | 0 | 11.5 | 11.5 | 56 | - | 131% | 100% | 1.3 | 2.8 | 1.1 | - | Sealed Fate 27%, rimebite 19%, Lunara's Answer 13% |
| F15 | Runner | 0/200 | 200 | 0 | 7.1 | 7.1 | 37 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

