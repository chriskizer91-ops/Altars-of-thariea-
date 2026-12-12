#!/usr/bin/env python3
"""make_tex.py (Mirrormere): one more of Chris's own Coven ground textures, made small (512 x 512) for Mirrormere's rock
faces: "Grey rock cliff face" (shared_rock_cliff), the picture Coven itself lays on its cliffs. Home Isle's four ground
pictures stay as game/shared/make_tex.py makes them (that file is not changed).
Reads Coven's game/texture-packs/made-web/ (never writes there); writes the file named on its command line
(tools/mirrormere/build.mjs passes /home/claude/work/mirrormere-1/gen/mere_tex.js and runs this only if it is missing)."""
import base64, io, os, sys
from PIL import Image
SRC = '/home/claude/chriskizer91-ops/coven-of-the-moon-faire/game/texture-packs/made-web/'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/mirrormere-1/gen/mere_tex.js'
PICK = {'cliff': 'shared_rock_cliff'}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
parts = []
for k, n in PICK.items():
    im = Image.open(SRC + n + '.webp').convert('RGB').resize((512, 512), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=82); d = b.getvalue()
    parts.append('  %s: "data:image/webp;base64,%s"' % (k, base64.b64encode(d).decode()))
    print(k, n, len(d) // 1024, 'KB')
open(OUT, 'w').write("// Chris's Coven cliff texture (made-web), 512 x 512: made by tools/mirrormere/make_tex.py\nexport default {\n" + ',\n'.join(parts) + '\n};\n')
