# Harvest Downs, step 4 (Dec 14, 2026): slim copies of the creatures session's model files for Harvest Downs' animals and
# Gnaw, so the page stays under about 26 MB (Mirrormere's tools/mirrormere/slim_creatures.py, read only, is the start).
# The models themselves (shapes, bones, moves) are not touched: only their pictures are packed smaller. The game draws
# every picture to the atlas size when it loads (creatures2/common/runtime.js loadBaked), so a smaller picture is simply
# stretched. Each file gets its own divisor for the maps (1: full size, 2: half, 4: a quarter), by how big it is seen:
#   the Chalk Mare (2.4 times a horse, seen close in the chase): colour full, normals half, shadow and veins a quarter
#   the scarecrow and the windmill's sails (the Gleaner is 13 scarecrows): colour full, the rest half
#   crows (a hand's span, seen far off): every map a quarter (256 px)
#   the millstone, the rusted sickle, the weathervane: every map half; the mouse swarm's light copy as it is (256 px)
# Left out of the page (a call): the hare, the rook, the goat, the wild horse, the boar and the single harvest mouse.
# Reads Eleven Altars' clone (read only); writes the copies into the work folder:
#   python3 -I tools/harvest/slim_creatures.py /home/claude/work/harvest/gen/creatures
import sys, os, io, re, json, base64
from PIL import Image

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'creatures2')
MAPS = ('alb', 'nx', 'ny', 'ao', 'vein', 'glow', 'mane')
Q = {'alb': 70, 'nx': 70, 'ny': 70, 'ao': 75, 'vein': 75, 'glow': 70, 'mane': 80}
FILES = {
  'harvest/chalkmare.data.js': {'alb': 1, 'nx': 2, 'ny': 2, 'ao': 4, 'vein': 4},
  'harvest/scarecrow.data.js': {'alb': 1, 'nx': 2, 'ny': 2, 'ao': 2, 'vein': 2},
  'harvest/sails.data.js': {'alb': 1, 'nx': 2, 'ny': 2, 'ao': 2, 'vein': 2},
  'harvest/crow.data.js': {'alb': 4, 'nx': 4, 'ny': 4, 'ao': 4, 'vein': 4},
  'harvest/millstone.data.js': {'alb': 2, 'nx': 2, 'ny': 2, 'ao': 2, 'vein': 2},
  'harvest/sickle.data.js': {'alb': 2, 'nx': 2, 'ny': 2, 'ao': 2, 'vein': 2},
  'harvest/vane.data.js': {'alb': 2, 'nx': 2, 'ny': 2, 'ao': 2, 'vein': 2},
  'harvest/harvestmouse_swarm.data.js': {},
}

def recode(uri, q, div):
    m = re.match(r'data:image/(\w+);base64,(.*)$', uri, re.S)
    im = Image.open(io.BytesIO(base64.b64decode(m.group(2)))); im.load()
    if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA' if 'A' in im.mode else 'RGB')
    if div > 1: im = im.resize((max(1, im.width // div), max(1, im.height // div)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    new = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    return new if len(new) < len(uri) else uri

def slim(path, out, divs):
    text = open(path, encoding='utf8').read()
    head, _, body = text.partition('export default ')
    body = body.strip()
    if body.endswith(';'): body = body[:-1]
    d = json.loads(body)
    for k in MAPS:
        if isinstance(d.get(k), str) and d[k].startswith('data:image'): d[k] = recode(d[k], Q[k], divs.get(k, 1))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    s = head + '// Altars (Harvest Downs, step 4): pictures packed smaller by tools/harvest/slim_creatures.py\nexport default ' + json.dumps(d, separators=(',', ':')) + ';\n'
    open(out + '.new', 'w', encoding='utf8').write(s); os.replace(out + '.new', out)
    return len(text), len(s)

if __name__ == '__main__':
    dst = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/harvest/gen/creatures'
    a = b = 0
    for f, divs in FILES.items():
        x, y = slim(os.path.join(SRC, f), os.path.join(dst, f), divs); a += x; b += y
        print('%-38s %6.2f MB -> %5.2f MB' % (f, x / 1e6, y / 1e6))
    print('all %.2f MB -> %.2f MB' % (a / 1e6, b / 1e6))
