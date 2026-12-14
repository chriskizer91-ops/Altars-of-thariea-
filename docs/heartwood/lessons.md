# The Heartwood: the lessons (written from game/heartwood/hw_lessons.json by tests/heartwood/lessons_test.mjs)

NEW means a sentence written for the Heartwood (a proposal: change it in hw_lessons.json). HOME and MIRRORMERE mean the words are that land's own, unchanged.

## Walking and looking (move)

Starts: start

1. Drag on the left side of the screen to walk. [HOME]
2. Drag on the right side to look around. [HOME]

## Jump, Moonleap and gliding (jump)

Starts: after:move

1. Tap Jump. [HOME]
2. While she is in the air, tap Jump again: a Moonleap carries her high. [HOME]
3. Coming down, hold Jump to glide. [HOME]

## Dash (dash)

Starts: after:jump

1. Tap Dash for a quick rush forward. [HOME]

## Io and Kore (swap)

Starts: after:dash

1. This button shows who you are playing: tap it to play as Kore. [HOME]
2. Tap it again to play as Io. [HOME]

## Your altar came with you (hw:arrive)

Starts: after:swap

1. Your altar came with you: a camp altar sleeps in the ground near the landing, walk to the marker. [NEW]
2. Tap Raise the camp altar. [NEW]
3. Tap Gear. [NEW]
4. Tap Your altar. [NEW]
5. Tap the Acorns and oak leaves to put it on your altar (if the altar is full, take a piece off first). [NEW]
6. Tap Back, then close Gear with the cross. [NEW]
7. Tap Set my altar. [NEW]
8. Tap Done. [NEW]

## Gear: your level and learning (learning)

Starts: after:hw:arrive

1. Tap Gear to see your level and what each witch is learning. [HOME]
2. Finding places, raising camp altars and solving rites fill this bar with XP. [NEW]
3. A spell 'from the altar' is hers while its piece stands set; 'hers for good' once she has learned it. [HOME]
4. Tap Your altar to plan it any time; it is set at a camp altar. [HOME]
5. Close Gear with the cross. [HOME]

## Choosing a spell, and Cast (chooser)

Starts: st:twoSpells

1. The small button beside Cast shows the spell in her hand: tap it. [HOME]
2. Pick a spell: under each it says where it comes from. [HOME]
3. Tap Cast. [HOME]

## Things to find (take)

Starts: st:nearFindLand

1. Something waits here: tap Take. [HOME]

## Wearing things (wear)

Starts: ev:takeGear

1. Tap Gear to wear what you found. [HOME]
2. Tap the place on her where it goes. [HOME]
3. Tap it, then Wear it: what it teaches shows on this screen. [HOME]

## Resting (rest)

Starts: st:canRest

1. Tap Rest: her light comes back and the game is saved. [HOME]

## Flames and passives (passive)

Starts: st:passiveListed

1. A passive burns flames from your altar's candles: tap its switch to light it, and if the flames run short it says so. [HOME]

## Weaving (weave)

Starts: st:weaveShown

1. At a camp altar you can weave two pieces into one, or lay a piece on the altar for a gift kept for good. [HOME]

## Learned for good (learned)

Starts: ev:learned

1. {spell} is hers for good now: keep its piece for its strength, or make room for another. [HOME]

## A new level (level)

Starts: ev:level

1. A new level brings one more candle and one more place: set your altar at a camp altar to use them. [HOME]

## The bar stops (hw:barStop)

Starts: ev:barStop

1. In the Heartwood the bar stops at level 9: light the great altar to grow, and it asks for the Rite of the Rings. [NEW]

## The edge of the Heartwood (hw:woodEdge)

Starts: ev:woodEdge

1. The wind off the ancient trunks at the Heartwood's edge blows the witches back until the great altar is lit. [NEW]

## Updrafts (updraft)

Starts: ev:updraft

1. An updraft carries her up: at the top, tap Jump to Moonleap. [HOME]

## Falling (fell)

Starts: ev:fell

1. She is falling: hold Jump to glide down gently. [HOME]

## Swimming (mere:swim)

Starts: st:swimming

1. In deep water she swims, and {other} swims along with her. [MIRRORMERE]

## Moonstep (rite:moonstep)

Starts: st:atLakeEdge

1. Moonstep is yours: pick it beside Cast. [HOME]
2. At the water's edge, tap Cast. [HOME]
3. Walk out onto the water: for a while it bears her like stone. [HOME]

## The great altar (great)

Starts: st:nearGreat

1. The great altar: tap the button to stand your candles in its holders. [HOME]

## What the great altar asks (hw:stillToDo)

Starts: ev:greatStand

1. Its words name what is still to do here: {todo}. Then come back and light it. [NEW]
2. The Rite of the Rings waits at the cut trunk in the chapel yard, beside the great altar. [NEW]

## Lantern Sight (rite:lanternSight)

Starts: after:hw:stillToDo|ev:pick:lanternSight

1. Lantern Sight is yours: pick it beside Cast. [HOME]
2. Tap Cast and follow the trail of light toward somewhere you have not yet been. [HOME]

## Starfold (rite:starfold)

Starts: ev:pick:starfold

1. Starfold is yours: pick it beside Cast. [HOME]
2. Tap Cast: she folds a few steps of space and appears ahead. [HOME]

## Kore's bridge of thread (mere:bridge)

Starts: ev:pick:threadbridge

1. On flat ground, tap Cast: a bridge spins out ahead of her. [MIRRORMERE]
2. Walk onto the bridge. [MIRRORMERE]

## The ring of the oldest trees (hw:ring)

Starts: ev:ringNear

1. The fallen belfry is closed in by the oldest trees, trunk to trunk. The one way in is the high root arch. [NEW]

## The high root arch (hw:arch)

Starts: ev:arch

1. A curtain of living vine hangs in the arch: Vinecall cast at its foot draws it back. [NEW]
2. Pick Vinecall and tap Cast here, at the arch's foot. [NEW]
3. Without Vinecall, Rootway (from the Rite of the Rings, by the chapel) comes up inside, at the belfry's tree. [NEW]

## The cut trunk (hw:trunk)

Starts: ev:trunkPrompt

1. In this rite each ring turns a tenth at a time and drags the ring outside it along: set them from the heart outward. [NEW]
2. Tap Begin the rite. [NEW]

## Rootway (hw:rootway)

Starts: ev:rite:rings

1. Rootway is yours: pick it beside Cast. [NEW]
2. The Rootway trees glow now: walk to the foot of one. [NEW]
3. Tap Cast and choose where to come up: {other} comes too. [NEW]

## Inside the ring (hw:inside)

Starts: ev:insideRing

1. This is the fallen belfry's clearing. Its Rootway tree takes you back out under the trees. [NEW]

## Reedbreath on the shore (mere:reedLand)

Starts: ev:reedbreathOnLand

1. Reedbreath's breath runs from the moment it is cast: cast it out over deep water, not on the shore. [MIRRORMERE]

## Under the water (mere:dive)

Starts: ev:bed; shows under the water

1. She has 40 seconds of breath: walk the bottom. [NEW]
2. Hold Jump to rise; let go to sink again. [MIRRORMERE]
3. When her breath runs out, up she comes; Reedbreath gathers again for the next dive. [MIRRORMERE]

## A cursed animal (beast)

Starts: ev:beastSeen

1. A cursed animal: a snarl is gnawing its light. Tap Cast: your spells calm it, they never hurt it. [HOME]
2. Keep casting until its curse is gone; Kore helps. [HOME]

## Calmed (thanks)

Starts: ev:calmed

1. Calmed: it comes to make its thank-you, then goes back to its wild life. [HOME]

## Blade (blade)

Starts: st:bladeShown

1. Up close, Blade is a gentle strike: it pushes the animal back and calms it a little. [HOME]

## Her light (hurt)

Starts: ev:hurt

1. A lunge takes some of her light (the bar at the top); it comes back after a moment, and calming an animal gives some back. [HOME]

## The bell tolls (hw:toll)

Starts: ev:firstToll

1. The Knell tolls by itself. Each ring of violet that passes a cursed animal gives back some of its curse, and turns it on you if you are near. [NEW]

## The Elder Hart (hw:hart)

Starts: ev:hartNear

1. The Elder Hart cannot be hurt. Calm it with your spells like any cursed animal, and step aside when it lowers its antlers: it charges at every toll. [NEW]
2. Until it is calmed it will not let you near the bell. [NEW]

## A staged fight (fight)

Starts: ev:fightStart

1. A snarl, a small Gnaw: a fight. Each witch has a bar; when hers fills, her spells come up. [HOME]
2. Pick one of her spells: every spell she has works here. [HOME]
3. Pick which snarl it goes at. [HOME]
4. Then Kore's bar fills: both witches cast. Cut every snarl loose. [HOME]

## How hard? (bossPick)

Starts: ev:bossPicker

1. A gate boss: pick how hard. Later gate bosses can be set the same or easier than the lowest you beat one on, never harder. [HOME]

## A Rotwarden (hw:warden)

Starts: ev:wardenMet

1. A Rotwarden: armour from the town walls with nobody in it. Spells only scratch it; Blade cuts the threads that walk it. [NEW]
2. Every few turns its roots grasp at both witches. Keep your light up. [NEW]

## The Knell (hw:gate)

Starts: ev:gateStart

1. The Heartwood's gate: the Knell, one fight. There is no running. [NEW]

## Its three parts (hw:knellParts)

Starts: ev:knellStage

1. The Knell is cut loose in three parts: its roots of thread with Blade, the wrap round the bell with spells, its heart only with a great ritual. Its bar says which part is in front. [NEW]
2. Every few turns it tolls: a ring of sound hits both witches. Keep your light up. [NEW]

## Overwhelmed by the Knell (hw:knellLost)

Starts: ev:gateLost

1. They wake at a camp altar. The Knell waits in its timbers: it can be met again once you have walked away and come back. [NEW]

## The great altar lit (hw:greatLit)

Starts: ev:greatLit

1. Your altar has grown to {places} places and {candles} candles. [NEW]
2. The wind has eased at the Heartwood's northern edge, toward Northwood: that is the way on. [NEW]

## The way on (hw:wayOut)

Starts: ev:eased

1. The wind has eased here: walk on over the edge to leave the Heartwood. [NEW]
