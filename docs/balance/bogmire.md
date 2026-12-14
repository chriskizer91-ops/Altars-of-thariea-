# Bogmire Fen: the fights, as the virtual play testers found them

To make this report again (about 50 seconds): `node tests/bogmire/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/bogmire/playtest.mjs --check`.

Made 2026-12-14 20:21 UTC. 161 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 49 s through the same rules file the page uses (`game/bogmire/fight_core.js` (Mirrormere's, copied unchanged) with the land's table `game/bogmire/bog_fights.json`). **Targets: 142 of 142 met.**

## In plain words

- **Too easy:** 1 snarl at A6: even the Blade masher always wins and is at worst 6% down; 1 snarl at L7: even the Blade masher always wins and is at worst 6% down; 1 snarl at L7best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L7best: even the Blade masher always wins and is at worst 7% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** The Lantern Choir, Hard at L7: the card-follower, playing the same way every time, wins 66%: luck decides; The Lantern Choir, Hard at L7best: the card-follower, playing the same way every time, wins 75%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Choir hums.)
- **Spells:** never cast by the card-follower or the careful player: Undertow, Gale Knot. Better than her own bolt: Io's Crescent Blades at A6 (87 to a snarl against Starbolt's 58); Io's Undertow at A6 (78 to a snarl against Starbolt's 58); Io's Crescent Blades at L7 (87 to a snarl against Starbolt's 59); Io's Undertow at L7 (79 to a snarl against Starbolt's 59); Io's Crescent Blades at L7best (102 to a snarl against Starbolt's 67); Io's Thornwake at L7best (125 to a snarl against Starbolt's 67); Io's Undertow at L7best (90 to a snarl against Starbolt's 67). (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Lantern Choir. No foe in the fen is weak or strong to an element.)
- **The gate (one fight, the Choir alone):** The Lantern Choir, Easy at L7: the careful player cuts it loose 200 times of 200; the card-follower 200; The Lantern Choir, Easy at L7best: the careful player cuts it loose 200 times of 200; the card-follower 200; The Lantern Choir, Medium at L7: the careful player cuts it loose 200 times of 200; the card-follower 200; The Lantern Choir, Medium at L7best: the careful player cuts it loose 200 times of 200; the card-follower 200; The Lantern Choir, Hard at L7: the careful player cuts it loose 183 times of 200; the card-follower 131; The Lantern Choir, Hard at L7best: the careful player cuts it loose 173 times of 200; the card-follower 150; The Lantern Choir, Crazy at L7: the careful player cuts it loose 31 times of 200; the card-follower 0; The Lantern Choir, Crazy at L7best: the careful player cuts it loose 105 times of 200; the card-follower 2.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The gate is the Lantern Choir alone, one fight in three parts (the level plan names no sub-bosses for the fen).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A6**: arriving from Mirrormere: level 6, the altar Mirrormere's great altar left. Level 6, 620 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Pearls, 6 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Lantern Choir only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L7**: the fen's quick way, the moment level 7 comes (camp 1 (Bog myrtle), findPlace, calmBeast, lightAltar, calmBeast, findPlace, the eel weirs: Eel-Skin Cord, cutSnarl, lightAltar, calmBeast, findPlace, cutSnarl, lightAltar, findPlace, lightAltar): the Eel-Skin Cord worn; the altar set with the land's level-7 plan. Level 7, 820 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Pearls, Heron skull, Bog myrtle, 7 candles. Worn: Io Crescent Herb Knife, Eel-Skin Cord, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Lantern Choir only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L7best**: every place, camp altar and find of the fen, the Rite of the Rush-Lights done, at level 7 just before the great altar, the gear worn where it serves best and the altar set for strength in a fight. Level 7, 820 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Galaxy pot, Splintered shards, Pearls, Lily-pad jar, 7 candles. Worn: Io Thornwood Staff, Eel-Skin Cord, Silver Thimble; Kore Bellmaker's Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Crescent Blades, Lunar Mend, Silverleaf Salve, Thornwake, Undertow; Kore Jest Sparks, Mirage, Gale Knot, Undertow; great rituals (the Lantern Choir only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights are played with all three kits; the gate with L7 and L7best (the Choir is met at level 7).

## The testers (tests/bogmire/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against the Lantern Choir what the bar says its part takes (Blade for the lamp-strings, her first spell for the spokes, her great ritual for the heart, and her first spell while it gathers); Lunar Mend or Silverleaf Salve when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up (gate fights only).
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm (its sweeps, the Choir's hum) and the size of its blows (the numbers she has seen): heals when a witch is under 55, or when the next blow could take one to the ground (Silverleaf Salve for one low witch, Lunar Mend when both are down a lot); before a sweep Io raises Bramble Cradle if its thorns are not up, Kore Mirage if she is under 70; against the Lantern Choir what its part takes, her strongest spell for the spokes, and while her great ritual gathers at the heart she heals, guards or waits with Blade; otherwise her strongest spell at the weakest foe.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

## The foes (game/bogmire/bog_fights.json)

- **Snarl** (`snarlFen`): curse 360, blow 17, bar 3.6 s; Ward 2, Guard 1.
- **Pole-walker** (`poleWalker`): curse 660, blow 19, bar 4.2 s; Ward 2, Guard 2.
- **The Lantern Choir** (`choir`): lamp-strings 1380 (takes blade), spokes 1260 (takes spell), heart 1080 (takes great), blow 36 in 3 bites, sweep 26 on both every 3 turns, bar 3.6 s; Ward 3, Guard 2.

| Setting | The Lantern Choir |
|---|---|
| easy | hit 17, sweep 10, sweepEvery 3, gauge 3.8, retort false, mend 0 |
| medium | hit 49, sweep 32, sweepEvery 3, gauge 3.6, retort false, mend 0 |
| hard | hit 70, sweep 42, sweepEvery 2, gauge 3.4, retort true, mend 0 |
| crazy | hit 70, sweep 60, sweepEvery 2, gauge 2.9, retort true, mend 0 |

## The targets (proposals: docs/balance/bogmire-targets.json)

- MET (4 of 4): Snarls (levels 6 and 7): the card-follower and the careful player always win; against one snarl they are at worst 2 to 20% down (Home Isle's band).
- MET (4 of 4): The same against two snarls: 10 to 35% down.
- MET (4 of 4): The same against three snarls: 20 to 50% down.
- MET (4 of 4): A pole-walker by the black water: the card-follower and the careful player always win, at worst 5 to 35% down.
- MET (4 of 4): A pole-walker with a snarl (the hardest random fight): always won, at worst 15 to 55% down.
- MET (10 of 10): Every random fight with the best kit the fen gives: the card-follower and the careful player always win (no band: by then they are meant to be easy, the reward for exploring).
- MET (2 of 2): Snarls: the Blade masher wins too (as on Mirrormere).
- MET (1 of 1): A pole-walker: the Blade masher pays for it (a Blade only scratches a whole stilt): it wins less than the card-follower, or is further down when it wins.
- MET (1 of 1): The random tapper sometimes loses to three snarls on arrival (it runs from most fights, so it loses few).
- MET (5 of 5): No random fight is unwinnable on arrival: the careful player wins each at least half the time.
- MET (2 of 2): The Lantern Choir on Easy: the careful player always wins, at worst about 25 to 55% down.
- MET (2 of 2): On Easy: the card-follower always wins, at worst about 25 to 65% down.
- MET (2 of 2): On Easy: the player who never heals wins most of the time.
- MET (4 of 4): On Medium: the card-follower and the careful player win at least 19 in 20, at worst about 45 to 72% down (Mirrormere's band is 45 to 70 for three fights with a breath between; the Choir is one long fight with none).
- MET (1 of 1): On Medium: the player who never heals mostly loses.
- MET (1 of 1): On Medium: the random tapper wins less than about 1 in 4 with the typical kit.
- MET (1 of 1): On Hard: the careful player wins at least about 2 in 3 with the typical kit.
- MET (1 of 1): (the same with the best kit: at least 4 in 5)
- MET (1 of 1): On Hard: the card-follower wins only about a third to three quarters of the time.
- MET (4 of 4): On Hard: the player who never heals and the random tapper essentially never win.
- MET (1 of 1): On Crazy, typical kit: the careful player wins only about 1 in 5 (10 to 30 in 100).
- MET (1 of 1): On Crazy, best kit: noticeably more wins than with the typical kit, at least 10 in 100 more (exploring matters).
- MET (2 of 2): On Crazy: the card-follower wins rarely (under about 1 in 3).
- MET (8 of 8): Every setting: the Blade masher never wins (the Choir's spokes and heart barely feel a blade).
- MET (16 of 16): Every setting: the one-spell player never wins (the lamp-strings and the heart barely feel her bolt).
- MET (56 of 56): Every setting: nobody cuts the Choir loose in fewer than about 16 turns.

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a pole-walker | To the Lantern Choir (before its part's share) |
|---|---|---|---|---|---|---|
| A6 | Io | Starbolt | Moon | 58 | 59 | 48 |
| A6 | Io | Crescent Blades | Moon | 87 | 88 | 78 |
| A6 | Io | Undertow | Tide | 78 | 77 | 67 |
| A6 | Io | Lunara's Answer | Moon | 755 | 759 | 761 |
| A6 | Kore | Jest Sparks | Hollow | 172 | 171 | 116 |
| A6 | Kore | Gale Knot | Gale | 116 | 118 | 95 |
| A6 | Kore | Undertow | Tide | 154 | 155 | 134 |
| A6 | Kore | Sealed Fate | Hollow | 1210 | 1206 | 1198 |
| L7 | Io | Starbolt | Moon | 59 | 59 | 48 |
| L7 | Io | Crescent Blades | Moon | 87 | 87 | 78 |
| L7 | Io | Undertow | Tide | 79 | 78 | 68 |
| L7 | Io | Lunara's Answer | Moon | 752 | 763 | 756 |
| L7 | Kore | Jest Sparks | Hollow | 173 | 171 | 116 |
| L7 | Kore | Gale Knot | Gale | 116 | 115 | 95 |
| L7 | Kore | Undertow | Tide | 154 | 153 | 136 |
| L7 | Kore | Sealed Fate | Hollow | 1206 | 1208 | 1198 |
| L7best | Io | Starbolt | Moon | 67 | 67 | 56 |
| L7best | Io | Crescent Blades | Moon | 102 | 102 | 90 |
| L7best | Io | Thornwake | Root | 125 | 122 | 111 |
| L7best | Io | Undertow | Tide | 90 | 90 | 79 |
| L7best | Io | Lunara's Answer | Moon | 876 | 878 | 868 |
| L7best | Kore | Jest Sparks | Hollow | 203 | 203 | 136 |
| L7best | Kore | Gale Knot | Gale | 137 | 137 | 114 |
| L7best | Kore | Undertow | Tide | 182 | 182 | 160 |
| L7best | Kore | Sealed Fate | Hollow | 1442 | 1424 | 1387 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A6 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 21% |
| A6 | Blade masher | 200/200 | 0 | 0 | 3.3 | 3.3 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A6 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 22% |
| A6 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| A6 | Careful player | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 29% |
| A6 | Random tapper | 129/200 | 0 | 71 | 4.6 | 4.6 | 18 | 9% | 9% | 0% | 0.7 | 0.6 | 0 | 8 | Undertow 28%, Blade 23%, Jest Sparks 19% |
| A6 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L7 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 79%, Starbolt 21% |
| L7 | Blade masher | 200/200 | 0 | 0 | 3.3 | 3.3 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L7 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 21% |
| L7 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 80%, Starbolt 20% |
| L7 | Careful player | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 69%, Crescent Blades 31% |
| L7 | Random tapper | 127/200 | 0 | 73 | 4.3 | 4.3 | 17 | 8% | 8% | 0% | 0.6 | 0.6 | 0 | 8 | Undertow 29%, Jest Sparks 23%, Blade 19% |
| L7 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L7best | Card-follower | 200/200 | 0 | 0 | 3.2 | 3.2 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Starbolt 23% |
| L7best | Blade masher | 200/200 | 0 | 0 | 2 | 2 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L7best | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L7best | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 76%, Starbolt 24% |
| L7best | Careful player | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 63%, Thornwake 37% |
| L7best | Random tapper | 155/200 | 0 | 45 | 3.6 | 3.6 | 14 | 6% | 6% | 0% | 0.5 | 0.4 | 0 | 8 | Blade 30%, Undertow 21%, Jest Sparks 19% |
| L7best | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A6 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| A6 | Blade masher | 200/200 | 0 | 0 | 7.1 | 10.3 | 27 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A6 | One-spell player | 200/200 | 0 | 0 | 7 | 10.2 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| A6 | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.4 | 33 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| A6 | Careful player | 200/200 | 0 | 0 | 6.8 | 10 | 32 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 64%, Crescent Blades 37% |
| A6 | Random tapper | 93/200 | 0 | 107 | 8.1 | 11.5 | 34 | 27% | 28% | 1% | 1.3 | 1.2 | 0 | 16 | Undertow 27%, Blade 26%, Jest Sparks 20% |
| A6 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L7 | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 22% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| L7 | Blade masher | 200/200 | 0 | 0 | 7.1 | 10.4 | 27 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L7 | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| L7 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| L7 | Careful player | 200/200 | 0 | 0 | 6.8 | 10.1 | 32 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 64%, Crescent Blades 37% |
| L7 | Random tapper | 92/200 | 0 | 108 | 8.1 | 11.5 | 35 | 27% | 29% | 0% | 1.3 | 1.2 | 0 | 16 | Blade 25%, Undertow 23%, Jest Sparks 21% |
| L7 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L7best | Card-follower | 200/200 | 0 | 0 | 7 | 10.2 | 32 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Starbolt 28% |
| L7best | Blade masher | 200/200 | 0 | 0 | 4.1 | 6.2 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L7best | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Starbolt 28% |
| L7best | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 32 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Starbolt 28% |
| L7best | Careful player | 200/200 | 0 | 0 | 5.9 | 8.9 | 27 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 63%, Thornwake 37% |
| L7best | Random tapper | 122/200 | 0 | 78 | 6.4 | 9.1 | 27 | 21% | 21% | 0% | 0.9 | 0.7 | 0 | 16 | Blade 33%, Jest Sparks 21%, Undertow 19% |
| L7best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A6 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| A6 | Blade masher | 200/200 | 0 | 0 | 11 | 18.1 | 44 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Blade 100% |
| A6 | One-spell player | 200/200 | 0 | 0 | 11 | 18 | 53 | 47% | 47% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| A6 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| A6 | Careful player | 200/200 | 0 | 0 | 10.6 | 17.3 | 52 | 40% | 46% | 0% | 0.7 | 0 | 0 | 24 | Jest Sparks 67%, Crescent Blades 33% |
| A6 | Random tapper | 58/200 | 2 | 140 | 9.9 | 15 | 47 | 51% | 55% | 5% | 1.5 | 1.4 | 0 | 24 | Undertow 28%, Blade 23%, Jest Sparks 22% |
| A6 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 6% | 0% | 0 | 0 | 0 | - |  |
| L7 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 53 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| L7 | Blade masher | 200/200 | 0 | 0 | 11 | 18.1 | 44 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L7 | One-spell player | 200/200 | 0 | 0 | 11 | 18.1 | 53 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| L7 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18.1 | 53 | 47% | 47% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| L7 | Careful player | 200/200 | 0 | 0 | 10.7 | 17.4 | 52 | 42% | 47% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 67%, Crescent Blades 33% |
| L7 | Random tapper | 51/200 | 2 | 147 | 9.6 | 14.5 | 45 | 52% | 54% | 3% | 1.4 | 1.4 | 0 | 24 | Blade 27%, Undertow 23%, Jest Sparks 22% |
| L7 | Runner | 0/200 | 0 | 200 | 2.3 | 2.3 | 7 | - | 8% | 0% | 0 | 0 | 0 | - |  |
| L7best | Card-follower | 200/200 | 0 | 0 | 10.9 | 17.8 | 52 | 45% | 45% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Starbolt 31% |
| L7best | Blade masher | 200/200 | 0 | 0 | 6.1 | 10.2 | 23 | 19% | 19% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L7best | One-spell player | 200/200 | 0 | 0 | 10.9 | 17.9 | 53 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Starbolt 31% |
| L7best | Never heals, never guards | 200/200 | 0 | 0 | 10.9 | 17.9 | 53 | 45% | 45% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Starbolt 31% |
| L7best | Careful player | 200/200 | 0 | 0 | 9.1 | 15 | 44 | 35% | 38% | 0% | 0.4 | 0 | 0 | 24 | Jest Sparks 67%, Thornwake 33% |
| L7best | Random tapper | 83/200 | 0 | 117 | 7.9 | 11.8 | 36 | 40% | 38% | 1% | 0.9 | 1 | 0 | 24 | Blade 35%, Jest Sparks 19%, Undertow 19% |
| L7best | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## A pole-walker

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A6 | Card-follower | 200/200 | 0 | 0 | 9.4 | 9.4 | 38 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| A6 | Blade masher | 126/200 | 74 | 0 | 34.6 | 34.6 | 130 | 92% | 95% | 84% | 0 | 0 | 0 | 16 | Blade 100% |
| A6 | One-spell player | 0/200 | 200 | 0 | 35.2 | 35.2 | 163 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| A6 | Never heals, never guards | 200/200 | 0 | 0 | 9.4 | 9.4 | 38 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| A6 | Careful player | 200/200 | 0 | 0 | 9.1 | 9.1 | 37 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Crescent Blades 28% |
| A6 | Random tapper | 20/200 | 0 | 180 | 12.6 | 12.6 | 48 | 30% | 25% | 1% | 2 | 1.8 | 0 | 16 | Undertow 34%, Jest Sparks 25%, Gale Knot 18% |
| A6 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L7 | Card-follower | 200/200 | 0 | 0 | 9.4 | 9.4 | 38 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| L7 | Blade masher | 110/200 | 90 | 0 | 34.3 | 34.3 | 130 | 93% | 96% | 86% | 0 | 0 | 0 | 16 | Blade 100% |
| L7 | One-spell player | 0/200 | 200 | 0 | 35 | 35 | 162 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L7 | Never heals, never guards | 200/200 | 0 | 0 | 9.3 | 9.3 | 38 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| L7 | Careful player | 200/200 | 0 | 0 | 9 | 9 | 37 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Crescent Blades 28% |
| L7 | Random tapper | 22/200 | 0 | 178 | 13 | 13 | 49 | 27% | 26% | 0% | 2.1 | 1.8 | 0 | 16 | Undertow 33%, Jest Sparks 26%, Gale Knot 18% |
| L7 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L7best | Card-follower | 200/200 | 0 | 0 | 8.9 | 8.9 | 36 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 83%, Starbolt 17% |
| L7best | Blade masher | 200/200 | 0 | 0 | 18.5 | 18.5 | 64 | 41% | 41% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L7best | One-spell player | 0/200 | 200 | 0 | 38.7 | 38.7 | 176 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 81%, Starbolt 20% |
| L7best | Never heals, never guards | 200/200 | 0 | 0 | 8.9 | 8.9 | 36 | 19% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 84%, Starbolt 16% |
| L7best | Careful player | 200/200 | 0 | 0 | 9 | 9 | 36 | 20% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 72%, Thornwake 28% |
| L7best | Random tapper | 20/200 | 0 | 180 | 12.9 | 12.9 | 49 | 26% | 25% | 0% | 1.8 | 1.8 | 0 | 16 | Undertow 31%, Jest Sparks 24%, Gale Knot 16% |
| L7best | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## A pole-walker and a snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A6 | Card-follower | 200/200 | 0 | 0 | 13.1 | 22.5 | 59 | 54% | 54% | 3% | 0 | 0 | 0 | 24 | Jest Sparks 76%, Starbolt 24% |
| A6 | Blade masher | 0/200 | 200 | 0 | 19.6 | 39.2 | 87 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| A6 | One-spell player | 0/200 | 200 | 0 | 19.2 | 38.5 | 102 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| A6 | Never heals, never guards | 200/200 | 0 | 0 | 13.1 | 22.5 | 59 | 54% | 54% | 3% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| A6 | Careful player | 200/200 | 0 | 0 | 13.2 | 22.3 | 60 | 39% | 55% | 0% | 1.1 | 0 | 0 | 24 | Jest Sparks 74%, Crescent Blades 26% |
| A6 | Random tapper | 19/200 | 0 | 181 | 13.6 | 17.8 | 56 | 37% | 44% | 1% | 2.2 | 2 | 0 | 24 | Undertow 28%, Jest Sparks 22%, Gale Knot 18% |
| A6 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L7 | Card-follower | 200/200 | 0 | 0 | 13.1 | 22.4 | 59 | 54% | 54% | 4% | 0 | 0 | 0 | 24 | Jest Sparks 76%, Starbolt 25% |
| L7 | Blade masher | 0/200 | 200 | 0 | 19.4 | 38.7 | 86 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | One-spell player | 0/200 | 200 | 0 | 19.5 | 38.9 | 102 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L7 | Never heals, never guards | 200/200 | 0 | 0 | 13.1 | 22.5 | 59 | 53% | 53% | 2% | 0 | 0 | 0 | 24 | Jest Sparks 75%, Starbolt 25% |
| L7 | Careful player | 200/200 | 0 | 0 | 13.2 | 22.2 | 60 | 40% | 54% | 0% | 1.1 | 0 | 0 | 24 | Jest Sparks 74%, Crescent Blades 26% |
| L7 | Random tapper | 12/200 | 1 | 187 | 12.9 | 17.2 | 53 | 39% | 44% | 2% | 2.2 | 1.8 | 0 | 24 | Undertow 31%, Jest Sparks 21%, Gale Knot 20% |
| L7 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L7best | Card-follower | 200/200 | 0 | 0 | 12.7 | 21.7 | 57 | 49% | 49% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 77%, Starbolt 23% |
| L7best | Blade masher | 111/200 | 89 | 0 | 19.5 | 37.6 | 84 | 89% | 94% | 74% | 0 | 0 | 0 | 24 | Blade 100% |
| L7best | One-spell player | 0/200 | 200 | 0 | 19.3 | 38.6 | 101 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 84%, Starbolt 16% |
| L7best | Never heals, never guards | 200/200 | 0 | 0 | 12.8 | 21.7 | 58 | 49% | 49% | 6% | 0 | 0 | 0 | 24 | Jest Sparks 77%, Starbolt 23% |
| L7best | Careful player | 200/200 | 0 | 0 | 12.8 | 21.8 | 57 | 40% | 49% | 0% | 0.9 | 0 | 0 | 24 | Jest Sparks 70%, Thornwake 30% |
| L7best | Random tapper | 19/200 | 0 | 181 | 13.3 | 17 | 54 | 33% | 38% | 1% | 1.7 | 2 | 0 | 24 | Undertow 26%, Blade 21%, Jest Sparks 19% |
| L7best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## The Lantern Choir, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L7 | Card-follower | 200/200 | 0 | 0 | 35.7 | 35.7 | 149 | 53% | 90% | 0% | 2.1 | 5.7 | 1.3 | 120 | Blade 37%, Jest Sparks 29%, Sealed Fate 24% |
| L7 | Blade masher | 0/200 | 200 | 0 | 37.1 | 37.1 | 149 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | One-spell player | 0/200 | 200 | 0 | 37.2 | 37.2 | 179 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 25% |
| L7 | Never heals, never guards | 200/200 | 0 | 0 | 31.2 | 31.2 | 133 | 80% | 80% | 41% | 0 | 0 | 1.4 | 120 | Blade 37%, Jest Sparks 25%, Sealed Fate 22% |
| L7 | Careful player | 200/200 | 0 | 0 | 33.4 | 33.4 | 139 | 46% | 83% | 0% | 1.5 | 4.2 | 1.5 | 120 | Blade 37%, Jest Sparks 23%, Sealed Fate 20% |
| L7 | Random tapper | 200/200 | 0 | 0 | 44.9 | 44.9 | 196 | 34% | 107% | 0% | 7.5 | 6.5 | 5 | 120 | Sealed Fate 48%, Lunara's Answer 21%, Blade 11% |
| L7 | Runner | 0/200 | 200 | 0 | 37.3 | 37.3 | 179 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 75%, Starbolt 25% |
| L7best | Card-follower | 200/200 | 0 | 0 | 23.6 | 23.6 | 101 | 45% | 57% | 0% | 0.9 | 3.4 | 1.5 | 120 | Blade 37%, Jest Sparks 28%, Sealed Fate 18% |
| L7best | Blade masher | 0/200 | 200 | 0 | 39.8 | 39.8 | 159 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7best | One-spell player | 0/200 | 200 | 0 | 40.1 | 40.1 | 191 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L7best | Never heals, never guards | 200/200 | 0 | 0 | 21.6 | 21.6 | 95 | 51% | 51% | 0% | 0 | 0 | 2 | 120 | Blade 37%, Jest Sparks 24%, Lunara's Answer 22% |
| L7best | Careful player | 200/200 | 0 | 0 | 21.6 | 21.6 | 92 | 40% | 50% | 0% | 0.9 | 3 | 1.3 | 120 | Blade 37%, Sealed Fate 21%, Jest Sparks 20% |
| L7best | Random tapper | 200/200 | 0 | 0 | 37 | 37 | 163 | 33% | 84% | 1% | 5.5 | 5.1 | 4.2 | 120 | Sealed Fate 45%, Lunara's Answer 20%, Blade 16% |
| L7best | Runner | 0/200 | 200 | 0 | 39.6 | 39.6 | 191 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

## The Lantern Choir, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L7 | Card-follower | 200/200 | 0 | 0 | 45.8 | 45.8 | 222 | 70% | 472% | 21% | 11.6 | 8.8 | 1.4 | 120 | Blade 37%, Jest Sparks 27%, Sealed Fate 20% |
| L7 | Blade masher | 0/200 | 200 | 0 | 12.6 | 12.6 | 53 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | One-spell player | 0/200 | 200 | 0 | 12.6 | 12.6 | 63 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Starbolt 26% |
| L7 | Never heals, never guards | 0/200 | 200 | 0 | 12.5 | 12.5 | 53 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100%, Jest Sparks 0% |
| L7 | Careful player | 200/200 | 0 | 0 | 39.6 | 39.6 | 167 | 52% | 309% | 0% | 6.8 | 6.4 | 1.3 | 120 | Blade 37%, Jest Sparks 26%, Sealed Fate 23% |
| L7 | Random tapper | 21/200 | 179 | 0 | 22.6 | 22.6 | 108 | 71% | 180% | 94% | 3.4 | 3.2 | 2.6 | 120 | Sealed Fate 46%, Lunara's Answer 19%, Blade 16% |
| L7 | Runner | 0/200 | 200 | 0 | 12.7 | 12.7 | 64 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Starbolt 27% |
| L7best | Card-follower | 200/200 | 0 | 0 | 26.5 | 26.5 | 116 | 61% | 205% | 9% | 5 | 3.8 | 1.1 | 120 | Blade 37%, Jest Sparks 30%, Sealed Fate 27% |
| L7best | Blade masher | 0/200 | 200 | 0 | 12.7 | 12.7 | 56 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7best | One-spell player | 0/200 | 200 | 0 | 12.4 | 12.4 | 66 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 79%, Starbolt 22% |
| L7best | Never heals, never guards | 0/200 | 200 | 0 | 12.6 | 12.6 | 61 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 67%, Jest Sparks 27%, Starbolt 6% |
| L7best | Careful player | 200/200 | 0 | 0 | 23.8 | 23.8 | 102 | 52% | 178% | 0% | 4 | 2.3 | 1.4 | 120 | Blade 37%, Jest Sparks 24%, Sealed Fate 20% |
| L7best | Random tapper | 44/200 | 156 | 0 | 22.3 | 22.3 | 107 | 72% | 167% | 85% | 3 | 3.3 | 2.5 | 120 | Sealed Fate 44%, Blade 20%, Lunara's Answer 15% |
| L7best | Runner | 0/200 | 200 | 0 | 12.7 | 12.7 | 66 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

## The Lantern Choir, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L7 | Card-follower | 131/200 | 53 | 0 | 56.4 | 56.4 | 303 | 77% | 976% | 47% | 20.5 | 15.5 | 0.7 | 120 | Blade 43%, Jest Sparks 27%, Sealed Fate 21% |
| L7 | Blade masher | 0/200 | 200 | 0 | 9.3 | 9.3 | 41 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | One-spell player | 0/200 | 200 | 0 | 9.4 | 9.4 | 49 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L7 | Never heals, never guards | 0/200 | 200 | 0 | 9.4 | 9.4 | 41 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | Careful player | 183/200 | 17 | 0 | 37.6 | 37.6 | 159 | 66% | 459% | 16% | 7.8 | 4.2 | 1.1 | 120 | Blade 39%, Jest Sparks 25%, Sealed Fate 24% |
| L7 | Random tapper | 1/200 | 199 | 0 | 14.1 | 14.1 | 70 | 85% | 156% | 100% | 2 | 2.3 | 1.8 | 120 | Sealed Fate 51%, Lunara's Answer 19%, Blade 17% |
| L7 | Runner | 0/200 | 200 | 0 | 9.4 | 9.4 | 48 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L7best | Card-follower | 150/200 | 50 | 0 | 39.4 | 39.4 | 213 | 72% | 636% | 36% | 13.9 | 10.7 | 0.9 | 120 | Blade 42%, Jest Sparks 26%, Sealed Fate 21% |
| L7best | Blade masher | 0/200 | 200 | 0 | 8.7 | 8.7 | 38 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7best | One-spell player | 0/200 | 200 | 0 | 9.4 | 9.4 | 48 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L7best | Never heals, never guards | 0/200 | 200 | 0 | 8.7 | 8.7 | 40 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 83%, Jest Sparks 14%, Starbolt 2% |
| L7best | Careful player | 173/200 | 27 | 0 | 26.4 | 26.4 | 114 | 65% | 288% | 19% | 5.3 | 5 | 1.1 | 120 | Blade 40%, Jest Sparks 24%, Sealed Fate 22% |
| L7best | Random tapper | 1/200 | 199 | 0 | 13.5 | 13.5 | 67 | 59% | 147% | 100% | 1.8 | 2.1 | 1.4 | 120 | Sealed Fate 43%, Blade 28%, Lunara's Answer 14% |
| L7best | Runner | 0/200 | 200 | 0 | 9.4 | 9.4 | 48 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |

## The Lantern Choir, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L7 | Card-follower | 0/200 | 200 | 0 | 8.7 | 8.7 | 39 | - | 142% | 100% | 1.1 | 1.2 | 0 | - | Blade 99%, Bramble Cradle thorns 1% |
| L7 | Blade masher | 0/200 | 200 | 0 | 6.3 | 6.3 | 28 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | One-spell player | 0/200 | 200 | 0 | 6.5 | 6.5 | 34 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Starbolt 24% |
| L7 | Never heals, never guards | 0/200 | 200 | 0 | 6.4 | 6.4 | 28 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | Careful player | 31/200 | 169 | 0 | 25.1 | 25.1 | 113 | 77% | 409% | 91% | 7.3 | 6.1 | 0.2 | 120 | Blade 69%, Jest Sparks 19%, Sealed Fate 10% |
| L7 | Random tapper | 0/200 | 200 | 0 | 8.4 | 8.4 | 43 | - | 129% | 100% | 1.2 | 1.1 | 1 | - | Sealed Fate 53%, Blade 19%, Lunara's Answer 19% |
| L7 | Runner | 0/200 | 200 | 0 | 6.4 | 6.4 | 33 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L7best | Card-follower | 2/200 | 198 | 0 | 11.4 | 11.4 | 55 | 78% | 215% | 100% | 2.7 | 2 | 0 | 120 | Blade 91%, Jest Sparks 7%, Bramble Cradle thorns 2% |
| L7best | Blade masher | 0/200 | 200 | 0 | 6.3 | 6.3 | 27 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7best | One-spell player | 0/200 | 200 | 0 | 6.6 | 6.6 | 34 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |
| L7best | Never heals, never guards | 0/200 | 200 | 0 | 6.3 | 6.3 | 28 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 99%, Jest Sparks 1%, Starbolt 0% |
| L7best | Careful player | 105/200 | 95 | 0 | 27.5 | 27.5 | 123 | 73% | 457% | 62% | 8.8 | 5.9 | 0.5 | 120 | Blade 49%, Jest Sparks 29%, Sealed Fate 20% |
| L7best | Random tapper | 0/200 | 200 | 0 | 8.1 | 8.1 | 41 | - | 122% | 100% | 1 | 1.1 | 1.1 | - | Sealed Fate 49%, Blade 28%, Lunara's Answer 14% |
| L7best | Runner | 0/200 | 200 | 0 | 6.6 | 6.6 | 34 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 77%, Starbolt 23% |

