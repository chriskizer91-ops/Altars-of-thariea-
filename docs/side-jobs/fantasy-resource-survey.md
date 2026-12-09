# A look through Christopher's Fantasy Item Modeling Resource (Dec 9, 2026)

Christopher: "I am building 3D models of just extra fantasy weapons and buildings that can populate the space. In my
fantasy items modeling resources repo ... there are buildings being modeled that you could potentially use. ... You
could send a sub-agent just to go look so you have an idea."

A read-only helper (Opus 5.5) looked through `chriskizer91-ops/Fantasy-item-modeling-resource-` as it stood at its
commit "Add reference packs for all five ruins and 15 props" (Dec 8). Nothing there was changed. This page is what it
found, shortened by the coordinator. The repo is his and is still growing, so this goes out of date; look again before
relying on it.

## The short of it

- **No building, ruin, tent or prop has a 3D model yet.** Each is pictures and picture prompts only.
- **19 small items are finished models** (GLB files): 17 ritual items and 2 weapons.
- The repo's own guides (`index.json`, the top `README.md`, `docs/HANDOFF.md`) lag behind: they leave out the whole
  buildings collection. Each collection's `catalog.csv` is the true list.

## What is in it

| Collection | Rows | With pictures | Modeled |
|---|---:|---:|---:|
| `collections/fantasy-weapons/` | 74 | 47 | 2 |
| `collections/ritual-items/` | 17 | 17 | 17 |
| `collections/altar-pieces-and-places/` | 47 | 33 | 0 |

### Buildings and ruins (all in `collections/altar-pieces-and-places/`, pictures only)

Each ruin has an outside and an inside picture, plus a reference pack in `art/refs/<ruin>/`: left and right side
views, a four-view sheet of the outside, the four inside walls, the empty inside, and three props.

- **U1 The Broken Watchtower** (its notes place it in Frostcrown). A tall round tower of mossy grey-lilac stone with
  gold bands, one side fallen away to show a spiral stair, a violet flame in a niche near the top.
- **U2 The Bell Chapel** (the Heartwood). A small stone chapel, roof part fallen, an open bell turret, an oak with
  purple blossom growing through a wall.
- **U3 The Old Stone House** (its notes place it on **Home Isle**: "left in a hurry. The kettle is still on the hook").
  A one-room fieldstone cottage, rotted thatch showing its rafters, a stone chimney, a plum-red door with wild roses
  over it, a lit window, a water barrel, a tumbled garden wall. Its four views are clean and agree with each other.
- **U4 The Castle Gatehouse** (the Heartisle). Two round towers either side of a pointed gateway with a half-raised
  portcullis, a gold crescent-over-heart crest, a torn plum-and-gold banner. It has two insides: the gate passage and a
  great hall.
- **U5 The Peat-Cutter's Hut** (Bogmire Fen). A turf-and-timber hut on stilts with a plank walk and a green lantern.

Four tents, with an outside and inside picture each and no reference pack: **N1 The Cutler's Stall** (a striped
plum-and-gold wagon stall with a knife table; its notes say Moon Faire), **N2 The Fortune Tent** (Moon Faire),
**N3 The Herders' Round Tent**, **N4 The Long Tent of the Glass Desert**.

No size is written down for any building. The helper's guesses from the pictures: the stone house 6 to 8 m long, the
watchtower 15 to 20 m tall, the gatehouse 15 m or more wide. Those are guesses.

### The 15 props (one picture each on black, pictures only)

- Watchtower: Brass Sighting Bowl, Observation Ledger, Signal Lantern.
- Chapel: Altar Candlestick, Broken Oak Pew, Wildflower Vase.
- Stone house: Cracked Slipware Plate, Hearth Kettle, Ladderback Chair.
- Gatehouse: Dais Chair, Feasting Ewer, Torn Castle Banner.
- Hut: Bog Herb Jar, Fen Witch Ward, Foxfire Lantern.

### Altar pieces that are only prompts so far (no picture, no model)

Six candle groups (Witching Hour Vigil, Fen Lamp Bowl, Bellwright's Candle Tree, Frostcrown Ice Candles, Sun Shrine of
the Mesas, Cresset and the Taper), three charms, five books.

### What is finished

- **Ritual items, all 17** (`collections/ritual-items/models/`): the same 17 this game already has in
  `assets/3d/items-01-17/`, among them the five altar pieces now on Home Isle's altars (Little Crescent Knives, Brass
  Crescents, Briar Crowns, Drip Candles in Lilac Wax, Lilac Blossom).
- **Two weapons:** the Highland Claymore (8,714 triangles, 1.40 m) and the Peat-Cutter's Hook Knife (7,024 triangles,
  26 cm).
- **Effects** (`effects/weapon-effects.js`): two blade effects made of particles and glow, "shadow" and "fate", written
  for weapons.

## How the look fits this game

The helper looked at the contact sheet and at the four-view sheets of the watchtower, the stone house and the
gatehouse. All share one style: hand-painted, moonlit, with warm light from inside, in plum, lilac, antique gold and
rose-maroon. They would sit naturally in Home Isle's dusk.

## What using them here would take

- **The props** suit his existing model method as it is (one object on black, a sculpt, a bake). A kettle, chairs, a
  pew, lanterns, a candlestick, jars and a banner are the things a town and its houses need.
- **The buildings have no method yet.** His method was made for single objects; the repo's own notes say a room "is
  built from its pieces ... not read from one picture". A building for this game also needs simpler copies for
  distance and a solid shape to walk into, as step 2 gave the landmarks. Working that out on one building (the Old
  Stone House is the natural first) is its own job.
- **His rules there:** he alone picks what gets modeled ("Don't model one he hasn't named"); his pictures in `art/` are
  never edited; every size is a proposal until he confirms it; the repo is meant to be a general resource, not branded
  with one game; **its licence is not chosen yet**.

## What could not be told

Real sizes; whether he means any of these for Altars of Thariea in particular (the stone house is the only one its own
notes tie to Home Isle); and what is on that repo's other branches (its notes mention a second batch of four weapons
on a branch this look did not include).
