# The Heartwood: the fights, as the virtual play testers found them

To make this report again (about 20 seconds): `node tests/heartwood/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/heartwood/playtest.mjs --check`.

Made 2026-12-22 00:36 UTC. 161 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 122 s through the same rules file the page uses (`game/heartwood/fight_core.js` with the land's table `game/heartwood/hw_fights.json`). **Targets: 140 of 142 met.**

## In plain words

- **Too easy:** 1 snarl at A8: even the Blade masher always wins and is at worst 6% down; 1 snarl at L9: even the Blade masher always wins and is at worst 0% down; 1 snarl at L9best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L9: even the Blade masher always wins and is at worst 8% down; 2 snarls at L9best: even the Blade masher always wins and is at worst 7% down; A Rotwarden at L9: even the Blade masher always wins and is at worst 10% down; A Rotwarden at L9best: even the Blade masher always wins and is at worst 9% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** The Knell, Hard at L9: the card-follower, playing the same way every time, wins 73%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Knell tolls.)
- **Spells:** never cast by the card-follower or the careful player: Thornwake, Gale Knot. Better than her own bolt: none. (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Knell. No foe in the Heartwood is weak or strong to an element.)
- **The Knell, by setting:** The Knell, Easy at L9: careful 200, card-follower 200 of 200; The Knell, Easy at L9best: careful 200, card-follower 200 of 200; The Knell, Medium at L9: careful 200, card-follower 200 of 200; The Knell, Medium at L9best: careful 200, card-follower 200 of 200; The Knell, Hard at L9: careful 183, card-follower 146 of 200; The Knell, Hard at L9best: careful 199, card-follower 197 of 200; The Knell, Crazy at L9: careful 59, card-follower 9 of 200; The Knell, Crazy at L9best: careful 131, card-follower 12 of 200.
- **Targets missed (2):**
  - The random tapper sometimes loses to three snarls on arrival (it runs from most fights, so it loses few). 3 snarls, A8, Random tapper: loses 0%, wants at least 1%.
  - Every setting: nobody cuts the Knell loose in fewer than about 16 turns. The Knell, Easy, L9best, Random tapper: won once in 15 turns, wants at least 16.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The Knell is one fight (the gate has no sub-bosses), in three parts.
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A8**: arriving from Bogmire: level 8, the altar Bogmire's great altar left. Level 8, 820 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Pearls, Heron skull, Bog myrtle, 8 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Knell only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L9**: the wood's quick way, the moment level 9 comes (camp 1 (Acorns and oak leaves), findPlace, calmBeast, lightAltar, calmBeast, findPlace, the hollow giant: Acorn Knife, cutSnarl, lightAltar, calmBeast, findPlace, the green lakes: Oakleaf Ring, cutSnarl, lightAltar, findPlace, lightAltar, findPlace): the Acorn Knife and the Oakleaf Ring worn; the altar set with the land's level-9 plan. Level 9, 1040 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Pearls, Heron skull, Bog myrtle, Acorns and oak leaves, Toad skull, 9 candles. Worn: Io Acorn Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage, Foxfire Lure; great rituals (the Knell only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L9best**: every place, camp altar and find of the wood, the Rite of the Rings done, at level 9 just before the Knell, the gear worn where it serves best and the altar set for strength in a fight. Level 9, 1040 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Galaxy pot, Splintered shards, Pearls, Lily-pad jar, Toad skull, Acorns and oak leaves, 9 candles. Worn: Io Acorn Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle, Bell Bangle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage, Foxfire Lure; great rituals (the Knell only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights are played with all three kits; the Knell with L9 and L9best (it wakes at level 9, once the Elder Hart is calmed).

## The testers (tests/heartwood/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against a great beastie what the bar says its part takes (Blade, a spell or her great ritual, and her first spell while it gathers), and Blade when a thread frays; at a gate Lunar Mend when a witch is near half (under 60) or down, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Crescent Blades, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm and the size of its blows: Lunar Mend when a witch is under 55, down, or could fall to the next blow; before a sweep Bramble Cradle, and Mirage to draw the blows when a witch is low; against a great beastie what its part takes, with her strongest spell; keeps a mark, a flame and a moon going once she has them, and sends Envoi where it counts; Blade when a thread frays; in a pack the weakest foe first.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

## The foes (game/heartwood/hw_fights.json)

- **Snarl** (`snarlHeart`): curse 380, blow 17, bar 3.6 s; Ward 2, Guard 1.
- **Rotwarden** (`rotwarden`): curse 840, blow 25, sweep 18 on both every 4 turns (takes: blade 1, spell 0.35, great 0.5, thorns 0.35, other 0.35), bar 4.2 s; Ward 2, Guard 1.
- **The Knell** (`knell`): roots of thread 1260 (takes blade), wrap round the bell 1140 (takes spell), heart 960 (takes great), blow 36 in 2 bites, sweep 30 on both every 3 turns, bar 3.6 s; Ward 3, Guard 2.

| Setting | The Knell |
|---|---|
| easy | hit 22, sweep 16, sweepEvery 3, gauge 3.9, retort false, mend 0 |
| medium | hit 44, sweep 34, sweepEvery 3, gauge 3.6, retort false, mend 0 |
| hard | hit 69, sweep 65, sweepEvery 2, gauge 3.3, retort true, mend 0 |
| crazy | hit 109, sweep 109, sweepEvery 2, gauge 3, retort true, mend 0, parts [object Object],[object Object],[object Object] |

## The targets (proposals: docs/balance/heartwood-targets.json)

- MET (4 of 4): Snarls (levels 8 and 9): the card-follower and the careful player always win; against one snarl they are at worst 2 to 20% down (Home Isle's band).
- MET (4 of 4): The same against two snarls: 10 to 35% down.
- MET (4 of 4): The same against three snarls: 20 to 50% down.
- MET (4 of 4): A Rotwarden in the town: the card-follower and the careful player always win, at worst 5 to 35% down.
- MET (4 of 4): A Rotwarden with a snarl (the hardest random fight): always won, at worst 15 to 55% down.
- MET (10 of 10): Every random fight with the best kit the wood gives: the card-follower and the careful player always win (no band: by then they are meant to be easy, the reward for exploring).
- MET (2 of 2): Snarls: the Blade masher wins too (as on Mirrormere).
- MET (1 of 1): A Rotwarden: the one-spell player pays for it (spells only scratch it): it wins less than the card-follower, or is further down when it wins.
- MISSED (0 of 1): The random tapper sometimes loses to three snarls on arrival (it runs from most fights, so it loses few).
- MET (5 of 5): No random fight is unwinnable on arrival: the careful player wins each at least half the time.
- MET (2 of 2): The Knell on Easy: the careful player always wins, at worst about 25 to 55% down.
- MET (2 of 2): On Easy: the card-follower always wins, at worst about 25 to 65% down.
- MET (2 of 2): On Easy: the player who never heals wins most of the time.
- MET (4 of 4): On Medium: the card-follower and the careful player win at least 19 in 20, at worst about 45 to 72% down (Mirrormere's band is 45 to 70 for three fights with a breath between; the Knell is one long fight with none).
- MET (1 of 1): On Medium: the player who never heals mostly loses.
- MET (1 of 1): On Medium: the random tapper wins less than about 1 in 4 with the typical kit.
- MET (1 of 1): On Hard: the careful player wins at least about 2 in 3 with the typical kit.
- MET (1 of 1): (the same with the best kit: at least 4 in 5)
- MET (1 of 1): On Hard: the card-follower wins only about a third to three quarters of the time.
- MET (4 of 4): On Hard: the player who never heals and the random tapper essentially never win.
- MET (1 of 1): On Crazy, typical kit: the careful player wins only about 1 in 5 (10 to 30 in 100).
- MET (1 of 1): On Crazy, best kit: more wins than with the typical kit, at least 5 in 100 more (exploring matters; Mirrormere's and Bogmire's target is 10 in 100, but the wood's extra finds add little in a fight: the Bell Bangle's Bellringer and about 6 more light, so the best kit is close to the typical one here: a call he can overrule).
- MET (2 of 2): On Crazy: the card-follower wins rarely (under about 1 in 3).
- MET (8 of 8): Every setting: the Blade masher never wins (the wrap round the bell and its heart barely feel a blade).
- MET (16 of 16): Every setting: the one-spell player never wins (its roots and its heart barely feel her bolt).
- MISSED (55 of 56): Every setting: nobody cuts the Knell loose in fewer than about 16 turns.

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a Rotwarden (before its share) | To the Knell (before its part's share) |
|---|---|---|---|---|---|---|
| A8 | Io | Crescent Blades | Moon | 76 | 76 | 63 |
| A8 | Io | Thornwake | Root | 47 | 47 | 39 |
| A8 | Io | Lunara's Answer | Moon | 761 | 752 | 748 |
| A8 | Kore | Jest Sparks | Hollow | 172 | 172 | 116 |
| A8 | Kore | Gale Knot | Gale | 149 | 150 | 102 |
| A8 | Kore | Sealed Fate | Hollow | 1195 | 1204 | 1204 |
| L9 | Io | Crescent Blades | Moon | 76 | 76 | 64 |
| L9 | Io | Thornwake | Root | 46 | 47 | 40 |
| L9 | Io | Lunara's Answer | Moon | 763 | 768 | 753 |
| L9 | Kore | Jest Sparks | Hollow | 170 | 173 | 116 |
| L9 | Kore | Gale Knot | Gale | 149 | 149 | 100 |
| L9 | Kore | Foxfire Lure | Ember | 96 | 98 | 65 |
| L9 | Kore | Sealed Fate | Hollow | 1197 | 1221 | 1200 |
| L9best | Io | Crescent Blades | Moon | 94 | 96 | 77 |
| L9best | Io | Thornwake | Root | 58 | 58 | 47 |
| L9best | Io | Lunara's Answer | Moon | 920 | 930 | 938 |
| L9best | Kore | Jest Sparks | Hollow | 235 | 233 | 158 |
| L9best | Kore | Gale Knot | Gale | 176 | 177 | 119 |
| L9best | Kore | Foxfire Lure | Ember | 114 | 114 | 76 |
| L9best | Kore | Sealed Fate | Hollow | 1435 | 1437 | 1404 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A8 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| A8 | Blade masher | 200/200 | 0 | 0 | 3.3 | 3.3 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A8 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| A8 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| A8 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| A8 | Random tapper | 117/200 | 0 | 83 | 4.3 | 4.3 | 20 | 6% | 5% | 0% | 0.4 | 0.7 | 0 | 8 | Blade 36%, Jest Sparks 26%, Gale Knot 24% |
| A8 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L9 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| L9 | Blade masher | 200/200 | 0 | 0 | 2.1 | 2.1 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L9 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| L9 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| L9 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| L9 | Random tapper | 126/200 | 0 | 74 | 3.9 | 3.9 | 18 | 5% | 5% | 0% | 0.3 | 0.6 | 0 | 8 | Blade 37%, Jest Sparks 21%, Gale Knot 15% |
| L9 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L9best | Card-follower | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| L9best | Blade masher | 200/200 | 0 | 0 | 2.1 | 2.1 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L9best | One-spell player | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| L9best | Never heals, never guards | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 29% |
| L9best | Careful player | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| L9best | Random tapper | 136/200 | 0 | 64 | 3.5 | 3.5 | 16 | 4% | 4% | 0% | 0.3 | 0.6 | 0 | 8 | Blade 36%, Jest Sparks 21%, Gale Knot 16% |
| L9best | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A8 | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 31% |
| A8 | Blade masher | 200/200 | 0 | 0 | 7 | 10.3 | 27 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A8 | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| A8 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| A8 | Careful player | 200/200 | 0 | 0 | 7.1 | 10.2 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| A8 | Random tapper | 54/200 | 0 | 146 | 6.9 | 9.9 | 33 | 29% | 21% | 0% | 0.4 | 1.4 | 0 | 16 | Blade 37%, Jest Sparks 25%, Gale Knot 22% |
| A8 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L9 | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| L9 | Blade masher | 200/200 | 0 | 0 | 4.2 | 6.3 | 14 | 8% | 8% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9 | One-spell player | 200/200 | 0 | 0 | 7.1 | 10.3 | 36 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| L9 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| L9 | Careful player | 200/200 | 0 | 0 | 7.1 | 10.3 | 36 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 69%, Crescent Blades 31% |
| L9 | Random tapper | 86/200 | 0 | 114 | 6.7 | 9.4 | 33 | 23% | 20% | 0% | 0.6 | 1.2 | 0 | 16 | Blade 39%, Jest Sparks 19%, foxfireLure 16% |
| L9 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L9best | Card-follower | 200/200 | 0 | 0 | 5.9 | 8.9 | 30 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| L9best | Blade masher | 200/200 | 0 | 0 | 4.2 | 6.3 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9best | One-spell player | 200/200 | 0 | 0 | 5.9 | 8.9 | 31 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| L9best | Never heals, never guards | 200/200 | 0 | 0 | 5.9 | 8.9 | 30 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| L9best | Careful player | 200/200 | 0 | 0 | 5.9 | 8.9 | 30 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| L9best | Random tapper | 106/200 | 0 | 94 | 6.4 | 9 | 31 | 19% | 17% | 0% | 0.5 | 1.1 | 0 | 16 | Blade 35%, Jest Sparks 19%, foxfireLure 17% |
| L9best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A8 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 57 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 67%, Crescent Blades 33% |
| A8 | Blade masher | 200/200 | 0 | 0 | 11 | 18.1 | 44 | 47% | 47% | 1% | 0 | 0 | 0 | 24 | Blade 100% |
| A8 | One-spell player | 200/200 | 0 | 0 | 11 | 18.1 | 57 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 67%, Crescent Blades 33% |
| A8 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 57 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 67%, Crescent Blades 33% |
| A8 | Careful player | 200/200 | 0 | 0 | 11 | 17.9 | 57 | 42% | 48% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 72%, Crescent Blades 28% |
| A8 | Random tapper | 42/200 | 0 | 158 | 8.9 | 13.5 | 47 | 58% | 46% | 4% | 0.8 | 1.6 | 0 | 24 | Blade 34%, Jest Sparks 27%, Gale Knot 24% |
| A8 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 1% | 0 | 0 | 0 | - |  |
| L9 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 57 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 67%, Crescent Blades 33% |
| L9 | Blade masher | 200/200 | 0 | 0 | 6.2 | 10.3 | 23 | 20% | 20% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L9 | One-spell player | 200/200 | 0 | 0 | 11 | 18 | 57 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 67%, Crescent Blades 33% |
| L9 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 57 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 67%, Crescent Blades 33% |
| L9 | Careful player | 200/200 | 0 | 0 | 11 | 17.9 | 57 | 42% | 48% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 72%, Crescent Blades 28% |
| L9 | Random tapper | 56/200 | 1 | 143 | 8.5 | 12.8 | 45 | 50% | 42% | 4% | 0.7 | 1.5 | 0 | 24 | Blade 38%, Gale Knot 18%, Jest Sparks 17% |
| L9 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L9best | Card-follower | 200/200 | 0 | 0 | 8.9 | 14.8 | 47 | 37% | 37% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L9best | Blade masher | 200/200 | 0 | 0 | 6.2 | 10.2 | 23 | 19% | 19% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L9best | One-spell player | 200/200 | 0 | 0 | 8.9 | 14.8 | 47 | 37% | 38% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L9best | Never heals, never guards | 200/200 | 0 | 0 | 8.9 | 14.8 | 47 | 37% | 37% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L9best | Careful player | 200/200 | 0 | 0 | 9.1 | 14.9 | 48 | 35% | 38% | 0% | 0.4 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 27% |
| L9best | Random tapper | 76/200 | 0 | 124 | 7.9 | 11.8 | 41 | 39% | 35% | 1% | 0.7 | 1.2 | 0 | 24 | Blade 36%, Jest Sparks 20%, Gale Knot 15% |
| L9best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 7 | - | 7% | 0% | 0 | 0 | 0 | - |  |

## A Rotwarden

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A8 | Card-follower | 200/200 | 0 | 0 | 7 | 7 | 24 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A8 | Blade masher | 200/200 | 0 | 0 | 7 | 7 | 25 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A8 | One-spell player | 200/200 | 0 | 0 | 19.3 | 19.3 | 89 | 66% | 66% | 28% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Crescent Blades 28% |
| A8 | Never heals, never guards | 200/200 | 0 | 0 | 6.9 | 6.9 | 25 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A8 | Careful player | 200/200 | 0 | 0 | 7 | 7 | 25 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A8 | Random tapper | 34/200 | 0 | 166 | 8.4 | 8.4 | 36 | 31% | 17% | 0% | 0.7 | 1.4 | 0 | 16 | Blade 64%, Jest Sparks 14%, Gale Knot 12% |
| A8 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L9 | Card-follower | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 9% | 9% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9 | Blade masher | 200/200 | 0 | 0 | 4.2 | 4.2 | 14 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9 | One-spell player | 200/200 | 0 | 0 | 19.2 | 19.2 | 88 | 65% | 65% | 27% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Crescent Blades 28% |
| L9 | Never heals, never guards | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9 | Careful player | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 9% | 9% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9 | Random tapper | 62/200 | 0 | 138 | 8.7 | 8.7 | 38 | 23% | 18% | 0% | 0.7 | 1.4 | 0 | 16 | Blade 65%, Jest Sparks 10%, foxfireLure 9% |
| L9 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L9best | Card-follower | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 9% | 9% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9best | Blade masher | 200/200 | 0 | 0 | 4.2 | 4.2 | 14 | 9% | 9% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9best | One-spell player | 200/200 | 0 | 0 | 15 | 15 | 70 | 48% | 48% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Crescent Blades 27% |
| L9best | Never heals, never guards | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 9% | 9% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9best | Careful player | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 9% | 9% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9best | Random tapper | 71/200 | 0 | 129 | 8.5 | 8.5 | 38 | 20% | 17% | 0% | 0.7 | 1.5 | 0 | 16 | Blade 61%, Jest Sparks 12%, foxfireLure 10% |
| L9best | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## A Rotwarden and a snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A8 | Card-follower | 200/200 | 0 | 0 | 10.9 | 17.8 | 48 | 44% | 44% | 3% | 0 | 0 | 0 | 24 | Blade 69%, Jest Sparks 19%, Crescent Blades 12% |
| A8 | Blade masher | 200/200 | 0 | 0 | 10.8 | 17.8 | 42 | 43% | 43% | 2% | 0 | 0 | 0 | 24 | Blade 100% |
| A8 | One-spell player | 0/200 | 200 | 0 | 16.3 | 32.6 | 91 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Crescent Blades 25% |
| A8 | Never heals, never guards | 200/200 | 0 | 0 | 10.8 | 17.8 | 47 | 43% | 43% | 1% | 0 | 0 | 0 | 24 | Blade 69%, Jest Sparks 20%, Crescent Blades 12% |
| A8 | Careful player | 200/200 | 0 | 0 | 11 | 17.7 | 49 | 37% | 44% | 0% | 0.8 | 0 | 0 | 24 | Blade 69%, Jest Sparks 23%, Crescent Blades 8% |
| A8 | Random tapper | 17/200 | 3 | 180 | 9.8 | 13.8 | 46 | 52% | 38% | 4% | 0.8 | 1.7 | 0 | 24 | Blade 48%, Jest Sparks 22%, Gale Knot 18% |
| A8 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 1% | 0 | 0 | 0 | - |  |
| L9 | Card-follower | 200/200 | 0 | 0 | 7.3 | 11.4 | 33 | 26% | 26% | 0% | 0 | 0 | 0 | 24 | Blade 69%, Jest Sparks 24%, Crescent Blades 7% |
| L9 | Blade masher | 200/200 | 0 | 0 | 6.2 | 10.3 | 23 | 22% | 23% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L9 | One-spell player | 0/200 | 200 | 0 | 15.9 | 31.9 | 90 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Crescent Blades 25% |
| L9 | Never heals, never guards | 200/200 | 0 | 0 | 7.2 | 11.3 | 32 | 25% | 25% | 0% | 0 | 0 | 0 | 24 | Blade 69%, Jest Sparks 24%, Crescent Blades 7% |
| L9 | Careful player | 200/200 | 0 | 0 | 7.3 | 11.5 | 33 | 25% | 26% | 0% | 0.1 | 0 | 0 | 24 | Blade 69%, Jest Sparks 25%, Crescent Blades 6% |
| L9 | Random tapper | 39/200 | 0 | 161 | 9.4 | 13 | 44 | 45% | 34% | 2% | 0.7 | 1.6 | 0 | 24 | Blade 53%, Jest Sparks 14%, foxfireLure 13% |
| L9 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L9best | Card-follower | 200/200 | 0 | 0 | 7.1 | 11.1 | 32 | 25% | 25% | 0% | 0 | 0 | 0 | 24 | Blade 69%, Jest Sparks 23%, Crescent Blades 8% |
| L9best | Blade masher | 200/200 | 0 | 0 | 6.2 | 10.3 | 23 | 22% | 22% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L9best | One-spell player | 171/200 | 29 | 0 | 17.2 | 32 | 93 | 90% | 91% | 63% | 0 | 0 | 0 | 24 | Jest Sparks 74%, Crescent Blades 26% |
| L9best | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 11.2 | 32 | 25% | 25% | 0% | 0 | 0 | 0 | 24 | Blade 69%, Jest Sparks 23%, Crescent Blades 8% |
| L9best | Careful player | 200/200 | 0 | 0 | 7.2 | 11.4 | 33 | 24% | 25% | 0% | 0.2 | 0 | 0 | 24 | Blade 69%, Jest Sparks 24%, Crescent Blades 7% |
| L9best | Random tapper | 41/200 | 1 | 158 | 8.9 | 12.3 | 42 | 42% | 30% | 3% | 0.7 | 1.5 | 0 | 24 | Blade 51%, foxfireLure 14%, Jest Sparks 13% |
| L9best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## The Knell, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L9 | Card-follower | 200/200 | 0 | 0 | 23.8 | 23.8 | 109 | 40% | 81% | 0% | 1.7 | 2.1 | 1.4 | 160 | Blade 38%, Jest Sparks 25%, Sealed Fate 20% |
| L9 | Blade masher | 0/200 | 200 | 0 | 28.3 | 28.3 | 111 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9 | One-spell player | 0/200 | 200 | 0 | 28.2 | 28.2 | 140 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| L9 | Never heals, never guards | 200/200 | 0 | 0 | 21.2 | 21.2 | 100 | 73% | 73% | 35% | 0 | 0 | 1.6 | 160 | Blade 38%, Jest Sparks 23%, Sealed Fate 14% |
| L9 | Careful player | 200/200 | 0 | 0 | 25.5 | 25.5 | 120 | 41% | 81% | 0% | 1.8 | 3.8 | 1.4 | 160 | Blade 38%, Sealed Fate 19%, Jest Sparks 15% |
| L9 | Random tapper | 183/200 | 17 | 0 | 36.5 | 36.5 | 180 | 55% | 112% | 14% | 3.2 | 6.2 | 4.8 | 160 | Sealed Fate 37%, Lunara's Answer 26%, Blade 20% |
| L9 | Runner | 0/200 | 200 | 0 | 28.2 | 28.2 | 139 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| L9best | Card-follower | 200/200 | 0 | 0 | 20.1 | 20.1 | 94 | 38% | 66% | 0% | 1.2 | 1.7 | 1.3 | 160 | Blade 38%, Jest Sparks 26%, Lunara's Answer 15% |
| L9best | Blade masher | 0/200 | 200 | 0 | 28.9 | 28.9 | 112 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9best | One-spell player | 0/200 | 200 | 0 | 28.9 | 28.9 | 144 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |
| L9best | Never heals, never guards | 200/200 | 0 | 0 | 17.9 | 17.9 | 83 | 58% | 58% | 3% | 0 | 0 | 1.2 | 160 | Blade 38%, Jest Sparks 23%, Sealed Fate 18% |
| L9best | Careful player | 200/200 | 0 | 0 | 21.9 | 21.9 | 105 | 38% | 67% | 0% | 1.2 | 3.1 | 1.3 | 160 | Blade 38%, Sealed Fate 18%, Jest Sparks 15% |
| L9best | Random tapper | 195/200 | 5 | 0 | 32 | 32 | 159 | 51% | 92% | 8% | 2.7 | 5.4 | 4.2 | 160 | Sealed Fate 38%, Lunara's Answer 27%, Blade 17% |
| L9best | Runner | 0/200 | 200 | 0 | 28.9 | 28.9 | 145 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |

## The Knell, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L9 | Card-follower | 200/200 | 0 | 0 | 26.5 | 26.5 | 121 | 55% | 209% | 0% | 4.4 | 2.6 | 1.3 | 160 | Blade 37%, Jest Sparks 27%, Sealed Fate 22% |
| L9 | Blade masher | 0/200 | 200 | 0 | 13.1 | 13.1 | 55 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9 | One-spell player | 0/200 | 200 | 0 | 13.4 | 13.4 | 71 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |
| L9 | Never heals, never guards | 0/200 | 200 | 0 | 12.9 | 12.9 | 62 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 68%, Jest Sparks 25%, Crescent Blades 7% |
| L9 | Careful player | 200/200 | 0 | 0 | 27.9 | 27.9 | 131 | 55% | 203% | 0% | 4.2 | 5.1 | 1.1 | 160 | Blade 38%, Sealed Fate 25%, Jest Sparks 15% |
| L9 | Random tapper | 29/200 | 171 | 0 | 21.5 | 21.5 | 115 | 75% | 150% | 91% | 1.6 | 3.8 | 2.6 | 160 | Sealed Fate 35%, Blade 28%, Lunara's Answer 19% |
| L9 | Runner | 0/200 | 200 | 0 | 13.2 | 13.2 | 70 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L9best | Card-follower | 200/200 | 0 | 0 | 22.5 | 22.5 | 104 | 52% | 165% | 0% | 3.5 | 2.1 | 1.2 | 160 | Blade 37%, Jest Sparks 27%, Sealed Fate 21% |
| L9best | Blade masher | 0/200 | 200 | 0 | 14 | 14 | 58 | - | 101% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9best | One-spell player | 0/200 | 200 | 0 | 14.1 | 14.1 | 75 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 27% |
| L9best | Never heals, never guards | 1/200 | 199 | 0 | 13.8 | 13.8 | 67 | 97% | 101% | 100% | 0 | 0 | 0 | 160 | Blade 59%, Jest Sparks 31%, Crescent Blades 9% |
| L9best | Careful player | 200/200 | 0 | 0 | 24.7 | 24.7 | 116 | 51% | 165% | 0% | 3.5 | 4.5 | 1.1 | 160 | Blade 37%, Sealed Fate 24%, Jest Sparks 16% |
| L9best | Random tapper | 64/200 | 136 | 0 | 22.7 | 22.7 | 121 | 77% | 150% | 78% | 1.8 | 4 | 3.1 | 160 | Sealed Fate 38%, Blade 22%, Lunara's Answer 22% |
| L9best | Runner | 0/200 | 200 | 0 | 13.9 | 13.9 | 74 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Crescent Blades 25% |

## The Knell, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L9 | Card-follower | 146/200 | 54 | 0 | 27.5 | 27.5 | 125 | 65% | 491% | 56% | 11.4 | 0 | 0.7 | 160 | Blade 44%, Jest Sparks 31%, Sealed Fate 25% |
| L9 | Blade masher | 0/200 | 200 | 0 | 7.1 | 7.1 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9 | One-spell player | 0/200 | 200 | 0 | 6.8 | 6.8 | 40 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |
| L9 | Never heals, never guards | 0/200 | 200 | 0 | 6.8 | 6.8 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 97%, Jest Sparks 2%, Crescent Blades 1% |
| L9 | Careful player | 183/200 | 17 | 0 | 40.4 | 40.4 | 188 | 62% | 582% | 19% | 12 | 12 | 1 | 160 | Blade 38%, Sealed Fate 25%, Jest Sparks 15% |
| L9 | Random tapper | 0/200 | 200 | 0 | 9 | 9 | 55 | - | 123% | 100% | 0.7 | 1.6 | 1.3 | - | Sealed Fate 40%, Blade 35%, Lunara's Answer 18% |
| L9 | Runner | 0/200 | 200 | 0 | 6.9 | 6.9 | 40 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L9best | Card-follower | 197/200 | 3 | 0 | 28.5 | 28.5 | 129 | 61% | 473% | 9% | 12.4 | 0 | 1 | 160 | Blade 38%, Jest Sparks 34%, Sealed Fate 28% |
| L9best | Blade masher | 0/200 | 200 | 0 | 7.6 | 7.6 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9best | One-spell player | 0/200 | 200 | 0 | 7.6 | 7.6 | 42 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 27% |
| L9best | Never heals, never guards | 0/200 | 200 | 0 | 7.5 | 7.5 | 32 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 96%, Jest Sparks 3%, Crescent Blades 1% |
| L9best | Careful player | 199/200 | 1 | 0 | 36.8 | 36.8 | 171 | 60% | 507% | 8% | 10.9 | 11.1 | 1.1 | 160 | Blade 37%, Sealed Fate 27%, foxfireLure 15% |
| L9best | Random tapper | 0/200 | 200 | 0 | 10 | 10 | 58 | - | 127% | 100% | 0.7 | 1.7 | 1.3 | - | Sealed Fate 37%, Blade 33%, Lunara's Answer 19% |
| L9best | Runner | 0/200 | 200 | 0 | 7.7 | 7.7 | 43 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |

## The Knell, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L9 | Card-follower | 9/200 | 191 | 0 | 29.6 | 29.6 | 137 | 98% | 937% | 100% | 13.9 | 0 | 0.2 | 160 | Blade 79%, Jest Sparks 16%, Sealed Fate 5% |
| L9 | Blade masher | 0/200 | 200 | 0 | 5 | 5 | 22 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9 | One-spell player | 0/200 | 200 | 0 | 5 | 5 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 65%, Crescent Blades 35% |
| L9 | Never heals, never guards | 0/200 | 200 | 0 | 5 | 5 | 22 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9 | Careful player | 59/200 | 84 | 0 | 122.9 | 122.9 | 561 | 90% | 2812% | 86% | 58 | 38.9 | 0.6 | 160 | Blade 52%, Jest Sparks 18%, foxfireLure 18% |
| L9 | Random tapper | 0/200 | 200 | 0 | 5.9 | 5.9 | 37 | - | 117% | 100% | 0.5 | 1 | 0.9 | - | Sealed Fate 36%, Blade 36%, Lunara's Answer 22% |
| L9 | Runner | 0/200 | 200 | 0 | 5 | 5 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 65%, Crescent Blades 35% |
| L9best | Card-follower | 12/200 | 188 | 0 | 29.7 | 29.7 | 139 | 96% | 908% | 100% | 14.1 | 0 | 0.2 | 160 | Blade 77%, Jest Sparks 17%, Sealed Fate 6% |
| L9best | Blade masher | 0/200 | 200 | 0 | 5 | 5 | 22 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9best | One-spell player | 0/200 | 200 | 0 | 5 | 5 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Crescent Blades 33% |
| L9best | Never heals, never guards | 0/200 | 200 | 0 | 5 | 5 | 22 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9best | Careful player | 131/200 | 69 | 0 | 75.5 | 75.5 | 346 | 88% | 1827% | 39% | 34 | 16.1 | 1.3 | 160 | Blade 44%, Sealed Fate 22%, Jest Sparks 20% |
| L9best | Random tapper | 0/200 | 200 | 0 | 6.5 | 6.5 | 40 | - | 121% | 100% | 0.6 | 1.1 | 1 | - | Sealed Fate 40%, Blade 30%, Lunara's Answer 23% |
| L9best | Runner | 0/200 | 200 | 0 | 5 | 5 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 68%, Crescent Blades 32% |

