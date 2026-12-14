# The Stormwall: the fights, as the virtual play testers found them

To make this report again (about a minute): `node tests/stormwall/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/stormwall/playtest.mjs --check`.

Made 2026-12-14 20:51 UTC. 140 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 57 s through the same rules file the page uses (`game/stormwall/fight_core.js` with the land's table `game/stormwall/storm_fights.json`). **Targets: 136 of 136 met.**

## In plain words

- **Too easy:** 1 snarl at A13: even the Blade masher always wins and is at worst 11% down; 1 snarl at L14: even the Blade masher always wins and is at worst 3% down; 1 snarl at L14best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L14: even the Blade masher always wins and is at worst 12% down; 2 snarls at L14best: even the Blade masher always wins and is at worst 5% down; 3 snarls at L14best: even the Blade masher always wins and is at worst 14% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** The Wrecklight, Hard at L14: the card-follower, playing the same way every time, wins 26%: luck decides; The Wrecklight, Hard at L14best: the card-follower, playing the same way every time, wins 82%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Wrecklight's beam sweeps.)
- **Spells:** never cast by the card-follower or the careful player: Undertow, Gale Knot, Squall. Better than her own bolt: Io's Crescent Blades at A13 (107 to a snarl against Starbolt's 73); Io's Undertow at A13 (96 to a snarl against Starbolt's 73); Io's Crescent Blades at L14 (109 to a snarl against Starbolt's 73); Io's Spindrift at L14 (141 to a snarl against Starbolt's 73); Io's Undertow at L14 (96 to a snarl against Starbolt's 73); Kore's Squall at L14 (296 to a snarl against Jest Sparks's 220); Io's Crescent Blades at L14best (107 to a snarl against Starbolt's 73); Io's Spindrift at L14best (145 to a snarl against Starbolt's 73); Io's Undertow at L14best (95 to a snarl against Starbolt's 73); Kore's Squall at L14best (293 to a snarl against Jest Sparks's 222). (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Wrecklight. No foe on the Stormwall is weak or strong to an element.)
- **The Wrecklight (one fight in three parts), careful player and card-follower:** The Wrecklight, Easy at L14: the careful player 200, the card-follower 200 of 200; The Wrecklight, Easy at L14best: the careful player 200, the card-follower 200 of 200; The Wrecklight, Medium at L14: the careful player 200, the card-follower 200 of 200; The Wrecklight, Medium at L14best: the careful player 200, the card-follower 200 of 200; The Wrecklight, Hard at L14: the careful player 190, the card-follower 51 of 200; The Wrecklight, Hard at L14best: the careful player 193, the card-follower 163 of 200; The Wrecklight, Crazy at L14: the careful player 57, the card-follower 7 of 200; The Wrecklight, Crazy at L14best: the careful player 86, the card-follower 15 of 200.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The Wrecklight is one fight (the Stormwall's gate has no other).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A13**: arriving from Harvest Downs with nothing carried (storm_arrive.json): level 13, the altar the lands before left. Level 13, 1210 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, Toad skull, Acorns and oak leaves, 13 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Wrecklight only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **L14**: the Stormwall's shortest way to level 14 (its places and camp altars in order), the level-13 finds taken and worn, the altar set again with the new pieces. Level 14, 1410 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, Toad skull, Acorns and oak leaves, Conch, 14 candles. Worn: Io Sea-Glass Knife, Leather Bracers, Silver Thimble, Gull-Wing Necklace; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Spindrift, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Squall, Undertow; great rituals (the Wrecklight only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 118, Kore 158; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **L14best**: every place, camp altar and find of the Stormwall, at level 14 just before the great altar, the gear worn where it serves best and the altar set for strength in a fight. Level 14, 1410 XP. Altar: Stoneware crock, Flint blades, Potion bottle, Lily-pad jar, Conch, Moonstones, Briar crowns, Galaxy pot, Splintered shards, Pearls, Lilac blossom, Basket of yarn, Brass crescents, Water lilies, Heron skull, Bog myrtle, 14 candles. Worn: Io Sea-Glass Knife, Eel-Skin Cord, Oakleaf Ring, Moth Brooch, Gull-Wing Necklace; Kore Reaper's Scythe, Bell Bangle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Spindrift, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Squall, Undertow; great rituals (the Wrecklight only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 128, Kore 168; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights are played with all three kits; the Wrecklight with L14 and L14best (it rises at level 14).

## The testers (tests/stormwall/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; Blade when an anchor husk's thread frays; against the Wrecklight what the bar says its part takes (Blade for the tower's threads, her first spell for the knot round the light, her great ritual for the light, and her first spell while it gathers); Lunar Mend or Silverleaf Salve when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up (gate fights only).
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, Blade on a frayed thread, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm (its sweeps) and the size of its blows (the numbers she has seen): heals when a witch is under 55, or when the next blow could take one to the ground (Silverleaf Salve for one low witch, Lunar Mend when both are down a lot); before a sweep Io raises Bramble Cradle if its thorns are not up, Kore Mirage if she is under 70; Blade on an anchor husk's frayed thread; against the Wrecklight what its part takes, her strongest spell for the knot, and while her great ritual gathers at the light she heals, guards or waits with Blade; otherwise her strongest spell at the weakest foe.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

## The foes (game/stormwall/storm_fights.json)

- **Snarl** (`snarlStorm`): curse 540, blow 17, bar 3.6 s; Ward 2, Guard 1.
- **Anchor husk** (`anchorHusk`): curse 1100 in 4 threads, blow 23, sweep 16 on both every 3 turns, bar 4 s; Ward 2, Guard 3.
- **The Wrecklight** (`wrecklight`): tower's threads 2300 (takes blade), knot round the light 2200 (takes spell), light 1750 (takes great), blow 60, sweep 44 on both every 3 turns, bar 3.6 s; Ward 3, Guard 2.

| Setting | The Wrecklight |
|---|---|
| easy | hit 23, sweep 15, sweepEvery 3, gauge 4, retort false, mend 0, parts 1650/1550/1200 |
| medium | hit 62, sweep 46, sweepEvery 3, gauge 3.6, retort false, mend 0 |
| hard | hit 63, sweep 44, sweepEvery 3, gauge 3.3, retort true, mend 0 |
| crazy | hit 66, sweep 50, sweepEvery 2, gauge 2.8, retort true, mend 0, fits 0.7 to 1.35 |

## The targets (proposals: docs/balance/stormwall-targets.json)

- MET (4 of 4): Snarls in nets and cork floats (levels 13 and 14): the card-follower and the careful player always win; against one snarl they are at worst 2 to 20% down (Home Isle's and Mirrormere's band).
- MET (4 of 4): The same against two snarls: 8 to 35% down.
- MET (4 of 4): The same against three snarls: 15 to 50% down.
- MET (4 of 4): An anchor husk on the cliff road: the card-follower and the careful player always win, at worst 10 to 40% down.
- MET (8 of 8): Every random fight with the best kit the Stormwall gives: the card-follower and the careful player always win (no band: the reward for exploring).
- MET (2 of 2): Snarls: the Blade masher wins too (blades cut nets).
- MET (2 of 2): An anchor husk: the Blade masher wins at most half the time (a Blade only glances off a leg of thread that is not frayed: a spell first, then the Blade).
- MET (1 of 1): The random tapper sometimes loses to three snarls on arrival (at least 1 in 100).
- MET (4 of 4): No random fight is unwinnable on arrival: the careful player wins each at least half the time.
- MET (2 of 2): The Wrecklight on Easy: the careful player always wins, at worst about 20 to 55% down.
- MET (2 of 2): The Wrecklight on Easy: the card-follower nearly always wins, at worst about 20 to 65% down.
- MET (2 of 2): The Wrecklight on Easy: the player who never heals wins most of the time.
- MET (2 of 2): The Wrecklight on Medium: the careful player wins at least 19 in 20, at worst about 40 to 75% down.
- MET (2 of 2): The Wrecklight on Medium: the card-follower wins most of the time (at least 7 in 10).
- MET (1 of 1): The Wrecklight on Medium: the player who never heals mostly loses.
- MET (1 of 1): The Wrecklight on Medium: the random tapper wins less than about 1 in 4 with the typical kit.
- MET (1 of 1): The Wrecklight on Hard: the careful player wins at least about 3 in 5 with the typical kit.
- MET (1 of 1): (the same with the best kit: at least 3 in 4)
- MET (1 of 1): The Wrecklight on Hard: the card-follower wins only about a fifth to three quarters of the time.
- MET (4 of 4): The Wrecklight on Hard: the player who never heals and the random tapper essentially never win.
- MET (1 of 1): The Wrecklight on Crazy, typical kit: the careful player wins only about 1 in 5 (5 to 30 in 100).
- MET (1 of 1): The Wrecklight on Crazy, best kit: noticeably more wins than with the typical kit, at least 10 in 100 more (exploring matters).
- MET (2 of 2): The Wrecklight on Crazy: the card-follower wins rarely (under about 1 in 3).
- MET (8 of 8): The Wrecklight, every setting: the Blade masher never wins (its knot and its light barely feel a blade).
- MET (16 of 16): The Wrecklight, every setting: the one-spell player never wins (the tower's threads and the light barely feel her bolt).
- MET (56 of 56): The Wrecklight, every setting: nobody wins it in fewer than about 14 turns (one fight in three parts, as Harvest Downs' Gleaner).

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To an anchor husk | To the Wrecklight (before its part's share) |
|---|---|---|---|---|---|---|
| A13 | Io | Starbolt | Moon | 73 | 71 | 60 |
| A13 | Io | Crescent Blades | Moon | 107 | 107 | 94 |
| A13 | Io | Undertow | Tide | 96 | 95 | 84 |
| A13 | Io | Lunara's Answer | Moon | 937 | 938 | 932 |
| A13 | Kore | Jest Sparks | Hollow | 221 | 222 | 147 |
| A13 | Kore | Gale Knot | Gale | 146 | 143 | 121 |
| A13 | Kore | Undertow | Tide | 200 | 193 | 169 |
| A13 | Kore | Sealed Fate | Hollow | 1528 | 1559 | 1532 |
| L14 | Io | Starbolt | Moon | 73 | 73 | 60 |
| L14 | Io | Crescent Blades | Moon | 109 | 109 | 95 |
| L14 | Io | Spindrift | Tide | 141 | 144 | 134 |
| L14 | Io | Undertow | Tide | 96 | 96 | 84 |
| L14 | Io | Lunara's Answer | Moon | 938 | 931 | 941 |
| L14 | Kore | Jest Sparks | Hollow | 220 | 222 | 147 |
| L14 | Kore | Gale Knot | Gale | 147 | 147 | 121 |
| L14 | Kore | Squall | Gale | 296 | 294 | 272 |
| L14 | Kore | Undertow | Tide | 194 | 193 | 169 |
| L14 | Kore | Sealed Fate | Hollow | 1592 | 1543 | 1523 |
| L14best | Io | Starbolt | Moon | 73 | 71 | 60 |
| L14best | Io | Crescent Blades | Moon | 107 | 107 | 97 |
| L14best | Io | Spindrift | Tide | 145 | 143 | 132 |
| L14best | Io | Undertow | Tide | 95 | 96 | 84 |
| L14best | Io | Lunara's Answer | Moon | 930 | 917 | 926 |
| L14best | Kore | Jest Sparks | Hollow | 222 | 221 | 147 |
| L14best | Kore | Gale Knot | Gale | 149 | 150 | 121 |
| L14best | Kore | Squall | Gale | 293 | 294 | 272 |
| L14best | Kore | Undertow | Tide | 198 | 195 | 172 |
| L14best | Kore | Sealed Fate | Hollow | 1570 | 1515 | 1541 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A13 | Card-follower | 200/200 | 0 | 0 | 3.9 | 3.9 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| A13 | Blade masher | 200/200 | 0 | 0 | 4.9 | 4.9 | 18 | 11% | 11% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A13 | One-spell player | 200/200 | 0 | 0 | 3.9 | 3.9 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| A13 | Never heals, never guards | 200/200 | 0 | 0 | 3.9 | 3.9 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| A13 | Careful player | 200/200 | 0 | 0 | 3.5 | 3.5 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| A13 | Random tapper | 105/200 | 0 | 95 | 5.1 | 5.1 | 20 | 10% | 9% | 0% | 0.8 | 0.7 | 0 | 8 | Blade 25%, Jest Sparks 24%, Undertow 23% |
| A13 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 1% | 0% | 0 | 0 | 0 | - |  |
| L14 | Card-follower | 200/200 | 0 | 0 | 3.9 | 3.9 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| L14 | Blade masher | 200/200 | 0 | 0 | 2.6 | 2.6 | 9 | 3% | 3% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L14 | One-spell player | 200/200 | 0 | 0 | 3.9 | 3.9 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| L14 | Never heals, never guards | 200/200 | 0 | 0 | 3.9 | 3.9 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| L14 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 67%, Spindrift 33% |
| L14 | Random tapper | 148/200 | 0 | 52 | 4.5 | 4.5 | 18 | 8% | 7% | 0% | 0.6 | 0.5 | 0 | 8 | Blade 26%, Undertow 17%, Squall 16% |
| L14 | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L14best | Card-follower | 200/200 | 0 | 0 | 4 | 4 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| L14best | Blade masher | 200/200 | 0 | 0 | 1.7 | 1.7 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L14best | One-spell player | 200/200 | 0 | 0 | 3.9 | 3.9 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 21% |
| L14best | Never heals, never guards | 200/200 | 0 | 0 | 3.9 | 3.9 | 17 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| L14best | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 67%, Spindrift 33% |
| L14best | Random tapper | 151/200 | 0 | 49 | 3.7 | 3.7 | 15 | 5% | 5% | 0% | 0.5 | 0.4 | 0 | 8 | Blade 35%, Squall 17%, Jest Sparks 14% |
| L14best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A13 | Card-follower | 200/200 | 0 | 0 | 7.8 | 11.8 | 35 | 24% | 24% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| A13 | Blade masher | 200/200 | 0 | 0 | 10 | 14.9 | 38 | 33% | 33% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A13 | One-spell player | 200/200 | 0 | 0 | 7.8 | 11.8 | 35 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 21% |
| A13 | Never heals, never guards | 200/200 | 0 | 0 | 7.8 | 11.7 | 35 | 24% | 24% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| A13 | Careful player | 200/200 | 0 | 0 | 7.3 | 10.9 | 34 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Crescent Blades 28% |
| A13 | Random tapper | 83/200 | 0 | 117 | 9 | 13 | 39 | 30% | 31% | 0% | 1.5 | 1.3 | 0 | 16 | Undertow 29%, Blade 22%, Jest Sparks 22% |
| A13 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 4% | 1% | 0 | 0 | 0 | - |  |
| L14 | Card-follower | 200/200 | 0 | 0 | 7.9 | 11.8 | 35 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 79%, Starbolt 21% |
| L14 | Blade masher | 200/200 | 0 | 0 | 5.1 | 7.6 | 19 | 12% | 12% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L14 | One-spell player | 200/200 | 0 | 0 | 7.8 | 11.7 | 35 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| L14 | Never heals, never guards | 200/200 | 0 | 0 | 7.8 | 11.7 | 35 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 21% |
| L14 | Careful player | 200/200 | 0 | 0 | 6.9 | 10.2 | 32 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 60%, Spindrift 40% |
| L14 | Random tapper | 119/200 | 0 | 81 | 8.3 | 12.2 | 36 | 25% | 27% | 0% | 1.2 | 1 | 0 | 16 | Blade 23%, Undertow 18%, Jest Sparks 16% |
| L14 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L14best | Card-follower | 200/200 | 0 | 0 | 7.8 | 11.8 | 35 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| L14best | Blade masher | 200/200 | 0 | 0 | 3.4 | 5.1 | 12 | 5% | 5% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L14best | One-spell player | 200/200 | 0 | 0 | 7.8 | 11.7 | 35 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 21% |
| L14best | Never heals, never guards | 200/200 | 0 | 0 | 7.8 | 11.7 | 35 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| L14best | Careful player | 200/200 | 0 | 0 | 7 | 10.2 | 32 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 60%, Spindrift 40% |
| L14best | Random tapper | 114/200 | 0 | 86 | 6.6 | 9.3 | 28 | 17% | 18% | 0% | 0.9 | 0.7 | 0 | 16 | Blade 36%, Squall 17%, Undertow 14% |
| L14best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A13 | Card-follower | 200/200 | 0 | 0 | 11.8 | 19.6 | 57 | 50% | 50% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| A13 | Blade masher | 200/200 | 0 | 0 | 14.7 | 24.6 | 61 | 67% | 67% | 16% | 0 | 0 | 0 | 24 | Blade 100% |
| A13 | One-spell player | 200/200 | 0 | 0 | 11.8 | 19.7 | 57 | 50% | 50% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| A13 | Never heals, never guards | 200/200 | 0 | 0 | 11.7 | 19.5 | 56 | 49% | 49% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| A13 | Careful player | 200/200 | 0 | 0 | 11.7 | 18.9 | 57 | 40% | 49% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 27% |
| A13 | Random tapper | 47/200 | 4 | 149 | 10.7 | 16.1 | 51 | 52% | 59% | 5% | 1.6 | 1.5 | 0 | 24 | Undertow 27%, Blade 23%, Jest Sparks 21% |
| A13 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L14 | Card-follower | 200/200 | 0 | 0 | 11.7 | 19.5 | 56 | 47% | 47% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| L14 | Blade masher | 200/200 | 0 | 0 | 7.6 | 12.6 | 30 | 28% | 28% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L14 | One-spell player | 200/200 | 0 | 0 | 11.8 | 19.6 | 56 | 47% | 47% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 79%, Starbolt 21% |
| L14 | Never heals, never guards | 200/200 | 0 | 0 | 11.8 | 19.7 | 57 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| L14 | Careful player | 200/200 | 0 | 0 | 10.8 | 17.6 | 52 | 38% | 43% | 0% | 0.7 | 0 | 0 | 24 | Jest Sparks 63%, Spindrift 37% |
| L14 | Random tapper | 64/200 | 0 | 136 | 10.1 | 15.6 | 48 | 49% | 53% | 5% | 1.5 | 1.1 | 0 | 24 | Blade 25%, Undertow 19%, Jest Sparks 17% |
| L14 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L14best | Card-follower | 200/200 | 0 | 0 | 11.8 | 19.6 | 57 | 44% | 44% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| L14best | Blade masher | 200/200 | 0 | 0 | 5 | 8.4 | 19 | 14% | 14% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L14best | One-spell player | 200/200 | 0 | 0 | 11.8 | 19.6 | 56 | 44% | 44% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| L14best | Never heals, never guards | 200/200 | 0 | 0 | 11.8 | 19.7 | 57 | 44% | 44% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| L14best | Careful player | 200/200 | 0 | 0 | 10.8 | 17.6 | 52 | 36% | 40% | 0% | 0.6 | 0 | 0 | 24 | Jest Sparks 62%, Spindrift 38% |
| L14best | Random tapper | 86/200 | 0 | 114 | 8.9 | 13.6 | 42 | 38% | 39% | 3% | 1.2 | 1 | 0 | 24 | Blade 36%, Squall 18%, Undertow 15% |
| L14best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 5% | 1% | 0 | 0 | 0 | - |  |

## An anchor husk

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A13 | Card-follower | 200/200 | 0 | 0 | 12.8 | 12.8 | 52 | 40% | 40% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 78%, Starbolt 23% |
| A13 | Blade masher | 0/200 | 200 | 0 | 29.1 | 29.1 | 112 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| A13 | One-spell player | 0/200 | 200 | 0 | 28.8 | 28.8 | 134 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| A13 | Never heals, never guards | 200/200 | 0 | 0 | 12.9 | 12.9 | 52 | 39% | 39% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 77%, Starbolt 23% |
| A13 | Careful player | 200/200 | 0 | 0 | 12.7 | 12.7 | 52 | 35% | 40% | 0% | 0.6 | 0 | 0 | 40 | Jest Sparks 71%, Crescent Blades 29% |
| A13 | Random tapper | 9/200 | 0 | 191 | 13.4 | 13.4 | 51 | 41% | 38% | 1% | 2.1 | 1.8 | 0 | 40 | Undertow 32%, Jest Sparks 29%, Gale Knot 20% |
| A13 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L14 | Card-follower | 200/200 | 0 | 0 | 12.9 | 12.9 | 52 | 38% | 38% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 78%, Starbolt 22% |
| L14 | Blade masher | 91/200 | 109 | 0 | 28.3 | 28.3 | 107 | 89% | 95% | 73% | 0 | 0 | 0 | 40 | Blade 100% |
| L14 | One-spell player | 0/200 | 200 | 0 | 29.1 | 29.1 | 135 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Starbolt 22% |
| L14 | Never heals, never guards | 200/200 | 0 | 0 | 12.8 | 12.8 | 52 | 38% | 38% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 77%, Starbolt 23% |
| L14 | Careful player | 200/200 | 0 | 0 | 12.7 | 12.7 | 51 | 33% | 37% | 0% | 0.6 | 0 | 0 | 40 | Jest Sparks 64%, Spindrift 36% |
| L14 | Random tapper | 10/200 | 2 | 188 | 14.3 | 14.3 | 56 | 45% | 39% | 2% | 2 | 1.8 | 0 | 40 | Undertow 23%, Squall 21%, Jest Sparks 19% |
| L14 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L14best | Card-follower | 200/200 | 0 | 0 | 12.9 | 12.9 | 52 | 35% | 35% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 77%, Starbolt 23% |
| L14best | Blade masher | 200/200 | 0 | 0 | 18.2 | 18.2 | 64 | 54% | 54% | 2% | 0 | 0 | 0 | 40 | Blade 100% |
| L14best | One-spell player | 0/200 | 200 | 0 | 31.6 | 31.6 | 147 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L14best | Never heals, never guards | 200/200 | 0 | 0 | 12.9 | 12.9 | 52 | 35% | 35% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 78%, Starbolt 23% |
| L14best | Careful player | 200/200 | 0 | 0 | 12.7 | 12.7 | 51 | 31% | 35% | 0% | 0.6 | 0 | 0 | 40 | Jest Sparks 65%, Spindrift 35% |
| L14best | Random tapper | 10/200 | 0 | 190 | 14.4 | 14.4 | 55 | 40% | 36% | 0% | 2 | 1.8 | 0 | 40 | Undertow 22%, Squall 16%, Jest Sparks 16% |
| L14best | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## The Wrecklight, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L14 | Card-follower | 200/200 | 0 | 0 | 26.9 | 26.9 | 111 | 51% | 86% | 0% | 1.8 | 2.8 | 1.4 | 120 | Blade 38%, Jest Sparks 28%, Sealed Fate 19% |
| L14 | Blade masher | 0/200 | 200 | 0 | 30.5 | 30.5 | 117 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14 | One-spell player | 0/200 | 200 | 0 | 30.6 | 30.6 | 141 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L14 | Never heals, never guards | 199/200 | 1 | 0 | 24.3 | 24.3 | 102 | 75% | 76% | 33% | 0 | 0 | 1.6 | 120 | Blade 38%, Jest Sparks 25%, Sealed Fate 14% |
| L14 | Careful player | 200/200 | 0 | 0 | 25 | 25 | 101 | 41% | 76% | 0% | 1.8 | 2.9 | 1.5 | 120 | Blade 38%, Jest Sparks 23%, Sealed Fate 17% |
| L14 | Random tapper | 198/200 | 2 | 0 | 44 | 44 | 186 | 44% | 127% | 4% | 6.4 | 5.8 | 4.3 | 120 | Sealed Fate 40%, Lunara's Answer 21%, Blade 14% |
| L14 | Runner | 0/200 | 200 | 0 | 30.7 | 30.7 | 142 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L14best | Card-follower | 200/200 | 0 | 0 | 22.8 | 22.8 | 96 | 46% | 64% | 0% | 1.2 | 2.1 | 1.6 | 120 | Blade 38%, Jest Sparks 28%, Sealed Fate 15% |
| L14best | Blade masher | 0/200 | 200 | 0 | 31.8 | 31.8 | 122 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14best | One-spell player | 0/200 | 200 | 0 | 31.7 | 31.7 | 148 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L14best | Never heals, never guards | 200/200 | 0 | 0 | 21.1 | 21.1 | 90 | 59% | 59% | 6% | 0 | 0 | 1.9 | 120 | Blade 38%, Jest Sparks 26%, Lunara's Answer 19% |
| L14best | Careful player | 200/200 | 0 | 0 | 20.2 | 20.2 | 85 | 40% | 56% | 0% | 1 | 2.2 | 1.6 | 120 | Blade 38%, Jest Sparks 22%, Sealed Fate 15% |
| L14best | Random tapper | 199/200 | 1 | 0 | 37.8 | 37.8 | 160 | 40% | 101% | 7% | 5.4 | 4.9 | 3.9 | 120 | Sealed Fate 38%, Blade 22%, Lunara's Answer 18% |
| L14best | Runner | 0/200 | 200 | 0 | 31.7 | 31.7 | 147 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |

## The Wrecklight, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L14 | Card-follower | 200/200 | 0 | 0 | 50.4 | 50.4 | 212 | 72% | 516% | 2% | 12.6 | 7.1 | 2 | 120 | Blade 37%, Jest Sparks 31%, Sealed Fate 25% |
| L14 | Blade masher | 0/200 | 200 | 0 | 13 | 13 | 53 | - | 101% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14 | One-spell player | 0/200 | 200 | 0 | 13 | 13 | 63 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L14 | Never heals, never guards | 0/200 | 200 | 0 | 12.8 | 12.8 | 54 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 92%, Jest Sparks 6%, Starbolt 2% |
| L14 | Careful player | 200/200 | 0 | 0 | 43.3 | 43.3 | 177 | 59% | 404% | 0% | 8.6 | 6.2 | 2 | 120 | Blade 37%, Jest Sparks 25%, Sealed Fate 21% |
| L14 | Random tapper | 2/200 | 198 | 0 | 23.2 | 23.2 | 108 | 88% | 194% | 99% | 3.1 | 2.8 | 2.3 | 120 | Sealed Fate 43%, Blade 22%, Lunara's Answer 14% |
| L14 | Runner | 0/200 | 200 | 0 | 13.2 | 13.2 | 63 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L14best | Card-follower | 200/200 | 0 | 0 | 37.6 | 37.6 | 162 | 67% | 354% | 0% | 8.8 | 5.1 | 2 | 120 | Blade 37%, Jest Sparks 31%, Sealed Fate 23% |
| L14best | Blade masher | 0/200 | 200 | 0 | 11.6 | 11.6 | 47 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14best | One-spell player | 0/200 | 200 | 0 | 11.7 | 11.7 | 57 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 25% |
| L14best | Never heals, never guards | 0/200 | 200 | 0 | 11.5 | 11.5 | 52 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 77%, Jest Sparks 18%, Starbolt 5% |
| L14best | Careful player | 200/200 | 0 | 0 | 33.9 | 33.9 | 142 | 57% | 286% | 0% | 5.8 | 5.2 | 1.9 | 120 | Blade 37%, Jest Sparks 23%, Sealed Fate 23% |
| L14best | Random tapper | 4/200 | 196 | 0 | 19.7 | 19.7 | 93 | 63% | 164% | 98% | 2.5 | 2.5 | 2.1 | 120 | Blade 35%, Sealed Fate 35%, Lunara's Answer 11% |
| L14best | Runner | 0/200 | 200 | 0 | 11.6 | 11.6 | 56 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

## The Wrecklight, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L14 | Card-follower | 51/200 | 149 | 0 | 29.7 | 29.7 | 129 | 74% | 337% | 79% | 6.8 | 4.3 | 0.6 | 120 | Blade 57%, Jest Sparks 25%, Sealed Fate 15% |
| L14 | Blade masher | 0/200 | 200 | 0 | 9.9 | 9.9 | 42 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14 | One-spell player | 0/200 | 200 | 0 | 10.5 | 10.5 | 52 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L14 | Never heals, never guards | 0/200 | 200 | 0 | 10.1 | 10.1 | 43 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 98%, Jest Sparks 2%, Starbolt 1% |
| L14 | Careful player | 190/200 | 10 | 0 | 45.9 | 45.9 | 193 | 62% | 481% | 6% | 11.1 | 5.8 | 2 | 120 | Blade 37%, Jest Sparks 26%, Sealed Fate 23% |
| L14 | Random tapper | 0/200 | 200 | 0 | 16.4 | 16.4 | 79 | - | 153% | 100% | 1.9 | 2.3 | 1.7 | - | Sealed Fate 46%, Blade 24%, Lunara's Answer 13% |
| L14 | Runner | 0/200 | 200 | 0 | 10.4 | 10.4 | 52 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Starbolt 22% |
| L14best | Card-follower | 163/200 | 37 | 0 | 37.7 | 37.7 | 169 | 69% | 410% | 27% | 10 | 5.5 | 1.7 | 120 | Blade 39%, Jest Sparks 31%, Sealed Fate 24% |
| L14best | Blade masher | 0/200 | 200 | 0 | 9.6 | 9.6 | 41 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14best | One-spell player | 0/200 | 200 | 0 | 10.6 | 10.6 | 53 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L14best | Never heals, never guards | 0/200 | 200 | 0 | 9.6 | 9.6 | 44 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 82%, Jest Sparks 14%, Starbolt 4% |
| L14best | Careful player | 193/200 | 7 | 0 | 36.5 | 36.5 | 158 | 56% | 361% | 7% | 9.1 | 4.5 | 1.8 | 120 | Blade 37%, Jest Sparks 25%, Sealed Fate 22% |
| L14best | Random tapper | 1/200 | 199 | 0 | 17.2 | 17.2 | 82 | 75% | 158% | 100% | 2.2 | 2.3 | 1.7 | 120 | Blade 38%, Sealed Fate 35%, Lunara's Answer 11% |
| L14best | Runner | 0/200 | 200 | 0 | 10.6 | 10.6 | 53 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

## The Wrecklight, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L14 | Card-follower | 7/200 | 193 | 0 | 24.3 | 24.3 | 116 | 82% | 401% | 98% | 7.2 | 3.5 | 0.1 | 120 | Blade 79%, Jest Sparks 13%, Sealed Fate 3% |
| L14 | Blade masher | 0/200 | 200 | 0 | 7.9 | 7.9 | 34 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14 | One-spell player | 0/200 | 200 | 0 | 7.8 | 7.8 | 40 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L14 | Never heals, never guards | 0/200 | 200 | 0 | 7.8 | 7.8 | 34 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14 | Careful player | 57/200 | 143 | 0 | 29.6 | 29.6 | 129 | 73% | 419% | 73% | 6.3 | 4.8 | 0.6 | 120 | Blade 57%, Jest Sparks 21%, Sealed Fate 13% |
| L14 | Random tapper | 0/200 | 200 | 0 | 11.1 | 11.1 | 55 | - | 140% | 100% | 1.4 | 1.3 | 1.2 | - | Sealed Fate 46%, Blade 24%, Lunara's Answer 16% |
| L14 | Runner | 0/200 | 200 | 0 | 8 | 8 | 41 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L14best | Card-follower | 15/200 | 185 | 0 | 21.8 | 21.8 | 105 | 83% | 336% | 96% | 6 | 3 | 0.2 | 120 | Blade 63%, Jest Sparks 26%, Sealed Fate 6% |
| L14best | Blade masher | 0/200 | 200 | 0 | 7.2 | 7.2 | 32 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14best | One-spell player | 0/200 | 200 | 0 | 8.1 | 8.1 | 41 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L14best | Never heals, never guards | 0/200 | 200 | 0 | 7.3 | 7.3 | 34 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 91%, Jest Sparks 7%, Starbolt 2% |
| L14best | Careful player | 86/200 | 114 | 0 | 26.2 | 26.2 | 117 | 72% | 344% | 62% | 5.4 | 4.2 | 0.8 | 120 | Blade 50%, Jest Sparks 23%, Sealed Fate 15% |
| L14best | Random tapper | 0/200 | 200 | 0 | 11.7 | 11.7 | 58 | - | 139% | 100% | 1.6 | 1.6 | 1.3 | - | Blade 40%, Sealed Fate 37%, Lunara's Answer 11% |
| L14best | Runner | 0/200 | 200 | 0 | 8 | 8 | 41 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

