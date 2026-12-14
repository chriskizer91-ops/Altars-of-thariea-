# Northwood: the fights, as the virtual play testers found them

To make this report again (about 20 seconds): `node tests/northwood/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/northwood/playtest.mjs --check`.

Made 2026-12-14 20:19 UTC. 119 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 48 s through the same rules file the page uses (`game/northwood/fight_core.js` with the land's table `game/northwood/north_fights.json`). **Targets: 128 of 128 met.**

## In plain words

- **Too easy:** 1 snarl at A10: even the Blade masher always wins and is at worst 8% down; 1 snarl at N10: even the Blade masher always wins and is at worst 4% down; 1 snarl at N10best: even the Blade masher always wins and is at worst 5% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** Gate 2, Hard at N10: the card-follower, playing the same way every time, wins 27%: luck decides; Gate 2, Hard at N10best: the card-follower, playing the same way every time, wins 21%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Bare Crown sweeps and fades.)
- **Spells:** never cast by the card-follower or the careful player: Undertow, Gale Knot. Better than her own bolt: Io's Crescent Blades at A10 (108 to a snarl against Starbolt's 72); Io's Undertow at A10 (95 to a snarl against Starbolt's 72); Io's Crescent Blades at N10 (109 to a snarl against Starbolt's 72); Io's Undertow at N10 (97 to a snarl against Starbolt's 72); Io's Crescent Blades at N10best (109 to a snarl against Starbolt's 73); Io's Undertow at N10best (96 to a snarl against Starbolt's 73). (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Bare Crown. No foe in Northwood is weak or strong to an element.)
- **Gate 2, stage by stage:** Gate 2, Easy at N10: the careful player gets past the wolf pack 200, the lynx 200, the Bare Crown 200 times of 200; the card-follower 200, 200, 200; Gate 2, Easy at N10best: the careful player gets past the wolf pack 200, the lynx 200, the Bare Crown 200 times of 200; the card-follower 200, 200, 200; Gate 2, Medium at N10: the careful player gets past the wolf pack 200, the lynx 200, the Bare Crown 200 times of 200; the card-follower 190, 189, 189; Gate 2, Medium at N10best: the careful player gets past the wolf pack 200, the lynx 199, the Bare Crown 199 times of 200; the card-follower 188, 185, 185; Gate 2, Hard at N10: the careful player gets past the wolf pack 200, the lynx 180, the Bare Crown 170 times of 200; the card-follower 168, 63, 54; Gate 2, Hard at N10best: the careful player gets past the wolf pack 200, the lynx 186, the Bare Crown 174 times of 200; the card-follower 154, 57, 41; Gate 2, Crazy at N10: the careful player gets past the wolf pack 30, the lynx 22, the Bare Crown 5 times of 200; the card-follower 1, 0, 0; Gate 2, Crazy at N10best: the careful player gets past the wolf pack 50, the lynx 35, the Bare Crown 15 times of 200; the card-follower 1, 0, 0.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. Gate 2 is won only if all three of its fights are; light is carried from one to the next, with a breath between (each witch gets 15% of her light back).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A10**: arriving from the Heartwood (the baked arrival): level 10, the altar as it came. Level 10, 1020 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, 10 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Bare Crown only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **N10**: the shortest way to the Bare Crown: the Wolf's-Tooth Scythe from the first charcoal clearing worn by Kore, three places and three camp altars on the way, the altar set again at the first camp altar; the Owl's Rite not done. Level 10, 1020 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Moonstones, Basket of yarn, Pearls, Water lilies, Lily-pad jar, Heron skull, 10 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Wolf's-Tooth Scythe. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Bare Crown only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **N10best**: every place and camp altar of Northwood, the Wolf's-Tooth Scythe, the Owl's Rite done (Owl's Eye hers for good: it sees through the Bare Crown's fading), the gear worn where it serves best and the altar set for strength in a fight. Level 10, 1020 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, 10 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Wolf's-Tooth Scythe. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Bare Crown only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights are played with all three kits; Gate 2 with N10 and N10best (the Bare Crown comes at level 10).

## The testers (tests/northwood/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against the False Moon what the bar says its part takes (Blade for the rim, her first spell for the spokes, her great ritual for the heart, and her first spell while it gathers); Lunar Mend or Silverleaf Salve when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up (gate fights only).
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm (its sweeps, the False Moon's Pull) and the size of its blows (the numbers she has seen): heals when a witch is under 55, or when the next blow could take one to the ground (Silverleaf Salve for one low witch, Lunar Mend when both are down a lot); before a sweep Io raises Bramble Cradle if its thorns are not up, Kore Mirage if she is under 70; against the False Moon what its part takes, her strongest spell for the spokes, and while her great ritual gathers at the heart she heals, guards or waits with Blade; otherwise her strongest spell at the weakest foe.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

## The foes (game/northwood/north_fights.json)

- **Snarl** (`snarlNorth`): curse 450, blow 18, bar 3.6 s; Ward 2, Guard 1.
- **pine wolf** (`pineWolf`): curse 260, blow 20, bar 3.2 s; Ward 3, Guard 2.
- **lynx** (`lynx`): curse 520, blow 44, bar 3.8 s (in fits: 0.6 to 1.6 times as fast); Ward 3, Guard 2.
- **The Bare Crown** (`bareCrown`): legs of thread 700 (takes blade), knot 600 (takes spell), crown 1400 (takes great), blow 40, sweep 30 on both every 3 turns, fades into the dark every 4 turns (spells and blades bite 25% while it is faded, all of it with Owl's Eye), bar 3.6 s; Ward 3, Guard 2.

| Setting | Each pine wolf (three at once) | The lynx | The Bare Crown |
|---|---|---|---|
| easy | curse 200, hit 10, gauge 3.6 | curse 400, hit 22, gauge 4 | hit 18, sweep 12, sweepEvery 3, gauge 3.8, retort false, mend 0 |
| medium | curse 260, hit 21, gauge 3.4 | curse 520, hit 46, gauge 3.8 | hit 44, sweep 32, sweepEvery 3, gauge 3.6, retort false, mend 0 |
| hard | curse 300, hit 28, gauge 3.2 | curse 600, hit 60, gauge 3.6 | hit 60, sweep 44, sweepEvery 2, gauge 3.4, retort true, mend 0 |
| crazy | curse 340, hit 40, gauge 3 | curse 680, hit 84, gauge 3.4 | hit 92, sweep 74, sweepEvery 2, gauge 2.8, retort true, mend 0 |

## The targets (proposals: docs/balance/northwood-targets.json)

- MET (4 of 4): Snarls (level 10): the card-follower and the careful player always win; against one snarl they are at worst 2 to 20% down (Home Isle's and Mirrormere's band).
- MET (4 of 4): The same against two snarls: 10 to 35% down.
- MET (4 of 4): The same against three snarls: 20 to 50% down.
- MET (6 of 6): Every random fight with the best kit the wood gives: the card-follower and the careful player always win (no band: the reward for exploring).
- MET (2 of 2): Snarls: the Blade masher wins most of the time too (a snarl is cut with blades as well as spells).
- MET (1 of 1): The random tapper sometimes loses to three snarls on arrival.
- MET (3 of 3): No random fight is unwinnable on arrival: the careful player wins each at least half the time.
- MET (2 of 2): Gate 2 on Easy (all three fights in a row): the careful player always wins, at worst about 25 to 60% down.
- MET (2 of 2): Gate 2 on Easy: the card-follower nearly always wins (at least 19 in 20), at worst about 25 to 70% down.
- MET (2 of 2): Gate 2 on Easy: the player who never heals wins most of the time.
- MET (2 of 2): Gate 2 on Medium: the careful player wins at least 9 in 10, at worst about 45 to 75% down.
- MET (2 of 2): Gate 2 on Medium: the card-follower wins at least about 3 in 4.
- MET (1 of 1): Gate 2 on Medium: the player who never heals mostly loses.
- MET (2 of 2): Gate 2 on Medium: the random tapper wins less than about 1 in 4.
- MET (1 of 1): Gate 2 on Hard: a real test. The careful player wins about half to 4 in 5 with the typical kit.
- MET (1 of 1): (the same with the best kit: at least about 3 in 5; Owl's Eye sees through the Bare Crown's fading)
- MET (1 of 1): Gate 2 on Hard: the card-follower wins at most about half the time.
- MET (4 of 4): Gate 2 on Hard: the player who never heals and the random tapper essentially never win.
- MET (1 of 1): Gate 2 on Crazy, best kit: the careful player wins rarely, about 1 in 10 (5 to 20 in 100: bosses.json crazyGrowth line 5, 0.11).
- MET (1 of 1): Gate 2 on Crazy, typical kit: the careful player wins under about 1 in 8.
- MET (2 of 2): Gate 2 on Crazy: the card-follower almost never wins.
- MET (8 of 8): Gate 2, every setting: the Blade masher never wins (the Bare Crown's knot and crown barely feel a blade).
- MET (16 of 16): Gate 2, every setting: the one-spell player and the runner never win (the legs and the crown barely feel her bolt).
- MET (56 of 56): Gate 2, every setting: nobody wins its three fights in fewer than about 24 turns.

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To the lynx | To the Bare Crown (before its part's share) |
|---|---|---|---|---|---|---|
| A10 | Io | Starbolt | Moon | 72 | 40 | 60 |
| A10 | Io | Crescent Blades | Moon | 108 | 63 | 97 |
| A10 | Io | Undertow | Tide | 95 | 57 | 84 |
| A10 | Io | Lunara's Answer | Moon | 937 | 620 | 920 |
| A10 | Kore | Jest Sparks | Hollow | 221 | 42 | 146 |
| A10 | Kore | Gale Knot | Gale | 145 | 35 | 123 |
| A10 | Kore | Undertow | Tide | 192 | 48 | 170 |
| A10 | Kore | Sealed Fate | Hollow | 1534 | 439 | 1552 |
| N10 | Io | Starbolt | Moon | 72 | 40 | 59 |
| N10 | Io | Crescent Blades | Moon | 109 | 64 | 97 |
| N10 | Io | Undertow | Tide | 97 | 56 | 84 |
| N10 | Io | Lunara's Answer | Moon | 944 | 619 | 916 |
| N10 | Kore | Jest Sparks | Hollow | 220 | 42 | 146 |
| N10 | Kore | Gale Knot | Gale | 146 | 36 | 123 |
| N10 | Kore | Undertow | Tide | 194 | 49 | 172 |
| N10 | Kore | Sealed Fate | Hollow | 1526 | 432 | 1493 |
| N10best | Io | Starbolt | Moon | 73 | 40 | 59 |
| N10best | Io | Crescent Blades | Moon | 109 | 64 | 96 |
| N10best | Io | Undertow | Tide | 96 | 56 | 84 |
| N10best | Io | Lunara's Answer | Moon | 923 | 617 | 923 |
| N10best | Kore | Jest Sparks | Hollow | 221 | 42 | 147 |
| N10best | Kore | Gale Knot | Gale | 147 | 35 | 123 |
| N10best | Kore | Undertow | Tide | 197 | 49 | 172 |
| N10best | Kore | Sealed Fate | Hollow | 1557 | 430 | 1504 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A10 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| A10 | Blade masher | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A10 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| A10 | Never heals, never guards | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| A10 | Careful player | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| A10 | Random tapper | 129/200 | 0 | 71 | 5 | 5 | 19 | 9% | 9% | 0% | 0.8 | 0.8 | 0 | 8 | Undertow 29%, Blade 22%, Jest Sparks 22% |
| A10 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| N10 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 22% |
| N10 | Blade masher | 200/200 | 0 | 0 | 2.7 | 2.7 | 10 | 4% | 4% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| N10 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| N10 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 21% |
| N10 | Careful player | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 69%, Crescent Blades 31% |
| N10 | Random tapper | 140/200 | 0 | 60 | 4.3 | 4.3 | 17 | 8% | 8% | 0% | 0.6 | 0.7 | 0 | 8 | Blade 30%, Jest Sparks 23%, Undertow 20% |
| N10 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| N10best | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| N10best | Blade masher | 200/200 | 0 | 0 | 2.8 | 2.8 | 10 | 5% | 5% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| N10best | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| N10best | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| N10best | Careful player | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| N10best | Random tapper | 144/200 | 0 | 56 | 4.3 | 4.3 | 17 | 8% | 8% | 0% | 0.6 | 0.6 | 0 | 8 | Blade 39%, Undertow 20%, Jest Sparks 17% |
| N10best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A10 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 24% |
| A10 | Blade masher | 200/200 | 0 | 0 | 8.3 | 12.4 | 31 | 27% | 27% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A10 | One-spell player | 200/200 | 0 | 0 | 7.1 | 10.4 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 25% |
| A10 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 32 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 24% |
| A10 | Careful player | 200/200 | 0 | 0 | 6.8 | 10 | 32 | 21% | 22% | 0% | 0.1 | 0 | 0 | 16 | Jest Sparks 66%, Crescent Blades 34% |
| A10 | Random tapper | 86/200 | 0 | 114 | 8 | 11.5 | 34 | 29% | 29% | 1% | 1.2 | 1.1 | 0 | 16 | Undertow 26%, Jest Sparks 23%, Blade 23% |
| A10 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| N10 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.4 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| N10 | Blade masher | 200/200 | 0 | 0 | 5.5 | 8.3 | 21 | 17% | 17% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| N10 | One-spell player | 200/200 | 0 | 0 | 7.1 | 10.4 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 25% |
| N10 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 24% |
| N10 | Careful player | 200/200 | 0 | 0 | 6.8 | 10 | 32 | 22% | 22% | 0% | 0.1 | 0 | 0 | 16 | Jest Sparks 66%, Crescent Blades 34% |
| N10 | Random tapper | 81/200 | 0 | 119 | 6.9 | 9.6 | 29 | 24% | 24% | 0% | 1.1 | 1 | 0 | 16 | Blade 31%, Undertow 23%, Jest Sparks 20% |
| N10 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| N10best | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 24% |
| N10best | Blade masher | 200/200 | 0 | 0 | 5.5 | 8.2 | 21 | 17% | 17% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| N10best | One-spell player | 200/200 | 0 | 0 | 7.1 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| N10best | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 24% |
| N10best | Careful player | 200/200 | 0 | 0 | 6.8 | 10 | 32 | 21% | 22% | 0% | 0.2 | 0 | 0 | 16 | Jest Sparks 67%, Crescent Blades 33% |
| N10best | Random tapper | 98/200 | 0 | 102 | 7.6 | 10.7 | 32 | 26% | 27% | 0% | 1.2 | 1.1 | 0 | 16 | Blade 34%, Undertow 21%, Jest Sparks 20% |
| N10best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A10 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| A10 | Blade masher | 200/200 | 0 | 0 | 12.2 | 20.4 | 50 | 56% | 56% | 10% | 0 | 0 | 0 | 24 | Blade 100% |
| A10 | One-spell player | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 5% | 0 | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 26% |
| A10 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| A10 | Careful player | 200/200 | 0 | 0 | 10.7 | 17.1 | 52 | 36% | 48% | 0% | 1 | 0 | 0 | 24 | Jest Sparks 70%, Crescent Blades 30% |
| A10 | Random tapper | 55/200 | 7 | 138 | 9.6 | 14.5 | 46 | 53% | 56% | 10% | 1.5 | 1.3 | 0 | 24 | Undertow 27%, Jest Sparks 23%, Blade 22% |
| A10 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 7 | - | 7% | 0% | 0 | 0 | 0 | - |  |
| N10 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 53 | 49% | 49% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| N10 | Blade masher | 200/200 | 0 | 0 | 8.1 | 13.5 | 32 | 35% | 35% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| N10 | One-spell player | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| N10 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| N10 | Careful player | 200/200 | 0 | 0 | 10.6 | 17 | 52 | 36% | 47% | 0% | 1 | 0 | 0 | 24 | Jest Sparks 70%, Crescent Blades 30% |
| N10 | Random tapper | 67/200 | 0 | 133 | 9.6 | 14.2 | 45 | 49% | 52% | 5% | 1.6 | 1.3 | 0 | 24 | Blade 34%, Undertow 23%, Jest Sparks 20% |
| N10 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 6% | 0% | 0 | 0 | 0 | - |  |
| N10best | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| N10best | Blade masher | 200/200 | 0 | 0 | 8.3 | 13.8 | 33 | 36% | 36% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| N10best | One-spell player | 200/200 | 0 | 0 | 11 | 18 | 53 | 49% | 49% | 3% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| N10best | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 3% | 0 | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 26% |
| N10best | Careful player | 200/200 | 0 | 0 | 10.7 | 17.2 | 52 | 36% | 48% | 0% | 1 | 0 | 0 | 24 | Jest Sparks 70%, Crescent Blades 30% |
| N10best | Random tapper | 66/200 | 3 | 131 | 9.1 | 13.6 | 42 | 51% | 49% | 10% | 1.3 | 1.2 | 0 | 24 | Blade 34%, Undertow 24%, Jest Sparks 18% |
| N10best | Runner | 0/200 | 1 | 199 | 1.9 | 1.9 | 6 | - | 5% | 1% | 0 | 0 | 0 | - |  |

## Gate 2, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| N10 | Card-follower | 200/200 | 0 | 0 | 44.2 | 54.4 | 201 | 48% | 109% | 0% | 2.7 | 5.6 | 1.8 | 170 | Jest Sparks 29%, Sealed Fate 20%, Blade 19% |
| N10 | Blade masher | 0/200 | 200 | 0 | 55.3 | 62.2 | 220 | - | 127% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10 | One-spell player | 0/200 | 200 | 0 | 52 | 62.5 | 252 | - | 130% | 100% | 0 | 0 | 0 | - | Jest Sparks 62%, Starbolt 38% |
| N10 | Never heals, never guards | 200/200 | 0 | 0 | 41 | 51.5 | 192 | 72% | 102% | 40% | 0 | 0 | 2.6 | 170 | Jest Sparks 27%, Sealed Fate 25%, Blade 19% |
| N10 | Careful player | 200/200 | 0 | 0 | 35.8 | 44.1 | 164 | 34% | 81% | 0% | 2.1 | 2.4 | 1.7 | 170 | Sealed Fate 25%, Jest Sparks 23%, Crescent Blades 20% |
| N10 | Random tapper | 199/200 | 1 | 0 | 60.3 | 70.2 | 267 | 34% | 138% | 1% | 9.9 | 9.1 | 3.6 | 170 | Sealed Fate 36%, Blade 19%, Lunara's Answer 17% |
| N10 | Runner | 0/200 | 200 | 0 | 51.7 | 62.2 | 252 | - | 130% | 100% | 0 | 0 | 0 | - | Jest Sparks 62%, Starbolt 38% |
| N10best | Card-follower | 200/200 | 0 | 0 | 42.1 | 52.4 | 192 | 49% | 106% | 0% | 1.6 | 4.6 | 1.7 | 170 | Jest Sparks 29%, Sealed Fate 26%, Blade 19% |
| N10best | Blade masher | 0/200 | 200 | 0 | 54.8 | 61.8 | 219 | - | 127% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10best | One-spell player | 0/200 | 200 | 0 | 51.4 | 61.9 | 250 | - | 130% | 100% | 0 | 0 | 0 | - | Jest Sparks 63%, Starbolt 37% |
| N10best | Never heals, never guards | 200/200 | 0 | 0 | 37.4 | 47.9 | 175 | 62% | 91% | 18% | 0 | 0 | 1.7 | 170 | Jest Sparks 26%, Sealed Fate 25%, Blade 19% |
| N10best | Careful player | 200/200 | 0 | 0 | 33.5 | 41.8 | 154 | 36% | 77% | 0% | 1.1 | 1.4 | 1.8 | 170 | Jest Sparks 23%, Sealed Fate 23%, Crescent Blades 20% |
| N10best | Random tapper | 200/200 | 0 | 0 | 55.5 | 65.2 | 246 | 32% | 128% | 1% | 9.6 | 8.8 | 3.3 | 170 | Sealed Fate 36%, Lunara's Answer 18%, Blade 18% |
| N10best | Runner | 0/200 | 200 | 0 | 52.2 | 62.6 | 254 | - | 130% | 100% | 0 | 0 | 0 | - | Jest Sparks 63%, Starbolt 38% |

## Gate 2, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| N10 | Card-follower | 189/200 | 11 | 0 | 55.6 | 67.8 | 263 | 66% | 357% | 10% | 9.1 | 8.5 | 1.6 | 170 | Jest Sparks 34%, Sealed Fate 22%, Blade 17% |
| N10 | Blade masher | 0/200 | 200 | 0 | 22.7 | 29.8 | 98 | - | 128% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10 | One-spell player | 0/200 | 200 | 0 | 11 | 21.9 | 65 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 57%, Starbolt 43% |
| N10 | Never heals, never guards | 0/200 | 200 | 0 | 11 | 22 | 65 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 57%, Starbolt 43% |
| N10 | Careful player | 200/200 | 0 | 0 | 47.6 | 58.9 | 222 | 51% | 280% | 1% | 6.9 | 2.5 | 1.7 | 170 | Jest Sparks 27%, Sealed Fate 25%, Crescent Blades 20% |
| N10 | Random tapper | 42/200 | 158 | 0 | 31.7 | 41.9 | 158 | 73% | 215% | 84% | 4.9 | 5.3 | 1 | 170 | Blade 27%, Sealed Fate 21%, Undertow 15% |
| N10 | Runner | 0/200 | 200 | 0 | 11 | 21.9 | 65 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 57%, Starbolt 43% |
| N10best | Card-follower | 185/200 | 15 | 0 | 52.8 | 65 | 248 | 65% | 336% | 10% | 7.9 | 7.2 | 1.6 | 170 | Jest Sparks 34%, Sealed Fate 23%, Blade 17% |
| N10best | Blade masher | 0/200 | 200 | 0 | 22.4 | 29.5 | 97 | - | 127% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10best | One-spell player | 0/200 | 200 | 0 | 11.1 | 22.2 | 65 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 57%, Starbolt 43% |
| N10best | Never heals, never guards | 0/200 | 200 | 0 | 11 | 21.9 | 65 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 57%, Starbolt 43% |
| N10best | Careful player | 199/200 | 1 | 0 | 45.1 | 56.5 | 212 | 51% | 267% | 1% | 6 | 1.3 | 1.7 | 170 | Jest Sparks 27%, Sealed Fate 23%, Crescent Blades 21% |
| N10best | Random tapper | 49/200 | 151 | 0 | 29.5 | 39.2 | 147 | 70% | 202% | 84% | 4.5 | 4.6 | 1 | 170 | Blade 26%, Sealed Fate 23%, Undertow 14% |
| N10best | Runner | 0/200 | 200 | 0 | 10.9 | 21.9 | 65 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 58%, Starbolt 42% |

## Gate 2, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| N10 | Card-follower | 54/200 | 146 | 0 | 45.5 | 58.5 | 232 | 78% | 449% | 94% | 9.6 | 6.7 | 0.4 | 170 | Jest Sparks 50%, Sealed Fate 15%, Blade 11% |
| N10 | Blade masher | 0/200 | 200 | 0 | 12.9 | 20.6 | 61 | - | 110% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10 | One-spell player | 0/200 | 200 | 0 | 7.8 | 15.6 | 50 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 57%, Starbolt 43% |
| N10 | Never heals, never guards | 0/200 | 200 | 0 | 7.6 | 15.3 | 49 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 57%, Starbolt 43% |
| N10 | Careful player | 170/200 | 30 | 0 | 59.9 | 73.5 | 286 | 60% | 520% | 18% | 14.4 | 3.4 | 1.4 | 170 | Jest Sparks 33%, Sealed Fate 25%, Crescent Blades 18% |
| N10 | Random tapper | 0/200 | 200 | 0 | 14.3 | 22.4 | 82 | - | 169% | 100% | 2.4 | 2.2 | 0 | - | Blade 39%, Undertow 22%, Jest Sparks 10% |
| N10 | Runner | 0/200 | 200 | 0 | 7.8 | 15.6 | 49 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 55%, Starbolt 45% |
| N10best | Card-follower | 41/200 | 159 | 0 | 41.1 | 53.7 | 209 | 79% | 409% | 95% | 8.2 | 5.5 | 0.3 | 170 | Jest Sparks 52%, Sealed Fate 16%, Blade 11% |
| N10best | Blade masher | 0/200 | 200 | 0 | 12.7 | 20.5 | 61 | - | 108% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10best | One-spell player | 0/200 | 200 | 0 | 7.8 | 15.5 | 49 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 57%, Starbolt 43% |
| N10best | Never heals, never guards | 0/200 | 200 | 0 | 7.9 | 15.7 | 50 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 56%, Starbolt 44% |
| N10best | Careful player | 174/200 | 26 | 0 | 57.8 | 71.3 | 277 | 62% | 509% | 20% | 13.7 | 2.4 | 1.2 | 170 | Jest Sparks 33%, Sealed Fate 28%, Crescent Blades 19% |
| N10best | Random tapper | 4/200 | 196 | 0 | 15 | 23.1 | 85 | 88% | 172% | 100% | 2.5 | 2.5 | 0.1 | 170 | Blade 37%, Undertow 18%, Jest Sparks 11% |
| N10best | Runner | 0/200 | 200 | 0 | 7.8 | 15.5 | 49 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 56%, Starbolt 44% |

## Gate 2, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| N10 | Card-follower | 0/200 | 200 | 0 | 7.4 | 12.7 | 48 | - | 157% | 100% | 1.5 | 0.5 | 0 | - | Jest Sparks 75%, Starbolt 17%, Bramble Cradle thorns 8% |
| N10 | Blade masher | 0/200 | 200 | 0 | 5.2 | 10.4 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10 | One-spell player | 0/200 | 200 | 0 | 5.1 | 10.2 | 33 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 58%, Starbolt 42% |
| N10 | Never heals, never guards | 0/200 | 200 | 0 | 5.1 | 10.2 | 33 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 58%, Starbolt 42% |
| N10 | Careful player | 5/200 | 195 | 0 | 20.1 | 29.4 | 113 | 70% | 352% | 99% | 6.4 | 0.4 | 0 | 170 | Jest Sparks 64%, Crescent Blades 19%, Blade 11% |
| N10 | Random tapper | 0/200 | 200 | 0 | 6 | 10 | 37 | - | 116% | 100% | 0.9 | 1.1 | 0 | - | Blade 43%, Undertow 18%, Jest Sparks 12% |
| N10 | Runner | 0/200 | 200 | 0 | 5.1 | 10.3 | 33 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 58%, Starbolt 42% |
| N10best | Card-follower | 0/200 | 200 | 0 | 7.6 | 12.9 | 49 | - | 161% | 100% | 1.6 | 0.6 | 0 | - | Jest Sparks 73%, Starbolt 17%, Bramble Cradle thorns 9% |
| N10best | Blade masher | 0/200 | 200 | 0 | 5.3 | 10.6 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10best | One-spell player | 0/200 | 200 | 0 | 5.1 | 10.3 | 33 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 57%, Starbolt 43% |
| N10best | Never heals, never guards | 0/200 | 200 | 0 | 5 | 10 | 32 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 59%, Starbolt 41% |
| N10best | Careful player | 15/200 | 185 | 0 | 24.8 | 34.4 | 135 | 72% | 415% | 94% | 8.2 | 0.4 | 0.1 | 170 | Jest Sparks 58%, Crescent Blades 18%, Blade 13% |
| N10best | Random tapper | 0/200 | 200 | 0 | 6 | 10.1 | 38 | - | 120% | 100% | 0.9 | 1 | 0 | - | Blade 41%, Undertow 19%, Jest Sparks 12% |
| N10best | Runner | 0/200 | 200 | 0 | 5.1 | 10.1 | 32 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 58%, Starbolt 42% |

