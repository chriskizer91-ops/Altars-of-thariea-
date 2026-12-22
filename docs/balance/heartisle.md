# The Heartisle: the fights, as the virtual play testers found them

To make this report again (about a minute): `node tests/heartisle/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/heartisle/playtest.mjs --check`.

Made 2026-12-22 00:36 UTC. 140 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 135 s through the same rules file the page uses (`game/heartisle/fight_core.js` with the land's table `game/heartisle/heart_fights.json`). **Targets: 142 of 144 met.**

## In plain words

- **Too easy:** 1 snarl at A20: even the Blade masher always wins and is at worst 14% down; 1 snarl at R20: even the Blade masher always wins and is at worst 0% down; 1 snarl at B20: even the Blade masher always wins and is at worst 0% down; 2 snarls at R20: even the Blade masher always wins and is at worst 3% down; 2 snarls at B20: even the Blade masher always wins and is at worst 3% down; 3 snarls at R20: even the Blade masher always wins and is at worst 13% down; 3 snarls at B20: even the Blade masher always wins and is at worst 13% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; Kore's Hollow Scythe makes her Blade strong against snarls.)
- **Too hard:** none found.
- **Decided by luck:** The final fight, Hard at R20: the card-follower, playing the same way every time, wins 41%: luck decides; The final fight, Hard at B20: the card-follower, playing the same way every time, wins 49%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Cold Heart gnaws the root.)
- **Spells:** never cast by the card-follower or the careful player: Thornwake, Gale Knot. Better than her own bolt: none. (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Cold Heart. No foe on the Heartisle is weak or strong to an element.)
- **The final fight, setting by setting:** The final fight, Easy at R20: the careful player wins 200 of 200 (0 still going after 15 minutes of fight time), the card-follower 200; The final fight, Easy at B20: the careful player wins 200 of 200 (0 still going after 15 minutes of fight time), the card-follower 200; The final fight, Medium at R20: the careful player wins 200 of 200 (0 still going after 15 minutes of fight time), the card-follower 200; The final fight, Medium at B20: the careful player wins 200 of 200 (0 still going after 15 minutes of fight time), the card-follower 200; The final fight, Hard at R20: the careful player wins 178 of 200 (22 still going after 15 minutes of fight time), the card-follower 82; The final fight, Hard at B20: the careful player wins 182 of 200 (18 still going after 15 minutes of fight time), the card-follower 97; The final fight, Crazy at R20: the careful player wins 0 of 200 (102 still going after 15 minutes of fight time), the card-follower 0; The final fight, Crazy at B20: the careful player wins 1 of 200 (109 still going after 15 minutes of fight time), the card-follower 0.
- **Targets missed (2):**
  - A tower's wraith: the Blade masher and the one-spell player never win (its threads must be unwoven with spells and snapped with Blade). A Blight Wraith at a tower's foot, R20, Blade masher: wins 22%, wants at most 2%.
  - A tower's wraith: the Blade masher and the one-spell player never win (its threads must be unwoven with spells and snapped with Blade). A Blight Wraith at a tower's foot, B20, Blade masher: wins 17%, wants at most 2%.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The last gate is one fight (the Cold Heart in its three parts), with no Run; a fight still going after 15 minutes of fight time counts as not won (the careful player sometimes holds on, healing, without cutting it).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A20**: arriving on the Heartisle: level 20, the altar the last land left, the old blades worn. Level 20, 1825 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, 20 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Cold Heart only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **R20**: the shortest way to the last gate: the First Crescent and the Hollow Scythe taken and worn, the Rite of Ten Roots done, the arriving altar. Level 20, 1825 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, 20 candles. Worn: Io First Crescent, Leather Bracers, Silver Thimble; Kore Hollow Scythe. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Cold Heart only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **B20**: everything of the Heartisle: every place and camp altar, both blades, the star and the ten-wick candle, the rite done, the gear worn where it serves best and the altar set for strength in a fight. Level 20, 1825 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, A ten-pointed gold star, 20 candles. Worn: Io First Crescent, Leather Bracers, Silver Thimble; Kore Hollow Scythe. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Cold Heart only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights and the tower guards are played with all three kits; the final fight with R20 and B20 (the last gate opens once the ten towers are lit).

## The testers (tests/heartisle/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against a great beastie what the bar says its part takes (Blade, a spell or her great ritual, and her first spell while it gathers), and Blade when a thread frays; at a gate Lunar Mend when a witch is near half (under 60) or down, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Crescent Blades, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm and the size of its blows: Lunar Mend when a witch is under 55, down, or could fall to the next blow; before a sweep Bramble Cradle, and Mirage to draw the blows when a witch is low; against a great beastie what its part takes, with her strongest spell; keeps a mark, a flame and a moon going once she has them, and sends Envoi where it counts; Blade when a thread frays; in a pack the weakest foe first.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

## The foes (game/heartisle/heart_fights.json)

- **Snarl** (`snarlHeart`): curse 600, blow 28, bar 3.6 s; Ward 2, Guard 1.
- **Blight Wraith** (`wraithHeart`): curse 2000, blow 44, sweep 28 on both every 3 turns, bar 3.8 s; Ward 3, Guard 2.
- **The Gnaw's Cold Heart** (`coldHeart`): coils 2700 (takes blade), spokes 2600 (takes spell), cold heart 2100 (takes great), blow 60, sweep 40 on both every 3 turns, the Pull every 5 turns, bar 3.6 s; Ward 4, Guard 3.

| Setting | The Gnaw's Cold Heart (laid over its row) |
|---|---|
| easy | hit 18, sweep 12, sweepEvery 3, gauge 4, retort false, mend 0, parts 2400/2300/1800 |
| medium | hit 74, sweep 47, sweepEvery 3, gauge 3.6, retort false, mend 0 |
| hard | hit 109, sweep 71, sweepEvery 2, gauge 3.4, retort true, mend 0 |
| crazy | hit 135, sweep 105, sweepEvery 2, gauge 2.6, retort true, mend 0, parts 3200/3000/2600 |

## The targets (proposals: docs/balance/heartisle-targets.json)

- MET (6 of 6): One snarl: the card-follower and the careful player always win, at worst 2 to 20% down (Home Isle's band).
- MET (6 of 6): Two snarls: always won, 10 to 45% down.
- MET (3 of 3): Three snarls (the hardest random fight): the careful player always wins, 20 to 55% down; the card-follower wins at least 4 in 5 (with no heals in a random fight, three snarls at once are a real danger at the last land).
- MET (3 of 3): (the card-follower against three snarls: at least 4 in 5)
- MET (3 of 3): No random fight is unwinnable: the careful player wins each at least half the time.
- MET (6 of 6): A Blight Wraith at a tower's foot (met ten times, no Run): the card-follower and the careful player always win, at worst 35 to 65% down.
- MET (3 of 3): A tower's wraith: the player who never heals loses (the guards are meant to teach healing again before the last gate).
- MISSED (4 of 6): A tower's wraith: the Blade masher and the one-spell player never win (its threads must be unwoven with spells and snapped with Blade).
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
| A20 | Io | Crescent Blades | Moon | 99 | 84 | 67 |
| A20 | Io | Thornwake | Root | 62 | 50 | 41 |
| A20 | Io | Lunara's Answer | Moon | 1000 | 1003 | 962 |
| A20 | Kore | Jest Sparks | Hollow | 233 | 159 | 78 |
| A20 | Kore | Gale Knot | Gale | 207 | 136 | 67 |
| A20 | Kore | Sealed Fate | Hollow | 1662 | 1619 | 1586 |
| R20 | Io | Crescent Blades | Moon | 99 | 83 | 66 |
| R20 | Io | Thornwake | Root | 61 | 50 | 40 |
| R20 | Io | Lunara's Answer | Moon | 983 | 970 | 953 |
| R20 | Kore | Jest Sparks | Hollow | 239 | 158 | 78 |
| R20 | Kore | Gale Knot | Gale | 202 | 136 | 68 |
| R20 | Kore | Sealed Fate | Hollow | 1656 | 1660 | 1620 |
| B20 | Io | Crescent Blades | Moon | 99 | 84 | 65 |
| B20 | Io | Thornwake | Root | 63 | 50 | 41 |
| B20 | Io | Lunara's Answer | Moon | 997 | 994 | 964 |
| B20 | Kore | Jest Sparks | Hollow | 310 | 208 | 100 |
| B20 | Kore | Gale Knot | Gale | 206 | 138 | 68 |
| B20 | Kore | Sealed Fate | Hollow | 1658 | 1569 | 1639 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A20 | Card-follower | 200/200 | 0 | 0 | 3.9 | 3.9 | 19 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| A20 | Blade masher | 200/200 | 0 | 0 | 4.4 | 4.4 | 16 | 14% | 14% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A20 | One-spell player | 200/200 | 0 | 0 | 3.9 | 3.9 | 19 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| A20 | Never heals, never guards | 200/200 | 0 | 0 | 3.9 | 3.9 | 19 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| A20 | Careful player | 200/200 | 0 | 0 | 3.9 | 3.9 | 19 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| A20 | Random tapper | 108/200 | 0 | 92 | 5.2 | 5.2 | 23 | 14% | 11% | 0% | 0.4 | 1 | 0 | 8 | Blade 32%, Jest Sparks 30%, Gale Knot 23% |
| A20 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| R20 | Card-follower | 200/200 | 0 | 0 | 3.9 | 3.9 | 19 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| R20 | Blade masher | 200/200 | 0 | 0 | 1.1 | 1.1 | 5 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| R20 | One-spell player | 200/200 | 0 | 0 | 3.9 | 3.9 | 19 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 25% |
| R20 | Never heals, never guards | 200/200 | 0 | 0 | 3.9 | 3.9 | 19 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| R20 | Careful player | 200/200 | 0 | 0 | 3.9 | 3.9 | 19 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| R20 | Random tapper | 139/200 | 0 | 61 | 3.6 | 3.6 | 17 | 7% | 6% | 0% | 0.3 | 0.7 | 0 | 8 | Blade 54%, Gale Knot 18%, Jest Sparks 18% |
| R20 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| B20 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Crescent Blades 22% |
| B20 | Blade masher | 200/200 | 0 | 0 | 1.2 | 1.2 | 5 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| B20 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Crescent Blades 21% |
| B20 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Crescent Blades 22% |
| B20 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 10% | 10% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Crescent Blades 21% |
| B20 | Random tapper | 148/200 | 0 | 52 | 3.2 | 3.2 | 15 | 5% | 5% | 0% | 0.3 | 0.6 | 0 | 8 | Blade 60%, Jest Sparks 20%, Gale Knot 12% |
| B20 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A20 | Card-follower | 200/200 | 0 | 0 | 7.8 | 11.8 | 39 | 38% | 38% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 25% |
| A20 | Blade masher | 200/200 | 0 | 0 | 8.6 | 12.9 | 32 | 44% | 44% | 2% | 0 | 0 | 0 | 16 | Blade 100% |
| A20 | One-spell player | 200/200 | 0 | 0 | 7.8 | 11.7 | 39 | 37% | 37% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| A20 | Never heals, never guards | 200/200 | 0 | 0 | 7.8 | 11.6 | 39 | 38% | 38% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| A20 | Careful player | 200/200 | 0 | 0 | 8.8 | 12.7 | 44 | 31% | 43% | 0% | 1 | 0 | 0 | 16 | Jest Sparks 79%, Crescent Blades 21% |
| A20 | Random tapper | 60/200 | 0 | 140 | 8.1 | 11.9 | 39 | 53% | 42% | 4% | 0.7 | 1.3 | 0 | 16 | Blade 30%, Jest Sparks 29%, Gale Knot 26% |
| A20 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 7% | 1% | 0 | 0 | 0 | - |  |
| R20 | Card-follower | 200/200 | 0 | 0 | 7.8 | 11.7 | 39 | 39% | 38% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 24% |
| R20 | Blade masher | 200/200 | 0 | 0 | 2.4 | 3.6 | 8 | 3% | 3% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| R20 | One-spell player | 200/200 | 0 | 0 | 7.8 | 11.7 | 39 | 37% | 37% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 24% |
| R20 | Never heals, never guards | 200/200 | 0 | 0 | 7.8 | 11.7 | 39 | 38% | 38% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| R20 | Careful player | 200/200 | 0 | 0 | 8.8 | 12.7 | 44 | 32% | 42% | 0% | 1 | 0 | 0 | 16 | Jest Sparks 79%, Crescent Blades 21% |
| R20 | Random tapper | 99/200 | 0 | 101 | 5.5 | 7.4 | 26 | 20% | 20% | 0% | 0.4 | 1 | 0 | 16 | Blade 62%, Jest Sparks 15%, Gale Knot 14% |
| R20 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 6% | 0% | 0 | 0 | 0 | - |  |
| B20 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.4 | 37 | 35% | 35% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| B20 | Blade masher | 200/200 | 0 | 0 | 2.3 | 3.4 | 8 | 3% | 3% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| B20 | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 37 | 35% | 35% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| B20 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 37 | 35% | 35% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| B20 | Careful player | 200/200 | 0 | 0 | 7.1 | 10.2 | 37 | 29% | 35% | 0% | 0.6 | 0 | 0 | 16 | Jest Sparks 80%, Crescent Blades 20% |
| B20 | Random tapper | 99/200 | 0 | 101 | 5.7 | 7.6 | 27 | 23% | 21% | 2% | 0.5 | 1.1 | 0 | 16 | Blade 56%, Jest Sparks 21%, Gale Knot 14% |
| B20 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A20 | Card-follower | 198/200 | 2 | 0 | 11.5 | 19.2 | 61 | 80% | 80% | 35% | 0 | 0 | 0 | 24 | Jest Sparks 78%, Crescent Blades 22% |
| A20 | Blade masher | 144/200 | 56 | 0 | 11.9 | 20.5 | 53 | 88% | 91% | 73% | 0 | 0 | 0 | 24 | Blade 100% |
| A20 | One-spell player | 198/200 | 2 | 0 | 11.3 | 19.1 | 61 | 81% | 81% | 50% | 0 | 0 | 0 | 24 | Jest Sparks 79%, Crescent Blades 21% |
| A20 | Never heals, never guards | 196/200 | 4 | 0 | 11.5 | 19.2 | 62 | 81% | 81% | 50% | 0 | 0 | 0 | 24 | Jest Sparks 78%, Crescent Blades 22% |
| A20 | Careful player | 200/200 | 0 | 0 | 14 | 21.6 | 72 | 43% | 101% | 0% | 2.4 | 0 | 0 | 24 | Jest Sparks 79%, Crescent Blades 21% |
| A20 | Random tapper | 7/200 | 60 | 133 | 8.3 | 12.8 | 46 | 77% | 75% | 36% | 0.6 | 1.6 | 0 | 24 | Blade 37%, Jest Sparks 25%, Gale Knot 22% |
| A20 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 8% | 1% | 0 | 0 | 0 | - |  |
| R20 | Card-follower | 196/200 | 4 | 0 | 11.5 | 19.4 | 62 | 81% | 81% | 47% | 0 | 0 | 0 | 24 | Jest Sparks 78%, Crescent Blades 22% |
| R20 | Blade masher | 200/200 | 0 | 0 | 3.4 | 5.7 | 13 | 13% | 13% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| R20 | One-spell player | 194/200 | 6 | 0 | 11.5 | 19.3 | 62 | 81% | 82% | 49% | 0 | 0 | 0 | 24 | Jest Sparks 77%, Crescent Blades 23% |
| R20 | Never heals, never guards | 197/200 | 3 | 0 | 11.5 | 19.2 | 61 | 81% | 81% | 36% | 0 | 0 | 0 | 24 | Jest Sparks 77%, Crescent Blades 23% |
| R20 | Careful player | 200/200 | 0 | 0 | 14 | 21.7 | 72 | 42% | 103% | 0% | 2.5 | 0 | 0 | 24 | Jest Sparks 80%, Crescent Blades 20% |
| R20 | Random tapper | 70/200 | 5 | 125 | 6.7 | 9.6 | 33 | 45% | 42% | 7% | 0.5 | 1.2 | 0 | 24 | Blade 64%, Jest Sparks 15%, Gale Knot 13% |
| R20 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 9% | 1% | 0 | 0 | 0 | - |  |
| B20 | Card-follower | 200/200 | 0 | 0 | 10.6 | 17.7 | 58 | 72% | 72% | 35% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| B20 | Blade masher | 200/200 | 0 | 0 | 3.4 | 5.7 | 13 | 13% | 13% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| B20 | One-spell player | 199/200 | 1 | 0 | 10.6 | 17.6 | 58 | 72% | 72% | 34% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| B20 | Never heals, never guards | 198/200 | 2 | 0 | 10.6 | 17.6 | 58 | 72% | 73% | 30% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| B20 | Careful player | 200/200 | 0 | 0 | 11.1 | 17 | 59 | 41% | 76% | 0% | 1.8 | 0 | 0 | 24 | Jest Sparks 82%, Crescent Blades 18% |
| B20 | Random tapper | 61/200 | 8 | 131 | 6.6 | 9.5 | 33 | 43% | 41% | 10% | 0.5 | 1.2 | 0 | 24 | Blade 57%, Jest Sparks 21%, Gale Knot 15% |
| B20 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 9% | 2% | 0 | 0 | 0 | - |  |

## A Blight Wraith at a tower's foot

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A20 | Card-follower | 200/200 | 0 | 0 | 27.5 | 27.5 | 122 | 49% | 178% | 0% | 4.2 | 2.6 | 0 | 40 | Jest Sparks 77%, Crescent Blades 20%, Bramble Cradle thorns 3% |
| A20 | Blade masher | 0/200 | 200 | 0 | 16 | 16 | 64 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| A20 | One-spell player | 0/200 | 200 | 0 | 16 | 16 | 81 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 66%, Crescent Blades 34% |
| A20 | Never heals, never guards | 0/200 | 200 | 0 | 16.1 | 16.1 | 79 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 69%, Crescent Blades 31% |
| A20 | Careful player | 200/200 | 0 | 0 | 30 | 30 | 135 | 49% | 176% | 0% | 3.9 | 4.5 | 0 | 40 | Jest Sparks 72%, Crescent Blades 26%, Bramble Cradle thorns 3% |
| A20 | Random tapper | 50/200 | 150 | 0 | 36.4 | 36.4 | 171 | 71% | 179% | 81% | 3.2 | 8.2 | 0 | 40 | Jest Sparks 34%, Gale Knot 30%, Blade 12% |
| A20 | Runner | 0/200 | 200 | 0 | 16 | 16 | 81 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Crescent Blades 33% |
| R20 | Card-follower | 200/200 | 0 | 0 | 27.6 | 27.6 | 122 | 48% | 179% | 0% | 4.3 | 2.4 | 0 | 40 | Jest Sparks 76%, Crescent Blades 22%, Bramble Cradle thorns 3% |
| R20 | Blade masher | 43/200 | 157 | 0 | 15.9 | 15.9 | 63 | 96% | 99% | 99% | 0 | 0 | 0 | 40 | Blade 100% |
| R20 | One-spell player | 0/200 | 200 | 0 | 16 | 16 | 81 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Crescent Blades 33% |
| R20 | Never heals, never guards | 0/200 | 200 | 0 | 16.1 | 16.1 | 79 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| R20 | Careful player | 200/200 | 0 | 0 | 29.9 | 29.9 | 134 | 49% | 175% | 0% | 3.8 | 4.4 | 0 | 40 | Jest Sparks 70%, Crescent Blades 27%, Bramble Cradle thorns 3% |
| R20 | Random tapper | 73/200 | 127 | 0 | 33.8 | 33.8 | 159 | 68% | 163% | 69% | 3 | 7.8 | 0 | 40 | Blade 41%, Jest Sparks 23%, Gale Knot 20% |
| R20 | Runner | 0/200 | 200 | 0 | 16.1 | 16.1 | 81 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Crescent Blades 33% |
| B20 | Card-follower | 200/200 | 0 | 0 | 23.4 | 23.4 | 107 | 47% | 151% | 0% | 3.5 | 2 | 0 | 40 | Jest Sparks 81%, Crescent Blades 17%, Bramble Cradle thorns 2% |
| B20 | Blade masher | 33/200 | 167 | 0 | 15.9 | 15.9 | 62 | 94% | 99% | 98% | 0 | 0 | 0 | 40 | Blade 100% |
| B20 | One-spell player | 0/200 | 200 | 0 | 16.1 | 16.1 | 84 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Crescent Blades 23% |
| B20 | Never heals, never guards | 3/200 | 197 | 0 | 16 | 16 | 80 | 98% | 100% | 100% | 0 | 0 | 0 | 40 | Jest Sparks 78%, Crescent Blades 22% |
| B20 | Careful player | 200/200 | 0 | 0 | 24.4 | 24.4 | 113 | 49% | 140% | 0% | 3 | 3.6 | 0 | 40 | Jest Sparks 80%, Crescent Blades 17%, Bramble Cradle thorns 2% |
| B20 | Random tapper | 95/200 | 105 | 0 | 34.1 | 34.1 | 161 | 71% | 164% | 62% | 3.1 | 7.7 | 0 | 40 | Blade 38%, Jest Sparks 28%, Gale Knot 20% |
| B20 | Runner | 0/200 | 200 | 0 | 16 | 16 | 84 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Crescent Blades 22% |

## The final fight, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R20 | Card-follower | 200/200 | 0 | 0 | 41.2 | 41.2 | 199 | 40% | 97% | 0% | 2.2 | 2.2 | 1.9 | 200 | Blade 37%, Jest Sparks 22%, Sealed Fate 19% |
| R20 | Blade masher | 0/200 | 200 | 0 | 42.5 | 42.5 | 172 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R20 | One-spell player | 0/200 | 200 | 0 | 42.3 | 42.3 | 213 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 61%, Crescent Blades 39% |
| R20 | Never heals, never guards | 174/200 | 26 | 0 | 38.1 | 38.1 | 191 | 88% | 90% | 48% | 0 | 0 | 1.8 | 200 | Blade 37%, Sealed Fate 21%, Jest Sparks 21% |
| R20 | Careful player | 200/200 | 0 | 0 | 45.2 | 45.2 | 217 | 40% | 96% | 0% | 2.1 | 7 | 1.9 | 200 | Blade 37%, Jest Sparks 22%, Sealed Fate 19% |
| R20 | Random tapper | 200/200 | 0 | 0 | 37.2 | 37.2 | 185 | 35% | 66% | 1% | 3.1 | 7.3 | 5.4 | 200 | Sealed Fate 37%, Blade 36%, Lunara's Answer 21% |
| R20 | Runner | 0/200 | 200 | 0 | 42.4 | 42.4 | 214 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 61%, Crescent Blades 39% |
| B20 | Card-follower | 200/200 | 0 | 0 | 35.8 | 35.8 | 177 | 40% | 85% | 0% | 2 | 2.1 | 1.9 | 200 | Blade 37%, Jest Sparks 24%, Sealed Fate 19% |
| B20 | Blade masher | 0/200 | 200 | 0 | 42 | 42 | 172 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| B20 | One-spell player | 0/200 | 200 | 0 | 42.2 | 42.2 | 222 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 68%, Crescent Blades 33% |
| B20 | Never heals, never guards | 200/200 | 0 | 0 | 33.5 | 33.5 | 170 | 81% | 81% | 31% | 0 | 0 | 2 | 200 | Blade 37%, Jest Sparks 22%, Sealed Fate 20% |
| B20 | Careful player | 200/200 | 0 | 0 | 39.8 | 39.8 | 198 | 40% | 82% | 0% | 1.8 | 6.6 | 1.9 | 200 | Blade 37%, Jest Sparks 24%, Sealed Fate 17% |
| B20 | Random tapper | 200/200 | 0 | 0 | 35.9 | 35.9 | 180 | 34% | 63% | 0% | 3 | 7 | 5.3 | 200 | Sealed Fate 38%, Blade 36%, Lunara's Answer 20% |
| B20 | Runner | 0/200 | 200 | 0 | 42.3 | 42.3 | 222 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Crescent Blades 33% |

## The final fight, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R20 | Card-follower | 200/200 | 0 | 0 | 61.2 | 61.2 | 294 | 64% | 684% | 0% | 15.4 | 7.9 | 2 | 200 | Blade 37%, Sealed Fate 27%, Jest Sparks 26% |
| R20 | Blade masher | 0/200 | 200 | 0 | 9 | 9 | 40 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R20 | One-spell player | 0/200 | 200 | 0 | 8.9 | 8.9 | 50 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 65%, Crescent Blades 36% |
| R20 | Never heals, never guards | 0/200 | 200 | 0 | 9 | 9 | 47 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 88%, Jest Sparks 9%, Crescent Blades 3% |
| R20 | Careful player | 200/200 | 0 | 0 | 71.2 | 71.2 | 349 | 53% | 484% | 0% | 13.9 | 18.5 | 2.1 | 200 | Blade 37%, Jest Sparks 20%, Sealed Fate 19% |
| R20 | Random tapper | 2/200 | 198 | 0 | 16.1 | 16.1 | 93 | 93% | 134% | 100% | 1.1 | 3.2 | 2.3 | 200 | Blade 55%, Sealed Fate 28%, Lunara's Answer 11% |
| R20 | Runner | 0/200 | 200 | 0 | 8.9 | 8.9 | 50 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 64%, Crescent Blades 36% |
| B20 | Card-follower | 200/200 | 0 | 0 | 52.6 | 52.6 | 262 | 64% | 579% | 0% | 13 | 6.9 | 2.1 | 200 | Blade 37%, Jest Sparks 28%, Sealed Fate 26% |
| B20 | Blade masher | 0/200 | 200 | 0 | 9 | 9 | 40 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| B20 | One-spell player | 0/200 | 200 | 0 | 8.8 | 8.8 | 51 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| B20 | Never heals, never guards | 0/200 | 200 | 0 | 8.9 | 8.9 | 47 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 87%, Jest Sparks 10%, Crescent Blades 3% |
| B20 | Careful player | 200/200 | 0 | 0 | 62.1 | 62.1 | 311 | 52% | 427% | 0% | 11.9 | 16.2 | 2 | 200 | Blade 37%, Jest Sparks 22%, Sealed Fate 19% |
| B20 | Random tapper | 3/200 | 197 | 0 | 16 | 16 | 93 | 80% | 136% | 99% | 1.2 | 3 | 2.3 | 200 | Blade 54%, Sealed Fate 29%, Lunara's Answer 11% |
| B20 | Runner | 0/200 | 200 | 0 | 9 | 9 | 52 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |

## The final fight, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R20 | Card-follower | 82/200 | 90 | 0 | 57.3 | 57.3 | 320 | 71% | 1257% | 69% | 28.5 | 0 | 1.1 | 200 | Blade 49%, Jest Sparks 23%, Sealed Fate 15% |
| R20 | Blade masher | 0/200 | 200 | 0 | 5.3 | 5.3 | 23 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R20 | One-spell player | 0/200 | 200 | 0 | 5.7 | 5.7 | 33 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 58%, Crescent Blades 42% |
| R20 | Never heals, never guards | 0/200 | 200 | 0 | 5.3 | 5.3 | 26 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 96%, Jest Sparks 3%, Crescent Blades 1% |
| R20 | Careful player | 178/200 | 0 | 0 | 85.7 | 85.7 | 446 | 56% | 806% | 22% | 18.3 | 33.2 | 2.1 | 200 | Blade 38%, Jest Sparks 21%, Sealed Fate 20% |
| R20 | Random tapper | 0/200 | 200 | 0 | 8.7 | 8.7 | 52 | - | 115% | 100% | 0.6 | 1.7 | 1.2 | - | Blade 62%, Sealed Fate 26%, Lunara's Answer 9% |
| R20 | Runner | 0/200 | 200 | 0 | 5.6 | 5.6 | 33 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 58%, Crescent Blades 42% |
| B20 | Card-follower | 97/200 | 78 | 0 | 45.9 | 45.9 | 263 | 69% | 1014% | 52% | 22.9 | 0 | 1 | 200 | Blade 51%, Jest Sparks 23%, Sealed Fate 17% |
| B20 | Blade masher | 0/200 | 200 | 0 | 5.3 | 5.3 | 24 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| B20 | One-spell player | 0/200 | 200 | 0 | 5.8 | 5.8 | 35 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 66%, Crescent Blades 34% |
| B20 | Never heals, never guards | 0/200 | 200 | 0 | 5.3 | 5.3 | 26 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 96%, Jest Sparks 3%, Crescent Blades 1% |
| B20 | Careful player | 182/200 | 0 | 0 | 77.6 | 77.6 | 414 | 58% | 755% | 32% | 17.3 | 30.1 | 1.9 | 200 | Blade 38%, Jest Sparks 23%, Sealed Fate 22% |
| B20 | Random tapper | 0/200 | 200 | 0 | 8.3 | 8.3 | 52 | - | 108% | 100% | 0.4 | 1.8 | 1.4 | - | Blade 55%, Sealed Fate 30%, Lunara's Answer 12% |
| B20 | Runner | 0/200 | 200 | 0 | 5.6 | 5.6 | 34 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 64%, Crescent Blades 37% |

## The final fight, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R20 | Card-follower | 0/200 | 200 | 0 | 4.7 | 4.7 | 25 | - | 145% | 100% | 1 | 0 | 0 | - | Blade 100%, Jest Sparks 0% |
| R20 | Blade masher | 0/200 | 200 | 0 | 3.9 | 3.9 | 18 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| R20 | One-spell player | 0/200 | 200 | 0 | 3.9 | 3.9 | 25 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 62%, Crescent Blades 38% |
| R20 | Never heals, never guards | 0/200 | 200 | 0 | 3.9 | 3.9 | 18 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100%, Crescent Blades 0% |
| R20 | Careful player | 0/200 | 98 | 0 | 67.5 | 67.5 | 472 | - | 303% | 100% | 3.7 | 58.5 | 0 | - | Blade 92%, Jest Sparks 4%, Bramble Cradle thorns 3% |
| R20 | Random tapper | 0/200 | 200 | 0 | 4.9 | 4.9 | 32 | - | 110% | 100% | 0.4 | 0.9 | 0.8 | - | Blade 60%, Sealed Fate 26%, Lunara's Answer 12% |
| R20 | Runner | 0/200 | 200 | 0 | 3.9 | 3.9 | 24 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 63%, Crescent Blades 37% |
| B20 | Card-follower | 0/200 | 200 | 0 | 4.8 | 4.8 | 25 | - | 148% | 100% | 1.1 | 0 | 0 | - | Blade 100%, Jest Sparks 0% |
| B20 | Blade masher | 0/200 | 200 | 0 | 3.9 | 3.9 | 18 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| B20 | One-spell player | 0/200 | 200 | 0 | 3.9 | 3.9 | 25 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| B20 | Never heals, never guards | 0/200 | 200 | 0 | 3.9 | 3.9 | 18 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100%, Crescent Blades 0% |
| B20 | Careful player | 1/200 | 90 | 0 | 71.8 | 71.8 | 505 | 84% | 307% | 100% | 3.7 | 62.7 | 0 | 200 | Blade 91%, Jest Sparks 5%, Bramble Cradle thorns 3% |
| B20 | Random tapper | 0/200 | 200 | 0 | 5 | 5 | 33 | - | 109% | 100% | 0.4 | 0.9 | 0.8 | - | Blade 60%, Sealed Fate 26%, Lunara's Answer 12% |
| B20 | Runner | 0/200 | 200 | 0 | 3.9 | 3.9 | 25 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 31% |

