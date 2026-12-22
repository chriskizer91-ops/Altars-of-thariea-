# Mirrormere: the fights, as the virtual play testers found them

To make this report again (about 20 seconds): `node tests/mirrormere/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/mirrormere/playtest.mjs --check`.

Made 2026-12-22 00:39 UTC. 182 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 143 s through the same rules file the page uses (`game/mirrormere/fight_core.js` with the land's table `game/mirrormere/mere_fights.json`). **Targets: 146 of 149 met.**

## In plain words

- **Too easy:** 1 snarl at A4: even the Blade masher always wins and is at worst 6% down; 1 snarl at L5: even the Blade masher always wins and is at worst 6% down; 1 snarl at L5best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L5best: even the Blade masher always wins and is at worst 6% down; A heron's mirrorling at L5best: even the Blade masher always wins and is at worst 12% down; An otter's mirrorling at A4: even the Blade masher always wins and is at worst 8% down; An otter's mirrorling at L5: even the Blade masher always wins and is at worst 9% down; An otter's mirrorling at L5best: even the Blade masher always wins and is at worst 6% down. (One snarl or one mirrorling is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** Gate 1, Hard at L5: the card-follower, playing the same way every time, wins 26%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the False Moon sweeps.)
- **Spells:** never cast by the card-follower or the careful player: Thornwake, Gale Knot. Better than her own bolt: none. (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the False Moon. No foe on Mirrormere is weak or strong to an element.)
- **Gate 1, stage by stage:** Gate 1, Easy at L5: the careful player gets past the heron's mirrorling 200, the otter's 200, the False Moon 200 times of 200; the card-follower 200, 200, 200; Gate 1, Easy at L5best: the careful player gets past the heron's mirrorling 200, the otter's 200, the False Moon 200 times of 200; the card-follower 200, 200, 200; Gate 1, Medium at L5: the careful player gets past the heron's mirrorling 200, the otter's 200, the False Moon 200 times of 200; the card-follower 200, 200, 200; Gate 1, Medium at L5best: the careful player gets past the heron's mirrorling 200, the otter's 200, the False Moon 200 times of 200; the card-follower 200, 200, 200; Gate 1, Hard at L5: the careful player gets past the heron's mirrorling 200, the otter's 200, the False Moon 200 times of 200; the card-follower 200, 200, 52; Gate 1, Hard at L5best: the careful player gets past the heron's mirrorling 200, the otter's 200, the False Moon 200 times of 200; the card-follower 200, 200, 199; Gate 1, Crazy at L5: the careful player gets past the heron's mirrorling 185, the otter's 165, the False Moon 43 times of 200; the card-follower 190, 168, 0; Gate 1, Crazy at L5best: the careful player gets past the heron's mirrorling 191, the otter's 168, the False Moon 72 times of 200; the card-follower 192, 176, 0.
- **Targets missed (3):**
  - Gate 1 on Medium: the card-follower and the careful player win at least 19 in 20, at worst about 45 to 70% down. Gate 1, Medium, L5best, Card-follower: at its worst 43% down when it wins, wants 45 to 70%.
  - Gate 1 on Hard: the card-follower wins only about a third to three quarters of the time. Gate 1, Hard, L5, Card-follower: wins 26%, wants at least 30%.
  - Gate 1, every setting: nobody wins its three fights in fewer than about 24 turns. Gate 1, Medium, L5best, Random tapper: won once in 21 turns, wants at least 24.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. Gate 1 is won only if all three of its fights are; light is carried from one to the next, with a breath between (each witch gets 15% of her light back).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A4**: arriving from Home Isle by its shortest way: level 4, the altar Home Isle's great altar left. Level 4, 436 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Splintered shards, Briar crowns, 4 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the False Moon only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 5, Kore 4.
- **L5**: Mirrormere's shortest way, the moment level 5 comes (its pace model): the finds taken on the way, worn; the altar set with the land's level-5 plan (the arriving six and the Pearls). Level 5, 620 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Pearls, 5 candles. Worn: Io Crescent Herb Knife, Pearl-Shell Bangle, Silver Thimble, Reed Necklace; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the False Moon only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L5best**: every place, camp altar and find of Mirrormere, the Rite of the Still Mere done, at level 5 just before the great altar, the gear worn where it serves best and the altar set for strength in a fight. Level 5, 620 XP. Altar: Potion bottle, Moonstones, Briar crowns, Galaxy pot, Splintered shards, Pearls, Lily-pad jar, 5 candles. Worn: Io Heron-Bill Knife, Pearl-Shell Bangle, Silver Thimble, Reed Necklace; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the False Moon only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights are played with all three kits; Gate 1 with L5 and L5best (the False Moon rises at level 5).

## The testers (tests/mirrormere/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against a great beastie what the bar says its part takes (Blade, a spell or her great ritual, and her first spell while it gathers), and Blade when a thread frays; at a gate Lunar Mend when a witch is near half (under 60) or down, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Crescent Blades, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm and the size of its blows: Lunar Mend when a witch is under 55, down, or could fall to the next blow; before a sweep Bramble Cradle, and Mirage to draw the blows when a witch is low; against a great beastie what its part takes, with her strongest spell; keeps a mark, a flame and a moon going once she has them, and sends Envoi where it counts; Blade when a thread frays; in a pack the weakest foe first.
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
| hard | curse 900, hit 56, sweep 34, sweepEvery 3, sweepMove sweep, gauge 3.6 | curse 680, hit 47, gauge 3 | hit 70, sweep 45, sweepEvery 2, gauge 3.4, retort true, mend 0 |
| crazy | curse 1000, hit 73, sweep 48, sweepEvery 2, sweepMove sweep, gauge 3.4 | curse 760, hit 63, gauge 2.8 | hit 95, sweep 80, sweepEvery 2, gauge 2.8, retort true, mend 0 |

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
- MISSED (3 of 4): Gate 1 on Medium: the card-follower and the careful player win at least 19 in 20, at worst about 45 to 70% down.
- MET (1 of 1): Gate 1 on Medium: the player who never heals mostly loses.
- MET (1 of 1): Gate 1 on Medium: the random tapper wins less than about 1 in 4 with the typical kit.
- MET (1 of 1): (with the best kit, under about half: Io's menu on Mirrormere is mostly heals, so a random tap heals often)
- MET (1 of 1): Gate 1 on Hard: the careful player wins at least about 2 in 3 with the typical kit.
- MET (1 of 1): (the same with the best kit: at least 4 in 5)
- MISSED (0 of 1): Gate 1 on Hard: the card-follower wins only about a third to three quarters of the time.
- MET (4 of 4): Gate 1 on Hard: the player who never heals and the random tapper essentially never win.
- MET (1 of 1): Gate 1 on Crazy, typical kit: the careful player wins only about 1 in 5 (10 to 30 in 100).
- MET (1 of 1): Gate 1 on Crazy, best kit: noticeably more wins than with the typical kit, at least 10 in 100 more (exploring matters).
- MET (2 of 2): Gate 1 on Crazy: the card-follower wins rarely (under about 1 in 3).
- MET (8 of 8): Gate 1, every setting: the Blade masher never wins (the False Moon's spokes and heart barely feel a blade).
- MET (16 of 16): Gate 1, every setting: the one-spell player never wins (the rim and the heart barely feel her bolt).
- MISSED (55 of 56): Gate 1, every setting: nobody wins its three fights in fewer than about 24 turns.

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a heron's mirrorling | To the False Moon (before its part's share) |
|---|---|---|---|---|---|---|
| A4 | Io | Crescent Blades | Moon | 50 | 49 | 41 |
| A4 | Io | Thornwake | Root | 39 | 39 | 33 |
| A4 | Io | Lunara's Answer | Moon | 635 | 646 | 625 |
| A4 | Kore | Jest Sparks | Hollow | 142 | 142 | 95 |
| A4 | Kore | Gale Knot | Gale | 123 | 122 | 82 |
| A4 | Kore | Sealed Fate | Hollow | 1005 | 988 | 979 |
| L5 | Io | Crescent Blades | Moon | 76 | 76 | 64 |
| L5 | Io | Thornwake | Root | 46 | 46 | 39 |
| L5 | Io | Lunara's Answer | Moon | 756 | 762 | 747 |
| L5 | Kore | Jest Sparks | Hollow | 172 | 172 | 116 |
| L5 | Kore | Gale Knot | Gale | 150 | 150 | 100 |
| L5 | Kore | Sealed Fate | Hollow | 1206 | 1241 | 1211 |
| L5best | Io | Crescent Blades | Moon | 87 | 88 | 74 |
| L5best | Io | Thornwake | Root | 54 | 54 | 45 |
| L5best | Io | Lunara's Answer | Moon | 872 | 883 | 863 |
| L5best | Kore | Jest Sparks | Hollow | 206 | 205 | 136 |
| L5best | Kore | Gale Knot | Gale | 177 | 177 | 120 |
| L5best | Kore | Sealed Fate | Hollow | 1455 | 1424 | 1421 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A4 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Crescent Blades 21% |
| A4 | Blade masher | 200/200 | 0 | 0 | 3 | 3 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A4 | One-spell player | 200/200 | 0 | 0 | 3.2 | 3.2 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Crescent Blades 20% |
| A4 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Crescent Blades 21% |
| A4 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Crescent Blades 21% |
| A4 | Random tapper | 119/200 | 0 | 81 | 4.3 | 4.3 | 19 | 6% | 5% | 0% | 0.3 | 0.9 | 0 | 8 | Blade 41%, Jest Sparks 24%, Gale Knot 21% |
| A4 | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L5 | Card-follower | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| L5 | Blade masher | 200/200 | 0 | 0 | 3 | 3 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L5 | One-spell player | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| L5 | Never heals, never guards | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| L5 | Careful player | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| L5 | Random tapper | 127/200 | 0 | 73 | 4 | 4 | 18 | 6% | 5% | 0% | 0.3 | 0.8 | 0 | 8 | Blade 34%, Jest Sparks 27%, Gale Knot 24% |
| L5 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L5best | Card-follower | 200/200 | 0 | 0 | 2.7 | 2.7 | 15 | 4% | 4% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| L5best | Blade masher | 200/200 | 0 | 0 | 2.1 | 2.1 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L5best | One-spell player | 200/200 | 0 | 0 | 2.7 | 2.7 | 15 | 4% | 4% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 2.7 | 2.7 | 15 | 4% | 4% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| L5best | Careful player | 200/200 | 0 | 0 | 2.7 | 2.7 | 15 | 4% | 4% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| L5best | Random tapper | 141/200 | 0 | 59 | 3.3 | 3.3 | 15 | 4% | 4% | 0% | 0.3 | 0.6 | 0 | 8 | Blade 34%, Jest Sparks 27%, Gale Knot 26% |
| L5best | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A4 | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 35 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| A4 | Blade masher | 200/200 | 0 | 0 | 6.1 | 9.1 | 23 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A4 | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 35 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| A4 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 35 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| A4 | Careful player | 200/200 | 0 | 0 | 7 | 10.3 | 35 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Crescent Blades 25% |
| A4 | Random tapper | 69/200 | 0 | 131 | 6.7 | 9.5 | 32 | 25% | 20% | 0% | 0.6 | 1.2 | 0 | 16 | Blade 42%, Jest Sparks 22%, Gale Knot 21% |
| A4 | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 7 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L5 | Card-follower | 200/200 | 0 | 0 | 5.9 | 9 | 30 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 33% |
| L5 | Blade masher | 200/200 | 0 | 0 | 6 | 9 | 23 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L5 | One-spell player | 200/200 | 0 | 0 | 5.9 | 8.9 | 30 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| L5 | Never heals, never guards | 200/200 | 0 | 0 | 5.9 | 9 | 30 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 67%, Crescent Blades 33% |
| L5 | Careful player | 200/200 | 0 | 0 | 5.9 | 8.9 | 30 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| L5 | Random tapper | 84/200 | 0 | 116 | 6.4 | 9.1 | 31 | 22% | 19% | 0% | 0.5 | 1.1 | 0 | 16 | Blade 34%, Jest Sparks 28%, Gale Knot 22% |
| L5 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L5best | Card-follower | 200/200 | 0 | 0 | 5.2 | 7.9 | 27 | 14% | 14% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Crescent Blades 29% |
| L5best | Blade masher | 200/200 | 0 | 0 | 4.1 | 6.1 | 14 | 6% | 6% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L5best | One-spell player | 200/200 | 0 | 0 | 5.3 | 8 | 27 | 15% | 15% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Crescent Blades 29% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 5.3 | 7.9 | 27 | 14% | 14% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Crescent Blades 29% |
| L5best | Careful player | 200/200 | 0 | 0 | 5.3 | 8 | 28 | 15% | 15% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Crescent Blades 29% |
| L5best | Random tapper | 84/200 | 0 | 116 | 5.7 | 8 | 27 | 17% | 14% | 0% | 0.4 | 1.1 | 0 | 16 | Blade 34%, Jest Sparks 28%, Gale Knot 21% |
| L5best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A4 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 56 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 28% |
| A4 | Blade masher | 200/200 | 0 | 0 | 9 | 15.1 | 36 | 38% | 38% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| A4 | One-spell player | 200/200 | 0 | 0 | 11 | 18.1 | 56 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 27% |
| A4 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 56 | 46% | 46% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 28% |
| A4 | Careful player | 200/200 | 0 | 0 | 11 | 17.9 | 56 | 41% | 47% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 77%, Crescent Blades 23% |
| A4 | Random tapper | 41/200 | 0 | 159 | 7.8 | 11.8 | 40 | 56% | 37% | 2% | 0.6 | 1.4 | 0 | 24 | Blade 40%, Jest Sparks 24%, Gale Knot 21% |
| A4 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 7 | - | 7% | 1% | 0 | 0 | 0 | - |  |
| L5 | Card-follower | 200/200 | 0 | 0 | 8.9 | 14.8 | 47 | 37% | 38% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Crescent Blades 31% |
| L5 | Blade masher | 200/200 | 0 | 0 | 9 | 15 | 36 | 38% | 38% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L5 | One-spell player | 200/200 | 0 | 0 | 8.8 | 14.7 | 46 | 37% | 37% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Crescent Blades 31% |
| L5 | Never heals, never guards | 200/200 | 0 | 0 | 8.9 | 14.8 | 47 | 38% | 38% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Crescent Blades 31% |
| L5 | Careful player | 200/200 | 0 | 0 | 9.2 | 15.1 | 48 | 35% | 39% | 0% | 0.4 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L5 | Random tapper | 54/200 | 0 | 146 | 8.2 | 12.3 | 42 | 46% | 38% | 1% | 0.8 | 1.4 | 0 | 24 | Blade 36%, Gale Knot 25%, Jest Sparks 24% |
| L5 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L5best | Card-follower | 200/200 | 0 | 0 | 8 | 13.3 | 42 | 31% | 31% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L5best | Blade masher | 200/200 | 0 | 0 | 6.2 | 10.3 | 23 | 19% | 19% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L5best | One-spell player | 200/200 | 0 | 0 | 8 | 13.3 | 42 | 31% | 31% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 8 | 13.2 | 42 | 31% | 31% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L5best | Careful player | 200/200 | 0 | 0 | 8.2 | 13.5 | 43 | 31% | 33% | 0% | 0.3 | 0 | 0 | 24 | Jest Sparks 72%, Crescent Blades 28% |
| L5best | Random tapper | 68/200 | 0 | 132 | 7.6 | 11.2 | 39 | 37% | 32% | 0% | 0.6 | 1.5 | 0 | 24 | Blade 40%, Gale Knot 22%, Jest Sparks 22% |
| L5best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## A heron's mirrorling

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A4 | Card-follower | 200/200 | 0 | 0 | 6.9 | 6.9 | 33 | 28% | 28% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| A4 | Blade masher | 200/200 | 0 | 0 | 5.3 | 5.3 | 19 | 20% | 20% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A4 | One-spell player | 200/200 | 0 | 0 | 6.9 | 6.9 | 33 | 29% | 29% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| A4 | Never heals, never guards | 200/200 | 0 | 0 | 6.9 | 6.9 | 33 | 29% | 29% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| A4 | Careful player | 200/200 | 0 | 0 | 7 | 7 | 33 | 28% | 30% | 0% | 0.2 | 0 | 0 | 8 | Jest Sparks 77%, Crescent Blades 23% |
| A4 | Random tapper | 79/200 | 0 | 121 | 6.8 | 6.8 | 30 | 24% | 19% | 0% | 0.6 | 1.3 | 0 | 8 | Blade 38%, Jest Sparks 26%, Gale Knot 22% |
| A4 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L5 | Card-follower | 200/200 | 0 | 0 | 5.1 | 5.1 | 26 | 20% | 20% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| L5 | Blade masher | 200/200 | 0 | 0 | 5.3 | 5.3 | 19 | 20% | 20% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L5 | One-spell player | 200/200 | 0 | 0 | 5.2 | 5.2 | 26 | 20% | 20% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| L5 | Never heals, never guards | 200/200 | 0 | 0 | 5.1 | 5.1 | 26 | 20% | 20% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| L5 | Careful player | 200/200 | 0 | 0 | 5.1 | 5.1 | 26 | 20% | 20% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| L5 | Random tapper | 86/200 | 0 | 114 | 5.7 | 5.7 | 26 | 21% | 15% | 0% | 0.5 | 1 | 0 | 8 | Blade 34%, Jest Sparks 28%, Gale Knot 24% |
| L5 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L5best | Card-follower | 200/200 | 0 | 0 | 4.9 | 4.9 | 25 | 18% | 18% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 30% |
| L5best | Blade masher | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 12% | 12% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L5best | One-spell player | 200/200 | 0 | 0 | 4.8 | 4.8 | 24 | 17% | 17% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 30% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 4.8 | 4.8 | 24 | 16% | 16% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 30% |
| L5best | Careful player | 200/200 | 0 | 0 | 4.9 | 4.9 | 24 | 18% | 18% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 29% |
| L5best | Random tapper | 101/200 | 0 | 99 | 5.3 | 5.3 | 24 | 16% | 12% | 0% | 0.5 | 1 | 0 | 8 | Blade 38%, Jest Sparks 25%, Gale Knot 23% |
| L5best | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## An otter's mirrorling

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A4 | Card-follower | 200/200 | 0 | 0 | 4.9 | 4.9 | 25 | 16% | 16% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 26% |
| A4 | Blade masher | 200/200 | 0 | 0 | 3.2 | 3.2 | 12 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A4 | One-spell player | 200/200 | 0 | 0 | 4.9 | 4.9 | 25 | 16% | 16% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| A4 | Never heals, never guards | 200/200 | 0 | 0 | 4.9 | 4.9 | 26 | 16% | 16% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| A4 | Careful player | 200/200 | 0 | 0 | 4.9 | 4.9 | 26 | 17% | 17% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 26% |
| A4 | Random tapper | 95/200 | 0 | 105 | 5 | 5 | 23 | 16% | 13% | 0% | 0.4 | 0.8 | 0 | 8 | Blade 39%, Jest Sparks 25%, Gale Knot 24% |
| A4 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L5 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| L5 | Blade masher | 200/200 | 0 | 0 | 3.3 | 3.3 | 13 | 9% | 9% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L5 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Crescent Blades 24% |
| L5 | Never heals, never guards | 200/200 | 0 | 0 | 3.4 | 3.4 | 18 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| L5 | Careful player | 200/200 | 0 | 0 | 3.4 | 3.4 | 18 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 75%, Crescent Blades 25% |
| L5 | Random tapper | 118/200 | 0 | 82 | 4.6 | 4.6 | 22 | 13% | 11% | 0% | 0.3 | 0.9 | 0 | 8 | Blade 36%, Jest Sparks 27%, Gale Knot 22% |
| L5 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L5best | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| L5best | Blade masher | 200/200 | 0 | 0 | 2.7 | 2.7 | 10 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L5best | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 29% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 18 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| L5best | Careful player | 200/200 | 0 | 0 | 3.2 | 3.2 | 18 | 8% | 8% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| L5best | Random tapper | 118/200 | 0 | 82 | 4.2 | 4.2 | 20 | 11% | 9% | 0% | 0.4 | 0.9 | 0 | 8 | Blade 38%, Jest Sparks 29%, Gale Knot 21% |
| L5best | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## Two otters' mirrorlings

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A4 | Card-follower | 200/200 | 0 | 0 | 9.7 | 14.5 | 52 | 53% | 53% | 8% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| A4 | Blade masher | 200/200 | 0 | 0 | 7.1 | 10.4 | 30 | 34% | 34% | 1% | 0 | 0 | 0 | 16 | Blade 100% |
| A4 | One-spell player | 200/200 | 0 | 0 | 9.6 | 14.5 | 52 | 53% | 53% | 10% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| A4 | Never heals, never guards | 200/200 | 0 | 0 | 9.7 | 14.6 | 52 | 53% | 53% | 7% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| A4 | Careful player | 200/200 | 0 | 0 | 10.6 | 15.4 | 57 | 39% | 57% | 1% | 1 | 0 | 0 | 16 | Jest Sparks 77%, Crescent Blades 23% |
| A4 | Random tapper | 43/200 | 7 | 150 | 7.4 | 10.6 | 40 | 54% | 44% | 9% | 0.6 | 1.3 | 0 | 16 | Blade 40%, Jest Sparks 26%, Gale Knot 21% |
| A4 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 6% | 0% | 0 | 0 | 0 | - |  |
| L5 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.4 | 39 | 34% | 34% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Crescent Blades 29% |
| L5 | Blade masher | 200/200 | 0 | 0 | 7.1 | 10.4 | 30 | 34% | 35% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L5 | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 38 | 33% | 33% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Crescent Blades 28% |
| L5 | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.4 | 39 | 35% | 35% | 1% | 0 | 0 | 0 | 16 | Jest Sparks 71%, Crescent Blades 29% |
| L5 | Careful player | 200/200 | 0 | 0 | 7.1 | 10.4 | 39 | 32% | 34% | 0% | 0.3 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L5 | Random tapper | 69/200 | 2 | 129 | 7.8 | 11.2 | 42 | 51% | 43% | 5% | 0.6 | 1.4 | 0 | 16 | Blade 35%, Gale Knot 26%, Jest Sparks 24% |
| L5 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |
| L5best | Card-follower | 200/200 | 0 | 0 | 7 | 10.2 | 38 | 32% | 32% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 67%, Crescent Blades 33% |
| L5best | Blade masher | 200/200 | 0 | 0 | 5.6 | 8.5 | 23 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L5best | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 38 | 32% | 32% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 67%, Crescent Blades 33% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.2 | 38 | 32% | 32% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 67%, Crescent Blades 33% |
| L5best | Careful player | 200/200 | 0 | 0 | 7 | 10.3 | 39 | 30% | 32% | 0% | 0.3 | 0 | 0 | 16 | Jest Sparks 70%, Crescent Blades 30% |
| L5best | Random tapper | 71/200 | 0 | 129 | 6.4 | 8.9 | 34 | 41% | 32% | 1% | 0.6 | 1.1 | 0 | 16 | Blade 38%, Jest Sparks 25%, Gale Knot 23% |
| L5best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## Gate 1, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L5 | Card-follower | 200/200 | 0 | 0 | 37.3 | 37.3 | 183 | 39% | 105% | 0% | 1.8 | 2.2 | 1.6 | 136 | Jest Sparks 39%, Blade 26%, Crescent Blades 13% |
| L5 | Blade masher | 0/200 | 200 | 0 | 42.4 | 42.4 | 175 | - | 124% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5 | One-spell player | 0/200 | 200 | 0 | 42.3 | 42.3 | 220 | - | 123% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 28% |
| L5 | Never heals, never guards | 198/200 | 2 | 0 | 34.9 | 34.9 | 170 | 76% | 99% | 41% | 0 | 0 | 1.2 | 136 | Jest Sparks 38%, Blade 26%, Sealed Fate 17% |
| L5 | Careful player | 200/200 | 0 | 0 | 40.9 | 40.9 | 198 | 42% | 108% | 0% | 1.9 | 5.1 | 1.5 | 136 | Jest Sparks 38%, Blade 26%, Crescent Blades 14% |
| L5 | Random tapper | 198/200 | 2 | 0 | 50.9 | 50.9 | 257 | 42% | 112% | 7% | 4.4 | 10.9 | 4.8 | 136 | Sealed Fate 34%, Blade 19%, Lunara's Answer 19% |
| L5 | Runner | 0/200 | 200 | 0 | 42.5 | 42.5 | 221 | - | 123% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |
| L5best | Card-follower | 200/200 | 0 | 0 | 30.4 | 30.4 | 148 | 38% | 78% | 0% | 1.2 | 1.5 | 1.4 | 136 | Jest Sparks 39%, Blade 26%, Crescent Blades 14% |
| L5best | Blade masher | 0/200 | 200 | 0 | 45.2 | 45.2 | 184 | - | 118% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5best | One-spell player | 0/200 | 200 | 0 | 45.6 | 45.6 | 233 | - | 120% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |
| L5best | Never heals, never guards | 200/200 | 0 | 0 | 28.3 | 28.3 | 137 | 55% | 75% | 5% | 0 | 0 | 1.1 | 136 | Jest Sparks 37%, Blade 26%, Sealed Fate 17% |
| L5best | Careful player | 200/200 | 0 | 0 | 32.8 | 32.8 | 160 | 40% | 77% | 0% | 1.2 | 4.1 | 1.1 | 136 | Jest Sparks 39%, Blade 26%, Sealed Fate 17% |
| L5best | Random tapper | 199/200 | 1 | 0 | 43.1 | 43.1 | 219 | 35% | 87% | 3% | 3.7 | 9.1 | 4.1 | 136 | Sealed Fate 30%, Blade 22%, Lunara's Answer 20% |
| L5best | Runner | 0/200 | 200 | 0 | 45.5 | 45.5 | 234 | - | 119% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |

## Gate 1, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L5 | Card-follower | 200/200 | 0 | 0 | 41.3 | 41.3 | 202 | 47% | 296% | 0% | 6.8 | 2.7 | 1.4 | 136 | Jest Sparks 43%, Blade 25%, Sealed Fate 14% |
| L5 | Blade masher | 0/200 | 200 | 0 | 20.7 | 20.7 | 88 | - | 126% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5 | One-spell player | 0/200 | 200 | 0 | 20.9 | 20.9 | 113 | - | 126% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |
| L5 | Never heals, never guards | 0/200 | 200 | 0 | 20.7 | 20.7 | 103 | - | 126% | 100% | 0 | 0 | 0 | - | Jest Sparks 43%, Blade 41%, Crescent Blades 16% |
| L5 | Careful player | 200/200 | 0 | 0 | 48.2 | 48.2 | 239 | 49% | 271% | 1% | 6.1 | 7.9 | 1.5 | 136 | Jest Sparks 39%, Blade 25%, Crescent Blades 15% |
| L5 | Random tapper | 33/200 | 167 | 0 | 36.5 | 36.5 | 197 | 73% | 190% | 90% | 3.1 | 7.5 | 2.7 | 136 | Sealed Fate 26%, Blade 25%, Jest Sparks 16% |
| L5 | Runner | 0/200 | 200 | 0 | 20.8 | 20.8 | 114 | - | 127% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 27% |
| L5best | Card-follower | 200/200 | 0 | 0 | 34.9 | 34.9 | 173 | 43% | 224% | 0% | 5.6 | 1.1 | 1.3 | 136 | Jest Sparks 43%, Blade 25%, Crescent Blades 12% |
| L5best | Blade masher | 0/200 | 200 | 0 | 20.5 | 20.5 | 86 | - | 123% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5best | One-spell player | 0/200 | 200 | 0 | 21 | 21 | 114 | - | 123% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |
| L5best | Never heals, never guards | 0/200 | 200 | 0 | 21 | 21 | 107 | - | 124% | 100% | 0 | 0 | 0 | - | Jest Sparks 45%, Blade 39%, Crescent Blades 16% |
| L5best | Careful player | 200/200 | 0 | 0 | 38.2 | 38.2 | 190 | 48% | 205% | 0% | 4.3 | 5.3 | 1.2 | 136 | Jest Sparks 40%, Blade 25%, Crescent Blades 14% |
| L5best | Random tapper | 74/200 | 126 | 0 | 35.5 | 35.5 | 192 | 74% | 170% | 74% | 2.8 | 7.6 | 2.8 | 136 | Sealed Fate 29%, Blade 25%, Jest Sparks 14% |
| L5best | Runner | 0/200 | 200 | 0 | 21.2 | 21.2 | 115 | - | 124% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 27% |

## Gate 1, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L5 | Card-follower | 52/200 | 148 | 0 | 34.2 | 34.2 | 172 | 81% | 356% | 88% | 6.5 | 3.1 | 0.3 | 136 | Jest Sparks 51%, Blade 32%, Crescent Blades 7% |
| L5 | Blade masher | 0/200 | 200 | 0 | 15.6 | 15.6 | 66 | - | 125% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5 | One-spell player | 0/200 | 200 | 0 | 15.6 | 15.6 | 87 | - | 125% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Crescent Blades 23% |
| L5 | Never heals, never guards | 0/200 | 200 | 0 | 15.7 | 15.7 | 83 | - | 125% | 100% | 0 | 0 | 0 | - | Jest Sparks 65%, Crescent Blades 19%, Blade 16% |
| L5 | Careful player | 200/200 | 0 | 0 | 68.9 | 68.9 | 390 | 67% | 379% | 52% | 8.8 | 27.6 | 1.1 | 136 | Jest Sparks 45%, Blade 24%, Sealed Fate 18% |
| L5 | Random tapper | 1/200 | 199 | 0 | 25.5 | 25.5 | 140 | 90% | 190% | 100% | 2.1 | 5.6 | 1 | 136 | Blade 31%, Jest Sparks 20%, Gale Knot 19% |
| L5 | Runner | 0/200 | 200 | 0 | 15.6 | 15.6 | 87 | - | 125% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Crescent Blades 23% |
| L5best | Card-follower | 199/200 | 1 | 0 | 38.9 | 38.9 | 191 | 65% | 396% | 3% | 8.4 | 4.5 | 1 | 136 | Jest Sparks 47%, Blade 24%, Sealed Fate 19% |
| L5best | Blade masher | 0/200 | 200 | 0 | 15.7 | 15.7 | 65 | - | 125% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5best | One-spell player | 0/200 | 200 | 0 | 15.5 | 15.5 | 87 | - | 126% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 27% |
| L5best | Never heals, never guards | 0/200 | 200 | 0 | 15.7 | 15.7 | 82 | - | 127% | 100% | 0 | 0 | 0 | - | Jest Sparks 55%, Blade 25%, Crescent Blades 20% |
| L5best | Careful player | 200/200 | 0 | 0 | 50.1 | 50.1 | 248 | 54% | 376% | 2% | 10.3 | 11.3 | 1 | 136 | Jest Sparks 42%, Blade 24%, Sealed Fate 19% |
| L5best | Random tapper | 8/200 | 192 | 0 | 26.8 | 26.8 | 148 | 92% | 187% | 99% | 2.1 | 5.9 | 1.5 | 136 | Blade 31%, Sealed Fate 18%, Jest Sparks 17% |
| L5best | Runner | 0/200 | 200 | 0 | 15.4 | 15.4 | 86 | - | 126% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |

## Gate 1, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L5 | Card-follower | 0/200 | 139 | 0 | 58.3 | 58.3 | 386 | - | 1725% | 100% | 42 | 0.5 | 0 | - | Jest Sparks 65%, Blade 28%, Crescent Blades 7% |
| L5 | Blade masher | 0/200 | 200 | 0 | 10 | 10 | 42 | - | 106% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5 | One-spell player | 0/200 | 200 | 0 | 10.4 | 10.4 | 57 | - | 109% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 24% |
| L5 | Never heals, never guards | 0/200 | 200 | 0 | 10.8 | 10.8 | 59 | - | 110% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 24%, Blade 0% |
| L5 | Careful player | 43/200 | 84 | 0 | 87.9 | 87.9 | 549 | 71% | 991% | 86% | 20.9 | 45.5 | 0.2 | 136 | Jest Sparks 52%, Blade 25%, Crescent Blades 11% |
| L5 | Random tapper | 0/200 | 200 | 0 | 15.9 | 15.9 | 86 | - | 159% | 100% | 1.3 | 3.6 | 0.1 | - | Blade 32%, Jest Sparks 26%, Gale Knot 23% |
| L5 | Runner | 0/200 | 200 | 0 | 10.5 | 10.5 | 58 | - | 109% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Crescent Blades 24% |
| L5best | Card-follower | 0/200 | 136 | 0 | 58.1 | 58.1 | 392 | - | 1663% | 100% | 41.6 | 1.6 | 0 | - | Jest Sparks 61%, Blade 31%, Crescent Blades 6% |
| L5best | Blade masher | 0/200 | 200 | 0 | 11.2 | 11.2 | 48 | - | 118% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L5best | One-spell player | 0/200 | 200 | 0 | 10 | 10 | 57 | - | 113% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Crescent Blades 23% |
| L5best | Never heals, never guards | 0/200 | 200 | 0 | 9.7 | 9.7 | 55 | - | 112% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 22%, Blade 2% |
| L5best | Careful player | 72/200 | 48 | 0 | 88.9 | 88.9 | 563 | 68% | 728% | 79% | 15.2 | 53.7 | 0.4 | 136 | Jest Sparks 51%, Blade 24%, Crescent Blades 10% |
| L5best | Random tapper | 0/200 | 200 | 0 | 14.6 | 14.6 | 81 | - | 151% | 100% | 1.2 | 3.3 | 0.2 | - | Blade 35%, Jest Sparks 25%, Gale Knot 20% |
| L5best | Runner | 0/200 | 200 | 0 | 9.8 | 9.8 | 56 | - | 112% | 100% | 0 | 0 | 0 | - | Jest Sparks 78%, Crescent Blades 22% |

