# The soundtrack

Christopher makes every song in Suno (Dec 23, 2026); the prompts are in `songs.json` and on his page "Altars soundtrack prompts".
Until his songs come, simple stand-ins made in code play in their places.

**When a song arrives** (its name says where it goes: "Home Isle.mp3"):

1. Put it in a folder and run `python3 tools/music/prepare.py <folder> assets/music/ready`. It finds the beat, picks and cuts the loops, evens the
   loudness, packs it (about half a MB a minute), and lists its worries. Listen for those, or tell him.
2. `python3 tools/music/add_music.py <the newest game.html> assets/music/ready <new name.html>` puts all the songs in, in a few seconds. Nothing
   else in the game changes, and it says so. `build_game.py` takes the same folder when the whole game is built again.
3. Check: `tools/headless/music.mjs` (which song plays when, in the real pages) and `tests/music/render.mjs` (the player into a WAV, to measure).

| File | What it is |
|---|---|
| `game/shared/music.js` | The player: what plays when, the calm and driving halves, faster and slower, volume and mute |
| `tools/music/prepare.py` | A finished song to the game's packed loops. Needs numpy, librosa, soundfile, pyloudnorm, ffmpeg with rubberband |
| `tools/music/standins.py` | The stand-in tunes |
| `tools/music/add_music.py` | Puts the packed songs into the game file |
| `assets/music/ready/` | The packed songs in the game now; `mark` in each json says `stand-in` or `chris` |

If a song came out at another speed or count than its prompt asked, say so in `AS` in prepare.py. A 6/8 song may count two slow beats a bar.
`AltarsMusic.player.effects` is an empty second channel for wind, water, steps and spells, if he decides on them.
