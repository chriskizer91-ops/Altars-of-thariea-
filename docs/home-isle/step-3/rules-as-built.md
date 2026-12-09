# How growing works on Home Isle (step 3, as built, Dec 9, 2026; candles and land rule added the same day)

These are Eleven Altars' own tested rules, with your decisions where they differ. Every number lives in a small table a
person can change (`game/shared/rules/`, `game/home-isle/finds.json`); nothing below is buried in code.

**One total for both witches.** Io and Kore share one experience total (XP) and one level. Deeds give XP:
reaching a landmark for the first time gives 20, kindling one of the eleven little altars gives 15 (`xp.json`).

**Levels are altars.** The witches start with no altar. Each level is an altar they build together at one of the
island's eight lesser altars (each must be raised first). The altar for level L holds up to L + 2 pieces on its table,
and **needs L candles** (your words: "each level requires a candle"), set in spots of their own on the ground round it.
The candles take none of the piece places. Fewer pieces than the altar holds is allowed; the candles are required.

| Level | XP needed to build it | Pieces (up to) | Candles (required) | Flames by then, each witch |
|---|---|---|---|---|
| 1 | 0 | 3 | 1 | 5 |
| 2 | 60 | 4 | 2 | 7 |
| 3 | 180 | 5 | 3 | 10 |
| 4 (Mirrormere) | 360 | 6 | 4 (singles, or clusters of 2 or 3) | 14 |
| 20 | 11,400 | 22 | 20 | 214 |

(XP for a level is 30 x level x (level - 1). Finer pieces come from level 4. All in `levels.json`: `candlesPerLevel`,
`candlesRequired`, `clustersFrom`, `clusterSizes`.)

**Where the candles stand is your choice.** On the altar screen there are 8 spots round the altar; tap a spot to set a
candle there, tap it again to take it back, or "Set them for me".

**Clusters of candles** (your words: "I know the drip candle model is 3 candles. And you can make a cluster of 2."):
from level 4 a cluster may stand in one spot and fills that many of the altar's candles: Two candles (2, made from
Eleven Altars' own candle), Drip candles in lilac wax (3, your model; found on Home Isle, used up when set) and Eleven
Altars' Three oath lamps (3). Singles fill the rest; level 4 can be 2 + 2, 3 + 1 or 2 + 1 + 1. Home Isle (levels 1 to
3) is singles only, so the Drip candles are found and carried here but can't be set yet; the altar screen and the Gear
screen say so. (`items.json`: each candle piece's `count`; `levels.json`: `clustersFrom`, `clusterSizes`.)

**A level's altar needs a piece of its own land** standing on it. Levels 1 to 3 are Home Isle's, so every piece found
here counts. Level 4 belongs to Mirrormere: on Home Isle it cannot be built, however much XP is earned. Instead of "An
altar wants to rise" one plain line says so, once, and the Gear screen says it too. XP earned after that still teaches
what stands on the altars and what is worn. (Which land each of the 20 levels belongs to: `levels.json` `lands`.)

**Pieces give strength by their kind**, to both witches, for good (`altar-pieces.json`): a candle gives 1 flame (a proposal: what a candle counts as is still open; `altar-pieces.json`), a jar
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

**Flames light passives.** Each witch starts with 4 flames; each candle on an altar adds 1 for both (10 by level 3). A passive is switched
on by hand on the Gear screen and uses its flames while on (Green Hands 3, Unquiet Tongue 5, Long Reach 2, Hearthheart 4,
Moon's Tithe 4, Eager Hands 3, Waken the Blade 3, Last Laugh 6, Evergreen 11). If there are not enough free flames, it is
refused, in Eleven Altars' words: "Unquiet Tongue needs 5 flames; only 2 are free." With 10 flames a witch can light about three passives at once; Evergreen (11) cannot be lit on Home Isle.

**Always known** (your Dec 7 decision: "what costumes taught is always known"): Io: Starbolt, Moonwell, Lunara's Answer,
Harvest Crescent, Green Hands, Unquiet Tongue. Kore: Jest Sparks, Mirage, Sealed Fate, Gilded Rebuke, Unquiet Tongue. In
the Witching Hour, Lunara's Answer becomes the full prayer and Sealed Fate becomes Curtain Call.

**Where things are** (`finds.json`, a proposal): the gear where step 2's map put it; the altar pieces at the lesser altars
(found when the altar is raised) and in the island's old places. The three level 1 teachers (Lilac blossom, Moonstones, Crystal cluster) wait at the three lesser altars nearest the start; the Briar crowns (Long Reach) are now level 2's. The witches' own candles are always to hand.

**Weaving and resting.** Resting at a raised lesser altar opens Eleven Altars' altar sheet: lay a fully learned piece
down for a small lasting bonus, or weave two into one (the herb knife and the Ember Bangle make the Cinder Crescent; the
Moon Sickle and the Bone Bangle make the Ossuary Scythe). Nothing is saved between visits yet.

**What you may want to change first:** which piece teaches which spell (`items.json`, `gear.json`), the XP a spell needs
(`abilities.json`), what a deed gives (`xp.json`), and where things are found (`finds.json`).
