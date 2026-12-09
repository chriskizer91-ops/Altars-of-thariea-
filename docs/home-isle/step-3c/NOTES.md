# Home Isle step 3c (stage B): working notes (helper's, for picking up after a restart)

Brief: coordinator message after stage A (commit ccef3d6): casting in the world, six rites (three central), Kore's own
way, first and full forms, pace again, tests, sheet. Order if time runs out: casting + Kore first, then rites, then forms.
Scratch: /home/claude/work/home-isle-3/ (c_ prefix). No git.

## What I found in Eleven Altars (read only)
- World casting in EA (main.js cast): only Starbolt (Io, one homing bolt) and Jest Sparks (Kore, three fanned sparks),
  as Bolts (magic.js). A bolt that strikes an unkindled altar kindles it; a rite altar only says "holds a rite".
  Special (Io: a ring burst; Kore: Mirage decoy + dash). The elemental spells (Emberleaf, Tidewhisper, Rootsnare,
  Gale Knot), the heals (Moonwell, Lunar Mend) and Bramble Cradle have NO world look in EA (fight-only).
- Field rites (fieldspells.js FieldRites): lantern, windcall, moonstep, threadbridge, starfold, vinecall, each with its
  look, sound (rites.js chime) and cooldown. Rites (rites.js openRite): six puzzles in a panel; RITES kinds = votive,
  bell, basin, loom, orrery, graft (the shrines' kinds in isle_layout ALTAR_SPOTS).
- This page's movement already has jump, Moonleap (+~22 m), glide and four updraft wells, and swimming.

## Plan
1. game/home-isle/isle_cast.js: Bolts + FieldRites in this page; chooser list; Cast button + one chooser button.
2. Rites on the six shrines (prompt "Begin the rite"), XP 30+15, st.rites; great altar asks 3 rites (levels.json).
3. Kore's piece + problem.  4. Forms (rules + Gear).  5. Save.  6. Tests, pace, sheet, report.

## Done
(nothing yet)
- Casting: game/home-isle/isle_cast.js (Bolts, FieldRites, Cast button #bCast + chooser #bSpell with list); wired in
  isle_play.js (cast var, update, Moonstep floor). Rite spells in abilities.json as kind 'field' (learn {} so only
  rites teach them; threadbridge learn {kore:60} from the Basket of yarn, a proposal: items.json basketOfYarn, kind
  'cloth' in altar-pieces.json, found at Thimble Cottage d[3.5,7.5]). Rites: isle_growth beginRite/kindleShrine/riteOf;
  great altar asks rites bell, orrery, votive (levels.json); altar_rules greatState plain "Still to do: ..." line;
  st.rites saved (A.save/load); chooser saved. rules_test 58/58. Smoke: casting works, list shows.
NEXT: tests/home-isle/cast_rites.py (cast kindles; six rites solved through the panel; spells' looks; great altar).
- cast_rites.py: 21/22 first run (Moonstep shore search fixed). kore.py 8/8 (Basket of yarn at Thimble Cottage;
  Kore climbs onto the Drift's first island from the ground: Moonleap, Threadbridge while rising, leap again; Io from the
  same spot reaches 29.6 m of 38.1). Honest: Io can still get up there by the Moonstair's stair + glide, or the
  Sky Garden updraft; no place on this island is closed to Io (all terrain walkable, Moonleap ~24 m, glide, 4 wells).
- Forms: altar_rules formOf/formWords/firstForms; abilities lunarMend/brambleCradle firstForm + forms.full (Coven
  rules.js: heal 380, thorns 0.33); levels.json firstForm 0.6; chooser "first form"; Gear "First and full forms".
  rules_test 64/64. growth.py adjusted (five plain shrines; three central rites by rules steps). balance: island 525 XP.
- pace_policy: rites (puzzle seconds), central rites before the great altar, sets labelled found/bar. pace.py -> 3c.
- New tests: cast_rites.py, kore.py, cast_think.py; save_load.py has stage B and stage A save parts.
- Batch script: /home/claude/work/home-isle-3/c_all.sh (log c_all.log).
NEXT: run batch; look at pictures; sheet make_sheet3c.py; rules-as-built (3c); report.
- FINAL: rules 64/64, cast_rites 22/22, kore 8/8, save_load 11/11, gear_forms 5/5, growth phone/laptop 53/53,
  switches 12/12, weave 9/9, checks.py + landmarks.py no errors. Sheet home-isle-3c-sheet.jpg 1080 x 5354.
  Page 15,702,190 bytes (+37 KB). Heaviest 2.00 M. Pace: great altar 10.2 min shortest, 21.7 min everything.
  Report handed back. Stage B done (forms' visible difference waits for fights; Kore's problem not a true gate).
