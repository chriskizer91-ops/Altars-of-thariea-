# The ten epic altars

Christopher's ten altars, made from his 40 reference pictures (Dec 11 and Dec 21, 2026). In the game: `game/shared/epic/` (`baked/<key>.js` the stone, `altars/<key>.js` its colours, dressing and GAME spots) and `game/shared/epic_great.js`, which stands them in the lands.

| Land | Key | Altar |
|---|---|---|
| Home Isle | bower | The Lovers' Bower |
| Mirrormere | mirror | The Moonmere Mirror |
| Bogmire | fen | The Drowned Lamp of the Fen |
| Heartwood | bells | The Bell of Vows |
| Northwood | rookery | The Midnight Rookery |
| Harvest Downs | reaping | The Reaping Hearth |
| Stormwall | wreck | The Wrecklight Shrine |
| Frostcrown | frost | The Frostcrown Oracle |
| Red Mesas | sunshrine | The Sun Shrine of the Mesas |
| Glass Desert | hourglass | The Hourglass Reliquary |

To bake a stone again: `bake/<key>.js` is its carving. `run.mjs` and `pack.py` need Eleven Altars' `game/src` round them (put `bake/` and `tools/` in `game/src/epic/` there); the result is `baked/<key>.js`. The placing spots (GAME) are in the altar's own metres, 0 degrees is its front.
