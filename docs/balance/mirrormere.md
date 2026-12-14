# Mirrormere: the fights, as the virtual play testers found them

To make this report again (about 20 seconds): `node tests/mirrormere/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/mirrormere/playtest.mjs --check`.

Made 2026-12-14 19:12 UTC. 182 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 32 s through the same rules file the page uses (`game/mirrormere/fight_core.js` with the land's table `game/mirrormere/mere_fights.json`). **Targets: 149 of 149 met.**

## In plain words

- **Too easy:** 1 snarl at A4: even the Blade masher always wins and is at worst 6% down; 1 snarl at L5: even the Blade masher always wins and is at worst 6% down; 1 snarl at L5best: even the Blade masher always wins and is at worst 2% down; 2 snarls at L5best: even the Blade masher always wins and is at worst 10% down; An otter's mirrorling at A4: even the Blade masher always wins and is at worst 9% down; An otter's mirrorling at L5: even the Blade masher always wins and is at worst 9% down; An otter's mirrorling at L5best: even the Blade masher always wins and is at worst 8% down. (One snarl or one mirrorling is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** Gate 1, Hard at L5: the card-follower, playing the same way every time, wins 67%: luck decides; Gate 1, Hard at L5best: the card-follower, playing the same way every time, wins 71%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the False Moon sweeps.)
- **Spells:** never cast by the card-follower or the careful player: Gale Knot, Undertow. Better than her own bolt: Io's Crescent Blades at L5 (88 to a snarl against Starbolt's 59); Io's Undertow at L5 (77 to a snarl against Starbolt's 59); Io's Crescent Blades at L5best (100 to a snarl against Starbolt's 67); Io's Undertow at L5best (90 to a snarl against Starbolt's 67). (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the False Moon. No foe on Mirrormere is weak or strong to an element.)
- **Gate 1, stage by stage:** Gate 1, Easy at L5: the careful player gets past the heron's mirrorling 200, the otter's 200, the False Moon 200 times of 200; the card-follower 200, 200, 200; Gate 1, Easy at L5best: the careful player gets past the heron's mirrorling 200, the otter's 200, the False Moon 200 times of 200; the card-follower 200, 200, 200; Gate 1, Medium at L5: the careful player gets past the heron's mirrorling 200, the otter's 200, the False Moon 200 times of 200; the card-follower 200, 200, 190; Gate 1, Medium at L5best: the careful player gets past the heron's mirrorling 200, the otter's 200, the False Moon 200 times of 200; the card-follower 200, 200, 195; Gate 1, Hard at L5: the careful player gets past the heron's mirrorling 200, the otter's 200, the False Moon 196 times of 200; the card-follower 200, 200, 133; Gate 1, Hard at L5best: the careful player gets past the heron's mirrorling 200, the otter's 200, the False Moon 180 times of 200; the card-follower 200, 200, 142; Gate 1, Crazy at L5: the careful player gets past the heron's mirrorling 197, the otter's 196, the False Moon 23 times of 200; the card-follower 196, 179, 0; Gate 1, Crazy at L5best: the careful player gets past the heron's mirrorling 199, the otter's 199, the False Moon 86 times of 200; the card-follower 200, 197, 0.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. Gate 1 is won only if all three of its fights are; light is carried from one to the next, with a breath between (each witch gets 15% of her light back).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A4**: arriving from Home Isle by its shortest way: level 4, the altar Home Isle's great altar left. Level 4, 436 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, 4 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve; Kore Jest Sparks, Mirage, Gale Knot; great rituals (the False Moon only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 5, Kore 4.
- **L5**: Mirrormere's shortest way, the moment level 5 comes (its pace model): the finds taken on the way, worn; the altar set with the land's level-5 plan (the arriving six and the Pearls). Level 5, 620 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Pearls, 5 candles. Worn: Io Crescent Herb Knife, Pearl-Shell Bangle, Silver Thimble, Reed Necklace; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the False Moon only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L5best**: every place, camp altar and find of Mirrormere, the Rite of the Still Mere done, at level 5 just before the great altar, the gear worn where it serves best and the altar set for strength in a fight. Level 5, 620 XP. Altar: Potion bottle, Moonstones, Briar crowns, Galaxy pot, Splintered shards, Pearls, Lily-pad jar, 5 candles. Worn: Io Heron-Bill Knife, Pearl-Shell Bangle, Silver Thimble, Reed Necklace; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Crescent Cut, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the False Moon only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights are played with all three kits; Gate 1 with L5 and L5best (the False Moon rises at level 5).

## The testers (tests/mirrormere/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against the False Moon what the bar says its part takes (Blade for the rim, her first spell for the spokes, her great ritual for the heart, and her first spell while it gathers); Lunar Mend or Silverleaf Salve when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up (gate fights only).
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm (its sweeps, the False Moon's Pull) and the size of its blows (the numbers she has seen): heals when a witch is under 55, or when the next blow could take one to the ground (Silverleaf Salve for one low witch, Lunar Mend when both are down a lot); before a sweep Io raises Bramble Cradle if its thorns are not up, Kore Mirage if she is under 70; against the False Moon what its part takes, her strongest spell for the spokes, and while her great ritual gathers at the heart she heals, guards or waits with Blade; otherwise her strongest spell at the weakest foe.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

## The foes (game/mirrormere/mere_fights.json)

- **Snarl** (`snarlMere`): curse 300, blow 16, bar 3.6 s; Ward 2, Guard 1.
- **Heron's mirrorling** (`mirrorlingHeron`): curse 600, blow 32, bar 3.8 s (in fits: 0.6 to 1.6 times as fast); Ward 2, Guard 2.
- **Otter's mirrorling** (`mirrorlingOtter`): curse 400, blow 20 in 2 bites, bar 3 s (in fits: 0.7 to 1.8 times as fast); Ward 2, Guard 1.
- **The False Moon** (`falseMoon`): rim threads 1140 (takes blade), spokes 1080 (takes spell), heart 900 (takes great), blow 34, sweep 26 on both every 3 turns, the Pull every 5 turns, bar 3.6 s; Ward 3, Guard 2.

| Setting | Heron's mirrorling | Otter's mirrorling | The False Moon |
|---|---|---|---|
| easy | curse 700, hit 30, gauge 4 | curse 520, hit 24, gauge 3.4 | hit 18, sweep 12, sweepEvery 3, gauge 3.8, retort false, mend 0 |
| medium | curse 800, hit 42, gauge 3.8 | curse 600, hit 34, gauge 3.2 | hit 50, sweep 32, sweepEvery 3, gauge 3.6, retort false, mend 0 |
| hard | curse 900, hit 50, sweep 30, sweepEvery 3, sweepMove sweep, gauge 3.6 | curse 680, hit 42, gauge 3 | hit 62, sweep 40, sweepEvery 2, gauge 3.4, retort true, mend 0 |
| crazy | curse 1000, hit 58, sweep 38, sweepEvery 2, sweepMove sweep, gauge 3.4 | curse 760, hit 50, gauge 2.8 | hit 76, sweep 64, sweepEvery 2, gauge 2.8, retort true, mend 0 |

## The targets (proposals: docs/balance/mirrormere-targets.json)

- MET (4 of 4): Snarls (levels 4 and 5): the card-follower and the careful player always win; against one snarl they are at worst 2 to 20% down (Home Isle's band).
- MET (4 of 4): The same against two snarls: 10 to 35% down.
- MET (4 of 4): The same against three snarls: 20 to 50% down.
- MET (8 of 8): A mirrorling at the shore (a heron's or an otter's): the card-follower and the careful player always win, at worst 5 to 30% down.
- MET (4 of 4): Two otters' mirrorlings (the hardest random fight): always won, at worst 15 to 55% down.
- MET (12 of 12): Every random fight with the best kit the lake gives: the card-follower and the careful player always win (no band: by then they are meant to be easy, the reward for exploring).
- MET (2 of 2): Snarls: the Blade masher wins too (blades are good against snarls on Mirrormere: Kore's blade is her strongest hit, the lore's 'cut with blades'; Home Isle's target that he pays more is dropped here).
- MET (1 of 1): The random tapper sometimes loses to two otters' mirrorlings at level 4.
- MET (6 of 6): No random fight is unwinnable on arrival: the careful player wins each at least half the time.
- MET (2 of 2): Gate 1 on Easy (all three fights in a row): the careful player always wins, at worst about 25 to 55% down.
- MET (2 of 2): Gate 1 on Easy: the card-follower always wins, at worst about 25 to 65% down.
- MET (2 of 2): Gate 1 on Easy: the player who never heals wins most of the time.
- MET (4 of 4): Gate 1 on Medium: the card-follower and the careful player win at least 19 in 20, at worst about 45 to 70% down.
- MET (1 of 1): Gate 1 on Medium: the player who never heals mostly loses.
- MET (1 of 1): Gate 1 on Medium: the random tapper wins less than about 1 in 4 with the typical kit.
- MET (1 of 1): (with the best kit, under about half: Io's menu on Mirrormere is mostly heals, so a random tap heals often)
- MET (1 of 1): Gate 1 on Hard: the careful player wins at least about 2 in 3 with the typical kit.
- MET (1 of 1): (the same with the best kit: at least 4 in 5)
- MET (1 of 1): Gate 1 on Hard: the card-follower wins only about a third to three quarters of the time.
- MET (4 of 4): Gate 1 on Hard: the player who never heals and the random tapper essentially never win.
- MET (1 of 1): Gate 1 on Crazy, typical kit: the careful player wins only about 1 in 5 (10 to 30 in 100).
- MET (1 of 1): Gate 1 on Crazy, best kit: noticeably more wins than with the typical kit, at least 10 in 100 more (exploring matters).
- MET (2 of 2): Gate 1 on Crazy: the card-follower wins rarely (under about 1 in 3).
- MET (8 of 8): Gate 1, every setting: the Blade masher never wins (the False Moon's spokes and heart barely feel a blade).
- MET (16 of 16): Gate 1, every setting: the one-spell player never wins (the rim and the heart barely feel her bolt).
- MET (56 of 56): Gate 1, every setting: nobody wins its three fights in fewer than about 24 turns.

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a heron's mirrorling | To the False Moon (before its part's share) |
|---|---|---|---|---|---|---|
| A4 | Io | Starbolt | Moon | 49 | 49 | 41 |
| A4 | Io | Crescent Blades | Moon | 45 | 44 | 40 |
| A4 | Io | Lunara's Answer | Moon | 635 | 646 | 625 |
| A4 | Kore | Jest Sparks | Hollow | 142 | 142 | 95 |
| A4 | Kore | Gale Knot | Gale | 95 | 95 | 78 |
| A4 | Kore | Sealed Fate | Hollow | 1005 | 988 | 979 |
| L5 | Io | Starbolt | Moon | 59 | 58 | 49 |
| L5 | Io | Crescent Blades | Moon | 88 | 88 | 78 |
| L5 | Io | Undertow | Tide | 77 | 78 | 68 |
| L5 | Io | Lunara's Answer | Moon | 756 | 762 | 747 |
| L5 | Kore | Jest Sparks | Hollow | 172 | 172 | 116 |
| L5 | Kore | Gale Knot | Gale | 115 | 116 | 97 |
| L5 | Kore | Undertow | Tide | 155 | 153 | 136 |
| L5 | Kore | Sealed Fate | Hollow | 1206 | 1241 | 1211 |
| L5best | Io | Starbolt | Moon | 67 | 68 | 56 |
| L5best | Io | Crescent Blades | Moon | 100 | 101 | 91 |
| L5best | Io | Undertow | Tide | 90 | 90 | 79 |
| L5best | Io | Lunara's Answer | Moon | 872 | 883 | 863 |
| L5best | Kore | Jest Sparks | Hollow | 206 | 205 | 136 |
| L5best | Kore | Gale Knot | Gale | 136 | 135 | 115 |
| L5best | Kore | Undertow | Tide | 181 | 180 | 159 |
| L5best | Kore | Sealed Fate | Hollow | 1455 | 1424 | 1421 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A4 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| A4 | Blade masher | 200/200 | 0 | 0 | 3.2 | 3.2 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A4 | One-spell player | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| A4 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| A4 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 81%, Crescent Blades 19% |
| A4 | Random tapper | 121/200 | 0 | 79 | 4.6 | 4.6 | 18 | 8% | 8% | 0% | 0.8 | 0.8 | 0 | 8 | Blade 43%, Jest Sparks 26%, Gale Knot 22% |
| A4 | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L5 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| L5 | Blade masher | 200/200 | 0 | 0 | 3.1 | 3.1 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L5 | One-spell player | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| L5 | Never heals, never guards | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L5 | Careful player | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 68%, Crescent Blades 33% |
| L5 | Random tapper | 141/200 | 0 | 59 | 4 | 4 | 16 | 7% | 7% | 0% | 0.6 | 0.6 | 0 | 8 | Jest Sparks 25%, Undertow 25%, Blade 25% |
| L5 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L5best | Card-follower | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| L5best | Blade masher | 200/200 | 0 | 0 | 2.3 | 2.3 | 8 | 2% | 2% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L5best | One-spell player | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| L5best | Careful player | 200/200 | 0 | 0 | 2.3 | 2.3 | 10 | 2% | 2% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 68%, Crescent Blades 33% |
| L5best | Random tapper | 153/200 | 0 | 47 | 3.5 | 3.5 | 14 | 5% | 5% | 0% | 0.5 | 0.5 | 0 | 8 | Jest Sparks 22%, Blade 22%, Undertow 20% |
| L5best | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A4 | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| A4 | Blade masher | 200/200 | 0 | 0 | 6.6 | 9.8 | 25 | 20% | 21% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A4 | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| A4 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| A4 | Careful player | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 78%, Crescent Blades 22% |
| A4 | Random tapper | 67/200 | 0 | 133 | 8 | 11 | 33 | 27% | 27% | 0% | 1.4 | 1.4 | 0 | 16 | Blade 40%, Jest Sparks 27%, Gale Knot 20% |
| A4 | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 7 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L5 | Card-follower | 200/200 | 0 | 0 | 6.8 | 10 | 32 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Starbolt 29% |
| L5 | Blade masher | 200/200 | 0 | 0 | 6.5 | 9.7 | 25 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L5 | One-spell player | 200/200 | 0 | 0 | 6.8 | 10 | 32 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Starbolt 29% |
| L5 | Never heals, never guards | 200/200 | 0 | 0 | 6.8 | 10 | 31 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Starbolt 29% |
| L5 | Careful player | 200/200 | 0 | 0 | 5.9 | 8.9 | 27 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 66%, Crescent Blades 34% |
| L5 | Random tapper | 92/200 | 0 | 108 | 6.9 | 9.8 | 29 | 24% | 23% | 0% | 1 | 1 | 0 | 16 | Blade 26%, Jest Sparks 24%, Undertow 23% |
| L5 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L5best | Card-follower | 200/200 | 0 | 0 | 5.9 | 8.9 | 27 | 17% | 17% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L5best | Blade masher | 200/200 | 0 | 0 | 4.5 | 6.8 | 16 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L5best | One-spell player | 200/200 | 0 | 0 | 5.9 | 8.9 | 27 | 17% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 5.9 | 8.9 | 27 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L5best | Careful player | 200/200 | 0 | 0 | 4.6 | 6.9 | 21 | 10% | 10% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| L5best | Random tapper | 113/200 | 0 | 87 | 5.9 | 8.2 | 25 | 18% | 17% | 0% | 0.8 | 0.8 | 0 | 16 | Blade 23%, Undertow 23%, Jest Sparks 22% |
| L5best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A4 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 53 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 28% |
| A4 | Blade masher | 200/200 | 0 | 0 | 9.9 | 16.4 | 40 | 42% | 42% | 1% | 0 | 0 | 0 | 24 | Blade 100% |
| A4 | One-spell player | 200/200 | 0 | 0 | 11 | 18.1 | 53 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| A4 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 53 | 46% | 46% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 28% |
| A4 | Careful player | 200/200 | 0 | 0 | 11 | 17.9 | 53 | 41% | 47% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 79%, Crescent Blades 21% |
| A4 | Random tapper | 42/200 | 3 | 155 | 9.6 | 13.8 | 44 | 52% | 51% | 6% | 1.6 | 1.6 | 0 | 24 | Blade 42%, Jest Sparks 27%, Gale Knot 19% |
| A4 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 7 | - | 7% | 1% | 0 | 0 | 0 | - |  |
| L5 | Card-follower | 200/200 | 0 | 0 | 10.5 | 17.3 | 51 | 44% | 45% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Starbolt 31% |
| L5 | Blade masher | 200/200 | 0 | 0 | 9.7 | 16.1 | 39 | 41% | 41% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L5 | One-spell player | 200/200 | 0 | 0 | 10.4 | 17.2 | 50 | 44% | 44% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Starbolt 31% |
| L5 | Never heals, never guards | 200/200 | 0 | 0 | 10.5 | 17.3 | 51 | 44% | 44% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Starbolt 31% |
| L5 | Careful player | 200/200 | 0 | 0 | 9.1 | 15 | 45 | 35% | 39% | 0% | 0.4 | 0 | 0 | 24 | Jest Sparks 69%, Crescent Blades 31% |
| L5 | Random tapper | 64/200 | 1 | 135 | 9.2 | 13.7 | 43 | 48% | 47% | 3% | 1.4 | 1.3 | 0 | 24 | Undertow 27%, Blade 26%, Jest Sparks 18% |
| L5 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L5best | Card-follower | 200/200 | 0 | 0 | 8.9 | 14.7 | 43 | 36% | 36% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| L5best | Blade masher | 200/200 | 0 | 0 | 6.9 | 11.5 | 27 | 25% | 25% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L5best | One-spell player | 200/200 | 0 | 0 | 8.9 | 14.8 | 43 | 36% | 36% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 8.9 | 14.8 | 43 | 36% | 36% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| L5best | Careful player | 200/200 | 0 | 0 | 7.1 | 11.7 | 34 | 25% | 25% | 0% | 0.1 | 0 | 0 | 24 | Jest Sparks 69%, Crescent Blades 32% |
| L5best | Random tapper | 97/200 | 0 | 103 | 8.3 | 12.4 | 38 | 37% | 38% | 1% | 1.1 | 1.1 | 0 | 24 | Blade 25%, Undertow 22%, Jest Sparks 17% |
| L5best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## A heron's mirrorling

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A4 | Card-follower | 200/200 | 0 | 0 | 6.9 | 6.9 | 31 | 28% | 28% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| A4 | Blade masher | 200/200 | 0 | 0 | 6.6 | 6.6 | 23 | 26% | 26% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A4 | One-spell player | 200/200 | 0 | 0 | 6.9 | 6.9 | 31 | 29% | 29% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| A4 | Never heals, never guards | 200/200 | 0 | 0 | 6.9 | 6.9 | 31 | 29% | 29% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| A4 | Careful player | 200/200 | 0 | 0 | 7 | 7 | 31 | 29% | 30% | 0% | 0.2 | 0 | 0 | 8 | Jest Sparks 79%, Crescent Blades 21% |
| A4 | Random tapper | 73/200 | 0 | 127 | 7.2 | 7.2 | 27 | 29% | 25% | 2% | 1.1 | 1.3 | 0 | 8 | Blade 37%, Jest Sparks 28%, Gale Knot 21% |
| A4 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L5 | Card-follower | 200/200 | 0 | 0 | 5.2 | 5.2 | 23 | 20% | 20% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| L5 | Blade masher | 200/200 | 0 | 0 | 6.6 | 6.6 | 23 | 26% | 26% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L5 | One-spell player | 200/200 | 0 | 0 | 5.2 | 5.2 | 23 | 20% | 20% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| L5 | Never heals, never guards | 200/200 | 0 | 0 | 5.2 | 5.2 | 23 | 20% | 20% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| L5 | Careful player | 200/200 | 0 | 0 | 5 | 5 | 23 | 20% | 20% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 69%, Crescent Blades 31% |
| L5 | Random tapper | 95/200 | 0 | 105 | 6.5 | 6.5 | 25 | 25% | 23% | 1% | 1 | 0.9 | 0 | 8 | Undertow 26%, Blade 24%, Jest Sparks 23% |
| L5 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L5best | Card-follower | 200/200 | 0 | 0 | 5 | 5 | 22 | 19% | 19% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L5best | Blade masher | 200/200 | 0 | 0 | 4.7 | 4.7 | 17 | 16% | 16% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L5best | One-spell player | 200/200 | 0 | 0 | 5 | 5 | 22 | 19% | 19% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 5 | 5 | 22 | 18% | 18% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L5best | Careful player | 200/200 | 0 | 0 | 4.3 | 4.3 | 19 | 14% | 14% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 68%, Crescent Blades 32% |
| L5best | Random tapper | 125/200 | 0 | 75 | 5.5 | 5.5 | 22 | 19% | 18% | 0% | 0.8 | 0.8 | 0 | 8 | Blade 25%, Jest Sparks 20%, Undertow 19% |
| L5best | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## An otter's mirrorling

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A4 | Card-follower | 200/200 | 0 | 0 | 4.9 | 4.9 | 23 | 16% | 16% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 26% |
| A4 | Blade masher | 200/200 | 0 | 0 | 3.7 | 3.7 | 14 | 9% | 9% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A4 | One-spell player | 200/200 | 0 | 0 | 4.9 | 4.9 | 23 | 16% | 16% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| A4 | Never heals, never guards | 200/200 | 0 | 0 | 4.9 | 4.9 | 23 | 16% | 16% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| A4 | Careful player | 200/200 | 0 | 0 | 5 | 5 | 24 | 18% | 18% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| A4 | Random tapper | 92/200 | 0 | 108 | 5.8 | 5.8 | 24 | 18% | 18% | 0% | 0.9 | 1 | 0 | 8 | Blade 41%, Jest Sparks 29%, Gale Knot 19% |
| A4 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L5 | Card-follower | 200/200 | 0 | 0 | 3.6 | 3.6 | 16 | 9% | 9% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 81%, Starbolt 19% |
| L5 | Blade masher | 200/200 | 0 | 0 | 3.7 | 3.7 | 14 | 9% | 9% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L5 | One-spell player | 200/200 | 0 | 0 | 3.6 | 3.6 | 16 | 9% | 9% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 81%, Starbolt 19% |
| L5 | Never heals, never guards | 200/200 | 0 | 0 | 3.7 | 3.7 | 16 | 9% | 9% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| L5 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| L5 | Random tapper | 137/200 | 0 | 63 | 4.9 | 4.9 | 20 | 15% | 15% | 0% | 0.7 | 0.6 | 0 | 8 | Undertow 27%, Blade 25%, Jest Sparks 21% |
| L5 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L5best | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| L5best | Blade masher | 200/200 | 0 | 0 | 3 | 3 | 12 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L5best | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 78%, Starbolt 22% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| L5best | Careful player | 200/200 | 0 | 0 | 3.1 | 3.1 | 15 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 69%, Crescent Blades 31% |
| L5best | Random tapper | 146/200 | 0 | 54 | 4.1 | 4.1 | 17 | 10% | 10% | 0% | 0.5 | 0.5 | 0 | 8 | Blade 25%, Undertow 23%, Jest Sparks 20% |
| L5best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## Two otters' mirrorlings

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A4 | Card-follower | 200/200 | 0 | 0 | 9.7 | 14.5 | 49 | 53% | 53% | 8% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| A4 | Blade masher | 200/200 | 0 | 0 | 7.5 | 11.2 | 31 | 36% | 36% | 1% | 0 | 0 | 0 | 16 | Blade 100% |
| A4 | One-spell player | 200/200 | 0 | 0 | 9.6 | 14.5 | 49 | 53% | 53% | 10% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| A4 | Never heals, never guards | 200/200 | 0 | 0 | 9.7 | 14.6 | 50 | 53% | 53% | 7% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| A4 | Careful player | 200/200 | 0 | 0 | 10.9 | 15.8 | 55 | 39% | 59% | 1% | 1.2 | 0 | 0 | 16 | Jest Sparks 80%, Crescent Blades 21% |
| A4 | Random tapper | 39/200 | 8 | 153 | 8.3 | 11.8 | 41 | 56% | 54% | 12% | 1.4 | 1.4 | 0 | 16 | Blade 39%, Jest Sparks 30%, Gale Knot 20% |
| A4 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 6% | 0% | 0 | 0 | 0 | - |  |
| L5 | Card-follower | 200/200 | 0 | 0 | 7.4 | 11 | 37 | 35% | 35% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 79%, Starbolt 21% |
| L5 | Blade masher | 200/200 | 0 | 0 | 7.5 | 11.3 | 31 | 37% | 37% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L5 | One-spell player | 200/200 | 0 | 0 | 7.3 | 10.9 | 36 | 34% | 34% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| L5 | Never heals, never guards | 200/200 | 0 | 0 | 7.3 | 11 | 37 | 36% | 36% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Starbolt 20% |
| L5 | Careful player | 200/200 | 0 | 0 | 7.1 | 10.4 | 36 | 32% | 34% | 0% | 0.3 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| L5 | Random tapper | 82/200 | 3 | 115 | 8.5 | 12.3 | 42 | 52% | 54% | 10% | 1.3 | 1.2 | 0 | 16 | Undertow 29%, Blade 24%, Jest Sparks 20% |
| L5 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L5best | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 35 | 32% | 32% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 26% |
| L5best | Blade masher | 200/200 | 0 | 0 | 6.2 | 9.3 | 25 | 26% | 26% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L5best | One-spell player | 200/200 | 0 | 0 | 7.1 | 10.3 | 35 | 33% | 32% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.3 | 35 | 32% | 32% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L5best | Careful player | 200/200 | 0 | 0 | 6.4 | 9.5 | 32 | 26% | 28% | 0% | 0.3 | 0 | 0 | 16 | Jest Sparks 67%, Crescent Blades 33% |
| L5best | Random tapper | 100/200 | 0 | 100 | 7.1 | 10.2 | 34 | 38% | 38% | 1% | 1 | 0.9 | 0 | 16 | Blade 24%, Jest Sparks 22%, Undertow 21% |
| L5best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## Gate 1, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L5 | Card-follower | 200/200 | 0 | 0 | 41.4 | 41.4 | 182 | 53% | 122% | 0% | 2.2 | 4.3 | 1.3 | 136 | Jest Sparks 43%, Blade 26%, Sealed Fate 15% |
| L5 | Blade masher | 0/200 | 200 | 0 | 41.7 | 41.7 | 173 | - | 125% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5 | One-spell player | 0/200 | 200 | 0 | 41.6 | 41.6 | 206 | - | 125% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L5 | Never heals, never guards | 186/200 | 14 | 0 | 37.1 | 37.1 | 170 | 83% | 109% | 61% | 0 | 0 | 1.3 | 136 | Jest Sparks 41%, Blade 27%, Sealed Fate 14% |
| L5 | Careful player | 200/200 | 0 | 0 | 39.7 | 39.7 | 173 | 43% | 109% | 0% | 1.8 | 4.2 | 1.4 | 136 | Jest Sparks 38%, Blade 26%, Crescent Blades 15% |
| L5 | Random tapper | 197/200 | 3 | 0 | 56.1 | 56.1 | 249 | 36% | 148% | 6% | 9.1 | 8.5 | 4.4 | 136 | Sealed Fate 35%, Lunara's Answer 15%, Blade 14% |
| L5 | Runner | 0/200 | 200 | 0 | 41.9 | 41.9 | 206 | - | 125% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L5best | Card-follower | 200/200 | 0 | 0 | 33 | 33 | 144 | 48% | 85% | 0% | 1.2 | 2.8 | 1.1 | 136 | Jest Sparks 42%, Blade 26%, Sealed Fate 18% |
| L5best | Blade masher | 0/200 | 200 | 0 | 45.6 | 45.6 | 184 | - | 120% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5best | One-spell player | 0/200 | 200 | 0 | 45.6 | 45.6 | 221 | - | 120% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Starbolt 22% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 30.2 | 30.2 | 132 | 57% | 77% | 5% | 0 | 0 | 1.4 | 136 | Jest Sparks 40%, Blade 26%, Lunara's Answer 16% |
| L5best | Careful player | 200/200 | 0 | 0 | 32.4 | 32.4 | 142 | 41% | 82% | 0% | 1.2 | 3.4 | 1.2 | 136 | Jest Sparks 37%, Blade 26%, Crescent Blades 15% |
| L5best | Random tapper | 200/200 | 0 | 0 | 46.2 | 46.2 | 203 | 32% | 112% | 1% | 6.6 | 6.8 | 3.6 | 136 | Sealed Fate 32%, Lunara's Answer 15%, Blade 14% |
| L5best | Runner | 0/200 | 200 | 0 | 45.4 | 45.4 | 221 | - | 119% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Starbolt 22% |

## Gate 1, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L5 | Card-follower | 190/200 | 10 | 0 | 45.3 | 45.3 | 207 | 65% | 333% | 13% | 7.6 | 5.8 | 1.1 | 136 | Jest Sparks 46%, Blade 25%, Sealed Fate 16% |
| L5 | Blade masher | 0/200 | 200 | 0 | 21.4 | 21.4 | 89 | - | 127% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5 | One-spell player | 0/200 | 200 | 0 | 20.9 | 20.9 | 104 | - | 126% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Starbolt 22% |
| L5 | Never heals, never guards | 0/200 | 200 | 0 | 20.7 | 20.7 | 97 | - | 126% | 100% | 0 | 0 | 0 | - | Jest Sparks 48%, Blade 39%, Starbolt 13% |
| L5 | Careful player | 200/200 | 0 | 0 | 45.4 | 45.4 | 205 | 54% | 300% | 1% | 6.6 | 5.5 | 1.4 | 136 | Jest Sparks 39%, Blade 25%, Crescent Blades 14% |
| L5 | Random tapper | 26/200 | 174 | 0 | 38.7 | 38.7 | 182 | 68% | 231% | 93% | 5.6 | 6.3 | 2.3 | 136 | Sealed Fate 26%, Blade 20%, Undertow 15% |
| L5 | Runner | 0/200 | 200 | 0 | 20.8 | 20.8 | 105 | - | 127% | 100% | 0 | 0 | 0 | - | Jest Sparks 79%, Starbolt 21% |
| L5best | Card-follower | 195/200 | 5 | 0 | 39.2 | 39.2 | 177 | 62% | 268% | 5% | 5.7 | 4.6 | 1 | 136 | Jest Sparks 45%, Blade 25%, Sealed Fate 17% |
| L5best | Blade masher | 0/200 | 200 | 0 | 21.6 | 21.6 | 89 | - | 123% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5best | One-spell player | 0/200 | 200 | 0 | 21.2 | 21.2 | 105 | - | 124% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L5best | Never heals, never guards | 0/200 | 200 | 0 | 21.2 | 21.2 | 99 | - | 124% | 100% | 0 | 0 | 0 | - | Jest Sparks 46%, Blade 41%, Starbolt 13% |
| L5best | Careful player | 200/200 | 0 | 0 | 35.6 | 35.6 | 160 | 52% | 225% | 0% | 4.8 | 3.1 | 1.2 | 136 | Jest Sparks 41%, Blade 25%, Sealed Fate 13% |
| L5best | Random tapper | 72/200 | 128 | 0 | 36.3 | 36.3 | 170 | 70% | 207% | 79% | 5.1 | 5.4 | 2.5 | 136 | Sealed Fate 26%, Blade 16%, Undertow 14% |
| L5best | Runner | 0/200 | 200 | 0 | 21.3 | 21.3 | 106 | - | 124% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |

## Gate 1, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L5 | Card-follower | 133/200 | 67 | 0 | 47.4 | 47.4 | 232 | 80% | 499% | 53% | 10.4 | 6.4 | 0.8 | 136 | Jest Sparks 47%, Blade 27%, Sealed Fate 11% |
| L5 | Blade masher | 0/200 | 200 | 0 | 16.4 | 16.4 | 69 | - | 122% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5 | One-spell player | 0/200 | 200 | 0 | 17.3 | 17.3 | 86 | - | 126% | 100% | 0 | 0 | 0 | - | Jest Sparks 79%, Starbolt 21% |
| L5 | Never heals, never guards | 0/200 | 200 | 0 | 17.4 | 17.4 | 83 | - | 126% | 100% | 0 | 0 | 0 | - | Jest Sparks 65%, Starbolt 17%, Blade 17% |
| L5 | Careful player | 196/200 | 4 | 0 | 49.4 | 49.4 | 221 | 66% | 433% | 10% | 9 | 6.8 | 1.1 | 136 | Jest Sparks 42%, Blade 24%, Sealed Fate 17% |
| L5 | Random tapper | 8/200 | 192 | 0 | 28.7 | 28.7 | 137 | 77% | 222% | 99% | 4.4 | 4.7 | 1.2 | 136 | Blade 22%, Undertow 19%, Sealed Fate 18% |
| L5 | Runner | 0/200 | 200 | 0 | 16.9 | 16.9 | 84 | - | 125% | 100% | 0 | 0 | 0 | - | Jest Sparks 79%, Starbolt 21% |
| L5best | Card-follower | 142/200 | 58 | 0 | 38.4 | 38.4 | 180 | 76% | 359% | 52% | 7.3 | 4.9 | 0.7 | 136 | Jest Sparks 49%, Blade 27%, Sealed Fate 14% |
| L5best | Blade masher | 0/200 | 200 | 0 | 17.4 | 17.4 | 74 | - | 126% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5best | One-spell player | 0/200 | 200 | 0 | 17.2 | 17.2 | 86 | - | 128% | 100% | 0 | 0 | 0 | - | Jest Sparks 79%, Starbolt 21% |
| L5best | Never heals, never guards | 0/200 | 200 | 0 | 17.3 | 17.3 | 83 | - | 128% | 100% | 0 | 0 | 0 | - | Jest Sparks 56%, Blade 29%, Starbolt 15% |
| L5best | Careful player | 180/200 | 20 | 0 | 40.3 | 40.3 | 182 | 61% | 332% | 14% | 7 | 5 | 0.9 | 136 | Jest Sparks 43%, Blade 25%, Sealed Fate 17% |
| L5best | Random tapper | 9/200 | 191 | 0 | 29.9 | 29.9 | 141 | 72% | 222% | 97% | 4.2 | 4.6 | 1.5 | 136 | Sealed Fate 20%, Blade 19%, Undertow 17% |
| L5best | Runner | 0/200 | 200 | 0 | 16.8 | 16.8 | 85 | - | 127% | 100% | 0 | 0 | 0 | - | Jest Sparks 79%, Starbolt 21% |

## Gate 1, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L5 | Card-follower | 0/200 | 169 | 0 | 42.5 | 42.5 | 258 | - | 859% | 100% | 22.8 | 3.3 | 0 | - | Jest Sparks 66%, Blade 27%, Starbolt 4% |
| L5 | Blade masher | 0/200 | 200 | 0 | 11 | 11 | 46 | - | 107% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5 | One-spell player | 0/200 | 200 | 0 | 12.1 | 12.1 | 61 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 80%, Starbolt 20% |
| L5 | Never heals, never guards | 0/200 | 200 | 0 | 12.2 | 12.2 | 61 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 80%, Starbolt 20%, Blade 0% |
| L5 | Careful player | 23/200 | 168 | 0 | 39.1 | 39.1 | 204 | 81% | 621% | 97% | 13.9 | 3.8 | 0.1 | 136 | Jest Sparks 52%, Blade 31%, Crescent Blades 12% |
| L5 | Random tapper | 0/200 | 200 | 0 | 20.6 | 20.6 | 98 | - | 200% | 100% | 3.2 | 3.7 | 0.3 | - | Blade 23%, Undertow 23%, Jest Sparks 22% |
| L5 | Runner | 0/200 | 200 | 0 | 11.8 | 11.8 | 60 | - | 112% | 100% | 0 | 0 | 0 | - | Jest Sparks 80%, Starbolt 20% |
| L5best | Card-follower | 0/200 | 200 | 0 | 24 | 24 | 115 | - | 294% | 100% | 4.6 | 3.2 | 0 | - | Jest Sparks 61%, Blade 30%, Starbolt 5% |
| L5best | Blade masher | 0/200 | 200 | 0 | 13.6 | 13.6 | 58 | - | 121% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5best | One-spell player | 0/200 | 200 | 0 | 13.9 | 13.9 | 70 | - | 122% | 100% | 0 | 0 | 0 | - | Jest Sparks 81%, Starbolt 19% |
| L5best | Never heals, never guards | 0/200 | 200 | 0 | 13.5 | 13.5 | 68 | - | 121% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 18%, Blade 7% |
| L5best | Careful player | 86/200 | 114 | 0 | 38.1 | 38.1 | 179 | 77% | 520% | 75% | 9.4 | 6.2 | 0.4 | 136 | Jest Sparks 49%, Blade 27%, Crescent Blades 11% |
| L5best | Random tapper | 0/200 | 200 | 0 | 19.7 | 19.7 | 94 | - | 189% | 100% | 2.6 | 3.3 | 0.5 | - | Blade 22%, Undertow 20%, Jest Sparks 18% |
| L5best | Runner | 0/200 | 200 | 0 | 13.1 | 13.1 | 67 | - | 120% | 100% | 0 | 0 | 0 | - | Jest Sparks 81%, Starbolt 19% |

