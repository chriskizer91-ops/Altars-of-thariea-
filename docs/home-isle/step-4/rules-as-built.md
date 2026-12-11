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

Six new lessons (a cursed animal, calmed, Blade, her light; a staged fight in four steps; the Blight Wraith), same card, ring and "moves on when done" as step 3e (`lessons.md` in this folder, all 36):


## Staged fights (part 2)

| Rule | Number | Where it lives |
|---|---|---|
| Walking on open ground, a fight can start: one chance per metre walked. About one every 830 m (at a run, about every 2 minutes). *proposal* | `encounter.perMetre` 0.0012 | `game/home-isle/fights.json` |
| None in the first 300 m of a game, none for 250 m after a fight; none in the air, swimming, while an animal chases her, mid-rite, while a lesson card shows, in Gear or the altar view, or within 45 m of a camp altar, 30 m of a shrine, 60 m of the great altar or the start. | `calm0` 300, `calm` 250, `notNear` | `fights.json` |
| The fight is staged where the witches stand (no second copy of the witches, no stage model): the night closes in, the witches stand side by side facing the foes, it opens again; won or fled, they are back exactly where they were (0.000 m off in the test). | | `game/home-isle/isle_fight.js` |
| Turns: Coven's rule (its engine.js): each one's bar fills while nobody acts and stops while anyone does; a witch whose bar fills gets her menu; witches before foes. *proposal seconds* | Io 3.2 s, Kore 3.0, snarl 4.2, wraith 3.6 | `fights.json` `gauge` |
| Her menu: every spell in her chooser (what she knows, what the altar lends, what she wears; first or full form), Blade, Run. Travel spells (the six rite spells) show, dimmed: "a travel spell, not for a fight". | | `isle_fight.js` |
| Numbers: this game's rules (Eleven Altars' spellHit, heal, bladeHit, hurt). Lunar Mend heals both (first 228, full 380); Bramble Cradle sends back thorns from the next 3 blows; Mirage makes the next blow at Kore miss. | `thornsTurns` 3, `mirageTurns` 1 | the rules; `fights.json` |
| Snarls: 1 (a quarter of the time), 2 (half) or 3. Each is Eleven Altars' snarl knot (its `threads.js` makeSnarl), 0.9 m, wearing one of Christopher's drip candles (the lore's candle stub; no model of the stub, thimble, spoon or star shard exists). Its blow: 9 before her Guard. *proposal* | `packs`; `snarl.size` 0.9, `hit` 9; snarl `curse` 120 | `fights.json`; `game/shared/rules/foes.json` |
| A snarl cut loose: its threads fade and its candle drops, ordinary again. +8 XP each. *proposal* | `cutSnarl` 8 | `game/shared/rules/xp.json` |
| Run works one try in two (Coven). Lost: both wake at the nearest raised camp altar or the start, light full. | `run` 0.5 | `fights.json` |
| The camera (the test meadow's lessons): behind and above the witches so the whole stage and each move fit an upright phone; it turns to a witch from her side as she casts (her face stays under her hat or veil). | `cam` | `fights.json` |
| The fight's screen: the foes' names and curse bars at the top; the two witches' light and turn bars at the bottom; her menu only on her turn. Text 13 px or more. | | `isle_fight.js` |

## The Blight Wraith (part 3, built, its full check still to come)

| Rule | Number | Where it lives |
|---|---|---|
| Eleven Altars' Blight Wraith (its entity.js look, without its light), at the Ember Spire's place (its lore: three wraiths guard the Ember, Hollow and Tide Spires; Home Isle has one, at the Spire's place nearest the great altar, 125 m from it). It rises when the witches come within 40 m, then the staged fight. *proposal* | `wraith.at`, `rise` 40 | `fights.json` |
| 700 curse, 4 threads (each quarter snaps); its blow 20, every third turn a sweep of 13 on both; no running. | `hit` 20, `sweep` 13, `sweepEvery` 3 | `foes.json`, `fights.json` |
| The great altar asks for it cut loose first (one switch). *proposal* | `asks.wraith` true | `game/shared/rules/levels.json` |
| Cut loose, it is saved and stays gone. | | `isle_growth.js` |

## Tests

In the tests (`?test`) the animals are off unless the address has `&creatures`, fights unless `&fights`, random fights unless `&encounters`; without fights on the page the great altar does not ask for the wraith. So the earlier tests run as before.
