"""makes a landmark's baked file lighter: python places/landmarks_squeeze.py <file.baked.js> <MB>   softens the two slope pictures by about half a dot and packs them harder until the file fits"""
import sys, json, base64, io, os, numpy as np
from PIL import Image; from scipy import ndimage as ndi
f, want = sys.argv[1], float(sys.argv[2]) * 1e6; s = open(f).read(); i, j = s.index('{"'), s.rindex('}') + 1; D = json.loads(s[i:j]); get = lambda k: np.asarray(Image.open(io.BytesIO(base64.b64decode(D[k].split(',')[1]))))
def put(a, q): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
for L in (D['near'], D['far']):          # no light direction may be of no length: it turns the whole screen black in the game
    k = [q for q in L if 'nor' in q or 'nrm' in q][0]; n = np.frombuffer(base64.b64decode(L[k]), np.int8).reshape(L['verts'], -1).copy(); bad = np.nonzero(np.linalg.norm(n[:, :3].astype(float), axis=1) < 60)[0]
    if len(bad): b = np.array(D['meta']['bbox']).reshape(2, 3); p = b[0] + np.frombuffer(base64.b64decode(L['pos']), np.uint16).reshape(-1, 3) / 65535. * (b[1] - b[0]); q = p[bad] * (1, 0, 1) + (0, 1e-3, 0); n[bad, :3] = np.round(q / np.linalg.norm(q, axis=1, keepdims=True) * 127); L[k] = base64.b64encode(n.tobytes()).decode(); print('mended', len(bad), 'light directions of no length')
A = {k: ndi.gaussian_filter(get(k).astype(np.float32) if get(k).ndim == 2 else get(k)[..., 0].astype(np.float32), .55) for k in ('nx', 'ny')}; col = get('col')
for qn, qc in ((36, 74), (28, 70), (22, 66), (16, 62), (11, 58), (7, 54)):
    for k in A: D[k] = put(np.clip(A[k] + .5, 0, 255).astype(np.uint8), qn)
    D['col'] = put(col, qc); t = s[:i] + json.dumps(D, separators=(',', ':')) + s[j:]; print(qn, qc, '%.2f MB' % (len(t) / 1e6))
    if len(t) <= want: break
open(f, 'w').write(t)
