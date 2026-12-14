# The Stormwall, step 4: slim copies of the creatures session's model files for the Stormwall's animals and Gnaw (Eleven
# Altars' creatures2/stormwall/), so the page stays under about 26 MB. Copied from Mirrormere's slim_creatures.py: the
# models themselves (shapes, bones, moves) are not touched, only their pictures are packed smaller. The game draws every
# picture to the atlas size when it loads (creatures2/common/runtime.js loadBaked), so a smaller picture is simply
# stretched. The Stormwall has more animals than Mirrormere and less room, so its pictures are packed harder:
#   albedo: full size, WebP 60 (half size for the small ones: crab, puffin, gull, cork, net, chain, gull_flock)
#   the two normal planes: half size, WebP 50 (three quarters size, WebP 50, for Horncliff, the one seen up close and large)
#   shadowing and curse veins: half size, WebP 70
# The mesh (positions, normals, texture places, bone weights, triangles) is packed without loss: the same numbers, laid
# out so they squeeze well (each axis's bytes together, the triangles' corners as differences) and squeezed with zlib,
# into one field 'zmesh'. The Stormwall's build unpacks it (a patch to a copy of creatures2/common/runtime.js in
# tools/stormwall/plugin.mjs, with three.js's own fflate); the numbers the model is built from are exactly the same.
# Reads Eleven Altars' clone (read only); writes the copies into the work folder:
#   python3 -I tools/stormwall/slim_creatures.py /home/claude/work/stormwall/gen/creatures
import sys, os, io, re, json, base64, zlib
import numpy as np
from PIL import Image

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'creatures2')
FILES = ['gull', 'puffin', 'seaeagle', 'seal', 'crab', 'cliffgoat', 'horncliff', 'net', 'cork', 'anchor', 'chain', 'lens', 'gull_flock']
SMALL = {'crab', 'puffin', 'gull', 'cork', 'net', 'chain', 'gull_flock'}
BIG = {'horncliff'}

def recode(uri, q, scale):
    m = re.match(r'data:image/(\w+);base64,(.*)$', uri, re.S)
    im = Image.open(io.BytesIO(base64.b64decode(m.group(2))))
    im.load()
    if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA' if 'A' in im.mode else 'RGB')
    if scale != 1: im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    new = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    return new if len(new) < len(uri) else uri

def plan(key):
    alb = (60, 0.5 if key in SMALL else 1)
    nrm = (50, 0.75) if key in BIG else (50, 0.5)
    return {'alb': alb, 'nx': nrm, 'ny': nrm, 'glow': (70, 1), 'ao': (70, 0.5), 'vein': (70, 0.5)}

def pack_mesh(d):
    m = d['meta']; n = m['verts']
    dec = lambda k, t: np.frombuffer(base64.b64decode(d[k]), t)
    planes16 = lambda a, w: a.reshape(-1, w).T.copy().view(np.uint8).reshape(w, -1, 2).transpose(0, 2, 1).tobytes()
    parts = [planes16(dec('pos', np.uint16), 3), dec('nrm', np.int8).reshape(-1, 3).T.tobytes(), planes16(dec('uv', np.uint16), 2),
             dec('ji', np.uint8).reshape(-1, 4).T.tobytes(), dec('jw', np.uint8).reshape(-1, 4).T.tobytes()]
    ib = dec('idx', np.uint16 if m['index'] == 16 else np.uint32).astype(np.int64)
    dl = np.diff(ib, prepend=0).astype(np.int64)
    zz = ((dl << 1) ^ (dl >> 63)).astype(np.uint32)
    parts.append(zz.view(np.uint8).reshape(-1, 4).T.tobytes())
    assert len(dec('pos', np.uint16)) == n * 3
    d['zmesh'] = base64.b64encode(zlib.compress(b''.join(parts), 9)).decode()
    d['zcount'] = [n, int(len(ib))]
    for k in ('pos', 'nrm', 'uv', 'ji', 'jw', 'idx'): del d[k]

def slim(key, path, out):
    text = open(path, encoding='utf8').read()
    head, _, body = text.partition('export default ')
    body = body.strip()
    if body.endswith(';'): body = body[:-1]
    d = json.loads(body)
    for k, (q, s) in plan(key).items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, s)
    pack_mesh(d)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    s = head + '// Altars (the Stormwall, step 4): pictures packed smaller by tools/stormwall/slim_creatures.py\nexport default ' + json.dumps(d, separators=(',', ':')) + ';\n'
    open(out + '.new', 'w', encoding='utf8').write(s); os.replace(out + '.new', out)
    return len(text), len(s)

if __name__ == '__main__':
    dst = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/stormwall/gen/creatures'
    a = b = 0
    for k in FILES:
        f = 'stormwall/%s.data.js' % k
        x, y = slim(k, os.path.join(SRC, f), os.path.join(dst, f)); a += x; b += y
        print('%-34s %6.2f MB -> %5.2f MB' % (f, x / 1e6, y / 1e6), flush=True)
    print('all %.2f MB -> %.2f MB' % (a / 1e6, b / 1e6))
