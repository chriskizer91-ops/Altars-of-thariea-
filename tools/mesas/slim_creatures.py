# The Red Mesas, step 4 (Dec 14, 2026): Mirrormere's tools/mirrormere/slim_creatures.py (read only) copied for the mesas'
# animals and Gnaw: slim copies of the creatures session's model files so the page stays under about 26 MB. The models
# themselves (shapes, bones, moves) are not touched: only their pictures are packed smaller (albedo and normals WebP 60
# at full size, the small animals' normals halved; shadowing and curse-vein masks halved, WebP 80; the game stretches each to the atlas size when it loads).
# Reads Eleven Altars' clone (read only); writes the copies into the work folder:
#   python3 -I tools/mesas/slim_creatures.py /home/claude/work/mesas/gen/creatures
import sys, os, io, re, json, base64
from PIL import Image

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'creatures2')
FILES = ['mesas/jackrabbit.data.js', 'mesas/bighorn.data.js', 'mesas/vulture.data.js', 'mesas/rattlesnake.data.js',
         'mesas/lizard.data.js', 'mesas/forgespark.data.js', 'mesas/shellback.data.js',
         'mesas/pot.data.js', 'mesas/jar.data.js', 'mesas/mirror.data.js', 'mesas/sundisc.data.js']
FULL = {'alb': 60, 'nx': 60, 'ny': 60, 'glow': 70, 'mane': 80}
HALF = {'ao': 80, 'vein': 80}
KEEP_COATS = {'elk'}
# the small animals' normal pictures are halved too (they are a hand or two long on the screen): the page's headroom under 26 MB
SMALL = {'jackrabbit', 'lizard', 'rattlesnake', 'vulture', 'forgespark'}

def recode(uri, q, half):
    m = re.match(r'data:image/(\w+);base64,(.*)$', uri, re.S)
    im = Image.open(io.BytesIO(base64.b64decode(m.group(2))))
    im.load()
    if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA' if 'A' in im.mode else 'RGB')
    if half: im = im.resize((max(1, im.width // 2), max(1, im.height // 2)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    new = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    return new if len(new) < len(uri) else uri

def slim(path, out):
    text = open(path, encoding='utf8').read()
    head, _, body = text.partition('export default ')
    body = body.strip()
    if body.endswith(';'): body = body[:-1]
    d = json.loads(body)
    small = os.path.basename(path).split('.')[0] in SMALL
    for k, q in FULL.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, small and k in ('nx', 'ny'))
    for k, q in HALF.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, True)
    if isinstance(d.get('coats'), dict):
        d['coats'] = {c: recode(v, FULL['alb'], False) for c, v in d['coats'].items() if c in KEEP_COATS}
    os.makedirs(os.path.dirname(out), exist_ok=True)
    s = head + '// Altars (the Red Mesas, step 4): pictures packed smaller by tools/mesas/slim_creatures.py\nexport default ' + json.dumps(d, separators=(',', ':')) + ';\n'
    open(out + '.new', 'w', encoding='utf8').write(s); os.replace(out + '.new', out)
    return len(text), len(s)

if __name__ == '__main__':
    dst = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/mesas/gen/creatures'
    a = b = 0
    for f in FILES:
        x, y = slim(os.path.join(SRC, f), os.path.join(dst, f)); a += x; b += y
        print('%-34s %6.2f MB -> %5.2f MB' % (f, x / 1e6, y / 1e6))
    print('all %.2f MB -> %.2f MB' % (a / 1e6, b / 1e6))
