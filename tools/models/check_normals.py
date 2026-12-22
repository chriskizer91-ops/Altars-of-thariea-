"finds normals of zero length in every remade model (one of them turns the whole screen black): check_normals.py [--mend]"
import sys, glob, json, base64, os, numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', '3d'); bad = 0
for f in sorted(glob.glob(R + '/kits/*.baked.js') + glob.glob(R + '/plants/*.plant.js') + glob.glob(R + '/creatures/*/*.data.js')):
    s = open(f).read(); h, _, b = s.partition('export default '); d = json.loads(b.strip().rstrip(';')); hit = 0
    L = [d['near'], d['far']] if 'near' in d else [l for v in d['variants'] for l in v] if 'variants' in d else [d]
    for l in L:
        if 'nrm' not in l: continue
        N = np.frombuffer(base64.b64decode(l['nrm']), np.int8).reshape(-1, 3).copy(); z = np.abs(N).sum(1) == 0
        if z.any(): hit += int(z.sum()); N[z] = (0, 127, 0); l['nrm'] = base64.b64encode(N.tobytes()).decode()
    if hit: bad += hit; print(os.path.relpath(f, R), hit, 'zero normals'); 
    if hit and '--mend' in sys.argv: open(f, 'w').write(h + 'export default ' + json.dumps(d, separators=(',', ':')) + ';\n')
print('zero normals in all:', bad)
