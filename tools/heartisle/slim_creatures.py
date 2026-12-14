# The Heartisle, step 4 (copied from tools/mirrormere/slim_creatures.py): slim copies of the creatures session's model files for the Heartisle's animals, the Hearth Swan and the Cold Heart's root, so the page
# stays under about 26 MB. The models themselves (shapes, bones, moves) are not touched: only their pictures are packed
# smaller. Albedo keeps its full size (WebP quality 60); the two normal planes, the glow, the shadowing and curse-vein masks
# are made smaller: the normal planes and the glow to half (WebP 55 to 70), the shadowing and curse-vein masks to a quarter: the game draws every picture to the atlas size when it loads (creatures2/common/runtime.js
# loadBaked), so a smaller picture is simply stretched. The hare keeps only its brown coat.
# Reads Eleven Altars' clone (read only); writes the copies into the work folder:
#   python3 -I tools/heartisle/slim_creatures.py /home/claude/work/heartisle/gen/creatures
import sys, os, io, re, json, base64
from PIL import Image

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'creatures2')
FILES = ['heartisle/pony.data.js', 'heartisle/swan.data.js', 'harvest/hare.data.js', 'heartisle/hearthswan.data.js', 'heartisle/heartroot.data.js']
FULL = {'alb': 52, 'mane': 80}
HALF = {'glow': 70}
QUARTER = {'ao': 70, 'vein': 70, 'nx': 60, 'ny': 60}      # (the Heartisle: the normal planes to a quarter and the glow halved, unlike Mirrormere's, to keep the page near 26 MB once the witches' files went in as text)
KEEP_COATS = {'brown'}

def recode(uri, q, half):
    m = re.match(r'data:image/(\w+);base64,(.*)$', uri, re.S)
    im = Image.open(io.BytesIO(base64.b64decode(m.group(2))))
    im.load()
    if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA' if 'A' in im.mode else 'RGB')
    if half: im = im.resize((max(1, im.width // half), max(1, im.height // half)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    new = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    return new if len(new) < len(uri) else uri

def slim(path, out):
    text = open(path, encoding='utf8').read()
    head, _, body = text.partition('export default ')
    body = body.strip()
    if body.endswith(';'): body = body[:-1]
    d = json.loads(body)
    for k, q in FULL.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, False)
    for k, q in HALF.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, 2)
    for k, q in QUARTER.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, 4)
    if isinstance(d.get('coats'), dict):
        d['coats'] = {c: recode(v, FULL['alb'], False) for c, v in d['coats'].items() if c in KEEP_COATS}
    os.makedirs(os.path.dirname(out), exist_ok=True)
    s = head + '// Altars (Heartisle, step 4): pictures packed smaller by tools/heartisle/slim_creatures.py\nexport default ' + json.dumps(d, separators=(',', ':')) + ';\n'
    open(out + '.new', 'w', encoding='utf8').write(s); os.replace(out + '.new', out)
    return len(text), len(s)

if __name__ == '__main__':
    dst = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/heartisle/gen/creatures'
    a = b = 0
    for f in FILES:
        x, y = slim(os.path.join(SRC, f), os.path.join(dst, f)); a += x; b += y
        print('%-34s %6.2f MB -> %5.2f MB' % (f, x / 1e6, y / 1e6))
    print('all %.2f MB -> %.2f MB' % (a / 1e6, b / 1e6))
