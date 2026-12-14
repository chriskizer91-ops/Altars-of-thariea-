# Frostcrown Peaks, step 4 (Dec 14, 2026): Mirrormere's slim_creatures.py (tools/mirrormere, read only) for Frostcrown's
# animals and the stolen things of its snarls. Mirrormere's words: slim copies of the creatures session's model files, so the page
# stays under about 26 MB. The models themselves (shapes, bones, moves) are not touched: only their pictures are packed
# smaller. Albedo and the two normal planes keep their full size (WebP quality 60); the shadowing and curse-vein masks are
# halved (WebP quality 80): the game draws every picture to the atlas size when it loads (creatures2/common/runtime.js
# loadBaked), so a smaller picture is simply stretched. The deer body keeps only the elk coat (the lake elk's).
# Reads Eleven Altars' clone (read only); writes the copies into the work folder:
#   python3 -I tools/frostcrown/slim_creatures.py /home/claude/work/frostcrown/gen/creatures
import sys, os, io, re, json, base64
from PIL import Image

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'creatures2')
FILES = ['frostcrown/snowhare.data.js', 'frostcrown/snowlynx.data.js', 'frostcrown/snowgoat.data.js', 
         'frostcrown/snowstoat.data.js', 'frostcrown/hoarmantle.data.js', 'frostcrown/icicle.data.js', 'frostcrown/frozenbell.data.js',
         'frostcrown/orrery.data.js']
FULL = {'alb': float(os.environ.get('SLIM_Q', 60)), 'nx': float(os.environ.get('SLIM_QN', 60)), 'ny': float(os.environ.get('SLIM_QN', 60)), 'glow': 70, 'mane': 80}
HALF = {'ao': 80, 'vein': 80}
KEEP_COATS = {'elk'}
# Frostcrown: the small animals (the hare 0.4 m tall, the lynx 0.8, the stoat 1.0, the goat 1.5) also have their two normal
# planes halved (WebP quality 60): never seen near enough to need them full size, and it keeps the page near 26 MB
SMALL = ('snowhare', 'snowlynx', 'snowstoat', 'snowgoat')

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
    small = any(n in os.path.basename(path) for n in SMALL)
    for k, q in FULL.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, small and k in ('nx', 'ny'))
    for k, q in HALF.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, True)
    if isinstance(d.get('coats'), dict):
        d['coats'] = {c: recode(v, FULL['alb'], False) for c, v in d['coats'].items() if c in KEEP_COATS}
    os.makedirs(os.path.dirname(out), exist_ok=True)
    s = head + '// Altars (Frostcrown, step 4): pictures packed smaller by tools/frostcrown/slim_creatures.py\nexport default ' + json.dumps(d, separators=(',', ':')) + ';\n'
    open(out + '.new', 'w', encoding='utf8').write(s); os.replace(out + '.new', out)
    return len(text), len(s)

if __name__ == '__main__':
    dst = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/frostcrown/gen/creatures'
    a = b = 0
    for f in FILES:
        x, y = slim(os.path.join(SRC, f), os.path.join(dst, f)); a += x; b += y
        print('%-34s %6.2f MB -> %5.2f MB' % (f, x / 1e6, y / 1e6))
    print('all %.2f MB -> %.2f MB' % (a / 1e6, b / 1e6))
