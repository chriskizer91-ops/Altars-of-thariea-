# add_music.py (Dec 23, 2026): puts the soundtrack into the game file. build_game.py uses pieces() and fill(); run by itself it puts new
# songs into a game file that is already built, in a few seconds, with nothing else in it changed:
#   python3 tools/music/add_music.py <game.html> <folder of packed songs> <new game.html>
# The packed songs (<id>.ogg and <id>.json) come from prepare.py. Each goes in once, 7 bits to a letter like the game's other pieces.
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, os.path.join(R, 'tools', 'game'))
def pieces(folder):
    from build_game import text7
    songs, out = {}, []
    if not os.path.isdir(folder): return songs, out
    for s in json.load(open(os.path.join(HERE, 'songs.json'))):
        f = os.path.join(folder, s['id'])
        if not os.path.exists(f + '.ogg'): continue
        raw = open(f + '.ogg', 'rb').read(); songs[s['id']] = json.load(open(f + '.json'))['song']
        out.append('<script type="text/plain" id="m-%s" data-7="%d">%s</script>\n' % (s['id'], len(raw), text7(raw)))
    return songs, out
def fill(loader, songs):
    js = open(os.path.join(R, 'game', 'shared', 'music.js'), encoding='utf-8').read(); assert '</script' not in js
    return loader.replace('/*MUSICJS*/', js if songs else '').replace('/*SONGS*/{}', json.dumps(songs))
def into(game, folder, out):
    s = open(game, encoding='utf-8', newline='').read(); a = s.index('<script type="text/plain" id="'); b = s.index('</script>\n', s.rindex('<script type="text/plain" id="')) + len('</script>\n')
    mid = re.sub(r'<script type="text/plain" id="m-[^<]*</script>\n', '', s[a:b]); lands = re.findall(r'id="L-([a-z-]+)"', mid)
    loader = open(os.path.join(R, 'tools', 'game', 'loader.html'), encoding='utf-8').read().replace('/*META*/{}', json.dumps({'lands': lands}))
    assert len(lands) == 12, lands
    songs, music = pieces(folder); head, tail = fill(loader, songs).split('<!--PIECES-->')
    open(out, 'w', encoding='utf-8', newline='').write(head + mid + ''.join(music) + tail)
    print('%s: %.1f MB (was %.1f), %d songs, %d lands' % (os.path.basename(out), os.path.getsize(out) / 1e6, os.path.getsize(game) / 1e6, len(songs), len(lands))); return mid == s[a:b]
if __name__ == '__main__': print('everything else as it was:', into(*sys.argv[1:4]))
