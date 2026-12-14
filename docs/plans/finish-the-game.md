# Finishing Altars of Thariea: the brief every builder reads (Dec 14, 2026)

Christopher, Dec 14, 18:40 (America/Chicago 12:40): "Ok altars of thariea I want to see if you can finish it completely".
That ends the morning's pause (`docs/decisions.md`, Dec 14). It is also his test of how far Claude can carry a game on
its own, so the aim is the whole game, playable start to finish, not a slice.

## Read first (in this order)

1. `docs/HANDOFF.md`: his house rules (plain words, prove with pictures and numbers, uncluttered phone screens, his
   lore is his, witch models never change, Final Fantasy 9 for feel only, his other repos are read only).
2. `docs/decisions.md`: his words, newest first. Where anything differs from them, his words win.
3. `docs/how-it-is-built.md`: how a land page is made from Eleven Altars (EA) and Coven at build time.
4. `docs/plans/mirrormere.md` and Mirrormere's code (`game/mirrormere/`, `tools/mirrormere/`): the newest land, the
   pattern every new land copies (as Mirrormere copied Home Isle). Home Isle (`game/home-isle/`) has the creatures and
   the staged fights (`isle_beasts.js`, `isle_fight.js`, `fight_rules.js`, `isle_stage.js`), the gate boss with four
   settings, and the virtual play testers (`tests/home-isle/testers.js`, `playtest.mjs`).
5. The level plan: `docs/catalog/10-level-plan.csv` (each land's levels, rite, gear, spells, gate), and the rest of
   `docs/catalog/` (gear, altar items, spells, what teaches what, key items, lore to find).
6. EA's lore, read only: `/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/docs/lore/` (`2-chapters.md`:
   the eleven chapters, titles are Christopher's; `3-places.md`; `4-things-to-find.md`; `5-encounters.md`;
   `6-grey-hat.md`), `docs/regions.md`, `docs/design.md`, `docs/decisions.md`.

## The one game

Each land is its own page, `build/<land>.html`, made by `node tools/<land>/build.mjs`, as Home Isle's and Mirrormere's
are. The whole game (`build/altars-of-thariea.html`) is made later by `tools/game/build_game.mjs`, which takes every
land's page into one file and opens one land at a time. A land page only has to do three things for that to work, all
through `game/shared/journey.js` (read it):

- **Arriving:** `Journey.read('<land>')` gives what the witches carry (`carried.rules` is `A.save(st)` from
  `game/shared/altar_rules.js`). Load it as Mirrormere's `arrive()` loads `mere_arrive.json`'s save. With nothing
  carried, arrive as a player who finished the land before would (a baked arrival save, as `mere_arrive.json`; it can be
  written by hand from the level plan: the right level, the gear and spells of the lands before).
  Then show `Journey.card('<land>')`, the chapter's title card.
- **Saving inside the land:** as Mirrormere does (its own key in the browser's storage).
- **Leaving:** when the great altar is lit and the wind has eased, Noi's ship takes them on: call
  `Journey.leave('<next land>', { ...carried, rules: A.save(st), from: '<land>' })`. Gate bosses' settings:
  `Journey.beat(carried, '<land>', setting)` and `Journey.ceiling(carried)` (his rule: the pick may stay or go lower than
  the lowest setting an earlier gate boss was beaten at, never higher).

## What each land has when it is finished

The level plan's row for the land, made real, the way Home Isle and Mirrormere have it:

1. **The land to walk**, cut at one third from EA's own cut (`game/src/regions/<land>.js`), with Home Isle's look (Look
   A trees, half grass, one wind with gusts, the dusk look), water to wade and swim where there is water, its wall from
   EA's notes (`regions.md` "Its wall on foot"), the far land past it where EA has one, and the start where Noi's ship
   lands.
2. **The places at full size**: the great altar (EA `altars2`) on its site, and the land's places from EA's lore and
   files (`regions/places/<land>.js`, `chapter/<land>/` for Bogmire and the Heartwood, `props/` for the rite props,
   `heartisle/` for the keep). Ruins only, never living towns (EA `regions.md`); no tents (who the nomadic people are is
   his to say).
3. **Growing**: the land's levels with their bars, camp altars (Eleven Altars' own spreading at a third, flat dry clear
   ground only, fewer if there is no room: his Dec 12 rule), the finds (the level plan's gear; altar pieces only where a
   model exists), the candles the great altar's holders ask for, the rite that closes the land and what it teaches, a
   lesson the first time for each new thing (his Dec 10 rule), the great altar giving the next land's first level.
4. **Creatures and fights**: the land's animals (EA `creatures2/<land>/`) cursed and calmed in real time, never killed;
   the Gnaw's beasties as random staged fights; the gate boss (the land's great beastie in EA's lore) as a staged fight
   with Easy, Medium, Hard, Crazy, which must be beaten before the great altar can be lit; every fight played by the
   virtual play testers against targets before it ships.

## House rules for builders (helpers)

- **Write only in your own land's folders:** `game/<land>/`, `tools/<land>/`, `tests/<land>/`, `docs/<land>/`, and a work
  folder `/home/claude/work/<land>/`. `game/shared/` is read only: if you need a change there, make it in a copy inside
  your folder or as a patch in your own build (as `tools/mirrormere/build.mjs` patches a copy of Coven's cloth), and say
  so in your report. Never write in another land's folder.
- **Never use git** (the coordinator commits). Never write in Christopher's other repos or their clones.
- **Keep `docs/<land>/NOTES.md`** with a line after every finished piece of work: the server can stop you without
  warning, and the next helper starts from your notes.
- **Lore:** take names, places, creatures and what happens from EA's lore files and this repo's catalog. Do not invent
  new people, names or canon. Where the lore leaves a choice, make the most logical one from it (his Dec 10 rule) and list
  it in your report as "a call he can overrule". No character's face is ever shown. Noi (Grey Hat) is the one friendly
  face.
- **Models:** use the models EA and this repo already have (EA's creatures, props, places, altars; his candles and
  items). A new model only where nothing exists, sculpted very detailed (a million triangles or more), baked onto a light
  game model, painted from a picture that already exists; with no picture, use existing pieces and list the gap.
- **Size:** a land's page stays under about 26 MB; the land's own pieces (beyond what every land shares) under about
  6 MB. The whole game holds every land, so every megabyte counts.
- **The laptop first** (his Dec 12 words: "our main focus is that it runs smoothly and looks great on the laptop"), the
  phone second, with an uncluttered screen.
- **Testing:** this machine may have no browser that draws 3D. Always: the build runs clean; node tests for every rule
  and table (`tests/<land>/`, as `tests/home-isle/rules_test.mjs`); and write the page tests (Python Playwright, as
  `tests/mirrormere/`) so they can be run as soon as a browser is here. If a browser is here
  (`python3 -c "from playwright.sync_api import sync_playwright"` and a Chromium under `/opt/pw-browsers`), run them, one
  at a time, Laptop setting first, and take the pictures.
- **Report:** `docs/<land>/REPORT.md` in plain words for Christopher: what was built, what was checked and how, what was
  not checked, the calls he can overrule, the questions only he can answer, and the size of the page.
