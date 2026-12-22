# Harvest Downs: the fights, as the virtual play testers found them

To make this report again (about a minute): `node tests/harvest/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/harvest/playtest.mjs --check`.

Made 2026-12-22 00:35 UTC. 140 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 115 s through the same rules file the page uses (`game/harvest/fight_core.js` with the land's table `game/harvest/harvest_fights.json`). **Targets: 133 of 136 met.**

## In plain words

- **Too easy:** 1 snarl at A11: even the Blade masher always wins and is at worst 7% down; 1 snarl at L12: even the Blade masher always wins and is at worst 2% down; 1 snarl at L12best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L12: even the Blade masher always wins and is at worst 11% down; 2 snarls at L12best: even the Blade masher always wins and is at worst 5% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** The Gleaner, Hard at L12: the card-follower, playing the same way every time, wins 64%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Gleaner reaps.)
- **Spells:** never cast by the card-follower or the careful player: Thornwake, Gale Knot. Better than her own bolt: none. (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Gleaner. No foe on Harvest Downs is weak or strong to an element.)
- **The Gleaner, setting by setting:** The Gleaner, Easy at L12: the careful player 200 of 200, the card-follower 200; The Gleaner, Easy at L12best: the careful player 200 of 200, the card-follower 200; The Gleaner, Medium at L12: the careful player 200 of 200, the card-follower 200; The Gleaner, Medium at L12best: the careful player 200 of 200, the card-follower 200; The Gleaner, Hard at L12: the careful player 150 of 200, the card-follower 127; The Gleaner, Hard at L12best: the careful player 200 of 200, the card-follower 200; The Gleaner, Crazy at L12: the careful player 2 of 200, the card-follower 0; The Gleaner, Crazy at L12best: the careful player 173 of 200, the card-follower 0.
- **Targets missed (3):**
  - A scarecrow husk: the Blade masher wins at most half the time (a Blade only glances off a leg of thread that is not frayed: the lore's 'cut the legs of thread' needs a spell first). A scarecrow husk, L12, Blade masher: wins 90%, wants at most 50%.
  - The Gleaner on Crazy, typical kit: the careful player wins only about 1 in 5 (5 to 30 in 100). The Gleaner, Crazy, L12, Careful player: wins 1%, wants at least 5%.
  - The Gleaner, every setting: nobody wins it in fewer than about 14 turns (one fight, where Mirrormere's gate was three in a row). The Gleaner, Easy, L12, Random tapper: won once in 13 turns, wants at least 14.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The Gleaner is one fight (Harvest Downs is not a numbered gate).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A11**: arriving from Northwood (harvest_arrive.json): level 11, the altar Northwood's great altar left. Level 11, 1040 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, 11 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Gleaner only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6. Set on: Io nothing; Kore nothing.
- **L12**: Harvest Downs' shortest way, the moment level 12 comes: the level-11 finds (the Straw Star, the Reaper's Scythe worn), the altar set with the land's level-12 test plan (the arriving pieces and the Straw Star at camp 1). Level 12, 1230 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, Bog myrtle, A star of plaited straw, 12 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Reaper's Scythe. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle, Harvest Moon; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Gleaner only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6. Set on: Io nothing; Kore nothing.
- **L12best**: every place, camp altar and find of Harvest Downs, the Rite of the Last Sheaf done, at level 12 just before the great altar, the gear worn where it serves best, the altar set for strength in a fight, Jester's Luck and Second Wind on where they fit. Level 12, 1230 XP. Altar: Stoneware crock, Flint blades, Potion bottle, Lily-pad jar, Moonstones, Briar crowns, Galaxy pot, Splintered shards, Pearls, Lilac blossom, Basket of yarn, Brass crescents, Water lilies, Heron skull, 12 candles. Worn: Io Moonpetal Staff, Leather Bracers, Moth Brooch; Kore Reaper's Scythe. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Gleaner only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 122, Kore 162; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6. Set on: Io Second Wind; Kore Jester's Luck.

Random fights are played with all three kits; the Gleaner with L12 and L12best (it turns to them at level 12).

## The testers (tests/harvest/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against a great beastie what the bar says its part takes (Blade, a spell or her great ritual, and her first spell while it gathers), and Blade when a thread frays; at a gate Lunar Mend when a witch is near half (under 60) or down, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Crescent Blades, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm and the size of its blows: Lunar Mend when a witch is under 55, down, or could fall to the next blow; before a sweep Bramble Cradle, and Mirage to draw the blows when a witch is low; against a great beastie what its part takes, with her strongest spell; keeps a mark, a flame and a moon going once she has them, and sends Envoi where it counts; Blade when a thread frays; in a pack the weakest foe first.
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
| hard | hit 73, sweep 53, sweepEvery 3, gauge 3, retort true, mend 0 |
| crazy | hit 121, sweep 93, sweepEvery 2, gauge 2.8, retort true, mend 0, parts {"curse":2500} {"curse":2400} {"curse":1900} |

## The targets (proposals: docs/balance/harvest-targets.json)

- MET (4 of 4): Snarls (levels 11 and 12): the card-follower and the careful player always win; against one snarl they are at worst 2 to 20% down (Home Isle's and Mirrormere's band).
- MET (4 of 4): The same against two snarls: 10 to 35% down.
- MET (4 of 4): The same against three snarls: 20 to 50% down.
- MET (4 of 4): A scarecrow husk in a field: the card-follower (who Blades a frayed leg, as the lesson card says) and the careful player always win, at worst 8 to 40% down.
- MET (8 of 8): Every random fight with the best kit the downs give: the card-follower and the careful player always win (no band: by then they are meant to be easy).
- MET (2 of 2): Snarls: the Blade masher wins too (blades are good against snarls, as on Mirrormere).
- MISSED (1 of 2): A scarecrow husk: the Blade masher wins at most half the time (a Blade only glances off a leg of thread that is not frayed: the lore's 'cut the legs of thread' needs a spell first).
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
- MISSED (0 of 1): The Gleaner on Crazy, typical kit: the careful player wins only about 1 in 5 (5 to 30 in 100).
- MET (1 of 1): The Gleaner on Crazy, best kit: noticeably more wins than with the typical kit, at least 10 in 100 more (exploring matters).
- MET (2 of 2): The Gleaner on Crazy: the card-follower wins rarely (under about 1 in 3).
- MET (8 of 8): The Gleaner, every setting: the Blade masher never wins (its heart and husk barely feel a blade).
- MET (16 of 16): The Gleaner, every setting: the one-spell player never wins (its threads and husk barely feel her bolt).
- MISSED (55 of 56): The Gleaner, every setting: nobody wins it in fewer than about 14 turns (one fight, where Mirrormere's gate was three in a row).

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a scarecrow husk | To the Gleaner (before its part's share) |
|---|---|---|---|---|---|---|
| A11 | Io | Crescent Blades | Moon | 94 | 91 | 77 |
| A11 | Io | Thornwake | Root | 59 | 57 | 48 |
| A11 | Io | Lunara's Answer | Moon | 943 | 942 | 927 |
| A11 | Kore | Jest Sparks | Hollow | 220 | 219 | 146 |
| A11 | Kore | Gale Knot | Gale | 192 | 191 | 129 |
| A11 | Kore | Sealed Fate | Hollow | 1548 | 1543 | 1536 |
| L12 | Io | Crescent Blades | Moon | 93 | 94 | 78 |
| L12 | Io | Thornwake | Root | 57 | 58 | 48 |
| L12 | Io | Lunara's Answer | Moon | 931 | 944 | 927 |
| L12 | Kore | Jest Sparks | Hollow | 220 | 221 | 148 |
| L12 | Kore | Gale Knot | Gale | 192 | 191 | 128 |
| L12 | Kore | Sealed Fate | Hollow | 1524 | 1526 | 1521 |
| L12best | Io | Crescent Blades | Moon | 92 | 92 | 77 |
| L12best | Io | Thornwake | Root | 57 | 58 | 48 |
| L12best | Io | Lunara's Answer | Moon | 920 | 952 | 927 |
| L12best | Kore | Jest Sparks | Hollow | 220 | 221 | 148 |
| L12best | Kore | Gale Knot | Gale | 191 | 193 | 128 |
| L12best | Kore | Sealed Fate | Hollow | 1537 | 1546 | 1506 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A11 | Card-follower | 200/200 | 0 | 0 | 3.5 | 3.5 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| A11 | Blade masher | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A11 | One-spell player | 200/200 | 0 | 0 | 3.5 | 3.5 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| A11 | Never heals, never guards | 200/200 | 0 | 0 | 3.5 | 3.5 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| A11 | Careful player | 200/200 | 0 | 0 | 3.5 | 3.5 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 25% |
| A11 | Random tapper | 103/200 | 0 | 97 | 4.8 | 4.8 | 22 | 8% | 6% | 0% | 0.4 | 0.9 | 0 | 8 | Blade 32%, Jest Sparks 28%, Gale Knot 27% |
| A11 | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L12 | Card-follower | 200/200 | 0 | 0 | 3.5 | 3.5 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| L12 | Blade masher | 200/200 | 0 | 0 | 2.2 | 2.2 | 8 | 2% | 2% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L12 | One-spell player | 200/200 | 0 | 0 | 3.5 | 3.5 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| L12 | Never heals, never guards | 200/200 | 0 | 0 | 3.4 | 3.4 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| L12 | Careful player | 200/200 | 0 | 0 | 3.5 | 3.5 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| L12 | Random tapper | 121/200 | 0 | 79 | 4 | 4 | 18 | 6% | 4% | 0% | 0.2 | 0.7 | 0 | 8 | Blade 42%, Jest Sparks 24%, Gale Knot 24% |
| L12 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L12best | Card-follower | 200/200 | 0 | 0 | 3.5 | 3.5 | 18 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| L12best | Blade masher | 200/200 | 0 | 0 | 1.5 | 1.5 | 5 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L12best | One-spell player | 200/200 | 0 | 0 | 3.5 | 3.5 | 18 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| L12best | Never heals, never guards | 200/200 | 0 | 0 | 3.4 | 3.4 | 18 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| L12best | Careful player | 200/200 | 0 | 0 | 3.5 | 3.5 | 18 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| L12best | Random tapper | 116/200 | 0 | 84 | 3.5 | 3.5 | 16 | 3% | 3% | 0% | 0.3 | 0.7 | 0 | 8 | Blade 50%, Jest Sparks 23%, Gale Knot 17% |
| L12best | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A11 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.6 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Crescent Blades 27% |
| A11 | Blade masher | 200/200 | 0 | 0 | 8.1 | 12.2 | 31 | 25% | 25% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A11 | One-spell player | 200/200 | 0 | 0 | 7.2 | 10.6 | 36 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Crescent Blades 27% |
| A11 | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.6 | 36 | 21% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| A11 | Careful player | 200/200 | 0 | 0 | 7.1 | 10.5 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| A11 | Random tapper | 59/200 | 0 | 141 | 7.6 | 11.1 | 36 | 30% | 24% | 0% | 0.5 | 1.2 | 0 | 16 | Blade 31%, Jest Sparks 27%, Gale Knot 24% |
| A11 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L12 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.6 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L12 | Blade masher | 200/200 | 0 | 0 | 4.5 | 6.7 | 17 | 11% | 11% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L12 | One-spell player | 200/200 | 0 | 0 | 7.2 | 10.7 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L12 | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.6 | 36 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L12 | Careful player | 200/200 | 0 | 0 | 7.2 | 10.6 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L12 | Random tapper | 75/200 | 0 | 125 | 6.3 | 8.8 | 31 | 23% | 17% | 0% | 0.4 | 1.1 | 0 | 16 | Blade 42%, Jest Sparks 24%, Gale Knot 23% |
| L12 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L12best | Card-follower | 200/200 | 0 | 0 | 7.2 | 10.7 | 36 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L12best | Blade masher | 200/200 | 0 | 0 | 3.2 | 4.7 | 12 | 5% | 5% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L12best | One-spell player | 200/200 | 0 | 0 | 7.2 | 10.6 | 36 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L12best | Never heals, never guards | 200/200 | 0 | 0 | 7.2 | 10.6 | 36 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L12best | Careful player | 200/200 | 0 | 0 | 7.2 | 10.7 | 36 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L12best | Random tapper | 100/200 | 0 | 100 | 6.1 | 8.4 | 29 | 15% | 14% | 0% | 0.4 | 1.2 | 0 | 16 | Blade 59%, Gale Knot 16%, Jest Sparks 16% |
| L12best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A11 | Card-follower | 200/200 | 0 | 0 | 11 | 18.2 | 57 | 46% | 46% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| A11 | Blade masher | 200/200 | 0 | 0 | 12.4 | 20.6 | 50 | 54% | 54% | 2% | 0 | 0 | 0 | 24 | Blade 100% |
| A11 | One-spell player | 200/200 | 0 | 0 | 11 | 18.2 | 57 | 46% | 46% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| A11 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18.2 | 57 | 45% | 45% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| A11 | Careful player | 200/200 | 0 | 0 | 11.3 | 18.3 | 59 | 40% | 47% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| A11 | Random tapper | 24/200 | 8 | 168 | 9.5 | 14.7 | 50 | 67% | 50% | 8% | 0.7 | 1.6 | 0 | 24 | Jest Sparks 31%, Blade 30%, Gale Knot 23% |
| A11 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L12 | Card-follower | 200/200 | 0 | 0 | 11 | 18.2 | 57 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 72%, Crescent Blades 28% |
| L12 | Blade masher | 200/200 | 0 | 0 | 6.7 | 11 | 26 | 24% | 24% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L12 | One-spell player | 200/200 | 0 | 0 | 11 | 18.2 | 57 | 45% | 45% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 72%, Crescent Blades 28% |
| L12 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18.1 | 57 | 46% | 46% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L12 | Careful player | 200/200 | 0 | 0 | 11.4 | 18.5 | 59 | 40% | 48% | 0% | 0.9 | 0 | 0 | 24 | Jest Sparks 76%, Crescent Blades 24% |
| L12 | Random tapper | 61/200 | 1 | 138 | 8.2 | 12 | 43 | 44% | 37% | 2% | 0.5 | 1.5 | 0 | 24 | Blade 46%, Jest Sparks 24%, Gale Knot 20% |
| L12 | Runner | 0/200 | 0 | 200 | 2 | 2 | 7 | - | 6% | 0% | 0 | 0 | 0 | - |  |
| L12best | Card-follower | 200/200 | 0 | 0 | 11 | 18.1 | 57 | 40% | 40% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L12best | Blade masher | 200/200 | 0 | 0 | 5.1 | 8.3 | 20 | 16% | 16% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L12best | One-spell player | 200/200 | 0 | 0 | 11 | 18.1 | 57 | 41% | 41% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 72%, Crescent Blades 28% |
| L12best | Never heals, never guards | 200/200 | 0 | 0 | 11.1 | 18.3 | 57 | 41% | 41% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 72%, Crescent Blades 28% |
| L12best | Careful player | 200/200 | 0 | 0 | 11.4 | 18.4 | 59 | 35% | 42% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 75%, Crescent Blades 25% |
| L12best | Random tapper | 53/200 | 0 | 147 | 6.9 | 10 | 34 | 29% | 24% | 0% | 0.5 | 1.2 | 0 | 24 | Blade 58%, Gale Knot 18%, Jest Sparks 14% |
| L12best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## A scarecrow husk

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A11 | Card-follower | 200/200 | 0 | 0 | 11.6 | 11.6 | 51 | 37% | 37% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Crescent Blades 29% |
| A11 | Blade masher | 0/200 | 200 | 0 | 25.4 | 25.4 | 99 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| A11 | One-spell player | 0/200 | 200 | 0 | 25.4 | 25.4 | 125 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| A11 | Never heals, never guards | 200/200 | 0 | 0 | 11.6 | 11.6 | 51 | 37% | 37% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| A11 | Careful player | 200/200 | 0 | 0 | 11.9 | 11.9 | 53 | 34% | 39% | 0% | 0.5 | 0 | 0 | 16 | Jest Sparks 72%, Crescent Blades 28% |
| A11 | Random tapper | 19/200 | 0 | 181 | 11.5 | 11.5 | 49 | 45% | 27% | 1% | 1 | 1.9 | 0 | 16 | Gale Knot 36%, Jest Sparks 32%, Crescent Blades 13% |
| A11 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L12 | Card-follower | 200/200 | 0 | 0 | 11.4 | 11.4 | 50 | 37% | 37% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Crescent Blades 29% |
| L12 | Blade masher | 180/200 | 20 | 0 | 23.3 | 23.3 | 87 | 86% | 88% | 66% | 0 | 0 | 0 | 16 | Blade 100% |
| L12 | One-spell player | 0/200 | 200 | 0 | 25.1 | 25.1 | 124 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L12 | Never heals, never guards | 200/200 | 0 | 0 | 11.5 | 11.5 | 50 | 37% | 37% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Crescent Blades 29% |
| L12 | Careful player | 200/200 | 0 | 0 | 11.9 | 11.9 | 53 | 35% | 39% | 0% | 0.5 | 0 | 0 | 16 | Jest Sparks 72%, Crescent Blades 28% |
| L12 | Random tapper | 13/200 | 0 | 187 | 10.1 | 10.1 | 44 | 40% | 22% | 1% | 0.6 | 1.8 | 0 | 16 | Gale Knot 33%, Jest Sparks 33%, Blade 16% |
| L12 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L12best | Card-follower | 200/200 | 0 | 0 | 11.5 | 11.5 | 50 | 34% | 34% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Crescent Blades 29% |
| L12best | Blade masher | 200/200 | 0 | 0 | 15.2 | 15.2 | 54 | 47% | 47% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L12best | One-spell player | 0/200 | 200 | 0 | 34.2 | 34.2 | 166 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| L12best | Never heals, never guards | 200/200 | 0 | 0 | 11.5 | 11.5 | 50 | 33% | 33% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Crescent Blades 29% |
| L12best | Careful player | 200/200 | 0 | 0 | 11.8 | 11.8 | 52 | 32% | 34% | 0% | 0.3 | 0 | 0 | 16 | Jest Sparks 72%, Crescent Blades 28% |
| L12best | Random tapper | 13/200 | 0 | 187 | 10.6 | 10.6 | 46 | 32% | 21% | 0% | 0.8 | 1.9 | 0 | 16 | Jest Sparks 32%, Gale Knot 26%, Blade 25% |
| L12best | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## The Gleaner, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L12 | Card-follower | 200/200 | 0 | 0 | 22.4 | 22.4 | 102 | 37% | 67% | 0% | 1.4 | 1.2 | 1.4 | 120 | Blade 38%, Jest Sparks 25%, Sealed Fate 17% |
| L12 | Blade masher | 0/200 | 200 | 0 | 30 | 30 | 115 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12 | One-spell player | 0/200 | 200 | 0 | 30.2 | 30.2 | 145 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L12 | Never heals, never guards | 200/200 | 0 | 0 | 20.8 | 20.8 | 95 | 63% | 63% | 10% | 0 | 0 | 1.4 | 120 | Blade 38%, Jest Sparks 23%, Sealed Fate 18% |
| L12 | Careful player | 200/200 | 0 | 0 | 20.8 | 20.8 | 100 | 36% | 58% | 0% | 1.1 | 2.6 | 1.7 | 120 | Blade 38%, Jest Sparks 31%, Lunara's Answer 17% |
| L12 | Random tapper | 198/200 | 2 | 0 | 30.6 | 30.6 | 149 | 47% | 73% | 8% | 2.2 | 5.6 | 4.3 | 120 | Sealed Fate 40%, Lunara's Answer 24%, Blade 22% |
| L12 | Runner | 0/200 | 200 | 0 | 30.1 | 30.1 | 145 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L12best | Card-follower | 200/200 | 0 | 0 | 19.4 | 19.4 | 92 | 33% | 54% | 0% | 1.1 | 0.8 | 1.5 | 120 | Blade 38%, Jest Sparks 25%, Sealed Fate 15% |
| L12best | Blade masher | 0/200 | 200 | 0 | 38.8 | 38.8 | 146 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12best | One-spell player | 0/200 | 200 | 0 | 39.1 | 39.1 | 186 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L12best | Never heals, never guards | 200/200 | 0 | 0 | 18.5 | 18.5 | 88 | 51% | 52% | 0% | 0 | 0 | 1.8 | 120 | Blade 38%, Jest Sparks 23%, Lunara's Answer 17% |
| L12best | Careful player | 200/200 | 0 | 0 | 21.2 | 21.2 | 101 | 42% | 52% | 0% | 0.9 | 2.9 | 1.6 | 120 | Blade 38%, Jest Sparks 25%, Lunara's Answer 15% |
| L12best | Random tapper | 200/200 | 0 | 0 | 28.2 | 28.2 | 136 | 36% | 59% | 1% | 2.4 | 5.2 | 4.1 | 120 | Sealed Fate 39%, Blade 27%, Lunara's Answer 22% |
| L12best | Runner | 0/200 | 200 | 0 | 39 | 39 | 186 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |

## The Gleaner, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L12 | Card-follower | 200/200 | 0 | 0 | 35.9 | 35.9 | 161 | 53% | 348% | 0% | 8.5 | 4.7 | 1.8 | 120 | Blade 37%, Jest Sparks 29%, Sealed Fate 22% |
| L12 | Blade masher | 0/200 | 200 | 0 | 12.4 | 12.4 | 50 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12 | One-spell player | 0/200 | 200 | 0 | 12.5 | 12.5 | 64 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |
| L12 | Never heals, never guards | 0/200 | 200 | 0 | 12.3 | 12.3 | 55 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 85%, Jest Sparks 11%, Crescent Blades 4% |
| L12 | Careful player | 200/200 | 0 | 0 | 33.4 | 33.4 | 155 | 56% | 265% | 0% | 5.8 | 6.2 | 1.3 | 120 | Blade 37%, Jest Sparks 31%, Sealed Fate 23% |
| L12 | Random tapper | 14/200 | 186 | 0 | 21.6 | 21.6 | 116 | 73% | 149% | 95% | 1.4 | 4.4 | 3 | 120 | Sealed Fate 41%, Blade 30%, Lunara's Answer 16% |
| L12 | Runner | 0/200 | 200 | 0 | 12.5 | 12.5 | 64 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L12best | Card-follower | 200/200 | 0 | 0 | 32.6 | 32.6 | 148 | 50% | 280% | 0% | 7.3 | 4.3 | 1.7 | 120 | Blade 37%, Jest Sparks 29%, Sealed Fate 23% |
| L12best | Blade masher | 0/200 | 200 | 0 | 14 | 14 | 56 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12best | One-spell player | 0/200 | 200 | 0 | 14.1 | 14.1 | 72 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L12best | Never heals, never guards | 0/200 | 200 | 0 | 14.2 | 14.2 | 67 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 69%, Jest Sparks 23%, Crescent Blades 8% |
| L12best | Careful player | 200/200 | 0 | 0 | 34.6 | 34.6 | 161 | 53% | 247% | 0% | 4.9 | 6.7 | 1.8 | 120 | Blade 37%, Jest Sparks 25%, Sealed Fate 20% |
| L12best | Random tapper | 47/200 | 153 | 0 | 25.2 | 25.2 | 131 | 71% | 170% | 83% | 2.1 | 4.8 | 3.8 | 120 | Sealed Fate 39%, Blade 32%, Lunara's Answer 16% |
| L12best | Runner | 0/200 | 200 | 0 | 14.1 | 14.1 | 71 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 27% |

## The Gleaner, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L12 | Card-follower | 127/200 | 73 | 0 | 32.9 | 32.9 | 149 | 60% | 495% | 43% | 14 | 0 | 1.1 | 120 | Blade 44%, Jest Sparks 33%, Sealed Fate 23% |
| L12 | Blade masher | 0/200 | 200 | 0 | 7.7 | 7.7 | 33 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12 | One-spell player | 0/200 | 200 | 0 | 7.7 | 7.7 | 43 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |
| L12 | Never heals, never guards | 0/200 | 200 | 0 | 7.7 | 7.7 | 34 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100%, Jest Sparks 0% |
| L12 | Careful player | 150/200 | 0 | 0 | 64.6 | 64.6 | 362 | 56% | 427% | 27% | 10.4 | 36.5 | 1 | 120 | Blade 43%, Jest Sparks 32%, Sealed Fate 24% |
| L12 | Random tapper | 0/200 | 200 | 0 | 10.7 | 10.7 | 63 | - | 123% | 100% | 0.8 | 2 | 1.5 | - | Sealed Fate 45%, Blade 35%, Lunara's Answer 12% |
| L12 | Runner | 0/200 | 200 | 0 | 7.7 | 7.7 | 43 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |
| L12best | Card-follower | 200/200 | 0 | 0 | 38.7 | 38.7 | 175 | 58% | 513% | 0% | 16.8 | 0 | 1.7 | 120 | Blade 37%, Jest Sparks 35%, Sealed Fate 27% |
| L12best | Blade masher | 0/200 | 200 | 0 | 10 | 10 | 44 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12best | One-spell player | 0/200 | 200 | 0 | 10.7 | 10.7 | 59 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 68%, Crescent Blades 33% |
| L12best | Never heals, never guards | 0/200 | 200 | 0 | 10.1 | 10.1 | 51 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 83%, Jest Sparks 12%, Crescent Blades 6% |
| L12best | Careful player | 200/200 | 0 | 0 | 41.7 | 41.7 | 194 | 55% | 468% | 0% | 13 | 7.5 | 1.7 | 120 | Blade 37%, Jest Sparks 30%, Sealed Fate 24% |
| L12best | Random tapper | 9/200 | 191 | 0 | 17.6 | 17.6 | 98 | 91% | 168% | 96% | 1.4 | 3.4 | 2.6 | 120 | Blade 38%, Sealed Fate 35%, Lunara's Answer 16% |
| L12best | Runner | 0/200 | 200 | 0 | 10.8 | 10.8 | 59 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |

## The Gleaner, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L12 | Card-follower | 0/200 | 200 | 0 | 6.2 | 6.2 | 29 | - | 162% | 100% | 1.3 | 0 | 0 | - | Blade 100% |
| L12 | Blade masher | 0/200 | 200 | 0 | 4.3 | 4.3 | 20 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12 | One-spell player | 0/200 | 200 | 0 | 4.3 | 4.3 | 26 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |
| L12 | Never heals, never guards | 0/200 | 200 | 0 | 4.3 | 4.3 | 20 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12 | Careful player | 2/200 | 198 | 0 | 16.1 | 16.1 | 92 | 67% | 270% | 100% | 3.2 | 7.6 | 0 | 120 | Blade 89%, Jest Sparks 9%, Bramble Cradle thorns 1% |
| L12 | Random tapper | 0/200 | 200 | 0 | 5.6 | 5.6 | 35 | - | 110% | 100% | 0.4 | 0.9 | 0.8 | - | Sealed Fate 45%, Blade 37%, Lunara's Answer 13% |
| L12 | Runner | 0/200 | 200 | 0 | 4.3 | 4.3 | 26 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 28% |
| L12best | Card-follower | 0/200 | 200 | 0 | 22.8 | 22.8 | 121 | - | 701% | 100% | 12.9 | 0 | 0 | - | Blade 78%, Jest Sparks 22%, Sealed Fate 0% |
| L12best | Blade masher | 0/200 | 200 | 0 | 6.1 | 6.1 | 27 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L12best | One-spell player | 0/200 | 200 | 0 | 6.3 | 6.3 | 36 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 66%, Crescent Blades 34% |
| L12best | Never heals, never guards | 0/200 | 200 | 0 | 6.2 | 6.2 | 27 | - | 113% | 100% | 0 | 0 | 0 | - | Blade 99%, Jest Sparks 0%, Crescent Blades 0% |
| L12best | Careful player | 173/200 | 27 | 0 | 61.8 | 61.8 | 289 | 63% | 1244% | 14% | 23.9 | 16.2 | 1.7 | 120 | Blade 39%, Jest Sparks 30%, Sealed Fate 26% |
| L12best | Random tapper | 0/200 | 200 | 0 | 8.2 | 8.2 | 49 | - | 138% | 100% | 0.7 | 1.5 | 1.1 | - | Blade 50%, Sealed Fate 31%, Lunara's Answer 14% |
| L12best | Runner | 0/200 | 200 | 0 | 6.4 | 6.4 | 36 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 69%, Crescent Blades 31% |

