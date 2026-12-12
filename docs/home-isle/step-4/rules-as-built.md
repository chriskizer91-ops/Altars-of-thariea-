# Home Isle, step 4 (part 1: the animals in the world; part 2: staged fights): the rules as built

One page. What each rule is, its number, and the file where the number lives. Everything marked *proposal* is the
helper's, not yet Christopher's. The rules of steps 3b to 3e are unchanged (`docs/home-isle/step-3e/rules-as-built.md`).

## The animals

| Rule | Number | Where it lives |
|---|---|---|
| The home valley's five: Rot-Stag, Thornhound, Wickstoat, Glowcap (Christopher's M7 models) and the Gloam Moth. Eleven Altars' own creature code: they graze or wander, see a witch, give a spark, chase and lunge. | sight, lunge, speed: Eleven Altars' `SPECIES` | Eleven Altars' `game/src/creatures.js` (read only; four small changes for this island's water and wall, `game/shared/ea_patches.mjs`) |
| How much calming each needs. | Rot-Stag 90, Thornhound 55, Wickstoat 60, Glowcap 50, Gloam Moth 45 | `game/shared/rules/foes.json` (`curse`), the same as Eleven Altars |
| Where they live: Eleven Altars' own placing, moved onto this island. 4 calm ones and 2 cursed ones (a Thornhound, a Rot-Stag) near the start, at Eleven Altars' own distances; 4 round each of the three Spires' places (Ember, Hollow, Tide; the first two of each four are Thornhounds); 10 scattered, 55% cursed. 28 in all, 22 cursed. *proposal counts* (its valley holds about 140 on nine times the land) | `startCalm`, `startCursed`, `perSpire` 4, `scattered` 10, `scatteredCursed` 0.55, `mix` | `game/home-isle/beasts.json` |
| How many are awake (moving and drawn) at once: the nearest within 170 m. Only those the camera can see are drawn. *proposal* (Eleven Altars: 16, 28, 34) | Phone 5, Laptop 12, 10M View 16 | `beasts.json` `awake` |
| Phone: animals are drawn nearest first only while the whole frame stays under 2.1 million triangles. Five Rot-Stags in the heaviest view would have made 2.17 M; with this rule 2.08 M (two drawn, three held back). *proposal* | `drawCap` 2,100,000 | `beasts.json` |
| A cursed animal is Christopher's model in its own cursed colours, with its violet sparks. Eleven Altars' see-through violet shell round it is not drawn: on this page it read as a solid violet ball hiding the animal (the coordinator's check). *proposal* | `aura.shown` false | `beasts.json` |

## Calming

| Rule | Number | Where it lives |
|---|---|---|
| Every bolt she can cast calms: her own (Starbolt, Jest Sparks), what the altar lends, what she wears. Its strength goes through the rules: her Magic, the animal's Ward, its weak element. | before the rules: Starbolt 20, Jest Sparks 8 each, other bolts 20 | `beasts.json` `bolt`; the rules' `boltPower` |
| Blade: a combo of three gentle strikes; a beast takes 0.3 of each and is pushed back 2 m. The button shows only while a cursed animal is within 12 m. | Io 16, 16, 24; Kore 22, 22, 34; 0.3; 2 m; 12 m | `beasts.json` `blade` |
| The other witch helps (Eleven Altars): about once a second, her bolt, or her Blade if one is within 2.6 m. | | `game/home-isle/isle_beasts.js` |
| Calmed: "The Rot-Stag is itself again", +10 XP, both witches get 12 light back. It walks up to the witch who calmed it, stops 3.2 m away and bows (a moth hops); then back to the wild. *proposal: the bow* (the lore lists a bow, a nuzzle, a wag, a hop, a slow blink) | `calmBeast` 10; `calmLight` 12; `thanks` | `game/shared/rules/xp.json`; `beasts.json` |
| A calmed animal stays calmed for good, and is saved. *proposal* (Eleven Altars has no rule: its valley is made afresh each time it opens; the lore says a calmed beast goes back to its wild life) | `calmedStay` | `beasts.json` |

## Hurt

| Rule | Number | Where it lives |
|---|---|---|
| A lunge that lands takes light through the rules (her Guard softens it) and knocks her back. A Thornhound's 11 took 10 of Io's 100 at level 2. Light comes back at 5 a second after 3 s unhurt. | Eleven Altars' `dmg` | creatures.js; the rules' `hurt` |
| At no light she is overwhelmed: the screen fades and both wake at the nearest raised camp altar (or the start), light full. The other witch, overwhelmed, is gone 5 s and comes back with 60. | | `beasts.json` `wake`; `isle_beasts.js` |
| One small light bar, top middle, only while a cursed animal is within 48 m or she is hurt. | | `isle_beasts.js` |

## First and full forms, seen at last

| Rule | Number | Where it lives |
|---|---|---|
| Bramble Cradle: for 8 s a blow an animal lands on either witch sends back its share as calming. First form 20%, full form 33% (while its teacher, the Leather Bracers, is worn). This is where the difference shows best: the curse bar drops when it lunges. | `thorns.seconds` 8 *proposal*; 0.33 x 0.6 | `beasts.json`; `abilities.json` `forms` |
| Lunar Mend gives light back to both: first form 228, full form 380 (Lilac blossom set). The witches' light at level 2 is smaller than either, so both fill them from almost empty: the difference will show only later, when their light is larger. | 380 x 0.6 | `abilities.json` |

## The lessons (parts 1 and 2)

Seven new lessons (a cursed animal, calmed, Blade, her light; a staged fight in four steps; the Blight Wraith in two; overwhelmed by the wraith), same card, ring and "moves on when done" as step 3e (`lessons.md` in this folder: 39 lessons, 95 steps).


## Staged fights (part 2, with the Dec 11 mends and part 5's numbers)

| Rule | Number | Where it lives |
|---|---|---|
| Walking on open ground, a fight can start: one chance per metre walked. About one every 250 m of open ground. *proposal (part 5; was 0.0012)* | `encounter.perMetre` 0.004 | `game/home-isle/fights.json` |
| None in the first 300 m of a game, none for 200 m after a fight (was 250); none in the air, swimming, while an animal chases her, mid-rite, while a lesson card shows, in Gear or the altar view, or within 30 m of a camp altar, 20 m of a shrine, 45 m of the great altar or the start (were 45, 30, 60, 60), or 60 m of the Blight Wraith while it stands. | `calm0` 300, `calm` 200, `notNear` | `fights.json` |
| **Where the fight stands (Dec 11 mend).** It is staged near where the witches stood: of the ground within 20 m (6 rings, 10 spots each, 12 facings), the clearest good ground is chosen (dry, inside the island's edge, not steep, 2 m clear of any landmark), with as little as possible between the camera and anyone it must show; nearer and facing as she faced are better. Trees, mushroom caps, bushes and rocks still in the way are put out of sight for the fight and back after; landmarks are never hidden, so a place they would block is not chosen. Won or fled, they are back exactly where they were. | `stage` (`search` 20, `rings`, `spokes` 10, `facings` 12, `cost`) | `fights.json`; `game/home-isle/isle_stage.js` |
| **The camera (Dec 11 mend).** Every shot is fitted by measurement: it backs away along its view until every witch (2.25 m to her hat, 0.7 m each side) and every foe fits inside the free part of the phone screen (below the foes' bar, above the witches' bar; while her menu is open, above the menu), then checks again and backs off more if anyone is still outside. Wide shot: from behind the witches, looking down 28 degrees. As she casts: from behind her shoulder on her outer side, 28 degrees off her back (12 against the wraith), so she and the one she casts at are both in the picture and she is never side-on. | `stage.box`, `menuBox`, `pitchWide` 28, `pitchCast` 12, `castTurn` 28, `castTurnWraith` 12, `witchTall` 2.25, `witchWide` 0.7 | `fights.json`; `isle_stage.js` |
| Turns: Coven's rule (its engine.js): each one's bar fills while nobody acts and stops while anyone does; a witch whose bar fills gets her menu; witches before foes. *proposal seconds; the snarl's was 4.2* | Io 3.2 s, Kore 3.0, snarl 3.6, wraith 3.6 | `fights.json` `gauge` |
| Her menu: every spell in her chooser (what she knows, what the altar lends, what she wears; first or full form), Blade, Run. Travel spells (the six rite spells) show, dimmed: "a travel spell, not for a fight". | | `isle_fight.js` |
| Numbers: this game's rules (Eleven Altars' spellHit, heal, bladeHit, hurt). Lunar Mend heals both (first 228, full 380); Bramble Cradle sends back thorns from the next 3 blows; Mirage makes the next blow at Kore miss. | `thornsTurns` 3, `mirageTurns` 1 | the rules; `fights.json` |
| Snarls: 1 (a quarter of the time), 2 (half) or 3. Each is Eleven Altars' snarl knot (its `threads.js` makeSnarl), 0.9 m, floating 0.25 m higher than Eleven Altars' so the grass does not hide it. Its blow: 16 before her Guard (Io loses about 15% of her light, Kore 10%). *proposal (part 5: blow was 9, curse 120; tuned with the play testers Dec 11: 14 -> 16)* | `packs`; `snarl.size` 0.9, `lift` 0.25, `hit` 16; snarl `curse` 180 | `fights.json`; `game/shared/rules/foes.json` |
| **The stolen thing (Dec 11 mend).** The lore: a snarl is a knot of threads round a stolen thing. Christopher's drip candle (24.2 cm) is held 0.72 m tall in the middle of the knot, lit, its flame standing out of the top of the threads. No new model. | `snarl.thing` (`tall` 0.72, `base` -0.22, `lit`) | `fights.json` |
| A snarl cut loose: its threads fade and its candle drops, ordinary again. +8 XP each, said in the fight's own line. *proposal* | `cutSnarl` 8 | `game/shared/rules/xp.json` |
| **The island's lines wait (Dec 11 mend).** While a fight is open, the island's own lines (a calming's "+10 XP", a spell learned) are held back and shown after it ends, so none lies over the fight's cards. | | `isle_growth.js` |
| **The animals during a fight (Dec 11 mend).** While a fight is staged the world's animals are held (they do not move or lunge) and none is drawn within 25 m of the stage; the stage is chosen with no one within 6 m of a cursed animal. When it ends, cursed ones within 25 m of the witches are moved back out to 25 m, and for 4 s none may chase or lunge. *proposal* | `afterFight` (`clear` 25, `grace` 4); `stage.animalClear` 6 | `game/home-isle/beasts.json`; `fights.json` |
| **The dark (Dec 11 mend).** The night closes in over 0.3 s, stays closed while the page stages the fight, and opens over 0.3 s (were 0.52 and 0.48). While it is closed, the foes' line ("The Blight Wraith!", "2 snarls!") shows on it. Measured on this machine: fully dark for at most 0.32 s opening a fight and 0.03 s closing one. | `iris.seconds` 0.3 | `fights.json` |
| Run works one try in two (Coven). Lost: both wake at the nearest raised camp altar or the start, light full. | `run` 0.5 | `fights.json` |
| The fight's screen: the foes' names and curse bars at the top; the two witches' light and turn bars at the bottom; her menu only on her turn. Text 13 px or more. | | `isle_fight.js` |

## The Blight Wraith (part 3)

| Rule | Number | Where it lives |
|---|---|---|
| Where: the Ember Spire's place, (130, 93) here: in the island's south-east, 120 m south of the great altar. Why: Eleven Altars' lore (`docs/lore/3-places.md`, `1-spine.md`): Home Isle's guards are three Blight Wraiths at the Ember, Hollow and Tide Spires, which pin the Hollow Star. This step has one wraith (the brief: the island's one hard staged fight), at the Spire's place nearest the great altar. The Spires and the Hollow Star are not built. *proposal: how many wraiths, and where, are Christopher's to decide* | `wraith.at` "Ember Spire" | `fights.json` |
| Its look: Eleven Altars' Blight Wraith (`entity.js`), 10 m tall, without its own light. It rises from the ground when the witches come within 40 m, then the staged fight. | `rise` 40 | `fights.json` |
| **The threads (Dec 11, second check: four Blades had won it).** 700 curse, 4 threads, 175 each. Spells (and Bramble Cradle's thorns) unweave the thread in front down to nothing; then it frays ("frayed" on its bar) and a Blade cut snaps it. A Blade on a thread still whole only glances (0.2 of its blow), and no hit goes past a frayed thread until it is cut. So the fight needs both witches' spells and Blade. Eleven Altars' own wraith has no threads in its code (spells barely touch it, blades and great rituals do the work); its lore says threads are "cut with blades ... unwoven with spells". *proposal* | `curse` 700, `threads` 4; `bladeWhole` 0.2 | `foes.json`; `fights.json` |
| It grows fiercer as it weakens (Eleven Altars' entity.js: its attacks come up to 1.2 s sooner): its bar fills up to 35% faster as its curse wears down. | `rage` 0.35 | `fights.json` |
| Its blow: 34 on one witch (Io about 32% of her light, Kore 22%); every third turn a sweep of 20 on both. *proposal (were 20 and 13 in part 2, 28 and 18 in part 5, 32 and 20 after the second check; tuned with the play testers Dec 11: 32 -> 34)*. The play testers (docs/balance/home-isle.md): the careful player and the card-follower always win it at level 3, at worst about half down; Blade on every turn and one spell on every turn always lose; a player who never heals or guards wins under 40%. | `hit` 34, `sweep` 20, `sweepEvery` 3 | `fights.json` |
| Lost: they wake at the nearest raised camp altar or the start. The wraith waits where it stood and does not start again while they stand near; once they have been more than 65 m away it sinks back, and it rises again when they come within 40 m. | `away` 25 (40 + 25 m) | `fights.json` |
| The great altar asks for it cut loose first (one switch). While it stands, the altar's words end: "A Blight Wraith still stands on the island, in the south-east." | `asks.wraith` true | `game/shared/rules/levels.json`; `game/shared/altar_rules.js` |
| Cut loose: +40 XP, saved, and it stays gone after a reload. | `cutEntity` 40 | `xp.json`; `isle_growth.js` |
| Its lessons: on the fight, three cards ("a hard fight; four threads hold it: spells wear the thread in front down until it frays"; "every third turn it sweeps both witches, and faster as it weakens; Lunar Mend; Bramble Cradle; no running"; "when a thread frays, a Blade cut snaps it; on a whole thread, Blade only glances"); if lost, one card ("they wake at a camp altar; it waits; walk away and come back"). | | `lessons.json` |

## Level bars and pace (part 5)

| Rule | Number | Where it lives |
|---|---|---|
| XP for each level's bar: **140 and 280** (were 60 and 120, Eleven Altars' own, recorded beside them in the file as `_from`). Applied Dec 11 on the coordinator's decision (Christopher was told on Dec 9 the bars would need to grow when creatures add XP). With the animals (22 cursed, 10 XP each), the snarls (8 each) and the wraith (40) in, at 60 and 120 level 3 came 6.4 minutes in, after a fifth of the island's places; at 140 and 280 it comes 14.2 minutes in, after about two thirds of them, on the shortest way. *proposal Christopher can overrule* | level 2: 140, level 3: 280 | `game/shared/rules/levels.json` `bars` |
| The pace model's seconds for the new things (a first-time player; proposals): calming one animal 14 s; a snarl fight 12 s plus 12 s for each snarl; the wraith 120 s. She calms the cursed animals that come to her within 25 m of her way. | `SECS` | `tests/home-isle/pace_policy.js` |

## Tests

In the tests (`?test`) the animals are off unless the address has `&creatures`, fights unless `&fights`, random fights unless `&encounters`; without fights on the page the great altar does not ask for the wraith. So the earlier tests run as before.

The rules checks (`tests/home-isle/rules_test.mjs`) that named 60, 120 and 180 now read the bars from `levels.json` and check the game against them; one checks that Eleven Altars' 60 and 120 are recorded beside them as where they came from.

## The fight's rules in one file, and the virtual play testers (Dec 11)

| Rule | Number | Where it lives |
|---|---|---|
| Every staged fight runs through one rules file with no drawing in it; the page draws what it says. The same file runs in node for the virtual play testers. Proven the same: 8 fights with the same seed and the same choices (made by touch on the page) gave the same 474 events at the same moments. | | `game/home-isle/fight_rules.js`, `spell_list.js`; `tests/home-isle/playtest_page.py` |
| Luck comes from one seed per fight (who a foe strikes, the dice in each blow and spell, Run, the bars' start), so a fight can be played again exactly. | | `fight_rules.js` |
| Each action takes a set time and its effect lands at a set moment: a bolt lands 0.8 s in (Jest Sparks' three 0.08 s apart), a Blade 0.4 s in, a heal or guard 0.5 s in, the wraith's blow 0.9 s in. | `timing` | `fights.json` |
| The last of the wraith's threads holds 1 curse until a Blade cuts it (before, spells could finish it without a cut). | | `fight_rules.js` |
| Targets for every fight (proposals), checked by `node tests/home-isle/playtest.mjs --check`. | | `docs/balance/home-isle-targets.json` |

## How hard the gate boss is (Dec 11, Christopher's four settings)

Christopher (Dec 11): "level gate bosses have four settings and you can pick at each level but if you only have done easy to a point it stays easy and if you chose medium or hard you can continue at that difficulty or lower and crazy is the hardest and virtually impossible to beat the final boss".

| Rule | Number | Where it lives |
|---|---|---|
| Four settings for each land's gate boss (on Home Isle the Blight Wraith, the fight the great altar asks for): Easy, Medium, Hard, Crazy. Snarls and the animals are not affected. XP is the same on every setting. *proposal* | `settings`, `names` | `game/shared/rules/bosses.json` |
| She picks when she meets the boss: as the wraith rises, one card, "How hard?", four buttons, each with one plain line: Easy "A fight you will win if you keep your light up."; Medium "A real fight: heal when you are low." (marked: the default); Hard "Heal and guard before its sweep, or fall."; Crazy "Almost no one wins. Only the best kit and no mistakes." On the laptop keys 1 to 4. The first time, a lesson card says the choice can go down later but not back up. *proposal* | `lines`, `default` medium | `bosses.json`; `game/home-isle/isle_fight.js`; `lessons.json` |
| Which she may pick: the same as, or easier than, the lowest setting she beat an earlier gate boss at; never harder. At the first gate boss all four are open. The others are dimmed with why ("You beat a gate boss on Medium: from then on, Medium or easier."; after Easy: "... from then on, Easy only."). After a loss she picks again when she comes back. | | `game/shared/boss_rules.js` (`bossChoices`), checked in `rules_test.mjs` |
| The save keeps the setting each gate boss was beaten at; Gear shows it quietly under the level ("Blight Wraith: beaten on Medium"). | | `isle_growth.js`; `growth_ui.js` |
| What each setting does to the Blight Wraith (its blow on one witch, its sweep on both, every how many of its turns it sweeps, the seconds for its bar to fill, whether it strikes back at once when a thread snaps): Easy 22, 14, every 3rd, 3.8 s, no; Medium 42, 25, every 3rd, 3.6 s, no; Hard 48, 32, every 2nd, 3.4 s, yes; Crazy 60, 42, every 2nd, 3.0 s, yes. A frayed thread that mends was tried for Crazy and left at 0 (it made fights stall, not harder). Before the settings the wraith was one fight: 34, 20, every 3rd, 3.6 s; that lies between Easy and Medium. *proposal* | `gateBosses.wraith` | `bosses.json` |
| Measured by the virtual play testers (typical kit, 200 fights each): Easy: careful and card-follower always win, at worst about 40 and 50% down; even the random tapper wins 9 in 10. Medium: both always win, about half down; the player who never heals loses all; the random tapper wins 1 in 6. Hard: careful 7 in 10 (9 in 10 with the best kit), card-follower 6 in 10, never-heals and random 0. Crazy: careful about 1 in 6 (1 in 3 with the best kit), card-follower about 1 in 5, the rest 0. | | `docs/balance/home-isle.md` |
| Crazy growing to "virtually impossible" at the final boss (not built: the later lands do not exist): each land's Crazy tuned until the careful player with that land's best kit wins its line, falling about a quarter each land, from about 1 in 3 on Home Isle to under 1 in 100 at the final boss, **the Gnaw's Cold Heart** (Christopher, Dec 11: "It should be that thing"; already modelled in Eleven Altars, `creatures2/heartisle/gnaw.js`). *proposal* | `crazyGrowth` | `bosses.json` |
| The Cold Heart's fight on each setting (proposal, not built; its slip has it fought in three parts: coils cut with blades, spokes unwoven with spells, the heart by a great ritual): Easy, one part after another with time to heal, its Constrict lets go after a turn; Medium, in order, Constrict holds until the other witch strikes the coil, it Gnaws the root (both) every third turn; Hard, coils and spokes at once then the heart, Gnaw every second turn, a cut coil lashes back; Crazy, all three at once, a frayed coil knots again, the heart opens only for a great ritual in the turn after the last coil falls. | `crazyGrowth.finalBoss` | `bosses.json` |
| Test switches: `?boss=easy|medium|hard|crazy` skips the card; `?bossBeaten=hard,medium` pretends earlier gate bosses were beaten at those settings. | | `isle_fight.js` |
| While the picker or a staged fight is open, a lesson from the world steps aside (card and ring) and comes back after; only the picker's and the fight's own lessons show (`staged` in lessons.json), and they end with the fight. They no longer wait for the first lesson (walking) to be done. | `staged` | `lessons.json`; `isle_lessons.js` |
