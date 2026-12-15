# The Heartwood: the fights, as the virtual play testers found them

To make this report again (about 20 seconds): `node tests/heartwood/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/heartwood/playtest.mjs --check`.

Made 2026-12-15 00:40 UTC. 161 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 42 s through the same rules file the page uses (`game/heartwood/fight_core.js` with the land's table `game/heartwood/hw_fights.json`). **Targets: 142 of 142 met.**

## In plain words

- **Too easy:** 1 snarl at A8: even the Blade masher always wins and is at worst 6% down; 1 snarl at L9: even the Blade masher always wins and is at worst 0% down; 1 snarl at L9best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L9: even the Blade masher always wins and is at worst 8% down; 2 snarls at L9best: even the Blade masher always wins and is at worst 7% down; A Rotwarden at L9: even the Blade masher always wins and is at worst 11% down; A Rotwarden at L9best: even the Blade masher always wins and is at worst 10% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** The Knell, Hard at L9: the card-follower, playing the same way every time, wins 62%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Knell tolls.)
- **Spells:** never cast by the card-follower or the careful player: Undertow, Gale Knot, Rootsnare. Better than her own bolt: Io's Crescent Blades at A8 (88 to a snarl against Starbolt's 59); Io's Undertow at A8 (78 to a snarl against Starbolt's 59); Io's Crescent Blades at L9 (88 to a snarl against Starbolt's 59); Io's Undertow at L9 (78 to a snarl against Starbolt's 59); Io's Crescent Blades at L9best (108 to a snarl against Starbolt's 71); Io's Undertow at L9best (97 to a snarl against Starbolt's 71). (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Knell. No foe in the Heartwood is weak or strong to an element.)
- **The Knell, by setting:** The Knell, Easy at L9: careful 200, card-follower 200 of 200; The Knell, Easy at L9best: careful 200, card-follower 200 of 200; The Knell, Medium at L9: careful 200, card-follower 196 of 200; The Knell, Medium at L9best: careful 200, card-follower 200 of 200; The Knell, Hard at L9: careful 200, card-follower 124 of 200; The Knell, Hard at L9best: careful 171, card-follower 176 of 200; The Knell, Crazy at L9: careful 52, card-follower 0 of 200; The Knell, Crazy at L9best: careful 66, card-follower 0 of 200.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The Knell is one fight (the gate has no sub-bosses), in three parts.
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A8**: arriving from Bogmire: level 8, the altar Bogmire's great altar left. Level 8, 820 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Pearls, Heron skull, Bog myrtle, 8 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Knell only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L9**: the wood's quick way, the moment level 9 comes (camp 1 (Acorns and oak leaves), findPlace, calmBeast, lightAltar, calmBeast, findPlace, the hollow giant: Acorn Knife, cutSnarl, lightAltar, calmBeast, findPlace, the green lakes: Oakleaf Ring, cutSnarl, lightAltar, findPlace, lightAltar, findPlace): the Acorn Knife and the Oakleaf Ring worn; the altar set with the land's level-9 plan. Level 9, 1040 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Pearls, Heron skull, Bog myrtle, Acorns and oak leaves, Toad skull, 9 candles. Worn: Io Acorn Knife, Leather Bracers, Oakleaf Ring, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Rootbound Return, Rootsnare, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Knell only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L9best**: every place, camp altar and find of the wood, the Rite of the Rings done, at level 9 just before the Knell, the gear worn where it serves best and the altar set for strength in a fight. Level 9, 1040 XP. Altar: Lilac blossom, Potion bottle, Moonstones, Briar crowns, Galaxy pot, Splintered shards, Pearls, Water lilies, Lily-pad jar, Toad skull, Acorns and oak leaves, 9 candles. Worn: Io Acorn Knife, Leather Bracers, Oakleaf Ring, Silver Thimble; Kore Briar Sickle, Bell Bangle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Rootbound Return, Rootsnare, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Knell only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights are played with all three kits; the Knell with L9 and L9best (it wakes at level 9, once the Elder Hart is calmed).

## The testers (tests/heartwood/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against the Knell what the bar says its part takes (Blade for the roots of thread, her first spell for the wrap round the bell, her great ritual for the heart, and her first spell while it gathers); Lunar Mend or Silverleaf Salve when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up (gate fights only).
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm (its sweeps, the Knell's tolls) and the size of its blows (the numbers she has seen): heals when a witch is under 55, or when the next blow could take one to the ground (Silverleaf Salve for one low witch, Lunar Mend when both are down a lot); before a sweep Io raises Bramble Cradle if its thorns are not up, Kore Mirage if she is under 70; against the Knell what its part takes, her strongest spell for the wrap, and while her great ritual gathers at the heart she heals, guards or waits with Blade; otherwise her strongest spell at the weakest foe.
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
| hard | hit 55, sweep 52, sweepEvery 2, gauge 3.3, retort true, mend 0 |
| crazy | hit 60, sweep 60, sweepEvery 2, gauge 3, retort true, mend 0 |

## The targets (proposals: docs/balance/heartwood-targets.json)

- MET (4 of 4): Snarls (levels 8 and 9): the card-follower and the careful player always win; against one snarl they are at worst 2 to 20% down (Home Isle's band).
- MET (4 of 4): The same against two snarls: 10 to 35% down.
- MET (4 of 4): The same against three snarls: 20 to 50% down.
- MET (4 of 4): A Rotwarden in the town: the card-follower and the careful player always win, at worst 5 to 35% down.
- MET (4 of 4): A Rotwarden with a snarl (the hardest random fight): always won, at worst 15 to 55% down.
- MET (10 of 10): Every random fight with the best kit the wood gives: the card-follower and the careful player always win (no band: by then they are meant to be easy, the reward for exploring).
- MET (2 of 2): Snarls: the Blade masher wins too (as on Mirrormere).
- MET (1 of 1): A Rotwarden: the one-spell player pays for it (spells only scratch it): it wins less than the card-follower, or is further down when it wins.
- MET (1 of 1): The random tapper sometimes loses to three snarls on arrival (it runs from most fights, so it loses few).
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
- MET (56 of 56): Every setting: nobody cuts the Knell loose in fewer than about 16 turns.

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a Rotwarden (before its share) | To the Knell (before its part's share) |
|---|---|---|---|---|---|---|
| A8 | Io | Starbolt | Moon | 59 | 58 | 49 |
| A8 | Io | Crescent Blades | Moon | 88 | 88 | 78 |
| A8 | Io | Undertow | Tide | 78 | 77 | 68 |
| A8 | Io | Lunara's Answer | Moon | 761 | 752 | 748 |
| A8 | Kore | Jest Sparks | Hollow | 172 | 172 | 116 |
| A8 | Kore | Gale Knot | Gale | 114 | 117 | 97 |
| A8 | Kore | Undertow | Tide | 155 | 153 | 135 |
| A8 | Kore | Sealed Fate | Hollow | 1195 | 1204 | 1204 |
| L9 | Io | Starbolt | Moon | 59 | 58 | 49 |
| L9 | Io | Crescent Blades | Moon | 88 | 87 | 78 |
| L9 | Io | Rootsnare | Root | 49 | 48 | 40 |
| L9 | Io | Undertow | Tide | 78 | 79 | 68 |
| L9 | Io | Lunara's Answer | Moon | 763 | 768 | 753 |
| L9 | Kore | Jest Sparks | Hollow | 170 | 173 | 116 |
| L9 | Kore | Gale Knot | Gale | 115 | 116 | 96 |
| L9 | Kore | Undertow | Tide | 155 | 156 | 132 |
| L9 | Kore | Sealed Fate | Hollow | 1197 | 1221 | 1200 |
| L9best | Io | Starbolt | Moon | 71 | 71 | 59 |
| L9best | Io | Crescent Blades | Moon | 108 | 110 | 95 |
| L9best | Io | Rootsnare | Root | 59 | 60 | 48 |
| L9best | Io | Undertow | Tide | 97 | 95 | 84 |
| L9best | Io | Lunara's Answer | Moon | 920 | 930 | 938 |
| L9best | Kore | Jest Sparks | Hollow | 205 | 203 | 137 |
| L9best | Kore | Gale Knot | Gale | 136 | 136 | 114 |
| L9best | Kore | Undertow | Tide | 181 | 180 | 160 |
| L9best | Kore | Sealed Fate | Hollow | 1435 | 1437 | 1404 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A8 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 7% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| A8 | Blade masher | 200/200 | 0 | 0 | 3.5 | 3.5 | 13 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A8 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 81%, Starbolt 19% |
| A8 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| A8 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| A8 | Random tapper | 143/200 | 0 | 57 | 4.8 | 4.8 | 19 | 9% | 9% | 0% | 0.7 | 0.7 | 0 | 8 | Undertow 30%, Blade 23%, Jest Sparks 21% |
| A8 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L9 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 81%, Starbolt 19% |
| L9 | Blade masher | 200/200 | 0 | 0 | 2.1 | 2.1 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L9 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 81%, Starbolt 20% |
| L9 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 81%, Starbolt 19% |
| L9 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 29% |
| L9 | Random tapper | 142/200 | 0 | 58 | 4.4 | 4.4 | 17 | 8% | 8% | 0% | 0.7 | 0.5 | 0 | 8 | Blade 33%, Jest Sparks 22%, Undertow 20% |
| L9 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L9best | Card-follower | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Starbolt 24% |
| L9best | Blade masher | 200/200 | 0 | 0 | 2.1 | 2.1 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L9best | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L9best | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L9best | Careful player | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 68%, Crescent Blades 33% |
| L9best | Random tapper | 136/200 | 0 | 64 | 4 | 4 | 15 | 7% | 7% | 0% | 0.6 | 0.5 | 0 | 8 | Blade 27%, Undertow 27%, Jest Sparks 21% |
| L9best | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A8 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.4 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| A8 | Blade masher | 200/200 | 0 | 0 | 7.2 | 10.8 | 27 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A8 | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| A8 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| A8 | Careful player | 200/200 | 0 | 0 | 7.1 | 10.2 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 65%, Crescent Blades 35% |
| A8 | Random tapper | 76/200 | 0 | 124 | 7.8 | 11.2 | 33 | 30% | 29% | 0% | 1.1 | 1.1 | 0 | 16 | Undertow 27%, Blade 26%, Jest Sparks 20% |
| A8 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L9 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.4 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| L9 | Blade masher | 200/200 | 0 | 0 | 4.2 | 6.4 | 15 | 8% | 8% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9 | One-spell player | 200/200 | 0 | 0 | 7.1 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| L9 | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.4 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| L9 | Careful player | 200/200 | 0 | 0 | 7.1 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 65%, Crescent Blades 35% |
| L9 | Random tapper | 89/200 | 0 | 111 | 8 | 11.3 | 34 | 26% | 28% | 0% | 1.4 | 1.1 | 0 | 16 | Blade 30%, Undertow 23%, Jest Sparks 20% |
| L9 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L9best | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Starbolt 29% |
| L9best | Blade masher | 200/200 | 0 | 0 | 4.2 | 6.4 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9best | One-spell player | 200/200 | 0 | 0 | 7 | 10.2 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Starbolt 29% |
| L9best | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 21% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Starbolt 29% |
| L9best | Careful player | 200/200 | 0 | 0 | 5.9 | 8.9 | 27 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 65%, Crescent Blades 36% |
| L9best | Random tapper | 115/200 | 0 | 85 | 7.6 | 10.8 | 33 | 22% | 25% | 0% | 1.3 | 0.9 | 0 | 16 | Blade 28%, Undertow 24%, Jest Sparks 20% |
| L9best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A8 | Card-follower | 200/200 | 0 | 0 | 11 | 18.1 | 53 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| A8 | Blade masher | 200/200 | 0 | 0 | 11.2 | 18.4 | 45 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Blade 100% |
| A8 | One-spell player | 200/200 | 0 | 0 | 11 | 18.1 | 53 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 26% |
| A8 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18.1 | 53 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| A8 | Careful player | 200/200 | 0 | 0 | 11 | 17.9 | 54 | 42% | 48% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 68%, Crescent Blades 32% |
| A8 | Random tapper | 55/200 | 14 | 131 | 10.6 | 16 | 51 | 54% | 61% | 11% | 1.6 | 1.6 | 0 | 24 | Undertow 25%, Blade 25%, Jest Sparks 21% |
| A8 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 1% | 0 | 0 | 0 | - |  |
| L9 | Card-follower | 200/200 | 0 | 0 | 11 | 18.1 | 53 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| L9 | Blade masher | 200/200 | 0 | 0 | 6.3 | 10.5 | 24 | 21% | 21% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L9 | One-spell player | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| L9 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18.1 | 53 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| L9 | Careful player | 200/200 | 0 | 0 | 11 | 17.9 | 54 | 42% | 48% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 68%, Crescent Blades 32% |
| L9 | Random tapper | 55/200 | 1 | 144 | 10 | 14.9 | 47 | 48% | 55% | 5% | 1.6 | 1.3 | 0 | 24 | Blade 32%, Undertow 20%, Jest Sparks 19% |
| L9 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L9best | Card-follower | 200/200 | 0 | 0 | 10.9 | 17.9 | 53 | 46% | 46% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Starbolt 31% |
| L9best | Blade masher | 200/200 | 0 | 0 | 6.3 | 10.4 | 23 | 19% | 20% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L9best | One-spell player | 200/200 | 0 | 0 | 11 | 18 | 53 | 46% | 46% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Starbolt 31% |
| L9best | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 53 | 45% | 45% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Starbolt 31% |
| L9best | Careful player | 200/200 | 0 | 0 | 9.1 | 14.9 | 45 | 35% | 38% | 0% | 0.4 | 0 | 0 | 24 | Jest Sparks 68%, Crescent Blades 32% |
| L9best | Random tapper | 77/200 | 0 | 123 | 10 | 14.9 | 47 | 42% | 51% | 2% | 1.8 | 1.4 | 0 | 24 | Blade 28%, Undertow 23%, Jest Sparks 21% |
| L9best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 7 | - | 7% | 0% | 0 | 0 | 0 | - |  |

## A Rotwarden

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A8 | Card-follower | 200/200 | 0 | 0 | 7.6 | 7.6 | 26 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A8 | Blade masher | 200/200 | 0 | 0 | 7.5 | 7.5 | 26 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A8 | One-spell player | 200/200 | 0 | 0 | 20.6 | 20.6 | 90 | 71% | 71% | 40% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| A8 | Never heals, never guards | 200/200 | 0 | 0 | 20.6 | 20.6 | 90 | 70% | 70% | 33% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| A8 | Careful player | 200/200 | 0 | 0 | 7.5 | 7.5 | 26 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A8 | Random tapper | 54/200 | 0 | 146 | 11.3 | 11.3 | 43 | 34% | 32% | 0% | 1.7 | 1.6 | 0 | 16 | Blade 50%, Undertow 17%, Jest Sparks 15% |
| A8 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L9 | Card-follower | 200/200 | 0 | 0 | 4.3 | 4.3 | 15 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9 | Blade masher | 200/200 | 0 | 0 | 4.5 | 4.5 | 15 | 11% | 11% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9 | One-spell player | 200/200 | 0 | 0 | 20.6 | 20.6 | 90 | 71% | 71% | 36% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| L9 | Never heals, never guards | 200/200 | 0 | 0 | 20.6 | 20.6 | 90 | 70% | 70% | 39% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| L9 | Careful player | 200/200 | 0 | 0 | 4.4 | 4.4 | 15 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9 | Random tapper | 59/200 | 0 | 141 | 11.1 | 11.1 | 42 | 30% | 31% | 0% | 1.9 | 1.5 | 0 | 16 | Blade 59%, Undertow 13%, Jest Sparks 13% |
| L9 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L9best | Card-follower | 200/200 | 0 | 0 | 4.5 | 4.5 | 15 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9best | Blade masher | 200/200 | 0 | 0 | 4.4 | 4.4 | 15 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9best | One-spell player | 200/200 | 0 | 0 | 17.4 | 17.4 | 75 | 57% | 57% | 3% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 24% |
| L9best | Never heals, never guards | 200/200 | 0 | 0 | 17.4 | 17.4 | 75 | 57% | 57% | 4% | 0 | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 24% |
| L9best | Careful player | 200/200 | 0 | 0 | 4.4 | 4.4 | 15 | 10% | 9% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L9best | Random tapper | 72/200 | 0 | 128 | 10.9 | 10.9 | 42 | 27% | 29% | 0% | 1.7 | 1.4 | 0 | 16 | Blade 52%, Undertow 16%, Jest Sparks 14% |
| L9best | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## A Rotwarden and a snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A8 | Card-follower | 200/200 | 0 | 0 | 11.2 | 18.6 | 46 | 46% | 46% | 3% | 0 | 0 | 0 | 24 | Blade 69%, Jest Sparks 23%, Starbolt 8% |
| A8 | Blade masher | 200/200 | 0 | 0 | 11.3 | 18.8 | 43 | 46% | 46% | 3% | 0 | 0 | 0 | 24 | Blade 100% |
| A8 | One-spell player | 0/200 | 200 | 0 | 16.3 | 32.6 | 86 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 79%, Starbolt 21% |
| A8 | Never heals, never guards | 0/200 | 200 | 0 | 16.1 | 32.2 | 86 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 80%, Starbolt 20% |
| A8 | Careful player | 200/200 | 0 | 0 | 11.8 | 19.2 | 49 | 38% | 49% | 0% | 0.9 | 0 | 0 | 24 | Blade 69%, Jest Sparks 22%, Crescent Blades 9% |
| A8 | Random tapper | 37/200 | 3 | 160 | 12.7 | 17.2 | 53 | 48% | 55% | 4% | 2 | 1.8 | 0 | 24 | Blade 38%, Undertow 22%, Jest Sparks 20% |
| A8 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 1% | 0 | 0 | 0 | - |  |
| L9 | Card-follower | 200/200 | 0 | 0 | 7.7 | 12.2 | 32 | 28% | 28% | 0% | 0 | 0 | 0 | 24 | Blade 69%, Jest Sparks 25%, Starbolt 6% |
| L9 | Blade masher | 200/200 | 0 | 0 | 6.5 | 10.9 | 24 | 24% | 24% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L9 | One-spell player | 0/200 | 200 | 0 | 15.9 | 31.9 | 85 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 80%, Starbolt 20% |
| L9 | Never heals, never guards | 0/200 | 200 | 0 | 16.1 | 32.2 | 86 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 79%, Starbolt 21% |
| L9 | Careful player | 200/200 | 0 | 0 | 7.8 | 12.3 | 33 | 27% | 28% | 0% | 0.2 | 0 | 0 | 24 | Blade 69%, Jest Sparks 23%, Crescent Blades 8% |
| L9 | Random tapper | 42/200 | 0 | 158 | 12.9 | 17.4 | 53 | 44% | 54% | 1% | 2.2 | 1.7 | 0 | 24 | Blade 47%, Undertow 18%, Jest Sparks 16% |
| L9 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L9best | Card-follower | 200/200 | 0 | 0 | 7.7 | 12.1 | 32 | 26% | 26% | 0% | 0 | 0 | 0 | 24 | Blade 69%, Jest Sparks 24%, Starbolt 7% |
| L9best | Blade masher | 200/200 | 0 | 0 | 6.5 | 10.9 | 24 | 23% | 23% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L9best | One-spell player | 35/200 | 165 | 0 | 17.2 | 33.7 | 90 | 97% | 100% | 100% | 0 | 0 | 0 | 24 | Jest Sparks 79%, Starbolt 21% |
| L9best | Never heals, never guards | 41/200 | 159 | 0 | 17.2 | 33.6 | 90 | 98% | 100% | 100% | 0 | 0 | 0 | 24 | Jest Sparks 80%, Starbolt 20% |
| L9best | Careful player | 200/200 | 0 | 0 | 7.7 | 12.2 | 32 | 25% | 27% | 0% | 0.3 | 0 | 0 | 24 | Blade 69%, Jest Sparks 22%, Crescent Blades 9% |
| L9best | Random tapper | 46/200 | 0 | 154 | 11.8 | 15.8 | 49 | 41% | 46% | 1% | 2.2 | 1.7 | 0 | 24 | Blade 41%, Undertow 20%, Jest Sparks 15% |
| L9best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## The Knell, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L9 | Card-follower | 200/200 | 0 | 0 | 25.8 | 25.8 | 108 | 54% | 89% | 0% | 2 | 3.1 | 1.3 | 160 | Blade 38%, Jest Sparks 28%, Sealed Fate 21% |
| L9 | Blade masher | 0/200 | 200 | 0 | 28.3 | 28.3 | 111 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9 | One-spell player | 0/200 | 200 | 0 | 28.2 | 28.2 | 134 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 25% |
| L9 | Never heals, never guards | 197/200 | 3 | 0 | 22.6 | 22.6 | 98 | 77% | 77% | 35% | 0 | 0 | 1.4 | 160 | Blade 38%, Jest Sparks 25%, Sealed Fate 18% |
| L9 | Careful player | 200/200 | 0 | 0 | 25.4 | 25.4 | 106 | 41% | 83% | 0% | 2 | 3.1 | 1.5 | 160 | Blade 38%, Jest Sparks 24%, Sealed Fate 18% |
| L9 | Random tapper | 195/200 | 5 | 0 | 43.2 | 43.2 | 185 | 44% | 142% | 6% | 7.6 | 5.8 | 4.6 | 160 | Sealed Fate 47%, Lunara's Answer 17%, Blade 17% |
| L9 | Runner | 0/200 | 200 | 0 | 28.2 | 28.2 | 133 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L9best | Card-follower | 200/200 | 0 | 0 | 22.9 | 22.9 | 96 | 50% | 74% | 0% | 1.6 | 2.6 | 1.3 | 160 | Blade 38%, Jest Sparks 28%, Sealed Fate 18% |
| L9best | Blade masher | 0/200 | 200 | 0 | 28.9 | 28.9 | 112 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9best | One-spell player | 0/200 | 200 | 0 | 28.9 | 28.9 | 135 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 25% |
| L9best | Never heals, never guards | 200/200 | 0 | 0 | 20.5 | 20.5 | 87 | 67% | 67% | 10% | 0 | 0 | 1.5 | 160 | Blade 38%, Jest Sparks 24%, Lunara's Answer 18% |
| L9best | Careful player | 200/200 | 0 | 0 | 22.6 | 22.6 | 94 | 40% | 71% | 0% | 1.5 | 2.8 | 1.3 | 160 | Blade 38%, Jest Sparks 23%, Sealed Fate 18% |
| L9best | Random tapper | 199/200 | 1 | 0 | 37.3 | 37.3 | 160 | 40% | 115% | 3% | 6.5 | 5 | 4.1 | 160 | Sealed Fate 45%, Lunara's Answer 21%, Blade 14% |
| L9best | Runner | 0/200 | 200 | 0 | 28.9 | 28.9 | 136 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Starbolt 26% |

## The Knell, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L9 | Card-follower | 196/200 | 4 | 0 | 29.4 | 29.4 | 126 | 64% | 240% | 6% | 5.8 | 3.7 | 1.2 | 160 | Blade 38%, Jest Sparks 30%, Sealed Fate 25% |
| L9 | Blade masher | 0/200 | 200 | 0 | 13.1 | 13.1 | 55 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9 | One-spell player | 0/200 | 200 | 0 | 13.4 | 13.4 | 67 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L9 | Never heals, never guards | 0/200 | 200 | 0 | 12.9 | 12.9 | 60 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 71%, Jest Sparks 23%, Starbolt 6% |
| L9 | Careful player | 200/200 | 0 | 0 | 26.9 | 26.9 | 114 | 55% | 209% | 0% | 4.7 | 2.6 | 1.1 | 160 | Blade 37%, Jest Sparks 26%, Sealed Fate 26% |
| L9 | Random tapper | 36/200 | 164 | 0 | 25.5 | 25.5 | 118 | 71% | 192% | 89% | 4.2 | 3.5 | 2.6 | 160 | Sealed Fate 42%, Blade 25%, Lunara's Answer 14% |
| L9 | Runner | 0/200 | 200 | 0 | 13.2 | 13.2 | 66 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L9best | Card-follower | 200/200 | 0 | 0 | 27.1 | 27.1 | 115 | 60% | 205% | 0% | 5.2 | 3.6 | 1.1 | 160 | Blade 37%, Jest Sparks 29%, Sealed Fate 25% |
| L9best | Blade masher | 0/200 | 200 | 0 | 14 | 14 | 58 | - | 101% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9best | One-spell player | 0/200 | 200 | 0 | 14.1 | 14.1 | 69 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 25% |
| L9best | Never heals, never guards | 0/200 | 200 | 0 | 13.8 | 13.8 | 63 | - | 101% | 100% | 0 | 0 | 0 | - | Blade 65%, Jest Sparks 27%, Starbolt 8% |
| L9best | Careful player | 200/200 | 0 | 0 | 24.6 | 24.6 | 103 | 52% | 179% | 0% | 4.2 | 2.3 | 1.2 | 160 | Blade 37%, Jest Sparks 26%, Sealed Fate 20% |
| L9best | Random tapper | 70/200 | 130 | 0 | 25.9 | 25.9 | 119 | 71% | 182% | 73% | 4 | 3.5 | 2.8 | 160 | Sealed Fate 47%, Blade 19%, Lunara's Answer 14% |
| L9best | Runner | 0/200 | 200 | 0 | 13.9 | 13.9 | 69 | - | 101% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |

## The Knell, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L9 | Card-follower | 124/200 | 56 | 0 | 51 | 51 | 277 | 82% | 936% | 52% | 18.9 | 14.7 | 0.7 | 160 | Blade 43%, Jest Sparks 28%, Sealed Fate 21% |
| L9 | Blade masher | 0/200 | 200 | 0 | 8.6 | 8.6 | 37 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9 | One-spell player | 0/200 | 200 | 0 | 9.5 | 9.5 | 50 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L9 | Never heals, never guards | 0/200 | 200 | 0 | 8.8 | 8.8 | 40 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 88%, Jest Sparks 11%, Starbolt 1% |
| L9 | Careful player | 200/200 | 0 | 0 | 43.2 | 43.2 | 179 | 47% | 518% | 0% | 14.7 | 9.5 | 1 | 160 | Blade 37%, Jest Sparks 31%, Sealed Fate 28% |
| L9 | Random tapper | 3/200 | 197 | 0 | 14.9 | 14.9 | 72 | 93% | 173% | 99% | 2.4 | 1.9 | 1.8 | 160 | Sealed Fate 45%, Blade 27%, Lunara's Answer 15% |
| L9 | Runner | 0/200 | 200 | 0 | 9.4 | 9.4 | 49 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L9best | Card-follower | 176/200 | 24 | 0 | 30.1 | 30.1 | 133 | 76% | 403% | 22% | 9 | 4.3 | 0.9 | 160 | Blade 39%, Jest Sparks 31%, Sealed Fate 26% |
| L9best | Blade masher | 0/200 | 200 | 0 | 8.9 | 8.9 | 39 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9best | One-spell player | 0/200 | 200 | 0 | 9.6 | 9.6 | 49 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 25% |
| L9best | Never heals, never guards | 0/200 | 200 | 0 | 8.8 | 8.8 | 39 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 88%, Jest Sparks 11%, Starbolt 2% |
| L9best | Careful player | 171/200 | 29 | 0 | 27.9 | 27.9 | 119 | 62% | 307% | 17% | 5.4 | 5.7 | 1 | 160 | Blade 40%, Jest Sparks 24%, Sealed Fate 20% |
| L9best | Random tapper | 4/200 | 196 | 0 | 16.3 | 16.3 | 78 | 80% | 179% | 99% | 2.6 | 2 | 1.8 | 160 | Sealed Fate 43%, Blade 26%, Lunara's Answer 15% |
| L9best | Runner | 0/200 | 200 | 0 | 9.7 | 9.7 | 49 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

## The Knell, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L9 | Card-follower | 0/200 | 200 | 0 | 7.5 | 7.5 | 34 | - | 119% | 100% | 0.5 | 1.2 | 0 | - | Blade 99%, Bramble Cradle thorns 1% |
| L9 | Blade masher | 0/200 | 200 | 0 | 6.5 | 6.5 | 28 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9 | One-spell player | 0/200 | 200 | 0 | 6.5 | 6.5 | 33 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L9 | Never heals, never guards | 0/200 | 200 | 0 | 6.5 | 6.5 | 28 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 99%, Jest Sparks 1%, Starbolt 0% |
| L9 | Careful player | 52/200 | 148 | 0 | 27.7 | 27.7 | 120 | 63% | 398% | 78% | 8 | 7.1 | 0.3 | 160 | Blade 61%, Jest Sparks 24%, Sealed Fate 13% |
| L9 | Random tapper | 0/200 | 200 | 0 | 9.4 | 9.4 | 47 | - | 132% | 100% | 1.4 | 1.3 | 1.1 | - | Sealed Fate 50%, Blade 31%, Lunara's Answer 10% |
| L9 | Runner | 0/200 | 200 | 0 | 6.5 | 6.5 | 33 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L9best | Card-follower | 0/200 | 200 | 0 | 8.2 | 8.2 | 39 | - | 118% | 100% | 0.5 | 1.2 | 0 | - | Blade 99%, Bramble Cradle thorns 1% |
| L9best | Blade masher | 0/200 | 200 | 0 | 7 | 7 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L9best | One-spell player | 0/200 | 200 | 0 | 7 | 7 | 37 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L9best | Never heals, never guards | 0/200 | 200 | 0 | 6.9 | 6.9 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100%, Jest Sparks 0%, Starbolt 0% |
| L9best | Careful player | 66/200 | 134 | 0 | 28.4 | 28.4 | 125 | 59% | 376% | 72% | 8 | 7.4 | 0.4 | 160 | Blade 57%, Jest Sparks 26%, Sealed Fate 15% |
| L9best | Random tapper | 0/200 | 200 | 0 | 9.2 | 9.2 | 47 | - | 124% | 100% | 1.2 | 1.4 | 1.1 | - | Sealed Fate 52%, Blade 25%, Lunara's Answer 13% |
| L9best | Runner | 0/200 | 200 | 0 | 7 | 7 | 37 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |

