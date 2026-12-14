# The Red Mesas: the fights, as the virtual play testers found them

To make this report again (about 20 seconds): `node tests/mesas/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/mesas/playtest.mjs --check`.

Made 2026-12-14 20:22 UTC. 161 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 49 s through the same rules file the page uses (`game/mesas/fight_core.js` with the land's table `game/mesas/mesas_fights.json`). **Targets: 148 of 148 met.**

## In plain words

- **Too easy:** 1 snarl at A16: even the Blade masher always wins and is at worst 5% down; 1 snarl at L17: even the Blade masher always wins and is at worst 0% down; 1 snarl at L17best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L17: even the Blade masher always wins and is at worst 7% down; 2 snarls at L17best: even the Blade masher always wins and is at worst 8% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** The Third Sun, Hard at L17: the card-follower, playing the same way every time, wins 47%: luck decides; The Third Sun, Hard at L17best: the card-follower, playing the same way every time, wins 53%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Third Sun flares.)
- **Spells:** never cast by the card-follower or the careful player: Undertow, Gale Knot, Hollowmark. Better than her own bolt: Io's Crescent Blades at A16 (109 to a snarl against Starbolt's 72); Io's Undertow at A16 (95 to a snarl against Starbolt's 72); Io's Brass Flare at L17 (199 to a snarl against Starbolt's 87); Io's Crescent Blades at L17 (127 to a snarl against Starbolt's 87); Io's Undertow at L17 (114 to a snarl against Starbolt's 87); Io's Brass Flare at L17best (203 to a snarl against Starbolt's 87); Io's Crescent Blades at L17best (126 to a snarl against Starbolt's 87); Io's Undertow at L17best (113 to a snarl against Starbolt's 87). (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Third Sun. No foe on the Red Mesas is weak or strong to an element. Brass Flare lands its whole hit on every foe standing.)
- **The Third Sun, won:** The Third Sun, Easy at L17: the careful player 200, the card-follower 200 of 200; The Third Sun, Easy at L17best: the careful player 200, the card-follower 200 of 200; The Third Sun, Medium at L17: the careful player 200, the card-follower 200 of 200; The Third Sun, Medium at L17best: the careful player 200, the card-follower 200 of 200; The Third Sun, Hard at L17: the careful player 200, the card-follower 94 of 200; The Third Sun, Hard at L17best: the careful player 200, the card-follower 106 of 200; The Third Sun, Crazy at L17: the careful player 4, the card-follower 0 of 200; The Third Sun, Crazy at L17best: the careful player 4, the card-follower 0 of 200.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The gate is the Third Sun alone (the level plan gives the Red Mesas no sub-bosses).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A16**: arriving from Mirrormere and the lands between: level 16, the altar the arrival left. Level 16, 1420 XP. Altar: Heron skull, Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, 16 candles. Worn: Io Tide Crescent, Leather Bracers, Silver Thimble, Reed Necklace; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Crescent Cut, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Third Sun only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **L17**: the moment level 17 comes on a short way: the Sun-Bronze Knife worn, the Turquoise and the Cattle skull carried, the altar set with the land's level-17 plan, the Rite of Echoes not done. Level 17, 1655 XP. Altar: Heron skull, Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Turquoise, Cattle skull, 17 candles. Worn: Io Tide Crescent, Leather Bracers, Silver Thimble, Reed Necklace; Kore Sun-Bronze Knife. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Brass Flare, Crescent Blades, Crescent Cut, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Hollowmark, Undertow; great rituals (the Third Sun only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 8, Kore 7.
- **L17best**: every place, camp altar and find of the Red Mesas, the Rite of Echoes done, at level 17 just before the great altar, the gear worn where it serves best and the altar set for strength in a fight. Level 17, 1655 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Turquoise, Cattle skull, 17 candles. Worn: Io Tide Crescent, Leather Bracers, Silver Thimble, Reed Necklace; Kore Sun-Bronze Knife. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Brass Flare, Crescent Blades, Crescent Cut, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Hollowmark, Undertow; great rituals (the Third Sun only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 8, Kore 7.

Random fights are played with all three kits; the Third Sun with L17 and L17best (it rises at level 17).

## The testers (tests/mesas/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; Blade on a mirror husk's frayed leg ("frayed" on its bar); against the Third Sun what the bar says its part takes (Blade for the threads, her first spell for the wrap, her great ritual for the bronze disc, and her first spell while it gathers); Lunar Mend or Silverleaf Salve when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up (gate fights only).
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, Blade on a frayed leg, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm (its sweeps, the Third Sun's Gnaw the light) and the size of its blows (the numbers she has seen): heals when a witch is under 55, or when the next blow could take one to the ground (Silverleaf Salve for one low witch, Lunar Mend when both are down a lot); before a sweep Io raises Bramble Cradle if its thorns are not up, Kore Mirage if she is under 70; Blade on a mirror husk's frayed leg; against the Third Sun what its part takes, her strongest spell for the wrap, and while her great ritual gathers at the disc she heals, guards or waits with Blade; otherwise her strongest spell at the weakest foe.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

## The foes (game/mesas/mesas_fights.json)

- **Snarl** (`snarlMesa`): curse 450, blow 19, bar 3.6 s; Ward 2, Guard 1.
- **Mirror husk** (`mirrorHusk`): curse 480, blow 24, sweep 14 on both every 3 turns, bar 4 s; Ward 3, Guard 2.
- **The Third Sun** (`thirdSun`): threads it hangs by 1700 (takes blade), wrap round its rim 1600 (takes spell), bronze disc 1350 (takes great), blow 36, sweep 26 on both every 3 turns, Gnaw the light (both bars emptied) every 5 turns, bar 3.6 s; Ward 3, Guard 2.

| Setting | The Third Sun |
|---|---|
| easy | hit 20, sweep 12, sweepEvery 3, gauge 3.8, retort false, mend 0 |
| medium | hit 52, sweep 34, sweepEvery 3, gauge 3.6, retort false, mend 0 |
| hard | hit 64, sweep 52, sweepEvery 2, gauge 3.2, retort true, mend 0 |
| crazy | hit 96, sweep 80, sweepEvery 2, gauge 2.6, retort true, mend 0 |

## The targets (proposals: docs/balance/mesas-targets.json)

- MET (4 of 4): Snarls (levels 16 and 17): the card-follower and the careful player always win; against one snarl they are at worst 1 to 20% down (Home Isle's band, 2 to 20, opened at the bottom: with the Sun-Bronze Knife Kore's Blade cuts a snarl in about two blows).
- MET (4 of 4): The same against two snarls: 8 to 35% down.
- MET (4 of 4): The same against three snarls: 18 to 55% down (the card-follower on arriving, before the knife and Brass Flare, pays the most).
- MET (4 of 4): A mirror husk at a cliff: the card-follower and the careful player always win, at worst 5 to 30% down.
- MET (4 of 4): A mirror husk with a snarl (the hardest random fight): always won, at worst 15 to 65% down (the card-follower on arriving pays the most: she never heals outside a gate fight).
- MET (10 of 10): Every random fight with the best kit the mesas give: the card-follower and the careful player always win.
- MET (2 of 2): Snarls: the Blade masher wins too (Mirrormere's target: a blade is a fair answer to a snarl).
- MET (1 of 1): The random tapper sometimes loses to a mirror husk with a snarl (about 1 in 100 or more: it runs away more often than it loses, as Run is one of its buttons).
- MET (5 of 5): No random fight is unwinnable on arrival: the careful player wins each at least half the time.
- MET (2 of 2): The Third Sun on Easy: the careful player always wins, at worst about 20 to 50% down (one fight, not Mirrormere's three in a row: Home Isle's band for its one boss, 25 to 45, widened a little).
- MET (2 of 2): The Third Sun on Easy: the card-follower always wins, at worst about 20 to 60% down.
- MET (2 of 2): The Third Sun on Easy: the player who never heals wins most of the time.
- MET (4 of 4): The Third Sun on Medium: the card-follower and the careful player win at least 19 in 20, at worst about 40 to 70% down.
- MET (1 of 1): The Third Sun on Medium: the player who never heals mostly loses.
- MET (2 of 2): The Third Sun on Medium: the random tapper wins under about 1 in 2 (Io's menu is mostly heals, so a random tap heals often; Mirrormere's line for its best kit).
- MET (1 of 1): The Third Sun on Hard: the careful player wins at least about 2 in 3 with the typical kit.
- MET (1 of 1): (the same with the best kit: at least about 2 in 3 too; at level 17 the best kit adds little to the typical one: the rite's Stonesong is a travel spell)
- MET (1 of 1): The Third Sun on Hard: the card-follower wins only about a third to three quarters of the time.
- MET (4 of 4): The Third Sun on Hard: the player who never heals and the random tapper essentially never win.
- MET (2 of 2): The Third Sun on Crazy: the careful player wins rarely, about 1 to 6 in 100 (bosses.json crazyGrowth's line for land 9 is about 2 in 100 with the best kit).
- MET (8 of 8): The Third Sun on Crazy: the card-follower and the others essentially never win.
- MET (8 of 8): The Third Sun, every setting: the Blade masher never wins (its wrap and its bronze disc barely feel a blade).
- MET (16 of 16): The Third Sun, every setting: the one-spell player never wins (the threads and the disc barely feel her bolt).
- MET (56 of 56): The Third Sun, every setting: nobody wins it in fewer than about 14 turns (a great Gnaw in three parts; Home Isle's one boss asks 8, Mirrormere's three in a row 24).

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a mirror husk | To the Third Sun (before its part's share) |
|---|---|---|---|---|---|---|
| A16 | Io | Starbolt | Moon | 72 | 60 | 59 |
| A16 | Io | Crescent Blades | Moon | 109 | 95 | 97 |
| A16 | Io | Undertow | Tide | 95 | 84 | 83 |
| A16 | Io | Lunara's Answer | Moon | 942 | 909 | 918 |
| A16 | Kore | Jest Sparks | Hollow | 221 | 146 | 148 |
| A16 | Kore | Gale Knot | Gale | 148 | 125 | 122 |
| A16 | Kore | Undertow | Tide | 199 | 170 | 166 |
| A16 | Kore | Sealed Fate | Hollow | 1532 | 1543 | 1526 |
| L17 | Io | Starbolt | Moon | 87 | 71 | 72 |
| L17 | Io | Brass Flare | Ember | 199 | 187 | 186 |
| L17 | Io | Crescent Blades | Moon | 127 | 117 | 114 |
| L17 | Io | Undertow | Tide | 114 | 98 | 100 |
| L17 | Io | Lunara's Answer | Moon | 1133 | 1102 | 1089 |
| L17 | Kore | Jest Sparks | Hollow | 267 | 177 | 178 |
| L17 | Kore | Gale Knot | Gale | 179 | 146 | 148 |
| L17 | Kore | Hollowmark | Hollow | 180 | 146 | 147 |
| L17 | Kore | Undertow | Tide | 232 | 211 | 209 |
| L17 | Kore | Sealed Fate | Hollow | 1848 | 1851 | 1823 |
| L17best | Io | Starbolt | Moon | 87 | 71 | 70 |
| L17best | Io | Brass Flare | Ember | 203 | 188 | 184 |
| L17best | Io | Crescent Blades | Moon | 126 | 116 | 114 |
| L17best | Io | Undertow | Tide | 113 | 98 | 100 |
| L17best | Io | Lunara's Answer | Moon | 1121 | 1114 | 1117 |
| L17best | Kore | Jest Sparks | Hollow | 265 | 178 | 179 |
| L17best | Kore | Gale Knot | Gale | 176 | 147 | 151 |
| L17best | Kore | Hollowmark | Hollow | 179 | 148 | 146 |
| L17best | Kore | Undertow | Tide | 240 | 204 | 207 |
| L17best | Kore | Sealed Fate | Hollow | 1867 | 1903 | 1851 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A16 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| A16 | Blade masher | 200/200 | 0 | 0 | 2.8 | 2.8 | 10 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A16 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| A16 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 21% |
| A16 | Careful player | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| A16 | Random tapper | 140/200 | 0 | 60 | 4.2 | 4.2 | 16 | 8% | 8% | 0% | 0.6 | 0.6 | 0 | 8 | Undertow 24%, Blade 24%, Jest Sparks 21% |
| A16 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L17 | Card-follower | 200/200 | 0 | 0 | 3.2 | 3.2 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Starbolt 23% |
| L17 | Blade masher | 200/200 | 0 | 0 | 1.9 | 1.9 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L17 | One-spell player | 200/200 | 0 | 0 | 3.2 | 3.2 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L17 | Never heals, never guards | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L17 | Careful player | 200/200 | 0 | 0 | 2.3 | 2.3 | 10 | 2% | 2% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 58%, Brass Flare 42% |
| L17 | Random tapper | 155/200 | 0 | 45 | 3.4 | 3.4 | 13 | 6% | 6% | 0% | 0.4 | 0.4 | 0 | 8 | Blade 26%, Undertow 15%, Jest Sparks 13% |
| L17 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L17best | Card-follower | 200/200 | 0 | 0 | 3.2 | 3.2 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L17best | Blade masher | 200/200 | 0 | 0 | 1.8 | 1.8 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L17best | One-spell player | 200/200 | 0 | 0 | 3.2 | 3.2 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L17best | Never heals, never guards | 200/200 | 0 | 0 | 3.2 | 3.2 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L17best | Careful player | 200/200 | 0 | 0 | 2.3 | 2.3 | 10 | 2% | 2% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 58%, Brass Flare 42% |
| L17best | Random tapper | 158/200 | 0 | 42 | 3.2 | 3.2 | 12 | 5% | 5% | 0% | 0.4 | 0.3 | 0 | 8 | Blade 24%, Undertow 20%, Jest Sparks 15% |
| L17best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A16 | Card-follower | 200/200 | 0 | 0 | 7 | 10.4 | 33 | 24% | 24% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 24% |
| A16 | Blade masher | 200/200 | 0 | 0 | 5.7 | 8.5 | 21 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A16 | One-spell player | 200/200 | 0 | 0 | 7.1 | 10.3 | 33 | 24% | 24% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 24% |
| A16 | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.3 | 33 | 24% | 24% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 24% |
| A16 | Careful player | 200/200 | 0 | 0 | 6.9 | 10.1 | 32 | 23% | 24% | 0% | 0.1 | 0 | 0 | 16 | Jest Sparks 66%, Crescent Blades 34% |
| A16 | Random tapper | 94/200 | 0 | 106 | 7.1 | 10.2 | 30 | 26% | 27% | 1% | 0.9 | 0.9 | 0 | 16 | Blade 25%, Undertow 21%, Jest Sparks 20% |
| A16 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L17 | Card-follower | 200/200 | 0 | 0 | 6.6 | 9.8 | 31 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Starbolt 28% |
| L17 | Blade masher | 200/200 | 0 | 0 | 3.8 | 5.6 | 13 | 7% | 7% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L17 | One-spell player | 200/200 | 0 | 0 | 6.6 | 9.8 | 31 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Starbolt 28% |
| L17 | Never heals, never guards | 200/200 | 0 | 0 | 6.6 | 9.7 | 30 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Starbolt 28% |
| L17 | Careful player | 200/200 | 0 | 0 | 3.7 | 5.9 | 17 | 9% | 10% | 0% | 0 | 0 | 0 | 16 | Brass Flare 54%, Jest Sparks 46% |
| L17 | Random tapper | 124/200 | 0 | 76 | 5.9 | 8.4 | 25 | 20% | 20% | 0% | 0.8 | 0.6 | 0 | 16 | Blade 23%, Undertow 16%, Jest Sparks 15% |
| L17 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L17best | Card-follower | 200/200 | 0 | 0 | 6.7 | 9.8 | 31 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Starbolt 28% |
| L17best | Blade masher | 200/200 | 0 | 0 | 3.7 | 5.5 | 13 | 8% | 8% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L17best | One-spell player | 200/200 | 0 | 0 | 6.6 | 9.7 | 30 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Starbolt 27% |
| L17best | Never heals, never guards | 200/200 | 0 | 0 | 6.7 | 9.8 | 31 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Starbolt 28% |
| L17best | Careful player | 200/200 | 0 | 0 | 3.7 | 6 | 17 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Brass Flare 53%, Jest Sparks 48% |
| L17best | Random tapper | 129/200 | 0 | 71 | 6 | 8.7 | 25 | 21% | 21% | 0% | 0.7 | 0.6 | 0 | 16 | Blade 25%, Undertow 16%, Jest Sparks 15% |
| L17best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A16 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 53 | 51% | 51% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 27% |
| A16 | Blade masher | 200/200 | 0 | 0 | 8.6 | 14.3 | 34 | 40% | 40% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| A16 | One-spell player | 200/200 | 0 | 0 | 11 | 18.1 | 53 | 51% | 52% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| A16 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 53 | 51% | 51% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| A16 | Careful player | 200/200 | 0 | 0 | 10.7 | 17.1 | 52 | 38% | 50% | 0% | 1 | 0 | 0 | 24 | Jest Sparks 70%, Crescent Blades 31% |
| A16 | Random tapper | 65/200 | 2 | 133 | 9.7 | 14.7 | 45 | 53% | 57% | 6% | 1.4 | 1.2 | 0 | 24 | Blade 27%, Undertow 20%, Jest Sparks 18% |
| A16 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 7% | 0% | 0 | 0 | 0 | - |  |
| L17 | Card-follower | 200/200 | 0 | 0 | 10 | 16.7 | 49 | 47% | 47% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 72%, Starbolt 28% |
| L17 | Blade masher | 200/200 | 0 | 0 | 5.6 | 9.4 | 22 | 21% | 21% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L17 | One-spell player | 200/200 | 0 | 0 | 10.2 | 16.8 | 49 | 47% | 47% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Starbolt 29% |
| L17 | Never heals, never guards | 200/200 | 0 | 0 | 10 | 16.6 | 48 | 47% | 47% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 72%, Starbolt 28% |
| L17 | Careful player | 200/200 | 0 | 0 | 5.1 | 8.8 | 25 | 22% | 22% | 0% | 0.1 | 0 | 0 | 24 | Brass Flare 66%, Jest Sparks 34% |
| L17 | Random tapper | 97/200 | 2 | 101 | 7.4 | 11.3 | 34 | 40% | 40% | 2% | 1 | 0.9 | 0 | 24 | Blade 24%, Brass Flare 17%, Undertow 17% |
| L17 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 7 | - | 8% | 1% | 0 | 0 | 0 | - |  |
| L17best | Card-follower | 200/200 | 0 | 0 | 10 | 16.5 | 48 | 47% | 47% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 72%, Starbolt 28% |
| L17best | Blade masher | 200/200 | 0 | 0 | 5.6 | 9.4 | 22 | 21% | 21% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L17best | One-spell player | 200/200 | 0 | 0 | 10.1 | 16.8 | 49 | 48% | 48% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Starbolt 29% |
| L17best | Never heals, never guards | 200/200 | 0 | 0 | 10.1 | 16.7 | 49 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Starbolt 29% |
| L17best | Careful player | 200/200 | 0 | 0 | 5.2 | 8.9 | 25 | 22% | 22% | 0% | 0.1 | 0 | 0 | 24 | Brass Flare 65%, Jest Sparks 35% |
| L17best | Random tapper | 115/200 | 0 | 85 | 8.3 | 12.6 | 38 | 40% | 44% | 2% | 1.2 | 1 | 0 | 24 | Blade 24%, Undertow 15%, Jest Sparks 13% |
| L17best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 6% | 0% | 0 | 0 | 0 | - |  |

## A mirror husk

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A16 | Card-follower | 200/200 | 0 | 0 | 8.8 | 8.8 | 36 | 26% | 26% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| A16 | Blade masher | 200/200 | 0 | 0 | 17.6 | 17.6 | 62 | 57% | 57% | 8% | 0 | 0 | 0 | 16 | Blade 100% |
| A16 | One-spell player | 0/200 | 200 | 0 | 30 | 30 | 140 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 81%, Starbolt 20% |
| A16 | Never heals, never guards | 200/200 | 0 | 0 | 8.9 | 8.9 | 36 | 26% | 26% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| A16 | Careful player | 200/200 | 0 | 0 | 8.9 | 8.9 | 36 | 26% | 26% | 0% | 0.1 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| A16 | Random tapper | 31/200 | 0 | 169 | 11.1 | 11.1 | 42 | 35% | 30% | 0% | 1.5 | 1.4 | 0 | 16 | Undertow 27%, Gale Knot 23%, Jest Sparks 20% |
| A16 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L17 | Card-follower | 200/200 | 0 | 0 | 7.3 | 7.3 | 28 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 86%, Starbolt 14% |
| L17 | Blade masher | 200/200 | 0 | 0 | 12.4 | 12.4 | 43 | 38% | 38% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L17 | One-spell player | 0/200 | 200 | 0 | 29.8 | 29.8 | 140 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 82%, Starbolt 18% |
| L17 | Never heals, never guards | 200/200 | 0 | 0 | 7.2 | 7.2 | 28 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 86%, Starbolt 14% |
| L17 | Careful player | 200/200 | 0 | 0 | 6.5 | 6.5 | 25 | 16% | 16% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 65%, Brass Flare 35% |
| L17 | Random tapper | 51/200 | 0 | 149 | 12.7 | 12.7 | 49 | 36% | 36% | 1% | 1.6 | 1.5 | 0 | 16 | Undertow 21%, Jest Sparks 17%, Hollowmark 15% |
| L17 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L17best | Card-follower | 200/200 | 0 | 0 | 7.1 | 7.1 | 28 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 87%, Starbolt 13% |
| L17best | Blade masher | 200/200 | 0 | 0 | 12.4 | 12.4 | 43 | 39% | 39% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L17best | One-spell player | 0/200 | 200 | 0 | 29.9 | 29.9 | 139 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 82%, Starbolt 18% |
| L17best | Never heals, never guards | 200/200 | 0 | 0 | 7.2 | 7.2 | 28 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 85%, Starbolt 15% |
| L17best | Careful player | 200/200 | 0 | 0 | 6.5 | 6.5 | 25 | 17% | 17% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 66%, Brass Flare 34% |
| L17best | Random tapper | 49/200 | 0 | 151 | 13.6 | 13.6 | 53 | 35% | 39% | 1% | 1.9 | 1.6 | 0 | 16 | Undertow 20%, Hollowmark 17%, Jest Sparks 16% |
| L17best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## A mirror husk and a snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A16 | Card-follower | 200/200 | 0 | 0 | 12.5 | 21.4 | 57 | 59% | 59% | 11% | 0 | 0 | 0 | 24 | Jest Sparks 77%, Starbolt 23% |
| A16 | Blade masher | 8/200 | 192 | 0 | 15.9 | 31.5 | 72 | 93% | 100% | 99% | 0 | 0 | 0 | 24 | Blade 100% |
| A16 | One-spell player | 0/200 | 200 | 0 | 15.6 | 31.2 | 83 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 80%, Starbolt 20% |
| A16 | Never heals, never guards | 200/200 | 0 | 0 | 12.4 | 21.2 | 56 | 58% | 58% | 11% | 0 | 0 | 0 | 24 | Jest Sparks 77%, Starbolt 23% |
| A16 | Careful player | 200/200 | 0 | 0 | 13 | 21.8 | 59 | 41% | 62% | 0% | 1.1 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| A16 | Random tapper | 28/200 | 0 | 172 | 12.5 | 16.5 | 51 | 47% | 50% | 2% | 1.9 | 1.5 | 0 | 24 | Undertow 24%, Blade 22%, Jest Sparks 21% |
| A16 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L17 | Card-follower | 200/200 | 0 | 0 | 10.1 | 17.2 | 45 | 43% | 43% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 83%, Starbolt 17% |
| L17 | Blade masher | 197/200 | 3 | 0 | 14 | 26.4 | 58 | 76% | 77% | 35% | 0 | 0 | 0 | 24 | Blade 100% |
| L17 | One-spell player | 0/200 | 200 | 0 | 15.7 | 31.3 | 84 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 82%, Starbolt 18% |
| L17 | Never heals, never guards | 200/200 | 0 | 0 | 10.2 | 17.4 | 45 | 43% | 43% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 83%, Starbolt 17% |
| L17 | Careful player | 200/200 | 0 | 0 | 8.2 | 13.4 | 35 | 32% | 34% | 0% | 0.4 | 0 | 0 | 24 | Jest Sparks 51%, Brass Flare 49% |
| L17 | Random tapper | 50/200 | 3 | 147 | 14.3 | 18.4 | 59 | 48% | 54% | 6% | 1.8 | 1.8 | 0 | 24 | Undertow 19%, Blade 18%, Jest Sparks 14% |
| L17 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 7 | - | 6% | 1% | 0 | 0 | 0 | - |  |
| L17best | Card-follower | 200/200 | 0 | 0 | 10.3 | 17.4 | 45 | 44% | 44% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 83%, Starbolt 18% |
| L17best | Blade masher | 193/200 | 7 | 0 | 14.2 | 26.7 | 59 | 77% | 78% | 36% | 0 | 0 | 0 | 24 | Blade 100% |
| L17best | One-spell player | 0/200 | 200 | 0 | 15.7 | 31.5 | 84 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 81%, Starbolt 19% |
| L17best | Never heals, never guards | 200/200 | 0 | 0 | 10.4 | 17.6 | 46 | 44% | 44% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 82%, Starbolt 18% |
| L17best | Careful player | 200/200 | 0 | 0 | 8.3 | 13.4 | 36 | 31% | 34% | 0% | 0.4 | 0 | 0 | 24 | Brass Flare 51%, Jest Sparks 50% |
| L17best | Random tapper | 31/200 | 6 | 163 | 14.1 | 17.7 | 58 | 46% | 52% | 6% | 1.8 | 1.7 | 0 | 24 | Blade 19%, Undertow 19%, Jest Sparks 14% |
| L17best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## The Third Sun, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L17 | Card-follower | 200/200 | 0 | 0 | 22.5 | 22.5 | 97 | 50% | 58% | 0% | 0.8 | 2.3 | 1.2 | 120 | Blade 37%, Jest Sparks 27%, Sealed Fate 24% |
| L17 | Blade masher | 0/200 | 200 | 0 | 35.6 | 35.6 | 147 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17 | One-spell player | 0/200 | 200 | 0 | 35.6 | 35.6 | 175 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Starbolt 22% |
| L17 | Never heals, never guards | 200/200 | 0 | 0 | 21.3 | 21.3 | 93 | 55% | 55% | 1% | 0 | 0 | 1.9 | 120 | Blade 37%, Jest Sparks 25%, Lunara's Answer 22% |
| L17 | Careful player | 200/200 | 0 | 0 | 20.3 | 20.3 | 86 | 41% | 51% | 0% | 1 | 3.2 | 1.1 | 120 | Blade 37%, Sealed Fate 26%, Jest Sparks 19% |
| L17 | Random tapper | 199/200 | 1 | 0 | 37.3 | 37.3 | 167 | 37% | 89% | 2% | 4.7 | 4.8 | 3.6 | 120 | Sealed Fate 41%, Lunara's Answer 18%, Blade 14% |
| L17 | Runner | 0/200 | 200 | 0 | 35.7 | 35.7 | 175 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Starbolt 22% |
| L17best | Card-follower | 200/200 | 0 | 0 | 22.5 | 22.5 | 97 | 50% | 59% | 0% | 0.8 | 2.3 | 1.2 | 120 | Blade 37%, Jest Sparks 27%, Sealed Fate 24% |
| L17best | Blade masher | 0/200 | 200 | 0 | 35.9 | 35.9 | 147 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17best | One-spell player | 0/200 | 200 | 0 | 35.8 | 35.8 | 176 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L17best | Never heals, never guards | 200/200 | 0 | 0 | 21.2 | 21.2 | 93 | 55% | 54% | 4% | 0 | 0 | 1.9 | 120 | Blade 37%, Jest Sparks 25%, Lunara's Answer 20% |
| L17best | Careful player | 200/200 | 0 | 0 | 20.3 | 20.3 | 86 | 41% | 52% | 0% | 1 | 3.1 | 1.2 | 120 | Blade 37%, Sealed Fate 25%, Jest Sparks 19% |
| L17best | Random tapper | 200/200 | 0 | 0 | 37 | 37 | 166 | 38% | 88% | 3% | 4.8 | 4.5 | 3.8 | 120 | Sealed Fate 42%, Lunara's Answer 18%, Blade 14% |
| L17best | Runner | 0/200 | 200 | 0 | 35.8 | 35.8 | 176 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Starbolt 23% |

## The Third Sun, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L17 | Card-follower | 200/200 | 0 | 0 | 25.5 | 25.5 | 122 | 66% | 209% | 9% | 4.6 | 2.7 | 1.6 | 120 | Blade 36%, Jest Sparks 28%, Sealed Fate 15% |
| L17 | Blade masher | 0/200 | 200 | 0 | 12.6 | 12.6 | 53 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17 | One-spell player | 0/200 | 200 | 0 | 12.6 | 12.6 | 63 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L17 | Never heals, never guards | 0/200 | 200 | 0 | 12.7 | 12.7 | 58 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 66%, Jest Sparks 27%, Starbolt 7% |
| L17 | Careful player | 200/200 | 0 | 0 | 23.2 | 23.2 | 103 | 51% | 159% | 0% | 3.3 | 3.7 | 1.4 | 120 | Blade 37%, Jest Sparks 21%, Sealed Fate 20% |
| L17 | Random tapper | 43/200 | 157 | 0 | 21.9 | 21.9 | 108 | 69% | 160% | 85% | 2.8 | 2.6 | 2.4 | 120 | Sealed Fate 41%, Blade 17%, Lunara's Answer 15% |
| L17 | Runner | 0/200 | 200 | 0 | 12.5 | 12.5 | 63 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L17best | Card-follower | 200/200 | 0 | 0 | 26 | 26 | 125 | 66% | 216% | 11% | 4.8 | 2.8 | 1.6 | 120 | Blade 36%, Jest Sparks 28%, Lunara's Answer 15% |
| L17best | Blade masher | 0/200 | 200 | 0 | 12.6 | 12.6 | 53 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17best | One-spell player | 0/200 | 200 | 0 | 12.6 | 12.6 | 63 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L17best | Never heals, never guards | 0/200 | 200 | 0 | 12.6 | 12.6 | 59 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 66%, Jest Sparks 28%, Starbolt 7% |
| L17best | Careful player | 200/200 | 0 | 0 | 23.1 | 23.1 | 103 | 51% | 159% | 0% | 3.3 | 3.5 | 1.4 | 120 | Blade 37%, Jest Sparks 22%, Sealed Fate 19% |
| L17best | Random tapper | 38/200 | 162 | 0 | 21.6 | 21.6 | 107 | 76% | 157% | 90% | 2.5 | 2.7 | 2.2 | 120 | Sealed Fate 39%, Blade 20%, Lunara's Answer 13% |
| L17best | Runner | 0/200 | 200 | 0 | 12.6 | 12.6 | 63 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Starbolt 23% |

## The Third Sun, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L17 | Card-follower | 94/200 | 106 | 0 | 23.2 | 23.2 | 122 | 89% | 345% | 85% | 6.1 | 3.7 | 0.7 | 120 | Blade 49%, Jest Sparks 23%, Sealed Fate 10% |
| L17 | Blade masher | 0/200 | 200 | 0 | 8.5 | 8.5 | 36 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17 | One-spell player | 0/200 | 200 | 0 | 8.7 | 8.7 | 44 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Starbolt 28% |
| L17 | Never heals, never guards | 0/200 | 200 | 0 | 8.4 | 8.4 | 38 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 85%, Jest Sparks 11%, Starbolt 4% |
| L17 | Careful player | 200/200 | 0 | 0 | 29.1 | 29.1 | 128 | 65% | 312% | 1% | 7 | 6.4 | 1.2 | 120 | Blade 36%, Jest Sparks 25%, Sealed Fate 25% |
| L17 | Random tapper | 1/200 | 199 | 0 | 13 | 13 | 66 | 83% | 147% | 100% | 1.6 | 1.4 | 1.3 | 120 | Sealed Fate 36%, Blade 25%, Lunara's Answer 13% |
| L17 | Runner | 0/200 | 200 | 0 | 8.9 | 8.9 | 46 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Starbolt 28% |
| L17best | Card-follower | 106/200 | 94 | 0 | 24.2 | 24.2 | 129 | 89% | 361% | 83% | 6.4 | 3.8 | 0.8 | 120 | Blade 48%, Jest Sparks 23%, Sealed Fate 11% |
| L17best | Blade masher | 0/200 | 200 | 0 | 8.6 | 8.6 | 36 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17best | One-spell player | 0/200 | 200 | 0 | 8.8 | 8.8 | 45 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |
| L17best | Never heals, never guards | 0/200 | 200 | 0 | 8.5 | 8.5 | 38 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 85%, Jest Sparks 11%, Starbolt 4% |
| L17best | Careful player | 200/200 | 0 | 0 | 28.7 | 28.7 | 126 | 64% | 306% | 0% | 6.8 | 6.3 | 1.1 | 120 | Blade 36%, Sealed Fate 26%, Jest Sparks 25% |
| L17best | Random tapper | 2/200 | 198 | 0 | 14.1 | 14.1 | 70 | 73% | 157% | 100% | 1.8 | 1.8 | 1.3 | 120 | Sealed Fate 36%, Blade 24%, Lunara's Answer 13% |
| L17best | Runner | 0/200 | 200 | 0 | 8.8 | 8.8 | 45 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Starbolt 27% |

## The Third Sun, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L17 | Card-follower | 0/200 | 102 | 0 | 61.7 | 61.7 | 457 | - | 2204% | 100% | 57.6 | 0 | 0 | - | Blade 100% |
| L17 | Blade masher | 0/200 | 200 | 0 | 4.4 | 4.4 | 19 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17 | One-spell player | 0/200 | 200 | 0 | 4.3 | 4.3 | 23 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Starbolt 26% |
| L17 | Never heals, never guards | 0/200 | 200 | 0 | 4.4 | 4.4 | 19 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17 | Careful player | 4/200 | 121 | 0 | 50.6 | 50.6 | 366 | 69% | 1757% | 99% | 44.9 | 0.7 | 0 | 120 | Blade 94%, Jest Sparks 4%, Sealed Fate 2% |
| L17 | Random tapper | 0/200 | 200 | 0 | 5.2 | 5.2 | 29 | - | 111% | 100% | 0.6 | 0.6 | 0.6 | - | Sealed Fate 43%, Blade 26%, Lunara's Answer 14% |
| L17 | Runner | 0/200 | 200 | 0 | 4.3 | 4.3 | 23 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Starbolt 26% |
| L17best | Card-follower | 0/200 | 85 | 0 | 71.5 | 71.5 | 531 | - | 2561% | 100% | 67.3 | 0 | 0 | - | Blade 100% |
| L17best | Blade masher | 0/200 | 200 | 0 | 4.4 | 4.4 | 19 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17best | One-spell player | 0/200 | 200 | 0 | 4.5 | 4.5 | 23 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Starbolt 26% |
| L17best | Never heals, never guards | 0/200 | 200 | 0 | 4.4 | 4.4 | 19 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17best | Careful player | 4/200 | 142 | 0 | 39.3 | 39.3 | 277 | 86% | 1329% | 100% | 33.1 | 0.9 | 0 | 120 | Blade 93%, Jest Sparks 6%, Sealed Fate 2% |
| L17best | Random tapper | 0/200 | 200 | 0 | 5.3 | 5.3 | 29 | - | 112% | 100% | 0.6 | 0.7 | 0.5 | - | Sealed Fate 48%, Blade 23%, Lunara's Answer 11% |
| L17best | Runner | 0/200 | 200 | 0 | 4.4 | 4.4 | 23 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Starbolt 26% |

