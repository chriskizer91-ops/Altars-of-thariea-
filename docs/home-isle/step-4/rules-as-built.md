# Home Isle, step 4 (part 1: the animals in the world): the rules as built

One page. What each rule is, its number, and the file where the number lives. Everything marked *proposal* is the
helper's, not yet Christopher's. The rules of steps 3b to 3e are unchanged (`docs/home-isle/step-3e/rules-as-built.md`).

## The animals

| Rule | Number | Where it lives |
|---|---|---|
| The home valley's five: Rot-Stag, Thornhound, Wickstoat, Glowcap (Christopher's M7 models) and the Gloam Moth. Eleven Altars' own creature code: they graze or wander, see a witch, give a spark, chase and lunge. | sight, lunge, speed: Eleven Altars' `SPECIES` | Eleven Altars' `game/src/creatures.js` (read only; four small changes for this island's water and wall, `game/shared/ea_patches.mjs`) |
| How much calming each needs. | Rot-Stag 90, Thornhound 55, Wickstoat 60, Glowcap 50, Gloam Moth 45 | `game/shared/rules/foes.json` (`curse`), the same as Eleven Altars |
| Where they live: Eleven Altars' own placing, moved onto this island. 4 calm ones and 2 cursed ones (a Thornhound, a Rot-Stag) near the start, at Eleven Altars' own distances; 4 round each of the three Spires' places (Ember, Hollow, Tide; the first two of each four are Thornhounds); 10 scattered, 55% cursed. 28 in all, 22 cursed. *proposal counts* (its valley holds about 140 on nine times the land) | `startCalm`, `startCursed`, `perSpire` 4, `scattered` 10, `scatteredCursed` 0.55, `mix` | `game/home-isle/beasts.json` |
| How many are awake (moving and drawn) at once: the nearest within 170 m. Only those the camera can see are drawn. *proposal* (Eleven Altars: 16, 28, 34) | Phone 5, Laptop 12, 10M View 16 | `beasts.json` `awake` |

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

## The lessons (part 1)

Four new lessons, same card, ring and "moves on when done" as step 3e (`lessons.md` in this folder, all 36):
a cursed animal (Cast, keep casting), calmed (the thank-you), Blade, her light.

## Tests

In the tests (`?test`) the animals are off unless the address has `&creatures`, so the earlier tests run as before.
