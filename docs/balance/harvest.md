# Harvest Downs: the fights, as the virtual play testers found them

To make this report again (about a minute): `node tests/harvest/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/harvest/playtest.mjs --check`.

Made 2026-12-14 20:25 UTC. 140 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 48 s through the same rules file the page uses (`game/harvest/fight_core.js` with the land's table `game/harvest/harvest_fights.json`). **Targets: 136 of 136 met.**

## In plain words

- **Too easy:** 1 snarl at A11: even the Blade masher always wins and is at worst 10% down; 1 snarl at L12: even the Blade masher always wins and is at worst 5% down; 1 snarl at L12best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L12best: even the Blade masher always wins and is at worst 6% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** The Gleaner, Hard at L12: the card-follower, playing the same way every time, wins 71%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Gleaner reaps.)
- **Spells:** never cast by the card-follower or the careful player: Undertow, Gale Knot. Better than her own bolt: Io's Crescent Blades at A11 (108 to a snarl against Starbolt's 72); Io's Undertow at A11 (95 to a snarl against Starbolt's 72); Io's Crescent Blades at L12 (106 to a snarl against Starbolt's 71); Io's Undertow at L12 (96 to a snarl against Starbolt's 71); Io's Crescent Blades at L12best (106 to a snarl against Starbolt's 72); Io's Undertow at L12best (96 to a snarl against Starbolt's 72). (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Gleaner. No foe on Harvest Downs is weak or strong to an element.)
- **The Gleaner, setting by setting:** The Gleaner, Easy at L12: the careful player 200 of 200, the card-follower 200; The Gleaner, Easy at L12best: the careful player 200 of 200, the card-follower 200; The Gleaner, Medium at L12: the careful player 200 of 200, the card-follower 200; The Gleaner, Medium at L12best: the careful player 200 of 200, the card-follower 200; The Gleaner, Hard at L12: the careful player 167 of 200, the card-follower 141; The Gleaner, Hard at L12best: the careful player 200 of 200, the card-follower 192; The Gleaner, Crazy at L12: the careful player 12 of 200, the card-follower 0; The Gleaner, Crazy at L12best: the careful player 63 of 200, the card-follower 0.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The Gleaner is one fight (Harvest Downs is not a numbered gate).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A11**: arriving from Northwood (harvest_arrive.json): level 11, the altar Northwood's great altar left. Level 11, 1020 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, 11 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Harvest Moon, Lunar Mend, Moonflower Garden, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Gleaner only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6. Set on: Io nothing; Kore nothing.
- **L12**: Harvest Downs' shortest way, the moment level 12 comes: the level-11 finds (the Straw Star, the Reaper's Scythe worn), the altar set with the land's level-12 test plan (the arriving pieces and the Straw Star at camp 1). Level 12, 1210 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, A star of plaited straw, 12 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Reaper's Scythe. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Harvest Moon, Lunar Mend, Moonflower Garden, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Gleaner only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6. Set on: Io nothing; Kore nothing.
- **L12best**: every place, camp altar and find of Harvest Downs, the Rite of the Last Sheaf done, at level 12 just before the great altar, the gear worn where it serves best, the altar set for strength in a fight, Jester's Luck and Second Wind on where they fit. Level 12, 1210 XP. Altar: Stoneware crock, Flint blades, Potion bottle, Lily-pad jar, Moonstones, Briar crowns, Galaxy pot, Splintered shards, Pearls, Lilac blossom, Basket of yarn, Brass crescents, Water lilies, Heron skull, 12 candles. Worn: Io Moonpetal Staff, Leather Bracers, Moth Brooch; Kore Reaper's Scythe. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Harvest Moon, Lunar Mend, Moonflower Garden, Moonsteel, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Gleaner only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 122, Kore 162; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6. Set on: Io Second Wind; Kore Jester's Luck.

Random fights are played with all three kits; the Gleaner with L12 and L12best (it turns to them at level 12).

## The testers (tests/harvest/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against a great Gnaw in parts what the bar says its part takes (Blade for the threads, her first spell for the heart, her great ritual for the husk, and her first spell while it gathers); Blade when a scarecrow's leg of thread is frayed; Lunar Mend or Silverleaf Salve when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up (gate fights only).
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm (its sweeps, the Gleaner's reap) and the size of its blows (the numbers she has seen): heals when a witch is under 55, or when the next blow could take one to the ground (Silverleaf Salve for one low witch, Lunar Mend when both are down a lot); before a sweep Io raises Bramble Cradle if its thorns are not up, Kore Mirage if she is under 70; against a great Gnaw in parts what its part takes, her strongest spell for a heart that takes spells; Blade when a scarecrow's leg is frayed, and while her great ritual gathers at the heart she heals, guards or waits with Blade; otherwise her strongest spell at the weakest foe.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

## The foes (game/harvest/harvest_fights.json)

- **Snarl** (`snarlHarvest`): curse 520, blow 17, bar 3.6 s; Ward 2, Guard 1.
- **Scarecrow** (`scarecrow`): curse 1000 in 3 threads, blow 26, bar 3.8 s; Ward 2, Guard 2.
- **The Gleaner** (`gleaner`): threads 2100 (takes blade), heart 2000 (takes spell), husk 1600 (takes great), blow 56, sweep 40 on both every 3 turns, bar 3.6 s; Ward 3, Guard 2.

| Setting | The Gleaner |
|---|---|
| easy | hit 22, sweep 14, sweepEvery 3, gauge 4, retort false, mend 0, parts {"curse":1500} {"curse":1400} {"curse":1100} |
| medium | hit 58, sweep 42, sweepEvery 3, gauge 3.6, retort false, mend 0 |
| hard | hit 58, sweep 42, sweepEvery 3, gauge 3, retort true, mend 0 |
| crazy | hit 78, sweep 60, sweepEvery 2, gauge 2.8, retort true, mend 0 |

## The targets (proposals: docs/balance/harvest-targets.json)

- MET (4 of 4): Snarls (levels 11 and 12): the card-follower and the careful player always win; against one snarl they are at worst 2 to 20% down (Home Isle's and Mirrormere's band).
- MET (4 of 4): The same against two snarls: 10 to 35% down.
- MET (4 of 4): The same against three snarls: 20 to 50% down.
- MET (4 of 4): A scarecrow husk in a field: the card-follower (who Blades a frayed leg, as the lesson card says) and the careful player always win, at worst 8 to 40% down.
- MET (8 of 8): Every random fight with the best kit the downs give: the card-follower and the careful player always win (no band: by then they are meant to be easy).
- MET (2 of 2): Snarls: the Blade masher wins too (blades are good against snarls, as on Mirrormere).
- MET (2 of 2): A scarecrow husk: the Blade masher wins at most half the time (a Blade only glances off a leg of thread that is not frayed: the lore's 'cut the legs of thread' needs a spell first).
- MET (1 of 1): The random tapper sometimes loses to three snarls on arrival (at least 1 in 100; it mostly runs from a scarecrow husk, which is allowed).
- MET (4 of 4): No random fight is unwinnable on arrival: the careful player wins each at least half the time.
- MET (2 of 2): The Gleaner on Easy: the careful player always wins, at worst about 20 to 55% down.
- MET (2 of 2): The Gleaner on Easy: the card-follower nearly always wins, at worst about 20 to 65% down.
- MET (2 of 2): The Gleaner on Easy: the player who never heals wins most of the time.
- MET (2 of 2): The Gleaner on Medium: the careful player wins at least 19 in 20, at worst about 40 to 75% down.
- MET (2 of 2): The Gleaner on Medium: the card-follower wins most of the time (at least 7 in 10).
- MET (1 of 1): The Gleaner on Medium: the player who never heals mostly loses.
- MET (1 of 1): The Gleaner on Medium: the random tapper wins less than about 1 in 4 with the typical kit.
- MET (1 of 1): The Gleaner on Hard: the careful player wins at least about 3 in 5 with the typical kit.
- MET (1 of 1): (the same with the best kit: at least 3 in 4)
- MET (1 of 1): The Gleaner on Hard: the card-follower wins only about a fifth to three quarters of the time.
- MET (4 of 4): The Gleaner on Hard: the player who never heals and the random tapper essentially never win.
- MET (1 of 1): The Gleaner on Crazy, typical kit: the careful player wins only about 1 in 5 (5 to 30 in 100).
- MET (1 of 1): The Gleaner on Crazy, best kit: noticeably more wins than with the typical kit, at least 10 in 100 more (exploring matters).
- MET (2 of 2): The Gleaner on Crazy: the card-follower wins rarely (under about 1 in 3).
- MET (8 of 8): The Gleaner, every setting: the Blade masher never wins (its heart and husk barely feel a blade).
- MET (16 of 16): The Gleaner, every setting: the one-spell player never wins (its threads and husk barely feel her bolt).
- MET (56 of 56): The Gleaner, every setting: nobody wins it in fewer than about 14 turns (one fight, where Mirrormere's gate was three in a row).

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a scarecrow husk | To the Gleaner (before its part's share) |
|---|---|---|---|---|---|---|
| A11 | Io | Starbolt | Moon | 72 | 72 | 61 |
| A11 | Io | Crescent Blades | Moon | 108 | 105 | 96 |
| A11 | Io | Undertow | Tide | 95 | 98 | 85 |
| A11 | Io | Lunara's Answer | Moon | 943 | 942 | 927 |
| A11 | Kore | Jest Sparks | Hollow | 220 | 219 | 146 |
| A11 | Kore | Gale Knot | Gale | 149 | 144 | 123 |
| A11 | Kore | Undertow | Tide | 198 | 197 | 168 |
| A11 | Kore | Sealed Fate | Hollow | 1548 | 1543 | 1536 |
| L12 | Io | Starbolt | Moon | 71 | 74 | 60 |
| L12 | Io | Crescent Blades | Moon | 106 | 109 | 96 |
| L12 | Io | Undertow | Tide | 96 | 97 | 83 |
| L12 | Io | Lunara's Answer | Moon | 931 | 944 | 927 |
| L12 | Kore | Jest Sparks | Hollow | 220 | 221 | 148 |
| L12 | Kore | Gale Knot | Gale | 149 | 142 | 122 |
| L12 | Kore | Undertow | Tide | 195 | 195 | 169 |
| L12 | Kore | Sealed Fate | Hollow | 1524 | 1526 | 1521 |
| L12best | Io | Starbolt | Moon | 72 | 71 | 60 |
| L12best | Io | Crescent Blades | Moon | 106 | 106 | 95 |
| L12best | Io | Undertow | Tide | 96 | 96 | 84 |
| L12best | Io | Lunara's Answer | Moon | 920 | 952 | 927 |
| L12best | Kore | Jest Sparks | Hollow | 220 | 221 | 148 |
| L12best | Kore | Gale Knot | Gale | 147 | 150 | 124 |
| L12best | Kore | Undertow | Tide | 195 | 196 | 173 |
| L12best | Kore | Sealed Fate | Hollow | 1537 | 1546 | 1506 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A11 | Card-follower | 200/200 | 0 | 0 | 3.8 | 3.8 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| A11 | Blade masher | 200/200 | 0 | 0 | 4.9 | 4.9 | 18 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A11 | One-spell player | 200/200 | 0 | 0 | 3.7 | 3.7 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| A11 | Never heals, never guards | 200/200 | 0 | 0 | 3.7 | 3.7 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| A11 | Careful player | 200/200 | 0 | 0 | 3.5 | 3.5 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| A11 | Random tapper | 120/200 | 0 | 80 | 5.4 | 5.4 | 21 | 10% | 10% | 0% | 0.9 | 0.7 | 0 | 8 | Undertow 27%, Blade 24%, Jest Sparks 22% |
| A11 | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L12 | Card-follower | 200/200 | 0 | 0 | 3.7 | 3.7 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 81%, Starbolt 20% |
| L12 | Blade masher | 200/200 | 0 | 0 | 3 | 3 | 11 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L12 | One-spell player | 200/200 | 0 | 0 | 3.7 | 3.7 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| L12 | Never heals, never guards | 200/200 | 0 | 0 | 3.7 | 3.7 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 81%, Starbolt 19% |
| L12 | Careful player | 200/200 | 0 | 0 | 3.4 | 3.4 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| L12 | Random tapper | 137/200 | 0 | 63 | 4.7 | 4.7 | 19 | 8% | 8% | 0% | 0.8 | 0.5 | 0 | 8 | Blade 35%, Undertow 23%, Jest Sparks 19% |
| L12 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L12best | Card-follower | 200/200 | 0 | 0 | 3.7 | 3.7 | 16 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| L12best | Blade masher | 200/200 | 0 | 0 | 1.9 | 1.9 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L12best | One-spell player | 200/200 | 0 | 0 | 3.7 | 3.7 | 16 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| L12best | Never heals, never guards | 200/200 | 0 | 0 | 3.7 | 3.7 | 16 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 81%, Starbolt 20% |
| L12best | Careful player | 200/200 | 0 | 0 | 3.4 | 3.4 | 15 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| L12best | Random tapper | 138/200 | 0 | 62 | 4.2 | 4.2 | 16 | 6% | 6% | 0% | 0.6 | 0.5 | 0 | 8 | Blade 42%, Jest Sparks 22%, Undertow 18% |
| L12best | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A11 | Card-follower | 200/200 | 0 | 0 | 7.4 | 11.2 | 34 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| A11 | Blade masher | 200/200 | 0 | 0 | 9.7 | 14.6 | 37 | 32% | 32% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A11 | One-spell player | 200/200 | 0 | 0 | 7.5 | 11.2 | 34 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| A11 | Never heals, never guards | 200/200 | 0 | 0 | 7.5 | 11.2 | 34 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| A11 | Careful player | 200/200 | 0 | 0 | 7.1 | 10.4 | 33 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| A11 | Random tapper | 82/200 | 0 | 118 | 9.3 | 13.2 | 39 | 30% | 33% | 1% | 1.5 | 1.2 | 0 | 16 | Blade 25%, Jest Sparks 24%, Undertow 24% |
| A11 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L12 | Card-follower | 200/200 | 0 | 0 | 7.4 | 11.1 | 34 | 22% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| L12 | Blade masher | 200/200 | 0 | 0 | 6.1 | 9.1 | 23 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L12 | One-spell player | 200/200 | 0 | 0 | 7.5 | 11.2 | 34 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| L12 | Never heals, never guards | 200/200 | 0 | 0 | 7.4 | 11.1 | 34 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| L12 | Careful player | 200/200 | 0 | 0 | 7.1 | 10.4 | 33 | 21% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| L12 | Random tapper | 94/200 | 0 | 106 | 8.1 | 11.3 | 34 | 24% | 27% | 0% | 1.4 | 1.1 | 0 | 16 | Blade 35%, Undertow 22%, Jest Sparks 21% |
| L12 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L12best | Card-follower | 200/200 | 0 | 0 | 7.5 | 11.2 | 34 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| L12best | Blade masher | 200/200 | 0 | 0 | 3.7 | 5.5 | 13 | 6% | 6% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L12best | One-spell player | 200/200 | 0 | 0 | 7.5 | 11.2 | 34 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| L12best | Never heals, never guards | 200/200 | 0 | 0 | 7.5 | 11.3 | 34 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| L12best | Careful player | 200/200 | 0 | 0 | 7.1 | 10.5 | 33 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| L12best | Random tapper | 110/200 | 0 | 90 | 8 | 10.9 | 34 | 21% | 23% | 0% | 1.1 | 1 | 0 | 16 | Blade 41%, Undertow 22%, Jest Sparks 17% |
| L12best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A11 | Card-follower | 200/200 | 0 | 0 | 11.3 | 18.8 | 54 | 47% | 47% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 79%, Starbolt 21% |
| A11 | Blade masher | 200/200 | 0 | 0 | 14.6 | 24.5 | 61 | 67% | 67% | 16% | 0 | 0 | 0 | 24 | Blade 100% |
| A11 | One-spell player | 200/200 | 0 | 0 | 11.2 | 18.6 | 54 | 47% | 47% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 79%, Starbolt 21% |
| A11 | Never heals, never guards | 200/200 | 0 | 0 | 11.3 | 18.8 | 54 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 79%, Starbolt 21% |
| A11 | Careful player | 200/200 | 0 | 0 | 11.1 | 18.1 | 54 | 40% | 47% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 72%, Crescent Blades 28% |
| A11 | Random tapper | 51/200 | 5 | 144 | 11.7 | 17.3 | 56 | 53% | 64% | 7% | 1.9 | 1.5 | 0 | 24 | Undertow 26%, Jest Sparks 26%, Blade 22% |
| A11 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L12 | Card-follower | 200/200 | 0 | 0 | 11.3 | 18.7 | 54 | 47% | 47% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| L12 | Blade masher | 200/200 | 0 | 0 | 9.1 | 15.1 | 37 | 37% | 37% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L12 | One-spell player | 200/200 | 0 | 0 | 11.2 | 18.7 | 54 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 79%, Starbolt 21% |
| L12 | Never heals, never guards | 200/200 | 0 | 0 | 11.3 | 18.7 | 54 | 47% | 47% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 79%, Starbolt 21% |
| L12 | Careful player | 200/200 | 0 | 0 | 11.2 | 18.1 | 54 | 40% | 47% | 0% | 0.9 | 0 | 0 | 24 | Jest Sparks 72%, Crescent Blades 28% |
| L12 | Random tapper | 61/200 | 3 | 136 | 10.6 | 15.6 | 50 | 47% | 57% | 4% | 1.7 | 1.4 | 0 | 24 | Blade 35%, Undertow 23%, Jest Sparks 20% |
| L12 | Runner | 0/200 | 0 | 200 | 2 | 2 | 7 | - | 6% | 0% | 0 | 0 | 0 | - |  |
| L12best | Card-follower | 200/200 | 0 | 0 | 11.3 | 18.6 | 54 | 41% | 42% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 79%, Starbolt 21% |
| L12best | Blade masher | 200/200 | 0 | 0 | 5.6 | 9.3 | 22 | 17% | 17% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L12best | One-spell player | 200/200 | 0 | 0 | 11.3 | 18.7 | 54 | 42% | 42% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 79%, Starbolt 21% |
| L12best | Never heals, never guards | 200/200 | 0 | 0 | 11.3 | 18.8 | 54 | 42% | 42% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 79%, Starbolt 21% |
| L12best | Careful player | 200/200 | 0 | 0 | 11.2 | 18.2 | 54 | 35% | 41% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L12best | Random tapper | 59/200 | 0 | 141 | 9.2 | 13.2 | 42 | 41% | 41% | 1% | 1.3 | 1.2 | 0 | 24 | Blade 45%, Undertow 20%, Jest Sparks 13% |
| L12best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## A scarecrow husk

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A11 | Card-follower | 200/200 | 0 | 0 | 12.1 | 12.1 | 50 | 39% | 39% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 24% |
| A11 | Blade masher | 0/200 | 200 | 0 | 25.4 | 25.4 | 99 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| A11 | One-spell player | 0/200 | 200 | 0 | 25.4 | 25.4 | 119 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| A11 | Never heals, never guards | 200/200 | 0 | 0 | 12.2 | 12.2 | 50 | 39% | 39% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 24% |
| A11 | Careful player | 200/200 | 0 | 0 | 11.2 | 11.2 | 47 | 33% | 36% | 0% | 0.4 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| A11 | Random tapper | 17/200 | 0 | 183 | 13.6 | 13.6 | 52 | 44% | 39% | 2% | 2.3 | 1.9 | 0 | 16 | Undertow 31%, Jest Sparks 27%, Gale Knot 21% |
| A11 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L12 | Card-follower | 200/200 | 0 | 0 | 12.1 | 12.1 | 49 | 38% | 38% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| L12 | Blade masher | 94/200 | 106 | 0 | 25 | 25 | 96 | 94% | 97% | 91% | 0 | 0 | 0 | 16 | Blade 100% |
| L12 | One-spell player | 0/200 | 200 | 0 | 25.1 | 25.1 | 118 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 25% |
| L12 | Never heals, never guards | 200/200 | 0 | 0 | 12.1 | 12.1 | 49 | 38% | 38% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| L12 | Careful player | 200/200 | 0 | 0 | 11.3 | 11.3 | 47 | 33% | 37% | 0% | 0.4 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| L12 | Random tapper | 15/200 | 0 | 185 | 13.8 | 13.8 | 53 | 35% | 41% | 3% | 2.3 | 1.9 | 0 | 16 | Undertow 29%, Jest Sparks 28%, Gale Knot 21% |
| L12 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L12best | Card-follower | 200/200 | 0 | 0 | 12.1 | 12.1 | 50 | 35% | 35% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| L12best | Blade masher | 200/200 | 0 | 0 | 17.1 | 17.1 | 61 | 52% | 53% | 1% | 0 | 0 | 0 | 16 | Blade 100% |
| L12best | One-spell player | 0/200 | 200 | 0 | 34.2 | 34.2 | 158 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 25% |
| L12best | Never heals, never guards | 200/200 | 0 | 0 | 12.1 | 12.1 | 49 | 34% | 34% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| L12best | Careful player | 200/200 | 0 | 0 | 11.1 | 11.1 | 46 | 30% | 32% | 0% | 0.2 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| L12best | Random tapper | 19/200 | 0 | 181 | 13.3 | 13.3 | 51 | 36% | 35% | 0% | 2 | 1.8 | 0 | 16 | Undertow 28%, Jest Sparks 25%, Gale Knot 19% |
| L12best | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## The Gleaner, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L12 | Card-follower | 200/200 | 0 | 0 | 24.9 | 24.9 | 103 | 49% | 78% | 0% | 1.7 | 2.1 | 1.6 | 120 | Blade 38%, Jest Sparks 28%, Lunara's Answer 14% |
| L12 | Blade masher | 0/200 | 200 | 0 | 30 | 30 | 115 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12 | One-spell player | 0/200 | 200 | 0 | 30.2 | 30.2 | 139 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L12 | Never heals, never guards | 200/200 | 0 | 0 | 22.9 | 22.9 | 96 | 68% | 68% | 13% | 0 | 0 | 1.8 | 120 | Blade 38%, Jest Sparks 25%, Lunara's Answer 18% |
| L12 | Careful player | 200/200 | 0 | 0 | 23.8 | 23.8 | 98 | 40% | 70% | 0% | 1.7 | 2.8 | 1.4 | 120 | Blade 38%, Jest Sparks 24%, Sealed Fate 20% |
| L12 | Random tapper | 199/200 | 1 | 0 | 36.8 | 36.8 | 154 | 37% | 105% | 4% | 6.6 | 4.7 | 4.2 | 120 | Sealed Fate 46%, Lunara's Answer 18%, Blade 18% |
| L12 | Runner | 0/200 | 200 | 0 | 30.1 | 30.1 | 139 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L12best | Card-follower | 200/200 | 0 | 0 | 21.1 | 21.1 | 89 | 45% | 57% | 0% | 0.9 | 1.9 | 1.5 | 120 | Blade 38%, Jest Sparks 28%, Sealed Fate 16% |
| L12best | Blade masher | 0/200 | 200 | 0 | 38.8 | 38.8 | 146 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12best | One-spell player | 0/200 | 200 | 0 | 39.1 | 39.1 | 178 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L12best | Never heals, never guards | 200/200 | 0 | 0 | 19.3 | 19.3 | 82 | 53% | 53% | 0% | 0 | 0 | 1.5 | 120 | Blade 38%, Jest Sparks 26%, Sealed Fate 16% |
| L12best | Careful player | 200/200 | 0 | 0 | 20.1 | 20.1 | 84 | 42% | 52% | 0% | 0.9 | 2.4 | 1.4 | 120 | Blade 38%, Jest Sparks 24%, Sealed Fate 19% |
| L12best | Random tapper | 200/200 | 0 | 0 | 36 | 36 | 150 | 33% | 90% | 2% | 5.8 | 4.7 | 3.9 | 120 | Sealed Fate 43%, Blade 24%, Lunara's Answer 17% |
| L12best | Runner | 0/200 | 200 | 0 | 39 | 39 | 178 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

## The Gleaner, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L12 | Card-follower | 200/200 | 0 | 0 | 39.1 | 39.1 | 167 | 69% | 392% | 1% | 9.2 | 5.4 | 1.8 | 120 | Blade 37%, Jest Sparks 30%, Sealed Fate 24% |
| L12 | Blade masher | 0/200 | 200 | 0 | 12.4 | 12.4 | 50 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12 | One-spell player | 0/200 | 200 | 0 | 12.5 | 12.5 | 60 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L12 | Never heals, never guards | 0/200 | 200 | 0 | 12.3 | 12.3 | 52 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 90%, Jest Sparks 8%, Starbolt 2% |
| L12 | Careful player | 200/200 | 0 | 0 | 39.1 | 39.1 | 163 | 57% | 355% | 0% | 8.4 | 4.6 | 1.8 | 120 | Blade 37%, Jest Sparks 27%, Sealed Fate 21% |
| L12 | Random tapper | 25/200 | 175 | 0 | 27.4 | 27.4 | 125 | 80% | 225% | 92% | 4.5 | 3.9 | 3 | 120 | Sealed Fate 45%, Blade 23%, Lunara's Answer 14% |
| L12 | Runner | 0/200 | 200 | 0 | 12.5 | 12.5 | 60 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L12best | Card-follower | 200/200 | 0 | 0 | 34.1 | 34.1 | 147 | 62% | 295% | 2% | 7.6 | 4.6 | 1.8 | 120 | Blade 37%, Jest Sparks 30%, Sealed Fate 23% |
| L12best | Blade masher | 0/200 | 200 | 0 | 14 | 14 | 56 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12best | One-spell player | 0/200 | 200 | 0 | 14.1 | 14.1 | 67 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L12best | Never heals, never guards | 0/200 | 200 | 0 | 14.1 | 14.1 | 63 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 71%, Jest Sparks 24%, Starbolt 6% |
| L12best | Careful player | 200/200 | 0 | 0 | 33.2 | 33.2 | 140 | 55% | 265% | 0% | 5.5 | 5 | 1.8 | 120 | Blade 37%, Jest Sparks 25%, Sealed Fate 21% |
| L12best | Random tapper | 32/200 | 168 | 0 | 28.8 | 28.8 | 130 | 73% | 226% | 89% | 4.4 | 3.6 | 3 | 120 | Sealed Fate 39%, Blade 31%, Lunara's Answer 12% |
| L12best | Runner | 0/200 | 200 | 0 | 14.1 | 14.1 | 67 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Starbolt 23% |

## The Gleaner, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L12 | Card-follower | 141/200 | 59 | 0 | 36.3 | 36.3 | 162 | 73% | 440% | 34% | 10.2 | 5.2 | 1.3 | 120 | Blade 41%, Jest Sparks 31%, Sealed Fate 24% |
| L12 | Blade masher | 0/200 | 200 | 0 | 10.6 | 10.6 | 43 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12 | One-spell player | 0/200 | 200 | 0 | 10.9 | 10.9 | 54 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L12 | Never heals, never guards | 0/200 | 200 | 0 | 10.7 | 10.7 | 44 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 96%, Jest Sparks 4%, Starbolt 0% |
| L12 | Careful player | 167/200 | 33 | 0 | 38.4 | 38.4 | 167 | 64% | 428% | 19% | 9.9 | 4.3 | 1.5 | 120 | Blade 40%, Jest Sparks 28%, Sealed Fate 21% |
| L12 | Random tapper | 2/200 | 198 | 0 | 19.3 | 19.3 | 92 | 73% | 189% | 99% | 3 | 2.7 | 2.1 | 120 | Sealed Fate 46%, Blade 27%, Lunara's Answer 13% |
| L12 | Runner | 0/200 | 200 | 0 | 10.8 | 10.8 | 53 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L12best | Card-follower | 192/200 | 8 | 0 | 36.4 | 36.4 | 162 | 69% | 384% | 10% | 9.8 | 5 | 1.7 | 120 | Blade 37%, Jest Sparks 32%, Sealed Fate 26% |
| L12best | Blade masher | 0/200 | 200 | 0 | 11.3 | 11.3 | 47 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12best | One-spell player | 0/200 | 200 | 0 | 11.9 | 11.9 | 58 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L12best | Never heals, never guards | 0/200 | 200 | 0 | 11.2 | 11.2 | 51 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 79%, Jest Sparks 18%, Starbolt 4% |
| L12best | Careful player | 200/200 | 0 | 0 | 34.9 | 34.9 | 151 | 62% | 342% | 4% | 7 | 5.7 | 1.7 | 120 | Blade 37%, Jest Sparks 27%, Sealed Fate 23% |
| L12best | Random tapper | 6/200 | 194 | 0 | 20.5 | 20.5 | 97 | 68% | 196% | 98% | 3 | 2.7 | 2.2 | 120 | Sealed Fate 39%, Blade 34%, Lunara's Answer 12% |
| L12best | Runner | 0/200 | 200 | 0 | 12.1 | 12.1 | 59 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |

## The Gleaner, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L12 | Card-follower | 0/200 | 200 | 0 | 8 | 8 | 35 | - | 139% | 100% | 1 | 1 | 0 | - | Blade 99%, Bramble Cradle thorns 1% |
| L12 | Blade masher | 0/200 | 200 | 0 | 6.2 | 6.2 | 27 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12 | One-spell player | 0/200 | 200 | 0 | 6.2 | 6.2 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 80%, Starbolt 20% |
| L12 | Never heals, never guards | 0/200 | 200 | 0 | 6.2 | 6.2 | 27 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12 | Careful player | 12/200 | 188 | 0 | 19.6 | 19.6 | 90 | 82% | 344% | 98% | 7 | 2.5 | 0.1 | 120 | Blade 76%, Jest Sparks 18%, Sealed Fate 7% |
| L12 | Random tapper | 0/200 | 200 | 0 | 8.3 | 8.3 | 41 | - | 129% | 100% | 1.3 | 1.1 | 0.9 | - | Sealed Fate 48%, Blade 35%, Lunara's Answer 10% |
| L12 | Runner | 0/200 | 200 | 0 | 6.2 | 6.2 | 32 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Starbolt 22% |
| L12best | Card-follower | 0/200 | 200 | 0 | 12.2 | 12.2 | 59 | - | 224% | 100% | 3 | 1.5 | 0 | - | Blade 83%, Jest Sparks 13%, Bramble Cradle thorns 3% |
| L12best | Blade masher | 0/200 | 200 | 0 | 7 | 7 | 31 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12best | One-spell player | 0/200 | 200 | 0 | 8 | 8 | 40 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L12best | Never heals, never guards | 0/200 | 200 | 0 | 7 | 7 | 33 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 96%, Jest Sparks 3%, Starbolt 1% |
| L12best | Careful player | 63/200 | 137 | 0 | 35.5 | 35.5 | 158 | 69% | 567% | 76% | 11.7 | 7.1 | 0.7 | 120 | Blade 47%, Jest Sparks 32%, Sealed Fate 17% |
| L12best | Random tapper | 0/200 | 200 | 0 | 10.9 | 10.9 | 53 | - | 157% | 100% | 1.6 | 1.4 | 1.2 | - | Blade 43%, Sealed Fate 39%, Lunara's Answer 10% |
| L12best | Runner | 0/200 | 200 | 0 | 7.9 | 7.9 | 40 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Starbolt 22% |

