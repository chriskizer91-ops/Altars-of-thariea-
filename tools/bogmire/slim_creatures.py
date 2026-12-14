# Bogmire Fen, step 4 (copied from tools/mirrormere/slim_creatures.py): slim copies of the creatures session's model files for the fen's animals and Gnaw, so the page
# stays under about 26 MB. The models themselves (shapes, bones, moves) are not touched: only their pictures are packed
# smaller. Albedo and the two normal planes keep their full size (WebP quality 60); the shadowing and curse-vein masks are
# halved (WebP quality 80): the game draws every picture to the atlas size when it loads (creatures2/common/runtime.js
# loadBaked), so a smaller picture is simply stretched.
# Reads Eleven Altars' clone (read only); writes the copies into the work folder:
#   python3 -I tools/bogmire/slim_creatures.py /home/claude/work/bogmire/gen/creatures
import sys, os, io, re, json, base64
from PIL import Image

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'creatures2')
FILES = ['bogmire/bittern.data.js', 'bogmire/toad.data.js', 'bogmire/eel.data.js', 'bogmire/marshlantern.data.js', 'bogmire/vole.data.js',
         'bogmire/oldgulp.data.js', 'bogmire/lamp.data.js', 'bogmire/hook.data.js', 'bogmire/pole.data.js']
FULL = {'alb': 60, 'nx': 60, 'ny': 60, 'glow': 70, 'mane': 80}
HALF = {'ao': 80, 'vein': 80}
# (the fen's own: Old Gulp's 2048 normal planes, and the marsh lantern's, the toad's and the bittern's, are halved too, so the page keeps under 26 MB;
#  he is seen from a few metres at the least, ten times a toad's size)
HALF_NORMALS = {'bogmire/oldgulp.data.js', 'bogmire/marshlantern.data.js', 'bogmire/toad.data.js', 'bogmire/bittern.data.js'}
KEEP_COATS = {'elk'}

def recode(uri, q, half):
    m = re.match(r'data:image/(\w+);base64,(.*)$', uri, re.S)
    im = Image.open(io.BytesIO(base64.b64decode(m.group(2))))
    im.load()
    if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA' if 'A' in im.mode else 'RGB')
    if half: im = im.resize((max(1, im.width // 2), max(1, im.height // 2)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    new = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    return new if len(new) < len(uri) else uri

def slim(path, out, name=''):
    text = open(path, encoding='utf8').read()
    head, _, body = text.partition('export default ')
    body = body.strip()
    if body.endswith(';'): body = body[:-1]
    d = json.loads(body)
    for k, q in FULL.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, name in HALF_NORMALS and k in ('nx', 'ny'))
    for k, q in HALF.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, True)
    if isinstance(d.get('coats'), dict):
        d['coats'] = {c: recode(v, FULL['alb'], False) for c, v in d['coats'].items() if c in KEEP_COATS}
    os.makedirs(os.path.dirname(out), exist_ok=True)
    s = head + '// Altars (Bogmire Fen, step 4): pictures packed smaller by tools/bogmire/slim_creatures.py\nexport default ' + json.dumps(d, separators=(',', ':')) + ';\n'
    open(out + '.new', 'w', encoding='utf8').write(s); os.replace(out + '.new', out)
    return len(text), len(s)

if __name__ == '__main__':
    dst = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/bogmire/gen/creatures'
    a = b = 0
    for f in FILES:
        x, y = slim(os.path.join(SRC, f), os.path.join(dst, f), f); a += x; b += y
        print('%-34s %6.2f MB -> %5.2f MB' % (f, x / 1e6, y / 1e6))
    print('all %.2f MB -> %.2f MB' % (a / 1e6, b / 1e6))
