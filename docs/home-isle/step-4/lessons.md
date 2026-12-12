# Home Isle, step 4: the lessons, as built

Every lesson the page teaches, in order, with its words exactly as the card shows them on a phone. All of it comes from one data file, `game/home-isle/lessons.json`: change a word there and the game changes; no code needs touching. These are proposals: the words are the helper's, using Eleven Altars', Coven's and your own names for things.

How a lesson behaves: it starts by itself the first time its trigger happens; one shows at a time (others wait in line); each step is one sentence in a small card near the top of the screen, with a pulsing gold ring round the real button, or a gold marker over the thing in the world (an arrow at the screen's edge when it is off screen); a step moves on only when you do it (a step that only tells has a "Got it" button); a step about a place you are not at waits with no card and comes back when you are there; "Skip" ends the lesson. Each lesson is shown once and saved. Gear's first page ends with "How to play": every lesson met, each can be shown again. On a laptop the card names the key instead (Space, Shift, F, V, E, G, Q).

40 lessons, 97 steps.

## 1. Walking and looking

- Starts: a moment after the game begins.
- In a save from before the lessons, counted as done if: always.

1. "Drag on the left side of the screen to walk."
   - Laptop: "Walk with W, A, S and D."
   - Points at: a ring where the left thumb goes
   - Moves on when: moved
2. "Drag on the right side to look around."
   - Laptop: "Move the mouse to look around."
   - Points at: a ring where the right thumb goes
   - Moves on when: looked

## 2. Jump, Moonleap and gliding

- Starts: when the "move" lesson is done or skipped.
- In a save from before the lessons, counted as done if: always.

1. "Tap Jump."
   - Laptop: "Tap Jump. (key: Space)"
   - Points at: the Jump button
   - Moves on when: jump
2. "While she is in the air, tap Jump again: a Moonleap carries her high."
   - Laptop: "While she is in the air, tap Jump again: a Moonleap carries her high. (key: Space)"
   - Points at: the Jump button; the ring shows only while she is in the air
   - Moves on when: moonleap (if instead: groundQuiet, back to step 1)
3. "Coming down, hold Jump to glide."
   - Laptop: "Coming down, hold Jump to glide. (key: Space)"
   - Points at: the Jump button; the ring shows only while she is coming down
   - Moves on when: glide (if instead: groundQuiet, back to step 1)

## 3. Dash

- Starts: when the "jump" lesson is done or skipped, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: always.

1. "Tap Dash for a quick rush forward."
   - Laptop: "Tap Dash for a quick rush forward. (key: Shift)"
   - Points at: the Dash button
   - Moves on when: dash

## 4. Io and Kore

- Starts: when the "dash" lesson is done or skipped, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: always.

1. "This button shows who you are playing: tap it to play as Kore."
   - Laptop: "This button shows who you are playing: tap it to play as Kore. (key: Q)"
   - Points at: the Io / Kore button
   - Moves on when: swap
2. "Tap it again to play as Io."
   - Laptop: "Tap it again to play as Io. (key: Q)"
   - Points at: the Io / Kore button
   - Moves on when: swap

## 5. Your altar

- Starts: when the "swap" lesson is done or skipped, once the "move" lesson is done.
- Not shown if already true when it would start: altarSet.
- In a save from before the lessons, counted as done if: st:altarSet.

1. "Your altar is set at a camp altar: walk to the marked one."
   - Points at: a marker over the nearest camp altar
   - Moves on when: atCamp or altarViewOpen
2. "Tap Raise the camp altar."
   - Laptop: "Tap Raise the camp altar. (key: E)"
   - Points at: the prompt button (Raise, Set my altar, Take, Kindle, Begin the rite, Rest)
   - Waits (no card) until: atCamp
   - Moves on when: campRaised or altarViewOpen
3. "Tap Set my altar."
   - Laptop: "Tap Set my altar. (key: E)"
   - Points at: the prompt button (Raise, Set my altar, Take, Kindle, Begin the rite, Rest)
   - Waits (no card) until: atCamp
   - Moves on when: altarViewOpen or setting
4. "Tap a piece to put it on your altar: each gives strength, and some teach a spell."
   - Points at: in the altar view: the piece rows (or, if that is not on screen, in the altar view: Set my altar here)
   - Moves on when: planHasPiece or setting
5. "Candles stand round the altar, one for each level: tap a spot on this little map to move one."
   - Points at: in the altar view: the little map of candle spots
   - Moves on when: ok or setting
6. "Tap Set my altar here."
   - Points at: in the altar view: Set my altar here
   - Moves on when: setting
7. "Tap Done."
   - Points at: the Done button after setting
   - Moves on when: notSetting

## 6. Gear: your level and learning

- Starts: when the "altar" lesson is done or skipped.
- In a save from before the lessons, counted as done if: st:altarSet.

1. "Tap Gear to see your level and what each witch is learning."
   - Laptop: "Tap Gear to see your level and what each witch is learning. (key: G)"
   - Points at: the Gear button
   - Moves on when: gearOpen
2. "Kindling shrines, solving rites and finding places fill this bar with XP."
   - Points at: in Gear: the level bar
   - Moves on when: ok or gearClosed
3. "A spell 'from the altar' is hers while its piece stands set; 'hers for good' once she has learned it."
   - Points at: (nothing: a step that only tells)
   - Moves on when: ok or gearClosed
4. "Tap Your altar to plan it any time; it is set at a camp altar."
   - Points at: in Gear: Your altar
   - Moves on when: ok or altarViewOpen or gearClosed
5. "Close Gear with the cross."
   - Points at: in the altar view: Back (or, if that is not on screen, in Gear: the close cross)
   - Moves on when: gearClosed

## 7. Things to find

- Starts: the first time this is true: nearFind, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: took.

1. "Something waits here: tap Take."
   - Laptop: "Something waits here: tap Take. (key: E)"
   - Points at: the prompt button (Raise, Set my altar, Take, Kindle, Begin the rite, Rest)
   - Moves on when: take

## 8. Shrines

- Starts: the first time this is true: nearShrine, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: st:anyShrineKindled.

1. "A sleeping shrine: tap Kindle the shrine for XP."
   - Laptop: "A sleeping shrine: tap Kindle the shrine for XP. (key: E)"
   - Points at: the prompt button (Raise, Set my altar, Take, Kindle, Begin the rite, Rest)
   - Moves on when: kindle or kindleCast

## 9. Choosing a spell, and Cast

- Starts: the first time this is true: twoSpells, once the "learning" lesson is done.
- In a save from before the lessons, counted as done if: cast:any.

1. "The small button beside Cast shows the spell in her hand: tap it."
   - Laptop: "The small button beside Cast shows the spell in her hand: tap it. (key: V)"
   - Points at: the chooser (the small button beside Cast)
   - Moves on when: spellList
2. "Pick a spell: under each it says where it comes from."
   - Laptop: "Pick a spell: under each it says where it comes from. (key: V)"
   - Points at: in the chooser's list: the spells (or, if that is not on screen, the chooser (the small button beside Cast))
   - Moves on when: pick
3. "Tap Cast."
   - Laptop: "Tap Cast. (key: F)"
   - Points at: the Cast button
   - Moves on when: castAny

## 10. Kindling a shrine from afar

- Starts: the first time this is true: shrineAhead, once the "chooser" lesson is done.
- In a save from before the lessons, counted as done if: cast:starbolt|cast:jestSparks.

1. "A bolt that strikes a sleeping shrine kindles it: choose Starbolt (for Kore, Jest Sparks)."
   - Laptop: "A bolt that strikes a sleeping shrine kindles it: choose Starbolt (for Kore, Jest Sparks). (key: V)"
   - Points at: in the chooser's list: starbolt (or, if that is not on screen, in the chooser's list: jestSparks (or, if that is not on screen, the chooser (the small button beside Cast)))
   - Moves on when: boltInHand
2. "Face the marked shrine and tap Cast."
   - Laptop: "Face the marked shrine and tap Cast. (key: F)"
   - Points at: the Cast button; and a marker: a marker over the sleeping shrine
   - Waits (no card) until: shrineAhead
   - Moves on when: kindleCast or kindle

## 11. Rites

- Starts: the first time this is true: nearRite, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: st:anyRite.

1. "This shrine holds a rite, a small puzzle: tap Begin the rite."
   - Laptop: "This shrine holds a rite, a small puzzle: tap Begin the rite. (key: E)"
   - Points at: the prompt button (Raise, Set my altar, Take, Kindle, Begin the rite, Rest)
   - Moves on when: riteBegin

## 12. Learned for good

- Starts: the first time this happens: learned, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: st:anyLearned.

1. "{spell} is hers for good now: keep its piece for its strength, or make room for another."
   - Points at: (nothing: a step that only tells)
   - Moves on when: ok

## 13. A new level

- Starts: the first time this happens: level, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: level2.

1. "A new level brings one more candle and one more place: set your altar at a camp altar to use them."
   - Points at: (nothing: a step that only tells)
   - Moves on when: ok

## 14. The bar stops

- Starts: the first time this happens: barStop, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: level3.

1. "On Home Isle the bar stops at level 3: light the great altar to grow, and it asks for three rites."
   - Points at: (nothing: a step that only tells)
   - Moves on when: ok

## 15. Resting

- Starts: the first time this is true: canRest, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: rested.

1. "Tap Rest: her light comes back and the game is saved."
   - Laptop: "Tap Rest: her light comes back and the game is saved. (key: E)"
   - Points at: the prompt button (Raise, Set my altar, Take, Kindle, Begin the rite, Rest)
   - Moves on when: rest

## 16. Wearing things

- Starts: the first time this happens: takeGear, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: wore.

1. "Tap Gear to wear what you found."
   - Laptop: "Tap Gear to wear what you found. (key: G)"
   - Points at: the Gear button
   - Moves on when: gearOpen
2. "Tap the place on her where it goes."
   - Points at: in Gear: a place on her
   - Moves on when: gear:slot or gear:wear
3. "Tap it, then Wear it: what it teaches shows on this screen."
   - Points at: in Gear: Wear it (or, if that is not on screen, in Gear: the thing to wear)
   - Moves on when: gear:wear or gearClosed

## 17. Flames and passives

- Starts: the first time this is true: passiveListed, once the "move" lesson is done.

1. "A passive burns flames from your altar's candles: tap its switch to light it, and if the flames run short it says so."
   - Points at: in Gear: a passive's switch
   - Moves on when: ok or gearClosed

## 18. Weaving

- Starts: the first time this is true: weaveShown, once the "move" lesson is done.

1. "At a camp altar you can weave two pieces into one, or lay a piece on the altar for a gift kept for good."
   - Points at: in Gear: Weave two pieces into one
   - Moves on when: ok or gearClosed

## 19. Updrafts

- Starts: the first time this happens: updraft, once the "move" lesson is done.

1. "An updraft carries her up: at the top, tap Jump to Moonleap."
   - Laptop: "An updraft carries her up: at the top, tap Jump to Moonleap. (key: Space)"
   - Points at: the Jump button
   - Moves on when: moonleap or groundQuiet

## 20. Kore's bridge of thread

- Starts: the first time this is true: hasBasket.
- Not shown if already true when it would start: basketSetKore.
- In a save from before the lessons, counted as done if: st:basketSetKore.

1. "The Basket of yarn lends Kore a bridge of thread: take it to a camp altar."
   - Points at: a marker over the nearest camp altar
   - Moves on when: atCamp or basketPlanned
2. "Tap Gear."
   - Laptop: "Tap Gear. (key: G)"
   - Points at: the Gear button
   - Waits (no card) until: atCamp
   - Moves on when: gearOpen or altarViewOpen or basketPlanned
3. "Tap Your altar."
   - Points at: in Gear: Your altar
   - Moves on when: altarViewOpen or basketPlanned
4. "Tap the Basket of yarn to put it on your altar (if the altar is full, take a piece off first)."
   - Points at: in the altar view: the Basket of yarn
   - Moves on when: basketPlanned
5. "Tap Back, then close Gear with the cross."
   - Points at: in the altar view: Back (or, if that is not on screen, in Gear: the close cross)
   - Moves on when: playScreen
6. "Tap Set my altar."
   - Laptop: "Tap Set my altar. (key: E)"
   - Points at: the prompt button (Raise, Set my altar, Take, Kindle, Begin the rite, Rest)
   - Waits (no card) until: atCamp
   - Moves on when: setting or basketSet
7. "Tap Done."
   - Points at: the Done button after setting
   - Moves on when: notSetting
8. "The bridge is Kore's: tap the Io button to play as Kore."
   - Laptop: "The bridge is Kore's: tap the Io button to play as Kore. (key: Q)"
   - Points at: the Io / Kore button
   - Moves on when: isKore
9. "Tap the small button beside Cast to see her spells."
   - Laptop: "Tap the small button beside Cast to see her spells. (key: V)"
   - Points at: the chooser (the small button beside Cast)
   - Moves on when: spellList or bridgeInHand
10. "Pick Threadbridge."
   - Laptop: "Pick Threadbridge. (key: V)"
   - Points at: in the chooser's list: threadbridge (or, if that is not on screen, the chooser (the small button beside Cast))
   - Moves on when: bridgeInHand
11. "On flat ground, tap Cast: a bridge spins out ahead of her."
   - Laptop: "On flat ground, tap Cast: a bridge spins out ahead of her. (key: F)"
   - Points at: the Cast button
   - Moves on when: cathreadbridge
12. "Walk onto the bridge."
   - Points at: a marker over her bridge
   - Moves on when: onBridge (if instead: noBridge, back to step 11)

## 21. Climbing on bridges

- Starts: when the "basket" lesson is done or skipped.
- In a save from before the lessons, counted as done if: st:islandReached.

1. "Kore can climb on her own bridges: practise below the Drift's lowest island, at the marker."
   - Points at: a marker on the practice spot below the Drift's first island
   - Moves on when: atDrift1
2. "The bridge is Kore's: tap the Io button to play as Kore."
   - Laptop: "The bridge is Kore's: tap the Io button to play as Kore. (key: Q)"
   - Points at: the Io / Kore button
   - Moves on when: isKore
3. "Pick Threadbridge beside Cast."
   - Laptop: "Pick Threadbridge beside Cast. (key: V)"
   - Points at: in the chooser's list: threadbridge (or, if that is not on screen, the chooser (the small button beside Cast))
   - Moves on when: bridgeInHand
4. "Face the island and tap Jump."
   - Laptop: "Face the island and tap Jump. (key: Space)"
   - Points at: the Jump button; and a marker: a marker over the Drift's first island
   - Moves on when: jump
5. "Tap Jump again: Moonleap."
   - Laptop: "Tap Jump again: Moonleap. (key: Space)"
   - Points at: the Jump button; the ring shows only while she is in the air
   - Moves on when: moonleap (if instead: groundQuiet, back to step 4)
6. "Near the top of the leap, tap Cast: the ring shows when."
   - Laptop: "Near the top of the leap, tap Cast: the ring shows when. (key: F)"
   - Points at: the Cast button; the ring shows only near the top of a Moonleap
   - Moves on when: castAir:threadbridge (if instead: groundQuiet, back to step 4)
7. "Hold Jump and steer forward onto the bridge."
   - Laptop: "Hold Jump and steer forward onto the bridge. (key: Space)"
   - Points at: the Jump button; and a marker: a marker over her bridge
   - Moves on when: onBridge (if instead: offBridgeGround, back to step 4)
8. "Cast is dim while the bridge gathers again: wait on the bridge until it lights."
   - Laptop: "Cast is dim while the bridge gathers again: wait on the bridge until it lights. (key: F)"
   - Points at: the Cast button
   - Moves on when: bridgeReady (if instead: offBridgeGround, back to step 4)
9. "Now Jump, Jump again, and glide onto the island."
   - Points at: a marker over the Drift's first island
   - Moves on when: onDrift1 (if instead: offBridgeGround, back to step 4)

## 22. Falling

- Starts: the first time this happens: fell, once the "jump" lesson is done.

1. "She is falling: hold Jump to glide down gently."
   - Laptop: "She is falling: hold Jump to glide down gently. (key: Space)"
   - Points at: the Jump button
   - Moves on when: glide or ground

## 23. The highest island

- Starts: the first time this is true: gardenWithBridge, once the "climb" lesson is done.
- In a save from before the lessons, counted as done if: st:islandReached.

1. "Look up: high above the Sky Garden an island glimmers gold, and something waits on it."
   - Points at: a marker over the highest island
   - While it shows, the camera looks up at it from just behind her
   - Moves on when: ok
2. "The bridge is Kore's: tap the Io button to play as Kore."
   - Laptop: "The bridge is Kore's: tap the Io button to play as Kore. (key: Q)"
   - Points at: the Io / Kore button
   - Moves on when: isKore
3. "Pick Threadbridge beside Cast."
   - Laptop: "Pick Threadbridge beside Cast. (key: V)"
   - Points at: in the chooser's list: threadbridge (or, if that is not on screen, the chooser (the small button beside Cast))
   - Moves on when: bridgeInHand
4. "Three bridges take Kore there: Jump, Jump again, Cast near the top, wait on the bridge for Cast to light, and again."
   - Points at: (nothing: a step that only tells)
   - Waits (no card) until: nearIsland
   - Moves on when: islandReached

## 24. Lantern Sight

- Starts: the first time this happens: rite:votive, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: cast:lanternSight.

1. "Lantern Sight is yours: pick it beside Cast."
   - Laptop: "Lantern Sight is yours: pick it beside Cast. (key: V)"
   - Points at: in the chooser's list: lanternSight (or, if that is not on screen, the chooser (the small button beside Cast))
   - Moves on when: inHand:lanternSight
2. "Tap Cast and follow the trail of light toward somewhere you have not yet been."
   - Laptop: "Tap Cast and follow the trail of light toward somewhere you have not yet been. (key: F)"
   - Points at: the Cast button
   - Moves on when: calanternSight

## 25. Windcall

- Starts: the first time this happens: rite:bell, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: cast:windcall.

1. "Windcall is yours: pick it beside Cast."
   - Laptop: "Windcall is yours: pick it beside Cast. (key: V)"
   - Points at: in the chooser's list: windcall (or, if that is not on screen, the chooser (the small button beside Cast))
   - Moves on when: inHand:windcall
2. "Standing on the ground, tap Cast: a column of wind rises where she stands."
   - Laptop: "Standing on the ground, tap Cast: a column of wind rises where she stands. (key: F)"
   - Points at: the Cast button
   - Moves on when: cawindcall
3. "Ride the wind up, then hold Jump to glide."
   - Laptop: "Ride the wind up, then hold Jump to glide. (key: Space)"
   - Points at: the Jump button; the ring shows only while she is coming down
   - Moves on when: glide or groundQuiet

## 26. Moonstep

- Starts: the first time this happens: rite:basin, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: cast:moonstep.

1. "Moonstep is yours: pick it beside Cast."
   - Laptop: "Moonstep is yours: pick it beside Cast. (key: V)"
   - Points at: in the chooser's list: moonstep (or, if that is not on screen, the chooser (the small button beside Cast))
   - Moves on when: inHand:moonstep
2. "At the water's edge, tap Cast."
   - Laptop: "At the water's edge, tap Cast. (key: F)"
   - Points at: the Cast button
   - Waits (no card) until: nearWater
   - Moves on when: camoonstep
3. "Walk out onto the water: for a while it bears her like stone."
   - Points at: a ring where the left thumb goes
   - Moves on when: onWater

## 27. Starfold

- Starts: the first time this happens: rite:orrery, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: cast:starfold.

1. "Starfold is yours: pick it beside Cast."
   - Laptop: "Starfold is yours: pick it beside Cast. (key: V)"
   - Points at: in the chooser's list: starfold (or, if that is not on screen, the chooser (the small button beside Cast))
   - Moves on when: inHand:starfold
2. "Tap Cast: she folds a few steps of space and appears ahead."
   - Laptop: "Tap Cast: she folds a few steps of space and appears ahead. (key: F)"
   - Points at: the Cast button
   - Moves on when: castarfold

## 28. Vinecall

- Starts: the first time this happens: rite:graft, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: cast:vinecall.

1. "Vinecall is yours: pick it beside Cast."
   - Laptop: "Vinecall is yours: pick it beside Cast. (key: V)"
   - Points at: in the chooser's list: vinecall (or, if that is not on screen, the chooser (the small button beside Cast))
   - Moves on when: inHand:vinecall
2. "Standing on the ground, tap Cast: a vine throws her skyward."
   - Laptop: "Standing on the ground, tap Cast: a vine throws her skyward. (key: F)"
   - Points at: the Cast button
   - Moves on when: cavinecall
3. "At the top, tap Jump: a Moonleap carries her higher."
   - Laptop: "At the top, tap Jump: a Moonleap carries her higher. (key: Space)"
   - Points at: the Jump button; the ring shows only while she is in the air
   - Moves on when: moonleap or groundQuiet

## 29. The great altar

- Starts: the first time this is true: nearGreat, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: told:great.

1. "The great altar: tap the button to stand your candles in its holders."
   - Laptop: "The great altar: tap the button to stand your candles in its holders. (key: E)"
   - Points at: the prompt button (Raise, Set my altar, Take, Kindle, Begin the rite, Rest)
   - Moves on when: greatStand or greatLit or greatLit
2. "Its words say what is still to do: once all of it is done, it can be lit here."
   - Points at: (nothing: a step that only tells)
   - Moves on when: ok or greatLit

## 30. The great altar lit

- Starts: the first time this happens: greatLit, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: st:greatLit.

1. "Your altar has grown to {places} places and {candles} candles, and three candles can now stand together as one."
   - Points at: (nothing: a step that only tells)
   - Moves on when: ok
2. "The wind has eased on the island's north-east edge: that is the way out."
   - Points at: (nothing: a step that only tells)
   - Moves on when: ok

## 31. The wind at the edge

- Starts: the first time this happens: windEdge, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: st:greatLit.

1. "A strong wind off the sea holds the witches on the island until the great altar is lit."
   - Points at: (nothing: a step that only tells)
   - Moves on when: ok

## 32. A cursed animal

- Starts: the first time this happens: beastSeen, once the "move" lesson is done.

1. "A cursed animal: a snarl is gnawing its light. Tap Cast: your spells calm it, they never hurt it."
   - Laptop: "A cursed animal: a snarl is gnawing its light. Tap Cast: your spells calm it, they never hurt it. (key: F)"
   - Points at: the Cast button
   - Moves on when: beastHit or calmed
2. "Keep casting until its curse is gone; Kore helps."
   - Laptop: "Keep casting until its curse is gone; Kore helps. (key: F)"
   - Points at: the Cast button
   - Moves on when: calmed

## 33. Calmed

- Starts: the first time this happens: calmed, once the "move" lesson is done.

1. "Calmed: it comes to make its thank-you, then goes back to its wild life."
   - Points at: (nothing: a step that only tells)
   - Moves on when: thanks or ok

## 34. Blade

- Starts: the first time this is true: bladeShown, once the "move" lesson is done.

1. "Up close, Blade is a gentle strike: it pushes the animal back and calms it a little."
   - Points at: #bBlade
   - Moves on when: blade or ok or bladeGone

## 35. Her light

- Starts: the first time this happens: hurt, once the "move" lesson is done.

1. "A lunge takes some of her light (the bar at the top); it comes back after a moment, and calming an animal gives some back."
   - Points at: #light
   - Moves on when: ok

## 36. A staged fight

- Starts: the first time this happens: fightStart, once the "move" lesson is done.

1. "A snarl, a small Gnaw: a fight. Each witch has a bar; when hers fills, her spells come up."
   - Points at: #ffParty
   - Moves on when: fightMenu
2. "Pick one of her spells: every spell she has works here."
   - Points at: #ffMenu button[data-sp]
   - Moves on when: fightPick
3. "Pick which snarl it goes at."
   - Points at: #ffMenu button[data-foe]
   - Moves on when: fightAct or noTargetList
4. "Then Kore's bar fills: both witches cast. Cut every snarl loose."
   - Points at: #ffParty
   - Moves on when: fightKore or fightEnd or ok

## 37. The Blight Wraith

- Starts: the first time this happens: wraithStart, once the "move" lesson is done.

1. "The Blight Wraith: the curse given a body, and a hard fight. Four threads hold it: spells wear the thread in front down until it frays."
   - Points at: #ffFoes
   - Moves on when: fightMenu or ok or fightEnd
2. "Every third turn it sweeps both witches, and faster as it weakens. When light runs low, Lunar Mend; Bramble Cradle sends blows back as thorns. There is no running from it."
   - Points at: #ffParty
   - Moves on when: fightAct or ok or fightEnd
3. "When a thread frays (its bar says so), a Blade cut snaps it. On a whole thread, Blade only glances."
   - Points at: #ffFoes
   - Moves on when: wraithThread or ok or fightEnd

## 38. How hard?

- Starts: the first time this happens: bossPicker, once the "move" lesson is done.

1. "A gate boss: pick how hard. Later gate bosses can be set the same or easier than the lowest you beat one on, never harder."
   - Points at: (nothing: a step that only tells)
   - Moves on when: ok or bossPick

## 39. Overwhelmed by the wraith

- Starts: the first time this happens: wraithLost, once the "move" lesson is done.

1. "They wake at a camp altar. The wraith waits where it stood: it rises again once you have walked away and come back."
   - Points at: (nothing: a step that only tells)
   - Moves on when: ok

## 40. The way out

- Starts: the first time this happens: nearWayOut, once the "move" lesson is done.
- In a save from before the lessons, counted as done if: st:leftOnce.

1. "The wind has eased here: from the shore, Jump, Jump again, and glide out over the sea."
   - Laptop: "The wind has eased here: from the shore, Jump, Jump again, and glide out over the sea. (key: Space)"
   - Points at: the Jump button
   - Moves on when: glide or leftOnce

