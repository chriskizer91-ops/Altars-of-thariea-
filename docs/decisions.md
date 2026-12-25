# Decisions

What Christopher has decided for Altars of Thariea, newest first, in his words. Something he has not confirmed is a
proposal, not a decision, and does not belong here.

## December 24, 2026

- **Claude writes the music (20:38).** "The music isn't working but you Opus 5.6 can make better music". Asked whether it was silent or just
  sounded bad (20:42): "It sounded bad". (So the stand-ins are out and all twenty songs are written by Claude: `tools/music/scores/`. His own
  songs can still go in later. The Suno prompts stay as they are.)

## December 23, 2026

- **The soundtrack: a theme for each land, faster or slower with what is going on, all made by him in Suno (11:55).** "So I
  think If we made a song for each region is like the theme song for that region and then we audio mixed the song to make it
  like faster or slower depending on what was going on. But I would make all of the soundtrack on Suno. If I had a prompt list
  of like vibes for different moments and like what what the songs would be like if we like. I have combat music I've made but
  I don't think it suits this game exactly so I could make more" (The prompts are `tools/music/songs.json`; the player is
  `game/shared/music.js`; until his songs come, stand-ins made in code play. The witches' tune running through several songs is
  the thread's suggestion, not his decision. Wind, water, steps and animals: not decided.)
- **Kore's veil (11:24).** "changed to Gold. Absolutely!"

## December 21, 2026 (evening)

- **The Honeysuckle witch's tower: the place and her notes (21:47).** Shown the plan (a small wooded island off the west
  coast near Northwood, reached on Noi's ship after Northwood; no altar, no boss; a note on each of four floors; a glimpse
  of her on the roof; honeysuckle blooming gold up the tower; spells 20% stronger for good, later bosses 12% tougher), with
  the four notes written out: "Yes, go ahead with the island near Northwood and her four notes as written" (The notes are in
  `game/honeysuckle/honey_words.js`: do not change a letter of them without his word.)
- **Which tower (21:45).** "The honeysuckle tower is now in the repo." (Thariea-system-maps,
  `playable/Honeysuckle-Tower-Microcosm.html`.)
- **What the Honeysuckle witch is doing, and what her tower is for (21:29).** "basically the honeysuckle witch is like
  fighting the gnaw on a higher plane and once the witches go to her Tower that should be like a point at which they get
  more power."
- **The eclipse and the Gnaw (21:29).** "The eclipse is just happening at the same time as this happens the gnaw isn't
  causing it to happen. And the eclipse isn't causing the gnaw to happen. So ending on a star is still good."
- **The last fight (21:29).** "in the last fight keep calling it so the cold heart stays the last fight"

## December 14, 2026

- **Building starts again: finish the whole game (12:40 his time, 18:40 UTC).** "Ok altars of thariea I want to see if
  you can finish it completely" (The thread session reads this as the end of the morning's pause and as his test of how
  far Claude can carry the game: every land, the Heartisle's final fight, and one game from start to end. The plan and
  the brief for builders are `docs/plans/finish-the-game.md`. Work goes on the branch `claude/finish-altars`, not `main`.)
- **A pause in building, to work out the story (06:39).** After stage B and the lake bed pass were sent: "I think we
  come to a pause point I think working out every single story beat the way that I want it because I think the next
  AI model is about to come out and it can build all of this looking better fast so how much decision-wise do we have
  left to decide" (The coordinator reads this as: stop building for now; list what is left to decide. Stage C, the
  lessons, was nearly built when the server stopped its helper the night before; it is parked unfinished and unchecked
  on the branch `wip/mirrormere-3c-lessons`, and `main` stays at the last checked page.)

## December 13, 2026

- **Mirrormere after three look passes: it looks good; continue (16:32).** Asked to open `mirrormere.html` on the MSI
  and say how it runs and looks, and whether to start Mirrormere step 3 (the camp altars, the Rite of the Still Mere,
  Reedbreath and the things to find) with an Opus 5.5 helper at high effort: "It looks good on the laptop and the phone
  lets continue" (He gave no frame rates. The coordinator reads "lets continue" as the go-ahead for step 3, and builds
  it in stages as Home Isle's step 3 was: A the growing, B casting, the rite and Reedbreath, C the lessons.)
- **From another conversation in this project the same day** (`claude/colossus-wood-kit.md` in the project's docs): he
  is having Astra (GPT 6.3) try the look of his Old Growth page on a land, with Mirrormere as the first test, and
  Claude there wrote that moving the game to that look "means dressing them again; their rules, creatures and fights
  stay." So from step 3 on, the growing is built to stand apart from how the land is drawn.

## December 12, 2026

- **Reedbreath comes across (12:54).** Asked whether Reedbreath (breathing under water) comes across, since without
  it the drowned village cannot really be seen or reached: "Yes, I think Reed breath for breathing underwater should
  come across before or as you get to the drown village"
- **Passes to make it look better: do them, from here to the end of the game (12:54).** Asked whether to start a look
  pass on Mirrormere's land (cliff faces, steep banks and the haze) with an Opus 5.5 helper at high effort before step
  3: "any extra work you think this needs as a pass? Go ahead and do you think it takes another pass to fix something
  to make it look better? Always do that going forward as we finish this game" (As the coordinator reads it: the look
  pass is approved, with whatever else the coordinator thinks it needs; and from now on, whenever the coordinator
  thinks another pass would make something look better, it does the pass without asking first, and shows him before
  and after.)
- **The old growth, the corrupted old growth and the Colossus belong somewhere in this game (09:31).** "The ruin kit is
  being built in another session and I want to use the old growth forest and the corrupted old growth and the Colossus
  old growth models somewhere in my game I have actually already added them to a version of the thariea map but I would
  be interested in you looking at it understanding that what exists is still being worked on and I am not sure about the
  tents but I am also building towers that will be placed in different areas" (Where they go is not decided. The
  coordinator looked, read only, at his `3d-model-construction-fantasy-resource-` repo: "The Colossus Wood" stands at
  spot B on the Aethermoor map, atlas 1092, 942, in the western forest between Northwood and Dawnroost, 2.4 x 1.8 km at
  true size. Tents: not decided, so none are built. Towers: six are being built on that repo's `claude/epic-towers`
  branch; where they stand is his to say.)
- **The laptop comes first (08:07).** "our main focus is that it runs smoothly and looks great on the laptop." (So from
  here the coordinator checks every step on the Laptop setting first and the Phone setting second, and pictures for him
  are mostly the laptop's.)
- **Camp altars on Mirrormere (08:07).** Told that Eleven Altars' own rule finds room for only 1 camp altar of its 7 on
  the one-third land, and asked fewer or closer together: "ok there should have already been rules for the camp altars
  i think fewer if there isnt enough room for more" (The rule there already is: Home Isle's eight camp altars are Eleven
  Altars' eight spots moved onto the one-third land, so they stand a third as far apart. The coordinator's call: do the
  same on Mirrormere, Eleven Altars' own spreading with its distances at a third, on flat, dry, clear ground only, up to
  its seven, and fewer wherever a good spot is not there.)
- **The Talk camera on an upright phone (08:07).** Asked whether to fix it, in both pages: "Yes, fix the talk camera
  for upright phones." (Done the same morning: on an upright screen the camera stands back until both witches are on
  it; on the laptop it is as it was.)
- **Where Noi's ship lands on Mirrormere (08:07).** Asked whether the landing on the point of land from the east is
  where he pictures it: "I think logistics, you decide if the landing works good for the story." (The coordinator's
  call: keep it. It is Eleven Altars' own landing, the one flat beach on the lake, beside the lodge and its jetties,
  and the nearest shore to the drowned island, 185 m across the water. Step 2 turns the start so the first thing seen
  is the lake and, if the ground allows, the great altar's arch.)

## December 11, 2026

- **Mirrormere is next: begin (21:13).** Asked whether to start Mirrormere step 1 (the crater, lake and island to walk,
  at one third) with an Opus 5.5 helper at high effort and the Fable 5.2 coordinator: "Yes let's begin" (The plan is
  `docs/plans/mirrormere.md`.)
- **How Io and Kore get from Home Isle to Mirrormere (21:13).** Asked how, and told that in Eleven Altars Noi's airship
  lands on the lodge jetty: "Yes noi's ship"
- **Gate 1's two sub-bosses (21:13).** Told the nearest fit from what is modeled is the heron's mirrorling and the
  otter's mirrorling, and that the coordinator would make the False Moon the gate boss with his four settings: "gate
  ones two sub bosses should make sense what you suggested sounds good."
- **Ruins, and who lives where (21:13).** Asked whether Mirrormere's village and lodge are ruins or lived in: "There are
  mostly ruins with the lived in places being tents nomadic people." (As the coordinator reads it: the old buildings
  stay ruins; where people live, they are nomadic people in tents. Who they are, their names and where their tents
  stand are still his to say.)
- **Set up and continue (20:36).** Asked whether to add read-only copies of Eleven Altars, Coven and The Cast of Five to
  the fresh session and run the setup and tests: "Yes set up everything you need to begin and continue"
- **The final boss is the one already modeled (19:32).** Told the final boss does not exist yet in this game: "Well I
  know the final boss doesn't exist yet but it's already been 3D modeled correct? It should be that thing. Maybe I'm
  mistaken" (He is right: the Gnaw's Cold Heart is modeled in Eleven Altars, `game/src/creatures2/heartisle/`, with its
  moves; its room under the keep is not built, and it is not yet a fight in this game. So "crazy is ... virtually
  impossible to beat the final boss" means the Cold Heart.)
- **Four settings for the level gate bosses (18:34).** Asked whether to make the wraith a quarter stronger: "If we can
  make it so the level gate bosses have four settings and you can pick at each level but if you only have done easy to
  a point it stays easy and if you chose medium or hard you can continue at that difficulty or lower and crazy is the
  hardest and virtually impossible to beat the final boss" (As the coordinator reads it, to be confirmed by him when he
  plays: easy, medium, hard and crazy; the player picks at each land's gate boss; the pick can stay the same or go
  lower than what the earlier bosses were beaten at, never higher. Everything else about it is a proposal.)
- **Fight balance, and virtual play testers (14:01).** Told the Blight Wraith was won with four taps: "Yes fight
  balancing is extremely important I want the game to be playable there should be scripts for virtual play testers"

## December 10, 2026

- **Creatures and fights on Home Isle: go (21:43).** Asked whether to put Eleven Altars' home valley six (Rot-Stag,
  Thornhound, Wickstoat, Glowcap, Gloam Moth, and the Blight Wraith as a staged fight) on Home Isle, built by the Opus
  5.5 helper at high effort: "Yes if that makes sense."
- **How to choose where he has not said (21:43).** "I think at this point everything that I've given you go with what is
  the most logical thing out of the lore and the story that we've built aligning with this like idea that we have
  overarching theme and if that checks out then I think that's the direction. So let's continue on" (So: where a
  choice follows from the lore and story already built, the coordinator makes it, says so, and he can overrule it. New
  names, people and places are still his.)
- **The list of creatures (21:27).** "Just list all the ones that we already have models of and then ones that we have
  designed for but no models of". It is `docs/creatures-inventory.md`.
- **He played it and could not tell how to use the new spells (Dec 9, 21:00).** "Yeah I am not even sure how to use
  vinecall or bridges"
- **The game teaches each new thing the first time (Dec 10, 11:55).** "I do think the game should walk a player through
  with instructions, at least the first time you encounter a new mechanic or a new part of the game."
- **The highest island: three bridges, with a glow.** "I think that getting up to the highest island should take three
  Bridges with a glow and add the teaching and then let's continue" (Three bridges means closing one of Io's tricks
  with the vine, as the step 3d report set out: Vinecall rises only from the ground, and the island comes down to about
  165 m.)

## December 9, 2026 (afternoon): the rules he chose, after reading the proposal

All of this is from his message of 12:37, written after reading `docs/plans/leveling-rules.md`.

- **One altar that grows with the witches.** "I want to go ahead with one altar that grows with Io and Kore. I think
  that's the strongest idea in the proposal. I want to find a piece out in the world, set it on my altar, and be able to
  use its spell right away. Once I've learned the spell, I want a real choice about whether to keep the piece for its
  strength or make room for something new. I like the idea that I could still have something I found on Home Isle
  sitting beside my twentieth candle. That would make it feel like my altar."
- **Great altars give levels, and the candle holders show what is needed.** "I want to keep leveling up at great
  altars, too. If I see three empty candle holders and I only have two candles, I know what I'm working toward. Then I
  come back with the third, light the altar, and see the wind ease on the road ahead. That makes the level-up feel like
  something the witches actually did."
- **Home Isle should ask less before the first crossing.** "The part I'd change is how much Home Isle asks me to do
  before I can leave. Eleven shrines, six rites, and the Hollow Star feels like a lot to require before the first
  crossing. ... I'd make a few of those rites central to leaving the island and give people a reason to come back for
  the others."
- **How long the game is.** "I'm aiming for 10-15 hours for a standard playthrough and 25-30 hours total if I explore
  thoroughly."
- **Two kinds of small altar, and their names: shrines and camp altars.** "I agree with keeping the two physical types
  of small altar. I'd call them shrines and camp altars. 'Kindle a shrine' and 'set my altar at camp' are two things I
  can remember while I'm playing." (Shrines are the eleven little altars; camp altars are the lesser altars.)
- **Weaker starting spells, where the upgrade can be seen.** "I like the weaker starting spells when I can actually see
  what the upgrade does, like Crescent Blades going from three blades to five."
- **Kore needs an early reason to be chosen.** "Of the twelve spells you picked for weaker starting forms, Io gets ten
  and Kore gets two taunts. I know that's only part of their starting kits. I still want an early reason to switch to
  Kore on purpose. Give me a piece that lets her solve a problem her own way, so I can feel what she brings to the
  game."
- **Build it, and what he wants to learn from playing it.** "Go ahead and build the progression from the first camp
  altar through leaving Home Isle. What I want to find out when I play it is whether I'm excited to get back to camp
  because I found something I want to try. If I'm mainly stopping because a bar filled and I feel like I have to swap
  out four pieces, I want to adjust the teaching pace before we carry it across all eleven lands."
- **Stage B (14:55).** After stage A was built (one altar, levels, the great altar, leaving): "Yes, please start sage
  B. Now." (Stage B: casting in the world so a set piece's spell can be used at once; the few rites central to leaving;
  Kore's own problem to solve; first and full forms of spells.)
- **How long Home Isle takes (16:24).** "Oh I think if it takes 11 to 22 minutes without any creatures and big boss
  fights then it absolutely will be about an hour of play. Wouldn't you say yes?"
- **The bridge of thread is Kore's, and has a place of its own (16:24).** "I think the bridge of thread is Kores yes
  home isle should have a place only the bridge can reach."
- **Where that place is, and what the Weaver's Rite gives** (his picks from two questions, 16:46): the place is the
  Drift's top island, lifted above the Sky Garden ("Lift the Drift's top island"); solving the Weaver's Rite gives the
  Basket of yarn, the piece that lends Kore the bridge ("The Basket of yarn"), so it no longer lies at Thimble Cottage.
- **Not answered in that message** (still open): whether a candle gives 2 flames; herbs 9 to the bag; whether worn
  things should each teach; the three lore questions; whether the Hollow Star and the Starfall happen on Home Isle;
  whether the new drip candle models go into the page.

## December 9, 2026 (morning)

- **Remodel the other candles; great altars use the same model larger (08:59).** "I think we should send. A rebuild
  modeling script for the other candles. ... We have to have, I think, candles for the lesser altars and like torches or
  little oil fires for the greater altars. Or ... You just make the 3D model, larger for the great altars, so the drip
  candle becomes a bigger drip candle on the greater altar. So it's the same 3D model rendered at 2 different sizes ...
  They look low detailed. But I think that that's the quality of the screenshot you sent me." (Close-up pictures showed
  it is not only the screenshot: the single, the pair and the oath lamps are plain code-built shapes. An Opus 5.5 helper
  at high effort is making a single and a pair from his Drip candles picture. Torches or oil fires for great altars are
  not started: they have no picture yet.)

- **Rules before any more building (08:42).** "that's where we need to work out the rules and logic and mechanics of
  the game before we build anything else. I think we've built enough of it to see what we need, and I think that that is
  the main focus for this next set." "I'm going to start a fresh session for more building of the land. So you will
  write a handoff document after we have figured out the rules situation and have it all locked in and decided."
- **Who works the rules out.** "I would like you to have a Fable 5.2 sub-agent set to high effort. work out the
  logistics and logic of the like leveling mechanics for this game." Its goal, in his words: "both wearables and items
  on the lesser altar being like the equipment in Final Fantasy in terms of learning new skills and abilities."
- **The menu altar is planning; a lesser altar sets it.** "I think the alter being changed from anywhere, but it's only
  like planning you have to go to one of the lesser altars for whatever you've changed to be like set So like in the
  menu, you have like a preview of an altar, whatever your altar setup is. And you change it, it doesn't take effect
  until you approach or walk up to a lesser altar and click on it."
- **Great altars (his thinking; he is not sure it all fits together).** "I think the great altars should have more
  things, and be partially set up and you're like finishing the setup or something like that. I think the bigger altars
  should already be there, and like each area like has one, and you have to activate it. But you have to be at the right
  level to activate it. And the great altar in each land has to be significant. And maybe the great altar is how you
  level up. And the lesser altars are how you learn spells. I don't know if that's conflicting with itself."
- **Great altars open the next land; wind is the wall.** "I think that the greater altars are how you unlock going to
  the next zone. ... there's like ground environment that is like a barrier, and the way you would travel is to like do
  the jump fly thing, glide, but the wind stops you from progressing across the physical ground, like across the map. It
  prevents you from progressing across the map until you have done the great altar of that region ... Then you can
  either travel on foot to the next place or take the airship to somewhere in that next place. And I think that there
  should be in-game reasons for both."
- **Every spell from the start, in a weaker form (thinking).** "I don't know how those skills and abilities manifest,
  because all of the spells that currently exist I kind of want, like, I want each witch to be able to do all of the
  things at the beginning. But it's like the weaker version of all of the things. And so maybe we even make it to where,
  like, the animations of the spells change slightly. Like, I don't know."
- **Healing herbs are found in the world.** "the healing herbs being findable objects in the environment, like they
  were in Coven of the Moon Fair."
- **Open to new things and to dropping old ones.** "I'm open to more things being created that we haven't like 3D
  modeled yet. And dropping things that I have said, because I have a lot of ideas for games, and I don't know if I've
  said things that are like self-conflicting."

- **Candle clusters (08:32).** "I know the drip candle model is 3 candles. And you can make a cluster of 2." (The
  coordinator reads this as: the Drip candles in lilac wax are the cluster of 3; a cluster of 2 is made from two of
  Eleven Altars' single candles. He has not said the first part in so many words.)
- **Thinking aloud about the altar, not decided ("I think I'm still thinking", 08:31).** "the mechanics of the altar, it
  needs to be explained clearly to the player, but it's gonna be like almost exactly like the mechanics in Final Fantasy
  IX, in that your party has this list of objects equipped. The objects that are equipped are a couple of wearables and
  then a bunch of altar items. ... I want the player to have a dashboard in the menu that is an altar they can dress up
  however they want for whatever level they're at. So when you first open the game ... one of the helpful hints or tips
  ... is build your altar. And if you don't build it then, whenever you approach the first altar that you need to build
  things on, then you get that prompt again. But at like level 1, you set up an altar a specific way in this like drop
  down menu altar in its own space, and that version of that altar gets populated on the 3 lesser altars as you are
  moving around. So like when you arrive at one of the lesser altars, it already has the altar you have built ... The
  great altar is different ... And then when you experience points level up to level 2, you get a level 2 altar. ... the
  lesser altars are save points. But they also have to make sense lore-wise for why you would find them or seek them
  out. And the lesser altars don't necessarily even need to be found. Like, that can be part of the explore all of the
  content of the game."

- **Home Isle, step 3.** "Yes let's move on to step three". (Step 3 of `docs/plans/home-isle.md`: the altar. He has not
  yet said yes or no to step 2's calls or its map of where the gear is found; those stay proposals.)
- **The three balance proposals.** "Yes, you can put all three to work." (Candles get their own room beside the pieces;
  the Briar crowns and Long Reach move to level 2; a level's altar needs its land's named piece, so level 4 waits for
  Mirrormere.)
- **Candles.** "I think placing candles absolutely needs to be a part of the equipment to level up with. I don't know
  what the candles will count as, but I think that we need to add room so that when someone is building their altar,
  like setting it up how they want, they can have a bunch of candles."
- **How many candles (07:33).** "each level requires a candle. So level 1, you have 1 candle. Level 2, you have 2 single
  candles. Level 3, you have 3 single candles. Level 4, you get a cluster of 3 candles or a cluster of 2 candles. And then
  level 20 is 20 candles that could be spread out in multiple clusters of 3, maybe, or more. That would require 3D
  modeling of some more candles." (This replaces the coordinator's "as many holders as pieces". What a candle counts as
  is still open; 1 flame a candle is the coordinator's proposal.)
- **Using his resource repo.** "It's fine if nothing's usable from that other repo, though I probably will have things
  modeled there, or at least be saving 3D models there, because I would want that to be like a resource thing for
  future game builds."
- **His fantasy item resource.** "I am building 3D models of just extra fantasy weapons and buildings that can populate
  the space. In my fantasy items modeling resources repo. Currently it has a bunch of weapons, none that necessarily
  need to be used for this game. We already have the weapons all modeled, if I'm not mistaken. But there are buildings
  being modeled that you could potentially use. ... I'm just making a resource. You could send a sub-agent just to go
  look so you have an idea."
- **Side jobs for another session.** He asked: "Are there any small side jobs I can point a different session to the
  repo to work on for anything That can be pre-worked on before we get there".

## December 8, 2026 (night)

- **Landmarks are full size.** "I think full size the landmark should be full sized."
- **Kore's face under her veil while walking.** "now seeing kore walking around since her face is rendered. Anyways, I
  think that it should be a little more visible underneath her veil. Walking around the visibility while talking is
  perfect". (Talk stays as it is. Walking went from closed to a quarter open; pictures in
  `docs/home-isle/step-1/veil-walking-sheet.jpg`. The exact amount is the coordinator's pick until he says it is right.)
- **Smooth 30 on the phone.** "it does feel smooth at 30 frames per second on the pixel. And of course it's beautiful on
  the laptop".
- **Home Isle, step 2.** "Start home island. Step 2." (Step 2 of `docs/plans/home-isle.md`: the landmarks and the sky,
  with the landmarks at full size.)

## December 8, 2026 (evening)

- **Kore's redone fabric.** "fabric moves good to my eyes". (On his Pixel 7a the meadow went from about 16 frames a
  second to about 60 standing and 53 to 37 gliding.)
- **A smooth 30 for the phone.** "Yes I like a smooth 30 as a setting for the phone".
- **Home Isle, step 1.** "let's continue to step one of home aisle and this is my go-ahead". (Step 1 of
  `docs/plans/home-isle.md`: the island to walk. The plan's questions are still open.)

## December 8, 2026 (morning)

- **The three item models I thought weakest.** "the eel skin cord hoarFrost belt and briar crowns are good."
- **First Crescent's pommel.** "the first crescent pommel Stars good." (The ten-pointed double pentagram, as modeled.)
- **Scythe sizes.** "The two scythe sizes are good." (Reaper's Scythe 1.5 m; Frost Scythe a 65 cm hand scythe.)
- **Kore's casting.** "Yes kores body Not being side on when she casts". She should face the foes when she casts.
- **Money and altar crystal.** "money, Crystal is the same Crystal that sits on the altar. It's the orange Amber Crystal
  and then I think there's going to be other crystals at some point."
- **Step 3 of the test meadow.** "Yes, let's begin step 3."
- **Trees.** "use the trees that are already in coven of the moonfaire as the reference there already are 3D models of
  trees. We just need to make them look. You know a little more realistic or a little more stylized like the trees we've
  pulled from 11 Altars"
- **Grass and wind.** "we should reduce the amount of grass by half the amount that is currently as long as there's
  enough grass to like show wind effects because the wind is a big part of how things are going to happen. Narratively
  the ship arriving different beasties obviously the witches walking around"
- **Trees, the go-ahead.** "Yes please start on the trees now" (after step 3 and Kore's casting were in).
- **Which tree look.** "Look A oh my goodness it's beautiful" (the more realistic look of the trees pilot:
  `experiments/test-meadow/trees/` on the Cast of Five repo).
- **Three fixes to Look A before planting.** On Claude's recommendation ("greener colour, more clump shapes so they
  don't repeat, and the card lines hidden"): "I would like you to do these".
- Still open: the names of the three pieces that were hats and a robe ("I'm not positive about what the three names are").

## December 7, 2026 (evening)

- **Models for the new item pictures.** "Yes, Opus 5.5 set to effort high to model these new items." (The 17 pictures in
  `assets/2d/item-art-01-17/`.)
- **How big the sculpt is.** After the sculpt-size test (`assets/3d/items-01-17/sculpt-size-test.jpg`): "the thing that
  makes it look the best But also isn't like excessively using tokens to get it done. If there's not that big of a
  difference like token usage wise, then let's continue with the big giant multi-million sculpt because those do look
  gorgeous." (The sculpt's size changes seconds of computer time, not the helper's token use, so multi-million stays.)

## December 7, 2026 (late afternoon)

- **Money.** "Ships use crystal and so do shops for currency." So the towns have shops, and what they take is crystal.
- **Pip's Map.** "Pips map is out the 3d map and mini map are what the player gets"
- **Air travel.** "air travel is the airship combat game"
- **The main focus.** "this game is the main focus currently."
- **What the costumes taught.** "Yes what costumes taught is always known because that's how skills are learned as well
  as altar items"

## December 7, 2026 (afternoon)

- **World size.** "World size covens 1/3 which makes the continent smaller. More of an island."
- **Lands and levels.** "Yes 11 lands in with 20 levels. Spread across them."
- **Altar items that teach.** "Yes, in each lands named altarpiece becomes the item that teaches."
- **Spells in fights.** "I think that both the witches should be able to use all of their spells In most combat."
- **Two kinds of fighting.** "I think that there should be corrupted animals that you like, heal and help and then there
  should be also beasties throughout the wild that are random encounters that take you to a battle ... the animals that
  are moving around the world, you're just healing them." And: "real time curing animals that attack and cutscene combat
  arena fighting the like like full beasties that are not just corrupted animals but the entity things with the lesser
  versions of them and then still the 2 sub bosses and bosses for each of the five level Gates".
  (This replaces Dec 6's "lesser foes walk around and are fought there": what walks the world is corrupted animals,
  cured in real time; beasties are random encounters that open the battle arena.)
- **The faceted witches.** "I think the faceted witches are out now."
- **The test location.** The whole home meadow by the Faire, with walking, looking and combat. It is being built as an
  experiment on the Cast of Five repo, branch `experiment/test-meadow`.

## December 7, 2026 (late morning)

- **The final boss.** "I also want the final boss logic from coven of the moonfaire the easy medium hard and crazy
  difficulty levels before the final fight."
- **Full-size models.** "I don't know if we even need a lighter model, I think we should use the full size model".
- **A test location.** "let's build a test location that is an exploration into the concepts we're going to use. So coven
  of the moonfaire environment populated with 11 altars environmental objects. Maybe making some more natural looking 3D
  tree models and I think we could have areas that are close to the like corrupted areas that are more of the colors of
  11 altars".
- **Five slots.** "I accept you five suggested slots." (Blade, bangle, ring, charm, necklace.)
- **The group rule.** "I like the group rules for which altar items teach? Which spells."
- **Harvest Moon.** "Let's use coven of the moonfaire Version of harvest Moon."
- **Envoi.** "Yes envoi the letter wyrm Is actually one of my favorite things and I like that io has a powerful summon."
- **Blades.** "I think io gets staffs knives and kore get the scythes and knives."
- **Shrinking the catalog.** "I think the items need to be shrunk some join the near items and then we decide which to
  remove leaning on the ones already modeled. I think which spells and which items we keep come down to you using logic
  to balance it. In coven of the moonfaire, the focus was balancing combat so that that felt appropriate in 11 altars it
  was the leveling with the altar. So I think that we're going to use logic and the lore that we know."
- **Pictures.** "I need a list of if you need images for any of the items let me know and I can generate them."

## December 7, 2026 (morning)

- **Kore's veil.** "I want her walking look to be like the concept art where you can barely see her face and then
  talking something like 50% opacity."
- **Coven's dialogue is not used.** "The dialogue written and recorded for coven of the moonfaire is not going to be used
  for this game we have to rehash the lore I think something mainly like eleven altars but with some NPCs and some
  populated towns but still with ruins."
- **Eleven Altars' mechanics come across.** "Basically all the mechanics from eleven altars the towers the updrafts the
  glide flying the air ship travel with noi and that lore."
- **Next steps he named, not started:** "making lighter versions of these exact models"; and the Flipbook look as a
  toggle, if it can cost less frame rate ("I really do love that filter").
- **The catalog.** "Now we have to make a catalog of all the altar items and the wearables that we will use ... let's get
  everything organized."

Answers he chose from questions put to him the same morning:

- **Playable:** Io and Kore only.
- **Wearables, beside altar items:** a ritual blade in hand; bangles and rings; charms and necklaces. (Not hats, veils or robes.)
- **Eleven Altars' hats and robes that taught spells:** become charms and bangles.
- **What teaches spells:** altar items teach most spells and add strength; the few wearables teach a few.
- **Spells:** Coven's 21 animated spells and Eleven Altars' 28 abilities, merged, doubles joined.
- **Levels:** 20, with gates at 5, 10, 15 and 20. Each level is an altar the witches build.
- **Sources for the catalog:** Eleven Altars' built gear and planned gear, Cast of Five's item art, Coven's herbs and items.
- **Also in the catalog:** things you use up, key story items, weaving recipes, lore pages and books.
- **Where the catalog lives:** a sheet in Claude and a copy in this repo.
- **Who drafted it:** the coordinator (Fable 5.2).

## December 6, 2026 (late)

- **Io's hat.** "I think no shadow just a big hat fixed it 58cm"
- **Kore's veil, after the first version.** "I think we should attempt to have it drape more softly. The side slit that
  shows her cheek on both sides should be fixed by pulling the veil more around to the sides of her face."
- **Who builds what.** "fable 5.2 set to high to make each character model and Opus 5.5 set to high for the environment
  and most of the rest of the work with Fable 5.2 set to high as the coordinator."
- **Two models for each witch.** "we use the current faceted simpler models for The wider world ... then we shift to the
  higher detail model when we go into town where all the talking and close-ups would happen so we change camera angles
  as like a closer camera angle when the person's walking around and then a side on view whenever there in a conversation."
- **Growth.** "equipment is how you level up and in this equipment would just be like altar items and a few wearables."
- **Nothing is thrown away.** "I love both of them and I don't want to throw away anything ... my goal is to make one game
  that I really want to play."

## December 6, 2026 (evening)

- **It is the main game.** "currently this is becoming the game This whole time I've been exploring and building pieces
  to the game that I want to build."
- **Fighting.** "I think the lesser foes should be walking around and then the sub bosses and bosses are staged fighting."
  A gate boss at the witches' levels 5, 10, 15 and 20, with about two lesser story bosses in each segment.
- **Faces in talk.** "I do want their faces to be a part of the storytelling and like talking that happens. I think using
  camera angle and camera controls from coven."
- **The name.** "Altars of thariea is the current working title". The spelling is Thariea.
- **The universes.** "Noisy studios is making multiple games from the same world but different universes so that
  different stories can be explored." No crossovers are needed.
- **Targets.** 30 frames a second on the Pixel 7a, 60 on the MSI laptop.
