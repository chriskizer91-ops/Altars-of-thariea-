# Side jobs for another session (written Dec 9, 2026)

Christopher asked for this note so he can point a second Claude session at this repo while the main session carries on
with Home Isle. If you are that session: read this whole page first, then ask him which job he wants. Do one job at a
time.

## What this is

*Altars of Thariea* is Christopher's main game: two witches, Io and Kore, on the continent of Aethermoor. It is built
from pieces of his two older games, *Coven of the Moon Faire* and *Io & Kore: Eleven Altars*. The first land, Home Isle,
is being built in six steps (`docs/plans/home-isle.md`). Steps 1 to 3 are built: the island, the landmarks, and the
altar (levels 1 to 3). The playable page is `build/home-isle.html`.

Read, in this order:
1. `docs/decisions.md`: what he has decided, in his words, newest first.
2. `docs/plans/home-isle.md`: the steps and the questions only he can answer.
3. `docs/home-isle/step-3/REPORT.md` (and steps 1 and 2): what exists and how it was checked.
4. `docs/how-it-is-built.md`: how the page is put together.

## House rules (his, not ours to bend)

- Christopher can't code. Explain in plain words, with no code talk.
- Prove every step with screenshots and simple numbers, and always show him the result.
- Keep phone screens uncluttered. He tests on a Pixel 7a and an MSI laptop in Edge.
- His world's lore is his. Ask; don't invent names, people, places or history.
- Something he hasn't confirmed is a proposal, not a decision. Record his decisions in `docs/decisions.md`, dated, in
  his words.
- Final Fantasy 9 is a reference for feel and mechanics only: no names, lore or look from it.
- The witches' outfits come from costumes his wife designed. Never redesign them, and never change the witch models.
- His model rule: sculpt very detailed (a million triangles or more), bake onto a simpler game model, paint from
  pictures that already exist.
- Who builds what (his words, Dec 6): Fable 5.2 at high effort for each character model and as coordinator; Opus 5.5 at
  high effort for the environment and most other work. Ask him before using anything else, and ask before building
  anything big.
- His other repos are read only unless he says otherwise.

## How not to collide with the main session

The main session is changing the page all the time. So:

- **Work on your own branch**, named `side/<job-name>`. Never commit to `main`, never force-push, never rebase `main`.
- **Do not change** anything in `game/`, `tools/home-isle/`, `tests/home-isle/` or `build/`, and do not edit
  `docs/decisions.md` on your branch except to add his new decisions at the top (tell him you did, so the main session
  can bring them across).
- Put your work only in the folders named in your job below.
- When a job is done, write a short `REPORT.md` in its folder (what was made, from what, the numbers, what is rough,
  what you could not check) and tell Christopher the branch name. The main session will look at it and bring it in.

## The jobs

### Job A. His answers to the open questions (most useful; needs him in the chat)

Steps 4 to 6 of Home Isle wait on things only he can decide. Gather what Eleven Altars' lore already says about each
(read only: `chriskizer91-ops/io-and-kore-lighting-the-alters-`, `docs/lore/`, `docs/design.md`, `docs/regions.md`),
put it in front of him a few questions at a time, and record his answers in his words.

The questions (from `docs/plans/home-isle.md` and the reports):
- Which animals live on Home Isle? (Only the red deer has a model.) What are its beasties, the ones that open a staged
  fight? Does Home Isle end in one hard fight before the airship comes?
- Are the corruption and the beasties the Gnaw and their snarls, with those names?
- Are the island's witches seen and spoken to? How many, and their names? A town, or scattered cottages? Its name? Do
  they sell things for crystal?
- Does the game begin on Home Isle, in the Moonwood, on the walkabout? Is the Moon Faire in this game at all?
- Does the Starfall still happen here? Is Noi the one who arrives when the valley is lit? Does it open with a clip, or
  straight into the valley?
- Eleven little altars and six rites, or fewer for three levels? Should the six rites (Eleven Altars' puzzles) come
  across?
- From step 2: is the Drift's tight spiral beside the Moonstair right, or should the islands spread out? Is the Hidden
  Library's low roof (7 m) fine? Is the map of where the gear is found right (`docs/home-isle/step-2/gear-find-spots.png`)?
- From the catalog: the names Reed Necklace, Gull-Wing Necklace and Oakleaf Ring; whether Kore's taunts stay; a new
  name for Kore's Harvest Moon blade art.

Write to: `docs/side-jobs/answers/` (one file of his answers, plus what the lore says for each), and add his decisions
to the top of `docs/decisions.md`.

### Job B. The 12 Home Isle gear pieces as ready model files

Today the gear has no models in the page: the Gear screen lists a blade but nothing shows in her hand. Ten of the
twelve exist only as models built by Eleven Altars' code when its game starts; two exist in the Cast of Five repo.

- From Eleven Altars (read only; `game/src/blades/`, `game/src/gear/trinkets.js`, `game/src/gear/make.js`,
  `game/src/gear/viewer.js`): Crescent Herb Knife, Moon Sickle, Rabbit's Tooth, Bone Bangle, Briar Sickle, Ember
  Bangle, Moon Locket, Cinder Crescent, Moonsilver Knife, Ossuary Scythe.
- From Cast of Five (read only; `chriskizer91-ops/The-cast-of-five-on-thariea-`, pictures in
  `assets/2d/wearable-gear/`, models in `assets/3d/`): Leather Bracers, Silver Thimble.

Make each one a file the page can load (GLB, with its pictures inside, the same form as `assets/3d/items-01-17/`), at
its true size, with a manifest (name, size in centimetres, triangles, file size) and one contact sheet picture. These
are his existing models carried across, not new designs: do not restyle them. Aim for all twelve together under about
3 MB. Say where on a witch each would sit (hand, wrist, finger, neck, belt), but do not attach them: the witch models
are not to be changed.

Write to: `assets/3d/home-isle-gear/` and `tools/home-isle-gear/`.

### Job C. Home Isle's creatures (only after Job A names them)

Step 4 needs corrupted animals to cure and beasties to fight. Once he has said which, model them by his model rule,
from pictures that exist (Eleven Altars' creature code and pictures: `game/src/creatures.js`, `game/src/creatures2/`,
`game/src/chapter/beasts.js`; Coven's creatures in `chriskizer91-ops/coven-of-the-moon-faire`; the red deer already in
the test meadow). Creatures are characters, so by his Dec 6 words this is Fable 5.2 at high effort: confirm with him.
One creature first as a pilot, shown to him, before the rest.

Write to: `assets/3d/home-isle-creatures/` and `tools/home-isle-creatures/`.

### Job D. Fight polish, in the test meadow's repo (he must say yes to writing there)

The staged fight lives in another repo: `chriskizer91-ops/The-cast-of-five-on-thariea-`, branch
`experiment/test-meadow`, folder `experiments/test-meadow/arena/` (read its `REPORT.md`, `CAMERA-REPORT.md` and
`kore-casts/`). Step 4 will bring that fight into Home Isle. Known rough spots:
- Io turns her back to the foes to run home after a move; she should back-step or hop home facing them.
- The hand in Attack Taunt stops 14.5 cm short.
- Nobody has the Pixel 7a's frame rate in a fight since Kore's cloth was redone: ask him for the corner number.

That repo is one of his "other repos": ask him before writing to it, and use a new branch off `experiment/test-meadow`.

### Job E. Island sounds

Home Isle has almost no sound. He has pointed before to his creek game's repo (*What the Water Brings*) as a source of
animal and nature sounds. Ask him for the repo and whether to use it; then pick wind, water, leaves, night insects,
birds and a deer call, trim them to short loops, and list each with its source, length and file size. Do not wire them
into the page.

Write to: `assets/audio/home-isle/`.

### Job F. A look through his fantasy item resource (buildings and ruins)

He is building extra weapons, buildings, ruins and props in `chriskizer91-ops/Fantasy-item-modeling-resource-` as a
general resource, and said the buildings might be used here. The main session has already sent a helper to look; its
findings will be in `docs/side-jobs/fantasy-resource-survey.md` once written. Do not redo that. A useful follow-up,
when he names buildings he wants on Home Isle: bring each across as a ready model file with simpler copies for
distance and a simple solid shape for walking into, the way step 2 treated the landmarks.

Write to: `assets/3d/buildings/`.

## What is not a side job

Anything that changes how the page plays: the altar rules, the landmarks, the witches, the test panel, saving, maps.
Those belong to the main session. If your job turns out to need one of them, stop and tell Christopher.
