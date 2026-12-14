# Harvest Downs, step 4 (Dec 14, 2026): slim copies of Eleven Altars' baked farm pieces (the barn, the ruined farmhouse,
# the windmill, the hedgerow), so the page has room for the land's creatures and stays under about 26 MB. Only the
# pictures are packed smaller; the shapes (both levels of detail) are not touched. Eleven Altars draws every picture onto a
# canvas of the size its own notes give (edges/bake/baked.js: D.meta.maps), so a smaller picture is simply stretched to it.
#   colour: full size (2048), WebP quality 72      (what the eye reads first: kept sharp)
#   normal planes (nx, ny): half size, quality 80  (the bumps of the boards and stones; seen as shading)
#   occlusion, moss, detail: half size, quality 80
# Reads Eleven Altars' clone (read only); writes the copies into the work folder:
#   python3 -I tools/harvest/slim_kits.py /home/claude/work/harvest/gen/kits
import sys, os, io, re, json, base64
from PIL import Image

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
FILES = ['kits/bake/barn.baked.js', 'kits/bake/ruinhouse.baked.js', 'kits/bake/windmill.baked.js', 'kits/bake/hedgerow.baked.js']
FULL = {'col': 72}
HALF = {'nx': 80, 'ny': 80, 'ao': 80, 'moss': 80, 'det': 80}

def recode(uri, q, half):
    m = re.match(r'data:image/(\w+);base64,(.*)$', uri, re.S)
    im = Image.open(io.BytesIO(base64.b64decode(m.group(2)))); im.load()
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
    for k, q in FULL.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, False)
    for k, q in HALF.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, True)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    s = head + '// Altars (Harvest Downs, step 4): pictures packed smaller by tools/harvest/slim_kits.py\nexport default ' + json.dumps(d, separators=(',', ':')) + ';\n'
    open(out + '.new', 'w', encoding='utf8').write(s); os.replace(out + '.new', out)
    return len(text), len(s)

if __name__ == '__main__':
    dst = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/harvest/gen/kits'
    a = b = 0
    for f in FILES:
        x, y = slim(os.path.join(EA, f), os.path.join(dst, os.path.basename(f))); a += x; b += y
        print('%-34s %6.2f MB -> %5.2f MB' % (f, x / 1e6, y / 1e6))
    print('all %.2f MB -> %.2f MB' % (a / 1e6, b / 1e6))
