# Home Isle step 4: working notes (helper). Brief: coordinator Dec 10 after 3e commit.
Order: animals in world (+lesson, saving) -> staged fights -> wraith -> pace. Run slow tests one at a time.
## Done
- 3e follow-up: "look around" now needs 0.4 rad of turning (was 0.8), isle_lessons.js.
- Part 1 built: game/home-isle/beasts.json (placing + numbers), isle_beasts.js (EA creatures.js + m7.js, patched in
  ea_patches.mjs for Home Isle's water/wall/collide), wired in isle_cast.js (bolts hit animals via R.boltPower; Lunar
  Mend / Bramble Cradle via castOther), isle_growth.js (save 'beasts'), isle_play.js (load with &creatures in tests).
  build.mjs no longer stubs m7data.js: page 19.49 MB (was 15.74).
- 28 animals: 4 calm + 2 cursed near the start, 4 round each Spire place (Ember, Hollow, Tide), 10 scattered (55% cursed).
- beasts.py first runs: all five calmed by Cast taps (1-2 taps; Kore helps a lot), lunge 10 light, Blade 55->48.4 and
  push 1.6->3.2 m, Bramble Cradle thorns 0.198 first / 0.33 full. Fixing: thanks check per animal; Lunar Mend compare.
- beasts.py 13/13; beasts_walk.py 7/7 (fresh, cards only: calmed, thanks; reload keeps calmed + lessons);
  measure phone with animals: heaviest 2,017,268 (start area), mean 1.77 M. Lessons: beast, thanks, blade, hurt.
- f_all.sh (earlier tests one at a time, creatures off by default): rules, lesson_pics 42/42 (now with &creatures),
  reload 10/10, kore 17/17, cast_rites 21/21, basket 3/3, gear 5/5, switches 12/12, weave 9/9, growth 53/53 x2,
  landmarks drift lands, checks 0 errors; save_load and walk3e running.
- PART 2 SIZE QUESTION: the meadow's arena page is 8.06 MB (its own copies of both witches, Coven battle); carried as
  in the meadow -> about 27.5 MB. Stop after part 1 and ask the coordinator (brief: tell choices if far past 20 MB).
- All earlier tests pass (f_all.log: incl. save_load 12/12, walk3e 15/15). beasts.py 13/13 final, beasts_walk 7/7.
- Sheet home-isle-4-sheet.jpg (1080 x 4046), rules-as-built.md, lessons.md (36/88). Page 19,488,577 bytes.
- STOPPED after part 1, handing back with the page-size question for part 2 (arena +8 MB -> ~27.5 MB).
