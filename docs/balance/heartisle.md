# The Heartisle: the fights, as the virtual play testers found them

To make this report again (about 20 seconds): `node tests/heartisle/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/heartisle/playtest.mjs --check`.

Made 2026-12-14 20:19 UTC. 140 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 64 s through the same rules file the page uses (`game/heartisle/fight_core.js` with the land's table `game/heartisle/heart_fights.json`). **Targets: 144 of 144 met.**

## In plain words

- **Too easy:** 1 snarl at R20: even the Blade masher always wins and is at worst 0% down; 1 snarl at B20: even the Blade masher always wins and is at worst 0% down; 2 snarls at R20: even the Blade masher always wins and is at worst 9% down; 2 snarls at B20: even the Blade masher always wins and is at worst 8% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; Kore's Hollow Scythe makes her Blade strong against snarls.)
- **Too hard:** none found.
- **Decided by luck:** 3 snarls at R20: the card-follower, playing the same way every time, wins 82%: luck decides; 3 snarls at B20: the card-follower, playing the same way every time, wins 83%: luck decides; The final fight, Hard at R20: the card-follower, playing the same way every time, wins 51%: luck decides; The final fight, Hard at B20: the card-follower, playing the same way every time, wins 51%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Cold Heart gnaws the root.)
- **Spells:** never cast by the card-follower or the careful player: Undertow, Gale Knot. Better than her own bolt: Io's Crescent Blades at A20 (114 to a snarl against Starbolt's 79); Io's Undertow at A20 (101 to a snarl against Starbolt's 79); Io's Crescent Blades at R20 (114 to a snarl against Starbolt's 77); Io's Undertow at R20 (103 to a snarl against Starbolt's 77); Io's Crescent Blades at B20 (114 to a snarl against Starbolt's 77); Io's Undertow at B20 (101 to a snarl against Starbolt's 77). (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Cold Heart. No foe on the Heartisle is weak or strong to an element.)
- **The final fight, setting by setting:** The final fight, Easy at R20: the careful player wins 200 of 200 (0 still going after 15 minutes of fight time), the card-follower 200; The final fight, Easy at B20: the careful player wins 200 of 200 (0 still going after 15 minutes of fight time), the card-follower 200; The final fight, Medium at R20: the careful player wins 200 of 200 (0 still going after 15 minutes of fight time), the card-follower 197; The final fight, Medium at B20: the careful player wins 200 of 200 (0 still going after 15 minutes of fight time), the card-follower 196; The final fight, Hard at R20: the careful player wins 200 of 200 (0 still going after 15 minutes of fight time), the card-follower 101; The final fight, Hard at B20: the careful player wins 200 of 200 (0 still going after 15 minutes of fight time), the card-follower 101; The final fight, Crazy at R20: the careful player wins 3 of 200 (56 still going after 15 minutes of fight time), the card-follower 0; The final fight, Crazy at B20: the careful player wins 3 of 200 (52 still going after 15 minutes of fight time), the card-follower 0.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The last gate is one fight (the Cold Heart in its three parts), with no Run; a fight still going after 15 minutes of fight time counts as not won (the careful player sometimes holds on, healing, without cutting it).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A20**: arriving on the Heartisle: level 20, the altar the last land left, the old blades worn. Level 20, 620 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, 20 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Cold Heart only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **R20**: the shortest way to the last gate: the First Crescent and the Hollow Scythe taken and worn, the Rite of Ten Roots done, the arriving altar. Level 20, 620 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, 20 candles. Worn: Io First Crescent, Leather Bracers, Silver Thimble; Kore Hollow Scythe. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Heartfire Cut, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Cold Heart only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **B20**: everything of the Heartisle: every place and camp altar, both blades, the star and the ten-wick candle, the rite done, the gear worn where it serves best and the altar set for strength in a fight. Level 20, 620 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, A ten-pointed gold star, 20 candles. Worn: Io First Crescent, Leather Bracers, Silver Thimble; Kore Hollow Scythe. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Heartfire Cut, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Cold Heart only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights and the tower guards are played with all three kits; the final fight with R20 and B20 (the last gate opens once the ten towers are lit).

## The testers (tests/heartisle/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; Blade on a Blight Wraith's frayed thread; against a great Gnaw in parts what the bar says its part takes (Blade for the rim or the coils, her first spell for the spokes, her great ritual for the heart, and her first spell while it gathers); Lunar Mend or Silverleaf Salve when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up (gate fights only).
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, Blade on a frayed thread, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm (its sweeps, the False Moon's Pull) and the size of its blows (the numbers she has seen): heals when a witch is under 55, or when the next blow could take one to the ground (Silverleaf Salve for one low witch, Lunar Mend when both are down a lot); before a sweep Io raises Bramble Cradle if its thorns are not up, Kore Mirage if she is under 70; Blade on a frayed thread; against a great Gnaw in parts what its part takes, her strongest spell for the spokes, and while her great ritual gathers at the heart she heals, guards or waits with Blade; otherwise her strongest spell at the weakest foe.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

## The foes (game/heartisle/heart_fights.json)

- **Snarl** (`snarlHeart`): curse 600, blow 28, bar 3.6 s; Ward 2, Guard 1.
- **Blight Wraith** (`wraithHeart`): curse 2000, blow 44, sweep 28 on both every 3 turns, bar 3.8 s; Ward 3, Guard 2.
- **The Gnaw's Cold Heart** (`coldHeart`): coils 2700 (takes blade), spokes 2600 (takes spell), cold heart 2100 (takes great), blow 60, sweep 40 on both every 3 turns, the Pull every 5 turns, bar 3.6 s; Ward 4, Guard 3.

| Setting | The Gnaw's Cold Heart (laid over its row) |
|---|---|
| easy | hit 18, sweep 12, sweepEvery 3, gauge 4, retort false, mend 0, parts 2000/1900/1500 |
| medium | hit 48, sweep 30, sweepEvery 3, gauge 3.6, retort false, mend 0 |
| hard | hit 70, sweep 46, sweepEvery 2, gauge 3.4, retort true, mend 0 |
| crazy | hit 108, sweep 84, sweepEvery 2, gauge 2.6, retort true, mend 0, parts 3200/3000/2600 |

## The targets (proposals: docs/balance/heartisle-targets.json)

- MET (6 of 6): One snarl: the card-follower and the careful player always win, at worst 2 to 20% down (Home Isle's band).
- MET (6 of 6): Two snarls: always won, 10 to 45% down.
- MET (3 of 3): Three snarls (the hardest random fight): the careful player always wins, 20 to 55% down; the card-follower wins at least 4 in 5 (with no heals in a random fight, three snarls at once are a real danger at the last land).
- MET (3 of 3): (the card-follower against three snarls: at least 4 in 5)
- MET (3 of 3): No random fight is unwinnable: the careful player wins each at least half the time.
- MET (6 of 6): A Blight Wraith at a tower's foot (met ten times, no Run): the card-follower and the careful player always win, at worst 35 to 65% down.
- MET (3 of 3): A tower's wraith: the player who never heals loses (the guards are meant to teach healing again before the last gate).
- MET (6 of 6): A tower's wraith: the Blade masher and the one-spell player never win (its threads must be unwoven with spells and snapped with Blade).
- MET (4 of 4): The final fight on Easy: the card-follower, the careful player and the random tapper always win; at worst about 25 to 60% down.
- MET (2 of 2): (on Easy the random tapper nearly always wins too)
- MET (2 of 2): On Easy the player who never heals wins most of the time.
- MET (2 of 2): The final fight on Medium: the careful player always wins and the card-follower at least 9 in 10, at worst about 45 to 75% down.
- MET (2 of 2): (the card-follower on Medium: at least 9 in 10)
- MET (2 of 2): On Medium the player who never heals loses.
- MET (2 of 2): On Medium the random tapper wins under about 1 in 4.
- MET (2 of 2): The final fight on Hard: the careful player wins at least 4 in 5.
- MET (2 of 2): On Hard the card-follower wins only about a quarter to three quarters of the time (a real test).
- MET (4 of 4): On Hard the player who never heals and the random tapper essentially never win.
- MET (2 of 2): The final fight on Crazy (bosses.json crazyGrowth, the last line): the careful player with the best kit wins under about 1 in 100 (at most 15 in 1000 allowed for chance).
- MET (2 of 2): On Crazy the card-follower never wins.
- MET (8 of 8): The final fight, every setting: the Blade masher never wins (the spokes and the heart barely feel a blade).
- MET (16 of 16): The final fight, every setting: the one-spell player and the runner never win (the coils and the heart barely feel her bolt).
- MET (48 of 48): The final fight, every setting: nobody wins it in fewer than about 30 turns (it should feel like the end of the whole game).
- MET (8 of 8): (the random tapper, whose great rituals come up by luck, at least about 15 turns)

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a Blight Wraith | To the Cold Heart (before its part's share) |
|---|---|---|---|---|---|---|
| A20 | Io | Starbolt | Moon | 79 | 64 | 51 |
| A20 | Io | Crescent Blades | Moon | 114 | 104 | 89 |
| A20 | Io | Undertow | Tide | 101 | 90 | 77 |
| A20 | Io | Lunara's Answer | Moon | 1000 | 1003 | 962 |
| A20 | Kore | Jest Sparks | Hollow | 233 | 159 | 78 |
| A20 | Kore | Gale Knot | Gale | 158 | 129 | 104 |
| A20 | Kore | Undertow | Tide | 214 | 185 | 161 |
| A20 | Kore | Sealed Fate | Hollow | 1662 | 1619 | 1586 |
| R20 | Io | Starbolt | Moon | 77 | 65 | 51 |
| R20 | Io | Crescent Blades | Moon | 114 | 102 | 89 |
| R20 | Io | Undertow | Tide | 103 | 87 | 78 |
| R20 | Io | Lunara's Answer | Moon | 983 | 970 | 953 |
| R20 | Kore | Jest Sparks | Hollow | 239 | 158 | 78 |
| R20 | Kore | Gale Knot | Gale | 155 | 128 | 105 |
| R20 | Kore | Undertow | Tide | 209 | 184 | 159 |
| R20 | Kore | Sealed Fate | Hollow | 1656 | 1660 | 1620 |
| B20 | Io | Starbolt | Moon | 77 | 63 | 50 |
| B20 | Io | Crescent Blades | Moon | 114 | 103 | 87 |
| B20 | Io | Undertow | Tide | 101 | 89 | 75 |
| B20 | Io | Lunara's Answer | Moon | 997 | 994 | 964 |
| B20 | Kore | Jest Sparks | Hollow | 239 | 160 | 77 |
| B20 | Kore | Gale Knot | Gale | 159 | 133 | 105 |
| B20 | Kore | Undertow | Tide | 206 | 179 | 160 |
| B20 | Kore | Sealed Fate | Hollow | 1658 | 1569 | 1639 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A20 | Card-follower | 200/200 | 0 | 0 | 4.2 | 4.2 | 18 | 12% | 12% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Starbolt 22% |
| A20 | Blade masher | 200/200 | 0 | 0 | 5 | 5 | 18 | 18% | 18% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A20 | One-spell player | 200/200 | 0 | 0 | 4.2 | 4.2 | 18 | 12% | 12% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Starbolt 22% |
| A20 | Never heals, never guards | 200/200 | 0 | 0 | 4.1 | 4.1 | 18 | 11% | 11% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| A20 | Careful player | 200/200 | 0 | 0 | 3.7 | 3.7 | 16 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| A20 | Random tapper | 129/200 | 0 | 71 | 5.5 | 5.5 | 22 | 17% | 17% | 0% | 0.8 | 0.8 | 0 | 8 | Jest Sparks 27%, Blade 24%, Undertow 22% |
| A20 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| R20 | Card-follower | 200/200 | 0 | 0 | 4.2 | 4.2 | 18 | 12% | 12% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Starbolt 23% |
| R20 | Blade masher | 200/200 | 0 | 0 | 1.5 | 1.5 | 5 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| R20 | One-spell player | 200/200 | 0 | 0 | 4.1 | 4.1 | 18 | 11% | 11% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Starbolt 22% |
| R20 | Never heals, never guards | 200/200 | 0 | 0 | 4.2 | 4.2 | 18 | 11% | 11% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Starbolt 22% |
| R20 | Careful player | 200/200 | 0 | 0 | 3.8 | 3.8 | 16 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| R20 | Random tapper | 151/200 | 0 | 49 | 3.7 | 3.7 | 14 | 8% | 8% | 0% | 0.6 | 0.6 | 0 | 8 | Blade 41%, Undertow 17%, Jest Sparks 15% |
| R20 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| B20 | Card-follower | 200/200 | 0 | 0 | 4.2 | 4.2 | 18 | 12% | 12% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Starbolt 23% |
| B20 | Blade masher | 200/200 | 0 | 0 | 1.6 | 1.6 | 5 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| B20 | One-spell player | 200/200 | 0 | 0 | 4.2 | 4.2 | 18 | 11% | 11% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Starbolt 23% |
| B20 | Never heals, never guards | 200/200 | 0 | 0 | 4.2 | 4.2 | 18 | 12% | 12% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Starbolt 22% |
| B20 | Careful player | 200/200 | 0 | 0 | 3.7 | 3.7 | 16 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 27% |
| B20 | Random tapper | 151/200 | 0 | 49 | 3.6 | 3.6 | 14 | 8% | 9% | 0% | 0.5 | 0.5 | 0 | 8 | Blade 34%, Undertow 20%, Jest Sparks 15% |
| B20 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A20 | Card-follower | 200/200 | 0 | 0 | 8.4 | 12.6 | 38 | 42% | 42% | 2% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Starbolt 22% |
| A20 | Blade masher | 200/200 | 0 | 0 | 10.1 | 15.1 | 39 | 54% | 54% | 7% | 0 | 0 | 0 | 16 | Blade 100% |
| A20 | One-spell player | 200/200 | 0 | 0 | 8.4 | 12.5 | 38 | 41% | 41% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Starbolt 22% |
| A20 | Never heals, never guards | 200/200 | 0 | 0 | 8.4 | 12.5 | 38 | 42% | 42% | 2% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Starbolt 22% |
| A20 | Careful player | 200/200 | 0 | 0 | 8.4 | 12.1 | 39 | 30% | 41% | 0% | 1 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 24% |
| A20 | Random tapper | 73/200 | 1 | 126 | 8.8 | 12.8 | 39 | 56% | 51% | 11% | 1.2 | 1.4 | 0 | 16 | Undertow 25%, Jest Sparks 25%, Blade 21% |
| A20 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 7% | 1% | 0 | 0 | 0 | - |  |
| R20 | Card-follower | 200/200 | 0 | 0 | 8.4 | 12.6 | 38 | 42% | 42% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Starbolt 22% |
| R20 | Blade masher | 200/200 | 0 | 0 | 3.1 | 4.6 | 11 | 9% | 8% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| R20 | One-spell player | 200/200 | 0 | 0 | 8.3 | 12.4 | 38 | 41% | 41% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Starbolt 22% |
| R20 | Never heals, never guards | 200/200 | 0 | 0 | 8.4 | 12.6 | 38 | 42% | 42% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Starbolt 22% |
| R20 | Careful player | 200/200 | 0 | 0 | 8.3 | 12 | 38 | 31% | 40% | 0% | 0.8 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 24% |
| R20 | Random tapper | 115/200 | 1 | 84 | 6.4 | 8.9 | 27 | 27% | 31% | 3% | 0.9 | 0.9 | 0 | 16 | Blade 42%, Undertow 17%, Jest Sparks 13% |
| R20 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 6% | 0% | 0 | 0 | 0 | - |  |
| B20 | Card-follower | 200/200 | 0 | 0 | 8.4 | 12.7 | 39 | 42% | 42% | 3% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Starbolt 22% |
| B20 | Blade masher | 200/200 | 0 | 0 | 3.1 | 4.5 | 11 | 8% | 8% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| B20 | One-spell player | 200/200 | 0 | 0 | 8.3 | 12.5 | 38 | 42% | 42% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Starbolt 22% |
| B20 | Never heals, never guards | 200/200 | 0 | 0 | 8.4 | 12.7 | 38 | 43% | 43% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Starbolt 22% |
| B20 | Careful player | 200/200 | 0 | 0 | 8.3 | 12.1 | 39 | 30% | 41% | 0% | 0.9 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 24% |
| B20 | Random tapper | 112/200 | 0 | 88 | 6.2 | 8.6 | 26 | 26% | 29% | 4% | 0.9 | 0.9 | 0 | 16 | Blade 40%, Undertow 17%, Heartfire Cut 14% |
| B20 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A20 | Card-follower | 175/200 | 25 | 0 | 12 | 20.3 | 61 | 85% | 87% | 53% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| A20 | Blade masher | 28/200 | 172 | 0 | 11.5 | 21.3 | 56 | 96% | 99% | 99% | 0 | 0 | 0 | 24 | Blade 100% |
| A20 | One-spell player | 173/200 | 27 | 0 | 11.7 | 19.9 | 61 | 86% | 88% | 65% | 0 | 0 | 0 | 24 | Jest Sparks 82%, Starbolt 18% |
| A20 | Never heals, never guards | 162/200 | 38 | 0 | 11.8 | 20 | 61 | 85% | 88% | 62% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| A20 | Careful player | 200/200 | 0 | 0 | 13.7 | 20.9 | 67 | 43% | 98% | 0% | 2.6 | 0 | 0 | 24 | Jest Sparks 78%, Crescent Blades 22% |
| A20 | Random tapper | 16/200 | 68 | 116 | 9.1 | 14.3 | 47 | 75% | 90% | 44% | 1.3 | 1.3 | 0 | 24 | Undertow 27%, Blade 25%, Jest Sparks 20% |
| A20 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 8% | 1% | 0 | 0 | 0 | - |  |
| R20 | Card-follower | 163/200 | 37 | 0 | 11.8 | 20.2 | 61 | 86% | 88% | 60% | 0 | 0 | 0 | 24 | Jest Sparks 81%, Starbolt 19% |
| R20 | Blade masher | 200/200 | 0 | 0 | 4.6 | 7.6 | 18 | 23% | 23% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| R20 | One-spell player | 160/200 | 40 | 0 | 11.8 | 20.2 | 62 | 86% | 89% | 60% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| R20 | Never heals, never guards | 161/200 | 39 | 0 | 11.9 | 20.2 | 61 | 85% | 87% | 56% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| R20 | Careful player | 200/200 | 0 | 0 | 13.6 | 20.8 | 66 | 43% | 98% | 0% | 2.6 | 0 | 0 | 24 | Jest Sparks 78%, Crescent Blades 22% |
| R20 | Random tapper | 77/200 | 11 | 112 | 8.1 | 11.9 | 37 | 54% | 60% | 18% | 1 | 1.1 | 0 | 24 | Blade 40%, Undertow 17%, Heartfire Cut 15% |
| R20 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 9% | 1% | 0 | 0 | 0 | - |  |
| B20 | Card-follower | 166/200 | 34 | 0 | 12 | 20.3 | 62 | 85% | 88% | 65% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| B20 | Blade masher | 200/200 | 0 | 0 | 4.7 | 7.7 | 18 | 24% | 24% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| B20 | One-spell player | 175/200 | 25 | 0 | 11.7 | 19.9 | 61 | 85% | 87% | 60% | 0 | 0 | 0 | 24 | Jest Sparks 81%, Starbolt 19% |
| B20 | Never heals, never guards | 172/200 | 28 | 0 | 11.8 | 20.1 | 61 | 85% | 87% | 57% | 0 | 0 | 0 | 24 | Jest Sparks 81%, Starbolt 19% |
| B20 | Careful player | 200/200 | 0 | 0 | 13.4 | 20.6 | 66 | 43% | 96% | 0% | 2.5 | 0 | 0 | 24 | Jest Sparks 78%, Crescent Blades 22% |
| B20 | Random tapper | 68/200 | 13 | 119 | 7.9 | 11.7 | 36 | 52% | 59% | 18% | 1 | 1.2 | 0 | 24 | Blade 43%, Undertow 15%, Jest Sparks 13% |
| B20 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 9% | 2% | 0 | 0 | 0 | - |  |

## A Blight Wraith at a tower's foot

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A20 | Card-follower | 200/200 | 0 | 0 | 28.9 | 28.9 | 122 | 55% | 188% | 0% | 5.1 | 3.5 | 0 | 40 | Jest Sparks 84%, Starbolt 13%, Bramble Cradle thorns 4% |
| A20 | Blade masher | 0/200 | 200 | 0 | 16 | 16 | 64 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| A20 | One-spell player | 0/200 | 200 | 0 | 16 | 16 | 77 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |
| A20 | Never heals, never guards | 0/200 | 200 | 0 | 16.1 | 16.1 | 74 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| A20 | Careful player | 200/200 | 0 | 0 | 26.9 | 26.9 | 113 | 50% | 168% | 0% | 3.9 | 2.8 | 0 | 40 | Jest Sparks 71%, Crescent Blades 27%, Bramble Cradle thorns 3% |
| A20 | Random tapper | 79/200 | 121 | 0 | 40.6 | 40.6 | 175 | 69% | 240% | 69% | 6.7 | 6.4 | 0 | 40 | Undertow 34%, Jest Sparks 23%, Gale Knot 21% |
| A20 | Runner | 0/200 | 200 | 0 | 16 | 16 | 76 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |
| R20 | Card-follower | 200/200 | 0 | 0 | 29.2 | 29.2 | 123 | 56% | 192% | 0% | 5.1 | 3.5 | 0 | 40 | Jest Sparks 83%, Starbolt 13%, Bramble Cradle thorns 4% |
| R20 | Blade masher | 0/200 | 200 | 0 | 16 | 16 | 64 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R20 | One-spell player | 0/200 | 200 | 0 | 16 | 16 | 76 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |
| R20 | Never heals, never guards | 0/200 | 200 | 0 | 16 | 16 | 75 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| R20 | Careful player | 200/200 | 0 | 0 | 26.7 | 26.7 | 112 | 50% | 168% | 0% | 3.9 | 2.7 | 0 | 40 | Jest Sparks 70%, Crescent Blades 27%, Bramble Cradle thorns 3% |
| R20 | Random tapper | 79/200 | 121 | 0 | 35.2 | 35.2 | 151 | 67% | 201% | 68% | 5.3 | 5.7 | 0 | 40 | Undertow 25%, Blade 21%, Jest Sparks 18% |
| R20 | Runner | 0/200 | 200 | 0 | 16.1 | 16.1 | 77 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |
| B20 | Card-follower | 200/200 | 0 | 0 | 29.1 | 29.1 | 122 | 55% | 190% | 0% | 5.1 | 3.5 | 0 | 40 | Jest Sparks 83%, Starbolt 13%, Bramble Cradle thorns 4% |
| B20 | Blade masher | 0/200 | 200 | 0 | 16 | 16 | 63 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| B20 | One-spell player | 0/200 | 200 | 0 | 16.1 | 16.1 | 77 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |
| B20 | Never heals, never guards | 0/200 | 200 | 0 | 16 | 16 | 75 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| B20 | Careful player | 200/200 | 0 | 0 | 26.9 | 26.9 | 113 | 50% | 167% | 0% | 3.9 | 2.9 | 0 | 40 | Jest Sparks 71%, Crescent Blades 27%, Bramble Cradle thorns 3% |
| B20 | Random tapper | 86/200 | 114 | 0 | 35.1 | 35.1 | 151 | 70% | 200% | 69% | 5 | 5.8 | 0 | 40 | Undertow 24%, Blade 22%, Jest Sparks 19% |
| B20 | Runner | 0/200 | 200 | 0 | 16 | 16 | 76 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |

## The final fight, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R20 | Card-follower | 200/200 | 0 | 0 | 39.5 | 39.5 | 177 | 52% | 91% | 0% | 2 | 3.3 | 1.8 | 200 | Blade 37%, Jest Sparks 24%, Sealed Fate 17% |
| R20 | Blade masher | 0/200 | 200 | 0 | 42.5 | 42.5 | 172 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R20 | One-spell player | 0/200 | 200 | 0 | 42.3 | 42.3 | 205 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Starbolt 33% |
| R20 | Never heals, never guards | 198/200 | 2 | 0 | 36 | 36 | 169 | 87% | 87% | 51% | 0 | 0 | 1.7 | 200 | Blade 37%, Jest Sparks 23%, Sealed Fate 22% |
| R20 | Careful player | 200/200 | 0 | 0 | 35.9 | 35.9 | 159 | 41% | 80% | 0% | 2 | 5.1 | 1.6 | 200 | Blade 37%, Sealed Fate 22%, Jest Sparks 20% |
| R20 | Random tapper | 200/200 | 0 | 0 | 36.6 | 36.6 | 160 | 32% | 74% | 0% | 5.2 | 5.3 | 4.2 | 200 | Sealed Fate 39%, Blade 21%, Lunara's Answer 16% |
| R20 | Runner | 0/200 | 200 | 0 | 42.4 | 42.4 | 206 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Starbolt 33% |
| B20 | Card-follower | 200/200 | 0 | 0 | 39.1 | 39.1 | 175 | 52% | 90% | 0% | 2 | 3.2 | 1.8 | 200 | Blade 37%, Jest Sparks 24%, Sealed Fate 17% |
| B20 | Blade masher | 0/200 | 200 | 0 | 42 | 42 | 172 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| B20 | One-spell player | 0/200 | 200 | 0 | 42.2 | 42.2 | 206 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 68%, Starbolt 33% |
| B20 | Never heals, never guards | 199/200 | 1 | 0 | 36 | 36 | 165 | 85% | 85% | 36% | 0 | 0 | 1.7 | 200 | Blade 37%, Jest Sparks 22%, Sealed Fate 20% |
| B20 | Careful player | 200/200 | 0 | 0 | 36.1 | 36.1 | 160 | 41% | 80% | 0% | 2 | 5.2 | 1.6 | 200 | Blade 37%, Sealed Fate 22%, Jest Sparks 20% |
| B20 | Random tapper | 200/200 | 0 | 0 | 37.4 | 37.4 | 164 | 31% | 77% | 1% | 5.4 | 5.1 | 4.3 | 200 | Sealed Fate 39%, Blade 21%, Lunara's Answer 17% |
| B20 | Runner | 0/200 | 200 | 0 | 42.3 | 42.3 | 206 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Starbolt 33% |

## The final fight, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R20 | Card-follower | 197/200 | 3 | 0 | 60.8 | 60.8 | 283 | 63% | 437% | 3% | 11.8 | 6.6 | 2 | 200 | Blade 37%, Jest Sparks 26%, Sealed Fate 22% |
| R20 | Blade masher | 0/200 | 200 | 0 | 14 | 14 | 61 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R20 | One-spell player | 0/200 | 200 | 0 | 14.4 | 14.4 | 73 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 68%, Starbolt 33% |
| R20 | Never heals, never guards | 0/200 | 200 | 0 | 14.1 | 14.1 | 68 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 82%, Jest Sparks 13%, Starbolt 5% |
| R20 | Careful player | 200/200 | 0 | 0 | 54.8 | 54.8 | 254 | 54% | 379% | 0% | 10.2 | 6.2 | 2 | 200 | Blade 37%, Jest Sparks 23%, Sealed Fate 20% |
| R20 | Random tapper | 33/200 | 167 | 0 | 29.4 | 29.4 | 144 | 71% | 188% | 89% | 3.9 | 4.2 | 3.1 | 200 | Sealed Fate 32%, Blade 30%, Heartfire Cut 14% |
| R20 | Runner | 0/200 | 200 | 0 | 14.1 | 14.1 | 73 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 68%, Starbolt 32% |
| B20 | Card-follower | 196/200 | 4 | 0 | 60.6 | 60.6 | 282 | 64% | 438% | 3% | 11.7 | 6.6 | 2 | 200 | Blade 37%, Jest Sparks 26%, Sealed Fate 21% |
| B20 | Blade masher | 0/200 | 200 | 0 | 14.1 | 14.1 | 61 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| B20 | One-spell player | 0/200 | 200 | 0 | 14.2 | 14.2 | 73 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 69%, Starbolt 31% |
| B20 | Never heals, never guards | 0/200 | 200 | 0 | 14.3 | 14.3 | 69 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 82%, Jest Sparks 13%, Starbolt 6% |
| B20 | Careful player | 200/200 | 0 | 0 | 54.6 | 54.6 | 253 | 54% | 378% | 0% | 10.2 | 6.3 | 2 | 200 | Blade 37%, Jest Sparks 23%, Sealed Fate 20% |
| B20 | Random tapper | 36/200 | 164 | 0 | 29.7 | 29.7 | 146 | 70% | 190% | 88% | 3.9 | 4.2 | 3.4 | 200 | Sealed Fate 36%, Blade 28%, Heartfire Cut 14% |
| B20 | Runner | 0/200 | 200 | 0 | 14.4 | 14.4 | 73 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 68%, Starbolt 32% |

## The final fight, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R20 | Card-follower | 101/200 | 99 | 0 | 45.1 | 45.1 | 221 | 83% | 554% | 57% | 12.3 | 5.6 | 1.1 | 200 | Blade 49%, Jest Sparks 24%, Sealed Fate 15% |
| R20 | Blade masher | 0/200 | 200 | 0 | 9.3 | 9.3 | 43 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R20 | One-spell player | 0/200 | 200 | 0 | 10.3 | 10.3 | 55 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 69%, Starbolt 31% |
| R20 | Never heals, never guards | 0/200 | 200 | 0 | 9.3 | 9.3 | 46 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 91%, Jest Sparks 7%, Starbolt 2% |
| R20 | Careful player | 200/200 | 0 | 0 | 71.9 | 71.9 | 321 | 64% | 740% | 0% | 19.5 | 14.8 | 2 | 200 | Blade 37%, Sealed Fate 25%, Jest Sparks 24% |
| R20 | Random tapper | 0/200 | 200 | 0 | 17.1 | 17.1 | 86 | - | 167% | 100% | 2.2 | 2.4 | 2 | - | Blade 34%, Sealed Fate 30%, Heartfire Cut 17% |
| R20 | Runner | 0/200 | 200 | 0 | 10.3 | 10.3 | 55 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 69%, Starbolt 32% |
| B20 | Card-follower | 101/200 | 99 | 0 | 46.9 | 46.9 | 235 | 83% | 593% | 59% | 13.3 | 6 | 1.1 | 200 | Blade 49%, Jest Sparks 24%, Sealed Fate 15% |
| B20 | Blade masher | 0/200 | 200 | 0 | 9.3 | 9.3 | 43 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| B20 | One-spell player | 0/200 | 200 | 0 | 10.3 | 10.3 | 55 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 69%, Starbolt 31% |
| B20 | Never heals, never guards | 0/200 | 200 | 0 | 9.2 | 9.2 | 46 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 91%, Jest Sparks 7%, Starbolt 2% |
| B20 | Careful player | 200/200 | 0 | 0 | 72.1 | 72.1 | 321 | 65% | 741% | 1% | 19.5 | 15 | 2 | 200 | Blade 37%, Sealed Fate 25%, Jest Sparks 24% |
| B20 | Random tapper | 1/200 | 199 | 0 | 16.4 | 16.4 | 82 | 71% | 162% | 100% | 2.2 | 2.2 | 1.8 | 200 | Blade 39%, Sealed Fate 32%, Heartfire Cut 12% |
| B20 | Runner | 0/200 | 200 | 0 | 10.3 | 10.3 | 54 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Starbolt 33% |

## The final fight, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R20 | Card-follower | 0/200 | 113 | 0 | 55.2 | 55.2 | 406 | - | 2143% | 100% | 51.2 | 0 | 0 | - | Blade 100% |
| R20 | Blade masher | 0/200 | 200 | 0 | 4.4 | 4.4 | 19 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R20 | One-spell player | 0/200 | 200 | 0 | 4.3 | 4.3 | 23 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 63%, Starbolt 37% |
| R20 | Never heals, never guards | 0/200 | 200 | 0 | 4.4 | 4.4 | 19 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R20 | Careful player | 3/200 | 141 | 0 | 44.3 | 44.3 | 303 | 71% | 1578% | 99% | 36.2 | 1.4 | 0 | 200 | Blade 92%, Jest Sparks 6%, Sealed Fate 2% |
| R20 | Random tapper | 0/200 | 200 | 0 | 5.2 | 5.2 | 28 | - | 115% | 100% | 0.7 | 0.8 | 0.6 | - | Blade 37%, Sealed Fate 29%, Heartfire Cut 23% |
| R20 | Runner | 0/200 | 200 | 0 | 4.3 | 4.3 | 23 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 64%, Starbolt 36% |
| B20 | Card-follower | 0/200 | 97 | 0 | 64.3 | 64.3 | 476 | - | 2511% | 100% | 60.5 | 0 | 0 | - | Blade 100% |
| B20 | Blade masher | 0/200 | 200 | 0 | 4.4 | 4.4 | 19 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| B20 | One-spell player | 0/200 | 200 | 0 | 4.4 | 4.4 | 23 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 64%, Starbolt 36% |
| B20 | Never heals, never guards | 0/200 | 200 | 0 | 4.4 | 4.4 | 19 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| B20 | Careful player | 3/200 | 145 | 0 | 43.8 | 43.8 | 296 | 68% | 1531% | 99% | 35 | 1.6 | 0.1 | 200 | Blade 90%, Jest Sparks 7%, Sealed Fate 3% |
| B20 | Random tapper | 0/200 | 200 | 0 | 5 | 5 | 26 | - | 110% | 100% | 0.6 | 0.6 | 0.6 | - | Blade 40%, Sealed Fate 29%, Heartfire Cut 21% |
| B20 | Runner | 0/200 | 200 | 0 | 4.4 | 4.4 | 23 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 64%, Starbolt 36% |

