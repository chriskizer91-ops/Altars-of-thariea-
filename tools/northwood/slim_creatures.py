# Northwood, step 4 (Dec 14, 2026; made from tools/mirrormere/slim_creatures.py, which is not changed): slim copies of the
# creatures session's model files for Northwood's animals and Gnaw, so the page stays under about 26 MB. The models
# themselves (shapes, bones, moves) are not touched: only their pictures are packed smaller. Northwood is the dark land
# (night at noon), so the bump pictures (the two normal planes) are halved as well as the shadowing and curse-vein masks;
# the colour keeps its full size (WebP quality 62), but for the raven and Nightwing (ALB_HALF). The game draws every picture to the atlas size when it loads
# (creatures2/common/runtime.js loadBaked), so a smaller picture is simply stretched.
# Chris's M7 file (game/src/m7data.js: the Rot-Stag, the Thornhound, the Wickstoat and the Glowcap) is cut to the two
# Northwood uses (the Thornhound under the pine wolf, the Wickstoat under the pine marten), their bump and shadowing
# pictures halved as above; their shapes unchanged.
# Reads Eleven Altars' clone (read only); writes the copies into Northwood's work folder:
#   python3 -I tools/northwood/slim_creatures.py /home/claude/work/northwood/gen/creatures
import sys, os, io, re, json, base64
from PIL import Image

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'creatures2')
FILES = ['northwood/lynx.data.js', 'northwood/raven.data.js', 'northwood/nightwing.data.js', 'northwood/crown.data.js',
         'northwood/antler.data.js', 'northwood/bone.data.js', 'heartwood/boar.data.js']
FULL = {'alb': 62, 'glow': 70, 'mane': 80}
HALF = {'nx': 70, 'ny': 70, 'ao': 80, 'vein': 80}
M7_KEEP = ('thornhound', 'wickstoat')
# the raven (a small bird) and Nightwing (seen from afar, at night) have their colour halved too, for the page's size
ALB_HALF = ('northwood/raven.data.js', 'northwood/nightwing.data.js')

def recode(uri, q, half):
    m = re.match(r'data:image/(\w+);base64,(.*)$', uri, re.S)
    im = Image.open(io.BytesIO(base64.b64decode(m.group(2))))
    im.load()
    if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA' if 'A' in im.mode else 'RGB')
    if half: im = im.resize((max(1, im.width // 2), max(1, im.height // 2)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    new = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    return new if len(new) < len(uri) else uri

def write(out, head, d, note):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    s = head + '// Altars (Northwood, step 4): ' + note + '\nexport default ' + json.dumps(d, separators=(',', ':')) + ';\n'
    open(out + '.new', 'w', encoding='utf8').write(s); os.replace(out + '.new', out)
    return len(s)

def split(path):
    text = open(path, encoding='utf8').read()
    head, _, body = text.partition('export default ')
    body = body.strip()
    if body.endswith(';'): body = body[:-1]
    return text, head, json.loads(body)

def slim(path, out, alb_half=False):
    text, head, d = split(path)
    for k, q in FULL.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, alb_half and k == 'alb')
    for k, q in HALF.items():
        if isinstance(d.get(k), str): d[k] = recode(d[k], q, True)
    return len(text), write(out, head, d, 'pictures packed smaller by tools/northwood/slim_creatures.py')

def m7(path, out):
    text, head, d = split(path)
    d = {k: v for k, v in d.items() if k in M7_KEEP}
    for v in d.values():
        for k in ('normal', 'ao'):
            if isinstance(v.get('tex', {}).get(k), str): v['tex'][k] = recode(v['tex'][k], 80, True)
    return len(text), write(out, head, d, 'only the Thornhound and the Wickstoat (tools/northwood/slim_creatures.py)')

if __name__ == '__main__':
    dst = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/northwood/gen/creatures'
    a = b = 0
    for f in FILES:
        x, y = slim(os.path.join(SRC, f), os.path.join(dst, f), f in ALB_HALF); a += x; b += y
        print('%-34s %6.2f MB -> %5.2f MB' % (f, x / 1e6, y / 1e6))
    x, y = m7(os.path.join(EA, 'm7data.js'), os.path.join(dst, 'm7data.js')); a += x; b += y
    print('%-34s %6.2f MB -> %5.2f MB' % ('m7data.js', x / 1e6, y / 1e6))
    print('all %.2f MB -> %.2f MB' % (a / 1e6, b / 1e6))
