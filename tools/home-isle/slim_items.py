"""slim_items.py: Home Isle step 3. Makes the page's copies of Christopher's five Home Isle altar-piece models
(assets/3d/items-01-17/02-Home-altar/*.glb: little crescent knives, brass crescents, briar crowns, drip candles in lilac
wax, lilac blossom), packed small for the page:
  - the same shapes, every point kept, stored in fewer bytes: where each point is (to 1/65535 of the piece's size, under
    a hundredth of a millimetre here), which way it faces (to about half a degree), where it sits on the pictures
  - their two pictures each (the colour, and the detail baked from the multi-million-triangle sculpt) made 512 pixels
    square instead of 1024. On an altar a piece is about 20 cm across, so 512 is still finer than the phone shows it
  - their own material numbers (roughness, metalness), read from each model
Writes <work>/gen/items_home.js: { '<id>': { the packed piece } }, read by game/shared/glb_items.js. The originals are
never changed. Step 3b (Dec 9): the drip candles (16) are left out; his new candle models replace them (slim_candles.py).
    python3 -I tools/home-isle/slim_items.py [out.js]"""
import base64, io, json, os, struct, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'assets', '3d', 'items-01-17', '02-Home-altar')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/home-isle/work/gen/items_home.js'
SIZE, QUALITY = 512, 84
CT = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
b64 = lambda a: base64.b64encode(a.tobytes() if hasattr(a, 'tobytes') else a).decode()


def read(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n])
    blob = b[20 + n + 8:]
    def view(i): bv = j['bufferViews'][i]; o = bv.get('byteOffset', 0); return blob[o:o + bv['byteLength']]
    def acc(i):
        a = j['accessors'][i]; d = view(a['bufferView'])[a.get('byteOffset', 0):]
        return np.frombuffer(d, dtype=CT[a['componentType']], count=a['count'] * NC[a['type']]).reshape(a['count'], NC[a['type']])
    return j, view, acc


def pack(path):
    j, view, acc = read(path)
    prim = j['meshes'][0]['primitives'][0]; at = prim['attributes']
    P, N, T, I = acc(at['POSITION']), acc(at['NORMAL']), acc(at['TEXCOORD_0']), acc(prim['indices']).ravel()
    lo, hi = P.min(0), P.max(0); q = np.round((P - lo) / np.maximum(hi - lo, 1e-9) * 65535).astype(np.uint16)
    n = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); qn = np.round(n * 127).astype(np.int8)
    tlo, thi = T.min(0), T.max(0); qt = np.round((T - tlo) / np.maximum(thi - tlo, 1e-9) * 65535).astype(np.uint16)
    idx = I.astype(np.uint16 if P.shape[0] < 65536 else np.uint32)
    m = j['materials'][prim.get('material', 0)]; pbr = m.get('pbrMetallicRoughness', {})
    def pic(tex):
        if tex is None: return None
        im = Image.open(io.BytesIO(view(j['images'][j['textures'][tex['index']]['source']]['bufferView']))).convert('RGB')
        if im.size[0] > SIZE: im = im.resize((SIZE, SIZE), Image.LANCZOS)
        buf = io.BytesIO(); im.save(buf, 'JPEG', quality=QUALITY, optimize=True); return base64.b64encode(buf.getvalue()).decode()
    return {
        'name': m.get('name', ''), 'count': int(P.shape[0]), 'tris': int(I.size // 3),
        'pos': b64(q), 'lo': [float(x) for x in lo], 'hi': [float(x) for x in hi],
        'nrm': b64(qn), 'uv': b64(qt), 'tlo': [float(x) for x in tlo], 'thi': [float(x) for x in thi],
        'idx': b64(idx), 'big': bool(idx.dtype == np.uint32),
        'map': pic(pbr.get('baseColorTexture')), 'nmap': pic(m.get('normalTexture')),
        'rough': pbr.get('roughnessFactor', 1.0), 'metal': pbr.get('metallicFactor', 1.0), 'color': pbr.get('baseColorFactor', [1, 1, 1, 1]),
        'nscale': (m.get('normalTexture') or {}).get('scale', 1.0), 'double': bool(m.get('doubleSided', False)),
    }


if __name__ == '__main__':
    res, sizes = {}, {}
    for f in sorted(os.listdir(SRC)):
        if not f.endswith('.glb'): continue
        if f.startswith('16-'): continue      # step 3b: the drip candles are his new candle models now (slim_candles.py)
        p = pack(os.path.join(SRC, f)); res[f[:-4]] = p
        sizes[f[:-4]] = (os.path.getsize(os.path.join(SRC, f)), len(json.dumps(p)), p['tris'])
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w') as fh:
        fh.write('// made by tools/home-isle/slim_items.py from assets/3d/items-01-17/02-Home-altar. Do not edit.\n')
        fh.write('export default ' + json.dumps(res) + ';\n')
    for k, (a, b, t) in sizes.items(): print('%-32s %7.0f KB -> %6.0f KB in the page (base64), %d triangles' % (k, a / 1024, b / 1024, t))
    print('wrote', OUT, round(os.path.getsize(OUT) / 1048576, 2), 'MB')
