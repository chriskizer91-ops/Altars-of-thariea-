# build_game.py (Dec 15, 2026): the whole game in one file, build/altars-of-thariea.html.
#
# Christopher: "Ok altars of thariea I want to see if you can finish it completely". Every land is still its own page
# (build/<land>.html, each made by its own tools/<land>/build.mjs and tested alone). This puts the eleven pages in one
# file and opens one land at a time:
#   - Pictures, models and other big pieces (runs of 2000 or more base64 letters) are kept ONCE each, however many lands
#     use them, in <script type="text/plain" id="bN"> blocks. Most of the eleven pages share Eleven Altars' engine and the
#     witches, so this is what makes eleven pages fit in one file.
#     Each is written 7 bits to a letter (text7), models laid out and gzipped first (pack).
#   - The rest of each land's page is gzipped and kept the same way in <script type="text/plain" id="L-<land>">, with each big
#     piece replaced by a marker \x01N\x01.
#   - A small loader shows the start screen (Begin, Carry on, Chapters), then puts the chosen land back together
#     (DecompressionStream, the markers filled in) and opens it in place of itself (document.open/write). The land sees the
#     same address it would on its own page, so ?test and its other switches still work.
#   - Noi's ship (game/shared/journey.js Journey.leave) calls window.__ALTARS_GAME.go(land, data): the address becomes
#     #go=<land>&j=<data> and the page loads again, opening that land with what the witches carry. The carried save is
#     also in the browser's storage, as on a land's own page.
# Run from the repo: python3 tools/game/build_game.py   (after every land's own build)
import base64, gzip, hashlib, json, os, re, sys
from multiprocessing import Pool
import numpy as np

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LANDS = ['home-isle', 'mirrormere', 'bogmire', 'heartwood', 'northwood', 'honeysuckle', 'harvest', 'stormwall', 'frostcrown', 'mesas', 'glass', 'heartisle']
OUT = os.path.join(R, 'build', 'altars-of-thariea.html')
RX = re.compile(r'[A-Za-z0-9+/]{2000,}={0,2}')

# bytes as text, 7 bits to a letter (base64 has 6): letters 0 to 127 as they are, but for the three a page would not keep
# (nothing, carriage return, <), which are written as three letters past them. A seventh smaller than base64.
def text7(raw):
    a = np.unpackbits(np.frombuffer(raw, np.uint8)); a = np.concatenate([a, np.zeros(-len(a) % 7, np.uint8)]).reshape(-1, 7)
    s = (a @ np.array([64, 32, 16, 8, 4, 2, 1], np.uint8)).astype(np.uint8).tobytes().decode('ascii')
    return s.replace('\x00', '\xc0').replace('\r', '\xc1').replace('<', '\xc2')
# numbers lie in rows (a point's x, y, z): all first bytes together, then all second ones, each as the step from the one before
def laid(raw, step, delta):
    n = len(raw) // step * step; a = np.frombuffer(raw[:n], np.uint8).reshape(-1, step)
    if delta: a = np.diff(a, axis=0, prepend=np.zeros((1, step), np.uint8)).astype(np.uint8)
    return a.T.tobytes() + raw[n:]
def pack(raw):
    if raw[8:12] == b'WEBP' or raw[:2] in (b'\xff\xd8', b'\x1f\x8b') or raw[:4] == b'\x89PNG' or raw[4:8] == b'ftyp': return None, raw
    best = min(((s, d) for s in (1, 2, 3, 4, 6, 8, 12, 16, 24, 36) for d in (0, 1)), key=lambda h: len(gzip.compress(laid(raw, *h), 6, mtime=0)))
    z = gzip.compress(laid(raw, *best), 9, mtime=0)
    return (best, z) if len(z) < 0.9 * len(raw) else (None, raw)

def main():
    blobs, ids, lands, sizes = [], {}, {}, {}
    for land in LANDS:
        src = open(os.path.join(R, 'build', land + '.html'), encoding='utf-8').read()
        assert '\x01' not in src, land + ': the marker letter is already in the page'
        def sub(m):
            s = m.group(0); h = hashlib.sha1(s.encode()).hexdigest()
            if h not in ids: ids[h] = len(blobs); blobs.append(s)
            return '\x01%d\x01' % ids[h]
        rest = RX.sub(sub, src)
        z = gzip.compress(rest.encode('utf-8'), 9, mtime=0)
        lands[land] = z
        sizes[land] = {'page': len(src), 'rest': len(rest), 'gz': len(z)}
    loader = open(os.path.join(R, 'tools', 'game', 'loader.html'), encoding='utf-8').read()
    meta = {'lands': LANDS, 'built': os.environ.get('GAME_BUILT', '')}
    loader = loader.replace('/*META*/{}', json.dumps(meta))      # (Dec 23: it stands after the pieces, and was left empty before, so the Chapters list was too)
    songs, music = add_music.pieces(os.path.join(R, 'assets', 'music', 'ready')); loader = add_music.fill(loader, songs)
    head, tail = loader.split('<!--PIECES-->')
    parts = [head]
    zipped = 0; todo = []
    for i, b in enumerate(blobs):
        # what the piece holds, as bytes (only when its letters come back exactly the same); a piece that is not already
        # packed (a webp, jpeg, png or gzip) is laid out number by number, so it packs small, and gzipped (z = "step,delta")
        raw = base64.b64decode(b) if len(b) % 4 == 0 else b''
        if not raw or base64.b64encode(raw).decode() != b: parts.append('<script type="text/plain" id="b%d">%s</script>\n' % (i, b)); continue
        todo.append((i, raw))
    with Pool(4) as pool: packed = pool.map(pack, [r for _, r in todo], chunksize=8)
    for (i, raw), (how, data) in zip(todo, packed):
        if how: zipped += 1
        parts.append('<script type="text/plain" id="b%d" data-7="%d"%s>%s</script>\n' % (i, len(data), ' data-z="%d,%d"' % how if how else '', text7(data)))
    for land in LANDS: parts.append('<script type="text/plain" id="L-%s" data-7="%d">%s</script>\n' % (land, len(lands[land]), text7(lands[land])))
    parts += music
    parts.append(tail)
    html = ''.join(parts)
    open(OUT, 'w', encoding='utf-8', newline='').write(html)
    total_pages = sum(v['page'] for v in sizes.values())
    report = {'file': os.path.relpath(OUT, R), 'bytes': os.path.getsize(OUT), 'pieces': len(blobs), 'piecesBytes': sum(map(len, blobs)), 'eleven pages': total_pages, 'lands': sizes}
    json.dump(report, open(os.path.join(R, 'build', 'altars-of-thariea.sizes.json'), 'w'), indent=1)
    print('%s: %.1f MB (the eleven pages alone: %.1f MB), %d shared pieces, %d of them kept gzipped' % (report['file'], os.path.getsize(OUT) / 1e6, total_pages / 1e6, len(blobs), zipped))

sys.path.insert(0, os.path.join(R, 'tools', 'music'))
import add_music      # the soundtrack: its player and its packed songs

if __name__ == '__main__':
    main()
