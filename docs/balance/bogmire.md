# Bogmire Fen: the fights, as the virtual play testers found them

To make this report again (about 50 seconds): `node tests/bogmire/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/bogmire/playtest.mjs --check`.

Made 2026-12-22 00:33 UTC. 161 kinds of fight (each fight with the kits a player can have when she meets it, x 7 testers), 200 fights each, each with its own luck, played in 113 s through the same rules file the page uses (`game/bogmire/fight_core.js` (Mirrormere's, copied unchanged) with the land's table `game/bogmire/bog_fights.json`). **Targets: 139 of 142 met.**

## In plain words

- **Too easy:** 1 snarl at A6: even the Blade masher always wins and is at worst 6% down; 1 snarl at L7: even the Blade masher always wins and is at worst 6% down; 1 snarl at L7best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L7best: even the Blade masher always wins and is at worst 7% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)
- **Too hard:** none found.
- **Decided by luck:** The Lantern Choir, Hard at L7: the card-follower, playing the same way every time, wins 69%: luck decides; The Lantern Choir, Hard at L7best: the card-follower, playing the same way every time, wins 36%: luck decides. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Choir hums.)
- **Spells:** never cast by the card-follower or the careful player: Gale Knot. Better than her own bolt: none. (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only against the Lantern Choir. No foe in the fen is weak or strong to an element.)
- **The gate (one fight, the Choir alone):** The Lantern Choir, Easy at L7: the careful player cuts it loose 200 times of 200; the card-follower 200; The Lantern Choir, Easy at L7best: the careful player cuts it loose 200 times of 200; the card-follower 200; The Lantern Choir, Medium at L7: the careful player cuts it loose 200 times of 200; the card-follower 200; The Lantern Choir, Medium at L7best: the careful player cuts it loose 200 times of 200; the card-follower 200; The Lantern Choir, Hard at L7: the careful player cuts it loose 160 times of 200; the card-follower 137; The Lantern Choir, Hard at L7best: the careful player cuts it loose 199 times of 200; the card-follower 72; The Lantern Choir, Crazy at L7: the careful player cuts it loose 25 times of 200; the card-follower 0; The Lantern Choir, Crazy at L7best: the careful player cuts it loose 196 times of 200; the card-follower 0.
- **Targets missed (3):**
  - On Medium: the card-follower and the careful player win at least 19 in 20, at worst about 45 to 72% down (Mirrormere's band is 45 to 70 for three fights with a breath between; the Choir is one long fight with none). The Lantern Choir, Medium, L7, Card-follower: at its worst 44% down when it wins, wants 45 to 72%.
  - Every setting: nobody cuts the Choir loose in fewer than about 16 turns. The Lantern Choir, Easy, L7best, Random tapper: won once in 15 turns, wants at least 16.
  - Every setting: nobody cuts the Choir loose in fewer than about 16 turns. The Lantern Choir, Medium, L7best, Random tapper: won once in 13 turns, wants at least 16.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost. The gate is the Lantern Choir alone, one fight in three parts (the level plan names no sub-bosses for the fen).
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.

## The kits (what she has when she meets the fight)

- **A6**: arriving from Mirrormere: level 6, the altar Mirrormere's great altar left. Level 6, 620 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Pearls, 6 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Lantern Choir only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L7**: the fen's quick way, the moment level 7 comes (camp 1 (Bog myrtle), findPlace, calmBeast, lightAltar, calmBeast, findPlace, the eel weirs: Eel-Skin Cord, cutSnarl, lightAltar, calmBeast, findPlace, cutSnarl, lightAltar, findPlace, lightAltar): the Eel-Skin Cord worn; the altar set with the land's level-7 plan. Level 7, 820 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, Splintered shards, Lilac blossom, Pearls, Heron skull, Bog myrtle, 7 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Lantern Choir only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 106, Kore 146; Guard: Io 2, Kore 3; Magic: Io 6, Kore 5.
- **L7best**: every place, camp altar and find of the fen, the Rite of the Rush-Lights done, at level 7 just before the great altar, the gear worn where it serves best and the altar set for strength in a fight. Level 7, 820 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, Briar crowns, Galaxy pot, Splintered shards, Pearls, Lily-pad jar, 7 candles. Worn: Io Thornwood Staff, Leather Bracers, Silver Thimble; Kore Bellmaker's Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage; great rituals (the Lantern Choir only): Io Lunara's Answer, Kore Sealed Fate. Light: Io 112, Kore 152; Guard: Io 2, Kore 3; Magic: Io 7, Kore 6.

Random fights are played with all three kits; the gate with L7 and L7best (the Choir is met at level 7).

## The testers (tests/bogmire/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against a great beastie what the bar says its part takes (Blade, a spell or her great ritual, and her first spell while it gathers), and Blade when a thread frays; at a gate Lunar Mend when a witch is near half (under 60) or down, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Crescent Blades, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm and the size of its blows: Lunar Mend when a witch is under 55, down, or could fall to the next blow; before a sweep Bramble Cradle, and Mirage to draw the blows when a witch is low; against a great beastie what its part takes, with her strongest spell; keeps a mark, a flame and a moon going once she has them, and sends Envoi where it counts; Blade when a thread frays; in a pack the weakest foe first.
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
| hard | hit 109, sweep 65, sweepEvery 2, gauge 3.4, retort true, mend 0, parts [object Object],[object Object],[object Object] |
| crazy | hit 109, sweep 93, sweepEvery 2, gauge 2.9, retort true, mend 0, parts [object Object],[object Object],[object Object] |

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
- MISSED (3 of 4): On Medium: the card-follower and the careful player win at least 19 in 20, at worst about 45 to 72% down (Mirrormere's band is 45 to 70 for three fights with a breath between; the Choir is one long fight with none).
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
- MISSED (54 of 56): Every setting: nobody cuts the Choir loose in fewer than about 16 turns.

## What each spell does (one cast, average of 100, by kit)

| Kit | Witch | Spell | Element | To a snarl | To a pole-walker | To the Lantern Choir (before its part's share) |
|---|---|---|---|---|---|---|
| A6 | Io | Crescent Blades | Moon | 76 | 76 | 63 |
| A6 | Io | Thornwake | Root | 46 | 46 | 39 |
| A6 | Io | Lunara's Answer | Moon | 755 | 759 | 761 |
| A6 | Kore | Jest Sparks | Hollow | 172 | 171 | 116 |
| A6 | Kore | Gale Knot | Gale | 149 | 151 | 100 |
| A6 | Kore | Sealed Fate | Hollow | 1210 | 1206 | 1198 |
| L7 | Io | Crescent Blades | Moon | 76 | 76 | 64 |
| L7 | Io | Thornwake | Root | 46 | 47 | 39 |
| L7 | Io | Lunara's Answer | Moon | 752 | 763 | 756 |
| L7 | Kore | Jest Sparks | Hollow | 173 | 171 | 116 |
| L7 | Kore | Gale Knot | Gale | 151 | 150 | 100 |
| L7 | Kore | Sealed Fate | Hollow | 1206 | 1208 | 1198 |
| L7best | Io | Crescent Blades | Moon | 89 | 89 | 73 |
| L7best | Io | Thornwake | Root | 65 | 64 | 52 |
| L7best | Io | Lunara's Answer | Moon | 876 | 878 | 868 |
| L7best | Kore | Jest Sparks | Hollow | 203 | 203 | 136 |
| L7best | Kore | Gale Knot | Gale | 178 | 177 | 119 |
| L7best | Kore | Sealed Fate | Hollow | 1442 | 1424 | 1387 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A6 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| A6 | Blade masher | 200/200 | 0 | 0 | 3.2 | 3.2 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| A6 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 72%, Crescent Blades 28% |
| A6 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 28% |
| A6 | Careful player | 200/200 | 0 | 0 | 3.2 | 3.2 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 26% |
| A6 | Random tapper | 127/200 | 0 | 73 | 4.5 | 4.5 | 21 | 6% | 5% | 0% | 0.3 | 0.9 | 0 | 8 | Blade 38%, Jest Sparks 24%, Gale Knot 24% |
| A6 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L7 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| L7 | Blade masher | 200/200 | 0 | 0 | 3.2 | 3.2 | 12 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L7 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| L7 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 74%, Crescent Blades 27% |
| L7 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 73%, Crescent Blades 27% |
| L7 | Random tapper | 114/200 | 0 | 86 | 4.2 | 4.2 | 20 | 6% | 5% | 0% | 0.3 | 0.9 | 0 | 8 | Blade 34%, Jest Sparks 25%, Gale Knot 23% |
| L7 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L7best | Card-follower | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 29% |
| L7best | Blade masher | 200/200 | 0 | 0 | 2 | 2 | 6 | 0% | 0% | 0% | 0 | 0 | 0 | 8 | Blade 100% |
| L7best | One-spell player | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 70%, Crescent Blades 30% |
| L7best | Never heals, never guards | 200/200 | 0 | 0 | 3 | 3 | 17 | 6% | 6% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 71%, Crescent Blades 29% |
| L7best | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 16 | 1% | 1% | 0% | 0 | 0 | 0 | 8 | Jest Sparks 77%, Thornwake 23% |
| L7best | Random tapper | 141/200 | 0 | 59 | 3.5 | 3.5 | 16 | 3% | 3% | 0% | 0.3 | 0.7 | 0 | 8 | Blade 46%, Jest Sparks 23%, Gale Knot 18% |
| L7best | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 3% | 0% | 0 | 0 | 0 | - |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A6 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.3 | 36 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| A6 | Blade masher | 200/200 | 0 | 0 | 6.9 | 10.1 | 26 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| A6 | One-spell player | 200/200 | 0 | 0 | 7 | 10.2 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| A6 | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.4 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| A6 | Careful player | 200/200 | 0 | 0 | 7.1 | 10.3 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| A6 | Random tapper | 74/200 | 0 | 126 | 7.2 | 10.1 | 34 | 26% | 21% | 0% | 0.5 | 1.4 | 0 | 16 | Blade 35%, Gale Knot 27%, Jest Sparks 23% |
| A6 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L7 | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 22% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| L7 | Blade masher | 200/200 | 0 | 0 | 6.9 | 10.1 | 26 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L7 | One-spell player | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| L7 | Never heals, never guards | 200/200 | 0 | 0 | 7 | 10.3 | 36 | 23% | 23% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| L7 | Careful player | 200/200 | 0 | 0 | 7 | 10.4 | 36 | 22% | 22% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| L7 | Random tapper | 84/200 | 0 | 116 | 7.1 | 10 | 34 | 26% | 21% | 0% | 0.6 | 1.4 | 0 | 16 | Blade 36%, Jest Sparks 26%, Gale Knot 22% |
| L7 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L7best | Card-follower | 200/200 | 0 | 0 | 5.9 | 8.9 | 30 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| L7best | Blade masher | 200/200 | 0 | 0 | 4.1 | 6.2 | 14 | 7% | 7% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L7best | One-spell player | 200/200 | 0 | 0 | 5.9 | 8.9 | 30 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| L7best | Never heals, never guards | 200/200 | 0 | 0 | 5.9 | 8.9 | 30 | 18% | 18% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 68%, Crescent Blades 32% |
| L7best | Careful player | 200/200 | 0 | 0 | 7 | 10.3 | 33 | 12% | 12% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Thornwake 27% |
| L7best | Random tapper | 102/200 | 0 | 98 | 5.6 | 7.7 | 27 | 14% | 12% | 0% | 0.4 | 1.1 | 0 | 16 | Blade 49%, Jest Sparks 24%, Gale Knot 16% |
| L7best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A6 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 57 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 65%, Crescent Blades 35% |
| A6 | Blade masher | 200/200 | 0 | 0 | 10.7 | 17.6 | 43 | 46% | 46% | 1% | 0 | 0 | 0 | 24 | Blade 100% |
| A6 | One-spell player | 200/200 | 0 | 0 | 11 | 18 | 57 | 47% | 47% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 65%, Crescent Blades 35% |
| A6 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 57 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 65%, Crescent Blades 35% |
| A6 | Careful player | 200/200 | 0 | 0 | 11 | 17.9 | 57 | 42% | 48% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 70%, Crescent Blades 30% |
| A6 | Random tapper | 39/200 | 2 | 159 | 8.2 | 12.4 | 43 | 54% | 42% | 5% | 0.6 | 1.5 | 0 | 24 | Blade 34%, Jest Sparks 28%, Gale Knot 22% |
| A6 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 6% | 0% | 0 | 0 | 0 | - |  |
| L7 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 57 | 48% | 48% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 65%, Crescent Blades 35% |
| L7 | Blade masher | 200/200 | 0 | 0 | 10.7 | 17.6 | 43 | 47% | 47% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L7 | One-spell player | 200/200 | 0 | 0 | 11 | 18.1 | 57 | 48% | 48% | 1% | 0 | 0 | 0 | 24 | Jest Sparks 65%, Crescent Blades 35% |
| L7 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18.1 | 57 | 47% | 47% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 65%, Crescent Blades 35% |
| L7 | Careful player | 200/200 | 0 | 0 | 11 | 17.9 | 57 | 43% | 48% | 0% | 0.8 | 0 | 0 | 24 | Jest Sparks 71%, Crescent Blades 29% |
| L7 | Random tapper | 38/200 | 0 | 162 | 8.4 | 12.4 | 43 | 51% | 42% | 2% | 0.8 | 1.5 | 0 | 24 | Blade 35%, Jest Sparks 27%, Gale Knot 21% |
| L7 | Runner | 0/200 | 0 | 200 | 2.3 | 2.3 | 7 | - | 8% | 0% | 0 | 0 | 0 | - |  |
| L7best | Card-follower | 200/200 | 0 | 0 | 9 | 14.9 | 47 | 37% | 37% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Crescent Blades 31% |
| L7best | Blade masher | 200/200 | 0 | 0 | 6.1 | 10.2 | 23 | 19% | 19% | 0% | 0 | 0 | 0 | 24 | Blade 100% |
| L7best | One-spell player | 200/200 | 0 | 0 | 8.9 | 14.8 | 47 | 38% | 38% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Crescent Blades 31% |
| L7best | Never heals, never guards | 200/200 | 0 | 0 | 8.9 | 14.8 | 47 | 37% | 37% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Crescent Blades 31% |
| L7best | Careful player | 200/200 | 0 | 0 | 11 | 18 | 53 | 32% | 33% | 0% | 0.2 | 0 | 0 | 24 | Jest Sparks 72%, Thornwake 28% |
| L7best | Random tapper | 49/200 | 0 | 151 | 6.9 | 10.1 | 35 | 34% | 27% | 0% | 0.5 | 1.3 | 0 | 24 | Blade 47%, Jest Sparks 23%, Gale Knot 17% |
| L7best | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 6 | - | 5% | 0% | 0 | 0 | 0 | - |  |

## A pole-walker

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A6 | Card-follower | 200/200 | 0 | 0 | 9.1 | 9.1 | 40 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| A6 | Blade masher | 196/200 | 4 | 0 | 31.6 | 31.6 | 116 | 83% | 83% | 56% | 0 | 0 | 0 | 16 | Blade 100% |
| A6 | One-spell player | 0/200 | 200 | 0 | 35.2 | 35.2 | 170 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |
| A6 | Never heals, never guards | 200/200 | 0 | 0 | 9.1 | 9.1 | 40 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 73%, Crescent Blades 27% |
| A6 | Careful player | 200/200 | 0 | 0 | 9.1 | 9.1 | 40 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| A6 | Random tapper | 12/200 | 0 | 188 | 9.3 | 9.3 | 39 | 21% | 14% | 0% | 0.9 | 1.7 | 0 | 16 | Jest Sparks 37%, Gale Knot 32%, Blade 12% |
| A6 | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L7 | Card-follower | 200/200 | 0 | 0 | 9 | 9 | 40 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L7 | Blade masher | 194/200 | 6 | 0 | 31.6 | 31.6 | 117 | 85% | 85% | 67% | 0 | 0 | 0 | 16 | Blade 100% |
| L7 | One-spell player | 0/200 | 200 | 0 | 35 | 35 | 169 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 72%, Crescent Blades 28% |
| L7 | Never heals, never guards | 200/200 | 0 | 0 | 9.1 | 9.1 | 40 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L7 | Careful player | 200/200 | 0 | 0 | 9 | 9 | 40 | 21% | 21% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 74%, Crescent Blades 26% |
| L7 | Random tapper | 11/200 | 0 | 189 | 9.7 | 9.7 | 41 | 32% | 14% | 0% | 0.8 | 1.8 | 0 | 16 | Jest Sparks 34%, Gale Knot 34%, Crescent Blades 11% |
| L7 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 0% | 0 | 0 | 0 | - |  |
| L7best | Card-follower | 200/200 | 0 | 0 | 8.9 | 8.9 | 39 | 19% | 19% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 79%, Crescent Blades 21% |
| L7best | Blade masher | 200/200 | 0 | 0 | 17.3 | 17.3 | 60 | 39% | 39% | 0% | 0 | 0 | 0 | 16 | Blade 100% |
| L7best | One-spell player | 0/200 | 200 | 0 | 38.7 | 38.7 | 184 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 76%, Crescent Blades 24% |
| L7best | Never heals, never guards | 200/200 | 0 | 0 | 8.9 | 8.9 | 39 | 19% | 20% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 80%, Crescent Blades 20% |
| L7best | Careful player | 200/200 | 0 | 0 | 9 | 9 | 37 | 9% | 9% | 0% | 0 | 0 | 0 | 16 | Jest Sparks 84%, Thornwake 16% |
| L7best | Random tapper | 26/200 | 0 | 174 | 9.6 | 9.6 | 41 | 18% | 11% | 0% | 0.7 | 1.6 | 0 | 16 | Jest Sparks 33%, Gale Knot 29%, Blade 18% |
| L7best | Runner | 0/200 | 0 | 200 | 2 | 2 | 5 | - | 2% | 0% | 0 | 0 | 0 | - |  |

## A pole-walker and a snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A6 | Card-follower | 200/200 | 0 | 0 | 13 | 22 | 63 | 53% | 53% | 3% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Crescent Blades 31% |
| A6 | Blade masher | 0/200 | 200 | 0 | 19.6 | 39.2 | 87 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| A6 | One-spell player | 0/200 | 200 | 0 | 19.2 | 38.5 | 107 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 27% |
| A6 | Never heals, never guards | 200/200 | 0 | 0 | 13 | 22.1 | 63 | 53% | 53% | 4% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Crescent Blades 31% |
| A6 | Careful player | 200/200 | 0 | 0 | 13.2 | 22.3 | 64 | 39% | 55% | 0% | 1.1 | 0 | 0 | 24 | Jest Sparks 76%, Crescent Blades 24% |
| A6 | Random tapper | 4/200 | 0 | 196 | 9.4 | 12.7 | 43 | 48% | 27% | 1% | 0.8 | 1.8 | 0 | 24 | Jest Sparks 30%, Gale Knot 26%, Blade 25% |
| A6 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |
| L7 | Card-follower | 200/200 | 0 | 0 | 13 | 22.1 | 62 | 53% | 53% | 3% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Crescent Blades 31% |
| L7 | Blade masher | 0/200 | 200 | 0 | 19.4 | 38.7 | 86 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | One-spell player | 0/200 | 200 | 0 | 19.5 | 38.9 | 107 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 73%, Crescent Blades 27% |
| L7 | Never heals, never guards | 200/200 | 0 | 0 | 13 | 22 | 63 | 53% | 53% | 3% | 0 | 0 | 0 | 24 | Jest Sparks 69%, Crescent Blades 31% |
| L7 | Careful player | 200/200 | 0 | 0 | 13.1 | 22.2 | 64 | 40% | 54% | 0% | 1.1 | 0 | 0 | 24 | Jest Sparks 76%, Crescent Blades 24% |
| L7 | Random tapper | 6/200 | 1 | 193 | 10.8 | 14.9 | 50 | 38% | 33% | 1% | 0.8 | 2 | 0 | 24 | Gale Knot 30%, Jest Sparks 27%, Blade 23% |
| L7 | Runner | 0/200 | 0 | 200 | 1.8 | 1.8 | 5 | - | 3% | 0% | 0 | 0 | 0 | - |  |
| L7best | Card-follower | 200/200 | 0 | 0 | 11.9 | 20.9 | 57 | 46% | 46% | 0% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 27% |
| L7best | Blade masher | 165/200 | 35 | 0 | 18.9 | 36.1 | 80 | 86% | 89% | 63% | 0 | 0 | 0 | 24 | Blade 100% |
| L7best | One-spell player | 0/200 | 200 | 0 | 19.3 | 38.6 | 106 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 81%, Crescent Blades 19% |
| L7best | Never heals, never guards | 200/200 | 0 | 0 | 12 | 20.9 | 58 | 47% | 47% | 4% | 0 | 0 | 0 | 24 | Jest Sparks 73%, Crescent Blades 27% |
| L7best | Careful player | 200/200 | 0 | 0 | 12.8 | 21.8 | 58 | 33% | 36% | 0% | 0.3 | 0 | 0 | 24 | Jest Sparks 80%, Thornwake 20% |
| L7best | Random tapper | 17/200 | 0 | 183 | 10.5 | 13.6 | 47 | 25% | 19% | 0% | 0.7 | 1.9 | 0 | 24 | Blade 33%, Jest Sparks 27%, Gale Knot 23% |
| L7best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 0% | 0 | 0 | 0 | - |  |

## The Lantern Choir, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L7 | Card-follower | 200/200 | 0 | 0 | 31.5 | 31.5 | 142 | 37% | 81% | 0% | 1.9 | 2.6 | 1.4 | 120 | Blade 37%, Jest Sparks 25%, Sealed Fate 20% |
| L7 | Blade masher | 0/200 | 200 | 0 | 37.1 | 37.1 | 149 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | One-spell player | 0/200 | 200 | 0 | 37.2 | 37.2 | 187 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L7 | Never heals, never guards | 200/200 | 0 | 0 | 28.6 | 28.6 | 129 | 70% | 70% | 18% | 0 | 0 | 1.4 | 120 | Blade 37%, Jest Sparks 22%, Sealed Fate 21% |
| L7 | Careful player | 200/200 | 0 | 0 | 33 | 33 | 150 | 46% | 81% | 0% | 1.5 | 4.6 | 1.4 | 120 | Blade 37%, Jest Sparks 25%, Sealed Fate 20% |
| L7 | Random tapper | 199/200 | 1 | 0 | 37.7 | 37.7 | 185 | 44% | 82% | 2% | 3 | 7.3 | 5.4 | 120 | Sealed Fate 48%, Lunara's Answer 25%, Blade 13% |
| L7 | Runner | 0/200 | 200 | 0 | 37.3 | 37.3 | 186 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 70%, Crescent Blades 30% |
| L7best | Card-follower | 200/200 | 0 | 0 | 21.5 | 21.5 | 103 | 33% | 51% | 0% | 1.1 | 1.6 | 1.5 | 120 | Blade 37%, Jest Sparks 25%, Sealed Fate 17% |
| L7best | Blade masher | 0/200 | 200 | 0 | 39.8 | 39.8 | 159 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7best | One-spell player | 0/200 | 200 | 0 | 40.1 | 40.1 | 199 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |
| L7best | Never heals, never guards | 200/200 | 0 | 0 | 19.8 | 19.8 | 94 | 45% | 45% | 0% | 0 | 0 | 1.5 | 120 | Blade 37%, Jest Sparks 22%, Sealed Fate 18% |
| L7best | Careful player | 200/200 | 0 | 0 | 22.9 | 22.9 | 110 | 39% | 53% | 0% | 0.8 | 3.1 | 1.6 | 120 | Blade 37%, Jest Sparks 24%, Sealed Fate 15% |
| L7best | Random tapper | 200/200 | 0 | 0 | 31 | 31 | 154 | 28% | 58% | 0% | 2.6 | 6 | 4.5 | 120 | Sealed Fate 43%, Lunara's Answer 25%, Blade 20% |
| L7best | Runner | 0/200 | 200 | 0 | 39.6 | 39.6 | 198 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |

## The Lantern Choir, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L7 | Card-follower | 200/200 | 0 | 0 | 35 | 35 | 159 | 44% | 292% | 0% | 8.3 | 2.9 | 1.3 | 120 | Blade 37%, Jest Sparks 29%, Sealed Fate 23% |
| L7 | Blade masher | 0/200 | 200 | 0 | 12.6 | 12.6 | 53 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | One-spell player | 0/200 | 200 | 0 | 12.6 | 12.6 | 67 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 69%, Crescent Blades 32% |
| L7 | Never heals, never guards | 0/200 | 200 | 0 | 12.5 | 12.5 | 54 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 98%, Jest Sparks 1%, Crescent Blades 1% |
| L7 | Careful player | 200/200 | 0 | 0 | 41.2 | 41.2 | 188 | 54% | 305% | 0% | 6.4 | 9.1 | 1.4 | 120 | Blade 37%, Jest Sparks 25%, Sealed Fate 21% |
| L7 | Random tapper | 22/200 | 178 | 0 | 21.1 | 21.1 | 115 | 78% | 157% | 94% | 1.8 | 3.9 | 2.9 | 120 | Sealed Fate 46%, Lunara's Answer 21%, Blade 19% |
| L7 | Runner | 0/200 | 200 | 0 | 12.7 | 12.7 | 68 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 68%, Crescent Blades 32% |
| L7best | Card-follower | 200/200 | 0 | 0 | 24.1 | 24.1 | 113 | 54% | 183% | 0% | 3.8 | 2.8 | 1.4 | 120 | Blade 37%, Jest Sparks 27%, Sealed Fate 21% |
| L7best | Blade masher | 0/200 | 200 | 0 | 12.7 | 12.7 | 56 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7best | One-spell player | 0/200 | 200 | 0 | 12.4 | 12.4 | 69 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 74%, Crescent Blades 26% |
| L7best | Never heals, never guards | 0/200 | 200 | 0 | 12.6 | 12.6 | 64 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 64%, Jest Sparks 27%, Crescent Blades 9% |
| L7best | Careful player | 200/200 | 0 | 0 | 26 | 26 | 124 | 53% | 171% | 0% | 3.2 | 4.7 | 1.3 | 120 | Blade 37%, Jest Sparks 24%, Sealed Fate 23% |
| L7best | Random tapper | 87/200 | 113 | 0 | 24.1 | 24.1 | 129 | 74% | 153% | 69% | 1.9 | 4.5 | 3.4 | 120 | Sealed Fate 41%, Blade 23%, Lunara's Answer 21% |
| L7best | Runner | 0/200 | 200 | 0 | 12.7 | 12.7 | 70 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 71%, Crescent Blades 29% |

## The Lantern Choir, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L7 | Card-follower | 137/200 | 53 | 0 | 51.6 | 51.6 | 255 | 75% | 1197% | 67% | 26.6 | 0 | 1.3 | 120 | Blade 42%, Jest Sparks 31%, Sealed Fate 21% |
| L7 | Blade masher | 0/200 | 200 | 0 | 5.6 | 5.6 | 27 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | One-spell player | 0/200 | 200 | 0 | 5.6 | 5.6 | 34 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 67%, Crescent Blades 33% |
| L7 | Never heals, never guards | 0/200 | 200 | 0 | 5.8 | 5.8 | 27 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | Careful player | 160/200 | 30 | 0 | 83 | 83 | 387 | 58% | 1370% | 30% | 29.7 | 31.3 | 1.2 | 120 | Blade 39%, Jest Sparks 26%, Sealed Fate 26% |
| L7 | Random tapper | 0/200 | 200 | 0 | 7.9 | 7.9 | 50 | - | 118% | 100% | 0.6 | 1.5 | 1.2 | - | Sealed Fate 48%, Lunara's Answer 23%, Blade 22% |
| L7 | Runner | 0/200 | 200 | 0 | 5.7 | 5.7 | 34 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 68%, Crescent Blades 32% |
| L7best | Card-follower | 72/200 | 63 | 0 | 59.1 | 59.1 | 371 | 60% | 1750% | 79% | 45.3 | 0 | 0.4 | 120 | Blade 57%, Jest Sparks 21%, Sealed Fate 13% |
| L7best | Blade masher | 0/200 | 200 | 0 | 5.1 | 5.1 | 24 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7best | One-spell player | 0/200 | 200 | 0 | 5.1 | 5.1 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 66%, Crescent Blades 34% |
| L7best | Never heals, never guards | 0/200 | 200 | 0 | 5.1 | 5.1 | 23 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7best | Careful player | 199/200 | 0 | 0 | 44 | 44 | 208 | 62% | 655% | 11% | 14.2 | 12.8 | 1 | 120 | Blade 37%, Sealed Fate 28%, Jest Sparks 28% |
| L7best | Random tapper | 0/200 | 200 | 0 | 8.2 | 8.2 | 50 | - | 121% | 100% | 0.6 | 1.5 | 1.3 | - | Sealed Fate 41%, Blade 34%, Lunara's Answer 19% |
| L7best | Runner | 0/200 | 200 | 0 | 5.1 | 5.1 | 31 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 66%, Crescent Blades 34% |

## The Lantern Choir, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L7 | Card-follower | 0/200 | 200 | 0 | 15.5 | 15.5 | 83 | - | 505% | 100% | 8.4 | 0 | 0 | - | Blade 100% |
| L7 | Blade masher | 0/200 | 200 | 0 | 4.9 | 4.9 | 22 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | One-spell player | 0/200 | 200 | 0 | 5 | 5 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 64%, Crescent Blades 36% |
| L7 | Never heals, never guards | 0/200 | 200 | 0 | 5 | 5 | 22 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7 | Careful player | 25/200 | 175 | 0 | 82.1 | 82.1 | 392 | 77% | 2042% | 88% | 40.9 | 21.4 | 0.3 | 120 | Blade 63%, Jest Sparks 29%, Sealed Fate 8% |
| L7 | Random tapper | 0/200 | 200 | 0 | 6 | 6 | 38 | - | 115% | 100% | 0.5 | 1.2 | 1 | - | Sealed Fate 47%, Lunara's Answer 26%, Blade 21% |
| L7 | Runner | 0/200 | 200 | 0 | 5 | 5 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 65%, Crescent Blades 35% |
| L7best | Card-follower | 0/200 | 200 | 0 | 14 | 14 | 76 | - | 449% | 100% | 7.6 | 0 | 0 | - | Blade 100% |
| L7best | Blade masher | 0/200 | 200 | 0 | 4.9 | 4.9 | 22 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7best | One-spell player | 0/200 | 200 | 0 | 5 | 5 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 66%, Crescent Blades 34% |
| L7best | Never heals, never guards | 0/200 | 200 | 0 | 4.9 | 4.9 | 22 | - | 100% | 100% | 0 | 0 | 0 | - | Blade 100% |
| L7best | Careful player | 196/200 | 4 | 0 | 56.2 | 56.2 | 263 | 82% | 1226% | 3% | 19.6 | 17.2 | 1.4 | 120 | Blade 38%, Sealed Fate 28%, Jest Sparks 27% |
| L7best | Random tapper | 0/200 | 200 | 0 | 6.6 | 6.6 | 40 | - | 120% | 100% | 0.6 | 1.1 | 1 | - | Sealed Fate 42%, Blade 37%, Lunara's Answer 16% |
| L7best | Runner | 0/200 | 200 | 0 | 5 | 5 | 29 | - | 100% | 100% | 0 | 0 | 0 | - | Jest Sparks 66%, Crescent Blades 34% |

