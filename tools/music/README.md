# The soundtrack

All twenty songs are written by Claude (Dec 25, 2026). Christopher heard the stand-ins ("It sounded bad") and asked for this: "The music
isn't working but you Opus 5.6 can make better music". The Suno prompts from Dec 23 are kept in `songs.json` and on his page "Altars soundtrack
prompts", and a song of his own can still take any place.

**The songs are scores**, one small file each in `scores/`: tunes, chords and who plays what, written out by hand. A land has two forms of its
tune, calm and driving, bar for bar the same length, so the player can step from one to the other on any beat. `band/play.py <id>` plays a score
and packs it. The players are recordings of real instruments, plus a few colours (choir, celesta, music box, dulcimer, squeezebox, some guitars,
the growl in the bosses) from the MuseScore General sound font (MIT).

**Credit** (asked for by the makers, please keep it with the game): instrument recordings from *VSCO 2: Community Edition* and *VCSL* by Versilian
Studios / Sam Gossner and contributors; organ by Simon Dalzell, Ivy Audio. Both are CC0. They are too big for this repo: clone
`sgossner/vsco-2-ce` and `sgossner/vcsl`, then run `band/index.py` in the work folder (`$BAND`), which measures every recording's true pitch.

| Check | What it looks for |
|---|---|
| `band/check.py <id>` | loudness every four bars, balance from low to high, a phone's small speaker, the loop's join |
| `band/clash.py <id>` | held notes a half step apart in different hands |
| `band/clicks.py <id>` | sudden spikes in held notes |
| `band/trynotes.py` | every instrument's pitch, start and evenness, note by note |

Nobody but Christopher has heard them: these are measurements, not ears. `band/listen.py` makes a small page with songs to hear on their own.

**When a song of his arrives** (its name says where it goes: "Home Isle.mp3"):

1. Put it in a folder and run `python3 tools/music/prepare.py <folder> assets/music/ready`. It finds the beat, picks and cuts the loops, evens the
   loudness, packs it (about half a MB a minute), and lists its worries. Listen for those, or tell him.
2. `python3 tools/music/add_music.py <the newest game.html> assets/music/ready <new name.html>` puts all the songs in, in a few seconds. Nothing
   else in the game changes, and it says so. `build_game.py` takes the same folder when the whole game is built again.
3. Check: `tools/headless/music.mjs` (which song plays when, in the real pages) and `tests/music/render.mjs` (the player into a WAV, to measure).

| File | What it is |
|---|---|
| `game/shared/music.js` | The player: what plays when, the calm and driving halves, faster and slower, volume and mute |
| `tools/music/prepare.py` | A finished song to the game's packed loops. Needs numpy, librosa, soundfile, pyloudnorm, ffmpeg with rubberband |
| `tools/music/scores/`, `tools/music/band/` | The written songs, and the band that plays them |
| `tools/music/standins.py` | The first stand-in tunes (Dec 23), no longer in the game |
| `tools/music/add_music.py` | Puts the packed songs into the game file |
| `assets/music/ready/` | The packed songs in the game now; `mark` in each json says `claude` or `chris` |

If a song came out at another speed or count than its prompt asked, say so in `AS` in prepare.py. A 6/8 song may count two slow beats a bar.
`AltarsMusic.player.effects` is an empty second channel for wind, water, steps and spells, if he decides on them.
