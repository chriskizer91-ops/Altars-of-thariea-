# The Glass Desert: the fights, as the virtual play testers found them

To make this report again (about a minute): `node tests/glass/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/glass/playtest.mjs --check`.

Made 2026-12-14 20:41 UTC. 184 kinds of fight (each fight with the kits a player can have when she meets it, x 8 testers), 200 fights each, each with its own luck, played in 67 s through the same rules file the page uses (`game/glass/fight_core.js` with the land's table `game/glass/glass_fights.json`). **Targets: 152 of 152 met.**

## In plain words

- **Too easy:** 1 snarl at A18: even the Blade masher always wins and is at worst 5% down; 1 snarl at L19: even the Blade masher always wins and is at worst 0% down; 1 snarl at L19best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L19: even the Blade masher always wins and is at worst 7% down; 2 snarls at L19best: even the Blade masher always wins and is at worst 6% down. (One snarl or one husk is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** The Hourglass, Hard at L19rite: the card-follower, playing the same way every time, wins 30%: luck decides; The Hourglass, Hard at L19best: the card-follower, playing the same way every time, wins 26%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Hourglass sweeps and turns over.)
- **Spells:** never cast by the card-follower or the careful player: Gale Knot, Glasswind. Better than her own bolt: Kore's Glasswind at L19 (295 to a snarl against Jest Sparks's 202); Kore's Glasswind at L19rite (304 to a snarl against Jest Sparks's 205); Kore's Glasswind at L19best (335 to a snarl against Jest Sparks's 236). (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Hourglass. No foe in the desert is weak or strong to an element.)
- **Sandglass:** the careful player wins The Hourglass, Easy at L19rite: 100% with Sandglass (6.1 casts a fight), 100% without; The Hourglass, Easy at L19best: 100% with Sandglass (4.6 casts a fight), 100% without; The Hourglass, Medium at L19rite: 99% with Sandglass (6.3 casts a fight), 85% without; The Hourglass, Medium at L19best: 100% with Sandglass (5.2 casts a fight), 100% without; The Hourglass, Hard at L19rite: 98% with Sandglass (9.1 casts a fight), 84% without; The Hourglass, Hard at L19best: 100% with Sandglass (8.2 casts a fight), 89% without; The Hourglass, Crazy at L19rite: 0% with Sandglass (3.3 casts a fight), 0% without; The Hourglass, Crazy at L19best: 4% with Sandglass (3.7 casts a fight), 0% without. (Each Turn the witches' bars run slow for a while; Sandglass ends that at once, holds off the next Turn and slows the Hourglass's own bar; then it gathers for two of her turns.)

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The gate is one fight: the Hourglass in its three parts.
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A18**: arriving with nothing carried (the baked arrival): level 18, the altar the lands before left. Level 18, 1620 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, 4 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve; Kore Jest Sparks, Mirage, Gale Knot; great rituals (the Hourglass only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 5, Kore 4.
- **L19**: the desert's short way, the moment level 19 comes (stops nearest first from the landing: glass-camp-1, town, oasis, glass-camp-2, glass-camp-3, fields, glass-camp-4, burn, glass-camp-5, buried): the finds taken on the way, worn; the altar set with the land's level-19 plan; the Rite of the Glass not done (no Sandglass). Level 19, 1780 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Sun-glass, 19 candles. Worn: Io Glass Knife, Astrolabe Bangle, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Shardstep, Silverleaf Salve; Kore Jest Sparks, Mirage, Gale Knot, Glasswind; great rituals (the Hourglass only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L19rite**: the same, with the Rite of the Glass done (Sandglass hers for good): what she has when the Hourglass rises. Level 19, 1780 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Sun-glass, 19 candles. Worn: Io Glass Knife, Astrolabe Bangle, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Shardstep, Silverleaf Salve, Sandglass; Kore Jest Sparks, Mirage, Gale Knot, Glasswind, Sandglass; great rituals (the Hourglass only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L19best**: every place, camp altar and find of the desert, the Rite of the Glass done, at level 19 just before the great altar, the gear worn where it serves best and the altar set for strength in a fight. Level 19, 1780 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Sun-glass, Glass thorns, An astrolabe, Glass flask, Desert flowers, 19 candles. Worn: Io Glass Knife, Astrolabe Bangle, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Shardstep, Silverleaf Salve, Sandglass; Kore Jest Sparks, Mirage, Gale Knot, Glasswind, Sandglass; great rituals (the Hourglass only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights are played with A18, L19 and L19best; the Hourglass with L19rite and L19best (it rises at level 19, after the Rite of the Glass).

## The testers (tests/glass/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against the Hourglass (and a husk) what the bar says its part takes (Blade for the roots or the legs, her first spell for the wrap or the knot, her great ritual for the cracked bulb, and her first spell while it gathers); Sandglass when the bars run slow (the Turn card); Lunar Mend or Silverleaf Salve when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up (gate fights only).
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, and Sandglass when the bars run slow, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm (its sweeps, its Turn) and the size of its blows (the numbers she has seen): heals when a witch is under 55, or when the next blow could take one to the ground (Silverleaf Salve for one low witch, Lunar Mend when both are down a lot); casts Sandglass the turn before a Turn, or at once when the bars run slow; before a sweep Io raises Bramble Cradle if its thorns are not up, Kore Mirage if she is under 70; against the Hourglass what its part takes, her strongest spell for the wrap, and while her great ritual gathers at the bulb she heals, guards or waits with Blade; otherwise her strongest spell at the weakest foe.
- **Careful, but never Sandglass** (`noSand`): The careful player in every way but one: she never casts Sandglass (to measure what it is worth).
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

## The foes (game/glass/glass_fights.json)

- **Snarl** (`snarlGlass`): curse 300, blow 16, bar 3.6 s; Ward 2, Guard 1.
- **Hourglass husk** (`husk`): five legs 400 (takes blade), knot 400 (takes spell), blow 30, the Turn every 3 turns (her bars at 0.5 for 5 s), bar 3.8 s; Ward 2, Guard 2.
- **The Hourglass** (`hourglass`): roots 1500 (takes blade), wrap 1500 (takes spell), cracked bulb 1200 (takes great), blow 40, sweep 30 on both every 3 turns, the Turn every 4 turns (her bars at 0.3 for 8 s), bar 3.6 s; Ward 3, Guard 2.

| Setting | The Hourglass |
|---|---|
| easy | hit 22, sweep 14, sweepEvery 3, gauge 3.8, turnSlow 0.4, turnFor 8, retort false, mend 0, turnEvery 4, turnGauge 0.4 |
| medium | hit 44, sweep 30, sweepEvery 3, gauge 3.6, turnSlow 0.3, turnFor 8, retort false, mend 0, turnEvery 4, turnGauge 0.4 |
| hard | hit 44, sweep 32, sweepEvery 2, gauge 3.1, turnSlow 0.2, turnFor 10, retort true, mend 0, turnEvery 3, turnGauge 0.5 |
| crazy | hit 62, sweep 50, sweepEvery 2, gauge 2.5, turnSlow 0.2, turnFor 10, retort true, mend 0, turnEvery 3, turnGauge 0.6 |

## The targets (proposals: docs/balance/glass-targets.json)

- MET (4 of 4): Snarls (levels 18 and 19): the card-follower and the careful player always win; against one snarl they are at worst 2 to 20% down (Home Isle's band).
- MET (4 of 4): The same against two snarls: 8 to 35% down.
- MET (4 of 4): The same against three snarls: 15 to 50% down.
- MET (4 of 4): An hourglass husk: the card-follower and the careful player always win, at worst 10 to 40% down.
- MET (4 of 4): A husk with a snarl (the hardest random fight): always won, at worst 20 to 60% down.
- MET (10 of 10): Every random fight with the best kit the desert gives: the card-follower and the careful player always win (no band: the reward for exploring).
- MET (2 of 2): Snarls: the Blade masher wins too (snarls are cut with blades).
- MET (1 of 1): The one-spell player sometimes loses to a husk with a snarl at level 18 (the random tapper mostly runs).
- MET (5 of 5): No random fight is unwinnable on arrival: the careful player wins each at least half the time.
- MET (2 of 2): The Hourglass on Easy: the careful player always wins, at worst about 20 to 55% down.
- MET (2 of 2): The Hourglass on Easy: the card-follower always wins, at worst about 20 to 65% down.
- MET (2 of 2): The Hourglass on Easy: the player who never heals wins most of the time.
- MET (4 of 4): The Hourglass on Medium: the card-follower and the careful player win at least 9 in 10, at worst about 40 to 75% down.
- MET (1 of 1): The Hourglass on Medium: the player who never heals mostly loses.
- MET (1 of 1): The Hourglass on Medium: the random tapper wins only about a third of the time with the typical kit.
- MET (1 of 1): (with the best kit, under about two thirds: Io's menu is mostly heals, so a random tap heals often)
- MET (1 of 1): The Hourglass on Hard: the careful player wins at least about 3 in 5 with the typical kit.
- MET (1 of 1): (the same with the best kit: at least 3 in 4)
- MET (1 of 1): The Hourglass on Hard: the card-follower wins only about a fifth to two thirds of the time.
- MET (4 of 4): The Hourglass on Hard: the player who never heals and the random tapper essentially never win (under about 1 in 12).
- MET (1 of 1): The Hourglass on Crazy, best kit: the careful player wins rarely, about 1 in 75 (bosses.json crazyGrowth, land 10: 0.013), here between 1 in 200 and 1 in 16.
- MET (1 of 1): The Hourglass on Crazy, typical kit: the careful player wins under 1 in 25.
- MET (2 of 2): The Hourglass on Crazy: the card-follower essentially never wins.
- MET (2 of 2): Sandglass matters: on Medium and Hard the careful player wins noticeably more than the same player who never casts it (at least 10 in 100 more).
- MET (8 of 8): The Hourglass, every setting: the Blade masher never wins (its wrap and its bulb barely feel a blade).
- MET (16 of 16): The Hourglass, every setting: the one-spell player never wins (its roots and its bulb barely feel her bolt).
- MET (64 of 64): The Hourglass, every setting: nobody wins in fewer than about 12 turns.

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a husk | To the Hourglass (before its part's share) |
|---|---|---|---|---|---|---|
| A18 | Io | Starbolt | Moon | 53 | 53 | 44 |
| A18 | Io | Crescent Blades | Moon | 48 | 48 | 43 |
| A18 | Io | Lunara's Answer | Moon | 697 | 713 | 700 |
| A18 | Kore | Jest Sparks | Hollow | 156 | 158 | 104 |
| A18 | Kore | Gale Knot | Gale | 103 | 108 | 89 |
| A18 | Kore | Sealed Fate | Hollow | 1078 | 1105 | 1085 |
| L19 | Io | Starbolt | Moon | 65 | 68 | 56 |
| L19 | Io | Crescent Blades | Moon | 60 | 62 | 54 |
| L19 | Io | Lunara's Answer | Moon | 874 | 872 | 881 |
| L19 | Kore | Jest Sparks | Hollow | 202 | 210 | 136 |
| L19 | Kore | Gale Knot | Gale | 135 | 139 | 115 |
| L19 | Kore | Glasswind | Gale | 295 | 302 | 278 |
| L19 | Kore | Sealed Fate | Hollow | 1437 | 1398 | 1421 |
| L19rite | Io | Starbolt | Moon | 68 | 69 | 55 |
| L19rite | Io | Crescent Blades | Moon | 59 | 59 | 55 |
| L19rite | Io | Lunara's Answer | Moon | 872 | 906 | 864 |
| L19rite | Kore | Jest Sparks | Hollow | 205 | 204 | 134 |
| L19rite | Kore | Gale Knot | Gale | 139 | 138 | 115 |
| L19rite | Kore | Glasswind | Gale | 304 | 303 | 276 |
| L19rite | Kore | Sealed Fate | Hollow | 1398 | 1433 | 1426 |
| L19best | Io | Starbolt | Moon | 76 | 75 | 63 |
| L19best | Io | Crescent Blades | Moon | 70 | 69 | 62 |
| L19best | Io | Lunara's Answer | Moon | 995 | 972 | 983 |
| L19best | Kore | Jest Sparks | Hollow | 236 | 234 | 160 |
| L19best | Kore | Gale Knot | Gale | 156 | 156 | 134 |
| L19best | Kore | Glasswind | Gale | 335 | 351 | 317 |
| L19best | Kore | Sealed Fate | Hollow | 1651 | 1636 | 1625 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A18 | Card-follower | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Starbolt 23% |
| A18 | Blade masher | 200/200 | 0 | 0 | 2.8 | 2.8 | 11 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A18 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| A18 | Never heals, never guards | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Starbolt 23% |
| A18 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Crescent Blades 20% |
| A18 | Careful, but never Sandglass | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Crescent Blades 21% |
| A18 | Random tapper | 125/200 | 0 | 75 | 4.6 | 4.6 | 17 | 8% | 8% | 0% | 0.8 | 0.7 | 0 | 8 | Blade 38%, Jest Sparks 30%, Gale Knot 21% |
| A18 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L19 | Card-follower | 200/200 | 0 | 0 | 2.9 | 2.9 | 13 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 25% |
| L19 | Blade masher | 200/200 | 0 | 0 | 1.6 | 1.6 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L19 | One-spell player | 200/200 | 0 | 0 | 2.9 | 2.9 | 13 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| L19 | Never heals, never guards | 200/200 | 0 | 0 | 2.9 | 2.9 | 13 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L19 | Careful player | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| L19 | Careful, but never Sandglass | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| L19 | Random tapper | 160/200 | 0 | 40 | 3 | 3 | 12 | 4% | 4% | 0% | 0.5 | 0.4 | 0 | 8 | Blade 30%, Jest Sparks 22%, Glasswind 17% |
| L19 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L19best | Card-follower | 200/200 | 0 | 0 | 2.3 | 2.3 | 9 | 1% | 1% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Starbolt 23% |
| L19best | Blade masher | 200/200 | 0 | 0 | 1.6 | 1.6 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L19best | One-spell player | 200/200 | 0 | 0 | 2.2 | 2.2 | 9 | 1% | 1% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Starbolt 23% |
| L19best | Never heals, never guards | 200/200 | 0 | 0 | 2.3 | 2.3 | 10 | 2% | 2% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Starbolt 23% |
| L19best | Careful player | 200/200 | 0 | 0 | 2.5 | 2.5 | 11 | 3% | 3% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Crescent Blades 22% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 2.5 | 2.5 | 11 | 3% | 3% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Crescent Blades 22% |
| L19best | Random tapper | 163/200 | 0 | 37 | 3.3 | 3.3 | 13 | 3% | 4% | 0% | 0.5 | 0.3 | 0 | 8 | Blade 29%, Jest Sparks 20%, Glasswind 19% |
| L19best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A18 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.3 | 33 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Starbolt 27% |
| A18 | Blade masher | 200/200 | 0 | 0 | 5.7 | 8.6 | 22 | 17% | 17% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A18 | One-spell player | 200/200 | 0 | 0 | 7.1 | 10.4 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Starbolt 28% |
| A18 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.2 | 32 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Starbolt 27% |
| A18 | Careful player | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 24% |
| A18 | Careful, but never Sandglass | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| A18 | Random tapper | 74/200 | 0 | 126 | 7.2 | 9.8 | 30 | 24% | 24% | 0% | 1.2 | 1.3 | 0 | 16 | Blade 39%, Jest Sparks 30%, Gale Knot 19% |
| A18 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L19 | Card-follower | 200/200 | 0 | 0 | 5.7 | 8.6 | 26 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L19 | Blade masher | 200/200 | 0 | 0 | 3.6 | 5.3 | 13 | 7% | 7% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L19 | One-spell player | 200/200 | 0 | 0 | 5.7 | 8.5 | 26 | 17% | 17% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| L19 | Never heals, never guards | 200/200 | 0 | 0 | 5.7 | 8.6 | 26 | 17% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L19 | Careful player | 200/200 | 0 | 0 | 6 | 9 | 27 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| L19 | Careful, but never Sandglass | 200/200 | 0 | 0 | 5.9 | 8.8 | 27 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 24% |
| L19 | Random tapper | 121/200 | 0 | 79 | 5 | 6.9 | 21 | 15% | 14% | 0% | 0.8 | 0.7 | 0 | 16 | Blade 25%, Glasswind 25%, Jest Sparks 16% |
| L19 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L19best | Card-follower | 200/200 | 0 | 0 | 4.5 | 6.8 | 20 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Starbolt 22% |
| L19best | Blade masher | 200/200 | 0 | 0 | 3.6 | 5.2 | 13 | 6% | 6% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L19best | One-spell player | 200/200 | 0 | 0 | 4.5 | 6.7 | 20 | 9% | 9% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Starbolt 23% |
| L19best | Never heals, never guards | 200/200 | 0 | 0 | 4.5 | 6.9 | 20 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Starbolt 22% |
| L19best | Careful player | 200/200 | 0 | 0 | 4.8 | 7.2 | 22 | 12% | 12% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 79%, Crescent Blades 21% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 4.8 | 7.2 | 22 | 12% | 12% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Crescent Blades 21% |
| L19best | Random tapper | 125/200 | 0 | 75 | 5.6 | 7.2 | 22 | 12% | 13% | 0% | 0.8 | 0.7 | 0 | 16 | Blade 29%, Glasswind 19%, Jest Sparks 18% |
| L19best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A18 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 53 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 70%, Starbolt 30% |
| A18 | Blade masher | 200/200 | 0 | 0 | 8.6 | 14.3 | 35 | 36% | 36% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| A18 | One-spell player | 200/200 | 0 | 0 | 10.9 | 17.9 | 53 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 70%, Starbolt 30% |
| A18 | Never heals, never guards | 200/200 | 0 | 0 | 10.9 | 17.9 | 53 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 70%, Starbolt 30% |
| A18 | Careful player | 200/200 | 0 | 0 | 11 | 17.9 | 53 | 41% | 46% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 77%, Crescent Blades 23% |
| A18 | Careful, but never Sandglass | 200/200 | 0 | 0 | 11 | 17.8 | 53 | 40% | 46% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 77%, Crescent Blades 23% |
| A18 | Random tapper | 38/200 | 0 | 162 | 8.7 | 12.6 | 40 | 43% | 44% | 2% | 1.5 | 1.5 | 0 | 24 | Blade 40%, Jest Sparks 30%, Gale Knot 17% |
| A18 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L19 | Card-follower | 200/200 | 0 | 0 | 8.5 | 14.1 | 41 | 35% | 35% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| L19 | Blade masher | 200/200 | 0 | 0 | 5.5 | 9.1 | 21 | 18% | 18% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L19 | One-spell player | 200/200 | 0 | 0 | 8.5 | 14.2 | 41 | 36% | 36% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| L19 | Never heals, never guards | 200/200 | 0 | 0 | 8.5 | 14.2 | 41 | 36% | 36% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| L19 | Careful player | 200/200 | 0 | 0 | 9.2 | 15 | 44 | 36% | 39% | 0% | 0.4 | 0 | 0 | 24 | Jest Sparks 77%, Crescent Blades 23% |
| L19 | Careful, but never Sandglass | 200/200 | 0 | 0 | 9.2 | 15.1 | 44 | 35% | 39% | 0% | 0.5 | 0 | 0 | 24 | Jest Sparks 77%, Crescent Blades 23% |
| L19 | Random tapper | 89/200 | 0 | 111 | 6.9 | 10 | 30 | 28% | 30% | 1% | 1.1 | 0.9 | 0 | 24 | Blade 30%, Glasswind 21%, Jest Sparks 17% |
| L19 | Runner | 0/200 | 0 | 200 | 2.3 | 2.3 | 7 | - | 8% | 0% | 0 | 0 | 0 | - |  |
| L19best | Card-follower | 200/200 | 0 | 0 | 6.8 | 11.3 | 32 | 24% | 24% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 78%, Starbolt 22% |
| L19best | Blade masher | 200/200 | 0 | 0 | 5.5 | 9.2 | 21 | 17% | 17% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L19best | One-spell player | 200/200 | 0 | 0 | 6.7 | 11.2 | 31 | 23% | 23% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 78%, Starbolt 23% |
| L19best | Never heals, never guards | 200/200 | 0 | 0 | 6.9 | 11.6 | 33 | 25% | 25% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 77%, Starbolt 23% |
| L19best | Careful player | 200/200 | 0 | 0 | 7.3 | 12.1 | 35 | 26% | 26% | 0% | 0.2 | 0 | 0 | 24 | Jest Sparks 79%, Crescent Blades 21% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 7.3 | 12.2 | 35 | 27% | 27% | 0% | 0.2 | 0 | 0 | 24 | Jest Sparks 79%, Crescent Blades 21% |
| L19best | Random tapper | 105/200 | 0 | 95 | 8.2 | 11.4 | 35 | 25% | 29% | 1% | 1.1 | 1.2 | 0 | 24 | Blade 27%, Glasswind 18%, Jest Sparks 17% |
| L19best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## An hourglass husk

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A18 | Card-follower | 200/200 | 0 | 0 | 7.8 | 7.8 | 32 | 25% | 25% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 38%, Starbolt 12% |
| A18 | Blade masher | 200/200 | 0 | 0 | 11.3 | 11.3 | 43 | 42% | 42% | 6% | 0 | 0 | 0 | 40 | Blade 100% |
| A18 | One-spell player | 200/200 | 0 | 0 | 13.6 | 13.6 | 63 | 46% | 46% | 5% | 0 | 0 | 0 | 40 | Jest Sparks 76%, Starbolt 24% |
| A18 | Never heals, never guards | 200/200 | 0 | 0 | 7.9 | 7.9 | 32 | 25% | 25% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 38%, Starbolt 12% |
| A18 | Careful player | 200/200 | 0 | 0 | 8.3 | 8.3 | 34 | 25% | 27% | 0% | 0.3 | 0 | 0 | 40 | Blade 50%, Jest Sparks 40%, Crescent Blades 10% |
| A18 | Careful, but never Sandglass | 200/200 | 0 | 0 | 8.3 | 8.3 | 35 | 25% | 28% | 0% | 0.3 | 0 | 0 | 40 | Blade 50%, Jest Sparks 40%, Crescent Blades 10% |
| A18 | Random tapper | 32/200 | 0 | 168 | 9.4 | 9.4 | 38 | 31% | 29% | 2% | 1.6 | 1.6 | 0 | 40 | Blade 48%, Jest Sparks 24%, Gale Knot 18% |
| A18 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L19 | Card-follower | 200/200 | 0 | 0 | 5 | 5 | 20 | 18% | 18% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 41%, Starbolt 9% |
| L19 | Blade masher | 200/200 | 0 | 0 | 6 | 6 | 21 | 22% | 22% | 0% | 0 | 0 | 0 | 40 | Blade 100% |
| L19 | One-spell player | 200/200 | 0 | 0 | 10.9 | 10.9 | 51 | 41% | 41% | 3% | 0 | 0 | 0 | 40 | Jest Sparks 76%, Starbolt 25% |
| L19 | Never heals, never guards | 200/200 | 0 | 0 | 5 | 5 | 21 | 18% | 18% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 41%, Starbolt 9% |
| L19 | Careful player | 200/200 | 0 | 0 | 5 | 5 | 21 | 18% | 18% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 42%, Crescent Blades 8% |
| L19 | Careful, but never Sandglass | 200/200 | 0 | 0 | 5 | 5 | 21 | 17% | 17% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 42%, Crescent Blades 8% |
| L19 | Random tapper | 96/200 | 0 | 104 | 7.6 | 7.6 | 31 | 20% | 22% | 1% | 1.2 | 1.1 | 0 | 40 | Blade 33%, Glasswind 18%, Jest Sparks 17% |
| L19 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L19best | Card-follower | 200/200 | 0 | 0 | 4.6 | 4.6 | 19 | 15% | 15% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 41%, Starbolt 9% |
| L19best | Blade masher | 200/200 | 0 | 0 | 5 | 5 | 18 | 16% | 16% | 0% | 0 | 0 | 0 | 40 | Blade 100% |
| L19best | One-spell player | 200/200 | 0 | 0 | 9.2 | 9.2 | 43 | 32% | 32% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 78%, Starbolt 22% |
| L19best | Never heals, never guards | 200/200 | 0 | 0 | 4.6 | 4.6 | 19 | 15% | 15% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 41%, Starbolt 9% |
| L19best | Careful player | 200/200 | 0 | 0 | 5.4 | 5.4 | 22 | 15% | 15% | 0% | 0.1 | 0 | 0 | 40 | Blade 50%, Jest Sparks 41%, Crescent Blades 9% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 4.9 | 4.9 | 20 | 16% | 16% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 42%, Crescent Blades 9% |
| L19best | Random tapper | 95/200 | 0 | 105 | 7.4 | 7.4 | 29 | 18% | 18% | 0% | 1 | 0.9 | 0 | 40 | Blade 32%, Shardstep 20%, Glasswind 17% |
| L19best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## A husk and a snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A18 | Card-follower | 200/200 | 0 | 0 | 11.3 | 19.1 | 51 | 51% | 51% | 6% | 0 | 0 | 0 | 48 | Jest Sparks 48%, Blade 36%, Starbolt 16% |
| A18 | Blade masher | 198/200 | 2 | 0 | 14 | 25.3 | 61 | 77% | 77% | 36% | 0 | 0 | 0 | 48 | Blade 100% |
| A18 | One-spell player | 170/200 | 30 | 0 | 16.1 | 29.5 | 88 | 90% | 92% | 65% | 0 | 0 | 0 | 48 | Jest Sparks 80%, Starbolt 20% |
| A18 | Never heals, never guards | 200/200 | 0 | 0 | 11.4 | 19.4 | 52 | 52% | 52% | 5% | 0 | 0 | 0 | 48 | Jest Sparks 48%, Blade 36%, Starbolt 16% |
| A18 | Careful player | 200/200 | 0 | 0 | 12.4 | 20.2 | 57 | 41% | 60% | 0% | 1.3 | 0 | 0 | 48 | Jest Sparks 52%, Blade 36%, Crescent Blades 12% |
| A18 | Careful, but never Sandglass | 200/200 | 0 | 0 | 12.4 | 20.3 | 57 | 40% | 59% | 0% | 1.2 | 0 | 0 | 48 | Jest Sparks 52%, Blade 36%, Crescent Blades 12% |
| A18 | Random tapper | 23/200 | 3 | 174 | 11.9 | 15.8 | 53 | 44% | 54% | 4% | 2.2 | 2 | 0 | 48 | Blade 46%, Jest Sparks 23%, Gale Knot 18% |
| A18 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L19 | Card-follower | 200/200 | 0 | 0 | 7.9 | 12.9 | 35 | 36% | 36% | 0% | 0 | 0 | 0 | 48 | Jest Sparks 49%, Blade 36%, Starbolt 15% |
| L19 | Blade masher | 200/200 | 0 | 0 | 7.8 | 13.7 | 30 | 39% | 39% | 0% | 0 | 0 | 0 | 48 | Blade 100% |
| L19 | One-spell player | 200/200 | 0 | 0 | 13.5 | 24.4 | 69 | 73% | 73% | 37% | 0 | 0 | 0 | 48 | Jest Sparks 77%, Starbolt 23% |
| L19 | Never heals, never guards | 200/200 | 0 | 0 | 7.9 | 12.9 | 35 | 35% | 35% | 0% | 0 | 0 | 0 | 48 | Jest Sparks 49%, Blade 36%, Starbolt 15% |
| L19 | Careful player | 200/200 | 0 | 0 | 8.4 | 13.4 | 38 | 34% | 37% | 0% | 0.6 | 0 | 0 | 48 | Jest Sparks 52%, Blade 36%, Crescent Blades 12% |
| L19 | Careful, but never Sandglass | 200/200 | 0 | 0 | 8.5 | 13.5 | 38 | 33% | 37% | 0% | 0.6 | 0 | 0 | 48 | Jest Sparks 52%, Blade 36%, Crescent Blades 12% |
| L19 | Random tapper | 71/200 | 0 | 129 | 9.1 | 11.8 | 39 | 34% | 38% | 3% | 1.5 | 1.4 | 0 | 48 | Blade 32%, Glasswind 19%, Shardstep 16% |
| L19 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L19best | Card-follower | 200/200 | 0 | 0 | 7 | 11.7 | 31 | 30% | 30% | 0% | 0 | 0 | 0 | 48 | Jest Sparks 50%, Blade 36%, Starbolt 14% |
| L19best | Blade masher | 200/200 | 0 | 0 | 6.7 | 11.8 | 26 | 31% | 31% | 0% | 0 | 0 | 0 | 48 | Blade 100% |
| L19best | One-spell player | 200/200 | 0 | 0 | 11.5 | 20.7 | 59 | 60% | 60% | 16% | 0 | 0 | 0 | 48 | Jest Sparks 78%, Starbolt 22% |
| L19best | Never heals, never guards | 200/200 | 0 | 0 | 7 | 11.7 | 31 | 31% | 31% | 0% | 0 | 0 | 0 | 48 | Jest Sparks 50%, Blade 36%, Starbolt 13% |
| L19best | Careful player | 200/200 | 0 | 0 | 7.8 | 12.6 | 34 | 29% | 30% | 0% | 0.3 | 0 | 0 | 48 | Jest Sparks 51%, Blade 36%, Crescent Blades 13% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 7.4 | 12 | 33 | 29% | 31% | 0% | 0.4 | 0 | 0 | 48 | Jest Sparks 52%, Blade 36%, Crescent Blades 12% |
| L19best | Random tapper | 97/200 | 0 | 103 | 9.7 | 12.3 | 40 | 30% | 33% | 1% | 1.3 | 1.2 | 0 | 48 | Blade 32%, Glasswind 20%, Jest Sparks 16% |
| L19best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## The Hourglass, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L19rite | Card-follower | 200/200 | 0 | 0 | 29.7 | 29.7 | 132 | 51% | 90% | 0% | 1.9 | 3.1 | 1.5 | 120 | Blade 36%, Jest Sparks 29%, Sealed Fate 21% |
| L19rite | Blade masher | 0/200 | 200 | 0 | 27.2 | 27.2 | 123 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19rite | One-spell player | 0/200 | 200 | 0 | 27.8 | 27.8 | 146 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L19rite | Never heals, never guards | 192/200 | 8 | 0 | 26.1 | 26.1 | 120 | 79% | 80% | 37% | 0 | 0 | 1.6 | 120 | Blade 36%, Jest Sparks 26%, Sealed Fate 18% |
| L19rite | Careful player | 200/200 | 0 | 0 | 35.2 | 35.2 | 149 | 47% | 88% | 0% | 2 | 3.8 | 1.6 | 120 | Blade 36%, Jest Sparks 28%, Sealed Fate 18% |
| L19rite | Careful, but never Sandglass | 200/200 | 0 | 0 | 29.5 | 29.5 | 136 | 47% | 98% | 0% | 2.2 | 3.7 | 1.7 | 120 | Blade 36%, Jest Sparks 28%, Sealed Fate 18% |
| L19rite | Random tapper | 197/200 | 3 | 0 | 39.7 | 39.7 | 179 | 40% | 108% | 5% | 5.9 | 5.1 | 4.1 | 120 | Sealed Fate 39%, Lunara's Answer 19%, Shardstep 14% |
| L19rite | Runner | 0/200 | 200 | 0 | 27.7 | 27.7 | 146 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L19best | Card-follower | 200/200 | 0 | 0 | 25.1 | 25.1 | 111 | 47% | 72% | 0% | 1.4 | 2.4 | 1.4 | 120 | Blade 36%, Jest Sparks 28%, Sealed Fate 19% |
| L19best | Blade masher | 0/200 | 200 | 0 | 27.8 | 27.8 | 125 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19best | One-spell player | 0/200 | 200 | 0 | 28.3 | 28.3 | 149 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L19best | Never heals, never guards | 200/200 | 0 | 0 | 23.2 | 23.2 | 105 | 68% | 68% | 19% | 0 | 0 | 1.6 | 120 | Blade 36%, Jest Sparks 25%, Sealed Fate 16% |
| L19best | Careful player | 200/200 | 0 | 0 | 28.9 | 28.9 | 122 | 44% | 71% | 0% | 1.5 | 2.8 | 1.3 | 120 | Blade 36%, Jest Sparks 27%, Sealed Fate 21% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 24.9 | 24.9 | 114 | 44% | 79% | 0% | 1.8 | 3 | 1.4 | 120 | Blade 36%, Jest Sparks 28%, Sealed Fate 19% |
| L19best | Random tapper | 200/200 | 0 | 0 | 32.9 | 32.9 | 148 | 36% | 87% | 2% | 4.9 | 4 | 3.5 | 120 | Sealed Fate 38%, Lunara's Answer 19%, Shardstep 15% |
| L19best | Runner | 0/200 | 200 | 0 | 28.4 | 28.4 | 149 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

## The Hourglass, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L19rite | Card-follower | 192/200 | 8 | 0 | 32.2 | 32.2 | 148 | 65% | 221% | 9% | 5.1 | 3.2 | 1.4 | 120 | Blade 36%, Jest Sparks 31%, Sealed Fate 22% |
| L19rite | Blade masher | 0/200 | 200 | 0 | 12.9 | 12.9 | 63 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19rite | One-spell player | 0/200 | 200 | 0 | 13 | 13 | 74 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L19rite | Never heals, never guards | 0/200 | 200 | 0 | 14.1 | 14.1 | 72 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 67%, Jest Sparks 27%, Starbolt 6% |
| L19rite | Careful player | 198/200 | 2 | 0 | 35.9 | 35.9 | 157 | 55% | 207% | 3% | 4.8 | 2.9 | 1.5 | 120 | Blade 36%, Jest Sparks 29%, Sealed Fate 20% |
| L19rite | Careful, but never Sandglass | 170/200 | 30 | 0 | 28.8 | 28.8 | 141 | 56% | 223% | 19% | 4.7 | 2.9 | 1.2 | 120 | Blade 38%, Jest Sparks 31%, Sealed Fate 21% |
| L19rite | Random tapper | 57/200 | 143 | 0 | 24.8 | 24.8 | 128 | 71% | 162% | 83% | 3.1 | 3.3 | 2.8 | 120 | Sealed Fate 36%, Shardstep 16%, Lunara's Answer 15% |
| L19rite | Runner | 0/200 | 200 | 0 | 13.2 | 13.2 | 74 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L19best | Card-follower | 200/200 | 0 | 0 | 27.4 | 27.4 | 125 | 60% | 174% | 3% | 4.4 | 2.8 | 1.3 | 120 | Blade 36%, Jest Sparks 31%, Sealed Fate 22% |
| L19best | Blade masher | 0/200 | 200 | 0 | 13.6 | 13.6 | 65 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19best | One-spell player | 0/200 | 200 | 0 | 13.9 | 13.9 | 76 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L19best | Never heals, never guards | 0/200 | 200 | 0 | 15.6 | 15.6 | 77 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 58%, Jest Sparks 33%, Starbolt 9% |
| L19best | Careful player | 200/200 | 0 | 0 | 31 | 31 | 136 | 53% | 170% | 2% | 3.8 | 2.8 | 1.3 | 120 | Blade 36%, Jest Sparks 29%, Sealed Fate 21% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 25.7 | 25.7 | 123 | 55% | 183% | 2% | 4 | 2.8 | 1.4 | 120 | Blade 36%, Jest Sparks 29%, Sealed Fate 20% |
| L19best | Random tapper | 112/200 | 88 | 0 | 27.7 | 27.7 | 136 | 66% | 167% | 58% | 3.9 | 3.8 | 2.9 | 120 | Sealed Fate 35%, Lunara's Answer 16%, Shardstep 15% |
| L19best | Runner | 0/200 | 200 | 0 | 13.8 | 13.8 | 76 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

## The Hourglass, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L19rite | Card-follower | 59/200 | 138 | 0 | 26.5 | 26.5 | 181 | 79% | 354% | 73% | 7.2 | 2.2 | 0.4 | 120 | Blade 59%, Jest Sparks 23%, Sealed Fate 14% |
| L19rite | Blade masher | 0/200 | 200 | 0 | 8.8 | 8.8 | 54 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19rite | One-spell player | 0/200 | 200 | 0 | 9.3 | 9.3 | 64 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 25% |
| L19rite | Never heals, never guards | 0/200 | 200 | 0 | 10.6 | 10.6 | 61 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 82%, Jest Sparks 15%, Starbolt 3% |
| L19rite | Careful player | 196/200 | 4 | 0 | 43.9 | 43.9 | 221 | 57% | 381% | 4% | 8.9 | 4.4 | 1.4 | 120 | Blade 36%, Jest Sparks 30%, Sealed Fate 22% |
| L19rite | Careful, but never Sandglass | 167/200 | 26 | 0 | 41.4 | 41.4 | 331 | 72% | 725% | 25% | 16.2 | 5.3 | 1.1 | 120 | Blade 39%, Jest Sparks 33%, Sealed Fate 26% |
| L19rite | Random tapper | 1/200 | 199 | 0 | 14.7 | 14.7 | 98 | 68% | 159% | 100% | 2.2 | 1.9 | 1.7 | 120 | Sealed Fate 33%, Shardstep 19%, Blade 18% |
| L19rite | Runner | 0/200 | 200 | 0 | 9.1 | 9.1 | 63 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Starbolt 26% |
| L19best | Card-follower | 52/200 | 109 | 0 | 34.6 | 34.6 | 293 | 78% | 545% | 81% | 12.2 | 3.1 | 0.3 | 120 | Blade 56%, Jest Sparks 26%, Sealed Fate 10% |
| L19best | Blade masher | 0/200 | 200 | 0 | 8.3 | 8.3 | 52 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19best | One-spell player | 0/200 | 200 | 0 | 8.8 | 8.8 | 61 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 25% |
| L19best | Never heals, never guards | 0/200 | 200 | 0 | 10.9 | 10.9 | 61 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 74%, Jest Sparks 21%, Starbolt 5% |
| L19best | Careful player | 199/200 | 1 | 0 | 37.2 | 37.2 | 190 | 65% | 309% | 3% | 6.1 | 4.5 | 1.2 | 120 | Blade 36%, Jest Sparks 30%, Sealed Fate 23% |
| L19best | Careful, but never Sandglass | 178/200 | 17 | 0 | 34.6 | 34.6 | 270 | 75% | 552% | 17% | 10.8 | 7.1 | 0.9 | 120 | Blade 38%, Jest Sparks 32%, Sealed Fate 26% |
| L19best | Random tapper | 6/200 | 194 | 0 | 14.7 | 14.7 | 96 | 76% | 155% | 98% | 2 | 1.9 | 1.3 | 120 | Sealed Fate 29%, Shardstep 22%, Blade 20% |
| L19best | Runner | 0/200 | 200 | 0 | 8.8 | 8.8 | 61 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

## The Hourglass, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L19rite | Card-follower | 0/200 | 200 | 0 | 8.5 | 8.5 | 51 | - | 165% | 100% | 1.5 | 1 | 0 | - | Blade 99%, Bramble Cradle thorns 1%, Jest Sparks 0% |
| L19rite | Blade masher | 0/200 | 200 | 0 | 5.3 | 5.3 | 28 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19rite | One-spell player | 0/200 | 200 | 0 | 5.3 | 5.3 | 32 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Starbolt 27% |
| L19rite | Never heals, never guards | 0/200 | 200 | 0 | 6 | 6 | 30 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100%, Jest Sparks 0%, Starbolt 0% |
| L19rite | Careful player | 0/200 | 200 | 0 | 17.9 | 17.9 | 107 | - | 338% | 100% | 4.8 | 2.7 | 0 | - | Blade 90%, Jest Sparks 8%, Bramble Cradle thorns 1% |
| L19rite | Careful, but never Sandglass | 0/200 | 200 | 0 | 8.1 | 8.1 | 63 | - | 210% | 100% | 2 | 1.7 | 0 | - | Blade 100%, Bramble Cradle thorns 1%, Jest Sparks 0% |
| L19rite | Random tapper | 0/200 | 200 | 0 | 6.9 | 6.9 | 45 | - | 124% | 100% | 1 | 0.9 | 0.8 | - | Sealed Fate 34%, Shardstep 24%, Blade 23% |
| L19rite | Runner | 0/200 | 200 | 0 | 5.2 | 5.2 | 32 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |
| L19best | Card-follower | 0/200 | 200 | 0 | 9.9 | 9.9 | 64 | - | 177% | 100% | 1.9 | 0.9 | 0 | - | Blade 98%, Jest Sparks 2%, Bramble Cradle thorns 1% |
| L19best | Blade masher | 0/200 | 200 | 0 | 5.6 | 5.6 | 37 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19best | One-spell player | 0/200 | 200 | 0 | 6.1 | 6.1 | 43 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L19best | Never heals, never guards | 0/200 | 200 | 0 | 6.9 | 6.9 | 41 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 94%, Jest Sparks 5%, Starbolt 1% |
| L19best | Careful player | 7/200 | 193 | 0 | 18.8 | 18.8 | 117 | 83% | 317% | 97% | 3.9 | 3.2 | 0.1 | 120 | Blade 77%, Jest Sparks 17%, Crescent Blades 2% |
| L19best | Careful, but never Sandglass | 0/200 | 200 | 0 | 9 | 9 | 73 | - | 224% | 100% | 2.2 | 1.8 | 0 | - | Blade 98%, Jest Sparks 1%, Bramble Cradle thorns 0% |
| L19best | Random tapper | 0/200 | 200 | 0 | 7.4 | 7.4 | 53 | - | 124% | 100% | 1 | 1 | 0.9 | - | Sealed Fate 34%, Blade 21%, Shardstep 21% |
| L19best | Runner | 0/200 | 200 | 0 | 6.1 | 6.1 | 43 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

