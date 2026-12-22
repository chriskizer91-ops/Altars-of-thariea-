# slim_pictures.py [--test out] file...: makes a remade model's bump pictures smaller (nx, ny, and ao where it is big), in place.
# The colour picture stays as it is. The full pictures are in git's history (commit before "slim") and the model scripts make them again.
# A file is slimmed once: its first line then says so. Why: the whole game is one file, and a phone has to hold these pictures in its memory.
import sys, re, io, base64
from PIL import Image
MARK = '// bump pictures slimmed (tools/models/slim_pictures.py)\n'
def side(n): return 1024 if n >= 1800 else 768 if n >= 1200 else 640 if n >= 1000 else 576 if n >= 850 else 512 if n > 600 else n
def one(f, out=None):
    t = open(f, encoding='utf8').read()
    if t.startswith(MARK): return 0, 0
    a = len(t)
    def sub(m):
        k, s = m.group(2), m.group(4)
        try: im = Image.open(io.BytesIO(base64.b64decode(s))); im.load()
        except Exception: return m.group(0)
        w, h = im.size; n = max(w, h) if w == h or h < 2 * w else w      # tall ones are rows of squares: go by the width
        if k in ('nx', 'ny'): r = side(n) / n; q = 82
        elif k == 'ao' and n >= 1000: r = 0.625; q = 78
        else: return m.group(0)
        if r >= 1: return m.group(0)
        b = io.BytesIO(); im.convert('RGB').resize((round(w * r), round(h * r)), Image.LANCZOS).save(b, 'WEBP', quality=q, method=6)
        z = base64.b64encode(b.getvalue()).decode()
        return m.group(0) if len(z) > .9 * len(s) else m.group(1) + k + m.group(3) + z
    t = re.sub(r'(["\']?)\b(nx|ny|ao)\b(["\']?\s*:\s*["\'](?:data:[^,"\']*,)?)([A-Za-z0-9+/]{2000,}={0,2})', lambda m: sub(m), t)
    open(out or f, 'w', encoding='utf8').write(MARK + t); return a, len(t)
if __name__ == '__main__':
    A = B = 0; av = sys.argv[1:]; out = None
    if av and av[0] == '--test': out = av[1]; av = av[2:]
    for f in av:
        a, b = one(f, out); A += a; B += b
    print('%.1f MB -> %.1f MB' % (A / 1e6, B / 1e6))
