# How growing works on Home Isle (step 3, as built, Dec 9, 2026)

These are Eleven Altars' own tested rules, with your decisions where they differ. Every number lives in a small table a
person can change (`game/shared/rules/`, `game/home-isle/finds.json`); nothing below is buried in code.

**One total for both witches.** Io and Kore share one experience total (XP) and one level. Deeds give XP:
reaching a landmark for the first time gives 20, kindling one of the eleven little altars gives 15 (`xp.json`).

**Levels are altars.** The witches start with no altar. Each level is an altar they build together at one of the
island's eight lesser altars (each must be raised first). The altar for level L holds L + 2 pieces:

| Level | XP needed to build it | Pieces it holds | Of them, candles at most |
|---|---|---|---|
| 1 | 0 | 3 | 1 |
| 2 | 60 | 4 | 2 |
| 3 | 180 | 5 | 2 |
| 4 (next land) | 360 | 6 | 3 |

(XP for a level is 30 x level x (level - 1). Finer pieces, such as tall candles and thorn crowns, come from level 4.
In `levels.json`.)

**Pieces give strength by their kind**, to both witches, for good (`altar-pieces.json`): a candle gives 2 flames, a jar
6 light, a little blade 1 blade strength, a crystal 1 magic, a bone 1 resolve, a moon charm 4% faster Witching Hour, a
herb bundle 4% stronger heals.

**Named pieces teach (your group rule).** Each named piece teaches while it stands on a built altar, for both witches if
both can learn it (`items.json`). Pieces stay on their altar for good, so they keep teaching.

**Gear teaches a few.** Five things to wear: blade, bangle, ring, charm, necklace. Io carries knives, Kore sickles and
scythes. Most gear only adds strength; three pieces teach: the Briar Sickle (Thorn Waltz), the Leather Bracers (Bramble
Cradle) and the Silver Thimble (Eager Hands) (`gear.json`). A piece of gear teaches while it is worn; take it off before
it is learned and she can no longer use that spell, but keeps the XP she earned towards it.

**Learned for good.** A spell or ability is hers for good once enough XP has been earned while its teacher stands on an
altar or is worn (for example Emberleaf: 40 XP for Io). Only XP earned after the piece is set or worn counts. Eager
Hands, when lit, doubles it.

**Flames light passives.** Each witch starts with 4 flames; each candle on an altar adds 2 for both. A passive is switched
on by hand on the Gear screen and uses its flames while on (Green Hands 3, Unquiet Tongue 5, Long Reach 2, Hearthheart 4,
Moon's Tithe 4, Eager Hands 3, Waken the Blade 3, Last Laugh 6, Evergreen 11). If there are not enough free flames, it is
refused, in Eleven Altars' words: "Unquiet Tongue needs 5 flames; only 1 are free."

**Always known** (your Dec 7 decision: "what costumes taught is always known"): Io: Starbolt, Moonwell, Lunara's Answer,
Harvest Crescent, Green Hands, Unquiet Tongue. Kore: Jest Sparks, Mirage, Sealed Fate, Gilded Rebuke, Unquiet Tongue. In
the Witching Hour, Lunara's Answer becomes the full prayer and Sealed Fate becomes Curtain Call.

**Where things are** (`finds.json`, a proposal): the gear where step 2's map put it; the altar pieces at the lesser altars
(found when the altar is raised) and in the island's old places. Candles are always to hand.

**Weaving and resting.** Resting at a raised lesser altar opens Eleven Altars' altar sheet: lay a fully learned piece
down for a small lasting bonus, or weave two into one (the herb knife and the Ember Bangle make the Cinder Crescent; the
Moon Sickle and the Bone Bangle make the Ossuary Scythe). Nothing is saved between visits yet.

**What you may want to change first:** which piece teaches which spell (`items.json`, `gear.json`), the XP a spell needs
(`abilities.json`), what a deed gives (`xp.json`), and where things are found (`finds.json`).
