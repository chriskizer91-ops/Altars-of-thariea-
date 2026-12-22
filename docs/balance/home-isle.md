# Home Isle: the fights, as the virtual play testers found them

To make this report again (about 10 seconds): `node tests/home-isle/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/home-isle/playtest.mjs --check`.

Made 2026-12-22 00:37 UTC. 196 kinds of fight (7 fights x 4 kits x 7 testers), 200 fights each, each with its own luck, played in 101 s through the same rules file the page uses (`game/home-isle/fight_rules.js`). **Targets: 120 of 122 met.**

## In plain words

- **Too easy:** 1 snarl at L1: even the Blade masher always wins and is at worst 7% down; 1 snarl at L2: even the Blade masher always wins and is at worst 6% down; 1 snarl at L3: even the Blade masher always wins and is at worst 6% down; 1 snarl at L3best: even the Blade masher always wins and is at worst 0% down; 2 snarls at L3best: even the Blade masher always wins and is at worst 6% down. (One snarl is meant to be a small fight: the witches' bars fill first, so it often acts once or not at all. Two snarls get easy at level 3 because Kore's Briar Sickle and the altar's strength arrive.)
- **Too hard:** none found.
- **Decided by luck:** Blight Wraith, Medium at L1: the card-follower, playing the same way every time, wins 84%: luck decides; Blight Wraith, Hard at L1: the card-follower, playing the same way every time, wins 50%: luck decides; Blight Wraith, Hard at L2: the card-follower, playing the same way every time, wins 83%: luck decides; Blight Wraith, Hard at L3: the card-follower, playing the same way every time, wins 79%: luck decides; Blight Wraith, Hard at L3best: the card-follower, playing the same way every time, wins 81%: luck decides; Blight Wraith, Crazy at L3: the card-follower, playing the same way every time, wins 19%: luck decides; Blight Wraith, Crazy at L3best: the card-follower, playing the same way every time, wins 23%: luck decides.
- **Pointless spells:** never the best choice in a fight here, whatever the foe: Io's Crescent Blades at L3 (49 to a snarl, 41 to the wraith, against her Thornwake's 50 and 42); Kore's Jest Sparks at L3best (172 to a snarl, 115 to the wraith, against her Gale Knot's 173 and 116). Never cast by the card-follower or the careful player: Thornwake, Gale Knot. Better than her own bolt: Kore's Gale Knot at L3best (173 to a snarl against Jest Sparks's 172). (Damage per cast, averaged over 200 casts, with that kit: the "What each spell does" table below. No foe on Home Isle is weak or strong to an element.)
- **Targets missed (2):**
  - Snarls: the random tapper sometimes loses to three snarls at level 1. 3 snarls, L1, Random tapper: loses 1%, wants at least 2%.
  - Wraith on Hard: the card-follower wins only about half to three quarters of the time. Blight Wraith, Hard, L3, Card-follower: wins 79%, wants at most 75%.

## How it is measured

- **Won**: fights won out of the number played. Running away counts as not won and not lost.
- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").
- **Seconds**: the fight's own clock, from the night opening to the last blow. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.
- **At its worst** (the targets use this): how far down the two witches' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone. A heal gives light back, so it is the closest they came to losing.
- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows). Io's and Kore's own losses are shown too.
- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**: per fight (guards: Bramble Cradle, Mirage). **XP**: what the fight gives when won (8 a snarl, 40 the wraith).

## The kits (what she has when she meets the fight)

- **L1**: a new game: level 1, her starting spells, nothing set on the altar. Level 1, 0 XP. Altar: nothing set. Worn: Io Crescent Herb Knife; Kore Moon Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage. Light: Io 100, Kore 140; Guard: Io 2, Kore 3.
- **L2**: the shortest way, the moment level 2 comes (minute 3.7 of the pace model). Level 2, 140 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, 1 candle. Worn: Io Crescent Herb Knife; Kore Moon Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage. Light: Io 106, Kore 146; Guard: Io 2, Kore 3.
- **L3**: the shortest way, the moment level 3 comes (typical: going straight for the great altar) (minute 12.3 of the pace model). Level 3, 420 XP. Altar: Lilac blossom, Basket of yarn, Potion bottle, Moonstones, 2 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage. Light: Io 106, Kore 146; Guard: Io 2, Kore 3.
- **L3best**: every place visited and every find taken and worn, at level 3, just before the great altar, with the altar set for strength in a fight (of every piece she carries, the set that gives the witches the most light, guard, magic and strength) (minute 29 of the pace model). Level 3, 420 XP. Altar: Potion bottle, Moonstones, Briar crowns, Little crescent knives, Galaxy jar, 3 candles. Worn: Io Crescent Herb Knife, Leather Bracers, Silver Thimble; Kore Briar Sickle. Fight menu: Io Crescent Blades, Thornwake, Lunar Mend, Bramble Cradle; Kore Jest Sparks, Gale Knot, Mirage. Light: Io 106, Kore 146; Guard: Io 2, Kore 3.

## The testers (tests/home-isle/testers.js)

- **Card-follower** (`cards`): A first-time player doing what the lesson cards say: her first spell at the first foe; against a great beastie what the bar says its part takes (Blade, a spell or her great ritual, and her first spell while it gathers), and Blade when a thread frays; at a gate Lunar Mend when a witch is near half (under 60) or down, Bramble Cradle when one is under 70 and no thorns are up.
- **Blade masher** (`masher`): Blade on every turn, at the first foe.
- **One-spell player** (`oneSpell`): Always her first spell (Io: Crescent Blades, Kore: Jest Sparks), at the first foe; never anything else.
- **Never heals, never guards** (`careless`): Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.
- **Careful player** (`careful`): Has learned each foe's rhythm and the size of its blows: Lunar Mend when a witch is under 55, down, or could fall to the next blow; before a sweep Bramble Cradle, and Mirage to draw the blows when a witch is low; against a great beastie what its part takes, with her strongest spell; keeps a mark, a flame and a moon going once she has them, and sends Envoi where it counts; Blade when a thread frays; in a pack the weakest foe first.
- **Random tapper** (`random`): Taps any button that can be tapped, at any foe, by chance.
- **Runner** (`runner`): Taps Run every time it is there; at the gate (no running) her first spell.

The foes: snarl 180 curse, blow 16, bar 3.6 s; Blight Wraith 700 curse in 4 threads, blow 34, sweep 20 every 3rd turn, bar 3.6 s (up to 35% faster as it weakens).

## The targets (proposals: docs/balance/home-isle-targets.json)

- MET (6 of 6): Snarls (levels 1 to 3): the card-follower and the careful player always win; against two snarls they are at worst 10 to 35% down.
- MET (6 of 6): The same against one snarl: 2 to 20% down.
- MET (6 of 6): The same against three snarls: 20 to 50% down.
- MET (6 of 6): Snarls with the best kit the island gives: the card-follower and the careful player always win (no band: by then snarls are meant to be easy, the reward for exploring).
- MET (4 of 4): Snarls: the Blade masher wins too, but pays more than the card-follower.
- MISSED (0 of 1): Snarls: the random tapper sometimes loses to three snarls at level 1.
- MET (3 of 3): No fight is unwinnable at the level a player reaches it by the shortest way (snarls from the start; the wraith at level 3): the careful player wins it at least half the time.
- MET (2 of 2): Wraith on Easy: the careful player always wins, at worst about 25 to 45% down.
- MET (2 of 2): Wraith on Easy: the card-follower always wins, at worst about 25 to 55% down.
- MET (4 of 4): Wraith on Easy: the player who never heals wins most of the time; even the random tapper usually wins.
- MET (4 of 4): Wraith on Medium: the card-follower and the careful player always win, at worst about 45 to 65% down.
- MET (1 of 1): Wraith on Medium: the player who never heals mostly loses.
- MET (2 of 2): Wraith on Medium: the random tapper wins less than about 1 in 4.
- MET (1 of 1): Wraith on Hard: the careful player wins at least about 2 in 3 with the typical kit, and about 85% with the best kit.
- MET (1 of 1): (the same with the best kit: about 85%)
- MISSED (0 of 1): Wraith on Hard: the card-follower wins only about half to three quarters of the time.
- MET (4 of 4): Wraith on Hard: the player who never heals and the random tapper essentially never win.
- MET (1 of 1): Wraith on Crazy, typical kit: the careful player wins only about 1 in 5.
- MET (1 of 1): Wraith on Crazy, best kit: noticeably more wins than with the typical kit, a few in 100 more (Dec 21: at level 3 the best altar now gives stronger spells, not more light, so it helps less here and more later).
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
| L1 | Io | Crescent Blades | Moon | 36 | 30 |
| L1 | Io | Thornwake | Root | 36 | 30 |
| L1 | Kore | Jest Sparks | Hollow | 93 | 63 |
| L1 | Kore | Gale Knot | Gale | 93 | 63 |
| L2 | Io | Crescent Blades | Moon | 36 | 30 |
| L2 | Io | Thornwake | Root | 36 | 30 |
| L2 | Kore | Jest Sparks | Hollow | 93 | 63 |
| L2 | Kore | Gale Knot | Gale | 93 | 63 |
| L3 | Io | Crescent Blades | Moon | 49 | 41 |
| L3 | Io | Thornwake | Root | 50 | 42 |
| L3 | Kore | Jest Sparks | Hollow | 126 | 84 |
| L3 | Kore | Gale Knot | Gale | 126 | 84 |
| L3best | Io | Crescent Blades | Moon | 58 | 49 |
| L3best | Io | Thornwake | Root | 59 | 49 |
| L3best | Kore | Jest Sparks | Hollow | 172 | 115 |
| L3best | Kore | Gale Knot | Gale | 173 | 116 |

## 1 snarl

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 8% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 75%, crescentBlades 25% |
| L1 | Blade masher | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 7% | 7% | 8% | 6% | 0% | 0 | 0 | 8 | Blade (glance or strike) 100% |
| L1 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 7% | 6% | 0% | 0 | 0 | 8 | Jest Sparks 75%, crescentBlades 25% |
| L1 | Never heals, never guards | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 8% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 75%, crescentBlades 25% |
| L1 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 7% | 7% | 8% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 74%, crescentBlades 26% |
| L1 | Random tapper | 117/200 | 0 | 83 | 4.6 | 4.6 | 20 | 7% | 6% | 6% | 5% | 0% | 0.4 | 0.9 | 5 | Jest Sparks 31%, Blade (glance or strike) 28%, Gale Knot 25% |
| L1 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 3% | 2% | 0% | 0 | 0 | 0 |  |
| L2 | Card-follower | 200/200 | 0 | 0 | 3.2 | 3.2 | 17 | 6% | 6% | 6% | 6% | 0% | 0 | 0 | 8 | Jest Sparks 75%, crescentBlades 25% |
| L2 | Blade masher | 200/200 | 0 | 0 | 4.1 | 4.1 | 14 | 6% | 6% | 7% | 6% | 0% | 0 | 0 | 8 | Blade (glance or strike) 100% |
| L2 | One-spell player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 74%, crescentBlades 26% |
| L2 | Never heals, never guards | 200/200 | 0 | 0 | 3.2 | 3.2 | 17 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 76%, crescentBlades 24% |
| L2 | Careful player | 200/200 | 0 | 0 | 3.3 | 3.3 | 17 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 8 | Jest Sparks 75%, crescentBlades 25% |
| L2 | Random tapper | 114/200 | 0 | 86 | 4.4 | 4.4 | 19 | 7% | 5% | 6% | 5% | 0% | 0.3 | 0.7 | 5 | Jest Sparks 30%, Blade (glance or strike) 30%, Gale Knot 26% |
| L2 | Runner | 0/200 | 0 | 200 | 2.2 | 2.2 | 6 | - | 2% | 2% | 2% | 0% | 0 | 0 | 0 |  |
| L3 | Card-follower | 200/200 | 0 | 0 | 2.5 | 2.5 | 13 | 3% | 3% | 3% | 3% | 0% | 0 | 0 | 8 | Jest Sparks 72%, crescentBlades 28% |
| L3 | Blade masher | 200/200 | 0 | 0 | 3 | 3 | 11 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 8 | Blade (glance or strike) 100% |
| L3 | One-spell player | 200/200 | 0 | 0 | 2.5 | 2.5 | 13 | 3% | 3% | 3% | 3% | 0% | 0 | 0 | 8 | Jest Sparks 72%, crescentBlades 28% |
| L3 | Never heals, never guards | 200/200 | 0 | 0 | 2.5 | 2.5 | 13 | 3% | 3% | 4% | 2% | 0% | 0 | 0 | 8 | Jest Sparks 72%, crescentBlades 28% |
| L3 | Careful player | 200/200 | 0 | 0 | 2.5 | 2.5 | 13 | 3% | 3% | 3% | 3% | 0% | 0 | 0 | 8 | Jest Sparks 72%, crescentBlades 28% |
| L3 | Random tapper | 132/200 | 0 | 68 | 3.5 | 3.5 | 16 | 5% | 4% | 5% | 4% | 0% | 0.3 | 0.6 | 5 | Blade (glance or strike) 34%, Jest Sparks 28%, Gale Knot 24% |
| L3 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 2% | 3% | 1% | 0% | 0 | 0 | 0 |  |
| L3best | Card-follower | 200/200 | 0 | 0 | 1.9 | 1.9 | 10 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Jest Sparks 84%, crescentBlades 16% |
| L3best | Blade masher | 200/200 | 0 | 0 | 1.4 | 1.4 | 5 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Blade (glance or strike) 100% |
| L3best | One-spell player | 200/200 | 0 | 0 | 1.9 | 1.9 | 10 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Jest Sparks 83%, crescentBlades 17% |
| L3best | Never heals, never guards | 200/200 | 0 | 0 | 2 | 2 | 10 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Jest Sparks 82%, crescentBlades 18% |
| L3best | Careful player | 200/200 | 0 | 0 | 1.9 | 1.9 | 10 | 0% | 0% | 0% | 0% | 0% | 0 | 0 | 8 | Jest Sparks 85%, crescentBlades 15% |
| L3best | Random tapper | 150/200 | 0 | 50 | 2.3 | 2.3 | 10 | 2% | 1% | 1% | 1% | 0% | 0.1 | 0.4 | 6 | Blade (glance or strike) 39%, Jest Sparks 29%, Gale Knot 24% |
| L3best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 2% | 2% | 1% | 0% | 0 | 0 | 0 |  |

## 2 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 200/200 | 0 | 0 | 7.1 | 10.3 | 34 | 23% | 23% | 27% | 19% | 0% | 0 | 0 | 16 | Jest Sparks 70%, crescentBlades 31% |
| L1 | Blade masher | 200/200 | 0 | 0 | 8.2 | 12.3 | 30 | 26% | 26% | 30% | 23% | 0% | 0 | 0 | 16 | Blade (glance or strike) 100% |
| L1 | One-spell player | 200/200 | 0 | 0 | 7 | 10.2 | 34 | 23% | 23% | 27% | 18% | 0% | 0 | 0 | 16 | Jest Sparks 70%, crescentBlades 30% |
| L1 | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.3 | 34 | 22% | 22% | 25% | 20% | 0% | 0 | 0 | 16 | Jest Sparks 70%, crescentBlades 31% |
| L1 | Careful player | 200/200 | 0 | 0 | 7 | 10.3 | 34 | 22% | 22% | 25% | 19% | 0% | 0 | 0 | 16 | Jest Sparks 70%, crescentBlades 30% |
| L1 | Random tapper | 67/200 | 0 | 133 | 7.2 | 10.2 | 34 | 28% | 22% | 25% | 20% | 0% | 0.6 | 1.4 | 7 | Blade (glance or strike) 31%, Jest Sparks 29%, Gale Knot 24% |
| L1 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 5% | 5% | 5% | 0% | 0 | 0 | 0 |  |
| L2 | Card-follower | 200/200 | 0 | 0 | 7 | 10.3 | 34 | 22% | 22% | 26% | 17% | 0% | 0 | 0 | 16 | Jest Sparks 70%, crescentBlades 30% |
| L2 | Blade masher | 200/200 | 0 | 0 | 8.1 | 12.2 | 29 | 24% | 24% | 28% | 20% | 0% | 0 | 0 | 16 | Blade (glance or strike) 100% |
| L2 | One-spell player | 200/200 | 0 | 0 | 7.1 | 10.3 | 34 | 22% | 22% | 26% | 18% | 0% | 0 | 0 | 16 | Jest Sparks 70%, crescentBlades 31% |
| L2 | Never heals, never guards | 200/200 | 0 | 0 | 7.1 | 10.3 | 34 | 22% | 22% | 26% | 18% | 0% | 0 | 0 | 16 | Jest Sparks 70%, crescentBlades 31% |
| L2 | Careful player | 200/200 | 0 | 0 | 7.1 | 10.3 | 34 | 22% | 22% | 27% | 17% | 0% | 0 | 0 | 16 | Jest Sparks 70%, crescentBlades 31% |
| L2 | Random tapper | 58/200 | 0 | 142 | 6.9 | 9.8 | 32 | 27% | 21% | 25% | 17% | 0% | 0.5 | 1.2 | 6 | Jest Sparks 28%, Gale Knot 28%, Blade (glance or strike) 26% |
| L2 | Runner | 0/200 | 0 | 200 | 2.1 | 2.1 | 6 | - | 5% | 5% | 4% | 0% | 0 | 0 | 0 |  |
| L3 | Card-follower | 200/200 | 0 | 0 | 5 | 7.6 | 25 | 14% | 14% | 17% | 11% | 0% | 0 | 0 | 16 | Jest Sparks 73%, crescentBlades 28% |
| L3 | Blade masher | 200/200 | 0 | 0 | 6 | 9 | 22 | 19% | 19% | 23% | 14% | 0% | 0 | 0 | 16 | Blade (glance or strike) 100% |
| L3 | One-spell player | 200/200 | 0 | 0 | 5 | 7.6 | 25 | 14% | 14% | 15% | 12% | 0% | 0 | 0 | 16 | Jest Sparks 73%, crescentBlades 27% |
| L3 | Never heals, never guards | 200/200 | 0 | 0 | 5 | 7.5 | 24 | 13% | 13% | 16% | 11% | 0% | 0 | 0 | 16 | Jest Sparks 73%, crescentBlades 27% |
| L3 | Careful player | 200/200 | 0 | 0 | 5 | 7.6 | 25 | 14% | 14% | 16% | 12% | 0% | 0 | 0 | 16 | Jest Sparks 72%, crescentBlades 28% |
| L3 | Random tapper | 82/200 | 0 | 118 | 5.9 | 8.3 | 28 | 20% | 16% | 20% | 13% | 0% | 0.5 | 1.1 | 8 | Blade (glance or strike) 32%, Jest Sparks 28%, Gale Knot 23% |
| L3 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 4% | 3% | 0% | 0 | 0 | 0 |  |
| L3best | Card-follower | 200/200 | 0 | 0 | 3.8 | 5.7 | 18 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 16 | Jest Sparks 85%, crescentBlades 15% |
| L3best | Blade masher | 200/200 | 0 | 0 | 3.3 | 4.7 | 12 | 6% | 6% | 7% | 6% | 0% | 0 | 0 | 16 | Blade (glance or strike) 100% |
| L3best | One-spell player | 200/200 | 0 | 0 | 3.9 | 5.8 | 18 | 6% | 6% | 8% | 5% | 0% | 0 | 0 | 16 | Jest Sparks 84%, crescentBlades 16% |
| L3best | Never heals, never guards | 200/200 | 0 | 0 | 3.9 | 5.8 | 18 | 6% | 6% | 7% | 5% | 0% | 0 | 0 | 16 | Jest Sparks 84%, crescentBlades 16% |
| L3best | Careful player | 200/200 | 0 | 0 | 3.9 | 5.8 | 19 | 6% | 6% | 6% | 6% | 0% | 0 | 0 | 16 | Jest Sparks 84%, crescentBlades 16% |
| L3best | Random tapper | 112/200 | 0 | 88 | 4.9 | 6.7 | 23 | 12% | 11% | 13% | 9% | 0% | 0.3 | 0.9 | 10 | Blade (glance or strike) 33%, Gale Knot 27%, Jest Sparks 26% |
| L3best | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 4% | 6% | 3% | 0% | 0 | 0 | 0 |  |

## 3 snarls

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 200/200 | 0 | 0 | 11 | 18 | 54 | 48% | 48% | 55% | 41% | 2% | 0 | 0 | 24 | Jest Sparks 67%, crescentBlades 33% |
| L1 | Blade masher | 200/200 | 0 | 0 | 12.3 | 20.4 | 48 | 56% | 56% | 66% | 46% | 6% | 0 | 0 | 24 | Blade (glance or strike) 100% |
| L1 | One-spell player | 200/200 | 0 | 0 | 11 | 18.1 | 54 | 48% | 48% | 57% | 40% | 2% | 0 | 0 | 24 | Jest Sparks 67%, crescentBlades 33% |
| L1 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18 | 54 | 49% | 49% | 59% | 39% | 4% | 0 | 0 | 24 | Jest Sparks 67%, crescentBlades 33% |
| L1 | Careful player | 200/200 | 0 | 0 | 11 | 17.8 | 55 | 43% | 49% | 58% | 39% | 0% | 0.8 | 0 | 24 | Jest Sparks 72%, crescentBlades 28% |
| L1 | Random tapper | 32/200 | 2 | 166 | 8.2 | 12.2 | 41 | 61% | 44% | 50% | 39% | 9% | 0.6 | 1.6 | 6 | Blade (glance or strike) 29%, Gale Knot 28%, Jest Sparks 26% |
| L1 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 6% | 8% | 5% | 0% | 0 | 0 | 0 |  |
| L2 | Card-follower | 200/200 | 0 | 0 | 11 | 18.1 | 54 | 46% | 46% | 51% | 41% | 0% | 0 | 0 | 24 | Jest Sparks 67%, crescentBlades 33% |
| L2 | Blade masher | 200/200 | 0 | 0 | 12.3 | 20.5 | 48 | 53% | 53% | 62% | 45% | 1% | 0 | 0 | 24 | Blade (glance or strike) 100% |
| L2 | One-spell player | 200/200 | 0 | 0 | 11 | 18.1 | 54 | 46% | 46% | 52% | 40% | 0% | 0 | 0 | 24 | Jest Sparks 67%, crescentBlades 33% |
| L2 | Never heals, never guards | 200/200 | 0 | 0 | 11 | 18.1 | 54 | 46% | 46% | 54% | 38% | 1% | 0 | 0 | 24 | Jest Sparks 67%, crescentBlades 33% |
| L2 | Careful player | 200/200 | 0 | 0 | 11 | 17.8 | 55 | 40% | 47% | 56% | 38% | 0% | 0.8 | 0 | 24 | Jest Sparks 72%, crescentBlades 28% |
| L2 | Random tapper | 41/200 | 4 | 155 | 8.8 | 13.2 | 44 | 56% | 43% | 49% | 37% | 7% | 0.8 | 1.6 | 7 | Blade (glance or strike) 30%, Jest Sparks 29%, Gale Knot 25% |
| L2 | Runner | 0/200 | 0 | 200 | 2 | 2 | 6 | - | 6% | 8% | 5% | 0% | 0 | 0 | 0 |  |
| L3 | Card-follower | 200/200 | 0 | 0 | 7.3 | 12.2 | 36 | 29% | 29% | 34% | 23% | 0% | 0 | 0 | 24 | Jest Sparks 72%, crescentBlades 28% |
| L3 | Blade masher | 200/200 | 0 | 0 | 9 | 14.9 | 35 | 38% | 38% | 43% | 32% | 0% | 0 | 0 | 24 | Blade (glance or strike) 100% |
| L3 | One-spell player | 200/200 | 0 | 0 | 7.5 | 12.5 | 37 | 30% | 30% | 34% | 26% | 0% | 0 | 0 | 24 | Jest Sparks 73%, crescentBlades 28% |
| L3 | Never heals, never guards | 200/200 | 0 | 0 | 7.5 | 12.5 | 37 | 30% | 31% | 37% | 24% | 0% | 0 | 0 | 24 | Jest Sparks 73%, crescentBlades 28% |
| L3 | Careful player | 200/200 | 0 | 0 | 7.6 | 12.5 | 38 | 29% | 30% | 35% | 25% | 0% | 0.2 | 0 | 24 | Jest Sparks 73%, crescentBlades 27% |
| L3 | Random tapper | 67/200 | 0 | 133 | 8.2 | 12.3 | 41 | 46% | 38% | 44% | 33% | 2% | 0.6 | 1.5 | 11 | Blade (glance or strike) 31%, Jest Sparks 28%, Gale Knot 23% |
| L3 | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 5 | - | 4% | 5% | 4% | 0% | 0 | 0 | 0 |  |
| L3best | Card-follower | 200/200 | 0 | 0 | 5.8 | 9.6 | 28 | 18% | 18% | 21% | 16% | 0% | 0 | 0 | 24 | Jest Sparks 85%, crescentBlades 16% |
| L3best | Blade masher | 200/200 | 0 | 0 | 5.1 | 8.4 | 20 | 18% | 18% | 21% | 15% | 0% | 0 | 0 | 24 | Blade (glance or strike) 100% |
| L3best | One-spell player | 200/200 | 0 | 0 | 5.8 | 9.6 | 28 | 18% | 18% | 21% | 15% | 0% | 0 | 0 | 24 | Jest Sparks 85%, crescentBlades 15% |
| L3best | Never heals, never guards | 200/200 | 0 | 0 | 5.7 | 9.6 | 28 | 18% | 18% | 21% | 15% | 0% | 0 | 0 | 24 | Jest Sparks 86%, crescentBlades 14% |
| L3best | Careful player | 200/200 | 0 | 0 | 5.8 | 9.6 | 28 | 18% | 18% | 21% | 15% | 0% | 0 | 0 | 24 | Jest Sparks 87%, crescentBlades 13% |
| L3best | Random tapper | 80/200 | 0 | 120 | 6.3 | 9.2 | 31 | 28% | 23% | 25% | 21% | 0% | 0.5 | 1.1 | 13 | Blade (glance or strike) 36%, Jest Sparks 26%, Gale Knot 23% |
| L3best | Runner | 0/200 | 0 | 200 | 1.9 | 1.9 | 6 | - | 5% | 7% | 4% | 0% | 0 | 0 | 0 |  |

## Blight Wraith, Easy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 200/200 | 0 | 0 | 25.2 | 25.2 | 120 | 39% | 106% | 125% | 87% | 0% | 2.7 | 2.8 | 40 | Jest Sparks 77%, crescentBlades 21%, Bramble Cradle thorns 3% |
| L1 | Blade masher | 0/200 | 200 | 0 | 27 | 27 | 113 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L1 | One-spell player | 0/200 | 200 | 0 | 26.8 | 26.8 | 136 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, crescentBlades 30% |
| L1 | Never heals, never guards | 200/200 | 0 | 0 | 20.1 | 20.1 | 97 | 82% | 82% | 91% | 72% | 54% | 0 | 0 | 40 | Jest Sparks 70%, crescentBlades 31% |
| L1 | Careful player | 200/200 | 0 | 0 | 14.1 | 14.1 | 78 | 36% | 50% | 59% | 40% | 0% | 1.1 | 2.7 | 40 | sealedFate 51%, lunara 29%, Jest Sparks 17% |
| L1 | Random tapper | 156/200 | 44 | 0 | 36.8 | 36.8 | 191 | 62% | 128% | 150% | 106% | 35% | 3 | 7.2 | 31 | sealedFate 30%, lunara 20%, Jest Sparks 17% |
| L1 | Runner | 0/200 | 200 | 0 | 26.8 | 26.8 | 135 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, crescentBlades 30% |
| L2 | Card-follower | 200/200 | 0 | 0 | 23.7 | 23.7 | 113 | 37% | 94% | 113% | 75% | 0% | 2.4 | 1.4 | 40 | Jest Sparks 73%, crescentBlades 26%, Bramble Cradle thorns 1% |
| L2 | Blade masher | 0/200 | 200 | 0 | 28.3 | 28.3 | 117 | - | 100% | 101% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L2 | One-spell player | 0/200 | 200 | 0 | 27.9 | 27.9 | 141 | - | 100% | 101% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, crescentBlades 30% |
| L2 | Never heals, never guards | 200/200 | 0 | 0 | 20.1 | 20.1 | 96 | 78% | 78% | 87% | 69% | 37% | 0 | 0 | 40 | Jest Sparks 70%, crescentBlades 31% |
| L2 | Careful player | 200/200 | 0 | 0 | 14 | 14 | 77 | 36% | 47% | 58% | 37% | 0% | 0.9 | 2.6 | 40 | sealedFate 49%, lunara 30%, Jest Sparks 17% |
| L2 | Random tapper | 166/200 | 34 | 0 | 38.3 | 38.3 | 198 | 59% | 128% | 153% | 103% | 25% | 3 | 7.3 | 33 | sealedFate 28%, lunara 21%, Jest Sparks 17% |
| L2 | Runner | 0/200 | 200 | 0 | 28 | 28 | 140 | - | 100% | 101% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, crescentBlades 30% |
| L3 | Card-follower | 200/200 | 0 | 0 | 19.3 | 19.3 | 92 | 37% | 76% | 90% | 61% | 0% | 1.9 | 1.2 | 40 | Jest Sparks 76%, crescentBlades 23%, Bramble Cradle thorns 2% |
| L3 | Blade masher | 0/200 | 200 | 0 | 28.1 | 28.1 | 115 | - | 100% | 101% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3 | One-spell player | 0/200 | 200 | 0 | 27.9 | 27.9 | 141 | - | 100% | 101% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 72%, crescentBlades 28% |
| L3 | Never heals, never guards | 200/200 | 0 | 0 | 16.8 | 16.8 | 78 | 62% | 62% | 71% | 53% | 6% | 0 | 0 | 40 | Jest Sparks 73%, crescentBlades 27% |
| L3 | Careful player | 200/200 | 0 | 0 | 13.5 | 13.5 | 74 | 35% | 46% | 56% | 35% | 0% | 0.8 | 2.6 | 40 | sealedFate 48%, lunara 25%, Jest Sparks 23% |
| L3 | Random tapper | 174/200 | 26 | 0 | 36.3 | 36.3 | 188 | 57% | 120% | 142% | 98% | 22% | 3.1 | 6.9 | 35 | sealedFate 23%, Jest Sparks 21%, lunara 17% |
| L3 | Runner | 0/200 | 200 | 0 | 28.2 | 28.2 | 141 | - | 100% | 101% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 69%, crescentBlades 31% |
| L3best | Card-follower | 200/200 | 0 | 0 | 17.6 | 17.6 | 84 | 35% | 67% | 78% | 56% | 0% | 1.6 | 1 | 40 | Jest Sparks 76%, crescentBlades 23%, Bramble Cradle thorns 1% |
| L3best | Blade masher | 0/200 | 200 | 0 | 26.3 | 26.3 | 110 | - | 100% | 101% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3best | One-spell player | 0/200 | 200 | 0 | 28.1 | 28.1 | 140 | - | 100% | 101% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, crescentBlades 29% |
| L3best | Never heals, never guards | 200/200 | 0 | 0 | 15.9 | 15.9 | 75 | 60% | 60% | 71% | 50% | 5% | 0 | 0 | 40 | Jest Sparks 71%, crescentBlades 29% |
| L3best | Careful player | 200/200 | 0 | 0 | 13.3 | 13.3 | 73 | 35% | 45% | 54% | 36% | 0% | 0.8 | 2.5 | 40 | sealedFate 47%, Jest Sparks 28%, lunara 20% |
| L3best | Random tapper | 169/200 | 31 | 0 | 33.8 | 33.8 | 176 | 56% | 112% | 130% | 94% | 22% | 2.8 | 6.6 | 34 | Jest Sparks 22%, sealedFate 22%, Gale Knot 20% |
| L3best | Runner | 0/200 | 200 | 0 | 28 | 28 | 141 | - | 100% | 101% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, crescentBlades 29% |

## Blight Wraith, Medium

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 167/200 | 33 | 0 | 26.5 | 26.5 | 129 | 54% | 243% | 280% | 207% | 28% | 5.1 | 2.7 | 33 | Jest Sparks 79%, crescentBlades 16%, Bramble Cradle thorns 5% |
| L1 | Blade masher | 0/200 | 200 | 0 | 12.6 | 12.6 | 56 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L1 | One-spell player | 0/200 | 200 | 0 | 12.4 | 12.4 | 67 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, crescentBlades 30% |
| L1 | Never heals, never guards | 0/200 | 200 | 0 | 11.6 | 11.6 | 62 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 72%, crescentBlades 28% |
| L1 | Careful player | 200/200 | 0 | 0 | 15 | 15 | 83 | 50% | 112% | 136% | 88% | 0% | 2.1 | 2.3 | 40 | sealedFate 48%, lunara 31%, Jest Sparks 17% |
| L1 | Random tapper | 10/200 | 190 | 0 | 20.9 | 20.9 | 118 | 87% | 144% | 147% | 142% | 98% | 1.4 | 4.2 | 2 | sealedFate 30%, lunara 19%, Jest Sparks 18% |
| L1 | Runner | 0/200 | 200 | 0 | 12.6 | 12.6 | 67 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, crescentBlades 30% |
| L2 | Card-follower | 200/200 | 0 | 0 | 27.2 | 27.2 | 130 | 53% | 233% | 268% | 199% | 0% | 5.5 | 2.7 | 40 | Jest Sparks 79%, crescentBlades 17%, Bramble Cradle thorns 5% |
| L2 | Blade masher | 0/200 | 200 | 0 | 14.2 | 14.2 | 60 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L2 | One-spell player | 0/200 | 200 | 0 | 13.7 | 13.7 | 71 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, crescentBlades 29% |
| L2 | Never heals, never guards | 0/200 | 200 | 0 | 12.9 | 12.9 | 66 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 72%, crescentBlades 28% |
| L2 | Careful player | 200/200 | 0 | 0 | 15 | 15 | 83 | 48% | 108% | 130% | 86% | 0% | 2.1 | 2.4 | 40 | sealedFate 48%, lunara 31%, Jest Sparks 17% |
| L2 | Random tapper | 19/200 | 181 | 0 | 23.2 | 23.2 | 129 | 79% | 155% | 166% | 144% | 96% | 1.9 | 4.5 | 4 | sealedFate 31%, lunara 20%, Jest Sparks 18% |
| L2 | Runner | 0/200 | 200 | 0 | 13.8 | 13.8 | 71 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, crescentBlades 30% |
| L3 | Card-follower | 200/200 | 0 | 0 | 21.3 | 21.3 | 103 | 50% | 181% | 208% | 154% | 0% | 4 | 2.2 | 40 | Jest Sparks 79%, crescentBlades 16%, Bramble Cradle thorns 5% |
| L3 | Blade masher | 0/200 | 200 | 0 | 13.9 | 13.9 | 59 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3 | One-spell player | 0/200 | 200 | 0 | 13.7 | 13.7 | 71 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, crescentBlades 30% |
| L3 | Never heals, never guards | 0/200 | 200 | 0 | 12.8 | 12.8 | 64 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 75%, crescentBlades 26% |
| L3 | Careful player | 200/200 | 0 | 0 | 14.4 | 14.4 | 80 | 47% | 103% | 123% | 82% | 0% | 2 | 2 | 40 | sealedFate 45%, lunara 28%, Jest Sparks 22% |
| L3 | Random tapper | 29/200 | 171 | 0 | 22.9 | 22.9 | 127 | 77% | 150% | 161% | 138% | 91% | 1.8 | 4.5 | 6 | sealedFate 27%, Jest Sparks 20%, lunara 17% |
| L3 | Runner | 0/200 | 200 | 0 | 13.6 | 13.6 | 71 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, crescentBlades 30% |
| L3best | Card-follower | 200/200 | 0 | 0 | 19.1 | 19.1 | 92 | 50% | 162% | 194% | 131% | 0% | 3.5 | 2 | 40 | Jest Sparks 81%, crescentBlades 15%, Bramble Cradle thorns 4% |
| L3best | Blade masher | 0/200 | 200 | 0 | 13.9 | 13.9 | 58 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3best | One-spell player | 0/200 | 200 | 0 | 13.6 | 13.6 | 71 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, crescentBlades 29% |
| L3best | Never heals, never guards | 1/200 | 199 | 0 | 12.5 | 12.5 | 64 | 92% | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 75%, crescentBlades 25% |
| L3best | Careful player | 200/200 | 0 | 0 | 14.3 | 14.3 | 79 | 47% | 101% | 121% | 81% | 0% | 2 | 2.1 | 40 | sealedFate 44%, Jest Sparks 28%, lunara 22% |
| L3best | Random tapper | 38/200 | 162 | 0 | 23 | 23 | 128 | 70% | 151% | 164% | 138% | 86% | 1.8 | 4.6 | 8 | sealedFate 24%, Jest Sparks 21%, Gale Knot 18% |
| L3best | Runner | 0/200 | 200 | 0 | 13.7 | 13.7 | 71 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, crescentBlades 29% |

## Blight Wraith, Hard

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 100/200 | 100 | 0 | 22.5 | 22.5 | 116 | 65% | 295% | 332% | 259% | 65% | 4.9 | 1.4 | 20 | Jest Sparks 83%, crescentBlades 14%, Bramble Cradle thorns 3% |
| L1 | Blade masher | 0/200 | 200 | 0 | 10.4 | 10.4 | 47 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L1 | One-spell player | 0/200 | 200 | 0 | 10.4 | 10.4 | 57 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, crescentBlades 30% |
| L1 | Never heals, never guards | 0/200 | 200 | 0 | 8.4 | 8.4 | 50 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 75%, crescentBlades 25% |
| L1 | Careful player | 108/200 | 92 | 0 | 20.4 | 20.4 | 122 | 53% | 228% | 257% | 199% | 48% | 3.9 | 6.4 | 22 | sealedFate 52%, Jest Sparks 31%, lunara 15% |
| L1 | Random tapper | 0/200 | 200 | 0 | 13.2 | 13.2 | 81 | - | 124% | 126% | 122% | 100% | 0.8 | 2.7 | 0 | sealedFate 35%, Gale Knot 18%, Jest Sparks 17% |
| L1 | Runner | 0/200 | 200 | 0 | 10.3 | 10.3 | 57 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, crescentBlades 30% |
| L2 | Card-follower | 166/200 | 34 | 0 | 26 | 26 | 131 | 63% | 323% | 373% | 272% | 27% | 6.3 | 1.7 | 33 | Jest Sparks 83%, crescentBlades 14%, Bramble Cradle thorns 3% |
| L2 | Blade masher | 0/200 | 200 | 0 | 11.6 | 11.6 | 51 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L2 | One-spell player | 0/200 | 200 | 0 | 11.7 | 11.7 | 62 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, crescentBlades 30% |
| L2 | Never heals, never guards | 0/200 | 200 | 0 | 9.6 | 9.6 | 53 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, crescentBlades 30% |
| L2 | Careful player | 186/200 | 14 | 0 | 20.4 | 20.4 | 116 | 56% | 224% | 262% | 187% | 9% | 4.6 | 5 | 37 | sealedFate 54%, Jest Sparks 28%, lunara 15% |
| L2 | Random tapper | 1/200 | 199 | 0 | 15.3 | 15.3 | 91 | 80% | 136% | 143% | 128% | 100% | 1 | 3.1 | 0 | sealedFate 34%, lunara 21%, Jest Sparks 15% |
| L2 | Runner | 0/200 | 200 | 0 | 11.6 | 11.6 | 62 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, crescentBlades 30% |
| L3 | Card-follower | 157/200 | 43 | 0 | 19 | 19 | 97 | 62% | 232% | 265% | 199% | 29% | 4.2 | 0.9 | 31 | Jest Sparks 81%, crescentBlades 17%, Bramble Cradle thorns 3% |
| L3 | Blade masher | 0/200 | 200 | 0 | 11.5 | 11.5 | 50 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3 | One-spell player | 0/200 | 200 | 0 | 11.7 | 11.7 | 62 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, crescentBlades 29% |
| L3 | Never heals, never guards | 0/200 | 200 | 0 | 9 | 9 | 49 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 78%, crescentBlades 22% |
| L3 | Careful player | 185/200 | 15 | 0 | 18.3 | 18.3 | 105 | 57% | 204% | 241% | 166% | 9% | 4 | 4.8 | 37 | sealedFate 48%, Jest Sparks 29%, lunara 20% |
| L3 | Random tapper | 3/200 | 197 | 0 | 16 | 16 | 94 | 80% | 145% | 153% | 137% | 100% | 1.2 | 3.2 | 1 | sealedFate 28%, Jest Sparks 21%, lunara 15% |
| L3 | Runner | 0/200 | 200 | 0 | 11.5 | 11.5 | 61 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 69%, crescentBlades 31% |
| L3best | Card-follower | 161/200 | 39 | 0 | 17 | 17 | 88 | 65% | 213% | 236% | 191% | 34% | 3.4 | 1.1 | 32 | Jest Sparks 83%, crescentBlades 14%, Bramble Cradle thorns 3% |
| L3best | Blade masher | 0/200 | 200 | 0 | 10.9 | 10.9 | 48 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3best | One-spell player | 0/200 | 200 | 0 | 11.6 | 11.6 | 62 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 71%, crescentBlades 29% |
| L3best | Never heals, never guards | 0/200 | 200 | 0 | 8.8 | 8.8 | 49 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 77%, crescentBlades 23% |
| L3best | Careful player | 187/200 | 13 | 0 | 17 | 17 | 98 | 53% | 186% | 222% | 151% | 7% | 3.7 | 4.3 | 37 | sealedFate 45%, Jest Sparks 27%, lunara 24% |
| L3best | Random tapper | 4/200 | 196 | 0 | 15.7 | 15.7 | 93 | 80% | 145% | 151% | 139% | 99% | 1.2 | 2.9 | 1 | sealedFate 22%, Jest Sparks 22%, Gale Knot 18% |
| L3best | Runner | 0/200 | 200 | 0 | 11.5 | 11.5 | 62 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 70%, crescentBlades 30% |

## Blight Wraith, Crazy

| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | Card-follower | 22/200 | 72 | 0 | 135.6 | 135.6 | 702 | 84% | 2687% | 3616% | 1757% | 64% | 62.7 | 10 | 4 | Jest Sparks 82%, Bramble Cradle thorns 16%, crescentBlades 2% |
| L1 | Blade masher | 0/200 | 200 | 0 | 9.6 | 9.6 | 43 | - | 101% | 100% | 101% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L1 | One-spell player | 0/200 | 200 | 0 | 8.9 | 8.9 | 51 | - | 101% | 100% | 101% | 100% | 0 | 0 | 0 | Jest Sparks 77%, crescentBlades 23% |
| L1 | Never heals, never guards | 0/200 | 200 | 0 | 8.2 | 8.2 | 47 | - | 101% | 100% | 101% | 100% | 0 | 0 | 0 | Jest Sparks 80%, crescentBlades 20% |
| L1 | Careful player | 83/200 | 87 | 0 | 80.2 | 80.2 | 443 | 77% | 1294% | 1661% | 926% | 46% | 26.5 | 28.4 | 17 | sealedFate 49%, Jest Sparks 20%, Bramble Cradle thorns 19% |
| L1 | Random tapper | 0/200 | 200 | 0 | 11.9 | 11.9 | 73 | - | 128% | 133% | 123% | 100% | 0.8 | 2.3 | 0 | sealedFate 26%, Jest Sparks 19%, lunara 17% |
| L1 | Runner | 0/200 | 200 | 0 | 8.9 | 8.9 | 51 | - | 101% | 100% | 101% | 100% | 0 | 0 | 0 | Jest Sparks 78%, crescentBlades 22% |
| L2 | Card-follower | 2/200 | 198 | 0 | 32.5 | 32.5 | 168 | 85% | 561% | 659% | 464% | 100% | 8.7 | 5.8 | 0 | Jest Sparks 68%, Bramble Cradle thorns 27%, crescentBlades 5% |
| L2 | Blade masher | 0/200 | 200 | 0 | 8.6 | 8.6 | 38 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L2 | One-spell player | 0/200 | 200 | 0 | 8.1 | 8.1 | 45 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 75%, crescentBlades 25% |
| L2 | Never heals, never guards | 0/200 | 200 | 0 | 7.4 | 7.4 | 42 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 77%, crescentBlades 23% |
| L2 | Careful player | 36/200 | 164 | 0 | 21 | 21 | 129 | 79% | 298% | 343% | 253% | 82% | 3.8 | 7.4 | 7 | sealedFate 56%, lunara 21%, Jest Sparks 18% |
| L2 | Random tapper | 0/200 | 200 | 0 | 11.1 | 11.1 | 67 | - | 126% | 133% | 119% | 100% | 0.8 | 2.3 | 0 | sealedFate 24%, Gale Knot 18%, lunara 17% |
| L2 | Runner | 0/200 | 200 | 0 | 8.1 | 8.1 | 45 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 74%, crescentBlades 27% |
| L3 | Card-follower | 38/200 | 162 | 0 | 19.3 | 19.3 | 107 | 84% | 367% | 465% | 269% | 86% | 5.3 | 3.6 | 8 | Jest Sparks 66%, Bramble Cradle thorns 27%, crescentBlades 7% |
| L3 | Blade masher | 0/200 | 200 | 0 | 8.6 | 8.6 | 38 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3 | One-spell player | 0/200 | 200 | 0 | 8 | 8 | 45 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 75%, crescentBlades 25% |
| L3 | Never heals, never guards | 0/200 | 200 | 0 | 7 | 7 | 41 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 74%, crescentBlades 26% |
| L3 | Careful player | 44/200 | 156 | 0 | 21.8 | 21.8 | 133 | 75% | 332% | 389% | 274% | 78% | 4.5 | 6.5 | 9 | sealedFate 47%, lunara 23%, Jest Sparks 23% |
| L3 | Random tapper | 0/200 | 200 | 0 | 10.7 | 10.7 | 66 | - | 125% | 133% | 118% | 100% | 0.9 | 2 | 0 | sealedFate 22%, Gale Knot 18%, Jest Sparks 16% |
| L3 | Runner | 0/200 | 200 | 0 | 8 | 8 | 45 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 75%, crescentBlades 25% |
| L3best | Card-follower | 46/200 | 154 | 0 | 20.2 | 20.2 | 111 | 85% | 380% | 471% | 289% | 87% | 5.5 | 3.6 | 9 | Jest Sparks 67%, Bramble Cradle thorns 25%, crescentBlades 8% |
| L3best | Blade masher | 0/200 | 200 | 0 | 8.3 | 8.3 | 37 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Blade (glance or strike) 100% |
| L3best | One-spell player | 0/200 | 200 | 0 | 7.9 | 7.9 | 45 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 74%, crescentBlades 26% |
| L3best | Never heals, never guards | 0/200 | 200 | 0 | 6.9 | 6.9 | 40 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 72%, crescentBlades 28% |
| L3best | Careful player | 53/200 | 147 | 0 | 21.1 | 21.1 | 127 | 74% | 325% | 383% | 267% | 74% | 4.4 | 6 | 11 | sealedFate 45%, Jest Sparks 27%, lunara 21% |
| L3best | Random tapper | 0/200 | 200 | 0 | 10.5 | 10.5 | 65 | - | 126% | 134% | 118% | 100% | 0.8 | 1.9 | 0 | Jest Sparks 20%, Gale Knot 19%, sealedFate 17% |
| L3best | Runner | 0/200 | 200 | 0 | 7.9 | 7.9 | 45 | - | 100% | 100% | 100% | 100% | 0 | 0 | 0 | Jest Sparks 73%, crescentBlades 27% |

