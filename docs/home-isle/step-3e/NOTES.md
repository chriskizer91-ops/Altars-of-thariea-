# Home Isle step 3e: working notes (helper's). Brief: coordinator Dec 10 (commit cff8aa2).
Christopher played on his phone: could not work out the chooser, the bridge or the climb. Build a teaching system
(lessons.json + isle_lessons.js): each new thing taught the first time, step by step, pointing at the real control,
moving on only when done; How to play in Gear; saved. Island: three bridges (Vinecall from ground only), a glow.
Order if time runs short: chooser, basket-to-bridge chain, climb; then altar lessons; then the rest.
Run tests one at a time (the machine restarted last time).

## Working
- Io's best with Vinecall from the ground too: garden 94.7 + Windcall 30 + Moonleap 22.2 + Starfold 0.3 = 147.2 near
  the island; the rim 108.1 + 30 + 22.2 + 0.3 = 160.6 (325 m away). Island surface 175.1 m (driftLift.up 97):
  14.5 m over her best anywhere, 28 m over her best near it. Kore from the garden (90.8): bridges ~113.5, 136.2,
  158.9, then a leap to ~182.6: three bridges exactly (two give 159.9 < 175).
- A bridge counts as ground (Io never has bridges; she reaches nothing by Kore's, only follows her as the other witch).
## Done
- Step 1 done (tested, kore.py 17/17, results-kore.json): island 175.1 m. Io best 160.5 m (rim, 325 m away), 143.2 m near
  it (Windcall+Moonleap; Vinecall refused in the air). Kore by touch from the garden (90.8): bridges 113.5, 136.2, 158.9,
  then onto the island: 3 bridges, 20 s.
- Found: with only "from the ground", Kore could save a bridge: the garden well (top 110) + Moonleap, or Windcall + Moonleap,
  then a bridge at ~132-143 m; or Windcall/Vinecall from a bridge. So two more proposals (abilities.json):
  windcall/vinecall fromGround "land" (not from a bridge); threadbridge notAfterLift (no bridge while a well, Windcall or
  Vinecall has carried her since she last stood). Code: isle_cast.js onBridge/bridgeUnder, w.lifted (isle_play.js).
  All four shortcuts tested refused.
- Bridge-as-ground judged both ways: Io unaffected either way (she has no bridges); for Kore, bridge-as-ground would let
  Windcall from bridge 2 (136 + 30 + 22 = 188) skip the third bridge. So: a bridge does NOT count as ground for them.
- Step 2 done: the glow (finds.json driftGlow, a proposal). Brightening the veins' light (uLit 3.2) showed NO difference on
  the phone (already at full), so dropped. Kept: (a) the fifth island's own lilac veins run wider (EA island builder,
  patched to take o.veins: 0.94 instead of 0.988, about four times as much underside); (b) the shards' own gold
  glimmer, seen from up to 700 m (others 45 m), motes 2.6 m (others 0.22 m), spilling over the island's rim and
  drifting down under it. Gone once taken. Pictures glow-garden-on/off, glow-valley-on/off (tests/home-isle/glow_pics.py,
  results-glow.json): garden 52 m across / 84.5 m below; valley shore 150 m across / 171.6 m below; 1.52 M and 1.69 M tris.
- Step 3 (built, not yet tested): lessons. game/home-isle/lessons.json (33 lessons, words + triggers + points + done),
  game/home-isle/isle_lessons.js (engine: queue, card, ring, world marker, How to play in Gear, save/load, old-save
  judging by 'oldSave'). Events from isle_play.js (jump, moonleap, glide, fell, dash, swap, updraft), isle_cast.js
  (spellList, pick, cast:<id>, castAny, castAir:<id>), isle_growth.js (kindle, kindleCast, riteBegin, rite:<kind>, take,
  takeGear, rest, learned, level, barStop, greatStand, greatLit, windEdge, eased). Lessons off in tests unless &lessons
  (?test without &lessons), so earlier tests are untouched. When on: the opening tip and the Moonleap/updraft toasts
  are not given (the lessons teach those). Vinecall's words: "...skyward, from the land under your feet." (was "Once in the air.")
- Walk test (tests/home-isle/walk.py + walker.py) holes found and fixed so far:
  1. altar lesson "Tap a piece": the piece row was below the screen in the altar view: the engine now scrolls the
     pointed thing into view; the card now keeps clear of a screen's heading (it covered "Your altar · Level 1").
  2. climb lesson assumed Kore with Threadbridge in hand (true after the basket lesson, not on a replay or a later
     visit): two steps added that pass by themselves when already so ("play as Kore", "Pick Threadbridge").
  3. island lesson: her follow camera cannot look up 58 degrees (it always looks at her head): the step now turns the
     camera ("glance") from behind her up to the island while the card shows, then gives it back.
  4. practice climb: the straight way from the start to the Drift's first island runs through the Moonstair's updraft
     well, which lifted her off her bridge and spoiled every try: the practice spot is now chosen clear of wells.
  5. the way out: the sea past the shore is too deep to walk into (EA rule); the wayOut lesson said "walk out". Now:
     "from the shore, Jump, Jump again, and glide out over the sea"; it starts near the shore (new event nearWayOut;
     before it waited for 60 m from the wall, out at sea, so it never showed). Lessons now continue after "Back to the
     island" (they stopped while G.left).
  6. island lesson: on the garden as Io, or with another spell in hand, the climb could not start: two steps added
     (play as Kore; pick Threadbridge), passing by themselves when already so. The three-bridges step now stays up
     (no Got it) until the island is reached, while she is within 120 m of it (it was the longest unguided stretch).
  7. wind lesson: done on Got it only (it closed itself where the wind was already weak).
- lesson_pics.py: 36/38 first run (wind and a Skip check wording); pictures were black (screenshots without a draw):
  fixed (m.step before each).
- rules-as-built.md (3e) written; lessons.md generated by tools/home-isle/lessons_md.py (32 lessons, 83 steps).
- walk.py: 15/15 (first full pass). 23 lessons met, 60 steps shown, 9 travels; island in 3 bridges, 22 s.
  (the test itself waited for the altar's set card's Done before travelling on: a test timing fix, not a teaching hole)
- step_pics.py ok (chooser 3 steps, climb 8 steps by touch); lesson_pics.py 38/38 (every first step, 13 px min, nothing
  covered; Skip; How to play; lessons 0.00 ms median of a frame); reload_lessons.py 10/10 (reload; old saves A/B/3d).
  Old-save 'wore' judged by a thing to wear found (each witch starts wearing her first blade).
- Next: earlier tests one at a time (d_rest3e.sh), measure, sheet, report.
- Earlier tests, one at a time (e_all.sh / e_all.log): rules 67/67 (proposal check updated to "land"/notAfterLift),
  kore 17/17, cast_rites 21/21, basket_pics 3/3 (now writes to step-3e), gear_forms 5/5, switches 12/12, weave 9/9,
  pace ok, growth phone 53/53, laptop 53/53, landmarks: Drift 1-4 and the garden all land, checks: 0 errors,
  measure phone heaviest 2,014,896 (mean 1.76 M), save_load 12/12. Page 15,741,562 bytes.
- lesson_pics rerun after the gr-acts change: 38/38. Sheet: home-isle-3e-sheet.jpg 1080 x 6896.
- DONE. Report handed back.
