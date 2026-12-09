"""slim_candles.py: Home Isle step 3b. Packs Christopher's three drip candle models (assets/3d/candles: one, two and
three candles, Dec 9) small for the page, the same way slim_items.py packs his item models, but reading every part:
  - the wax (its colour picture, its surface-detail picture and its glow picture) and each flame as its own part, with
    the flame's foot on the wick as its origin (so the page can flicker it in place)
  - every point kept; the pictures made 512 pixels square (a ground candle is about 36 cm tall on the phone)
Writes <work>/gen/candles_home.js: { '<id>': { parts: [...] } }, read by game/shared/candles3d.js. The originals are
never changed.
    python3 -I tools/home-isle/slim_candles.py [out.js]"""
import base64, io, json, os, struct, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'assets', '3d', 'candles')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/home-isle/work/gen/candles_home.js'
SIZE, QUALITY = 512, 85
CT = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
b64 = lambda a: base64.b64encode(a.tobytes()).decode()


def pack(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); blob = b[20 + n + 8:]
    def view(i): bv = j['bufferViews'][i]; o = bv.get('byteOffset', 0); return blob[o:o + bv['byteLength']]
    def acc(i):
        a = j['accessors'][i]; d = view(a['bufferView'])[a.get('byteOffset', 0):]
        return np.frombuffer(d, dtype=CT[a['componentType']], count=a['count'] * NC[a['type']]).reshape(a['count'], NC[a['type']])
    pics = {}
    def pic(tex):
        if tex is None: return None
        src = j['textures'][tex['index']]['source']
        if src not in pics:
            im = Image.open(io.BytesIO(view(j['images'][src]['bufferView']))).convert('RGB')
            if im.size[0] > SIZE: im = im.resize((SIZE, SIZE), Image.LANCZOS)
            buf = io.BytesIO(); im.save(buf, 'JPEG', quality=QUALITY, optimize=True); pics[src] = base64.b64encode(buf.getvalue()).decode()
        return src
    parts, tris = [], 0
    for node in j['nodes']:
        if 'mesh' not in node: continue
        prim = j['meshes'][node['mesh']]['primitives'][0]; at = prim['attributes']
        P, N, T, I = acc(at['POSITION']), acc(at['NORMAL']), acc(at['TEXCOORD_0']), acc(prim['indices']).ravel()
        lo, hi = P.min(0), P.max(0); q = np.round((P - lo) / np.maximum(hi - lo, 1e-9) * 65535).astype(np.uint16)
        nn = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); qn = np.round(nn * 127).astype(np.int8)
        tlo, thi = T.min(0), T.max(0); qt = np.round((T - tlo) / np.maximum(thi - tlo, 1e-9) * 65535).astype(np.uint16)
        m = j['materials'][prim.get('material', 0)]; pbr = m.get('pbrMetallicRoughness', {})
        parts.append({'name': node.get('name', ''), 'flame': m.get('name') == 'flame', 't': node.get('translation', [0, 0, 0]),
            'height': (node.get('extras') or {}).get('flame_height_m'),
            'count': int(P.shape[0]), 'pos': b64(q), 'lo': lo.tolist(), 'hi': hi.tolist(), 'nrm': b64(qn), 'uv': b64(qt), 'tlo': tlo.tolist(), 'thi': thi.tolist(),
            'idx': b64(I.astype(np.uint16)), 'map': pic(pbr.get('baseColorTexture')), 'nmap': pic(m.get('normalTexture')), 'emap': pic(m.get('emissiveTexture')),
            'rough': pbr.get('roughnessFactor', 1.0), 'metal': pbr.get('metallicFactor', 0.0),
            'estr': ((m.get('extensions') or {}).get('KHR_materials_emissive_strength') or {}).get('emissiveStrength', 1.0)})
        tris += int(I.size // 3)
    return {'parts': parts, 'pics': pics, 'tris': tris}


if __name__ == '__main__':
    res = {}
    for f in ['drip-candle-1.glb', 'drip-candles-2.glb', 'drip-candles-3.glb']:
        res[f[:-4]] = pack(os.path.join(SRC, f)); print('%-22s %6.0f KB -> %5.0f KB, %d triangles' % (f, os.path.getsize(os.path.join(SRC, f)) / 1024, len(json.dumps(res[f[:-4]])) / 1024, res[f[:-4]]['tris']))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w') as fh:
        fh.write('// made by tools/home-isle/slim_candles.py from assets/3d/candles. Do not edit.\nexport default ' + json.dumps(res) + ';\n')
    print('wrote', OUT, round(os.path.getsize(OUT) / 1048576, 2), 'MB')
