# The Stormwall: the fights, as the virtual play testers found them

To make this report again (about a minute): `node tests/stormwall/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/stormwall/playtest.mjs --check`.

Made 2026-12-22 00:41 UTC. 140 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 165 s through the same rules file the page uses (`game/stormwall/fight_core.js` with the land's table `game/stormwall/storm_fights.json`). **Targets: 134 of 136 met.**

## In plain words

- **Too easy:** 1 snarl at A13: even the Blade masher always wins and is at worst 7% down; 1 snarl at L14: even the Blade masher always wins and is at worst 1% down; 1 snarl at L14best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L14: even the Blade masher always wins and is at worst 10% down; 2 snarls at L14best: even the Blade masher always wins and is at worst 4% down; 3 snarls at L14best: even the Blade masher always wins and is at worst 13% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** none found: a player who plays the same way gets the same outcome almost every time.
- **Spells:** never cast by the card-follower or the careful player: Thornwake. Better than her own bolt: none. (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Wrecklight. No foe on the Stormwall is weak or strong to an element.)
- **The Wrecklight (one fight in three parts), careful player and card-follower:** The Wrecklight, Easy at L14: the careful player 200, the card-follower 200 of 200; The Wrecklight, Easy at L14best: the careful player 200, the card-follower 200 of 200; The Wrecklight, Medium at L14: the careful player 200, the card-follower 200 of 200; The Wrecklight, Medium at L14best: the careful player 200, the card-follower 200 of 200; The Wrecklight, Hard at L14: the careful player 200, the card-follower 198 of 200; The Wrecklight, Hard at L14best: the careful player 200, the card-follower 197 of 200; The Wrecklight, Crazy at L14: the careful player 47, the card-follower 1 of 200; The Wrecklight, Crazy at L14best: the careful player 80, the card-follower 1 of 200.
- **Targets missed (2):**
  - An anchor husk: the Blade masher wins at most half the time (a Blade only glances off a leg of thread that is not frayed: a spell first, then the Blade). An anchor husk, L14, Blade masher: wins 62%, wants at most 50%.
  - The Wrecklight on Hard: the card-follower wins only about a fifth to three quarters of the time. The Wrecklight, Hard, L14, Card-follower: wins 99%, wants at most 75%.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The Wrecklight is one fight (the Stormwall's gate has no other).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A13**: arriving from Harvest Downs with nothing carried (storm_arrive.json): level 13, the altar the lands before left. Level 13, 1230 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, Toad skull, Acorns and oak leaves, 13 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage, Foxfire Lure; great rituals (the Wrecklight only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **L14**: the Stormwall's shortest way to level 14 (its places and camp altars in order), the level-13 finds taken and worn, the altar set again with the new pieces. Level 14, 1430 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, Toad skull, Acorns and oak leaves, Conch, 14 candles. Worn: Io Sea-Glass Knife, Leather Bracers, Silver Thimble, Gull-Wing Necklace; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage, Foxfire Lure; great rituals (the Wrecklight only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 118, Kore 158; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **L14best**: every place, camp altar and find of the Stormwall, at level 14 just before the great altar, the gear worn where it serves best and the altar set for strength in a fight. Level 14, 1430 XP. Altar: Stoneware crock, Flint blades, Potion bottle, Lily-pad jar, Conch, Moonstones, Briar crowns, Galaxy pot, Splintered shards, Pearls, Lilac blossom, Basket of yarn, Brass crescents, Water lilies, Heron skull, Bog myrtle, 14 candles. Worn: Io Sea-Glass Knife, Leather Bracers, Moth Brooch, Gull-Wing Necklace; Kore Reaper's Scythe, Bell Bangle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage, Foxfire Lure; great rituals (the Wrecklight only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 128, Kore 168; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights are played with all three kits; the Wrecklight with L14 and L14best (it rises at level 14).

## The testers (tests/stormwall/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against a great beastie what the bar says its part takes (Blade, a spell or her great ritual, and her first spell while it gathers), and Blade when a thread frays; at a gate Lunar Mend when a witch is near half (under 60) or down, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Crescent Blades, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm and the size of its blows: Lunar Mend when a witch is under 55, down, or could fall to the next blow; before a sweep Bramble Cradle, and Mirage to draw the blows when a witch is low; against a great beastie what its part takes, with her strongest spell; keeps a mark, a flame and a moon going once she has them, and sends Envoi where it counts; Blade when a thread frays; in a pack the weakest foe first.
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
| crazy | hit 125, sweep 95, sweepEvery 2, gauge 2.8, retort true, mend 0, fits 0.7 to 1.35 |

## The targets (proposals: docs/balance/stormwall-targets.json)

- MET (4 of 4): Snarls in nets and cork floats (levels 13 and 14): the card-follower and the careful player always win; against one snarl they are at worst 2 to 20% down (Home Isle's and Mirrormere's band).
- MET (4 of 4): The same against two snarls: 8 to 35% down.
- MET (4 of 4): The same against three snarls: 15 to 50% down.
- MET (4 of 4): An anchor husk on the cliff road: the card-follower and the careful player always win, at worst 10 to 40% down.
- MET (8 of 8): Every random fight with the best kit the Stormwall gives: the card-follower and the careful player always win (no band: the reward for exploring).
- MET (2 of 2): Snarls: the Blade masher wins too (blades cut nets).
- MISSED (1 of 2): An anchor husk: the Blade masher wins at most half the time (a Blade only glances off a leg of thread that is not frayed: a spell first, then the Blade).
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
- MISSED (0 of 1): The Wrecklight on Hard: the card-follower wins only about a fifth to three quarters of the time.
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
| A13 | Io | Crescent Blades | Moon | 93 | 93 | 76 |
| A13 | Io | Thornwake | Root | 57 | 58 | 49 |
| A13 | Io | Lunara's Answer | Moon | 937 | 938 | 932 |
| A13 | Kore | Jest Sparks | Hollow | 221 | 222 | 147 |
| A13 | Kore | Gale Knot | Gale | 192 | 190 | 127 |
| A13 | Kore | Foxfire Lure | Ember | 123 | 123 | 83 |
| A13 | Kore | Sealed Fate | Hollow | 1528 | 1559 | 1532 |
| L14 | Io | Crescent Blades | Moon | 95 | 95 | 77 |
| L14 | Io | Thornwake | Root | 57 | 57 | 48 |
| L14 | Io | Lunara's Answer | Moon | 938 | 931 | 941 |
| L14 | Kore | Jest Sparks | Hollow | 220 | 222 | 147 |
| L14 | Kore | Gale Knot | Gale | 209 | 208 | 140 |
| L14 | Kore | Foxfire Lure | Ember | 123 | 123 | 82 |
| L14 | Kore | Sealed Fate | Hollow | 1592 | 1543 | 1523 |
| L14best | Io | Crescent Blades | Moon | 93 | 93 | 78 |
| L14best | Io | Thornwake | Root | 57 | 57 | 48 |
| L14best | Io | Lunara's Answer | Moon | 930 | 917 | 926 |
| L14best | Kore | Jest Sparks | Hollow | 255 | 254 | 169 |
| L14best | Kore | Gale Knot | Gale | 209 | 210 | 140 |
| L14best | Kore | Foxfire Lure | Ember | 124 | 123 | 83 |
| L14best | Kore | Sealed Fate | Hollow | 1570 | 1515 | 1541 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A13 | Card-follower | 200/200 | 0 | 0 | 3.7 | 3.7 | 19 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| A13 | Blade masher | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A13 | One-spell player | 200/200 | 0 | 0 | 3.7 | 3.7 | 19 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| A13 | Never heals, never guards | 200/200 | 0 | 0 | 3.6 | 3.6 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| A13 | Careful player | 200/200 | 0 | 0 | 3.7 | 3.7 | 19 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| A13 | Random tapper | 106/200 | 0 | 94 | 4.9 | 4.9 | 22 | 8% | 7% | 0% | 0.4 | 0.8 | 0 | 8 | Blade 27%, Gale Knot 22%, Jest Sparks 22% |
| A13 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 1% | 0% | 0 | 0 | 0 | - |  |
| L14 | Card-follower | 200/200 | 0 | 0 | 3.7 | 3.7 | 19 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 24% |
| L14 | Blade masher | 200/200 | 0 | 0 | 2.3 | 2.3 | 8 | 1% | 1% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L14 | One-spell player | 200/200 | 0 | 0 | 3.7 | 3.7 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| L14 | Never heals, never guards | 200/200 | 0 | 0 | 3.7 | 3.7 | 19 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| L14 | Careful player | 200/200 | 0 | 0 | 3.9 | 3.9 | 20 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Gale Knot 74%, Crescent Blades 26% |
| L14 | Random tapper | 134/200 | 0 | 66 | 4.2 | 4.2 | 19 | 6% | 5% | 0% | 0.3 | 0.7 | 0 | 8 | Blade 38%, foxfireLure 17%, Gale Knot 17% |
| L14 | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L14best | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Crescent Blades 22% |
| L14best | Blade masher | 200/200 | 0 | 0 | 1.6 | 1.6 | 5 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L14best | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Crescent Blades 22% |
| L14best | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| L14best | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Crescent Blades 22% |
| L14best | Random tapper | 137/200 | 0 | 63 | 3.5 | 3.5 | 16 | 3% | 3% | 0% | 0.3 | 0.7 | 0 | 8 | Blade 49%, Jest Sparks 17%, Gale Knot 15% |
| L14best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A13 | Card-follower | 200/200 | 0 | 0 | 7.4 | 11.1 | 37 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 24% |
| A13 | Blade masher | 200/200 | 0 | 0 | 8.2 | 12.3 | 31 | 25% | 25% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A13 | One-spell player | 200/200 | 0 | 0 | 7.5 | 11.2 | 38 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| A13 | Never heals, never guards | 200/200 | 0 | 0 | 7.4 | 11.1 | 37 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 24% |
| A13 | Careful player | 200/200 | 0 | 0 | 7.4 | 11.1 | 37 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 24% |
| A13 | Random tapper | 79/200 | 0 | 121 | 7.9 | 11.6 | 39 | 30% | 24% | 0% | 0.6 | 1.3 | 0 | 16 | Blade 25%, foxfireLure 22%, Jest Sparks 21% |
| A13 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 4% | 1% | 0 | 0 | 0 | - |  |
| L14 | Card-follower | 200/200 | 0 | 0 | 7.4 | 11.2 | 37 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 24% |
| L14 | Blade masher | 200/200 | 0 | 0 | 4.7 | 7 | 17 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L14 | One-spell player | 200/200 | 0 | 0 | 7.4 | 11.1 | 37 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 24% |
| L14 | Never heals, never guards | 200/200 | 0 | 0 | 7.5 | 11.2 | 37 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Crescent Blades 25% |
| L14 | Careful player | 200/200 | 0 | 0 | 6.8 | 11.8 | 35 | 16% | 16% | 0% | 0 | 0 | 0 | 16 | Gale Knot 75%, Crescent Blades 25% |
| L14 | Random tapper | 94/200 | 0 | 106 | 7.1 | 10.4 | 35 | 21% | 19% | 0% | 0.6 | 1.2 | 0 | 16 | Blade 34%, Gale Knot 22%, Jest Sparks 17% |
| L14 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L14best | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L14best | Blade masher | 200/200 | 0 | 0 | 3 | 4.5 | 11 | 4% | 4% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L14best | One-spell player | 200/200 | 0 | 0 | 7.1 | 10.3 | 37 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Crescent Blades 27% |
| L14best | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 27% |
| L14best | Careful player | 200/200 | 0 | 0 | 6.7 | 11.7 | 36 | 15% | 15% | 0% | 0 | 0 | 0 | 16 | Gale Knot 70%, Crescent Blades 25%, Jest Sparks 4% |
| L14best | Random tapper | 113/200 | 0 | 87 | 6.2 | 8.6 | 30 | 13% | 13% | 0% | 0.4 | 1 | 0 | 16 | Blade 49%, Gale Knot 15%, foxfireLure 14% |
| L14best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A13 | Card-follower | 200/200 | 0 | 0 | 11.2 | 18.6 | 58 | 47% | 47% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| A13 | Blade masher | 200/200 | 0 | 0 | 12.4 | 20.6 | 50 | 53% | 53% | 4% | 0 | 0 | 0 | 24 | Blade 100% |
| A13 | One-spell player | 200/200 | 0 | 0 | 11.3 | 18.8 | 59 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| A13 | Never heals, never guards | 200/200 | 0 | 0 | 11.3 | 18.7 | 58 | 47% | 47% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| A13 | Careful player | 200/200 | 0 | 0 | 12.1 | 19.5 | 63 | 40% | 50% | 0% | 0.9 | 0 | 0 | 24 | Jest Sparks 76%, Crescent Blades 24% |
| A13 | Random tapper | 32/200 | 3 | 165 | 9.2 | 14.1 | 49 | 62% | 46% | 6% | 0.7 | 1.5 | 0 | 24 | Blade 27%, foxfireLure 21%, Jest Sparks 20% |
| A13 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L14 | Card-follower | 200/200 | 0 | 0 | 11.2 | 18.7 | 58 | 45% | 45% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 74%, Crescent Blades 26% |
| L14 | Blade masher | 200/200 | 0 | 0 | 7 | 11.6 | 27 | 25% | 25% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L14 | One-spell player | 200/200 | 0 | 0 | 11.3 | 18.8 | 58 | 45% | 45% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| L14 | Never heals, never guards | 200/200 | 0 | 0 | 11.3 | 18.6 | 58 | 45% | 45% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 74%, Crescent Blades 26% |
| L14 | Careful player | 200/200 | 0 | 0 | 7 | 13.7 | 39 | 27% | 27% | 0% | 0 | 0 | 0 | 24 | Gale Knot 83%, Crescent Blades 17% |
| L14 | Random tapper | 51/200 | 0 | 149 | 8 | 11.9 | 41 | 42% | 35% | 2% | 0.7 | 1.3 | 0 | 24 | Blade 33%, Gale Knot 25%, Jest Sparks 17% |
| L14 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L14best | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 58 | 40% | 40% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L14best | Blade masher | 200/200 | 0 | 0 | 4.6 | 7.7 | 18 | 13% | 13% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L14best | One-spell player | 200/200 | 0 | 0 | 11 | 18 | 58 | 40% | 40% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L14best | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 58 | 40% | 40% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L14best | Careful player | 200/200 | 0 | 0 | 7.1 | 13.7 | 40 | 25% | 25% | 0% | 0 | 0 | 0 | 24 | Gale Knot 81%, Crescent Blades 17%, Jest Sparks 3% |
| L14best | Random tapper | 79/200 | 0 | 121 | 7.6 | 11.2 | 39 | 30% | 26% | 1% | 0.6 | 1.3 | 0 | 24 | Blade 44%, Gale Knot 22%, Jest Sparks 12% |
| L14best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 5% | 1% | 0 | 0 | 0 | - |  |

## An anchor husk

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A13 | Card-follower | 200/200 | 0 | 0 | 12.1 | 12.1 | 52 | 37% | 37% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 73%, Crescent Blades 27% |
| A13 | Blade masher | 0/200 | 200 | 0 | 29.1 | 29.1 | 112 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| A13 | One-spell player | 0/200 | 200 | 0 | 28.8 | 28.8 | 140 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |
| A13 | Never heals, never guards | 200/200 | 0 | 0 | 12.1 | 12.1 | 52 | 37% | 37% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 73%, Crescent Blades 27% |
| A13 | Careful player | 200/200 | 0 | 0 | 12.8 | 12.8 | 56 | 35% | 40% | 0% | 0.6 | 0 | 0 | 40 | Jest Sparks 74%, Crescent Blades 26% |
| A13 | Random tapper | 8/200 | 1 | 191 | 11.5 | 11.5 | 50 | 43% | 26% | 1% | 0.8 | 2.1 | 0 | 40 | foxfireLure 26%, Gale Knot 25%, Jest Sparks 25% |
| A13 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L14 | Card-follower | 200/200 | 0 | 0 | 12.2 | 12.2 | 52 | 36% | 36% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 73%, Crescent Blades 27% |
| L14 | Blade masher | 123/200 | 77 | 0 | 27.6 | 27.6 | 103 | 88% | 92% | 64% | 0 | 0 | 0 | 40 | Blade 100% |
| L14 | One-spell player | 0/200 | 200 | 0 | 29.1 | 29.1 | 141 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |
| L14 | Never heals, never guards | 200/200 | 0 | 0 | 12.1 | 12.1 | 52 | 35% | 35% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 72%, Crescent Blades 28% |
| L14 | Careful player | 200/200 | 0 | 0 | 12.5 | 12.5 | 55 | 29% | 30% | 0% | 0.3 | 0 | 0 | 40 | Gale Knot 72%, Crescent Blades 28% |
| L14 | Random tapper | 10/200 | 0 | 190 | 11.5 | 11.5 | 50 | 40% | 24% | 0% | 1 | 1.9 | 0 | 40 | foxfireLure 27%, Jest Sparks 24%, Gale Knot 22% |
| L14 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L14best | Card-follower | 200/200 | 0 | 0 | 11.7 | 11.7 | 51 | 32% | 32% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 79%, Crescent Blades 21% |
| L14best | Blade masher | 200/200 | 0 | 0 | 16.6 | 16.6 | 58 | 49% | 49% | 0% | 0 | 0 | 0 | 40 | Blade 100% |
| L14best | One-spell player | 0/200 | 200 | 0 | 31.6 | 31.6 | 156 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 80%, Crescent Blades 20% |
| L14best | Never heals, never guards | 200/200 | 0 | 0 | 11.8 | 11.8 | 51 | 32% | 32% | 0% | 0 | 0 | 0 | 40 | Jest Sparks 79%, Crescent Blades 21% |
| L14best | Careful player | 200/200 | 0 | 0 | 12.3 | 12.3 | 54 | 30% | 34% | 0% | 0.5 | 0 | 0 | 40 | Jest Sparks 81%, Crescent Blades 19% |
| L14best | Random tapper | 12/200 | 0 | 188 | 11.2 | 11.2 | 49 | 44% | 21% | 0% | 0.8 | 1.8 | 0 | 40 | Jest Sparks 23%, Blade 22%, foxfireLure 19% |
| L14best | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## The Wrecklight, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L14 | Card-follower | 200/200 | 0 | 0 | 25.3 | 25.3 | 113 | 38% | 80% | 0% | 1.9 | 2.2 | 1.3 | 120 | Blade 38%, Jest Sparks 27%, Sealed Fate 20% |
| L14 | Blade masher | 0/200 | 200 | 0 | 30.5 | 30.5 | 117 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14 | One-spell player | 0/200 | 200 | 0 | 30.6 | 30.6 | 148 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L14 | Never heals, never guards | 200/200 | 0 | 0 | 22.4 | 22.4 | 101 | 67% | 67% | 12% | 0 | 0 | 1.4 | 120 | Blade 38%, Jest Sparks 23%, Sealed Fate 19% |
| L14 | Careful player | 200/200 | 0 | 0 | 26.6 | 26.6 | 124 | 38% | 72% | 0% | 1.5 | 3.7 | 1.4 | 120 | Blade 38%, Sealed Fate 18%, Gale Knot 17% |
| L14 | Random tapper | 195/200 | 5 | 0 | 36.4 | 36.4 | 175 | 48% | 89% | 11% | 3 | 6.4 | 4.8 | 120 | Sealed Fate 38%, Lunara's Answer 27%, Blade 18% |
| L14 | Runner | 0/200 | 200 | 0 | 30.7 | 30.7 | 148 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L14best | Card-follower | 200/200 | 0 | 0 | 19.3 | 19.3 | 93 | 33% | 57% | 0% | 1.1 | 0.9 | 1.5 | 120 | Blade 38%, Jest Sparks 27%, Sealed Fate 16% |
| L14best | Blade masher | 0/200 | 200 | 0 | 31.8 | 31.8 | 122 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14best | One-spell player | 0/200 | 200 | 0 | 31.7 | 31.7 | 157 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Crescent Blades 25% |
| L14best | Never heals, never guards | 200/200 | 0 | 0 | 18.6 | 18.6 | 89 | 54% | 54% | 3% | 0 | 0 | 1.8 | 120 | Blade 38%, Jest Sparks 24%, Lunara's Answer 17% |
| L14best | Careful player | 200/200 | 0 | 0 | 20.8 | 20.8 | 101 | 40% | 55% | 0% | 1 | 2.6 | 1.5 | 120 | Blade 38%, Jest Sparks 17%, Sealed Fate 16% |
| L14best | Random tapper | 199/200 | 1 | 0 | 31.4 | 31.4 | 152 | 41% | 71% | 4% | 2.5 | 5.6 | 4.1 | 120 | Sealed Fate 34%, Blade 28%, Lunara's Answer 23% |
| L14best | Runner | 0/200 | 200 | 0 | 31.7 | 31.7 | 156 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Crescent Blades 25% |

## The Wrecklight, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L14 | Card-follower | 200/200 | 0 | 0 | 47.8 | 47.8 | 209 | 55% | 489% | 0% | 11.8 | 6.4 | 2 | 120 | Blade 37%, Jest Sparks 30%, Sealed Fate 26% |
| L14 | Blade masher | 0/200 | 200 | 0 | 13 | 13 | 53 | - | 101% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14 | One-spell player | 0/200 | 200 | 0 | 13 | 13 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L14 | Never heals, never guards | 0/200 | 200 | 0 | 12.8 | 12.8 | 57 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 89%, Jest Sparks 7%, Crescent Blades 3% |
| L14 | Careful player | 200/200 | 0 | 0 | 44.2 | 44.2 | 204 | 58% | 348% | 0% | 7.1 | 8.6 | 2 | 120 | Blade 37%, Sealed Fate 21%, Gale Knot 16% |
| L14 | Random tapper | 17/200 | 183 | 0 | 25.2 | 25.2 | 131 | 88% | 179% | 94% | 2.1 | 4.6 | 3.4 | 120 | Sealed Fate 40%, Blade 24%, Lunara's Answer 18% |
| L14 | Runner | 0/200 | 200 | 0 | 13.2 | 13.2 | 68 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L14best | Card-follower | 200/200 | 0 | 0 | 33.9 | 33.9 | 156 | 51% | 314% | 0% | 8.1 | 4.4 | 2 | 120 | Blade 37%, Jest Sparks 30%, Sealed Fate 23% |
| L14best | Blade masher | 0/200 | 200 | 0 | 11.6 | 11.6 | 47 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14best | One-spell player | 0/200 | 200 | 0 | 11.7 | 11.7 | 62 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 27% |
| L14best | Never heals, never guards | 0/200 | 200 | 0 | 11.5 | 11.5 | 56 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 73%, Jest Sparks 20%, Crescent Blades 7% |
| L14best | Careful player | 200/200 | 0 | 0 | 34.7 | 34.7 | 165 | 55% | 260% | 0% | 4.9 | 7.2 | 2 | 120 | Blade 37%, Sealed Fate 20%, Jest Sparks 15% |
| L14best | Random tapper | 6/200 | 194 | 0 | 19.4 | 19.4 | 105 | 70% | 139% | 99% | 1.3 | 3.6 | 2.6 | 120 | Blade 38%, Sealed Fate 32%, Lunara's Answer 14% |
| L14best | Runner | 0/200 | 200 | 0 | 11.6 | 11.6 | 61 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |

## The Wrecklight, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L14 | Card-follower | 198/200 | 2 | 0 | 51 | 51 | 225 | 57% | 582% | 2% | 14.1 | 7.3 | 2 | 120 | Blade 37%, Jest Sparks 31%, Sealed Fate 26% |
| L14 | Blade masher | 0/200 | 200 | 0 | 9.8 | 9.8 | 42 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14 | One-spell player | 0/200 | 200 | 0 | 10.5 | 10.5 | 56 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |
| L14 | Never heals, never guards | 0/200 | 200 | 0 | 10 | 10 | 44 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 96%, Jest Sparks 3%, Crescent Blades 2% |
| L14 | Careful player | 200/200 | 0 | 0 | 46.3 | 46.3 | 217 | 60% | 413% | 2% | 8.4 | 10.2 | 2 | 120 | Blade 37%, Sealed Fate 21%, Gale Knot 14% |
| L14 | Random tapper | 1/200 | 199 | 0 | 16.7 | 16.7 | 93 | 99% | 142% | 100% | 1.2 | 2.8 | 2.3 | 120 | Sealed Fate 41%, Blade 28%, Lunara's Answer 18% |
| L14 | Runner | 0/200 | 200 | 0 | 10.4 | 10.4 | 56 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 27% |
| L14best | Card-follower | 197/200 | 3 | 0 | 35.7 | 35.7 | 165 | 55% | 374% | 2% | 9.3 | 4.7 | 1.8 | 120 | Blade 37%, Jest Sparks 31%, Sealed Fate 26% |
| L14best | Blade masher | 0/200 | 200 | 0 | 9.5 | 9.5 | 41 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14best | One-spell player | 0/200 | 200 | 0 | 10.6 | 10.6 | 57 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Crescent Blades 25% |
| L14best | Never heals, never guards | 0/200 | 200 | 0 | 9.6 | 9.6 | 47 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 79%, Jest Sparks 16%, Crescent Blades 5% |
| L14best | Careful player | 200/200 | 0 | 0 | 37.2 | 37.2 | 179 | 55% | 315% | 3% | 6.8 | 8.8 | 2 | 120 | Blade 37%, Sealed Fate 22%, Jest Sparks 15% |
| L14best | Random tapper | 4/200 | 196 | 0 | 16.6 | 16.6 | 92 | 73% | 139% | 99% | 1.2 | 2.9 | 2.1 | 120 | Blade 42%, Sealed Fate 32%, Lunara's Answer 13% |
| L14best | Runner | 0/200 | 200 | 0 | 10.6 | 10.6 | 57 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |

## The Wrecklight, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L14 | Card-follower | 1/200 | 199 | 0 | 17.9 | 17.9 | 82 | 88% | 514% | 100% | 7.7 | 0 | 0 | 120 | Blade 90%, Jest Sparks 10%, Sealed Fate 1% |
| L14 | Blade masher | 0/200 | 200 | 0 | 5.6 | 5.6 | 24 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14 | One-spell player | 0/200 | 200 | 0 | 5.5 | 5.5 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Crescent Blades 33% |
| L14 | Never heals, never guards | 0/200 | 200 | 0 | 5.5 | 5.5 | 24 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14 | Careful player | 47/200 | 153 | 0 | 47.2 | 47.2 | 230 | 80% | 964% | 87% | 15.8 | 14.4 | 0.6 | 120 | Blade 56%, foxfireLure 14%, Sealed Fate 12% |
| L14 | Random tapper | 0/200 | 200 | 0 | 6.8 | 6.8 | 41 | - | 115% | 100% | 0.5 | 1.2 | 0.9 | - | Sealed Fate 36%, Blade 34%, Lunara's Answer 22% |
| L14 | Runner | 0/200 | 200 | 0 | 5.6 | 5.6 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 68%, Crescent Blades 32% |
| L14best | Card-follower | 1/200 | 199 | 0 | 13.8 | 13.8 | 69 | 85% | 396% | 100% | 6 | 0 | 0.1 | 120 | Blade 83%, Jest Sparks 16%, Sealed Fate 2% |
| L14best | Blade masher | 0/200 | 200 | 0 | 4.6 | 4.6 | 20 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L14best | One-spell player | 0/200 | 200 | 0 | 4.6 | 4.6 | 27 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L14best | Never heals, never guards | 0/200 | 200 | 0 | 4.6 | 4.6 | 20 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100%, Jest Sparks 0% |
| L14best | Careful player | 80/200 | 120 | 0 | 40.7 | 40.7 | 202 | 70% | 791% | 74% | 14.2 | 12.8 | 0.9 | 120 | Blade 50%, Sealed Fate 16%, foxfireLure 15% |
| L14best | Random tapper | 0/200 | 200 | 0 | 5.7 | 5.7 | 36 | - | 111% | 100% | 0.5 | 1 | 0.8 | - | Blade 46%, Sealed Fate 30%, Lunara's Answer 18% |
| L14best | Runner | 0/200 | 200 | 0 | 4.6 | 4.6 | 27 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |

