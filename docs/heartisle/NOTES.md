# Heartisle builder notes (wave 1: steps 1 to 3)

Started Dec 14, 2026. One line after every finished piece. If you are a new helper: read this, then the files it names.

- Read the brief and house rules. No 3D browser here (/opt/pw-browsers has no Chromium): node checks only; page tests written for later.
- Copied Mirrormere's game files into game/heartisle/ as heart_*.js/json (contents still Mirrormere's until each is rewritten; see later lines).
- Cut done: tools/heartisle/cut_heartisle.py -> game/heartisle/heart_data.js (39 KB; 88x88 cells of 13.3 m; island ~560 m; keep site r 122 kept full size at x 13.3 z 80; spawn 33.3,-166.7 on the north shore at the causeway's foot). Picture: /home/claude/work/heartisle/scratch/heart_cut.png.
- Keep pieces slimmed: tools/heartisle/slim_keep.py -> /home/claude/work/heartisle/gen/keep/*.baked.js (21.5 MB -> 4.79 MB, models kept, pictures smaller).
- Lesson: running tools/mirrormere/build.mjs rewrote /home/claude/work/mirrormere-1/gen/bundle-parts.txt (same content). Never run another land's tools again.
- New land files written (fresh, not Mirrormere's): heart_layout.js (EA keep layout re-exported, road, spots, camps, FIGHTS/ENDING slots), heart_keep.js (EA keep.js ported and mirrored z: towers, walls, hall, greatest altar, statues, braziers, rite beams), heart_look.js (shared look helpers), heart_place.js (island place hooks: shore wall, terrain, bowl, road, trees), heart_world.js (HeartWorld: sea, far land), heart_marks.js (spots, great altar, room under the keep, camps). Old Mirrormere copies parked in /home/claude/work/heartisle/old/.
- Step 3 rules: tools/heartisle/rules_plugin.mjs (overlay: shared -> Mirrormere -> heart_levels.json / heart_tables.json), heart_finds.json (finds, places, lines), tools/heartisle/arrive.mjs -> heart_arrive.json (hand-made arrival: Mirrormere done, level 20, 620 XP, 20 candles).
- heart_rite.js (Rite of Ten Roots: one press per tower foot, any order; KEEP.rite beams). heart_growth.js, heart_cast.js, heart_spells.js, heart_under.js, heart_trip.js adapted (edit script /home/claude/work/heartisle/edit_growth.py).
- heart_play.js adapted: Heart* classes, chapter card 'heartisle', current toast, solids.floor wrapped with marks.floor (keep's dais/walls/causeway), room under the keep (ROOM flag, goRoom fade, roomWorld wraps h/wlAt/windAt/holdInside/collide, roomCam).
- heart_marks.js buildRoom: PointLight removed (emissive stone instead, no shader recompiles); stair foot moved inside the room wall.
- heart_lessons.js/json rewritten for the Heartisle (33 lessons; reads Mirrormere's save too; 'known' = Mirrormere ids). Old json in work/heartisle/old/.
- page.html: title and heading.
- tools/heartisle/slim_items_heart.py -> work/heartisle/gen/items_heart.js (2.04 MB; Last-Act.glb has no normals: worked out in my tool; its alpha mask is lost).
- tools/heartisle/plugin.mjs (bundling plugin, shared by build and tests) + build.mjs: BUILT build/heartisle.html 21.7 MB; own pieces 5.78 MB (size.json in work/heartisle/gen).
- tests/heartisle/land_test.mjs: builds the land in node (fake DOM + small PNG reader); 18/18 pass (sea all round, start, road, keep, towers, room, camps, current, slots).
- tests/heartisle/node_page.mjs (the land built in node, shared), play_test.mjs (HeartGrowth/HeartCast played: camp altar, place, 10 towers, rite, save/load, greatest altar, ending card, stair, room, finds): 18/18. rules_test 24/24, lessons_test 9/9, land_test 18/18.
- Fixes found by play_test: the ten-wick candle moved 5 m off tower 0's foot (it hid the tower's prompt); "The The ..." in find/take words; "The the Stormwall tower"; the ten "X: learned" toasts at the first XP (arrival pieces marked told); the ending card now comes after the altar card's Done (onClose), not over it.
- tests/heartisle/drive.py + page_test.py written for a browser (not run: none here).
- Rebuilt: build/heartisle.html 21,673,275 bytes; own pieces 5.78 MB.
- Next: docs/heartisle/REPORT.md, then the handback.
