# The Red Mesas: the fights, as the virtual play testers found them

To make this report again (about a minute): `node tests/mesas/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/mesas/playtest.mjs --check`.

Made 2026-12-22 00:38 UTC. 161 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 131 s through the same rules file the page uses (`game/mesas/fight_core.js` with the land's table `game/mesas/mesas_fights.json`). **Targets: 143 of 148 met.**

## In plain words

- **Too easy:** 1 snarl at A16: even the Blade masher always wins and is at worst 1% down; 1 snarl at L17: even the Blade masher always wins and is at worst 0% down; 1 snarl at L17best: even the Blade masher always wins and is at worst 0% down; 2 snarls at A16: even the Blade masher always wins and is at worst 11% down; 2 snarls at L17: even the Blade masher always wins and is at worst 7% down; 2 snarls at L17best: even the Blade masher always wins and is at worst 7% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** The Third Sun, Hard at L17: the card-follower, playing the same way every time, wins 56%: luck decides; The Third Sun, Hard at L17best: the card-follower, playing the same way every time, wins 54%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Third Sun flares.)
- **Spells:** never cast by the card-follower or the careful player: Thornwake, Gale Knot. Better than her own bolt: none. (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Third Sun. No foe on the Red Mesas is weak or strong to an element. Brass Flare lands its whole hit on every foe standing.)
- **The Third Sun, won:** The Third Sun, Easy at L17: the careful player 200, the card-follower 200 of 200; The Third Sun, Easy at L17best: the careful player 200, the card-follower 200 of 200; The Third Sun, Medium at L17: the careful player 200, the card-follower 200 of 200; The Third Sun, Medium at L17best: the careful player 200, the card-follower 200 of 200; The Third Sun, Hard at L17: the careful player 190, the card-follower 111 of 200; The Third Sun, Hard at L17best: the careful player 190, the card-follower 107 of 200; The Third Sun, Crazy at L17: the careful player 0, the card-follower 0 of 200; The Third Sun, Crazy at L17best: the careful player 5, the card-follower 0 of 200.
- **Targets missed (5):**
  - The Third Sun on Crazy: the careful player wins rarely, about 1 to 6 in 100 (bosses.json crazyGrowth's line for land 9 is about 2 in 100 with the best kit). The Third Sun, Crazy, L17, Careful player: wins 0%, wants at least 1%.
  - The Third Sun, every setting: nobody wins it in fewer than about 14 turns (a great Gnaw in three parts; Home Isle's one boss asks 8, Mirrormere's three in a row 24). The Third Sun, Easy, L17, Random tapper: won once in 10 turns, wants at least 14.
  - The Third Sun, every setting: nobody wins it in fewer than about 14 turns (a great Gnaw in three parts; Home Isle's one boss asks 8, Mirrormere's three in a row 24). The Third Sun, Easy, L17best, Random tapper: won once in 12 turns, wants at least 14.
  - The Third Sun, every setting: nobody wins it in fewer than about 14 turns (a great Gnaw in three parts; Home Isle's one boss asks 8, Mirrormere's three in a row 24). The Third Sun, Medium, L17, Random tapper: won once in 13 turns, wants at least 14.
  - The Third Sun, every setting: nobody wins it in fewer than about 14 turns (a great Gnaw in three parts; Home Isle's one boss asks 8, Mirrormere's three in a row 24). The Third Sun, Medium, L17best, Random tapper: won once in 11 turns, wants at least 14.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The gate is the Third Sun alone (the level plan gives the Red Mesas no sub-bosses).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A16**: arriving from Mirrormere and the lands between: level 16, the altar the arrival left. Level 16, 1430 XP. Altar: Heron skull, Lilac blossom, Basket of yarn, Potion bottle, Splintered shards, Pearls, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Water lilies, Lily-pad jar, 16 candles. Worn: Io Tide Crescent, Leather Bracers, Silver Thimble, Reed Necklace; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Third Sun only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **L17**: the moment level 17 comes on a short way: the Sun-Bronze Knife worn, the Turquoise and the Cattle skull carried, the altar set with the land's level-17 plan, the Rite of Echoes not done. Level 17, 1665 XP. Altar: Heron skull, Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Turquoise, Cattle skull, 17 candles. Worn: Io Tide Crescent, Leather Bracers, Silver Thimble, Reed Necklace; Kore Sun-Bronze Knife. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage, Hollowmark; great rituals (the Third Sun only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 8, Kore 7.
- **L17best**: every place, camp altar and find of the Red Mesas, the Rite of Echoes done, at level 17 just before the great altar, the gear worn where it serves best and the altar set for strength in a fight. Level 17, 1665 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Turquoise, Cattle skull, 17 candles. Worn: Io Tide Crescent, Leather Bracers, Silver Thimble, Reed Necklace; Kore Sun-Bronze Knife. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage, Hollowmark; great rituals (the Third Sun only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 8, Kore 7.

Random fights are played with all three kits; the Third Sun with L17 and L17best (it rises at level 17).

## The testers (tests/mesas/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against a great beastie what the bar says its part takes (Blade, a spell or her great ritual, and her first spell while it gathers), and Blade when a thread frays; at a gate Lunar Mend when a witch is near half (under 60) or down, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Crescent Blades, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm and the size of its blows: Lunar Mend when a witch is under 55, down, or could fall to the next blow; before a sweep Bramble Cradle, and Mirage to draw the blows when a witch is low; against a great beastie what its part takes, with her strongest spell; keeps a mark, a flame and a moon going once she has them, and sends Envoi where it counts; Blade when a thread frays; in a pack the weakest foe first.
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
| hard | hit 99, sweep 81, sweepEvery 2, gauge 3.2, retort true, mend 0 |
| crazy | hit 120, sweep 100, sweepEvery 2, gauge 2.6, retort true, mend 0 |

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
- MISSED (1 of 2): The Third Sun on Crazy: the careful player wins rarely, about 1 to 6 in 100 (bosses.json crazyGrowth's line for land 9 is about 2 in 100 with the best kit).
- MET (8 of 8): The Third Sun on Crazy: the card-follower and the others essentially never win.
- MET (8 of 8): The Third Sun, every setting: the Blade masher never wins (its wrap and its bronze disc barely feel a blade).
- MET (16 of 16): The Third Sun, every setting: the one-spell player never wins (the threads and the disc barely feel her bolt).
- MISSED (52 of 56): The Third Sun, every setting: nobody wins it in fewer than about 14 turns (a great Gnaw in three parts; Home Isle's one boss asks 8, Mirrormere's three in a row 24).

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a mirror husk | To the Third Sun (before its part's share) |
|---|---|---|---|---|---|---|
| A16 | Io | Crescent Blades | Moon | 95 | 77 | 78 |
| A16 | Io | Thornwake | Root | 58 | 48 | 48 |
| A16 | Io | Lunara's Answer | Moon | 942 | 909 | 918 |
| A16 | Kore | Jest Sparks | Hollow | 221 | 146 | 148 |
| A16 | Kore | Gale Knot | Gale | 193 | 128 | 129 |
| A16 | Kore | Sealed Fate | Hollow | 1532 | 1543 | 1526 |
| L17 | Io | Crescent Blades | Moon | 123 | 106 | 103 |
| L17 | Io | Thornwake | Root | 68 | 58 | 57 |
| L17 | Io | Lunara's Answer | Moon | 1133 | 1102 | 1089 |
| L17 | Kore | Jest Sparks | Hollow | 267 | 177 | 178 |
| L17 | Kore | Gale Knot | Gale | 233 | 156 | 154 |
| L17 | Kore | Hollowmark | Hollow | 85 | 57 | 57 |
| L17 | Kore | Sealed Fate | Hollow | 1848 | 1851 | 1823 |
| L17best | Io | Crescent Blades | Moon | 122 | 104 | 103 |
| L17best | Io | Thornwake | Root | 70 | 57 | 56 |
| L17best | Io | Lunara's Answer | Moon | 1121 | 1114 | 1117 |
| L17best | Kore | Jest Sparks | Hollow | 265 | 178 | 179 |
| L17best | Kore | Gale Knot | Gale | 230 | 154 | 157 |
| L17best | Kore | Hollowmark | Hollow | 86 | 57 | 56 |
| L17best | Kore | Sealed Fate | Hollow | 1867 | 1903 | 1851 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A16 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| A16 | Blade masher | 200/200 | 0 | 0 | 2.3 | 2.3 | 7 | 1% | 2% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A16 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| A16 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| A16 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| A16 | Random tapper | 133/200 | 0 | 67 | 4 | 4 | 18 | 6% | 5% | 0% | 0.3 | 0.7 | 0 | 8 | Blade 42%, Jest Sparks 26%, Gale Knot 19% |
| A16 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L17 | Card-follower | 200/200 | 0 | 0 | 3 | 3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| L17 | Blade masher | 200/200 | 0 | 0 | 1.7 | 1.7 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L17 | One-spell player | 200/200 | 0 | 0 | 3 | 3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 69%, Crescent Blades 31% |
| L17 | Never heals, never guards | 200/200 | 0 | 0 | 3 | 3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 69%, Crescent Blades 31% |
| L17 | Careful player | 200/200 | 0 | 0 | 3 | 3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 69%, Crescent Blades 31% |
| L17 | Random tapper | 143/200 | 0 | 57 | 3.7 | 3.7 | 17 | 5% | 4% | 0% | 0.3 | 0.7 | 0 | 8 | Blade 43%, Jest Sparks 19%, Gale Knot 17% |
| L17 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L17best | Card-follower | 200/200 | 0 | 0 | 3 | 3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 69%, Crescent Blades 31% |
| L17best | Blade masher | 200/200 | 0 | 0 | 1.7 | 1.7 | 5 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L17best | One-spell player | 200/200 | 0 | 0 | 3 | 3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 69%, Crescent Blades 31% |
| L17best | Never heals, never guards | 200/200 | 0 | 0 | 3 | 3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 69%, Crescent Blades 31% |
| L17best | Careful player | 200/200 | 0 | 0 | 3 | 3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| L17best | Random tapper | 148/200 | 0 | 52 | 3.1 | 3.1 | 15 | 4% | 4% | 0% | 0.2 | 0.5 | 0 | 8 | Blade 48%, Jest Sparks 17%, Gale Knot 16% |
| L17best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A16 | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 24% | 24% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| A16 | Blade masher | 200/200 | 0 | 0 | 4.6 | 6.8 | 16 | 11% | 11% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A16 | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 24% | 24% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| A16 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 24% | 24% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| A16 | Careful player | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 24% | 24% | 0% | 0.1 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| A16 | Random tapper | 70/200 | 0 | 130 | 6.5 | 9.2 | 31 | 25% | 22% | 1% | 0.5 | 1.1 | 0 | 16 | Blade 41%, Gale Knot 24%, Jest Sparks 22% |
| A16 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L17 | Card-follower | 200/200 | 0 | 0 | 5.2 | 8.4 | 27 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 64%, Crescent Blades 36% |
| L17 | Blade masher | 200/200 | 0 | 0 | 3.4 | 5 | 12 | 7% | 7% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L17 | One-spell player | 200/200 | 0 | 0 | 5.3 | 8.4 | 28 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 64%, Crescent Blades 36% |
| L17 | Never heals, never guards | 200/200 | 0 | 0 | 5.3 | 8.4 | 28 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 65%, Crescent Blades 35% |
| L17 | Careful player | 200/200 | 0 | 0 | 5.3 | 8.5 | 28 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 64%, Crescent Blades 36% |
| L17 | Random tapper | 103/200 | 0 | 97 | 5.8 | 8.1 | 28 | 20% | 17% | 0% | 0.4 | 0.9 | 0 | 16 | Blade 42%, Jest Sparks 19%, Gale Knot 17% |
| L17 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L17best | Card-follower | 200/200 | 0 | 0 | 5.3 | 8.4 | 28 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 64%, Crescent Blades 36% |
| L17best | Blade masher | 200/200 | 0 | 0 | 3.4 | 5.1 | 13 | 7% | 7% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L17best | One-spell player | 200/200 | 0 | 0 | 5.2 | 8.4 | 27 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 65%, Crescent Blades 36% |
| L17best | Never heals, never guards | 200/200 | 0 | 0 | 5.3 | 8.5 | 28 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 64%, Crescent Blades 36% |
| L17best | Careful player | 200/200 | 0 | 0 | 5.2 | 8.3 | 27 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 65%, Crescent Blades 35% |
| L17best | Random tapper | 92/200 | 0 | 108 | 5.9 | 8.3 | 29 | 21% | 18% | 0% | 0.4 | 1.1 | 0 | 16 | Blade 41%, Jest Sparks 19%, Gale Knot 16% |
| L17best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A16 | Card-follower | 200/200 | 0 | 0 | 10.9 | 18 | 57 | 51% | 51% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 66%, Crescent Blades 34% |
| A16 | Blade masher | 200/200 | 0 | 0 | 6.8 | 11.4 | 27 | 28% | 28% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| A16 | One-spell player | 200/200 | 0 | 0 | 11 | 18 | 57 | 51% | 51% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 65%, Crescent Blades 35% |
| A16 | Never heals, never guards | 200/200 | 0 | 0 | 10.9 | 17.9 | 56 | 51% | 51% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 65%, Crescent Blades 35% |
| A16 | Careful player | 200/200 | 0 | 0 | 11 | 17.5 | 57 | 39% | 51% | 0% | 1.1 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 27% |
| A16 | Random tapper | 49/200 | 3 | 148 | 7.7 | 11.5 | 40 | 53% | 41% | 6% | 0.6 | 1.5 | 0 | 24 | Blade 42%, Jest Sparks 25%, Gale Knot 20% |
| A16 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 7% | 0% | 0 | 0 | 0 | - |  |
| L17 | Card-follower | 200/200 | 0 | 0 | 7 | 12.6 | 38 | 37% | 37% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 58%, Crescent Blades 42% |
| L17 | Blade masher | 200/200 | 0 | 0 | 5.2 | 8.7 | 21 | 20% | 20% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L17 | One-spell player | 200/200 | 0 | 0 | 6.9 | 12.5 | 38 | 37% | 37% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 58%, Crescent Blades 42% |
| L17 | Never heals, never guards | 200/200 | 0 | 0 | 6.9 | 12.4 | 38 | 36% | 36% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 57%, Crescent Blades 43% |
| L17 | Careful player | 200/200 | 0 | 0 | 7.6 | 13 | 41 | 34% | 39% | 0% | 0.5 | 0 | 0 | 24 | Jest Sparks 59%, Crescent Blades 41% |
| L17 | Random tapper | 77/200 | 1 | 122 | 7.6 | 11.4 | 40 | 43% | 38% | 3% | 0.6 | 1.2 | 0 | 24 | Blade 40%, Jest Sparks 17%, Gale Knot 16% |
| L17 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 7 | - | 8% | 1% | 0 | 0 | 0 | - |  |
| L17best | Card-follower | 200/200 | 0 | 0 | 7 | 12.5 | 38 | 36% | 36% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 57%, Crescent Blades 43% |
| L17best | Blade masher | 200/200 | 0 | 0 | 5.3 | 8.7 | 21 | 20% | 20% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L17best | One-spell player | 200/200 | 0 | 0 | 7 | 12.7 | 38 | 37% | 37% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 57%, Crescent Blades 43% |
| L17best | Never heals, never guards | 200/200 | 0 | 0 | 7 | 12.6 | 38 | 37% | 37% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 58%, Crescent Blades 42% |
| L17best | Careful player | 200/200 | 0 | 0 | 7.6 | 13.1 | 41 | 33% | 39% | 0% | 0.5 | 0 | 0 | 24 | Jest Sparks 60%, Crescent Blades 41% |
| L17best | Random tapper | 81/200 | 1 | 118 | 7.6 | 11.4 | 39 | 43% | 36% | 2% | 0.6 | 1.3 | 0 | 24 | Blade 40%, Jest Sparks 18%, Crescent Blades 16% |
| L17best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 6% | 0% | 0 | 0 | 0 | - |  |

## A mirror husk

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A16 | Card-follower | 200/200 | 0 | 0 | 8.8 | 8.8 | 39 | 26% | 26% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| A16 | Blade masher | 200/200 | 0 | 0 | 15.3 | 15.3 | 53 | 48% | 48% | 1% | 0 | 0 | 0 | 16 | Blade 100% |
| A16 | One-spell player | 0/200 | 200 | 0 | 30 | 30 | 146 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 24% |
| A16 | Never heals, never guards | 200/200 | 0 | 0 | 8.9 | 8.9 | 39 | 26% | 26% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| A16 | Careful player | 200/200 | 0 | 0 | 8.9 | 8.9 | 39 | 26% | 26% | 0% | 0.1 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| A16 | Random tapper | 10/200 | 0 | 190 | 9.1 | 9.1 | 39 | 33% | 19% | 0% | 0.7 | 1.7 | 0 | 16 | Gale Knot 31%, Jest Sparks 28%, Blade 20% |
| A16 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L17 | Card-follower | 200/200 | 0 | 0 | 7.3 | 7.3 | 30 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Crescent Blades 21% |
| L17 | Blade masher | 200/200 | 0 | 0 | 11.7 | 11.7 | 41 | 36% | 36% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L17 | One-spell player | 0/200 | 200 | 0 | 29.8 | 29.8 | 145 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |
| L17 | Never heals, never guards | 200/200 | 0 | 0 | 7.2 | 7.2 | 30 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Crescent Blades 20% |
| L17 | Careful player | 200/200 | 0 | 0 | 7.2 | 7.2 | 30 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 81%, Crescent Blades 19% |
| L17 | Random tapper | 21/200 | 0 | 179 | 10 | 10 | 43 | 36% | 22% | 1% | 0.7 | 1.6 | 0 | 16 | Blade 25%, Jest Sparks 23%, Gale Knot 19% |
| L17 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L17best | Card-follower | 200/200 | 0 | 0 | 7.1 | 7.1 | 30 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 81%, Crescent Blades 19% |
| L17best | Blade masher | 200/200 | 0 | 0 | 11.7 | 11.7 | 41 | 36% | 36% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L17best | One-spell player | 0/200 | 200 | 0 | 29.9 | 29.9 | 145 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |
| L17best | Never heals, never guards | 200/200 | 0 | 0 | 7.2 | 7.2 | 30 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 79%, Crescent Blades 21% |
| L17best | Careful player | 200/200 | 0 | 0 | 7.2 | 7.2 | 30 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 81%, Crescent Blades 19% |
| L17best | Random tapper | 27/200 | 0 | 173 | 12.3 | 12.3 | 54 | 37% | 28% | 1% | 0.9 | 2.2 | 0 | 16 | Gale Knot 23%, Blade 21%, Jest Sparks 21% |
| L17best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## A mirror husk and a snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A16 | Card-follower | 200/200 | 0 | 0 | 12.5 | 21.3 | 60 | 59% | 59% | 11% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 30% |
| A16 | Blade masher | 101/200 | 99 | 0 | 16.2 | 31 | 71 | 90% | 95% | 80% | 0 | 0 | 0 | 24 | Blade 100% |
| A16 | One-spell player | 0/200 | 200 | 0 | 15.6 | 31.2 | 88 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 24% |
| A16 | Never heals, never guards | 200/200 | 0 | 0 | 12.4 | 21.2 | 59 | 58% | 58% | 10% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| A16 | Careful player | 200/200 | 0 | 0 | 13 | 21.8 | 63 | 40% | 61% | 0% | 1 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| A16 | Random tapper | 14/200 | 2 | 184 | 9.8 | 13 | 45 | 51% | 34% | 3% | 0.7 | 1.9 | 0 | 24 | Blade 31%, Gale Knot 25%, Jest Sparks 25% |
| A16 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L17 | Card-follower | 200/200 | 0 | 0 | 9.5 | 16.6 | 44 | 41% | 41% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| L17 | Blade masher | 200/200 | 0 | 0 | 13.2 | 25 | 54 | 72% | 72% | 30% | 0 | 0 | 0 | 24 | Blade 100% |
| L17 | One-spell player | 0/200 | 200 | 0 | 19.4 | 31.4 | 104 | - | 100% | 100% | 0 | 0 | 0 | - | Crescent Blades 78%, Jest Sparks 22% |
| L17 | Never heals, never guards | 200/200 | 0 | 0 | 9.5 | 16.6 | 44 | 41% | 41% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| L17 | Careful player | 200/200 | 0 | 0 | 10.3 | 15.4 | 48 | 35% | 41% | 0% | 0.7 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 27% |
| L17 | Random tapper | 17/200 | 5 | 178 | 11 | 14 | 51 | 44% | 38% | 4% | 0.9 | 1.9 | 0 | 24 | Blade 35%, Jest Sparks 20%, Gale Knot 18% |
| L17 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 7 | - | 6% | 1% | 0 | 0 | 0 | - |  |
| L17best | Card-follower | 200/200 | 0 | 0 | 9.5 | 16.7 | 44 | 41% | 42% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| L17best | Blade masher | 198/200 | 2 | 0 | 13.2 | 24.9 | 54 | 71% | 72% | 26% | 0 | 0 | 0 | 24 | Blade 100% |
| L17best | One-spell player | 0/200 | 200 | 0 | 19.6 | 31.6 | 105 | - | 100% | 100% | 0 | 0 | 0 | - | Crescent Blades 78%, Jest Sparks 22% |
| L17best | Never heals, never guards | 200/200 | 0 | 0 | 9.5 | 16.7 | 44 | 41% | 41% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 74%, Crescent Blades 26% |
| L17best | Careful player | 200/200 | 0 | 0 | 10.4 | 15.5 | 48 | 35% | 42% | 0% | 0.7 | 0 | 0 | 24 | Jest Sparks 72%, Crescent Blades 28% |
| L17best | Random tapper | 19/200 | 2 | 179 | 11.4 | 14.7 | 52 | 47% | 38% | 2% | 0.9 | 1.9 | 0 | 24 | Blade 36%, Gale Knot 19%, Jest Sparks 17% |
| L17best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## The Third Sun, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L17 | Card-follower | 200/200 | 0 | 0 | 20.1 | 20.1 | 97 | 35% | 53% | 0% | 1.2 | 1 | 1.5 | 120 | Blade 37%, Jest Sparks 24%, Sealed Fate 18% |
| L17 | Blade masher | 0/200 | 200 | 0 | 35.6 | 35.6 | 147 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17 | One-spell player | 0/200 | 200 | 0 | 35.6 | 35.6 | 182 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L17 | Never heals, never guards | 200/200 | 0 | 0 | 18.9 | 18.9 | 93 | 53% | 53% | 4% | 0 | 0 | 1.8 | 120 | Blade 37%, Jest Sparks 22%, Lunara's Answer 20% |
| L17 | Careful player | 200/200 | 0 | 0 | 22.5 | 22.5 | 111 | 41% | 53% | 0% | 1 | 4 | 1.3 | 120 | Blade 36%, Jest Sparks 19%, Lunara's Answer 17% |
| L17 | Random tapper | 200/200 | 0 | 0 | 30.2 | 30.2 | 154 | 36% | 63% | 1% | 2.6 | 5.2 | 4 | 120 | Sealed Fate 40%, Lunara's Answer 25%, Blade 20% |
| L17 | Runner | 0/200 | 200 | 0 | 35.7 | 35.7 | 182 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L17best | Card-follower | 200/200 | 0 | 0 | 20.1 | 20.1 | 97 | 35% | 53% | 0% | 1.1 | 1 | 1.4 | 120 | Blade 37%, Jest Sparks 24%, Sealed Fate 19% |
| L17best | Blade masher | 0/200 | 200 | 0 | 35.9 | 35.9 | 147 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17best | One-spell player | 0/200 | 200 | 0 | 35.8 | 35.8 | 183 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| L17best | Never heals, never guards | 200/200 | 0 | 0 | 18.9 | 18.9 | 93 | 53% | 53% | 2% | 0 | 0 | 1.8 | 120 | Blade 37%, Jest Sparks 22%, Lunara's Answer 19% |
| L17best | Careful player | 200/200 | 0 | 0 | 22.5 | 22.5 | 111 | 41% | 53% | 0% | 1 | 3.9 | 1.3 | 120 | Blade 36%, Jest Sparks 20%, Lunara's Answer 18% |
| L17best | Random tapper | 197/200 | 3 | 0 | 29.8 | 29.8 | 152 | 34% | 63% | 3% | 2.7 | 5.1 | 4 | 120 | Sealed Fate 40%, Lunara's Answer 27%, Blade 20% |
| L17best | Runner | 0/200 | 200 | 0 | 35.8 | 35.8 | 182 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |

## The Third Sun, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L17 | Card-follower | 200/200 | 0 | 0 | 22.4 | 22.4 | 111 | 44% | 170% | 0% | 4.3 | 1.4 | 1.4 | 120 | Blade 37%, Jest Sparks 27%, Sealed Fate 19% |
| L17 | Blade masher | 0/200 | 200 | 0 | 12.6 | 12.6 | 53 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17 | One-spell player | 0/200 | 200 | 0 | 12.6 | 12.6 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| L17 | Never heals, never guards | 0/200 | 200 | 0 | 12.7 | 12.7 | 63 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 61%, Jest Sparks 27%, Crescent Blades 12% |
| L17 | Careful player | 200/200 | 0 | 0 | 25.5 | 25.5 | 128 | 49% | 151% | 0% | 2.9 | 4.9 | 1.3 | 120 | Blade 36%, Jest Sparks 19%, Lunara's Answer 18% |
| L17 | Random tapper | 36/200 | 164 | 0 | 18.9 | 18.9 | 108 | 72% | 127% | 91% | 1.2 | 3.3 | 2.6 | 120 | Sealed Fate 40%, Blade 25%, Lunara's Answer 20% |
| L17 | Runner | 0/200 | 200 | 0 | 12.5 | 12.5 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| L17best | Card-follower | 200/200 | 0 | 0 | 22.5 | 22.5 | 111 | 44% | 171% | 0% | 4.4 | 1.4 | 1.4 | 120 | Blade 37%, Jest Sparks 27%, Sealed Fate 18% |
| L17best | Blade masher | 0/200 | 200 | 0 | 12.6 | 12.6 | 53 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17best | One-spell player | 0/200 | 200 | 0 | 12.6 | 12.6 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| L17best | Never heals, never guards | 0/200 | 200 | 0 | 12.6 | 12.6 | 62 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 61%, Jest Sparks 27%, Crescent Blades 12% |
| L17best | Careful player | 200/200 | 0 | 0 | 25.4 | 25.4 | 128 | 49% | 151% | 0% | 3 | 4.9 | 1.4 | 120 | Blade 36%, Lunara's Answer 20%, Jest Sparks 20% |
| L17best | Random tapper | 54/200 | 146 | 0 | 20.9 | 20.9 | 116 | 70% | 135% | 86% | 1.7 | 3.7 | 2.6 | 120 | Sealed Fate 37%, Blade 27%, Lunara's Answer 20% |
| L17best | Runner | 0/200 | 200 | 0 | 12.6 | 12.6 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |

## The Third Sun, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L17 | Card-follower | 111/200 | 89 | 0 | 52 | 52 | 353 | 90% | 1461% | 99% | 36.5 | 0 | 1.1 | 120 | Blade 48%, Crescent Blades 23%, Lunara's Answer 19% |
| L17 | Blade masher | 0/200 | 200 | 0 | 5 | 5 | 21 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17 | One-spell player | 0/200 | 200 | 0 | 5 | 5 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 63%, Crescent Blades 37% |
| L17 | Never heals, never guards | 0/200 | 200 | 0 | 5 | 5 | 21 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100%, Jest Sparks 0%, Crescent Blades 0% |
| L17 | Careful player | 190/200 | 0 | 0 | 44.9 | 44.9 | 233 | 60% | 506% | 13% | 10.9 | 15.9 | 1 | 120 | Blade 37%, Sealed Fate 27%, Jest Sparks 19% |
| L17 | Random tapper | 0/200 | 200 | 0 | 7.2 | 7.2 | 45 | - | 113% | 100% | 0.5 | 1.3 | 1.1 | - | Sealed Fate 39%, Blade 33%, Lunara's Answer 21% |
| L17 | Runner | 0/200 | 200 | 0 | 5 | 5 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 64%, Crescent Blades 37% |
| L17best | Card-follower | 107/200 | 93 | 0 | 52.7 | 52.7 | 359 | 90% | 1485% | 99% | 37.1 | 0 | 1.1 | 120 | Blade 48%, Crescent Blades 23%, Lunara's Answer 20% |
| L17best | Blade masher | 0/200 | 200 | 0 | 5 | 5 | 21 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17best | One-spell player | 0/200 | 200 | 0 | 5 | 5 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 64%, Crescent Blades 36% |
| L17best | Never heals, never guards | 0/200 | 200 | 0 | 5 | 5 | 21 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100%, Crescent Blades 0% |
| L17best | Careful player | 190/200 | 0 | 0 | 44.7 | 44.7 | 231 | 60% | 497% | 12% | 10.7 | 15.7 | 1 | 120 | Blade 37%, Sealed Fate 27%, Jest Sparks 19% |
| L17best | Random tapper | 0/200 | 200 | 0 | 7 | 7 | 44 | - | 114% | 100% | 0.5 | 1.1 | 1 | - | Blade 36%, Sealed Fate 35%, Lunara's Answer 21% |
| L17best | Runner | 0/200 | 200 | 0 | 5 | 5 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 64%, Crescent Blades 36% |

## The Third Sun, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L17 | Card-follower | 0/200 | 200 | 0 | 4.8 | 4.8 | 25 | - | 144% | 100% | 1 | 0 | 0 | - | Blade 100% |
| L17 | Blade masher | 0/200 | 200 | 0 | 4 | 4 | 19 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17 | One-spell player | 0/200 | 200 | 0 | 3.9 | 3.9 | 25 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L17 | Never heals, never guards | 0/200 | 200 | 0 | 4 | 4 | 19 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17 | Careful player | 0/200 | 106 | 0 | 62.6 | 62.6 | 442 | - | 251% | 100% | 2.9 | 54.6 | 0 | - | Blade 89%, Bramble Cradle thorns 4%, Hollowmark 3% |
| L17 | Random tapper | 0/200 | 200 | 0 | 4.8 | 4.8 | 32 | - | 108% | 100% | 0.4 | 0.9 | 0.7 | - | Sealed Fate 43%, Blade 34%, Lunara's Answer 17% |
| L17 | Runner | 0/200 | 200 | 0 | 3.9 | 3.9 | 24 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L17best | Card-follower | 0/200 | 200 | 0 | 5 | 5 | 26 | - | 151% | 100% | 1.2 | 0 | 0 | - | Blade 100% |
| L17best | Blade masher | 0/200 | 200 | 0 | 4 | 4 | 19 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17best | One-spell player | 0/200 | 200 | 0 | 4 | 4 | 25 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L17best | Never heals, never guards | 0/200 | 200 | 0 | 4 | 4 | 19 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L17best | Careful player | 5/200 | 109 | 0 | 60 | 60 | 416 | 72% | 290% | 99% | 3.7 | 50.6 | 0 | 120 | Blade 81%, Bramble Cradle thorns 5%, Hollowmark 4% |
| L17best | Random tapper | 0/200 | 200 | 0 | 4.7 | 4.7 | 31 | - | 104% | 100% | 0.3 | 0.8 | 0.6 | - | Sealed Fate 46%, Blade 32%, Lunara's Answer 16% |
| L17best | Runner | 0/200 | 200 | 0 | 4 | 4 | 25 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |

