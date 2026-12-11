# Animals and beasties: what has a model, and what is only designed (Dec 10, 2026)

Chris asked: "Just list all the ones that we already have models of and then ones that we have designed for but no
models of". Gathered by the coordinator from the write-ups and file lists of his repos (Eleven Altars, Coven of the Moon
Faire, The Cast of Five, this repo). Each model was not opened one by one. Aethermoor M7's own repo was not open in this
session; what is said about it comes from Coven's note of November 23 (`docs/foes-from-m7.md`).

Nothing here decides where a creature lives in Altars of Thariea. That is Chris's to say.

## 1. Have a model

### In Eleven Altars (about 100; each with a cursed look and a freed look and its moves)

Lands are Eleven Altars' own, by number. "His" means one of Chris's Aethermoor M7 creatures.

| Land | Animals | Great beast | Beasties (the Gnaw) | Great beastie |
|---|---|---|---|---|
| 1 Home valley (the Moonwood) | Rot-Stag, Thornhound, Wickstoat, Glowcap (all his), Gloam Moth | none | Blight Wraith | The Hollow Star and its three Spires |
| 2 Mirrormere | grey heron, otter, pike, dragonfly, lake elk cow and bull | Stillwater, the Heron Queen | snarls (fishing float, lure), mirrorlings (heron's, otter's) | The False Moon |
| 3 Bogmire Fen | bittern, fen toad, eel, marsh lantern, water vole, bogcap | Old Gulp, the fen toad | snarls (dead lamp, lamp-hook), pole-walker | The Lantern Choir |
| 4 The Heartwood | tawny owl, badger, the old grey badger, wild boar, red deer hind and stag, pine marten, Sapwight (his) | The Elder Hart | snarls (handbell, candlestick), Rotwarden (his) | The Knell |
| 5 Northwood | lynx, pine wolf, raven, wild boar, pine marten | Nightwing, the great owl | snarls (shed antler, old bone) | The Bare Crown |
| 6 Harvest Downs | feral goat, crow, rook, brown hare, harvest mouse and a swarm of them, wild horse, wild boar | The Chalk Mare | snarls (sickle, weathervane), scarecrow | The Gleaner |
| 7 The Stormwall | gull, puffin, sea eagle, grey seal, shore crab, cliff goat | Horncliff, the great ram | snarls (net, cork float), anchor husk | The Wrecklight |
| 8 Frostcrown Peaks | snow hare, snow lynx, mountain goat, ptarmigan, snow Wickstoat (his) | The Hoarmantle (his) | snarls (icicles, frozen bell), rime wraith | The Rime Orrery |
| 9 The Red Mesas | jackrabbit, bighorn sheep, vulture, rattlesnake, collared lizard, Forge-Spark (his) | Old Shellback, the mesa tortoise | snarls (painted pot, water jar), mirror husk | The Third Sun |
| 10 The Glass Desert | fennec fox, oryx, sand viper, glass scorpion, desert moth | Old Sounding, the sand whale | snarls (desert glass, caravan bottle), hourglass husk | The Hourglass |
| 11 The Heartisle | wild pony, swan, hare | The Hearth Swan | none small | The Gnaw's Cold Heart |

- The deer, elk and Elder Hart share one newer deer body (the `deer` session, November 29).
- Io's glowing spirit of the great beast is built for lands 8, 9 and 10 (and the Hearth Swan is described as one). For
  lands 2 to 7 the write-ups call the glowing spirit "a later job".
- Where they are: `game/src/creatures2/` (lands 2 to 11), `game/src/creatures.js` and `game/src/m7data.js` (land 1).

### In Coven of the Moon Faire (built for staged fights)

- **Eight of his M7 creatures:** the Rotwarden, Glowcap, Forge-Spark, Thornhound, Sapwight, the Rot-Stag, the Wickstoat
  (white, nine ice spines), the Hoarmantle.
- **Coven's own, built in code:** the bramble horror, the bramble colossus, the wisp, the frost wisp, the wraith and the
  great wraith, the knight, the Halcyon paladin, the final fire; and Lunara and Envoi.

### Already in this game's rules file (`game/shared/rules/foes.json`, numbers only)

Rot-Stag, Thornhound, Wickstoat, Glowcap, Gloam Moth, Blight Wraith: Eleven Altars' home valley six.

### In Aethermoor M7, not brought into either game (from the November 23 note)

- 54 creatures with a model sheet painted by Chris; 29 built in full detail, 24 more built in code from rigid pieces.
- Built in full detail and not brought over: Willow-Wight, Briarling, Marsh-Light, Boglurcher, Rotgrub, Rockling,
  Peak-Troll, and the named bosses (Briarmaw, the Lantern Mother, Grandfather Willow, Old Jaws, Gorrow the Mire-King,
  Old Snag and others).
- Built in code and not brought over: Mirage Wisp, Rime-Wraith, Thunder-Roc, Old Horn, the desert ones, the iron and
  forge ones, the moths, the drowned.

## 2. Designed, no model

- **The home valley's snarl things:** candle stub, thimble, spoon, star shard. They are on Eleven Altars' master list
  for land 1; no model of them was found. (The snarl's knot itself exists.)
- **The Cast of Five's pictures** (`assets/2d/` in that repo), with no model made from them:
  - foes: Corrupted Boar, Corrupted Fox, Corrupted Heron, Corrupted Owl, the Dead Forest Stag (boss);
  - spirits: the Elderwood Stag, the star hare spirit, Envoi the Letter Wyrm, Lunara.
  - Eleven Altars has a boar, a heron and an owl of its own; they were not made from these pictures. Nothing has a fox
    model except the fennec. Lunara and Envoi exist in Coven, built in code.
- **The rime wolf:** his M7 sheet, no model.
- **Io's glowing spirits for lands 2 to 7:** the freed great beasts are modeled; the glowing spirit version is not.
