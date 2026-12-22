# The Glass Desert: the fights, as the virtual play testers found them

To make this report again (about a minute): `node tests/glass/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/glass/playtest.mjs --check`.

Made 2026-12-22 00:33 UTC. 184 kinds of fight (each fight with the kits a player can have when she meets it, x 8 testers), 200 fights each, each with its own luck, played in 94 s through the same rules file the page uses (`game/glass/fight_core.js` with the land's table `game/glass/glass_fights.json`). **Targets: 147 of 152 met.**

## In plain words

- **Too easy:** 1 snarl at A18: even the Blade masher always wins and is at worst 3% down; 1 snarl at L19: even the Blade masher always wins and is at worst 0% down; 1 snarl at L19best: even the Blade masher always wins and is at worst 0% down; 2 snarls at A18: even the Blade masher always wins and is at worst 13% down; 2 snarls at L19: even the Blade masher always wins and is at worst 7% down; 2 snarls at L19best: even the Blade masher always wins and is at worst 4% down; 3 snarls at L19best: even the Blade masher always wins and is at worst 14% down; An hourglass husk at L19best: even the Blade masher always wins and is at worst 12% down. (One snarl or one husk is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** The Hourglass, Hard at L19rite: the card-follower, playing the same way every time, wins 38%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Hourglass sweeps and turns over.)
- **Spells:** never cast by the card-follower or the careful player: Thornwake. Better than her own bolt: Kore's Gale Knot at L19 (230 to a snarl against Jest Sparks's 202); Kore's Gale Knot at L19rite (232 to a snarl against Jest Sparks's 205); Kore's Gale Knot at L19best (265 to a snarl against Jest Sparks's 236). (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Hourglass. No foe in the desert is weak or strong to an element.)
- **Sandglass:** the careful player wins The Hourglass, Easy at L19rite: 100% with Sandglass (4.4 casts a fight), 100% without; The Hourglass, Easy at L19best: 100% with Sandglass (3.7 casts a fight), 100% without; The Hourglass, Medium at L19rite: 97% with Sandglass (5.8 casts a fight), 84% without; The Hourglass, Medium at L19best: 100% with Sandglass (4.6 casts a fight), 100% without; The Hourglass, Hard at L19rite: 85% with Sandglass (10.5 casts a fight), 19% without; The Hourglass, Hard at L19best: 95% with Sandglass (9.3 casts a fight), 80% without; The Hourglass, Crazy at L19rite: 0% with Sandglass (2.4 casts a fight), 0% without; The Hourglass, Crazy at L19best: 1% with Sandglass (2.9 casts a fight), 0% without. (Each Turn the witches' bars run slow for a while; Sandglass ends that at once, holds off the next Turn and slows the Hourglass's own bar; then it gathers for two of her turns.)
- **Targets missed (5):**
  - Snarls (levels 18 and 19): the card-follower and the careful player always win; against one snarl they are at worst 2 to 20% down (Home Isle's band). 1 snarl, L19, Careful player: at its worst 2% down when it wins, wants 2 to 20%.
  - The same against two snarls: 8 to 35% down. 2 snarls, L19, Careful player: at its worst 6% down when it wins, wants 8 to 35%.
  - The same against three snarls: 15 to 50% down. 3 snarls, L19, Careful player: at its worst 10% down when it wins, wants 15 to 50%.
  - A husk with a snarl (the hardest random fight): always won, at worst 20 to 60% down. A husk and a snarl, L19, Careful player: at its worst 19% down when it wins, wants 20 to 60%.
  - The Hourglass on Medium: the card-follower and the careful player win at least 9 in 10, at worst about 40 to 75% down. The Hourglass, Medium, L19rite, Card-follower: wins 88%, wants at least 90%.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The gate is one fight: the Hourglass in its three parts.
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A18**: arriving with nothing carried (the baked arrival): level 18, the altar the lands before left. Level 18, 1665 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Splintered shards, Briar crowns, 4 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Hourglass only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 5, Kore 4.
- **L19**: the desert's short way, the moment level 19 comes (stops nearest first from the landing: glass-camp-1, town, oasis, glass-camp-2, glass-camp-3, fields, glass-camp-4, burn, glass-camp-5, buried): the finds taken on the way, worn; the altar set with the land's level-19 plan; the Rite of the Glass not done (no Sandglass). Level 19, 1825 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Sun-glass, 19 candles. Worn: Io Glass Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Hourglass only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L19rite**: the same, with the Rite of the Glass done (Sandglass hers for good): what she has when the Hourglass rises. Level 19, 1825 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Sun-glass, 19 candles. Worn: Io Glass Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle, Sandglass; Kore Jest Sparks, Gale Knot, Mirage, Sandglass; great rituals (the Hourglass only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L19best**: every place, camp altar and find of the desert, the Rite of the Glass done, at level 19 just before the great altar, the gear worn where it serves best and the altar set for strength in a fight. Level 19, 1825 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Sun-glass, Glass thorns, An astrolabe, Glass flask, Desert flowers, 19 candles. Worn: Io Glass Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle, Sandglass; Kore Jest Sparks, Gale Knot, Mirage, Sandglass; great rituals (the Hourglass only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights are played with A18, L19 and L19best; the Hourglass with L19rite and L19best (it rises at level 19, after the Rite of the Glass).

## The testers (tests/glass/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against a great beastie what the bar says its part takes (Blade, a spell or her great ritual, and her first spell while it gathers), and Blade when a thread frays; at a gate Lunar Mend when a witch is near half (under 60) or down, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Crescent Blades, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm and the size of its blows: Lunar Mend when a witch is under 55, down, or could fall to the next blow; before a sweep Bramble Cradle, and Mirage to draw the blows when a witch is low; against a great beastie what its part takes, with her strongest spell; keeps a mark, a flame and a moon going once she has them, and sends Envoi where it counts; Blade when a thread frays; in a pack the weakest foe first.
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
| medium | hit 55, sweep 38, sweepEvery 3, gauge 3.6, turnSlow 0.3, turnFor 8, retort false, mend 0, turnEvery 4, turnGauge 0.4 |
| hard | hit 46, sweep 34, sweepEvery 2, gauge 3.1, turnSlow 0.2, turnFor 10, retort true, mend 0, turnEvery 3, turnGauge 0.5, parts [object Object],[object Object],[object Object] |
| crazy | hit 70, sweep 56, sweepEvery 2, gauge 2.5, turnSlow 0.2, turnFor 10, retort true, mend 0, turnEvery 3, turnGauge 0.6 |

## The targets (proposals: docs/balance/glass-targets.json)

- MISSED (3 of 4): Snarls (levels 18 and 19): the card-follower and the careful player always win; against one snarl they are at worst 2 to 20% down (Home Isle's band).
- MISSED (3 of 4): The same against two snarls: 8 to 35% down.
- MISSED (3 of 4): The same against three snarls: 15 to 50% down.
- MET (4 of 4): An hourglass husk: the card-follower and the careful player always win, at worst 10 to 40% down.
- MISSED (3 of 4): A husk with a snarl (the hardest random fight): always won, at worst 20 to 60% down.
- MET (10 of 10): Every random fight with the best kit the desert gives: the card-follower and the careful player always win (no band: the reward for exploring).
- MET (2 of 2): Snarls: the Blade masher wins too (snarls are cut with blades).
- MET (1 of 1): The one-spell player sometimes loses to a husk with a snarl at level 18 (the random tapper mostly runs).
- MET (5 of 5): No random fight is unwinnable on arrival: the careful player wins each at least half the time.
- MET (2 of 2): The Hourglass on Easy: the careful player always wins, at worst about 20 to 55% down.
- MET (2 of 2): The Hourglass on Easy: the card-follower always wins, at worst about 20 to 65% down.
- MET (2 of 2): The Hourglass on Easy: the player who never heals wins most of the time.
- MISSED (3 of 4): The Hourglass on Medium: the card-follower and the careful player win at least 9 in 10, at worst about 40 to 75% down.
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
| A18 | Io | Crescent Blades | Moon | 54 | 54 | 45 |
| A18 | Io | Thornwake | Root | 43 | 43 | 36 |
| A18 | Io | Lunara's Answer | Moon | 697 | 713 | 700 |
| A18 | Kore | Jest Sparks | Hollow | 156 | 158 | 104 |
| A18 | Kore | Gale Knot | Gale | 135 | 139 | 92 |
| A18 | Kore | Sealed Fate | Hollow | 1078 | 1105 | 1085 |
| L19 | Io | Crescent Blades | Moon | 67 | 69 | 56 |
| L19 | Io | Thornwake | Root | 55 | 54 | 45 |
| L19 | Io | Lunara's Answer | Moon | 874 | 872 | 881 |
| L19 | Kore | Jest Sparks | Hollow | 202 | 210 | 136 |
| L19 | Kore | Gale Knot | Gale | 230 | 233 | 155 |
| L19 | Kore | Sealed Fate | Hollow | 1437 | 1398 | 1421 |
| L19rite | Io | Crescent Blades | Moon | 66 | 66 | 57 |
| L19rite | Io | Thornwake | Root | 54 | 55 | 45 |
| L19rite | Io | Lunara's Answer | Moon | 872 | 906 | 864 |
| L19rite | Kore | Jest Sparks | Hollow | 205 | 204 | 134 |
| L19rite | Kore | Gale Knot | Gale | 232 | 232 | 156 |
| L19rite | Kore | Sealed Fate | Hollow | 1398 | 1433 | 1426 |
| L19best | Io | Crescent Blades | Moon | 78 | 77 | 65 |
| L19best | Io | Thornwake | Root | 62 | 62 | 52 |
| L19best | Io | Lunara's Answer | Moon | 995 | 972 | 983 |
| L19best | Kore | Jest Sparks | Hollow | 236 | 234 | 160 |
| L19best | Kore | Gale Knot | Gale | 265 | 263 | 181 |
| L19best | Kore | Sealed Fate | Hollow | 1651 | 1636 | 1625 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A18 | Card-follower | 200/200 | 0 | 0 | 3.2 | 3.2 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| A18 | Blade masher | 200/200 | 0 | 0 | 2.4 | 2.4 | 9 | 3% | 3% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A18 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| A18 | Never heals, never guards | 200/200 | 0 | 0 | 3.2 | 3.2 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| A18 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| A18 | Careful, but never Sandglass | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| A18 | Random tapper | 130/200 | 0 | 70 | 3.9 | 3.9 | 18 | 6% | 5% | 0% | 0.3 | 0.7 | 0 | 8 | Blade 41%, Jest Sparks 27%, Gale Knot 20% |
| A18 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L19 | Card-follower | 200/200 | 0 | 0 | 2.9 | 2.9 | 16 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 25% |
| L19 | Blade masher | 200/200 | 0 | 0 | 1.6 | 1.6 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L19 | One-spell player | 200/200 | 0 | 0 | 2.9 | 2.9 | 15 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| L19 | Never heals, never guards | 200/200 | 0 | 0 | 2.9 | 2.9 | 16 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| L19 | Careful player | 200/200 | 0 | 0 | 2.5 | 2.5 | 14 | 2% | 2% | 0% | 0 | 0 | 0 | 8 | Gale Knot 79%, Crescent Blades 21% |
| L19 | Careful, but never Sandglass | 200/200 | 0 | 0 | 2.5 | 2.5 | 14 | 2% | 2% | 0% | 0 | 0 | 0 | 8 | Gale Knot 78%, Crescent Blades 22% |
| L19 | Random tapper | 148/200 | 0 | 52 | 3.1 | 3.1 | 14 | 3% | 3% | 0% | 0.2 | 0.6 | 0 | 8 | Blade 42%, Jest Sparks 25%, Gale Knot 23% |
| L19 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L19best | Card-follower | 200/200 | 0 | 0 | 2.3 | 2.3 | 12 | 1% | 1% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| L19best | Blade masher | 200/200 | 0 | 0 | 1.4 | 1.4 | 5 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L19best | One-spell player | 200/200 | 0 | 0 | 2.2 | 2.2 | 11 | 1% | 1% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| L19best | Never heals, never guards | 200/200 | 0 | 0 | 2.3 | 2.3 | 12 | 2% | 2% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| L19best | Careful player | 200/200 | 0 | 0 | 2 | 2 | 11 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Gale Knot 82%, Crescent Blades 18% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 2 | 2 | 11 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Gale Knot 82%, Crescent Blades 18% |
| L19best | Random tapper | 150/200 | 0 | 50 | 3.3 | 3.3 | 14 | 2% | 2% | 0% | 0.3 | 0.6 | 0 | 8 | Blade 43%, Jest Sparks 24%, Gale Knot 22% |
| L19best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A18 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.3 | 35 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Crescent Blades 27% |
| A18 | Blade masher | 200/200 | 0 | 0 | 4.8 | 7.3 | 18 | 13% | 13% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A18 | One-spell player | 200/200 | 0 | 0 | 7.1 | 10.4 | 35 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Crescent Blades 28% |
| A18 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.2 | 35 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Crescent Blades 27% |
| A18 | Careful player | 200/200 | 0 | 0 | 7 | 10.2 | 35 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Crescent Blades 27% |
| A18 | Careful, but never Sandglass | 200/200 | 0 | 0 | 7 | 10.3 | 35 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Crescent Blades 27% |
| A18 | Random tapper | 74/200 | 0 | 126 | 6.6 | 9.2 | 32 | 22% | 19% | 0% | 0.6 | 1.2 | 0 | 16 | Blade 36%, Jest Sparks 26%, Gale Knot 25% |
| A18 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L19 | Card-follower | 200/200 | 0 | 0 | 5.7 | 8.6 | 29 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L19 | Blade masher | 200/200 | 0 | 0 | 3.6 | 5.3 | 13 | 7% | 7% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L19 | One-spell player | 200/200 | 0 | 0 | 5.7 | 8.5 | 28 | 17% | 17% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| L19 | Never heals, never guards | 200/200 | 0 | 0 | 5.7 | 8.6 | 29 | 17% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L19 | Careful player | 200/200 | 0 | 0 | 3.5 | 6.6 | 19 | 6% | 6% | 0% | 0 | 0 | 0 | 16 | Gale Knot 86%, Crescent Blades 14% |
| L19 | Careful, but never Sandglass | 200/200 | 0 | 0 | 3.5 | 6.6 | 19 | 7% | 7% | 0% | 0 | 0 | 0 | 16 | Gale Knot 85%, Crescent Blades 15% |
| L19 | Random tapper | 107/200 | 0 | 93 | 5.1 | 7 | 24 | 13% | 11% | 0% | 0.4 | 1 | 0 | 16 | Blade 42%, Gale Knot 30%, Jest Sparks 18% |
| L19 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L19best | Card-follower | 200/200 | 0 | 0 | 4.5 | 6.8 | 23 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Crescent Blades 22% |
| L19best | Blade masher | 200/200 | 0 | 0 | 3 | 4.4 | 11 | 4% | 4% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L19best | One-spell player | 200/200 | 0 | 0 | 4.5 | 6.7 | 22 | 9% | 9% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Crescent Blades 23% |
| L19best | Never heals, never guards | 200/200 | 0 | 0 | 4.5 | 6.9 | 23 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Crescent Blades 22% |
| L19best | Careful player | 200/200 | 0 | 0 | 3.3 | 6.3 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 16 | Gale Knot 86%, Crescent Blades 14% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 3.3 | 6.2 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 16 | Gale Knot 86%, Crescent Blades 14% |
| L19best | Random tapper | 105/200 | 0 | 95 | 5.4 | 7.1 | 24 | 10% | 9% | 0% | 0.3 | 0.8 | 0 | 16 | Blade 37%, Gale Knot 34%, Jest Sparks 18% |
| L19best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A18 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 55 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 70%, Crescent Blades 30% |
| A18 | Blade masher | 200/200 | 0 | 0 | 7.4 | 12.3 | 29 | 29% | 29% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| A18 | One-spell player | 200/200 | 0 | 0 | 10.9 | 17.9 | 55 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 70%, Crescent Blades 30% |
| A18 | Never heals, never guards | 200/200 | 0 | 0 | 10.9 | 17.9 | 55 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 70%, Crescent Blades 30% |
| A18 | Careful player | 200/200 | 0 | 0 | 11 | 17.8 | 56 | 41% | 46% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| A18 | Careful, but never Sandglass | 200/200 | 0 | 0 | 11 | 17.8 | 56 | 40% | 46% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| A18 | Random tapper | 50/200 | 1 | 149 | 8.2 | 12.4 | 43 | 50% | 40% | 3% | 0.6 | 1.5 | 0 | 24 | Blade 38%, Jest Sparks 25%, Gale Knot 22% |
| A18 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L19 | Card-follower | 200/200 | 0 | 0 | 8.5 | 14.1 | 43 | 35% | 35% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| L19 | Blade masher | 200/200 | 0 | 0 | 5.5 | 9.1 | 21 | 18% | 18% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L19 | One-spell player | 200/200 | 0 | 0 | 8.5 | 14.2 | 44 | 36% | 36% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| L19 | Never heals, never guards | 200/200 | 0 | 0 | 8.5 | 14.2 | 44 | 36% | 36% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| L19 | Careful player | 200/200 | 0 | 0 | 3.7 | 7 | 21 | 10% | 10% | 0% | 0 | 0 | 0 | 24 | Gale Knot 90%, Crescent Blades 10% |
| L19 | Careful, but never Sandglass | 200/200 | 0 | 0 | 3.7 | 7.1 | 21 | 11% | 11% | 0% | 0 | 0 | 0 | 24 | Gale Knot 90%, Crescent Blades 10% |
| L19 | Random tapper | 69/200 | 0 | 131 | 5.7 | 8.3 | 28 | 27% | 20% | 0% | 0.4 | 1.1 | 0 | 24 | Gale Knot 37%, Blade 36%, Jest Sparks 18% |
| L19 | Runner | 0/200 | 0 | 200 | 2.3 | 2.3 | 7 | - | 8% | 0% | 0 | 0 | 0 | - |  |
| L19best | Card-follower | 200/200 | 0 | 0 | 6.8 | 11.3 | 34 | 24% | 24% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 78%, Crescent Blades 22% |
| L19best | Blade masher | 200/200 | 0 | 0 | 4.8 | 7.9 | 18 | 14% | 14% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L19best | One-spell player | 200/200 | 0 | 0 | 6.7 | 11.2 | 34 | 23% | 23% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 78%, Crescent Blades 23% |
| L19best | Never heals, never guards | 200/200 | 0 | 0 | 6.9 | 11.6 | 35 | 25% | 25% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 77%, Crescent Blades 23% |
| L19best | Careful player | 200/200 | 0 | 0 | 3.3 | 6.7 | 19 | 10% | 10% | 0% | 0 | 0 | 0 | 24 | Gale Knot 90%, Crescent Blades 10% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 3.3 | 6.5 | 19 | 10% | 10% | 0% | 0 | 0 | 0 | 24 | Gale Knot 90%, Crescent Blades 10% |
| L19best | Random tapper | 99/200 | 0 | 101 | 6.8 | 9.8 | 32 | 21% | 20% | 0% | 0.4 | 1 | 0 | 24 | Gale Knot 42%, Blade 31%, Jest Sparks 17% |
| L19best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## An hourglass husk

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A18 | Card-follower | 200/200 | 0 | 0 | 7.4 | 7.4 | 32 | 23% | 23% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 37%, Crescent Blades 13% |
| A18 | Blade masher | 200/200 | 0 | 0 | 10.1 | 10.1 | 39 | 38% | 38% | 3% | 0 | 0 | 0 | 40 | Blade 100% |
| A18 | One-spell player | 200/200 | 0 | 0 | 13.4 | 13.4 | 65 | 46% | 46% | 6% | 0 | 0 | 0 | 40 | Jest Sparks 76%, Crescent Blades 24% |
| A18 | Never heals, never guards | 200/200 | 0 | 0 | 7.5 | 7.5 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 37%, Crescent Blades 13% |
| A18 | Careful player | 200/200 | 0 | 0 | 7.7 | 7.7 | 35 | 23% | 24% | 0% | 0.3 | 0 | 0 | 40 | Blade 50%, Jest Sparks 38%, Crescent Blades 12% |
| A18 | Careful, but never Sandglass | 200/200 | 0 | 0 | 7.7 | 7.7 | 34 | 23% | 25% | 0% | 0.3 | 0 | 0 | 40 | Blade 50%, Jest Sparks 38%, Crescent Blades 12% |
| A18 | Random tapper | 34/200 | 0 | 166 | 8.7 | 8.7 | 40 | 28% | 20% | 0% | 0.7 | 1.6 | 0 | 40 | Blade 49%, Jest Sparks 22%, Gale Knot 17% |
| A18 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L19 | Card-follower | 200/200 | 0 | 0 | 4.8 | 4.8 | 22 | 17% | 17% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 42%, Crescent Blades 8% |
| L19 | Blade masher | 200/200 | 0 | 0 | 5 | 5 | 18 | 18% | 18% | 0% | 0 | 0 | 0 | 40 | Blade 100% |
| L19 | One-spell player | 200/200 | 0 | 0 | 10.9 | 10.9 | 53 | 40% | 40% | 2% | 0 | 0 | 0 | 40 | Jest Sparks 74%, Crescent Blades 26% |
| L19 | Never heals, never guards | 200/200 | 0 | 0 | 4.8 | 4.8 | 22 | 17% | 17% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 42%, Crescent Blades 8% |
| L19 | Careful player | 200/200 | 0 | 0 | 4.7 | 4.7 | 22 | 10% | 10% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Gale Knot 42%, Crescent Blades 8% |
| L19 | Careful, but never Sandglass | 200/200 | 0 | 0 | 4.7 | 4.7 | 22 | 11% | 11% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Gale Knot 42%, Crescent Blades 8% |
| L19 | Random tapper | 76/200 | 0 | 124 | 7.2 | 7.2 | 32 | 20% | 14% | 0% | 0.6 | 1.2 | 0 | 40 | Blade 51%, Jest Sparks 20%, Gale Knot 20% |
| L19 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L19best | Card-follower | 200/200 | 0 | 0 | 4.5 | 4.5 | 20 | 14% | 15% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 42%, Crescent Blades 8% |
| L19best | Blade masher | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 12% | 12% | 0% | 0 | 0 | 0 | 40 | Blade 100% |
| L19best | One-spell player | 200/200 | 0 | 0 | 9.2 | 9.2 | 46 | 32% | 32% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 78%, Crescent Blades 22% |
| L19best | Never heals, never guards | 200/200 | 0 | 0 | 4.4 | 4.4 | 20 | 14% | 14% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Jest Sparks 42%, Crescent Blades 8% |
| L19best | Careful player | 200/200 | 0 | 0 | 4.6 | 4.6 | 21 | 9% | 9% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Gale Knot 42%, Crescent Blades 8% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 4.7 | 4.7 | 21 | 10% | 10% | 0% | 0 | 0 | 0 | 40 | Blade 50%, Gale Knot 41%, Crescent Blades 9% |
| L19best | Random tapper | 77/200 | 0 | 123 | 7.6 | 7.6 | 33 | 14% | 12% | 0% | 0.6 | 1.2 | 0 | 40 | Blade 53%, Gale Knot 20%, Jest Sparks 18% |
| L19best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## A husk and a snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A18 | Card-follower | 200/200 | 0 | 0 | 11 | 18.5 | 52 | 48% | 48% | 2% | 0 | 0 | 0 | 48 | Jest Sparks 47%, Blade 36%, Crescent Blades 17% |
| A18 | Blade masher | 200/200 | 0 | 0 | 12.7 | 22.9 | 55 | 69% | 69% | 23% | 0 | 0 | 0 | 48 | Blade 100% |
| A18 | One-spell player | 173/200 | 27 | 0 | 16.1 | 29.4 | 90 | 90% | 91% | 63% | 0 | 0 | 0 | 48 | Jest Sparks 79%, Crescent Blades 21% |
| A18 | Never heals, never guards | 200/200 | 0 | 0 | 11.1 | 18.6 | 53 | 49% | 49% | 2% | 0 | 0 | 0 | 48 | Jest Sparks 46%, Blade 36%, Crescent Blades 17% |
| A18 | Careful player | 200/200 | 0 | 0 | 11.7 | 19.1 | 57 | 39% | 54% | 0% | 1.1 | 0 | 0 | 48 | Jest Sparks 50%, Blade 36%, Crescent Blades 14% |
| A18 | Careful, but never Sandglass | 200/200 | 0 | 0 | 11.8 | 19.3 | 58 | 39% | 54% | 0% | 1.1 | 0 | 0 | 48 | Jest Sparks 50%, Blade 36%, Crescent Blades 14% |
| A18 | Random tapper | 33/200 | 2 | 165 | 10.7 | 14.4 | 53 | 43% | 40% | 4% | 0.9 | 1.9 | 0 | 48 | Blade 47%, Jest Sparks 21%, Gale Knot 20% |
| A18 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L19 | Card-follower | 200/200 | 0 | 0 | 7.7 | 12.5 | 37 | 34% | 34% | 0% | 0 | 0 | 0 | 48 | Jest Sparks 50%, Blade 36%, Crescent Blades 14% |
| L19 | Blade masher | 200/200 | 0 | 0 | 6.5 | 11.4 | 25 | 31% | 31% | 0% | 0 | 0 | 0 | 48 | Blade 100% |
| L19 | One-spell player | 200/200 | 0 | 0 | 13.5 | 24.4 | 72 | 72% | 72% | 35% | 0 | 0 | 0 | 48 | Jest Sparks 76%, Crescent Blades 24% |
| L19 | Never heals, never guards | 200/200 | 0 | 0 | 7.7 | 12.5 | 37 | 34% | 34% | 0% | 0 | 0 | 0 | 48 | Jest Sparks 49%, Blade 36%, Crescent Blades 14% |
| L19 | Careful player | 200/200 | 0 | 0 | 5.6 | 10.4 | 27 | 19% | 19% | 0% | 0.1 | 0 | 0 | 48 | Gale Knot 56%, Blade 36%, Crescent Blades 7% |
| L19 | Careful, but never Sandglass | 200/200 | 0 | 0 | 5.7 | 10.7 | 28 | 19% | 19% | 0% | 0.1 | 0 | 0 | 48 | Gale Knot 56%, Blade 36%, Crescent Blades 8% |
| L19 | Random tapper | 58/200 | 0 | 142 | 8.1 | 10.7 | 38 | 28% | 25% | 2% | 0.7 | 1.4 | 0 | 48 | Blade 46%, Gale Knot 28%, Jest Sparks 17% |
| L19 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L19best | Card-follower | 200/200 | 0 | 0 | 6.8 | 11.4 | 33 | 30% | 30% | 0% | 0 | 0 | 0 | 48 | Jest Sparks 50%, Blade 36%, Crescent Blades 13% |
| L19best | Blade masher | 200/200 | 0 | 0 | 5.9 | 10.1 | 23 | 25% | 25% | 0% | 0 | 0 | 0 | 48 | Blade 100% |
| L19best | One-spell player | 200/200 | 0 | 0 | 11.5 | 20.7 | 61 | 59% | 59% | 16% | 0 | 0 | 0 | 48 | Jest Sparks 78%, Crescent Blades 22% |
| L19best | Never heals, never guards | 200/200 | 0 | 0 | 6.8 | 11.3 | 33 | 29% | 30% | 0% | 0 | 0 | 0 | 48 | Jest Sparks 51%, Blade 36%, Crescent Blades 13% |
| L19best | Careful player | 200/200 | 0 | 0 | 4.7 | 9.1 | 23 | 14% | 14% | 0% | 0 | 0 | 0 | 48 | Gale Knot 57%, Blade 36%, Crescent Blades 6% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 4.6 | 9 | 22 | 15% | 15% | 0% | 0 | 0 | 0 | 48 | Gale Knot 57%, Blade 36%, Crescent Blades 6% |
| L19best | Random tapper | 59/200 | 0 | 141 | 8.5 | 11 | 39 | 27% | 23% | 1% | 0.6 | 1.4 | 0 | 48 | Blade 48%, Gale Knot 25%, Jest Sparks 18% |
| L19best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## The Hourglass, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L19rite | Card-follower | 200/200 | 0 | 0 | 27.6 | 27.6 | 132 | 39% | 85% | 0% | 1.9 | 2.2 | 1.6 | 120 | Blade 36%, Jest Sparks 28%, Sealed Fate 19% |
| L19rite | Blade masher | 0/200 | 200 | 0 | 27.2 | 27.2 | 123 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19rite | One-spell player | 0/200 | 200 | 0 | 27.8 | 27.8 | 149 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 24% |
| L19rite | Never heals, never guards | 196/200 | 4 | 0 | 24.9 | 24.9 | 120 | 76% | 76% | 27% | 0 | 0 | 1.6 | 120 | Blade 36%, Jest Sparks 26%, Sealed Fate 18% |
| L19rite | Careful player | 200/200 | 0 | 0 | 28.9 | 28.9 | 135 | 41% | 67% | 0% | 1.2 | 2.7 | 1.7 | 120 | Blade 36%, Gale Knot 28%, Sealed Fate 17% |
| L19rite | Careful, but never Sandglass | 200/200 | 0 | 0 | 24.9 | 24.9 | 126 | 41% | 68% | 0% | 1.2 | 3 | 1.7 | 120 | Blade 36%, Gale Knot 27%, Sealed Fate 16% |
| L19rite | Random tapper | 196/200 | 4 | 0 | 36.6 | 36.6 | 182 | 44% | 80% | 5% | 2.8 | 6.1 | 4.9 | 120 | Sealed Fate 44%, Lunara's Answer 23%, Blade 20% |
| L19rite | Runner | 0/200 | 200 | 0 | 27.7 | 27.7 | 149 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 24% |
| L19best | Card-follower | 200/200 | 0 | 0 | 22.8 | 22.8 | 110 | 37% | 67% | 0% | 1.5 | 0.8 | 1.5 | 120 | Blade 36%, Jest Sparks 28%, Sealed Fate 18% |
| L19best | Blade masher | 0/200 | 200 | 0 | 27.8 | 27.8 | 125 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19best | One-spell player | 0/200 | 200 | 0 | 28.3 | 28.3 | 152 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 24% |
| L19best | Never heals, never guards | 200/200 | 0 | 0 | 21.7 | 21.7 | 105 | 64% | 64% | 12% | 0 | 0 | 1.5 | 120 | Blade 36%, Jest Sparks 25%, Sealed Fate 17% |
| L19best | Careful player | 200/200 | 0 | 0 | 24.5 | 24.5 | 114 | 37% | 53% | 0% | 1.3 | 2.2 | 1.5 | 120 | Blade 36%, Gale Knot 28%, Sealed Fate 18% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 21.3 | 21.3 | 109 | 38% | 55% | 0% | 1 | 2.6 | 1.7 | 120 | Blade 36%, Gale Knot 28%, Lunara's Answer 15% |
| L19best | Random tapper | 197/200 | 3 | 0 | 32 | 32 | 159 | 40% | 66% | 5% | 2.3 | 5.6 | 4.1 | 120 | Sealed Fate 42%, Blade 23%, Lunara's Answer 22% |
| L19best | Runner | 0/200 | 200 | 0 | 28.3 | 28.3 | 151 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 24% |

## The Hourglass, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L19rite | Card-follower | 176/200 | 24 | 0 | 31 | 31 | 150 | 58% | 274% | 17% | 6 | 4.1 | 1.2 | 120 | Blade 38%, Jest Sparks 30%, Sealed Fate 23% |
| L19rite | Blade masher | 0/200 | 200 | 0 | 10.6 | 10.6 | 49 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19rite | One-spell player | 0/200 | 200 | 0 | 10.9 | 10.9 | 60 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Crescent Blades 23% |
| L19rite | Never heals, never guards | 0/200 | 200 | 0 | 11.8 | 11.8 | 58 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 70%, Jest Sparks 24%, Crescent Blades 6% |
| L19rite | Careful player | 193/200 | 7 | 0 | 34 | 34 | 162 | 54% | 195% | 4% | 4.4 | 4.5 | 1.5 | 120 | Blade 36%, Gale Knot 28%, Sealed Fate 20% |
| L19rite | Careful, but never Sandglass | 168/200 | 2 | 0 | 42.4 | 42.4 | 274 | 59% | 196% | 18% | 4.1 | 19.6 | 1.3 | 120 | Blade 38%, Gale Knot 29%, Sealed Fate 18% |
| L19rite | Random tapper | 27/200 | 173 | 0 | 21.2 | 21.2 | 118 | 77% | 140% | 91% | 1.4 | 3.6 | 2.7 | 120 | Sealed Fate 40%, Blade 28%, Lunara's Answer 17% |
| L19rite | Runner | 0/200 | 200 | 0 | 11 | 11 | 60 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Crescent Blades 25% |
| L19best | Card-follower | 200/200 | 0 | 0 | 28 | 28 | 135 | 54% | 228% | 0% | 5.6 | 3.4 | 1.2 | 120 | Blade 36%, Jest Sparks 31%, Sealed Fate 24% |
| L19best | Blade masher | 0/200 | 200 | 0 | 11.7 | 11.7 | 54 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19best | One-spell player | 0/200 | 200 | 0 | 12.1 | 12.1 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Crescent Blades 23% |
| L19best | Never heals, never guards | 0/200 | 200 | 0 | 13.4 | 13.4 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 61%, Jest Sparks 31%, Crescent Blades 8% |
| L19best | Careful player | 200/200 | 0 | 0 | 29 | 29 | 138 | 51% | 165% | 0% | 3.9 | 3.3 | 1.3 | 120 | Blade 36%, Gale Knot 28%, Sealed Fate 21% |
| L19best | Careful, but never Sandglass | 200/200 | 0 | 0 | 25.7 | 25.7 | 133 | 56% | 173% | 0% | 4 | 4 | 1.4 | 120 | Blade 36%, Gale Knot 29%, Sealed Fate 20% |
| L19best | Random tapper | 38/200 | 162 | 0 | 22.1 | 22.1 | 122 | 73% | 137% | 85% | 1.4 | 3.7 | 2.7 | 120 | Sealed Fate 38%, Blade 28%, Lunara's Answer 17% |
| L19best | Runner | 0/200 | 200 | 0 | 12.2 | 12.2 | 68 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Crescent Blades 22% |

## The Hourglass, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L19rite | Card-follower | 76/200 | 123 | 0 | 24.8 | 24.8 | 168 | 64% | 355% | 67% | 6.8 | 0 | 0.6 | 120 | Blade 53%, Jest Sparks 26%, Sealed Fate 17% |
| L19rite | Blade masher | 0/200 | 200 | 0 | 7 | 7 | 43 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19rite | One-spell player | 0/200 | 200 | 0 | 7.3 | 7.3 | 53 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Crescent Blades 25% |
| L19rite | Never heals, never guards | 0/200 | 200 | 0 | 7.4 | 7.4 | 45 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 94%, Jest Sparks 6%, Crescent Blades 0% |
| L19rite | Careful player | 170/200 | 30 | 0 | 47.1 | 47.1 | 264 | 52% | 420% | 17% | 9 | 6.3 | 1.4 | 120 | Blade 38%, Gale Knot 30%, Sealed Fate 21% |
| L19rite | Careful, but never Sandglass | 37/200 | 163 | 0 | 27.6 | 27.6 | 218 | 69% | 422% | 84% | 7.5 | 8.1 | 0.3 | 120 | Blade 63%, Gale Knot 24%, Sealed Fate 9% |
| L19rite | Random tapper | 0/200 | 200 | 0 | 11.9 | 11.9 | 86 | - | 119% | 100% | 0.7 | 2 | 1.6 | - | Sealed Fate 41%, Blade 35%, Lunara's Answer 16% |
| L19rite | Runner | 0/200 | 200 | 0 | 7.2 | 7.2 | 52 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Crescent Blades 26% |
| L19best | Card-follower | 176/200 | 24 | 0 | 33.1 | 33.1 | 222 | 56% | 447% | 13% | 9.8 | 1 | 1.2 | 120 | Blade 38%, Jest Sparks 32%, Sealed Fate 24% |
| L19best | Blade masher | 0/200 | 200 | 0 | 8.4 | 8.4 | 52 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19best | One-spell player | 0/200 | 200 | 0 | 8.8 | 8.8 | 63 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Crescent Blades 25% |
| L19best | Never heals, never guards | 0/200 | 200 | 0 | 11.7 | 11.7 | 65 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 73%, Jest Sparks 22%, Crescent Blades 5% |
| L19best | Careful player | 189/200 | 11 | 0 | 42.7 | 42.7 | 240 | 53% | 370% | 7% | 8.3 | 5.7 | 1.3 | 120 | Blade 36%, Gale Knot 30%, Sealed Fate 23% |
| L19best | Careful, but never Sandglass | 160/200 | 39 | 0 | 38 | 38 | 297 | 69% | 566% | 22% | 11.6 | 8.9 | 1.1 | 120 | Blade 40%, Gale Knot 31%, Sealed Fate 23% |
| L19best | Random tapper | 1/200 | 199 | 0 | 14.2 | 14.2 | 103 | 82% | 136% | 100% | 1.1 | 2.5 | 1.8 | 120 | Sealed Fate 37%, Blade 35%, Lunara's Answer 17% |
| L19best | Runner | 0/200 | 200 | 0 | 8.8 | 8.8 | 63 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 24% |

## The Hourglass, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L19rite | Card-follower | 0/200 | 200 | 0 | 7.1 | 7.1 | 45 | - | 175% | 100% | 1.9 | 0 | 0 | - | Blade 99%, Jest Sparks 1% |
| L19rite | Blade masher | 0/200 | 200 | 0 | 4.8 | 4.8 | 25 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19rite | One-spell player | 0/200 | 200 | 0 | 4.8 | 4.8 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Crescent Blades 23% |
| L19rite | Never heals, never guards | 0/200 | 200 | 0 | 5.2 | 5.2 | 26 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 99%, Jest Sparks 1%, Crescent Blades 0% |
| L19rite | Careful player | 0/200 | 200 | 0 | 13 | 13 | 84 | - | 243% | 100% | 3.3 | 3.1 | 0 | - | Blade 94%, Gale Knot 5%, Bramble Cradle thorns 1% |
| L19rite | Careful, but never Sandglass | 0/200 | 200 | 0 | 6.2 | 6.2 | 50 | - | 148% | 100% | 1.2 | 2.2 | 0 | - | Blade 100%, Bramble Cradle thorns 0% |
| L19rite | Random tapper | 0/200 | 200 | 0 | 5.8 | 5.8 | 41 | - | 106% | 100% | 0.3 | 0.9 | 0.9 | - | Sealed Fate 44%, Blade 33%, Lunara's Answer 18% |
| L19rite | Runner | 0/200 | 200 | 0 | 4.7 | 4.7 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Crescent Blades 22% |
| L19best | Card-follower | 0/200 | 200 | 0 | 9.2 | 9.2 | 61 | - | 225% | 100% | 2.9 | 0 | 0 | - | Blade 93%, Jest Sparks 7%, Crescent Blades 0% |
| L19best | Blade masher | 0/200 | 200 | 0 | 4.8 | 4.8 | 26 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L19best | One-spell player | 0/200 | 200 | 0 | 5 | 5 | 34 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 24% |
| L19best | Never heals, never guards | 0/200 | 200 | 0 | 5.2 | 5.2 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 95%, Jest Sparks 4%, Crescent Blades 1% |
| L19best | Careful player | 1/200 | 199 | 0 | 15.3 | 15.3 | 99 | 61% | 276% | 100% | 4.1 | 3.6 | 0 | 120 | Blade 87%, Gale Knot 10%, Bramble Cradle thorns 2% |
| L19best | Careful, but never Sandglass | 0/200 | 200 | 0 | 8.6 | 8.6 | 69 | - | 214% | 100% | 2.3 | 3 | 0 | - | Blade 99%, Bramble Cradle thorns 1%, Gale Knot 0% |
| L19best | Random tapper | 0/200 | 200 | 0 | 6.3 | 6.3 | 46 | - | 108% | 100% | 0.4 | 0.9 | 1 | - | Sealed Fate 40%, Blade 34%, Lunara's Answer 20% |
| L19best | Runner | 0/200 | 200 | 0 | 5 | 5 | 34 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 24% |

