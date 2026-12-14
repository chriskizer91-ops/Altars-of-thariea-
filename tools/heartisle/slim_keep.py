#!/usr/bin/env python3
"""slim_keep.py: Hearthstone Keep's baked pieces, made small enough for the Heartisle's page.

    python3 -I tools/heartisle/slim_keep.py [OUTDIR]     (default /home/claude/work/heartisle/gen/keep)

What it reads (never writes): Eleven Altars' game/src/heartisle/bake/*.baked.js (the ring wall, the ten towers, the great
hall, the keep tower, the hall of hats and veils, the drowned causeway: about 21.8 MB, every map 2048 pixels) and
heartisle/altar/baked/canopy.baked.js (the greatest altar's canopy). Their models (near and far) are kept exactly; only
their pictures are drawn smaller and packed again as webp, and each file's own numbers for its pictures' sizes are set to
match (meta.atlas, meta.maps), so Eleven Altars' own reader (edges/bake/baked.js, used unchanged) reads them as before.
SIZES below: the colour, normal and mask pictures' sizes for each piece (the big near pieces keep more).
"""
import base64, io, json, os, sys
from PIL import Image

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/heartisle/gen/keep'
# colour, normal (nx, ny), the mask (ao, moss): pixels across
BIG = (1024, 512, 256)
SMALL = (512, 512, 256)
SIZES = {'tower': BIG, 'tower_broken': BIG, 'keeptower': BIG, 'curtain': BIG, 'curtain_b': BIG, 'curtain_gate': BIG,
         'halldoor': BIG, 'hallwall': BIG, 'hallwall_ruin': SMALL, 'statuehall': BIG, 'causeway': SMALL, 'canopy': BIG}
Q = {'col': 78, 'nx': 80, 'ny': 80, 'ao': 75, 'moss': 70, 'metal': 70, 'glow': 75, 'det': 80}


def pic(url):
    return Image.open(io.BytesIO(base64.b64decode(url.split(',', 1)[1])))


def pack(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def slim(src, dst, name):
    s = open(src).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
    c, n, m = SIZES[name]
    want = {'col': c, 'nx': n, 'ny': n, 'ao': m, 'moss': m, 'metal': m, 'glow': c}
    for k, w in want.items():
        if k not in D: continue
        im = pic(D[k]); mode = 'RGBA' if im.mode == 'RGBA' else ('RGB' if k == 'col' or im.mode == 'RGB' else 'L')
        im = im.convert(mode)
        if im.size[0] > w: im = im.resize((w, w), Image.LANCZOS)
        D[k] = pack(im, Q[k])
    meta = D['meta']; meta['atlas'] = [c, c]
    if isinstance(meta.get('maps'), dict):
        for k in list(meta['maps']):
            if k in want: meta['maps'][k] = min(meta['maps'][k], want[k])
    meta['slim'] = 'Altars (Heartisle): pictures drawn smaller by tools/heartisle/slim_keep.py; models unchanged'
    with open(dst, 'w') as f:
        f.write('// Eleven Altars\' baked piece (%s), its pictures made smaller for the Heartisle by tools/heartisle/slim_keep.py.\n' % name)
        f.write('export default ' + json.dumps(D, separators=(',', ':')) + ';\n')
    return os.path.getsize(src), os.path.getsize(dst)


def main():
    os.makedirs(OUT, exist_ok=True); a = b = 0
    for name in SIZES:
        src = os.path.join(EA, 'heartisle', 'altar', 'baked', 'canopy.baked.js') if name == 'canopy' else os.path.join(EA, 'heartisle', 'bake', name + '.baked.js')
        x, y = slim(src, os.path.join(OUT, name + '.baked.js'), name); a += x; b += y
        print('%-14s %7.0f KB -> %6.0f KB' % (name, x / 1024, y / 1024))
    print('all %.2f MB -> %.2f MB' % (a / 1048576, b / 1048576))


if __name__ == '__main__':
    main()
