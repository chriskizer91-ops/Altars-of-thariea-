# Northwood: the fights, as the virtual play testers found them

To make this report again (about 20 seconds): `node tests/northwood/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/northwood/playtest.mjs --check`.

Made 2026-12-22 00:39 UTC. 119 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 151 s through the same rules file the page uses (`game/northwood/fight_core.js` with the land's table `game/northwood/north_fights.json`). **Targets: 125 of 128 met.**

## In plain words

- **Too easy:** 1 snarl at A10: even the Blade masher always wins and is at worst 6% down; 1 snarl at N10: even the Blade masher always wins and is at worst 0% down; 1 snarl at N10best: even the Blade masher always wins and is at worst 0% down; 2 snarls at N10: even the Blade masher always wins and is at worst 7% down; 2 snarls at N10best: even the Blade masher always wins and is at worst 7% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** Gate 2, Hard at N10: the card-follower, playing the same way every time, wins 52%: luck decides; Gate 2, Hard at N10best: the card-follower, playing the same way every time, wins 38%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Bare Crown sweeps and fades.)
- **Spells:** never cast by the card-follower or the careful player: Thornwake, Gale Knot. Better than her own bolt: none. (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Bare Crown. No foe in Northwood is weak or strong to an element.)
- **Gate 2, stage by stage:** Gate 2, Easy at N10: the careful player gets past the wolf pack 200, the lynx 200, the Bare Crown 200 times of 200; the card-follower 200, 200, 200; Gate 2, Easy at N10best: the careful player gets past the wolf pack 200, the lynx 200, the Bare Crown 200 times of 200; the card-follower 200, 200, 200; Gate 2, Medium at N10: the careful player gets past the wolf pack 200, the lynx 200, the Bare Crown 200 times of 200; the card-follower 200, 198, 198; Gate 2, Medium at N10best: the careful player gets past the wolf pack 200, the lynx 200, the Bare Crown 200 times of 200; the card-follower 200, 196, 196; Gate 2, Hard at N10: the careful player gets past the wolf pack 173, the lynx 173, the Bare Crown 173 times of 200; the card-follower 200, 180, 104; Gate 2, Hard at N10best: the careful player gets past the wolf pack 166, the lynx 164, the Bare Crown 164 times of 200; the card-follower 200, 178, 75; Gate 2, Crazy at N10: the careful player gets past the wolf pack 33, the lynx 32, the Bare Crown 19 times of 200; the card-follower 27, 20, 12; Gate 2, Crazy at N10best: the careful player gets past the wolf pack 29, the lynx 27, the Bare Crown 16 times of 200; the card-follower 42, 24, 13.
- **Targets missed (3):**
  - Gate 2 on Hard: a real test. The careful player wins about half to 4 in 5 with the typical kit. Gate 2, Hard, N10, Careful player: wins 87%, wants at most 85%.
  - Gate 2 on Crazy: the card-follower almost never wins. Gate 2, Crazy, N10, Card-follower: wins 6%, wants at most 5%.
  - Gate 2 on Crazy: the card-follower almost never wins. Gate 2, Crazy, N10best, Card-follower: wins 7%, wants at most 5%.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. Gate 2 is won only if all three of its fights are; light is carried from one to the next, with a breath between (each witch gets 15% of her light back).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A10**: arriving from the Heartwood (the baked arrival): level 10, the altar as it came. Level 10, 1040 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, 10 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Bare Crown only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **N10**: the shortest way to the Bare Crown: the Wolf's-Tooth Scythe from the first charcoal clearing worn by Kore, three places and three camp altars on the way, the altar set again at the first camp altar; the Owl's Rite not done. Level 10, 1040 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Moonstones, Basket of yarn, Pearls, Water lilies, Lily-pad jar, Heron skull, 10 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Wolf's-Tooth Scythe. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Bare Crown only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.
- **N10best**: every place and camp altar of Northwood, the Wolf's-Tooth Scythe, the Owl's Rite done (Owl's Eye hers for good: it sees through the Bare Crown's fading), the gear worn where it serves best and the altar set for strength in a fight. Level 10, 1040 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Brass crescents, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Heron skull, 10 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Wolf's-Tooth Scythe. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Bare Crown only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights are played with all three kits; Gate 2 with N10 and N10best (the Bare Crown comes at level 10).

## The testers (tests/northwood/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against a great beastie what the bar says its part takes (Blade, a spell or her great ritual, and her first spell while it gathers), and Blade when a thread frays; at a gate Lunar Mend when a witch is near half (under 60) or down, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Crescent Blades, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm and the size of its blows: Lunar Mend when a witch is under 55, down, or could fall to the next blow; before a sweep Bramble Cradle, and Mirage to draw the blows when a witch is low; against a great beastie what its part takes, with her strongest spell; keeps a mark, a flame and a moon going once she has them, and sends Envoi where it counts; Blade when a thread frays; in a pack the weakest foe first.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

## The foes (game/northwood/north_fights.json)

- **Snarl** (`snarlNorth`): curse 450, blow 18, bar 3.6 s; Ward 2, Guard 1.
- **Pine wolf** (`pineWolf`): curse 260, blow 20, bar 3.2 s; Ward 3, Guard 2.
- **Lynx** (`lynx`): curse 520, blow 44, bar 3.8 s (in fits: 0.6 to 1.6 times as fast); Ward 3, Guard 2.
- **The Bare Crown** (`bareCrown`): legs of thread 700 (takes blade), knot 600 (takes spell), crown 1400 (takes great), blow 40, sweep 30 on both every 3 turns, fades into the dark every 4 turns (spells and blades bite 25% while it is faded, all of it with Owl's Eye), bar 3.6 s; Ward 3, Guard 2.

| Setting | Each pine wolf (three at once) | The lynx | The Bare Crown |
|---|---|---|---|
| easy | curse 200, hit 10, gauge 3.6 | curse 400, hit 22, gauge 4 | hit 18, sweep 12, sweepEvery 3, gauge 3.8, retort false, mend 0 |
| medium | curse 360, hit 21, gauge 3.4 | curse 730, hit 46, gauge 3.8 | hit 44, sweep 32, sweepEvery 3, gauge 3.6, retort false, mend 0, parts [object Object],[object Object],[object Object] |
| hard | curse 360, hit 35, gauge 3.2 | curse 720, hit 75, gauge 3.6 | hit 75, sweep 55, sweepEvery 2, gauge 3.4, retort true, mend 0, parts [object Object],[object Object],[object Object] |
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
- MISSED (0 of 1): Gate 2 on Hard: a real test. The careful player wins about half to 4 in 5 with the typical kit.
- MET (1 of 1): (the same with the best kit: at least about 3 in 5; Owl's Eye sees through the Bare Crown's fading)
- MET (1 of 1): Gate 2 on Hard: the card-follower wins at most about half the time.
- MET (4 of 4): Gate 2 on Hard: the player who never heals and the random tapper essentially never win.
- MET (1 of 1): Gate 2 on Crazy, best kit: the careful player wins rarely, about 1 in 10 (5 to 20 in 100: bosses.json crazyGrowth line 5, 0.11).
- MET (1 of 1): Gate 2 on Crazy, typical kit: the careful player wins under about 1 in 8.
- MISSED (0 of 2): Gate 2 on Crazy: the card-follower almost never wins.
- MET (8 of 8): Gate 2, every setting: the Blade masher never wins (the Bare Crown's knot and crown barely feel a blade).
- MET (16 of 16): Gate 2, every setting: the one-spell player and the runner never win (the legs and the crown barely feel her bolt).
- MET (56 of 56): Gate 2, every setting: nobody wins its three fights in fewer than about 24 turns.

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To the lynx | To the Bare Crown (before its part's share) |
|---|---|---|---|---|---|---|
| A10 | Io | Crescent Blades | Moon | 94 | 52 | 79 |
| A10 | Io | Thornwake | Root | 58 | 32 | 48 |
| A10 | Io | Lunara's Answer | Moon | 937 | 620 | 920 |
| A10 | Kore | Jest Sparks | Hollow | 221 | 42 | 146 |
| A10 | Kore | Gale Knot | Gale | 191 | 36 | 127 |
| A10 | Kore | Sealed Fate | Hollow | 1534 | 439 | 1552 |
| N10 | Io | Crescent Blades | Moon | 95 | 52 | 78 |
| N10 | Io | Thornwake | Root | 57 | 32 | 49 |
| N10 | Io | Lunara's Answer | Moon | 944 | 619 | 916 |
| N10 | Kore | Jest Sparks | Hollow | 220 | 42 | 146 |
| N10 | Kore | Gale Knot | Gale | 191 | 37 | 128 |
| N10 | Kore | Sealed Fate | Hollow | 1526 | 432 | 1493 |
| N10best | Io | Crescent Blades | Moon | 95 | 52 | 77 |
| N10best | Io | Thornwake | Root | 58 | 31 | 47 |
| N10best | Io | Lunara's Answer | Moon | 923 | 617 | 923 |
| N10best | Kore | Jest Sparks | Hollow | 221 | 42 | 147 |
| N10best | Kore | Gale Knot | Gale | 191 | 37 | 128 |
| N10best | Kore | Sealed Fate | Hollow | 1557 | 430 | 1504 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A10 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| A10 | Blade masher | 200/200 | 0 | 0 | 3.3 | 3.3 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A10 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 7% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| A10 | Never heals, never guards | 200/200 | 0 | 0 | 3.2 | 3.2 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| A10 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| A10 | Random tapper | 136/200 | 0 | 64 | 4.5 | 4.5 | 21 | 7% | 6% | 0% | 0.3 | 0.9 | 0 | 8 | Blade 32%, Jest Sparks 27%, Gale Knot 26% |
| A10 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| N10 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| N10 | Blade masher | 200/200 | 0 | 0 | 1.6 | 1.6 | 5 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| N10 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| N10 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| N10 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| N10 | Random tapper | 123/200 | 0 | 77 | 3.6 | 3.6 | 17 | 5% | 4% | 0% | 0.3 | 0.6 | 0 | 8 | Blade 39%, Jest Sparks 27%, Gale Knot 24% |
| N10 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| N10best | Card-follower | 200/200 | 0 | 0 | 3.2 | 3.2 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| N10best | Blade masher | 200/200 | 0 | 0 | 1.7 | 1.7 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| N10best | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| N10best | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 28% |
| N10best | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| N10best | Random tapper | 138/200 | 0 | 62 | 3.6 | 3.6 | 17 | 5% | 4% | 0% | 0.3 | 0.6 | 0 | 8 | Blade 47%, Gale Knot 23%, Jest Sparks 21% |
| N10best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A10 | Card-follower | 200/200 | 0 | 0 | 7 | 10.2 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| A10 | Blade masher | 200/200 | 0 | 0 | 7.1 | 10.5 | 27 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A10 | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| A10 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.2 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| A10 | Careful player | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 22% | 23% | 0% | 0.1 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| A10 | Random tapper | 65/200 | 0 | 135 | 7.1 | 10.3 | 34 | 26% | 22% | 0% | 0.6 | 1.3 | 0 | 16 | Blade 33%, Jest Sparks 29%, Gale Knot 24% |
| A10 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| N10 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.3 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| N10 | Blade masher | 200/200 | 0 | 0 | 3.4 | 5 | 12 | 7% | 7% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| N10 | One-spell player | 200/200 | 0 | 0 | 7.1 | 10.3 | 36 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| N10 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| N10 | Careful player | 200/200 | 0 | 0 | 7 | 10.2 | 36 | 22% | 23% | 0% | 0.1 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| N10 | Random tapper | 80/200 | 0 | 120 | 6.2 | 8.3 | 29 | 19% | 16% | 0% | 0.5 | 1.2 | 0 | 16 | Blade 46%, Jest Sparks 23%, Gale Knot 19% |
| N10 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| N10best | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| N10best | Blade masher | 200/200 | 0 | 0 | 3.4 | 5.1 | 13 | 7% | 7% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| N10best | One-spell player | 200/200 | 0 | 0 | 7 | 10.2 | 36 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| N10best | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 32% |
| N10best | Careful player | 200/200 | 0 | 0 | 7 | 10.2 | 36 | 22% | 22% | 0% | 0.2 | 0 | 0 | 16 | Jest Sparks 71%, Crescent Blades 29% |
| N10best | Random tapper | 85/200 | 0 | 115 | 6.4 | 8.9 | 31 | 20% | 18% | 0% | 0.4 | 1.2 | 0 | 16 | Blade 42%, Jest Sparks 22%, Gale Knot 21% |
| N10best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A10 | Card-follower | 200/200 | 0 | 0 | 10.9 | 17.9 | 56 | 48% | 48% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 66%, Crescent Blades 34% |
| A10 | Blade masher | 200/200 | 0 | 0 | 11.1 | 18.2 | 45 | 49% | 49% | 1% | 0 | 0 | 0 | 24 | Blade 100% |
| A10 | One-spell player | 200/200 | 0 | 0 | 10.9 | 17.9 | 56 | 48% | 48% | 5% | 0 | 0 | 0 | 24 | Jest Sparks 66%, Crescent Blades 34% |
| A10 | Never heals, never guards | 200/200 | 0 | 0 | 10.9 | 18 | 57 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 66%, Crescent Blades 34% |
| A10 | Careful player | 200/200 | 0 | 0 | 11 | 17.5 | 57 | 36% | 49% | 0% | 1.1 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 27% |
| A10 | Random tapper | 38/200 | 8 | 154 | 8.2 | 12.4 | 44 | 58% | 44% | 11% | 0.6 | 1.6 | 0 | 24 | Blade 33%, Jest Sparks 26%, Gale Knot 25% |
| A10 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 7 | - | 7% | 0% | 0 | 0 | 0 | - |  |
| N10 | Card-follower | 200/200 | 0 | 0 | 10.9 | 17.9 | 56 | 48% | 48% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 66%, Crescent Blades 34% |
| N10 | Blade masher | 200/200 | 0 | 0 | 5.3 | 8.7 | 21 | 19% | 19% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| N10 | One-spell player | 200/200 | 0 | 0 | 10.9 | 17.9 | 57 | 48% | 48% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 66%, Crescent Blades 34% |
| N10 | Never heals, never guards | 200/200 | 0 | 0 | 10.9 | 17.9 | 56 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 66%, Crescent Blades 34% |
| N10 | Careful player | 200/200 | 0 | 0 | 11 | 17.6 | 57 | 36% | 48% | 0% | 1.1 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 27% |
| N10 | Random tapper | 54/200 | 0 | 146 | 8.1 | 12 | 42 | 46% | 39% | 6% | 0.7 | 1.5 | 0 | 24 | Blade 44%, Jest Sparks 23%, Gale Knot 20% |
| N10 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 6% | 0% | 0 | 0 | 0 | - |  |
| N10best | Card-follower | 200/200 | 0 | 0 | 10.9 | 17.9 | 56 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 66%, Crescent Blades 35% |
| N10best | Blade masher | 200/200 | 0 | 0 | 5.3 | 8.7 | 21 | 19% | 19% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| N10best | One-spell player | 200/200 | 0 | 0 | 10.9 | 18 | 57 | 49% | 49% | 3% | 0 | 0 | 0 | 24 | Jest Sparks 66%, Crescent Blades 34% |
| N10best | Never heals, never guards | 200/200 | 0 | 0 | 10.9 | 17.9 | 57 | 48% | 48% | 3% | 0 | 0 | 0 | 24 | Jest Sparks 66%, Crescent Blades 34% |
| N10best | Careful player | 200/200 | 0 | 0 | 11 | 17.6 | 57 | 37% | 48% | 0% | 1 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 27% |
| N10best | Random tapper | 47/200 | 1 | 152 | 7.2 | 10.6 | 36 | 37% | 33% | 3% | 0.6 | 1.2 | 0 | 24 | Blade 47%, Jest Sparks 22%, Gale Knot 19% |
| N10best | Runner | 0/200 | 1 | 199 | 1.9 | 1.9 | 6 | - | 5% | 1% | 0 | 0 | 0 | - |  |

## Gate 2, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| N10 | Card-follower | 200/200 | 0 | 0 | 42.1 | 51.9 | 215 | 38% | 105% | 0% | 2.1 | 2.6 | 2.6 | 170 | Jest Sparks 25%, Sealed Fate 23%, Blade 19% |
| N10 | Blade masher | 0/200 | 200 | 0 | 54.5 | 59.1 | 216 | - | 121% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10 | One-spell player | 0/200 | 200 | 0 | 52.2 | 62.1 | 266 | - | 130% | 100% | 0 | 0 | 0 | - | Jest Sparks 57%, Crescent Blades 43% |
| N10 | Never heals, never guards | 200/200 | 0 | 0 | 39 | 48.8 | 199 | 68% | 97% | 28% | 0 | 0 | 2.8 | 170 | Jest Sparks 24%, Lunara's Answer 20%, Crescent Blades 20% |
| N10 | Careful player | 200/200 | 0 | 0 | 39.8 | 49.6 | 204 | 37% | 89% | 0% | 2.3 | 2.9 | 1.8 | 170 | Jest Sparks 25%, Sealed Fate 24%, Blade 19% |
| N10 | Random tapper | 200/200 | 0 | 0 | 52.1 | 60.8 | 262 | 36% | 100% | 1% | 4.9 | 10.7 | 3.7 | 170 | Sealed Fate 35%, Blade 26%, Lunara's Answer 19% |
| N10 | Runner | 0/200 | 200 | 0 | 51.8 | 61.6 | 265 | - | 130% | 100% | 0 | 0 | 0 | - | Jest Sparks 57%, Crescent Blades 43% |
| N10best | Card-follower | 200/200 | 0 | 0 | 38 | 47.9 | 194 | 37% | 93% | 0% | 1.7 | 2.2 | 1.7 | 170 | Jest Sparks 25%, Sealed Fate 23%, Blade 19% |
| N10best | Blade masher | 0/200 | 200 | 0 | 54.2 | 58.8 | 215 | - | 121% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10best | One-spell player | 0/200 | 200 | 0 | 51.4 | 61.2 | 264 | - | 130% | 100% | 0 | 0 | 0 | - | Jest Sparks 58%, Crescent Blades 42% |
| N10best | Never heals, never guards | 200/200 | 0 | 0 | 34.8 | 44.6 | 178 | 56% | 85% | 11% | 0 | 0 | 1.8 | 170 | Jest Sparks 24%, Crescent Blades 20%, Sealed Fate 20% |
| N10best | Careful player | 200/200 | 0 | 0 | 37.8 | 47.6 | 193 | 38% | 88% | 0% | 1.5 | 2 | 1.7 | 170 | Jest Sparks 25%, Sealed Fate 23%, Blade 19% |
| N10best | Random tapper | 200/200 | 0 | 0 | 50 | 58.7 | 253 | 35% | 95% | 1% | 4.4 | 10.6 | 3.4 | 170 | Sealed Fate 37%, Blade 23%, Lunara's Answer 20% |
| N10best | Runner | 0/200 | 200 | 0 | 52 | 61.8 | 266 | - | 130% | 100% | 0 | 0 | 0 | - | Jest Sparks 58%, Crescent Blades 42% |

## Gate 2, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| N10 | Card-follower | 198/200 | 2 | 0 | 73.1 | 89.4 | 364 | 53% | 471% | 2% | 10.9 | 7 | 2.5 | 170 | Jest Sparks 31%, Sealed Fate 26%, Blade 18% |
| N10 | Blade masher | 0/200 | 200 | 0 | 22.3 | 29.6 | 96 | - | 127% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10 | One-spell player | 0/200 | 200 | 0 | 10.6 | 21.1 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 53%, Crescent Blades 47% |
| N10 | Never heals, never guards | 0/200 | 200 | 0 | 10.6 | 21.3 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 53%, Crescent Blades 47% |
| N10 | Careful player | 200/200 | 0 | 0 | 72.5 | 89 | 365 | 52% | 389% | 0% | 9.3 | 7.8 | 2.3 | 170 | Jest Sparks 27%, Crescent Blades 20%, Sealed Fate 20% |
| N10 | Random tapper | 14/200 | 186 | 0 | 24.3 | 34.6 | 139 | 81% | 168% | 95% | 2.1 | 5.1 | 0.7 | 170 | Blade 41%, Sealed Fate 16%, Jest Sparks 10% |
| N10 | Runner | 0/200 | 200 | 0 | 10.6 | 21.2 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 53%, Crescent Blades 47% |
| N10best | Card-follower | 196/200 | 4 | 0 | 69 | 85.4 | 345 | 53% | 450% | 3% | 10.2 | 6.8 | 2 | 170 | Jest Sparks 31%, Sealed Fate 23%, Blade 18% |
| N10best | Blade masher | 0/200 | 200 | 0 | 22.1 | 29.3 | 95 | - | 126% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10best | One-spell player | 0/200 | 200 | 0 | 10.7 | 21.4 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 53%, Crescent Blades 47% |
| N10best | Never heals, never guards | 0/200 | 200 | 0 | 10.6 | 21.2 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 53%, Crescent Blades 47% |
| N10best | Careful player | 200/200 | 0 | 0 | 69.4 | 85.8 | 350 | 52% | 382% | 0% | 8.6 | 6.7 | 2 | 170 | Jest Sparks 27%, Sealed Fate 23%, Crescent Blades 20% |
| N10best | Random tapper | 16/200 | 184 | 0 | 24.2 | 34.3 | 139 | 78% | 167% | 95% | 2 | 5.4 | 0.7 | 170 | Blade 40%, Sealed Fate 22%, Jest Sparks 9% |
| N10best | Runner | 0/200 | 200 | 0 | 10.5 | 21 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 54%, Crescent Blades 46% |

## Gate 2, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| N10 | Card-follower | 104/200 | 96 | 0 | 80.1 | 97.7 | 400 | 59% | 970% | 56% | 27.5 | 0 | 1.3 | 170 | Jest Sparks 46%, Sealed Fate 23%, Blade 19% |
| N10 | Blade masher | 0/200 | 200 | 0 | 9.1 | 16.4 | 46 | - | 101% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10 | One-spell player | 0/200 | 200 | 0 | 6.7 | 13.3 | 45 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 53%, Crescent Blades 47% |
| N10 | Never heals, never guards | 0/200 | 200 | 0 | 6.6 | 13.1 | 45 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 54%, Crescent Blades 46% |
| N10 | Careful player | 173/200 | 27 | 0 | 84.7 | 99.8 | 457 | 74% | 636% | 46% | 13.8 | 21.3 | 2.4 | 170 | Jest Sparks 31%, Sealed Fate 30%, Crescent Blades 19% |
| N10 | Random tapper | 0/200 | 200 | 0 | 9.4 | 15.6 | 62 | - | 132% | 100% | 0.8 | 2.1 | 0 | - | Blade 54%, Jest Sparks 12%, Gale Knot 11% |
| N10 | Runner | 0/200 | 200 | 0 | 6.7 | 13.4 | 45 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 52%, Crescent Blades 48% |
| N10best | Card-follower | 75/200 | 125 | 0 | 75.2 | 92.8 | 377 | 66% | 912% | 76% | 24.8 | 0 | 0.8 | 170 | Jest Sparks 46%, Sealed Fate 20%, Blade 19% |
| N10best | Blade masher | 0/200 | 200 | 0 | 9.3 | 16.5 | 47 | - | 101% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10best | One-spell player | 0/200 | 200 | 0 | 6.7 | 13.3 | 45 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 53%, Crescent Blades 47% |
| N10best | Never heals, never guards | 0/200 | 200 | 0 | 6.7 | 13.4 | 45 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 53%, Crescent Blades 48% |
| N10best | Careful player | 164/200 | 36 | 0 | 71 | 86 | 374 | 74% | 631% | 46% | 13.6 | 13.7 | 1.4 | 170 | Jest Sparks 31%, Sealed Fate 26%, Crescent Blades 19% |
| N10best | Random tapper | 0/200 | 200 | 0 | 8.9 | 14.6 | 60 | - | 125% | 100% | 0.8 | 1.9 | 0 | - | Blade 51%, Jest Sparks 13%, Gale Knot 13% |
| N10best | Runner | 0/200 | 200 | 0 | 6.6 | 13.2 | 45 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 53%, Crescent Blades 47% |

## Gate 2, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| N10 | Card-follower | 12/200 | 188 | 0 | 18.8 | 27.3 | 110 | 81% | 341% | 96% | 6 | 0.6 | 0.1 | 170 | Jest Sparks 63%, Sealed Fate 12%, Crescent Blades 11% |
| N10 | Blade masher | 0/200 | 200 | 0 | 6.2 | 12.5 | 33 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10 | One-spell player | 0/200 | 200 | 0 | 5.1 | 10.2 | 35 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 52%, Crescent Blades 49% |
| N10 | Never heals, never guards | 0/200 | 200 | 0 | 5.1 | 10.2 | 35 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 52%, Crescent Blades 48% |
| N10 | Careful player | 19/200 | 179 | 0 | 27 | 34.5 | 160 | 71% | 356% | 91% | 6.6 | 7.7 | 0.2 | 170 | Jest Sparks 43%, Crescent Blades 26%, Blade 14% |
| N10 | Random tapper | 0/200 | 200 | 0 | 6.1 | 10.3 | 42 | - | 114% | 100% | 0.6 | 1.2 | 0 | - | Blade 56%, Jest Sparks 13%, Gale Knot 12% |
| N10 | Runner | 0/200 | 200 | 0 | 5.1 | 10.3 | 35 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 52%, Crescent Blades 48% |
| N10best | Card-follower | 13/200 | 187 | 0 | 23.7 | 33.3 | 136 | 80% | 421% | 98% | 8.1 | 0.9 | 0.1 | 170 | Jest Sparks 63%, Crescent Blades 12%, Sealed Fate 11% |
| N10best | Blade masher | 0/200 | 200 | 0 | 6.3 | 12.6 | 33 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| N10best | One-spell player | 0/200 | 200 | 0 | 5.1 | 10.3 | 35 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 51%, Crescent Blades 49% |
| N10best | Never heals, never guards | 0/200 | 200 | 0 | 5 | 10 | 35 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 53%, Crescent Blades 47% |
| N10best | Careful player | 16/200 | 183 | 0 | 24.7 | 32 | 147 | 78% | 349% | 96% | 6.5 | 6.4 | 0.1 | 170 | Jest Sparks 48%, Crescent Blades 25%, Sealed Fate 13% |
| N10best | Random tapper | 0/200 | 200 | 0 | 6.4 | 10.7 | 45 | - | 121% | 100% | 0.7 | 1.3 | 0 | - | Blade 57%, Jest Sparks 12%, Gale Knot 10% |
| N10best | Runner | 0/200 | 200 | 0 | 5.1 | 10.1 | 35 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 52%, Crescent Blades 48% |

