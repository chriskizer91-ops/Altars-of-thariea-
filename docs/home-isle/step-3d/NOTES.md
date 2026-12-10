# Home Isle step 3d: working notes (helper's)
Brief: coordinator after stage B (commit abd4bcf): Threadbridge Kore's alone (Weaver's Rite gives the Basket of yarn,
teaches nothing; basket no longer at Thimble Cottage); lift the Drift's fifth island above Io's reach; Kore climbs by a
thread stair; something of Kore's waits there (proposal: Splintered shards from camp altar 3); Drift 4 -> garden step;
central rites: Briar Bell vs Glasswater measured; saves A and B load. No git.

## Working (probe d_probe.py)
- Highest standing place Io can reach: terrain 108.0 m at (-157, 329) (the south-west rim), far from the garden;
  near the island: the Sky Garden's highest floor 94.7 m (garden ground 90.1). Garden well top 110.1.
- Io's chain (EA numbers): jump +1.5; Moonleap vy 24, rising decel 13 -> +22.15; Windcall column +30 above where cast;
  Vinecall vy 21 -> +16.96 (once in the air, resets Moonleap); Starfold in air vy>=2 -> +0.15 each (x2).
- EA's Windcall has no ground check: cast at each apex, chained, it climbs without end. So no height is out of Io's
  reach unless Windcall rises from the ground: PROPOSAL (data: abilities.windcall.fromGround).
- With that: from the garden 94.7: column 124.7, Moonleap 146.9, Vinecall 163.8, Moonleap 186.0, Starfold x2 186.3.
  From the rim 108: 199.6 apex but 325 m away: glide (ratio ~6.25) loses ~52 m -> ~147 at the island.
  => Io's best landing near the island ~186.3 m. Island surface placed at ~205 m (margin ~19 m).
- Kore pure thread stair from the garden (94.7): each step leap +23.65, bridge cast while rising (vy<4) -> +23.0;
  4 bridges (186.7) then leap 210.4 -> glide onto 205. EA wait 16 s > bridge life 14 s: a stair is impossible;
  PROPOSAL wait 4 s (data abilities.threadbridge.wait).
## Done
- Built: data (abilities threadbridge no rite, wait 4, windcall fromGround; finds.json riteGives, driftLift up 142 ->
  220.1 m, shards on The Drift 5 d[3,3] up 280, basket no longer found; levels.json central rites basin/orrery/votive);
  isle_layout lifts Drift 5; isle_growth rite gift + panel line + told line, placeSpot Drift, load migration (Io loses
  threadbridge, Kore keeps, basket given if loom done), haveAll gives rite gifts; isle_cast windcall ground rule + wait.
- kore.py rewritten: 13/13 (Io best 198.9 at the rim, 181.6 near it; island 220.1; Kore by CDP touch 5 bridges 32 s).
  Note: CDP touchEnd must name the lifted finger only.
- Central rites: pace Briar Bell 10.1 min / 1,357 m; Glasswater 10.3 min / 1,238 m -> chose Glasswater (north side).
- Batch: /home/claude/work/home-isle-3/d_all.sh -> d_all.log. NEXT: sheet make_sheet3d.py, rules-as-built, report.
- 17:31 after the server restart: stopped the d_all.sh batch (save_load.py looked stuck: 3 GB, Python at 80%).
  cast_rites had crashed in the batch (NameError: the loom block had replaced the generic 'ok'); fixed: 21/21.
  rules_test 67/67. Running the rest one test at a time now.
- save_load.py alone: 12/12 (not hung, only slow: about 15 minutes, 3 GB). kore 13/13, cast_rites 21/21.
- Remaining, one per line in d_rest.log (runner d_rest.sh skips a test whose line already says pass):
  basket_pics gear_forms switches weave pace growth-phone growth-laptop landmarks checks measure0 measure1.
- d_rest: basket_pics 3/3, gear_forms 5/5, switches 12/12, weave 9/9, pace (Glasswater: great altar 10.3 min, out 11.4,
  1,238 m; everything 22.4 min; Drift 5 shards at 11.0 min), growth phone 53/53. Sheet script make_sheet3d.py written.
- Drift 4 -> garden failed (apex 91.8 vs 90.1): finds.json driftStep raises island 4 by 5 m. measures: heaviest 2.01 M. Re-running landmarks.
- Drift route rerun: all four islands then the garden land (from island 4 the top of the leap is 96.7 m). Steps 1-2
  checks.py: no errors, held at the coast. island_pics.py retook kore-1/kore-2. Sheet home-isle-3d-sheet.jpg 1080 x 4060.
  rules-as-built.md (3d) written. DONE: report handed back next.
