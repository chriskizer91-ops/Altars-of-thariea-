# Home Isle: the fights, as the virtual play testers found them

To make this report again (about 10 seconds): `node tests/home-isle/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/home-isle/playtest.mjs --check`.

Made 2026-12-11 23:17 UTC. 112 kinds of fight (4 fights x 4 kits x 7 testers), 200 fights each, each with its own luck, played in 9 s through the same rules file the page uses (`game/home-isle/fight_rules.js`). **Targets: 52 of 52 met.**

## In plain words

- **Too easy:** 1 snarl at L1: even the Blade masher always wins and is at worst 7% down; 1 snarl at L2: even the Blade masher always wins and is at worst 6% down; 1 snarl at L3: even the Blade masher always wins and is at worst 3% down; 1 snarl at L3best: even the Blade masher always wins and is at worst 3% down; 2 snarls at L3: even the Blade masher always wins and is at worst 14% down; 2 snarls at L3best: even the Blade masher always wins and is at worst 14% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all. Two snarls get easy at level 3 because Kore's Briar Sickle and the altar's strength arrive.)
- **Too hard:** none found.
- **Decided by luck:** none found: a player who plays the same way gets the same outcome almost every time.
- **Pointless spells:** never the best choice in a fight here, whatever the foe: Kore's Gale Knot at L2 (84 to a snarl, 70 to the wraith, against her Jest Sparks's 126 and 84); Kore's Gale Knot at L3 (84 to a snarl, 70 to the wraith, against her Jest Sparks's 126 and 84); Io's Starbolt at L3best (67 to a snarl, 56 to the wraith, against her Emberleaf's 78 and 68); Io's Rootsnare at L3best (56 to a snarl, 45 to the wraith, against her Emberleaf's 78 and 68); Kore's Gale Knot at L3best (138 to a snarl, 114 to the wraith, against her Jest Sparks's 203 and 136); Kore's Rootsnare at L3best (114 to a snarl, 90 to the wraith, against her Jest Sparks's 203 and 136). Never cast by the card-follower or the careful player: Gale Knot, Rootsnare, Tidewhisper. Better than her own bolt: Io's Emberleaf at L3best (78 to a snarl against Starbolt's 67); Io's Tidewhisper at L3best (78 to a snarl against Starbolt's 67). (Damage per cast, averaged over 200 casts, with that kit: the "What each spell does" table below. No foe on Home Isle is weak or strong to an element.)

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost.
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock, from the night opening to the last blow. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone. A heal gives light back, so it is the closest they came to losing.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows). Io's and Kore's own losses are shown too.
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**: per fight (guards: Bramble Cradle, Mirage). **XP**: what the fight gives when won (8 a snarl, 40 the wraith).

## The kits (what she has when she meets the fight)

- **L1**: a new game: level 1, her starting spells, nothing set on the altar. Level 1, 0 XP. Altar: nothing set. Worn: Io Crescent Herb Knife; Kore Moon Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Lunar Mend; Kore Jest Sparks, Mirage. Light: Io 100, Kore 140; Guard: Io 2, Kore 3.
- **L2**: the shortest way, the moment level 2 comes (minute 4.2 of the pace model). Level 2, 140 XP. Altar: Moonstones, Basket of yarn, Potion bottle, 1 candle. Worn: Io Crescent Herb Knife; Kore Moon Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Lunar Mend; Kore Jest Sparks, Mirage, Gale Knot. Light: Io 106, Kore 146; Guard: Io 2, Kore 3.
- **L3**: the shortest way, the moment level 3 comes (typical: going straight for the great altar) (minute 14 of the pace model). Level 3, 420 XP. Altar: Brass crescents, Galaxy pot, Potion bottle, Briar crowns, 2 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Lunar Mend; Kore Jest Sparks, Mirage, Gale Knot. Light: Io 106, Kore 146; Guard: Io 2, Kore 3.
- **L3best**: every place visited and every find taken and worn, at level 3, just before the great altar (minute 32.3 of the pace model). Level 3, 420 XP. Altar: Bowl of moonstones, Splintered shards, Brass crescents, Galaxy pot, Crystal cluster, 3 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Emberleaf, Lunar Mend, Rootsnare, Tidewhisper; Kore Jest Sparks, Mirage, Gale Knot, Rootsnare. Light: Io 100, Kore 140; Guard: Io 2, Kore 3.

## The testers (tests/home-isle/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against the wraith, Blade when a thread frays, Lunar Mend when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and Blade on a frayed thread, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Heals when a witch is under 55 (Lunar Mend, else Moonwell); before the wraith's sweep (it has acted 2, 5, 8... times) Io raises Bramble Cradle and Kore Mirage; Blade on a frayed thread; otherwise her strongest spell at the weakest foe.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; against the wraith (no running) her first spell.

The foes: snarl 180 curse, blow 16, bar 3.6 s; Blight Wraith 700 curse in 4 threads, blow 34, sweep 20 every 3rd turn, bar 3.6 s (up to 35% faster as it weakens).

## The targets (proposals: docs/balance/home-isle-targets.json)

- MET (6 of 6): Snarls (levels 1 to 3): the card-follower and the careful player always win; against two snarls they are at worst 10 to 35% down.
- MET (6 of 6): The same against one snarl: 2 to 20% down.
- MET (6 of 6): The same against three snarls: 20 to 50% down.
- MET (6 of 6): Snarls with the best kit the island gives: the card-follower and the careful player always win (no band: by then snarls are meant to be easy, the reward for exploring).
- MET (4 of 4): Snarls: the Blade masher wins too, but pays more than the card-follower.
- MET (1 of 1): Snarls: the random tapper sometimes loses to three snarls at level 1.
- MET (2 of 2): The wraith: the careful player wins about 9 in 10, at worst 40 to 70% down, healing or guarding.
- MET (2 of 2): The wraith: the card-follower wins most of the time.
- MET (2 of 2): The wraith: the Blade masher and the player who never heals or guards mostly lose.
- MET (14 of 14): The wraith: nobody wins it in fewer than about 8 turns.
- MET (3 of 3): No fight is unwinnable at the level a player reaches it by the shortest way (snarls from the start; the wraith at level 3): the careful player wins it at least half the time.

## What I changed to meet the targets

- `game/home-isle/fights.json` snarl.hit (a snarl's blow, before her Guard): 14 -> 16. With 14 the random tapper never lost to three snarls at level 1 (1 in 100); at 16 it sometimes does, and the card-follower is still at worst under 50% down against three.
- `game/home-isle/fights.json` wraith.hit (its blow on one witch): 32 -> 34. With 32 the player who never heals or guards still won 44% at level 3 (target: at most 40%); at 34 that falls under 40% while the careful player and the card-follower still always win.

## What each spell does (one cast, average of 200, by kit)

| Kit | Witch | Spell | Element | To a snarl | To the wraith |
|---|---|---|---|---|---|
| L1 | Io | Starbolt | Moon | 36 | 30 |
| L1 | Kore | Jest Sparks | Hollow | 93 | 63 |
| L2 | Io | Starbolt | Moon | 45 | 37 |
| L2 | Kore | Jest Sparks | Hollow | 126 | 84 |
| L2 | Kore | Gale Knot | Gale | 84 | 70 |
| L3 | Io | Starbolt | Moon | 50 | 41 |
| L3 | Kore | Jest Sparks | Hollow | 126 | 84 |
| L3 | Kore | Gale Knot | Gale | 84 | 70 |
| L3best | Io | Starbolt | Moon | 67 | 56 |
| L3best | Io | Emberleaf | Ember | 78 | 68 |
| L3best | Io | Rootsnare | Root | 56 | 45 |
| L3best | Io | Tidewhisper | Tide | 78 | 67 |
| L3best | Kore | Jest Sparks | Hollow | 203 | 136 |
| L3best | Kore | Gale Knot | Gale | 138 | 114 |
| L3best | Kore | Rootsnare | Root | 114 | 90 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 8% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| L1 | Blade masher | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 7% | 7% | 8% | 6% | 0% | 0 | 0 | 8 | Blade (glance or strike) 100% |
| L1 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 14 | 6% | 6% | 7% | 6% | 0% | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| L1 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 14 | 6% | 6% | 8% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| L1 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 7% | 7% | 8% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 74%, Starbolt 26% |
| L1 | Random tapper | 102/200 | 0 | 98 | 4.8 | 4.8 | 17 | 9% | 8% | 11% | 5% | 0% | 0.7 | 1.1 | 4 | Jest Sparks 47%, Blade (glance or strike) 42%, Starbolt 10% |
| L1 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | -% | 2% | 3% | 2% | 0% | 0 | 0 | 0 |  |
| L2 | Card-follower | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 6% | 6% | 0% | 0 | 0 | 8 | Jest Sparks 74%, Starbolt 26% |
| L2 | Blade masher | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 6% | 6% | 7% | 6% | 0% | 0 | 0 | 8 | Blade (glance or strike) 100% |
| L2 | One-spell player | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 74%, Starbolt 26% |
| L2 | Never heals, never guards | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 74%, Starbolt 26% |
| L2 | Careful player | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 74%, Starbolt 26% |
| L2 | Random tapper | 124/200 | 0 | 76 | 4.5 | 4.5 | 17 | 8% | 8% | 11% | 5% | 0% | 0.6 | 0.9 | 5 | Jest Sparks 36%, Blade (glance or strike) 28%, Gale Knot 25% |
| L2 | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | -% | 2% | 2% | 2% | 0% | 0 | 0 | 0 |  |
| L3 | Card-follower | 200/200 | 0 | 0 | 2.5 | 2.5 | 11 | 3% | 3% | 3% | 3% | 0% | 0 | 0 | 8 | Jest Sparks 72%, Starbolt 28% |
| L3 | Blade masher | 200/200 | 0 | 0 | 2.5 | 2.5 | 9 | 3% | 3% | 3% | 3% | 0% | 0 | 0 | 8 | Blade (glance or strike) 100% |
| L3 | One-spell player | 200/200 | 0 | 0 | 2.5 | 2.5 | 11 | 3% | 3% | 3% | 3% | 0% | 0 | 0 | 8 | Jest Sparks 72%, Starbolt 28% |
| L3 | Never heals, never guards | 200/200 | 0 | 0 | 2.5 | 2.5 | 11 | 3% | 3% | 4% | 2% | 0% | 0 | 0 | 8 | Jest Sparks 72%, Starbolt 28% |
| L3 | Careful player | 200/200 | 0 | 0 | 2.5 | 2.5 | 11 | 3% | 3% | 3% | 3% | 0% | 0 | 0 | 8 | Jest Sparks 72%, Starbolt 28% |
| L3 | Random tapper | 130/200 | 0 | 70 | 3.7 | 3.7 | 13 | 6% | 5% | 7% | 4% | 0% | 0.5 | 0.7 | 5 | Blade (glance or strike) 43%, Jest Sparks 31%, Gale Knot 17% |
| L3 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | -% | 2% | 3% | 1% | 0% | 0 | 0 | 0 |  |
| L3best | Card-follower | 200/200 | 0 | 0 | 1.4 | 1.4 | 6 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Jest Sparks 85%, Starbolt 15% |
| L3best | Blade masher | 200/200 | 0 | 0 | 2.5 | 2.5 | 9 | 3% | 3% | 3% | 3% | 0% | 0 | 0 | 8 | Blade (glance or strike) 100% |
| L3best | One-spell player | 200/200 | 0 | 0 | 1.4 | 1.4 | 6 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Jest Sparks 84%, Starbolt 16% |
| L3best | Never heals, never guards | 200/200 | 0 | 0 | 1.5 | 1.5 | 6 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Jest Sparks 83%, Starbolt 17% |
| L3best | Careful player | 200/200 | 0 | 0 | 1.4 | 1.4 | 6 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Jest Sparks 83%, Emberleaf 17% |
| L3best | Random tapper | 156/200 | 0 | 44 | 2.8 | 2.8 | 11 | 4% | 3% | 4% | 2% | 0% | 0.3 | 0.4 | 6 | Blade (glance or strike) 28%, Jest Sparks 22%, Rootsnare 20% |
| L3best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | -% | 2% | 3% | 1% | 0% | 0 | 0 | 0 |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.3 | 32 | 23% | 23% | 27% | 19% | 0% | 0 | 0 | 16 | Jest Sparks 70%, Starbolt 31% |
| L1 | Blade masher | 200/200 | 0 | 0 | 8.2 | 12.3 | 30 | 26% | 26% | 30% | 23% | 0% | 0 | 0 | 16 | Blade (glance or strike) 100% |
| L1 | One-spell player | 200/200 | 0 | 0 | 7 | 10.2 | 32 | 23% | 23% | 27% | 18% | 0% | 0 | 0 | 16 | Jest Sparks 70%, Starbolt 30% |
| L1 | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.3 | 32 | 22% | 22% | 25% | 20% | 0% | 0 | 0 | 16 | Jest Sparks 70%, Starbolt 31% |
| L1 | Careful player | 200/200 | 0 | 0 | 7 | 10.3 | 32 | 22% | 22% | 25% | 19% | 0% | 0 | 0 | 16 | Jest Sparks 70%, Starbolt 30% |
| L1 | Random tapper | 43/200 | 0 | 157 | 7.4 | 9.9 | 29 | 28% | 26% | 35% | 16% | 1% | 1.1 | 1.6 | 5 | Jest Sparks 46%, Blade (glance or strike) 42%, Starbolt 10% |
| L1 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | -% | 5% | 5% | 5% | 0% | 0 | 0 | 0 |  |
| L2 | Card-follower | 200/200 | 0 | 0 | 5.9 | 8.9 | 26 | 18% | 18% | 22% | 15% | 0% | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L2 | Blade masher | 200/200 | 0 | 0 | 8.1 | 12.2 | 29 | 24% | 24% | 28% | 20% | 0% | 0 | 0 | 16 | Blade (glance or strike) 100% |
| L2 | One-spell player | 200/200 | 0 | 0 | 5.9 | 8.9 | 26 | 18% | 18% | 22% | 15% | 0% | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L2 | Never heals, never guards | 200/200 | 0 | 0 | 5.9 | 8.9 | 26 | 18% | 18% | 22% | 15% | 0% | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L2 | Careful player | 200/200 | 0 | 0 | 5.9 | 8.9 | 26 | 19% | 19% | 23% | 14% | 0% | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L2 | Random tapper | 58/200 | 0 | 142 | 6.8 | 9.1 | 27 | 25% | 23% | 30% | 15% | 1% | 1 | 1.4 | 6 | Jest Sparks 38%, Blade (glance or strike) 26%, Gale Knot 25% |
| L2 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | -% | 5% | 5% | 4% | 0% | 0 | 0 | 0 |  |
| L3 | Card-follower | 200/200 | 0 | 0 | 5 | 7.6 | 22 | 14% | 14% | 17% | 11% | 0% | 0 | 0 | 16 | Jest Sparks 73%, Starbolt 28% |
| L3 | Blade masher | 200/200 | 0 | 0 | 5 | 7.6 | 19 | 14% | 14% | 16% | 11% | 0% | 0 | 0 | 16 | Blade (glance or strike) 100% |
| L3 | One-spell player | 200/200 | 0 | 0 | 5 | 7.6 | 23 | 14% | 14% | 15% | 12% | 0% | 0 | 0 | 16 | Jest Sparks 73%, Starbolt 27% |
| L3 | Never heals, never guards | 200/200 | 0 | 0 | 5 | 7.5 | 22 | 13% | 13% | 16% | 11% | 0% | 0 | 0 | 16 | Jest Sparks 73%, Starbolt 27% |
| L3 | Careful player | 200/200 | 0 | 0 | 5 | 7.6 | 23 | 14% | 14% | 16% | 12% | 0% | 0 | 0 | 16 | Jest Sparks 72%, Starbolt 28% |
| L3 | Random tapper | 90/200 | 0 | 110 | 6.1 | 8.2 | 24 | 20% | 19% | 25% | 12% | 0% | 0.9 | 1.1 | 8 | Blade (glance or strike) 39%, Jest Sparks 30%, Gale Knot 21% |
| L3 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | -% | 4% | 4% | 3% | 0% | 0 | 0 | 0 |  |
| L3best | Card-follower | 200/200 | 0 | 0 | 3.2 | 4.6 | 14 | 6% | 6% | 8% | 5% | 0% | 0 | 0 | 16 | Jest Sparks 77%, Starbolt 23% |
| L3best | Blade masher | 200/200 | 0 | 0 | 5 | 7.5 | 18 | 14% | 14% | 15% | 13% | 0% | 0 | 0 | 16 | Blade (glance or strike) 100% |
| L3best | One-spell player | 200/200 | 0 | 0 | 3.3 | 4.7 | 14 | 6% | 6% | 8% | 5% | 0% | 0 | 0 | 16 | Jest Sparks 76%, Starbolt 24% |
| L3best | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 4.8 | 15 | 6% | 6% | 7% | 6% | 0% | 0 | 0 | 16 | Jest Sparks 75%, Starbolt 25% |
| L3best | Careful player | 200/200 | 0 | 0 | 3.3 | 4.7 | 15 | 6% | 6% | 7% | 6% | 0% | 0 | 0 | 16 | Jest Sparks 72%, Emberleaf 28% |
| L3best | Random tapper | 126/200 | 0 | 74 | 5.2 | 7.3 | 21 | 16% | 15% | 20% | 10% | 0% | 0.6 | 0.7 | 11 | Blade (glance or strike) 23%, Jest Sparks 22%, Rootsnare 19% |
| L3best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | -% | 4% | 6% | 3% | 0% | 0 | 0 | 0 |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 51 | 48% | 48% | 55% | 41% | 2% | 0 | 0 | 24 | Jest Sparks 67%, Starbolt 33% |
| L1 | Blade masher | 200/200 | 0 | 0 | 12.3 | 20.4 | 48 | 56% | 56% | 66% | 46% | 6% | 0 | 0 | 24 | Blade (glance or strike) 100% |
| L1 | One-spell player | 200/200 | 0 | 0 | 11 | 18.1 | 51 | 48% | 48% | 57% | 40% | 2% | 0 | 0 | 24 | Jest Sparks 67%, Starbolt 33% |
| L1 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 51 | 49% | 49% | 59% | 39% | 4% | 0 | 0 | 24 | Jest Sparks 67%, Starbolt 33% |
| L1 | Careful player | 200/200 | 0 | 0 | 11 | 17.8 | 51 | 43% | 49% | 58% | 39% | 0% | 0.8 | 0 | 24 | Jest Sparks 72%, Starbolt 28% |
| L1 | Random tapper | 19/200 | 7 | 174 | 8 | 11.2 | 35 | 57% | 47% | 57% | 36% | 8% | 1.1 | 1.7 | 4 | Jest Sparks 44%, Blade (glance or strike) 43%, Starbolt 11% |
| L1 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | -% | 6% | 8% | 5% | 0% | 0 | 0 | 0 |  |
| L2 | Card-follower | 200/200 | 0 | 0 | 8.9 | 14.8 | 42 | 37% | 37% | 41% | 33% | 0% | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 26% |
| L2 | Blade masher | 200/200 | 0 | 0 | 12.3 | 20.5 | 48 | 53% | 53% | 62% | 45% | 1% | 0 | 0 | 24 | Blade (glance or strike) 100% |
| L2 | One-spell player | 200/200 | 0 | 0 | 8.9 | 14.7 | 42 | 37% | 37% | 41% | 32% | 0% | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 26% |
| L2 | Never heals, never guards | 200/200 | 0 | 0 | 8.9 | 14.8 | 42 | 38% | 38% | 44% | 31% | 0% | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 26% |
| L2 | Careful player | 200/200 | 0 | 0 | 9.1 | 14.9 | 42 | 36% | 39% | 47% | 31% | 0% | 0.5 | 0 | 24 | Jest Sparks 77%, Starbolt 24% |
| L2 | Random tapper | 45/200 | 0 | 155 | 8.4 | 12.1 | 36 | 47% | 43% | 55% | 32% | 3% | 1.2 | 1.6 | 8 | Jest Sparks 34%, Blade (glance or strike) 30%, Gale Knot 24% |
| L2 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | -% | 6% | 8% | 5% | 0% | 0 | 0 | 0 |  |
| L3 | Card-follower | 200/200 | 0 | 0 | 7.3 | 12.2 | 34 | 29% | 29% | 34% | 23% | 0% | 0 | 0 | 24 | Jest Sparks 72%, Starbolt 28% |
| L3 | Blade masher | 200/200 | 0 | 0 | 7.5 | 12.5 | 29 | 30% | 30% | 35% | 25% | 0% | 0 | 0 | 24 | Blade (glance or strike) 100% |
| L3 | One-spell player | 200/200 | 0 | 0 | 7.5 | 12.5 | 35 | 30% | 30% | 34% | 26% | 0% | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 28% |
| L3 | Never heals, never guards | 200/200 | 0 | 0 | 7.5 | 12.5 | 35 | 30% | 31% | 37% | 24% | 0% | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 28% |
| L3 | Careful player | 200/200 | 0 | 0 | 7.6 | 12.5 | 35 | 29% | 30% | 35% | 25% | 0% | 0.2 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| L3 | Random tapper | 58/200 | 0 | 142 | 8.1 | 11.4 | 34 | 40% | 40% | 49% | 32% | 1% | 1.4 | 1.5 | 10 | Blade (glance or strike) 40%, Jest Sparks 31%, Gale Knot 19% |
| L3 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | -% | 4% | 5% | 4% | 0% | 0 | 0 | 0 |  |
| L3best | Card-follower | 200/200 | 0 | 0 | 5.1 | 8.4 | 24 | 19% | 19% | 21% | 16% | 0% | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 27% |
| L3best | Blade masher | 200/200 | 0 | 0 | 7.7 | 12.9 | 30 | 32% | 32% | 38% | 27% | 0% | 0 | 0 | 24 | Blade (glance or strike) 100% |
| L3best | One-spell player | 200/200 | 0 | 0 | 5.1 | 8.4 | 24 | 18% | 18% | 21% | 15% | 0% | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 27% |
| L3best | Never heals, never guards | 200/200 | 0 | 0 | 5.1 | 8.4 | 24 | 19% | 19% | 22% | 15% | 0% | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 26% |
| L3best | Careful player | 200/200 | 0 | 0 | 5.1 | 8.3 | 24 | 19% | 19% | 22% | 15% | 0% | 0 | 0 | 24 | Jest Sparks 70%, Emberleaf 31% |
| L3best | Random tapper | 96/200 | 0 | 104 | 7 | 10.4 | 30 | 34% | 33% | 40% | 25% | 2% | 0.7 | 1.1 | 14 | Blade (glance or strike) 23%, Jest Sparks 21%, Rootsnare 20% |
| L3best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | -% | 5% | 7% | 4% | 0% | 0 | 0 | 0 |  |

## Blight Wraith

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 179/200 | 21 | 0 | 25.8 | 25.8 | 117 | 60% | 190% | 218% | 163% | 16% | 3.2 | 4 | 36 | Jest Sparks 78%, Starbolt 15%, Bramble Cradle thorns 6% |
| L1 | Blade masher | 0/200 | 200 | 0 | 15.7 | 15.7 | 67 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L1 | One-spell player | 0/200 | 200 | 0 | 15.2 | 15.2 | 78 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, Starbolt 30% |
| L1 | Never heals, never guards | 0/200 | 200 | 0 | 14.3 | 14.3 | 71 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 74%, Starbolt 26% |
| L1 | Careful player | 198/200 | 2 | 0 | 33.2 | 33.2 | 147 | 50% | 215% | 296% | 133% | 1% | 5.3 | 9.1 | 40 | Jest Sparks 73%, Starbolt 22%, Bramble Cradle thorns 6% |
| L1 | Random tapper | 23/200 | 177 | 0 | 35.1 | 35.1 | 161 | 68% | 203% | 242% | 164% | 92% | 5.4 | 9.5 | 5 | Jest Sparks 63%, Blade (glance or strike) 16%, Starbolt 15% |
| L1 | Runner | 0/200 | 200 | 0 | 15.2 | 15.2 | 77 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 30% |
| L2 | Card-follower | 200/200 | 0 | 0 | 20 | 20 | 90 | 62% | 138% | 162% | 113% | 2% | 2.2 | 2.2 | 40 | Jest Sparks 81%, Starbolt 16%, Bramble Cradle thorns 3% |
| L2 | Blade masher | 0/200 | 200 | 0 | 17.7 | 17.7 | 75 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L2 | One-spell player | 0/200 | 200 | 0 | 17.4 | 17.4 | 87 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 73%, Starbolt 27% |
| L2 | Never heals, never guards | 51/200 | 149 | 0 | 15.3 | 15.3 | 75 | 94% | 99% | 99% | 99% | 91% | 0 | 0 | 10 | Jest Sparks 77%, Starbolt 23% |
| L2 | Careful player | 200/200 | 0 | 0 | 27.1 | 27.1 | 120 | 45% | 166% | 223% | 108% | 0% | 4.2 | 7.1 | 40 | Jest Sparks 75%, Starbolt 21%, Bramble Cradle thorns 5% |
| L2 | Random tapper | 87/200 | 113 | 0 | 39.3 | 39.3 | 179 | NaN% | NaN% | NaN% | NaN% | 70% | 7.2 | 9.1 | 17 | Jest Sparks 38%, Gale Knot 36%, Starbolt 12% |
| L2 | Runner | 0/200 | 200 | 0 | 17 | 17 | 86 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 73%, Starbolt 27% |
| L3 | Card-follower | 200/200 | 0 | 0 | 20 | 20 | 90 | 61% | 138% | 165% | 111% | 2% | 2.2 | 2.2 | 40 | Jest Sparks 76%, Starbolt 19%, Bramble Cradle thorns 5% |
| L3 | Blade masher | 0/200 | 200 | 0 | 17.2 | 17.2 | 73 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3 | One-spell player | 0/200 | 200 | 0 | 17.1 | 17.1 | 86 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, Starbolt 30% |
| L3 | Never heals, never guards | 56/200 | 144 | 0 | 15.1 | 15.1 | 74 | 95% | 99% | 99% | 98% | 91% | 0 | 0 | 11 | Jest Sparks 76%, Starbolt 24% |
| L3 | Careful player | 200/200 | 0 | 0 | 26.9 | 26.9 | 119 | 46% | 165% | 221% | 108% | 0% | 4 | 7.1 | 40 | Jest Sparks 70%, Starbolt 23%, Bramble Cradle thorns 7% |
| L3 | Random tapper | 97/200 | 103 | 0 | 36.7 | 36.7 | 166 | NaN% | NaN% | NaN% | NaN% | 61% | 6.4 | 8.3 | 19 | Gale Knot 34%, Jest Sparks 33%, Blade (glance or strike) 14% |
| L3 | Runner | 0/200 | 200 | 0 | 17.2 | 17.2 | 86 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 29% |
| L3best | Card-follower | 196/200 | 4 | 0 | 16.5 | 16.5 | 74 | 57% | 121% | 144% | 99% | 7% | 1.9 | 2.5 | 39 | Jest Sparks 80%, Starbolt 15%, Bramble Cradle thorns 5% |
| L3best | Blade masher | 0/200 | 200 | 0 | 15.2 | 15.2 | 66 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3best | One-spell player | 0/200 | 200 | 0 | 15.2 | 15.2 | 78 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 74%, Starbolt 26% |
| L3best | Never heals, never guards | 178/200 | 22 | 0 | 12.1 | 12.1 | 58 | 84% | 86% | 92% | 79% | 74% | 0 | 0 | 36 | Jest Sparks 73%, Starbolt 27% |
| L3best | Careful player | 200/200 | 0 | 0 | 20.4 | 20.4 | 90 | 45% | 131% | 179% | 83% | 0% | 3 | 5.4 | 40 | Jest Sparks 70%, Emberleaf 24%, Bramble Cradle thorns 6% |
| L3best | Random tapper | 27/200 | 173 | 0 | 24.7 | 24.7 | 120 | 73% | 160% | 177% | 144% | 91% | 2.5 | 4.2 | 5 | Jest Sparks 28%, Rootsnare 26%, Gale Knot 21% |
| L3best | Runner | 0/200 | 200 | 0 | 15.2 | 15.2 | 78 | -% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 74%, Starbolt 27% |

