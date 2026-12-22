# build_game.py (Dec 15, 2026): the whole game in one file, build/altars-of-thariea.html.
#
# Christopher: "Ok altars of thariea I want to see if you can finish it completely". Every land is still its own page
# (build/<land>.html, each made by its own tools/<land>/build.mjs and tested alone). This puts the eleven pages in one
# file and opens one land at a time:
#   - Pictures, models and other big pieces (runs of 2000 or more base64 letters) are kept ONCE each, however many lands
#     use them, in <script type="text/plain" id="bN"> blocks. Most of the eleven pages share Eleven Altars' engine and the
#     witches, so this is what makes eleven pages fit in one file.
#   - The rest of each land's page is gzipped and kept as base64 in <script type="text/plain" id="L-<land>">, with each big
#     piece replaced by a marker \x01N\x01.
#   - A small loader shows the start screen (Begin, Carry on, Chapters), then puts the chosen land back together
#     (DecompressionStream, the markers filled in) and opens it in place of itself (document.open/write). The land sees the
#     same address it would on its own page, so ?test and its other switches still work.
#   - Noi's ship (game/shared/journey.js Journey.leave) calls window.__ALTARS_GAME.go(land, data): the address becomes
#     #go=<land>&j=<data> and the page loads again, opening that land with what the witches carry. The carried save is
#     also in the browser's storage, as on a land's own page.
# Run from the repo: python3 tools/game/build_game.py   (after every land's own build)
import base64, gzip, hashlib, json, os, re, sys

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LANDS = ['home-isle', 'mirrormere', 'bogmire', 'heartwood', 'northwood', 'honeysuckle', 'harvest', 'stormwall', 'frostcrown', 'mesas', 'glass', 'heartisle']
OUT = os.path.join(R, 'build', 'altars-of-thariea.html')
RX = re.compile(r'[A-Za-z0-9+/]{2000,}={0,2}')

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
        lands[land] = base64.b64encode(z).decode()
        sizes[land] = {'page': len(src), 'rest': len(rest), 'gz64': len(lands[land])}
    loader = open(os.path.join(R, 'tools', 'game', 'loader.html'), encoding='utf-8').read()
    meta = {'lands': LANDS, 'built': os.environ.get('GAME_BUILT', '')}
    head, tail = loader.split('<!--PIECES-->')
    parts = [head.replace('/*META*/{}', json.dumps(meta))]
    zipped = 0
    for i, b in enumerate(blobs):
        # a piece that is not already packed (a webp, jpeg, png or gzip) is kept gzipped, and the loader unpacks it again
        # (only when its letters come back exactly the same)
        z = None
        if len(b) % 4 == 0:
            raw = base64.b64decode(b)
            if base64.b64encode(raw).decode() == b:
                zz = base64.b64encode(gzip.compress(raw, 9, mtime=0)).decode()
                if len(zz) < 0.8 * len(b): z = zz
        if z: zipped += 1; parts.append('<script type="text/plain" id="b%d" data-z="1">%s</script>\n' % (i, z))
        else: parts.append('<script type="text/plain" id="b%d">%s</script>\n' % (i, b))
    for land in LANDS: parts.append('<script type="text/plain" id="L-%s">%s</script>\n' % (land, lands[land]))
    parts.append(tail)
    html = ''.join(parts)
    open(OUT, 'w', encoding='utf-8').write(html)
    total_pages = sum(v['page'] for v in sizes.values())
    report = {'file': os.path.relpath(OUT, R), 'bytes': len(html), 'pieces': len(blobs), 'piecesBytes': sum(map(len, blobs)), 'eleven pages': total_pages, 'lands': sizes}
    json.dump(report, open(os.path.join(R, 'build', 'altars-of-thariea.sizes.json'), 'w'), indent=1)
    print('%s: %.1f MB (the eleven pages alone: %.1f MB), %d shared pieces, %d of them kept gzipped' % (report['file'], len(html) / 1e6, total_pages / 1e6, len(blobs), zipped))

if __name__ == '__main__':
    main()
