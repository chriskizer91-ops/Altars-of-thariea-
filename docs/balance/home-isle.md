# Home Isle: the fights, as the virtual play testers found them

To make this report again (about 10 seconds): `node tests/home-isle/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/home-isle/playtest.mjs --check`.

Made 2026-12-12 02:01 UTC. 196 kinds of fight (7 fights x 4 kits x 7 testers), 200 fights each, each with its own luck, played in 20 s through the same rules file the page uses (`game/home-isle/fight_rules.js`). **Targets: 122 of 122 met.**

## In plain words

- **Too easy:** 1 snarl at L1: even the Blade masher always wins and is at worst 7% down; 1 snarl at L2: even the Blade masher always wins and is at worst 6% down; 1 snarl at L3: even the Blade masher always wins and is at worst 3% down; 1 snarl at L3best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L3: even the Blade masher always wins and is at worst 14% down; 2 snarls at L3best: even the Blade masher always wins and is at worst 7% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all. Two snarls get easy at level 3 because Kore's Briar Sickle and the altar's strength arrive.)
- **Too hard:** the wraith at L1 (before the shortest way reaches it): the careful player wins only 40%.
- **Decided by luck:** Blight Wraith, Hard at L2: the card-follower, playing the same way every time, wins 60%: luck decides; Blight Wraith, Hard at L3: the card-follower, playing the same way every time, wins 62%: luck decides; Blight Wraith, Hard at L3best: the card-follower, playing the same way every time, wins 64%: luck decides; Blight Wraith, Crazy at L1: the card-follower, playing the same way every time, wins 22%: luck decides; Blight Wraith, Crazy at L2: the card-follower, playing the same way every time, wins 26%: luck decides; Blight Wraith, Crazy at L3: the card-follower, playing the same way every time, wins 23%: luck decides; Blight Wraith, Crazy at L3best: the card-follower, playing the same way every time, wins 27%: luck decides.
- **Pointless spells:** never the best choice in a fight here, whatever the foe: Kore's Gale Knot at L2 (84 to a snarl, 70 to the wraith, against her Jest Sparks's 126 and 84); Kore's Gale Knot at L3 (84 to a snarl, 70 to the wraith, against her Jest Sparks's 126 and 84); Io's Starbolt at L3best (58 to a snarl, 48 to the wraith, against her Emberleaf's 68 and 59); Io's Rootsnare at L3best (48 to a snarl, 39 to the wraith, against her Emberleaf's 68 and 59); Io's Tidewhisper at L3best (67 to a snarl, 58 to the wraith, against her Emberleaf's 68 and 59); Kore's Gale Knot at L3best (117 to a snarl, 97 to the wraith, against her Jest Sparks's 172 and 115); Kore's Rootsnare at L3best (96 to a snarl, 76 to the wraith, against her Jest Sparks's 172 and 115). Never cast by the card-follower or the careful player: Gale Knot, Rootsnare, Tidewhisper. Better than her own bolt: Io's Emberleaf at L3best (68 to a snarl against Starbolt's 58); Io's Tidewhisper at L3best (67 to a snarl against Starbolt's 58). (Damage per cast, averaged over 200 casts, with that kit: the "What each spell does" table below. No foe on Home Isle is weak or strong to an element.)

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
- **L3best**: every place visited and every find taken and worn, at level 3, just before the great altar, with the altar set for strength in a fight (of every piece she carries, the set that gives the witches the most light, guard, magic and strength) (minute 32.3 of the pace model). Level 3, 420 XP. Altar: Potion bottle, Moonstones, Briar crowns, Little crescent knives, Galaxy jar, 3 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Starbolt, Moonwell, Bramble Cradle, Emberleaf, Lunar Mend, Rootsnare, Tidewhisper; Kore Jest Sparks, Mirage, Gale Knot, Rootsnare. Light: Io 106, Kore 146; Guard: Io 2, Kore 3.

## The testers (tests/home-isle/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against the wraith, Blade when a thread frays, Lunar Mend when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and Blade on a frayed thread, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned the wraith's rhythm (it sweeps every third turn, every second on Hard and Crazy) and the size of its blows (the numbers she has seen): heals when a witch is under 55, and also when the next blow could take a witch to the ground; before a sweep Io raises Bramble Cradle if its thorns are not up, and Kore Mirage if she is under 70 and has none; Blade on a frayed thread; otherwise her strongest spell at the weakest foe.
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
- MET (3 of 3): No fight is unwinnable at the level a player reaches it by the shortest way (snarls from the start; the wraith at level 3): the careful player wins it at least half the time.
- MET (2 of 2): Wraith on Easy: the careful player always wins, at worst about 25 to 45% down.
- MET (2 of 2): Wraith on Easy: the card-follower always wins, at worst about 25 to 55% down.
- MET (4 of 4): Wraith on Easy: the player who never heals wins most of the time; even the random tapper usually wins.
- MET (4 of 4): Wraith on Medium: the card-follower and the careful player always win, at worst about 45 to 65% down.
- MET (1 of 1): Wraith on Medium: the player who never heals mostly loses.
- MET (2 of 2): Wraith on Medium: the random tapper wins less than about 1 in 4.
- MET (1 of 1): Wraith on Hard: the careful player wins at least about 2 in 3 with the typical kit, and about 85% with the best kit.
- MET (1 of 1): (the same with the best kit: about 85%)
- MET (1 of 1): Wraith on Hard: the card-follower wins only about half to three quarters of the time.
- MET (4 of 4): Wraith on Hard: the player who never heals and the random tapper essentially never win.
- MET (1 of 1): Wraith on Crazy, typical kit: the careful player wins only about 1 in 5.
- MET (1 of 1): Wraith on Crazy, best kit: noticeably more wins than with the typical kit, at least 10 in 100 more (exploring matters).
- MET (2 of 2): Wraith on Crazy: the card-follower wins rarely (under about 1 in 3).
- MET (8 of 8): Wraith, every setting: the Blade masher never wins.
- MET (56 of 56): Wraith, every setting: nobody wins it in fewer than about 8 turns.

## What I changed to meet the targets

- `game/home-isle/fights.json` snarl.hit (a snarl's blow, before her Guard): 14 -> 16. With 14 the random tapper never lost to three snarls at level 1 (1 in 100); at 16 it sometimes does, and the card-follower is still at worst under 50% down against three.
- `game/home-isle/fights.json` wraith.hit (its blow on one witch): 32 -> 34. With 32 the player who never heals or guards still won 44% at level 3 (target: at most 40%); at 34 that falls under 40% while the careful player and the card-follower still always win.
- `game/shared/rules/bosses.json` the Blight Wraith on Easy (new): blow, sweep, sweep every, bar, strikes back, mends: (one setting: 34, 20, 3rd turn, 3.6 s, no, 0) -> 22, 14, 3rd, 3.8 s, no, 0. Easy's targets: the careful player 41% down at worst, the player who never heals still wins, the random tapper wins 92% (typical kit).
- `game/shared/rules/bosses.json` Medium (the default): (34, 20, 3rd, 3.6 s) -> 42, 25, 3rd, 3.6 s, no, 0. The coordinator's trial numbers: card-follower and careful always win about half down; never-heals 0 of 200; random tapper 17%.
- `game/shared/rules/bosses.json` Hard: - -> 48, 32, every 2nd turn, 3.4 s, strikes back when a thread snaps, 0. Careful 71% (typical) and 88% (best kit); card-follower 62%; never-heals and random essentially 0.
- `game/shared/rules/bosses.json` Crazy: - -> 60, 42, every 2nd turn, 3.0 s, strikes back, 0. Careful 1 in 6 with the typical kit and 1 in 3 with the best (exploring matters); the players who never heal or guard 0.
- `tests/home-isle/testers.js` the careful player: heals under 55; guards before every sweep -> also heals before a sweep that could take a witch down (she has seen its blows); does not raise a guard that is already up. On Hard and Crazy the sweep comes every second turn: the old rule spent every turn guarding.
- `game/home-isle/fight_rules.js` a heal the rules refuse: gave no number (the light became NaN: the report's 'NaN%') -> heals 0. The random tapper's Moonwell after a witch had fainted.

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
| L3best | Io | Starbolt | Moon | 58 | 48 |
| L3best | Io | Emberleaf | Ember | 68 | 59 |
| L3best | Io | Rootsnare | Root | 48 | 39 |
| L3best | Io | Tidewhisper | Tide | 67 | 58 |
| L3best | Kore | Jest Sparks | Hollow | 172 | 115 |
| L3best | Kore | Gale Knot | Gale | 117 | 97 |
| L3best | Kore | Rootsnare | Root | 96 | 76 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 6% | 6% | 8% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| L1 | Blade masher | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 7% | 7% | 8% | 6% | 0% | 0 | 0 | 8 | Blade (glance or strike) 100% |
| L1 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 14 | 6% | 6% | 7% | 6% | 0% | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| L1 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 14 | 6% | 6% | 8% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 75%, Starbolt 25% |
| L1 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 15 | 7% | 7% | 8% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 74%, Starbolt 26% |
| L1 | Random tapper | 102/200 | 0 | 98 | 4.8 | 4.8 | 17 | 9% | 8% | 11% | 5% | 0% | 0.7 | 1.1 | 4 | Jest Sparks 47%, Blade (glance or strike) 42%, Starbolt 10% |
| L1 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 3% | 2% | 0% | 0 | 0 | 0 |  |
| L2 | Card-follower | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 6% | 6% | 0% | 0 | 0 | 8 | Jest Sparks 74%, Starbolt 26% |
| L2 | Blade masher | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 6% | 6% | 7% | 6% | 0% | 0 | 0 | 8 | Blade (glance or strike) 100% |
| L2 | One-spell player | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 74%, Starbolt 26% |
| L2 | Never heals, never guards | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 74%, Starbolt 26% |
| L2 | Careful player | 200/200 | 0 | 0 | 3 | 3 | 14 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 74%, Starbolt 26% |
| L2 | Random tapper | 124/200 | 0 | 76 | 4.5 | 4.5 | 17 | 8% | 8% | 11% | 5% | 0% | 0.6 | 0.9 | 5 | Jest Sparks 36%, Blade (glance or strike) 28%, Gale Knot 25% |
| L2 | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 2% | 2% | 2% | 0% | 0 | 0 | 0 |  |
| L3 | Card-follower | 200/200 | 0 | 0 | 2.5 | 2.5 | 11 | 3% | 3% | 3% | 3% | 0% | 0 | 0 | 8 | Jest Sparks 72%, Starbolt 28% |
| L3 | Blade masher | 200/200 | 0 | 0 | 2.5 | 2.5 | 9 | 3% | 3% | 3% | 3% | 0% | 0 | 0 | 8 | Blade (glance or strike) 100% |
| L3 | One-spell player | 200/200 | 0 | 0 | 2.5 | 2.5 | 11 | 3% | 3% | 3% | 3% | 0% | 0 | 0 | 8 | Jest Sparks 72%, Starbolt 28% |
| L3 | Never heals, never guards | 200/200 | 0 | 0 | 2.5 | 2.5 | 11 | 3% | 3% | 4% | 2% | 0% | 0 | 0 | 8 | Jest Sparks 72%, Starbolt 28% |
| L3 | Careful player | 200/200 | 0 | 0 | 2.5 | 2.5 | 11 | 3% | 3% | 3% | 3% | 0% | 0 | 0 | 8 | Jest Sparks 72%, Starbolt 28% |
| L3 | Random tapper | 130/200 | 0 | 70 | 3.7 | 3.7 | 13 | 6% | 5% | 7% | 4% | 0% | 0.5 | 0.7 | 5 | Blade (glance or strike) 43%, Jest Sparks 31%, Gale Knot 17% |
| L3 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 3% | 1% | 0% | 0 | 0 | 0 |  |
| L3best | Card-follower | 200/200 | 0 | 0 | 1.9 | 1.9 | 7 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Jest Sparks 84%, Starbolt 16% |
| L3best | Blade masher | 200/200 | 0 | 0 | 2.1 | 2.1 | 6 | 0% | 0% | 1% | 0% | 0% | 0 | 0 | 8 | Blade (glance or strike) 100% |
| L3best | One-spell player | 200/200 | 0 | 0 | 1.9 | 1.9 | 7 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Jest Sparks 83%, Starbolt 17% |
| L3best | Never heals, never guards | 200/200 | 0 | 0 | 2 | 2 | 8 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Jest Sparks 82%, Starbolt 18% |
| L3best | Careful player | 200/200 | 0 | 0 | 1.9 | 1.9 | 7 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Jest Sparks 83%, Emberleaf 17% |
| L3best | Random tapper | 152/200 | 0 | 48 | 3 | 3 | 11 | 4% | 4% | 5% | 3% | 0% | 0.3 | 0.4 | 6 | Blade (glance or strike) 33%, Jest Sparks 22%, Rootsnare 18% |
| L3best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 2% | 2% | 1% | 0% | 0 | 0 | 0 |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.3 | 32 | 23% | 23% | 27% | 19% | 0% | 0 | 0 | 16 | Jest Sparks 70%, Starbolt 31% |
| L1 | Blade masher | 200/200 | 0 | 0 | 8.2 | 12.3 | 30 | 26% | 26% | 30% | 23% | 0% | 0 | 0 | 16 | Blade (glance or strike) 100% |
| L1 | One-spell player | 200/200 | 0 | 0 | 7 | 10.2 | 32 | 23% | 23% | 27% | 18% | 0% | 0 | 0 | 16 | Jest Sparks 70%, Starbolt 30% |
| L1 | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.3 | 32 | 22% | 22% | 25% | 20% | 0% | 0 | 0 | 16 | Jest Sparks 70%, Starbolt 31% |
| L1 | Careful player | 200/200 | 0 | 0 | 7 | 10.3 | 32 | 22% | 22% | 25% | 19% | 0% | 0 | 0 | 16 | Jest Sparks 70%, Starbolt 30% |
| L1 | Random tapper | 43/200 | 0 | 157 | 7.4 | 9.9 | 29 | 28% | 26% | 35% | 16% | 1% | 1.1 | 1.6 | 5 | Jest Sparks 46%, Blade (glance or strike) 42%, Starbolt 10% |
| L1 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 5% | 5% | 5% | 0% | 0 | 0 | 0 |  |
| L2 | Card-follower | 200/200 | 0 | 0 | 5.9 | 8.9 | 26 | 18% | 18% | 22% | 15% | 0% | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L2 | Blade masher | 200/200 | 0 | 0 | 8.1 | 12.2 | 29 | 24% | 24% | 28% | 20% | 0% | 0 | 0 | 16 | Blade (glance or strike) 100% |
| L2 | One-spell player | 200/200 | 0 | 0 | 5.9 | 8.9 | 26 | 18% | 18% | 22% | 15% | 0% | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L2 | Never heals, never guards | 200/200 | 0 | 0 | 5.9 | 8.9 | 26 | 18% | 18% | 22% | 15% | 0% | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L2 | Careful player | 200/200 | 0 | 0 | 5.9 | 8.9 | 26 | 19% | 19% | 23% | 14% | 0% | 0 | 0 | 16 | Jest Sparks 74%, Starbolt 26% |
| L2 | Random tapper | 58/200 | 0 | 142 | 6.8 | 9.1 | 27 | 25% | 23% | 30% | 15% | 1% | 1 | 1.4 | 6 | Jest Sparks 38%, Blade (glance or strike) 26%, Gale Knot 25% |
| L2 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 5% | 5% | 4% | 0% | 0 | 0 | 0 |  |
| L3 | Card-follower | 200/200 | 0 | 0 | 5 | 7.6 | 22 | 14% | 14% | 17% | 11% | 0% | 0 | 0 | 16 | Jest Sparks 73%, Starbolt 28% |
| L3 | Blade masher | 200/200 | 0 | 0 | 5 | 7.6 | 19 | 14% | 14% | 16% | 11% | 0% | 0 | 0 | 16 | Blade (glance or strike) 100% |
| L3 | One-spell player | 200/200 | 0 | 0 | 5 | 7.6 | 23 | 14% | 14% | 15% | 12% | 0% | 0 | 0 | 16 | Jest Sparks 73%, Starbolt 27% |
| L3 | Never heals, never guards | 200/200 | 0 | 0 | 5 | 7.5 | 22 | 13% | 13% | 16% | 11% | 0% | 0 | 0 | 16 | Jest Sparks 73%, Starbolt 27% |
| L3 | Careful player | 200/200 | 0 | 0 | 5 | 7.6 | 23 | 14% | 14% | 16% | 12% | 0% | 0 | 0 | 16 | Jest Sparks 72%, Starbolt 28% |
| L3 | Random tapper | 90/200 | 0 | 110 | 6.1 | 8.2 | 24 | 20% | 19% | 25% | 12% | 0% | 0.9 | 1.1 | 8 | Blade (glance or strike) 39%, Jest Sparks 30%, Gale Knot 21% |
| L3 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 4% | 3% | 0% | 0 | 0 | 0 |  |
| L3best | Card-follower | 200/200 | 0 | 0 | 3.8 | 5.7 | 16 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 16 | Jest Sparks 85%, Starbolt 15% |
| L3best | Blade masher | 200/200 | 0 | 0 | 4.1 | 6.1 | 14 | 7% | 7% | 7% | 6% | 0% | 0 | 0 | 16 | Blade (glance or strike) 100% |
| L3best | One-spell player | 200/200 | 0 | 0 | 3.9 | 5.8 | 16 | 6% | 6% | 8% | 5% | 0% | 0 | 0 | 16 | Jest Sparks 84%, Starbolt 16% |
| L3best | Never heals, never guards | 200/200 | 0 | 0 | 3.9 | 5.8 | 16 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 16 | Jest Sparks 84%, Starbolt 16% |
| L3best | Careful player | 200/200 | 0 | 0 | 3.9 | 5.8 | 16 | 6% | 6% | 6% | 6% | 0% | 0 | 0 | 16 | Jest Sparks 82%, Emberleaf 18% |
| L3best | Random tapper | 118/200 | 0 | 82 | 5.7 | 8.1 | 23 | 18% | 17% | 22% | 12% | 0% | 0.7 | 0.8 | 11 | Blade (glance or strike) 29%, Jest Sparks 22%, Rootsnare 17% |
| L3best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 6% | 3% | 0% | 0 | 0 | 0 |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 51 | 48% | 48% | 55% | 41% | 2% | 0 | 0 | 24 | Jest Sparks 67%, Starbolt 33% |
| L1 | Blade masher | 200/200 | 0 | 0 | 12.3 | 20.4 | 48 | 56% | 56% | 66% | 46% | 6% | 0 | 0 | 24 | Blade (glance or strike) 100% |
| L1 | One-spell player | 200/200 | 0 | 0 | 11 | 18.1 | 51 | 48% | 48% | 57% | 40% | 2% | 0 | 0 | 24 | Jest Sparks 67%, Starbolt 33% |
| L1 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 51 | 49% | 49% | 59% | 39% | 4% | 0 | 0 | 24 | Jest Sparks 67%, Starbolt 33% |
| L1 | Careful player | 200/200 | 0 | 0 | 11 | 17.8 | 51 | 43% | 49% | 58% | 39% | 0% | 0.8 | 0 | 24 | Jest Sparks 72%, Starbolt 28% |
| L1 | Random tapper | 19/200 | 7 | 174 | 8 | 11.2 | 35 | 57% | 47% | 57% | 36% | 8% | 1.1 | 1.7 | 4 | Jest Sparks 44%, Blade (glance or strike) 43%, Starbolt 11% |
| L1 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 6% | 8% | 5% | 0% | 0 | 0 | 0 |  |
| L2 | Card-follower | 200/200 | 0 | 0 | 8.9 | 14.8 | 42 | 37% | 37% | 41% | 33% | 0% | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 26% |
| L2 | Blade masher | 200/200 | 0 | 0 | 12.3 | 20.5 | 48 | 53% | 53% | 62% | 45% | 1% | 0 | 0 | 24 | Blade (glance or strike) 100% |
| L2 | One-spell player | 200/200 | 0 | 0 | 8.9 | 14.7 | 42 | 37% | 37% | 41% | 32% | 0% | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 26% |
| L2 | Never heals, never guards | 200/200 | 0 | 0 | 8.9 | 14.8 | 42 | 38% | 38% | 44% | 31% | 0% | 0 | 0 | 24 | Jest Sparks 74%, Starbolt 26% |
| L2 | Careful player | 200/200 | 0 | 0 | 9.1 | 14.9 | 42 | 36% | 39% | 47% | 31% | 0% | 0.5 | 0 | 24 | Jest Sparks 77%, Starbolt 24% |
| L2 | Random tapper | 45/200 | 0 | 155 | 8.4 | 12.1 | 36 | 47% | 43% | 55% | 32% | 3% | 1.2 | 1.6 | 8 | Jest Sparks 34%, Blade (glance or strike) 30%, Gale Knot 24% |
| L2 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 6% | 8% | 5% | 0% | 0 | 0 | 0 |  |
| L3 | Card-follower | 200/200 | 0 | 0 | 7.3 | 12.2 | 34 | 29% | 29% | 34% | 23% | 0% | 0 | 0 | 24 | Jest Sparks 72%, Starbolt 28% |
| L3 | Blade masher | 200/200 | 0 | 0 | 7.5 | 12.5 | 29 | 30% | 30% | 35% | 25% | 0% | 0 | 0 | 24 | Blade (glance or strike) 100% |
| L3 | One-spell player | 200/200 | 0 | 0 | 7.5 | 12.5 | 35 | 30% | 30% | 34% | 26% | 0% | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 28% |
| L3 | Never heals, never guards | 200/200 | 0 | 0 | 7.5 | 12.5 | 35 | 30% | 31% | 37% | 24% | 0% | 0 | 0 | 24 | Jest Sparks 73%, Starbolt 28% |
| L3 | Careful player | 200/200 | 0 | 0 | 7.6 | 12.5 | 35 | 29% | 30% | 35% | 25% | 0% | 0.2 | 0 | 24 | Jest Sparks 73%, Starbolt 27% |
| L3 | Random tapper | 58/200 | 0 | 142 | 8.1 | 11.4 | 34 | 40% | 40% | 49% | 32% | 1% | 1.4 | 1.5 | 10 | Blade (glance or strike) 40%, Jest Sparks 31%, Gale Knot 19% |
| L3 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 4% | 5% | 4% | 0% | 0 | 0 | 0 |  |
| L3best | Card-follower | 200/200 | 0 | 0 | 5.8 | 9.6 | 26 | 18% | 18% | 21% | 16% | 0% | 0 | 0 | 24 | Jest Sparks 85%, Starbolt 16% |
| L3best | Blade masher | 200/200 | 0 | 0 | 6.1 | 10.2 | 22 | 19% | 19% | 23% | 16% | 0% | 0 | 0 | 24 | Blade (glance or strike) 100% |
| L3best | One-spell player | 200/200 | 0 | 0 | 5.8 | 9.6 | 26 | 18% | 18% | 21% | 15% | 0% | 0 | 0 | 24 | Jest Sparks 85%, Starbolt 15% |
| L3best | Never heals, never guards | 200/200 | 0 | 0 | 5.7 | 9.6 | 26 | 18% | 18% | 21% | 15% | 0% | 0 | 0 | 24 | Jest Sparks 86%, Starbolt 14% |
| L3best | Careful player | 200/200 | 0 | 0 | 5.8 | 9.6 | 26 | 18% | 18% | 21% | 15% | 0% | 0 | 0 | 24 | Jest Sparks 85%, Emberleaf 15% |
| L3best | Random tapper | 96/200 | 0 | 104 | 7.6 | 11.3 | 33 | 37% | 35% | 44% | 27% | 2% | 0.8 | 1.2 | 14 | Blade (glance or strike) 29%, Jest Sparks 21%, Rootsnare 17% |
| L3best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 7% | 4% | 0% | 0 | 0 | 0 |  |

## Blight Wraith, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 200/200 | 0 | 0 | 24 | 24 | 108 | 55% | 112% | 135% | 90% | 0% | 1.7 | 2.5 | 40 | Jest Sparks 74%, Starbolt 23%, Bramble Cradle thorns 3% |
| L1 | Blade masher | 0/200 | 200 | 0 | 24.3 | 24.3 | 103 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L1 | One-spell player | 0/200 | 200 | 0 | 24.3 | 24.3 | 121 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, Starbolt 30% |
| L1 | Never heals, never guards | 197/200 | 3 | 0 | 19.9 | 19.9 | 95 | 91% | 91% | 94% | 89% | 84% | 0 | 0 | 39 | Jest Sparks 71%, Starbolt 29% |
| L1 | Careful player | 200/200 | 0 | 0 | 25.6 | 25.6 | 114 | 44% | 118% | 144% | 92% | 0% | 2.7 | 3.1 | 40 | Jest Sparks 72%, Starbolt 24%, Bramble Cradle thorns 3% |
| L1 | Random tapper | 157/200 | 43 | 0 | 58.2 | 58.2 | 251 | 58% | 226% | 303% | 148% | 40% | 10.5 | 16.1 | 31 | Jest Sparks 62%, Starbolt 17%, Blade (glance or strike) 17% |
| L1 | Runner | 0/200 | 200 | 0 | 24.4 | 24.4 | 121 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, Starbolt 30% |
| L2 | Card-follower | 200/200 | 0 | 0 | 20.4 | 20.4 | 91 | 51% | 89% | 105% | 72% | 0% | 1.2 | 2.2 | 40 | Jest Sparks 75%, Starbolt 24%, Bramble Cradle thorns 2% |
| L2 | Blade masher | 0/200 | 200 | 0 | 25.7 | 25.7 | 106 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L2 | One-spell player | 0/200 | 200 | 0 | 25.5 | 25.5 | 125 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 73%, Starbolt 28% |
| L2 | Never heals, never guards | 200/200 | 0 | 0 | 16.9 | 16.9 | 78 | 70% | 70% | 79% | 62% | 20% | 0 | 0 | 40 | Jest Sparks 76%, Starbolt 24% |
| L2 | Careful player | 200/200 | 0 | 0 | 20.9 | 20.9 | 93 | 41% | 88% | 106% | 70% | 0% | 1.9 | 2.8 | 40 | Jest Sparks 82%, Starbolt 16%, Bramble Cradle thorns 2% |
| L2 | Random tapper | 177/200 | 23 | 0 | 48.7 | 48.7 | 211 | 49% | 190% | 253% | 126% | 21% | 9.3 | 11.2 | 35 | Jest Sparks 40%, Gale Knot 34%, Starbolt 14% |
| L2 | Runner | 0/200 | 200 | 0 | 25.6 | 25.6 | 125 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 73%, Starbolt 27% |
| L3 | Card-follower | 200/200 | 0 | 0 | 19.1 | 19.1 | 85 | 50% | 81% | 97% | 66% | 0% | 1.1 | 2 | 40 | Jest Sparks 73%, Starbolt 25%, Bramble Cradle thorns 3% |
| L3 | Blade masher | 0/200 | 200 | 0 | 25.3 | 25.3 | 103 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3 | One-spell player | 0/200 | 200 | 0 | 25.5 | 25.5 | 125 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 72%, Starbolt 28% |
| L3 | Never heals, never guards | 200/200 | 0 | 0 | 16.8 | 16.8 | 77 | 69% | 69% | 77% | 62% | 16% | 0 | 0 | 40 | Jest Sparks 74%, Starbolt 26% |
| L3 | Careful player | 200/200 | 0 | 0 | 19.6 | 19.6 | 87 | 41% | 82% | 98% | 67% | 0% | 1.7 | 2.6 | 40 | Jest Sparks 78%, Starbolt 19%, Bramble Cradle thorns 4% |
| L3 | Random tapper | 183/200 | 17 | 0 | 44.4 | 44.4 | 192 | 49% | 172% | 230% | 115% | 18% | 8.4 | 10.1 | 37 | Jest Sparks 37%, Gale Knot 30%, Blade (glance or strike) 15% |
| L3 | Runner | 0/200 | 200 | 0 | 25.9 | 25.9 | 126 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 69%, Starbolt 31% |
| L3best | Card-follower | 200/200 | 0 | 0 | 17.5 | 17.5 | 78 | 50% | 74% | 84% | 63% | 0% | 1 | 1.8 | 40 | Jest Sparks 75%, Starbolt 23%, Bramble Cradle thorns 2% |
| L3best | Blade masher | 0/200 | 200 | 0 | 24.3 | 24.3 | 101 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3best | One-spell player | 0/200 | 200 | 0 | 25.7 | 25.7 | 125 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 29% |
| L3best | Never heals, never guards | 200/200 | 0 | 0 | 15.8 | 15.8 | 73 | 67% | 67% | 77% | 56% | 17% | 0 | 0 | 40 | Jest Sparks 72%, Starbolt 28% |
| L3best | Careful player | 200/200 | 0 | 0 | 16.6 | 16.6 | 73 | 39% | 68% | 82% | 54% | 0% | 1.3 | 2.3 | 40 | Jest Sparks 72%, Emberleaf 26%, Bramble Cradle thorns 3% |
| L3best | Random tapper | 129/200 | 71 | 0 | 38.4 | 38.4 | 175 | 60% | 152% | 185% | 119% | 47% | 4.3 | 6.7 | 26 | Jest Sparks 25%, Rootsnare 23%, Gale Knot 21% |
| L3best | Runner | 0/200 | 200 | 0 | 25.6 | 25.6 | 125 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 29% |

## Blight Wraith, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 177/200 | 23 | 0 | 26.7 | 26.7 | 120 | 58% | 244% | 283% | 205% | 21% | 4.4 | 3.9 | 35 | Jest Sparks 78%, Starbolt 14%, Bramble Cradle thorns 7% |
| L1 | Blade masher | 0/200 | 200 | 0 | 12.6 | 12.6 | 56 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L1 | One-spell player | 0/200 | 200 | 0 | 12.4 | 12.4 | 65 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, Starbolt 30% |
| L1 | Never heals, never guards | 0/200 | 200 | 0 | 11.6 | 11.6 | 60 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 72%, Starbolt 28% |
| L1 | Careful player | 176/200 | 24 | 0 | 26.7 | 26.7 | 122 | 57% | 234% | 276% | 193% | 21% | 4.6 | 3.1 | 35 | Jest Sparks 75%, Starbolt 21%, Bramble Cradle thorns 4% |
| L1 | Random tapper | 3/200 | 197 | 0 | 27.9 | 27.9 | 132 | 88% | 185% | 212% | 158% | 99% | 4.3 | 8.2 | 1 | Jest Sparks 64%, Blade (glance or strike) 16%, Starbolt 13% |
| L1 | Runner | 0/200 | 200 | 0 | 12.6 | 12.6 | 65 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, Starbolt 30% |
| L2 | Card-follower | 200/200 | 0 | 0 | 21.2 | 21.2 | 94 | 52% | 178% | 202% | 154% | 0% | 3.4 | 3 | 40 | Jest Sparks 82%, Starbolt 14%, Bramble Cradle thorns 4% |
| L2 | Blade masher | 0/200 | 200 | 0 | 14.2 | 14.2 | 60 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L2 | One-spell player | 0/200 | 200 | 0 | 13.7 | 13.7 | 69 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 75%, Starbolt 26% |
| L2 | Never heals, never guards | 0/200 | 200 | 0 | 12.7 | 12.7 | 62 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 77%, Starbolt 23% |
| L2 | Careful player | 200/200 | 0 | 0 | 21.6 | 21.6 | 97 | 52% | 178% | 212% | 144% | 0% | 3.7 | 2.3 | 40 | Jest Sparks 81%, Starbolt 17%, Bramble Cradle thorns 2% |
| L2 | Random tapper | 30/200 | 170 | 0 | 30.6 | 30.6 | 141 | 73% | 218% | 254% | 182% | 89% | 5.2 | 6.9 | 6 | Jest Sparks 40%, Gale Knot 34%, Starbolt 13% |
| L2 | Runner | 0/200 | 200 | 0 | 13.7 | 13.7 | 68 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 74%, Starbolt 26% |
| L3 | Card-follower | 200/200 | 0 | 0 | 21.2 | 21.2 | 95 | 51% | 180% | 209% | 151% | 0% | 3.4 | 3.1 | 40 | Jest Sparks 78%, Starbolt 15%, Bramble Cradle thorns 7% |
| L3 | Blade masher | 0/200 | 200 | 0 | 13.9 | 13.9 | 59 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3 | One-spell player | 0/200 | 200 | 0 | 13.7 | 13.7 | 69 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, Starbolt 30% |
| L3 | Never heals, never guards | 0/200 | 200 | 0 | 12.8 | 12.8 | 62 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 75%, Starbolt 26% |
| L3 | Careful player | 200/200 | 0 | 0 | 21.5 | 21.5 | 96 | 52% | 178% | 215% | 140% | 0% | 3.7 | 2.3 | 40 | Jest Sparks 78%, Starbolt 18%, Bramble Cradle thorns 4% |
| L3 | Random tapper | 34/200 | 166 | 0 | 29.2 | 29.2 | 135 | 75% | 206% | 239% | 173% | 89% | 4.8 | 6.6 | 7 | Jest Sparks 36%, Gale Knot 32%, Blade (glance or strike) 14% |
| L3 | Runner | 0/200 | 200 | 0 | 13.6 | 13.6 | 69 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, Starbolt 30% |
| L3best | Card-follower | 200/200 | 0 | 0 | 19.4 | 19.4 | 86 | 54% | 166% | 198% | 133% | 0% | 3.1 | 2.7 | 40 | Jest Sparks 78%, Starbolt 16%, Bramble Cradle thorns 6% |
| L3best | Blade masher | 0/200 | 200 | 0 | 13.9 | 13.9 | 59 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3best | One-spell player | 0/200 | 200 | 0 | 13.6 | 13.6 | 69 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 29% |
| L3best | Never heals, never guards | 1/200 | 199 | 0 | 12.5 | 12.5 | 61 | 92% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 75%, Starbolt 25% |
| L3best | Careful player | 200/200 | 0 | 0 | 18.1 | 18.1 | 81 | 52% | 149% | 179% | 119% | 0% | 3 | 2 | 40 | Jest Sparks 75%, Emberleaf 22%, Bramble Cradle thorns 3% |
| L3best | Random tapper | 9/200 | 191 | 0 | 22.4 | 22.4 | 108 | 81% | 159% | 175% | 142% | 97% | 2.4 | 3.6 | 2 | Jest Sparks 24%, Rootsnare 23%, Gale Knot 22% |
| L3best | Runner | 0/200 | 200 | 0 | 13.7 | 13.7 | 69 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 29% |

## Blight Wraith, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 20/200 | 180 | 0 | 17.1 | 17.1 | 91 | 74% | 258% | 354% | 163% | 93% | 3.7 | 2.8 | 4 | Jest Sparks 74%, Starbolt 15%, Bramble Cradle thorns 11% |
| L1 | Blade masher | 0/200 | 200 | 0 | 9.9 | 9.9 | 44 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L1 | One-spell player | 0/200 | 200 | 0 | 9.5 | 9.5 | 50 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 30% |
| L1 | Never heals, never guards | 0/200 | 200 | 0 | 8 | 8 | 44 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 75%, Starbolt 25% |
| L1 | Careful player | 79/200 | 121 | 0 | 27.4 | 27.4 | 130 | 67% | 329% | 397% | 261% | 73% | 5.2 | 6.5 | 16 | Jest Sparks 78%, Starbolt 16%, Bramble Cradle thorns 6% |
| L1 | Random tapper | 0/200 | 200 | 0 | 18.6 | 18.6 | 90 | - | 162% | 181% | 142% | 100% | 2.7 | 5.3 | 0 | Jest Sparks 65%, Blade (glance or strike) 14%, Starbolt 13% |
| L1 | Runner | 0/200 | 200 | 0 | 9.5 | 9.5 | 51 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, Starbolt 30% |
| L2 | Card-follower | 119/200 | 81 | 0 | 18.5 | 18.5 | 93 | 73% | 250% | 314% | 186% | 48% | 3.8 | 1.9 | 24 | Jest Sparks 81%, Starbolt 15%, Bramble Cradle thorns 4% |
| L2 | Blade masher | 0/200 | 200 | 0 | 11.2 | 11.2 | 50 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L2 | One-spell player | 0/200 | 200 | 0 | 10.8 | 10.8 | 57 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 74%, Starbolt 26% |
| L2 | Never heals, never guards | 0/200 | 200 | 0 | 8.6 | 8.6 | 46 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 78%, Starbolt 22% |
| L2 | Careful player | 153/200 | 47 | 0 | 20.9 | 20.9 | 99 | 62% | 263% | 305% | 221% | 28% | 4.5 | 2.9 | 31 | Jest Sparks 82%, Starbolt 15%, Bramble Cradle thorns 3% |
| L2 | Random tapper | 1/200 | 199 | 0 | 19.7 | 19.7 | 94 | 100% | 186% | 217% | 156% | 100% | 3.4 | 4.5 | 0 | Jest Sparks 40%, Gale Knot 35%, Starbolt 11% |
| L2 | Runner | 0/200 | 200 | 0 | 10.9 | 10.9 | 57 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 73%, Starbolt 27% |
| L3 | Card-follower | 124/200 | 76 | 0 | 19.1 | 19.1 | 96 | 73% | 261% | 328% | 194% | 46% | 4 | 2 | 25 | Jest Sparks 77%, Starbolt 17%, Bramble Cradle thorns 7% |
| L3 | Blade masher | 0/200 | 200 | 0 | 10.7 | 10.7 | 48 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3 | One-spell player | 0/200 | 200 | 0 | 10.7 | 10.7 | 56 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 29% |
| L3 | Never heals, never guards | 0/200 | 200 | 0 | 8.6 | 8.6 | 46 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 76%, Starbolt 24% |
| L3 | Careful player | 142/200 | 58 | 0 | 20.8 | 20.8 | 98 | 61% | 262% | 298% | 225% | 33% | 4.5 | 2.9 | 28 | Jest Sparks 80%, Starbolt 15%, Bramble Cradle thorns 4% |
| L3 | Random tapper | 3/200 | 197 | 0 | 19.5 | 19.5 | 94 | 85% | 190% | 217% | 163% | 99% | 3.5 | 4.2 | 1 | Jest Sparks 38%, Gale Knot 30%, Blade (glance or strike) 14% |
| L3 | Runner | 0/200 | 200 | 0 | 10.7 | 10.7 | 57 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 69%, Starbolt 31% |
| L3best | Card-follower | 128/200 | 72 | 0 | 16.5 | 16.5 | 83 | 73% | 227% | 273% | 182% | 45% | 3.2 | 1.8 | 26 | Jest Sparks 80%, Starbolt 14%, Bramble Cradle thorns 6% |
| L3best | Blade masher | 0/200 | 200 | 0 | 10.6 | 10.6 | 47 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3best | One-spell player | 0/200 | 200 | 0 | 10.8 | 10.8 | 57 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 29% |
| L3best | Never heals, never guards | 0/200 | 200 | 0 | 8.4 | 8.4 | 45 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 76%, Starbolt 24% |
| L3best | Careful player | 176/200 | 24 | 0 | 19.9 | 19.9 | 93 | 59% | 253% | 284% | 222% | 24% | 4.8 | 3.1 | 35 | Jest Sparks 81%, Emberleaf 13%, Bramble Cradle thorns 7% |
| L3best | Random tapper | 0/200 | 200 | 0 | 14.6 | 14.6 | 73 | - | 143% | 154% | 131% | 100% | 1.7 | 2.4 | 0 | Jest Sparks 26%, Rootsnare 23%, Gale Knot 22% |
| L3best | Runner | 0/200 | 200 | 0 | 10.7 | 10.7 | 57 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, Starbolt 30% |

## Blight Wraith, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 43/200 | 157 | 0 | 19.8 | 19.8 | 98 | 85% | 361% | 425% | 297% | 84% | 5.3 | 3.2 | 9 | Jest Sparks 82%, Bramble Cradle thorns 12%, Starbolt 6% |
| L1 | Blade masher | 0/200 | 200 | 0 | 9.2 | 9.2 | 41 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L1 | One-spell player | 0/200 | 200 | 0 | 8.3 | 8.3 | 46 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, Starbolt 30% |
| L1 | Never heals, never guards | 0/200 | 200 | 0 | 7.5 | 7.5 | 42 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 73%, Starbolt 27% |
| L1 | Careful player | 129/200 | 49 | 0 | 43.1 | 43.1 | 233 | 71% | 929% | 1471% | 387% | 36% | 22.5 | 6 | 26 | Jest Sparks 86%, Bramble Cradle thorns 8%, Starbolt 6% |
| L1 | Random tapper | 0/200 | 200 | 0 | 12.3 | 12.3 | 61 | - | 139% | 155% | 122% | 100% | 1.9 | 3.4 | 0 | Jest Sparks 64%, Blade (glance or strike) 14%, Starbolt 12% |
| L1 | Runner | 0/200 | 200 | 0 | 8.3 | 8.3 | 46 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 29% |
| L2 | Card-follower | 51/200 | 149 | 0 | 14.9 | 14.9 | 78 | 85% | 266% | 328% | 204% | 83% | 3.1 | 3 | 10 | Jest Sparks 80%, Starbolt 10%, Bramble Cradle thorns 9% |
| L2 | Blade masher | 0/200 | 200 | 0 | 8.6 | 8.6 | 38 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L2 | One-spell player | 0/200 | 200 | 0 | 7.9 | 7.9 | 42 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 74%, Starbolt 26% |
| L2 | Never heals, never guards | 0/200 | 200 | 0 | 7 | 7 | 39 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 76%, Starbolt 24% |
| L2 | Careful player | 37/200 | 163 | 0 | 18.2 | 18.2 | 90 | 77% | 290% | 347% | 233% | 83% | 4 | 3.3 | 7 | Jest Sparks 80%, Starbolt 16%, Bramble Cradle thorns 4% |
| L2 | Random tapper | 0/200 | 200 | 0 | 11.9 | 11.9 | 60 | - | 144% | 157% | 131% | 100% | 1.9 | 2.8 | 0 | Jest Sparks 43%, Gale Knot 33%, Starbolt 10% |
| L2 | Runner | 0/200 | 200 | 0 | 7.9 | 7.9 | 42 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 73%, Starbolt 27% |
| L3 | Card-follower | 45/200 | 155 | 0 | 15 | 15 | 78 | 85% | 268% | 328% | 208% | 85% | 3.1 | 3 | 9 | Jest Sparks 73%, Bramble Cradle thorns 15%, Starbolt 12% |
| L3 | Blade masher | 0/200 | 200 | 0 | 8.5 | 8.5 | 38 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3 | One-spell player | 0/200 | 200 | 0 | 7.9 | 7.9 | 42 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 72%, Starbolt 28% |
| L3 | Never heals, never guards | 0/200 | 200 | 0 | 7 | 7 | 39 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 74%, Starbolt 26% |
| L3 | Careful player | 35/200 | 165 | 0 | 16.4 | 16.4 | 83 | 73% | 260% | 319% | 201% | 83% | 3.6 | 3.1 | 7 | Jest Sparks 75%, Starbolt 17%, Bramble Cradle thorns 8% |
| L3 | Random tapper | 0/200 | 200 | 0 | 11.6 | 11.6 | 58 | - | 141% | 156% | 125% | 100% | 1.9 | 2.8 | 0 | Jest Sparks 35%, Gale Knot 31%, Blade (glance or strike) 14% |
| L3 | Runner | 0/200 | 200 | 0 | 7.9 | 7.9 | 43 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 29% |
| L3best | Card-follower | 54/200 | 146 | 0 | 15.3 | 15.3 | 79 | 85% | 271% | 319% | 223% | 82% | 3.2 | 3 | 11 | Jest Sparks 74%, Bramble Cradle thorns 14%, Starbolt 12% |
| L3best | Blade masher | 0/200 | 200 | 0 | 8.4 | 8.4 | 37 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3best | One-spell player | 0/200 | 200 | 0 | 7.8 | 7.8 | 42 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 29% |
| L3best | Never heals, never guards | 0/200 | 200 | 0 | 6.9 | 6.9 | 37 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, Starbolt 30% |
| L3best | Careful player | 65/200 | 135 | 0 | 16.4 | 16.4 | 82 | 74% | 265% | 321% | 209% | 73% | 3.8 | 2.9 | 13 | Jest Sparks 74%, Emberleaf 20%, Bramble Cradle thorns 6% |
| L3best | Random tapper | 0/200 | 200 | 0 | 10.3 | 10.3 | 53 | - | 127% | 134% | 120% | 100% | 1.1 | 1.7 | 0 | Jest Sparks 26%, Rootsnare 21%, Gale Knot 18% |
| L3best | Runner | 0/200 | 200 | 0 | 7.8 | 7.8 | 42 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, Starbolt 29% |

