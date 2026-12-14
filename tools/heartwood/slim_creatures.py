# The Heartwood, step 4 (Dec 14, 2026): slim copies of the creatures session's model files for the Heartwood's animals and
# Gnaw, so the page stays under about 26 MB. Mirrormere's slim_creatures.py (read only) is the pattern; the models
# themselves (shapes, bones, moves) are not touched, only their pictures are packed smaller. The Heartwood carries more
# creatures than Mirrormere did, so its pictures are packed a step further: the colour picture keeps its size (WebP 60);
# the two normal planes, the shadowing and the curse-vein masks are halved (WebP 60 and 75). The game draws every picture
# to the atlas size when it loads (creatures2/common/runtime.js loadBaked), so a smaller picture is simply stretched.
# The deer body keeps only the red deer's and the Elder Hart's coats. Chris's two M7 creatures from Coven (the Sapwight and
# the Rotwarden, heartwood/m7coven.data.js) keep their shapes; their pictures are halved the same way (colour kept).
# Reads Eleven Altars' clone (read only); writes the copies into the work folder:
#   python3 -I tools/heartwood/slim_creatures.py /home/claude/work/heartwood/gen/creatures
import sys, os, io, re, json, base64
from PIL import Image

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'creatures2')
FILES = ['heartwood/badger.data.js',
         'heartwood/antlers_red.data.js', 'heartwood/antlers_grove.data.js', 'heartwood/bell.data.js', 'heartwood/timbers.data.js',
         'heartwood/handbell.data.js', 'heartwood/candlestick.data.js', 'common/deer.data.js']
FULL = {'alb': 60, 'glow': 70, 'mane': 80}
# (Dec 14, page size) the small animals seen from afar keep their colour picture at half size too; the old grey badger,
# the owls and the boars are left out (hw_beasts.json keys: the page stays near 26 MB; a call he can overrule)
SMALL = {'heartwood/owl.data.js', 'heartwood/badger.data.js', 'heartwood/boar.data.js', 'heartwood/antlers_red.data.js', 'common/deer.data.js'}
HALF = {'nx': 60, 'ny': 60, 'ao': 75, 'vein': 75}
KEEP_COATS = {'red', 'hart'}
M7 = 'heartwood/m7coven.data.js'
M7_FULL = {'color': 70, 'emit': 70}
M7_HALF = {'normal': 65, 'orm': 70}

def recode(uri, q, half):
    m = re.match(r'data:image/(\w+);base64,(.*)$', uri, re.S)
    if not m: return uri
    im = Image.open(io.BytesIO(base64.b64decode(m.group(2))))
    im.load()
    if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA' if 'A' in im.mode else 'RGB')
    if half and im.width > 256: im = im.resize((max(1, im.width // 2), max(1, im.height // 2)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    new = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    return new if len(new) < len(uri) else uri

def load(path):
    text = open(path, encoding='utf8').read()
    head, _, body = text.partition('export default ')
    body = body.strip()
    if body.endswith(';'): body = body[:-1]
    return text, head, json.loads(body)

def write(out, head, d):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    s = head + '// Altars (the Heartwood, step 4): pictures packed smaller by tools/heartwood/slim_creatures.py\nexport default ' + json.dumps(d, separators=(',', ':')) + ';\n'
    open(out + '.new', 'w', encoding='utf8').write(s); os.replace(out + '.new', out)
    return len(s)

def slim(path, out, small=False):
    text, head, d = load(path)
    for k, q in FULL.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, small)
    for k, q in HALF.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, True)
    if isinstance(d.get('coats'), dict):
        d['coats'] = {c: recode(v, FULL['alb'], small and c != 'hart') for c, v in d['coats'].items() if c in KEEP_COATS}
    return len(text), write(out, head, d)

def slim_m7(path, out):
    text, head, d = load(path)
    for key, v in d.items():
        t = v.get('tex') or {}
        for k, q in M7_FULL.items():
            if isinstance(t.get(k), str): t[k] = recode(t[k], q, False)
        for k, q in M7_HALF.items():
            if isinstance(t.get(k), str): t[k] = recode(t[k], q, True)
    return len(text), write(out, head, d)

if __name__ == '__main__':
    dst = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/heartwood/gen/creatures'
    a = b = 0
    for f in FILES + [M7]:
        x, y = slim_m7(os.path.join(SRC, f), os.path.join(dst, f)) if f == M7 else slim(os.path.join(SRC, f), os.path.join(dst, f), f in SMALL); a += x; b += y
        print('%-34s %6.2f MB -> %5.2f MB' % (f, x / 1e6, y / 1e6))
    print('all %.2f MB -> %.2f MB' % (a / 1e6, b / 1e6))
