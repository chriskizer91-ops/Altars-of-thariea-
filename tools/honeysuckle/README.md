# The Honeysuckle Isle: how it is made

The isle is a visit between Northwood and Harvest Downs, with no altar and no boss (`docs/decisions.md`, December 21, 2026).

- **Where it stands.** On the Tidemark map (Thariea-system-maps), centre at atlas (148.0, 1152.0) in tens of metres: 1480 m
  east, 11520 m south. The tower itself is at about (143.2, 1145.4). The game keeps the lands at one third of the map's size.
- **Ground.** `cut_honeysuckle.py` cuts the land from the map with `tools/map/` and writes `game/honeysuckle/honey_data.js`.
  The maps repository is only read, never changed.
- **The tower.** Christopher's `playable/Honeysuckle-Tower-Microcosm.html`, taken apart and baked onto lighter shapes in
  Blender: the scripts are in `bake/` (`SPEC.md` first, then `ext/` the outside, `int/` the eight rooms, `woods/` the trees,
  lamps and crystals). They were run in a work folder, so their paths need setting before another run. `pack_tower.mjs`
  packs what they make into `game/honeysuckle/tower/`.
- **The page.** `node --max-old-space-size=6000 tools/honeysuckle/build.mjs` writes `build/honeysuckle.html`.
- **The gift.** `game/shared/rules/spells.json` `gifts`: spells x1.2 for good, later bosses' curse (their health) x1.12.
  `give_gift.py` puts the gift into the baked arrivals of the lands after it.
- **To move it on the journey.** Move its line in `game/shared/journey.js` LANDS, then run `give_gift.py`.
